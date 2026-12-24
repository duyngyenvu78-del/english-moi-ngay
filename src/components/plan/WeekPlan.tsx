"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, Progress } from "@/components/ui/kit";
import { activeWeek, GOALS, isDayDone, missionIndex, WEEKDAYS, weekProgress } from "@/lib/course";
import { useAppState } from "@/lib/storage";
import { AdjustSheet } from "./AdjustSheet";
import { DayTasks } from "./DayTasks";
import { ReminderCard } from "./ReminderCard";

export function WeekPlan() {
  const { course, settings } = useAppState();
  const [picked, setPicked] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null | undefined>(undefined);
  const [adjusting, setAdjusting] = useState(false);
  const [notice, setNotice] = useState("");

  if (!course) return <p className="py-10 text-center text-slate-400">Đang xếp lịch…</p>;

  const current = activeWeek(course);
  const week = course.weeks.find((w) => w.number === picked) ?? current;
  const live = week.number === current.number;
  const progress = weekProgress(week);
  const mission = live ? missionIndex(week) : -1;
  const expanded = open === undefined ? mission : open;
  const best = Math.max(0, ...week.attempts.map((a) => a.score));

  return (
    <>
      <div className="no-scrollbar flex gap-2 overflow-x-auto py-0.5" aria-label="Các tuần">
        {course.weeks.map((w) => (
          <button
            key={w.number}
            type="button"
            aria-pressed={w.number === week.number}
            onClick={() => {
              setPicked(w.number);
              setOpen(undefined);
            }}
            className={`flex min-h-16 min-w-20 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-semibold transition active:scale-95 ${
              w.number === week.number ? "border-brand bg-indigo-50 text-indigo-700" : "border-slate-200 bg-surface text-slate-500"
            }`}
          >
            <Icon name={w.status === "passed" ? "trophy" : w.status === "locked" ? "lock" : "flame"} className="size-5" />
            Tuần {w.number}
          </button>
        ))}
      </div>

      <Card className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{week.title}</h2>
            <p className="text-xs text-slate-500">
              Trình độ {week.level} · {GOALS[course.profile.goal]} · {course.profile.minutes} phút/ngày · {week.byAi ? "Gemini xếp" : "xếp theo mẫu"}
            </p>
          </div>
          <p className="text-2xl font-extrabold text-indigo-600">{week.status === "passed" ? "100" : progress.percent}%</p>
        </div>
        <Progress value={week.status === "passed" ? 1 : progress.done} max={week.status === "passed" ? 1 : progress.total} label="Tiến độ tuần" />
        {week.status === "passed" && <p className="text-sm font-semibold text-emerald-700">Đã đạt bài kiểm tra với {best}% 🎉</p>}
        {week.status === "locked" && <p className="text-sm text-slate-500">Đạt ≥ {settings.passScore}% bài kiểm tra tuần {current.number} để mở khóa. Lịch dưới đây là bản xem trước.</p>}
        {live && (
          <Button variant="soft" className="w-full" onClick={() => setAdjusting(true)}>
            <Icon name="sliders" className="size-4" /> AI Điều chỉnh lịch tuần này
          </Button>
        )}
        {notice && (
          <p role="status" className="rounded-xl bg-amber-50 p-2 text-xs text-amber-800">
            {notice}
          </p>
        )}
      </Card>

      {live && week.review && !week.review.completed && (
        <Card className="space-y-2 border-rose-200 bg-rose-50">
          <p className="font-bold text-rose-800">Chưa đạt: cần làm gói ôn tập trước khi thi lại</p>
          <Link href="/plan?view=test" className="flex min-h-11 items-center justify-center rounded-xl bg-[#e11d48] text-sm font-semibold text-white">
            Mở gói ôn tập
          </Link>
        </Card>
      )}

      <div className="space-y-2">
        {week.days.map((day, i) => {
          const done = week.status === "passed" || (day.tasks.length > 0 && isDayDone(day));
          return (
            <Card key={i} className={`overflow-hidden p-0! ${done ? "border-emerald-200" : i === mission ? "border-brand/50" : ""}`}>
              <button type="button" aria-expanded={expanded === i} onClick={() => setOpen(expanded === i ? null : i)} className="flex min-h-16 w-full items-center gap-3 px-4 text-left transition hover:bg-slate-50">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${done ? "bg-emerald-100 text-emerald-700" : i === mission ? "bg-brand text-white" : "bg-slate-100 text-slate-500"}`}>
                  {done ? <Icon name="check" /> : `T${i + 2}`}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {WEEKDAYS[i]} · {day.theme}
                  </span>
                  <span className="text-xs text-slate-500">
                    {day.tasks.length ? `${day.done.length}/${day.tasks.length} nhiệm vụ` : "Nghỉ"}
                    {i === mission && " · Nhiệm vụ hôm nay"}
                  </span>
                </span>
                <Icon name="chevron" className={`size-5 text-slate-400 transition ${expanded === i ? "rotate-180" : ""}`} />
              </button>
              {expanded === i && (
                <div className="border-t border-slate-100 p-3">
                  <DayTasks week={week.number} index={i} day={day} interactive={live} />
                </div>
              )}
            </Card>
          );
        })}
        <Card className={`flex items-center gap-3 ${week.status === "passed" ? "border-emerald-200" : "border-amber-200 bg-amber-50"}`}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Icon name="trophy" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Chủ nhật · Kiểm tra tổng kết</span>
            <span className="text-xs text-slate-500">Cần ≥ {settings.passScore}% để mở tuần sau</span>
          </span>
          {live && (
            <Link href="/plan?view=test" className="shrink-0 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white">
              Làm bài
            </Link>
          )}
        </Card>
      </div>

      <ReminderCard />
      {adjusting && (
        <AdjustSheet
          profile={course.profile}
          onClose={() => setAdjusting(false)}
          onDone={(message) => {
            setNotice(message);
            setAdjusting(false);
            setOpen(undefined);
          }}
        />
      )}
    </>
  );
}
