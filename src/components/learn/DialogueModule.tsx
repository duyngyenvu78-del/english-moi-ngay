"use client";

import { useState } from "react";
import { Button, Card, Chips, CopyPrompt, SpeakButton } from "@/components/ui/kit";
import { SENTENCES } from "@/data/conversations";
import { DIALOGUE_PROMPT } from "@/data/prompts";
import { focusDay, markDone } from "@/lib/course";
import { dayKey } from "@/lib/date";
import { getState, useAppState } from "@/lib/storage";

const GROUPS = [...new Set(SENTENCES.map((s) => s.group))];
const PLAN = "📌 Trong lịch";
const TONES = { "Thân mật": "bg-amber-100 text-amber-800", "Lịch sự": "bg-sky-100 text-sky-800", "Trung tính": "bg-slate-100 text-slate-600" };

export function DialogueModule() {
  const state = useAppState();
  const planned = focusDay(state)?.day.content.sentences ?? [];
  const [group, setGroup] = useState(() => (focusDay(getState())?.day.tasks.some((t) => t.kind === "dialogue") ? PLAN : GROUPS[0]));
  const done = state.done[dayKey()]?.includes("dialogue");
  const list = group === PLAN ? planned.map((i) => SENTENCES[i]) : SENTENCES.filter((s) => s.group === group);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-slate-500">{SENTENCES.length} câu dùng thật</p>
        <CopyPrompt prompt={() => DIALOGUE_PROMPT} />
      </div>
      <Chips options={[...(planned.length ? [PLAN] : []), ...GROUPS].map((g) => ({ value: g, label: g }))} value={group} onChange={setGroup} />
      {list.map((s) => (
        <Card key={s.en} className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{s.en}</p>
              <p className="text-sm text-slate-500">{s.vi}</p>
              <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${TONES[s.tone]}`}>{s.tone}</span>
            </div>
            <SpeakButton text={s.en} />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2 pl-3 text-sm">
            <p>↩️ {s.reply}</p>
            <SpeakButton text={s.reply} label="Nghe câu đáp" />
          </div>
        </Card>
      ))}
      <Button variant="soft" className="w-full" disabled={done} onClick={() => markDone("dialogue")}>
        {done ? "✓ Đã luyện hội thoại hôm nay" : "Đã học xong"}
      </Button>
    </div>
  );
}
