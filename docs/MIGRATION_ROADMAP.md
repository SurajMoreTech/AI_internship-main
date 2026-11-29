# Meeting Intelligence migration roadmap

## What the product does

Meeting Intelligence helps a person turn a meeting recording or transcript into a reviewable record of decisions, action items, and open questions. Its primary value is reducing the work after a meeting while keeping the human responsible for checking the output. It should be clear to a new visitor what the tool does before sign-in.

## Completed foundation

- A public, responsive Next.js site explains the product, shows an illustrative output, and links to Suraj More's GitHub profile and repository.
- A signed-in workspace supports browser recording, audio upload, pasted transcript, editable structured notes, Markdown download, and Firestore history.
- Generated notes can show exact source lines copied from the transcript. The API verifies the quoted text before returning or saving it, so users have concrete material to check beside the model's interpretation.
- A FastAPI layer verifies Firebase ID tokens and isolates Firestore data by the Google provider subject used in the old Streamlit app.
- Audio uploads use unique temporary files. AI failures return HTTP errors instead of becoming transcript or summary text.
- A two-dimensional illustration was developed from Adobe Express artwork. A lightweight Three.js sculpture renders the 3D experience locally; the editable Spline scene awaits a final visual check and export.

## Before replacing the live Streamlit deployment

1. **Configure and test identity.** Local Firebase settings were reused from the original secrets file. Google sign-in and the existing user's saved meetings were verified in the new workspace. Repeat the check on the eventual production domain before cutover.
2. **Run an end-to-end meeting.** Test browser recording and upload with real audio, transcript editing, both model providers, saving, reopening, editing, and download. Keep the old deployment live during this check.
3. **Compare models on the same meeting set.** Use 10 to 20 consented, varied meetings covering noise, accents, multiple speakers, and short and long calls. Score word errors and hallucinations in transcriptions. Score factual accuracy, missed decisions, invented owners and dates, action item usefulness, latency, and cost in summaries. Compare Whisper V3 Turbo with V3 and Gemini 3.5 Transcribe, and compare GPT-OSS 120B with Gemini 3.5 Flash-Lite and Gemini 3.8 Flash. Keep the model configurable.
4. **Deploy separately.** Host the Next.js frontend and Python API on services that support their runtimes, configure the web origin and Firebase authorized domain, and smoke-test the production URL. Do not point the existing Streamlit link at the new app until the checks above pass.

## Product improvements after launch

- Add speaker labels and timestamps only after transcription quality is measured. This is a better reason to consider Gemini 3.5 Transcribe than novelty alone.
- Add consent and recording status cues, plus a retention policy for stored transcripts and audio.
- Add pagination or indexed search once meeting history exceeds 100 items. Firestore's current list is bounded and projected, but it is not full-text search.
- Add shareable, permission-controlled meeting links only when collaboration is needed; avoid sending notes by email without review.
- Add evaluation telemetry that stores timing and error categories without leaking transcript content.

## Model and platform decisions (November 2026)

- Groq documents `llama-3.3-70b-versatile` as deprecated for free and developer tiers with an August 2026 shutdown. The new API defaults to its recommended successor, `openai/gpt-oss-120b`. Enterprise accounts may differ. [Groq changelog](https://console.groq.com/docs/changelog)
- Groq lists both Whisper Large V3 and V3 Turbo as production models. Turbo is a sensible speed/cost starting point, subject to accuracy testing on real recordings. [Groq models](https://console.groq.com/docs/models)
- Gemini 3.5 Flash-Lite is the default model for the optional Gemini provider after a successful synthetic meeting check. Keep Gemini 3.8 Flash in the quality comparison when available. Gemini 3.5 Transcribe remains a candidate for speech benchmarking. [Gemini models](https://ai.google.dev/gemini-api/docs/models), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing)
- Next.js 16 is the current stable major version used in the new interface. [Next.js release notes](https://nextjs.org/blog)

## Known limits of this implementation

- The new frontend has passed production build and lint checks. Local Google sign-in, legacy Firestore history, Groq summarization and transcription, and Gemini Flash-Lite summarization with a synthetic transcript were verified. Production-domain sign-in and real audio still need end-to-end checks.
- The Spline editor file has its geometry, lights, and a presentation camera. Its first screenshots were black; later captures rendered the scene, but the final frame check could not run because the connected Free plan reached its daily 20-call limit. Its public export was left unpublished. The web app renders an equivalent local 3D sculpture instead.
- The original Streamlit app remains in the repository. It still contains the old model ID and older UI behavior; treat it as the legacy deployment until cutover.
