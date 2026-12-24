"use client";

import Link from "next/link";
import { useState } from "react";
import { Confetti } from "@/components/ui/Celebration";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, Progress } from "@/components/ui/kit";
import { activeWeek, failWeek, markDone, passWeek, weekProgress } from "@/lib/course";
import { analyse, buildExam, markExam, SKILL_LABELS, type Question, type Result } from "@/lib/exam";
import { addNotes } from "@/lib/notebook";
import { getState, track, useAppState } from "@/lib/storage";
import type { Skill } from "@/types";
import { ExamRunner } from "./ExamRunner";
import { ReviewPackView } from "./ReviewPackView";

export function Gatekeeper() {
  const { course, settings } = useAppState();
  const [exam, setExam] = useState<{ week: number; questions: Question[] } | null>(null);
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState<(Result & { week: number; passed: boolean; need: number }) | null>(null);

  if (!course) return <p className="py-10 text-center text-slate-400">Đang xếp lịch…</p>;
  const week = activeWeek(course);

  const submit = async (answers: string[]) => {
    const { week: number, questions } = exam!;
    setGrading(true);
    const marked = await markExam(questions, answers);
    const need = getState().settings.passScore;
    const passed = marked.score >= need;
    track({ quizzes: 1 });
    addNotes(
      marked.mistakes.map((m) => ({ tag: "test", prompt: m.question, wrong: m.yours, right: m.correct, say: m.say, note: `Tuần ${number} · ${SKILL_LABELS[m.skill]}` })),
    );
    let notice = marked.notice;
    if (passed) {
      markDone("test");
      // Planning the next week may take a while; the result shows right away.
      void passWeek(number, marked.score);
    } else {
      const advice = await analyse(marked);
      notice ??= advice.notice;
      failWeek(number, marked.score, marked.mistakes, advice.data);
    }
    setResult({ ...marked, notice, week: number, passed, need });
    setExam(null);
    setGrading(false);
    window.scrollTo(0, 0);
  };

  if (grading) return <Card className="animate-pulse py-10 text-center font-semibold">AI đang chấm bài…</Card>;
  if (exam) return <ExamRunner questions={exam.questions} onSubmit={submit} onQuit={() => setExam(null)} />;

  if (result) {
    return (
      <>
        {result.passed && (
          <div className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
            <Confetti />
          </div>
        )}
        <Card className={`animate-pop space-y-3 text-center ${result.passed ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}>
          <p className="text-5xl" aria-hidden>
            {result.passed ? "🏆" : "💪"}
          </p>
          <p role="status" className="text-xl font-extrabold">
            {result.passed ? `Chúc mừng! Bạn đã qua tuần ${result.week}` : `Chưa đạt tuần ${result.week}`}
          </p>
          <p className="text-4xl font-extrabold">{result.score}%</p>
          <p className="text-sm text-slate-600">
            Cần {result.need}%.{" "}
            {result.passed ? `Tuần ${result.week + 1} đã mở khóa với độ khó nhích lên.` : "Tuần mới vẫn khóa. Hoàn thành gói ôn tập rồi thi lại nhé."}
          </p>
        </Card>
        <Card className="space-y-3">
          {(Object.keys(result.bySkill) as Skill[]).map((k) => (
            <div key={k} className="space-y-1">
              <p className="flex justify-between text-sm font-semibold">
                <span>{SKILL_LABELS[k]}</span>
                <span>
                  {result.bySkill[k].got}/{result.bySkill[k].max}
                </span>
              </p>
              <Progress value={result.bySkill[k].got} max={result.bySkill[k].max} label={SKILL_LABELS[k]} />
            </div>
          ))}
          {result.notice && <p className="rounded-xl bg-amber-50 p-2 text-xs text-amber-800">{result.notice}</p>}
        </Card>
        {result.passed && result.mistakes.length > 0 && (
          <Card className="space-y-2 text-sm">
            <p className="font-bold">Xem lại câu sai</p>
            {result.mistakes.map((m, i) => (
              <div key={i} className="rounded-xl bg-slate-50 p-3">
                <p>{m.question}</p>
                <p className="text-rose-600">Bạn: {m.yours}</p>
                <p className="text-emerald-700">Đúng: {m.correct}</p>
              </div>
            ))}
          </Card>
        )}
        {result.passed ? (
          <Link href="/plan?view=mine" className="flex min-h-12 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white">
            Xem lịch tuần {result.week + 1}
          </Link>
        ) : (
          <Button className="w-full" onClick={() => setResult(null)}>
            Mở gói ôn tập bắt buộc
          </Button>
        )}
      </>
    );
  }

  if (week.review && !week.review.completed) return <ReviewPackView week={week.number} pack={week.review} />;

  const progress = weekProgress(week);
  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Icon name="trophy" className="size-6" />
        </span>
        <div>
          <h2 className="text-lg font-bold">Kiểm tra chốt tuần {week.number}</h2>
          <p className="text-sm text-slate-500">Cần đạt ≥ {settings.passScore}% để mở tuần {week.number + 1}</p>
        </div>
      </div>
      <ul className="space-y-1 text-sm text-slate-600">
        <li>• Từ vựng: nghĩa, ngữ cảnh, điền từ</li>
        <li>• Nghe: đoạn hội thoại và câu giao tiếp</li>
        <li>• Ngữ pháp trong tuần</li>
        <li>• 2 câu tự viết, AI chấm</li>
      </ul>
      {!progress.studyDone && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Bạn mới học {progress.percent}% tuần này. Vẫn thi được, nhưng học xong sẽ dễ đạt hơn.</p>}
      {week.review?.completed && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Đã xong gói ôn tập. Sẵn sàng thi lại!</p>}
      {week.attempts.length > 0 && <p className="text-sm text-slate-500">Lần trước: {week.attempts.map((a) => `${a.score}%`).join(", ")}</p>}
      <Button className="w-full" onClick={() => setExam({ week: week.number, questions: buildExam(getState(), week) })}>
        {week.attempts.length ? "Thi lại" : "Bắt đầu làm bài"}
      </Button>
    </Card>
  );
}
