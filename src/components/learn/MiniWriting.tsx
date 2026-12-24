"use client";

import { useState } from "react";
import { Button, Card, SpeakButton } from "@/components/ui/kit";
import { dayKey } from "@/lib/date";
import { withNotes } from "@/lib/notebook";
import { countWords } from "@/lib/speaking";
import { bumpActivity, getState, update, useAppState } from "@/lib/storage";
import { dailyPrompt, gradeWriting, recentWords } from "@/lib/writing";

export function MiniWriting() {
  const state = useAppState();
  const [today] = useState(() => dayKey());
  const [prompt] = useState(() => dailyPrompt());
  const [words] = useState(() => recentWords(getState()));
  const entry = state.writing[today];
  const [text, setText] = useState(() => getState().writing[today]?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const result = entry && entry.text === text.trim() ? entry.result : null;

  const submit = async () => {
    const written = text.trim();
    setBusy(true);
    setNotice("");
    const outcome = await gradeWriting(prompt.en, words, written);
    update((s) => {
      const saved = { ...s, writing: { ...s.writing, [today]: { prompt: prompt.en, text: written, result: outcome.data } } };
      const noted = withNotes(
        saved,
        outcome.data.errors.map((e) => ({ tag: "grammar", prompt: `Luyện viết: ${prompt.en}`, wrong: e.wrong, right: e.right, note: e.explanation })),
      );
      return bumpActivity(noted, { messages: 1 });
    });
    setText(written);
    setNotice(outcome.notice ?? "");
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <Card className="space-y-3">
        <p className="text-xs font-bold text-slate-400">Đề hôm nay · viết 2–3 câu</p>
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-lg font-bold">{prompt.en}</p>
            <p className="text-sm text-slate-500">{prompt.vi}</p>
          </div>
          <SpeakButton text={prompt.en} />
        </div>
        {words.length > 0 && <p className="rounded-xl bg-indigo-50 p-2 text-sm text-indigo-800">Thử dùng lại từ vừa học: {words.join(" · ")}</p>}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          maxLength={600}
          disabled={busy}
          aria-label="Bài viết của bạn"
          placeholder="Viết bằng tiếng Anh…"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3"
        />
        <Button className="w-full" disabled={busy || countWords(text) < 4 || !!result} onClick={submit}>
          {busy ? "AI đang chấm…" : result ? "Đã chấm · sửa bài để chấm lại" : "Chấm bài"}
        </Button>
        {notice && (
          <p role="status" className="rounded-xl bg-amber-50 p-2 text-xs text-amber-800">
            {notice}
          </p>
        )}
      </Card>

      {result && (
        <Card className="animate-pop space-y-3 text-sm">
          <p role="status" className="text-center text-3xl font-extrabold text-indigo-600">
            {result.score}/10
          </p>
          {result.demo && <p className="text-center text-xs text-slate-500">Chấm ở chế độ Demo</p>}
          <p>{result.feedback}</p>
          {(
            [
              ["✏️ Bản sửa", result.corrected],
              ["😎 Tự nhiên hơn", result.natural],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
              <p>
                <span className="block text-xs font-bold text-slate-500">{label}</span>
                {value}
              </p>
              <SpeakButton text={value} label="Nghe mẫu" />
            </div>
          ))}
          {result.errors.map((e, i) => (
            <div key={i} className="rounded-xl bg-amber-50 p-3">
              <p className="text-rose-600 line-through">{e.wrong}</p>
              <p className="font-semibold text-emerald-700">{e.right}</p>
              <p className="text-slate-600">{e.explanation}</p>
            </div>
          ))}
          {result.errors.length > 0 && <p className="text-xs text-slate-500">Các lỗi trên đã lưu vào Sổ tay lỗi sai.</p>}
        </Card>
      )}
    </div>
  );
}
