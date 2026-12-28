import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Server-only. The Admin SDK bypasses Firestore rules, so never import this
// from a client component, and always check the Clerk user before using it.
export function getDb() {
  if (!getApps().length) {
    const projectId = process.env.NEXT_PUBLIC_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        "Missing NEXT_PUBLIC_PROJECT_ID, FIREBASE_CLIENT_EMAIL or FIREBASE_PRIVATE_KEY",
      );
    }
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        // Hosting dashboards often keep "\n" as two literal characters
        privateKey: privateKey.replace(/\\n/g, "\n"),
      }),
    });
  }
  return getFirestore();
}
