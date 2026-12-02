# Meeting Intelligence

An open source meeting assistant developed by **Suraj More during the Infosys Springboard internship**. Capture meeting audio or paste a transcript, review it, and turn the conversation into editable decisions, action items, and open questions.

**[Open the public app](https://web-psi-ten-99.vercel.app/)** · **[Suraj More on GitHub](https://github.com/SurajMoreTech)**

## What it does

- Records microphone or shared browser tab audio, and accepts audio uploads or pasted transcripts.
- Transcribes audio with Groq Whisper Large V3 Turbo.
- Generates structured notes with Groq GPT-OSS 120B or Gemini 3.5 Flash-Lite.
- Keeps transcripts and notes in a private per-user Firestore history after Google sign-in.
- Lets you review, edit, download, and share notes and transcripts.
- Includes a scroll-responsive Three.js landing page with light and dark modes.

Models can make mistakes. Check names, dates, decisions, and commitments against the transcript before sharing.

## Stack

Next.js and React in [`web/`](web/), FastAPI in [`api/`](api/), Firebase Authentication and Firestore, with Vercel for the site and Render for the API. See [deployment details](docs/DEPLOYMENT.md).

## Run locally

1. Copy `web/.env.example` to `web/.env.local` and `api/.env.example` to `api/.env`. Add your own Firebase web configuration and server credentials. Never commit real keys.
2. Install API dependencies from `api/requirements.txt`, then run `python -m uvicorn api.main:app --reload --port 8000` from the repository root.
3. Run `npm install` and `npm run dev` in `web/`. Open `http://localhost:3000`.
4. Add `localhost` to Firebase Authentication → Settings → Authorized domains for local Google sign-in.

The API requires its own Firebase service account, `FIREBASE_PROJECT_ID`, and provider keys. The frontend uses only the public Firebase web configuration. See the example environment files for exact variable names.

## Project links

- [Live app](https://web-psi-ten-99.vercel.app/)
- [Source code](https://github.com/SurajMoreTech/AI_internship-main)
- [Project handoff and known limitations](handoff.md)

MIT licensed. Contributions and issue reports are welcome.
