"use client";

import { Card, Progress } from "@/components/ui/kit";
import { addDays, dayKey } from "@/lib/date";
import { useAppState } from "@/lib/storage";
import { weekdayIndex } from "@/lib/course";
import type { AppState, TaskKind } from "@/types";

const DAYS = 30;
const SHADES = ["bg-slate-100", "bg-indigo-200", "bg-indigo-500", "bg-indigo-800"];
const SKILLS: { label: string; kinds: TaskKind[] }[] = [
  { label: "Từ vựng", kinds: ["vocab", "review"] },
  { label: "Nghe", kinds: ["listening", "shadowing"] },
  { label: "Nói", kinds: ["read", "apply", "challenge", "tutor", "dialogue"] },
  { label: "Ngữ pháp", kinds: ["grammar"] },
];

/** 0 = nothing, 3 = a solid day. */
function intensity(state: AppState, key: string) {
  const a = state.activity[key];
  // The same test the streak uses, so a coloured cell always means the day counted.
  const actions = a ? a.reviews + a.messages + a.quizzes : 0;
  const tasks = state.done[key]?.length ?? 0;
  if (!actions && !tasks && !a?.minutes) return 0;
  const points = (a?.minutes ?? 0) + actions + tasks * 5;
  return points >= 30 ? 3 : points >= 10 ? 2 : 1;
}

export function ProgressCharts() {
  const state = useAppState();
  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = addDays(i - DAYS + 1);
    const key = dayKey(date);
    return { key, date, level: intensity(state, key) };
  });
  const studied = days.filter((d) => d.level).length;
  const weeks = state.course?.weeks.filter((w) => w.status !== "locked") ?? [];
  const tasks = weeks.flatMap((w) => w.days.flatMap((d) => d.tasks.map((t) => ({ kind: t.kind, done: d.done.includes(t.kind) }))));

  return (
    <>
      <Card className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold">Streak 30 ngày gần nhất</p>
          <p className="text-xs text-slate-500">{studied}/30 ngày có học</p>
        </div>
        <div className="mx-auto grid max-w-72 grid-cols-7 gap-1.5 text-center text-[10px] text-slate-500">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
            <span key={d}>{d}</span>
          ))}
          {Array.from({ length: weekdayIndex(days[0].date) }, (_, i) => (
            <span key={i} />
          ))}
          {days.map((d, i) => {
            const label = `${d.date.getDate()}/${d.date.getMonth() + 1}: ${d.level ? "có học" : "chưa học"}`;
            return <span key={d.key} role="img" aria-label={label} title={label} className={`aspect-square rounded-md ${SHADES[d.level]} ${i === DAYS - 1 ? "ring-2 ring-brand ring-offset-1 ring-offset-surface" : ""}`} />;
          })}
        </div>
        <p className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
          Ít
          {SHADES.map((s) => (
            <span key={s} className={`size-3 rounded-sm ${s}`} />
          ))}
          Nhiều
        </p>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-semibold">Tiến độ 4 kỹ năng</p>
        {SKILLS.map((skill) => {
          const mine = tasks.filter((t) => skill.kinds.includes(t.kind));
          const done = mine.filter((t) => t.done).length;
          return (
            <div key={skill.label} className="space-y-1">
              <p className="flex justify-between text-sm">
                <span className="font-semibold">{skill.label}</span>
                <span className="text-slate-500">
                  {done}/{mine.length} nhiệm vụ
                </span>
              </p>
              <Progress value={done} max={mine.length} label={skill.label} />
            </div>
          );
        })}
        <p className="text-xs text-slate-500">Tính theo nhiệm vụ đã hoàn thành trong các tuần đã mở.</p>
      </Card>
    </>
  );
}
