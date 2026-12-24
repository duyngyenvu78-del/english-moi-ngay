import type { Level } from "@/types";

export interface ListeningWord {
  word: string;
  ipa: string;
  meaning: string;
  example: string;
}

export interface Line {
  speaker?: string;
  en: string;
  vi: string;
  /** Lyrics only: the word hidden in fill-in-the-blank mode. */
  blank?: string;
}

export interface Track {
  id: string;
  level: Level;
  title: string;
  about: string;
  lines: Line[];
  vocab: ListeningWord[];
}

export interface Song extends Track {
  credit: string;
}

export interface Lesson extends Track {
  kind: "dialogue" | "podcast";
  questions: { question: string; options: string[]; answer: number }[];
}

/** Lyrics are public domain (traditional or published before 1929). Do not paste copyrighted lyrics here. */
export const SONGS: Song[] = [
  {
    id: "twinkle",
    level: "A1",
    title: "Twinkle, Twinkle, Little Star",
    credit: "Lời thơ Jane Taylor (1806)",
    about: "Ngôi sao nhỏ lấp lánh trên trời cao. Câu ngắn, vần rõ, hợp để bắt đầu.",
    lines: [
      { en: "Twinkle, twinkle, little star,", vi: "Lấp lánh, lấp lánh, ngôi sao nhỏ,", blank: "star" },
      { en: "How I wonder what you are!", vi: "Ta tự hỏi bạn là gì!", blank: "wonder" },
      { en: "Up above the world so high,", vi: "Trên cao tít phía trên thế giới,", blank: "world" },
      { en: "Like a diamond in the sky.", vi: "Như viên kim cương trên bầu trời.", blank: "sky" },
    ],
    vocab: [
      { word: "wonder", ipa: "/ˈwʌndər/", meaning: "tự hỏi, thắc mắc", example: "I wonder where she is." },
      { word: "diamond", ipa: "/ˈdaɪəmənd/", meaning: "kim cương", example: "a diamond ring" },
      { word: "above", ipa: "/əˈbʌv/", meaning: "phía trên", example: "The bird flew above us." },
    ],
  },
  {
    id: "row",
    level: "A1",
    title: "Row, Row, Row Your Boat",
    credit: "Đồng dao Mỹ (thế kỷ 19)",
    about: "Cứ nhẹ nhàng chèo thuyền xuôi dòng: đời như một giấc mơ.",
    lines: [
      { en: "Row, row, row your boat,", vi: "Chèo, chèo, chèo thuyền của bạn,", blank: "boat" },
      { en: "Gently down the stream.", vi: "Nhẹ nhàng xuôi theo dòng suối.", blank: "stream" },
      { en: "Merrily, merrily, merrily, merrily,", vi: "Vui vẻ, vui vẻ, vui vẻ, vui vẻ,", blank: "merrily" },
      { en: "Life is but a dream.", vi: "Đời chỉ là một giấc mơ.", blank: "dream" },
    ],
    vocab: [
      { word: "gently", ipa: "/ˈdʒentli/", meaning: "nhẹ nhàng", example: "Close the door gently." },
      { word: "stream", ipa: "/striːm/", meaning: "dòng suối", example: "a mountain stream" },
      { word: "merrily", ipa: "/ˈmerəli/", meaning: "vui vẻ", example: "They sang merrily." },
    ],
  },
  {
    id: "bonnie",
    level: "A2",
    title: "My Bonnie Lies over the Ocean",
    credit: "Dân ca Scotland",
    about: "Nhớ người thương đang ở bên kia đại dương.",
    lines: [
      { en: "My Bonnie lies over the ocean,", vi: "Người thương của tôi ở bên kia đại dương,", blank: "ocean" },
      { en: "My Bonnie lies over the sea,", vi: "Người thương của tôi ở bên kia biển cả,", blank: "sea" },
      { en: "My Bonnie lies over the ocean,", vi: "Người thương của tôi ở bên kia đại dương,", blank: "over" },
      { en: "Oh bring back my Bonnie to me.", vi: "Ôi hãy đưa người ấy về với tôi.", blank: "bring" },
    ],
    vocab: [
      { word: "ocean", ipa: "/ˈoʊʃən/", meaning: "đại dương", example: "swim in the ocean" },
      { word: "bring back", ipa: "/brɪŋ bæk/", meaning: "mang trở lại", example: "This song brings back memories." },
    ],
  },
  {
    id: "range",
    level: "B1",
    title: "Home on the Range",
    credit: "Dân ca miền Tây nước Mỹ (thập niên 1870)",
    about: "Mơ về mái nhà giữa thảo nguyên rộng và bầu trời trong.",
    lines: [
      { en: "Oh, give me a home where the buffalo roam,", vi: "Cho tôi mái nhà nơi bò rừng rong ruổi,", blank: "roam" },
      { en: "Where the deer and the antelope play,", vi: "Nơi hươu và linh dương nô đùa,", blank: "deer" },
      { en: "Where seldom is heard a discouraging word,", vi: "Nơi hiếm khi nghe lời nản lòng,", blank: "seldom" },
      { en: "And the skies are not cloudy all day.", vi: "Và trời không u ám suốt cả ngày.", blank: "cloudy" },
    ],
    vocab: [
      { word: "roam", ipa: "/roʊm/", meaning: "rong ruổi, lang thang", example: "We roamed around the old town." },
      { word: "seldom", ipa: "/ˈseldəm/", meaning: "hiếm khi", example: "I seldom eat fast food." },
      { word: "discouraging", ipa: "/dɪˈskɜːrɪdʒɪŋ/", meaning: "làm nản lòng", example: "The results were discouraging." },
    ],
  },
  {
    id: "grace",
    level: "B2",
    title: "Amazing Grace",
    credit: "Thánh ca của John Newton (1779)",
    about: "Lòng biết ơn khi tìm lại được mình sau những lạc lối.",
    lines: [
      { en: "Amazing grace! How sweet the sound", vi: "Ân điển diệu kỳ! Âm thanh ngọt ngào biết bao", blank: "sound" },
      { en: "That saved a wretch like me!", vi: "Đã cứu một kẻ khốn khổ như tôi!", blank: "saved" },
      { en: "I once was lost, but now am found;", vi: "Tôi từng lạc lối, nay được tìm thấy;", blank: "lost" },
      { en: "Was blind, but now I see.", vi: "Từng mù lòa, nay tôi đã thấy.", blank: "blind" },
    ],
    vocab: [
      { word: "grace", ipa: "/ɡreɪs/", meaning: "ân điển; sự duyên dáng", example: "She moves with grace." },
      { word: "wretch", ipa: "/retʃ/", meaning: "kẻ khốn khổ", example: "The poor wretch had nowhere to go." },
    ],
  },
  {
    id: "scarborough",
    level: "B2",
    title: "Scarborough Fair",
    credit: "Dân ca Anh",
    about: "Lời nhắn gửi người yêu cũ qua một khách đi hội chợ.",
    lines: [
      { en: "Are you going to Scarborough Fair?", vi: "Bạn có đi hội chợ Scarborough không?", blank: "going" },
      { en: "Parsley, sage, rosemary, and thyme.", vi: "Mùi tây, xô thơm, hương thảo, cỏ xạ hương.", blank: "sage" },
      { en: "Remember me to one who lives there,", vi: "Gửi lời hỏi thăm tới người sống ở đó,", blank: "Remember" },
      { en: "For once she was a true love of mine.", vi: "Vì người ấy từng là tình yêu đích thực của tôi.", blank: "true" },
    ],
    vocab: [
      { word: "fair", ipa: "/fer/", meaning: "hội chợ", example: "a book fair" },
      { word: "remember me to", ipa: "/rɪˈmembər mi tu/", meaning: "gửi lời hỏi thăm (cổ)", example: "Remember me to your parents." },
    ],
  },
  {
    id: "danny",
    level: "C1",
    title: "Danny Boy",
    credit: "Lời Frederic Weatherly (1913)",
    about: "Lời tiễn con đi xa và lời hứa chờ đợi.",
    lines: [
      { en: "Oh, Danny boy, the pipes, the pipes are calling", vi: "Danny ơi, tiếng kèn túi đang gọi", blank: "calling" },
      { en: "From glen to glen, and down the mountain side.", vi: "Từ thung lũng này sang thung lũng khác, xuống sườn núi.", blank: "mountain" },
      { en: "The summer's gone, and all the roses falling,", vi: "Mùa hè đã qua, hoa hồng đang rụng,", blank: "summer's" },
      { en: "It's you, it's you must go and I must bide.", vi: "Chính con phải đi, còn ta ở lại chờ.", blank: "bide" },
    ],
    vocab: [
      { word: "glen", ipa: "/ɡlen/", meaning: "thung lũng hẹp", example: "a quiet glen" },
      { word: "bide", ipa: "/baɪd/", meaning: "chờ đợi, ở lại (cổ)", example: "bide one's time" },
    ],
  },
  {
    id: "greensleeves",
    level: "C1",
    title: "Greensleeves",
    credit: "Dân ca Anh (thế kỷ 16)",
    about: "Lời trách dịu dàng của một người bị phụ tình.",
    lines: [
      { en: "Alas, my love, you do me wrong,", vi: "Than ôi, người yêu, nàng xử tệ với tôi,", blank: "wrong" },
      { en: "To cast me off discourteously.", vi: "Khi ruồng bỏ tôi thật vô tình.", blank: "cast" },
      { en: "For I have loved you well and long,", vi: "Vì tôi đã yêu nàng sâu và lâu,", blank: "loved" },
      { en: "Delighting in your company.", vi: "Hân hoan khi được ở bên nàng.", blank: "company" },
    ],
    vocab: [
      { word: "alas", ipa: "/əˈlæs/", meaning: "than ôi", example: "Alas, it was too late." },
      { word: "cast off", ipa: "/kæst ɔːf/", meaning: "ruồng bỏ", example: "He cast off his old habits." },
      { word: "delight in", ipa: "/dɪˈlaɪt ɪn/", meaning: "thích thú với", example: "She delights in teaching." },
    ],
  },
  {
    id: "celia",
    level: "C2",
    title: "Drink to Me Only with Thine Eyes",
    credit: "Thơ Ben Jonson (1616)",
    about: "Ánh mắt người yêu làm say hơn rượu. Tiếng Anh thế kỷ 17.",
    lines: [
      { en: "Drink to me only with thine eyes,", vi: "Hãy chỉ nâng ly cùng ta bằng đôi mắt nàng,", blank: "eyes" },
      { en: "And I will pledge with mine;", vi: "Và ta sẽ đáp lời bằng mắt ta;", blank: "pledge" },
      { en: "Or leave a kiss but in the cup,", vi: "Hoặc chỉ để lại nụ hôn trong chén,", blank: "kiss" },
      { en: "And I'll not look for wine.", vi: "Và ta chẳng tìm rượu nữa.", blank: "wine" },
    ],
    vocab: [
      { word: "thine", ipa: "/ðaɪn/", meaning: "của người (cổ = your)", example: "To thine own self be true." },
      { word: "pledge", ipa: "/pledʒ/", meaning: "nâng ly thề; cam kết", example: "They pledged their support." },
    ],
  },
];

/** Modern songs are linked by name only. */
export const MODERN_SONGS: { level: Level; title: string; artist: string }[] = [
  { level: "A1", title: "Bài hát thiếu nhi", artist: "Super Simple Songs" },
  { level: "A2", title: "Count on Me", artist: "Bruno Mars" },
  { level: "B1", title: "Perfect", artist: "Ed Sheeran" },
  { level: "B1", title: "Let It Be", artist: "The Beatles" },
  { level: "B2", title: "Someone Like You", artist: "Adele" },
  { level: "C1", title: "Fast Car", artist: "Tracy Chapman" },
  { level: "C2", title: "Bohemian Rhapsody", artist: "Queen" },
];

export const LESSONS: Lesson[] = [
  {
    id: "cafe",
    level: "A1",
    kind: "dialogue",
    title: "Ở quán cà phê",
    about: "Hội thoại ngắn",
    lines: [
      { speaker: "A", en: "Hi! What can I get you?", vi: "Chào bạn! Bạn dùng gì?" },
      { speaker: "B", en: "A small coffee, please.", vi: "Cho mình một cà phê nhỏ." },
      { speaker: "A", en: "With milk?", vi: "Có sữa không?" },
      { speaker: "B", en: "Yes, and no sugar, thanks.", vi: "Có, và không đường, cảm ơn." },
      { speaker: "A", en: "That's two dollars.", vi: "Hết hai đô ạ." },
    ],
    questions: [
      { question: "What does the customer order?", options: ["A large tea", "A small coffee", "Orange juice"], answer: 1 },
      { question: "What does the customer NOT want?", options: ["Milk", "Sugar", "A cup"], answer: 1 },
      { question: "How much is it?", options: ["Two dollars", "Ten dollars", "Twelve dollars"], answer: 0 },
    ],
    vocab: [
      { word: "sugar", ipa: "/ˈʃʊɡər/", meaning: "đường", example: "No sugar, thanks." },
      { word: "small", ipa: "/smɔːl/", meaning: "nhỏ", example: "a small coffee" },
    ],
  },
  {
    id: "weekend",
    level: "A2",
    kind: "dialogue",
    title: "Kế hoạch cuối tuần",
    about: "Hội thoại ngắn",
    lines: [
      { speaker: "A", en: "Do you have any plans for Saturday?", vi: "Thứ Bảy bạn có kế hoạch gì không?" },
      { speaker: "B", en: "Not really. Why?", vi: "Không hẳn. Sao thế?" },
      { speaker: "A", en: "We're going to the beach. Want to join us?", vi: "Bọn mình đi biển. Đi cùng không?" },
      { speaker: "B", en: "I'd love to! What time are you leaving?", vi: "Thích quá! Mấy giờ đi?" },
      { speaker: "A", en: "Around eight. I can pick you up.", vi: "Khoảng 8 giờ. Mình đón bạn được." },
    ],
    questions: [
      { question: "Where are they going?", options: ["To the mountains", "To the beach", "To the cinema"], answer: 1 },
      { question: "When are they leaving?", options: ["Around eight", "At noon", "At nine"], answer: 0 },
      { question: "What does A offer to do?", options: ["Cook lunch", "Pay for tickets", "Pick B up"], answer: 2 },
    ],
    vocab: [
      { word: "join", ipa: "/dʒɔɪn/", meaning: "tham gia cùng", example: "Want to join us?" },
      { word: "pick up", ipa: "/pɪk ʌp/", meaning: "đón", example: "I can pick you up." },
    ],
  },
  {
    id: "habits",
    level: "B1",
    kind: "podcast",
    title: "Podcast: Thói quen 10 phút",
    about: "Podcast ngắn",
    lines: [
      { speaker: "Host", en: "Welcome back. Today we're talking about tiny habits.", vi: "Chào mừng trở lại. Hôm nay nói về những thói quen nhỏ." },
      { speaker: "Host", en: "Many people try to study for two hours, and then they give up.", vi: "Nhiều người cố học hai tiếng rồi bỏ cuộc." },
      { speaker: "Host", en: "Instead, start with just ten minutes a day.", vi: "Thay vào đó, hãy bắt đầu chỉ mười phút mỗi ngày." },
      { speaker: "Host", en: "Attach it to something you already do, like your morning coffee.", vi: "Gắn nó với việc bạn vốn làm, như ly cà phê sáng." },
      { speaker: "Host", en: "Small steps feel easy, so you actually keep going.", vi: "Bước nhỏ thấy dễ nên bạn thật sự duy trì được." },
    ],
    questions: [
      { question: "Why do many people give up?", options: ["They start too big", "They have no books", "They dislike coffee"], answer: 0 },
      { question: "How long should you start with?", options: ["Two hours", "Ten minutes", "One hour"], answer: 1 },
      { question: "What should you attach the habit to?", options: ["Something you already do", "A new app", "The weekend"], answer: 0 },
    ],
    vocab: [
      { word: "give up", ipa: "/ɡɪv ʌp/", meaning: "bỏ cuộc", example: "Don't give up." },
      { word: "attach", ipa: "/əˈtætʃ/", meaning: "gắn vào", example: "Attach it to a routine." },
      { word: "keep going", ipa: "/kiːp ˈɡoʊɪŋ/", meaning: "tiếp tục duy trì", example: "You're doing well, keep going." },
    ],
  },
  {
    id: "standup",
    level: "B2",
    kind: "dialogue",
    title: "Họp nhanh buổi sáng",
    about: "Hội thoại ngắn",
    lines: [
      { speaker: "A", en: "Where are we with the release?", vi: "Bản phát hành tới đâu rồi?" },
      { speaker: "B", en: "The main features are done, but testing is taking longer than expected.", vi: "Tính năng chính xong rồi, nhưng kiểm thử lâu hơn dự kiến." },
      { speaker: "A", en: "Is that going to push back the deadline?", vi: "Có làm lùi hạn không?" },
      { speaker: "B", en: "Possibly by a day or two. I'd rather not ship something flaky.", vi: "Có thể một hai ngày. Mình không muốn phát hành thứ chập chờn." },
      { speaker: "A", en: "Fair enough. I'll give the client a heads-up.", vi: "Hợp lý. Mình sẽ báo trước cho khách." },
    ],
    questions: [
      { question: "What is causing the delay?", options: ["Missing features", "Testing", "The client"], answer: 1 },
      { question: "How long might the delay be?", options: ["A day or two", "A week", "A month"], answer: 0 },
      { question: "What will A do?", options: ["Cancel the release", "Warn the client", "Test it alone"], answer: 1 },
    ],
    vocab: [
      { word: "push back", ipa: "/pʊʃ bæk/", meaning: "lùi (hạn, lịch)", example: "They pushed back the meeting." },
      { word: "flaky", ipa: "/ˈfleɪki/", meaning: "chập chờn, không ổn định", example: "a flaky test" },
      { word: "heads-up", ipa: "/ˈhedz ʌp/", meaning: "lời báo trước", example: "Thanks for the heads-up." },
    ],
  },
  {
    id: "sleep",
    level: "C1",
    kind: "podcast",
    title: "Podcast: Giấc ngủ và trí nhớ",
    about: "Podcast ngắn",
    lines: [
      { speaker: "Host", en: "We tend to treat sleep as wasted time, but your brain would beg to differ.", vi: "Ta hay coi ngủ là phí thời gian, nhưng bộ não không nghĩ vậy." },
      { speaker: "Host", en: "While you're asleep, it sorts through the day and consolidates what matters.", vi: "Khi bạn ngủ, não sàng lọc cả ngày và củng cố điều quan trọng." },
      { speaker: "Host", en: "That's why cramming all night tends to backfire.", vi: "Vì thế học dồn thâu đêm thường phản tác dụng." },
      { speaker: "Host", en: "You might recognise the material, yet struggle to retrieve it.", vi: "Bạn có thể thấy quen, nhưng khó nhớ lại." },
      { speaker: "Host", en: "Spacing your study and sleeping well is a far better bet.", vi: "Giãn cách việc học và ngủ đủ là lựa chọn tốt hơn nhiều." },
    ],
    questions: [
      { question: "What does the brain do during sleep?", options: ["It shuts down completely", "It consolidates memories", "It learns new material"], answer: 1 },
      { question: "What is said about cramming?", options: ["It usually backfires", "It works well", "It improves sleep"], answer: 0 },
      { question: "What is recommended?", options: ["Studying all night", "Spacing study and sleeping well", "Avoiding revision"], answer: 1 },
    ],
    vocab: [
      { word: "consolidate", ipa: "/kənˈsɑːlɪdeɪt/", meaning: "củng cố", example: "Sleep consolidates memory." },
      { word: "backfire", ipa: "/ˈbækfaɪər/", meaning: "phản tác dụng", example: "The plan backfired." },
      { word: "retrieve", ipa: "/rɪˈtriːv/", meaning: "truy xuất, nhớ lại", example: "retrieve information" },
    ],
  },
  {
    id: "ai",
    level: "C2",
    kind: "podcast",
    title: "Podcast: Sự tiện lợi có giá",
    about: "Podcast ngắn",
    lines: [
      { speaker: "Host", en: "Convenience is seductive precisely because its costs are so diffuse.", vi: "Sự tiện lợi quyến rũ chính vì cái giá của nó quá phân tán." },
      { speaker: "Host", en: "Each shortcut seems trivial, hardly worth a second thought.", vi: "Mỗi lối tắt có vẻ nhỏ nhặt, chẳng đáng bận tâm." },
      { speaker: "Host", en: "Yet cumulatively, they can erode skills we once took for granted.", vi: "Nhưng tích lại, chúng bào mòn những kỹ năng ta từng coi là đương nhiên." },
      { speaker: "Host", en: "None of this is an argument for shunning technology.", vi: "Điều này không phải lý do để tẩy chay công nghệ." },
      { speaker: "Host", en: "It's a case for being deliberate about which effort we choose to keep.", vi: "Đó là lý lẽ để chủ động chọn nỗ lực nào ta muốn giữ." },
    ],
    questions: [
      { question: "Why is convenience seductive?", options: ["Its costs are spread out", "It is expensive", "It is rare"], answer: 0 },
      { question: "What can shortcuts do over time?", options: ["Erode skills", "Create jobs", "Save money"], answer: 0 },
      { question: "What is the speaker's position?", options: ["Reject technology", "Choose deliberately which effort to keep", "Use every shortcut"], answer: 1 },
    ],
    vocab: [
      { word: "diffuse", ipa: "/dɪˈfjuːs/", meaning: "phân tán, khó thấy", example: "diffuse costs" },
      { word: "erode", ipa: "/ɪˈroʊd/", meaning: "bào mòn", example: "erode trust" },
      { word: "deliberate", ipa: "/dɪˈlɪbərət/", meaning: "có chủ đích", example: "a deliberate choice" },
    ],
  },
];
