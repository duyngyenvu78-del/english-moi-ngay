"use client";

import Link from "next/link";
import { pendingMessage } from "@/lib/reminder";
import { TASKS, todayPlan } from "@/lib/schedule";
import { useAppState } from "@/lib/storage";

/** "What should I study today", shown until the day's goal is met. */
export function TodayBanner() {
  const state = useAppState();
  const plan = todayPlan(state);
  const message = pendingMessage();
  if (!message) return null;
  const next = plan?.remaining[0];

  return (
    <section aria-label="Hôm nay bạn cần học" className="space-y-2 rounded-3xl border-2 border-amber-200 bg-amber-50 p-4">
      <p className="font-extrabold">🔔 Hôm nay bạn cần học gì?</p>
      {plan ? (
        <>
          <ul className="text-sm">
            {plan.tasks.map((t) => (
              <li key={t.kind} className={plan.done.includes(t.kind) ? "line-through opacity-50" : ""}>
                {TASKS[t.kind].emoji} {t.title} · {t.minutes} phút
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-500">
            {plan.theme} · giờ học {state.schedule!.profile.time}
          </p>
        </>
      ) : (
        <p className="text-sm">
          Học {state.settings.dailyWords} từ mới hoặc {state.settings.dailyMinutes} phút.
        </p>
      )}
      <div className="flex gap-2">
        <Link href={next ? TASKS[next.kind].href : "/learn?m=vocab"} className="flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-brand text-sm font-bold text-white active:scale-95">
          Bắt đầu ngay
        </Link>
        <Link href="/plan" className="flex min-h-11 items-center rounded-2xl border-2 border-slate-200 bg-surface px-3 text-sm font-bold active:scale-95">
          {plan ? "Xem lịch" : "Tạo lịch học"}
        </Link>
      </div>
    </section>
  );
}
