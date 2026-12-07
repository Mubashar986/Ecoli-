"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronRight,
  ChevronLeft,
  Flame,
  Zap,
  Play,
  Lock,
  Check,
  X,
  Star,
} from "lucide-react";
import { VoyageSubjectId, VoyageWorld, VoyageLesson, LessonStep } from "@/types/ecoli";
import { useEcoli } from "@/context/EcoliContext";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { MathText } from "@/components/MathText";
import { VoyageSim, MiniGraphOption } from "@/components/sims/VoyageSim";

const COURSE_TABS: Array<{ id: VoyageSubjectId; label: string; activeBorder: string; activeText: string }> = [
  { id: "physics", label: "Physics", activeBorder: "border-sky-400/70 bg-sky-400/10", activeText: "text-sky-200" },
  { id: "maths", label: "Maths", activeBorder: "border-amber-400/70 bg-amber-400/10", activeText: "text-amber-200" },
  { id: "chemistry", label: "Chemistry", activeBorder: "border-emerald-400/70 bg-emerald-400/10", activeText: "text-emerald-200" },
  { id: "ai", label: "AI & ML", activeBorder: "border-orange-400/70 bg-orange-400/10", activeText: "text-orange-200" },
];

export default function VoyagePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] text-stone-400 flex items-center justify-center text-sm">
          Loading Voyage…
        </div>
      }
    >
      <VoyageContent />
    </Suspense>
  );
}

function VoyageContent() {
  const searchParams = useSearchParams();
  const { state, completeLesson } = useEcoli();
  const [allWorlds, setAllWorlds] = useState<VoyageWorld[]>([]);
  const [subject, setSubject] = useState<VoyageSubjectId>("physics");
  const [selectedWorldId, setSelectedWorldId] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<VoyageLesson | null>(null);

  useEffect(() => {
    fetch("/api/ecoli")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.voyageWorlds && Array.isArray(d.voyageWorlds) && d.voyageWorlds.length > 0) {
          setAllWorlds(d.voyageWorlds);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const worldParam = searchParams.get("world");
    const subjectParam = searchParams.get("subject") as VoyageSubjectId | null;
    if (subjectParam && COURSE_TABS.some((t) => t.id === subjectParam)) {
      setSubject(subjectParam);
    }
    if (worldParam) {
      const q = worldParam.toLowerCase().replace(/[-_]+/g, " ");
      const tokens = q.split(/\s+/).filter((t) => t.length > 2);
      const matched =
        allWorlds.find(
          (w) =>
            w.id.toLowerCase() === worldParam.toLowerCase() ||
            w.title.toLowerCase().includes(q) ||
            w.id.toLowerCase().includes(worldParam.toLowerCase())
        ) ||
        allWorlds.find((w) => {
          const hay = `${w.id} ${w.title} ${w.summary} ${w.subject}`.toLowerCase();
          return tokens.some((tk) => hay.includes(tk));
        });
      if (matched) {
        setSubject(matched.subject);
        setSelectedWorldId(matched.id);
      } else if (/chem|atom|molec|water|bond/.test(q)) {
        setSubject("chemistry");
      } else if (/math|calc|alg|parabola|deriv|integr/.test(q)) {
        setSubject("maths");
      } else if (/ai|ml|neural|attention|gradient|transformer/.test(q)) {
        setSubject("ai");
      }
    }
  }, [searchParams, allWorlds]);

  const worlds = useMemo(
    () => allWorlds.filter((w) => w.subject === subject),
    [allWorlds, subject]
  );
  const selectedWorld: VoyageWorld | null =
    allWorlds.find((w) => w.id === selectedWorldId) ?? null;

  // Next uncompleted lesson for this subject
  const nextLessonInfo = useMemo(() => {
    for (const w of worlds) {
      for (const u of w.units) {
        for (const l of u.lessons) {
          if (!state.completedLessonIds.includes(l.id)) {
            return { world: w, unit: u, lesson: l };
          }
        }
      }
    }
    const firstW = worlds[0];
    const firstU = firstW?.units[0];
    const firstL = firstU?.lessons[0];
    return firstW && firstU && firstL ? { world: firstW, unit: firstU, lesson: firstL } : null;
  }, [worlds, state.completedLessonIds]);

  // If inside an active lesson, render full interactive Lesson Player
  if (activeLesson) {
    return (
      <LessonPlayer
        lesson={activeLesson}
        streak={state.streak}
        onExit={() => setActiveLesson(null)}
        onComplete={(scorePct) => {
          completeLesson(
            activeLesson.id,
            activeLesson.unitId,
            activeLesson.title,
            scorePct,
            activeLesson.xpReward
          );
          setActiveLesson(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col">
      <DesktopTopNav
        rightSlot={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-bold text-amber-300">
              <Flame className="w-3.5 h-3.5 text-amber-400" /> {state.streak}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-bold text-emerald-300">
              <Zap className="w-3.5 h-3.5 text-emerald-400" /> {state.xp}
            </span>
          </div>
        }
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-7 space-y-6 pb-24 md:pb-12">
          {selectedWorld ? (
            /* ================= WORLD UNIT PATH VIEW ================= */
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setSelectedWorldId(null)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-slate-300 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" /> Worlds
              </button>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  World {selectedWorld.number}
                </p>
                <h1 className="text-2xl font-extrabold text-white mt-0.5">
                  {selectedWorld.title}
                </h1>
                <p className="text-sm text-slate-400 mt-1">{selectedWorld.summary}</p>
              </div>

              {/* Dotted Vertical Unit Path */}
              <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[35px] before:top-6 before:bottom-6 before:border-l-2 before:border-dashed before:border-white/15">
                {selectedWorld.units.map((unit) => {
                  const totalL = unit.lessons.length;
                  const doneL = unit.lessons.filter((l) =>
                    state.completedLessonIds.includes(l.id)
                  ).length;
                  const isLocked = totalL === 0;
                  const isDone = totalL > 0 && doneL === totalL;
                  const nextLesson =
                    unit.lessons.find((l) => !state.completedLessonIds.includes(l.id)) ??
                    unit.lessons[0];

                  return (
                    <div key={unit.id} className="relative flex items-start gap-4">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => nextLesson && setActiveLesson(nextLesson)}
                        className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition ${
                          isDone
                            ? "bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.35)]"
                            : isLocked
                            ? "bg-[#1a1814] border-2 border-dashed border-white/20 text-slate-500 cursor-not-allowed"
                            : "bg-[#1c170f] border-2 border-amber-400 text-amber-400 shadow-[0_0_26px_rgba(245,158,11,0.4)] hover:scale-105"
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-6 h-6" />
                        ) : isLocked ? (
                          <Lock className="w-5 h-5" />
                        ) : (
                          <Play className="w-6 h-6 fill-amber-400 ml-0.5" />
                        )}
                      </button>

                      <div className="flex-1 rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              isDone
                                ? "bg-emerald-400/20 text-emerald-300"
                                : isLocked
                                ? "bg-white/10 text-slate-400"
                                : "bg-emerald-400/20 text-emerald-200"
                            }`}
                          >
                            {isDone ? "Star Lit" : isLocked ? "Coming soon" : "Up next"}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            {totalL > 0 ? `${doneL}/${totalL} lessons` : "Preview"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white">{unit.title}</h3>
                        <p className="text-xs text-slate-400">{unit.summary}</p>
                        <div className="pt-1 text-xs text-cyan-200">
                          <MathText latex={unit.heroLatex} />
                        </div>

                        {!isLocked && (
                          <div className="pt-2 flex flex-wrap gap-2">
                            {unit.lessons.map((l) => {
                              const done = state.completedLessonIds.includes(l.id);
                              return (
                                <button
                                  key={l.id}
                                  type="button"
                                  onClick={() => setActiveLesson(l)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                                    done
                                      ? "bg-emerald-500/15 border border-emerald-400/30 text-emerald-200"
                                      : "bg-amber-500 text-slate-950 hover:bg-amber-400"
                                  }`}
                                >
                                  {done ? <Check className="w-3.5 h-3.5" /> : <Play className="w-3 h-3 fill-current" />}
                                  {l.title} · {l.durationMins}m
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ================= VOYAGE COURSE DASHBOARD ================= */
            <>
              <div>
                <h1 className="text-2xl font-extrabold text-white">Voyage</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Learn science &amp; AI by moving it. Drag live pictures, then master the formula.
                </p>
              </div>

              {/* 4 Course Switcher Pills */}
              <div className="grid grid-cols-4 gap-2">
                {COURSE_TABS.map((tab) => {
                  const active = subject === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSubject(tab.id)}
                      className={`py-2 px-2 rounded-full text-xs font-bold border transition ${
                        active
                          ? `${tab.activeBorder} ${tab.activeText}`
                          : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Hero Start / Continue Card */}
              {nextLessonInfo && (
                <div className="rounded-3xl bg-[#191611] border border-amber-400/25 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                        {state.completedLessonIds.length > 0 ? "Continue" : "Start here"} · World{" "}
                        {nextLessonInfo.world.number}
                      </p>
                      <h2 className="text-xl font-extrabold text-white">
                        {nextLessonInfo.lesson.title}
                      </h2>
                      <p className="text-xs text-slate-400">
                        {nextLessonInfo.unit.title} · {nextLessonInfo.lesson.durationMins} min · +
                        {nextLessonInfo.lesson.xpReward} XP
                      </p>
                    </div>
                    {/* Mini SVG Graph Thumbnail */}
                    <svg viewBox="0 0 80 48" className="w-20 h-12 shrink-0 opacity-85">
                      <line x1="6" y1="42" x2="74" y2="42" stroke="rgba(255,255,255,0.25)" />
                      <line x1="6" y1="6" x2="6" y2="42" stroke="rgba(255,255,255,0.25)" />
                      <path d="M 8 38 L 70 10" stroke="#34d399" strokeWidth="2.5" fill="none" />
                      <circle cx="42" cy="22" r="4" fill="#f59e0b" />
                    </svg>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveLesson(nextLessonInfo.lesson)}
                    className="w-full py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-[0_0_24px_rgba(245,158,11,0.3)]"
                  >
                    {state.completedLessonIds.length > 0 ? "Continue" : "Start"}
                    <Play className="w-4 h-4 fill-slate-950" />
                  </button>
                </div>
              )}

              {/* Worlds List */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  All {COURSE_TABS.find((t) => t.id === subject)?.label} worlds
                </h3>
                {worlds.map((world) => {
                  const totalLessons = world.units.reduce((acc, u) => acc + u.lessons.length, 0);
                  const doneLessons = world.units.reduce(
                    (acc, u) =>
                      acc +
                      u.lessons.filter((l) => state.completedLessonIds.includes(l.id)).length,
                    0
                  );
                  const litUnits = world.units.filter((u) =>
                    state.completedUnitIds.includes(u.id)
                  ).length;
                  const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;

                  return (
                    <button
                      key={world.id}
                      type="button"
                      onClick={() => setSelectedWorldId(world.id)}
                      className="w-full text-left rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 p-4 flex items-center gap-4 transition"
                    >
                      <span
                        className="w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-slate-950 text-base shrink-0"
                        style={{ backgroundColor: world.accentColor }}
                      >
                        {world.number}
                      </span>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <h4 className="text-base font-bold text-white">{world.title}</h4>
                        <p className="text-xs text-slate-400 line-clamp-2">{world.summary}</p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {litUnits} of {world.units.length} units lit · {doneLessons}/{totalLessons} lessons
                        </p>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400 transition-all"
                            style={{ width: `${Math.max(pct, doneLessons > 0 ? 8 : 0)}%` }}
                          />
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="text-center pt-2 text-[11px] text-slate-500">
                {allWorlds.reduce(
                  (acc, w) => acc + w.units.reduce((uAcc, u) => uAcc + u.lessons.length, 0),
                  0
                )}{" "}
                interactive lessons available now across 4 courses.
              </div>
            </>
          )}
        </main>

        <div className="md:hidden fixed bottom-0 inset-x-0 z-30">
          <BottomNav />
        </div>
    </div>
  );
}

/* ============================================================================
   INTERACTIVE LESSON ENGINE (LEARN · TRY IT · QUICK CHECK · PREDICT · RETRY)
   ============================================================================ */
function LessonPlayer({
  lesson,
  streak,
  onExit,
  onComplete,
}: {
  lesson: VoyageLesson;
  streak: number;
  onExit: () => void;
  onComplete: (scorePct: number) => void;
}) {
  const [queue, setQueue] = useState<Array<{ step: LessonStep; isRetry: boolean }>>(() =>
    lesson.steps.map((step) => ({ step, isRetry: false }))
  );
  const [index, setIndex] = useState(0);
  const [sliderValues, setSliderValues] = useState<Record<string, number>>({});
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [firstTryTotal, setFirstTryTotal] = useState(0);
  const [firstTryRight, setFirstTryRight] = useState(0);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentItem = queue[index];
  const step = currentItem?.step;
  const progressPct = Math.round(((index + (finished ? 1 : 0)) / queue.length) * 100);

  // Merge default slider values for current try_it step
  const mergedValues = useMemo(() => {
    const out: Record<string, number> = { ...sliderValues };
    if (step?.type === "try_it") {
      for (const s of step.sliders) {
        if (out[s.key] === undefined) out[s.key] = s.defaultValue;
      }
    }
    return out;
  }, [step, sliderValues]);

  const handleCheck = () => {
    if (!step || (step.type !== "mcq_text" && step.type !== "mcq_svg") || selectedOpt === null) {
      return;
    }
    const isCorrect = selectedOpt === step.correctIndex;
    setChecked(true);

    if (!currentItem.isRetry) {
      setFirstTryTotal((n) => n + 1);
      if (isCorrect) setFirstTryRight((n) => n + 1);
    }

    if (!isCorrect) {
      // Spaced repetition: re-queue missed question at end of lesson!
      setQueue((q) => [...q, { step, isRetry: true }]);
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setChecked(false);
    if (index + 1 >= queue.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const scorePct = firstTryTotal > 0 ? Math.round((firstTryRight / firstTryTotal) * 100) : 100;

  // LESSON COMPLETE REWARD SCREEN
  if (finished) {
    return (
      <div className="min-h-screen bg-dot-grid flex items-center justify-center p-4">
        <div className="w-full max-w-[460px] rounded-[30px] bg-[#13110d] border border-amber-400/25 p-8 text-center space-y-6 shadow-[0_24px_90px_rgba(0,0,0,0.85)]">
          <div className="w-20 h-20 mx-auto rounded-full bg-amber-400/15 border-2 border-amber-400 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.35)]">
            <Star className="w-10 h-10 text-amber-400 fill-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Lesson complete</h1>
            <p className="text-sm text-slate-400 mt-1">{lesson.title}</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
              <p className="text-lg font-extrabold text-amber-400">{scorePct}%</p>
              <p className="text-[11px] text-slate-400">first tries</p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
              <p className="text-lg font-extrabold text-emerald-400">+{lesson.xpReward} XP</p>
              <p className="text-[11px] text-slate-400">earned</p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
              <p className="text-lg font-extrabold text-cyan-300">{Math.max(1, streak)}d</p>
              <p className="text-[11px] text-slate-400">streak</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onComplete(scorePct)}
            className="w-full py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (!step) return null;

  const isQuiz = step.type === "mcq_text" || step.type === "mcq_svg";
  const isCorrect = isQuiz && checked && selectedOpt === step.correctIndex;

  return (
    <div className="min-h-screen bg-dot-grid flex items-center justify-center md:p-6">
      <div className="relative w-full md:max-w-[560px] min-h-screen md:min-h-[760px] md:max-h-[92vh] md:rounded-[30px] bg-[#13110d] md:border md:border-white/12 shadow-[0_24px_90px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden">
        {/* Progress Header */}
        <header className="px-5 pt-5 pb-3 flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setShowLeaveModal(true)}
            aria-label="Leave lesson"
            className="text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            {index + 1}/{queue.length}
          </span>
        </header>

        {/* Step Body */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
            {currentItem.isRetry ? "TRY AGAIN · SPACED REPETITION" : step.eyebrow}
          </p>

          {/* LEARN STEP */}
          {step.type === "learn" && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-white leading-snug">{step.title}</h2>
              <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                {step.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              {step.formulaLatex && (
                <div className="py-3 px-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center text-lg">
                  <MathText latex={step.formulaLatex} />
                </div>
              )}
              <VoyageSim simId={step.simId} values={{}} interactiveMode={false} />
            </div>
          )}

          {/* TRY IT SLIDER STEP */}
          {step.type === "try_it" && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-white leading-snug">{step.title}</h2>
              <p className="text-sm text-slate-300">{step.prompt}</p>
              <VoyageSim simId={step.simId} values={mergedValues} interactiveMode />
              <div className="space-y-3">
                {step.sliders.map((s) => {
                  const val = mergedValues[s.key] ?? s.defaultValue;
                  return (
                    <div
                      key={s.key}
                      className="rounded-2xl bg-[#1a1813] border border-white/10 p-3.5 space-y-2"
                    >
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">{s.label}</span>
                        <span className="font-mono font-bold text-amber-300">
                          {val} {s.unit ?? ""}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={val}
                        onChange={(e) =>
                          setSliderValues((prev) => ({
                            ...prev,
                            [s.key]: Number(e.target.value),
                          }))
                        }
                        className="ecoli-slider"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MCQ TEXT */}
          {step.type === "mcq_text" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-white leading-snug">{step.prompt}</h2>
              {step.promptLatex && (
                <div className="py-2.5 px-4 rounded-xl bg-white/[0.04] border border-white/10 text-center">
                  <MathText latex={step.promptLatex} />
                </div>
              )}
              <div className="space-y-2.5">
                {step.options.map((opt, idx) => {
                  const isSel = selectedOpt === idx;
                  let style = "bg-[#1a1814] border-white/10 text-slate-100 hover:border-white/25";
                  if (checked) {
                    if (idx === step.correctIndex) {
                      style = "bg-emerald-500/15 border-emerald-400 text-emerald-100";
                    } else if (isSel) {
                      style = "bg-rose-500/15 border-rose-400 text-rose-100";
                    }
                  } else if (isSel) {
                    style = "bg-amber-500/15 border-amber-400 text-white";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={checked}
                      onClick={() => setSelectedOpt(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-2xl border text-sm font-medium transition ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MCQ GRAPHICAL 4-SVG */}
          {step.type === "mcq_svg" && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-white leading-snug">{step.prompt}</h2>
              <div className="grid grid-cols-2 gap-3">
                {step.graphOptions.map((g, idx) => {
                  const isSel = selectedOpt === idx;
                  let style = "bg-[#1a1814] border-white/10 hover:border-white/25";
                  if (checked) {
                    if (idx === step.correctIndex) {
                      style = "bg-emerald-500/15 border-emerald-400";
                    } else if (isSel) {
                      style = "bg-rose-500/15 border-rose-400";
                    }
                  } else if (isSel) {
                    style = "bg-amber-500/15 border-amber-400";
                  }
                  return (
                    <button
                      key={g.id}
                      type="button"
                      disabled={checked}
                      onClick={() => setSelectedOpt(idx)}
                      className={`p-3 rounded-2xl border transition ${style}`}
                    >
                      <MiniGraphOption preset={g.preset} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quiz Feedback Banner */}
          {isQuiz && checked && (
            <div
              className={`rounded-2xl border p-4 space-y-1.5 ${
                isCorrect
                  ? "bg-emerald-950/60 border-emerald-400/50"
                  : "bg-[#2a1a16] border-rose-400/50"
              }`}
            >
              <p
                className={`text-sm font-extrabold ${
                  isCorrect ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {isCorrect ? "Spot on!" : "Not quite, and that is how we learn."}
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">{step.explanation}</p>
              {!isCorrect && (
                <p className="text-[11px] text-slate-400 pt-1">
                  This one comes back near the end of the lesson.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="p-5 border-t border-white/[0.06]">
          {isQuiz && !checked ? (
            <button
              type="button"
              disabled={selectedOpt === null}
              onClick={handleCheck}
              className="w-full py-3.5 rounded-full bg-amber-500 disabled:bg-amber-500/30 disabled:text-slate-400 text-slate-950 font-extrabold text-sm transition"
            >
              Check
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className={`w-full py-3.5 rounded-full font-extrabold text-sm transition ${
                isQuiz && checked && !isCorrect
                  ? "bg-rose-400 hover:bg-rose-300 text-slate-950"
                  : "bg-amber-500 hover:bg-amber-400 text-slate-950"
              }`}
            >
              Continue
            </button>
          )}
        </div>

        {/* Leave Confirmation Modal */}
        {showLeaveModal && (
          <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="rounded-3xl bg-[#191611] border border-white/15 p-6 max-w-xs w-full space-y-4">
              <h3 className="text-lg font-extrabold text-white">Leave this lesson?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your progress inside this lesson will reset. Anything you already completed stays
                safe.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="w-full py-2.5 rounded-full bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Keep going
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="w-full py-2.5 rounded-full border border-white/15 text-slate-300 hover:text-white font-semibold text-xs"
                >
                  Leave
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
