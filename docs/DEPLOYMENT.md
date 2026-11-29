# Deploying the new workspace

The new frontend and API are separate services. A straightforward production setup is **Vercel for `web/`** and **Google Cloud Run for the FastAPI service**. The Firebase project and its existing Firestore meeting paths stay in place. Keep the current Streamlit URL live until this deployment has passed its checks.

## API: Cloud Run

The repository-root `Dockerfile` starts `api.main:app` on Cloud Run's `PORT`. GitHub Actions builds this image and checks its health endpoint with a custom port. Use the same Google Cloud project that owns the Firebase app. Give the Cloud Run service identity the Firestore permissions it needs. The API uses Application Default Credentials in Cloud Run.

Set these runtime variables:

| Variable | Value |
| --- | --- |
| `FIREBASE_PROJECT_ID` | Existing Firebase project ID |
| `WEB_ORIGIN` | Exact HTTPS origin of the Vercel site, with no trailing slash |
| `GROQ_TRANSCRIPTION_MODEL` | `whisper-large-v3-turbo` |
| `GROQ_SUMMARY_MODEL` | `openai/gpt-oss-120b` |
| `GEMINI_SUMMARY_MODEL` | `gemini-3.5-flash-lite` if the optional Gemini provider is enabled |

Store `GROQ_API_KEY` and optional `GEMINI_API_KEY` in a secret manager and inject them at runtime. Do not set `FIREBASE_CREDENTIALS_TOML` or `GOOGLE_APPLICATION_CREDENTIALS` in Cloud Run when using its service identity. Configure provider spend/rate limits before inviting public users: Google sign-in alone does not cap AI API usage.

Build and deploy from the repository root using the Cloud Run source-deployment flow, selecting the existing project, region, and a service identity with Firestore access. Before submitting, run `gcloud meta list-files-for-upload` from the repository root. The expected upload contains the Dockerfile, its ignore file, the API entry point, and the API dependency manifest. Check `GET /api/health` and `GET /api/capabilities` on the resulting HTTPS URL. The AI and meeting routes require a Firebase ID token.

## Frontend: Vercel

Import this GitHub repository into Vercel with **Root Directory `web`**. The new app currently lives on `codex/meeting-intelligence`. Select that branch for the first deployment and verify the deployed commit in Vercel. For branch tracking, see [Vercel's production branch settings](https://vercel.com/docs/git#customizing-the-production-branch). Set these production build variables:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | HTTPS Cloud Run API origin, with no trailing slash |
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

References: [Cloud Run FastAPI deployment](https://docs.cloud.google.com/run/docs/quickstarts/build-and-deploy/deploy-python-fastapi-service), [Vercel Next.js deployment](https://vercel.com/docs/frameworks/full-stack/nextjs), [Firebase Google sign-in domains](https://firebase.google.com/docs/auth/web/google-signin).
