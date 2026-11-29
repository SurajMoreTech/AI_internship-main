import assert from "node:assert/strict";
import { test } from "node:test";
import { emailDraft } from "../src/lib/email-draft.ts";

test("email draft preserves Unicode and original audio bytes", async () => {
  const content = "Meeting transcript: नमस्ते — launch approved";
  const bytes = new Uint8Array([0, 255, 10, 13, 42]);
  const audio = new File([bytes], "meeting.webm", { type: "audio/webm" });
  const draft = await (
    await emailDraft("reviewer@example.com", "Launch review", content, audio)
  ).text();
  assert.ok(draft.includes("X-Unsent: 1\r\n"));
  assert.ok(draft.includes("To: reviewer@example.com\r\n"));
  const bodies = [...draft.matchAll(/Content-Transfer-Encoding: base64\r\n\r\n([A-Za-z0-9+/=\r\n]+)\r\n--/g)];
  assert.equal(Buffer.from(bodies[0][1], "base64").toString("utf8"), content);
  assert.deepEqual(new Uint8Array(Buffer.from(bodies[1][1], "base64")), bytes);
  assert.ok(draft.includes('filename="meeting.webm"'));
});

test("email recipient cannot inject headers", async () => {
  await assert.rejects(
    emailDraft(
      "a@example.com\r\nBcc: hidden@example.com",
      "Title",
      "text",
      null,
    ),
  );
});
