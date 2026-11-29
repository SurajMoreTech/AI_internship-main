"use client";

import { useState } from "react";
import { Download, Mail, Share2 } from "lucide-react";
import { meetingMarkdown, type Analysis } from "@/lib/api";

export function MeetingShare({
  transcript,
  analysis,
  title,
  audio,
}: {
  transcript: string;
  analysis: Analysis | null;
  title: string;
  audio: File | null;
}) {
  const [recipient, setRecipient] = useState("");
  const [includeAudio, setIncludeAudio] = useState(false);
  const [status, setStatus] = useState("");
  const name = title.trim() || "Meeting report";
  const filename = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "meeting";
  const report = analysis ? meetingMarkdown({ ...analysis, title: name }) : "";
  const text = [report, transcript ? `Transcript\n\n${transcript}` : ""]
    .filter(Boolean)
    .join("\n\n");

  function download(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function email(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    try {
      const { emailDraft } = await import("@/lib/email-draft");
      download(
        await emailDraft(recipient, name, text, includeAudio ? audio : null),
        `${filename}.eml`,
      );
      setStatus(
        "Email draft downloaded. Open it in a mail app that supports .eml drafts, review the recipient and attachments, then send. You can also attach the downloads in Gmail.",
      );
    } catch {
      setStatus(
        "Could not prepare the email draft. Download the transcript and audio below and attach them in your email app.",
      );
    }
  }

  async function share() {
    const files: File[] = [];
    if (text)
      files.push(new File([text], `${filename}.txt`, { type: "text/plain" }));
    if (includeAudio && audio) files.push(audio);
    try {
      if (!navigator.canShare?.({ files }) || !navigator.share) {
        setStatus(
          "This browser does not support file sharing. Use the downloads or email draft instead.",
        );
        return;
      }
      await navigator.share({ title: name, files });
      setStatus("Sharing dialog closed.");
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        setStatus("Sharing did not complete. Download the files instead.");
    }
  }

  if (!transcript && !analysis && !audio) return null;
  return (
    <section className="panel share-panel" aria-labelledby="share-heading">
      <div className="panel-head">
        <h2 id="share-heading">Share & export</h2>
        <span className="panel-tag">YOUR MEETING, YOUR FILES</span>
      </div>
      <p className="helper">
        Download your files, or prepare an email to review and send yourself.
      </p>
      <div className="workspace-actions">
        {transcript && (
          <button
            className="button-secondary"
            onClick={() =>
              download(
                new Blob([transcript], { type: "text/plain;charset=utf-8" }),
                `${filename}-transcript.txt`,
              )
            }
          >
            <Download size={16} /> Transcript (.txt)
          </button>
        )}
        {analysis && (
          <button
            className="button-secondary"
            onClick={() =>
              download(
                new Blob([text], { type: "text/markdown;charset=utf-8" }),
                `${filename}-notes.md`,
              )
            }
          >
            <Download size={16} /> Notes + transcript
          </button>
        )}
        {audio && (
          <button
            className="button-secondary"
            onClick={() => download(audio, audio.name)}
          >
            <Download size={16} /> Recording
          </button>
        )}
      </div>
      <form onSubmit={email} className="share-form">
        <label htmlFor="report-recipient">Recipient email</label>
        <input
          id="report-recipient"
          className="model-select"
          type="email"
          required
          maxLength={254}
          placeholder="name@example.com"
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
        />
        {audio && (
          <label className="capture-option">
            <input
              type="checkbox"
              checked={includeAudio}
              onChange={(event) => setIncludeAudio(event.target.checked)}
            />{" "}
            Include recording when sharing or preparing email
          </label>
        )}
        <div className="workspace-actions">
          <button className="button-primary" type="submit">
            <Mail size={16} /> Prepare email draft
          </button>
          <button className="button-secondary" type="button" onClick={share}>
            <Share2 size={16} /> Share files
          </button>
        </div>
        <p className="helper">
          The email draft contains the full report. Recordings stay in this
          browser session and are not saved to meeting history. Large recordings
          may exceed your email provider’s attachment limit.
        </p>
        {status && (
          <p role="status" className="helper">
            {status}
          </p>
        )}
      </form>
    </section>
  );
}
