"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { Button, Card, Chips, CopyPrompt, QuizView } from "@/components/ui/kit";
import { LESSONS, MODERN_SONGS, SONGS, type Line, type Track } from "@/data/listening";
import { LISTENING_PROMPT } from "@/data/prompts";
import { focusDay, markDone } from "@/lib/course";
import { addNotes } from "@/lib/notebook";
import { speak, stopSpeaking } from "@/lib/speech";
import { getState, normalizeWord, track, useAppState } from "@/lib/storage";
import { addWords, allWords } from "@/lib/words";
import { useSearchParams } from "next/navigation";
import { ApplyButton } from "./ApplyButton";
import { PronounceCard } from "./PronounceCard";

const VIEWS = [
  { value: "music", label: "🎵 Nhạc" },
  { value: "mini", label: "🎙️ Hội thoại & Podcast" },
  { value: "shadow", label: "🗣️ Shadowing" },
] as const;

type View = (typeof VIEWS)[number]["value"];
const RATES = [0.75, 1, 1.25];
type Voice = "en-US" | "en-GB";

interface Player {
  rate: number;
  voice: Voice;
  playing: number | null;
  play: (lines: Line[], from?: number, all?: boolean) => void;
  stop: () => void;
}

/** Reads one line or a whole track; a run counter invalidates callbacks from cancelled utterances. */
function usePlayer(rate: number, voice: Voice): Player {
  const [playing, setPlaying] = useState<number | null>(null);
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current++;
    stopSpeaking();
    setPlaying(null);
  }, []);

  const play = (lines: Line[], from = 0, all = false) => {
    stop();
    const id = run.current;
    const speakers = [...new Set(lines.map((l) => l.speaker))];
    const next = (i: number) => {
      if (id !== run.current) return;
      if (i >= lines.length) return setPlaying(null);
      setPlaying(i);
      // A lower pitch tells the second speaker apart.
      const pitch = speakers.indexOf(lines[i].speaker) === 1 ? 0.8 : 1;
      speak(lines[i].en, () => (all ? next(i + 1) : id === run.current && setPlaying(null)), { rate, voice, pitch });
    };
    next(from);
  };

  useEffect(() => stop, [stop]);
  return { rate, voice, playing, play, stop };
}

function PlayLine({ player, lines, index }: { player: Player; lines: Line[]; index: number }) {
  return (
    <button
      type="button"
      aria-label={`Nghe câu ${index + 1}`}
      onClick={() => player.play(lines, index)}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
        player.playing === index ? "animate-pulse bg-brand text-white" : "bg-indigo-50 text-indigo-700"
      }`}
    >
      <Icon name="speaker" />
    </button>
  );
}

function VocabList({ item }: { item: Track }) {
  const state = useAppState();
  const inDeck = new Set(allWords(state).filter((w) => state.srs[w.id]).map((w) => normalizeWord(w.word)));

  return (
    <Card className="space-y-2">
      <h3 className="font-bold">Từ vựng hay trong bài</h3>
      {item.vocab.map((v) => {
        const saved = inDeck.has(normalizeWord(v.word));
        return (
          <div key={v.word} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3 text-sm">
            <div className="min-w-0">
              <p>
                <b>{v.word}</b> <span className="font-mono text-xs text-slate-500">{v.ipa}</span>
              </p>
              <p className="text-slate-600">{v.meaning}</p>
            </div>
            <Button
              variant={saved ? "ghost" : "soft"}
              className="shrink-0 text-xs!"
              disabled={saved}
              onClick={() =>
                addWords(
                  [{ ...v, context: item.title, exampleVi: "", synonyms: [], tip: "", level: item.level, topic: "life", source: "listening" }],
                  true,
                )
              }
            >
              {saved ? "✓ Đã lưu" : "Lưu từ mới"}
            </Button>
          </div>
        );
      })}
    </Card>
  );
}

const recap = (item: Track) => item.vocab.map((v) => ({ text: v.word, meaning: v.meaning, example: v.example }));

function TrackPicker<T extends Track>({ items, value, onChange }: { items: T[]; value: string; onChange: (id: string) => void }) {
  return <Chips options={items.map((t) => ({ value: t.id, label: `${t.level} · ${t.title}` }))} value={value} onChange={onChange} />;
}

function PlayAll({ player, lines }: { player: Player; lines: Line[] }) {
  return player.playing === null ? (
    <Button className="w-full" onClick={() => player.play(lines, 0, true)}>
      <Icon name="play" /> Nghe cả bài
    </Button>
  ) : (
    <Button variant="ghost" className="w-full" onClick={player.stop}>
      ⏹ Dừng
    </Button>
  );
}

const youtube = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

function SongView({ id, player }: { id: string; player: Player }) {
  const song = SONGS.find((s) => s.id === id) ?? SONGS[0];
  const [fill, setFill] = useState(true);
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const isRight = (i: number) => normalizeWord(answers[i] ?? "") === normalizeWord(song.lines[i].blank ?? "");
  const score = song.lines.filter((_, i) => isRight(i)).length;

  return (
    <>
      <Card className="space-y-3">
        <div>
          <h3 className="text-lg font-bold">{song.title}</h3>
          <p className="text-xs text-slate-500">{song.credit}</p>
          <p className="mt-1 text-sm text-slate-600">{song.about}</p>
        </div>
        <label className="flex min-h-9 items-center gap-2 text-sm font-medium">
          <input type="checkbox" className="size-5 accent-indigo-600" checked={fill} onChange={(e) => setFill(e.target.checked)} />
          Điền từ còn thiếu
        </label>
        <PlayAll player={player} lines={song.lines} />
        {song.lines.map((line, i) => {
          const [before, after] = line.en.split(line.blank ?? "\u0000");
          return (
            <div key={line.en} className={`flex items-start gap-2 rounded-2xl p-2 ${player.playing === i ? "bg-indigo-50" : ""}`}>
              <PlayLine player={player} lines={song.lines} index={i} />
              <div className="min-w-0 flex-1">
                <p className="font-medium leading-9">
                  {fill ? (
                    <>
                      {before}
                      <input
                        value={answers[i] ?? ""}
                        onChange={(e) => {
                          const next = [...answers];
                          next[i] = e.target.value;
                          setAnswers(next);
                          setChecked(false);
                        }}
                        aria-label={`Từ còn thiếu câu ${i + 1}`}
                        autoCapitalize="off"
                        autoComplete="off"
                        spellCheck={false}
                        className={`mx-1 w-28 rounded-lg border-b-2 bg-slate-100 px-2 text-center ${
                          checked ? (isRight(i) ? "border-emerald-500 text-emerald-700" : "border-rose-500 text-rose-700") : "border-indigo-500"
                        }`}
                      />
                      {after}
                    </>
                  ) : (
                    line.en
                  )}
                </p>
                {checked && fill && !isRight(i) && <p className="text-sm font-semibold text-emerald-700">Đáp án: {line.blank}</p>}
                <p className="text-sm text-slate-500">{line.vi}</p>
              </div>
            </div>
          );
        })}
        {fill && (
          <>
            <Button
              variant="soft"
              className="w-full"
              disabled={!answers.some((a) => a?.trim())}
              onClick={() => {
                setChecked(true);
                if (!checked) {
                  addNotes(
                    song.lines.flatMap((l, i) =>
                      l.blank && answers[i]?.trim() && !isRight(i)
                        ? [{ tag: "listening" as const, prompt: `${song.title}: ${l.en.replace(l.blank, "_____")}`, wrong: answers[i], right: l.blank, say: l.en }]
                        : [],
                    ),
                  );
                  track({ quizzes: 1 });
                  markDone("listening");
                }
              }}
            >
              Kiểm tra
            </Button>
            {checked && (
              <p role="status" className="animate-pop text-center font-bold">
                Đúng {score}/{song.lines.length} {score === song.lines.length ? "🎉" : "💪"}
              </p>
            )}
          </>
        )}
        <a href={youtube(`${song.title} song`)} target="_blank" rel="noreferrer" className="block text-center text-sm font-semibold text-indigo-600 underline">
          Tìm giai điệu trên YouTube ↗
        </a>
      </Card>
      <VocabList item={song} />
      <ApplyButton title={song.title} items={recap(song)} />
    </>
  );
}

function ModernSongs() {
  return (
    <Card className="space-y-1">
      <h3 className="font-bold">Bài hiện đại nên nghe</h3>
      <p className="text-xs text-slate-500">Lời còn bản quyền nên app chỉ dẫn link tìm kiếm.</p>
      {MODERN_SONGS.map((s) => (
        <a key={s.title} href={youtube(`${s.title} ${s.artist} lyrics`)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm">
          <span className="w-8 rounded-full bg-slate-100 text-center text-xs font-bold text-slate-500">{s.level}</span>
          <span className="flex-1">
            <b>{s.title}</b> · {s.artist}
          </span>
          ↗
        </a>
      ))}
    </Card>
  );
}

function MiniView({ id, player }: { id: string; player: Player }) {
  const lesson = LESSONS.find((l) => l.id === id) ?? LESSONS[0];
  const [transcript, setTranscript] = useState(false);

  return (
    <>
      <Card className="space-y-3">
        <div>
          <h3 className="text-lg font-bold">{lesson.title}</h3>
          <p className="text-xs text-slate-500">{lesson.about} · nghe trước, xem lời sau</p>
        </div>
        <PlayAll player={player} lines={lesson.lines} />
        <Button variant="ghost" className="w-full" aria-expanded={transcript} onClick={() => setTranscript(!transcript)}>
          {transcript ? "Ẩn transcript" : "Hiện transcript song ngữ"}
        </Button>
        {transcript &&
          lesson.lines.map((line, i) => (
            <div key={line.en} className={`flex items-start gap-2 rounded-2xl p-2 ${player.playing === i ? "bg-indigo-50" : ""}`}>
              <PlayLine player={player} lines={lesson.lines} index={i} />
              <p className="text-sm">
                <b>{line.speaker}:</b> {line.en}
                <span className="block text-slate-500">{line.vi}</span>
              </p>
            </div>
          ))}
      </Card>
      <h3 className="font-bold">Nghe hiểu</h3>
      <QuizView
        questions={lesson.questions}
        onWrong={(i, picked) => {
          const q = lesson.questions[i];
          addNotes([
            { tag: "listening", prompt: `${lesson.title}: ${q.question}`, wrong: q.options[picked], right: q.options[q.answer], say: lesson.lines.map((l) => l.en).join(" ") },
          ]);
        }}
        onFinish={() => {
          track({ quizzes: 1 });
          markDone("listening");
        }}
      />
      <VocabList item={lesson} />
      <ApplyButton title={lesson.title} items={recap(lesson)} />
    </>
  );
}

function ShadowView({ id, player }: { id: string; player: Player }) {
  const lesson = LESSONS.find((l) => l.id === id) ?? LESSONS[0];
  const [index, setIndex] = useState(0);
  const tried = useRef(new Set<number>());
  const line = lesson.lines[index];

  return (
    <>
      <PronounceCard
        key={index}
        text={line.en}
        vi={line.vi}
        label={`Câu ${index + 1}/${lesson.lines.length}`}
        onListen={() => player.play(lesson.lines, index)}
        repeatLabel="2. Nhại lại"
        replayLabel="Nghe lại giọng mình"
        onAttempt={() => {
          tried.current.add(index);
          if (tried.current.size >= 3) markDone("shadowing");
        }}
      />
      <ul className="space-y-2">
        {lesson.lines.map((l, i) => (
          <li key={l.en}>
            <button
              type="button"
              aria-current={i === index}
              onClick={() => {
                player.stop();
                setIndex(i);
              }}
              className={`min-h-11 w-full rounded-2xl border-2 px-3 py-2 text-left text-sm ${i === index ? "border-brand bg-indigo-50" : "border-slate-200 bg-surface"}`}
            >
              {l.en}
            </button>
          </li>
        ))}
      </ul>
      <ApplyButton title={lesson.title} items={recap(lesson)} />
    </>
  );
}

export function ListeningModule() {
  const requested = useSearchParams().get("view");
  const [view, setView] = useState<View>(requested === "shadow" || requested === "mini" ? requested : "music");
  const [songId, setSongId] = useState(SONGS[0].id);
  const [lessonId, setLessonId] = useState(() => focusDay(getState())?.day.content.lesson ?? LESSONS[0].id);
  const [rate, setRate] = useState(() => {
    const saved = getState().settings.rate;
    return RATES.reduce((best, r) => (Math.abs(r - saved) < Math.abs(best - saved) ? r : best));
  });
  const [voice, setVoice] = useState<Voice>(() => getState().settings.voice);
  const player = usePlayer(rate, voice);

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    player.stop();
    setter(value);
  };

  return (
    <div className="space-y-3">
      <CopyPrompt prompt={() => LISTENING_PROMPT} />
      <Chips options={VIEWS} value={view} onChange={change(setView)} />
      <div className="flex flex-wrap items-center gap-2">
        <Chips options={RATES.map((v) => ({ value: v, label: `${v === 1 ? "1.0" : v}x` }))} value={rate} onChange={change(setRate)} />
        <Chips
          options={[
            { value: "en-US", label: "🇺🇸 US" },
            { value: "en-GB", label: "🇬🇧 UK" },
          ]}
          value={voice}
          onChange={change(setVoice)}
        />
      </div>
      {view === "music" ? (
        <>
          <TrackPicker items={SONGS} value={songId} onChange={change(setSongId)} />
          <SongView key={songId} id={songId} player={player} />
          <ModernSongs />
        </>
      ) : (
        <>
          <TrackPicker items={LESSONS} value={lessonId} onChange={change(setLessonId)} />
          {view === "mini" ? <MiniView key={lessonId} id={lessonId} player={player} /> : <ShadowView key={lessonId} id={lessonId} player={player} />}
        </>
      )}
    </div>
  );
}
