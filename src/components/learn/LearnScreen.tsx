"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Chips, PageHeader } from "@/components/ui/kit";
import { DialogueModule } from "./DialogueModule";
import { GrammarModule } from "./GrammarModule";
import { ListeningModule } from "./ListeningModule";
import { PronunciationModule } from "./PronunciationModule";
import { SpeakingModule } from "./SpeakingModule";
import { VocabModule } from "./VocabModule";

const MODULES = [
  { value: "vocab", label: "🧠 Từ vựng", View: VocabModule },
  { value: "listening", label: "🎧 Luyện nghe", View: ListeningModule },
  { value: "speaking", label: "🎤 Đọc & Nói", View: SpeakingModule },
  { value: "grammar", label: "🧩 Ngữ pháp", View: GrammarModule },
  { value: "pronunciation", label: "🗣️ Phát âm", View: PronunciationModule },
  { value: "dialogue", label: "💬 Hội thoại", View: DialogueModule },
];

export function LearnScreen() {
  const router = useRouter();
  const requested = useSearchParams().get("m");
  const current = MODULES.find((m) => m.value === requested) ?? MODULES[0];

  return (
    <div className="space-y-4 p-4">
      <PageHeader title="Học" />
      <Chips options={MODULES} value={current.value} onChange={(m) => router.replace(`/learn?m=${m}`, { scroll: false })} />
      <current.View />
    </div>
  );
}
