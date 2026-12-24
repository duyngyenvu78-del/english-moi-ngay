"use client";

import { useEffect, useState } from "react";
import { dayKey } from "@/lib/date";
import { update, useAppState } from "@/lib/storage";
import type { AppState } from "@/types";

const COLORS = ["#8b6cff", "#ffd74a", "#ff8a3d", "#34d399", "#f472b6", "#38bdf8"];

function newlyReached(state: AppState) {
  const today = dayKey();
  const activity = state.activity[today];
  if (!activity) return null;
  const goals = [
    { id: "words", done: activity.newWords >= state.settings.dailyWords, text: `Đủ ${state.settings.dailyWords} từ mới hôm nay!` },
    { id: "minutes", done: activity.minutes >= state.settings.dailyMinutes, text: `Đủ ${state.settings.dailyMinutes} phút học hôm nay!` },
  ];
  const goal = goals.find((g) => g.done && !state.celebrated.includes(`${today}:${g.id}`));
  return goal ? { key: `${today}:${goal.id}`, text: goal.text } : null;
}

export function Confetti() {
  return (
    <>
      {Array.from({ length: 60 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute -top-4 h-3 w-2 rounded-sm"
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: COLORS[i % COLORS.length],
              animation: `confetti ${2 + (i % 5) * 0.3}s ${(i % 10) * 0.08}s ease-in forwards`,
              "--drift": `${((i % 7) - 3) * 18}px`,
              "--spin": `${(i % 2 ? 1 : -1) * (360 + i * 20)}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}

export function Celebration() {
  const goal = newlyReached(useAppState());
  const [message, setMessage] = useState<{ key: string; text: string } | null>(null);
  const key = goal?.key;

  // Adjusting state during render (not in an effect) captures the goal before it is marked as celebrated.
  if (goal && message?.key !== goal.key) setMessage(goal);

  useEffect(() => {
    if (key) update((s) => ({ ...s, celebrated: [...s.celebrated.slice(-13), key] }));
  }, [key]);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 3500);
    return () => clearTimeout(id);
  }, [message]);

  if (!message) return null;

  return (
    <div role="status" className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      <Confetti />
      <p className="animate-pop absolute inset-x-6 top-24 mx-auto max-w-sm rounded-3xl bg-surface p-4 text-center text-lg font-extrabold shadow-2xl">🎉 {message.text}</p>
    </div>
  );
}
