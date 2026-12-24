"use client";

import { useState } from "react";
import { Card, Chips, CopyPrompt, QuizView, SpeakButton } from "@/components/ui/kit";
import { PRONUNCIATION_PROMPT } from "@/data/prompts";
import { IPA, LINKING, SOUND_QUIZ } from "@/data/pronunciation";
import { speak } from "@/lib/speech";
import { track } from "@/lib/storage";

const VIEWS = [
  { value: "ipa", label: "Bảng IPA" },
  { value: "linking", label: "Nối âm & biến âm" },
  { value: "quiz", label: "Quiz chọn âm" },
];

export function PronunciationModule() {
  const [view, setView] = useState("ipa");
  return (
    <div className="space-y-3">
      <CopyPrompt prompt={() => PRONUNCIATION_PROMPT} />
      <Chips options={VIEWS} value={view} onChange={setView} />
      {view === "ipa" && (
        <div className="grid grid-cols-2 gap-2">
          {IPA.map((s) => (
            <button key={s.symbol} type="button" onClick={() => speak(s.words)} className="rounded-2xl border border-slate-200 bg-surface p-3 text-left active:bg-indigo-50">
              <span className="text-2xl font-bold text-indigo-700">/{s.symbol}/</span>
              <span className="block text-sm font-medium">🔊 {s.words}</span>
              <span className="block text-xs text-slate-500">{s.tip}</span>
            </button>
          ))}
        </div>
      )}
      {view === "linking" &&
        LINKING.map((rule) => (
          <Card key={rule.title} className="space-y-2">
            <h3 className="font-bold">{rule.title}</h3>
            <p className="text-sm text-slate-600">{rule.rule}</p>
            {rule.examples.map(([written, sounds]) => (
              <div key={written} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2 pl-3 text-sm">
                <span className="font-medium">{written}</span>
                <span className="ml-auto font-mono text-indigo-700">{sounds}</span>
                <SpeakButton text={written} />
              </div>
            ))}
          </Card>
        ))}
      {view === "quiz" && <QuizView questions={SOUND_QUIZ} onFinish={() => track({ quizzes: 1 })} />}
    </div>
  );
}
