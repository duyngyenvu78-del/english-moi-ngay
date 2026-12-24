"use client";

import { useEffect, useState } from "react";
import { Button, Card, Progress, SpeakButton } from "@/components/ui/kit";
import { TOPICS_60S } from "@/data/speaking";
import { markDone } from "@/lib/schedule";
import * as speaking from "@/lib/speaking";
import { getState, track } from "@/lib/storage";
import { useDictation } from "@/lib/useDictation";
import { allWords } from "@/lib/words";

const SECONDS = 60;

export function Challenge() {
  const [topic, setTopic] = useState(() => new Date().getDate() % TOPICS_60S.length);
  const [phase, setPhase] = useState<"ready" | "talking" | "review">("ready");
  const [left, setLeft] = useState(SECONDS);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<{ data: speaking.TalkReport; words: number; wpm: number; notice?: string } | null>(null);
  const dictation = useDictation();
  const [en, vi] = TOPICS_60S[topic];
  const { stop } = dictation;

  useEffect(() => {
    if (phase !== "talking") return;
    const deadline = Date.now() + SECONDS * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) {
        stop();
        setPhase("review");
      }
    }, 250);
    return () => clearInterval(id);
  }, [phase, stop]);

  const begin = () => {
    setReport(null);
    setLeft(SECONDS);
    setPhase("talking");
    dictation.start();
  };

  const analyse = async () => {
    setBusy(true);
    const text = dictation.transcript.trim();
    const words = speaking.countWords(text);
    const result = await speaking.analyseTalk(en, text, allWords(getState()).map((w) => w.word));
    setReport({ data: result.data, words, wpm: Math.round((words * 60) / Math.max(10, SECONDS - left)), notice: result.notice });
    setBusy(false);
    track({ messages: 1 });
    // A token sentence or two doesn't count as doing the challenge.
    if (words >= 20) markDone("challenge");
  };

  return (
    <>
      <Card className="space-y-3 text-center">
        <p className="text-xs font-bold text-slate-400">Chủ đề</p>
        <p className="text-xl font-bold">{en}</p>
        <p className="text-sm text-slate-500">{vi}</p>
        <div className="flex justify-center gap-2">
          <SpeakButton text={en} />
          {phase !== "talking" && (
            <Button
              variant="ghost"
              onClick={() => {
                setTopic((topic + 1) % TOPICS_60S.length);
                setPhase("ready");
                setReport(null);
              }}
            >
              Đổi chủ đề
            </Button>
          )}
        </div>
        <p role="timer" className={`text-6xl font-extrabold tabular-nums ${left <= 10 ? "text-rose-600" : "text-indigo-600"}`}>
          {left}s
        </p>
        <Progress value={SECONDS - left} max={SECONDS} label="Thời gian đã nói" />
        {phase === "talking" ? (
          <Button
            variant="danger"
            className="w-full"
            onClick={() => {
              dictation.stop();
              setPhase("review");
            }}
          >
            ⏹ Dừng sớm
          </Button>
        ) : (
          <Button className="w-full" onClick={begin}>
            🎙️ {phase === "ready" ? "Bắt đầu nói" : "Nói lại từ đầu"}
          </Button>
        )}
        {dictation.error && (
          <p role="status" className="rounded-xl bg-amber-50 p-2 text-sm text-amber-800">
            {dictation.error}
          </p>
        )}
        {phase === "talking" && <p className="min-h-6 text-left text-sm text-slate-600">{`${dictation.transcript} ${dictation.interim}`}</p>}
      </Card>

      {phase === "review" && (
        <Card className="space-y-2">
          <p className="text-sm font-bold">Bạn đã nói (sửa nếu máy nghe nhầm)</p>
          <textarea
            value={dictation.transcript}
            onChange={(e) => dictation.setTranscript(e.target.value)}
            rows={5}
            maxLength={4000}
            aria-label="Nội dung bài nói"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3"
          />
          <Button className="w-full" disabled={busy || !dictation.transcript.trim()} onClick={analyse}>
            {busy ? "Đang phân tích…" : "Phân tích độ trôi chảy"}
          </Button>
        </Card>
      )}

      {report && phase === "review" && (
        <Card className="animate-pop space-y-3 text-sm">
          {report.notice && <p className="rounded-xl bg-amber-50 p-2 text-xs text-amber-800">{report.notice}</p>}
          <div className="grid grid-cols-2 gap-2 text-center">
            <p className="rounded-2xl bg-indigo-50 p-3">
              <b className="block text-2xl">{report.words}</b>số từ
            </p>
            <p className="rounded-2xl bg-indigo-50 p-3">
              <b className="block text-2xl">{report.wpm}</b>từ / phút
            </p>
          </div>
          <p>{report.data.summary}</p>
          {report.data.highlights.length > 0 && (
            <p>
              <b>🌟 Từ vựng nổi bật:</b> {report.data.highlights.join(", ")}
            </p>
          )}
          <div className="space-y-2">
            <b>✏️ Lỗi ngữ pháp chính</b>
            {report.data.errors.length === 0 && <p className="text-slate-500">Không phát hiện lỗi đáng kể.</p>}
            {report.data.errors.map((e, i) => (
              <div key={i} className="rounded-2xl bg-amber-50 p-3">
                <p className="text-rose-600 line-through">{e.wrong}</p>
                <p className="font-semibold text-emerald-700">{e.right}</p>
                <p className="text-slate-600">{e.explanation}</p>
              </div>
            ))}
          </div>
          {report.data.upgrades.length > 0 && (
            <div className="space-y-2">
              <b>🚀 Nâng cấp câu</b>
              {report.data.upgrades.map((u, i) => (
                <div key={i} className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-slate-500">{u.original}</p>
                  <p className="font-semibold">→ {u.better}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </>
  );
}
