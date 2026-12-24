"use client";

import { useState } from "react";
import { markDone } from "@/lib/course";
import { Button, Card, Progress, SpeakButton } from "@/components/ui/kit";
import { GRADE_LABELS, previewDays } from "@/lib/srs";
import { getState, useAppState } from "@/lib/storage";
import { gradeWord } from "@/lib/words";
import type { Grade, Word } from "@/types";
import { ApplyButton } from "./ApplyButton";
import { WordDetails } from "./WordDetails";

const STYLES: Record<Grade, string> = {
  again: "bg-rose-100 text-rose-800",
  hard: "bg-amber-100 text-amber-800",
  good: "bg-emerald-100 text-emerald-800",
  easy: "bg-sky-100 text-sky-800",
};

export function Flashcards({ initial, onExit, assigned = false }: { initial: Word[]; onExit: () => void; assigned?: boolean }) {
  const state = useAppState();
  const [queue, setQueue] = useState(initial);
  const [newAtStart] = useState(() => initial.some((w) => !getState().srs[w.id]?.reviews));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const word = queue[index];

  if (!word) {
    return (
      <Card className="space-y-3 text-center">
        <p className="text-4xl">🎉</p>
        <p className="font-bold">Xong phiên học! Bạn đã ôn {initial.length} từ.</p>
        <ApplyButton title="Từ vừa học" items={initial.slice(-5).map((w) => ({ text: w.word, meaning: w.meaning, example: w.example }))} />
        <Button variant="ghost" className="w-full" onClick={onExit}>
          Quay lại
        </Button>
      </Card>
    );
  }

  const grade = (g: Grade) => {
    gradeWord(word.id, g);
    // Forgotten cards come back at the end of this session.
    if (g === "again") setQueue([...queue, word]);
    // Session finished: tick the matching tasks in today's schedule.
    if (g !== "again" && index + 1 === queue.length) {
      markDone("review", ...(newAtStart || assigned ? (["vocab"] as const) : []));
    }
    setIndex(index + 1);
    setFlipped(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={onExit}>
          Thoát
        </Button>
        <div className="flex-1">
          <Progress value={index} max={queue.length} label="Tiến độ phiên học" />
        </div>
        <span className="text-sm text-slate-500">
          {index + 1}/{queue.length}
        </span>
      </div>

      <div className="[perspective:1200px]">
        <div className={`grid transition-transform duration-700 ease-[cubic-bezier(0.34,1.3,0.64,1)] [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
          <Card className={`col-start-1 row-start-1 flex min-h-80 flex-col items-center justify-center gap-3 [backface-visibility:hidden] ${flipped ? "pointer-events-none" : ""}`}>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">{word.level}</span>
            <p className="text-center text-4xl font-bold">{word.word}</p>
            <p className="font-mono text-slate-500">{word.ipa}</p>
            <SpeakButton text={word.word} />
            <Button variant="soft" onClick={() => setFlipped(true)} disabled={flipped}>
              Lật thẻ
            </Button>
          </Card>
          <Card className={`col-start-1 row-start-1 min-h-80 [backface-visibility:hidden] [transform:rotateY(180deg)] ${flipped ? "" : "invisible"}`}>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-2xl font-bold">{word.word}</p>
              <SpeakButton text={word.word} />
            </div>
            <WordDetails word={word} />
          </Card>
        </div>
      </div>

      {flipped && (
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(GRADE_LABELS) as Grade[]).map((g) => (
            <button key={g} type="button" onClick={() => grade(g)} className={`min-h-14 rounded-xl text-sm font-bold ${STYLES[g]}`}>
              {GRADE_LABELS[g]}
              <span className="block text-xs font-normal">{previewDays(state.srs[word.id], g)} ngày</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
