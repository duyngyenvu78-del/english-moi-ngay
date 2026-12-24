"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Chips } from "@/components/ui/kit";
import { ApplyAI } from "./speaking/ApplyAI";
import { Challenge } from "./speaking/Challenge";
import { ReadAloud } from "./speaking/ReadAloud";

const MODES = [
  { value: "read", label: "📖 Đọc thành tiếng", View: ReadAloud },
  { value: "apply", label: "🎯 Áp dụng với AI", View: ApplyAI },
  { value: "challenge", label: "⏱️ 60 giây", View: Challenge },
];

export function SpeakingModule() {
  const router = useRouter();
  const requested = useSearchParams().get("mode");
  const current = MODES.find((m) => m.value === requested) ?? MODES[0];

  return (
    <div className="space-y-3">
      <Chips options={MODES} value={current.value} onChange={(mode) => router.replace(`/learn?m=speaking&mode=${mode}`, { scroll: false })} />
      <current.View />
    </div>
  );
}
