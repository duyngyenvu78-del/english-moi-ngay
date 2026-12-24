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

## Lịch học và nhắc nhở

- Thông báo trình duyệt chỉ chạy khi app đang mở; không có máy chủ push.
- Để chuông reo khi app đã đóng, dùng nút `.ics` (iPhone đi qua `/api/calendar`) hoặc Google Calendar.

## Lưu ý

- Dữ liệu nằm trong `localStorage` của từng trình duyệt; bản ghi âm giọng nói chỉ giữ đến khi tải lại trang.
- Nhận diện giọng nói dùng Web Speech API: tốt trên Chrome/Edge/Safari, Firefox chưa hỗ trợ. Một số máy Android không cho ghi âm song song; khi đó tắt “Ghi âm giọng tôi”.

## Cấu trúc

`src/app` trang và API · `src/components` giao diện theo tab · `src/data` dữ liệu mẫu · `src/lib` lưu trữ, SRS, AI, giọng nói.
