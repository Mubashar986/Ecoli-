"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { SUBJECTS, SUBJECT_LIST } from "@/data/subjects";
import { SubjectId, EquationCard } from "@/types/ecoli";
import { EcoliLogo } from "@/components/EcoliLogo";
import { MathText } from "@/components/MathText";

export default function EquationsDirectoryPage() {
  const [equations, setEquations] = useState<EquationCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<SubjectId | "all">("all");

  useEffect(() => {
    fetch("/api/ecoli")
      .then((r) => r.json())
      .then((d) => setEquations(d.equations || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return equations.filter((eq) => {
      if (subject !== "all" && eq.subject !== subject) return false;
      if (!q) return true;
      return (
        eq.title.toLowerCase().includes(q) ||
        eq.topicLabel.toLowerCase().includes(q) ||
        eq.hook.toLowerCase().includes(q) ||
        eq.typedNotation.toLowerCase().includes(q)
      );
    });
  }, [equations, query, subject]);

  return (
    <div className="min-h-screen bg-[#050816] text-slate-50">
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#050816]/85 border-b border-white/[0.07]">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/">
            <EcoliLogo size={28} />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/voyage"
              className="text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Voyage
            </Link>
            <Link
              href="/feed"
              className="px-4 py-2 rounded-xl border border-white/15 hover:bg-white/5 text-xs font-semibold text-white transition"
            >
              Open the feed
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-12 space-y-8">
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            <Link href="/" className="hover:text-white">Home</Link> › All equations
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            All equations explained
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl">
            Every equation has its own deep-dive page with the formula, symbol &amp; SI unit table,
            plain-English intuition, worked example, historical origin, and domain limits.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search equations, topics, or notation..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#0d111f] border border-white/12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSubject("all")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                subject === "all"
                  ? "bg-white text-slate-950 border-white"
                  : "bg-white/[0.04] text-slate-300 border-white/10"
              }`}
            >
              All ({equations.length})
            </button>
            {SUBJECT_LIST.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubject(s.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition ${
                  subject === s.id
                    ? "bg-white text-slate-950 border-white"
                    : "bg-white/[0.04] text-slate-300 border-white/10"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 rounded-3xl bg-white/[0.04] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-[#0d101d] border border-white/10 p-10 text-center space-y-3">
            <p className="text-base font-bold text-white">No equations matched &ldquo;{query}&rdquo;</p>
            <p className="text-xs text-slate-400">
              Try searching by symbol, topic, or clear your filters to browse all {equations.length}{" "}
              equations.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSubject("all");
              }}
              className="px-4 py-2 rounded-full bg-white text-slate-950 font-bold text-xs"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {filtered.map((eq) => {
              const meta = SUBJECTS[eq.subject];
              return (
                <Link
                  key={eq.id}
                  href={`/equation/${eq.slug}`}
                  className="group rounded-3xl bg-[#0d101d] border border-white/10 hover:border-white/25 p-5 flex flex-col justify-between gap-4 transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        {meta.name} · {eq.topicLabel}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 transition" />
                    </div>
                    <h2 className="text-lg font-extrabold text-white group-hover:text-cyan-200 transition">
                      {eq.title}
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">{eq.hook}</p>
                  </div>

                  <div className="rounded-2xl bg-black/35 border border-white/[0.07] py-3 px-4 text-center text-base text-white">
                    <MathText latex={eq.latex} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
