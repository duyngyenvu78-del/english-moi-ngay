"use client";

import { useState } from "react";
import { Button, Card, Chips } from "@/components/ui/kit";
import { createSchedule, GOALS, saveSchedule } from "@/lib/schedule";
import { getState } from "@/lib/storage";
import { defaultLevel } from "@/lib/words";
import { LEVELS, type StudyGoal, type StudyProfile } from "@/types";

export function PlanForm({ onDone, onCancel }: { onDone: (notice: string) => void; onCancel?: () => void }) {
  const [profile, setProfile] = useState<StudyProfile>(
    () => getState().schedule?.profile ?? { level: defaultLevel(getState()), goal: "talk", minutes: 30, time: getState().reminder.time },
  );
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<StudyProfile>) => setProfile({ ...profile, ...patch });

  return (
    <Card className="space-y-4">
      <p className="font-bold">🤖 Vài câu hỏi để AI xếp lịch cho bạn</p>
      <div className="space-y-2">
        <p className="text-sm font-semibold">Trình độ hiện tại</p>
        <Chips wrap options={LEVELS.map((l) => ({ value: l, label: l }))} value={profile.level} onChange={(level) => set({ level })} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold">Mục tiêu</p>
        <Chips wrap options={(Object.keys(GOALS) as StudyGoal[]).map((g) => ({ value: g, label: GOALS[g] }))} value={profile.goal} onChange={(goal) => set({ goal })} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold">Mỗi ngày học</p>
        <Chips wrap options={([15, 30, 60] as const).map((m) => ({ value: m, label: `${m} phút` }))} value={profile.minutes} onChange={(minutes) => set({ minutes })} />
      </div>
      <label className="flex items-center justify-between gap-3 text-sm font-semibold">
        Giờ muốn học
        <input type="time" required value={profile.time} onChange={(e) => e.target.value && set({ time: e.target.value })} className="min-h-11 rounded-xl border border-slate-200 bg-surface px-3" />
      </label>
      <p className="text-xs text-slate-500">Mục tiêu từ mới và phút học trong phần Cá nhân sẽ được cập nhật theo lịch này.</p>
      <Button
        className="w-full"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const result = await createSchedule(profile);
          saveSchedule(result.data);
          onDone(result.notice ?? "");
        }}
      >
        {busy ? "AI đang xếp lịch…" : "✨ Tạo lịch học"}
      </Button>
      {onCancel && (
        <Button variant="ghost" className="w-full" onClick={onCancel}>
          Hủy
        </Button>
      )}
    </Card>
  );
}
