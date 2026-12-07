"use client";

import React from "react";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { TutorChatCore } from "@/components/tutor/TutorChatCore";
import { TutorAuthGate } from "@/components/tutor/TutorAuthGate";
import { useAuth } from "@/context/AuthContext";

export default function TutorPage() {
  const { user, loading } = useAuth();

  return (
    <div className="h-dvh w-full bg-[#09090b] text-stone-100 flex flex-col overflow-hidden">
      <DesktopTopNav />
      <main id="main-content" className="flex-1 flex min-h-0 min-w-0 w-full max-w-full overflow-x-hidden">
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-3 animate-pulse">
              <div className="h-7 w-48 mx-auto rounded-xl bg-white/[0.06]" />
              <div className="h-4 w-72 mx-auto rounded-lg bg-white/[0.04]" />
              <div className="h-28 rounded-2xl bg-white/[0.04] mt-4" />
            </div>
          </div>
        ) : user ? (
          <TutorChatCore />
        ) : (
          <TutorAuthGate />
        )}
      </main>
      <BottomNav mobileOnly />
    </div>
  );
}
