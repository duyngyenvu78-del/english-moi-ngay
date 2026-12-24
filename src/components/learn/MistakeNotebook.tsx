"use client";

import { useState } from "react";
import { Button, Card, Chips, SpeakButton } from "@/components/ui/kit";
import { NOTE_TAGS, resolveNote } from "@/lib/notebook";
import { getState, useAppState } from "@/lib/storage";
import type { Note, NoteTag } from "@/types";
import { PronounceCard } from "./PronounceCard";
import { speak } from "@/lib/speech";

/** Recall first, then reveal. Speaking mistakes are practised by saying the sentence again. */
function Practice({ ids, onExit }: { ids: string[]; onExit: () => void }) {
  const [queue] = useState(() => ids.flatMap((id) => getState().notebook.find((n) => n.id === id) ?? []));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [shown, setShown] = useState(false);
  const note: Note | undefined = queue[index];

  if (!note) {
    return (
      <Card className="space-y-3 text-center">
        <p className="text-4xl">🎉</p>
        <p className="font-bold">Đã ôn xong {queue.length} mục.</p>
        <Button className="w-full" onClick={onExit}>
          Về sổ tay
        </Button>
      </Card>
    );
  }

  const next = (fixed: boolean) => {
    if (fixed) resolveNote(note.id);
    setIndex(index + 1);
    setAnswer("");
    setShown(false);
  };
  const buttons = (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="ghost" onClick={() => next(false)}>
        Còn cần ôn
      </Button>
      <Button onClick={() => next(true)}>✓ Đã khắc phục</Button>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">
          {index + 1}/{queue.length} · {NOTE_TAGS[note.tag]}
        </p>
        <Button variant="ghost" onClick={onExit}>
          Thoát
        </Button>
      </div>
      {note.tag === "speaking" ? (
        <PronounceCard key={note.id} text={note.right} vi={note.note} label="Đọc lại cho rõ" onListen={() => speak(note.right)}>
          {buttons}
        </PronounceCard>
      ) : (
        <Card className="space-y-3">
          <p className="font-semibold">{note.prompt}</p>
          {note.tag === "listening" && (
            <Button variant="soft" className="w-full" onClick={() => speak(note.say)}>
              🔊 Nghe lại
            </Button>
          )}
          {note.wrong && <p className="text-sm text-rose-600">Lần trước: {note.wrong}</p>}
          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            aria-label="Thử trả lời lại"
            placeholder="Thử trả lời lại (không bắt buộc)…"
            className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4"
          />
          {shown ? (
            <>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3">
                <p className="font-semibold text-emerald-800">{note.right}</p>
                <SpeakButton text={note.say} label="Nghe mẫu" />
              </div>
              {note.note && <p className="text-sm text-slate-600">{note.note}</p>}
              {buttons}
            </>
          ) : (
            <Button className="w-full" onClick={() => setShown(true)}>
              Xem đáp án
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}

export function MistakeNotebook() {
  const { notebook } = useAppState();
  const [tag, setTag] = useState<NoteTag | "all">("all");
  const [session, setSession] = useState<string[] | null>(null);
  const [limit, setLimit] = useState(20);

  if (session) return <Practice ids={session} onExit={() => setSession(null)} />;

  const list = tag === "all" ? notebook : notebook.filter((n) => n.tag === tag);
  const count = (t: NoteTag) => notebook.filter((n) => n.tag === t).length;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-bold">Sổ tay lỗi sai</h2>
        <p className="text-sm text-slate-500">{notebook.length} mục cần ôn</p>
      </div>
      <Chips
        options={[
          { value: "all" as const, label: `Tất cả (${notebook.length})` },
          ...(Object.keys(NOTE_TAGS) as NoteTag[]).map((t) => ({ value: t, label: `${NOTE_TAGS[t]} (${count(t)})` })),
        ]}
        value={tag}
        onChange={(value) => {
          setTag(value);
          setLimit(20);
        }}
      />
      {list.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Chưa có lỗi nào ở mục này. Lỗi khi học sẽ tự được lưu vào đây.</Card>
      ) : (
        <Button className="w-full" onClick={() => setSession(list.slice(0, 10).map((n) => n.id))}>
          Ôn lại ngay ({Math.min(10, list.length)} mục)
        </Button>
      )}
      {list.slice(0, limit).map((n) => (
        <Card key={n.id} className="space-y-2 text-sm">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">{NOTE_TAGS[n.tag]}</span>
            {n.date.split("-").reverse().join("/")}
            {n.count > 1 && <span>· sai {n.count} lần</span>}
          </p>
          <p className="font-semibold">{n.prompt}</p>
          {n.wrong && <p className="text-rose-600">Bạn: {n.wrong}</p>}
          <div className="flex items-center justify-between gap-2">
            <p className="text-emerald-700">Đúng: {n.right}</p>
            <SpeakButton text={n.say} label="Nghe mẫu" />
          </div>
          {n.note && <p className="text-slate-500">{n.note}</p>}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" onClick={() => setSession([n.id])}>
              Ôn lại ngay
            </Button>
            <Button variant="ghost" onClick={() => resolveNote(n.id)}>
              ✓ Đã khắc phục
            </Button>
          </div>
        </Card>
      ))}
      {list.length > limit && (
        <Button variant="ghost" className="w-full" onClick={() => setLimit(limit + 30)}>
          Xem thêm ({list.length - limit})
        </Button>
      )}
    </div>
  );
}
