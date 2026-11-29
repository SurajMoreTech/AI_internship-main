# Project handoff

Updated: 29 November 2026 (Asia/Calcutta)

## Goal and decision

Turn the original Streamlit meeting assistant into a polished, professional web product. The owner approved **Next.js + FastAPI** as the main direction on 28 November 2026. Keep the Streamlit deployment available until the new product is fully verified and deployed. The owner also requested 2D and 3D visuals, Spline and Adobe Express work, current AI models, prominent links to Suraj More's GitHub profile and this repository, and an ongoing handoff record. Use graphify for codebase discovery, design-taste-frontend for the public site's art direction, and Ponytail for a focused quality review.

## Work already in this checkout

- `web/` is a Next.js 16, React 19 frontend. It has a public product page, Google sign-in, recording and upload, transcript review, editable structured notes, Markdown export, and meeting history. The public page links to `https://github.com/SurajMoreTech` and `https://github.com/SurajMoreTech/AI_internship-main`.
- `api/` is a FastAPI service. It verifies Firebase ID tokens, maps the Google provider ID to the original Firestore user path, transcribes with Groq Whisper Large V3 Turbo, and produces structured notes with Groq GPT-OSS 120B or optional Gemini 3.8 Flash. It exposes meeting CRUD and a provider-capabilities route.
- `scripts/bootstrap_local.py` derives ignored local configuration from the original Streamlit secrets and root `.env` without copying the private service key into the web app.
- An Adobe Express-derived 2D illustration is in `web/public/art/`. A lightweight Three.js sculpture appears on the site. An editable Spline scene was created, but its visual check and public export are still pending.
- `docs/MIGRATION_ROADMAP.md` describes the product, model choice, validation gates, and migration limits. `README.md` explains local setup and preserves legacy Streamlit instructions. The original Streamlit app has not been replaced.

## Evidence collected so far

- Local Firebase Google sign-in worked on `http://localhost:3000` and showed existing legacy meeting history. The `127.0.0.1` domain was not authorized for Firebase OAuth.
- Groq summarization was exercised on a sample transcript. Groq transcription was exercised on synthetic spoken audio. No real user meeting was saved just for testing.
- Web lint and production build passed after the latest code edits; all four API tests passed. A test now covers browser audio uploads whose MIME type includes a codec parameter.
- The signed-in browser showed two legacy meetings; searching for `Color` returned the matching meeting only. At a 390px viewport, the mobile navigation and history layout were visible. With no Gemini key configured, the provider selector correctly disabled Gemini.
- Groq generated editable notes from the built-in sample transcript. The browser downloaded a Markdown file, and its content was checked: title, overview, decisions, key points, open question, action items, and the original transcript were present. The sample was not saved to Firestore.
- Recording capture now stops and releases microphone tracks when leaving a session or unmounting the workspace. Audio MIME types are normalized before API validation so browser `audio/webm;codecs=opus` uploads are accepted.
- Opening another meeting or starting a new meeting now warns before replacing unsaved transcript, notes, or a recording. Browser testing confirmed that dismissing the prompt preserves the draft and accepting it clears the draft.
- On sign-out or a switch to another Firebase account, the workspace now clears the previous user's transcript, notes, history, selected audio, and status. The frontend lint and production build passed after this privacy fix.
- Added a repository-root API `Dockerfile` and `.dockerignore`, a GitHub Actions workflow for API tests and web lint/build, and `docs/DEPLOYMENT.md` for a Vercel + Cloud Run production setup. Docker and Google Cloud CLI are not installed in this environment, so the container and cloud deployment have not been run here.
- The 3D sculpture now pauses animation when offscreen or the browser tab is hidden; it keeps a static 2D fallback for browsers without WebGL. Browser inspection confirmed a rendered canvas and the fallback asset in the DOM. Web lint and production build passed after the change.
- Structured notes now include up to five exact transcript source lines. The API drops model-proposed quotes absent from the transcript and rejects unsupported quotes on save. The browser showed source lines from a real Groq response for the built-in sample; the sample was cleared without saving. Five API tests, web lint, and production build passed.
- The microphone request now carries an invalidation token. If the user leaves the capture view before permission resolves, any late stream is stopped instead of starting a hidden recording. Browser microphone permission itself has not been exercised yet.
- The branch `codex/meeting-intelligence` was pushed to the GitHub repository. GitHub Actions `Checks` passed at commit `075fc5a`; the microphone fix was pushed as `10a0ec0`. Python Ruff lint and format checks passed locally.
- At a 390px mobile viewport, the landing hero and workspace layout rendered without horizontal overflow (`documentElement.scrollWidth` was 375px). A later mobile screenshot request failed in the browser tool, so the rest of the long page was checked by DOM dimensions rather than a complete visual capture.
- A production npm audit found a high-severity advisory in Firebase's transitive `@grpc/grpc-js@1.9.16`. The web SDK was upgraded to Firebase `13.4.0` and `@grpc/grpc-js` overridden to patched `1.14.7`; production npm audit now reports zero vulnerabilities. Web lint/build passed, and the existing Firebase session plus legacy Firestore history still worked in the browser.
- GitHub Actions `Checks` passed for commit `f0a46aa`, including the production npm audit gate. A local `pip-audit -r api/requirements.txt` found no known Python dependency vulnerabilities.
- Both summary providers now cap generated output at 4,096 tokens; Gemini receives the behavioral rules as a real system instruction, separate from transcript data. Six API tests and Ruff checks passed. A fresh Groq request with the output cap returned structured notes and three verified source lines from a synthetic transcript. The optional Gemini branch is unit-tested but cannot be exercised against the live API without a Gemini key. GitHub Actions `Checks` passed for latest code commit `81ca6ff`.
- The owner chose Vercel + Cloud Run and said they would add `GEMINI_API_KEY` to `api/.env` locally. The local file was opened in Notepad for them. The Google Cloud console showed the existing Firebase project `live-meet-1ad3d` and no Cloud Run services yet. The Vercel account is signed in, but a new optional model-training privacy notice appeared during project setup. Automatic approval review rejected changing that account-level choice on the owner's behalf; browser control was handed to the owner to decide and dismiss the notice. Do not bypass that choice. Resume Vercel setup only after the owner returns control.
- On 29 November, `GEMINI_API_KEY` was present in the ignored `api/.env`; its value was not printed or committed. A live request exposed a Gemini SDK client-lifetime bug: chaining `genai.Client(...).models.generate_content(...)` allowed the temporary client to close. The request now uses a context-managed client with a 30-second per-request timeout and two bounded retry attempts. Six API tests pass. The first live Gemini 3.8 Flash request reached Google but returned HTTP 503 high demand. A separate 3.6 Flash probe stalled and was interrupted before the new timeout was added. A successful live Gemini response remains unverified.
- The new product is on branch `codex/meeting-intelligence` locally and on GitHub. It has not been deployed or used for live cutover.
- After the Spline quota reset, reopened the editable scene (`3bb66843-f66a-4bc9-80d5-97b1e31ab4b1`), moved the presentation camera closer, and set it as the Play camera. The framing check reported both main objects in frame, but the Spline editor and Play captures were still black. The scene was returned to edit mode and has not been published or embedded. The existing Three.js illustration remains available on the landing page.
- A subsequent bounded Gemini 3.8 Flash request using a synthetic transcript ended with HTTP 504 from the provider. Leave Groq as the default until a live Gemini response has been verified.
- The Cloud Run image uses an explicit build context containing the API entry point and its dependency manifest. The initial smoke checks did not reach `/api/health` while the container was starting. After the probe was changed to retry across startup response errors, [GitHub Actions run 46242713209](https://github.com/SurajMoreTech/AI_internship-main/actions/runs/46242713209) passed both the API and web jobs, including the Docker build and health check on port 9090. The same Uvicorn command also returned HTTP 200 on port 19090 locally, and six API unit tests passed. The deployment guide identifies the migration branch to use for the first Vercel deployment.

## Immediate next work

1. Local dev servers were running at the end of this work session (`api`: exec session `24844`, `web`: `20792`); these session IDs may expire across turns. Check handles before relying on them.
2. Check the Spline scene directly in the editor or runtime to distinguish a capture failure from a scene rendering failure. Verify a visible Play preview before exporting and integrating it with the existing static fallback.
3. After the owner finishes the Vercel privacy notice and returns browser control, continue deployment. Retry the optional Gemini provider with a bounded request when Google's service is available. Configure the production API and frontend, then check production-domain Firebase sign-in and the existing history. Cloud Run service creation, Vercel project creation, and billing setup have not happened yet.
4. Test a real browser microphone recording and upload when microphone access is authorized. The API path was tested with synthetic speech; real recording remains unverified. Run the save, reopen, edit, and export flow on a consented test meeting before cutover.
5. Compare summary and transcription models on representative, consented audio/transcripts. Configure provider spend/rate limits before public launch. The in-app browser was not signed in to GitHub, so no pull request was opened; the branch and passing CI are available for review.

## Constraints and cautions

- Do not commit credentials. `web/.env.local`, `api/.env`, root `.env`, and `.streamlit/secrets.toml` are local secrets.
- The Spline connected Free plan reached its 20-calls-per-day limit during prior work; its public export has not been validated.
- `handoff.md` is now intentionally tracked; `.gitignore` no longer excludes it.
- The existing Firestore data path must remain readable by the new app. Test production-domain Google sign-in before redirecting users from Streamlit.
- The original Llama 3.3 model in `backend.py` is deprecated for Groq's free/developer tiers. It remains part of the legacy app until cutover.
