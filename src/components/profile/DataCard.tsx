"use client";

import { useState } from "react";
import { Button, Card, Sheet } from "@/components/ui/kit";
import { downloadBackup, parseBackup, restoreBackup, type Backup } from "@/lib/backup";
import { getState, useSaveFailed } from "@/lib/storage";

const MAX_BYTES = 8 * 1024 * 1024;

export function DataCard() {
  const [includeKey, setIncludeKey] = useState(false);
  const [pending, setPending] = useState<Backup | null>(null);
  const [status, setStatus] = useState("");
  const saveFailed = useSaveFailed();

  const pick = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    // Cleared so choosing the same file again still fires onChange.
    input.value = "";
    if (!file) return;
    setStatus("");
    try {
      if (file.size > MAX_BYTES) throw new Error("File quá lớn, không phải file sao lưu của app.");
      setPending(parseBackup(await file.text()));
    } catch (error) {
      setStatus(`❌ ${error instanceof Error ? error.message : "Không đọc được file."}`);
    }
  };

  const course = pending?.data.course;

  return (
    <Card className="space-y-3">
      <p className="text-sm font-semibold">Quản lý dữ liệu</p>
      <p className="text-xs text-slate-500">Dữ liệu chỉ nằm trên máy này. Hãy sao lưu trước khi đổi máy hoặc xóa trình duyệt.</p>
      <label className="flex min-h-9 items-center gap-2 text-sm">
        <input type="checkbox" checked={includeKey} onChange={(e) => setIncludeKey(e.target.checked)} /> Kèm Gemini API key (ai có file đều dùng được key)
      </label>
      <Button
        className="w-full"
        onClick={() => {
          downloadBackup(getState(), includeKey);
          setStatus("✅ Đã tạo file sao lưu trong thư mục Tải xuống.");
        }}
      >
        Xuất file sao lưu (.json)
      </Button>
      <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-surface px-4 text-sm font-semibold focus-within:outline-2 focus-within:outline-brand hover:bg-indigo-50">
        Khôi phục từ file (.json)
        <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void pick(e.target)} />
      </label>
      {status && (
        <p role="status" className="text-sm">
          {status}
        </p>
      )}

      {pending && (
        <Sheet title="Ghi đè dữ liệu hiện tại?" onClose={() => setPending(null)}>
          <p className="text-sm">
            File sao lưu{pending.exportedAt && ` ngày ${new Date(pending.exportedAt).toLocaleString("vi-VN")}`}: {Object.keys(pending.data.srs).length} từ đang học,{" "}
            {course ? `${course.weeks.filter((w) => w.status === "passed").length} tuần đã đạt` : "chưa có lịch"}, {pending.data.notebook?.length ?? 0} lỗi trong sổ tay.
          </p>
          <p className="text-sm font-semibold text-rose-700">Toàn bộ tiến độ trên máy này sẽ bị thay thế và không hoàn tác được.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={() => setPending(null)}>
              Hủy
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                restoreBackup(pending);
                setPending(null);
                setStatus("✅ Đã khôi phục dữ liệu.");
              }}
            >
              Ghi đè
            </Button>
          </div>
        </Sheet>
      )}
      {saveFailed && <p className="text-sm text-rose-700">Không lưu được vào trình duyệt: bộ nhớ đầy hoặc bị chặn.</p>}
    </Card>
  );
}
