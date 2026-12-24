"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icons";
import { Chips, PageHeader } from "@/components/ui/kit";
import { DialogueModule } from "./DialogueModule";
import { GrammarModule } from "./GrammarModule";
import { ListeningModule } from "./ListeningModule";
import { PronunciationModule } from "./PronunciationModule";
import { SpeakingModule } from "./SpeakingModule";
import { VocabModule } from "./VocabModule";

const MODULES = [
  {
    value: "vocab",
    View: VocabModule,
    label: (
      <>
        <Icon name="cards" className="size-4" /> Từ vựng
      </>
    ),
  },
  {
    value: "listening",
    View: ListeningModule,
    label: (
      <>
        <Icon name="headphones" className="size-4" /> Luyện nghe
      </>
    ),
  },
  {
    value: "speaking",
    View: SpeakingModule,
    label: (
      <>
        <Icon name="mic" className="size-4" /> Đọc & Nói
      </>
    ),
  },
  {
    value: "grammar",
    View: GrammarModule,
    label: (
      <>
        <Icon name="puzzle" className="size-4" /> Ngữ pháp
      </>
    ),
  },
  {
    value: "pronunciation",
    View: PronunciationModule,
    label: (
      <>
        <Icon name="speaker" className="size-4" /> Phát âm
      </>
    ),
  },
  {
    value: "dialogue",
    View: DialogueModule,
    label: (
      <>
        <Icon name="chat" className="size-4" /> Hội thoại
      </>
    ),
  },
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
