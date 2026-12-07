"use client";

import React from "react";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { TutorChatCore } from "@/components/tutor/TutorChatCore";

export default function TutorPage() {
  return (
    <div className="h-screen w-full bg-[#09090b] text-stone-100 flex flex-col overflow-hidden">
      <DesktopTopNav
        rightSlot={
          <span className="hidden lg:inline font-serif text-base text-stone-300 tracking-wide">
            Ecoli Tutor
          </span>
        }
      />

      {/* Full-Height Workspace (Chat + Side-by-Side Artifact Canvas) */}
      <TutorChatCore />

      {/* Mobile-Only Bottom Nav (Hidden on Desktop!) */}
      <BottomNav mobileOnly />
    </div>
  );
}
