import type { Grade, SrsCard } from "@/types";
import { addDays, dayKey } from "./date";

export const SRS_INTERVALS = [1, 3, 7, 14, 30] as const;

export const GRADE_LABELS: Record<Grade, string> = {
  again: "Quên",
  hard: "Khó",
  good: "Ổn",
  easy: "Quá dễ",
};

function nextStage(card: SrsCard | undefined, grade: Grade): number {
  const current = card?.stage ?? -1;
  const step = { again: -Infinity, hard: 0, good: 1, easy: 2 }[grade];
  return Math.min(SRS_INTERVALS.length - 1, Math.max(0, current + step));
}

export function previewDays(card: SrsCard | undefined, grade: Grade): number {
  return SRS_INTERVALS[nextStage(card, grade)];
}

export function review(card: SrsCard | undefined, grade: Grade): SrsCard {
  const stage = nextStage(card, grade);
  return {
    stage,
    due: dayKey(addDays(SRS_INTERVALS[stage])),
    reviews: (card?.reviews ?? 0) + 1,
    lapses: (card?.lapses ?? 0) + (card && grade === "again" ? 1 : 0),
    learnedOn: card?.learnedOn ?? dayKey(),
  };
}

/** A word counts as mastered once its interval reaches 7 days. */
export const isMastered = (card: SrsCard | undefined) => !!card && card.stage >= 2;

export const isDue = (card: SrsCard | undefined) => !!card && card.due <= dayKey();
