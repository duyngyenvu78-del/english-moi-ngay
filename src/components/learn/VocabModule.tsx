"use client";

import { useState } from "react";
import { Button, Card, Chips, CopyPrompt, Progress, SpeakButton } from "@/components/ui/kit";
import { vocabPrompt } from "@/data/prompts";
import { focusDay } from "@/lib/course";
import { dayKey } from "@/lib/date";
import { isMastered } from "@/lib/srs";
import { updateSettings, useAppState } from "@/lib/storage";
import { allWords, buildSession, defaultLevel, levelUpSuggestion, matches, type DeckFilter } from "@/lib/words";
import { LEVELS, TOPICS, type Word } from "@/types";
import { AddWordsSheet } from "./AddWordsSheet";
import { Flashcards } from "./Flashcards";
import { WordDetails } from "./WordDetails";

const GOALS = [10, 20, 30, 50] as const;

export function VocabModule() {
  const state = useAppState();
  const [filter, setFilter] = useState<DeckFilter>(() => ({ level: defaultLevel(state), topic: "all" }));
  const [queue, setQueue] = useState<{ words: Word[]; assigned: boolean } | null>(null);
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(20);

  if (queue) return <Flashcards initial={queue.words} assigned={queue.assigned} onExit={() => setQueue(null)} />;

  const assignedIds = focusDay(state)?.day.content.words ?? [];
  const assigned = assignedIds.flatMap((id) => allWords(state).filter((w) => w.id === id));
  const unlearned = assigned.filter((w) => !state.srs[w.id]?.reviews);

  const session = buildSession(state, filter);
  const learnedToday = state.activity[dayKey()]?.newWords ?? 0;
  const suggestion = levelUpSuggestion(state, filter.level);
  const inFilter = allWords(state).filter((w) => matches(w, filter));
  const unseen = inFilter.filter((w) => !state.srs[w.id]).length;
  const q = search.trim().toLowerCase();
  const list = q ? allWords(state).filter((w) => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q)) : inFilter;

  return (
    <div className="space-y-3">
      {assigned.length > 0 && (
        <Card className="space-y-2 border-indigo-200 bg-indigo-50">
          <p className="font-bold">📌 Từ trong lịch hôm nay</p>
          <p className="text-sm text-slate-600">{assigned.map((w) => w.word).join(" · ")}</p>
          <Button className="w-full" onClick={() => setQueue({ words: unlearned.length ? unlearned : assigned, assigned: true })}>
            {unlearned.length ? `Học ${unlearned.length} từ được giao` : `Ôn lại ${assigned.length} từ được giao`}
          </Button>
        </Card>
      )}
      <Chips
        options={[{ value: "all", label: "Tất cả" }, ...LEVELS.map((l) => ({ value: l, label: l }))]}
        value={filter.level}
        onChange={(level) => setFilter({ ...filter, level: level as DeckFilter["level"] })}
      />
      <select
        aria-label="Chủ đề"
        value={filter.topic}
        onChange={(e) => setFilter({ ...filter, topic: e.target.value })}
        className="min-h-11 w-full rounded-xl border border-slate-200 bg-surface px-3"
      >
        <option value="all">Mọi chủ đề</option>
        {Object.entries(TOPICS).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>

      <Card className="space-y-3">
        <p className="font-semibold">Nạp từ mỗi ngày</p>
        <Chips wrap options={GOALS.map((g) => ({ value: g, label: `${g} từ` }))} value={state.settings.dailyWords} onChange={(dailyWords) => updateSettings({ dailyWords })} />
        <Progress value={learnedToday} max={state.settings.dailyWords} label="Từ mới hôm nay" />
        <p className="text-sm text-slate-500">
          Hôm nay {learnedToday}/{state.settings.dailyWords} từ mới · {session.due.length} từ đến hạn ôn · {unseen} từ chưa học trong bộ này
        </p>
        {session.queue.length > 0 ? (
          <Button className="w-full" onClick={() => setQueue({ words: session.queue, assigned: false })}>
            Học flashcard ({session.queue.length} thẻ)
          </Button>
        ) : unseen > 0 ? (
          <Button className="w-full" variant="soft" onClick={() => setQueue({ words: buildSession(state, filter, 10).queue, assigned: false })}>
            Đã đạt mục tiêu 🎉 Học thêm {Math.min(10, unseen)} từ
          </Button>
        ) : (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Bạn đã học hết bộ này. Tạo thêm từ mới hoặc đổi cấp độ.</p>
        )}
      </Card>

      {suggestion && (
        <Card className="flex items-center justify-between gap-3 border-emerald-200 bg-emerald-50">
          <p className="text-sm">Bạn nhớ rất tốt! Thử nâng lên {suggestion}?</p>
          <Button variant="ghost" onClick={() => setFilter({ ...filter, level: suggestion })}>
            Lên {suggestion}
          </Button>
        </Card>
      )}

      <div className="flex items-center gap-2">
        <Button className="flex-1" onClick={() => setAdding(true)}>
          ✨ AI Tạo thêm từ mới
        </Button>
        <CopyPrompt
          prompt={() =>
            vocabPrompt(
              filter.level === "all" ? defaultLevel(state) : filter.level,
              filter.topic in TOPICS ? (filter.topic as keyof typeof TOPICS) : "daily",
              20,
              inFilter.map((w) => w.word),
            )
          }
        />
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={`Tìm trong ${allWords(state).length} từ…`}
        aria-label="Tìm từ"
        className="min-h-11 w-full rounded-xl border border-slate-200 bg-surface px-3"
      />
      <ul className="space-y-2">
        {list.slice(0, limit).map((w) => (
          <li key={w.id}>
            <details className="rounded-2xl border border-slate-200 bg-surface">
              <summary className="flex items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {w.word} {isMastered(state.srs[w.id]) && <span title="Đã thuộc">✅</span>}
                  </p>
                  <p className="truncate text-sm text-slate-500">{w.meaning}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">{w.level}</span>
                <SpeakButton text={w.word} />
              </summary>
              <div className="border-t border-slate-100 p-3">
                <WordDetails word={w} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      {list.length > limit && (
        <Button variant="ghost" className="w-full" onClick={() => setLimit(limit + 30)}>
          Xem thêm ({list.length - limit})
        </Button>
      )}

      {adding && <AddWordsSheet initial={filter} onClose={() => setAdding(false)} />}
    </div>
  );
}
