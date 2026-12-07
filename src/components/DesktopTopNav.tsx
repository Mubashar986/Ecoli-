"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { EcoliLogo } from "@/components/EcoliLogo";
import { AuthButton } from "@/components/AuthButton";

const NAV_LINKS = [
  { href: "/feed", label: "Feed" },
  { href: "/voyage", label: "Voyage" },
  { href: "/tutor", label: "Tutor" },
  { href: "/sky", label: "Sky" },
  { href: "/studio", label: "Studio" },
  { href: "/equations", label: "Equations" },
  { href: "/you", label: "You" },
];

export function DesktopTopNav({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const pathname = usePathname();

  const openCommandPalette = () => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  };

  return (
    <header className="h-14 px-4 sm:px-6 border-b border-white/[0.07] bg-[#0b0b0e]/95 backdrop-blur-md flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-6 min-w-0">
        <Link href="/" className="shrink-0">
          <EcoliLogo size={24} />
        </Link>
        <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-stone-400">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "text-amber-300 font-semibold"
                    : "hover:text-white transition"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={openCommandPalette}
          className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-stone-400 hover:text-stone-200 transition"
          title="Quick search (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
          <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-white/[0.06] text-stone-400">
            Ctrl K
          </kbd>
        </button>
        {rightSlot}
        <AuthButton />
      </div>
    </header>
  );
}
