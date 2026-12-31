"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, Chips, PageHeader } from "@/components/ui/kit";
import { update, useAppState } from "@/lib/storage";
import { SKILL_NAMES } from "@/lib/learner-profile";
import { PlacementTest } from "./PlacementTest";
import { Gatekeeper } from "./Gatekeeper";
import { Immersion } from "./Immersion";
import { WeekPlan } from "./WeekPlan";

const VIEWS = [
  { value: "mine", icon: "calendar", text: "Lịch tuần", View: WeekPlan },
  { value: "test", icon: "trophy", text: "Kiểm tra chốt tuần", View: Gatekeeper },
  { value: "immersion", icon: "headphones", text: "Đắm chìm 30 ngày", View: Immersion },
] as const;

export function PlanScreen() {
  const router = useRouter();
  const requested = useSearchParams().get("view");
  const current = VIEWS.find((v) => v.value === requested) ?? VIEWS[0];

  const { placement, placementSkipped, learnerProfile } = useAppState();
  const weakest = learnerProfile && (Object.keys(SKILL_NAMES) as (keyof typeof SKILL_NAMES)[]).sort((a, b) => learnerProfile.skills[a].score - learnerProfile.skills[b].score)[0];
  const [testing, setTesting] = useState(false);

  return (
    <div className="space-y-4 p-4">
      <PageHeader title="Lộ trình" subtitle="AI xếp lịch tuần, đạt bài kiểm tra mới mở tuần mới" />
      <Chips
        options={VIEWS.map((v) => ({
          value: v.value,
          label: (
            <>
              <Icon name={v.icon} className="size-4" /> {v.text}
            </>
          ),
        }))}
        value={current.value}
        onChange={(view) => router.replace(`/plan?view=${view}`, { scroll: false })}
      />
      {current.value === "mine" && learnerProfile && weakest && (
        <Card className="space-y-1 border-indigo-100 bg-indigo-50/70 py-3">
          <p className="text-xs font-bold tracking-wide text-indigo-700">NHẬN XÉT TỪ GIA SƯ AI</p>
          <p className="text-sm text-slate-700">Bạn đang cần củng cố <strong>{SKILL_NAMES[weakest]}</strong> nhất ({learnerProfile.skills[weakest].score}%). Lộ trình ưu tiên phần này trong buổi học hôm nay.</p>
        </Card>
      )}
      {current.value === "mine" &&
        (placement || placementSkipped ? (
          <Button variant="ghost" className="w-full" onClick={() => setTesting(true)}>
            🎯 Làm bài kiểm tra đầu vào{placement && ` · lần trước: ${placement.level}`}
          </Button>
        ) : (
          <Card className="space-y-3 border-indigo-200 bg-indigo-50">
            <p className="font-bold">🎯 Thiết lập lộ trình đúng sức</p>
            <p className="text-sm">Làm bài kiểm tra đầu vào 2–3 phút để AI xếp lịch theo trình độ của bạn.</p>
            <Button className="w-full" onClick={() => setTesting(true)}>
              Làm bài kiểm tra đầu vào
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => update((s) => ({ ...s, placementSkipped: true }))}>
              Để sau
            </Button>
          </Card>
        ))}
      <current.View />
      {testing && <PlacementTest onClose={() => setTesting(false)} />}
    </div>
  );
}
