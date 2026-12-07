"use client";

import React, { useMemo, useState, useEffect } from "react";
import { parse, compile } from "mathjs";
import { Copy, Check, Code2 } from "lucide-react";
import { MathText } from "@/components/MathText";

const RESERVED = new Set([
  "x",
  "e",
  "pi",
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sinh",
  "cosh",
  "tanh",
  "exp",
  "log",
  "log10",
  "sqrt",
  "abs",
  "pow",
  "min",
  "max",
  "floor",
  "ceil",
  "round",
  "sign",
]);

interface CustomEquationPlotterProps {
  initialExpr?: string;
  externalExpr?: string;
  externalParams?: Record<string, number>;
  onExprChange?: (expr: string) => void;
  compact?: boolean;
}

export function CustomEquationPlotter({
  initialExpr = "a * sin(b * x) * exp(-c * x^2)",
  externalExpr,
  externalParams,
  onExprChange,
  compact = false,
}: CustomEquationPlotterProps) {
  const [expr, setExpr] = useState(externalExpr || initialExpr);
  const [paramVals, setParamVals] = useState<Record<string, number>>({
    a: 2.2,
    b: 2.0,
    c: 0.12,
    w: 1.8,
    k: 1.5,
  });

  useEffect(() => {
    if (externalExpr) setExpr(externalExpr);
  }, [externalExpr]);

  useEffect(() => {
    if (externalParams) {
      setParamVals((prev) => ({ ...prev, ...externalParams }));
    }
  }, [externalParams]);

  useEffect(() => {
    onExprChange?.(expr);
  }, [expr, onExprChange]);
  const [showDeriv, setShowDeriv] = useState(true);
  const [showIntegral, setShowIntegral] = useState(true);
  const [copiedMode, setCopiedMode] = useState<"latex" | "embed" | null>(null);

  const parsed = useMemo(() => {
    try {
      const node = parse(expr);
      const found = new Set<string>();
      node.traverse((n) => {
        if (n.type === "SymbolNode") {
          const name = (n as unknown as { name: string }).name;
          if (!RESERVED.has(name)) found.add(name);
        }
      });
      const compiled = compile(expr);
      const latex = node.toTex();
      return {
        params: Array.from(found).slice(0, 4),
        compiled,
        latex,
        error: null as string | null,
      };
    } catch (err) {
      return {
        params: [] as string[],
        compiled: null,
        latex: "",
        error: err instanceof Error ? err.message : "Invalid expression",
      };
    }
  }, [expr]);

  const scope = useMemo(() => {
    const s: Record<string, number> = {};
    for (const p of parsed.params) {
      s[p] = paramVals[p] ?? 1;
    }
    return s;
  }, [parsed.params, paramVals]);

  const { curvePts, derivPts, areaPath, integralVal } = useMemo(() => {
    if (!parsed.compiled) {
      return { curvePts: "", derivPts: "", areaPath: "", integralVal: 0 };
    }
    const xMin = -5;
    const xMax = 5;
    const yMin = -4;
    const yMax = 4;
    const steps = 140;
    const dx = (xMax - xMin) / steps;
    const h = 0.001;

    const mapX = (x: number) => 24 + ((x - xMin) / (xMax - xMin)) * 312;
    const mapY = (y: number) => 165 - ((y - yMin) / (yMax - yMin)) * 150;
    const zeroY = mapY(0);

    const cPts: string[] = [];
    const dPts: string[] = [];
    const aPts: string[] = [];
    let area = 0;

    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      try {
        const y = Number(parsed.compiled.evaluate({ ...scope, x }));
        if (Number.isFinite(y)) {
          const clampedY = Math.max(yMin - 1, Math.min(yMax + 1, y));
          const sx = mapX(x);
          const sy = mapY(clampedY);
          cPts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);

          if (x >= -3 && x <= 3) {
            area += y * dx;
            aPts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
          }

          const yPlus = Number(parsed.compiled.evaluate({ ...scope, x: x + h }));
          const yMinus = Number(parsed.compiled.evaluate({ ...scope, x: x - h }));
          const dy = (yPlus - yMinus) / (2 * h);
          if (Number.isFinite(dy)) {
            const clampedDy = Math.max(yMin - 1, Math.min(yMax + 1, dy));
            dPts.push(`${sx.toFixed(1)},${mapY(clampedDy).toFixed(1)}`);
          }
        }
      } catch {
        // skip singular points
      }
    }

    const areaSvg =
      aPts.length > 1
        ? `M ${mapX(-3).toFixed(1)},${zeroY.toFixed(1)} L ${aPts.join(" L ")} L ${mapX(3).toFixed(1)},${zeroY.toFixed(1)} Z`
        : "";

    return {
      curvePts: cPts.join(" "),
      derivPts: dPts.join(" "),
      areaPath: areaSvg,
      integralVal: area,
    };
  }, [parsed.compiled, scope]);

  const copyText = (text: string, mode: "latex" | "embed") => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 1600);
  };

  return (
    <div className="space-y-3.5">
      {/* Live Expression Input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            Type Any Equation f(x)
          </label>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setShowDeriv((v) => !v)}
              className={`px-2 py-0.5 rounded-md border transition ${
                showDeriv
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/10 text-slate-400"
              }`}
            >
              f&apos;(x)
            </button>
            <button
              type="button"
              onClick={() => setShowIntegral((v) => !v)}
              className={`px-2 py-0.5 rounded-md border transition ${
                showIntegral
                  ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
                  : "border-white/10 text-slate-400"
              }`}
            >
              ∫ Area
            </button>
          </div>
        </div>

        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. a * sin(b * x) * exp(-c * x^2)"
          className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
        />

        {!compact && (
          <div className="flex flex-wrap gap-1.5">
            {[
              "a * sin(b * x) * exp(-c * x^2)",
              "1 / (1 + exp(-w * x - b))",
              "a * x^2 + b * x + c",
              "cos(k * x) / (1 + x^2)",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setExpr(sample)}
                className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-slate-300 border border-white/10"
              >
                {sample}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Rendered KaTeX + Copy/Embed */}
      {parsed.error ? (
        <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3.5 py-2 text-xs text-rose-200 font-mono">
          {parsed.error}
        </div>
      ) : (
        <div className="rounded-xl bg-black/35 border border-white/10 px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="text-base text-white overflow-x-auto overflow-y-hidden no-scrollbar">
            <MathText latex={`f(x) = ${parsed.latex}`} />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => copyText(parsed.latex, "latex")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white"
            >
              {copiedMode === "latex" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              LaTeX
            </button>
            {!compact && (
              <button
                type="button"
                onClick={() =>
                  copyText(
                    `<iframe src="https://ecoli.app/studio?expr=${encodeURIComponent(expr)}" width="100%" height="460" style="border:0;border-radius:16px;" />`,
                    "embed"
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-[11px] font-semibold text-cyan-200"
              >
                {copiedMode === "embed" ? <Check className="w-3 h-3 text-emerald-400" /> : <Code2 className="w-3 h-3" />}
                Embed
              </button>
            )}
          </div>
        </div>
      )}

      {/* SVG Plot */}
      <div className="rounded-2xl bg-[#12141f] border border-white/10 p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
          <span className="text-cyan-300">f(x)</span>
          {showDeriv && <span className="text-amber-300">- - f&apos;(x)</span>}
          {showIntegral && (
            <span className="text-emerald-300">
              ∫₋₃³ f(x)dx ≈ {integralVal.toFixed(2)}
            </span>
          )}
        </div>
        <svg viewBox="0 0 360 180" className="w-full h-44">
          <line x1={24} y1={90} x2={336} y2={90} stroke="rgba(255,255,255,0.22)" />
          <line x1={180} y1={15} x2={180} y2={165} stroke="rgba(255,255,255,0.22)" />
          {showIntegral && areaPath && (
            <path d={areaPath} fill="#34d399" fillOpacity={0.18} />
          )}
          {showDeriv && derivPts && (
            <polyline
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.7"
              strokeDasharray="4 4"
              points={derivPts}
              opacity={0.8}
            />
          )}
          {curvePts && (
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.8" points={curvePts} />
          )}
        </svg>
      </div>

      {/* Auto-Discovered Parameter Sliders */}
      {parsed.params.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {parsed.params.map((p) => {
            const v = scope[p];
            return (
              <div
                key={p}
                className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1.5"
              >
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Parameter {p}</span>
                  <span className="text-amber-300 font-bold">{v.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={-4}
                  max={4}
                  step={0.05}
                  value={v}
                  onChange={(e) =>
                    setParamVals((prev) => ({ ...prev, [p]: Number(e.target.value) }))
                  }
                  className="ecoli-slider"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
