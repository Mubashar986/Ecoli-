"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, RefreshCw, Trophy, Link2, CheckCircle2, X, Mic, Volume2 } from "lucide-react";
import { VoyageSubjectId, VoyageUnit, VoyageWorld } from "@/types/ecoli";
import { useEcoli } from "@/context/EcoliContext";
import { useAuth } from "@/context/AuthContext";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { MathText } from "@/components/MathText";

interface SrsCard {
  cardId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  stability: number;
  reps: number;
  dueAt: string;
}

const TABS: Array<{ id: VoyageSubjectId; label: string }> = [
  { id: "physics", label: "Physics" },
  { id: "maths", label: "Maths" },
  { id: "chemistry", label: "Chemistry" },
  { id: "ai", label: "AI & ML" },
];

const CROSS_BRIDGES = [
  {
    title: "The Universal S-Curve",
    links: "Biology (Logistic Growth) ↔ AI (Sigmoid Neuron) ↔ Maths (Exponentials)",
    latex: "\\sigma(z) = \\frac{1}{1 + e^{-z}}",
  },
  {
    title: "Slope as Rate of Change",
    links: "Physics (Velocity v = dx/dt) ↔ Maths (Derivatives) ↔ AI (Gradient Descent)",
    latex: "v = \\frac{\\Delta x}{\\Delta t}",
  },
];

export default function SkyPage() {
  const { state } = useEcoli();
  const { user } = useAuth();
  const activeUserId = user?.id || "default-guest";
  const [subject, setSubject] = useState<VoyageSubjectId>("physics");
  const [allWorlds, setAllWorlds] = useState<VoyageWorld[]>([]);
  const [srsCards, setSrsCards] = useState<SrsCard[]>([]);
  const [retentionPct, setRetentionPct] = useState(0);
  const [dueCount, setDueCount] = useState(0);
  const [selected, setSelected] = useState<{ world: VoyageWorld; unit: VoyageUnit } | null>(null);

  const [drillOpen, setDrillOpen] = useState(false);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillPick, setDrillPick] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState(0);
  const [drillDone, setDrillDone] = useState(false);
  const [voiceSrsActive, setVoiceSrsActive] = useState(false);
  const [voiceSrsStatus, setVoiceSrsStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!drillOpen) {
      setVoiceSrsActive(false);
      setVoiceSrsStatus(null);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrillOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drillOpen]);

  const speakAndListenSrsCard = (card: SrsCard) => {
    if (typeof window === "undefined") return;
    setVoiceSrsActive(true);
    setVoiceSrsStatus("Reading question aloud…");
    const letters = ["A", "B", "C", "D"];
    const promptText = `${card.question}. ${card.options
      .map((o, i) => `Option ${letters[i] || i + 1}: ${o}`)
      .join(". ")}. Say A, B, C, or D.`;

    const startVoicePick = () => {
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
        setVoiceSrsStatus("Tap an option below (mic requires Chrome/Edge).");
        return;
      }
      const rec = new Rec();
      rec.lang = "en-US";
      rec.continuous = false;
      rec.interimResults = false;
      setVoiceSrsStatus('Listening… say "Option A", "B", "C", or "D"');
      rec.onresult = (e) => {
        const said = (e.results[0]?.[0]?.transcript || "").toLowerCase().trim();
        let picked = -1;
        if (/\b(a|1|one|first)\b/.test(said)) picked = 0;
        else if (/\b(b|2|two|second)\b/.test(said)) picked = 1;
        else if (/\b(c|3|three|third)\b/.test(said)) picked = 2;
        else if (/\b(d|4|four|fourth)\b/.test(said)) picked = 3;
        else {
          picked = card.options.findIndex((o) =>
            said.includes(o.toLowerCase().slice(0, 12))
          );
        }
        if (picked >= 0 && picked < card.options.length) {
          setVoiceSrsStatus(`Heard "${said}" → picked Option ${letters[picked]}`);
          void handleAnswer(picked);
          if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const feedback =
              picked === card.correctIndex
                ? `Correct! ${card.explanation}`
                : `Not quite. ${card.explanation}`;
            window.speechSynthesis.speak(new SpeechSynthesisUtterance(feedback));
          }
        } else {
          setVoiceSrsStatus(`Heard "${said}" — tap an option or try saying A, B, C, or D.`);
        }
      };
      rec.onerror = () => setVoiceSrsStatus("Couldn't hear clearly — tap an option or try again.");
      try {
        rec.start();
      } catch {
        setVoiceSrsStatus("Tap an option below.");
      }
    };

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(promptText);
      u.onend = () => startVoicePick();
      u.onerror = () => startVoicePick();
      window.speechSynthesis.speak(u);
    } else {
      startVoicePick();
    }
  };

  const loadData = async () => {
    try {
      const [ecoliRes, srsRes] = await Promise.all([
        fetch("/api/ecoli"),
        fetch(`/api/srs?userId=${encodeURIComponent(activeUserId)}`),
      ]);
      if (ecoliRes.ok) {
        const d = await ecoliRes.json();
        setAllWorlds(d.voyageWorlds || []);
      }
      if (srsRes.ok) {
        const s = await srsRes.json();
        setSrsCards(s.cards || []);
        setRetentionPct(s.retentionPct ?? 0);
        setDueCount(s.dueCount ?? 0);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUserId]);

  const worlds = useMemo(
    () => allWorlds.filter((w) => w.subject === subject),
    [allWorlds, subject]
  );
  const totalUnits = worlds.reduce((acc, w) => acc + w.units.length, 0);
  const litUnits = worlds.reduce(
    (acc, w) => acc + w.units.filter((u) => state.completedUnitIds.includes(u.id)).length,
    0
  );

  const handleAnswer = async (idx: number) => {
    const card = srsCards[drillIdx];
    if (!card || drillPick !== null) return;
    const correct = idx === card.correctIndex;
    setDrillPick(idx);
    if (correct) setDrillScore((s) => s + 1);

    await fetch("/api/srs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: activeUserId, cardId: card.cardId, correct }),
    }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col relative">
      <DesktopTopNav
        rightSlot={
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-amber-300">
            <Sparkles className="w-3.5 h-3.5" /> {litUnits}/{totalUnits} lit · {retentionPct}% memory
          </span>
        }
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 space-y-6 pb-24 md:pb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Your Living Sky</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Stars brighten as you complete units and stay vivid with spaced recall.
              </p>
            </div>
            <button
              type="button"
              disabled={srsCards.length === 0}
              onClick={() => {
                setDrillOpen(true);
                setDrillIdx(0);
                setDrillPick(null);
                setDrillScore(0);
                setDrillDone(false);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-extrabold text-xs shrink-0 transition shadow-[0_0_20px_rgba(245,158,11,0.3)]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Relight Sky {dueCount > 0 ? `(${dueCount} due)` : "(Review)"}
            </button>
          </div>

          <Link
            href="/challenge"
            className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-cyan-500/15 via-emerald-500/10 to-amber-500/10 border border-cyan-400/30 px-4 py-3 hover:border-cyan-400/60 transition"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/35 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4 text-amber-300" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-white">Daily 60-Second Visual Challenge</p>
                <p className="text-[11px] text-slate-300">
                  Tune sliders to hit today&apos;s physics target in 3 tries &amp; share your score.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-300 shrink-0" />
          </Link>

          <div className="grid grid-cols-4 gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSubject(t.id);
                  setSelected(null);
                }}
                className={`py-2 rounded-full text-xs font-bold border transition ${
                  subject === t.id
                    ? "border-cyan-400/70 bg-cyan-400/10 text-cyan-200"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-[#070a15] border border-white/10 p-4 space-y-5">
            {worlds.length === 0 ? (
              <div className="h-32 rounded-2xl bg-white/[0.03] animate-pulse" />
            ) : (
              worlds.map((world) => (
                <div key={world.id} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-slate-200">
                      {world.number}. {world.title}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {world.units.filter((u) => state.completedUnitIds.includes(u.id)).length}/
                      {world.units.length} lit
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 360 115"
                    className="w-full h-28 rounded-2xl bg-[#0b1022]/80 border border-white/[0.06]"
                  >
                    {[18, 62, 115, 190, 240, 295, 340].map((sx, i) => (
                      <circle
                        key={i}
                        cx={sx}
                        cy={15 + ((i * 37) % 85)}
                        r={1}
                        fill="rgba(255,255,255,0.22)"
                      />
                    ))}

                    {world.units.map((u, idx) => {
                      const next = world.units[idx + 1];
                      if (!next) return null;
                      const x1 = 30 + (u.starPos.x / 100) * 300;
                      const y1 = 15 + (u.starPos.y / 100) * 80;
                      const x2 = 30 + (next.starPos.x / 100) * 300;
                      const y2 = 15 + (next.starPos.y / 100) * 80;
                      const bothLit =
                        state.completedUnitIds.includes(u.id) &&
                        state.completedUnitIds.includes(next.id);
                      return (
                        <line
                          key={`${u.id}-${next.id}`}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={bothLit ? world.accentColor : "rgba(148,163,184,0.25)"}
                          strokeWidth={bothLit ? 2 : 1.2}
                          strokeDasharray={bothLit ? "none" : "3 3"}
                        />
                      );
                    })}

                    {world.units.map((u, idx) => {
                      const cx = 30 + (u.starPos.x / 100) * 300;
                      const cy = 15 + (u.starPos.y / 100) * 80;
                      const isLit = state.completedUnitIds.includes(u.id);
                      const isNext = !isLit && idx === 0 && u.lessons.length > 0;
                      const isSelected = selected?.unit.id === u.id;

                      return (
                        <g
                          key={u.id}
                          className="cursor-pointer"
                          onClick={() => setSelected({ world, unit: u })}
                        >
                          {(isLit || isNext || isSelected) && (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={isSelected ? 16 : 12}
                              fill={isLit ? "#fbbf24" : world.accentColor}
                              fillOpacity={isLit ? 0.25 : 0.16}
                            />
                          )}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isLit ? 6 : 4.5}
                            fill={isLit ? "#fef08a" : isNext ? "#ffffff" : "#475569"}
                            stroke={isSelected ? "#38bdf8" : "none"}
                            strokeWidth={2}
                          />
                          <text
                            x={cx}
                            y={cy + 18}
                            textAnchor="middle"
                            fill={isLit ? "#fef08a" : "#94a3b8"}
                            fontSize="9.5"
                            fontWeight={isLit || isNext ? "600" : "400"}
                          >
                            {u.title}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              ))
            )}
          </div>

          {selected && (
            <div className="rounded-2xl bg-[#161928] border border-cyan-400/30 p-4 flex items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  World {selected.world.number} · {selected.world.title}
                </p>
                <h3 className="text-base font-extrabold text-white">{selected.unit.title}</h3>
                <div className="text-xs text-slate-300">
                  <MathText latex={selected.unit.heroLatex} />
                </div>
              </div>
              <Link
                href={`/voyage?world=${encodeURIComponent(selected.world.id)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-500 text-slate-950 font-bold text-xs shrink-0 hover:bg-amber-400 transition"
              >
                Open unit <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="space-y-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-purple-300 inline-flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" /> Cross-Subject Bridges
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {CROSS_BRIDGES.map((b) => (
                <div
                  key={b.title}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1.5"
                >
                  <p className="text-xs font-bold text-white">{b.title}</p>
                  <p className="text-[11px] text-slate-400">{b.links}</p>
                  <div className="text-xs text-cyan-200 pt-1">
                    <MathText latex={b.latex} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Real DB-Backed Spaced Repetition Review Modal */}
        {drillOpen && srsCards[drillIdx] && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5">
            <div className="w-full max-w-md rounded-3xl bg-[#141521] border border-white/15 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                  Memory Recall · {drillIdx + 1}/{srsCards.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {!drillDone && drillPick === null && (
                    <button
                      type="button"
                      onClick={() => speakAndListenSrsCard(srsCards[drillIdx])}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                        voiceSrsActive
                          ? "bg-amber-400/20 text-amber-200 border-amber-400/40"
                          : "bg-white/[0.06] text-stone-200 border-white/10 hover:border-amber-400/40"
                      }`}
                    >
                      {voiceSrsActive ? <Volume2 className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                      Voice Review
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDrillOpen(false)}
                    aria-label="Close review modal"
                    className="text-slate-400 hover:text-white p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {voiceSrsStatus && !drillDone && (
                <p className="text-[11px] text-amber-200 bg-amber-400/10 border border-amber-400/25 rounded-xl px-3 py-1.5">
                  {voiceSrsStatus}
                </p>
              )}

              {drillDone ? (
                <div className="text-center space-y-4 py-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-xl font-extrabold text-white">Review Complete!</h3>
                  <p className="text-sm text-slate-300">
                    You recalled{" "}
                    <strong className="text-amber-300">
                      {drillScore}/{srsCards.length}
                    </strong>{" "}
                    concepts. Your next review intervals have been updated.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDrillOpen(false);
                      loadData();
                    }}
                    className="w-full py-3 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs"
                  >
                    Back to Your Sky
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-base font-bold text-white leading-snug">
                    {srsCards[drillIdx].question}
                  </h3>
                  <div className="space-y-2">
                    {srsCards[drillIdx].options.map((opt, idx) => {
                      const picked = drillPick === idx;
                      const correct = idx === srsCards[drillIdx].correctIndex;
                      let cls =
                        "bg-white/[0.04] border-white/10 text-slate-200 hover:border-white/25";
                      if (drillPick !== null) {
                        if (correct) cls = "bg-emerald-500/20 border-emerald-400 text-emerald-100";
                        else if (picked) cls = "bg-rose-500/20 border-rose-400 text-rose-100";
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={drillPick !== null}
                          onClick={() => handleAnswer(idx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {drillPick !== null && (
                    <div className="space-y-3 pt-1">
                      <p className="text-xs text-slate-300 bg-white/[0.04] rounded-xl p-3">
                        {srsCards[drillIdx].explanation}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (drillIdx + 1 >= srsCards.length) {
                            setDrillDone(true);
                          } else {
                            setDrillIdx((i) => i + 1);
                            setDrillPick(null);
                          }
                        }}
                        className="w-full py-2.5 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs"
                      >
                        {drillIdx + 1 >= srsCards.length ? "Finish Review" : "Next Question"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <div className="md:hidden fixed bottom-0 inset-x-0 z-30">
          <BottomNav />
        </div>
    </div>
  );
}
