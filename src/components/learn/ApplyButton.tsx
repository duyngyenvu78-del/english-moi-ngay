"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/kit";
import { update } from "@/lib/storage";
import type { RecapItem } from "@/types";

/** Carries what was just studied over to speaking practice. */
export function ApplyButton({ title, items }: { title: string; items: RecapItem[] }) {
  const router = useRouter();
  return (
    <Button
      className="w-full"
      disabled={!items.length}
      onClick={() => {
        update((s) => ({ ...s, lastLesson: { title, items: items.slice(0, 5) } }));
        router.push("/learn?m=speaking&mode=apply");
        window.scrollTo(0, 0);
      }}
    >
      🎯 Áp dụng vào luyện nói ngay
    </Button>
  );
}
