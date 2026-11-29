# Deploying the new workspace

Use **Vercel Hobby for `web/`** and **Render Free for FastAPI**. Keep the existing Firebase project and Firestore meeting paths. Keep the current Streamlit URL available until the new deployment has passed the cutover checks.

## API: Render Free

The Render service uses the GitHub branch `codex/meeting-intelligence`, Docker, and the Free compute plan in Singapore. The Blueprint records these settings and keeps automatic deploys off. The repository-root Dockerfile listens on Render's `PORT`. GitHub Actions builds the same image and checks its health endpoint on a custom port. Render Free spins down after 15 minutes of inactivity, and the first new request can take about a minute.

Set these runtime variables:

| Variable | Value |
| --- | --- |
| `FIREBASE_PROJECT_ID` | Existing Firebase project ID |
| `GOOGLE_APPLICATION_CREDENTIALS` | `/etc/secrets/firebase-service-account.json` |
| `WEB_ORIGIN` | Exact HTTPS origin of the Vercel site, with no trailing slash |
| `GROQ_TRANSCRIPTION_MODEL` | `whisper-large-v3-turbo` |
| `GROQ_SUMMARY_MODEL` | `openai/gpt-oss-120b` |
| `GEMINI_SUMMARY_MODEL` | `gemini-3.5-flash-lite` if the optional Gemini provider is enabled |

Set `GROQ_API_KEY` as a Render secret environment variable. Add `GEMINI_API_KEY` as an optional secret after confirming the model's usage limits. Add `firebase-service-account.json` to Render's Secret Files using a dedicated service account with Firestore data access in `live-meet-1ad3d`. The Firebase Admin SDK reads that file via Application Default Credentials. Configure provider spend and request limits before inviting public users.

Check `GET /api/health` and `GET /api/capabilities` on the Render HTTPS URL. The AI and meeting routes require a Firebase ID token.

### Email delivery on Render Free

The legacy Gmail SMTP implementation uses port 587. Render Free blocks outbound ports 25, 465, and 587, so copying that implementation into the API will not restore email delivery. Keep the current downloadable email draft and file exports available. Direct sending requires a separately authorized Gmail API integration or an HTTPS email provider with a verified sender. Choose the sender model before implementing credential storage or account permissions. No email has been sent as part of migration testing.

### Firebase initialization failures

An HTTP 503 reporting Firebase initialization failure is a server configuration issue, not proof that the user's Google sign-in expired. Check that the Render Secret File is named exactly `firebase-service-account.json` and contains the complete service-account JSON. The environment path must be `/etc/secrets/firebase-service-account.json`; a Windows download path cannot work inside the deployed container. Redeploy after saving changes. Never paste the private key into issue reports or logs.

## Frontend: Vercel

Import this GitHub repository into Vercel with **Root Directory `web`**. The new app currently lives on `codex/meeting-intelligence`. Select that branch for the first deployment and verify the deployed commit in Vercel. For branch tracking, see [Vercel's production branch settings](https://vercel.com/docs/git#customizing-the-production-branch). Set these production build variables:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | HTTPS Render API origin, with no trailing slash |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web API key (public client configuration) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Existing Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID |

The `NEXT_PUBLIC_` values are intentionally visible in browser code; **never** place service-account credentials or Groq/Gemini keys in them. After Vercel assigns a production domain, add that exact domain to Firebase Authentication's authorized domains. Set the same origin as `WEB_ORIGIN` on the API, then redeploy both services if variables changed.

## Cutover checks

1. Open the public page on desktop and mobile and confirm the 2D illustration, 3D visual, GitHub links, and workspace navigation render.
2. Sign in on the production domain with an existing account and confirm its legacy meeting history is visible. Confirm another account cannot see those meetings.
3. Record or upload a consented real meeting, review the transcript, generate notes, edit them, save, reopen, and download Markdown.
4. Verify a configured Gemini key before advertising Gemini as available. If no key is set, the workspace correctly disables that option.
5. Check API logs for errors and confirm provider usage limits. Leave the Streamlit app live until the new path has passed these checks.

[Render Free limits](https://render.com/docs/free) · [Render secrets](https://render.com/docs/configure-environment-variables) · [Vercel Next.js deployment](https://vercel.com/docs/frameworks/full-stack/nextjs) · [Firebase Google sign-in domains](https://firebase.google.com/docs/auth/web/google-signin).
