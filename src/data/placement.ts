import type { Level } from "@/types";

export type PlacementSkill = "vocab" | "grammar" | "listening";

export interface PlacementQuestion {
  skill: PlacementSkill;
  level: Level;
  prompt: string;
  /** Read aloud by the browser for listening questions. */
  say?: string;
  options: string[];
  /** Index of the right option as written here; options are shuffled on screen. */
  answer: number;
}

export const PLACEMENT: PlacementQuestion[] = [
  { skill: "vocab", level: "A1", prompt: "I'm so _____. I haven't eaten since morning.", options: ["hungry", "angry", "tired", "busy"], answer: 0 },
  { skill: "grammar", level: "A1", prompt: "She _____ to work by bus every day.", options: ["goes", "go", "going", "is go"], answer: 0 },
  { skill: "listening", level: "A1", prompt: "Người nói muốn gì?", say: "Can I have a glass of water, please?", options: ["Một ly nước", "Một ly cà phê", "Cái cửa sổ mở ra", "Hóa đơn"], answer: 0 },
  { skill: "vocab", level: "A2", prompt: "The hotel was too _____, so we found a cheaper one.", options: ["expensive", "quiet", "comfortable", "empty"], answer: 0 },
  { skill: "grammar", level: "B1", prompt: "I _____ here since 2021.", options: ["have lived", "live", "am living", "lived"], answer: 0 },
  { skill: "listening", level: "B1", prompt: "Cuộc họp thế nào?", say: "Sorry, something came up, so we'll have to push the meeting back to Friday.", options: ["Dời sang thứ Sáu", "Hủy hẳn", "Dời lên sớm hơn thứ Sáu", "Vẫn giữ giờ cũ"], answer: 0 },
  { skill: "vocab", level: "B2", prompt: "We can't _____ the deadline any longer; the client needs it today.", options: ["put off", "put up with", "put out", "put across"], answer: 0 },
  { skill: "grammar", level: "B2", prompt: "If I _____ about the traffic, I would have left earlier.", options: ["had known", "knew", "would know", "have known"], answer: 0 },
  { skill: "listening", level: "C1", prompt: "Người nói nghĩ gì về đề xuất?", say: "I wouldn't say I'm entirely sold on the proposal, but it's certainly not something I'd dismiss out of hand.", options: ["Còn do dự nhưng vẫn để ngỏ", "Hoàn toàn ủng hộ", "Bác bỏ ngay", "Chưa hề đọc"], answer: 0 },
  { skill: "vocab", level: "C2", prompt: "Her explanation was so _____ that even the critics could find no flaw in it.", options: ["cogent", "convoluted", "tentative", "cursory"], answer: 0 },
];
