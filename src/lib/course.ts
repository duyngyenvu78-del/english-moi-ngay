/** The AI-managed weekly course: planning, progress and the gatekeeper's consequences. */
import { LESSONS } from "@/data/listening";
import { SENTENCES } from "@/data/conversations";
import { GRAMMAR } from "@/data/grammar";
import {
  LEVELS,
  type AppState,
  type Course,
  type CourseDay,
  type CourseWeek,
  type Level,
  type LessonMastery,
  type LearnerSkill,
  type Mistake,
  type ReviewPack,
  type StudyGoal,
  type StudyProfile,
  type TaskKind,
} from "@/types";
import { askJson } from "./ai";
import { dayKey } from "./date";
import { bumpActivity, getState, update } from "./storage";
import { assert, withFallback } from "./tutor";
import { allWords, defaultLevel } from "./words";
import { recordSkillPerformance } from "./learner-profile";

export const TASKS: Record<TaskKind, { icon: string; label: string; href: string }> = {
  vocab: { icon: "cards", label: "Từ vựng mới", href: "/learn?m=vocab" },
  review: { icon: "refresh", label: "Ôn tập SRS", href: "/learn?m=vocab" },
  grammar: { icon: "puzzle", label: "Ngữ pháp giao tiếp", href: "/learn?m=grammar" },
  dialogue: { icon: "chat", label: "Hội thoại đời thực", href: "/learn?m=dialogue" },
  listening: { icon: "headphones", label: "Luyện nghe", href: "/learn?m=listening&view=mini" },
  shadowing: { icon: "speaker", label: "Shadowing", href: "/learn?m=listening&view=shadow" },
  read: { icon: "book", label: "Đọc thành tiếng", href: "/learn?m=speaking&mode=read" },
  apply: { icon: "target", label: "Speaking với AI", href: "/learn?m=speaking&mode=apply" },
  challenge: { icon: "clock", label: "Thử thách nói 60 giây", href: "/learn?m=speaking&mode=challenge" },
  tutor: { icon: "bot", label: "Trò chuyện với AI Agent", href: "/tutor" },
  test: { icon: "trophy", label: "Kiểm tra chốt tuần", href: "/plan?view=test" },
};

export const GOALS: Record<StudyGoal, string> = { talk: "Giao tiếp", media: "Nghe nhạc & phim", work: "Công việc" };
export const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
export const weekdayIndex = (date = new Date()) => (date.getDay() + 6) % 7;
export const LESSON_MASTERY_THRESHOLD = 80;

/* Monday to Saturday: task count scales with the selected daily study time. */
const TEMPLATES: Record<StudyGoal, TaskKind[][]> = {
  talk: [
    ["vocab", "dialogue", "apply", "review", "read"],
    ["listening", "shadowing", "review", "vocab", "tutor"],
    ["grammar", "apply", "vocab", "read", "tutor"],
    ["vocab", "listening", "review", "shadowing", "dialogue"],
    ["dialogue", "read", "tutor", "grammar", "review"],
    ["review", "vocab", "challenge", "grammar", "listening"],
  ],
  media: [
    ["vocab", "listening", "shadowing", "review", "read"],
    ["listening", "dialogue", "review", "vocab", "apply"],
    ["grammar", "listening", "vocab", "read", "review"],
    ["vocab", "shadowing", "listening", "tutor", "review"],
    ["dialogue", "read", "shadowing", "listening", "review"],
    ["review", "vocab", "listening", "challenge", "grammar"],
  ],
  work: [
    ["vocab", "dialogue", "tutor", "review", "read"],
    ["listening", "apply", "review", "vocab", "shadowing"],
    ["grammar", "tutor", "vocab", "apply", "read"],
    ["vocab", "read", "review", "dialogue", "listening"],
    ["dialogue", "apply", "grammar", "tutor", "review"],
    ["review", "vocab", "challenge", "grammar", "listening"],
  ],
};

const THEMES = ["Khởi động tuần", "Luyện tai", "Mẫu câu", "Mở rộng vốn từ", "Giao tiếp", "Tổng ôn"];
const COUNT = { 15: 2, 30: 3, 45: 4, 60: 5 } as const;
const WORDS_PER_VOCAB_DAY = { 15: 4, 30: 6, 45: 7, 60: 8 } as const;

/** Content gets one CEFR step harder for every three weeks passed. */
export const weekLevel = (profile: StudyProfile, week: number): Level =>
  LEVELS[Math.min(LEVELS.length - 1, LEVELS.indexOf(profile.level) + Math.floor((week - 1) / 3))];

export interface DayPlan {
  theme: string;
  kinds: { kind: TaskKind; title?: string }[];
}

export const rulePlan = (profile: StudyProfile): DayPlan[] =>
  TEMPLATES[profile.goal].map((kinds, i) => ({ theme: THEMES[i], kinds: kinds.slice(0, COUNT[profile.minutes]).map((kind) => ({ kind })) }));

const byDistance = <T>(items: T[], level: (item: T) => Level, target: Level) =>
  [...items].sort((a, b) => Math.abs(LEVELS.indexOf(level(a)) - LEVELS.indexOf(target)) - Math.abs(LEVELS.indexOf(level(b)) - LEVELS.indexOf(target)));

/** Turns a plan into days with concrete content: new words first, never repeating earlier weeks. */
export function fillWeek(state: AppState, profile: StudyProfile, number: number, plan: DayPlan[], earlier: CourseWeek[], keepWords: string[] = []): CourseDay[] {
  const level = weekLevel(profile, number);
  const taken = new Set(earlier.flatMap((w) => w.days.flatMap((d) => d.content.words)));
  const nearest = byDistance(allWords(state), (w) => w.level, level);
  const pool = [...keepWords, ...nearest.filter((w) => !taken.has(w.id) && !state.srs[w.id] && !keepWords.includes(w.id)).map((w) => w.id)];
  // A small word bank eventually runs out: recycle the closest level as revision.
  if (pool.length < 48) pool.push(...nearest.map((w) => w.id).filter((id) => !pool.includes(id)));

  const lessons = byDistance(LESSONS, (l) => l.level, level);
  // Each week adds one word per vocabulary day.
  const perDay = Math.min(12, WORDS_PER_VOCAB_DAY[profile.minutes] + number - 1);
  let nextWord = 0;
  let grammarDays = 0;
  let sentenceDays = 0;

  return plan.map((day, i) => {
    const kinds = day.kinds.map((k) => k.kind);
    const words = kinds.includes("vocab") ? pool.slice(nextWord, (nextWord += perDay)) : [];
    const grammar = kinds.includes("grammar") ? GRAMMAR[((number - 1) * 3 + grammarDays++) % GRAMMAR.length].title : undefined;
    const start = ((number - 1) * 25 + sentenceDays++ * 5) % SENTENCES.length;
    return {
      theme: day.theme,
      done: [],
      guided: true,
      tasks: day.kinds.map(({ kind, title }) => ({
        kind,
        minutes: Math.round(profile.minutes / day.kinds.length),
        title: title || (kind === "vocab" ? `${words.length} từ mới` : kind === "grammar" ? `Ngữ pháp: ${grammar}` : TASKS[kind].label),
      })),
      content: { words, grammar, lesson: lessons[(number + i) % 3].id, sentences: Array.from({ length: 5 }, (_, n) => (start + n) % SENTENCES.length) },
    };
  });
}

function makeWeek(state: AppState, profile: StudyProfile, number: number, earlier: CourseWeek[], plan = rulePlan(profile), byAi = false): CourseWeek {
  return {
    number,
    level: weekLevel(profile, number),
    title: `Tuần ${number} · ${GOALS[profile.goal]}`,
    status: number === 1 ? "active" : "locked",
    startedOn: number === 1 ? dayKey() : "",
    days: fillWeek(state, profile, number, plan, earlier),
    attempts: [],
    review: null,
    byAi,
  };
}

export function createCourse(state: AppState, profile: StudyProfile): Course {
  const weeks: CourseWeek[] = [];
  for (let n = 1; n <= 4; n++) weeks.push(makeWeek(state, profile, n, weeks));
  return { profile, weeks, focus: null };
}

/** Called on app start: there is always a course, with no questions asked and no API key needed. */
export function ensureCourse() {
  const state = getState();
  if (state.course) {
    let changed = false;
    const course = {
      ...state.course,
      weeks: state.course.weeks.map((week) => ({
        ...week,
        days: week.days.map((day) => {
          if (day.guided !== undefined || !day.tasks.length || isDayDone(day)) return day;
          changed = true;
          return { ...day, guided: true };
        }),
      })),
    };
    if (changed) update((current) => ({ ...current, course }));
    return;
  }
  const profile: StudyProfile = state.schedule?.profile ?? { level: defaultLevel(state), goal: "talk", minutes: 30, time: state.reminder.time };
  const course = createCourse(state, profile);
  // Carry over what was already ticked today under the previous planner.
  const today = state.done[dayKey()] ?? [];
  const day = course.weeks[0].days[weekdayIndex()];
  if (day) day.done = day.tasks.map((t) => t.kind).filter((k) => today.includes(k));
  update((s) => ({ ...s, course }));
}

export const activeWeek = (course: Course) => course.weeks.find((w) => w.status === "active") ?? course.weeks[course.weeks.length - 1];

export const isDayDone = (day: CourseDay) => day.tasks.every((t) => day.done.includes(t.kind));

/** Studied to the end. A rest day has no tasks and stays re-plannable. */
const isFinished = (day: CourseDay) => day.tasks.length > 0 && isDayDone(day);

export function weekProgress(week: CourseWeek) {
  const total = week.days.reduce((n, d) => n + d.tasks.length, 0);
  const done = week.days.reduce((n, d) => n + d.tasks.filter((t) => d.done.includes(t.kind)).length, 0);
  return { total, done, percent: total ? Math.round((100 * done) / total) : 0, studyDone: week.days.every(isDayDone) };
}

/** Today's assignment: catch up on the earliest unfinished day up to today's weekday. */
export function missionIndex(week: CourseWeek, weekday = weekdayIndex()): number {
  const due = week.days.findIndex((d, i) => i <= weekday && !isDayDone(d));
  if (due >= 0) return due;
  return Math.min(weekday, week.days.length - 1);
}

/** The day study modules should serve: the one the learner picked today, else the mission. */
export function focusDay(state: AppState) {
  if (!state.course) return null;
  const week = activeWeek(state.course);
  const { focus } = state.course;
  const index = focus && focus.week === week.number && focus.date === dayKey() ? focus.day : missionIndex(week);
  const day = week.days[index];
  if (!state.learnerProfile || !day) return { week, index, day };
  const skill = (kind: TaskKind): LearnerSkill | null =>
    kind === "vocab" || kind === "review" ? "vocab" :
    kind === "grammar" ? "grammar" :
    kind === "listening" || kind === "shadowing" ? "listening" :
    kind === "read" || kind === "apply" || kind === "challenge" ? "speaking" :
    kind === "dialogue" || kind === "tutor" ? "reflex" : null;
  const tasks = [...day.tasks].sort((a, b) => {
    const aSkill = skill(a.kind);
    const bSkill = skill(b.kind);
    return (aSkill ? state.learnerProfile!.skills[aSkill].score : 101) - (bSkill ? state.learnerProfile!.skills[bSkill].score : 101);
  });
  return { week, index, day: { ...day, tasks } };
}

function patchCourse(state: AppState, fn: (course: Course) => Course): AppState {
  return state.course ? { ...state, course: fn(state.course) } : state;
}

const patchWeek = (course: Course, number: number, fn: (week: CourseWeek) => CourseWeek): Course => ({
  ...course,
  weeks: course.weeks.map((w) => (w.number === number ? fn(w) : w)),
});

const patchDay = (week: CourseWeek, index: number, fn: (day: CourseDay) => CourseDay): CourseWeek => ({
  ...week,
  days: week.days.map((d, i) => (i === index ? fn(d) : d)),
});

/** Remembers which day the learner is working on, and hands its material to speaking practice. */
export function startTask(dayIndex: number) {
  update((state) => {
    if (!state.course) return state;
    const week = activeWeek(state.course);
    const day = week.days[dayIndex];
    if (!day) return state;
    const recent = state.recentGrades.slice(-12);
    const accuracy = recent.length ? recent.filter((grade) => grade === "good" || grade === "easy").length / recent.length : null;
    const plannedLevel = LEVELS.indexOf(week.level);
    const levelIndex = accuracy !== null && accuracy < 0.6
      ? Math.max(0, plannedLevel - 1)
      : accuracy !== null && accuracy >= 0.85
        ? Math.min(LEVELS.length - 1, plannedLevel + 1)
        : plannedLevel;
    const lesson = accuracy === null
      ? LESSONS.find((item) => item.id === day.content.lesson)
      : LESSONS.find((item) => item.level === LEVELS[levelIndex]);
    const lessonId = lesson?.id ?? day.content.lesson;
    const { words, grammar } = day.content;
    const bank = allWords(state);
    const card = GRAMMAR.find((g) => g.title === grammar);
    const items = [
      ...words.slice(0, 4).flatMap((id) => bank.filter((w) => w.id === id).map((w) => ({ text: w.word, meaning: w.meaning, example: w.example }))),
      ...(card ? [{ text: card.pattern, meaning: card.title, example: card.example, match: card.match }] : []),
    ];
    const course = patchWeek(state.course, week.number, (current) =>
      patchDay(current, dayIndex, (currentDay) => ({ ...currentDay, content: { ...currentDay.content, lesson: lessonId } })),
    );
    return {
      ...state,
      lastLesson: items.length ? { title: `Lịch tuần ${week.number} · ${WEEKDAYS[dayIndex]}`, items } : state.lastLesson,
      course: { ...course, focus: { week: week.number, day: dayIndex, date: dayKey() } },
    };
  });
}

/** Study modules call this when a session is finished; the course ticks itself. */
export function markDone(...kinds: TaskKind[]) {
  update((state) => {
    const today = dayKey();
    const log = state.done[today] ?? [];
    let next = state;
    const focus = focusDay(state);
    if (focus) {
      const guidedBlocked = focus.day.guided && (focus.day.mastery?.total ?? 0) < LESSON_MASTERY_THRESHOLD;
      const ticked = guidedBlocked ? [] : kinds.filter((k) => focus.day.tasks.some((t) => t.kind === k) && !focus.day.done.includes(k));
      if (ticked.length) {
        next = patchCourse(next, (c) => patchWeek(c, focus.week.number, (w) => patchDay(w, focus.index, (d) => ({ ...d, done: [...d.done, ...ticked] }))));
      }
    }
    const fresh = kinds.filter((k) => !log.includes(k));
    return bumpActivity({ ...next, done: { ...next.done, [today]: [...log, ...fresh] } }, {});
  });
}

/** Saves the mastered guided session and awards its XP exactly once. */
export function completeGuidedSession(mastery: Omit<LessonMastery, "completedOn">): number {
  let awarded = 0;
  update((state) => {
    const focus = focusDay(state);
    if (!focus) return state;
    if ([mastery.recall, mastery.listening, mastery.speaking, mastery.writing].some((score) => score < LESSON_MASTERY_THRESHOLD)) return state;
    const { week, index, day } = focus;
    const wasComplete = (day.mastery?.total ?? 0) >= 80 || (day.tasks.length > 0 && isDayDone(day));
    const kinds = day.tasks.map((task) => task.kind);
    const today = dayKey();
    const done = [...new Set([...(state.done[today] ?? []), ...kinds])];
    const next = patchCourse(state, (course) =>
      patchWeek(course, week.number, (current) =>
        patchDay(current, index, (currentDay) => ({
          ...currentDay,
          done: [...new Set([...currentDay.done, ...kinds])],
          mastery: { ...mastery, completedOn: dayKey() },
        })),
      ),
    );
    awarded = wasComplete ? 0 : 25 + kinds.length * 5;
    const profile = recordSkillPerformance(state.learnerProfile, "vocab", mastery.recall, day.theme);
    const withListening = recordSkillPerformance(profile, "listening", mastery.listening, day.theme);
    const withSpeaking = recordSkillPerformance(withListening, "speaking", mastery.speaking, day.theme);
    const withWriting = recordSkillPerformance(withSpeaking, "grammar", mastery.writing, day.theme);
    return bumpActivity({ ...next, learnerProfile: withWriting, done: { ...state.done, [today]: done } }, { xp: awarded });
  });
  return awarded;
}

export function toggleTask(week: number, day: number, kind: TaskKind) {
  update((state) => {
    const today = dayKey();
    const current = state.course?.weeks.find((w) => w.number === week)?.days[day];
    if (!current) return state;
    if (current.guided) return state;
    const on = !current.done.includes(kind);
    const log = (state.done[today] ?? []).filter((k) => k !== kind);
    const next = patchCourse(state, (c) =>
      patchWeek(c, week, (w) => patchDay(w, day, (d) => ({ ...d, done: on ? [...d.done, kind] : d.done.filter((k) => k !== kind) }))),
    );
    return { ...next, done: { ...next.done, [today]: on ? [...log, kind] : log } };
  });
}

/* ---------- AI planning ---------- */

function parsePlan(raw: unknown, profile: StudyProfile): DayPlan[] {
  const days = (raw as { days?: { theme?: unknown; tasks?: { kind?: TaskKind; title?: unknown }[] }[] })?.days;
  assert(Array.isArray(days) && days.length >= 6);
  return days.slice(0, 6).map((day, i) => {
    const seen = new Set<TaskKind>();
    const kinds: DayPlan["kinds"] = [];
    for (const t of Array.isArray(day.tasks) ? day.tasks : []) {
      const kind = t.kind;
      if (!kind || !(kind in TASKS) || kind === "test" || seen.has(kind) || kinds.length >= COUNT[profile.minutes]) continue;
      seen.add(kind);
      // Titles of content tasks are generated locally so they match the assigned material.
      const own = kind !== "vocab" && kind !== "grammar" && typeof t.title === "string";
      kinds.push({ kind, title: own ? String(t.title).slice(0, 80) : undefined });
    }
    assert(kinds.length);
    return { theme: typeof day.theme === "string" ? day.theme.slice(0, 50) : THEMES[i], kinds };
  });
}

export function planWeek(profile: StudyProfile, context: string) {
  return withFallback<DayPlan[]>(
    async () =>
      parsePlan(
        await askJson<unknown>({
          system: `You manage a Vietnamese learner's weekly English course. Plan Monday to Saturday (6 days); Sunday is a fixed test.
Task kinds: ${Object.keys(TASKS).filter((k) => k !== "test").join(", ")}. At most ${COUNT[profile.minutes]} tasks per day, each kind once per day. Use "vocab" on at least 3 days, "grammar" on at least 1, and interleave "review". Themes and titles in Vietnamese, short.
Return JSON: {"days":[{"theme":"","tasks":[{"kind":"vocab","title":""}]}]}`,
          turns: [{ role: "user", text: `Level ${profile.level}. Goal: ${GOALS[profile.goal]}. ${profile.minutes} minutes per day. ${context}` }],
        }),
        profile,
      ),
    () => rulePlan(profile),
  );
}

export interface Adjustment {
  profile: StudyProfile;
  /** Weekday indexes (0 = Monday) the learner cannot study. */
  busy: number[];
  note: string;
  /** A new level: drop the words already promised to unfinished days, and apply even if none are free. */
  fresh?: boolean;
}

/** Re-plans what is left of the current week. Finished days stay; the test stays. */
export async function adjustWeek({ profile, busy, note, fresh = false }: Adjustment): Promise<string> {
  const course = getState().course;
  if (!course) return "";
  const number = activeWeek(course).number;
  const free = course.weeks.find((w) => w.number === number)!.days.map((d, i) => ({ i, done: isFinished(d) })).filter((d) => !d.done && !busy.includes(d.i));
  if (!free.length && !fresh) return "Cần ít nhất một ngày rảnh chưa học để xếp lại lịch.";
  const result = await planWeek(profile, `Busy weekdays (0=Monday): ${busy.join(",") || "none"}. Learner's note: ${note.slice(0, 200) || "none"}.`);

  update((state) => {
    if (!state.course) return state;
    const week = activeWeek(state.course);
    const open = week.days.map((d, i) => i).filter((i) => !isFinished(week.days[i]) && !busy.includes(i));
    // Words already promised this week move to the remaining days instead of being dropped.
    const keep = fresh ? [] : week.days.filter((d) => !isFinished(d)).flatMap((d) => d.content.words);
    const frozen = week.days.filter(isFinished);
    const earlier = [...state.course.weeks.filter((w) => w.number < week.number), { ...week, days: frozen }];
    const filled = fillWeek(state, profile, week.number, open.map((i) => result.data[i]), earlier, keep);
    const days = week.days.map((day, i) => {
      if (isFinished(day)) return day;
      if (busy.includes(i)) return { ...day, theme: "Ngày nghỉ", tasks: [], done: [], content: { ...day.content, words: [] } };
      const next = filled[open.indexOf(i)];
      return next ? { ...next, done: day.done.filter((k) => next.tasks.some((t) => t.kind === k)) } : day;
    });
    // Later weeks have not started, so they simply follow the new settings.
    let weeks = [...state.course.weeks.filter((w) => w.number < week.number), { ...week, days, byAi: !result.demo, level: weekLevel(profile, week.number) }];
    for (const later of state.course.weeks.filter((w) => w.number > week.number)) {
      weeks = [...weeks, makeWeek(state, profile, later.number, weeks)];
    }
    return {
      ...state,
      settings: fresh ? state.settings : { ...state.settings, dailyMinutes: profile.minutes },
      reminder: fresh ? state.reminder : { ...state.reminder, time: profile.time },
      course: { profile, weeks, focus: null },
    };
  });
  return result.notice ?? (result.demo ? "Đã xếp lại lịch theo mẫu có sẵn (chế độ Demo)." : "✅ AI đã xếp lại lịch tuần này.");
}

/** Re-levels the course from a placement result and re-plans the week in progress (week 1 for a new learner). */
export async function applyPlacement(level: Level): Promise<string> {
  ensureCourse();
  const course = getState().course!;
  const week = activeWeek(course);
  // weekLevel() adds a step every three weeks, so take it off to land on the measured level now.
  const base = LEVELS[Math.max(0, LEVELS.indexOf(level) - Math.floor((week.number - 1) / 3))];
  update((s) => ({ ...s, settings: { ...s.settings, proficiency: level === "A1" || level === "A2" ? "beginner" : "intermediate" } }));
  const busy = week.days.flatMap((d, i) => (d.tasks.length ? [] : [i]));
  return adjustWeek({ profile: { ...course.profile, level: base }, busy, note: `Placement test result: ${level}.`, fresh: true });
}

/* ---------- Gatekeeper outcomes ---------- */

/** Opens the next week with a freshly planned, slightly harder schedule. */
export async function passWeek(number: number, score: number): Promise<string> {
  update((state) =>
    patchCourse(state, (c) =>
      patchWeek({ ...c, focus: null }, number, (w) => ({
        ...w,
        status: "passed",
        review: null,
        attempts: [...w.attempts, { date: dayKey(), score, passed: true }],
      })),
    ),
  );
  // Unlock at once with the pre-planned week, so an interrupted AI call can't leave the course stuck.
  update((state) =>
    patchCourse(state, (c) => {
      const weeks = [...c.weeks];
      if (!weeks.some((w) => w.number === number + 1)) weeks.push(makeWeek(state, c.profile, number + 1, weeks));
      return patchWeek({ ...c, weeks }, number + 1, (w) => ({ ...w, status: "active", startedOn: dayKey() }));
    }),
  );
  const profile = getState().course!.profile;
  const level = weekLevel(profile, number + 1);
  const plan = await planWeek({ ...profile, level }, `This is week ${number + 1}; last test score ${score}%. Make it slightly harder than before.`);
  update((state) =>
    patchCourse(state, (c) => {
      const week = c.weeks.find((w) => w.number === number + 1)!;
      // Don't overwrite a week the learner already started while the AI was thinking.
      if (plan.demo || week.days.some((d) => d.done.length)) return c;
      const days = fillWeek(state, c.profile, week.number, plan.data, c.weeks.filter((w) => w.number < week.number));
      return patchWeek(c, week.number, (w) => ({ ...w, days, byAi: true }));
    }),
  );
  return plan.notice ?? "";
}

export function failWeek(number: number, score: number, mistakes: Mistake[], advice: string) {
  update((state) => {
    if (!state.course) return state;
    const week = state.course.weeks.find((w) => w.number === number)!;
    const refs = (skill: Mistake["skill"]) => [...new Set(mistakes.filter((m) => m.skill === skill).map((m) => m.ref))];
    const listening = refs("listening");
    const review: ReviewPack = {
      advice,
      mistakes,
      completed: false,
      words: [...new Set([...refs("vocab"), ...refs("writing").filter((r) => allWords(state).some((w) => w.id === r))])],
      grammar: [...refs("grammar"), ...refs("writing").filter((r) => GRAMMAR.some((g) => g.title === r))],
      lessons: listening.filter((r) => LESSONS.some((l) => l.id === r)),
      sentences: listening.filter((r) => /^\d+$/.test(r)).map(Number),
    };
    // Weak words also come back in the SRS deck today.
    const srs = { ...state.srs };
    for (const id of review.words) {
      srs[id] = { ...(srs[id] ?? { reviews: 0, lapses: 0, learnedOn: "" }), stage: 0, due: dayKey() };
    }
    return patchCourse({ ...state, srs }, (c) =>
      patchWeek(c, number, () => ({ ...week, review, attempts: [...week.attempts, { date: dayKey(), score, passed: false }] })),
    );
  });
}

export function completeReview(number: number) {
  update((state) => patchCourse(state, (c) => patchWeek(c, number, (w) => ({ ...w, review: w.review && { ...w.review, completed: true } }))));
}
