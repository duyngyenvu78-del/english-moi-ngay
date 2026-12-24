"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, Progress } from "@/components/ui/kit";
import { SKILL_LABELS, type Question } from "@/lib/exam";
import { speak, stopSpeaking } from "@/lib/speech";
import { useMic } from "@/lib/useMic";

/** One question at a time; no answers are revealed until the whole test is marked. */
export function ExamRunner({ questions, onSubmit, onQuit }: { questions: Question[]; onSubmit: (answers: string[]) => void; onQuit: () => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [script, setScript] = useState(false);
  const q = questions[index];
  const answer = answers[index] ?? "";
  const setAnswer = (value: string) =>
    setAnswers((all) => {
      const next = [...all];
      next[index] = value;
      return next;
    });
  const mic = useMic((text) => setAnswer(text));
  const last = index === questions.length - 1;

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Progress value={index} max={questions.length} label="Tiến độ bài thi" />
        </div>
        <button type="button" onClick={onQuit} className="min-h-9 text-sm font-semibold text-slate-500">
          Thoát
        </button>
      </div>
      <p className="text-xs font-bold text-indigo-600">
        Câu {index + 1}/{questions.length} · {SKILL_LABELS[q.skill]}
      </p>
      <p className="font-semibold">{q.prompt}</p>

      {q.type === "choice" && q.say && (
        <div className="space-y-2">
          <Button variant="soft" className="w-full" onClick={() => speak(q.say!)}>
            <Icon name="speaker" /> Nghe
          </Button>
          <button type="button" onClick={() => setScript(!script)} className="text-xs text-slate-500 underline">
            {script ? "Ẩn lời" : "Máy không phát được? Hiện lời"}
          </button>
          {script && <p className="rounded-xl bg-slate-50 p-3 text-sm">{q.say}</p>}
        </div>
      )}

      {q.type === "choice" && (
        <div className="grid gap-2" role="radiogroup" aria-label="Đáp án">
          {q.options.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={answer === option}
              onClick={() => setAnswer(option)}
              className={`min-h-12 rounded-xl border px-4 py-2 text-left text-sm font-medium transition active:scale-[0.98] ${
                answer === option ? "border-brand bg-indigo-50 text-indigo-800" : "border-slate-200 bg-surface hover:border-indigo-200"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      {q.type === "fill" && (
        <>
          <p className="text-sm text-slate-500">Gợi ý nghĩa: {q.hint}</p>
          <input value={answer} onChange={(e) => setAnswer(e.target.value)} autoCapitalize="off" autoComplete="off" spellCheck={false} aria-label="Từ cần điền" className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4" />
        </>
      )}

      {q.type === "write" && (
        <>
          <textarea value={mic.interim || answer} onChange={(e) => setAnswer(e.target.value)} rows={3} maxLength={400} aria-label="Câu của bạn" placeholder="Viết hoặc nói câu của bạn…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3" />
          <Button variant={mic.listening ? "danger" : "ghost"} onClick={() => (mic.listening ? mic.stop() : void mic.start())}>
            <Icon name="mic" /> {mic.listening ? "Dừng" : "Nói thay vì gõ"}
          </Button>
          {mic.error && <p className="text-sm text-amber-700">{mic.error}</p>}
        </>
      )}

      <Button
        className="w-full"
        disabled={!answer.trim()}
        onClick={() => {
          mic.cancel();
          stopSpeaking();
          setScript(false);
          if (last) onSubmit(answers);
          else setIndex(index + 1);
        }}
      >
        {last ? "Nộp bài" : "Câu tiếp"}
      </Button>
    </Card>
  );
}
