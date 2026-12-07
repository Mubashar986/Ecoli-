"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mic,
  MicOff,
  Square,
  Volume2,
  Globe,
  Sparkles,
  MessageSquare,
  Send,
  BookOpen,
  GraduationCap,
  Languages,
  Headphones,
  PenTool,
  CheckCheck,
} from "lucide-react";
import { SPEECH_LANGUAGES, getSpeechLanguage } from "@/lib/languages";
import { spokenToLatex } from "@/lib/spokenMath";
import { MathText } from "@/components/MathText";
import { MarkdownMessage } from "@/components/tutor/MarkdownMessage";
import { VoiceWhiteboard } from "@/components/tutor/VoiceWhiteboard";
import { VoiceTutorState, SpeechEngineInfo } from "@/hooks/useLiveVoiceTutor";
import { VoiceTutorMode } from "@/harness/runtime";
import { TutorMessage } from "@/types/tutor";

interface LiveVoiceOverlayProps {
  open: boolean;
  onClose: () => void;
  languageCode: string;
  onLanguageChange: (code: string) => void;
  voiceMode: VoiceTutorMode;
  onVoiceModeChange: (mode: VoiceTutorMode) => void;
  voiceState: VoiceTutorState;
  audioLevel: number;
  liveTranscript: string;
  spokenSentences: string[];
  activeSentenceIndex: number;
  muted: boolean;
  engineInfo: SpeechEngineInfo;
  statusLabel: string;
  latestAssistantMessage: TutorMessage | null;
  onStartListening: () => void;
  onStopSpeaking: () => void;
  onToggleMute: () => void;
  onReplayLast: () => void;
  onSubmitPrompt: (prompt: string, imageDataUrl?: string) => void;
}

const VOICE_MODES: Array<{
  id: VoiceTutorMode;
  label: string;
  desc: string;
  icon: typeof Headphones;
}> = [
  {
    id: "free",
    label: "Free Talk",
    desc: "Ask anything in your language",
    icon: Headphones,
  },
  {
    id: "feynman",
    label: "Explain It Back",
    desc: "Teach Ecoli in 30s & get a clarity score",
    icon: Sparkles,
  },
  {
    id: "viva",
    label: "Oral Viva",
    desc: "Class 10–12 practical exam mock",
    icon: GraduationCap,
  },
  {
    id: "bilingual",
    label: "Bilingual Bridge",
    desc: "Mother-tongue intuition + English exam terms",
    icon: Languages,
  },
  {
    id: "walkthrough",
    label: "Stop Me If Wrong",
    desc: "Solve step-by-step aloud — Ecoli catches mistakes",
    icon: CheckCheck,
  },
];

export function LiveVoiceOverlay({
  open,
  onClose,
  languageCode,
  onLanguageChange,
  voiceMode,
  onVoiceModeChange,
  voiceState,
  audioLevel,
  liveTranscript,
  spokenSentences,
  activeSentenceIndex,
  muted,
  engineInfo,
  statusLabel,
  latestAssistantMessage,
  onStartListening,
  onStopSpeaking,
  onToggleMute,
  onReplayLast,
  onSubmitPrompt,
}: LiveVoiceOverlayProps) {
  const [typedDraft, setTypedDraft] = useState("");
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);

  const activeLang = getSpeechLanguage(languageCode);
  const liveMathLatex = spokenToLatex(liveTranscript || typedDraft);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (langPickerOpen) setLangPickerOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, langPickerOpen, onClose]);

  const orbScale =
    voiceState === "listening"
      ? 1 + audioLevel * 0.34
      : voiceState === "speaking"
      ? 1.08
      : voiceState === "thinking" || voiceState === "transcribing"
      ? 1.04
      : 1;

  const orbGlow =
    voiceState === "listening"
      ? "from-emerald-400 via-teal-400 to-amber-300 shadow-[0_0_80px_rgba(52,211,153,0.45)]"
      : voiceState === "speaking"
      ? "from-amber-300 via-orange-400 to-amber-500 shadow-[0_0_90px_rgba(251,191,36,0.5)]"
      : voiceState === "thinking" || voiceState === "transcribing"
      ? "from-sky-400 via-indigo-400 to-amber-300 shadow-[0_0_80px_rgba(56,189,248,0.4)]"
      : "from-stone-600 via-stone-700 to-stone-800 shadow-[0_0_40px_rgba(255,255,255,0.08)]";

  const stateHeadline =
    voiceState === "listening"
      ? muted
        ? "Microphone muted"
        : `Listening in ${activeLang.nativeName}…`
      : voiceState === "transcribing"
      ? "Understanding your voice…"
      : voiceState === "thinking"
      ? statusLabel || "Thinking…"
      : voiceState === "speaking"
      ? "Speaking — interrupt anytime by talking"
      : voiceState === "error"
      ? "Mic unavailable — you can still type below"
      : "Tap the orb and start talking";

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = typedDraft.trim();
    if (!t) return;
    setTypedDraft("");
    onSubmitPrompt(t);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Ecoli Live Voice Tutor"
          className="fixed inset-0 z-50 bg-[#07070a]/95 backdrop-blur-xl flex flex-col text-stone-100"
        >
          {/* Top Bar */}
          <header className="px-4 sm:px-6 h-16 border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Live Tutor
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-stone-400 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
                {engineInfo.engine === "indic-conformer"
                  ? "Neural Voice · Any Language"
                  : engineInfo.engine === "whisper-api"
                  ? "Neural Voice · Any Language"
                  : "Live Voice · Any Language"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Switcher */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLangPickerOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] text-xs font-medium text-stone-100 transition cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-300" />
                  <span>{activeLang.nativeName}</span>
                  <span className="text-stone-400 hidden sm:inline">({activeLang.name})</span>
                </button>

                {langPickerOpen && (
                  <div className="absolute right-0 mt-2 w-72 max-h-80 overflow-y-auto rounded-2xl bg-[#131318] border border-white/[0.12] shadow-2xl p-2 z-50">
                    <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                      23 Supported Languages (IndicConformer Ready)
                    </p>
                    <div className="grid grid-cols-1 gap-0.5">
                      {SPEECH_LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            onLanguageChange(lang.code);
                            setLangPickerOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition cursor-pointer ${
                            lang.code === activeLang.code
                              ? "bg-amber-400/15 text-amber-200 border border-amber-400/30"
                              : "text-stone-300 hover:bg-white/[0.06]"
                          }`}
                        >
                          <span className="font-medium">{lang.nativeName}</span>
                          <span className="text-stone-400 text-[11px]">{lang.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Live Voice Tutor"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-stone-300 hover:text-white transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back to Chat</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Learning Mode Pills */}
          <div className="px-4 pt-4 pb-2 flex items-center justify-center gap-2 flex-wrap shrink-0">
            {VOICE_MODES.map((m) => {
              const Icon = m.icon;
              const active = voiceMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onVoiceModeChange(m.id)}
                  title={m.desc}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? "bg-amber-400 text-black border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.28)]"
                      : "bg-white/[0.04] text-stone-300 border-white/[0.1] hover:border-white/25 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Center Interactive Stage */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col items-center justify-center gap-6">
            {/* Organic Reactive Orb */}
            <div className="relative flex flex-col items-center gap-4">
              <div className="relative w-40 h-40 flex items-center justify-center">
                {/* Outer breathing halo */}
                <motion.div
                  animate={{
                    scale: orbScale * 1.18,
                    opacity: voiceState === "idle" ? 0.15 : 0.35,
                  }}
                  transition={{ type: "spring", stiffness: 180, damping: 20 }}
                  className={`absolute inset-0 rounded-full bg-gradient-to-tr blur-2xl ${orbGlow}`}
                />
                {/* Core clickable orb */}
                <motion.button
                  type="button"
                  onClick={() => {
                    if (voiceState === "speaking") onStopSpeaking();
                    else if (voiceState === "idle" || voiceState === "error") onStartListening();
                  }}
                  animate={{ scale: orbScale }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  aria-label={
                    voiceState === "speaking"
                      ? "Interrupt tutor"
                      : "Start listening"
                  }
                  className={`relative w-28 h-28 rounded-full bg-gradient-to-br ${orbGlow} flex items-center justify-center text-black cursor-pointer border border-white/25`}
                >
                  {voiceState === "speaking" ? (
                    <Volume2 className="w-9 h-9 text-black animate-pulse" />
                  ) : voiceState === "listening" && !muted ? (
                    <Mic className="w-9 h-9 text-black" />
                  ) : (
                    <BookOpen className="w-8 h-8 text-black" />
                  )}
                </motion.button>
              </div>

              <div className="text-center space-y-1">
                <p className="text-sm font-medium text-stone-200">{stateHeadline}</p>
                <p className="text-xs text-stone-500">
                  {VOICE_MODES.find((m) => m.id === voiceMode)?.desc}
                </p>
              </div>
            </div>

            {/* Live Student Caption + Spoken Math -> KaTeX Preview */}
            {(liveTranscript || liveMathLatex) && (
              <div
                dir="auto"
                className="w-full max-w-xl rounded-2xl bg-white/[0.04] border border-white/[0.09] px-4 py-3 text-sm text-stone-200 text-center space-y-2 leading-[1.9]"
              >
                {liveTranscript && (
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-stone-500 block mb-1">
                      You said
                    </span>
                    “{liveTranscript}”
                  </div>
                )}
                {liveMathLatex && (
                  <div
                    dir="ltr"
                    className="rounded-xl bg-[#09090d] border border-amber-400/25 px-3 py-2 flex items-center justify-center gap-2 overflow-x-auto"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 shrink-0">
                      Live Math
                    </span>
                    <MathText latex={liveMathLatex} />
                  </div>
                )}
              </div>
            )}

            {/* Shared Live Scratchpad / Whiteboard */}
            {whiteboardOpen && (
              <VoiceWhiteboard
                compact
                onSendSketch={(dataUrl, caption) => {
                  setWhiteboardOpen(false);
                  onSubmitPrompt(caption || "Check my whiteboard sketch.", dataUrl);
                }}
              />
            )}

            {/* Latest Tutor Spoken Response with Synchronized Sentence Highlight */}
            {latestAssistantMessage ? (
              <div className="w-full max-w-2xl rounded-2xl bg-[#111116] border border-white/[0.1] p-4 sm:p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    Ecoli Tutor {voiceState === "speaking" ? "· Speaking live" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={onReplayLast}
                    className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-300 transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Replay
                  </button>
                </div>
                {voiceState === "speaking" && spokenSentences.length > 0 ? (
                  <div
                    dir="auto"
                    className="text-[15.5px] leading-[1.95] space-x-1"
                  >
                    {spokenSentences.map((sentence, idx) => (
                      <span
                        key={idx}
                        className={`inline transition-colors duration-200 rounded px-1 py-0.5 ${
                          idx === activeSentenceIndex
                            ? "bg-amber-400/20 text-amber-100 font-medium"
                            : idx < activeSentenceIndex
                            ? "text-stone-300"
                            : "text-stone-500"
                        }`}
                      >
                        {sentence}{" "}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div
                    dir="auto"
                    className="text-[15.5px] text-stone-100 leading-[1.95]"
                  >
                    <MarkdownMessage content={latestAssistantMessage.text} />
                  </div>
                )}
                {latestAssistantMessage.formulaLatex && (
                  <div
                    className={`rounded-xl bg-[#09090c] border px-4 py-3 flex justify-center overflow-x-auto transition ${
                      voiceState === "speaking"
                        ? "border-amber-400/50 shadow-[0_0_24px_rgba(251,191,36,0.16)]"
                        : "border-white/[0.08]"
                    }`}
                  >
                    <MathText latex={latestAssistantMessage.formulaLatex} display />
                  </div>
                )}
              </div>
            ) : (
              /* Language-native starter prompt */
              <div className="w-full max-w-xl text-center space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-stone-500">
                  Try saying or tapping
                </p>
                <button
                  type="button"
                  dir={activeLang.rtl ? "rtl" : "ltr"}
                  onClick={() => onSubmitPrompt(activeLang.samplePrompt)}
                  className="px-4 py-2.5 rounded-2xl bg-[#131318] hover:bg-[#1a1a22] border border-white/[0.1] hover:border-amber-400/40 text-xs sm:text-sm text-stone-200 transition cursor-pointer"
                >
                  “{activeLang.samplePrompt}”
                </button>
              </div>
            )}
          </div>

          {/* Bottom Controls + Type-Instead Fallback */}
          <footer className="px-4 sm:px-6 py-4 border-t border-white/[0.08] bg-[#0a0a0e] shrink-0">
            <div className="max-w-2xl mx-auto flex flex-col gap-3">
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    muted
                      ? "bg-rose-500/15 text-rose-300 border-rose-500/35"
                      : "bg-white/[0.06] text-stone-200 border-white/[0.12] hover:bg-white/[0.1]"
                  }`}
                >
                  {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {muted ? "Unmute" : "Mute"}
                </button>

                <button
                  type="button"
                  onClick={() => setWhiteboardOpen((v) => !v)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    whiteboardOpen
                      ? "bg-amber-400/20 text-amber-200 border-amber-400/45"
                      : "bg-white/[0.06] text-stone-200 border-white/[0.12] hover:bg-white/[0.1]"
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  {whiteboardOpen ? "Hide Whiteboard" : "Whiteboard"}
                </button>

                {voiceState === "speaking" ? (
                  <button
                    type="button"
                    onClick={() => {
                      onStopSpeaking();
                      onStartListening();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold transition cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Interrupt & Speak
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onStartListening}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold transition cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    {voiceState === "listening" ? "Listening…" : "Start Listening"}
                  </button>
                )}
              </div>

              <form onSubmit={handleTypedSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={typedDraft}
                  onChange={(e) => setTypedDraft(e.target.value)}
                  dir="auto"
                  placeholder={
                    activeLang.code === "en"
                      ? "Or type in any language…"
                      : `Or type in ${activeLang.name} or any language…`
                  }
                  className="focus-ring-none flex-1 rounded-full bg-white/[0.05] border border-white/[0.1] focus:border-amber-400/50 px-4 py-2 text-xs sm:text-sm text-stone-100 placeholder:text-stone-500"
                />
                <button
                  type="submit"
                  disabled={!typedDraft.trim()}
                  aria-label="Send voice prompt"
                  className="w-9 h-9 rounded-full bg-amber-400 disabled:bg-white/[0.06] text-black disabled:text-stone-600 flex items-center justify-center transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
