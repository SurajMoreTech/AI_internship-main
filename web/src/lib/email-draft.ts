function base64(bytes: Uint8Array): string {
  let binary = "";
  for (let start = 0; start < bytes.length; start += 8192) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 8192));
  }
  return btoa(binary);
}

function encodedText(value: string): string {
  return base64(new TextEncoder().encode(value));
}

function folded(value: string): string {
  return value.match(/.{1,76}/g)?.join("\r\n") || "";
}

export async function emailDraft(
  recipient: string,
  title: string,
  text: string,
  audio: File | null,
): Promise<Blob> {
  if (!/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(recipient))
    throw new Error("Invalid recipient");
  const boundary = `meeting-${crypto.randomUUID()}`;
  const lines = [
    "X-Unsent: 1",
    `To: ${recipient}`,
    `Subject: =?UTF-8?B?${encodedText(title.replace(/[\r\n]/g, " ").slice(0, 160))}?=`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    folded(encodedText(text || "Meeting recording attached.")),
  ];
  if (audio) {
    const name =
      audio.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "recording.webm";
    const mime = /^audio\/[a-zA-Z0-9.+-]+$/.test(audio.type)
      ? audio.type
      : "application/octet-stream";
    lines.push(
      `--${boundary}`,
      `Content-Type: ${mime}`,
      `Content-Disposition: attachment; filename="${name}"`,
      "Content-Transfer-Encoding: base64",
      "",
      folded(base64(new Uint8Array(await audio.arrayBuffer()))),
    );
  }
  lines.push(`--${boundary}--`, "");
  return new Blob([lines.join("\r\n")], { type: "message/rfc822" });
}
