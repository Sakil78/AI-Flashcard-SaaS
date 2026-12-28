import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getDb } from "../../../lib/firebaseAdmin";

const MAX_CARDS = 100;
const MAX_TEXT_LENGTH = 5000;

const fail = (error, status) => NextResponse.json({ error }, { status });

// The set name is used as a Firestore collection ID, so it must be a valid one
function isValidName(name) {
  return (
    typeof name === "string" &&
    name.trim() !== "" &&
    Buffer.byteLength(name) <= 1500 &&
    !name.includes("/") &&
    name !== "." &&
    name !== ".." &&
    !/^__.*__$/.test(name)
  );
}

const isValidText = (text) =>
  typeof text === "string" && text.length <= MAX_TEXT_LENGTH;

// GET /api/flashcards            -> the signed-in user's sets: [{ name }]
// GET /api/flashcards?name=<set> -> the cards in one set: [{ id, front, back }]
export async function GET(req) {
  const { userId } = auth();
  if (!userId) return fail("Please sign in", 401);

  const name = new URL(req.url).searchParams.get("name");
  if (name !== null && !isValidName(name)) return fail("Invalid set name", 400);

  try {
    const userRef = getDb().collection("users").doc(userId);
    if (name === null) {
      const snap = await userRef.get();
      return NextResponse.json(snap.data()?.flashcards || []);
    }
    const cards = await userRef.collection(name).get();
    return NextResponse.json(
      cards.docs.map((card) => ({ id: card.id, ...card.data() })),
    );
  } catch (error) {
    console.error("Loading flashcards failed:", error);
    return fail("Could not load flashcards", 500);
  }
}

// POST /api/flashcards { name, flashcards: [{ front, back }] }
export async function POST(req) {
  const { userId } = auth();
  if (!userId) return fail("Please sign in", 401);

  const body = await req.json().catch(() => null);
  const name = body?.name;
  const flashcards = body?.flashcards;
  if (!isValidName(name)) {
    return fail('Please enter a valid name (it cannot contain "/")', 400);
  }
  if (
    !Array.isArray(flashcards) ||
    flashcards.length === 0 ||
    flashcards.length > MAX_CARDS ||
    !flashcards.every((c) => isValidText(c?.front) && isValidText(c?.back))
  ) {
    return fail("Invalid flashcards", 400);
  }

  try {
    const db = getDb();
    const userRef = db.collection("users").doc(userId);
    const saved = await db.runTransaction(async (tx) => {
      const sets = (await tx.get(userRef)).data()?.flashcards || [];
      if (sets.some((set) => set.name === name)) return false;

      tx.set(userRef, { flashcards: [...sets, { name }] }, { merge: true });
      for (const { front, back } of flashcards) {
        tx.set(userRef.collection(name).doc(), { front, back });
      }
      return true;
    });
    if (!saved) {
      return fail("Flashcard collection with the same name already exists.", 409);
    }
    return NextResponse.json({ name }, { status: 201 });
  } catch (error) {
    console.error("Saving flashcards failed:", error);
    return fail("Could not save flashcards", 500);
  }
}
