"use client";

import { useSyncExternalStore } from "react";
import type { AppState, DayActivity, Settings, Word } from "@/types";
import { dayKey } from "./date";

const KEY = "english-studio:v1";

export const DEFAULT_SETTINGS: Settings = {
  proficiency: "beginner",
  dailyWords: 10,
  dailyMinutes: 20,
  voice: "en-US",
  rate: 1,
  apiKey: "",
  autoSpeak: true,
  recordVoice: true,
  theme: "light",
  name: "",
  avatar: "🦊",
  passScore: 75,
};

const EMPTY: AppState = {
  settings: DEFAULT_SETTINGS,
  words: [],
  srs: {},
  recentGrades: [],
  activity: {},
  planTicks: {},
  selfTests: {},
  chats: {},
  celebrated: [],
  schedule: null,
  done: {},
  reminder: { enabled: false, time: "20:00", lastNotified: "" },
  lastLesson: null,
  course: null,
  notebook: [],
  writing: {},
  placement: null,
  placementSkipped: false,
  learnerProfile: null,
};

const EMPTY_DAY: DayActivity = { reviews: 0, newWords: 0, minutes: 0, messages: 0, quizzes: 0, xp: 0 };

let cache: AppState | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();

const hydrate = (data: Partial<AppState>): AppState => ({ ...EMPTY, ...data, settings: { ...DEFAULT_SETTINGS, ...data.settings } });

/** Swaps in restored data; a backup without an API key keeps the one on this device. */
export function replaceState(data: Partial<AppState>) {
  const apiKey = data.settings?.apiKey || getState().settings.apiKey;
  update(() => hydrate({ ...data, settings: { ...DEFAULT_SETTINGS, ...data.settings, apiKey } }));
}

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return hydrate(JSON.parse(raw) as Partial<AppState>);
  } catch {
    return EMPTY;
  }
}

export function getState(): AppState {
  cache ??= load();
  return cache;
}

function emit() {
  listeners.forEach((l) => l());
}

export function update(fn: (state: AppState) => AppState): void {
  cache = fn(getState());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, () => EMPTY);
}

export function useSaveFailed(): boolean {
  return useSyncExternalStore(subscribe, () => saveFailed, () => false);
}

export function updateSettings(patch: Partial<Settings>) {
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function bumpActivity(state: AppState, patch: Partial<DayActivity>): AppState {
  const today = dayKey();
  const day = { ...EMPTY_DAY, ...state.activity[today] };
  for (const k of Object.keys(patch) as (keyof DayActivity)[]) day[k] = (day[k] ?? 0) + (patch[k] ?? 0);
  return { ...state, activity: { ...state.activity, [today]: day } };
}

export function track(patch: Partial<DayActivity>) {
  update((s) => bumpActivity(s, patch));
}

export const normalizeWord = (w: string) => w.trim().toLowerCase().replace(/\s+/g, " ");

export function resetAll(keepApiKey: boolean) {
  const apiKey = keepApiKey ? getState().settings.apiKey : "";
  update(() => ({ ...EMPTY, settings: { ...DEFAULT_SETTINGS, apiKey } }));
}

export type NewWord = Omit<Word, "id">;
