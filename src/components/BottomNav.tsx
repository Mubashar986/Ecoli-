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
} from "@/components/icons/EcoliIcons";

const TABS = [
  { href: "/feed", label: "Discover", Icon: IconFeed },
  { href: "/tutor", label: "AI Tutor", Icon: IconTutor },
  { href: "/voyage", label: "Courses", Icon: IconVoyage },
  { href: "/studio", label: "3D Lab", Icon: IconStudio },
  { href: "/sky", label: "Progress", Icon: IconSky },
];

export function BottomNav({ mobileOnly = false }: { mobileOnly?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile sections"
      className={`${
        mobileOnly ? "md:hidden sticky bottom-0 inset-x-0" : ""
      } min-h-16 pb-[env(safe-area-inset-bottom)] bg-[#0b0b0f]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-5 px-1 shrink-0 z-30`}
    >
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[44px] transition ${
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
