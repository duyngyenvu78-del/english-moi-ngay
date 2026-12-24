import { SpeakButton } from "@/components/ui/kit";
import type { ExplainedWord } from "@/types";

export function WordDetails({ word }: { word: ExplainedWord }) {
  return (
    <div className="space-y-2 text-left text-sm">
      <p className="font-mono text-slate-500">{word.ipa}</p>
      <p className="text-lg font-semibold text-indigo-700">{word.meaning}</p>
      {word.context && <p className="text-slate-500">📍 {word.context}</p>}
      {word.example && (
        <div className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3">
          <p>
            {word.example}
            <span className="block text-slate-500">{word.exampleVi}</span>
          </p>
          <SpeakButton text={word.example} />
        </div>
      )}
      {word.synonyms.length > 0 && <p>≈ {word.synonyms.join(", ")}</p>}
      {word.tip && <p className="text-amber-700">💡 {word.tip}</p>}
    </div>
  );
}
