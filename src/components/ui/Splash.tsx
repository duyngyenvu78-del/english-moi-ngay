"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const KEY = "english-studio:splash";
const noop = () => () => {};
let seenAtLoad: boolean | null = null;

function alreadySeen() {
  seenAtLoad ??= !!window.sessionStorage.getItem(KEY);
  return seenAtLoad;
}

/** Entry screen shown once per browser session; rendered on the server so it is the first paint. */
export function Splash() {
  const seen = useSyncExternalStore(noop, alreadySeen, () => false);
  const [phase, setPhase] = useState<"show" | "leaving" | "gone">("show");

  useEffect(() => {
    if (phase === "gone") return;
    const id = setTimeout(
      () => {
        if (phase === "show") return setPhase("leaving");
        window.sessionStorage.setItem(KEY, "1");
        setPhase("gone");
      },
      phase === "show" ? 1200 : 350,
    );
    return () => clearTimeout(id);
  }, [phase]);

  if (seen || phase === "gone") return null;

  return (
    <div
      className={`splash fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-[#8b6cff] to-[#4a26c4] p-8 text-center text-white transition duration-300 ${
        phase === "leaving" ? "pointer-events-none scale-105 opacity-0" : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon.svg" alt="" width={112} height={112} className="animate-pop rounded-[28px] shadow-2xl" />
      <p className="text-3xl font-extrabold tracking-tight">English Studio</p>
      <p className="max-w-64 text-white/85">Mỗi ngày một câu, mở thêm một thế giới.</p>
      <button type="button" onClick={() => setPhase("leaving")} className="mt-6 min-h-12 rounded-2xl bg-white px-8 font-bold text-[#5a2fe0] shadow-[0_4px_0_rgb(0_0_0/0.2)] active:translate-y-1 active:shadow-none">
        Bắt đầu học
      </button>
    </div>
  );
}
