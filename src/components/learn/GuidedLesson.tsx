"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Card, Progress, SpeakButton } from "@/components/ui/kit";
import { GRAMMAR } from "@/data/grammar";
import { LESSONS, SONGS } from "@/data/listening";
import { completeGuidedSession, focusDay, LESSON_MASTERY_THRESHOLD, WEEKDAYS } from "@/lib/course";
import { PronounceCard } from "@/components/learn/PronounceCard";
import { dayKey } from "@/lib/date";
import { addNotes } from "@/lib/notebook";
import { isDue } from "@/lib/srs";
import { matchWords } from "@/lib/compare";
import { countWords, demoQuestion, grade } from "@/lib/speaking";
import { speak } from "@/lib/speech";
import { useMic } from "@/lib/useMic";
import { gradeWord, allWords } from "@/lib/words";
import { gradeWriting } from "@/lib/writing";
import { useAppState } from "@/lib/storage";
import { LEVELS, type LessonMastery, type RecapItem, type Word } from "@/types";

const STEPS = ["Ôn gợi nhớ", "Học i+1", "Nghe & nhại", "Nói & viết", "Thông thạo"];
const COACH = [
  "Trước khi học mới, mình cùng gọi lại vài từ đã gặp nhé. Cố nhớ trước khi xem đáp án — nhớ chủ động giúp kiến thức bền hơn.",
  "Mình cùng làm quen với nội dung mới nhé. Hãy nghe cách phát âm, đọc ví dụ và tự đánh giá độ nhớ để lên lịch SRS phù hợp.",
  "Nghe trước, xem phụ đề sau rồi nhại lại theo từng câu. Nếu khó, mình sẽ giảm tốc độ và chia nhỏ đoạn nghe.",
  "Thử tự trả lời tình huống trước. Mình sẽ sửa cụ thể, giải thích vì sao và gợi ý cách nói tự nhiên hơn.",
  "Bạn đã hoàn thành buổi học! Những điểm cần luyện thêm được lưu lại để ôn đúng lúc.",
];
const MASTERY_THRESHOLD = LESSON_MASTERY_THRESHOLD;

interface RecallQuestion {
  word: Word;
  choices: string[];
  answer: number;
}

function makeRecallQuestions(bank: Word[], state: ReturnType<typeof useAppState>): RecallQuestion[] {
  const learned = bank.filter((word) => (state.srs[word.id]?.reviews ?? 0) > 0);
  const weak = state.notebook
    .filter((note) => note.tag === "vocab")
    .map((note) => bank.find((word) => word.id === note.id.slice("vocab:".length) || word.word.toLowerCase() === note.right.toLowerCase()))
    .filter((word): word is Word => !!word && learned.includes(word));
  const due = learned.filter((word) => isDue(state.srs[word.id])).sort((a, b) => (state.srs[b.id]?.lapses ?? 0) - (state.srs[a.id]?.lapses ?? 0));
  const recent = [...learned].sort((a, b) => (state.srs[b.id]?.learnedOn ?? "").localeCompare(state.srs[a.id]?.learnedOn ?? ""));
  const seen = new Set<string>();

  return [...due, ...weak, ...recent]
    .filter((word) => {
      if (seen.has(word.id)) return false;
      seen.add(word.id);
      return true;
    })
    .slice(0, 5)
    .map((word) => {
      const options = [word.word, ...bank.filter((other) => other.id !== word.id && other.word.toLowerCase() !== word.word.toLowerCase()).slice(0, 3).map((other) => other.word)];
      const offset = [...word.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % options.length;
      const choices = [...options.slice(offset), ...options.slice(0, offset)];
      return { word, choices, answer: choices.indexOf(word.word) };
    });
}

export function GuidedLesson() {
  const state = useAppState();
  const focus = focusDay(state);
  const bank = allWords(state);
  const words = focus ? focus.day.content.words.map((id) => bank.find((word) => word.id === id)).filter((word) => word !== undefined) : [];
  const grammar = focus ? GRAMMAR.find((item) => item.title === focus.day.content.grammar) : undefined;
  const lesson = focus ? LESSONS.find((item) => item.id === focus.day.content.lesson) ?? LESSONS[0] : LESSONS[0];
  const target: RecapItem = words[0]
    ? { text: words[0].word, meaning: words[0].meaning, example: words[0].example }
    : grammar
      ? { text: grammar.pattern, meaning: grammar.title, example: grammar.example, match: grammar.match }
      : lesson.vocab[0]
        ? { text: lesson.vocab[0].word, meaning: lesson.vocab[0].meaning, example: lesson.vocab[0].example }
        : { text: "a complete sentence", meaning: focus?.day.theme ?? "today's lesson", example: "Tell me about your day." };
  const question = `Feynman check: Explain “${target.text}” in your own words, then use it. ${demoQuestion(target, 0)} ${focus?.day.theme ?? ""}`;
  const recentGrades = state.recentGrades.slice(-12);
  const recentAccuracy = recentGrades.length
    ? recentGrades.filter((grade) => grade === "good" || grade === "easy").length / recentGrades.length
    : null;
  const planLevelIndex = focus ? LEVELS.indexOf(focus.week.level) : 0;
  const inputLevelIndex = recentAccuracy !== null && recentAccuracy < 0.6
    ? Math.max(0, planLevelIndex - 1)
    : recentAccuracy !== null && recentAccuracy >= 0.85
      ? Math.min(LEVELS.length - 1, planLevelIndex + 1)
      : planLevelIndex;
  const [inputLevel] = useState(LEVELS[inputLevelIndex]);
  const [accuracyAtStart] = useState(recentAccuracy);
  const song = SONGS.find((item) => item.level === inputLevel) ?? SONGS[0];
  const [recallCards] = useState(() => makeRecallQuestions(bank, state));
  const [step, setStep] = useState(recallCards.length === 0 ? 1 : 0);
  const [recallIndex, setRecallIndex] = useState(0);
  const [recallPicked, setRecallPicked] = useState<number | null>(null);
  const [recallResults, setRecallResults] = useState<boolean[]>([]);
  const [recallDone, setRecallDone] = useState(false);
  const [rated, setRated] = useState<string[]>([]);
  const [adaptiveMode, setAdaptiveMode] = useState(() => recentAccuracy !== null && recentAccuracy < 0.6);
  const [music, setMusic] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const [rate, setRate] = useState(() => recentAccuracy !== null && recentAccuracy < 0.6 ? 0.75 : recentAccuracy !== null && recentAccuracy >= 0.85 ? 1.25 : 1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [listeningDone, setListeningDone] = useState(false);
  const [listenResults, setListenResults] = useState<boolean[]>([]);
  const [shadowIndex, setShadowIndex] = useState(0);
  const [shadowResults, setShadowResults] = useState<number[]>([]);
  const [shadowText, setShadowText] = useState("");
  const [gapAnswer, setGapAnswer] = useState("");
  const [gapFeedback, setGapFeedback] = useState("");
  const [gapIndex, setGapIndex] = useState(0);
  const [writing, setWriting] = useState("");
  const [writingResult, setWritingResult] = useState<Awaited<ReturnType<typeof gradeWriting>>["data"] | null>(null);
  const [writingBusy, setWritingBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [spokenAnswer, setSpokenAnswer] = useState("");
  const [speechText, setSpeechText] = useState("");
  const [speechResult, setSpeechResult] = useState<Awaited<ReturnType<typeof grade>>["data"] | null>(null);
  const [speechBusy, setSpeechBusy] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");
  const [reward, setReward] = useState<number | null>(null);
  const [mistakesSaved, setMistakesSaved] = useState(0);
  const evaluateSpeech = async (text: string) => {
    setSpeechBusy(true);
    setSpeechResult(null);
    const result = await grade(question, target, text);
    setSpeechResult(result.data);
    setSpeechText(text);
    setSpeechNotice(result.notice ?? (result.demo ? "Gia sư Demo đang dùng bộ quy tắc offline." : ""));
    setSpeechBusy(false);
    if (!result.data.used || result.data.correction.hasError) {
      setAdaptiveMode(true);
      setMistakesSaved((count) => count + 1);
      addNotes([
        {
          tag: "speaking",
          prompt: question,
          wrong: text,
          right: result.data.correction.corrected,
          note: result.data.correction.explanation,
          say: result.data.correction.corrected,
        },
      ]);
    }
  };
  const mic = useMic((text) => {
    setSpokenAnswer(text);
    void evaluateSpeech(text);
  });

  if (!focus) return <Card className="text-center text-sm text-slate-500">Đang chuẩn bị buổi học của bạn…</Card>;

  const { week, day, index } = focus;
  const track = music ? song : lesson;
  const blanks = music ? song.lines.filter((item) => item.blank).slice(0, 3) : [];
  const blank = blanks[gapIndex] ?? null;
  const shadowLines = track.lines.slice(0, Math.min(3, track.lines.length));
  const questions = lesson.questions;
  const recallScore = recallCards.length ? Math.round((100 * recallResults.filter(Boolean).length) / recallCards.length) : 100;
  const comprehensionScore = listeningDone && listenResults.length ? Math.round((100 * listenResults.filter(Boolean).length) / listenResults.length) : 0;
  const shadowingScore = shadowLines.length && shadowResults.length >= shadowLines.length
    ? Math.round(shadowResults.reduce((sum, score) => sum + score, 0) / shadowLines.length)
    : 0;
  const listeningScore = listeningDone && shadowResults.length >= shadowLines.length
    ? Math.min(comprehensionScore, shadowingScore)
    : 0;
  const speakingScore = speechResult ? (speechResult.used ? (speechResult.correction.hasError ? 70 : 100) : 50) : 0;
  const writingScore = writingResult ? writingResult.score * 10 : 0;
  const mastery: Omit<LessonMastery, "completedOn"> = {
    recall: recallScore,
    listening: listeningScore,
    speaking: speakingScore,
    writing: writingScore,
    total: Math.round((recallScore + listeningScore + speakingScore + writingScore) / 4),
  };
  const mastered = [mastery.recall, mastery.listening, mastery.speaking, mastery.writing].every((score) => score >= MASTERY_THRESHOLD);
  const canWrite = countWords(writing) >= 5;
  const sentenceCount = writing.trim().split(/[.!?\n]+/).filter((sentence) => sentence.trim()).length;

  const answerRecall = (answer: number) => {
    if (recallPicked !== null) return;
    const current = recallCards[recallIndex];
    if (!current) return;
    const correct = answer === current.answer;
    setRecallPicked(answer);
    setRecallResults((results) => [...results, correct]);
    gradeWord(current.word.id, correct ? "good" : "again");
    if (!correct) setMistakesSaved((count) => count + 1);
  };

  const nextRecall = () => {
    if (recallIndex + 1 >= recallCards.length) {
      setRecallDone(true);
      return;
    }
    setRecallIndex((current) => current + 1);
    setRecallPicked(null);
  };

  const submitWriting = async () => {
    setWritingBusy(true);
    setNotice("");
    const result = await gradeWriting(
      `${adaptiveMode ? "Dùng câu ngắn, cấu trúc đơn giản. " : ""}Viết 2–3 câu về “${day.theme}”. Thử dùng ${[...words.slice(0, 3).map((word) => word.word), ...(grammar ? [grammar.pattern] : [])].join(", ") || "từ mới hôm nay"}.`,
      words.slice(0, 3).map((word) => word.word),
      writing.trim(),
    );
    setWritingResult(result.data);
    setNotice(result.notice ?? "");
    if (result.data.score * 10 < MASTERY_THRESHOLD) setAdaptiveMode(true);
    setMistakesSaved((count) => count + result.data.errors.length);
    addNotes(
      result.data.errors.map((error) => ({
        tag: "grammar",
        prompt: `Buổi học · ${day.theme}`,
        wrong: error.wrong,
        right: error.right,
        note: error.explanation,
      })),
    );
    setWritingBusy(false);
  };

  const answerListenQuestion = (answer: number) => {
    if (picked !== null) return;
    setPicked(answer);
    const correct = answer === questions[questionIndex].answer;
    setListenResults((results) => [...results, correct]);
    if (!correct) {
      setMistakesSaved((count) => count + 1);
      addNotes([
        {
          tag: "listening",
          prompt: questions[questionIndex].question,
          wrong: questions[questionIndex].options[answer],
          right: questions[questionIndex].options[questions[questionIndex].answer],
          note: "Nghe lại đoạn hội thoại và chú ý từ khóa trong câu trả lời.",
        },
      ]);
    }
  };

  const nextListenQuestion = () => {
    if (questionIndex + 1 >= questions.length) {
      setListeningDone(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setPicked(null);
  };

  const checkSongGap = () => {
    const answer = gapAnswer.trim();
    const correct = answer.toLowerCase() === blank?.blank?.toLowerCase();
    setListenResults((results) => [...results, correct]);
    setGapFeedback(correct ? `Chính xác! “${blank?.blank}” là từ còn thiếu.` : `Đáp án là “${blank?.blank}”. Nghe lại câu và thử bắt âm cuối nhé.`);
    if (!correct && blank?.blank) {
      setMistakesSaved((count) => count + 1);
      addNotes([
        {
          tag: "listening",
          prompt: `Điền từ · ${blank.en.replace(blank.blank, "___")}`,
          wrong: answer || "(bỏ trống)",
          right: blank.blank,
          note: "Nghe lại cả câu, để ý trọng âm và âm cuối.",
          say: blank.en,
        },
      ]);
    }
  };

  const nextSongGap = () => {
    if (gapIndex + 1 >= blanks.length) {
      setListeningDone(true);
      return;
    }
    setGapIndex((current) => current + 1);
    setGapAnswer("");
    setGapFeedback("");
  };

  const retryRecall = () => {
    setAdaptiveMode(true);
    setRecallIndex(0);
    setRecallPicked(null);
    setRecallResults([]);
    setRecallDone(false);
  };

  const retryListening = () => {
    setAdaptiveMode(true);
    setListeningDone(false);
    setQuestionIndex(0);
    setPicked(null);
    setListenResults([]);
    setShadowIndex(0);
    setShadowResults([]);
    setShadowText("");
    setGapAnswer("");
    setGapFeedback("");
    setGapIndex(0);
    setTranscript(true);
    setRate(0.75);
  };

  const nextShadow = () => {
    setShadowIndex((current) => Math.min(current + 1, shadowLines.length - 1));
    setShadowText("");
  };

  const recordShadowing = (percent: number, heard: string) => {
    const text = shadowLines[shadowIndex]?.en;
    if (!text) return;
    setShadowResults((scores) => {
      const next = [...scores];
      next[shadowIndex] = percent;
      return next;
    });
    setShadowText(heard);
    if (percent < MASTERY_THRESHOLD) {
      const matched = matchWords(text, heard).words;
      setMistakesSaved((count) => count + 1);
      addNotes([{
        tag: "speaking",
        prompt: `Shadowing · ${text}`,
        wrong: heard,
        right: text,
        note: `Khớp ${percent}%. Thử chậm lại và chú ý: ${matched.filter((word) => !word.ok).map((word) => word.word).join(", ")}.`,
        say: text,
      }]);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-indigo-600">TUẦN {week.number} · {WEEKDAYS[index]}</p>
          <h1 className="text-2xl font-extrabold">Buổi học hôm nay</h1>
          <p className="text-sm text-slate-500">{day.theme} · khoảng {state.course?.profile.minutes ?? state.settings.dailyMinutes} phút</p>
        </div>
        <Link href="/" className="rounded-full border border-slate-200 bg-surface px-3 py-2 text-sm font-semibold">Thoát</Link>
      </header>

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold">Phòng học 1-1 · {inputLevel} i+1</p>
          <p className="text-xs font-semibold text-indigo-600">{step + 1}/5</p>
        </div>
        <Progress value={step} max={STEPS.length - 1} label="Tiến độ buổi học" />
        <ol className="grid grid-cols-5 gap-1.5">
          {STEPS.map((label, index) => (
            <li key={label}>
              <button
                type="button"
                aria-current={step === index ? "step" : undefined}
                onClick={() => setStep(index)}
                className={`min-h-10 w-full rounded-lg px-1 py-2 text-center text-[10px] font-semibold sm:text-xs ${step === index ? "bg-brand text-white" : "bg-slate-100 text-slate-500"}`}
              >
                {label}
              </button>
            </li>
          ))}
        </ol>
        <p className="text-xs text-slate-500">
        Độ khó tự điều chỉnh theo kết quả gần đây: {accuracyAtStart === null ? "bắt đầu từ trình độ khóa học" : `${Math.round(accuracyAtStart * 100)}% đúng`}. {adaptiveMode ? "Đang dùng ví dụ chậm và dễ hơn." : "Bài học được giữ ở mức vừa sức."}
        </p>
      </Card>

      <Card className="border-indigo-200 bg-indigo-50/80">
        <p className="text-xs font-bold tracking-wide text-indigo-700">✦ GIA SƯ AI HƯỚNG DẪN</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-900">{adaptiveMode && step < 4 ? "Mình sẽ chia nhỏ phần này, dùng ví dụ quen thuộc hơn và luyện lại đúng chỗ bạn đang vướng. Không cần vội — mình ở đây đến khi bạn nắm chắc." : COACH[step]}</p>
        {notice && <p role="status" className="mt-2 text-xs text-amber-800">{notice}</p>}
      </Card>

      {step === 0 && (
        <section className="space-y-3">
          <Card className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-800">SRS · Active Recall</p>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">{recallCards.length ? `${recallIndex + (recallDone ? 1 : 0)}/${recallCards.length}` : "Sẵn sàng"}</span>
            </div>
            <h2 className="text-lg font-extrabold">Gọi lại kiến thức trước khi học mới</h2>
            <p className="text-sm text-slate-600">Từ đến hạn và từ bạn từng hay quên sẽ được ưu tiên. Hãy tự nhớ rồi chọn đáp án trước khi xem gợi ý.</p>
            {recallCards.length === 0 && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">Chưa có thẻ cũ cần ôn — sau buổi đầu, mình sẽ tự đưa 3–5 mục vào lượt gợi nhớ kế tiếp.</p>}
            {recallCards.length === 0 && <Button className="w-full" onClick={() => setStep(1)}>Bắt đầu học bài mới →</Button>}
            {recallCards.length > 0 && <Progress value={recallResults.length} max={recallCards.length} label="Tiến độ gợi nhớ" />}
          </Card>
          {recallCards.length > 0 && !recallDone && recallCards[recallIndex] && (
            <Card className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">Gợi nhớ {recallIndex + 1}/{recallCards.length}</p>
              <h3 className="text-lg font-bold">Từ nào diễn đạt ý này: “{recallCards[recallIndex].word.meaning}”?</h3>
              {adaptiveMode && <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Gợi ý dễ hơn: {recallCards[recallIndex].word.example}</p>}
              <div className="grid gap-2">
                {recallCards[recallIndex].choices.map((choice, answer) => (
                  <button key={choice} type="button" disabled={recallPicked !== null} onClick={() => answerRecall(answer)} className={`min-h-11 rounded-xl border px-3 text-left text-sm font-medium ${recallPicked === null ? "border-slate-200 bg-surface hover:border-indigo-300" : answer === recallCards[recallIndex].answer ? "border-emerald-300 bg-emerald-50 text-emerald-800" : answer === recallPicked ? "border-rose-300 bg-rose-50 text-rose-800" : "border-slate-200 bg-surface opacity-60"}`}>
                    {choice}
                  </button>
                ))}
              </div>
              {recallPicked !== null && (
                <div className="space-y-2">
                  <p role="status" className="text-sm text-slate-600">
                    {recallPicked === recallCards[recallIndex].answer ? "Chính xác — bạn vừa củng cố từ này vào SRS!" : `Chưa sao. Đáp án là “${recallCards[recallIndex].word.word}”: ${recallCards[recallIndex].word.meaning}.`}
                    {" "}{recallCards[recallIndex].word.example}
                  </p>
                  <Button className="w-full" onClick={nextRecall}>{recallIndex + 1 === recallCards.length ? "Xem mức gợi nhớ" : "Từ tiếp theo"}</Button>
                </div>
              )}
            </Card>
          )}
          {recallDone && (
            <Card className={`space-y-3 ${recallScore >= MASTERY_THRESHOLD ? "border-emerald-200" : "border-amber-200"}`}>
              <div className="flex items-center justify-between gap-3"><p className="font-bold">Gợi nhớ thông thạo</p><p className="text-xl font-extrabold text-indigo-700">{recallScore}%</p></div>
              <Progress value={recallScore} max={100} label="Mức thông thạo gợi nhớ" />
              {recallScore >= MASTERY_THRESHOLD ? (
                <Button className="w-full" onClick={() => setStep(1)}>Tốt lắm · Học nội dung mới</Button>
              ) : (
                <>
                  <p className="text-sm text-slate-600">Mục tiêu là {MASTERY_THRESHOLD}%. Mình sẽ đưa ví dụ và gợi ý dễ hơn để bạn thử lại.</p>
                  <Button variant="soft" className="w-full" onClick={retryRecall}>Ôn lại 3–5 từ cần nhớ</Button>
                </>
              )}
            </Card>
          )}
        </section>
      )}

      {step === 1 && (
        <section className="space-y-3">
          <Card className="space-y-2">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wide text-violet-700">Bước 1 · Comprehensible Input</p><span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-bold text-violet-800">i+1 · {inputLevel}</span></div>
            <h2 className="text-xl font-extrabold">{day.theme}</h2>
            <p className="text-sm text-slate-600">{accuracyAtStart !== null && accuracyAtStart < 0.6 ? "Mình hạ độ khó và thêm ví dụ gần gũi." : accuracyAtStart !== null && accuracyAtStart >= 0.85 ? "Bạn đang tiến bộ nhanh — mình tăng nhẹ độ thử thách." : "Nội dung mới chỉ cao hơn mức hiện tại một chút để bạn hiểu qua ngữ cảnh."}</p>
            {grammar && (
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="text-xs font-bold text-emerald-800">MẪU CÂU · {grammar.title}</p>
                <p className="mt-1 font-bold">{grammar.pattern}</p>
                <p className="text-sm text-slate-600">{grammar.vi}</p>
                <p className="mt-2 text-sm italic">{grammar.example}</p>
                <p className="text-xs text-slate-500">{grammar.tip}</p>
              </div>
            )}
          </Card>
          {words.length ? words.map((word) => (
            <Card key={word.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-extrabold">{word.word}</h3>
                  <p className="text-sm text-slate-500">{word.ipa} · {word.meaning}</p>
                </div>
                <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">{word.level}</span>
              </div>
              <div className="flex gap-2">
                <SpeakButton text={word.word} label="Phát âm" />
                <button type="button" onClick={() => speak(word.word, undefined, { voice: "en-US" })} className="min-h-10 rounded-full bg-sky-50 px-3 text-xs font-bold text-sky-800">🇺🇸 US</button>
                <button type="button" onClick={() => speak(word.word, undefined, { voice: "en-GB" })} className="min-h-10 rounded-full bg-rose-50 px-3 text-xs font-bold text-rose-800">🇬🇧 UK</button>
              </div>
              <p className="rounded-xl bg-slate-50 p-3 text-sm italic">{word.example}<span className="mt-1 block not-italic text-slate-500">{word.exampleVi}</span></p>
              <div className="grid grid-cols-4 gap-1.5">
                {(["again", "hard", "good", "easy"] as const).map((grade, i) => (
                  <button
                    key={grade}
                    type="button"
                    disabled={rated.includes(word.id)}
                    onClick={() => {
                      gradeWord(word.id, grade);
                      setRated((current) => [...current, word.id]);
                    }}
                    className={`min-h-10 rounded-lg text-xs font-bold ${rated.includes(word.id) ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                  >
                    {rated.includes(word.id) ? "✓ Đã ôn" : ["Quên", "Khó", "Ổn", "Dễ"][i]}
                  </button>
                ))}
              </div>
            </Card>
          )) : !grammar && (
            <Card className="text-sm text-slate-600">Hôm nay mình sẽ bắt đầu bằng bài nghe theo chủ đề “{day.theme}”.</Card>
          )}
          <Button className="w-full" disabled={words.length > 0 && rated.length < words.length || !recallDone && recallCards.length > 0} onClick={() => setStep(2)}>
            {words.length > 0 && rated.length < words.length ? `Ôn nốt ${words.length - rated.length} từ để tiếp tục` : "Đã nắm ý chính · Sang phần nghe"}
          </Button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-3">
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wide text-pink-700">Bước 2 · Listen actively</p><span className="rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-bold text-pink-800">Shadowing</span></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={!music} onClick={() => { setMusic(false); setListeningDone(false); setQuestionIndex(0); setPicked(null); setListenResults([]); setShadowIndex(0); setShadowResults([]); setGapIndex(0); setGapAnswer(""); setGapFeedback(""); }} className={`rounded-full px-3 py-2 text-xs font-bold ${!music ? "bg-brand text-white" : "bg-slate-100"}`}>Hội thoại</button>
              <button type="button" aria-pressed={music} onClick={() => { setMusic(true); setListeningDone(false); setQuestionIndex(0); setPicked(null); setListenResults([]); setShadowIndex(0); setShadowResults([]); setGapIndex(0); setGapAnswer(""); setGapFeedback(""); }} className={`rounded-full px-3 py-2 text-xs font-bold ${music ? "bg-brand text-white" : "bg-slate-100"}`}>Nghe qua nhạc</button>
            </div>
            <div>
              <h2 className="text-lg font-extrabold">{track.title}</h2>
              <p className="text-sm text-slate-500">{track.about}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[0.75, 1, 1.25].map((value) => (
                <button key={value} type="button" aria-pressed={rate === value} onClick={() => setRate(value)} className={`min-h-9 rounded-full px-3 text-xs font-bold ${rate === value ? "bg-indigo-100 text-indigo-800" : "bg-slate-100"}`}>{value.toFixed(2).replace(/0$/, "")}×</button>
              ))}
              <Button variant="soft" className="min-h-9 px-3" onClick={() => speak(track.lines.map((item) => item.en).join(" "), undefined, { rate })}>▶ Nghe bài</Button>
              <Button variant="ghost" className="min-h-9 px-3" onClick={() => setTranscript((value) => !value)}>{transcript ? "Ẩn transcript" : "Hiện transcript"}</Button>
            </div>
            {transcript && (
              <ol className="space-y-2 rounded-xl bg-slate-50 p-3">
                {track.lines.map((item, lineIndex) => (
                  <li key={`${lineIndex}-${item.en}`} className="flex items-start justify-between gap-2 text-sm">
                    <p><span className="font-semibold">{item.speaker && `${item.speaker}: `}{item.en}</span><span className="block text-slate-500">{item.vi}</span></p>
                    <SpeakButton text={item.en} label="Shadowing" />
                  </li>
                ))}
              </ol>
            )}
          </Card>
          {music && blank ? (
            <Card className="space-y-3">
              <p className="text-xs font-bold text-slate-500">Điền từ {gapIndex + 1}/{blanks.length}</p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{blank.en.replace(blank.blank ?? "", "_____")}</p>
                <SpeakButton text={blank.en} label="Nghe câu" />
              </div>
              <input value={gapAnswer} onChange={(event) => setGapAnswer(event.target.value)} disabled={listeningDone} aria-label="Từ còn thiếu trong bài nghe" placeholder="Gõ từ bạn nghe được" className="min-h-11 w-full rounded-xl border border-slate-200 bg-surface px-3" />
              {!gapFeedback && <Button className="w-full" disabled={!gapAnswer.trim()} onClick={checkSongGap}>Kiểm tra từ nghe được</Button>}
              {gapFeedback && <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm">{gapFeedback}</p>}
              {gapFeedback && <Button className="w-full" onClick={nextSongGap}>{gapIndex + 1 === blanks.length ? "Hoàn thành phần nghe" : "Từ tiếp theo"}</Button>}
            </Card>
          ) : !music && (
            <Card className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">Câu {questionIndex + 1}/{questions.length}</p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{questions[questionIndex].question}</p>
                <SpeakButton text={lesson.lines.map((item) => item.en).join(" ")} label="Nghe lại hội thoại" />
              </div>
              <div className="grid gap-2">
                {questions[questionIndex].options.map((option, answer) => (
                  <button key={option} type="button" disabled={picked !== null} onClick={() => answerListenQuestion(answer)} className={`min-h-11 rounded-xl border px-3 text-left text-sm ${picked === null ? "border-slate-200 bg-surface" : answer === questions[questionIndex].answer ? "border-emerald-300 bg-emerald-50 text-emerald-800" : answer === picked ? "border-rose-300 bg-rose-50 text-rose-800" : "border-slate-200 bg-surface opacity-60"}`}>
                    {option}
                  </button>
                ))}
              </div>
              {picked !== null && (
                <div className="space-y-2">
                  <p role="status" className="text-sm text-slate-600">{picked === questions[questionIndex].answer ? "Đúng rồi! Bạn đã bắt được ý chính." : `Chưa sao, đáp án đúng là “${questions[questionIndex].options[questions[questionIndex].answer]}”. Nghe lại để ý từ khóa nhé.`}</p>
                  <Button className="w-full" onClick={nextListenQuestion}>{questionIndex + 1 === questions.length ? "Hoàn thành phần nghe" : "Câu tiếp theo"}</Button>
                </div>
              )}
            </Card>
          )}
          {listeningDone && (
            <section className="space-y-3">
              <Card className="space-y-2">
                <p className="text-sm font-bold">Bắt chước nhịp điệu và ngữ điệu</p>
                <p className="text-xs text-slate-500">Nghe mẫu trước, rồi nhại lại 3 câu. Điểm nhận diện chỉ mang tính tham khảo; bạn có thể bật transcript nếu cần.</p>
              </Card>
              {shadowLines[shadowIndex] && (
                <PronounceCard
                  key={`${music ? song.id : lesson.id}-${shadowIndex}`}
                  text={shadowLines[shadowIndex].en}
                  vi={shadowLines[shadowIndex].vi}
                  label={`Shadowing ${shadowIndex + 1}/${shadowLines.length}`}
                  onListen={() => speak(shadowLines[shadowIndex].en, undefined, { rate })}
                  repeatLabel="2. Nhại lại"
                  onAttempt={({ percent }, heard) => recordShadowing(percent, heard)}
                />
              )}
              {shadowLines[shadowIndex] && shadowResults.length <= shadowIndex && (
                <Card className="space-y-2">
                  <label htmlFor="shadow-transcript" className="text-xs font-semibold text-slate-600">Nếu STT không khả dụng, gõ phần máy sẽ nghe được để tự kiểm tra</label>
                  <div className="flex gap-2">
                    <input id="shadow-transcript" value={shadowText} onChange={(event) => setShadowText(event.target.value)} className="min-h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-surface px-3 text-sm" />
                    <Button variant="soft" disabled={!shadowText.trim()} onClick={() => recordShadowing(matchWords(shadowLines[shadowIndex].en, shadowText).percent, shadowText)}>So khớp</Button>
                  </div>
                </Card>
              )}
              {shadowResults.length > shadowIndex && shadowIndex + 1 < shadowLines.length && (
                <Button className="w-full" onClick={nextShadow}>Câu tiếp theo</Button>
              )}
              {shadowResults.length >= shadowLines.length && (
                <Card className="space-y-2">
                  <div className="flex items-center justify-between"><p className="font-bold">Nghe + nhại lại</p><p className="text-xl font-extrabold text-indigo-700">{listeningScore}%</p></div>
                  <Progress value={listeningScore} max={100} label="Mức thông thạo nghe và shadowing" />
                  {listeningScore >= MASTERY_THRESHOLD ? (
                    <Button className="w-full" onClick={() => setStep(3)}>Đạt mục tiêu · Sang phần nói & viết</Button>
                  ) : (
                    <>
                      <p className="text-sm text-slate-600">Cần ≥ {MASTERY_THRESHOLD}%. Mình đã bật transcript và giảm tốc độ — nghe rồi nhại lại phần còn yếu nhé.</p>
                      <Button variant="soft" className="w-full" onClick={retryListening}>Luyện lại phần nghe và shadowing</Button>
                    </>
                  )}
                </Card>
              )}
            </section>
          )}
        </section>
      )}

      {step === 3 && (
        <section className="space-y-3">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wide text-sky-700">Output-first · Feynman</p><span className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-800">Task-Based · tình huống thực tế</span></div>
            <div className="rounded-xl bg-sky-50 p-3">
              <p className="text-xs font-bold text-sky-800">TÌNH HUỐNG NÓI CÙNG GIA SƯ</p>
              <p className="mt-1 text-sm font-semibold">{question}</p>
              <p className="mt-1 text-xs text-slate-600">Thử dùng: {target.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="soft" disabled={mic.listening || speechBusy} onClick={mic.start}>{mic.listening ? "Đang nghe…" : "🎙️ Trả lời bằng giọng nói"}</Button>
                {mic.listening && <Button variant="ghost" onClick={mic.stop}>Dừng ghi âm</Button>}
              </div>
              {mic.interim && <p className="mt-2 text-sm text-slate-600">Đang nhận diện: {mic.interim}</p>}
              {mic.error && <p role="alert" className="mt-2 text-xs text-rose-700">{mic.error}</p>}
              <label htmlFor="spoken-answer" className="mt-3 block text-xs font-semibold text-slate-600">Hoặc gõ câu trả lời nếu thiết bị không hỗ trợ micro</label>
              <div className="mt-1 flex gap-2">
                <input id="spoken-answer" value={spokenAnswer} onChange={(event) => { setSpokenAnswer(event.target.value); setSpeechResult(null); }} onKeyDown={(event) => { if (event.key === "Enter" && spokenAnswer.trim()) void evaluateSpeech(spokenAnswer.trim()); }} placeholder="I would like to…" className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-surface px-3 text-sm" />
                <Button variant="soft" disabled={countWords(spokenAnswer) < 3 || speechBusy} onClick={() => void evaluateSpeech(spokenAnswer.trim())}>Chấm nói</Button>
              </div>
              {speechText && <p className="mt-2 rounded-lg bg-surface p-2 text-sm">Gia sư đã nghe: “{speechText}”</p>}
              {speechBusy && <p className="text-xs text-slate-500">Gia sư đang nghe câu trả lời…</p>}
              {speechNotice && <p role="status" className="mt-2 text-xs text-slate-500">{speechNotice}</p>}
              {speechResult && (
                <p role="status" className="mt-2 rounded-lg bg-surface p-3 text-sm">
                  {speechResult.used && !speechResult.correction.hasError ? "Rất tự nhiên — bạn đã dùng đúng mẫu câu!" : "Ý của bạn đã rõ. Mình cùng sửa một chút để câu chuẩn và tự nhiên hơn nhé."} {speechResult.correction.explanation}
                  {speechResult.correction.hasError && <span className="mt-1 block font-semibold">Bản sửa: {speechResult.correction.corrected}<br />Native: {speechResult.correction.native}</span>}
                </p>
              )}
              {speechResult && <p className="mt-2 text-xs font-semibold text-slate-600">Mức thông thạo nói: {speakingScore}%</p>}
            </div>
            <label htmlFor="guided-writing" className="text-sm font-bold">Viết 2–3 câu về chủ đề hôm nay</label>
            <textarea id="guided-writing" value={writing} onChange={(event) => { setWriting(event.target.value); setWritingResult(null); }} rows={4} maxLength={600} disabled={writingBusy} placeholder="Viết bằng tiếng Anh, thử dùng từ hoặc mẫu câu mới…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3" />
            <p className="text-xs text-slate-500">{sentenceCount}/3 câu · cần 2–3 câu và ít nhất 5 từ.</p>
            <Button className="w-full" disabled={!canWrite || sentenceCount < 2 || sentenceCount > 3 || writingBusy || !!writingResult} onClick={submitWriting}>{writingBusy ? "Gia sư đang xem bài…" : writingResult ? "Đã nhận góp ý" : "Gửi bài cho gia sư AI"}</Button>
          </Card>
          {writingResult && (
            <Card className="animate-pop space-y-3">
              <div className="text-center"><p className="text-3xl font-extrabold text-indigo-600">{writingResult.score}/10</p>{writingResult.demo && <p className="text-xs text-slate-500">Gia sư Demo · vẫn dùng được khi offline</p>}</div>
              <p className="text-sm">{writingResult.feedback}</p>
              {writingResult.errors.map((error, index) => (
                <div key={`${error.wrong}-${index}`} className="rounded-xl bg-amber-50 p-3 text-sm">
                  <p className="text-rose-700 line-through">{error.wrong}</p><p className="font-semibold text-emerald-700">{error.right}</p><p className="text-slate-600">{error.explanation}</p>
                </div>
              ))}
              {writingResult.errors.length === 0 && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Rất ổn! Chưa có lỗi cần thêm vào sổ tay.</p>}
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-sm"><p><span className="block text-xs font-bold text-slate-500">Cách nói tự nhiên hơn</span>{writingResult.natural}</p><SpeakButton text={writingResult.corrected} label="Nghe câu đã sửa" /></div>
              <p className="text-xs text-slate-500">Các lỗi cần nhớ đã được lưu vào Sổ tay lỗi sai.</p>
              {writingScore < MASTERY_THRESHOLD && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Chưa đạt {MASTERY_THRESHOLD}%. Hãy đọc câu sửa, thử viết câu ngắn và rõ hơn, rồi gửi lại để mình kiểm tra lần nữa.</p>}
            </Card>
          )}
          <Card className="space-y-3">
            <div className="flex items-center justify-between"><p className="font-bold">Mastery Check · Mục tiêu ≥ {MASTERY_THRESHOLD}% mỗi kỹ năng</p><p className={`text-xl font-extrabold ${mastered ? "text-emerald-700" : "text-amber-700"}`}>{mastery.total}%</p></div>
            <Progress value={mastery.total} max={100} label="Mức thông thạo tổng thể" />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ["Active Recall", mastery.recall],
                ["Nghe + Shadowing", mastery.listening],
                ["Nói", mastery.speaking],
                ["Viết", mastery.writing],
              ].map(([label, score]) => (
                <div key={label} className="flex items-center justify-between rounded-lg bg-slate-50 p-2"><span>{label}</span><b className={Number(score) >= MASTERY_THRESHOLD ? "text-emerald-700" : "text-amber-700"}>{score}%</b></div>
              ))}
            </div>
            {!mastered && <p className="text-xs text-slate-600">Chưa qua bước mới vội nhé. Hoàn thành phần nói, viết lại bài chưa đạt hoặc ôn đúng kỹ năng dưới 80% rồi kiểm tra lại.</p>}
          </Card>
          <Button className="w-full" disabled={!writingResult || !speechResult || speechBusy || !mastered} onClick={() => { setReward(completeGuidedSession(mastery)); setStep(4); }}>
            {mastered ? "Đã thông thạo · Xem tổng kết" : "Đạt ít nhất 80% từng kỹ năng để tiếp tục"}
          </Button>
        </section>
      )}

      {step === 4 && (
        <Card className="animate-pop space-y-4 text-center">
          <p className="text-4xl">🎉</p>
          <p className="text-xs font-bold tracking-wide text-emerald-700">{reward !== null ? "BUỔI HỌC HOÀN THÀNH" : "XEM TRƯỚC TỔNG KẾT"}</p>
          <h2 className="text-2xl font-extrabold">{day.theme}</h2>
          <div className="rounded-2xl bg-indigo-50 p-4">
            <p className="text-3xl font-extrabold text-indigo-700">{reward !== null ? `+${reward} XP` : "Chưa nhận XP"}</p>
            <p className="text-sm text-indigo-800">{reward !== null ? "Tiến độ học và chuỗi ngày được cập nhật tự động." : "Hoàn thành các kỹ năng để lưu tiến độ và nhận XP."}</p>
          </div>
          <div className="space-y-2 text-left">
            <p className="text-sm font-bold">Hôm nay bạn đã luyện:</p>
            <p className="rounded-xl bg-violet-50 p-3 text-sm">📚 {words.length ? `${words.length} từ mới/SRS${grammar ? ` · ${grammar.title}` : ""}` : grammar?.title ?? "Từ vựng theo ngữ cảnh"}</p>
            <p className="rounded-xl bg-pink-50 p-3 text-sm">🎧 {track.title} · nghe hiểu{music ? " và điền từ" : ""}</p>
            <p className="rounded-xl bg-sky-50 p-3 text-sm">🗣️ Nói cùng gia sư · ✍️ Viết ứng dụng · {writingResult?.score ?? 0}/10</p>
            <div className="grid grid-cols-2 gap-2 text-left text-xs">
              {[
                ["Active Recall", mastery.recall],
                ["Nghe + Shadowing", mastery.listening],
                ["Nói", mastery.speaking],
                ["Viết", mastery.writing],
              ].map(([label, score]) => (
                <div key={label} className="flex items-center justify-between rounded-lg bg-emerald-50 p-2 text-emerald-900"><span>{label}</span><b>{score}%</b></div>
              ))}
            </div>
            <p className="text-sm font-bold text-emerald-800">Mức thông thạo buổi học: {mastery.total}%{reward !== null ? ` · Đã đạt ${MASTERY_THRESHOLD}% từng kỹ năng` : " · Xem trước, chưa ghi nhận hoàn thành"}</p>
          </div>
          {mistakesSaved > 0 ? (
            <div className="rounded-xl bg-amber-50 p-3 text-left text-sm">
              <p className="font-bold text-amber-900">{mistakesSaved} điểm cần nhớ đã lưu vào Sổ tay lỗi sai.</p>
              {writingResult?.errors.slice(0, 2).map((error) => <p key={error.wrong} className="mt-1 text-slate-700">{error.wrong} → <span className="font-semibold">{error.right}</span></p>)}
            </div>
          ) : (
            <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Không có lỗi mới cần lưu. Cứ duy trì nhịp học tốt này nhé!</p>
          )}
          <p className="text-sm text-slate-500">Ngày mai: ôn lại nội dung hôm nay bằng SRS, rồi tiếp tục chủ đề mới trong lộ trình.</p>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/plan" className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold">Xem lộ trình</Link>
            <Link href="/learn?m=mistakes" className="flex min-h-11 items-center justify-center rounded-xl bg-indigo-50 text-sm font-semibold text-indigo-800">Sổ tay lỗi sai</Link>
          </div>
          {reward === null && <Button variant="soft" className="w-full" onClick={() => setStep(3)}>Quay lại phần Nói & viết</Button>}
        </Card>
      )}

      {step < 4 ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}>Quay lại</Button>
            <Button variant="soft" className="flex-1" onClick={() => setStep((current) => Math.min(STEPS.length - 1, current + 1))}>Bỏ qua</Button>
          </div>
          <p className="text-center text-xs text-slate-500">Bài hôm nay được lưu trên thiết bị này. <span className="font-semibold">{dayKey()}</span></p>
        </div>
      ) : (
        <p className="text-center text-xs text-slate-500">Bài hôm nay được lưu trên thiết bị này. <span className="font-semibold">{dayKey()}</span></p>
      )}
    </div>
  );
}
