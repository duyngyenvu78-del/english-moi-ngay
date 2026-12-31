# English Studio

PWA học tiếng Anh (Next.js App Router, TypeScript, Tailwind CSS).

```bash
npm install
npm run dev                    # http://localhost:3000
npm run build && npm start     # bản production (service worker chỉ bật ở đây)
```

## AI (Gemini)

Thứ tự ưu tiên: key nhập ở tab Cá nhân → `NEXT_PUBLIC_GEMINI_API_KEY` → `GEMINI_API_KEY` qua `/api/chat` → chế độ Demo.

- `NEXT_PUBLIC_*` bị nhúng vào JavaScript công khai: chỉ dùng khi chạy riêng cho mình.
- `/api/chat` không có đăng nhập hay giới hạn lượt gọi. Trước khi đưa lên mạng với `GEMINI_API_KEY`, hãy thêm một trong hai.

## Cài lên điện thoại

Cần HTTPS (ví dụ deploy lên Vercel). Android/Chrome: menu → *Cài đặt ứng dụng*. iOS/Safari: Chia sẻ → *Thêm vào MH chính*.

## Icon

Sửa `public/icons/icon.svg` rồi chạy `node scripts/icons.mjs` để tạo lại toàn bộ PNG và `favicon.ico`.

## Lời bài hát

`src/data/listening.ts` chỉ chứa lời thuộc phạm vi công cộng. Bài còn bản quyền chỉ để tên và link tìm kiếm.

## Khóa học theo tuần

- App tự xếp sẵn Tuần 1–4 (không cần key). Thứ 2–7 học, Chủ nhật kiểm tra; nút làm bài dùng được bất cứ lúc nào.
- Nút bắt đầu ở Trang chủ mở buổi học 5 chặng: ôn gợi nhớ, học từ/ngữ pháp i+1 có SRS, nghe và shadowing, luyện nói/viết với gia sư, rồi tổng kết.
- Buổi học lưu tiến độ và XP vào activity hiện có; dữ liệu tiếp tục dùng khóa `english-studio:v1`. Lịch có thể chọn 15/30/45/60 phút mỗi ngày.
- Buổi học mới ôn chủ động 3–5 mục đã học, điều chỉnh i+1 theo kết quả gần đây và yêu cầu đạt ít nhất 80% ở từng kỹ năng (gợi nhớ, nghe/nhại, nói, viết) trước khi ghi nhận hoàn thành. Bài cũ được nâng cấp bằng trường tùy chọn; dữ liệu tiến độ đã lưu không bị xóa.
- Đạt ngưỡng (mặc định 75%, đổi trong Cá nhân) thì mở tuần sau. Trượt thì phải xong gói ôn tập rồi mới thi lại.
- Đề được sinh từ nội dung của tuần (`src/lib/exam.ts`). Gemini chỉ xếp lịch, chấm 2 câu viết và phân tích lỗi.
- Khóa chỉ là cơ chế tự kỷ luật: dữ liệu nằm trong `localStorage` nên người dùng vẫn sửa được.

## Lịch học và nhắc nhở

- Thông báo trình duyệt chỉ chạy khi app đang mở; không có máy chủ push.
- Để chuông reo khi app đã đóng, dùng nút `.ics` (iPhone đi qua `/api/calendar`) hoặc Google Calendar.

## Sao lưu, kiểm tra đầu vào, sổ tay

- Cá nhân → Quản lý dữ liệu: xuất/khôi phục JSON. API key chỉ vào file khi bạn tick chọn.
- Kiểm tra đầu vào tự mở lần đầu, gồm 10 câu thuộc 5 kỹ năng (từ vựng, ngữ pháp, nghe, nói, phản xạ); có lựa chọn “Em chưa biết câu này”. Hồ sơ kỹ năng và điểm yếu được lưu cùng dữ liệu `english-studio:v1`.
- Kiểm tra lại ở Trang chủ hoặc tab Lộ trình; điểm sai được đưa vào Sổ tay lỗi và được ưu tiên trong thứ tự nhiệm vụ tiếp theo.
- Sổ tay lỗi sai và Luyện viết nằm trong tab Học. Sổ tay giữ tối đa 300 mục.
- Thêm trường mới vào `AppState` thì khai báo luôn trong `src/lib/backup.ts` (TypeScript sẽ báo nếu quên).

## Lưu ý

- Dữ liệu nằm trong `localStorage` của từng trình duyệt; bản ghi âm giọng nói chỉ giữ đến khi tải lại trang.
- Nhận diện giọng nói dùng Web Speech API: tốt trên Chrome/Edge/Safari, Firefox chưa hỗ trợ. Một số máy Android không cho ghi âm song song; khi đó tắt “Ghi âm giọng tôi”.

## Cấu trúc

`src/app` trang và API · `src/components` giao diện theo tab · `src/data` dữ liệu mẫu · `src/lib` lưu trữ, SRS, AI, giọng nói.
