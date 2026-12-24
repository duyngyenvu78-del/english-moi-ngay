"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { SpeakButton } from "@/components/ui/kit";
import { stopSpeaking } from "@/lib/speech";
import type { ChatMessage } from "@/types";

export function MessageBubble({ message, recording }: { message: ChatMessage; recording?: string }) {
  const [showVi, setShowVi] = useState(false);
  const { correction } = message;

  if (message.role === "ai") {
    return (
      <div className="flex max-w-[90%] items-end gap-1.5">
        <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-2">
          <p>{message.text}</p>
          {message.vi && (
            <button type="button" onClick={() => setShowVi(!showVi)} className="min-h-7 text-left text-xs text-slate-500 underline-offset-2">
              {showVi ? message.vi : "Xem tiếng Việt"}
            </button>
          )}
        </div>
        <SpeakButton text={message.text} />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-2 text-white">{message.text}</p>
      {recording && (
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            void new Audio(recording).play();
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-slate-200 px-3 text-xs font-medium"
        >
          <Icon name="play" className="size-3.5" /> Nghe lại câu mình vừa nói
        </button>
      )}
      {correction && (
        <div className={`w-full max-w-[92%] space-y-1.5 rounded-2xl border p-3 text-sm ${correction.hasError ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
          <div className="flex items-center justify-between gap-2">
            <p>
              <span className="block text-xs font-bold text-slate-500">{correction.hasError ? "✏️ Câu sửa" : "✅ Câu của bạn"}</span>
              {correction.corrected}
            </p>
            <SpeakButton text={correction.corrected} label="Nghe mẫu câu sửa" />
          </div>
          <p className="text-slate-600">{correction.explanation}</p>
          <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-1.5">
            <p>
              <span className="block text-xs font-bold text-indigo-600">😎 Native version</span>
              {correction.native}
            </p>
            <SpeakButton text={correction.native} label="Nghe mẫu bản xứ" />
          </div>
        </div>
      )}
    </div>
  );
}
