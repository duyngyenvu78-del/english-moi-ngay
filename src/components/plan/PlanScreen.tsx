"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Chips, PageHeader } from "@/components/ui/kit";
import { Immersion } from "./Immersion";
import { MySchedule } from "./MySchedule";
import { WeeklyTest } from "./WeeklyTest";

const VIEWS = [
  { value: "mine", label: "📅 Lịch của tôi", View: MySchedule },
  { value: "immersion", label: "🌊 Đắm chìm 30 ngày", View: Immersion },
  { value: "test", label: "📝 Kiểm tra tuần", View: WeeklyTest },
];

export function PlanScreen() {
  const router = useRouter();
  const requested = useSearchParams().get("view");
  const current = VIEWS.find((v) => v.value === requested) ?? VIEWS[0];

  return (
    <div className="space-y-3 p-4">
      <PageHeader title="Lộ trình" subtitle="Lịch học riêng của bạn, mỗi ngày một chút" />
      <Chips options={VIEWS} value={current.value} onChange={(view) => router.replace(`/plan?view=${view}`, { scroll: false })} />
      <current.View />
    </div>
  );
}
