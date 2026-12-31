import { SEED_WORDS } from "@/data/seed";
import { LEVELS, type AppState, type Grade, type Level, type Word } from "@/types";
import { dayKey } from "./date";
import { withNotes } from "./notebook";
import { review, isDue, isMastered, GRADE_LABELS } from "./srs";
import { recordCorrectRecall } from "./learner-profile";
import { bumpActivity, normalizeWord, update, type NewWord } from "./storage";

export const allWords = (state: AppState): Word[] => [...SEED_WORDS, ...state.words];

/** Adds words that are not already known; returns how many were added. */
export function addWords(incoming: NewWord[], startLearning = false): number {
  let added = 0;
  update((state) => {
    const known = new Map(allWords(state).map((w) => [normalizeWord(w.word), w.id]));
    const fresh: Word[] = [];
    const queue: string[] = [];
    for (const item of incoming) {
      const key = normalizeWord(item.word);
      if (!key) continue;
      let id = known.get(key);
      if (!id) {
        // encodeURIComponent keeps ids unique for words that differ only in punctuation or accents.
        id = `${item.source}-${encodeURIComponent(key)}`;
        known.set(key, id);
        fresh.push({ ...item, id });
      }
      queue.push(id);
    }
    added = fresh.length;
    let srs = state.srs;
    if (startLearning) {
      // Saved from a conversation: queue for review today.
      srs = { ...srs };
      for (const id of queue) srs[id] ??= { stage: 0, due: dayKey(), reviews: 0, lapses: 0, learnedOn: "" };
    }
    return { ...state, words: [...state.words, ...fresh], srs };
  });
  return added;
}

export function gradeWord(id: string, grade: Grade) {
  update((state) => {
    const prev = state.srs[id];
    const isNew = !prev || prev.reviews === 0;
    const card = review(prev, grade);
    if (isNew) card.learnedOn = dayKey();
    const next = {
      ...state,
      srs: { ...state.srs, [id]: card },
      recentGrades: [...state.recentGrades, grade].slice(-50),
      learnerProfile: grade === "good" || grade === "easy"
        ? recordCorrectRecall(state.learnerProfile, "vocab", isMastered(card) ? allWords(state).find((w) => w.id === id)?.topic : undefined)
        : state.learnerProfile,
    };
    const counted = bumpActivity(next, { reviews: 1, newWords: isNew ? 1 : 0 });
    const word = (grade === "again" || grade === "hard") && allWords(state).find((w) => w.id === id);
    if (!word) return counted;
    return withNotes(counted, [
      { tag: "vocab", key: id, prompt: word.meaning, right: word.word, note: `Bạn bấm “${GRADE_LABELS[grade]}”. ${word.example}`, say: word.example ? `${word.word}. ${word.example}` : word.word },
    ]);
  });
}

export const defaultLevel = (state: AppState): Level =>
  state.course?.profile.level ?? state.schedule?.profile.level ?? (state.settings.proficiency === "beginner" ? "A1" : "B1");

export interface DeckFilter {
  level: Level | "all";
  topic: string;
}

export const matches = (w: Word, f: DeckFilter) =>
  (f.level === "all" || w.level === f.level) && (f.topic === "all" || w.topic === f.topic);

/** Today's session: every due card (any level), then new words from the filter up to the remaining daily goal. */
export function buildSession(state: AppState, filter: DeckFilter, extra = 0) {
  const words = allWords(state);
  const due = words.filter((w) => isDue(state.srs[w.id]));
  const learnedToday = state.activity[dayKey()]?.newWords ?? 0;
  const quota = extra || Math.max(0, state.settings.dailyWords - learnedToday);
  const fresh = words.filter((w) => !state.srs[w.id] && matches(w, filter)).slice(0, quota);
  return { due, fresh, queue: [...due, ...fresh] };
}

export function masteredCount(state: AppState): number {
  return Object.values(state.srs).filter(isMastered).length;
}

/** Suggests the next CEFR level when recent recall is high. */
export function levelUpSuggestion(state: AppState, level: Level | "all"): Level | null {
  if (level === "all" || state.recentGrades.length < 20) return null;
  const ok = state.recentGrades.filter((g) => g === "good" || g === "easy").length;
  if (ok / state.recentGrades.length < 0.85) return null;
  return LEVELS[LEVELS.indexOf(level) + 1] ?? null;
}
