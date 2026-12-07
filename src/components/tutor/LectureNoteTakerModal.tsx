"use client";

import React, { useState, useRef, useEffect } from "react";
import { X, Mic, Square, Sparkles, FileText, Trash2 } from "lucide-react";
import { SPEECH_LANGUAGES, getSpeechLanguage } from "@/lib/languages";

interface LectureNoteTakerModalProps {
  open: boolean;
  onClose: () => void;
  languageCode: string;
  onGenerateStudyPack: (prompt: string) => void;
}

export function LectureNoteTakerModal({
  open,
  onClose,
  languageCode,
  onGenerateStudyPack,
}: LectureNoteTakerModalProps) {
  const [selectedLang, setSelectedLang] = useState(languageCode || "en");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const recRef = useRef<{ stop?: () => void; abort?: () => void } | null>(null);
  const recordingRef = useRef(false);

  useEffect(() => {
    setSelectedLang(languageCode || "en");
  }, [languageCode]);

  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [recording]);

  useEffect(() => {
    if (!open) {
      recordingRef.current = false;
      recRef.current?.abort?.();
      setRecording(false);
    }
  }, [open]);

  if (!open) return null;

  const langMeta = getSpeechLanguage(selectedLang);

  const startRecording = () => {
    type RecCtor = new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: (e: {
        resultIndex: number;
        results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }>;
      }) => void;
      onerror: (e: { error?: string }) => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };
    const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setStatusNote("Live mic capture requires Chrome or Edge — you can also paste lecture notes below.");
      return;
    }

    const startChunk = () => {
      if (!recordingRef.current) return;
      const rec = new Rec();
      rec.lang = langMeta.bcp47;
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (e) => {
        let added = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) {
            added += `${e.results[i][0]?.transcript || ""} `;
          }
        }
        if (added.trim()) {
          setTranscript((prev) => `${prev ? `${prev} ` : ""}${added.trim()}`);
        }
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed") {
          recordingRef.current = false;
          setRecording(false);
          setStatusNote("Microphone permission blocked.");
        }
      };
      rec.onend = () => {
        if (recordingRef.current) {
          window.setTimeout(startChunk, 250);
        }
      };
      recRef.current = rec;
      try {
        rec.start();
      } catch {
        // ignore
      }
    };

    setStatusNote(null);
    recordingRef.current = true;
    setRecording(true);
    startChunk();
  };

  const stopRecording = () => {
    recordingRef.current = false;
    recRef.current?.stop?.();
    setRecording(false);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleTurnIntoPack = () => {
    const clean = transcript.trim();
    if (!clean) return;
    stopRecording();
    const prompt = `Here is a classroom lecture transcript (${langMeta.name}):\n\n"${clean.slice(0, 2600)}"\n\nPlease turn this into a clear Class 9–12 Study Pack with:\n1. Simple 3-bullet summary\n2. Key formulas in KaTeX\n3. One interactive quiz question to test my understanding.`;
    onClose();
    onGenerateStudyPack(prompt);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Classroom Lecture Note-Taker"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#111116] border border-white/[0.12] shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        <header className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-300" />
            <h2 className="text-sm font-semibold text-white">Classroom Lecture Note-Taker</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lecture note-taker"
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 space-y-4 overflow-y-auto">
          <p className="text-xs text-stone-400 leading-relaxed">
            Record your teacher&apos;s explanation in English, Urdu, Hindi, Sindhi, or any of 23 languages —
            then turn it into clean study notes, formulas, and a quick quiz.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <select
              aria-label="Lecture language"
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="rounded-xl bg-[#18181f] border border-white/[0.12] px-3 py-2 text-xs text-stone-100"
            >
              {SPEECH_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-stone-400">{formatTime(seconds)}</span>
              {recording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  Stop Recording
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold transition cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  Start Listening
                </button>
              )}
            </div>
          </div>

          {statusNote && (
            <p className="text-xs text-amber-300 bg-amber-400/10 border border-amber-400/25 rounded-xl px-3 py-2">
              {statusNote}
            </p>
          )}

          <textarea
            rows={7}
            dir={langMeta.rtl ? "rtl" : "ltr"}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Live lecture transcript will appear here… (you can also edit or paste notes directly)"
            className="w-full rounded-xl bg-[#0a0a0e] border border-white/[0.1] p-3.5 text-sm text-stone-100 placeholder:text-stone-500 leading-relaxed"
          />

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setTranscript("");
                setSeconds(0);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-stone-400 hover:text-rose-300 hover:bg-white/[0.05] transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              type="button"
              disabled={!transcript.trim()}
              onClick={handleTurnIntoPack}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 disabled:opacity-35 text-black text-xs font-semibold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Turn into Study Pack
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
