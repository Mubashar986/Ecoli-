"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, RotateCcw } from "lucide-react";

export type UniversalSimKind =
  | "vector_field"
  | "fourier_synth"
  | "particle_chamber"
  | "orbital_gravity"
  | "gradient_descent";

interface UniversalSimProps {
  kind: UniversalSimKind;
}

export function UniversalSim({ kind }: UniversalSimProps) {
  if (kind === "vector_field") return <VectorFieldSim />;
  if (kind === "fourier_synth") return <FourierSynthSim />;
  if (kind === "particle_chamber") return <ParticleChamberSim />;
  if (kind === "orbital_gravity") return <OrbitalGravitySim />;
  return <GradientDescentSim />;
}

/* 1. INTERACTIVE ELECTRIC / GRAVITATIONAL VECTOR FIELD (Draggable Charges) */
function VectorFieldSim() {
  const [charges, setCharges] = useState([
    { id: 1, x: 115, y: 95, q: 1 },
    { id: 2, x: 245, y: 95, q: -1 },
  ]);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingId === null || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(24, Math.min(336, ((e.clientX - rect.left) / rect.width) * 360));
    const y = Math.max(24, Math.min(166, ((e.clientY - rect.top) / rect.height) * 190));
    setCharges((prev) => prev.map((c) => (c.id === draggingId ? { ...c, x, y } : c)));
  };

  // Sample 14x7 vector grid
  const arrows: Array<{ x: number; y: number; dx: number; dy: number; mag: number }> = [];
  for (let gx = 28; gx <= 332; gx += 26) {
    for (let gy = 22; gy <= 168; gy += 24) {
      let ex = 0;
      let ey = 0;
      for (const c of charges) {
        const rx = gx - c.x;
        const ry = gy - c.y;
        const r2 = rx * rx + ry * ry + 180;
        const r = Math.sqrt(r2);
        ex += (c.q * rx) / (r2 * r);
        ey += (c.q * ry) / (r2 * r);
      }
      const mag = Math.hypot(ex, ey);
      const len = Math.min(14, Math.max(4, mag * 6200));
      arrows.push({
        x: gx,
        y: gy,
        dx: mag > 0 ? (ex / mag) * len : 0,
        dy: mag > 0 ? (ey / mag) * len : 0,
        mag,
      });
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-[#0b0d14] border border-white/[0.08] p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span>Drag + / − charges to bend the field</span>
          <button
            type="button"
            onClick={() =>
              setCharges((prev) =>
                prev.map((c, idx) => (idx === 1 ? { ...c, q: c.q * -1 } : c))
              )
            }
            className="px-2.5 py-0.5 rounded-md bg-white/[0.06] hover:bg-white/10 text-amber-300"
          >
            Flip right charge ({charges[1].q > 0 ? "+" : "−"})
          </button>
        </div>
        <svg
          ref={svgRef}
          viewBox="0 0 360 190"
          className="w-full h-48 select-none touch-none cursor-crosshair"
          onPointerMove={handleMove}
          onPointerUp={() => setDraggingId(null)}
          onPointerLeave={() => setDraggingId(null)}
        >
          {arrows.map((a, i) => (
            <line
              key={i}
              x1={a.x - a.dx * 0.5}
              y1={a.y - a.dy * 0.5}
              x2={a.x + a.dx * 0.5}
              y2={a.y + a.dy * 0.5}
              stroke="#f59e0b"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity={Math.min(0.95, 0.22 + a.mag * 3200)}
            />
          ))}
          {charges.map((c) => (
            <g
              key={c.id}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={() => setDraggingId(c.id)}
            >
              <circle
                cx={c.x}
                cy={c.y}
                r="17"
                fill={c.q > 0 ? "#f59e0b" : "#38bdf8"}
                fillOpacity="0.2"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r="11"
                fill={c.q > 0 ? "#f59e0b" : "#38bdf8"}
                stroke="#0b0d14"
                strokeWidth="2"
              />
              <text
                x={c.x}
                y={c.y + 4}
                textAnchor="middle"
                fill="#0b0d14"
                fontSize="14"
                fontWeight="800"
              >
                {c.q > 0 ? "+" : "−"}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/* 2. FOURIER WAVE & WEB AUDIO SOUND SYNTHESIZER */
function FourierSynthSim() {
  const [harmonics, setHarmonics] = useState(5);
  const [freq, setFreq] = useState(220);
  const [audioOn, setAudioOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscsRef = useRef<OscillatorNode[]>([]);

  const stopAudio = () => {
    oscsRef.current.forEach((o) => {
      try {
        o.stop();
      } catch {
        // ignore
      }
    });
    oscsRef.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioOn(false);
  };

  useEffect(() => {
    if (!audioOn) return;
    stopAudio();
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audioCtxRef.current = ctx;
    const master = ctx.createGain();
    master.gain.value = 0.08;
    master.connect(ctx.destination);

    const oscs: OscillatorNode[] = [];
    for (let k = 0; k < harmonics; k++) {
      const n = 2 * k + 1;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * n;
      g.gain.value = 1 / n;
      osc.connect(g);
      g.connect(master);
      osc.start();
      oscs.push(osc);
    }
    oscsRef.current = oscs;
    setAudioOn(true);

    return () => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
      ctx.close().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [harmonics, freq]);

  useEffect(() => () => stopAudio(), []);

  const pts: string[] = [];
  for (let i = 0; i <= 180; i++) {
    const x = (i / 180) * Math.PI * 4;
    let y = 0;
    for (let k = 0; k < harmonics; k++) {
      const n = 2 * k + 1;
      y += (4 / (Math.PI * n)) * Math.sin(n * x);
    }
    pts.push(`${(16 + (i / 180) * 328).toFixed(1)},${(85 - y * 46).toFixed(1)}`);
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-[#0b0d14] border border-white/[0.08] p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span>Square Wave Synthesis · {harmonics} odd harmonics</span>
          <button
            type="button"
            onClick={() => {
              if (audioOn) stopAudio();
              else setAudioOn(true);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition ${
              audioOn
                ? "bg-amber-400 text-slate-950"
                : "bg-white/[0.07] text-slate-200 hover:bg-white/15"
            }`}
          >
            {audioOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {audioOn ? "Sound On" : "Hear Wave"}
          </button>
        </div>
        <svg viewBox="0 0 360 170" className="w-full h-40">
          <line x1="16" y1="85" x2="344" y2="85" stroke="rgba(255,255,255,0.16)" />
          <polyline fill="none" stroke="#f59e0b" strokeWidth="2.5" points={pts.join(" ")} />
        </svg>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">Harmonics N</span>
            <span className="text-amber-300 font-bold">{harmonics}</span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            value={harmonics}
            onChange={(e) => setHarmonics(Number(e.target.value))}
            className="ecoli-slider"
          />
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">Base Pitch f₀</span>
            <span className="text-slate-200 font-bold">{freq} Hz</span>
          </div>
          <input
            type="range"
            min={110}
            max={440}
            step={10}
            value={freq}
            onChange={(e) => setFreq(Number(e.target.value))}
            className="ecoli-slider"
          />
        </div>
      </div>
    </div>
  );
}

/* 3. LIVE COLLIDING IDEAL GAS & KINETICS PARTICLE CHAMBER */
function ParticleChamberSim() {
  const [tempK, setTempK] = useState(300);
  const [volumePct, setVolumePct] = useState(75);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const pressureAtm = ((tempK / 300) * (100 / volumePct)).toFixed(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: 30 + (i * 19) % 180,
      y: 25 + (i * 31) % 120,
      vx: Math.cos(i * 1.7) * 1.6,
      vy: Math.sin(i * 2.3) * 1.6,
    }));

    let raf = 0;
    const render = () => {
      const w = 360;
      const h = 165;
      const wallX = 24 + (volumePct / 100) * 310;
      const speedMult = Math.sqrt(tempK / 300) * 1.35;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.strokeRect(20, 14, wallX - 20, h - 28);

      // Movable piston wall
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(wallX - 2, 14, 5, h - 28);

      for (const p of particles) {
        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;
        if (p.x < 26) {
          p.x = 26;
          p.vx *= -1;
        }
        if (p.x > wallX - 8) {
          p.x = wallX - 8;
          p.vx *= -1;
        }
        if (p.y < 20) {
          p.y = 20;
          p.vy *= -1;
        }
        if (p.y > h - 20) {
          p.y = h - 20;
          p.vy *= -1;
        }

        ctx.fillStyle = tempK > 450 ? "#fb7185" : tempK < 200 ? "#38bdf8" : "#f59e0b";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [tempK, volumePct]);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-[#0b0d14] border border-white/[0.08] p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span>PV = nRT · Molecular Collisions</span>
          <span className="text-amber-300 font-bold">Pressure ≈ {pressureAtm} atm</span>
        </div>
        <canvas ref={canvasRef} width={360} height={165} className="w-full h-40 block" />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">Temperature T</span>
            <span className="text-amber-300 font-bold">{tempK} K</span>
          </div>
          <input
            type="range"
            min={100}
            max={650}
            step={10}
            value={tempK}
            onChange={(e) => setTempK(Number(e.target.value))}
            className="ecoli-slider"
          />
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">Chamber Volume V</span>
            <span className="text-slate-200 font-bold">{volumePct}%</span>
          </div>
          <input
            type="range"
            min={35}
            max={100}
            value={volumePct}
            onChange={(e) => setVolumePct(Number(e.target.value))}
            className="ecoli-slider"
          />
        </div>
      </div>
    </div>
  );
}

/* 4. ORBITAL GRAVITY & ESCAPE VELOCITY SLINGSHOT */
function OrbitalGravitySim() {
  const [speed, setSpeed] = useState(1.0);
  const [resetKey, setResetKey] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const regime =
    speed < 0.72
      ? "Sub-orbital Crash"
      : speed < 1.38
      ? "Bound Elliptical Orbit"
      : "Hyperbolic Escape!";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cx = 180;
    const cy = 92;
    let x = cx;
    let y = cy - 52;
    let vx = speed * 2.45;
    let vy = 0;
    const trail: Array<{ x: number; y: number }> = [];
    const GM = 310;

    let raf = 0;
    const step = () => {
      const dx = cx - x;
      const dy = cy - y;
      const r2 = dx * dx + dy * dy;
      const r = Math.sqrt(r2);
      if (r > 14 && r < 420) {
        const a = GM / r2;
        vx += (a * dx) / r;
        vy += (a * dy) / r;
        x += vx;
        y += vy;
        trail.push({ x, y });
        if (trail.length > 220) trail.shift();
      }

      ctx.clearRect(0, 0, 360, 184);
      // Star / Planet
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();

      // Trail
      if (trail.length > 1) {
        ctx.strokeStyle = speed >= 1.38 ? "#34d399" : "#38bdf8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        trail.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      }

      // Probe
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [speed, resetKey]);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-[#0b0d14] border border-white/[0.08] p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span>{regime}</span>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-3 h-3" /> Relaunch
          </button>
        </div>
        <canvas ref={canvasRef} width={360} height={184} className="w-full h-44 block" />
      </div>
      <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-300">Launch Velocity (× circular speed)</span>
          <span className="text-amber-300 font-bold">{speed.toFixed(2)}×</span>
        </div>
        <input
          type="range"
          min={0.45}
          max={1.65}
          step={0.05}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="ecoli-slider"
        />
      </div>
    </div>
  );
}

/* 5. GRADIENT DESCENT LOSS LANDSCAPE */
function GradientDescentSim() {
  const [lr, setLr] = useState(0.18);
  const [xPos, setXPos] = useState(-2.4);

  const loss = (x: number) => 0.35 * x * x + 0.55 * Math.sin(2.1 * x) + 1.2;
  const grad = (x: number) => 0.7 * x + 1.155 * Math.cos(2.1 * x);

  const stepDescent = () => {
    setXPos((x) => {
      const next = x - lr * grad(x);
      return Math.max(-3.2, Math.min(3.2, next));
    });
  };

  const pts: string[] = [];
  for (let i = -32; i <= 32; i++) {
    const x = i / 10;
    const sx = 180 + x * 46;
    const sy = 152 - loss(x) * 26;
    pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }

  const ballX = 180 + xPos * 46;
  const ballY = 152 - loss(xPos) * 26;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-[#0b0d14] border border-white/[0.08] p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span>θ ← θ − η∇L(θ)</span>
          <span className="text-amber-300 font-bold">
            θ = {xPos.toFixed(2)} · Loss = {loss(xPos).toFixed(2)}
          </span>
        </div>
        <svg viewBox="0 0 360 165" className="w-full h-40">
          <polyline fill="none" stroke="#94a3b8" strokeWidth="2.4" points={pts.join(" ")} />
          <circle cx={ballX} cy={ballY} r="10" fill="#f59e0b" fillOpacity="0.22" />
          <circle cx={ballX} cy={ballY} r="5.5" fill="#f59e0b" />
        </svg>
        <div className="flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={stepDescent}
            className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition"
          >
            Take Gradient Step
          </button>
          <button
            type="button"
            onClick={() => setXPos(-2.4)}
            className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 text-xs text-slate-300"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-300">Learning Rate η</span>
          <span className="text-amber-300 font-bold">{lr.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.04}
          max={1.2}
          step={0.04}
          value={lr}
          onChange={(e) => setLr(Number(e.target.value))}
          className="ecoli-slider"
        />
      </div>
    </div>
  );
}
