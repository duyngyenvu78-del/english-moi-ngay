"use client";

import { useRef, useState } from "react";
import { Button, Chips } from "@/components/ui/kit";
import { PASSAGES } from "@/data/speaking";
import { markDone } from "@/lib/schedule";
import { speak } from "@/lib/speech";
import { getState, useAppState } from "@/lib/storage";
import { defaultLevel } from "@/lib/words";
import { PronounceCard } from "../PronounceCard";

export function ReadAloud() {
  const { lastLesson } = useAppState();
  const lessonSentences = (lastLesson?.items ?? []).map((i): [string, string] => [i.example || i.text, i.meaning]);
  const [set, setSet] = useState(() => (lessonSentences.length ? "lesson" : defaultLevel(getState())));
  const [index, setIndex] = useState(0);
  const [voice, setVoice] = useState(() => getState().settings.voice);
  const tried = useRef(new Set<string>());

  const sentences = set === "lesson" ? lessonSentences : (PASSAGES.find((p) => p.level === set) ?? PASSAGES[0]).sentences;
  const [text, vi] = sentences[Math.min(index, sentences.length - 1)];

  return (
    <>
      <Chips
        options={[
          ...(lessonSentences.length ? [{ value: "lesson", label: "⭐ Bài vừa học" }] : []),
          ...PASSAGES.map((p) => ({ value: p.level as string, label: `${p.level} · ${p.title}` })),
        ]}
        value={set}
        onChange={(value) => {
          setSet(value);
          setIndex(0);
        }}
      />
      <Chips
        options={[
          { value: "en-US", label: "🇺🇸 US" },
          { value: "en-GB", label: "🇬🇧 UK" },
        ]}
        value={voice}
        onChange={setVoice}
      />
      <PronounceCard
        key={text}
        text={text}
        vi={vi}
        label={`Câu ${index + 1}/${sentences.length}`}
        onListen={() => speak(text, undefined, { voice })}
        onAttempt={() => {
          tried.current.add(text);
          if (tried.current.size >= Math.min(3, sentences.length)) markDone("read");
        }}
      >
        <div className="grid grid-cols-2 gap-2">
          <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            ← Câu trước
          </Button>
          <Button variant="ghost" disabled={index >= sentences.length - 1} onClick={() => setIndex(index + 1)}>
            Câu sau →
          </Button>
        </div>
      </PronounceCard>
    </>
  );
}
