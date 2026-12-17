# CogniPath — AI Learning Coach

🌐 **Live Website:** [https://cognipath-sand.vercel.app](https://cognipath-sand.vercel.app)

Personalized AI-powered learning roadmap generator, adaptive daily to-do planner, smart revision system, weekly quizzes, progress analytics, interactive AI coach chat, and downloadable verified certificates.

## Run Locally

**Prerequisites:** Node.js or Bun

1. Install dependencies:
   ```bash
   bun install
   # or
   npm install
   ```
2. Copy `.env.example` to `.env` and set your `GEMINI_API_KEY`:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   GEMINI_MODEL="gemini-3.5-flash-lite"
   PORT=3000
   ```
3. Run the app:
   ```bash
   bun run dev
   # or
   npm run dev
   ```
4. Open locally in your browser:
   **http://localhost:3000**
