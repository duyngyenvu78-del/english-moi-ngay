"use client";

import Link from "next/link";
import { useState } from "react";
import { CHALLENGES } from "@/data/challenges";
import { completedDays, PLAN } from "@/data/plan";
import { Button, Card, Progress, SpeakButton } from "@/components/ui/kit";
import { dayKey } from "@/lib/date";
import { isDue } from "@/lib/srs";
import { streak } from "@/lib/stats";
import { updateSettings, useAppState } from "@/lib/storage";
import { allWords, masteredCount } from "@/lib/words";
import { DailyRing } from "./DailyRing";
import { TodayBanner } from "./TodayBanner";

const QUICK = [
  { href: "/learn?m=vocab", emoji: "🧠", label: "Từ vựng SRS", sub: "Lật thẻ, nhớ lâu", tone: "from-[#8b5cf6] to-[#5a2fe0]" },
  { href: "/learn?m=listening", emoji: "🎧", label: "Luyện nghe & Nhạc", sub: "Điền lời, shadowing", tone: "from-[#ec4899] to-[#e11d48]" },
  { href: "/tutor", emoji: "🤖", label: "AI Agent", sub: "Nói chuyện ngay", tone: "from-[#0284c7] to-[#2563eb]" },
  { href: "/learn?m=speaking", emoji: "🎤", label: "Đọc & Nói", sub: "Chấm từng từ", tone: "from-[#0891b2] to-[#0e7490]" },
  { href: "/learn?m=grammar", emoji: "🧩", label: "Ngữ pháp", sub: "Mẫu câu thực tế", tone: "from-[#059669] to-[#0f766e]" },
  { href: "/learn?m=dialogue", emoji: "💬", label: "Hội thoại", sub: "100 câu dùng thật", tone: "from-[#d97706] to-[#ea580c]" },
  { href: "/learn?m=pronunciation", emoji: "🗣️", label: "Phát âm", sub: "IPA & nối âm", tone: "from-[#c026d3] to-[#9333ea]" },
];

const greeting = (hour: number) => (hour < 11 ? "Chào buổi sáng" : hour < 18 ? "Chào buổi chiều" : "Chào buổi tối");

export function HomeScreen() {
  const state = useAppState();
  const { settings } = state;
  const [revealed, setRevealed] = useState(false);
  const [now] = useState(() => new Date());
  const done = completedDays(state.planTicks);
  const due = allWords(state).filter((w) => isDue(state.srs[w.id])).length;
  const today = state.activity[dayKey()];
  const newWords = today?.newWords ?? 0;
  const minutes = Math.round(today?.minutes ?? 0);
  const days = streak(state);
  const nextDay = PLAN.find((d) => !d.tasks.every((t) => state.planTicks[t.id]));
  const challenge = CHALLENGES[Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000) % CHALLENGES.length)];
  const next = due
    ? { href: "/learn?m=vocab", title: `Ôn ${due} từ đến hạn`, sub: "Ôn đúng lúc để nhớ lâu" }
    : newWords < settings.dailyWords
      ? { href: "/learn?m=vocab", title: "Nạp từ mới hôm nay", sub: `Còn ${settings.dailyWords - newWords} từ để đạt mục tiêu` }
      : nextDay
        ? { href: "/plan?view=immersion", title: `Lộ trình ngày ${nextDay.day}`, sub: nextDay.theme }
        : { href: "/tutor", title: "Trò chuyện với AI Tutor", sub: "Giữ phản xạ mỗi ngày" };

  return (
    <div className="rise space-y-4 p-4">
      <header className="flex items-center gap-3">
        <Link href="/profile" aria-label="Hồ sơ" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl active:scale-95">
          {settings.avatar}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-500">{greeting(now.getHours())}</p>
          <h1 className="truncate text-xl font-extrabold">{settings.name.trim() || "Bạn học chăm"} 👋</h1>
        </div>
        <p title="Chuỗi ngày học" className="rounded-full bg-orange-100 px-3 py-1.5 font-extrabold text-orange-600">
          🔥 {days}
        </p>
        <button
          type="button"
          aria-label="Đổi giao diện sáng/tối"
          onClick={() => updateSettings({ theme: document.documentElement.classList.contains("dark") ? "light" : "dark" })}
          className="flex size-10 items-center justify-center rounded-full bg-surface shadow-soft active:scale-90"
        >
          <span className="dark:hidden">🌙</span>
          <span className="hidden dark:inline">☀️</span>
        </button>
      </header>

      <TodayBanner />

      <Card className="flex items-center gap-4">
        <DailyRing value={(Math.min(1, newWords / settings.dailyWords) + Math.min(1, minutes / settings.dailyMinutes)) / 2} />
        <div className="min-w-0 flex-1 space-y-2 text-sm">
          <p className="font-bold">Mục tiêu hôm nay</p>
          <p className="flex justify-between">
            <span>📚 Từ mới</span>
            <b>
              {newWords}/{settings.dailyWords}
            </b>
          </p>
          <p className="flex justify-between">
            <span>⏱️ Phút học</span>
            <b>
              {minutes}/{settings.dailyMinutes}
            </b>
          </p>
          <p className="flex justify-between">
            <span>✅ Đã thuộc</span>
            <b>{masteredCount(state)} từ</b>
          </p>
        </div>
      </Card>

      <Link href={next.href} className="block rounded-3xl bg-gradient-to-br from-[#8b6cff] to-[#5a2fe0] p-5 text-white shadow-[0_6px_0_#3f1fa8] transition active:translate-y-1.5 active:shadow-none">
        <p className="text-xs font-bold tracking-widest text-white/70 uppercase">Tiếp tục học</p>
        <p className="mt-1 text-xl font-extrabold">{next.title} →</p>
        <p className="text-sm text-white/85">{next.sub}</p>
      </Link>

      <nav aria-label="Truy cập nhanh" className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 py-1">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className={`flex h-32 w-32 shrink-0 snap-start flex-col justify-between rounded-3xl bg-gradient-to-br p-3 text-white shadow-soft transition active:scale-95 ${q.tone}`}>
            <span className="text-3xl" aria-hidden>
              {q.emoji}
            </span>
            <span>
              <span className="block text-sm leading-tight font-extrabold">{q.label}</span>
              <span className="block text-[11px] text-white/85">{q.sub}</span>
            </span>
          </Link>
        ))}
      </nav>

      <Card className="space-y-3 border-amber-200 bg-amber-50">
        <p className="text-xs font-bold tracking-widest text-amber-700 uppercase">🎯 Thử thách vui hôm nay</p>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-extrabold">“{challenge.phrase}”</p>
            <p className="text-sm text-slate-600">{challenge.example}</p>
          </div>
          <SpeakButton text={`${challenge.phrase}. ${challenge.example}`} />
        </div>
        {revealed ? (
          <p className="animate-pop rounded-2xl bg-surface p-3 font-semibold">{challenge.meaning}</p>
        ) : (
          <Button variant="ghost" className="w-full" onClick={() => setRevealed(true)}>
            Đoán nghĩa rồi bấm xem
          </Button>
        )}
      </Card>

      <Link href="/plan?view=immersion" className="block active:scale-[0.98]">
        <Card className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-bold">🗓️ Hành trình 30 ngày</span>
            <span className="text-slate-500">{done}/30 ngày</span>
          </div>
          <Progress value={done} max={30} label="Tiến độ 30 ngày" />
        </Card>
      </Link>
    </div>
  );
}
