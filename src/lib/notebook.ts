/** The mistake notebook: every module drops its misses here. */
import type { AppState, LearnerSkill, Note, NoteTag } from "@/types";
import { dayKey } from "./date";
import { update } from "./storage";

export const NOTE_TAGS: Record<NoteTag, string> = { vocab: "Từ vựng", grammar: "Ngữ pháp", listening: "Nghe", speaking: "Đọc/Nói", test: "Test tuần" };

const LIMIT = 300;
const TAG_SKILL: Record<NoteTag, LearnerSkill> = {
  vocab: "vocab",
  grammar: "grammar",
  listening: "listening",
  speaking: "speaking",
  test: "reflex",
};

export type NoteDraft = Pick<Note, "tag" | "prompt" | "right"> & Partial<Pick<Note, "wrong" | "note" | "say">> & { key?: string };

/** The same mistake again moves to the top and counts up instead of duplicating. */
export function withNotes(state: AppState, drafts: NoteDraft[]): AppState {
  let notebook = state.notebook;
  let learnerProfile = state.learnerProfile;
  for (const { key, ...d } of drafts) {
    const id = `${d.tag}:${(key ?? `${d.prompt}|${d.right}`).toLowerCase()}`;
    const old = notebook.find((n) => n.id === id);
    const note: Note = { wrong: "", note: "", say: d.right, ...d, id, count: (old?.count ?? 0) + 1, date: dayKey() };
    notebook = [note, ...notebook.filter((n) => n.id !== id)];
    if (learnerProfile) {
      const skill = TAG_SKILL[d.tag];
      const previous = learnerProfile.skills[skill];
      const attempts = previous.attempts + 1;
      const consecutiveErrors = previous.consecutiveErrors + 1;
      learnerProfile = {
        ...learnerProfile,
        skills: {
          ...learnerProfile.skills,
          [skill]: { ...previous, attempts, consecutiveErrors, score: Math.round((previous.correct / attempts) * 100) },
        },
        gaps: learnerProfile.gaps.includes(d.prompt) ? learnerProfile.gaps : [d.prompt, ...learnerProfile.gaps].slice(0, 30),
      };
    }
  }
  return { ...state, notebook: notebook.slice(0, LIMIT), learnerProfile };
}

export const addNotes = (drafts: NoteDraft[]) => {
  if (drafts.length) update((s) => withNotes(s, drafts));
};

export const resolveNote = (id: string) => update((s) => ({ ...s, notebook: s.notebook.filter((n) => n.id !== id) }));
