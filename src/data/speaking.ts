import type { Level } from "@/types";

export const PASSAGES: { level: Level; title: string; sentences: [en: string, vi: string][] }[] = [
  { level: "A1", title: "Buổi sáng của tôi", sentences: [["I get up at six o'clock.", "Tôi dậy lúc 6 giờ."], ["I have breakfast with my family.", "Tôi ăn sáng cùng gia đình."], ["Then I go to work by bus.", "Rồi tôi đi làm bằng xe buýt."]] },
  { level: "A2", title: "Cuối tuần", sentences: [["Last Saturday I met my friends at a café.", "Thứ Bảy trước tôi gặp bạn ở quán cà phê."], ["We talked for hours and had a great time.", "Chúng tôi nói chuyện hàng giờ và rất vui."], ["I'm going to see them again next week.", "Tuần sau tôi lại gặp họ."]] },
  { level: "B1", title: "Học ngoại ngữ", sentences: [["I used to be afraid of speaking English.", "Trước đây tôi sợ nói tiếng Anh."], ["Now I practise a little every day, even when I'm tired.", "Giờ tôi luyện mỗi ngày, kể cả khi mệt."], ["The more I speak, the more confident I feel.", "Càng nói tôi càng tự tin."]] },
  { level: "B2", title: "Làm việc nhóm", sentences: [["To be honest, our biggest challenge was communication.", "Thật lòng, khó nhất là giao tiếp."], ["Once we started checking in every morning, things got much smoother.", "Khi bắt đầu trao đổi mỗi sáng, mọi việc trôi chảy hơn."], ["I'd say that small habit made all the difference.", "Thói quen nhỏ đó tạo nên khác biệt."]] },
  { level: "C1", title: "Công nghệ và sự tập trung", sentences: [["While smartphones have made life remarkably convenient, they've also fragmented our attention.", "Điện thoại tiện lợi nhưng làm phân mảnh sự chú ý."], ["It takes deliberate effort to carve out time for deep work.", "Cần chủ động dành thời gian làm việc sâu."]] },
  { level: "C2", title: "Suy ngẫm", sentences: [["The paradox of choice is that abundance can leave us less satisfied, not more.", "Nghịch lý lựa chọn: thừa thãi có thể khiến ta kém hài lòng hơn."], ["Constraints, far from stifling creativity, often give it something to push against.", "Giới hạn không bóp nghẹt sáng tạo mà cho nó điểm tựa."]] },
];

export const TOPICS_60S: [en: string, vi: string][] = [
  ["Describe your typical day.", "Kể về một ngày bình thường của bạn."],
  ["Talk about your favourite food and why you love it.", "Món bạn thích nhất và vì sao."],
  ["What did you do last weekend?", "Cuối tuần trước bạn làm gì?"],
  ["Describe a place you would love to visit.", "Một nơi bạn muốn đến."],
  ["Talk about a film or song you enjoy.", "Một bộ phim hay bài hát bạn thích."],
  ["What do you like about your job or studies?", "Bạn thích gì ở công việc / việc học?"],
  ["Tell me about your best friend.", "Kể về bạn thân của bạn."],
  ["What would you do with a free month?", "Nếu rảnh một tháng, bạn làm gì?"],
];
