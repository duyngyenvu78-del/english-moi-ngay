"use client";

import { useState } from "react";
import { Card, Chips, CopyPrompt, PageHeader, Progress } from "@/components/ui/kit";
import { completedDays, PLAN, type PlanDay } from "@/data/plan";
import { PLAN_PROMPT } from "@/data/prompts";
import { bumpActivity, update, useAppState } from "@/lib/storage";

const WEEKS = [1, 2, 3, 4];

export function PlanScreen() {
  const state = useAppState();
  const current = PLAN.find((d) => !d.tasks.every((t) => state.planTicks[t.id])) ?? PLAN[PLAN.length - 1];
  const [week, setWeek] = useState(current.week);
  const [open, setOpen] = useState<number | null>(current.day);

  const days = PLAN.filter((d) => d.week === week);
  const weekTasks = days.flatMap((d) => d.tasks);
  const weekDone = weekTasks.filter((t) => state.planTicks[t.id]).length;
  const allTasks = PLAN.flatMap((d) => d.tasks);
  const percent = Math.round((allTasks.filter((t) => state.planTicks[t.id]).length / allTasks.length) * 100);

  const toggle = (id: string) =>
    update((s) => {
      const planTicks = { ...s.planTicks };
      if (planTicks[id]) {
        delete planTicks[id];
        return { ...s, planTicks };
      }
      planTicks[id] = true;
      return bumpActivity({ ...s, planTicks }, { minutes: 1 });
    });

  const isDone = (d: PlanDay) => d.tasks.every((t) => state.planTicks[t.id]);

  return (
    <div className="space-y-3 p-4">
      <PageHeader title="Lộ trình 30 ngày" subtitle="Đắm chìm ngôn ngữ, mỗi ngày một ít" />
      <CopyPrompt prompt={() => PLAN_PROMPT} />

      <Card className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-semibold">Hoàn thành {percent}%</span>
          <span className="text-slate-500">{completedDays(state.planTicks)}/30 ngày</span>
        </div>
        <Progress value={percent} max={100} label="Tiến độ lộ trình" />
      </Card>

      <Chips options={WEEKS.map((w) => ({ value: w, label: w === 4 ? "Tuần 4+" : `Tuần ${w}` }))} value={week} onChange={setWeek} />
      <p className="text-sm text-slate-500">
        {days[0].theme} · tiến độ tuần {weekDone}/{weekTasks.length} việc
      </p>

      {days.map((d) => (
        <Card key={d.day} className={`p-0! ${d.day === current.day ? "border-indigo-400" : ""}`}>
          <button type="button" aria-expanded={open === d.day} onClick={() => setOpen(open === d.day ? null : d.day)} className="flex min-h-14 w-full items-center justify-between px-4 text-left">
            <span className="font-semibold">
              {isDone(d) ? "✅" : "⬜"} Ngày {d.day}
            </span>
            <span className="text-sm text-slate-500">
              {d.tasks.filter((t) => state.planTicks[t.id]).length}/{d.tasks.length}
            </span>
          </button>
          {open === d.day && (
            <ul className="border-t border-slate-100 px-4 py-2">
              {d.tasks.map((t) => (
                <li key={t.id}>
                  <label className="flex min-h-12 items-center gap-3 py-1 text-sm">
                    <input type="checkbox" className="size-5 shrink-0 accent-indigo-600" checked={!!state.planTicks[t.id]} onChange={() => toggle(t.id)} />
                    <span className={state.planTicks[t.id] ? "text-slate-400 line-through" : ""}>
                      <b>{t.kind}:</b> {t.text}
                    </span>
                  </label>
                </li>
              ))}
              {d.tasks.some((t) => t.kind === "Tự kiểm tra") && (
                <li className="space-y-2 py-2">
                  <p className="text-sm font-semibold">Tự chấm độ trôi chảy tuần này</p>
                  <Chips
                    wrap
                    options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: `${n} ★` }))}
                    value={state.selfTests[d.day] ?? 0}
                    onChange={(score) => update((s) => ({ ...s, selfTests: { ...s.selfTests, [d.day]: score } }))}
                  />
                </li>
              )}
            </ul>
          )}
        </Card>
      ))}
    </div>
  );
}
