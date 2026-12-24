"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icons";
import { Chips, PageHeader } from "@/components/ui/kit";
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
      <current.View />
    </div>
  );
}
