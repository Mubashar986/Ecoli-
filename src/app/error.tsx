"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Ecoli Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col items-center justify-center px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-400/25 flex items-center justify-center mb-5">
        <AlertTriangle className="w-7 h-7 text-rose-400" />
      </div>
      <h1 className="font-serif text-3xl sm:text-4xl text-white mb-2">
        Something bumped into a snag
      </h1>
      <p className="text-sm text-stone-400 max-w-md leading-relaxed mb-7">
        Nothing you did caused this, and your progress is safe. Try reloading this view or head back
        to the home screen.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold transition"
        >
          <RefreshCw className="w-4 h-4" /> Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-xs font-semibold text-stone-100 transition"
        >
          <Home className="w-4 h-4" /> Go Home
        </Link>
      </div>
    </div>
  );
}
