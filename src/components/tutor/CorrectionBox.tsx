import { SpeakButton } from "@/components/ui/kit";
import type { Correction } from "@/types";

export function CorrectionBox({ correction }: { correction: Correction }) {
  return (
    <div className={`w-full space-y-1.5 rounded-2xl border p-3 text-left text-sm ${correction.hasError ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
      <div className="flex items-center justify-between gap-2">
        <p>
          <span className="block text-xs font-bold text-slate-500">{correction.hasError ? "✏️ Câu sửa" : "✅ Câu của bạn"}</span>
          {correction.corrected}
        </p>
        <SpeakButton text={correction.corrected} label="Nghe mẫu câu sửa" />
      </div>
      <p className="text-slate-600">{correction.explanation}</p>
      <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-1.5">
        <p>
          <span className="block text-xs font-bold text-indigo-600">😎 Native version</span>
          {correction.native}
        </p>
        <SpeakButton text={correction.native} label="Nghe mẫu bản xứ" />
      </div>
    </div>
  );
}
