"use client";

import { useState, useSyncExternalStore } from "react";
import { Button, Card } from "@/components/ui/kit";
import { addDays, dayKey } from "@/lib/date";
import { buildIcs, googleCalendarUrl } from "@/lib/ics";
import { notificationsSupported, showNotification } from "@/lib/reminder";
import { update, useAppState } from "@/lib/storage";

const noop = () => () => {};
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function ReminderCard() {
  const state = useAppState();
  const { reminder, settings } = state;
  const [status, setStatus] = useState("");
  const client = useSyncExternalStore(noop, () => true, () => false);
  const granted = client && notificationsSupported() && Notification.permission === "granted";
  const active = reminder.enabled && granted;

  const set = (patch: Partial<typeof reminder>) => update((s) => ({ ...s, reminder: { ...s.reminder, ...patch } }));

  const enable = async () => {
    if (!notificationsSupported()) {
      setStatus("Trình duyệt này chưa hỗ trợ thông báo. Trên iPhone: thêm app vào Màn hình chính rồi mở từ đó. Hoặc dùng lịch bên dưới.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setStatus("Bạn chưa cho phép thông báo. Có thể bật lại trong cài đặt trình duyệt.");
      return;
    }
    set({ enabled: true });
    try {
      await showNotification(`Đã bật nhắc học lúc ${reminder.time} mỗi ngày.`);
      setStatus("✅ Đã bật.");
    } catch {
      setStatus("Đã lưu, nhưng máy này không hiện được thông báo thử. Nên thêm lịch bên dưới.");
    }
  };

  const event = () => {
    const [h, m] = reminder.time.split(":").map(Number);
    const now = new Date();
    // Start tomorrow if today's time has already gone by.
    const passed = now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
    return {
      time: reminder.time,
      minutes: settings.dailyMinutes,
      start: dayKey(addDays(passed ? 1 : 0)).replaceAll("-", ""),
      url: `${window.location.origin}/plan`,
    };
  };

  const addToPhone = () => {
    const e = event();
    if (isIos()) {
      // A real link, so Safari handles the calendar file itself.
      const served = document.createElement("a");
      served.href = `/api/calendar?time=${encodeURIComponent(e.time)}&minutes=${e.minutes}&start=${e.start}`;
      document.body.appendChild(served);
      served.click();
      served.remove();
      return;
    }
    const url = URL.createObjectURL(new Blob([buildIcs(e)], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "english-studio.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setStatus("Đã tải english-studio.ics. Mở file vừa tải để thêm vào Lịch.");
  };

  return (
    <Card className="space-y-3">
      <p className="font-bold">⏰ Nhắc học hàng ngày</p>
      <label className="flex items-center justify-between gap-3 text-sm font-semibold">
        Giờ nhắc
        <input
          type="time"
          value={reminder.time}
          onChange={(e) => e.target.value && set({ time: e.target.value, lastNotified: "" })}
          className="min-h-11 rounded-xl border border-slate-200 bg-surface px-3"
        />
      </label>
      {active ? (
        <Button variant="ghost" className="w-full" onClick={() => set({ enabled: false })}>
          🔕 Tắt thông báo
        </Button>
      ) : (
        <Button className="w-full" onClick={enable}>
          🔔 Bật nhắc học hàng ngày
        </Button>
      )}
      <p className="text-xs text-slate-500">Thông báo này chỉ hiện khi app đang mở (hoặc ngay lúc bạn mở lại). Muốn chuông reo khi đã đóng app, hãy thêm lịch:</p>
      <Button variant="soft" className="w-full" onClick={addToPhone}>
        📆 Thêm lịch nhắc vào điện thoại (.ics)
      </Button>
      <button type="button" onClick={() => window.open(googleCalendarUrl(event()), "_blank", "noopener")} className="min-h-9 w-full text-sm font-semibold text-indigo-600 underline">
        Dùng Google Calendar (Android) ↗
      </button>
      <p className="text-xs text-slate-500">Đổi giờ thì thêm lại lịch và xóa sự kiện cũ nếu điện thoại tạo bản trùng.</p>
      {status && (
        <p role="status" className="text-sm font-medium">
          {status}
        </p>
      )}
    </Card>
  );
}
