/** Personal weekly study schedule: built by Gemini when available, by rules otherwise. */
import type { AppState, Schedule, ScheduledTask, StudyGoal, StudyProfile, TaskKind } from "@/types";
import { askJson } from "./ai";
import { dayKey } from "./date";
import { bumpActivity, getState, update } from "./storage";
import { assert, withFallback } from "./tutor";

export const TASKS: Record<TaskKind, { emoji: string; label: string; href: string }> = {
  vocab: { emoji: "🧠", label: "Từ vựng mới", href: "/learn?m=vocab" },
  review: { emoji: "🔁", label: "Ôn tập SRS", href: "/learn?m=vocab" },
  grammar: { emoji: "🧩", label: "Ngữ pháp giao tiếp", href: "/learn?m=grammar" },
  listening: { emoji: "🎧", label: "Luyện nghe qua nhạc & hội thoại", href: "/learn?m=listening" },
  shadowing: { emoji: "🗣️", label: "Shadowing", href: "/learn?m=listening&view=shadow" },
  read: { emoji: "📖", label: "Đọc thành tiếng", href: "/learn?m=speaking&mode=read" },
  apply: { emoji: "🎯", label: "Speaking áp dụng với AI", href: "/learn?m=speaking&mode=apply" },
  challenge: { emoji: "⏱️", label: "Thử thách nói 60 giây", href: "/learn?m=speaking&mode=challenge" },
  tutor: { emoji: "🤖", label: "Trò chuyện với AI Agent", href: "/tutor" },
  test: { emoji: "📝", label: "Kiểm tra tiến độ tuần", href: "/plan?view=test" },
};

export const GOALS: Record<StudyGoal, string> = { talk: "Giao tiếp", media: "Nghe nhạc & phim", work: "Công việc" };
export const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
export const WORDS_PER_DAY = { 15: 10, 30: 20, 60: 30 } as const;

/** Monday = 0. */
export const weekdayIndex = (date: Date) => (date.getDay() + 6) % 7;

/* Each day lists tasks by priority: 15 minutes takes the first 2, 30 takes 3, 60 takes 5. */
const WEEKS: Record<StudyGoal, TaskKind[][]> = {
  talk: [
    ["vocab", "read", "apply", "listening", "review"],
    ["listening", "shadowing", "tutor", "vocab", "review"],
    ["grammar", "apply", "review", "read", "tutor"],
    ["vocab", "challenge", "shadowing", "listening", "review"],
    ["review", "tutor", "grammar", "read", "challenge"],
    ["shadowing", "challenge", "vocab", "listening", "apply"],
    ["review", "test", "listening", "tutor", "read"],
  ],
  media: [
    ["vocab", "listening", "read", "shadowing", "review"],
    ["listening", "shadowing", "review", "vocab", "apply"],
    ["grammar", "listening", "apply", "read", "review"],
    ["vocab", "listening", "shadowing", "tutor", "review"],
    ["review", "shadowing", "listening", "challenge", "read"],
    ["listening", "read", "vocab", "shadowing", "tutor"],
    ["review", "test", "listening", "apply", "shadowing"],
  ],
  work: [
    ["vocab", "read", "tutor", "grammar", "review"],
    ["listening", "shadowing", "apply", "vocab", "review"],
    ["grammar", "apply", "tutor", "read", "review"],
    ["vocab", "tutor", "challenge", "listening", "review"],
    ["review", "challenge", "read", "shadowing", "grammar"],
    ["listening", "read", "vocab", "apply", "tutor"],
    ["review", "test", "grammar", "tutor", "shadowing"],
  ],
};

const THEMES = ["Khởi động tuần", "Luyện tai", "Mẫu câu", "Mở rộng vốn từ", "Ôn & trò chuyện", "Nói thoải mái", "Ôn tập & kiểm tra"];

export function taskTitle(kind: TaskKind, profile: StudyProfile): string {
  if (kind === "vocab") return `${WORDS_PER_DAY[profile.minutes]} từ mới (${profile.level})`;
  if (kind === "tutor") return profile.goal === "work" ? "AI Agent: tình huống công việc" : TASKS.tutor.label;
  return TASKS[kind].label;
}

export function buildByRules(profile: StudyProfile): Schedule {
  const count = { 15: 2, 30: 3, 60: 5 }[profile.minutes];
  return {
    profile,
    byAi: false,
    week: WEEKS[profile.goal].map((kinds, i) => ({
      theme: THEMES[i],
      tasks: kinds.slice(0, count).map((kind) => ({ kind, title: taskTitle(kind, profile), minutes: Math.round(profile.minutes / count) })),
    })),
  };
}

/** Keeps only well-formed tasks from model output. */
function fromModel(raw: unknown, profile: StudyProfile): Schedule {
  const days = (raw as { days?: { theme?: unknown; tasks?: Partial<ScheduledTask>[] }[] })?.days;
  assert(Array.isArray(days) && days.length === 7);
  const week = days.map((day, i) => {
    const seen = new Set<TaskKind>();
    const tasks: ScheduledTask[] = [];
    for (const t of Array.isArray(day.tasks) ? day.tasks : []) {
      const kind = t.kind;
      if (!kind || !(kind in TASKS) || seen.has(kind) || tasks.length >= 6) continue;
      seen.add(kind);
      const minutes = Math.min(profile.minutes, Math.max(1, Math.round(Number(t.minutes) || 5)));
      tasks.push({ kind, minutes, title: typeof t.title === "string" && t.title.trim() ? t.title.trim().slice(0, 90) : taskTitle(kind, profile) });
    }
    assert(tasks.length);
    return { theme: typeof day.theme === "string" ? day.theme.slice(0, 50) : THEMES[i], tasks };
  });
  return { profile, week, byAi: true };
}

export function createSchedule(profile: StudyProfile) {
  return withFallback(
    async () =>
      fromModel(
        await askJson<unknown>({
          system: `You plan weekly English study for a Vietnamese learner. Task kinds: ${Object.keys(TASKS).join(", ")}.
Return exactly 7 days, Monday first. Each kind at most once per day. Minutes per day must add up to the learner's budget. Include review days and a "test" on Sunday. Titles and themes in Vietnamese, concrete and short.
Return JSON: {"days":[{"theme":"","tasks":[{"kind":"vocab","title":"","minutes":10}]}]}`,
          turns: [{ role: "user", text: `Level ${profile.level}. Goal: ${GOALS[profile.goal]}. ${profile.minutes} minutes per day, ${WORDS_PER_DAY[profile.minutes]} new words on vocabulary days.` }],
        }),
        profile,
      ),
    () => buildByRules(profile),
  );
}

export function saveSchedule(schedule: Schedule) {
  const { level, minutes, time } = schedule.profile;
  update((s) => ({
    ...s,
    schedule,
    reminder: { ...s.reminder, time },
    settings: {
      ...s.settings,
      dailyMinutes: minutes,
      dailyWords: WORDS_PER_DAY[minutes],
      proficiency: level.startsWith("A") ? "beginner" : "intermediate",
    },
  }));
}

export function todayPlan(state: AppState, date = new Date()) {
  const day = state.schedule?.week[weekdayIndex(date)];
  if (!day) return null;
  const done = state.done[dayKey(date)] ?? [];
  return { ...day, done, remaining: day.tasks.filter((t) => !done.includes(t.kind)) };
}

/** Called by study modules when a session is finished, so the schedule ticks itself. */
export function markDone(...kinds: TaskKind[]) {
  const today = dayKey();
  const current = getState().done[today] ?? [];
  const fresh = kinds.filter((k) => !current.includes(k));
  if (!fresh.length) return;
  update((s) => bumpActivity({ ...s, done: { ...s.done, [today]: [...current, ...fresh] } }, {}));
}

export function toggleDone(kind: TaskKind) {
  const today = dayKey();
  update((s) => {
    const current = s.done[today] ?? [];
    const next = current.includes(kind) ? current.filter((k) => k !== kind) : [...current, kind];
    return { ...s, done: { ...s.done, [today]: next } };
  });
}
