export interface Turn {
  say: string;
  vi: string;
  easy: [text: string, vi: string];
  natural: [text: string, vi: string];
}

export interface Scenario {
  id: string;
  title: string;
  emoji: string;
  role: string;
  turns: Turn[];
  /** word | IPA | nghĩa | example: used by the demo engine to explain words and build quizzes. */
  glossary: string[];
}

const t = (say: string, vi: string, e: string, ev: string, n: string, nv: string): Turn => ({
  say,
  vi,
  easy: [e, ev],
  natural: [n, nv],
});

export const SCENARIOS: Scenario[] = [
  {
    id: "free",
    title: "Trò chuyện tự do",
    emoji: "💬",
    role: "a friendly English conversation partner chatting about anything the learner likes",
    turns: [
      t("Hi there! I'm your English buddy. How's your day going so far?", "Chào bạn! Hôm nay của bạn thế nào?", "My day is good, thank you.", "Ngày của tôi ổn, cảm ơn.", "Pretty good, thanks! Just a bit busy.", "Khá ổn! Chỉ hơi bận."),
      t("Nice! What do you usually do to unwind after a long day?", "Bạn thường làm gì để thư giãn?", "I listen to music.", "Tôi nghe nhạc.", "I usually just chill and watch something.", "Tôi thường nằm thư giãn xem gì đó."),
      t("That sounds relaxing. Have you watched anything good lately?", "Dạo này bạn xem gì hay không?", "Yes, I watched a funny movie.", "Có, tôi xem một phim hài.", "Actually, I've been binging a comedy series.", "Thật ra tôi đang cày một phim hài."),
      t("Oh, what's it about? I'd love a recommendation.", "Nó nói về gì? Gợi ý cho mình đi.", "It is about a group of friends.", "Về một nhóm bạn.", "It's about some friends figuring out their lives. You'd love it.", "Về mấy người bạn loay hoay với đời. Bạn sẽ thích."),
      t("I'll check it out! So, any plans for the weekend?", "Cuối tuần bạn có kế hoạch gì?", "I will visit my family.", "Tôi sẽ về thăm gia đình.", "I'm thinking of hanging out with some friends.", "Tôi tính đi chơi với bạn."),
    ],
    glossary: ["unwind|/ˌʌnˈwaɪnd/|thư giãn|I read to unwind.", "lately|/ˈleɪtli/|gần đây|I've been busy lately.", "recommendation|/ˌrekəmenˈdeɪʃən/|lời gợi ý|Any recommendation?", "relaxing|/rɪˈlæksɪŋ/|thư thái|The beach is relaxing.", "check it out|/tʃek ɪt aʊt/|xem thử|You should check it out."],
  },
  {
    id: "food",
    title: "Gọi món",
    emoji: "🍜",
    role: "a waiter at a casual restaurant; the learner is the customer",
    turns: [
      t("Hi, welcome in! Can I get you something to drink first?", "Chào quý khách! Dùng đồ uống trước không ạ?", "A glass of water, please.", "Cho tôi ly nước.", "Could I get an iced tea, please?", "Cho tôi xin trà đá được không?"),
      t("Sure thing. Are you ready to order, or do you need a few more minutes?", "Quý khách gọi món luôn chứ?", "I need more time, please.", "Cho tôi thêm chút thời gian.", "Could I have a couple more minutes? What do you recommend?", "Cho tôi vài phút nữa. Bạn gợi ý gì?"),
      t("Our grilled chicken is really popular. It comes with a side of fries or salad.", "Gà nướng rất được chuộng, kèm khoai hoặc salad.", "I want the chicken with salad.", "Tôi muốn gà với salad.", "I'll go with the chicken and a side salad, please.", "Cho tôi gà kèm salad nhé."),
      t("Great choice. Any allergies I should know about?", "Quý khách có dị ứng gì không?", "No, I don't.", "Không.", "Nope, I'm good. Thanks for asking.", "Không đâu, cảm ơn đã hỏi."),
      t("Perfect. How was everything? Would you like any dessert?", "Món ăn thế nào? Dùng tráng miệng không?", "It was good. No dessert, thank you.", "Ngon. Không dùng tráng miệng.", "It was delicious, but I'm stuffed. Just the check, please.", "Ngon lắm nhưng tôi no rồi. Cho xin hóa đơn."),
    ],
    glossary: ["order|/ˈɔːrdər/|gọi món|Are you ready to order?", "recommend|/ˌrekəˈmend/|gợi ý|What do you recommend?", "allergies|/ˈælərdʒiz/|dị ứng|I have no allergies.", "dessert|/dɪˈzɜːrt/|món tráng miệng|Ice cream for dessert.", "grilled|/ɡrɪld/|nướng|grilled chicken", "side|/saɪd/|món ăn kèm|a side of fries"],
  },
  {
    id: "directions",
    title: "Hỏi đường",
    emoji: "🗺️",
    role: "a helpful local on the street; the learner is a visitor asking for directions",
    turns: [
      t("Hey, you look a little lost. Can I help you find something?", "Trông bạn hơi lạc. Cần giúp không?", "Where is the train station?", "Nhà ga ở đâu?", "Yes, please! How do I get to the train station?", "Vâng! Đi đến ga thế nào ạ?"),
      t("Sure! Go straight for two blocks, then turn left at the pharmacy.", "Đi thẳng hai dãy phố rồi rẽ trái ở hiệu thuốc.", "Turn left at the pharmacy?", "Rẽ trái ở hiệu thuốc?", "So two blocks straight, then a left at the pharmacy, right?", "Tức là thẳng hai dãy rồi rẽ trái, đúng không?"),
      t("Exactly. You can't miss it. It's right across from a big park.", "Đúng rồi. Đối diện công viên lớn, dễ thấy lắm.", "Is it far?", "Có xa không?", "Is it within walking distance?", "Đi bộ tới được không?"),
      t("It's about a ten-minute walk. Or you could hop on bus number five.", "Đi bộ khoảng 10 phút, hoặc bắt xe buýt số 5.", "I will walk.", "Tôi sẽ đi bộ.", "I think I'll walk. I could use the fresh air.", "Chắc tôi đi bộ cho thoáng."),
      t("Good call. Is there anything else you're looking for around here?", "Hay đấy. Bạn còn tìm gì nữa không?", "No, thank you very much.", "Không, cảm ơn nhiều.", "That's all. Thanks a lot, you've been really helpful!", "Vậy thôi. Cảm ơn bạn nhiều!"),
    ],
    glossary: ["lost|/lɔːst/|bị lạc|I'm lost.", "block|/blɑːk/|dãy phố|two blocks away", "pharmacy|/ˈfɑːrməsi/|hiệu thuốc|next to the pharmacy", "across from|/əˈkrɔːs frʌm/|đối diện|across from the park", "hop on|/hɑːp ɑːn/|nhảy lên (xe)|Hop on the bus.", "straight|/streɪt/|thẳng|Go straight."],
  },
  {
    id: "meet",
    title: "Làm quen",
    emoji: "🤝",
    role: "a sociable person at a party who is meeting the learner for the first time",
    turns: [
      t("Hey! I don't think we've met. I'm Alex.", "Hình như mình chưa gặp. Mình là Alex.", "Hello, my name is Minh.", "Chào, tôi tên Minh.", "Hi Alex, I'm Minh. Nice to meet you!", "Chào Alex, mình là Minh. Rất vui được gặp!"),
      t("Great to meet you! So, how do you know the host?", "Bạn quen chủ tiệc thế nào?", "We work together.", "Bọn mình làm cùng.", "We go way back. We went to school together.", "Quen lâu rồi, học chung trường."),
      t("Oh, cool. And what do you do for work?", "Bạn làm nghề gì?", "I am a student.", "Tôi là sinh viên.", "I work in tech, mostly building apps.", "Mình làm công nghệ, chủ yếu làm app."),
      t("That's interesting! What do you enjoy doing in your free time?", "Lúc rảnh bạn thích làm gì?", "I like playing football.", "Tôi thích đá bóng.", "I'm really into cooking these days.", "Dạo này mình mê nấu ăn."),
      t("Nice! We should hang out sometime. Want to swap numbers?", "Hôm nào đi chơi nhé. Trao đổi số không?", "Yes, here is my number.", "Được, số mình đây.", "Sounds great! Here, put your number in.", "Hay đó! Bạn lưu số vào đây."),
    ],
    glossary: ["host|/hoʊst/|chủ tiệc|Thank the host.", "hang out|/hæŋ aʊt/|đi chơi|Let's hang out.", "swap|/swɑːp/|trao đổi|swap numbers", "free time|/friː taɪm/|thời gian rảnh|in my free time", "sometime|/ˈsʌmtaɪm/|hôm nào đó|Call me sometime."],
  },
  {
    id: "interview",
    title: "Phỏng vấn",
    emoji: "💼",
    role: "a polite but probing job interviewer; the learner is the candidate",
    turns: [
      t("Thanks for coming in today. Could you tell me a little about yourself?", "Bạn giới thiệu đôi chút về mình nhé?", "I am a developer. I like my job.", "Tôi là lập trình viên, tôi yêu nghề.", "Sure. I'm a developer with three years of experience in web apps.", "Vâng. Tôi làm web được ba năm."),
      t("Great. What would you say is your biggest strength?", "Điểm mạnh lớn nhất của bạn?", "I work hard.", "Tôi chăm chỉ.", "I'd say I'm good at breaking big problems into small steps.", "Tôi giỏi chia việc lớn thành bước nhỏ."),
      t("Can you tell me about a challenge you faced and how you handled it?", "Kể một thử thách bạn đã vượt qua?", "A project was late. I worked more.", "Dự án trễ, tôi làm thêm.", "We were behind on a deadline, so I re-prioritized the features with the team.", "Trễ hạn nên tôi cùng nhóm xếp lại ưu tiên."),
      t("Why are you interested in this position?", "Vì sao bạn muốn vị trí này?", "I like your company.", "Tôi thích công ty.", "Your product solves a real problem, and I'd love to contribute.", "Sản phẩm giải quyết vấn đề thật, tôi muốn góp sức."),
      t("Good answer. Do you have any questions for us?", "Bạn có câu hỏi nào không?", "What time do you start work?", "Mấy giờ bắt đầu làm?", "What does success look like in the first six months?", "Sáu tháng đầu thế nào là thành công?"),
    ],
    glossary: ["strength|/streŋθ/|điểm mạnh|My strength is focus.", "challenge|/ˈtʃælɪndʒ/|thử thách|a big challenge", "handle|/ˈhændəl/|xử lý|I can handle it.", "position|/pəˈzɪʃən/|vị trí|apply for a position", "experience|/ɪkˈspɪriəns/|kinh nghiệm|work experience", "contribute|/kənˈtrɪbjuːt/|đóng góp|contribute to the team"],
  },
  {
    id: "work",
    title: "Công việc & học tập",
    emoji: "📚",
    role: "a teammate discussing work or study progress with the learner",
    turns: [
      t("Morning! Got a minute to sync? How's your task coming along?", "Trao đổi chút nhé? Việc của bạn tới đâu rồi?", "It is almost finished.", "Sắp xong rồi.", "It's coming along. I'm about eighty percent done.", "Ổn, xong khoảng 80% rồi."),
      t("Nice progress. Is anything blocking you?", "Tiến độ tốt. Có vướng gì không?", "I have a problem with testing.", "Tôi gặp lỗi khi kiểm thử.", "Actually, I'm a bit stuck on testing. Could you take a look?", "Mình kẹt chỗ kiểm thử, xem giúp được không?"),
      t("Sure, happy to help. When do you think you can wrap it up?", "Khi nào bạn xong được?", "Maybe Friday.", "Có lẽ thứ Sáu.", "I should be able to wrap it up by Friday.", "Chắc thứ Sáu là xong."),
      t("Sounds good. Should we update the others at the meeting?", "Mình báo mọi người ở cuộc họp nhé?", "Yes, I will tell them.", "Được, tôi sẽ báo.", "Sure, I'll give a quick update then.", "Ừ, mình sẽ cập nhật nhanh lúc đó."),
      t("Great. Anything else you'd like to discuss?", "Còn gì cần bàn không?", "No, that is all.", "Không, hết rồi.", "I think we're good. Thanks for checking in!", "Vậy ổn rồi. Cảm ơn đã hỏi thăm!"),
    ],
    glossary: ["sync|/sɪŋk/|trao đổi nhanh|Let's sync at ten.", "coming along|/ˈkʌmɪŋ əˈlɔːŋ/|đang tiến triển|It's coming along.", "blocking|/ˈblɑːkɪŋ/|gây vướng|What's blocking you?", "wrap it up|/ræp ɪt ʌp/|hoàn tất|Let's wrap it up.", "progress|/ˈprɑːɡres/|tiến độ|good progress", "discuss|/dɪˈskʌs/|bàn bạc|discuss the plan"],
  },
];
