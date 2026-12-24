/** Offline tutor used when no Gemini key is available. Rule-based, deliberately modest. */
import type { Scenario } from "@/data/scenarios";
import type { ChatMessage, Correction, ExplainedWord, Level, QuizQuestion, Suggestion, Word } from "@/types";

type Rule = [RegExp, string, string];

const RULES: Rule[] = [
  [/\bi am agree\b/gi, "I agree", "“agree” là động từ, không đi với “am”."],
  [/\b(he|she|it) don't\b/gi, "$1 doesn't", "Ngôi thứ ba số ít dùng “doesn't”."],
  [/\b(he|she) (go|like|want|have|do|work|live|play)\b(?<!(?:does|did|can|will|should) \w+ \w+)/gi, "$1 $2s", "Ngôi thứ ba số ít: động từ thêm -s/-es."],
  [/\bi (go|eat|watch|visit|play) (.*?)\b(yesterday|last night|last week)\b/gi, "I $1 $2$3", "Có mốc quá khứ thì dùng thì quá khứ đơn."],
  [/\bmore (better|easier|faster|bigger|cheaper)\b/gi, "$1", "So sánh hơn rồi thì không thêm “more”."],
  [/\bdiscuss about\b/gi, "discuss", "“discuss” đi thẳng với tân ngữ, không cần “about”."],
  [/\bi have (\d+) years old\b/gi, "I am $1 years old", "Nói tuổi dùng “to be”."],
  [/\blisten (music|radio|podcasts?)\b/gi, "listen to $1", "“listen” cần “to”."],
  [/\bexplain me\b/gi, "explain to me", "Cấu trúc: explain something to someone."],
  [/\bmake (my )?homework\b/gi, "do $1homework", "Bài tập đi với “do”."],
  [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, "on $1", "Thứ trong tuần dùng “on”."],
  [/\bpeople is\b/gi, "people are", "“people” là số nhiều."],
  [/\bi very (like|love|enjoy)\b/gi, "I really $1", "Dùng “really” trước động từ, không dùng “very”."],
  [/\bi('m| am) (like|want|need)\b/gi, "I $2", "Không dùng “am” trước động từ thường."],
  [/\bcan i to\b/gi, "can I", "Sau “can” là động từ nguyên mẫu không “to”."],
];

const PAST: Record<string, string> = { go: "went", eat: "ate", watch: "watched", visit: "visited", play: "played" };

const NATIVE: [RegExp, string][] = [
  [/\bI want to\b/g, "I'd like to"],
  [/\bI want\b/g, "I'd like"],
  [/\bI am\b/g, "I'm"],
  [/\bI will\b/g, "I'll"],
  [/\bvery good\b/gi, "great"],
  [/\bvery tired\b/gi, "exhausted"],
  [/\bGive me\b/gi, "Could I get"],
  [/\bdo not\b/gi, "don't"],
  [/\bit is\b/gi, "it's"],
  [/\bgoing to\b/g, "gonna"],
];

const sentence = (s: string) => {
  const t = s.trim().replace(/\bi\b/g, "I").replace(/\s+/g, " ");
  const capped = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?]$/.test(capped) ? capped : `${capped}${/^(who|what|where|when|why|how|can|could|do|does|is|are|would|may)\b/i.test(capped) ? "?" : "."}`;
};

export function demoCorrection(input: string): Correction {
  let text = input;
  const notes: string[] = [];
  for (const [pattern, replacement, note] of RULES) {
    const next = text.replace(pattern, (...args) => {
      const groups = args.slice(1, -2).map((g) => (g as string | undefined) ?? "");
      let out = replacement.replace(/\$(\d)/g, (_, n) => groups[Number(n) - 1] ?? "");
      if (replacement === "I $1 $2$3") out = `I ${PAST[groups[0].toLowerCase()]} ${groups[1]}${groups[2]}`;
      return out.replace(/\b(go|do)s\b/gi, "$1es").replace(/\bhaves\b/gi, "has");
    });
    if (next !== text) notes.push(note);
    text = next;
  }
  const corrected = sentence(text);
  const native = NATIVE.reduce((s, [p, r]) => s.replace(p, r), corrected);
  return {
    hasError: notes.length > 0,
    corrected,
    explanation: notes.length
      ? notes.join(" ")
      : "Chế độ Demo không thấy lỗi phổ biến nào. Thêm Gemini API key để được chấm đầy đủ.",
    native,
  };
}

/** The opening line is turn 0; each user message moves to the next scripted turn. */
export function demoReply(scenario: Scenario, history: ChatMessage[], input: string): { text: string; vi: string } {
  const index = history.filter((m) => m.role === "user").length + 1;
  const turn = scenario.turns[index];
  if (!turn) {
    return {
      text: "You did really well! That wraps up this practice. Tap the reset button to go again, or try the quiz.",
      vi: "Bạn làm tốt lắm! Bài luyện đã xong. Bấm làm lại hoặc làm quiz nhé.",
    };
  }
  if (/\b(don't understand|again|repeat|pardon)\b/i.test(input)) {
    const last = [...history].reverse().find((m) => m.role === "ai");
    if (last) return { text: `No problem, let me repeat: ${last.text}`, vi: last.vi ?? "" };
  }
  return { text: turn.say, vi: turn.vi };
}

export function demoSuggestions(scenario: Scenario, history: ChatMessage[]): Suggestion[] {
  const index = Math.min(history.filter((m) => m.role === "user").length, scenario.turns.length - 1);
  const turn = scenario.turns[index];
  return [
    { level: "Dễ", text: turn.easy[0], vi: turn.easy[1] },
    { level: "Tự nhiên", text: turn.natural[0], vi: turn.natural[1] },
  ];
}

const parseGlossary = (scenario: Scenario) =>
  scenario.glossary.map((line) => {
    const [word, ipa, meaning, example] = line.split("|");
    return { word, ipa, meaning, example };
  });

export function demoExplain(scenario: Scenario, aiText: string, known: Word[], level: Level): ExplainedWord[] {
  const text = ` ${aiText.toLowerCase().replace(/[^a-z']+/g, " ")} `;
  const has = (w: string) => text.includes(` ${w.toLowerCase()} `);
  const fromGlossary = parseGlossary(scenario)
    .filter((g) => has(g.word))
    .map((g) => ({ ...g, level, context: scenario.title, exampleVi: "", synonyms: [], tip: "" }));
  const fromBank = known.filter((w) => has(w.word) && w.word.length > 3 && !fromGlossary.some((g) => g.word === w.word));
  return [...fromGlossary, ...fromBank].slice(0, 4);
}

/** Questions about words met in the conversation, then the learner's own corrections. */
export function demoQuiz(scenario: Scenario, history: ChatMessage[]): QuizQuestion[] {
  const said = history.map((m) => m.text.toLowerCase()).join(" ");
  const glossary = parseGlossary(scenario);
  const ordered = [...glossary].sort((a, b) => Number(said.includes(b.word)) - Number(said.includes(a.word)));
  const questions: QuizQuestion[] = [];

  const fixed = history.find((m, i) => m.role === "ai" && history[i - 1]?.role === "user" && history[i - 1].correction?.hasError);
  const mistake = fixed ? history[history.indexOf(fixed) - 1] : undefined;
  if (mistake?.correction) {
    questions.push({
      question: "Câu nào đúng?",
      options: history.length % 4 < 2 ? [mistake.correction.corrected, mistake.text] : [mistake.text, mistake.correction.corrected],
      answer: history.length % 4 < 2 ? 0 : 1,
      explain: mistake.correction.explanation,
    });
  }

  for (const [i, g] of ordered.entries()) {
    if (questions.length >= 3) break;
    const others = glossary.filter((o) => o.word !== g.word).slice(i % 2, (i % 2) + 2).map((o) => o.meaning);
    const answer = i % (others.length + 1);
    const options = [...others];
    options.splice(answer, 0, g.meaning);
    questions.push({ question: `“${g.word}” nghĩa là gì?`, options, answer, explain: `${g.word} ${g.ipa}: ${g.example}` });
  }
  return questions;
}
