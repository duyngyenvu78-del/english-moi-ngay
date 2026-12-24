export interface PlanTask {
  id: string;
  kind: "Phim/Show" | "YouTube" | "Podcast" | "Shadowing" | "Ôn tập" | "Tự kiểm tra";
  text: string;
}

export interface PlanDay {
  day: number;
  week: number;
  theme: string;
  tasks: PlanTask[];
}

const WEEKS = [
  {
    theme: "Làm quen âm thanh",
    show: ["Extra English – 1 tập", "Peppa Pig – 3 tập ngắn", "Friends S1 – 1 đoạn 5 phút"],
    youtube: ["BBC Learning English: Pronunciation", "Rachel's English: nguyên âm", "English with Lucy: mẹo phát âm"],
    podcast: ["BBC 6 Minute English", "VOA Learning English", "ESL Pod: chủ đề hằng ngày"],
    shadow: "Chào hỏi & làm quen",
  },
  {
    theme: "Phản xạ giao tiếp",
    show: ["Friends – 1 tập, phụ đề Anh", "Modern Family – 1 đoạn", "The Good Place – 1 đoạn"],
    youtube: ["Easy English: phỏng vấn đường phố", "Real English: hỏi đường", "Vlog đi cà phê bằng tiếng Anh"],
    podcast: ["All Ears English", "6 Minute English", "Luke's English Podcast – 15 phút"],
    shadow: "Từ đệm & từ nối",
  },
  {
    theme: "Đắm chìm chủ đề",
    show: ["Brooklyn Nine-Nine – 1 tập", "The Office – 1 đoạn", "Một phim tài liệu Netflix 20 phút"],
    youtube: ["TED-Ed – 1 video", "Kênh công nghệ/sở thích bạn thích", "Vox – 1 video giải thích"],
    podcast: ["TED Talks Daily", "The English We Speak", "Culips English"],
    shadow: "Đồng tình & ý kiến",
  },
  {
    theme: "Nói tự nhiên",
    show: ["Xem 1 tập không phụ đề, rồi xem lại", "Một stand-up ngắn", "Một talk show 15 phút"],
    youtube: ["TEDx – 1 talk", "Vlog người bản xứ, tốc độ thường", "Mock interview tiếng Anh"],
    podcast: ["Stuff You Should Know – 15 phút", "The Daily – 15 phút", "Podcast đúng sở thích của bạn"],
    shadow: "Công việc & học tập",
  },
];

export const PLAN: PlanDay[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const weekIndex = Math.min(3, Math.floor(i / 7));
  const w = WEEKS[weekIndex];
  const pick = <T,>(list: T[]) => list[i % list.length];
  const tasks: Omit<PlanTask, "id">[] = [
    { kind: "Phim/Show", text: pick(w.show) },
    { kind: "YouTube", text: pick(w.youtube) },
    { kind: "Podcast", text: pick(w.podcast) },
    { kind: "Shadowing", text: `Nhại theo 5 câu trong nhóm “${w.shadow}” (tab Hội thoại)` },
    { kind: "Ôn tập", text: "Ôn flashcard đến hạn và nói 5 phút với AI Tutor" },
  ];
  if (day % 7 === 0 || day === 30) {
    tasks.push({ kind: "Tự kiểm tra", text: "Ghi âm 2 phút kể về tuần vừa qua, nghe lại và tự chấm bên dưới" });
  }
  return {
    day,
    week: weekIndex + 1,
    theme: w.theme,
    tasks: tasks.map((t, n) => ({ ...t, id: `d${day}-${n}` })),
  };
});

export const completedDays = (ticks: Record<string, true>) =>
  PLAN.filter((d) => d.tasks.every((t) => ticks[t.id])).length;
