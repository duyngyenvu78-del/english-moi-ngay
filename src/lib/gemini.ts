/** Shared Gemini REST call, used by the browser (user key) and by /api/chat (server key). */
export interface GeminiTurn {
  role: "user" | "model";
  text: string;
}

export interface GeminiRequest {
  system: string;
  turns: GeminiTurn[];
}

const MODELS = ["gemini-flash-latest", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function callGemini(apiKey: string, { system, turns }: GeminiRequest): Promise<string> {
  let lastError = new GeminiError("Không gọi được Gemini.", 500);
  for (const model of MODELS) {
    const res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(90_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
        generationConfig: { responseMimeType: "application/json" },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
      const text = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
      if (text) return text;
      lastError = new GeminiError("Gemini trả về phản hồi rỗng.", 502);
    } else {
      lastError = new GeminiError(data?.error?.message ?? `Lỗi Gemini ${res.status}`, res.status);
      // Only an unavailable or busy model is worth retrying on another one.
      if (![404, 429, 500, 503].includes(res.status)) break;
    }
  }
  throw lastError;
}

export function parseJson<T>(text: string): T {
  const cleaned = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  return JSON.parse(cleaned) as T;
}
