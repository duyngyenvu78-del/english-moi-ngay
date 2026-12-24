/** Grading for post-lesson speaking and the 60-second challenge, live or demo. */
import type { Correction, RecapItem } from "@/types";
import { askJson } from "./ai";
import { demoCorrection } from "./demo";
import { assert, withFallback } from "./tutor";

const IRREGULAR: Record<string, string> = {
  run: "ran", take: "took|taken", hang: "hung", make: "made", get: "got|gotten", give: "gave|given",
  send: "sent", come: "came", go: "went|gone", spill: "spilt", grab: "grabbed", ghost: "ghosted",
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A regex for a word or phrase including common inflections of its first word. */
function formsOf(text: string): RegExp {
  const [head, ...rest] = text.toLowerCase().split(/\s+/);
  const stem = escape(head);
  const forms = [`${stem}(s|es|d|ed|ing|ly)?`];
  if (head.endsWith("e")) forms.push(`${escape(head.slice(0, -1))}ing`);
  if (head.endsWith("y")) forms.push(`${escape(head.slice(0, -1))}(ies|ied)`);
  if (/[aeiou][bdgmnpt]$/.test(head)) forms.push(`${stem}${head.slice(-1)}(ed|ing)`);
  if (IRREGULAR[head]) forms.push(IRREGULAR[head]);
  const tail = rest.map((w) => ` ${escape(w)}`).join("");
  return new RegExp(`\\b(${forms.join("|")})\\b${tail}`, "i");
}

export function usesTarget(answer: string, item: RecapItem): boolean {
  const text = answer.replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  return (item.match ? new RegExp(item.match, "i") : formsOf(item.text)).test(text);
}

const WARMUPS = [
  "Let's chat! Tell me something about your day using",
  "Imagine we're at a café. Say something to me with",
  "A friend asks what's new. Answer with",
  "You're at work or school. Make a sentence using",
  "Last one for fun: tell me a short story with",
];

export const demoQuestion = (item: RecapItem, index: number) => `${WARMUPS[index % WARMUPS.length]} “${item.text}”.`;

/** One question per target, designed so the natural answer needs that word or pattern. */
export function questionsFor(title: string, items: RecapItem[]) {
  return withFallback<string[]>(
    async () => {
      const data = await askJson<{ questions: string[] }>({
        system: `Create one short roleplay for a Vietnamese learner. Write exactly one question per target, in order, within one coherent everyday scene. Each question must push the learner to use that target; name the target in quotes. Return JSON: {"questions":[""]}`,
        turns: [{ role: "user", text: `Lesson: ${title}\nTargets: ${items.map((i) => i.text).join(" | ")}` }],
      });
      assert(data.questions?.length === items.length && data.questions.every((q) => typeof q === "string"));
      return data.questions;
    },
    () => items.map(demoQuestion),
  );
}

export function grade(question: string, item: RecapItem, answer: string) {
  return withFallback<{ used: boolean; correction: Correction }>(
    async () => {
      const data = await askJson<{ used: boolean; correction: Correction }>({
        system: `Grade a Vietnamese learner's spoken answer. "used" is true only if the target word or pattern appears and is used correctly in meaning. Ignore capitalisation and punctuation.
Return JSON: {"used":boolean,"correction":{"hasError":boolean,"corrected":"","explanation":"short, in Vietnamese","native":""}}`,
        turns: [{ role: "user", text: `Target: ${item.text}\nQuestion: ${question}\nAnswer: ${answer}` }],
      });
      assert(typeof data.used === "boolean" && data.correction?.corrected);
      return data;
    },
    () => ({ used: usesTarget(answer, item), correction: demoCorrection(answer) }),
  );
}

export interface TalkReport {
  summary: string;
  highlights: string[];
  errors: { wrong: string; right: string; explanation: string }[];
  upgrades: { original: string; better: string }[];
}

export function analyseTalk(topic: string, transcript: string, known: string[]) {
  return withFallback<TalkReport>(
    async () => {
      const data = await askJson<TalkReport>({
        system: `Assess a Vietnamese learner's 60-second talk (speech-to-text, so ignore punctuation). Be encouraging and specific.
Return JSON: {"summary":"2 sentences in Vietnamese about fluency","highlights":["good vocabulary they used"],"errors":[{"wrong":"","right":"","explanation":"Vietnamese"}],"upgrades":[{"original":"","better":""}]} with at most 4 errors and 3 upgrades.`,
        turns: [{ role: "user", text: `Topic: ${topic}\nTalk: ${transcript}` }],
      });
      assert(data.summary && Array.isArray(data.errors) && Array.isArray(data.upgrades) && Array.isArray(data.highlights));
      return data;
    },
    () => demoReport(transcript, known),
  );
}

export const countWords = (text: string) => text.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;

function demoReport(transcript: string, known: string[]): TalkReport {
  const sentences = transcript.split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
  const total = countWords(transcript);
  const checked = sentences.map((s) => ({ s, c: demoCorrection(s) }));
  const highlights = known.filter((w) => w.length > 4 && formsOf(w).test(transcript)).slice(0, 6);
  return {
    summary:
      total >= 90
        ? "Bạn nói khá liền mạch và đủ ý. Thử thêm từ nối để câu chuyện mượt hơn."
        : total >= 40
          ? "Khởi đầu tốt! Thử kéo dài mỗi ý bằng “because…” hoặc “for example…”."
          : "Bạn đã dám nói, đó là bước quan trọng nhất. Lần sau thử nói thêm 2–3 câu nhé.",
    highlights,
    errors: checked
      .filter(({ c }) => c.hasError)
      .slice(0, 4)
      .map(({ s, c }) => ({ wrong: s, right: c.corrected, explanation: c.explanation })),
    upgrades: checked
      .filter(({ c }) => c.native !== c.corrected)
      .slice(0, 3)
      .map(({ c }) => ({ original: c.corrected, better: c.native })),
  };
}
