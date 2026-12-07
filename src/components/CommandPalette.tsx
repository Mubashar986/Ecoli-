"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, X, CornerDownLeft } from "lucide-react";
import { EquationCard } from "@/types/ecoli";

interface PaletteItem {
  label: string;
  subtitle?: string;
  href: string;
  group: string;
}

const QUICK_ROUTES: PaletteItem[] = [
  { label: "AI Tutor", subtitle: "Ask anything, upload homework, build 3D models", href: "/tutor", group: "Quick Actions" },
  { label: "Discover Feed", subtitle: "Interactive visual concepts & quick checks", href: "/feed", group: "Quick Actions" },
  { label: "Interactive Courses", subtitle: "Chapter-by-chapter Physics, Chemistry, Math & AI", href: "/voyage", group: "Quick Actions" },
  { label: "Progress & Daily Review", subtitle: "Mastery map and spaced-repetition practice", href: "/sky", group: "Quick Actions" },
  { label: "Daily Challenge", subtitle: "Visual physics target practice", href: "/challenge", group: "Quick Actions" },
  { label: "3D & AR Lab", subtitle: "Explore interactive 3D molecules & systems", href: "/studio?mode=3d", group: "3D & Physics Labs" },
  { label: "Electric Vector Field", subtitle: "Interactive charge simulation", href: "/studio?lab=vector_field", group: "3D & Physics Labs" },
  { label: "Fourier Sound Synth", subtitle: "Build sound waves from harmonics", href: "/studio?lab=fourier_synth", group: "3D & Physics Labs" },
  { label: "Gas & Kinetics Chamber", subtitle: "Temperature, pressure & molecular motion", href: "/studio?lab=particle_chamber", group: "3D & Physics Labs" },
  { label: "Orbital Slingshot", subtitle: "Gravity & satellite trajectories", href: "/studio?lab=orbital_gravity", group: "3D & Physics Labs" },
  { label: "Gradient Descent", subtitle: "Watch AI models learn step by step", href: "/studio?lab=gradient_descent", group: "3D & Physics Labs" },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [equations, setEquations] = useState<EquationCard[]>([]);
  const [loadingEqs, setLoadingEqs] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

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
    setLoadingEqs(true);
    fetch("/api/ecoli")
      .then((r) => r.json())
      .then((d) => setEquations(d.equations || []))
      .catch(() => {})
      .finally(() => setLoadingEqs(false));
  }, [open, equations.length]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const routes = QUICK_ROUTES.filter(
      (r) =>
        !q ||
        r.label.toLowerCase().includes(q) ||
        (r.subtitle || "").toLowerCase().includes(q)
    );
    const eqs: PaletteItem[] = equations
      .filter(
        (e) =>
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.topicLabel.toLowerCase().includes(q) ||
          e.typedNotation.toLowerCase().includes(q) ||
          e.subject.toLowerCase().includes(q)
      )
      .slice(0, 10)
      .map((e) => ({
        label: e.title,
        subtitle: `${e.subject} · ${e.typedNotation}`,
        href: `/equation/${e.slug}`,
        group: "Formulas",
      }));
    return [...routes.slice(0, 7), ...eqs];
  }, [query, equations]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  if (!open) return null;

  const grouped = items.reduce<Array<{ group: string; entries: Array<{ item: PaletteItem; flatIdx: number }> }>>(
    (acc, item, flatIdx) => {
      const last = acc[acc.length - 1];
      if (last && last.group === item.group) {
        last.entries.push({ item, flatIdx });
      } else {
        acc.push({ group: item.group, entries: [{ item, flatIdx }] });
      }
      return acc;
    },
    []
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search"
      className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#111115] border border-white/[0.12] shadow-2xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08]">
          <Search className="w-4 h-4 text-amber-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) => Math.min(items.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && items[activeIndex]) {
                e.preventDefault();
                navigateTo(items[activeIndex].href);
              }
            }}
            aria-label="Search formulas, labs, or courses"
            placeholder="Search formulas, 3D labs, or courses..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-stone-500 focus-ring-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="p-1 rounded-lg text-stone-400 hover:text-white transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-stone-400 hover:text-white transition"
          >
            Esc
          </button>
        </div>

        <div ref={listRef} className="max-h-80 overflow-y-auto p-2 space-y-3">
          {loadingEqs && items.length === 0 ? (
            <div className="space-y-2 p-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 rounded-xl bg-white/[0.04] animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <p className="text-xs text-stone-400">No matches for &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => navigateTo(`/tutor`)}
                className="text-xs font-semibold text-amber-300 hover:text-amber-200 transition"
              >
                Ask AI Tutor instead →
              </button>
            </div>
          ) : (
            grouped.map(({ group, entries }) => (
              <div key={group} className="space-y-0.5">
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  {group}
                </p>
                {entries.map(({ item, flatIdx }) => {
                  const selected = flatIdx === activeIndex;
                  return (
                    <button
                      key={item.href + item.label}
                      type="button"
                      onMouseEnter={() => setActiveIndex(flatIdx)}
                      onClick={() => navigateTo(item.href)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                        selected
                          ? "bg-amber-400/15 text-white border border-amber-400/30"
                          : "text-stone-300 hover:bg-white/[0.05] border border-transparent"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{item.label}</p>
                        {item.subtitle && (
                          <p className="text-[11px] text-stone-400 truncate">{item.subtitle}</p>
                        )}
                      </div>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected ? "text-amber-300" : "text-stone-500"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">↑↓</kbd> navigate
          </span>
          <span className="inline-flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3" /> Enter to open
          </span>
        </div>
      </div>
    </div>
  );
}
