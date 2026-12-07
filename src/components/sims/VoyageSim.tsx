"use client";

import React, { useEffect, useState, useRef } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

interface VoyageSimProps {
  simId:
    | "motion_road"
    | "velocity_graph"
    | "projectile_arc"
    | "quadratic_parabola"
    | "water_molecule"
    | "sigmoid_neuron"
    | "attention_weights";
  values: Record<string, number>;
  interactiveMode?: boolean;
  onLiveFormula?: (latex: string) => void;
}

export function VoyageSim({ simId, values, interactiveMode = false }: VoyageSimProps) {
  const [playing, setPlaying] = useState(!interactiveMode);
  const [time, setTime] = useState(0);
  const [rotDeg, setRotDeg] = useState(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    if (!playing || interactiveMode) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      setTime((curr) => (curr + dt) % 4);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, interactiveMode]);

  // 1. MOTION ROAD
  if (simId === "motion_road") {
    const pos = interactiveMode
      ? (values.pos ?? -4)
      : Number((-5 + (time / 4) * 10).toFixed(1));
    const mapX = (val: number) => 40 + ((val + 6) / 12) * 280;
    const youX = mapX(pos);
    const originX = mapX(0);
    const shopX = mapX(4);

    return (
      <div className="rounded-2xl bg-[#161512] border border-white/10 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>the road · origin x = 0</span>
          <span className="text-amber-400 font-semibold">x = {pos > 0 ? `+${pos}` : pos} m</span>
        </div>
        <svg viewBox="0 0 360 150" className="w-full h-36 select-none">
          {/* Grid */}
          {[-5, -2.5, 0, 2.5, 5].map((tick) => (
            <g key={tick}>
              <line
                x1={mapX(tick)}
                y1={18}
                x2={mapX(tick)}
                y2={122}
                stroke={tick === 0 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.06)"}
                strokeDasharray={tick === 0 ? "none" : "3 3"}
              />
              <text
                x={mapX(tick)}
                y={138}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="monospace"
              >
                {tick}
              </text>
            </g>
          ))}
          {/* Main Road Line */}
          <line x1={28} y1={72} x2={332} y2={72} stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
          {/* Displacement highlight bar */}
          <line
            x1={originX}
            y1={72}
            x2={youX}
            y2={72}
            stroke={pos >= 0 ? "#34d399" : "#fb7185"}
            strokeWidth="5"
            strokeOpacity="0.45"
          />
          {/* Origin Marker */}
          <circle cx={originX} cy={72} r="3.5" fill="#fff" />
          <text x={originX} y={100} textAnchor="middle" fill="#cbd5e1" fontSize="10">
            origin, x = 0
          </text>
          {/* Shop Marker */}
          <circle cx={shopX} cy={72} r="6.5" fill="#fb7185" fillOpacity="0.25" stroke="#fb7185" strokeWidth="2" />
          <text x={shopX} y={54} textAnchor="middle" fill="#fda4af" fontSize="10">
            shop (+4m)
          </text>
          {/* You Marker */}
          <circle cx={youX} cy={72} r="11" fill="#34d399" fillOpacity="0.22" />
          <circle cx={youX} cy={72} r="6.5" fill="#34d399" stroke="#050816" strokeWidth="2" />
          <text x={youX} y={50} textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="600">
            you
          </text>
        </svg>
        {!interactiveMode && (
          <SimTransport playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={() => setTime(0)} />
        )}
      </div>
    );
  }

  // 2. VELOCITY GRAPH x(t) = x0 + v * t
  if (simId === "velocity_graph") {
    const x0 = values.x0 ?? 0;
    const v = values.v ?? 2;
    const tCur = interactiveMode ? 2.5 : time;
    const xCur = x0 + v * tCur;

    const mapT = (tv: number) => 42 + (tv / 4) * 290;
    const mapY = (xv: number) => 85 - (xv / 10) * 65;

    const yStart = Math.max(12, Math.min(155, mapY(x0)));
    const yEnd = Math.max(12, Math.min(155, mapY(x0 + v * 4)));
    const dotY = Math.max(12, Math.min(155, mapY(xCur)));

    return (
      <div className="rounded-2xl bg-[#161512] border border-white/10 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>x(t) = {x0} + ({v})t</span>
          <span className="text-sky-400 font-semibold">
            t = {tCur.toFixed(1)}s · x = {xCur.toFixed(1)}m
          </span>
        </div>
        <svg viewBox="0 0 360 165" className="w-full h-40">
          {/* Axes */}
          <line x1={42} y1={14} x2={42} y2={150} stroke="rgba(255,255,255,0.22)" />
          <line x1={42} y1={85} x2={340} y2={85} stroke="rgba(255,255,255,0.22)" />
          <text x={335} y={98} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">t (s)</text>
          <text x={36} y={22} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">x</text>

          {/* Line */}
          <line x1={mapT(0)} y1={yStart} x2={mapT(4)} y2={yEnd} stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
          {/* Active Point */}
          <circle cx={mapT(tCur)} cy={dotY} r="10" fill="#f59e0b" fillOpacity="0.24" />
          <circle cx={mapT(tCur)} cy={dotY} r="5" fill="#f59e0b" />
        </svg>
        {!interactiveMode && (
          <SimTransport playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={() => setTime(0)} />
        )}
      </div>
    );
  }

  // 3. PROJECTILE ARC
  if (simId === "projectile_arc") {
    const angleDeg = values.angle ?? 45;
    const speed = values.speed ?? 20;
    const g = 9.8;
    const rad = (angleDeg * Math.PI) / 180;
    const vx = speed * Math.cos(rad);
    const vy = speed * Math.sin(rad);
    const tFlight = (2 * vy) / g;
    const range = vx * tFlight;
    const maxH = (vy * vy) / (2 * g);

    const maxRangeScale = 95;
    const maxHScale = 48;
    const points: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const ti = (i / 40) * tFlight;
      const px = 28 + ((vx * ti) / maxRangeScale) * 304;
      const py = 142 - ((vy * ti - 0.5 * g * ti * ti) / maxHScale) * 116;
      points.push(`${px.toFixed(1)},${Math.max(10, py).toFixed(1)}`);
    }

    const animT = interactiveMode ? tFlight * 0.5 : ((time / 4) * tFlight) % tFlight;
    const ballX = 28 + ((vx * animT) / maxRangeScale) * 304;
    const ballY = Math.max(10, 142 - ((vy * animT - 0.5 * g * animT * animT) / maxHScale) * 116);

    return (
      <div className="rounded-2xl bg-[#161512] border border-white/10 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>θ = {angleDeg}° · v₀ = {speed} m/s</span>
          <span className="text-amber-400 font-semibold">Range R = {range.toFixed(1)} m</span>
        </div>
        <svg viewBox="0 0 360 165" className="w-full h-40">
          <line x1={20} y1={142} x2={342} y2={142} stroke="rgba(255,255,255,0.22)" />
          <polyline fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeDasharray="5 4" points={points.join(" ")} />
          <circle cx={ballX} cy={ballY} r="9" fill="#f59e0b" fillOpacity="0.25" />
          <circle cx={ballX} cy={ballY} r="5" fill="#f59e0b" />
          <text x={335} y={157} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            max height: {maxH.toFixed(1)} m
          </text>
        </svg>
        {!interactiveMode && (
          <SimTransport playing={playing} onToggle={() => setPlaying((p) => !p)} onReset={() => setTime(0)} />
        )}
      </div>
    );
  }

  // 4. QUADRATIC PARABOLA y = a x^2 + c
  if (simId === "quadratic_parabola") {
    const a = values.a ?? 1;
    const c = values.c ?? -1;
    const pts: string[] = [];
    for (let i = -30; i <= 30; i++) {
      const x = i / 10;
      const y = a * x * x + c;
      const sx = 180 + x * 48;
      const sy = 90 - y * 16;
      if (sy >= 8 && sy <= 162) pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    const discriminant = -c / (a || 0.0001);
    const hasRoots = a !== 0 && discriminant >= 0;
    const r = hasRoots ? Math.sqrt(discriminant) : 0;

    return (
      <div className="rounded-2xl bg-[#161512] border border-white/10 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>y = {a.toFixed(2)}x² {c >= 0 ? `+ ${c.toFixed(1)}` : `− ${Math.abs(c).toFixed(1)}`}</span>
          <span className="text-amber-400 font-semibold">
            {hasRoots ? (r === 0 ? "1 root (0)" : `2 roots (±${r.toFixed(2)})`) : "0 real roots"}
          </span>
        </div>
        <svg viewBox="0 0 360 170" className="w-full h-40">
          <line x1={180} y1={10} x2={180} y2={160} stroke="rgba(255,255,255,0.2)" />
          <line x1={20} y1={90} x2={340} y2={90} stroke="rgba(255,255,255,0.2)" />
          <polyline fill="none" stroke="#fbbf24" strokeWidth="2.8" points={pts.join(" ")} />
          {hasRoots && (
            <>
              <circle cx={180 + r * 48} cy={90} r="5" fill="#34d399" />
              <circle cx={180 - r * 48} cy={90} r="5" fill="#34d399" />
            </>
          )}
        </svg>
      </div>
    );
  }

  // 5. WATER MOLECULE (Interactive Mouse Drag Rotation + Bond Angle)
  if (simId === "water_molecule") {
    const bondAngle = values.bondAngle ?? 104.5;
    const halfRad = ((bondAngle / 2) * Math.PI) / 180;
    const rotRad = (rotDeg * Math.PI) / 180;
    const bondLen = 68;
    const h1x = 180 - Math.sin(halfRad) * bondLen * Math.cos(rotRad);
    const h1y = 82 + Math.cos(halfRad) * bondLen;
    const h2x = 180 + Math.sin(halfRad) * bondLen * Math.cos(rotRad);
    const h2y = 82 + Math.cos(halfRad) * bondLen;
    const dipoleStrength = Math.max(0, Math.cos(halfRad) / Math.cos((52.25 * Math.PI) / 180));

    return (
      <div
        className="rounded-2xl bg-[#161512] border border-white/10 p-3.5 cursor-grab active:cursor-grabbing select-none"
        onPointerDown={(e) => {
          draggingRef.current = true;
          lastXRef.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          const dx = e.clientX - lastXRef.current;
          lastXRef.current = e.clientX;
          setRotDeg((r) => (r + dx * 0.9) % 360);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerLeave={() => {
          draggingRef.current = false;
        }}
      >
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>∠ H–O–H = {bondAngle.toFixed(1)}°</span>
          <span className="text-emerald-400 font-semibold">
            Dipole: {(dipoleStrength * 1.85).toFixed(2)} D
          </span>
        </div>
        <svg viewBox="0 0 360 165" className="w-full h-40">
          {/* Dipole arrow */}
          {dipoleStrength > 0.05 && (
            <g opacity={Math.min(1, dipoleStrength)}>
              <line x1={180} y1={135} x2={180} y2={32} stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
              <polygon points="180,24 174,36 186,36" fill="#34d399" />
            </g>
          )}
          {/* Bonds */}
          <line x1={180} y1={82} x2={h1x} y2={h1y} stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <line x1={180} y1={82} x2={h2x} y2={h2y} stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          {/* Oxygen */}
          <circle cx={180} cy={82} r="22" fill="#ef4444" fillOpacity="0.88" stroke="#fca5a5" strokeWidth="2" />
          <text x={180} y={87} textAnchor="middle" fill="#fff" fontWeight="700" fontSize="14">O</text>
          {/* Hydrogens */}
          <circle cx={h1x} cy={h1y} r="13" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="2" />
          <text x={h1x} y={h1y + 4} textAnchor="middle" fill="#0f172a" fontWeight="700" fontSize="11">H</text>
          <circle cx={h2x} cy={h2y} r="13" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="2" />
          <text x={h2x} y={h2y + 4} textAnchor="middle" fill="#0f172a" fontWeight="700" fontSize="11">H</text>
        </svg>
        <p className="text-[11px] text-center text-slate-400">Drag horizontally to rotate the molecule</p>
      </div>
    );
  }

  // 6. SIGMOID NEURON
  if (simId === "sigmoid_neuron") {
    const w = values.w ?? 1.4;
    const b = values.b ?? 0;
    const pts: string[] = [];
    for (let i = -50; i <= 50; i++) {
      const x = i / 10;
      const y = 1 / (1 + Math.exp(-(w * x + b)));
      const sx = 180 + x * 28;
      const sy = 140 - y * 112;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    const midX = 180 + (-b / (w || 0.01)) * 28;

    return (
      <div className="rounded-2xl bg-[#161512] border border-white/10 p-3.5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>σ({w.toFixed(1)}x {b >= 0 ? `+ ${b.toFixed(2)}` : `− ${Math.abs(b).toFixed(2)}`})</span>
          <span className="text-orange-400 font-semibold">midpoint x = {(-b / w).toFixed(2)}</span>
        </div>
        <svg viewBox="0 0 360 160" className="w-full h-40">
          <line x1={30} y1={140} x2={330} y2={140} stroke="rgba(255,255,255,0.2)" />
          <line x1={30} y1={28} x2={330} y2={28} stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" />
          <line x1={180} y1={16} x2={180} y2={148} stroke="rgba(255,255,255,0.2)" />
          <text x={24} y={32} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">1</text>
          <text x={24} y={143} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">0</text>
          <polyline fill="none" stroke="#fb923c" strokeWidth="3" points={pts.join(" ")} />
          {midX > 30 && midX < 330 && (
            <circle cx={midX} cy={84} r="5.5" fill="#fbbf24" stroke="#050816" strokeWidth="2" />
          )}
        </svg>
      </div>
    );
  }

  // 7. ATTENTION WEIGHTS (Softmax Temperature)
  const temp = values.temp ?? 1.0;
  const tokens = [
    { label: "gravity", logit: 3.4 },
    { label: "orbit", logit: 2.3 },
    { label: "planet", logit: 1.5 },
    { label: "apple", logit: 0.4 },
  ];
  const exps = tokens.map((tk) => Math.exp(tk.logit / temp));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const probs = exps.map((e) => e / sumExp);

  return (
    <div className="rounded-2xl bg-[#161512] border border-white/10 p-3.5">
      <div className="flex items-center justify-between text-xs text-slate-400 mb-3 font-mono">
        <span>Softmax Attention Weights</span>
        <span className="text-orange-400 font-semibold">T = {temp.toFixed(1)}</span>
      </div>
      <div className="space-y-2.5">
        {tokens.map((tk, i) => {
          const pct = Math.round(probs[i] * 100);
          return (
            <div key={tk.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200 font-medium">“{tk.label}” <span className="text-slate-500 font-mono">z={tk.logit}</span></span>
                <span className="font-mono text-amber-300 font-semibold">{pct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-150"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SimTransport({
  playing,
  onToggle,
  onReset,
}: {
  playing: boolean;
  onToggle: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition"
      >
        {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        {playing ? "Pause" : "Play"}
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 transition"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Replay
      </button>
    </div>
  );
}

export function MiniGraphOption({
  preset,
}: {
  preset: "flat" | "linear_up" | "linear_down" | "accel_up" | "parabola_down" | "sigmoid_steep" | "sigmoid_flat" | "relu";
}) {
  const pathMap: Record<typeof preset, string> = {
    flat: "M 18 42 L 106 42",
    linear_up: "M 18 66 L 106 18",
    linear_down: "M 18 18 L 106 66",
    accel_up: "M 18 66 Q 74 62 106 14",
    parabola_down: "M 18 66 Q 62 6 106 66",
    sigmoid_steep: "M 18 64 L 54 64 C 62 64 62 18 70 18 L 106 18",
    sigmoid_flat: "M 18 58 C 46 54 78 30 106 24",
    relu: "M 18 62 L 62 62 L 106 16",
  };

  return (
    <svg viewBox="0 0 124 80" className="w-full h-20">
      <line x1="16" y1="12" x2="16" y2="70" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
      <line x1="16" y1="70" x2="112" y2="70" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
      <path d={pathMap[preset]} fill="none" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
