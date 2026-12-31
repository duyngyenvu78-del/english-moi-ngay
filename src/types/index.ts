export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof LEVELS)[number];
export type LearnerLevel = "A0" | Level;
export type LearnerSkill = "vocab" | "grammar" | "listening" | "speaking" | "reflex";

export interface SkillSnapshot {
  score: number;
  attempts: number;
  correct: number;
  consecutiveErrors: number;
}

export interface LearnerProfile {
  level: LearnerLevel;
  skills: Record<LearnerSkill, SkillSnapshot>;
  masteredTopics: string[];
  gaps: string[];
  recallSpeed: number;
  diagnosedOn: string;
}

export const TOPICS = {
  daily: "Giao tiếp hằng ngày",
  work: "Công việc & Công nghệ",
  life: "Đời sống",
  travel: "Du lịch",
  slang: "Tiếng lóng bản xứ",
  study: "Học tập & Xã hội",
} as const;
export type Topic = keyof typeof TOPICS;

export interface Word {
  id: string;
  word: string;
  ipa: string;
  meaning: string;
  context: string;
  example: string;
  exampleVi: string;
  synonyms: string[];
  tip: string;
  level: Level;
  topic: Topic;
  source: "seed" | "ai" | "tutor" | "import" | "listening";
}

export type Grade = "again" | "hard" | "good" | "easy";

export interface SrsCard {
  /** Index into SRS_INTERVALS of the latest scheduled interval. */
  stage: number;
  due: string;
  reviews: number;
  lapses: number;
  learnedOn: string;
}

export interface DayActivity {
  reviews: number;
  newWords: number;
  minutes: number;
  messages: number;
  quizzes: number;
  xp?: number;
}

export interface Settings {
  proficiency: "beginner" | "intermediate";
  dailyWords: 10 | 20 | 30 | 50;
  dailyMinutes: number;
  voice: "en-US" | "en-GB";
  rate: number;
  apiKey: string;
  autoSpeak: boolean;
  recordVoice: boolean;
  theme: "light" | "dark" | "system";
  name: string;
  avatar: string;
  /** Percentage needed to pass the weekly test. */
  passScore: number;
}

export interface Correction {
  hasError: boolean;
  corrected: string;
  explanation: string;
  native: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  vi?: string;
  correction?: Correction;
  /** Set on AI messages produced by the offline demo engine. */
  demo?: boolean;
}

export interface AppState {
  settings: Settings;
  words: Word[];
  srs: Record<string, SrsCard>;
  recentGrades: Grade[];
  activity: Record<string, DayActivity>;
  planTicks: Record<string, true>;
  selfTests: Record<number, number>;
  chats: Record<string, ChatMessage[]>;
  /** "YYYY-MM-DD:goal" entries that already got their confetti. */
  celebrated: string[];
  schedule: Schedule | null;
  /** Study tasks finished per day. */
  done: Record<string, TaskKind[]>;
  reminder: { enabled: boolean; time: string; lastNotified: string };
  lastLesson: LessonRecap | null;
  course: Course | null;
  /** Mistake notebook, newest first. */
  notebook: Note[];
  /** Mini-writing entry per day. */
  writing: Record<string, WritingEntry>;
  placement: Placement | null;
  placementSkipped: boolean;
  learnerProfile: LearnerProfile | null;
}

export type NoteTag = "vocab" | "grammar" | "listening" | "speaking" | "test";

export interface Note {
  id: string;
  tag: NoteTag;
  /** What was asked, or where the mistake happened. */
  prompt: string;
  wrong: string;
  right: string;
  note: string;
  /** English text for "Nghe mẫu". */
  say: string;
  count: number;
  date: string;
}

export interface WritingResult {
  /** 0–10. */
  score: number;
  corrected: string;
  natural: string;
  feedback: string;
  errors: { wrong: string; right: string; explanation: string }[];
  demo: boolean;
}

export interface WritingEntry {
  prompt: string;
  text: string;
  result: WritingResult;
}

export interface Placement {
  date: string;
  level: Level;
  correct: number;
  total: number;
  answers?: (boolean | null)[];
}

export type Skill = "vocab" | "grammar" | "listening" | "writing";

/** What a study day teaches; the weekly test is drawn from these. */
export interface DayContent {
  words: string[];
  grammar?: string;
  lesson: string;
  /** Indexes into the everyday sentence list. */
  sentences: number[];
}

export interface CourseDay {
  theme: string;
  tasks: ScheduledTask[];
  done: TaskKind[];
  content: DayContent;
  guided?: boolean;
  mastery?: LessonMastery;
}

export interface LessonMastery {
  recall: number;
  listening: number;
  speaking: number;
  writing: number;
  total: number;
  completedOn: string;
}

export interface Mistake {
  skill: Skill;
  /** Word id, grammar title, lesson id or sentence index (as text). */
  ref: string;
  question: string;
  yours: string;
  correct: string;
  /** English audio for the notebook. */
  say?: string;
}

export interface Attempt {
  date: string;
  score: number;
  passed: boolean;
}

/** Compulsory revision after a failed test. */
export interface ReviewPack {
  advice: string;
  words: string[];
  grammar: string[];
  lessons: string[];
  sentences: number[];
  mistakes: Mistake[];
  completed: boolean;
}

export interface CourseWeek {
  number: number;
  level: Level;
  title: string;
  status: "active" | "locked" | "passed";
  startedOn: string;
  /** Six study days, Monday to Saturday. Sunday is the gatekeeper test. */
  days: CourseDay[];
  attempts: Attempt[];
  review: ReviewPack | null;
  byAi: boolean;
}

export interface Course {
  profile: StudyProfile;
  weeks: CourseWeek[];
  /** The day the learner chose to work on today, if not the suggested one. */
  focus: { week: number; day: number; date: string } | null;
}

export type TaskKind = "vocab" | "review" | "grammar" | "listening" | "shadowing" | "read" | "apply" | "challenge" | "tutor" | "dialogue" | "test";

export type StudyGoal = "talk" | "media" | "work";

export interface StudyProfile {
  level: Level;
  goal: StudyGoal;
  minutes: 15 | 30 | 45 | 60;
  time: string;
}

export interface ScheduledTask {
  kind: TaskKind;
  title: string;
  minutes: number;
}

export interface Schedule {
  profile: StudyProfile;
  /** Seven days, Monday first; repeats every week. */
  week: { theme: string; tasks: ScheduledTask[] }[];
  byAi: boolean;
}

/** Something just studied that speaking practice can reuse. */
export interface RecapItem {
  text: string;
  meaning: string;
  example: string;
  /** Regex source matching a correct use; only needed for grammar patterns. */
  match?: string;
}

export interface LessonRecap {
  title: string;
  items: RecapItem[];
}

export interface Suggestion {
  level: "Dễ" | "Tự nhiên";
  text: string;
  vi: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export type ExplainedWord = Omit<Word, "id" | "source" | "topic">;
