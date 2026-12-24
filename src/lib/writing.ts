/** Mini writing: one short prompt a day, marked by Gemini or the demo rules. */
import { WRITING_PROMPTS } from "@/data/writing";
import type { AppState, WritingResult } from "@/types";
import { askJson } from "./ai";
import { demoCorrection } from "./demo";
import { usesTarget } from "./speaking";
import { assert, withFallback } from "./tutor";
import { allWords } from "./words";

export const dailyPrompt = (date = new Date()) =>
  WRITING_PROMPTS[Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000) % WRITING_PROMPTS.length];

/** Up to three of the most recently learned words, offered for reuse. */
export const recentWords = (state: AppState) =>
  allWords(state)
    .filter((w) => state.srs[w.id]?.reviews)
    .sort((a, b) => state.srs[b.id].learnedOn.localeCompare(state.srs[a.id].learnedOn))
    .slice(0, 3)
    .map((w) => w.word);

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function demoWriting(text: string, words: string[]): WritingResult {
  const sentences = (text.match(/[^.!?\n]+[.!?]*/g) ?? []).map((s) => s.trim()).filter(Boolean);
  const checked = sentences.map((s) => ({ s, c: demoCorrection(s) }));
  const errors = checked.filter(({ c }) => c.hasError).map(({ s, c }) => ({ wrong: s, right: c.corrected, explanation: c.explanation }));
  const used = words.filter((w) => usesTarget(text, { text: w, meaning: "", example: "" }));
  return {
    score: Math.max(1, Math.min(10, 8 - 2 * errors.length - (sentences.length < 2 ? 2 : 0) + Math.min(2, used.length))),
    corrected: checked.map(({ c }) => c.corrected).join(" "),
    natural: checked.map(({ c }) => c.native).join(" "),
    feedback: [
      sentences.length < 2 ? "Thử viết đủ 2–3 câu." : `Bạn viết ${sentences.length} câu.`,
      used.length ? `Đã dùng lại: ${used.join(", ")}.` : "",
      "Chế độ Demo chỉ bắt được một số lỗi phổ biến; thêm Gemini API key để được chấm đầy đủ.",
    ]
      .filter(Boolean)
      .join(" "),
    errors,
    demo: true,
  };
}

export function gradeWriting(prompt: string, words: string[], text: string) {
  return withFallback<WritingResult>(
    async () => {
      const data = await askJson<Partial<WritingResult>>({
        system: `Mark a Vietnamese learner's 2-3 sentence writing. Return JSON: {"score":0-10,"corrected":"the text with only mistakes fixed","natural":"a more natural rewrite","feedback":"2 encouraging sentences in Vietnamese","errors":[{"wrong":"","right":"","explanation":"short, in Vietnamese"}]}. errors lists real mistakes only, at most 5.`,
        turns: [{ role: "user", text: `Task: ${prompt}\nSuggested words: ${words.join(", ") || "none"}\nText: ${text}` }],
      });
      assert(str(data.corrected) && typeof data.score === "number" && Array.isArray(data.errors));
      return {
        score: Math.max(0, Math.min(10, Math.round(data.score))),
        corrected: str(data.corrected),
        natural: str(data.natural) || str(data.corrected),
        feedback: str(data.feedback),
        errors: data.errors
          .map((e) => ({ wrong: str(e?.wrong), right: str(e?.right), explanation: str(e?.explanation) }))
          .filter((e) => e.right)
          .slice(0, 5),
        demo: false,
      };
    },
    () => demoWriting(text, words),
  );
}
