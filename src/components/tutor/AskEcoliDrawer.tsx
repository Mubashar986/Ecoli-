"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Maximize2, Pin, Play } from "lucide-react";
import { EcoliLogo } from "@/components/EcoliLogo";
import { TutorChatCore } from "@/components/tutor/TutorChatCore";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";

type CornerKey = "br" | "bl" | "tl" | "tr";
type BacteriaShape = "bacillus" | "coccus" | "spirillum" | "vibrio";

const CORNERS: CornerKey[] = ["br", "bl", "tl", "tr"];
const SHAPES: BacteriaShape[] = ["bacillus", "coccus", "spirillum", "vibrio"];

const CORNER_POS_CLASSES: Record<CornerKey, string> = {
  br: "bottom-20 md:bottom-6 right-5",
  bl: "bottom-20 md:bottom-6 left-5",
  tl: "top-20 left-5",
  tr: "top-20 right-5",
};

export function AskEcoliDrawer() {
  const pathname = usePathname();
  const {
    drawerOpen: open,
    setDrawerOpen: setOpen,
    pendingDrawerPrompt,
    clearPendingDrawerPrompt,
  } = useEcoliAppState();
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [cornerIdx, setCornerIdx] = useState(0);
  const [shapeIdx, setShapeIdx] = useState(0);

  useEffect(() => {
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      window.innerWidth < 768
    ) {
      setPinned(true);
    }
  }, []);

  useEffect(() => {
    if (open || pinned || hovered) return;
    const timer = setInterval(() => {
      setCornerIdx((c) => (c + 1) % CORNERS.length);
      setShapeIdx((s) => (s + 1) % SHAPES.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [open, pinned, hovered]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname === "/tutor") return null;

  const currentCorner = pinned ? "br" : CORNERS[cornerIdx];
  const currentShape = SHAPES[shapeIdx];

  return (
    <>
      {!open && (
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 65, damping: 18 }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className={`fixed z-40 ${CORNER_POS_CLASSES[currentCorner]}`}
        >
          <div className="inline-flex items-center rounded-full bg-[#141418]/95 backdrop-blur-md border border-amber-400/35 pl-2.5 pr-1.5 py-1.5 gap-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open Ask Ecoli"
              className="inline-flex items-center gap-2 text-xs font-semibold text-stone-100 hover:text-amber-300 transition focus-visible:outline-none"
            >
              <BacteriaMorphIcon shape={currentShape} />
              <span className="hidden sm:inline">Ask Ecoli</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPinned((p) => !p);
              }}
              title={pinned ? "Resume roaming" : "Stop & pin to corner"}
              aria-label={pinned ? "Resume roaming" : "Stop and pin to corner"}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition ${
                pinned
                  ? "bg-amber-400/20 text-amber-300 hover:bg-amber-400/30"
                  : "bg-white/[0.07] text-stone-400 hover:bg-white/15 hover:text-white"
              }`}
            >
              {pinned ? <Play className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
            </button>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Ask Ecoli"
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          >
            <div className="flex-1" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="w-full max-w-[540px] h-full bg-[#0e0e11] border-l border-white/[0.1] shadow-2xl flex flex-col"
            >
              <header className="px-4 h-14 border-b border-white/[0.07] flex items-center justify-between bg-[#101013] shrink-0">
                <EcoliLogo size={24} />
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/tutor"
                    onClick={() => setOpen(false)}
                    title="Expand full screen"
                    aria-label="Expand full screen"
                    className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/5 transition"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                    className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/5 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              <TutorChatCore
                compact
                onNavigate={() => setOpen(false)}
                externalPrompt={pendingDrawerPrompt}
                onExternalPromptConsumed={clearPendingDrawerPrompt}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function BacteriaMorphIcon({ shape }: { shape: BacteriaShape }) {
  return (
    <motion.svg
      key={shape}
      initial={{ scale: 0.85, rotate: -10, opacity: 0.7 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      viewBox="0 0 28 28"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ecoliEditorialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      {shape === "bacillus" && (
        <g>
          <rect
            x="9"
            y="5"
            width="13"
            height="7"
            rx="3.5"
            transform="rotate(-38 15.5 8.5)"
            fill="url(#ecoliEditorialGrad)"
          />
          <path d="M 10 15 Q 7 18 4 19" stroke="#fbbf24" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M 12 17 Q 9 20 6 22" stroke="#f59e0b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      )}

      {shape === "coccus" && (
        <g>
          <circle cx="11" cy="14" r="5" fill="url(#ecoliEditorialGrad)" />
          <circle cx="18" cy="14" r="4.5" fill="url(#ecoliEditorialGrad)" opacity="0.82" />
        </g>
      )}

      {shape === "spirillum" && (
        <path
          d="M 4 18 Q 8 7 14 14 T 24 10"
          fill="none"
          stroke="url(#ecoliEditorialGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}

      {shape === "vibrio" && (
        <g>
          <path
            d="M 9 10 Q 17 7 20 15"
            fill="none"
            stroke="url(#ecoliEditorialGrad)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 20 17 Q 23 21 25 22"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </motion.svg>
  );
}
