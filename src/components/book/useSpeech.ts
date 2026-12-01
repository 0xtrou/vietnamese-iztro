"use client";

/**
 * Đọc thành tiếng bằng giọng của trình duyệt (Web Speech API, speechSynthesis).
 *
 * - Chỉ dùng giọng tiếng Việt có sẵn trên máy; app không chọn được chất giọng, chỉ chỉnh tốc độ và độ trầm
 *   (đọc chậm, hạ giọng) cho gần "trầm ấm".
 * - Giọng nam / nữ đoán theo tên giọng (HoaiMy, Linh, An… là nữ; NamMinh… là nam). Máy không có giọng nam thì
 *   dùng giọng nữ hạ trầm và báo `maleFallback`.
 * - Đọc theo từng đoạn (segment); mỗi đoạn tách thành câu ngắn vì Chrome hay ngắt câu dài quá ~15 giây.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { BookVoice } from "./useBookPrefs";

const MALE_RE = /(nam\s?minh|\bmale\b|\bnam\b|minh|đức|duc|quang|tuấn|tuan|khang|hùng|hung)/i;
const FEMALE_RE = /(hoai\s?my|hoài\s?my|female|\blinh\b|\ban\b|mai|lan|thảo|thao|ngọc|ngoc|google|nữ)/i;

export type SpeechState = "idle" | "playing" | "paused";

function viVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith("vi"));
}

export function pickVoice(voices: SpeechSynthesisVoice[], want: BookVoice): { voice: SpeechSynthesisVoice | null; fallback: boolean } {
  if (!voices.length) return { voice: null, fallback: false };
  const male = voices.filter((v) => MALE_RE.test(v.name) && !FEMALE_RE.test(v.name));
  const female = voices.filter((v) => !male.includes(v));
  const local = (list: SpeechSynthesisVoice[]) => list.find((v) => !v.localService) ?? list[0];
  if (want === "male") return male.length ? { voice: local(male), fallback: false } : { voice: local(female), fallback: true };
  return female.length ? { voice: local(female), fallback: false } : { voice: local(male), fallback: false };
}

/** Tách đoạn thành câu ngắn (≤ ~220 ký tự) để Chrome không ngắt giữa chừng. */
export function splitSentences(text: string): string[] {
  const parts = text.replace(/\s+/g, " ").trim().match(/[^.!?;:…]+[.!?;:…]*\s*/g) ?? [text];
  const out: string[] = [];
  for (const p of parts) {
    const t = p.trim();
    if (!t) continue;
    if (t.length <= 220) { out.push(t); continue; }
    let cur = "";
    for (const w of t.split(/(?<=,)\s+/)) {
      if ((cur + " " + w).length > 220 && cur) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
    }
    if (cur) out.push(cur);
  }
  return out;
}

export function useSpeech(want: BookVoice) {
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [state, setState] = useState<SpeechState>("idle");
  const [segment, setSegment] = useState(-1);
  const runRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setSupported(true);
    const load = () => setVoices(viVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const { voice, fallback } = pickVoice(voices, want);

  const stop = useCallback(() => {
    runRef.current++;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setState("idle");
    setSegment(-1);
  }, []);

  /** Đọc lần lượt các đoạn từ `start`; `onSegment` báo đoạn đang đọc (để tô sáng / sang trang). */
  const play = useCallback(
    (segments: string[], start = 0) => {
      if (!voice) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const run = ++runRef.current;
      // Giọng trầm, chậm: nữ hạ nhẹ; nam (hoặc nữ thay cho nam) hạ sâu hơn.
      const pitch = want === "male" ? (fallback ? 0.7 : 0.82) : 0.88;
      const rate = want === "male" ? 0.86 : 0.9;
      setState("playing");

      const speakSeg = (i: number) => {
        if (run !== runRef.current) return;
        if (i >= segments.length) { setState("idle"); setSegment(-1); return; }
        setSegment(i);
        const sentences = splitSentences(segments[i]);
        if (!sentences.length) { speakSeg(i + 1); return; }
        sentences.forEach((s, k) => {
          const u = new SpeechSynthesisUtterance(s);
          u.voice = voice;
          u.lang = voice.lang;
          u.rate = rate;
          u.pitch = pitch;
          if (k === sentences.length - 1) {
            u.onend = () => window.setTimeout(() => speakSeg(i + 1), 280);
          }
          u.onerror = (e) => {
            if (e.error === "interrupted" || e.error === "canceled") return;
            if (run === runRef.current) { setState("idle"); setSegment(-1); }
          };
          synth.speak(u);
        });
      };
      speakSeg(start);
    },
    [voice, want, fallback],
  );

  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setState("paused");
  }, []);
  const resume = useCallback(() => {
    window.speechSynthesis.resume();
    setState("playing");
  }, []);

  return { supported, hasVoice: !!voice, voiceName: voice?.name ?? null, maleFallback: want === "male" && fallback, state, segment, play, pause, resume, stop };
}
