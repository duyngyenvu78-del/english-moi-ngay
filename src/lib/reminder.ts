"use client";

import { dayKey } from "./date";
import { activeWeek, focusDay, weekProgress } from "./course";
import { getState, update } from "./storage";

export const notificationsSupported = () => typeof window !== "undefined" && "Notification" in window;

export async function showNotification(body: string) {
  const options = { body, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", tag: "daily-study", data: { url: "/plan" } };
  // Android only allows notifications through the service worker.
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) await registration.showNotification("English Studio", options);
  else new Notification("English Studio", options);
}

/** What is left today, or null when everything is done. */
export function pendingMessage(): string | null {
  const state = getState();
  if (!state.course) return null;
  const week = activeWeek(state.course);
  if (week.review && !week.review.completed) return `Tuần ${week.number}: còn gói ôn tập trước khi thi lại.`;
  const remaining = focusDay(state)!.day.tasks.filter((t) => !focusDay(state)!.day.done.includes(t.kind));
  if (remaining.length) return `Hôm nay còn: ${remaining.map((t) => t.title).join(", ")}`;
  return weekProgress(week).studyDone ? `Đã học xong tuần ${week.number}. Làm bài kiểm tra để mở tuần mới!` : null;
}

/** Runs while the app is open: at most one notification per day, once the chosen time has passed. */
export async function checkReminder() {
  const { reminder } = getState();
  if (!reminder.enabled || !notificationsSupported() || Notification.permission !== "granted") return;
  const now = new Date();
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (clock < reminder.time || reminder.lastNotified === dayKey()) return;
  const body = pendingMessage();
  if (!body) return;
  update((s) => ({ ...s, reminder: { ...s.reminder, lastNotified: dayKey() } }));
  try {
    await showNotification(body);
  } catch {
    // The in-app banner still shows.
  }
}
