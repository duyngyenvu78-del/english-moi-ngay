"use client";

import { useState } from "react";
import { Card, Chips, CopyPrompt, SpeakButton } from "@/components/ui/kit";
import { GRAMMAR } from "@/data/grammar";
import { GRAMMAR_PROMPT } from "@/data/prompts";

const GROUPS = [...new Set(GRAMMAR.map((g) => g.group))];

export function GrammarModule() {
  const [group, setGroup] = useState(GROUPS[0]);
  return (
    <div className="space-y-3">
      <CopyPrompt prompt={() => GRAMMAR_PROMPT} />
      <Chips options={GROUPS.map((g) => ({ value: g, label: g }))} value={group} onChange={setGroup} />
      {GRAMMAR.filter((g) => g.group === group).map((g) => (
        <Card key={g.title} className="space-y-2 text-sm">
          <h3 className="text-base font-bold">{g.title}</h3>
          <p className="rounded-lg bg-indigo-50 px-3 py-2 font-mono font-semibold text-indigo-800">{g.pattern}</p>
          <div className="flex items-center justify-between gap-2">
            <p>
              {g.example}
              <span className="block text-slate-500">{g.vi}</span>
            </p>
            <SpeakButton text={g.example} />
          </div>
          <p className="text-amber-700">⚡ {g.tip}</p>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="font-semibold">Lỗi thường gặp</p>
            <p className="text-rose-600 line-through">{g.mistake[0]}</p>
            <p className="text-emerald-700">{g.mistake[1]}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <p className="rounded-xl bg-slate-100 p-2">
              <span className="block text-xs font-semibold text-slate-500">🤖 Máy móc</span>
              {g.style[0]}
            </p>
            <p className="rounded-xl bg-emerald-50 p-2">
              <span className="block text-xs font-semibold text-emerald-700">😎 Tự nhiên</span>
              {g.style[1]}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
