"use client";

import { useState } from "react";
import { Button, Card, Chips } from "@/components/ui/kit";
import { addDays, dayKey } from "@/lib/date";
import { GOALS, weekdayIndex, WEEKDAYS } from "@/lib/schedule";
import { useAppState } from "@/lib/storage";
import { PlanForm } from "./PlanForm";
import { ReminderCard } from "./ReminderCard";
import { TaskList } from "./TaskList";

export function MySchedule() {
  const state = useAppState();
  const { schedule } = state;
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [today] = useState(() => new Date());
  const [picked, setPicked] = useState(() => dayKey());
  const [range, setRange] = useState<"week" | "month">("week");

  if (!schedule || editing) {
    return (
      <>
        <PlanForm
          onCancel={schedule ? () => setEditing(false) : undefined}
          onDone={(message) => {
            setNotice(message);
            setEditing(false);
          }}
        />
        <ReminderCard />
      </>
    );
  }

  const monday = addDays(-weekdayIndex(today), today);
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const dates =
    range === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(i, monday))
      : Array.from({ length: new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() }, (_, i) => addDays(i, first));
  const selected = dates.find((d) => dayKey(d) === picked) ?? today;
  const key = dayKey(selected);
  const plan = schedule.week[weekdayIndex(selected)];
  const isToday = key === dayKey(today);
  const done = state.done[key] ?? [];
  const count = plan.tasks.filter((t) => done.includes(t.kind)).length;
  const { profile } = schedule;

  return (
    <>
      <Card className="space-y-2">
        <p className="text-sm font-bold">
          {profile.level} · {GOALS[profile.goal]} · {profile.minutes} phút · {profile.time}
        </p>
        <p className="text-xs text-slate-500">{schedule.byAi ? "Lịch do Gemini thiết kế" : "Lịch tạo theo mẫu có sẵn (chế độ Demo)"} · lặp lại hàng tuần</p>
        <Button variant="soft" className="w-full" onClick={() => setEditing(true)}>
          🤖 AI Lập lại lịch học
        </Button>
        {notice && (
          <p role="status" className="rounded-xl bg-amber-50 p-2 text-xs text-amber-800">
            {notice}
          </p>
        )}
      </Card>

      <Chips
        options={[
          { value: "week", label: "Tuần này" },
          { value: "month", label: `Tháng ${today.getMonth() + 1}` },
        ]}
        value={range}
        onChange={setRange}
      />

      <div className="grid grid-cols-7 gap-1.5">
        {range === "month" && Array.from({ length: weekdayIndex(first) }, (_, i) => <span key={i} />)}
        {dates.map((date) => {
          const k = dayKey(date);
          const tasks = schedule.week[weekdayIndex(date)].tasks;
          const finished = tasks.filter((t) => state.done[k]?.includes(t.kind)).length;
          const color = finished === tasks.length ? "bg-emerald-100 text-emerald-800" : finished ? "bg-amber-100 text-amber-800" : "bg-surface text-slate-600";
          return (
            <button
              key={k}
              type="button"
              aria-pressed={k === key}
              aria-label={`${WEEKDAYS[weekdayIndex(date)]} ngày ${date.getDate()}: ${finished}/${tasks.length} việc`}
              onClick={() => setPicked(k)}
              className={`min-h-12 rounded-xl border-2 text-center text-xs font-bold ${color} ${k === key ? "border-brand" : k === dayKey(today) ? "border-indigo-200" : "border-transparent"}`}
            >
              {range === "week" && <span className="block text-[10px] font-medium">{weekdayIndex(date) === 6 ? "CN" : `T${weekdayIndex(date) + 2}`}</span>}
              {date.getDate()}
              {finished === tasks.length && <span className="block text-[10px]">✓</span>}
            </button>
          );
        })}
      </div>

      <div className="flex items-baseline justify-between">
        <h2 className="font-bold">
          {isToday ? "Hôm nay" : `${WEEKDAYS[weekdayIndex(selected)]} ${selected.getDate()}/${selected.getMonth() + 1}`} · {plan.theme}
        </h2>
        <span className="text-sm text-slate-500">
          {count}/{plan.tasks.length}
        </span>
      </div>
      <TaskList tasks={plan.tasks} done={isToday ? done : undefined} />

      <ReminderCard />
    </>
  );
}
