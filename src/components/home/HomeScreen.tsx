"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icons";
import { Button, Card, Progress, SpeakButton } from "@/components/ui/kit";
import { CHALLENGES } from "@/data/challenges";
import { completedDays } from "@/data/plan";
import { activeWeek, isDayDone, weekProgress, weekdayIndex } from "@/lib/course";
import { dayKey } from "@/lib/date";
import { isDue } from "@/lib/srs";
import { streak } from "@/lib/stats";
import { updateSettings, useAppState } from "@/lib/storage";
import { allWords, defaultLevel, masteredCount } from "@/lib/words";
import type { TaskKind } from "@/types";
import { DailyRing } from "./DailyRing";
import { Mission } from "./Mission";
import { PlacementTest } from "@/components/plan/PlacementTest";
import { SKILL_NAMES } from "@/lib/learner-profile";

const SKILLS: { href: string; icon: IconName; label: string; kinds: TaskKind[]; tone: string }[] = [
  { href: "/learn?m=vocab", icon: "cards", label: "Từ vựng", kinds: ["vocab", "review"], tone: "from-[#7c5cff] to-[#5b45e8]" },
  { href: "/learn?m=listening", icon: "headphones", label: "Nghe & Nhạc", kinds: ["listening", "shadowing"], tone: "from-[#ec4899] to-[#db2777]" },
  { href: "/learn?m=speaking", icon: "mic", label: "Đọc & Nói", kinds: ["read", "apply", "challenge"], tone: "from-[#0ea5e9] to-[#0369a1]" },
  { href: "/learn?m=grammar", icon: "puzzle", label: "Ngữ pháp", kinds: ["grammar"], tone: "from-[#10b981] to-[#047857]" },
  { href: "/learn?m=dialogue", icon: "chat", label: "Hội thoại", kinds: ["dialogue"], tone: "from-[#f59e0b] to-[#d97706]" },
  { href: "/learn?m=writing", icon: "book", label: "Viết ngắn", kinds: ["apply", "tutor"], tone: "from-[#8b5cf6] to-[#6d28d9]" },
  { href: "/tutor", icon: "bot", label: "AI Tutor", kinds: ["tutor", "dialogue"], tone: "from-[#475569] to-[#1e293b]" },
  { href: "/learn?m=mistakes", icon: "refresh", label: "Sổ tay lỗi sai", kinds: ["review"], tone: "from-[#f59e0b] to-[#d97706]" },
];

const greeting = (hour: number) => (hour < 11 ? "Chào buổi sáng" : hour < 18 ? "Chào buổi chiều" : "Chào buổi tối");

export function HomeScreen() {
  const state = useAppState();
  const { settings, course } = state;
  const [revealed, setRevealed] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosticDismissed, setDiagnosticDismissed] = useState(false);
  const [now] = useState(() => new Date());
  const week = course ? activeWeek(course) : null;
  const progress = week ? weekProgress(week) : null;
  const due = allWords(state).filter((w) => isDue(state.srs[w.id])).length;
  const today = state.activity[dayKey()];
  const learner = state.learnerProfile;
  const weakSkill = learner
    ? (Object.keys(SKILL_NAMES) as (keyof typeof SKILL_NAMES)[]).sort((a, b) => learner.skills[a].score - learner.skills[b].score)[0]
    : null;
  const newWords = today?.newWords ?? 0;
  const minutes = Math.round(today?.minutes ?? 0);
  const challenge = CHALLENGES[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000) % CHALLENGES.length];

  return (
    <div className="rise space-y-5 p-4 lg:py-8">
      <header className="flex items-center gap-3">
        <Link href="/profile" aria-label="Hồ sơ" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl transition active:scale-95">
          {settings.avatar}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-500">{greeting(now.getHours())}</p>
          <h1 className="truncate text-lg font-extrabold lg:text-2xl">{settings.name.trim() || "Bạn học chăm"}</h1>
        </div>
        <p title="Trình độ" className="rounded-full bg-indigo-50 px-2.5 py-1.5 text-sm font-bold text-indigo-700">
          {learner?.level ?? week?.level ?? defaultLevel(state)}
        </p>
        <p title="Chuỗi ngày học" className="flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1.5 text-sm font-bold text-orange-600">
          <Icon name="flame" className="size-4" /> {streak(state)}
        </p>
        <p title="XP hôm nay" className="hidden rounded-full bg-emerald-100 px-2.5 py-1.5 text-sm font-bold text-emerald-700 sm:block">{today?.xp ?? 0} XP</p>
        <button
          type="button"
          aria-label="Đổi giao diện sáng/tối"
          onClick={() => updateSettings({ theme: document.documentElement.classList.contains("dark") ? "light" : "dark" })}
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-surface transition hover:border-indigo-200 active:scale-90"
        >
          <Icon name="moon" className="size-5 dark:hidden" />
          <Icon name="sun" className="hidden size-5 dark:block" />
        </button>
      </header>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          {learner && weakSkill && (
            <Card className="border-indigo-100 bg-indigo-50/70 py-3">
              <p className="text-xs font-bold tracking-wide text-indigo-700">NHẬN XÉT TỪ GIA SƯ AI</p>
              <p className="mt-1 text-sm text-slate-700">
                Hiện bạn đang yếu nhất ở <strong>{SKILL_NAMES[weakSkill]}</strong> ({learner.skills[weakSkill].score}%). Hôm nay mình sẽ ưu tiên vá phần này trước khi qua bài mới.
              </p>
            </Card>
          )}
          <Mission />

          {week && progress && (
            <Link href="/plan" className="block transition hover:-translate-y-0.5">
              <Card className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="font-bold">Tuần {week.number}</span>
                  <span className="font-semibold text-indigo-600">{progress.percent}%</span>
                </div>
                <Progress value={progress.done} max={progress.total} label="Tiến độ tuần hiện tại" />
                <ol className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold">
                  {week.days.map((day, i) => {
                    const done = day.tasks.length > 0 && isDayDone(day);
                    return (
                      <li key={i} className={`rounded-lg py-1.5 ${done ? "bg-emerald-100 text-emerald-700" : i === weekdayIndex(now) ? "bg-brand text-white" : "bg-slate-100 text-slate-500"}`}>
                        T{i + 2}
                        <span className="block">{done ? "✓" : day.tasks.length ? "·" : "nghỉ"}</span>
                      </li>
                    );
                  })}
                  <li className={`rounded-lg py-1.5 ${weekdayIndex(now) === 6 ? "bg-brand text-white" : "bg-amber-100 text-amber-700"}`}>
                    CN<span className="block">Thi</span>
                  </li>
                </ol>
              </Card>
            </Link>
          )}

          {due > 0 && (
            <Link href="/learn?m=vocab" className="flex min-h-14 items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 text-sm font-semibold transition hover:-translate-y-0.5">
              <Icon name="refresh" className="size-5 text-amber-700" />
              <span className="flex-1">Ôn {due} từ đến hạn để nhớ lâu</span>
              <Icon name="arrow" className="size-4" />
            </Link>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          <Card className="flex items-center gap-4">
            <DailyRing value={(Math.min(1, newWords / settings.dailyWords) + Math.min(1, minutes / settings.dailyMinutes)) / 2} />
            <dl className="min-w-0 flex-1 space-y-2 text-sm">
              {[
                ["Từ mới", `${newWords}/${settings.dailyWords}`],
                ["Phút học", `${minutes}/${settings.dailyMinutes}`],
                ["XP hôm nay", `${today?.xp ?? 0} XP`],
                ["Đã thuộc", `${masteredCount(state)} từ`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="space-y-3">
            <p className="text-xs font-bold tracking-widest text-amber-700 uppercase">Thử thách vui hôm nay</p>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold">“{challenge.phrase}”</p>
                <p className="text-sm text-slate-500">{challenge.example}</p>
              </div>
              <SpeakButton text={`${challenge.phrase}. ${challenge.example}`} />
            </div>
            {revealed ? (
              <p className="animate-pop rounded-xl bg-amber-50 p-3 font-semibold">{challenge.meaning}</p>
            ) : (
              <Button variant="ghost" className="w-full" onClick={() => setRevealed(true)}>
                Đoán nghĩa rồi bấm xem
              </Button>
            )}
          </Card>
        </div>
      </div>

      {learner && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">Bản đồ kỹ năng</h2>
              <p className="text-xs text-slate-500">Điểm yếu hiện tại được ưu tiên trong lộ trình.</p>
            </div>
            <button type="button" onClick={() => setDiagnosing(true)} className="text-xs font-semibold text-indigo-700">Đánh giá lại</button>
          </div>
          <div className="space-y-2.5">
            {(Object.keys(SKILL_NAMES) as (keyof typeof SKILL_NAMES)[]).map((skill) => {
              const score = learner.skills[skill].score;
              const color = score < 45 ? "bg-rose-500" : score < 75 ? "bg-amber-500" : "bg-emerald-500";
              return (
                <div key={skill} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-2 text-xs">
                  <span className="font-medium">{SKILL_NAMES[skill]}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full transition-[width] duration-700 ${color}`} style={{ width: `${score}%` }} />
                  </div>
                  <span className="text-right font-bold">{score}%</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <details className="group rounded-2xl border border-slate-200/70 bg-surface p-4 shadow-soft">
        <summary className="list-none font-bold marker:hidden">Luyện thêm tự do <span className="float-right text-xs font-medium text-slate-500 group-open:hidden">Mở danh sách</span></summary>
        <nav aria-label="Luyện thêm tự do" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SKILLS.map((skill) => {
            const tasks = week?.days.flatMap((d) => d.tasks.filter((t) => skill.kinds.includes(t.kind)).map((t) => d.done.includes(t.kind))) ?? [];
            const done = tasks.filter(Boolean).length;
            const complete = tasks.length > 0 && done === tasks.length;
            return (
              <Link key={skill.href} href={skill.href} className="relative flex flex-col items-center gap-2 rounded-2xl border border-slate-200/70 bg-surface px-1 py-4 text-center shadow-soft transition hover:-translate-y-1 hover:shadow-lift active:scale-95">
                <span className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${skill.tone}`}>
                  <Icon name={skill.icon} className="size-6" />
                </span>
                <span className="text-xs font-bold">{skill.label}</span>
                <span className={`text-[11px] font-medium ${complete ? "text-emerald-700" : "text-slate-500"}`}>{complete ? "Xong tuần này" : tasks.length ? `${done}/${tasks.length} tuần này` : "Tự do"}</span>
                {complete && (
                  <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Icon name="check" className="size-3" />
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </details>

      <Link href="/plan?view=immersion" className="block">
        <Card className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-bold">Hành trình đắm chìm 30 ngày</span>
            <span className="text-slate-500">{completedDays(state.planTicks)}/30 ngày</span>
          </div>
          <Progress value={completedDays(state.planTicks)} max={30} label="Tiến độ 30 ngày" />
        </Card>
      </Link>
      {(diagnosing || (!learner && !diagnosticDismissed)) && (
        <PlacementTest onClose={() => {
          setDiagnosing(false);
          setDiagnosticDismissed(true);
        }} />
      )}
    </div>
  );
}
