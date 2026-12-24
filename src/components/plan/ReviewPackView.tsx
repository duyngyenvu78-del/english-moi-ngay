"use client";

import { useState } from "react";
import { WordDetails } from "@/components/learn/WordDetails";
import { Button, Card, SpeakButton } from "@/components/ui/kit";
import { SENTENCES } from "@/data/conversations";
import { GRAMMAR } from "@/data/grammar";
import { LESSONS } from "@/data/listening";
import { completeReview } from "@/lib/course";
import { getState, track, useAppState } from "@/lib/storage";
import { allWords } from "@/lib/words";
import type { ReviewPack } from "@/types";

interface Check {
  question: string;
  say?: string;
  options: string[];
  right: string;
}

/** A mastery check: every weak item must be answered correctly once; misses come back. */
function buildChecks(pack: ReviewPack): Check[] {
  const bank = allWords(getState());
  const mix = (right: string, wrong: string[], seed: number) => {
    const options = [...wrong];
    options.splice(seed % (options.length + 1), 0, right);
    return options;
  };
  const checks: Check[] = [];
  pack.words.forEach((id, i) => {
    const w = bank.find((x) => x.id === id);
    if (!w) return;
    const wrong = bank.filter((x) => x.meaning !== w.meaning).slice(i * 3 + 5, i * 3 + 7).map((x) => x.meaning);
    checks.push({ question: `“${w.word}” nghĩa là gì?`, say: w.word, options: mix(w.meaning, wrong, i + 1), right: w.meaning });
  });
  pack.grammar.forEach((title, i) => {
    const g = GRAMMAR.find((x) => x.title === title);
    if (g) checks.push({ question: `${g.title}: câu nào đúng?`, options: mix(g.mistake[1], [g.mistake[0]], i), right: g.mistake[1] });
  });
  pack.lessons.forEach((id) => {
    const lesson = LESSONS.find((l) => l.id === id);
    lesson?.questions.forEach((q) =>
      checks.push({ question: `${lesson.title}: ${q.question}`, say: lesson.lines.map((l) => l.en).join(" "), options: q.options, right: q.options[q.answer] }),
    );
  });
  pack.sentences.forEach((n, i) => {
    const s = SENTENCES[n];
    const wrong = [SENTENCES[(n + 17) % SENTENCES.length].reply, SENTENCES[(n + 41) % SENTENCES.length].reply];
    checks.push({ question: "Nghe và chọn cách đáp tự nhiên nhất", say: s.en, options: mix(s.reply, wrong, i), right: s.reply });
  });
  return checks;
}

function Checks({ pack, onDone }: { pack: ReviewPack; onDone: () => void }) {
  const [queue, setQueue] = useState(() => buildChecks(pack));
  const [picked, setPicked] = useState<string | null>(null);
  const check = queue[0];

  if (!check) {
    return (
      <Button className="w-full" onClick={onDone}>
        Hoàn thành gói ôn tập
      </Button>
    );
  }
  const correct = picked === check.right;

  return (
    <Card className="space-y-3">
      <p className="text-xs font-bold text-slate-500">Kiểm tra nhanh · còn {queue.length} câu</p>
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">{check.question}</p>
        {check.say && <SpeakButton text={check.say} />}
      </div>
      {check.options.map((option) => (
        <button
          key={option}
          type="button"
          disabled={picked !== null && option !== picked && option !== check.right}
          onClick={() => picked === null && setPicked(option)}
          className={`min-h-11 w-full rounded-xl border px-3 py-2 text-left text-sm ${
            picked !== null && option === check.right ? "border-emerald-500 bg-emerald-50" : picked === option ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-surface"
          }`}
        >
          {option}
        </button>
      ))}
      {picked !== null && (
        <Button
          className="w-full"
          onClick={() => {
            setQueue(correct ? queue.slice(1) : [...queue.slice(1), check]);
            setPicked(null);
          }}
        >
          {correct ? "Đúng rồi, tiếp tục" : "Chưa đúng, sẽ hỏi lại"}
        </Button>
      )}
    </Card>
  );
}

export function ReviewPackView({ week, pack }: { week: number; pack: ReviewPack }) {
  const bank = allWords(useAppState());
  const [studying, setStudying] = useState(true);
  const words = pack.words.flatMap((id) => bank.filter((w) => w.id === id));
  const cards = GRAMMAR.filter((g) => pack.grammar.includes(g.title));
  const lines = [
    ...LESSONS.filter((l) => pack.lessons.includes(l.id)).flatMap((l) => l.lines.map((x) => ({ en: x.en, vi: x.vi }))),
    ...pack.sentences.map((n) => ({ en: SENTENCES[n].en, vi: `${SENTENCES[n].vi} → ${SENTENCES[n].reply}` })),
  ];

  return (
    <>
      <Card className="space-y-2 border-rose-200 bg-rose-50">
        <h2 className="font-bold text-rose-800">Gói ôn tập bắt buộc · Tuần {week}</h2>
        <p className="text-sm">{pack.advice}</p>
      </Card>

      {studying ? (
        <>
          <Card className="space-y-2 text-sm">
            <h3 className="font-bold">Những câu bạn làm sai</h3>
            {pack.mistakes.map((m, i) => (
              <div key={i} className="rounded-xl bg-slate-50 p-3">
                <p>{m.question}</p>
                <p className="text-rose-600">Bạn: {m.yours}</p>
                <p className="text-emerald-700">Đúng: {m.correct}</p>
              </div>
            ))}
          </Card>
          {words.map((w) => (
            <Card key={w.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold">{w.word}</p>
                <SpeakButton text={w.word} />
              </div>
              <WordDetails word={w} />
            </Card>
          ))}
          {cards.map((g) => (
            <Card key={g.title} className="space-y-1 text-sm">
              <h3 className="font-bold">{g.title}</h3>
              <p className="font-mono text-indigo-700">{g.pattern}</p>
              <p>{g.example}</p>
              <p className="text-amber-700">{g.tip}</p>
            </Card>
          ))}
          {lines.length > 0 && (
            <Card className="space-y-2 text-sm">
              <h3 className="font-bold">Nghe lại</h3>
              {lines.map((l) => (
                <div key={l.en} className="flex items-center justify-between gap-2">
                  <p>
                    {l.en}
                    <span className="block text-slate-500">{l.vi}</span>
                  </p>
                  <SpeakButton text={l.en} />
                </div>
              ))}
            </Card>
          )}
          <Button className="w-full" onClick={() => setStudying(false)}>
            Đã đọc xong, kiểm tra nhanh
          </Button>
        </>
      ) : (
        <>
          <Checks
            pack={pack}
            onDone={() => {
              track({ quizzes: 1 });
              completeReview(week);
            }}
          />
          <Button variant="ghost" className="w-full" onClick={() => setStudying(true)}>
            Xem lại tài liệu
          </Button>
        </>
      )}
    </>
  );
}
