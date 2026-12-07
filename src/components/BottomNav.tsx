"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconFeed,
  IconVoyage,
  IconTutor,
  IconSky,
  IconStudio,
  IconProfile,
} from "@/components/icons/EcoliIcons";

const TABS = [
  { href: "/feed", label: "Feed", Icon: IconFeed },
  { href: "/voyage", label: "Voyage", Icon: IconVoyage },
  { href: "/tutor", label: "Tutor", Icon: IconTutor },
  { href: "/sky", label: "Sky", Icon: IconSky },
  { href: "/studio", label: "Studio", Icon: IconStudio },
  { href: "/you", label: "You", Icon: IconProfile },
];

export function BottomNav({ mobileOnly = false }: { mobileOnly?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary sections"
      className={`${
        mobileOnly ? "md:hidden" : ""
      } h-16 bg-[#0b0b0f]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-6 px-1 shrink-0`}
    >
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`relative flex flex-col items-center justify-center gap-1 transition ${
              active ? "text-amber-300" : "text-stone-400 hover:text-stone-100"
            }`}
          >
            {active && (
              <span className="absolute top-0 w-7 h-[2.5px] rounded-full bg-amber-400" />
            )}
            <Icon className="w-[18px] h-[18px]" />
            <span className="text-[10px] font-medium tracking-wide">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
