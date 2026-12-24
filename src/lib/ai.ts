"use client";

import { callGemini, parseJson, type GeminiRequest } from "./gemini";
import { getState } from "./storage";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY ?? "";

export type AiSource = "user-key" | "public-key" | "server" | "demo";

let serverCheck: Promise<boolean> | null = null;

function serverHasKey(): Promise<boolean> {
  serverCheck ??= fetch("/api/chat")
    .then((r) => r.json())
    .then((d: { available?: boolean }) => !!d.available)
    .catch(() => {
      serverCheck = null;
      return false;
    });
  return serverCheck;
}

export async function getAiSource(): Promise<AiSource> {
  if (getState().settings.apiKey) return "user-key";
  if (PUBLIC_KEY) return "public-key";
  return (await serverHasKey()) ? "server" : "demo";
}

export async function askJson<T>(request: GeminiRequest): Promise<T> {
  const source = await getAiSource();
  if (source === "demo") throw new Error("Chưa có Gemini API key.");
  if (source !== "server") {
    const key = source === "user-key" ? getState().settings.apiKey : PUBLIC_KEY;
    return parseJson<T>(await callGemini(key, request));
  }
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const data = (await res.json()) as { text?: string; error?: string };
  if (!res.ok || !data.text) throw new Error(data.error ?? "Máy chủ AI lỗi.");
  return parseJson<T>(data.text);
}
