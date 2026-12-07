"use client";

import React from "react";
import { Sparkles, Mic, Box, BookOpen, ShieldCheck, ArrowRight, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { EcoliLogo } from "@/components/EcoliLogo";

interface TutorAuthGateProps {
  compact?: boolean;
}

const HIGHLIGHTS = [
  {
    icon: Mic,
    title: "Talk Live in Any Language",
    desc: "Speak naturally in your preferred language — interrupt anytime like a real teacher sitting beside you.",
    color: "text-amber-300 bg-amber-400/12 border-amber-400/25",
  },
  {
    icon: Box,
    title: "Instant 3D & Interactive Labs",
    desc: "Watch pendulums, molecules, DNA, and circuits come alive as you ask questions.",
    color: "text-emerald-300 bg-emerald-400/12 border-emerald-400/25",
  },
  {
    icon: BookOpen,
    title: "Viva & Explain-It-Back Mode",
    desc: "Practice Class 9–12 oral vivas or explain a topic in your own words to lock in real understanding.",
    color: "text-sky-300 bg-sky-400/12 border-sky-400/25",
  },
  {
    icon: ShieldCheck,
    title: "Remembers Your Learning Path",
    desc: "Your chats, weak spots, and study notes stay private and synced to your student account.",
    color: "text-violet-300 bg-violet-400/12 border-violet-400/25",
  },
];

export function TutorAuthGate({ compact = false }: TutorAuthGateProps) {
  const { openAuthModal } = useAuth();

  return (
    <div
      className={`flex-1 flex flex-col items-center justify-center overflow-y-auto ${
        compact ? "px-5 py-8" : "px-6 py-12"
      }`}
    >
      <div className={`w-full ${compact ? "max-w-md" : "max-w-2xl"} space-y-6 text-center`}>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-300 text-xs font-medium">
          <Lock className="w-3.5 h-3.5" />
          <span>Student Account Required</span>
        </div>

        <div className="space-y-3">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-2xl bg-[#141418] border border-white/10 flex items-center justify-center shadow-lg">
              <EcoliLogo size={34} />
            </div>
          </div>
          <h1
            className={`${
              compact ? "text-2xl" : "text-3xl sm:text-4xl"
            } font-serif text-white tracking-tight`}
          >
            Sign in to meet your{" "}
            <span className="text-amber-300">personal AI Tutor</span>
          </h1>
          <p className="text-sm sm:text-base text-stone-400 max-w-lg mx-auto leading-relaxed">
            Create a free account in 15 seconds to unlock live voice tutoring, 3D simulations,
            homework photo help, and saved study history.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={openAuthModal}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-semibold text-sm shadow-[0_10px_30px_rgba(251,191,36,0.28)] transition active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Sign in or Join Free</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`grid ${
            compact ? "grid-cols-1 gap-2.5" : "grid-cols-1 sm:grid-cols-2 gap-3"
          } text-left pt-3`}
        >
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-[#121216] border border-white/[0.08] p-4 flex items-start gap-3"
              >
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.color}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-stone-100">{item.title}</p>
                  <p className="text-xs text-stone-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
