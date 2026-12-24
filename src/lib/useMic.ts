"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRecognition, stopSpeaking, type Recognition } from "./speech";
import { getState } from "./storage";

const ERRORS: Record<string, string> = {
  "not-allowed": "Bạn chưa cho phép dùng micro.",
  "service-not-allowed": "Trình duyệt đang chặn nhận diện giọng nói.",
  "no-speech": "Chưa nghe thấy gì. Thử nói lại, hoặc tắt “Ghi âm giọng tôi” nếu lỗi lặp lại.",
  network: "Nhận diện giọng nói cần kết nối mạng.",
  "audio-capture": "Không tìm thấy micro.",
};

/**
 * Speech-to-text plus a best-effort parallel recording, so learners can replay their own voice.
 * onFinal receives the transcript and, when recorded, an object URL for the audio.
 */
export function useMic(onFinal: (text: string, audioUrl?: string) => void) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const busyRef = useRef(false);
  const cancelledRef = useRef(false);
  const onFinalRef = useRef(onFinal);
  useEffect(() => {
    onFinalRef.current = onFinal;
  });

  const start = useCallback(async () => {
    if (busyRef.current) return;
    const rec = createRecognition();
    if (!rec) {
      setError("Trình duyệt này không hỗ trợ nhận diện giọng nói. Hãy dùng Chrome/Edge/Safari, hoặc gõ phím.");
      return;
    }
    busyRef.current = true;
    cancelledRef.current = false;
    stopSpeaking();
    setError("");

    let recorder: MediaRecorder | null = null;
    let stream: MediaStream | null = null;
    const chunks: Blob[] = [];
    if (getState().settings.recordVoice && navigator.mediaDevices && typeof MediaRecorder !== "undefined") {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.start();
      } catch {
        recorder = null;
      }
    }
    const release = () => stream?.getTracks().forEach((t) => t.stop());
    if (cancelledRef.current) {
      release();
      busyRef.current = false;
      return;
    }

    let finalText = "";
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      finalText = text.trim();
      setInterim(finalText);
    };
    rec.onerror = (e) => {
      if (e.error !== "aborted") setError(ERRORS[e.error] ?? `Lỗi micro: ${e.error}`);
    };
    rec.onend = () => {
      busyRef.current = false;
      recRef.current = null;
      setListening(false);
      setInterim("");
      const deliver = (url?: string) => {
        if (finalText && !cancelledRef.current) onFinalRef.current(finalText, url);
      };
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = () => {
          release();
          deliver(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })) : undefined);
        };
        recorder.stop();
      } else {
        release();
        deliver();
      }
    };

    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      release();
      busyRef.current = false;
      setError("Không bật được micro.");
    }
  }, []);

  const stop = useCallback(() => recRef.current?.stop(), []);
  const cancel = useCallback(() => {
    cancelledRef.current = true;
    recRef.current?.abort();
  }, []);

  useEffect(() => cancel, [cancel]);

  return { listening, interim, error, start, stop, cancel };
}
