"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Chips, CopyPrompt, Sheet } from "@/components/ui/kit";
import { vocabPrompt } from "@/data/prompts";
import { askJson, getAiSource } from "@/lib/ai";
import { parseJson } from "@/lib/gemini";
import { getState, normalizeWord } from "@/lib/storage";
import { cleanWord } from "@/lib/tutor";
import { addWords, allWords, defaultLevel, type DeckFilter } from "@/lib/words";
import { LEVELS, TOPICS, type ExplainedWord, type Level, type Topic } from "@/types";

const COUNTS = [10, 20, 50] as const;

/** Known words, the ones most likely to be repeated (same level/topic) first. */
function exclusions(level: Level, topic: Topic) {
  const score = (w: { level: Level; topic: Topic }) => Number(w.level === level) + Number(w.topic === topic);
  return allWords(getState())
    .sort((a, b) => score(b) - score(a))
    .slice(0, 1500)
    .map((w) => w.word);
}

function toNewWords(raw: unknown, level: Level, topic: Topic, source: "ai" | "import") {
  const list = (raw as { words?: unknown })?.words ?? raw;
  if (!Array.isArray(list)) throw new Error("JSON cần có dạng {\"words\": [...]}");
  return list
    .map((item) => cleanWord((item ?? {}) as Partial<ExplainedWord>, level))
    .filter((w) => w.word && w.meaning)
    .map((w) => ({ ...w, level, topic, source }));
}

export function AddWordsSheet({ initial, onClose }: { initial: DeckFilter; onClose: () => void }) {
  const [level, setLevel] = useState<Level>(initial.level === "all" ? defaultLevel(getState()) : initial.level);
  const [topic, setTopic] = useState<Topic>(initial.topic in TOPICS ? (initial.topic as Topic) : "daily");
  const [count, setCount] = useState<(typeof COUNTS)[number]>(10);
  const [hasAi, setHasAi] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pasted, setPasted] = useState("");

  useEffect(() => {
    getAiSource().then((s) => setHasAi(s !== "demo"));
  }, []);

  const generate = async () => {
    setBusy(true);
    setMessage("");
    let added = 0;
    try {
      // The model may repeat known words, so top up for a few rounds.
      for (let round = 0; round < 3 && added < count; round++) {
        setMessage(`Đang tạo… ${added}/${count} từ`);
        const data = await askJson<unknown>({
          system: "You generate vocabulary lists as strict JSON.",
          turns: [{ role: "user", text: vocabPrompt(level, topic, count - added, exclusions(level, topic)) }],
        });
        const known = new Set(allWords(getState()).map((w) => normalizeWord(w.word)));
        const fresh = toNewWords(data, level, topic, "ai").filter((w) => !known.has(normalizeWord(w.word)));
        added += addWords(fresh.slice(0, count - added));
      }
      setMessage(`✅ Đã thêm ${added} từ mới vào ${level} · ${TOPICS[topic]}.`);
    } catch (error) {
      setMessage(`Đã thêm ${added} từ. Lỗi: ${error instanceof Error ? error.message : "không rõ"}`);
    } finally {
      setBusy(false);
    }
  };

  const importJson = () => {
    try {
      const added = addWords(toNewWords(parseJson(pasted), level, topic, "import"));
      setMessage(`✅ Đã nhập ${added} từ mới (bỏ qua từ trùng).`);
      setPasted("");
    } catch (error) {
      setMessage(`Không đọc được JSON: ${error instanceof Error ? error.message : ""}`);
    }
  };

  return (
    <Sheet title="AI Tạo thêm từ mới" onClose={onClose}>
      <p className="text-sm font-semibold">Trình độ</p>
      <Chips wrap options={LEVELS.map((l) => ({ value: l, label: l }))} value={level} onChange={setLevel} />
      <p className="text-sm font-semibold">Chủ đề</p>
      <Chips wrap options={(Object.keys(TOPICS) as Topic[]).map((t) => ({ value: t, label: TOPICS[t] }))} value={topic} onChange={setTopic} />
      <p className="text-sm font-semibold">Số lượng</p>
      <Chips wrap options={COUNTS.map((c) => ({ value: c, label: `${c} từ` }))} value={count} onChange={setCount} />

      <Button className="w-full" disabled={busy || !hasAi} onClick={generate}>
        {busy ? "Đang tạo…" : `✨ Tạo ${count} từ`}
      </Button>
      {hasAi === false && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          Cần Gemini API key để AI tự tạo từ.{" "}
          <Link href="/profile" className="font-semibold underline">
            Thêm key
          </Link>{" "}
          hoặc copy prompt, dán vào AI bất kỳ rồi nhập kết quả bên dưới.
        </p>
      )}
      {message && (
        <p role="status" className="text-sm font-medium">
          {message}
        </p>
      )}

      <details className="rounded-xl border border-slate-200 bg-surface p-3">
        <summary className="text-sm font-semibold">Nhập thủ công (dán JSON)</summary>
        <div className="mt-3 space-y-2">
          <CopyPrompt prompt={() => vocabPrompt(level, topic, count, exclusions(level, topic))} />
          <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} rows={4} aria-label="JSON từ vựng" placeholder='{"words":[…]}' className="w-full rounded-xl border border-slate-200 p-2 font-mono" />
          <Button variant="soft" disabled={!pasted.trim()} onClick={importJson}>
            Nhập vào kho từ
          </Button>
        </div>
      </details>
    </Sheet>
  );
}
