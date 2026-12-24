"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Card } from "@/components/ui/kit";
import { matchWords } from "@/lib/compare";
import { stopSpeaking } from "@/lib/speech";
import { track } from "@/lib/storage";
import { useMic } from "@/lib/useMic";

/**
 * Listen, repeat, compare: words the recogniser heard turn green, the rest red.
 * Give it a `key` per sentence so the recording and result reset.
 */
export function PronounceCard({
  text,
  vi,
  label,
  onListen,
  onAttempt,
  repeatLabel = "2. Đọc lại",
  replayLabel = "Nghe lại câu mình vừa đọc",
  children,
}: {
  text: string;
  vi: string;
  label: ReactNode;
  onListen: () => void;
  onAttempt?: (result: ReturnType<typeof matchWords>, heard: string) => void;
  repeatLabel?: string;
  replayLabel?: string;
  children?: ReactNode;
}) {
  const [attempt, setAttempt] = useState<{ text: string; audio?: string } | null>(null);
  const mic = useMic((heard, audio) => {
    setAttempt({ text: heard, audio });
    track({ messages: 1 });
    onAttempt?.(matchWords(text, heard), heard);
  });
  const result = attempt ? matchWords(text, attempt.text) : null;

  return (
    <Card className="space-y-3 text-center">
      <p className="text-xs font-bold text-slate-400">{label}</p>
      <p className="text-xl font-bold">
        {result
          ? result.words.map((w, i) => (
              <span key={i} className={w.ok ? "text-emerald-700" : "text-rose-600 underline decoration-wavy"}>
                {w.word}{" "}
              </span>
            ))
          : text}
      </p>
      {vi && <p className="text-sm text-slate-500">{vi}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="soft"
          onClick={() => {
            mic.cancel();
            onListen();
          }}
        >
          <Icon name="speaker" /> 1. Nghe mẫu
        </Button>
        <Button
          variant={mic.listening ? "danger" : "primary"}
          onClick={() => {
            if (mic.listening) return mic.stop();
            stopSpeaking();
            setAttempt(null);
            void mic.start();
          }}
        >
          <Icon name="mic" /> {mic.listening ? "Dừng" : repeatLabel}
        </Button>
      </div>
      {mic.interim && <p className="text-slate-500">{mic.interim}…</p>}
      {mic.error && (
        <p role="status" className="rounded-xl bg-amber-50 p-2 text-sm text-amber-800">
          {mic.error}
        </p>
      )}
      {attempt && result && (
        <div role="status" className="animate-pop space-y-2 rounded-2xl bg-slate-50 p-3 text-sm">
          <p className="text-2xl font-extrabold text-indigo-600">{result.percent}% từ khớp</p>
          <p>Máy nghe được: “{attempt.text}”</p>
          {attempt.audio && (
            <Button
              variant="ghost"
              onClick={() => {
                stopSpeaking();
                void new Audio(attempt.audio).play();
              }}
            >
              <Icon name="play" /> {replayLabel}
            </Button>
          )}
          <p className="text-xs text-slate-500">Điểm dựa trên nhận diện giọng nói, chỉ để tham khảo.</p>
        </div>
      )}
      {children}
    </Card>
  );
}
