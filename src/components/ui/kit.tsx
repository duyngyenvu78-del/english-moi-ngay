"use client";

import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { speak } from "@/lib/speech";
import { Icon } from "./Icons";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-2xl border border-slate-200/70 bg-surface p-4 shadow-soft ${className}`}>{children}</div>;
}

const VARIANTS = {
  primary: "bg-gradient-to-b from-[#6b55f2] to-[#5038df] text-white shadow-glow hover:brightness-110",
  soft: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100",
  ghost: "border border-slate-200 bg-surface text-slate-700 hover:border-indigo-200 hover:bg-indigo-50",
  danger: "bg-[#e11d48] text-white shadow-soft hover:brightness-110",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition duration-150 active:scale-[0.97] disabled:shadow-none disabled:hover:brightness-100 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function Chips<T extends string | number>({
  options,
  value,
  onChange,
  wrap = false,
}: {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  wrap?: boolean;
}) {
  return (
    <div className={`flex gap-2 ${wrap ? "flex-wrap" : "no-scrollbar overflow-x-auto py-0.5"}`}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition active:scale-95 ${
            o.value === value ? "border-brand bg-brand text-white shadow-soft" : "border-slate-200 bg-surface text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-slate-100">
      <div className="progress-fill h-full rounded-full bg-gradient-to-r from-[#5b45e8] to-[#a855f7] transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold lg:text-3xl">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function SpeakButton({ text, label = "Nghe", className = "" }: { text: string; label?: string; className?: string }) {
  return (
    <button
      type="button"
      aria-label={`${label}: ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 active:bg-indigo-100 ${className}`}
    >
      <Icon name="speaker" />
    </button>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API is unavailable over plain http (e.g. testing on a phone via LAN IP).
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function CopyPrompt({ prompt }: { prompt: () => string }) {
  const [status, setStatus] = useState("");
  return (
    <button
      type="button"
      onClick={async () => {
        setStatus((await copyText(prompt())) ? "Đã copy!" : "Không copy được");
        setTimeout(() => setStatus(""), 1800);
      }}
      className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-surface px-3 text-xs font-medium text-slate-600"
    >
      <Icon name={status === "Đã copy!" ? "check" : "copy"} className="size-4" />
      {status || "Copy Prompt gốc"}
    </button>
  );
}

/** Bottom sheet dialog. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f0e19]/55 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="sheet-in max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-slate-50 p-5 shadow-lift sm:rounded-3xl pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="inline-flex size-10 items-center justify-center rounded-full bg-surface">
            <Icon name="close" />
          </button>
        </div>
        <div className="space-y-3">{children}</div>
      </div>
    </div>
  );
}

export function QuizView({
  questions,
  onFinish,
  onWrong,
}: {
  questions: { question: string; say?: string; options: string[]; answer: number; explain?: string }[];
  onFinish?: () => void;
  onWrong?: (index: number, picked: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = questions[index];

  if (!q) {
    return (
      <Card className="space-y-3 text-center">
        <p className="text-lg font-bold">
          Đúng {score}/{questions.length} câu 🎉
        </p>
        <Button
          onClick={() => {
            setIndex(0);
            setScore(0);
            setPicked(null);
          }}
        >
          Làm lại
        </Button>
      </Card>
    );
  }

  return (
    <Card className="space-y-3">
      <p className="text-xs font-semibold text-slate-400">
        Câu {index + 1}/{questions.length}
      </p>
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{q.question}</p>
        {q.say && <SpeakButton text={q.say} label="Phát âm thanh" />}
      </div>
      <div className="grid gap-2">
        {q.options.map((option, i) => (
          <button
            key={i}
            type="button"
            disabled={picked !== null && i !== picked && i !== q.answer}
            onClick={() => {
              if (picked !== null) return;
              setPicked(i);
              if (i === q.answer) setScore((s) => s + 1);
              else onWrong?.(index, i);
            }}
            className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm ${
              picked !== null && i === q.answer
                ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                : picked === i
                  ? "border-rose-400 bg-rose-50 text-rose-800"
                  : "border-slate-200 bg-surface"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      {picked !== null && (
        <>
          <p className="text-sm text-slate-600">
            {picked === q.answer ? "✅ Chính xác! " : "❌ Chưa đúng. "}
            {q.explain}
          </p>
          <Button
            className="w-full"
            onClick={() => {
              if (index + 1 === questions.length) onFinish?.();
              setIndex(index + 1);
              setPicked(null);
            }}
          >
            {index + 1 === questions.length ? "Xem kết quả" : "Câu tiếp"}
          </Button>
        </>
      )}
    </Card>
  );
}
