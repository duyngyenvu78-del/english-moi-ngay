export interface GrammarCard {
  group: string;
  title: string;
  pattern: string;
  example: string;
  vi: string;
  tip: string;
  mistake: [wrong: string, right: string];
  style: [robotic: string, natural: string];
}

export const GRAMMAR: GrammarCard[] = [
  { group: "Xin phép & nhờ vả", title: "Xin phép lịch sự", pattern: "Can I / Could I + V…?", example: "Could I get a glass of water?", vi: "Cho tôi xin ly nước được không?", tip: "Could mềm hơn Can. Gọi món: “Can I get…”.", mistake: ["Can I to sit here?", "Can I sit here?"], style: ["Give me a coffee.", "Can I get a coffee, please?"] },
  { group: "Xin phép & nhờ vả", title: "Nhờ người khác", pattern: "Would you mind + V-ing?", example: "Would you mind closing the door?", vi: "Phiền bạn đóng cửa giúp nhé?", tip: "Đồng ý thì đáp “Not at all” (không phiền), đừng đáp “Yes”.", mistake: ["Would you mind to help me?", "Would you mind helping me?"], style: ["Please help me.", "Would you mind giving me a hand?"] },
  { group: "Ý muốn & kế hoạch", title: "Muốn (lịch sự)", pattern: "I'd like to + V / I'd love to + V", example: "I'd like to book a table.", vi: "Tôi muốn đặt bàn.", tip: "I'd = I would. Đọc gọn thành /aɪd/.", mistake: ["I'd like booking a room.", "I'd like to book a room."], style: ["I want to ask.", "I'd like to ask something."] },
  { group: "Ý muốn & kế hoạch", title: "Dự định đã quyết", pattern: "I'm going to / I'm gonna + V", example: "I'm gonna study tonight.", vi: "Tối nay tôi sẽ học.", tip: "Quyết từ trước: be going to. Quyết ngay lúc nói: I'll.", mistake: ["I going to sleep.", "I'm going to sleep."], style: ["I will go to eat now.", "I'm gonna grab some food."] },
  { group: "Ý muốn & kế hoạch", title: "Lịch đã hẹn", pattern: "I'm + V-ing + thời gian tương lai", example: "I'm meeting Lan at six.", vi: "6 giờ tôi gặp Lan.", tip: "Có hẹn chắc chắn thì dùng hiện tại tiếp diễn.", mistake: ["I meet her tomorrow.", "I'm meeting her tomorrow."], style: ["I will have a meeting with him.", "I'm seeing him later."] },
  { group: "Kể trải nghiệm", title: "Đã từng chưa", pattern: "Have you ever + V3?", example: "Have you ever tried pho?", vi: "Bạn ăn phở bao giờ chưa?", tip: "Hỏi trải nghiệm dùng have; kể chi tiết thì chuyển sang quá khứ đơn.", mistake: ["I have gone there last year.", "I went there last year."], style: ["Did you go to Japan in your life?", "Have you ever been to Japan?"] },
  { group: "Kể trải nghiệm", title: "Đã từng thường làm", pattern: "I used to + V", example: "I used to play football.", vi: "Trước đây tôi hay đá bóng.", tip: "used to + V (từng làm) ≠ be used to + V-ing (đã quen).", mistake: ["I use to smoke.", "I used to smoke."], style: ["In the past, I usually swam.", "I used to swim a lot."] },
  { group: "Kể trải nghiệm", title: "Làm được bao lâu", pattern: "I've been + V-ing + for / since", example: "I've been learning English for two years.", vi: "Tôi học tiếng Anh được 2 năm.", tip: "for + khoảng thời gian; since + mốc thời gian.", mistake: ["I learn English since 2020.", "I've been learning English since 2020."], style: ["I started two years ago and now I still learn.", "I've been at it for two years."] },
  { group: "Ý kiến", title: "Nêu quan điểm nhẹ", pattern: "I feel like… / I'd say…", example: "I feel like it's too early.", vi: "Tôi thấy là còn sớm quá.", tip: "Nghe mềm hơn “I think”, người bản xứ dùng rất nhiều.", mistake: ["In my opinion, I think…", "In my opinion, … / I think…"], style: ["According to me, it is good.", "I'd say it's pretty good."] },
  { group: "Ý kiến", title: "Đồng ý / phản đối khéo", pattern: "That's true, but… / I see your point, but…", example: "I see your point, but it's risky.", vi: "Tôi hiểu ý bạn, nhưng hơi rủi ro.", tip: "Công nhận trước, phản biện sau.", mistake: ["I am agree.", "I agree."], style: ["You are wrong.", "I'm not so sure about that."] },
  { group: "Gợi ý & khuyên", title: "Rủ rê", pattern: "How about + V-ing? / Why don't we + V?", example: "How about getting pizza?", vi: "Ăn pizza thì sao?", tip: "Sau How about là V-ing hoặc danh từ.", mistake: ["How about go out?", "How about going out?"], style: ["I suggest that we go to eat.", "Why don't we grab dinner?"] },
  { group: "Gợi ý & khuyên", title: "Khuyên bảo", pattern: "You might want to + V", example: "You might want to check that again.", vi: "Bạn nên kiểm tra lại thì hơn.", tip: "Nhẹ hơn “You should”, rất hợp môi trường công sở.", mistake: ["You should to rest.", "You should rest."], style: ["You must see a doctor.", "You might want to see a doctor."] },
  { group: "Điều kiện", title: "Giả sử", pattern: "If I were you, I'd + V", example: "If I were you, I'd take the job.", vi: "Nếu là bạn, tôi nhận việc.", tip: "Dùng “were” cho mọi ngôi trong mẫu khuyên này.", mistake: ["If I will have time, I'll call.", "If I have time, I'll call."], style: ["In your case, my advice is to accept.", "If I were you, I'd say yes."] },
  { group: "Hỏi đáp nhanh", title: "Hỏi gián tiếp cho lịch sự", pattern: "Do you know where + S + V?", example: "Do you know where the station is?", vi: "Bạn biết nhà ga ở đâu không?", tip: "Trong câu hỏi gián tiếp, không đảo động từ.", mistake: ["Do you know where is it?", "Do you know where it is?"], style: ["Where is the toilet?", "Excuse me, could you tell me where the restroom is?"] },
];
