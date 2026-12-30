"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Card, Progress, SpeakButton } from "@/components/ui/kit";
import { GRAMMAR } from "@/data/grammar";
import { LESSONS, SONGS } from "@/data/listening";
import { completeGuidedSession, focusDay, WEEKDAYS } from "@/lib/course";
import { dayKey } from "@/lib/date";
import { addNotes } from "@/lib/notebook";
import { countWords, demoQuestion, grade } from "@/lib/speaking";
import { speak } from "@/lib/speech";
import { useMic } from "@/lib/useMic";
import { gradeWord, allWords } from "@/lib/words";
import { gradeWriting } from "@/lib/writing";
import { useAppState } from "@/lib/storage";
import type { RecapItem } from "@/types";

const STEPS = ["Học mới", "Nghe hiểu", "Nói & viết", "Tổng kết"];
const COACH = [
  "Mình cùng làm quen với nội dung mới nhé. Hãy nghe cách phát âm, đọc ví dụ và tự đánh giá độ nhớ để lên lịch SRS phù hợp.",
  "Nghe một đoạn ngắn trước khi xem transcript. Bắt được ý chính quan trọng hơn là hiểu ngay từng từ.",
  "Dùng từ hoặc mẫu câu vừa học để trả lời tình huống. Mình sẽ góp ý nhẹ nhàng và chỉ rõ cách sửa.",
  "Bạn đã hoàn thành buổi học! Những điểm cần luyện thêm được lưu lại để ôn đúng lúc.",
];

export function GuidedLesson() {
  const state = useAppState();
  const focus = focusDay(state);
  const bank = allWords(state);
  const words = focus ? focus.day.content.words.map((id) => bank.find((word) => word.id === id)).filter((word) => word !== undefined) : [];
  const grammar = focus ? GRAMMAR.find((item) => item.title === focus.day.content.grammar) : undefined;
  const lesson = focus ? LESSONS.find((item) => item.id === focus.day.content.lesson) ?? LESSONS[0] : LESSONS[0];
  const song = SONGS.find((item) => item.level === focus?.week.level) ?? SONGS[0];
  const target: RecapItem = words[0]
    ? { text: words[0].word, meaning: words[0].meaning, example: words[0].example }
    : { text: grammar?.pattern ?? "a complete sentence", meaning: grammar?.title ?? focus?.day.theme ?? "today's lesson", example: grammar?.example ?? "Tell me about your day." };
  const question = `${demoQuestion(target, 0)} ${focus?.day.theme ?? ""}`;
  const [step, setStep] = useState(0);
  const [rated, setRated] = useState<string[]>([]);
  const [music, setMusic] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const [rate, setRate] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [listeningDone, setListeningDone] = useState(false);
  const [gapAnswer, setGapAnswer] = useState("");
  const [gapFeedback, setGapFeedback] = useState("");
  const [writing, setWriting] = useState("");
  const [writingResult, setWritingResult] = useState<Awaited<ReturnType<typeof gradeWriting>>["data"] | null>(null);
  const [writingBusy, setWritingBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [speechText, setSpeechText] = useState("");
  const [speechResult, setSpeechResult] = useState<Awaited<ReturnType<typeof grade>>["data"] | null>(null);
  const [speechBusy, setSpeechBusy] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");
  const [reward, setReward] = useState<number | null>(null);
  const [mistakesSaved, setMistakesSaved] = useState(0);
  const mic = useMic((text) => {
    setSpeechText(text);
    setSpeechBusy(true);
    void grade(question, target, text).then((result) => {
      setSpeechResult(result.data);
      setSpeechNotice(result.notice ?? (result.demo ? "Gia sư Demo đang dùng bộ quy tắc offline." : ""));
      setSpeechBusy(false);
      if (!result.data.used || result.data.correction.hasError) {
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
    });
  });

  if (!focus) return <Card className="text-center text-sm text-slate-500">Đang chuẩn bị buổi học của bạn…</Card>;

  const { week, day, index } = focus;
  const track = music ? song : lesson;
  const blank = music ? song.lines.find((item) => item.blank) ?? song.lines[0] : null;
  const questions = lesson.questions;
  const canWrite = countWords(writing) >= 5;
  const sentenceCount = writing.trim().split(/[.!?\n]+/).filter((sentence) => sentence.trim()).length;

  const submitWriting = async () => {
    setWritingBusy(true);
    setNotice("");
    const result = await gradeWriting(
      `Viết 2–3 câu về “${day.theme}”. Thử dùng ${[...words.slice(0, 3).map((word) => word.word), ...(grammar ? [grammar.pattern] : [])].join(", ") || "từ mới hôm nay"}.`,
      words.slice(0, 3).map((word) => word.word),
      writing.trim(),
    );
    setWritingResult(result.data);
    setNotice(result.notice ?? "");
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
    if (answer !== questions[questionIndex].answer) {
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
    setListeningDone(true);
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
          <p className="text-sm font-bold">Tiến trình buổi học</p>
          <p className="text-xs font-semibold text-indigo-600">{step + 1}/4</p>
        </div>
        <Progress value={step + 1} max={STEPS.length} label="Tiến độ buổi học" />
        <ol className="grid grid-cols-4 gap-1.5">
          {STEPS.map((label, index) => (
            <li key={label} className={`rounded-lg px-1 py-2 text-center text-[10px] font-semibold sm:text-xs ${step === index ? "bg-brand text-white" : step > index ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
              {index + 1}. {label}
            </li>
          ))}
        </ol>
      </Card>

      <Card className="border-indigo-200 bg-indigo-50/80">
        <p className="text-xs font-bold tracking-wide text-indigo-700">✦ GIA SƯ AI HƯỚNG DẪN</p>
        <p className="mt-1 text-sm leading-relaxed text-indigo-950">{COACH[step]}</p>
        {notice && <p role="status" className="mt-2 text-xs text-amber-800">{notice}</p>}
      </Card>

      {step === 0 && (
        <section className="space-y-3">
          <Card className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-violet-700">Bước 1 · Học mới trong ngữ cảnh</p>
            <h2 className="text-xl font-extrabold">{day.theme}</h2>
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
          <Button className="w-full" disabled={words.length > 0 && rated.length < words.length} onClick={() => setStep(1)}>
            {words.length > 0 && rated.length < words.length ? `Ôn nốt ${words.length - rated.length} từ để tiếp tục` : "Đã nắm ý chính · Sang phần nghe"}
          </Button>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-3">
          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-pink-700">Bước 2 · Luyện nghe & hiểu</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={!music} onClick={() => { setMusic(false); setListeningDone(false); setQuestionIndex(0); setPicked(null); setGapFeedback(""); }} className={`rounded-full px-3 py-2 text-xs font-bold ${!music ? "bg-brand text-white" : "bg-slate-100"}`}>Hội thoại</button>
              <button type="button" aria-pressed={music} onClick={() => { setMusic(true); setListeningDone(false); setQuestionIndex(0); setPicked(null); setGapFeedback(""); }} className={`rounded-full px-3 py-2 text-xs font-bold ${music ? "bg-brand text-white" : "bg-slate-100"}`}>Nghe qua nhạc</button>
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
              <p className="text-sm font-bold">Nghe và điền từ còn thiếu</p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{blank.en.replace(blank.blank ?? "", "_____")}</p>
                <SpeakButton text={blank.en} label="Nghe câu" />
              </div>
              <input value={gapAnswer} onChange={(event) => setGapAnswer(event.target.value)} disabled={listeningDone} aria-label="Từ còn thiếu trong bài nghe" placeholder="Gõ từ bạn nghe được" className="min-h-11 w-full rounded-xl border border-slate-200 bg-surface px-3" />
              {!listeningDone && <Button className="w-full" disabled={!gapAnswer.trim()} onClick={checkSongGap}>Kiểm tra từ nghe được</Button>}
              {gapFeedback && <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm">{gapFeedback}</p>}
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
          {listeningDone && <Button className="w-full" onClick={() => setStep(2)}>Tiếp tục · Luyện nói & viết</Button>}
        </section>
      )}

      {step === 2 && (
        <section className="space-y-3">
          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-sky-700">Bước 3 · Nói & viết ứng dụng ngay</p>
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
              {speechText && <p className="mt-2 rounded-lg bg-white p-2 text-sm">{speechText}</p>}
              {speechBusy && <p className="text-xs text-slate-500">Gia sư đang nghe câu trả lời…</p>}
              {speechNotice && <p role="status" className="mt-2 text-xs text-slate-500">{speechNotice}</p>}
              {speechResult && (
                <p role="status" className="mt-2 rounded-lg bg-white p-3 text-sm">
                  {speechResult.used ? "Tốt lắm, bạn đã dùng đúng mẫu câu!" : "Ý của bạn rõ rồi; thử đưa từ/cấu trúc mục tiêu vào câu nhé."} {speechResult.correction.explanation}
                  {speechResult.correction.hasError && <span className="mt-1 block font-semibold">{speechResult.correction.corrected}</span>}
                </p>
              )}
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
            </Card>
          )}
          <Button className="w-full" disabled={!writingResult || speechBusy} onClick={() => { setReward(completeGuidedSession()); setStep(3); }}>
            Xong phần luyện tập · Xem tổng kết
          </Button>
        </section>
      )}

      {step === 3 && (
        <Card className="animate-pop space-y-4 text-center">
          <p className="text-4xl">🎉</p>
          <p className="text-xs font-bold tracking-wide text-emerald-700">BUỔI HỌC HOÀN THÀNH</p>
          <h2 className="text-2xl font-extrabold">{day.theme}</h2>
          <div className="rounded-2xl bg-indigo-50 p-4">
            <p className="text-3xl font-extrabold text-indigo-700">+{reward ?? 0} XP</p>
            <p className="text-sm text-indigo-800">Tiến độ học và chuỗi ngày được cập nhật tự động.</p>
          </div>
          <div className="space-y-2 text-left">
            <p className="text-sm font-bold">Hôm nay bạn đã luyện:</p>
            <p className="rounded-xl bg-violet-50 p-3 text-sm">📚 {words.length ? `${words.length} từ mới/SRS${grammar ? ` · ${grammar.title}` : ""}` : grammar?.title ?? "Từ vựng theo ngữ cảnh"}</p>
            <p className="rounded-xl bg-pink-50 p-3 text-sm">🎧 {track.title} · nghe hiểu{music ? " và điền từ" : ""}</p>
            <p className="rounded-xl bg-sky-50 p-3 text-sm">🗣️ Nói cùng gia sư · ✍️ Viết ứng dụng · {writingResult?.score ?? 0}/10</p>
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
        </Card>
      )}

      {step < 3 && (
        <p className="text-center text-xs text-slate-500">Bài hôm nay được lưu trên thiết bị này. <span className="font-semibold">{dayKey()}</span></p>
      )}
    </div>
  );
}
