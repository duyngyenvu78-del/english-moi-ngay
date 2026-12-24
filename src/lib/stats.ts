import type { AppState } from "@/types";
import { addDays, dayKey } from "./date";

const isActive = (state: AppState, key: string) => {
  const d = state.activity[key];
  return (!!d && d.reviews + d.messages + d.quizzes + d.minutes > 0) || !!state.done[key]?.length;
};

/** Consecutive active days ending today (or yesterday, so the streak isn't lost at midnight). */
export function streak(state: AppState): number {
  let offset = isActive(state, dayKey()) ? 0 : -1;
  let count = 0;
  while (isActive(state, dayKey(addDays(offset)))) {
    count++;
    offset--;
  }
  return count;
}

export function totals(state: AppState) {
  return Object.values(state.activity).reduce(
    (sum, d) => ({
      reviews: sum.reviews + d.reviews,
      minutes: sum.minutes + d.minutes,
      messages: sum.messages + d.messages,
      quizzes: sum.quizzes + d.quizzes,
      days: sum.days + 1,
    }),
    { reviews: 0, minutes: 0, messages: 0, quizzes: 0, days: 0 },
  );
}

export const lastDays = (state: AppState, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const date = addDays(i - n + 1);
    const key = dayKey(date);
    return { key, label: `${date.getDate()}/${date.getMonth() + 1}`, minutes: Math.round(state.activity[key]?.minutes ?? 0) };
  });
