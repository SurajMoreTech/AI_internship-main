"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpenText,
  Download,
  Github,
  History,
  LogOut,
  Mic2,
  Plus,
  Save,
  Square,
  UploadCloud,
} from "lucide-react";
import type { User } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import {
  api,
  getCapabilities,
  meetingMarkdown,
  type Analysis,
  type Capabilities,
  type Meeting,
} from "@/lib/api";
import { firebaseReady, getFirebaseAuth, signIn } from "@/lib/firebase";
import { captureAudio, CaptureError, type CaptureSource } from "@/lib/capture";
import { MeetingShare } from "@/components/meeting-share";

type Source = "upload" | "record" | "paste";
type View = "new" | "history";
const example =
  "We agreed to keep the first launch focused on the core meeting workflow. Maya will revise the onboarding copy by Friday. The team will review feedback from five users next week. The pricing question remains open.";

export default function Workspace() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(firebaseReady);
  const [view, setView] = useState<View>("new");
  const [source, setSource] = useState<Source>("upload");
  const [transcript, setTranscript] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [title, setTitle] = useState("");
  const [provider, setProvider] = useState<"groq" | "gemini">("groq");
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [capabilityError, setCapabilityError] = useState("");
  const [history, setHistory] = useState<Meeting[]>([]);
  const [historyQuery, setHistoryQuery] = useState("");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [recording, setRecording] = useState(false);
  const [includeMicrophone, setIncludeMicrophone] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const audioPreview = useRef<HTMLAudioElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const capture = useRef<AbortController | null>(null);
  const authUid = useRef<string | null>(null);
  const savedSnapshot = useRef(draftSnapshot("", "", null, null));

  function currentDraft() {
    return draftSnapshot(transcript, title, analysis, audioFile);
  }

  function confirmReplace() {
    return (
      (!recording && currentDraft() === savedSnapshot.current) ||
      window.confirm("Discard the unsaved meeting changes and recording?")
    );
  }

  const discardCapture = useCallback(() => {
    const active = recorder.current;
    if (active) {
      active.onstop = null;
      if (active.state !== "inactive") active.stop();
      recorder.current = null;
    }
    capture.current?.abort();
    capture.current = null;
  }, []);

  const clearPrivateState = useCallback(() => {
    discardCapture();
    setRecording(false);
    setTranscript("");
    setAnalysis(null);
    setTitle("");
    setAudioFile(null);
    setHistory([]);
    setHistoryQuery("");
    setCurrentId(null);
    setError("");
    setNotice("");
    setBusy("");
    setView("new");
    setSource("upload");
    savedSnapshot.current = draftSnapshot("", "", null, null);
  }, [discardCapture]);

  useEffect(() => () => discardCapture(), [discardCapture]);

  useEffect(() => {
    const player = audioPreview.current;
    if (!player || !audioFile) return;
    const url = URL.createObjectURL(audioFile);
    player.src = url;
    return () => {
      player.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [audioFile, view]);

  useEffect(() => {
    if (!firebaseReady) return;
    return getFirebaseAuth().onAuthStateChanged((value) => {
      if (authUid.current && authUid.current !== (value?.uid || null)) {
        clearPrivateState();
      }
      authUid.current = value?.uid || null;
      setUser(value);
      setAuthLoading(false);
    });
  }, [clearPrivateState]);

  const refreshCapabilities = useCallback(() => {
    return getCapabilities()
      .then((next) => {
        setCapabilities(next);
        setCapabilityError("");
      })
      .catch(() => {
        setCapabilityError(
          "Could not check model availability. Retry when the API is awake.",
        );
      });
  }, []);

  useEffect(() => {
    void refreshCapabilities();
    window.addEventListener("focus", refreshCapabilities);
    return () => window.removeEventListener("focus", refreshCapabilities);
  }, [refreshCapabilities]);

  async function loadHistory() {
    if (!user) return;
    if (recording && !window.confirm("Stop and discard the current recording?"))
      return;
    discardCapture();
    setRecording(false);
    setError("");
    setBusy("Loading meetings");
    try {
      setHistory(await api<Meeting[]>(user, "/api/meetings?limit=100"));
      setView("history");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy("");
    }
  }

  async function openMeeting(id: string) {
    if (!user) return;
    if (!confirmReplace()) return;
    setError("");
    setBusy("Opening meeting");
    try {
      const meeting = await api<Meeting>(
        user,
        `/api/meetings/${encodeURIComponent(id)}`,
      );
      const nextTranscript = meeting.transcript || "";
      const nextAnalysis = meeting.analysis || legacyAnalysis(meeting);
      const nextTitle = meeting.title || "Untitled meeting";
      setTranscript(nextTranscript);
      setSource("paste");
      setAnalysis(nextAnalysis);
      setTitle(nextTitle);
      setAudioFile(null);
      savedSnapshot.current = draftSnapshot(
        nextTranscript,
        nextTitle,
        nextAnalysis,
        null,
      );
      setCurrentId(meeting.id);
      setView("new");
      setNotice("Meeting loaded. Review or export your notes.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy("");
    }
  }

  function newMeeting() {
    if (!confirmReplace()) return;
    discardCapture();
    setRecording(false);
    setTranscript("");
    setAnalysis(null);
    setTitle("");
    setCurrentId(null);
    setAudioFile(null);
    setError("");
    setNotice("");
    setView("new");
    savedSnapshot.current = draftSnapshot("", "", null, null);
  }

  function stopRecording() {
    const active = recorder.current;
    if (active && active.state !== "inactive") active.stop();
  }

  async function startRecording(input: CaptureSource) {
    if (capture.current) return;
    const controller = new AbortController();
    capture.current = controller;
    setError("");
    setNotice("");
    try {
      const { audio, endTracks, release } = await captureAudio(
        input,
        includeMicrophone,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const chunks: Blob[] = [];
      const type = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
      const instance = new MediaRecorder(
        audio,
        type ? { mimeType: type } : undefined,
      );
      instance.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      const stopWhenSharingEnds = () => {
        if (instance.state !== "inactive") instance.stop();
      };
      instance.onstop = () => {
        release();
        recorder.current = null;
        capture.current = null;
        setRecording(false);
        if (!chunks.length) {
          setError(
            "No audio was saved. Check your audio source and try again.",
          );
          return;
        }
        const blob = new Blob(chunks, {
          type: instance.mimeType || "audio/webm",
        });
        const extension = blob.type.includes("mp4")
          ? "mp4"
          : blob.type.includes("ogg")
            ? "ogg"
            : "webm";
        setAudioFile(
          new File([blob], `meeting-${Date.now()}.${extension}`, {
            type: blob.type,
          }),
        );
        setNotice("Recording ready. Play it back before transcribing.");
      };
      for (const track of endTracks) {
        track.addEventListener("ended", stopWhenSharingEnds, { once: true });
      }
      recorder.current = instance;
      instance.start();
      setAudioFile(null);
      setRecording(true);
    } catch (error) {
      if (capture.current === controller) {
        discardCapture();
        setRecording(false);
        setError(
          error instanceof CaptureError
            ? error.message
            : input === "shared"
              ? "The browser did not start sharing audio. Choose a meeting tab with audio sharing enabled, or upload a recording."
              : "Microphone recording could not start. Check microphone access, or upload audio instead.",
        );
      }
    }
  }

  async function transcribe() {
    if (!user || !audioFile) return;
    setError("");
    setNotice("");
    setBusy("Transcribing audio");
    try {
      const form = new FormData();
      form.append("file", audioFile);
      const result = await api<{ transcript: string }>(
        user,
        "/api/transcribe",
        { method: "POST", body: form },
      );
      setTranscript(result.transcript);
      setSource("paste");
      setAnalysis(null);
      setNotice("Transcript ready. Read it through, then generate notes.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy("");
    }
  }

  async function analyze() {
    if (!user || transcript.trim().length < 20) {
      setError("Add at least 20 characters of transcript first.");
      return;
    }
    setError("");
    setNotice("");
    setBusy("Generating notes");
    try {
      const result = await api<Analysis>(user, "/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, provider }),
      });
      setAnalysis(result);
      setTitle(result.title);
      setNotice(
        "Notes generated. Review every decision and owner before saving.",
      );
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy("");
    }
  }

  async function save() {
    if (!user || !analysis) return;
    const submittedSnapshot = currentDraft();
    setError("");
    setBusy("Saving meeting");
    try {
      const saved = await api<{ id: string }>(
        user,
        currentId
          ? `/api/meetings/${encodeURIComponent(currentId)}`
          : "/api/meetings",
        {
          method: currentId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim() || analysis.title,
            transcript,
            analysis: { ...analysis, title: title.trim() || analysis.title },
          }),
        },
      );
      setCurrentId(saved.id);
      savedSnapshot.current = submittedSnapshot;
      setNotice("Meeting saved to your private history.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy("");
    }
  }

  function download() {
    if (!analysis) return;
    const content =
      meetingMarkdown({ ...analysis, title: title || analysis.title }) +
      `\n\n## Transcript\n\n${transcript}`;
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(title || "meeting-notes").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const updateAnalysis = (
    field: keyof Analysis,
    value: Analysis[keyof Analysis],
  ) =>
    setAnalysis((current) => (current ? { ...current, [field]: value } : null));
  const visibleHistory = history.filter((item) =>
    `${item.title} ${item.overview || ""}`
      .toLowerCase()
      .includes(historyQuery.trim().toLowerCase()),
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <span />
            <span />
            <span />
          </span>
          <span>
            meeting<span className="brand-light">intelligence</span>
          </span>
        </Link>
        <div className="app-header-right">
          <a
            href="https://github.com/SurajMoreTech/AI_internship-main"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={17} />
          </a>
          {user && (
            <>
              <span>{user.displayName || user.email}</span>
              <button
                onClick={() => {
                  if (confirmReplace()) getFirebaseAuth().signOut();
                }}
                title="Sign out"
              >
                <LogOut size={17} />
              </button>
            </>
          )}
        </div>
      </header>
      {authLoading ? (
        <div className="signed-out">Loading workspace…</div>
      ) : !user ? (
        <div className="signed-out">
          <div className="signed-out-card">
            <div className="workspace-eyebrow">YOUR PERSONAL WORKSPACE</div>
            <h1>Meetings, made clearer.</h1>
            <p>
              Sign in with Google to save your transcripts and notes to your own
              meeting history. You can still explore the public product preview
              on the home page.
            </p>
            {firebaseReady ? (
              <button
                className="button-primary"
                onClick={async () => {
                  setError("");
                  try {
                    await signIn();
                  } catch (err) {
                    setError(
                      err instanceof FirebaseError &&
                        err.code === "auth/popup-blocked"
                        ? "Your browser blocked the Google sign-in window. Open this page in Chrome or Edge, or allow pop-ups for this site, then try again."
                        : err instanceof FirebaseError &&
                            err.code === "auth/unauthorized-domain"
                          ? "Google sign-in is not enabled for this website address yet. Please contact the site owner to authorize this domain, then try again."
                          : message(err),
                    );
                  }
                }}
              >
                Continue with Google <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <div className="notice">
                Add Firebase web configuration in <code>web/.env.local</code> to
                enable sign-in.
              </div>
            )}
            {error && (
              <div className="notice error" role="alert">
                {error}
              </div>
            )}
            <p>
              <Link className="inline-link" href="/">
                ← Back to the site
              </Link>
            </p>
          </div>
        </div>
      ) : (
        <div className="app-layout">
          <aside className="app-sidebar">
            <div className="sidebar-label">WORKSPACE</div>
            <button
              className={`sidebar-item ${view === "new" ? "active" : ""}`}
              onClick={newMeeting}
            >
              <Plus size={17} /> New meeting
            </button>
            <button
              className={`sidebar-item ${view === "history" ? "active" : ""}`}
              onClick={loadHistory}
            >
              <History size={17} /> Meeting history
            </button>
            <div className="sidebar-bottom">
              Built by{" "}
              <a
                className="inline-link"
                href="https://github.com/SurajMoreTech"
                target="_blank"
                rel="noreferrer"
              >
                Suraj More ↗
              </a>
              <br />
              Open source on GitHub
            </div>
          </aside>
          <main className="app-content">
            <nav
              className="mobile-workspace-nav"
              aria-label="Workspace navigation"
            >
              <button
                className={view === "new" ? "active" : ""}
                onClick={newMeeting}
              >
                <Plus size={16} /> New meeting
              </button>
              <button
                className={view === "history" ? "active" : ""}
                onClick={loadHistory}
              >
                <History size={16} /> History
              </button>
            </nav>
            <div className="workspace-eyebrow">
              MEETING WORKSPACE / {view === "new" ? "NEW SESSION" : "HISTORY"}
            </div>
            <h1 className="workspace-title">
              {view === "new"
                ? "A new meeting, clearly captured."
                : "Your meeting history."}
            </h1>
            <p className="workspace-lede">
              {view === "new"
                ? "Start with audio or a transcript. The notes are yours to review and refine."
                : "Previously saved meetings, available when you need them."}
            </p>
            {error && (
              <div className="notice error" role="alert">
                {error}
              </div>
            )}
            {notice && (
              <div className="notice" role="status">
                {notice}
              </div>
            )}
            {view === "history" ? (
              <>
                <div className="history-toolbar">
                  <input
                    type="search"
                    aria-label="Search recent meetings"
                    placeholder="Search titles and notes…"
                    value={historyQuery}
                    onChange={(event) => setHistoryQuery(event.target.value)}
                  />
                  <span>RECENT 100</span>
                </div>
                {busy && <p className="helper">{busy}…</p>}
                {!busy &&
                  (history.length ? (
                    visibleHistory.length ? (
                      <div className="history-list">
                        {visibleHistory.map((item) => (
                          <button
                            key={item.id}
                            className="history-item"
                            onClick={() => openMeeting(item.id)}
                          >
                            <div>
                              <strong>{item.title}</strong>
                              <p className="helper">
                                {item.overview || "Open notes and transcript"}
                              </p>
                            </div>
                            <span>{item.date || "Saved meeting"} ↗</span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        No meetings match that search.
                      </div>
                    )
                  ) : (
                    <div className="empty-state">
                      No saved meetings yet.{" "}
                      <button className="inline-link" onClick={newMeeting}>
                        Create your first one →
                      </button>
                    </div>
                  ))}
              </>
            ) : (
              <div className="workspace-grid">
                <div>
                  <section className="panel">
                    <div className="panel-head">
                      <h2>01 / Source material</h2>
                      <span className="panel-tag">REVIEW BEFORE ANALYSIS</span>
                    </div>
                    <div className="source-tabs">
                      <button
                        className={source === "upload" ? "selected" : ""}
                        onClick={() => {
                          discardCapture();
                          setSource("upload");
                        }}
                        disabled={recording}
                      >
                        <UploadCloud size={14} /> Upload
                      </button>
                      <button
                        className={source === "record" ? "selected" : ""}
                        onClick={() => setSource("record")}
                      >
                        <Mic2 size={14} /> Record
                      </button>
                      <button
                        className={source === "paste" ? "selected" : ""}
                        onClick={() => {
                          discardCapture();
                          setSource("paste");
                        }}
                        disabled={recording}
                      >
                        <BookOpenText size={14} /> Paste text
                      </button>
                    </div>
                    {source === "upload" && (
                      <div className="upload-box">
                        <UploadCloud size={24} />
                        <strong>Bring in your audio</strong>
                        <span>
                          WAV, MP3, MP4, WebM, OGG, or FLAC · up to 24 MB
                        </span>
                        <input
                          type="file"
                          accept="audio/*,.m4a"
                          aria-label="Choose audio file"
                          onChange={(event) =>
                            setAudioFile(event.target.files?.[0] || null)
                          }
                        />
                        {audioFile && <span>Selected: {audioFile.name}</span>}
                      </div>
                    )}
                    {source === "record" && (
                      <div className="upload-box">
                        <AudioLines size={27} />
                        <strong>
                          {recording
                            ? "Recording in progress"
                            : audioFile
                              ? "Recording ready"
                              : "Choose what to record"}
                        </strong>
                        <span>
                          Microphone records sound from your mic. For Meet or
                          Zoom in a browser tab, share that tab and turn on
                          <strong> Share tab audio</strong>. Ask participants
                          before recording. Only audio is saved.
                        </span>
                        {recording ? (
                          <button
                            className="button-secondary"
                            onClick={stopRecording}
                          >
                            <Square size={14} /> Stop recording
                          </button>
                        ) : (
                          <>
                            <div className="workspace-actions capture-actions">
                              <button
                                className="button-secondary"
                                onClick={() => startRecording("microphone")}
                              >
                                <Mic2 size={14} /> Record microphone
                              </button>
                              <button
                                className="button-secondary"
                                onClick={() => startRecording("shared")}
                              >
                                <AudioLines size={14} /> Share tab audio
                              </button>
                            </div>
                            <label className="capture-option">
                              <input
                                type="checkbox"
                                checked={includeMicrophone}
                                onChange={(event) =>
                                  setIncludeMicrophone(event.target.checked)
                                }
                              />
                              Include my microphone with shared audio
                            </label>
                          </>
                        )}
                      </div>
                    )}
                    {source === "paste" && (
                      <textarea
                        className="transcript-field"
                        aria-label="Meeting transcript"
                        placeholder="Paste or review the meeting transcript here…"
                        value={transcript}
                        onChange={(event) => {
                          setTranscript(event.target.value);
                          setAnalysis(null);
                        }}
                      />
                    )}
                    {audioFile && (
                      <audio
                        ref={audioPreview}
                        className="capture-preview"
                        controls
                        preload="metadata"
                        aria-label="Listen to your audio before transcribing"
                      />
                    )}
                    <div className="workspace-actions">
                      {audioFile && source !== "paste" && (
                        <button
                          className="button-primary"
                          onClick={transcribe}
                          disabled={
                            Boolean(busy) ||
                            recording ||
                            capabilities?.transcription === false
                          }
                          aria-describedby="audio-processing-note"
                        >
                          Transcribe audio <ArrowRight size={17} />
                        </button>
                      )}
                      {source === "paste" && (
                        <button
                          className="button-primary"
                          onClick={analyze}
                          disabled={Boolean(busy)}
                          aria-describedby="notes-processing-note"
                        >
                          Generate notes <ArrowRight size={17} />
                        </button>
                      )}
                      {source === "paste" && !transcript && (
                        <button
                          className="button-secondary"
                          onClick={() => setTranscript(example)}
                        >
                          Load example text
                        </button>
                      )}
                      <span className="helper">
                        {busy ||
                          (source === "paste"
                            ? `${transcript.length} characters`
                            : "Transcript can be edited before analysis")}
                      </span>
                    </div>
                    {source === "paste" && (
                      <p id="notes-processing-note" className="helper">
                        Generating notes sends this transcript to{" "}
                        {provider === "gemini" ? "Google Gemini" : "Groq"}.
                      </p>
                    )}
                    {audioFile && source !== "paste" && (
                      <p id="audio-processing-note" className="helper">
                        {capabilities?.transcription === false
                          ? "Transcription is unavailable until Groq is configured. You can still play back your recording."
                          : "Transcribing sends this audio to Groq."}
                      </p>
                    )}
                  </section>
                  <MeetingShare
                    transcript={transcript}
                    analysis={analysis}
                    title={title}
                    audio={audioFile}
                  />
                  {analysis && (
                    <section className="panel" style={{ marginTop: 22 }}>
                      <div className="panel-head">
                        <h2>02 / Meeting notes</h2>
                        <span className="panel-tag">EDIT BEFORE YOU SAVE</span>
                      </div>
                      <input
                        className="model-select result-title"
                        aria-label="Meeting title"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                      />
                      <div className="note-section">
                        <h3>OVERVIEW</h3>
                        <textarea
                          className="transcript-field"
                          style={{ minHeight: 110 }}
                          aria-label="Overview"
                          value={analysis.overview}
                          onChange={(event) =>
                            updateAnalysis("overview", event.target.value)
                          }
                        />
                      </div>
                      {(
                        [
                          ["DECISIONS", "decisions"],
                          ["KEY POINTS", "key_points"],
                          ["OPEN QUESTIONS", "open_questions"],
                        ] as const
                      ).map(([label, field]) => (
                        <div className="note-section" key={field}>
                          <h3>{label}</h3>
                          <textarea
                            className="transcript-field"
                            style={{ minHeight: 95 }}
                            aria-label={label}
                            value={analysis[field].join("\n")}
                            onChange={(event) =>
                              updateAnalysis(
                                field,
                                event.target.value
                                  .split("\n")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              )
                            }
                          />
                          <p className="helper">One item per line</p>
                        </div>
                      ))}
                      <div className="note-section">
                        <h3>ACTION ITEMS</h3>
                        {analysis.action_items.map((item, index) => (
                          <div className="action-edit" key={index}>
                            <input
                              aria-label={`Action ${index + 1} task`}
                              value={item.task}
                              onChange={(event) => {
                                const items = [...analysis.action_items];
                                items[index] = {
                                  ...item,
                                  task: event.target.value,
                                };
                                updateAnalysis("action_items", items);
                              }}
                            />
                            <input
                              aria-label={`Action ${index + 1} owner`}
                              placeholder="Owner"
                              value={item.owner || ""}
                              onChange={(event) => {
                                const items = [...analysis.action_items];
                                items[index] = {
                                  ...item,
                                  owner: event.target.value || null,
                                };
                                updateAnalysis("action_items", items);
                              }}
                            />
                            <input
                              aria-label={`Action ${index + 1} due date`}
                              placeholder="Due date"
                              value={item.due_date || ""}
                              onChange={(event) => {
                                const items = [...analysis.action_items];
                                items[index] = {
                                  ...item,
                                  due_date: event.target.value || null,
                                };
                                updateAnalysis("action_items", items);
                              }}
                            />
                          </div>
                        ))}
                        <button
                          className="button-secondary"
                          onClick={() =>
                            updateAnalysis("action_items", [
                              ...analysis.action_items,
                              { task: "", owner: null, due_date: null },
                            ])
                          }
                        >
                          + Add action
                        </button>
                      </div>
                      {Boolean(analysis.source_quotes?.length) && (
                        <div className="note-section">
                          <h3>SOURCE LINES</h3>
                          <p className="helper">
                            Exact lines from the transcript to check against the
                            generated notes.
                          </p>
                          <div className="source-quotes">
                            {analysis.source_quotes?.map((quote, index) => (
                              <blockquote key={`${index}-${quote}`}>
                                {quote}
                              </blockquote>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="workspace-actions">
                        <button
                          className="button-primary"
                          onClick={save}
                          disabled={Boolean(busy)}
                        >
                          <Save size={16} /> Save meeting
                        </button>
                        <button className="button-secondary" onClick={download}>
                          <Download size={16} /> Download Markdown
                        </button>
                      </div>
                    </section>
                  )}
                </div>
                <aside>
                  <div className="panel">
                    <div className="panel-head">
                      <h2>Model choice</h2>
                    </div>
                    <select
                      className="model-select"
                      aria-label="Provider for meeting notes"
                      value={provider}
                      onChange={(event) =>
                        setProvider(event.target.value as "groq" | "gemini")
                      }
                    >
                      <option
                        value="groq"
                        disabled={capabilities?.summary.groq === false}
                      >
                        Groq · GPT-OSS 120B
                      </option>
                      <option
                        value="gemini"
                        disabled={capabilities?.summary.gemini === false}
                      >
                        Gemini
                        {capabilities?.summary.gemini === false
                          ? " (configure key)"
                          : ""}
                      </option>
                    </select>
                    <p className="helper">
                      Models can make mistakes. Check names, dates, and
                      commitments against the transcript.
                    </p>
                    {capabilityError && (
                      <p className="helper" role="status">
                        {capabilityError}
                      </p>
                    )}
                    <button
                      className="inline-link"
                      onClick={refreshCapabilities}
                    >
                      Refresh model availability
                    </button>
                  </div>
                  <div className="panel" style={{ marginTop: 20 }}>
                    <div className="panel-head">
                      <h2>Built in the open</h2>
                    </div>
                    <p className="helper">
                      Explore the implementation and follow the project’s
                      evolution.
                    </p>
                    <a
                      className="inline-link"
                      href="https://github.com/SurajMoreTech/AI_internship-main"
                      target="_blank"
                      rel="noreferrer"
                    >
                      View project on GitHub ↗
                    </a>
                  </div>
                </aside>
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}

function message(err: unknown) {
  return err instanceof Error
    ? err.message
    : "Something went wrong. Please try again.";
}
function legacyAnalysis(meeting: Meeting): Analysis {
  return {
    title: meeting.title,
    overview: meeting.summary || "",
    decisions: [],
    key_points: [],
    action_items: [],
    open_questions: [],
    source_quotes: [],
  };
}

function draftSnapshot(
  transcript: string,
  title: string,
  analysis: Analysis | null,
  audioFile: File | null,
) {
  return JSON.stringify({
    transcript,
    title,
    analysis,
    audio: audioFile
      ? [audioFile.name, audioFile.size, audioFile.lastModified]
      : null,
  });
}
