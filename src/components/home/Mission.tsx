"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icons";
import { focusDay, isDayDone, startTask, TASKS, WEEKDAYS, weekProgress, weekdayIndex } from "@/lib/course";
import { useAppState } from "@/lib/storage";

/** The hero card: what the AI assigned for today, and one button to start it. */
export function Mission() {
  const state = useAppState();
  const focus = focusDay(state);
  if (!focus) return null;
  const { week, day, index } = focus;
  const blocked = !!week.review && !week.review.completed;
  const next = day.tasks.find((t) => !day.done.includes(t.kind));
  const testTime = !next && (weekProgress(week).studyDone || new Date().getDay() === 0);
  const nextDay = week.days.findIndex((d) => !isDayDone(d));

  const action = blocked
    ? { href: "/plan?view=test", text: "Làm gói ôn tập", day: null }
    : next
      ? { href: TASKS[next.kind].href, text: "Vào học ngay", day: index }
      : testTime
        ? { href: "/plan?view=test", text: "Làm bài kiểm tra tuần", day: null }
        : nextDay >= 0
          ? { href: "/plan", text: "Học trước ngày tiếp theo", day: null }
          : { href: "/plan", text: "Xem lịch tuần", day: null };
  const lessonAction = !blocked && next ? { href: "/learn?session=today", text: "Bắt đầu học ngay", day: index } : action;

  return (
    <section aria-label="Nhiệm vụ hôm nay" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6d55f5] via-[#5b45e8] to-[#3b27b0] p-5 text-white shadow-glow">
      <div aria-hidden className="absolute -top-10 -right-10 size-40 rounded-full bg-white/10" />
      <p className="text-xs font-bold tracking-widest text-white/75 uppercase">Buổi học hôm nay do AI chuẩn bị</p>
      <h2 className="mt-1 text-xl font-extrabold">{blocked ? "Ôn lại phần còn yếu" : next ? day.theme : "Bạn đã xong phần hôm nay"}</h2>
      <p className="text-sm text-white/75">
        Tuần {week.number} · {WEEKDAYS[index]} · {state.course?.profile.minutes ?? state.settings.dailyMinutes} phút
        {index < weekdayIndex() && next && !blocked && " · học bù"}
      </p>
      {!blocked && day.tasks.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {day.tasks.map((t) => {
            const done = day.done.includes(t.kind);
            return (
              <li key={t.kind} className={`flex items-center gap-2 text-sm ${done ? "text-white/60 line-through" : ""}`}>
                <span className="flex size-6 items-center justify-center rounded-md bg-white/15">
                  <Icon name={done ? "check" : (TASKS[t.kind].icon as IconName)} className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
                <span className="text-xs text-white/70">{t.minutes}′</span>
              </li>
            );
          })}
        </ul>
      )}
      <Link
        href={lessonAction.href}
        onClick={() => lessonAction.day !== null && startTask(lessonAction.day)}
        className="relative mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-[#3b27b0] transition hover:-translate-y-0.5 active:scale-[0.97]"
      >
        {lessonAction.text} <Icon name="arrow" className="size-4" />
      </Link>
    </section>
  );
}
