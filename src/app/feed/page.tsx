"use client";

import React, { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  Bookmark,
  Share2,
  Copy,
  ChevronUp,
  ChevronDown,
  Pause,
  Play,
  ExternalLink,
  Smartphone,
  RotateCcw,
} from "lucide-react";
import { SUBJECTS, SUBJECT_LIST } from "@/data/subjects";
import { SubjectId, EquationCard } from "@/types/ecoli";
import { useEcoli } from "@/context/EcoliContext";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";
import { EcoliLogo } from "@/components/EcoliLogo";
import { BottomNav } from "@/components/BottomNav";
import { MathText } from "@/components/MathText";
import { CardCanvasBackdrop } from "@/components/sims/CardCanvasBackdrop";

type FilterKey = "for_you" | SubjectId | "saved";

const SEGMENT_DURATION_MS = 10000;

function FeedContent() {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject") as FilterKey | null;

  const { state, markEquationSeen, toggleLike, toggleSave, resetSeen, dismissCoachmark } = useEcoli();
  const { updateScreen } = useEcoliAppState();

  const [equations, setEquations] = useState<EquationCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<FilterKey>(
    initialSubject && (initialSubject in SUBJECTS || initialSubject === "saved")
      ? initialSubject
      : "for_you"
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [segment, setSegment] = useState(0); // 0..3
  const [progress, setProgress] = useState(0); // 0..100
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadFeed = useCallback(() => {
    setLoadingCards(true);
    setLoadError(false);
    fetch("/api/ecoli")
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then((d) => setEquations(d.equations || []))
      .catch(() => setLoadError(true))
      .finally(() => setLoadingCards(false));
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const filteredCards = useMemo<EquationCard[]>(() => {
    if (filter === "for_you") return equations;
    if (filter === "saved") {
      return equations.filter((e) => state.savedEquationIds.includes(e.id));
    }
    return equations.filter((e) => e.subject === filter);
  }, [equations, filter, state.savedEquationIds]);

  const safeIndex = Math.min(cardIndex, Math.max(0, filteredCards.length - 1));
  const currentCard = filteredCards[safeIndex] ?? null;
  const currentSubject = currentCard ? SUBJECTS[currentCard.subject] : SUBJECTS.physics;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 1800);
  }, []);

  // Mark seen & publish active card to Co-Pilot screen context
  useEffect(() => {
    if (currentCard) {
      markEquationSeen(currentCard.id);
      updateScreen({
        activeEquationTitle: currentCard.title,
        activeEquationLatex: currentCard.latex,
      });
    }
  }, [currentCard, markEquationSeen, updateScreen]);

  const goNextCard = useCallback(() => {
    if (filteredCards.length === 0) return;
    setCardIndex((idx) => (idx + 1) % filteredCards.length);
    setSegment(0);
    setProgress(0);
  }, [filteredCards.length]);

  const goPrevCard = useCallback(() => {
    if (filteredCards.length === 0) return;
    setCardIndex((idx) => (idx - 1 + filteredCards.length) % filteredCards.length);
    setSegment(0);
    setProgress(0);
  }, [filteredCards.length]);

  const goNextSegment = useCallback(() => {
    if (segment < 3) {
      setSegment((s) => s + 1);
      setProgress(0);
    } else {
      goNextCard();
    }
  }, [segment, goNextCard]);

  const goPrevSegment = useCallback(() => {
    if (segment > 0) {
      setSegment((s) => s - 1);
      setProgress(0);
    } else {
      goPrevCard();
    }
  }, [segment, goPrevCard]);

  // Story timer
  useEffect(() => {
    if (!currentCard || paused || !state.dismissedCoachmark) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (100 / (SEGMENT_DURATION_MS / 100));
        if (next >= 100) {
          return 100;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [currentCard, paused, state.dismissedCoachmark]);

  useEffect(() => {
    if (progress >= 100) {
      goNextSegment();
    }
  }, [progress, goNextSegment]);

  // Keyboard shortcuts: ↑ ↓ ← → Space L S
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        goNextCard();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goPrevCard();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNextSegment();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrevSegment();
      } else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === "l" && currentCard) {
        toggleLike(currentCard.id);
      } else if (e.key.toLowerCase() === "s" && currentCard) {
        const wasSaved = state.savedEquationIds.includes(currentCard.id);
        toggleSave(currentCard.id);
        showToast(wasSaved ? "Removed from saved" : "Saved");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNextCard, goPrevCard, goNextSegment, goPrevSegment, currentCard, toggleLike, toggleSave, state.savedEquationIds, showToast]);

  const handleCopyLatex = () => {
    if (!currentCard) return;
    navigator.clipboard?.writeText(currentCard.latex).catch(() => {});
    showToast("LaTeX copied");
  };

  const handleShare = () => {
    if (!currentCard) return;
    const url = `${window.location.origin}/equation/${currentCard.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast("Link copied");
  };

  const isLiked = currentCard ? state.likedEquationIds.includes(currentCard.id) : false;
  const isSaved = currentCard ? state.savedEquationIds.includes(currentCard.id) : false;

  const segmentMeta = currentCard
    ? currentCard.variant === "worked_example"
      ? [
          { title: "The problem", hint: "Tap to solve it" },
          { title: "Solve it", hint: "Tap to see each term" },
          { title: "Each term", hint: "Tap for why it works" },
          { title: "Why it exists", hint: "Tap for next equation →" },
        ]
      : [
          { title: "Equation", hint: "Tap for what it means" },
          { title: "What it says", hint: "Tap to break it down" },
          { title: "Each term", hint: "Tap for an example" },
          { title: "Try it", hint: "Tap for next equation →" },
        ]
    : [];

  return (
    <div className="min-h-screen bg-dot-grid text-slate-50 flex items-center justify-center relative overflow-hidden">
      {/* Dynamic Ambient Halo behind phone */}
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${currentSubject.glowRgba} 0%, transparent 52%)`,
        }}
      />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-0 md:px-6 lg:px-10 h-screen flex items-center justify-center lg:justify-between gap-8">
        {/* ================= LEFT RAIL (DESKTOP) ================= */}
        <aside className="hidden lg:flex flex-col justify-between w-[270px] h-[min(860px,92vh)] py-4 shrink-0">
          <div className="space-y-5">
            <div>
              <Link href="/" className="inline-block hover:opacity-90 transition">
                <EcoliLogo size={32} />
              </Link>
              <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
                Fall into equations. Interactive STEM &amp; AI, one swipe at a time.
              </p>
            </div>

            {/* Daily Challenge Promo Badge */}
            <Link
              href="/challenge"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#0e111d] border border-amber-400/25 hover:border-amber-400/50 transition group"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400/20 to-cyan-400/20 border border-white/10 flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-amber-300" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                  Daily Puzzle
                </p>
                <p className="text-xs font-bold text-white truncate">60-Second Challenge</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" />
            </Link>

            {/* Subject Filter List */}
            <div className="space-y-1">
              <FilterRow
                active={filter === "for_you"}
                dotGradient
                label="For you"
                count={String(equations.length)}
                onClick={() => {
                  setFilter("for_you");
                  setCardIndex(0);
                  setSegment(0);
                  setProgress(0);
                }}
              />
              {SUBJECT_LIST.map((s) => {
                const count = equations.filter((e) => e.subject === s.id).length;
                return (
                  <FilterRow
                    key={s.id}
                    active={filter === s.id}
                    dotColor={s.color}
                    label={s.name}
                    count={String(count)}
                    onClick={() => {
                      setFilter(s.id);
                      setCardIndex(0);
                      setSegment(0);
                      setProgress(0);
                    }}
                  />
                );
              })}
              <FilterRow
                active={filter === "saved"}
                dotColor="#f59e0b"
                label="Saved"
                count={String(state.savedEquationIds.length)}
                onClick={() => {
                  setFilter("saved");
                  setCardIndex(0);
                  setSegment(0);
                  setProgress(0);
                }}
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/[0.08]">
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">{state.seenEquationIds.length}</strong> equations
              seen. Progress saved locally on this device.
            </p>
            <button
              type="button"
              onClick={() => {
                resetSeen();
                setCardIndex(0);
                setSegment(0);
                showToast("Feed history reset");
              }}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white underline underline-offset-4"
            >
              <RotateCcw className="w-3 h-3" /> Start fresh
            </button>
          </div>
        </aside>

        {/* ================= CENTER PHONE FRAME ================= */}
        <main className="relative w-full md:w-[420px] h-screen md:h-[min(860px,94vh)] md:rounded-[30px] bg-[#0c0d12] md:border md:border-white/12 shadow-[0_24px_90px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden shrink-0">
          {/* Mobile Top Header & Horizontal Subject Strip */}
          <div className="lg:hidden px-4 pt-3 pb-2 border-b border-white/[0.06] bg-[#0b0c11]/90 space-y-2.5 z-20">
            <div className="flex items-center justify-between">
              <Link href="/">
                <EcoliLogo size={24} />
              </Link>
              <Link
                href="/you"
                className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold flex items-center justify-center"
              >
                XP
              </Link>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(["for_you", ...SUBJECT_LIST.map((s) => s.id), "saved"] as FilterKey[]).map((k) => {
                const label =
                  k === "for_you"
                    ? "For you"
                    : k === "saved"
                    ? `Saved (${state.savedEquationIds.length})`
                    : SUBJECTS[k].name;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setFilter(k);
                      setCardIndex(0);
                      setSegment(0);
                      setProgress(0);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      filter === k
                        ? "bg-white text-slate-950 font-semibold"
                        : "bg-white/[0.06] text-slate-300 border border-white/10"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card Viewport */}
          <div className="relative flex-1 overflow-hidden flex flex-col">
            {currentCard ? (
              <>
                {/* Background Subject Gradient & Canvas Animation */}
                <div
                  className="absolute inset-0 transition-colors duration-500"
                  style={{
                    background: `radial-gradient(120% 80% at 50% 20%, ${currentSubject.bgTint} 0%, #0d0e14 68%)`,
                  }}
                />
                <div className="absolute inset-0 opacity-75">
                  <CardCanvasBackdrop
                    preset={currentCard.canvasPreset}
                    color={currentSubject.color}
                    paused={paused}
                  />
                </div>

                {/* Top 4-Segment Story Progress Bar */}
                <div
                  role="tablist"
                  aria-label="Equation segments"
                  className="relative z-20 grid grid-cols-4 gap-1.5 px-3.5 pt-3.5"
                >
                  {[0, 1, 2, 3].map((i) => {
                    const fillPct = i < segment ? 100 : i === segment ? progress : 0;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setSegment(i);
                          setProgress(0);
                        }}
                        aria-label={`Slide ${i + 1}`}
                        className="h-1 rounded-full bg-white/20 overflow-hidden"
                      >
                        <div
                          className="h-full bg-white rounded-full transition-[width] duration-100"
                          style={{ width: `${fillPct}%` }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Main Interactive Tap Area */}
                <div
                  className="relative z-10 flex-1 px-6 py-5 flex flex-col justify-center cursor-pointer select-none overflow-y-auto no-scrollbar"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const relX = (e.clientX - rect.left) / rect.width;
                    if (relX < 0.32) goPrevSegment();
                    else goNextSegment();
                  }}
                  onDoubleClick={() => {
                    toggleLike(currentCard.id);
                    showToast("Liked");
                  }}
                >
                  {/* SLIDE 0: EQUATION OR WORKED PROBLEM */}
                  {segment === 0 && (
                    <div className="space-y-5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-slate-950"
                          style={{ backgroundColor: currentSubject.color }}
                        >
                          {currentSubject.name}
                        </span>
                        <span className="text-xs text-slate-300 font-medium">
                          {currentCard.topicLabel}
                        </span>
                      </div>

                      <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
                        {currentCard.title}
                      </h1>

                      <div className="py-4 px-4 rounded-2xl bg-black/35 backdrop-blur-md border border-white/10 text-center text-xl sm:text-2xl text-white shadow-inner">
                        <MathText latex={currentCard.latex} display />
                      </div>

                      {currentCard.variant === "worked_example" ? (
                        <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 text-sm text-slate-100 leading-relaxed">
                          {currentCard.workedExample.prompt}
                        </div>
                      ) : (
                        <p className="text-base text-slate-200 leading-relaxed font-medium">
                          {currentCard.hook}
                        </p>
                      )}
                    </div>
                  )}

                  {/* SLIDE 1: WHAT IT SAYS / SOLVE IT */}
                  {segment === 1 && (
                    <div className="space-y-4">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                        {currentCard.variant === "worked_example" ? "Step-by-step solution" : "Why it exists"}
                      </span>
                      <h2 className="text-2xl font-extrabold text-white">{currentCard.title}</h2>

                      {currentCard.variant === "worked_example" ? (
                        <div className="space-y-3">
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {currentCard.workedExample.prompt}
                          </p>
                          <div className="space-y-2.5 rounded-2xl bg-black/40 border border-white/10 p-4">
                            {currentCard.workedExample.stepsLatex.map((st, idx) => (
                              <div key={idx} className="text-base text-white">
                                <MathText latex={st} display />
                              </div>
                            ))}
                          </div>
                          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-2.5 text-xs text-emerald-200 font-semibold">
                            Answer: {currentCard.workedExample.answer}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-sm text-slate-100 leading-relaxed">
                            {currentCard.whyItExists}
                          </p>
                          <div className="rounded-2xl bg-black/35 border border-white/10 p-4 text-sm text-slate-200 leading-relaxed">
                            {currentCard.plainEnglish}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SLIDE 2: EACH TERM */}
                  {segment === 2 && (
                    <div className="space-y-3.5">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                        Each term, decoded
                      </span>
                      <div className="py-2.5 px-3 rounded-xl bg-black/35 border border-white/10 text-center text-lg">
                        <MathText latex={currentCard.latex} />
                      </div>
                      <div className="space-y-2">
                        {currentCard.symbols.map((sym, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-3 rounded-xl bg-white/[0.06] border border-white/10 p-3"
                          >
                            <div className="w-12 h-9 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center text-base font-bold text-cyan-200 shrink-0">
                              <MathText latex={sym.symbol} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">{sym.name}</span>
                                {sym.unit && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                                    {sym.unit}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-300 mt-0.5">{sym.meaning}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SLIDE 3: WORKED EXAMPLE / DOMAIN LIMITS */}
                  {segment === 3 && (
                    <div className="space-y-4">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                        {currentCard.variant === "worked_example" ? "Intuition & limits" : "Worked example"}
                      </span>

                      {currentCard.variant === "worked_example" ? (
                        <div className="space-y-3">
                          <div className="rounded-2xl bg-black/35 border border-white/10 p-4 text-sm text-slate-200 leading-relaxed">
                            {currentCard.whyItExists}
                          </div>
                          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/25 p-4 text-xs text-amber-100 leading-relaxed">
                            <strong className="block text-amber-300 mb-1">When it stops working</strong>
                            {currentCard.whenItStopsWorking}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-sm text-slate-100 leading-relaxed">
                            {currentCard.workedExample.prompt}
                          </p>
                          <div className="space-y-2 rounded-2xl bg-black/40 border border-white/10 p-4">
                            {currentCard.workedExample.stepsLatex.map((st, idx) => (
                              <div key={idx} className="text-sm text-white">
                                <MathText latex={st} display />
                              </div>
                            ))}
                          </div>
                          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-2.5 text-xs text-emerald-200 font-semibold">
                            Result: {currentCard.workedExample.answer}
                          </div>
                        </div>
                      )}

                      <Link
                        href={`/equation/${currentCard.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 pt-1"
                      >
                        Open full reference page <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Toast Notification */}
                {toast && (
                  <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-white text-slate-950 text-xs font-bold shadow-lg">
                    {toast}
                  </div>
                )}

                {/* Bottom Card Action Rail */}
                <div className="relative z-20 px-4 pb-3 pt-2 bg-gradient-to-t from-[#0b0c11] via-[#0b0c11]/85 to-transparent flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {segmentMeta[segment]?.title}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {segmentMeta[segment]?.hint}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <ActionBtn
                      label={isLiked ? "1" : "Like"}
                      active={isLiked}
                      activeClass="text-rose-400"
                      onClick={() => toggleLike(currentCard.id)}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-400" : ""}`} />
                    </ActionBtn>
                    <ActionBtn
                      label={isSaved ? "Saved" : "Save"}
                      active={isSaved}
                      activeClass="text-amber-400"
                      onClick={() => {
                        toggleSave(currentCard.id);
                        showToast(isSaved ? "Removed" : "Saved");
                      }}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? "fill-amber-400" : ""}`} />
                    </ActionBtn>
                    <ActionBtn label="Share" onClick={handleShare}>
                      <Share2 className="w-4 h-4" />
                    </ActionBtn>
                    <ActionBtn label="LaTeX" onClick={handleCopyLatex}>
                      <Copy className="w-4 h-4" />
                    </ActionBtn>
                  </div>
                </div>

                {/* Quick Prev/Next Card Floating Arrows (right edge inside phone) */}
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={goPrevCard}
                    aria-label="Previous equation"
                    className="w-7 h-7 rounded-full bg-black/45 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:bg-black/70 transition"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume" : "Pause"}
                    className="w-7 h-7 rounded-full bg-black/45 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:bg-black/70 transition"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={goNextCard}
                    aria-label="Next equation"
                    className="w-7 h-7 rounded-full bg-black/45 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:bg-black/70 transition"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : loadingCards ? (
              <div className="flex-1 flex flex-col justify-center px-6 space-y-5">
                <div className="w-28 h-4 rounded-full bg-white/[0.08] animate-pulse" />
                <div className="w-3/4 h-8 rounded-xl bg-white/[0.08] animate-pulse" />
                <div className="w-full h-36 rounded-2xl bg-white/[0.05] animate-pulse" />
                <div className="w-2/3 h-4 rounded-lg bg-white/[0.05] animate-pulse" />
              </div>
            ) : loadError ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8 space-y-4">
                <h2 className="text-lg font-bold text-white">Couldn&apos;t load cards</h2>
                <p className="text-sm text-stone-400">
                  Check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={loadFeed}
                  className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs transition"
                >
                  Retry
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8 space-y-4">
                <Bookmark className="w-10 h-10 text-amber-400/70" />
                <h2 className="text-lg font-bold text-white">Nothing saved yet</h2>
                <p className="text-sm text-slate-400">
                  Tap Save or press S on any formula card to build your personal revision deck.
                </p>
                <button
                  type="button"
                  onClick={() => setFilter("for_you")}
                  className="px-5 py-2.5 rounded-full bg-white text-slate-950 font-bold text-xs"
                >
                  Back to Discover
                </button>
              </div>
            )}

            {/* First-visit Coachmark Overlay */}
            {!state.dismissedCoachmark && (
              <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
                <div className="rounded-3xl bg-[#131522] border border-white/15 p-6 space-y-4 max-w-xs w-full shadow-2xl">
                  <EcoliLogo size={26} />
                  <h2 className="text-lg font-extrabold text-white">How to scroll Ecoli</h2>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                    <li>• <strong className="text-white">↑ / ↓</strong> or arrows to switch equations.</li>
                    <li>• <strong className="text-white">Tap right / →</strong> to step deeper into meaning, terms &amp; examples.</li>
                    <li>• <strong className="text-white">Double-tap / L</strong> to like, <strong className="text-white">S</strong> to save.</li>
                    <li>• <strong className="text-white">Space</strong> to pause auto-advance.</li>
                  </ul>
                  <button
                    type="button"
                    onClick={dismissCoachmark}
                    className="w-full py-2.5 rounded-full bg-white text-slate-950 font-bold text-xs hover:bg-slate-200 transition"
                  >
                    Got it — start scrolling
                  </button>
                </div>
              </div>
            )}
          </div>

          <BottomNav />
        </main>

        {/* ================= RIGHT RAIL (DESKTOP) ================= */}
        <aside className="hidden lg:flex flex-col justify-between w-[270px] h-[min(860px,92vh)] py-4 shrink-0">
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Keyboard
              </h3>
              <div className="space-y-2.5 text-xs text-slate-300">
                <ShortcutRow keys={["↑", "↓"]} label="Previous or next equation" />
                <ShortcutRow keys={["←", "→"]} label="Step through explanation" />
                <ShortcutRow keys={["Space"]} label="Pause or resume" />
                <ShortcutRow keys={["L"]} label="Like equation" />
                <ShortcutRow keys={["S"]} label="Save to deck" />
              </div>
            </div>

            {currentCard && (
              <div className="pt-5 border-t border-white/[0.08] space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  On screen
                </h3>
                <div>
                  <p className="text-base font-bold text-white">{currentCard.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {currentSubject.name} · {currentCard.topicLabel} · {safeIndex + 1}/{filteredCards.length}
                  </p>
                </div>

                {/* Live Quick Symbol Reference (Upgrade over Horizon!) */}
                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-3.5 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    Quick Symbol Key
                  </p>
                  {currentCard.symbols.slice(0, 3).map((sym, i) => (
                    <div key={i} className="flex items-center justify-between text-xs gap-2 min-w-0">
                      <span className="text-white font-semibold truncate">
                        <MathText latex={sym.symbol} />{" "}
                        <span className="text-slate-400 font-normal">{sym.name}</span>
                      </span>
                      {sym.unit && (
                        <span className="font-mono text-[10px] text-slate-400 shrink-0 max-w-[96px] truncate">
                          {sym.unit}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <Link
                  href={`/equation/${currentCard.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  Open full 8-part page <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-400/20 p-4 space-y-2">
            <p className="text-xs font-bold text-amber-300">Want guided lessons?</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Switch to Voyage for interactive drag-to-learn courses across Physics, Maths, Chemistry &amp; AI.
            </p>
            <Link
              href="/voyage"
              className="inline-block text-xs font-bold text-white underline underline-offset-4"
            >
              Open Voyage →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function FeedPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050816]" />}>
      <FeedContent />
    </Suspense>
  );
}

function FilterRow({
  active,
  dotColor,
  dotGradient,
  label,
  count,
  onClick,
}: {
  active: boolean;
  dotColor?: string;
  dotGradient?: boolean;
  label: string;
  count: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition ${
        active
          ? "bg-white/[0.1] text-white font-bold"
          : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
      }`}
    >
      <span className="flex items-center gap-2.5">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={
            dotGradient
              ? { background: "linear-gradient(135deg, #38bdf8, #34d399, #fbbf24)" }
              : { backgroundColor: dotColor }
          }
        />
        {label}
      </span>
      <span className="font-mono text-[11px] text-slate-400">{count}</span>
    </button>
  );
}

function ActionBtn({
  children,
  label,
  active,
  activeClass = "",
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  active?: boolean;
  activeClass?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition ${
        active ? activeClass : "text-slate-300 hover:text-white"
      }`}
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

function ShortcutRow({ keys, label }: { keys: string[]; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-1 shrink-0">
        {keys.map((k) => (
          <kbd
            key={k}
            className="min-w-[24px] h-6 px-1.5 rounded-md bg-white/[0.07] border border-white/15 text-[11px] font-mono text-slate-200 flex items-center justify-center"
          >
            {k}
          </kbd>
        ))}
      </div>
      <span className="text-slate-400">{label}</span>
    </div>
  );
}
