import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, SlidersHorizontal, Box, Sparkles } from "lucide-react";
import { dbGetEquationBySlug } from "@/db/repository";
import { SUBJECTS } from "@/data/subjects";
import { DesktopTopNav } from "@/components/DesktopTopNav";
import { BottomNav } from "@/components/BottomNav";
import { MathText } from "@/components/MathText";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const eq = await dbGetEquationBySlug(slug);
  if (!eq) return { title: "Formula Not Found" };
  return {
    title: eq.title,
    description: eq.plainEnglish,
  };
}

function getStudioHrefForEquation(slug: string, subject: string): string {
  const s = slug.toLowerCase();
  if (/coulomb|electric|field|gauss|maxwell/.test(s)) return "/studio?lab=vector_field";
  if (/fourier|wave|harmonic|sound/.test(s)) return "/studio?lab=fourier_synth";
  if (/gas|ideal|boltzmann|kinetic|thermo/.test(s)) return "/studio?lab=particle_chamber";
  if (/grav|orbit|kepler|newton/.test(s)) return "/studio?lab=orbital_gravity";
  if (/gradient|softmax|attention|sigmoid|entropy|loss|bayes/.test(s)) return "/studio?lab=gradient_descent";
  if (/quadratic|parabola/.test(s)) return `/studio?expr=${encodeURIComponent("x^2 - 4*x + 3")}`;
  if (/euler|exp|decay|growth/.test(s)) return `/studio?expr=${encodeURIComponent("exp(-0.3*x) * cos(2*x)")}`;
  if (subject === "chemistry" || subject === "biology") return "/studio?mode=3d";
  return `/studio?expr=${encodeURIComponent("sin(x) * exp(-0.15 * x^2)")}`;
}

export default async function EquationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const eq = await dbGetEquationBySlug(slug);
  if (!eq) notFound();

  const meta = SUBJECTS[eq.subject];
  const studioHref = getStudioHrefForEquation(eq.slug, eq.subject);

  return (
    <div className="min-h-screen bg-[#09090b] text-stone-100 flex flex-col">
      <DesktopTopNav />

      <main id="main-content" className="flex-1 max-w-3xl w-full mx-auto px-5 pt-10 pb-24 md:pb-16 space-y-10">
        {/* Breadcrumb & Hero */}
        <section className="space-y-4">
          <p className="text-xs text-stone-400">
            <Link href="/" className="hover:text-white">Home</Link> ›{" "}
            <Link href="/equations" className="hover:text-white">Formulas</Link> ›{" "}
            <span className="text-stone-300">{eq.title}</span>
          </p>
          <p className="text-xs font-bold" style={{ color: meta.color }}>
            {meta.name} · {eq.topicLabel}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-white tracking-tight">
            {eq.title}
          </h1>
          <p className="text-base sm:text-lg text-stone-200 leading-relaxed">{eq.plainEnglish}</p>
          <p className="text-sm text-stone-400 italic">{eq.hook}</p>
        </section>

        {/* Formula Box */}
        <section className="space-y-2.5">
          <h2 className="text-lg font-extrabold text-white">The formula</h2>
          <div className="rounded-3xl bg-[#121216] border border-white/12 py-8 px-6 text-center text-2xl sm:text-3xl text-white overflow-x-auto">
            <MathText latex={eq.latex} display />
          </div>
          <p className="text-xs font-mono text-stone-400">Typed: {eq.typedNotation}</p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href={studioHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-xs font-semibold text-amber-200 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Explore in 3D Lab
            </Link>
            <Link
              href="/tutor"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-stone-200 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Ask AI Tutor
            </Link>
            <Link
              href="/studio?mode=3d"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-stone-200 transition"
            >
              <Box className="w-3.5 h-3.5 text-amber-400" /> Open 3D · AR
            </Link>
          </div>
        </section>

        {/* Symbol Table */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-white">What each symbol means</h2>
          <div className="rounded-2xl border border-white/10 overflow-x-auto bg-[#121216]">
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
      <BottomNav mobileOnly />
    </div>
  );
}
