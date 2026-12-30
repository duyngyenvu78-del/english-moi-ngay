"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icons";
import { Chips, PageHeader } from "@/components/ui/kit";
import { DialogueModule } from "./DialogueModule";
import { GrammarModule } from "./GrammarModule";
import { ListeningModule } from "./ListeningModule";
import { MiniWriting } from "./MiniWriting";
import { MistakeNotebook } from "./MistakeNotebook";
import { PronunciationModule } from "./PronunciationModule";
import { SpeakingModule } from "./SpeakingModule";
import { VocabModule } from "./VocabModule";
import { GuidedLesson } from "./GuidedLesson";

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
  {
    value: "writing",
    View: MiniWriting,
    label: <>✍️ Luyện viết</>,
  },
  {
    value: "mistakes",
    View: MistakeNotebook,
    label: <>📒 Sổ tay lỗi sai</>,
  },
];

export function LearnScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get("m");
  const current = MODULES.find((m) => m.value === requested) ?? MODULES[0];

  if (searchParams.get("session") === "today") return <GuidedLesson />;

  return (
    <div className="space-y-4 p-4">
      <PageHeader title="Học" />
      <Chips options={MODULES} value={current.value} onChange={(m) => router.replace(`/learn?m=${m}`, { scroll: false })} />
      <current.View />
    </div>
  );
}
