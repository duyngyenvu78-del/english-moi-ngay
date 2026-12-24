/** The mistake notebook: every module drops its misses here. */
import type { AppState, Note, NoteTag } from "@/types";
import { dayKey } from "./date";
import { update } from "./storage";

export const NOTE_TAGS: Record<NoteTag, string> = { vocab: "Từ vựng", grammar: "Ngữ pháp", listening: "Nghe", speaking: "Đọc/Nói", test: "Test tuần" };

const LIMIT = 300;

export type NoteDraft = Pick<Note, "tag" | "prompt" | "right"> & Partial<Pick<Note, "wrong" | "note" | "say">> & { key?: string };

/** The same mistake again moves to the top and counts up instead of duplicating. */
export function withNotes(state: AppState, drafts: NoteDraft[]): AppState {
  let notebook = state.notebook;
  for (const { key, ...d } of drafts) {
    const id = `${d.tag}:${(key ?? `${d.prompt}|${d.right}`).toLowerCase()}`;
    const old = notebook.find((n) => n.id === id);
    const note: Note = { wrong: "", note: "", say: d.right, ...d, id, count: (old?.count ?? 0) + 1, date: dayKey() };
    notebook = [note, ...notebook.filter((n) => n.id !== id)];
  }
  return { ...state, notebook: notebook.slice(0, LIMIT) };
}

export const addNotes = (drafts: NoteDraft[]) => {
  if (drafts.length) update((s) => withNotes(s, drafts));
};

export const resolveNote = (id: string) => update((s) => ({ ...s, notebook: s.notebook.filter((n) => n.id !== id) }));
