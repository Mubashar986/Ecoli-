"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Layers,
  Sparkles,
  SlidersHorizontal,
  BookOpen,
  Zap,
} from "lucide-react";
import { EcoliLogo } from "@/components/EcoliLogo";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { CardCanvasBackdrop } from "@/components/sims/CardCanvasBackdrop";
import { MathText } from "@/components/MathText";
import { VoyageSim } from "@/components/sims/VoyageSim";
import { SUBJECT_LIST } from "@/data/subjects";

const FLOATING_FORMULAS = [
  { latex: "F = ma", top: "14%", left: "8%" },
  { latex: "PV = nRT", top: "18%", right: "9%" },
  { latex: "i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi", bottom: "26%", left: "6%" },
  { latex: "e^{i\\pi} + 1 = 0", bottom: "22%", right: "8%" },
];

export default function LandingPage() {
  const [heroAngle, setHeroAngle] = useState(45);
  const [heroSpeed, setHeroSpeed] = useState(22);

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 relative overflow-hidden flex flex-col">
      <DesktopTopNav />
      <main id="main-content" className="flex-1">

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 px-5">
        <div className="absolute inset-0 opacity-75">
          <CardCanvasBackdrop preset="cosmic" color="#38bdf8" />
        </div>

        {/* Subtle drifting equations on large viewports */}
        <div aria-hidden="true" className="hidden xl:block pointer-events-none select-none">
          {FLOATING_FORMULAS.map((f, idx) => (
            <div
              key={idx}
              className="absolute text-slate-400/35 text-sm font-mono"
              style={{ top: f.top, left: f.left, right: f.right, bottom: f.bottom }}
            >
              <MathText latex={f.latex} />
            </div>
          ))}
        </div>

        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-xs text-amber-300 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Free to start · Built for Physics, Chemistry, Biology, Math &amp; AI
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.03] text-stone-50">
              See how science works—{" "}
              <span className="italic text-amber-300">
                don&apos;t just memorize it.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-stone-300 max-w-xl leading-relaxed">
              <strong className="text-white">Ecoli</strong> turns tough formulas and chapters into
              hands-on intuition. Explore bite-sized cards in{" "}
              <span className="text-amber-300">Discover</span>, drag live models in{" "}
              <span className="text-amber-300">3D Lab</span>, and get step-by-step help from your{" "}
              <span className="text-amber-300">AI Tutor</span>—start right away, no sign-up wall.
            </p>

            {/* Subject Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {SUBJECT_LIST.map((s) => (
                <Link
                  key={s.id}
                  href={`/feed?subject=${s.id}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.04] border border-white/10 hover:border-white/25 transition"
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-slate-200">{s.name}</span>
                </Link>
              ))}
            </div>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/tutor"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-amber-400 text-stone-950 font-bold text-sm hover:bg-amber-300 transition"
              >
                Ask AI Tutor <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/voyage"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-stone-100 text-stone-950 font-bold text-sm hover:bg-white transition"
              >
                <Compass className="w-4 h-4" /> Browse Courses
              </Link>
              <Link
                href="/studio?mode=3d"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/[0.05] border border-white/15 text-stone-100 font-semibold text-sm hover:bg-white/10 transition"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-300" /> Open 3D Lab
              </Link>
            </div>
          </div>

          {/* Interactive Hero Sandbox Card — Play in 2 Seconds! */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#0e111d]/90 backdrop-blur-xl border border-white/12 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
                    Try it right now
                  </p>
                  <h2 className="text-lg font-bold text-white">Projectile Range Formula</h2>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-sm">
                  <MathText latex="R = \frac{v_0^2 \sin(2\theta)}{g}" />
                </div>
              </div>

              <VoyageSim
                simId="projectile_arc"
                values={{ angle: heroAngle, speed: heroSpeed }}
                interactiveMode
              />

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Angle θ</span>
                    <span className="font-mono font-semibold text-amber-300">{heroAngle}°</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Launch angle in degrees"
                    min={15}
                    max={80}
                    value={heroAngle}
                    onChange={(e) => setHeroAngle(Number(e.target.value))}
                    className="ecoli-slider"
                  />
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Speed v₀</span>
                    <span className="font-mono font-semibold text-cyan-300">{heroSpeed} m/s</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Launch speed in meters per second"
                    min={10}
                    max={30}
                    value={heroSpeed}
                    onChange={(e) => setHeroSpeed(Number(e.target.value))}
                    className="ecoli-slider"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Pillars Grid */}
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Everything in one workspace
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Six ways to build real scientific intuition
            </h2>
          </div>
          <Link
            href="/equations"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300 hover:text-amber-200"
          >
            Browse all formulas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FeatureCard
            href="/feed"
            icon={<Layers className="w-5 h-5 text-cyan-400" />}
            badge="Discover Feed"
            title="Bite-sized visual cards"
            desc="Swipe through 4-part interactive formula stories with live animations, symbol meanings, worked examples, and 1-click Copy LaTeX."
          />
          <FeatureCard
            href="/voyage"
            icon={<Compass className="w-5 h-5 text-amber-400" />}
            badge="Courses"
            title="Learn by moving sliders"
            desc="Structured chapters across Physics, Math, Chemistry, and AI. Test your intuition with visual sliders and instant feedback."
          />
          <FeatureCard
            href="/sky"
            icon={<Sparkles className="w-5 h-5 text-purple-400" />}
            badge="Progress Map"
            title="Track your mastery"
            desc="See every topic you've mastered on your personal star map and keep concepts fresh with quick daily review cards."
          />
          <FeatureCard
            href="/studio?mode=3d"
            icon={<SlidersHorizontal className="w-5 h-5 text-emerald-400" />}
            badge="3D & AR Lab"
            title="Interactive 3D Lab"
            desc="Inspect 3D molecules, waves, and AI models in real time—explode parts, slice cross-sections, or view them in AR."
          />
          <FeatureCard
            href="/equations"
            icon={<BookOpen className="w-5 h-5 text-orange-400" />}
            badge="Formula Sheet"
            title="Deep Formula Guides"
            desc="Every formula gets a clear plain-English breakdown, SI unit table, worked problem, origin story, and when it stops working."
          />
          <div className="rounded-3xl bg-[#121217] border border-amber-400/25 p-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-400/15 text-emerald-300 border border-emerald-400/25">
                  Personal Guide
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">AI Tutor Anytime</h3>
              <p className="text-sm text-stone-400 leading-relaxed">
                Ask any homework or textbook question—upload a photo or speak aloud—and get live
                simulations, diagrams, and step-by-step guidance.
              </p>
            </div>
            <Link
              href="/tutor"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
            >
              Start a conversation <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] py-8 px-5 text-center text-xs text-stone-500 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <EcoliLogo size={24} />
          <p>Ecoli — Interactive science, mathematics &amp; AI learning.</p>
          <div className="flex items-center gap-4 text-stone-400">
            <Link href="/feed" className="hover:text-white">Discover</Link>
            <Link href="/voyage" className="hover:text-white">Courses</Link>
            <Link href="/studio?mode=3d" className="hover:text-white">3D Lab</Link>
            <Link href="/equations" className="hover:text-white">Formulas</Link>
          </div>
        </div>
      </footer>
      <BottomNav mobileOnly />
    </div>
  );
}

function FeatureCard({
  href,
  icon,
  badge,
  title,
  desc,
}: {
  href: string;
  icon: React.ReactNode;
  badge: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-3xl bg-[#0e111d] border border-white/10 hover:border-white/25 p-6 flex flex-col justify-between transition hover:-translate-y-0.5"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="w-10 h-10 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center">
            {icon}
          </span>
          <span className="text-[11px] font-medium text-slate-400">{badge}</span>
        </div>
        <h3 className="text-lg font-bold text-white group-hover:text-cyan-200 transition">
          {title}
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
      </div>
      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 group-hover:text-white">
        Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
      </span>
    </Link>
  );
}
