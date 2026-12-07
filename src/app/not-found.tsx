import Link from "next/link";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";
import { DesktopTopNav } from "@/components/DesktopTopNav";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col">
      <DesktopTopNav />
      <main
        id="main-content"
        className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center mb-5">
          <Compass className="w-7 h-7 text-amber-400" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
          Page not found
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-white mb-3">
          This topic isn&apos;t in our lab yet.
        </h1>
        <p className="text-sm text-stone-400 max-w-md leading-relaxed mb-8">
          The link may have moved, or the formula name has a typo. You can explore our courses or
          ask the AI Tutor to build a live lesson on it right now.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-xs font-semibold text-stone-100 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <Link
            href="/tutor"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold transition"
          >
            <Sparkles className="w-4 h-4" /> Ask AI Tutor
          </Link>
        </div>
      </main>
    </div>
  );
}
