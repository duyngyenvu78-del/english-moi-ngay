import { TOPICS, type Level, type Topic } from "@/types";

export function vocabPrompt(level: Level, topic: Topic, count: number, existing: string[]): string {
  return `You are an English vocabulary coach for Vietnamese learners.
Generate ${count} NEW English words or phrases. CEFR level: ${level}. Topic: ${TOPICS[topic]}.
Do NOT include any of these: ${existing.join(", ") || "(none)"}.
Return ONLY JSON: {"words":[{"word":"","ipa":"/…/","meaning":"nghĩa tiếng Việt","context":"ngữ cảnh dùng (tiếng Việt)","example":"English sentence","exampleVi":"","synonyms":[""],"tip":"mẹo nhớ (tiếng Việt)"}]}`;
}

export const GRAMMAR_PROMPT = `Bạn là gia sư tiếng Anh giao tiếp. Đừng giảng lý thuyết hàn lâm.
Hãy đưa cho mình 5 thẻ cấu trúc nói thực tế, mỗi thẻ gồm: công thức, ví dụ, mẹo chia nhanh, lỗi người Việt hay mắc, và so sánh cách nói máy móc với cách nói tự nhiên. Sau đó hỏi mình từng câu để luyện.`;

export const PRONUNCIATION_PROMPT = `Bạn là huấn luyện viên phát âm tiếng Anh cho người Việt.
Hãy chọn 3 cặp âm dễ nhầm và 3 quy tắc nối âm, giải thích bằng tiếng Việt kèm ví dụ phiên âm, rồi cho mình một đoạn 5 câu để luyện đọc.`;

export const DIALOGUE_PROMPT = `Bạn là người bản xứ đang dạy mình hội thoại đời thực.
Hãy đưa 10 câu người bản xứ dùng hằng ngày (có từ đệm, từ nối), ghi rõ sắc thái lịch sự/thân mật và cách đáp lại tự nhiên. Sau đó đóng vai để mình luyện đáp.`;

export const tutorPrompt = (role: string) => `Act as ${role}. I'm a Vietnamese learner of English.
Stay in character, keep replies to 1-3 short sentences and ask one question at a time.
After each of my messages also give: (1) a corrected version, (2) a short explanation in Vietnamese, (3) a more natural native version.`;

export const PLAN_PROMPT = `Hãy lập cho mình kế hoạch đắm chìm tiếng Anh 30 ngày, mỗi ngày gồm: phim/show, YouTube, podcast, shadowing và ôn tập; cuối mỗi tuần có bài tự kiểm tra. Hỏi trước trình độ, sở thích và số phút mỗi ngày của mình.`;

export const LISTENING_PROMPT = `Bạn là giáo viên luyện nghe tiếng Anh. Hỏi trình độ và chủ đề mình thích, rồi viết một đoạn hội thoại ngắn (6 câu) tự nhiên, sau đó ra 3 câu trắc nghiệm nghe hiểu. Chỉ đưa bản dịch tiếng Việt sau khi mình trả lời xong.`;
