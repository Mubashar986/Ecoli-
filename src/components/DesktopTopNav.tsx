"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Sun, Moon } from "lucide-react";
import { EcoliLogo } from "@/components/EcoliLogo";
import { AuthButton } from "@/components/AuthButton";
import { useTheme } from "@/context/ThemeContext";

const NAV_LINKS = [
  { href: "/feed", label: "Discover" },
  { href: "/tutor", label: "AI Tutor" },
  { href: "/voyage", label: "Courses" },
  { href: "/studio", label: "3D Lab" },
  { href: "/sky", label: "Progress" },
];

export function DesktopTopNav({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [shortcutHint, setShortcutHint] = useState("Ctrl K");

  useEffect(() => {
    if (typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) {
      setShortcutHint("⌘K");
    }
  }, []);

  const openCommandPalette = () => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  };

  return (
    <header className="h-14 px-4 sm:px-6 border-b border-white/[0.08] bg-[#0b0b0e]/95 backdrop-blur-md flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-6 min-w-0">
        <Link href="/" className="shrink-0 rounded-lg">
          <EcoliLogo size={24} />
        </Link>
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 text-xs font-medium">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-2.5 py-1.5 rounded-lg transition ${
                  active ? "text-amber-300 font-semibold" : "text-stone-400 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="ecoli-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-x-2 -bottom-[11px] h-[2px] rounded-full bg-amber-400"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={openCommandPalette}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-stone-400 hover:text-stone-200 transition cursor-pointer"
          title={`Quick search (${shortcutHint})`}
          aria-label="Open quick search"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-stone-400">
            {shortcutHint}
          </kbd>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-stone-400 hover:text-amber-300 flex items-center justify-center transition cursor-pointer"
        >
          {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {rightSlot}
        <AuthButton />
      </div>
    </header>
  );
}
