"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { RotateCcw, ExternalLink, Trophy } from "lucide-react";
import { useEcoli } from "@/context/EcoliContext";
import { useAuth } from "@/context/AuthContext";
import { VoyageWorld, EquationCard } from "@/types/ecoli";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";

export default function YouPage() {
  const { state, resetAllProgress } = useEcoli();
  const { user, openAuthModal, logout } = useAuth();
  const [confirmReset, setConfirmReset] = useState(false);
  const [authBanner, setAuthBanner] = useState<string | null>(null);
  const [worlds, setWorlds] = useState<VoyageWorld[]>([]);
  const [equations, setEquations] = useState<EquationCard[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authParam = params.get("auth");
    if (authParam === "google_not_configured") {
      setAuthBanner(
        "Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local. Email Sign-In works immediately."
      );
    } else if (authParam === "google_unverified") {
      setAuthBanner("Your Google account email must be verified to sign in.");
    } else if (authParam === "google_error") {
      setAuthBanner("Google Sign-In could not be completed. Please try again or use Email Sign-In.");
    }
  }, []);

  useEffect(() => {
    fetch("/api/ecoli")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.voyageWorlds) setWorlds(d.voyageWorlds);
        if (d?.equations) setEquations(d.equations);
      })
      .catch(() => {});
  }, []);

  const totalLessons = useMemo(
    () => worlds.reduce((acc, w) => acc + w.units.reduce((uAcc, u) => uAcc + u.lessons.length, 0), 0),
    [worlds]
  );
  const level = Math.floor(state.xp / 100) + 1;
  const xpIntoLevel = state.xp % 100;
  const avgScore =
    state.recentLessons.length > 0
      ? Math.round(
          state.recentLessons.reduce((a, b) => a + b.scorePct, 0) / state.recentLessons.length
        )
      : 0;

  const savedEquations = equations.filter((e) => state.savedEquationIds.includes(e.id));

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col">
      <DesktopTopNav
        rightSlot={<span className="text-xs text-stone-400">Your Progress</span>}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-7 space-y-6 pb-24 md:pb-12">
          {authBanner && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-4 py-3 text-xs text-amber-200 flex items-center justify-between gap-3">
              <span>{authBanner}</span>
              <button
                type="button"
                onClick={() => setAuthBanner(null)}
                className="text-amber-300 hover:text-white font-bold shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          {/* Profile Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-14 h-14 rounded-full object-cover border border-amber-400/40"
                />
              ) : (
                <div className="w-14 h-14 shrink-0 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 text-stone-950 font-extrabold text-xl flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.28)]">
                  {(user?.name || user?.email || "E")[0].toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="text-xl font-extrabold text-white">
                  {user ? user.name : "Your Learning Journey"}
                </h1>
                <p className="text-xs text-stone-400">
                  {user
                    ? `${user.email} · Synced to your Ecoli account`
                    : "Sign in to sync your progress, saved 3D worlds, and streaks across devices"}
                </p>
              </div>
            </div>
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-stone-200 transition"
              >
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold transition"
              >
                Sign in / Continue with Google
              </button>
            )}
          </div>

          {/* Level Progress Bar */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-white">Level {level}</span>
              <span className="font-mono text-slate-400">{xpIntoLevel} / 100 XP</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all"
                style={{ width: `${Math.max(4, xpIntoLevel)}%` }}
              />
            </div>
          </div>

          {/* 6-Tile KPI Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <StatTile value={String(state.xp)} label="Total XP" />
            <StatTile value={String(state.streak)} label="Day streak" />
            <StatTile value={String(state.bestStreak)} label="Best streak" />
            <StatTile
              value={`${state.completedLessonIds.length}/${totalLessons}`}
              label="Lessons done"
            />
            <StatTile value={state.recentLessons.length ? `${avgScore}%` : "—"} label="Avg score" />
            <StatTile value={String(state.seenEquationIds.length)} label="Equations seen" />
          </div>

          {/* Worlds Progress */}
          <div className="space-y-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Worlds
            </h2>
            {worlds.map((w) => {
              const totalL = w.units.reduce((a, u) => a + u.lessons.length, 0);
              const doneL = w.units.reduce(
                (a, u) =>
                  a + u.lessons.filter((l) => state.completedLessonIds.includes(l.id)).length,
                0
              );
              const pct = totalL > 0 ? Math.round((doneL / totalL) * 100) : 0;
              return (
                <div
                  key={w.id}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">
                      {w.number}. {w.title}{" "}
                      <span className="text-slate-500 font-normal uppercase text-[10px] ml-1">
                        {w.subject}
                      </span>
                    </span>
                    <span className="font-mono text-slate-400">
                      {doneL}/{totalL}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(pct, doneL > 0 ? 8 : 0)}%`,
                        backgroundColor: w.accentColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Lessons */}
          {state.recentLessons.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Recent Lessons
              </h2>
              {state.recentLessons.slice(0, 4).map((r, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-white">{r.title}</span>
                  <span className="font-mono text-emerald-300">
                    {r.scorePct}% · +{r.xpEarned} XP
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Saved Equations */}
          <div className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Saved Equations ({savedEquations.length})
            </h2>
            {savedEquations.length === 0 ? (
              <p className="text-xs text-slate-500">
                Tap Save on any equation in the Feed to build your personal revision deck.
              </p>
            ) : (
              <div className="space-y-1.5">
                {savedEquations.map((eq) => (
                  <Link
                    key={eq.id}
                    href={`/equation/${eq.slug}`}
                    className="flex items-center justify-between rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-white">{eq.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Daily Challenge & Progress Reset with Confirmation */}
          <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-cyan-500/5 border border-amber-400/25 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Daily Visual Challenge</p>
                <p className="text-[11px] text-slate-400">
                  Test your intuition in a 60-second physics puzzle.
                </p>
              </div>
            </div>
            <Link
              href="/challenge"
              className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shrink-0 hover:bg-amber-400 transition"
            >
              Play
            </Link>
          </div>

          <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between">
            {confirmReset ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-300">Reset all XP &amp; progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold"
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.06] text-slate-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-300 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset progress
              </button>
            )}
          </div>
        </main>

        <div className="md:hidden fixed bottom-0 inset-x-0 z-30">
          <BottomNav />
        </div>
    </div>
  );
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5">
      <p className="text-xl font-extrabold text-white font-mono">{value}</p>
      <p className="text-[11px] text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}
