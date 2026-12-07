import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, SlidersHorizontal, Box } from "lucide-react";
import { dbGetEquationBySlug } from "@/db/repository";
import { SUBJECTS } from "@/data/subjects";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { MathText } from "@/components/MathText";

export const dynamic = "force-dynamic";

export default async function EquationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const eq = await dbGetEquationBySlug(slug);
  if (!eq) notFound();

  const meta = SUBJECTS[eq.subject];

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 pb-16">
      <DesktopTopNav
        rightSlot={
          <Link
            href="/feed"
            className="px-3.5 py-1.5 rounded-xl border border-white/15 hover:bg-white/5 text-xs font-semibold text-white transition"
          >
            Open the feed
          </Link>
        }
      />

      <main className="max-w-3xl mx-auto px-5 pt-10 space-y-10">
        {/* Breadcrumb & Hero */}
        <section className="space-y-4">
          <p className="text-xs text-slate-400">
            <Link href="/" className="hover:text-white">Home</Link> ›{" "}
            <Link href="/equations" className="hover:text-white">Equations</Link> ›{" "}
            <span className="text-slate-300">{eq.title}</span>
          </p>
          <p className="text-xs font-bold" style={{ color: meta.color }}>
            {meta.name} · {eq.topicLabel}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {eq.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed">{eq.plainEnglish}</p>
          <p className="text-sm text-slate-400 italic">{eq.hook}</p>
        </section>

        {/* Formula Box */}
        <section className="space-y-2.5">
          <h2 className="text-lg font-extrabold text-white">The formula</h2>
          <div className="rounded-3xl bg-[#0e1324] border border-white/12 py-8 px-6 text-center text-2xl sm:text-3xl text-white">
            <MathText latex={eq.latex} display />
          </div>
          <p className="text-xs font-mono text-stone-400">Typed: {eq.typedNotation}</p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href={`/studio?expr=${encodeURIComponent("sin(x) * exp(-0.15 * x^2)")}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-xs font-semibold text-amber-200 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Plot in Studio
            </Link>
            <Link
              href="/studio?mode=3d"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-stone-200 transition"
            >
              <Box className="w-3.5 h-3.5 text-amber-400" /> Explore in 3D · AR
            </Link>
          </div>
        </section>

        {/* Symbol Table */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white">What each symbol means</h2>
          <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0c101e]">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.04] text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3 px-4">Symbol</th>
                  <th className="py-3 px-4">Meaning</th>
                  <th className="py-3 px-4">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {eq.symbols.map((s, i) => (
                  <tr key={i}>
                    <td className="py-3 px-4 font-bold text-cyan-200 whitespace-nowrap">
                      <MathText latex={s.symbol} />
                    </td>
                    <td className="py-3 px-4 text-slate-200">
                      <strong className="text-white">{s.name}:</strong> {s.meaning}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {s.unit ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Intuition & How to use */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white">What it really means</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{eq.whyItExists}</p>
          <h3 className="text-base font-bold text-white pt-2">How to use it</h3>
          <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-300">
            {eq.howToUse.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        {/* Worked Example */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white">Worked example</h2>
          <div className="rounded-3xl bg-[#0d111f] border border-white/10 p-5 space-y-4">
            <p className="text-sm text-slate-200">{eq.workedExample.prompt}</p>
            <div className="space-y-2 rounded-2xl bg-black/35 border border-white/[0.07] p-4">
              {eq.workedExample.stepsLatex.map((st, i) => (
                <div key={i} className="text-base text-white">
                  <MathText latex={st} display />
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-emerald-300">Answer: {eq.workedExample.answer}</p>
          </div>
        </section>

        {/* Applications, Origin & Domain Limits */}
        <section className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#0d101d] border border-white/10 p-5 space-y-2">
            <h2 className="text-base font-extrabold text-white">Where you will see it</h2>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {eq.applications.map((a, i) => (
                <li key={i}>• {a}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-[#0d101d] border border-white/10 p-5 space-y-2">
            <h2 className="text-base font-extrabold text-white">Where it comes from</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{eq.origin}</p>
          </div>
        </section>

        <section className="rounded-2xl bg-amber-500/10 border border-amber-400/25 p-5 space-y-1.5">
          <h2 className="text-base font-extrabold text-amber-300">When it stops working</h2>
          <p className="text-sm text-amber-100/90 leading-relaxed">{eq.whenItStopsWorking}</p>
        </section>
        <section className="pt-2">
          <Link
            href={`/feed?subject=${eq.subject}`}
            className="w-full px-5 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-extrabold text-sm flex items-center justify-between transition"
          >
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-75">
                Open in the Ecoli Feed
              </span>
              Explore {eq.title} interactively
            </span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </section>
      </main>
    </div>
  );
}
