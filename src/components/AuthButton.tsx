"use client";

import React from "react";
import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useFeedback } from "@/components/ui/ToastProvider";

export function AuthButton() {
  const { user, loading, openAuthModal, logout } = useAuth();
  const { toast } = useFeedback();

  if (loading) {
    return (
      <div
        aria-hidden="true"
        className="w-20 h-8 rounded-lg bg-white/[0.05] border border-white/[0.06] animate-pulse"
      />
    );
  }

  if (user) {
    const initial = (user.name || user.email || "U")[0].toUpperCase();
    return (
      <div className="inline-flex items-center gap-1.5">
        <Link
          href="/you"
          className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs text-stone-200 transition"
          title="View profile"
        >
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-5 h-5 rounded-full object-cover shrink-0"
            />
          ) : (
            <span className="w-5 h-5 rounded-full bg-amber-400 text-stone-950 font-bold text-[10px] flex items-center justify-center shrink-0">
              {initial}
            </span>
          )}
          <span className="hidden sm:inline max-w-[110px] truncate font-medium">{user.name}</span>
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logout();
            toast.info("Signed out cleanly.");
          }}
          title="Sign out"
          aria-label="Sign out"
          className="w-8 h-8 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={openAuthModal}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold transition cursor-pointer"
    >
      <LogIn className="w-3.5 h-3.5" />
      Sign in
    </button>
  );
}
