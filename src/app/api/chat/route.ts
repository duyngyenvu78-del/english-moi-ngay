import { NextResponse } from "next/server";
import { callGemini, GeminiError, type GeminiRequest } from "@/lib/gemini";

export const dynamic = "force-dynamic";

const serverKey = () => process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const MAX_CHARS = 60_000;

export function GET() {
  return NextResponse.json({ available: !!serverKey() });
}

export async function POST(req: Request) {
  const key = serverKey();
  if (!key) return NextResponse.json({ error: "Máy chủ chưa cấu hình GEMINI_API_KEY." }, { status: 503 });

  // Block other websites from spending the server's quota through a visitor's browser.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ error: "Nguồn không hợp lệ." }, { status: 403 });
  }

  const raw = await req.text();
  let body: GeminiRequest | null = null;
  try {
    body = JSON.parse(raw) as GeminiRequest;
  } catch {}
  const valid =
    raw.length <= MAX_CHARS &&
    typeof body?.system === "string" &&
    Array.isArray(body.turns) &&
    body.turns.length > 0 &&
    body.turns.every((t) => (t?.role === "user" || t?.role === "model") && typeof t.text === "string");
  if (!body || !valid) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });

  try {
    return NextResponse.json({ text: await callGemini(key, body) });
  } catch (error) {
    const status = error instanceof GeminiError ? error.status : 502;
    const message = error instanceof Error ? error.message : "Lỗi không xác định.";
    return NextResponse.json({ error: message }, { status });
  }
}
