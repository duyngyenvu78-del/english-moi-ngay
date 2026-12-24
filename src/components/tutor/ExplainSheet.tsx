"use client";

import { WordDetails } from "@/components/learn/WordDetails";
import { Button, Card, Sheet, SpeakButton } from "@/components/ui/kit";
import { normalizeWord, useAppState } from "@/lib/storage";
import { addWords, allWords } from "@/lib/words";
import type { ExplainedWord, Topic } from "@/types";

const TOPIC_BY_SCENARIO: Record<string, Topic> = { food: "travel", directions: "travel", interview: "work", work: "work" };

export function ExplainSheet({ words, scenarioId, onClose }: { words: ExplainedWord[]; scenarioId: string; onClose: () => void }) {
  const state = useAppState();
  const inDeck = new Set(allWords(state).filter((w) => state.srs[w.id]).map((w) => normalizeWord(w.word)));

  return (
    <Sheet title="Từ trong câu vừa rồi" onClose={onClose}>
      {words.length === 0 && <p className="text-sm text-slate-500">Câu này không có từ khó nào đáng chú ý.</p>}
      {words.map((w) => {
        const saved = inDeck.has(normalizeWord(w.word));
        return (
          <Card key={w.word} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold">{w.word}</p>
              <SpeakButton text={w.word} />
            </div>
            <WordDetails word={w} />
            <Button
              variant={saved ? "ghost" : "primary"}
              className="w-full"
              disabled={saved}
              onClick={() => addWords([{ ...w, topic: TOPIC_BY_SCENARIO[scenarioId] ?? "daily", source: "tutor" }], true)}
            >
              {saved ? "✓ Đã có trong sổ ôn tập" : "Lưu vào sổ từ vựng"}
            </Button>
          </Card>
        );
      })}
    </Sheet>
  );
}
