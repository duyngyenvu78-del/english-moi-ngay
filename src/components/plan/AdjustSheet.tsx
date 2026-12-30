"use client";

import { useState } from "react";
import { Button, Chips, Sheet } from "@/components/ui/kit";
import { adjustWeek, GOALS, WEEKDAYS } from "@/lib/course";
import { LEVELS, type StudyGoal, type StudyProfile } from "@/types";

export function AdjustSheet({ profile: initial, onClose, onDone }: { profile: StudyProfile; onClose: () => void; onDone: (message: string) => void }) {
  const [profile, setProfile] = useState(initial);
  const [busyDays, setBusyDays] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [working, setWorking] = useState(false);
  const set = (patch: Partial<StudyProfile>) => setProfile({ ...profile, ...patch });

  return (
    <Sheet title="AI Điều chỉnh lịch tuần này" onClose={onClose}>
      <p className="text-sm font-semibold">Trình độ</p>
      <Chips wrap options={LEVELS.map((l) => ({ value: l, label: l }))} value={profile.level} onChange={(level) => set({ level })} />
      <p className="text-sm font-semibold">Mục tiêu</p>
      <Chips wrap options={(Object.keys(GOALS) as StudyGoal[]).map((g) => ({ value: g, label: GOALS[g] }))} value={profile.goal} onChange={(goal) => set({ goal })} />
      <p className="text-sm font-semibold">Cường độ</p>
      <Chips wrap options={([15, 30, 45, 60] as const).map((m) => ({ value: m, label: `${m} phút` }))} value={profile.minutes} onChange={(minutes) => set({ minutes })} />
      <p className="text-sm font-semibold">Ngày bận (không xếp bài)</p>
      <div className="flex flex-wrap gap-2">
        {WEEKDAYS.slice(0, 6).map((day, i) => (
          <button
            key={day}
            type="button"
            aria-pressed={busyDays.includes(i)}
            onClick={() => setBusyDays(busyDays.includes(i) ? busyDays.filter((d) => d !== i) : [...busyDays, i])}
            className={`min-h-9 rounded-full border px-3 text-sm font-medium ${busyDays.includes(i) ? "border-brand bg-brand text-white" : "border-slate-200 bg-surface"}`}
          >
            {day}
          </button>
        ))}
      </div>
      <label className="flex items-center justify-between gap-3 text-sm font-semibold">
        Giờ học
        <input type="time" value={profile.time} onChange={(e) => e.target.value && set({ time: e.target.value })} className="min-h-11 rounded-xl border border-slate-200 bg-surface px-3" />
      </label>
      <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Ghi chú cho AI (tùy chọn)" aria-label="Ghi chú cho AI" className="min-h-11 w-full rounded-xl border border-slate-200 bg-surface px-3" />
      <p className="text-xs text-slate-500">Ngày đã học xong được giữ nguyên, bài kiểm tra Chủ nhật vẫn còn. Các tuần sau được xếp lại theo lựa chọn mới.</p>
      <Button
        className="w-full"
        disabled={working}
        onClick={async () => {
          setWorking(true);
          onDone(await adjustWeek({ profile, busy: busyDays, note }));
        }}
      >
        {working ? "AI đang xếp lại…" : "Xếp lại lịch"}
      </Button>
    </Sheet>
  );
}
