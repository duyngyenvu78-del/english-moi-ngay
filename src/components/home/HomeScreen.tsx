"use client";

import Link from "next/link";
import { completedDays, PLAN } from "@/data/plan";
import { Card, PageHeader, Progress } from "@/components/ui/kit";
import { dayKey } from "@/lib/date";
import { streak } from "@/lib/stats";
import { useAppState } from "@/lib/storage";
import { isDue } from "@/lib/srs";
import { allWords, masteredCount } from "@/lib/words";

const MODULES = [
  { href: "/learn?m=vocab", emoji: "🧠", label: "Từ vựng" },
  { href: "/learn?m=grammar", emoji: "🧩", label: "Ngữ pháp" },
  { href: "/learn?m=pronunciation", emoji: "🗣️", label: "Phát âm" },
  { href: "/learn?m=dialogue", emoji: "💬", label: "Hội thoại" },
  { href: "/tutor", emoji: "🤖", label: "AI Tutor" },
  { href: "/plan", emoji: "🗓️", label: "Lộ trình" },
];

export function HomeScreen() {
  const state = useAppState();
  const done = completedDays(state.planTicks);
  const due = allWords(state).filter((w) => isDue(state.srs[w.id])).length;
  const today = state.activity[dayKey()];
  const nextDay = PLAN.find((d) => !d.tasks.every((t) => state.planTicks[t.id]));
  const next = due
    ? { href: "/learn?m=vocab", title: `Ôn ${due} từ đến hạn`, sub: "Ôn đúng lúc để nhớ lâu" }
    : (today?.newWords ?? 0) < state.settings.dailyWords
      ? { href: "/learn?m=vocab", title: "Nạp từ mới hôm nay", sub: `Còn ${state.settings.dailyWords - (today?.newWords ?? 0)} từ để đạt mục tiêu` }
      : nextDay
        ? { href: "/plan", title: `Lộ trình ngày ${nextDay.day}`, sub: nextDay.theme }
        : { href: "/tutor", title: "Trò chuyện với AI Tutor", sub: "Giữ phản xạ mỗi ngày" };

  return (
    <div className="space-y-4 p-4">
      <PageHeader title="English Studio" subtitle="Mỗi ngày một chút, nói tự nhiên hơn" />

      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-amber-50 to-orange-100">
          <p className="text-3xl font-extrabold text-orange-600">🔥 {streak(state)}</p>
          <p className="text-sm text-slate-600">ngày liên tiếp</p>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-100">
          <p className="text-3xl font-extrabold text-emerald-700">✅ {masteredCount(state)}</p>
          <p className="text-sm text-slate-600">từ đã thuộc</p>
        </Card>
      </div>

      <Card className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-semibold">Hành trình 30 ngày</span>
          <span className="text-slate-500">{done}/30 ngày</span>
        </div>
        <Progress value={done} max={30} label="Tiến độ 30 ngày" />
        <div className="flex justify-between pt-1 text-xs text-slate-500">
          <span>
            Từ mới: {today?.newWords ?? 0}/{state.settings.dailyWords}
          </span>
          <span>
            Phút học: {Math.round(today?.minutes ?? 0)}/{state.settings.dailyMinutes}
          </span>
        </div>
      </Card>

      <Link href={next.href} className="block rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-md">
        <p className="text-xs font-semibold tracking-wide text-indigo-200 uppercase">Tiếp tục học</p>
        <p className="mt-1 text-xl font-bold">{next.title} →</p>
        <p className="text-sm text-indigo-100">{next.sub}</p>
      </Link>

      <div className="grid grid-cols-3 gap-3">
        {MODULES.map((m) => (
          <Link key={m.href} href={m.href} className="flex flex-col items-center gap-1 rounded-2xl border border-slate-200 bg-white py-4 text-sm font-medium shadow-sm active:bg-slate-100">
            <span className="text-2xl" aria-hidden>
              {m.emoji}
            </span>
            {m.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
