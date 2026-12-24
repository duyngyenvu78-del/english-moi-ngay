/** The weekly gatekeeper test, built from what the week actually taught. */
import { SENTENCES } from "@/data/conversations";
import { GRAMMAR } from "@/data/grammar";
import { LESSONS } from "@/data/listening";
import { SEED_WORDS } from "@/data/seed";
import type { AppState, CourseWeek, Mistake, RecapItem, Skill, Word } from "@/types";
import { askJson } from "./ai";
import { grade } from "./speaking";
import { getState, normalizeWord } from "./storage";
import { assert, withFallback } from "./tutor";
import { allWords } from "./words";

export type Question =
  | { type: "choice"; skill: Skill; ref: string; prompt: string; say?: string; options: string[]; answer: number }
  | { type: "fill"; skill: Skill; ref: string; prompt: string; hint: string; answer: string }
  | { type: "write"; skill: "writing"; ref: string; prompt: string; item: RecapItem };

/** Small deterministic generator: a retake reshuffles, a re-render doesn't. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function shuffle<T>(items: T[], next: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The word as it appears in its example (allowing an ending such as -s or -ed). */
function inExample(word: Word) {
  return word.example.match(new RegExp(`\\b${escape(word.word)}[a-z]*`, "i"))?.[0];
}

export function buildExam(state: AppState, week: CourseWeek): Question[] {
  const next = random(week.number * 1009 + week.attempts.length * 7919 + 17);
  const bank = allWords(state);
  const byId = new Map(bank.map((w) => [w.id, w]));

  // The week's words, plus anything else studied since it began.
  const planned = week.days.flatMap((d) => d.content.words);
  const studied = bank.filter((w) => state.srs[w.id]?.reviews && state.srs[w.id].learnedOn >= week.startedOn).map((w) => w.id);
  const ids = [...new Set([...planned, ...studied])];
  const learnedFirst = shuffle(ids, next).sort((a, b) => Number(!!state.srs[b]?.reviews) - Number(!!state.srs[a]?.reviews));
  const words = learnedFirst.flatMap((id) => byId.get(id) ?? []);
  if (words.length < 8) words.push(...SEED_WORDS.filter((w) => !ids.includes(w.id)).slice(0, 8 - words.length));

  const others = <T>(pool: T[], not: T, n: number) => shuffle([...new Set(pool)].filter((x) => x !== not), next).slice(0, n);
  const choice = (skill: Skill, ref: string, prompt: string, right: string, wrong: string[], say?: string): Question => {
    const options = shuffle([right, ...wrong], next);
    return { type: "choice", skill, ref, prompt, say, options, answer: options.indexOf(right) };
  };

  const questions: Question[] = [];
  const meanings = bank.map((w) => w.meaning);
  words.slice(0, 4).forEach((w) => questions.push(choice("vocab", w.id, `“${w.word}” nghĩa là gì?`, w.meaning, others(meanings, w.meaning, 3))));

  // Context and fill-in-the-blank need the word to be visible in its example.
  const usable = words.slice(4).concat(words.slice(0, 4)).filter(inExample);
  const blank = (w: Word) => w.example.replace(inExample(w)!, "_____");
  usable.slice(0, 2).forEach((w) => {
    const form = inExample(w)!.toLowerCase();
    questions.push(choice("vocab", w.id, `Chọn từ đúng ngữ cảnh: ${blank(w)}`, form, others(words.map((x) => x.word.toLowerCase()), w.word.toLowerCase(), 3)));
  });
  usable.slice(2, 4).forEach((w) =>
    questions.push({ type: "fill", skill: "vocab", ref: w.id, prompt: `Điền từ còn thiếu: ${blank(w)}`, hint: w.meaning, answer: inExample(w)!.toLowerCase() }),
  );

  const has = (day: CourseWeek["days"][number], ...kinds: string[]) => day.tasks.some((t) => kinds.includes(t.kind));
  const lessonIds = [...new Set(week.days.filter((d) => has(d, "listening", "shadowing")).map((d) => d.content.lesson))];
  if (!lessonIds.length) lessonIds.push(week.days[0].content.lesson);
  shuffle(lessonIds, next)
    .slice(0, 2)
    .forEach((id) => {
      const lesson = LESSONS.find((l) => l.id === id)!;
      const q = shuffle(lesson.questions, next)[0];
      const script = lesson.lines.map((l) => l.en).join(" ");
      questions.push(choice("listening", id, `Nghe đoạn “${lesson.title}” rồi trả lời: ${q.question}`, q.options[q.answer], q.options.filter((_, i) => i !== q.answer), script));
    });

  let sentenceIds = [...new Set(week.days.filter((d) => has(d, "dialogue", "read")).flatMap((d) => d.content.sentences))];
  if (!sentenceIds.length) sentenceIds = week.days[0].content.sentences;
  shuffle(sentenceIds, next)
    .slice(0, 2)
    .forEach((i) => {
      const s = SENTENCES[i];
      questions.push(choice("listening", String(i), "Nghe và chọn cách đáp tự nhiên nhất", s.reply, others(SENTENCES.map((x) => x.reply), s.reply, 3), s.en));
    });

  let cards = week.days.flatMap((d) => GRAMMAR.filter((g) => g.title === d.content.grammar));
  if (!cards.length) cards = [GRAMMAR[week.number % GRAMMAR.length]];
  cards = shuffle([...new Set(cards)], next);
  [0, 1].forEach((n) => {
    const g = cards[n % cards.length];
    questions.push(
      n === 0
        ? choice("grammar", g.title, `${g.title}: câu nào đúng?`, g.mistake[1], [g.mistake[0]])
        : choice("grammar", g.title, `${g.title}: chọn cấu trúc phù hợp cho câu “${g.vi}”`, g.pattern, others(GRAMMAR.map((x) => x.pattern), g.pattern, 3)),
    );
  });

  const target = words[0];
  questions.push({
    type: "write",
    skill: "writing",
    ref: target.id,
    prompt: `Viết một câu tiếng Anh (ít nhất 4 từ) có dùng “${target.word}” (${target.meaning}).`,
    item: { text: target.word, meaning: target.meaning, example: target.example },
  });
  const g = cards[0];
  questions.push({
    type: "write",
    skill: "writing",
    ref: g.title,
    prompt: `Viết một câu dùng mẫu “${g.pattern}” (${g.title.toLowerCase()}).`,
    item: { text: g.pattern, meaning: g.title, example: g.example, match: g.match },
  });
  return questions;
}

export interface Result {
  score: number;
  mistakes: Mistake[];
  bySkill: Record<Skill, { got: number; max: number }>;
  notes: string[];
  notice?: string;
}

/** Choice and fill questions are worth 1 point; a written sentence 2 (target used, then grammar). */
export async function markExam(questions: Question[], answers: string[]): Promise<Result> {
  const bySkill: Result["bySkill"] = { vocab: { got: 0, max: 0 }, grammar: { got: 0, max: 0 }, listening: { got: 0, max: 0 }, writing: { got: 0, max: 0 } };
  const mistakes: Mistake[] = [];
  const notes: string[] = [];
  let notice: string | undefined;

  for (const [i, q] of questions.entries()) {
    const answer = (answers[i] ?? "").trim();
    let got = 0;
    let max = 1;
    let correct = "";
    if (q.type === "choice") {
      correct = q.options[q.answer];
      got = answer === correct ? 1 : 0;
    } else if (q.type === "fill") {
      correct = q.answer;
      got = normalizeWord(answer) === normalizeWord(q.answer) ? 1 : 0;
    } else {
      max = 2;
      correct = q.item.example;
      // Very short answers can't demonstrate use, whoever is grading.
      if (answer.split(/\s+/).length >= 4) {
        const outcome = await grade(q.prompt, q.item, answer);
        notice = outcome.notice ?? notice;
        const { used, correction } = outcome.data;
        got = used ? (correction.hasError ? 1 : 2) : 0;
        if (got < 2) {
          correct = correction.hasError ? correction.corrected : q.item.example;
          notes.push(correction.explanation);
        }
      }
    }
    bySkill[q.skill].got += got;
    bySkill[q.skill].max += max;
    // What "Nghe mẫu" should read: the audio that was played, else an English answer.
    const word = q.skill === "vocab" ? [...SEED_WORDS, ...getState().words].find((w) => w.id === q.ref) : undefined;
    const say = q.type === "choice" && q.say ? q.say : q.type === "fill" ? word?.example || correct : word ? word.word : correct;
    if (got < max) mistakes.push({ skill: q.skill, ref: q.ref, question: q.prompt, yours: answer || "(bỏ trống)", correct, say });
  }

  const total = Object.values(bySkill).reduce((n, s) => n + s.max, 0);
  const points = Object.values(bySkill).reduce((n, s) => n + s.got, 0);
  return { score: Math.round((100 * points) / total), mistakes, bySkill, notes, notice };
}

export const SKILL_LABELS: Record<Skill, string> = { vocab: "Từ vựng", grammar: "Ngữ pháp", listening: "Nghe & hội thoại", writing: "Viết câu" };

export function analyse(result: Result) {
  const weak = (Object.keys(result.bySkill) as Skill[])
    .filter((k) => result.bySkill[k].got < result.bySkill[k].max)
    .sort((a, b) => result.bySkill[a].got / result.bySkill[a].max - result.bySkill[b].got / result.bySkill[b].max);
  return withFallback<string>(
    async () => {
      const data = await askJson<{ advice: string }>({
        system: `A Vietnamese learner failed their weekly English test. Explain in Vietnamese, in 3-4 encouraging sentences, the patterns behind the mistakes and how to revise. Return JSON: {"advice":""}`,
        turns: [{ role: "user", text: result.mistakes.map((m) => `[${m.skill}] ${m.question} | answered: ${m.yours} | correct: ${m.correct}`).join("\n") }],
      });
      assert(data.advice);
      return data.advice;
    },
    () =>
      `Phần cần ưu tiên: ${weak.map((k) => `${SKILL_LABELS[k]} (${result.bySkill[k].got}/${result.bySkill[k].max})`).join(", ")}. Đọc lại các mục bên dưới, nghe thành tiếng từng ví dụ, rồi làm phần kiểm tra nhanh trước khi thi lại.`,
  );
}
