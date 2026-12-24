"use client";

import Link from "next/link";
import { useState } from "react";
import { PlacementTest } from "@/components/plan/PlacementTest";
import { Button, Card, Chips, PageHeader, SpeakButton } from "@/components/ui/kit";
import { completedDays } from "@/data/plan";
import { callGemini } from "@/lib/gemini";
import { lastDays, streak, totals } from "@/lib/stats";
import { resetAll, updateSettings, useAppState } from "@/lib/storage";
import { allWords, masteredCount } from "@/lib/words";
import { DataCard } from "./DataCard";
import { ProgressCharts } from "./ProgressCharts";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      {children}
    </div>
  );
}

export function ProfileScreen() {
  const state = useAppState();
  const { settings } = state;
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [keepKey, setKeepKey] = useState(true);
  const [testing, setTesting] = useState(false);
  const sum = totals(state);
  const week = lastDays(state, 7);
  const maxMinutes = Math.max(1, ...week.map((d) => d.minutes));

  const testKey = async () => {
    setKeyStatus("Đang kiểm tra…");
    try {
      await callGemini(settings.apiKey, { system: 'Reply with {"ok":true}', turns: [{ role: "user", text: "ping" }] });
      setKeyStatus("✅ Key hoạt động.");
    } catch (error) {
      setKeyStatus(`❌ ${error instanceof Error ? error.message : "Không kiểm tra được"}`);
    }
  };

  const stats = [
    ["Streak", `${streak(state)} ngày`],
    ["Từ trong kho", allWords(state).length],
    ["Từ đang học", Object.keys(state.srs).length],
    ["Từ đã thuộc", masteredCount(state)],
    ["Lượt ôn", sum.reviews],
    ["Câu đã nói/gõ", sum.messages],
    ["Quiz đã làm", sum.quizzes],
    ["Ngày lộ trình", `${completedDays(state.planTicks)}/30`],
  ];

  return (
    <div className="space-y-3 p-4">
      <PageHeader title="Cá nhân" />

      <Card className="space-y-4">
        <Field label="Tên của bạn">
          <input
            value={settings.name}
            onChange={(e) => updateSettings({ name: e.target.value })}
            maxLength={30}
            placeholder="Bạn học chăm"
            aria-label="Tên của bạn"
            className="min-h-11 w-full rounded-xl border border-slate-200 bg-surface px-3"
          />
        </Field>
        <Field label="Avatar">
          <Chips wrap options={["🦊", "🐼", "🐯", "🐸", "🦉", "🐳"].map((v) => ({ value: v, label: v }))} value={settings.avatar} onChange={(avatar) => updateSettings({ avatar })} />
        </Field>
        <Field label="Trình độ">
          <Chips
            wrap
            options={[
              { value: "beginner", label: "Beginner" },
              { value: "intermediate", label: "Intermediate" },
            ]}
            value={settings.proficiency}
            onChange={(proficiency) => updateSettings({ proficiency })}
          />
        </Field>
        <Field label="Mục tiêu từ mới mỗi ngày">
          <Chips wrap options={([10, 20, 30, 50] as const).map((v) => ({ value: v, label: `${v}` }))} value={settings.dailyWords} onChange={(dailyWords) => updateSettings({ dailyWords })} />
        </Field>
        <Field label="Mục tiêu phút học mỗi ngày">
          <Chips wrap options={[10, 15, 20, 30, 45, 60].map((v) => ({ value: v, label: `${v} phút` }))} value={settings.dailyMinutes} onChange={(dailyMinutes) => updateSettings({ dailyMinutes })} />
        </Field>
      </Card>

      <Card className="space-y-4">
        <p className="font-bold">Cài đặt nhanh</p>
        <Field label="Giao diện">
          <Chips
            wrap
            options={[
              { value: "light", label: "☀️ Sáng" },
              { value: "dark", label: "🌙 Tối" },
              { value: "system", label: "Theo máy" },
            ]}
            value={settings.theme}
            onChange={(theme) => updateSettings({ theme })}
          />
        </Field>
        <Field label="Điểm đạt bài kiểm tra tuần">
          <Chips wrap options={[60, 70, 75, 80, 90].map((v) => ({ value: v, label: `${v}%` }))} value={settings.passScore} onChange={(passScore) => updateSettings({ passScore })} />
        </Field>
        <Field label="Giọng đọc mặc định">
          <div className="flex items-center justify-between gap-2">
            <Chips
              options={[
                { value: "en-US", label: "🇺🇸 US" },
                { value: "en-GB", label: "🇬🇧 UK" },
              ]}
              value={settings.voice}
              onChange={(voice) => updateSettings({ voice })}
            />
            <SpeakButton text="Hello! This is how I sound." label="Nghe thử" />
          </div>
        </Field>
        <Field label={`Tốc độ đọc: ${settings.rate.toFixed(2)}×`}>
          <Chips wrap options={[0.75, 1, 1.25].map((v) => ({ value: v, label: v === 1 ? "1.0x" : `${v}x` }))} value={settings.rate} onChange={(rate) => updateSettings({ rate })} />
          <input type="range" min={0.5} max={1.4} step={0.05} value={settings.rate} onChange={(e) => updateSettings({ rate: Number(e.target.value) })} aria-label="Tốc độ đọc" className="w-full accent-indigo-600" />
        </Field>
      </Card>

      <Card className="space-y-2">
        <p className="text-sm font-semibold">Gemini API key</p>
        <div className="flex gap-2">
          <input
            type={showKey ? "text" : "password"}
            value={settings.apiKey}
            onChange={(e) => {
              updateSettings({ apiKey: e.target.value.trim() });
              setKeyStatus("");
            }}
            placeholder="Dán key vào đây"
            aria-label="Gemini API key"
            autoComplete="off"
            spellCheck={false}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 font-mono"
          />
          <Button variant="ghost" onClick={() => setShowKey(!showKey)}>
            {showKey ? "Ẩn" : "Hiện"}
          </Button>
        </div>
        <Button variant="soft" disabled={!settings.apiKey} onClick={testKey}>
          Kiểm tra key
        </Button>
        {keyStatus && (
          <p role="status" className="text-sm break-words">
            {keyStatus}
          </p>
        )}
        <p className="text-xs text-slate-500">
          Key lưu trong localStorage của máy này và chỉ gửi tới Google. Lấy key tại{" "}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="underline">
            Google AI Studio
          </a>
          .
        </p>
      </Card>

      <Card className="space-y-2">
        <p className="text-sm font-semibold">Trình độ & lỗi sai</p>
        <p className="text-sm text-slate-500">
          {state.placement ? `Kiểm tra đầu vào: ${state.placement.level} (đúng ${state.placement.correct}/${state.placement.total})` : "Chưa làm bài kiểm tra đầu vào."}
        </p>
        <Button variant="soft" className="w-full" onClick={() => setTesting(true)}>
          🎯 Làm bài kiểm tra đầu vào
        </Button>
        <Link href="/learn?m=mistakes" className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold">
          📒 Sổ tay lỗi sai ({state.notebook.length})
        </Link>
      </Card>

      <ProgressCharts />

      <Card className="space-y-3">
        <p className="text-sm font-semibold">Thống kê học tập</p>
        <dl className="grid grid-cols-2 gap-2">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="text-lg font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs font-semibold text-slate-500">Phút học 7 ngày gần nhất</p>
        <div className="flex h-28 items-end gap-2">
          {week.map((d) => (
            <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-[10px] text-slate-500">
              <span>{d.minutes}</span>
              <div className="w-full rounded-t-md bg-indigo-500" style={{ height: `${(d.minutes / maxMinutes) * 65}%`, minHeight: 2 }} />
              <span>{d.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <DataCard />

      <Card className="space-y-2 border-rose-200">
        {confirmReset ? (
          <>
            <p className="text-sm font-semibold text-rose-700">Xóa toàn bộ tiến độ, kho từ đã thêm và lịch sử chat? Không thể hoàn tác.</p>
            <label className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={keepKey} onChange={(e) => setKeepKey(e.target.checked)} /> Giữ lại API key
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                Hủy
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  resetAll(keepKey);
                  setConfirmReset(false);
                }}
              >
                Xóa hết
              </Button>
            </div>
          </>
        ) : (
          <Button variant="ghost" className="w-full text-rose-700!" onClick={() => setConfirmReset(true)}>
            Reset dữ liệu
          </Button>
        )}
      </Card>
      {testing && <PlacementTest onClose={() => setTesting(false)} />}
    </div>
  );
}
