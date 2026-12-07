"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Trophy, Share2, Check, RotateCcw } from "lucide-react";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { MathText } from "@/components/MathText";
import { useEcoli } from "@/context/EcoliContext";
import { useFeedback } from "@/components/ui/ToastProvider";

interface Attempt {
  angle: number;
  speed: number;
  range: number;
  err: number;
}

export default function DailyChallengePage() {
  const { awardBonusXp } = useEcoli();
  const { toast } = useFeedback();
  const [dateKey, setDateKey] = useState("");
  const [targetRange, setTargetRange] = useState(55.5);
  const [gravity, setGravity] = useState(9.8);
  const [tolerance, setTolerance] = useState(1.5);
  const [angle, setAngle] = useState(32);
  const [speed, setSpeed] = useState(21);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/challenge")
      .then((r) => r.json())
      .then((d) => {
        setDateKey(d.dateKey || "");
        setTargetRange(d.targetRange ?? 55.5);
        setGravity(d.gravity ?? 9.8);
        setTolerance(d.tolerance ?? 1.5);
        setAttempts(Array.isArray(d.attempts) ? d.attempts : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const rad = (angle * Math.PI) / 180;
  const vx = speed * Math.cos(rad);
  const vy = speed * Math.sin(rad);
  const tFlight = (2 * vy) / gravity;
  const currentRange = vx * tFlight;
  const solved = attempts.some((a) => a.err <= tolerance);
  const outOfTries = attempts.length >= 3 && !solved;

  const lastShot = attempts[attempts.length - 1];
  const shotPts: string[] = [];
  if (lastShot) {
    const sRad = (lastShot.angle * Math.PI) / 180;
    const svx = lastShot.speed * Math.cos(sRad);
    const svy = lastShot.speed * Math.sin(sRad);
    const st = (2 * svy) / gravity;
    for (let i = 0; i <= 40; i++) {
      const ti = (i / 40) * st;
      const px = 24 + ((svx * ti) / 95) * 312;
      const py = 148 - ((svy * ti - 0.5 * gravity * ti * ti) / 48) * 120;
      shotPts.push(`${px.toFixed(1)},${Math.max(10, py).toFixed(1)}`);
    }
  }

  const targetX = 24 + (targetRange / 95) * 312;

  const persistAttempts = (next: Attempt[]) => {
    setAttempts(next);
    fetch("/api/challenge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attempts: next }),
    }).catch(() => {});
  };

  const fire = () => {
    if (solved || outOfTries) return;
    const err = Math.abs(currentRange - targetRange);
    const next = [...attempts, { angle, speed, range: currentRange, err }];
    persistAttempts(next);
    if (err <= tolerance) {
      awardBonusXp(25);
      toast.success("Direct hit! +25 XP earned.");
    }
  };

  const shareScore = () => {
    const squares = attempts
      .map((a) => (a.err <= tolerance ? "🟩" : a.err <= 8 ? "🟨" : "🟥"))
      .join("");
    const text = `Ecoli Daily Challenge (${dateKey}) 🎯\nTarget: ${targetRange}m\nAttempts: ${attempts.length}/3 ${squares}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col">
      <DesktopTopNav />

      <main id="main-content" className="flex-1 max-w-2xl w-full mx-auto px-5 py-10 pb-24 md:pb-12 space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <Trophy className="w-3.5 h-3.5" /> Daily Visual Challenge {dateKey ? `· ${dateKey}` : ""}
          </span>
          <h1 className="text-3xl font-extrabold text-white">Land the Rover on Target</h1>
          <p className="text-sm text-slate-400">
            Tune launch angle θ and speed v₀ so the projectile lands within{" "}
            <strong className="text-white">±{tolerance} m</strong> of today&apos;s{" "}
            <strong className="text-emerald-300">{targetRange} m</strong> beacon. You have 3 launches.
          </p>
          <div className="pt-1 text-sm text-cyan-200">
            <MathText latex={`R = \\frac{v_0^2 \\sin(2\\theta)}{${gravity}}`} />
          </div>
        </div>

        <div className="rounded-3xl bg-[#121216] border border-white/12 p-5 space-y-4">
          {solved && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-xs text-emerald-100 font-semibold flex items-center justify-between animate-fade-up">
              <span>Direct hit! You nailed today&apos;s target within ±{tolerance} m.</span>
              <span className="text-emerald-300 font-mono">+25 XP</span>
            </div>
          )}
          {outOfTries && (
            <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 px-4 py-3 text-xs text-amber-100 font-semibold animate-fade-up">
              Out of launches — tap Retry to dial in the angle and speed again!
            </div>
          )}
          {loading ? (
            <div className="h-44 rounded-2xl bg-white/[0.04] animate-pulse" />
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Target Beacon: {targetRange} m</span>
                <span className="text-amber-300 font-bold">Launches: {attempts.length} / 3</span>
              </div>

              <svg
                viewBox="0 0 360 170"
                className="w-full h-44 rounded-2xl bg-[#070a15] border border-white/[0.06]"
              >
                <line x1={20} y1={148} x2={342} y2={148} stroke="rgba(255,255,255,0.22)" />
                <circle cx={targetX} cy={148} r={10} fill="#34d399" fillOpacity={0.22} />
                <circle cx={targetX} cy={148} r={5} fill="#34d399" />
                <text
                  x={targetX}
                  y={164}
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {targetRange}m
                </text>
                <circle cx={24} cy={148} r={4.5} fill="#38bdf8" />
                {shotPts.length > 0 && (
                  <polyline
                    fill="none"
                    stroke={solved ? "#34d399" : "#f59e0b"}
                    strokeWidth="2.8"
                    strokeDasharray="5 3"
                    points={shotPts.join(" ")}
                  />
                )}
              </svg>
            </>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Launch Angle θ</span>
                <span className="text-amber-300 font-bold">{angle}°</span>
              </div>
              <input
                type="range"
                aria-label="Launch angle in degrees"
                min={15}
                max={80}
                value={angle}
                disabled={solved || outOfTries}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="ecoli-slider"
              />
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">Launch Speed v₀</span>
                <span className="text-cyan-300 font-bold">{speed} m/s</span>
              </div>
              <input
                type="range"
                aria-label="Launch speed in meters per second"
                min={10}
                max={32}
                step={0.5}
                value={speed}
                disabled={solved || outOfTries}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="ecoli-slider"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!solved && !outOfTries ? (
              <button
                type="button"
                onClick={fire}
                className="flex-1 py-3.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition"
              >
                Launch Probe ({3 - attempts.length} left)
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={shareScore}
                  className="flex-1 py-3.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  {copied ? "Scorecard Copied!" : "Share Scorecard"}
                </button>
                <button
                  type="button"
                  onClick={() => persistAttempts([])}
                  className="px-5 py-3.5 rounded-full border border-white/15 text-slate-200 hover:bg-white/5 font-bold text-sm inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Retry
                </button>
              </>
            )}
          </div>

          {attempts.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/[0.08]">
              {attempts.map((a, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs font-mono px-3 py-2 rounded-xl bg-white/[0.03]"
                >
                  <span>
                    #{idx + 1} · θ={a.angle}°, v₀={a.speed} m/s
                  </span>
                  <span
                    className={
                      a.err <= tolerance
                        ? "text-emerald-400 font-bold"
                        : a.err <= 8
                        ? "text-amber-300"
                        : "text-rose-400"
                    }
                  >
                    Landed {a.range.toFixed(1)}m (off by {a.err.toFixed(1)}m)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <BottomNav mobileOnly />
    </div>
  );
}
