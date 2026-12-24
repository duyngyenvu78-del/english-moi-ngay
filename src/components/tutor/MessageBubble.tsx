"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { SpeakButton } from "@/components/ui/kit";
import { stopSpeaking } from "@/lib/speech";
import type { ChatMessage } from "@/types";
import { CorrectionBox } from "./CorrectionBox";

export function MessageBubble({ message, recording }: { message: ChatMessage; recording?: string }) {
  const [showVi, setShowVi] = useState(false);
  const { correction } = message;

  if (message.role === "ai") {
    return (
      <div className="flex max-w-[90%] items-end gap-1.5">
        <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-surface px-4 py-2">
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
      <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-4 py-2 text-white">{message.text}</p>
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
        <div className="w-full max-w-[92%]">
          <CorrectionBox correction={correction} />
        </div>
      )}
    </div>
  );
}
