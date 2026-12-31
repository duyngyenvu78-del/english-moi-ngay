"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, Progress } from "@/components/ui/kit";
import { PLACEMENT } from "@/data/placement";
import { activeWeek, applyPlacement } from "@/lib/course";
import { dayKey } from "@/lib/date";
import { PLACEMENT_SKILLS, scorePlacement } from "@/lib/placement";
import { createLearnerProfile } from "@/lib/learner-profile";
import { addNotes } from "@/lib/notebook";
import { speak, stopSpeaking } from "@/lib/speech";
import { update, useAppState } from "@/lib/storage";

/** Fixed per question, so the right answer isn't always first but never jumps between renders. */
const ORDER = PLACEMENT.map((q, i) => q.options.map((_, n) => (n + i * 3 + 1) % q.options.length));

export function PlacementTest({ onClose }: { onClose: () => void }) {
  const { course } = useAppState();
  const [step, setStep] = useState(-1);
  const [right, setRight] = useState<(boolean | null)[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [script, setScript] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState("");
  const q = PLACEMENT[step];
  const result = step === PLACEMENT.length ? scorePlacement(right) : null;
  const weekNumber = course ? activeWeek(course).number : 1;

  useEffect(() => stopSpeaking, []);

  const next = () => {
    const answer = picked === -1 ? null : picked === q.answer;
    const answers = [...right, answer];
    if (answer !== true) {
      addNotes([{
        tag: q.skill === "reflex" ? "test" : q.skill,
        key: `diagnostic:${q.topic}`,
        prompt: q.topic,
        wrong: answer === null ? "Em chưa biết" : q.options[picked!],
        right: q.options[q.answer],
        note: answer === null ? "Chủ động đánh dấu chưa biết trong bài chẩn đoán." : "Lỗ hổng được phát hiện trong bài chẩn đoán.",
        say: q.say,
      }]);
    }
    stopSpeaking();
    setRight(answers);
    setPicked(null);
    setScript(false);
    setStep(step + 1);
    const following = PLACEMENT[step + 1];
    if (following?.say) speak(following.say);
    if (!following) {
      const { level, correct, total } = scorePlacement(answers);
      update((s) => ({
        ...s,
        placement: { date: dayKey(), level, correct, total, answers },
        learnerProfile: createLearnerProfile(PLACEMENT.map((question, i) => ({ skill: question.skill, topic: question.topic, correct: answers[i] }))),
        placementSkipped: false,
      }));
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Bài kiểm tra đầu vào" className="fixed inset-0 z-50 overflow-y-auto bg-slate-50">
      <div className="mx-auto max-w-md space-y-3 p-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Bài kiểm tra đầu vào</h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="inline-flex size-10 items-center justify-center rounded-full bg-surface">
            <Icon name="close" />
          </button>
        </div>

        {step < 0 && (
          <Card className="space-y-3">
            <p className="text-sm">{PLACEMENT.length} câu, khoảng 3 phút: từ vựng, ngữ pháp, nghe, nói cơ bản và phản xạ hội thoại.</p>
            <p className="text-sm text-slate-500">Không biết thì chọn “Em chưa biết câu này”; mình sẽ dựa vào đó để bắt đầu đúng chỗ.</p>
            <Button className="w-full" onClick={() => setStep(0)}>
              Bắt đầu
            </Button>
          </Card>
        )}

        {q && (
          <Card className="space-y-3">
            <Progress value={step} max={PLACEMENT.length} label="Tiến độ bài kiểm tra" />
            <p className="text-xs font-bold text-indigo-600">
              Câu {step + 1}/{PLACEMENT.length} · {PLACEMENT_SKILLS[q.skill]}
            </p>
            <p className="font-semibold">{q.prompt}</p>
            {q.say && (
              <div className="space-y-2">
                <Button variant="soft" className="w-full" onClick={() => speak(q.say!)}>
                  <Icon name="speaker" /> Nghe lại
                </Button>
                <button type="button" onClick={() => setScript(!script)} className="text-xs text-slate-500 underline">
                  {script ? "Ẩn lời" : "Máy không phát được? Hiện lời"}
                </button>
                {script && <p className="rounded-xl bg-slate-50 p-3 text-sm">{q.say}</p>}
              </div>
            )}
            <div className="grid gap-2" role="radiogroup" aria-label="Đáp án">
              {[...ORDER[step], -1].map((i) => (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={picked === i}
                  onClick={() => setPicked(i)}
                  className={`min-h-12 rounded-xl border px-4 py-2 text-left text-sm font-medium ${picked === i ? "border-brand bg-indigo-50 text-indigo-800" : "border-slate-200 bg-surface"}`}
                >
                  {i < 0 ? "Em chưa biết câu này" : q.options[i]}
                </button>
              ))}
            </div>
            <Button className="w-full" disabled={picked === null} onClick={next}>
              {step === PLACEMENT.length - 1 ? "Xem kết quả" : "Câu tiếp"}
            </Button>
          </Card>
        )}

        {result && (
          <>
            <Card className="animate-pop space-y-1 text-center">
              <p className="text-sm text-slate-500">Trình độ gợi ý</p>
              <p role="status" className="text-5xl font-extrabold text-indigo-600">
                {createLearnerProfile(PLACEMENT.map((question, i) => ({ skill: question.skill, topic: question.topic, correct: right[i] }))).level} · {result.level}
              </p>
              <p className="text-sm">
                Đúng {result.correct}/{result.total} câu
              </p>
            </Card>
            <Card className="space-y-3">
              {result.skills.map((s) => (
                <div key={s.skill} className="space-y-1">
                  <p className="flex justify-between text-sm font-semibold">
                    <span>{PLACEMENT_SKILLS[s.skill]}</span>
                    <span>
                      {s.got}/{s.max} · chưa biết {s.unknown}
                    </span>
                  </p>
                  <Progress value={s.got} max={s.max} label={PLACEMENT_SKILLS[s.skill]} />
                </div>
              ))}
              <p className="text-sm">{result.summary}</p>
              <p className="text-xs text-slate-500">Bài ngắn nên chỉ để ước lượng; bạn luôn đổi được trình độ trong “AI Điều chỉnh lịch”.</p>
            </Card>
            {applied ? (
              <>
                <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                  {applied}
                </p>
                <Button className="w-full" onClick={onClose}>
                  Xong
                </Button>
              </>
            ) : (
              <Button
                className="w-full"
                disabled={applying}
                onClick={async () => {
                  setApplying(true);
                  setApplied(await applyPlacement(result.level));
                }}
              >
                {applying ? "AI đang xếp lại lịch…" : `Áp dụng & AI xếp lại lịch Tuần ${weekNumber}`}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
