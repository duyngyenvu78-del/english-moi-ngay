"use client";

import Link from "next/link";
import { TASKS, toggleDone } from "@/lib/schedule";
import type { ScheduledTask, TaskKind } from "@/types";

/** Without `done` the list is a read-only preview of another day. */
export function TaskList({ tasks, done }: { tasks: ScheduledTask[]; done?: TaskKind[] }) {
  return (
    <ul className="space-y-2">
      {tasks.map((task) => {
        const finished = done?.includes(task.kind);
        return (
          <li key={task.kind} className={`flex items-center gap-3 rounded-2xl border p-3 ${finished ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-surface"}`}>
            {done ? (
              <input type="checkbox" className="size-5 shrink-0 accent-indigo-600" checked={!!finished} onChange={() => toggleDone(task.kind)} aria-label={`Hoàn thành: ${task.title}`} />
            ) : (
              <span aria-hidden>{TASKS[task.kind].emoji}</span>
            )}
            <span className="min-w-0 flex-1">
              <span className={`block text-sm font-bold ${finished ? "line-through opacity-60" : ""}`}>{task.title}</span>
              <span className="text-xs text-slate-500">
                {TASKS[task.kind].label} · {task.minutes} phút
              </span>
            </span>
            {done && !finished && (
              <Link href={TASKS[task.kind].href} className="shrink-0 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-white active:scale-95">
                Bắt đầu ngay
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
