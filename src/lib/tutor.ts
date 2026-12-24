/** Tutor operations: live Gemini when a key exists, otherwise the demo engine. */
import type { Scenario } from "@/data/scenarios";
import { LEVELS, type ChatMessage, type Correction, type ExplainedWord, type Level, type QuizQuestion, type Suggestion, type Word } from "@/types";
import { askJson, getAiSource } from "./ai";
import * as demo from "./demo";
import type { GeminiTurn } from "./gemini";

export interface Outcome<T> {
  data: T;
  demo: boolean;
  /** Set when a live call failed and the demo engine answered instead. */
  notice?: string;
}

export async function withFallback<T>(live: () => Promise<T>, offline: () => T): Promise<Outcome<T>> {
  if ((await getAiSource()) === "demo") return { data: offline(), demo: true };
  try {
    return { data: await live(), demo: false };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "không rõ";
    return { data: offline(), demo: true, notice: `Gemini lỗi (${reason}). Tạm dùng chế độ Demo.` };
  }
}

export function assert(ok: unknown): asserts ok {
  if (!ok) throw new Error("phản hồi AI sai định dạng");
}

const transcript = (history: ChatMessage[]) =>
  history.slice(-12).map((m) => `${m.role === "user" ? "Learner" : "Tutor"}: ${m.text}`).join("\n");

const oneShot = (system: string, text: string) => ({ system, turns: [{ role: "user" as const, text }] });

export function reply(scenario: Scenario, history: ChatMessage[], input: string, level: string) {
  type Reply = { text: string; vi: string; correction: Correction };
  return withFallback<Reply>(
    async () => {
      const turns: GeminiTurn[] = [
        ...history.slice(-16).map((m) => ({ role: m.role === "user" ? ("user" as const) : ("model" as const), text: m.text })),
        { role: "user", text: input },
      ];
      const data = await askJson<{ reply: string; replyVi: string; correction: Correction & { explanation_vi?: string } }>({
        system: `You are an English tutor playing this role: ${scenario.role}. The learner is Vietnamese, level: ${level}.
Reply in character in 1-3 short, natural spoken sentences and keep the conversation going.
Also assess ONLY the learner's latest message (ignore capitalization and punctuation if it was spoken).
Return JSON: {"reply":"","replyVi":"Vietnamese translation","correction":{"hasError":boolean,"corrected":"grammatical version","explanation":"short Vietnamese explanation","native":"how a native speaker would say it"}}`,
        turns,
      });
      assert(data.reply && data.correction?.corrected);
      return { text: data.reply, vi: data.replyVi ?? "", correction: data.correction };
    },
    () => ({ ...demo.demoReply(scenario, history, input), correction: demo.demoCorrection(input) }),
  );
}

export function suggest(scenario: Scenario, history: ChatMessage[]) {
  return withFallback<Suggestion[]>(
    async () => {
      const data = await askJson<{ suggestions: Suggestion[] }>(
        oneShot(
          `Suggest 3 possible next replies for the learner. Return JSON: {"suggestions":[{"level":"Dễ"|"Tự nhiên","text":"English","vi":"Vietnamese"}]}`,
          transcript(history),
        ),
      );
      assert(data.suggestions?.length);
      return data.suggestions.slice(0, 3);
    },
    () => demo.demoSuggestions(scenario, history),
  );
}

export function explain(scenario: Scenario, aiText: string, known: Word[], level: Level) {
  return withFallback<ExplainedWord[]>(
    async () => {
      const data = await askJson<{ words: ExplainedWord[] }>(
        oneShot(
          `Pick up to 4 words or phrases from the sentence that a ${level} Vietnamese learner may find hard.
Return JSON: {"words":[{"word":"","ipa":"","meaning":"Vietnamese","context":"Vietnamese","example":"","exampleVi":"","synonyms":[""],"tip":"Vietnamese","level":"A1|A2|B1|B2|C1|C2"}]}`,
          aiText,
        ),
      );
      assert(Array.isArray(data.words));
      return data.words.filter((w) => w.word && w.meaning).map((w) => cleanWord(w, level));
    },
    () => demo.demoExplain(scenario, aiText, known, level),
  );
}

export function quiz(scenario: Scenario, history: ChatMessage[]) {
  return withFallback<QuizQuestion[]>(
    async () => {
      const data = await askJson<{ questions: QuizQuestion[] }>(
        oneShot(
          `Write exactly 3 multiple-choice questions testing vocabulary and grammar from this conversation.
Return JSON: {"questions":[{"question":"","options":["","",""],"answer":0,"explain":"Vietnamese"}]}`,
          transcript(history),
        ),
      );
      const ok = data.questions?.filter((q) => q.options?.length > 1 && q.answer >= 0 && q.answer < q.options.length);
      assert(ok?.length);
      return ok.slice(0, 3);
    },
    () => demo.demoQuiz(scenario, history),
  );
}

/** Model output is untrusted: coerce every field so a bad response can't break rendering or storage. */
export function cleanWord(w: Partial<ExplainedWord>, fallback: Level): ExplainedWord {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    word: str(w.word),
    ipa: str(w.ipa),
    meaning: str(w.meaning),
    context: str(w.context),
    example: str(w.example),
    exampleVi: str(w.exampleVi),
    synonyms: Array.isArray(w.synonyms) ? w.synonyms.map(str).filter(Boolean) : [],
    tip: str(w.tip),
    level: LEVELS.includes(w.level as Level) ? (w.level as Level) : fallback,
  };
}
