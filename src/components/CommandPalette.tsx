"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, X } from "lucide-react";
import { EquationCard } from "@/types/ecoli";

const QUICK_ROUTES = [
  { label: "Ecoli Tutor (Socratic AI)", href: "/tutor", group: "Navigate" },
  { label: "Equation Feed", href: "/feed", group: "Navigate" },
  { label: "Voyage Courses", href: "/voyage", group: "Navigate" },
  { label: "Living Sky & Memory Review", href: "/sky", group: "Navigate" },
  { label: "Daily Visual Challenge", href: "/challenge", group: "Navigate" },
  { label: "Studio: Electric Vector Field", href: "/studio?lab=vector_field", group: "Simulations" },
  { label: "Studio: Fourier Sound Synth", href: "/studio?lab=fourier_synth", group: "Simulations" },
  { label: "Studio: Gas & Kinetics Chamber", href: "/studio?lab=particle_chamber", group: "Simulations" },
  { label: "Studio: Orbital Slingshot", href: "/studio?lab=orbital_gravity", group: "Simulations" },
  { label: "Studio: Gradient Descent", href: "/studio?lab=gradient_descent", group: "Simulations" },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [equations, setEquations] = useState<EquationCard[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || equations.length > 0) return;
    fetch("/api/ecoli")
      .then((r) => r.json())
      .then((d) => setEquations(d.equations || []))
      .catch(() => {});
  }, [open, equations.length]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const routes = QUICK_ROUTES.filter((r) => !q || r.label.toLowerCase().includes(q));
    const eqs = equations
      .filter(
        (e) =>
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.topicLabel.toLowerCase().includes(q) ||
          e.typedNotation.toLowerCase().includes(q)
      )
      .slice(0, 8)
      .map((e) => ({
        label: `${e.title} (${e.subject})`,
        href: `/equation/${e.slug}`,
        group: "Equations",
      }));
    return [...routes.slice(0, 6), ...eqs];
  }, [query, equations]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search"
      className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#111115] border border-white/[0.12] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08]">
          <Search className="w-4 h-4 text-amber-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any equation, simulation, or course... (Esc to close)"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-stone-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg text-stone-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <p className="text-xs text-stone-500 text-center py-8">No matches found.</p>
          ) : (
            items.map((item) => (
              <button
                key={item.href + item.label}
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  router.push(item.href);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs text-stone-200 hover:bg-white/[0.06] hover:text-white transition"
              >
                <span className="truncate">
                  <span className="text-[10px] uppercase tracking-wider text-stone-500 mr-2">
                    {item.group}
                  </span>
                  {item.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
