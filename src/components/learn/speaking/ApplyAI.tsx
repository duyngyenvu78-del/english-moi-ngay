"use client";

import { useEffect, useState } from "react";
import { CorrectionBox } from "@/components/tutor/CorrectionBox";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, SpeakButton } from "@/components/ui/kit";
import { SEED_WORDS } from "@/data/seed";
import { markDone } from "@/lib/schedule";
import * as speaking from "@/lib/speaking";
import { getState, track } from "@/lib/storage";
import { useMic } from "@/lib/useMic";
import { allWords, defaultLevel } from "@/lib/words";
import type { Correction, LessonRecap, RecapItem, Word } from "@/types";

const toItem = (w: Word): RecapItem => ({ text: w.word, meaning: w.meaning, example: w.example });

/** The last lesson if there is one, otherwise the latest words studied, otherwise starter words. */
function pickLesson(): LessonRecap {
  const state = getState();
  if (state.lastLesson?.items.length) return state.lastLesson;
  const learned = allWords(state)
    .filter((w) => state.srs[w.id]?.reviews)
    .sort((a, b) => state.srs[b.id].learnedOn.localeCompare(state.srs[a.id].learnedOn));
  if (learned.length >= 3) return { title: "Từ bạn mới học", items: learned.slice(0, 5).map(toItem) };
  const starters = SEED_WORDS.filter((w) => w.level === defaultLevel(state)).slice(0, 3);
  return { title: "Từ khởi động", items: starters.map(toItem) };
}

export function ApplyAI() {
  const [lesson] = useState(pickLesson);
  const [questions, setQuestions] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{ answer: string; used: boolean; correction: Correction; demo: boolean } | null>(null);
  const [score, setScore] = useState<boolean[]>([]);

  const item = lesson.items[index];
  const question = questions?.[index];

  const submit = async (raw: string) => {
    const answer = raw.trim().slice(0, 600);
    if (!answer || !question || busy || result) return;
    setInput(answer);
    setBusy(true);
    const outcome = await speaking.grade(question, item, answer);
    setNotice(outcome.notice ?? "");
    setResult({ answer, demo: outcome.demo, ...outcome.data });
    setBusy(false);
    track({ messages: 1 });
  };

  const mic = useMic((text) => void submit(text));

  useEffect(() => {
    let alive = true;
    speaking.questionsFor(lesson.title, lesson.items).then((r) => {
      if (!alive) return;
      setQuestions(r.data);
      setNotice(r.notice ?? "");
    });
    return () => {
      alive = false;
    };
  }, [lesson]);

  const next = () => {
    setScore([...score, result!.used]);
    if (index + 1 === lesson.items.length) markDone("apply");
    setIndex(index + 1);
    setResult(null);
    setInput("");
  };

  if (!item) {
    return (
      <Card className="space-y-3 text-center">
        <p className="text-4xl">🏆</p>
        <p className="text-lg font-bold">
          Bạn dùng đúng {score.filter(Boolean).length}/{lesson.items.length} mục vừa học
        </p>
        <ul className="space-y-1 text-sm">
          {lesson.items.map((i, n) => (
            <li key={i.text}>
              {score[n] ? "✅" : "🔁"} {i.text}
            </li>
          ))}
        </ul>
        <Button
          onClick={() => {
            setIndex(0);
            setScore([]);
          }}
        >
          Luyện lại
        </Button>
      </Card>
    );
  }

  return (
    <>
      <Card className="space-y-2">
        <p className="text-xs font-bold text-slate-400">
          {lesson.title} · {index + 1}/{lesson.items.length}
        </p>
        <div className="flex flex-wrap gap-2">
          {lesson.items.map((i, n) => (
            <span key={i.text} className={`rounded-full px-3 py-1 text-sm font-semibold ${n === index ? "bg-brand text-white" : "bg-slate-100 text-slate-500"}`}>
              {i.text}
            </span>
          ))}
        </div>
        <p className="text-sm text-slate-500">{item.meaning}</p>
      </Card>

      <Card className="space-y-3">
        {question ? (
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">🤖 {question}</p>
            <SpeakButton text={question} />
          </div>
        ) : (
          <p className="animate-pulse text-slate-400">AI đang dựng tình huống…</p>
        )}
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(input);
          }}
        >
          <button
            type="button"
            aria-label={mic.listening ? "Dừng ghi" : "Nói"}
            disabled={!question || busy || !!result}
            onClick={() => (mic.listening ? mic.stop() : void mic.start())}
            className={`inline-flex size-12 shrink-0 items-center justify-center rounded-full text-white ${mic.listening ? "animate-pulse bg-[#e11d48]" : "bg-brand"}`}
          >
            <Icon name="mic" className="size-6" />
          </button>
          <input
            value={mic.interim || input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!question || busy || !!result}
            placeholder="Nói hoặc gõ câu trả lời…"
            aria-label="Câu trả lời"
            maxLength={600}
            className="min-h-12 min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4"
          />
          <button type="submit" aria-label="Chấm" disabled={!question || !input.trim() || busy || !!result} className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <Icon name="send" />
          </button>
        </form>
        {(mic.error || notice) && (
          <p role="status" className="rounded-xl bg-amber-50 p-2 text-xs text-amber-800">
            {mic.error || notice}
          </p>
        )}
        {busy && <p className="animate-pulse text-sm text-slate-400">Đang chấm…</p>}
        {result && (
          <div className="animate-pop space-y-2">
            <p role="status" className={`rounded-2xl p-3 font-bold ${result.used ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
              {result.used ? `✅ Đã dùng “${item.text}”` : `❌ Chưa dùng đúng “${item.text}”`}
              {!result.used && item.example && <span className="block text-sm font-normal">Gợi ý: {item.example}</span>}
            </p>
            {result.demo && <p className="text-xs text-slate-500">Chế độ Demo chỉ kiểm tra từ/mẫu câu có xuất hiện, chưa xét nghĩa.</p>}
            <CorrectionBox correction={result.correction} />
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={() => setResult(null)}>
                Thử lại
              </Button>
              <Button onClick={next}>{index + 1 === lesson.items.length ? "Tổng kết" : "Câu tiếp"}</Button>
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
