"use client";

import { getState } from "./storage";

export interface SpeakOptions {
  voice?: "en-US" | "en-GB";
  rate?: number;
  pitch?: number;
}

export function speak(text: string, onEnd?: () => void, options: SpeakOptions = {}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }
  const { voice, rate } = { ...getState().settings, ...options };
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice;
  u.rate = rate;
  u.pitch = options.pitch ?? 1;
  const match = synth.getVoices().find((v) => v.lang.replace("_", "-") === voice);
  if (match) u.voice = match;
  if (onEnd) u.onend = onEnd;
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

/* Minimal typings: SpeechRecognition is not part of the TS DOM lib. */
export interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function createRecognition(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = getState().settings.voice;
  rec.interimResults = true;
  rec.continuous = false;
  return rec;
}
