"use client";

import React, { useState } from "react";
import { Sparkles, HeartHandshake, Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { TutorWidget } from "@/lib/masterySkill";
import { VoyageSim } from "@/components/sims/VoyageSim";
import { CustomEquationPlotter } from "@/components/sims/CustomEquationPlotter";
import { LiveArtifactFrame } from "@/components/tutor/LiveArtifactFrame";
import { MermaidBlock } from "@/components/tutor/MermaidBlock";
import {
  ThreeLiveArtifact,
  ThreeLiveSlider,
  ThreeLiveHotspot,
  ThreeLivePlayPill,
  ThreeLiveFixGoal,
  ThreeLiveScalePortal,
} from "@/components/tutor/ThreeLiveArtifact";

export type PopOutArtifact =
  | { kind: "html"; title: string; caption?: string; html: string }
  | { kind: "mermaid"; title: string; caption?: string; chart: string }
  | {
      kind: "three_live";
      title: string;
      caption?: string;
      script: string;
      sliders?: ThreeLiveSlider[];
      hotspots?: ThreeLiveHotspot[];
      playPills?: ThreeLivePlayPill[];
      playChallenge?: string;
      fixGoal?: ThreeLiveFixGoal;
      scalePortals?: ThreeLiveScalePortal[];
    };

interface TutorWidgetsProps {
  widgets: TutorWidget[];
  onQuickReply: (text: string, priorKnowledge?: number) => void;
  onPopOutArtifact?: (artifact: PopOutArtifact) => void;
}

export function TutorWidgets({ widgets, onQuickReply, onPopOutArtifact }: TutorWidgetsProps) {
  return (
    <div className="space-y-3 mt-3">
      {widgets.map((w, idx) => {
        if (w.type === "calibration_gate") {
          return <CalibrationWidget key={idx} widget={w} onSelect={onQuickReply} />;
        }
        if (w.type === "prediction_commit") {
          return <PredictionWidget key={idx} widget={w} onCommit={onQuickReply} />;
        }
        if (w.type === "inline_mcq") {
          return <InlineMcqWidget key={idx} widget={w} />;
        }
        if (w.type === "interactive_sim") {
          return <InlineSimWidget key={idx} widget={w} />;
        }
        if (w.type === "concept_diagram") {
          return <ConceptDiagramWidget key={idx} widget={w} />;
        }
        if (w.type === "live_artifact") {
          return (
            <LiveArtifactFrame
              key={idx}
              title={w.title}
              caption={w.caption}
              html={w.html}
              onPopOut={
                onPopOutArtifact
                  ? () =>
                      onPopOutArtifact({
                        kind: "html",
                        title: w.title,
                        caption: w.caption,
                        html: w.html,
                      })
                  : undefined
              }
            />
          );
        }
        if (w.type === "mermaid_diagram") {
          return (
            <MermaidBlock
              key={idx}
              title={w.title}
              chart={w.chart}
              caption={w.caption}
              onPopOut={
                onPopOutArtifact
                  ? () =>
                      onPopOutArtifact({
                        kind: "mermaid",
                        title: w.title,
                        caption: w.caption,
                        chart: w.chart,
                      })
                  : undefined
              }
            />
          );
        }
        if (w.type === "three_live_scene") {
          return (
            <ThreeLiveArtifact
              key={idx}
              title={w.title}
              caption={w.caption}
              script={w.script}
              sliders={w.sliders}
              hotspots={w.hotspots}
              playPills={w.playPills}
              playChallenge={w.playChallenge}
              fixGoal={w.fixGoal}
              scalePortals={w.scalePortals}
              onMeshClick={(_name, prompt) => onQuickReply(prompt)}
              onPopOut={
                onPopOutArtifact
                  ? () =>
                      onPopOutArtifact({
                        kind: "three_live",
                        title: w.title,
                        caption: w.caption,
                        script: w.script,
                        sliders: w.sliders,
                        hotspots: w.hotspots,
                        playPills: w.playPills,
                        playChallenge: w.playChallenge,
                        fixGoal: w.fixGoal,
                        scalePortals: w.scalePortals,
                      })
                  : undefined
              }
            />
          );
        }
        if (w.type === "visual_illustration") {
          return <VisualIllustrationWidget key={idx} widget={w} />;
        }
        if (w.type === "recovery_protocol") {
          return (
            <div
              key={idx}
              className="rounded-2xl bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 border border-emerald-400/35 p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
                <HeartHandshake className="w-4 h-4" /> Let&apos;s Slow Down &amp; Reset
              </div>
              <p className="text-xs text-slate-100 leading-relaxed">{w.normalizeText}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{w.originPain}</p>
              <p className="text-xs font-bold text-amber-300 pt-1">{w.tinyStepPrompt}</p>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

function CalibrationWidget({
  widget,
  onSelect,
}: {
  widget: Extract<TutorWidget, { type: "calibration_gate" }>;
  onSelect: (text: string, priorKnowledge?: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const levels = [
    { n: 0, title: "Brand new to me", desc: "Start from everyday intuition" },
    { n: 1, title: "I've heard of it", desc: "Give me the clear big picture" },
    { n: 2, title: "I know the basics", desc: "Help me apply it & spot traps" },
    { n: 3, title: "Challenge me deeply", desc: "Go straight to edge cases & math" },
  ];

  return (
    <div className="rounded-2xl bg-[#13141a] border border-amber-400/25 p-4 space-y-3 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
          Where should we start?
        </span>
        <span className="text-[11px] text-stone-400">Pick one to tailor this lesson</span>
      </div>
      <p className="text-sm font-semibold text-white leading-snug">{widget.question}</p>
      <div className="grid sm:grid-cols-2 gap-2">
        {levels.map((lv) => (
          <button
            key={lv.n}
            type="button"
            disabled={picked !== null}
            onClick={() => {
              setPicked(lv.n);
              onSelect(`My prior knowledge is Level ${lv.n} (${lv.title}) for ${widget.concept}.`, lv.n);
            }}
            className={`text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
              picked === lv.n
                ? "bg-amber-400/20 border-amber-400 text-amber-100"
                : "bg-white/[0.04] border-white/10 text-stone-200 hover:border-amber-400/45 hover:bg-white/[0.07] disabled:opacity-45"
            }`}
          >
            <p className="text-xs font-semibold">{lv.title}</p>
            <p className="text-[11px] text-stone-400 mt-0.5">{lv.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function PredictionWidget({
  widget,
  onCommit,
}: {
  widget: Extract<TutorWidget, { type: "prediction_commit" }>;
  onCommit: (text: string) => void;
}) {
  const [guess, setGuess] = useState("");
  const [locked, setLocked] = useState(false);

  const submit = () => {
    if (!guess.trim() || locked) return;
    setLocked(true);
    onCommit(`My prediction: ${guess.trim()}`);
  };

  return (
    <div className="rounded-2xl bg-[#191510] border border-amber-400/35 p-4 space-y-3 animate-fade-up">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-400">
        <Lock className="w-3.5 h-3.5" /> Take a Quick Guess
      </div>
      <p className="text-sm font-semibold text-white leading-relaxed">{widget.conflictPrompt}</p>
      {widget.hint && <p className="text-xs text-stone-400">{widget.hint}</p>}
      <div className="flex gap-2 rounded-xl bg-black/45 border border-white/15 focus-within:border-amber-400/60 focus-within:ring-2 focus-within:ring-amber-400/20 p-1 transition">
        <input
          type="text"
          value={guess}
          disabled={locked}
          onChange={(e) => setGuess(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Type your best guess in one sentence..."
          aria-label="Your prediction"
          className="flex-1 px-2.5 py-1.5 bg-transparent text-xs text-white placeholder:text-stone-500 focus-ring-none"
        />
        <button
          type="button"
          disabled={locked || !guess.trim()}
          onClick={submit}
          className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-stone-950 font-bold text-xs shrink-0 transition cursor-pointer"
        >
          {locked ? "Locked ✓" : "Lock in"}
        </button>
      </div>
    </div>
  );
}

function InlineMcqWidget({
  widget,
}: {
  widget: Extract<TutorWidget, { type: "inline_mcq" }>;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const isRight = picked === widget.correctIndex;

  return (
    <div className="rounded-2xl bg-[#141624] border border-white/12 p-4 space-y-3">
      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
        {widget.eyebrow}
      </p>
      <p className="text-sm font-bold text-white leading-snug">{widget.question}</p>
      <div className="space-y-2">
        {widget.options.map((opt, idx) => {
          const isSel = picked === idx;
          const isCorr = idx === widget.correctIndex;
          let cls = "bg-white/[0.04] border-white/10 text-slate-200 hover:border-white/25";
          if (picked !== null) {
            if (isCorr) cls = "bg-emerald-500/20 border-emerald-400 text-emerald-100";
            else if (isSel) cls = "bg-rose-500/20 border-rose-400 text-rose-100";
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(idx)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div
          className={`rounded-xl border p-3 text-xs leading-relaxed flex gap-2 ${
            isRight
              ? "bg-emerald-950/60 border-emerald-400/40 text-emerald-100"
              : "bg-rose-950/50 border-rose-400/40 text-rose-100"
          }`}
        >
          {isRight ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <span>{widget.explanation}</span>
        </div>
      )}
    </div>
  );
}

function InlineSimWidget({
  widget,
}: {
  widget: Extract<TutorWidget, { type: "interactive_sim" }>;
}) {
  const [vals, setVals] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const s of widget.sliders ?? []) init[s.key] = s.defaultValue;
    return init;
  });

  return (
    <div className="rounded-2xl bg-[#11131e] border border-cyan-400/25 p-4 space-y-3">
      <div>
        <p className="text-xs font-extrabold text-white">{widget.title}</p>
        <p className="text-[11px] text-slate-400 mt-0.5">{widget.caption}</p>
      </div>

      {widget.simId === "custom_plotter" ? (
        <CustomEquationPlotter initialExpr={widget.customExpr} compact />
      ) : (
        <>
          <VoyageSim simId={widget.simId} values={vals} interactiveMode />
          {widget.sliders && widget.sliders.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {widget.sliders.map((s) => (
                <div
                  key={s.key}
                  className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 space-y-1.5"
                >
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-slate-300">{s.label}</span>
                    <span className="text-amber-300 font-bold">
                      {vals[s.key]} {s.unit ?? ""}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={vals[s.key]}
                    onChange={(e) =>
                      setVals((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                    }
                    className="ecoli-slider"
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ConceptDiagramWidget({
  widget,
}: {
  widget: Extract<TutorWidget, { type: "concept_diagram" }>;
}) {
  return (
    <div className="rounded-2xl bg-[#101322] border border-purple-400/30 p-4 space-y-3">
      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300">
        <Sparkles className="w-3.5 h-3.5" /> {widget.title}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {widget.nodes.map((n, i) => (
          <React.Fragment key={n.id}>
            <div
              className={`rounded-xl px-3 py-2 border text-xs ${
                n.highlight
                  ? "bg-amber-500/15 border-amber-400 text-amber-100 shadow-[0_0_18px_rgba(245,158,11,0.2)]"
                  : "bg-white/[0.05] border-white/12 text-white"
              }`}
            >
              <p className="font-bold">{n.label}</p>
              {n.sub && <p className="text-[10px] text-slate-400">{n.sub}</p>}
            </div>
            {i < widget.nodes.length - 1 && (
              <span className="text-xs font-mono text-cyan-400">
                →{" "}
                {widget.edges[i]?.label ? (
                  <span className="text-[10px] text-slate-400 mr-1">
                    ({widget.edges[i].label})
                  </span>
                ) : null}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function VisualIllustrationWidget({
  widget,
}: {
  widget: Extract<TutorWidget, { type: "visual_illustration" }>;
}) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#12182b] to-[#0b101f] border border-cyan-400/25 p-4 space-y-2.5">
      <p className="text-xs font-extrabold text-cyan-200">{widget.title}</p>
      {widget.imageUrl ? (
        <img
          src={widget.imageUrl}
          alt={widget.title}
          className="w-full h-44 object-cover rounded-xl border border-white/10"
        />
      ) : widget.scene === "water_magnet" ? (
        <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#070b18]">
          <circle cx="160" cy="54" r="24" fill="#ef4444" />
          <text x="160" y="59" textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">
            O (−)
          </text>
          <line x1="142" y1="70" x2="118" y2="96" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <line x1="178" y1="70" x2="202" y2="96" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <circle cx="114" cy="100" r="14" fill="#38bdf8" />
          <text x="114" y="104" textAnchor="middle" fill="#050816" fontWeight="700" fontSize="11">
            H+
          </text>
          <circle cx="206" cy="100" r="14" fill="#38bdf8" />
          <text x="206" y="104" textAnchor="middle" fill="#050816" fontWeight="700" fontSize="11">
            H+
          </text>
        </svg>
      ) : widget.scene === "attention_spotlight" ? (
        <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#070b18]">
          <defs>
            <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          <polygon points="160,18 92,102 228,102" fill="url(#beam)" />
          <circle cx="160" cy="20" r="8" fill="#38bdf8" />
          {[
            { x: 52, w: "The", op: 0.35 },
            { x: 112, w: "cat", op: 0.95 },
            { x: 168, w: "sat", op: 0.7 },
            { x: 224, w: "on", op: 0.3 },
            { x: 272, w: "mat", op: 0.85 },
          ].map((tk) => (
            <g key={tk.w} opacity={tk.op}>
              <rect
                x={tk.x - 22}
                y="88"
                width="44"
                height="24"
                rx="8"
                fill="#1e293b"
                stroke="#38bdf8"
                strokeWidth={tk.op > 0.8 ? 1.8 : 0.8}
              />
              <text x={tk.x} y="104" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="600">
                {tk.w}
              </text>
            </g>
          ))}
        </svg>
      ) : widget.scene === "wave_ripple" ? (
        <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#070b18]">
          {[18, 34, 50, 68, 88].map((r, i) => (
            <circle
              key={r}
              cx="160"
              cy="65"
              r={r}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              opacity={0.7 - i * 0.12}
            />
          ))}
          <circle cx="160" cy="65" r="5" fill="#fbbf24" />
        </svg>
      ) : widget.scene === "bacteria_growth" ? (
        <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#070b18]">
          <path d="M 28 106 Q 150 104 205 64 T 292 22" fill="none" stroke="#34d399" strokeWidth="3" />
          {[
            { x: 56, y: 102 },
            { x: 130, y: 92 },
            { x: 196, y: 66 },
            { x: 264, y: 30 },
          ].map((pt, i) => (
            <rect key={i} x={pt.x - 10} y={pt.y - 5} width="20" height="10" rx="5" fill="#34d399" opacity={0.85} />
          ))}
        </svg>
      ) : (
        <svg viewBox="0 0 320 130" className="w-full h-32 rounded-xl bg-[#070b18]">
          <ellipse cx="160" cy="140" rx="165" ry="42" fill="#10b981" fillOpacity="0.35" stroke="#34d399" strokeWidth="2" />
          <circle cx="160" cy="36" r="14" fill="#fb7185" />
          <line x1="160" y1="54" x2="160" y2="86" stroke="#fbbf24" strokeWidth="3" strokeDasharray="4 3" />
          <polygon points="160,94 153,82 167,82" fill="#fbbf24" />
          <text x="215" y="70" fill="#fde68a" fontSize="11" fontWeight="700">
            Gravity Hug!
          </text>
        </svg>
      )}
      <p className="text-xs text-slate-300 leading-relaxed">{widget.caption}</p>
    </div>
  );
}
