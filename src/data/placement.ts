import type { LearnerSkill, Level } from "@/types";

export type PlacementSkill = LearnerSkill;

export interface PlacementQuestion {
  skill: PlacementSkill;
  topic: string;
  level: Level;
  prompt: string;
  /** Read aloud by the browser for listening questions. */
  say?: string;
  options: string[];
  /** Index of the right option as written here; options are shuffled on screen. */
  answer: number;
}

export const PLACEMENT: PlacementQuestion[] = [
  { skill: "vocab", topic: "Từ vựng: cảm xúc và nhu cầu", level: "A1", prompt: "I'm so _____. I haven't eaten since morning.", options: ["hungry", "angry", "tired", "busy"], answer: 0 },
  { skill: "vocab", topic: "Từ vựng: mua sắm", level: "A2", prompt: "The hotel was too _____, so we found a cheaper one.", options: ["expensive", "quiet", "comfortable", "empty"], answer: 0 },
  { skill: "grammar", topic: "Ngữ pháp: hiện tại đơn", level: "A1", prompt: "She _____ to work by bus every day.", options: ["goes", "go", "going", "is go"], answer: 0 },
  { skill: "grammar", topic: "Ngữ pháp: hiện tại hoàn thành", level: "B1", prompt: "I _____ here since 2021.", options: ["have lived", "live", "am living", "lived"], answer: 0 },
  { skill: "listening", topic: "Nghe: yêu cầu đơn giản", level: "A1", prompt: "Người nói muốn gì?", say: "Can I have a glass of water, please?", options: ["Một ly nước", "Một ly cà phê", "Mở cửa sổ", "Hóa đơn"], answer: 0 },
  { skill: "listening", topic: "Nghe: nắm ý chính", level: "B1", prompt: "Cuộc họp được dời đến khi nào?", say: "Sorry, something came up, so we'll have to push the meeting back to Friday.", options: ["Thứ Sáu", "Bị hủy", "Sớm hơn", "Vẫn giờ cũ"], answer: 0 },
  { skill: "speaking", topic: "Nói: giới thiệu bản thân", level: "A1", prompt: "Bạn muốn nói “Tên tôi là Lan”. Câu nào đúng?", options: ["My name is Lan.", "I name Lan.", "I am name Lan.", "Me name Lan."], answer: 0 },
  { skill: "speaking", topic: "Nói: diễn đạt nhu cầu", level: "A2", prompt: "Ở quán cà phê, câu nào lịch sự và tự nhiên nhất?", options: ["Could I have a coffee, please?", "I coffee want.", "Give coffee me.", "I am want coffee."], answer: 0 },
  { skill: "reflex", topic: "Phản xạ: chào hỏi", level: "A1", prompt: "Someone says “How are you?” Bạn đáp lại thế nào?", options: ["I'm fine, thanks. And you?", "I am 20 years.", "Yes, I do.", "At home."], answer: 0 },
  { skill: "reflex", topic: "Phản xạ: hỏi đường", level: "A2", prompt: "Bạn muốn hỏi nhà ga ở đâu. Chọn câu đúng.", options: ["Where is the station?", "Where the station is?", "What station?", "Station where?"], answer: 0 },
];
