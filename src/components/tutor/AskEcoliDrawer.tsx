"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Maximize2, Sparkles } from "lucide-react";
import { EcoliLogo } from "@/components/EcoliLogo";
import { TutorChatCore } from "@/components/tutor/TutorChatCore";
import { TutorAuthGate } from "@/components/tutor/TutorAuthGate";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";
import { useAuth } from "@/context/AuthContext";

export function AskEcoliDrawer() {
  const pathname = usePathname();
  const { user, loading: authLoading } = useAuth();
  const {
    drawerOpen: open,
    setDrawerOpen: setOpen,
    pendingDrawerPrompt,
    clearPendingDrawerPrompt,
  } = useEcoliAppState();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (pathname === "/tutor") return null;

  return (
    <>
      {!open && (
        <div className="fixed z-40 bottom-20 md:bottom-6 right-5">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open AI Tutor drawer"
            className="group inline-flex items-center gap-2 rounded-full bg-[#141418]/95 hover:bg-[#1a1a22] backdrop-blur-md border border-amber-400/40 hover:border-amber-400/75 px-3.5 py-2.5 text-xs font-semibold text-stone-100 shadow-[0_12px_36px_rgba(0,0,0,0.55)] transition hover:-translate-y-0.5 cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
            </span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span>Ask AI Tutor</span>
          </button>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Ask AI Tutor"
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          >
            <div className="flex-1" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="w-full max-w-[540px] h-dvh bg-[#0e0e11] border-l border-white/[0.1] shadow-2xl flex flex-col"
            >
              <header className="px-4 h-14 border-b border-white/[0.07] flex items-center justify-between bg-[#101013] shrink-0">
                <div className="flex items-center gap-2.5">
                  <EcoliLogo size={24} />
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/25">
                    AI Tutor
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/tutor"
                    onClick={() => setOpen(false)}
                    title="Open full screen"
                    aria-label="Open full screen"
                    className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/5 transition"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close AI Tutor drawer"
                    className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/5 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {authLoading ? (
                <div className="flex-1 flex items-center justify-center p-6">
                  <div className="w-full max-w-xs space-y-3 animate-pulse">
                    <div className="h-6 w-36 mx-auto rounded-xl bg-white/[0.06]" />
                    <div className="h-24 rounded-2xl bg-white/[0.04]" />
                  </div>
                </div>
              ) : user ? (
                <TutorChatCore
                  compact
                  onNavigate={() => setOpen(false)}
                  externalPrompt={pendingDrawerPrompt}
                  onExternalPromptConsumed={clearPendingDrawerPrompt}
                />
              ) : (
                <TutorAuthGate compact />
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
