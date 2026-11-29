import type { User } from "firebase/auth";

export type ActionItem = {
  task: string;
  owner: string | null;
  due_date: string | null;
};
export type Analysis = {
  title: string;
  overview: string;
  decisions: string[];
  key_points: string[];
  action_items: ActionItem[];
  open_questions: string[];
  source_quotes?: string[];
};
export type Meeting = {
  id: string;
  title: string;
  date: string;
  duration_secs: number;
  transcript: string;
  analysis?: Analysis;
  summary?: string;
  overview?: string;
};
export type Capabilities = {
  transcription: boolean;
  summary: { groq: boolean; gemini: boolean };
};

const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function getCapabilities(): Promise<Capabilities> {
  const response = await fetch(`${base}/api/capabilities`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("The API is unavailable.");
  return response.json() as Promise<Capabilities>;
}

export async function api<T>(
  user: User,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await user.getIdToken();
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...init.headers },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : `Request failed (${response.status})`,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function meetingMarkdown(analysis: Analysis): string {
  const parts = [`# ${analysis.title}`, analysis.overview];
  for (const [name, items] of [
    ["Decisions", analysis.decisions],
    ["Key points", analysis.key_points],
    ["Open questions", analysis.open_questions],
  ] as const) {
    if (items.length)
      parts.push(`## ${name}\n${items.map((item) => `- ${item}`).join("\n")}`);
  }
  if (analysis.action_items.length)
    parts.push(
      `## Action items\n${analysis.action_items.map((item) => `- ${item.task}${item.owner ? ` — ${item.owner}` : ""}${item.due_date ? ` (due ${item.due_date})` : ""}`).join("\n")}`,
    );
  if (analysis.source_quotes?.length)
    parts.push(
      `## Source lines\n${analysis.source_quotes.map((quote) => `> ${quote}`).join("\n\n")}`,
    );
  return parts.join("\n\n");
}
