"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRecognition, stopSpeaking, type Recognition } from "./speech";

/** Long-running speech-to-text: browsers end recognition after pauses, so restart until stopped. */
export function useDictation() {
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const running = useRef(false);
  const recRef = useRef<Recognition | null>(null);

  const stop = useCallback(() => {
    running.current = false;
    recRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    setTranscript("");
    setInterim("");
    setError("");
    stopSpeaking();
    running.current = true;

    const listen = () => {
      const rec = createRecognition();
      if (!rec) {
        running.current = false;
        setError("Trình duyệt này không hỗ trợ nhận diện giọng nói. Bạn hãy gõ những gì mình nói vào ô bên dưới.");
        return;
      }
      rec.continuous = true;
      let final = "";
      let pending = "";
      rec.onresult = (e) => {
        final = "";
        pending = "";
        for (let i = 0; i < e.results.length; i++) {
          const text = e.results[i][0].transcript.trim();
          if (e.results[i].isFinal) final += `${text}. `;
          else pending += `${text} `;
        }
        setInterim(`${final}${pending}`);
      };
      rec.onerror = (e) => {
        if (["not-allowed", "service-not-allowed", "audio-capture", "network"].includes(e.error)) {
          running.current = false;
          setError("Không dùng được micro. Kiểm tra quyền và kết nối, hoặc gõ vào ô bên dưới.");
        }
      };
      rec.onend = () => {
        const heard = `${final}${pending}`.trim();
        setInterim("");
        if (heard) setTranscript((t) => `${t} ${heard}`.trim());
        if (running.current) setTimeout(() => running.current && listen(), 250);
      };
      recRef.current = rec;
      try {
        rec.start();
      } catch {
        running.current = false;
        setError("Không bật được micro.");
      }
    };
    listen();
  }, []);

  useEffect(
    () => () => {
      running.current = false;
      recRef.current?.abort();
    },
    [],
  );

  return { transcript, setTranscript, interim, error, start, stop };
}
