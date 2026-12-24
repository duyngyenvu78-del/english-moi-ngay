"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Chips, CopyPrompt, QuizView, Sheet } from "@/components/ui/kit";
import { tutorPrompt } from "@/data/prompts";
import { SCENARIOS, type Scenario } from "@/data/scenarios";
import { getAiSource, type AiSource } from "@/lib/ai";
import { markDone } from "@/lib/course";
import { addNotes } from "@/lib/notebook";
import { speak, stopSpeaking } from "@/lib/speech";
import { bumpActivity, getState, track, update, updateSettings, useAppState } from "@/lib/storage";
import * as tutor from "@/lib/tutor";
import { useMic } from "@/lib/useMic";
import { allWords, defaultLevel } from "@/lib/words";
import type { ChatMessage, ExplainedWord, QuizQuestion, Suggestion } from "@/types";
import { ExplainSheet } from "./ExplainSheet";
import { MessageBubble } from "./MessageBubble";

/** Recordings of the learner's voice live only for this browser session. */
const recordings = new Map<string, string>();

const opening = (s: Scenario): ChatMessage => ({ id: `open-${s.id}`, role: "ai", text: s.turns[0].say, vi: s.turns[0].vi });
const historyOf = (s: Scenario) => getState().chats[s.id] ?? [opening(s)];
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const SOURCE_LABEL: Record<AiSource, string> = {
  "user-key": "Gemini · key của bạn",
  "public-key": "Gemini",
  server: "Gemini · máy chủ",
  demo: "Chế độ Demo (chưa có API key)",
};

type Tool =
  | { kind: "explain"; words: ExplainedWord[] }
  | { kind: "suggest"; items: Suggestion[] }
  | { kind: "quiz"; questions: QuizQuestion[] };

export function TutorScreen() {
  const state = useAppState();
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const history = state.chats[scenario.id] ?? [opening(scenario)];

  const [input, setInput] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [source, setSource] = useState<AiSource | null>(null);
  const [handsFree, setHandsFree] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const [toolBusy, setToolBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const aliveRef = useRef(true);
  const handsFreeRef = useRef(false);
  const busyRef = useRef(false);
  const scenarioRef = useRef(scenario.id);

  const send = async (raw: string, audioUrl?: string) => {
    const text = raw.trim().slice(0, 1000);
    if (!text || busyRef.current) return;
    busyRef.current = true;
    const target = scenario;
    const before = historyOf(target);
    const message: ChatMessage = { id: newId(), role: "user", text };
    if (audioUrl) recordings.set(message.id, audioUrl);
    update((s) => bumpActivity({ ...s, chats: { ...s.chats, [target.id]: [...before, message] } }, { messages: 1 }));
    if (before.filter((m) => m.role === "user").length >= 2) markDone("tutor");
    setInput("");
    setNotice("");
    setTool(null);
    setPending(target.id);

    try {
      const result = await tutor.reply(target, before, text, defaultLevel(getState()));
      const current = getState().chats[target.id];
      // The conversation may have been cleared while waiting.
      if (!current?.some((m) => m.id === message.id)) return;
      const { text: answer, vi, correction } = result.data;
      const aiMessage: ChatMessage = { id: newId(), role: "ai", text: answer, vi, demo: result.demo };
      update((s) => ({
        ...s,
        chats: {
          ...s.chats,
          [target.id]: [...current.map((m) => (m.id === message.id ? { ...m, correction } : m)), aiMessage].slice(-60),
        },
      }));
      if (correction.hasError) {
        addNotes([{ tag: "grammar", prompt: `AI Agent · ${target.title}`, wrong: text, right: String(correction.corrected), note: String(correction.explanation ?? "") }]);
      }
      if (!aliveRef.current || scenarioRef.current !== target.id) return;
      setNotice(result.notice ?? "");
      const listenNext = () => {
        if (aliveRef.current && handsFreeRef.current && scenarioRef.current === target.id) void mic.start();
      };
      if (getState().settings.autoSpeak || handsFreeRef.current) speak(answer, listenNext);
    } finally {
      busyRef.current = false;
      setPending(null);
    }
  };

  const mic = useMic((text, url) => void send(text, url));

  useEffect(() => {
    getAiSource().then(setSource);
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [history.length, mic.interim, pending, scenario.id]);

  const toggleHandsFree = () => {
    const on = !handsFree;
    setHandsFree(on);
    handsFreeRef.current = on;
    if (on) void mic.start();
    else {
      mic.cancel();
      stopSpeaking();
    }
  };

  const reset = () => {
    mic.cancel();
    stopSpeaking();
    setNotice("");
    update((s) => {
      const chats = { ...s.chats };
      delete chats[scenario.id];
      return { ...s, chats };
    });
  };

  const changeScenario = (id: string) => {
    mic.cancel();
    stopSpeaking();
    scenarioRef.current = id;
    setScenarioId(id);
    setNotice("");
    setTool(null);
  };

  const run = async (kind: Tool["kind"]) => {
    setToolBusy(true);
    const lastAi = [...history].reverse().find((m) => m.role === "ai") ?? opening(scenario);
    const result =
      kind === "explain"
        ? await tutor.explain(scenario, lastAi.text, allWords(getState()), defaultLevel(getState())).then((r) => ({ ...r, tool: { kind, words: r.data } as Tool }))
        : kind === "suggest"
          ? await tutor.suggest(scenario, history).then((r) => ({ ...r, tool: { kind, items: r.data } as Tool }))
          : await tutor.quiz(scenario, history).then((r) => ({ ...r, tool: { kind, questions: r.data } as Tool }));
    setToolBusy(false);
    if (!aliveRef.current || scenarioRef.current !== scenario.id) return;
    setNotice(result.notice ?? "");
    setTool(result.tool);
  };

  const close = () => setTool(null);
  const hasSpoken = history.some((m) => m.role === "user");

  return (
    <div className="flex h-[calc(100dvh-var(--nav-h)-env(safe-area-inset-top))] flex-col">
      <header className="space-y-2 border-b border-slate-200 bg-surface p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold">AI Tutor</h1>
            <p className={`text-xs ${source === "demo" ? "text-amber-700" : "text-emerald-700"}`}>● {source ? SOURCE_LABEL[source] : "…"}</p>
          </div>
          <div className="flex items-center gap-2">
            <CopyPrompt prompt={() => tutorPrompt(scenario.role)} />
            <button type="button" aria-label="Làm lại cuộc trò chuyện" onClick={reset} disabled={!!pending} className="inline-flex size-10 items-center justify-center rounded-full bg-slate-100">
              <Icon name="refresh" />
            </button>
          </div>
        </div>
        <Chips options={SCENARIOS.map((s) => ({ value: s.id, label: `${s.emoji} ${s.title}` }))} value={scenario.id} onChange={changeScenario} />
        <div className="flex flex-wrap gap-x-4 text-xs text-slate-600">
          <label className="flex min-h-8 items-center gap-1.5">
            <input type="checkbox" checked={handsFree} onChange={toggleHandsFree} /> Luyện nói rảnh tay
          </label>
          <label className="flex min-h-8 items-center gap-1.5">
            <input type="checkbox" checked={state.settings.autoSpeak} onChange={(e) => updateSettings({ autoSpeak: e.target.checked })} /> Đọc to trả lời
          </label>
          <label className="flex min-h-8 items-center gap-1.5">
            <input type="checkbox" checked={state.settings.recordVoice} onChange={(e) => updateSettings({ recordVoice: e.target.checked })} /> Ghi âm giọng tôi
          </label>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
        {history.map((m) => (
          <MessageBubble key={m.id} message={m} recording={recordings.get(m.id)} />
        ))}
        {pending === scenario.id && <p className="w-fit animate-pulse rounded-2xl bg-surface px-4 py-2 text-slate-400">Đang trả lời…</p>}
        {mic.interim && <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-indigo-100 px-4 py-2 text-indigo-900">{mic.interim}…</p>}
        <div ref={endRef} />
      </div>

      <div className="space-y-2 border-t border-slate-200 bg-surface p-3 pb-6">
        {(notice || mic.error) && (
          <p role="status" className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
            {mic.error || notice}
          </p>
        )}
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {(
            [
              ["explain", "📖 Giải thích từ vừa dùng"],
              ["suggest", "💡 Gợi ý câu trả lời"],
              ["quiz", "📝 Tạo bài quiz 3 câu"],
            ] as const
          ).map(([kind, label]) => (
            <Button key={kind} variant="soft" className="min-h-9! shrink-0 text-xs!" disabled={toolBusy || !!pending || (kind === "quiz" && !hasSpoken)} onClick={() => run(kind)}>
              {label}
            </Button>
          ))}
        </div>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <button
            type="button"
            aria-label={mic.listening ? "Dừng ghi" : "Nói"}
            aria-pressed={mic.listening}
            disabled={!!pending}
            onClick={() => (mic.listening ? mic.stop() : void mic.start())}
            className={`inline-flex size-12 shrink-0 items-center justify-center rounded-full text-white ${mic.listening ? "animate-pulse bg-[#e11d48]" : "bg-brand"}`}
          >
            <Icon name="mic" className="size-6" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nói hoặc gõ tiếng Anh…"
            aria-label="Tin nhắn"
            maxLength={1000}
            className="min-h-12 min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4"
          />
          <button type="submit" aria-label="Gửi" disabled={!input.trim() || !!pending} className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <Icon name="send" />
          </button>
        </form>
      </div>

      {tool?.kind === "explain" && <ExplainSheet words={tool.words} scenarioId={scenario.id} onClose={close} />}
      {tool?.kind === "suggest" && (
        <Sheet title="Gợi ý câu trả lời" onClose={close}>
          {tool.items.map((s) => (
            <button
              key={s.text}
              type="button"
              onClick={() => {
                setInput(s.text);
                close();
              }}
              className="block w-full rounded-2xl border border-slate-200 bg-surface p-3 text-left"
            >
              <span className="text-xs font-bold text-indigo-600">{s.level}</span>
              <span className="block font-medium">{s.text}</span>
              <span className="block text-sm text-slate-500">{s.vi}</span>
            </button>
          ))}
          <p className="text-xs text-slate-500">Chạm để đưa vào ô nhập, rồi tự đọc lại hoặc gửi.</p>
        </Sheet>
      )}
      {tool?.kind === "quiz" && (
        <Sheet title="Quiz từ cuộc trò chuyện" onClose={close}>
          <QuizView questions={tool.questions.map((q) => ({ ...q }))} onFinish={() => track({ quizzes: 1 })} />
        </Sheet>
      )}
    </div>
  );
}
