# FlashPrepAI: AI flashcard generator

**Making flashcards by hand takes time you could spend studying.** FlashPrepAI does that part for you: paste in your notes and get 10 question-and-answer cards, ready to review or save for later.

**[Live demo](https://ai-flashcard-saa-s-25jf.vercel.app)** · Built with Next.js, Groq, Clerk and Firestore

![Ten flashcards generated from a paragraph about photosynthesis, with the second card flipped to show its answer](docs/generate.png)

## Why I built it

Flashcards are useful for active recall, but writing them is slow: you have to read the material, pick out the key ideas and turn each one into a clear question. I wanted to go from a page of notes to a usable set of cards in one step.

## How it works

1. **Paste your text** on the Generate page. You don't need an account for this.
2. **AI writes the cards.** The server sends your text to a language model on Groq, which returns 10 cards as JSON.
3. **Flip through them** to check yourself.
4. **Sign in and save** the set under a name, then open it any time from your dashboard.

```mermaid
flowchart LR
    U[Browser] -->|notes| G["/api/generate"]
    G --> Q[Groq model]
    Q -->|10 cards as JSON| G
    G -->|cards| U
    U -->|save or open a set| F["/api/flashcards"]
    F -->|checks login| C[Clerk]
    F -->|reads and writes| D[(Firestore)]
```

The browser never talks to the database directly. The server checks who is signed in and only touches that user's sets.

There is also a demo Stripe checkout for a "Pro" plan. It shows the subscription flow but doesn't unlock any features.

## A challenge I ran into

**Problem:** card generation suddenly stopped working. The browser only showed `Unexpected end of JSON input`, which pointed at the wrong place.

**Cause:** Groq had retired the AI model the app was using. The API route didn't handle that error, so it crashed and sent back an empty response, and the page failed trying to read it as JSON.

**Solution:**
- Switched to a supported model, `openai/gpt-oss-20b`.
- Made the API route catch errors, log the real cause and check that the model returned a list of cards.
- Made the page check the response and show a clear message if something fails.

**What I learned:** an outside AI model can disappear at any time, so the app needs to fail in a way that tells you why.

## Run it yourself

You need Node.js 18.17 or newer, and free accounts with [Groq](https://console.groq.com), [Clerk](https://clerk.com), [Firebase](https://console.firebase.google.com) and [Stripe](https://stripe.com) (test mode).

**1. Install**

```bash
git clone https://github.com/Sakil78/AI-Flashcard-SaaS.git
cd AI-Flashcard-SaaS
npm install
```

**2. Add your keys** in a new file named `.env.local`. Never commit this file.

```env
GROQ_API_KEY=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Firebase: Project settings > Service accounts > Generate new private key
NEXT_PUBLIC_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

NEXT_PUBLIC_STRIPE_PUBLIC_KEY=
STRIPE_SECRET_KEY=
```

**3. Set up Firestore.** Create a Firestore database in your Firebase project and choose **production mode**, which blocks direct access from browsers. The app connects from the server, so it still works.

**4. Start the app**

```bash
npm run dev
```

**What to expect:** open [http://localhost:3000/generate](http://localhost:3000/generate), paste a paragraph and click **Submit**. Ten cards should appear within a few seconds. Sign in to save them.

## Tech stack

| Tool | Used for |
|---|---|
| Next.js 14 and React | Pages and API routes |
| Material UI | Interface |
| Groq | Running the AI model |
| Clerk | Sign-up and sign-in |
| Firestore | Storing saved sets |
| Stripe | Demo checkout |
