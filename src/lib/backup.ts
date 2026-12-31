/** Export / import of everything the app keeps, with strict checks so a bad file can't break it. */
import { SENTENCES } from "@/data/conversations";
import { LEVELS, type AppState, type LearnerSkill } from "@/types";
import { TASKS } from "./course";
import { dayKey } from "./date";
import { replaceState } from "./storage";

const APP = "english-studio";

type Check = (v: unknown) => boolean;
const str: Check = (v) => typeof v === "string";
const num: Check = (v) => typeof v === "number" && Number.isFinite(v);
const bool: Check = (v) => typeof v === "boolean";
const oneOf = (...values: unknown[]): Check => (v) => values.includes(v);
const list = (item: Check): Check => (v) => Array.isArray(v) && v.every(item);
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const dict = (item: Check): Check => (v) => isObject(v) && Object.values(v).every(item);
const shape = (fields: Record<string, Check>): Check => (v) => isObject(v) && Object.entries(fields).every(([k, check]) => check(v[k]));
const opt = (check: Check): Check => (v) => v === undefined || check(v);
const nullable = (check: Check): Check => (v) => v === null || check(v);

const level = oneOf(...LEVELS);
const learnerLevel = oneOf("A0", ...LEVELS);
const kind: Check = (v) => typeof v === "string" && v in TASKS;
const sentence: Check = (v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < SENTENCES.length;
const profile = shape({ level, goal: oneOf("talk", "media", "work"), minutes: oneOf(15, 30, 45, 60), time: str });
const task = shape({ kind, title: str, minutes: num });

const day = shape({
  theme: str,
  tasks: list(task),
  done: list(kind),
  content: shape({ words: list(str), grammar: opt(str), lesson: str, sentences: list(sentence) }),
  guided: opt(bool),
  mastery: opt(shape({ recall: num, listening: num, speaking: num, writing: num, total: num, completedOn: str })),
});

const skill = oneOf("vocab", "grammar", "listening", "writing");
const review = shape({
  completed: bool,
  words: list(str),
  grammar: list(str),
  lessons: list(str),
  sentences: list(sentence),
  mistakes: list(shape({ skill, ref: str, question: str, yours: str, correct: str, say: opt(str) })),
});

const week = shape({
  number: num,
  level,
  title: str,
  status: oneOf("active", "locked", "passed"),
  startedOn: str,
  days: (v) => list(day)(v) && (v as unknown[]).length === 6,
  attempts: list(shape({ date: str, score: num, passed: bool })),
  review: nullable(review),
  byAi: bool,
});

const word = shape({ id: str, word: str, ipa: str, meaning: str, context: str, example: str, exampleVi: str, synonyms: list(str), tip: str, level, topic: str, source: str });

const settings = shape({
  proficiency: opt(oneOf("beginner", "intermediate")),
  dailyWords: opt(num),
  dailyMinutes: opt(num),
  voice: opt(oneOf("en-US", "en-GB")),
  rate: opt((v) => num(v) && (v as number) >= 0.5 && (v as number) <= 1.5),
  apiKey: opt(str),
  autoSpeak: opt(bool),
  recordVoice: opt(bool),
  theme: opt(oneOf("light", "dark", "system")),
  name: opt(str),
  avatar: opt(str),
  passScore: opt(num),
});
const learnerProfile = shape({
  level: learnerLevel,
  skills: shape(Object.fromEntries((["vocab", "grammar", "listening", "speaking", "reflex"] as LearnerSkill[]).map((skill) => [skill, shape({ score: num, attempts: num, correct: num, consecutiveErrors: num })]))),
  masteredTopics: list(str),
  gaps: list(str),
  recallSpeed: num,
  diagnosedOn: str,
});

/** One entry per AppState field, so adding a field without a check is a type error. */
const FIELDS: Record<keyof AppState, Check> = {
  settings,
  words: list(word),
  srs: dict(shape({ stage: num, due: str, reviews: num, lapses: num, learnedOn: str })),
  recentGrades: opt(list(oneOf("again", "hard", "good", "easy"))),
  activity: opt(dict(shape({ reviews: num, newWords: num, minutes: num, messages: num, quizzes: num, xp: opt(num) }))),
  planTicks: opt(dict(bool)),
  selfTests: opt(dict(num)),
  chats: opt(dict(list(shape({ id: str, role: oneOf("user", "ai"), text: str, vi: opt(str), correction: opt(isObject), demo: opt(bool) })))),
  celebrated: opt(list(str)),
  schedule: opt(nullable(shape({ profile }))),
  done: opt(dict(list(kind))),
  reminder: opt(shape({ enabled: bool, time: str, lastNotified: str })),
  lastLesson: opt(nullable(shape({ title: str, items: list(shape({ text: str, meaning: str, example: str, match: opt(str) })) }))),
  course: opt(
    nullable(
      shape({
        profile,
        weeks: (v) => list(week)(v) && (v as unknown[]).length > 0,
        focus: nullable(shape({ week: num, day: num, date: str })),
      }),
    ),
  ),
  notebook: opt(list(shape({ id: str, tag: oneOf("vocab", "grammar", "listening", "speaking", "test"), prompt: str, wrong: str, right: str, note: str, say: str, count: num, date: str }))),
  writing: opt(
    dict(
      shape({
        prompt: str,
        text: str,
        result: shape({ score: num, corrected: str, natural: str, feedback: str, demo: bool, errors: list(shape({ wrong: str, right: str, explanation: str })) }),
      }),
    ),
  ),
  placement: opt(nullable(shape({ date: str, level, correct: num, total: num, answers: opt(list((v) => typeof v === "boolean" || v === null)) }))),
  placementSkipped: opt(bool),
  learnerProfile: opt(nullable(learnerProfile)),
};

export interface Backup {
  exportedAt: string;
  data: AppState;
}

export function downloadBackup(state: AppState, includeKey: boolean) {
  const data = includeKey ? state : { ...state, settings: { ...state.settings, apiKey: "" } };
  const blob = new Blob([JSON.stringify({ app: APP, version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `english-studio-backup-${dayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

/** Throws a message meant for the learner when the file isn't a usable backup. */
export function parseBackup(text: string): Backup {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error("File không phải JSON hợp lệ.");
  }
  if (!isObject(file) || file.app !== APP || !isObject(file.data)) throw new Error("Đây không phải file sao lưu của English Studio.");
  if (file.version !== 1) throw new Error("File sao lưu thuộc phiên bản app khác, chưa đọc được.");
  const data = file.data;
  const bad = (Object.keys(FIELDS) as (keyof AppState)[]).filter((k) => !FIELDS[k](data[k]));
  if (bad.length) throw new Error(`File bị hỏng hoặc đã bị sửa (mục: ${bad.join(", ")}). Chưa thay đổi gì.`);
  return { exportedAt: str(file.exportedAt) ? (file.exportedAt as string) : "", data: data as unknown as AppState };
}

export const restoreBackup = (backup: Backup) => replaceState(backup.data);
