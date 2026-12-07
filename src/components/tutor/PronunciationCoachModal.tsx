"use client";

import React, { useState } from "react";
import { X, Volume2, Mic, CheckCircle2, Sparkles } from "lucide-react";

interface PronunciationCoachModalProps {
  open: boolean;
  onClose: () => void;
}

const STEM_TERMS = [
  { term: "Photosynthesis", syllables: "foh-toh-SIN-thuh-sis", subject: "Biology" },
  { term: "Deoxyribonucleic", syllables: "dee-OK-see-ry-boh-noo-KLEE-ik", subject: "Biology" },
  { term: "Mitochondria", syllables: "my-toh-KON-dree-uh", subject: "Biology" },
  { term: "Electronegativity", syllables: "ih-lek-troh-neg-uh-TIV-ih-tee", subject: "Chemistry" },
  { term: "Stoichiometry", syllables: "stoy-kee-OM-ih-tree", subject: "Chemistry" },
  { term: "Thermodynamics", syllables: "thur-moh-dy-NAM-iks", subject: "Physics" },
  { term: "Centripetal", syllables: "sen-TRIP-ih-tul", subject: "Physics" },
  { term: "Eigenvalue", syllables: "EYE-gen-val-yoo", subject: "Math" },
  { term: "Homeostasis", syllables: "hoh-mee-oh-STAY-sis", subject: "Biology" },
  { term: "Chlorophyll", syllables: "KLOR-oh-fil", subject: "Biology" },
];

function similarityPct(expected: string, spoken: string): number {
  const a = expected.toLowerCase().replace(/[^a-z]/g, "");
  const b = spoken.toLowerCase().replace(/[^a-z]/g, "");
  if (!a || !b) return 0;
  if (b.includes(a) || a.includes(b)) return 100;

  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  const dist = dp[m][n];
  return Math.max(0, Math.round((1 - dist / Math.max(m, n)) * 100));
}

export function PronunciationCoachModal({ open, onClose }: PronunciationCoachModalProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customTerm, setCustomTerm] = useState("");
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (!open) return null;

  const activeItem = customTerm.trim()
    ? { term: customTerm.trim(), syllables: "Custom STEM term", subject: "Custom" }
    : STEM_TERMS[selectedIdx];

  const speakDemo = (rate: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(activeItem.term);
    u.lang = "en-US";
    u.rate = rate;
    window.speechSynthesis.speak(u);
  };

  const listenAttempt = () => {
    type RecCtor = new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setNote("Pronunciation mic check works best in Chrome or Edge.");
      return;
    }
    const rec = new Rec();
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = false;
    setListening(true);
    setHeard(null);
    setScore(null);
    setNote(null);
    rec.onresult = (e) => {
      const said = e.results[0]?.[0]?.transcript?.trim() || "";
      setListening(false);
      setHeard(said);
      setScore(similarityPct(activeItem.term, said));
    };
    rec.onerror = () => {
      setListening(false);
      setNote("Couldn't hear clearly — try again closer to your mic.");
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scientific Pronunciation Coach"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#111116] border border-white/[0.12] shadow-2xl overflow-hidden">
        <header className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h2 className="text-sm font-semibold text-white">Scientific Term Pronunciation Coach</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pronunciation coach"
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 space-y-4">
          {/* Term Selector Chips */}
          <div className="flex flex-wrap gap-1.5">
            {STEM_TERMS.map((item, i) => (
              <button
                key={item.term}
                type="button"
                onClick={() => {
                  setCustomTerm("");
                  setSelectedIdx(i);
                  setHeard(null);
                  setScore(null);
                }}
                className={`px-2.5 py-1 rounded-full text-xs border transition cursor-pointer ${
                  !customTerm && selectedIdx === i
                    ? "bg-amber-400 text-black border-amber-300 font-semibold"
                    : "bg-white/[0.04] text-stone-300 border-white/[0.09] hover:border-white/25"
                }`}
              >
                {item.term}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={customTerm}
            onChange={(e) => {
              setCustomTerm(e.target.value);
              setHeard(null);
              setScore(null);
            }}
            placeholder="Or type any scientific word to practice…"
            className="w-full rounded-xl bg-[#0a0a0e] border border-white/[0.1] px-3.5 py-2 text-xs text-stone-100 placeholder:text-stone-500"
          />

          {/* Active Card */}
          <div className="rounded-2xl bg-[#16161d] border border-white/[0.1] p-5 text-center space-y-3">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-300">
              {activeItem.subject}
            </span>
            <p className="font-serif text-2xl sm:text-3xl text-white">{activeItem.term}</p>
            <p className="text-xs font-mono text-stone-400">{activeItem.syllables}</p>

            <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => speakDemo(0.7)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs text-stone-200 transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                Hear Slow
              </button>
              <button
                type="button"
                onClick={() => speakDemo(1.0)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs text-stone-200 transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                Hear Normal
              </button>
              <button
                type="button"
                onClick={listenAttempt}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  listening
                    ? "bg-rose-500 text-white animate-pulse"
                    : "bg-amber-400 hover:bg-amber-300 text-black"
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                {listening ? "Listening…" : "Try Saying It"}
              </button>
            </div>
          </div>

          {note && <p className="text-xs text-amber-300 text-center">{note}</p>}

          {score !== null && (
            <div className="rounded-xl bg-[#0c0c11] border border-white/[0.1] p-3.5 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs text-stone-400">
                  Heard: <span className="text-stone-100 font-medium">“{heard}”</span>
                </p>
                <p className="text-xs text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {score >= 85
                    ? "Crisp pronunciation! Ready for your oral viva."
                    : score >= 60
                    ? "Close! Tap 'Hear Slow' and stress the capitalized syllable."
                    : "Good try — break it into syllables slowly and try once more."}
                </p>
              </div>
              <span className="font-mono text-lg font-bold text-amber-300 shrink-0">
                {score}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
