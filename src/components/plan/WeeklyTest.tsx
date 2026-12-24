"use client";

import { useState } from "react";
import { Card, QuizView } from "@/components/ui/kit";
import { SEED_WORDS } from "@/data/seed";
import { addDays, dayKey } from "@/lib/date";
import { markDone } from "@/lib/schedule";
import { getState, track } from "@/lib/storage";
import { allWords, defaultLevel } from "@/lib/words";

/** Up to 8 words studied recently, topped up with starter words so there is always a test. */
function buildTest() {
  const state = getState();
  const words = allWords(state);
  const studied = words.filter((w) => state.srs[w.id]?.reviews).sort((a, b) => state.srs[b.id].learnedOn.localeCompare(state.srs[a.id].learnedOn));
  const starters = SEED_WORDS.filter((w) => w.level === defaultLevel(state) && !studied.some((s) => s.id === w.id));
  const picked = [...studied, ...starters].slice(0, 8);
  const questions = picked.map((w, i) => {
    const others = words.filter((o) => o.meaning !== w.meaning);
    const options = [others[(i * 7 + 3) % others.length].meaning, others[(i * 13 + 11) % others.length].meaning];
    const answer = (i * 5 + new Date().getDate()) % 3;
    options.splice(answer, 0, w.meaning);
    return { question: `“${w.word}” nghĩa là gì?`, say: w.word, options, answer, explain: w.example };
  });
  const weekAgo = dayKey(addDays(-6));
  return { questions, recent: studied.filter((w) => state.srs[w.id].learnedOn >= weekAgo).length };
}

export function WeeklyTest() {
  const [test] = useState(buildTest);
  return (
    <>
      <Card>
        <p className="font-bold">Kiểm tra tiến độ tuần</p>
        <p className="text-sm text-slate-500">7 ngày qua bạn đã học {test.recent} từ. Làm {test.questions.length} câu để xem nhớ được bao nhiêu.</p>
      </Card>
      <QuizView
        questions={test.questions}
        onFinish={() => {
          track({ quizzes: 1 });
          markDone("test");
        }}
      />
    </>
  );
}
