"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icons";
import { startTask, TASKS, toggleTask } from "@/lib/course";
import type { CourseDay } from "@/types";

/** `interactive` is false for locked and already passed weeks. */
export function DayTasks({ week, index, day, interactive }: { week: number; index: number; day: CourseDay; interactive: boolean }) {
  if (!day.tasks.length) return <p className="py-2 text-sm text-slate-500">Ngày nghỉ. Nạp lại năng lượng nhé!</p>;
  return (
    <ul className="space-y-2">
      {day.tasks.map((task) => {
        const done = day.done.includes(task.kind);
        return (
          <li key={task.kind} className={`flex items-center gap-3 rounded-xl border p-3 transition ${done ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-surface"}`}>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${done ? "bg-emerald-100 text-emerald-700" : "bg-indigo-50 text-indigo-700"}`}>
              <Icon name={done ? "check" : (TASKS[task.kind].icon as IconName)} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{task.title}</span>
              <span className="text-xs text-slate-500">
                {TASKS[task.kind].label} · {task.minutes} phút
              </span>
            </span>
            {interactive && (
              <>
                {!done && (
                  <Link href={day.guided ? "/learn?session=today" : TASKS[task.kind].href} onClick={() => startTask(index)} className="shrink-0 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110 active:scale-95">
                    Bắt đầu ngay
                  </Link>
                )}
                {day.guided ? (
                  <span className="shrink-0 text-[10px] font-semibold text-indigo-600">Buổi học 1-1</span>
                ) : (
                  <input type="checkbox" className="size-5 shrink-0 accent-indigo-600" checked={done} onChange={() => toggleTask(week, index, task.kind)} aria-label={`Hoàn thành: ${task.title}`} />
                )}
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
