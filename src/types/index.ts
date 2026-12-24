export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof LEVELS)[number];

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
