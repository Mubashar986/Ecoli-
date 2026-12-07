"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Sparkles, SlidersHorizontal, Atom, Columns2 } from "lucide-react";
import { EcoliLogo } from "@/components/EcoliLogo";
import { AuthButton } from "@/components/AuthButton";
import { BottomNav } from "@/components/BottomNav";
import { CustomEquationPlotter } from "@/components/sims/CustomEquationPlotter";
import { UniversalSim, UniversalSimKind } from "@/components/sims/UniversalSimSuite";
import {
  ThreeLiveArtifact,
  ThreeLiveSlider,
  ThreeLiveHotspot,
  ThreeLivePlayPill,
  ThreeLiveFixGoal,
  ThreeLiveScalePortal,
} from "@/components/tutor/ThreeLiveArtifact";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";
import { useAuth } from "@/context/AuthContext";
import { Saved3DWorld } from "@/types/tutor";

interface ThreePreset {
  id: string;
  name: string;
  caption: string;
  sliders: ThreeLiveSlider[];
  hotspots: ThreeLiveHotspot[];
  playPills: ThreeLivePlayPill[];
  playChallenge: string;
  fixGoal?: ThreeLiveFixGoal;
  scalePortals?: ThreeLiveScalePortal[];
  script: string;
}

const THREE_LIVE_PRESETS: ThreePreset[] = [
  {
    id: "dna",
    name: "3D DNA Double Helix",
    caption: "Click any strand or base pair to ask Ecoli · Drag Twist or Spacing sliders",
    sliders: [
      { name: "twist", label: "Helix Twist", min: 0.2, max: 0.7, step: 0.05, value: 0.42, unit: " rad" },
      { name: "radius", label: "Helix Radius", min: 0.28, max: 0.62, step: 0.02, value: 0.42 },
    ],
    hotspots: [
      { meshName: "Sugar-Phosphate Strand A", label: "Strand A Backbone", summary: "Alternating deoxyribose sugar and phosphate groups give DNA structural stability." },
      { meshName: "Base Pair Rung", label: "Base Pair Rung", summary: "Hydrogen bonds pair A–T and G–C across the center, encoding genetic information." },
      { meshName: "Sugar-Phosphate Strand B", label: "Antiparallel Strand B", summary: "Runs 3' to 5' opposite Strand A so enzymes can unzip and replicate cleanly." },
    ],
    playPills: [
      { label: "B-DNA (Natural)", params: { twist: 0.42, radius: 0.42 }, xray: false, explode: false },
      { label: "Unwind Helix", params: { twist: 0.2, radius: 0.56 }, xray: false, explode: false },
      { label: "Supercoiled", params: { twist: 0.68, radius: 0.34 }, xray: false, explode: false },
      { label: "Explode Strands", params: { twist: 0.42, radius: 0.46 }, explode: true, xray: false },
    ],
    playChallenge: "Tap 'Unwind Helix' to mimic helicase unzipping DNA during replication, then test your intuition!",
    fixGoal: {
      label: "Restore natural B-DNA twist (0.38–0.46 rad)",
      param: "twist",
      targetMin: 0.38,
      targetMax: 0.46,
      brokenValue: 0.2,
      xpReward: 25,
    },
    scalePortals: [
      { scale: "Macro", label: "Chromosome Coil", params: { twist: 0.65, radius: 0.32 }, xray: false, explode: false },
      { scale: "Micro", label: "Double Helix", params: { twist: 0.42, radius: 0.42 }, xray: false, explode: false },
      { scale: "Quantum", label: "H-Bond Cloud", params: { twist: 0.42, radius: 0.48 }, xray: true, explode: true },
    ],
    script: `
      const group = new THREE.Group();
      const matA = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.4 });
      const matB = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.4 });
      const rungMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });
      const twist = PARAMS.twist ?? 0.42;
      const r = PARAMS.radius ?? 0.42;
      for (let i = 0; i < 18; i++) {
        const t = i * twist;
        const y = (i - 8.5) * 0.14;
        const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 20), matA);
        s1.position.set(Math.cos(t) * r, y, Math.sin(t) * r);
        s1.name = "Sugar-Phosphate Strand A";
        const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 20), matB);
        s2.position.set(-Math.cos(t) * r, y, -Math.sin(t) * r);
        s2.name = "Sugar-Phosphate Strand B";
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, r * 2, 12), rungMat);
        rung.position.set(0, y, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -t;
        rung.name = "Base Pair Rung";
        group.add(s1, s2, rung);
      }
      scene.add(group);
      animate = (t) => {
        if (!ANIMATE) return;
        group.rotation.y = t * 0.55;
      };
    `,
  },
  {
    id: "water3d",
    name: "3D Water Molecule (H₂O)",
    caption: "Drag Bond Angle to compare 104.5° bent vs 180° linear · Click any atom or lone pair",
    sliders: [
      { name: "angleDeg", label: "H–O–H Bond Angle", min: 90, max: 180, step: 0.5, value: 104.5, unit: "°" },
      { name: "bondLen", label: "O–H Bond Length", min: 0.45, max: 0.95, step: 0.05, value: 0.65, unit: " Å" },
    ],
    hotspots: [
      { meshName: "Oxygen Atom (δ-)", label: "Oxygen (δ−)", summary: "High electronegativity pulls shared electrons closer, creating a partial negative charge." },
      { meshName: "Hydrogen Atom 1 (δ+)", label: "Hydrogen (δ+)", summary: "Partially exposed protons allow water to form strong hydrogen bonds with neighbors." },
      { meshName: "Lone Electron Pair Lobe", label: "Lone Electron Pairs", summary: "Two unshared electron pairs repel the O–H bonds down from 109.5° to 104.5°." },
    ],
    playPills: [
      { label: "Real Water (104.5°)", params: { angleDeg: 104.5, bondLen: 0.65 }, xray: false, explode: false },
      { label: "Break It: 180° Linear", params: { angleDeg: 180, bondLen: 0.65 }, xray: false, explode: false },
      { label: "Tetrahedral (109.5°)", params: { angleDeg: 109.5, bondLen: 0.68 }, xray: false, explode: false },
      { label: "X-Ray Electron Cloud", params: { angleDeg: 104.5, bondLen: 0.72 }, xray: true, explode: false },
    ],
    playChallenge: "Switch to 'Break It: 180° Linear' — what happens to water's dipole polarity if its bonds stop bending?",
    fixGoal: {
      label: "Restore polar H₂O bond angle (102°–107°)",
      param: "angleDeg",
      targetMin: 102,
      targetMax: 107,
      brokenValue: 180,
      xpReward: 25,
    },
    scalePortals: [
      { scale: "Macro", label: "Liquid H-Bond Network", params: { angleDeg: 104.5, bondLen: 0.65 }, xray: false, explode: false },
      { scale: "Micro", label: "Polar Dipole Geometry", params: { angleDeg: 104.5, bondLen: 0.78 }, xray: false, explode: true },
      { scale: "Quantum", label: "sp³ Lone-Pair Orbitals", params: { angleDeg: 104.5, bondLen: 0.72 }, xray: true, explode: false },
    ],
    script: `
      const g = new THREE.Group();
      const o = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2, metalness: 0.2 })
      );
      o.name = "Oxygen Atom (δ-)";
      const hMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 });
      const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35 });
      const loneMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.38, roughness: 0.1 });
      const ang = ((PARAMS.angleDeg ?? 104.5) / 2) * Math.PI / 180;
      const dist = PARAMS.bondLen ?? 0.65;
      const hydrogens = [];
      [-1, 1].forEach((dir, idx) => {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 24), hMat);
        h.position.set(dir * Math.sin(ang) * dist, -Math.cos(ang) * dist, 0);
        h.name = "Hydrogen Atom " + (idx + 1) + " (δ+)";
        hydrogens.push({ mesh: h, dir, baseX: h.position.x, baseY: h.position.y });
        const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, dist, 16), bondMat);
        bond.position.set(dir * Math.sin(ang) * dist * 0.5, -Math.cos(ang) * dist * 0.5, 0);
        bond.rotation.z = dir * ang;
        bond.name = "Polar Covalent O-H Bond";
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), loneMat);
        lobe.position.set(0, 0.38, dir * 0.28);
        lobe.scale.set(0.85, 1.25, 0.85);
        lobe.name = "Lone Electron Pair Lobe";
        g.add(h, bond, lobe);
      });
      g.add(o);
      scene.add(g);
      animate = (t) => {
        if (!ANIMATE) return;
        const vib = Math.sin(t * 5.0) * 0.018;
        hydrogens.forEach((item) => {
          item.mesh.position.x = item.baseX + item.dir * vib;
          item.mesh.position.y = item.baseY - vib * 0.6;
        });
      };
    `,
  },
  {
    id: "orbit3d",
    name: "3D Planetary System",
    caption: "Keplerian 3D orbital planes · Click the Star or any Planet to inspect gravity",
    sliders: [
      { name: "tilt", label: "Orbital Plane Tilt", min: 0, max: 0.45, step: 0.03, value: 0.09, unit: " rad" },
      { name: "scale", label: "Planet Scale", min: 0.6, max: 1.6, step: 0.1, value: 1.0, unit: "x" },
    ],
    hotspots: [
      { meshName: "Central Star (Mass M)", label: "Central Star", summary: "Contains >99% of system mass, curving spacetime and anchoring every orbit." },
      { meshName: "Habitable Planet", label: "Habitable Zone", summary: "Balances solar flux and orbital velocity v = √(GM/r) to sustain liquid water." },
      { meshName: "Gas Giant", label: "Outer Gas Giant", summary: "Longer orbital radius means a slower orbital speed (Kepler's Third Law: T² ∝ r³)." },
    ],
    playPills: [
      { label: "Coplanar Disk", params: { tilt: 0.03, scale: 1.0 }, xray: false, explode: false },
      { label: "High Inclination", params: { tilt: 0.39, scale: 1.1 }, xray: false, explode: false },
      { label: "Giant Planets", params: { tilt: 0.09, scale: 1.5 }, xray: false, explode: false },
      { label: "Explode Orbits", params: { tilt: 0.15, scale: 1.0 }, explode: true, xray: false },
    ],
    playChallenge: "Tap 'Coplanar Disk' vs 'High Inclination' — why do real solar systems flatten into a disk?",
    script: `
      const g = new THREE.Group();
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.65 })
      );
      sun.name = "Central Star (Mass M)";
      g.add(sun);
      const tilt = PARAMS.tilt ?? 0.09;
      const sc = PARAMS.scale ?? 1.0;
      const rings = [
        { r: 0.68, color: 0x38bdf8, pr: 0.08, name: "Inner Planet" },
        { r: 1.05, color: 0x34d399, pr: 0.11, name: "Habitable Planet" },
        { r: 1.45, color: 0xc084fc, pr: 0.14, name: "Gas Giant" }
      ];
      const orbiters = [];
      rings.forEach((rk, i) => {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(rk.r, 0.008, 12, 80),
          new THREE.MeshStandardMaterial({ color: 0x475569 })
        );
        torus.rotation.x = Math.PI / 2 + i * tilt;
        torus.name = rk.name + " Orbit Ring";
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(rk.pr * sc, 24, 24),
          new THREE.MeshStandardMaterial({ color: rk.color, roughness: 0.3 })
        );
        planet.position.set(Math.cos(i * 2.1) * rk.r, Math.sin(i * tilt) * 0.25, Math.sin(i * 2.1) * rk.r);
        planet.name = rk.name;
        orbiters.push({ mesh: planet, r: rk.r, speed: 1.4 / Math.pow(rk.r, 1.5), phase: i * 2.1, tilt: i * tilt });
        g.add(torus, planet);
      });
      scene.add(g);
      animate = (t) => {
        if (!ANIMATE) return;
        orbiters.forEach((o) => {
          const a = o.phase + t * o.speed;
          o.mesh.position.set(Math.cos(a) * o.r, Math.sin(a) * Math.sin(o.tilt) * o.r, Math.sin(a) * o.r);
        });
      };
    `,
  },
  {
    id: "neural3d",
    name: "3D Neural Network Layer",
    caption: "Multi-layer perceptron in 3D · Click neurons or synaptic weights",
    sliders: [
      { name: "spread", label: "Layer Spacing", min: 0.45, max: 1.1, step: 0.05, value: 0.72 },
      { name: "gain", label: "Activation Glow", min: 0.2, max: 1.0, step: 0.1, value: 0.6 },
    ],
    hotspots: [
      { meshName: "Input Neuron", label: "Input Layer", summary: "Encodes raw features (pixels, tokens, or measurements) as numeric activations." },
      { meshName: "Hidden Neuron", label: "Hidden Layer", summary: "Applies weighted sums + nonlinearities (ReLU/GELU) to discover abstract features." },
      { meshName: "Output Neuron", label: "Output Layer", summary: "Produces final class probabilities or continuous predictions." },
    ],
    playPills: [
      { label: "Balanced Net", params: { spread: 0.72, gain: 0.6 }, xray: false, explode: false },
      { label: "Saturated Glow", params: { spread: 0.72, gain: 1.0 }, xray: false, explode: false },
      { label: "Deep Spread", params: { spread: 1.05, gain: 0.7 }, xray: false, explode: false },
      { label: "X-Ray Weights", params: { spread: 0.85, gain: 0.6 }, xray: true, explode: false },
    ],
    playChallenge: "Click 'Hidden Neuron' or tap 'Saturated Glow' to explore why nonlinear activations matter!",
    script: `
      const g = new THREE.Group();
      const spread = PARAMS.spread ?? 0.72;
      const gain = PARAMS.gain ?? 0.6;
      const layers = [
        { x: -spread, count: 3, color: 0x38bdf8, name: "Input Neuron" },
        { x: 0, count: 4, color: 0xf59e0b, name: "Hidden Neuron" },
        { x: spread, count: 2, color: 0x34d399, name: "Output Neuron" }
      ];
      const nodes = [];
      layers.forEach((L) => {
        const list = [];
        for (let i = 0; i < L.count; i++) {
          const y = (i - (L.count - 1) / 2) * 0.42;
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 24, 24),
            new THREE.MeshStandardMaterial({ color: L.color, emissive: L.color, emissiveIntensity: gain * 0.45, roughness: 0.25 })
          );
          m.position.set(L.x, y, 0);
          m.name = L.name;
          g.add(m);
          list.push(m.position);
        }
        nodes.push(list);
      });
      const wireMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5 });
      for (let l = 0; l < nodes.length - 1; l++) {
        for (const a of nodes[l]) {
          for (const b of nodes[l + 1]) {
            const dir = new THREE.Vector3().subVectors(b, a);
            const len = dir.length();
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 8), wireMat);
            cyl.position.copy(a).addScaledVector(dir, 0.5);
            cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
            cyl.name = "Synapse Weight Connection";
            g.add(cyl);
          }
        }
      }
      scene.add(g);
    `,
  },
  {
    id: "dipole3d",
    name: "3D Electric Dipole Field",
    caption: "Positive & negative point charges with 3D field loops · Click charges or field lines",
    sliders: [
      { name: "sep", label: "Charge Separation", min: 0.4, max: 1.2, step: 0.05, value: 0.7 },
    ],
    hotspots: [
      { meshName: "Positive Charge (+q)", label: "Positive Charge (+q)", summary: "Electric field lines originate radially outward from positive charges." },
      { meshName: "Negative Charge (-q)", label: "Negative Charge (−q)", summary: "Field lines terminate inward on negative charges, forming closed dipole flux." },
      { meshName: "Electric Field Loop", label: "Field Flux Loop", summary: "Tangent direction shows the exact force vector on a positive test charge." },
    ],
    playPills: [
      { label: "Standard Dipole", params: { sep: 0.7 }, xray: false, explode: false },
      { label: "Tight Pair", params: { sep: 0.42 }, xray: false, explode: false },
      { label: "Wide Separation", params: { sep: 1.15 }, xray: false, explode: false },
      { label: "X-Ray Flux", params: { sep: 0.8 }, xray: true, explode: false },
    ],
    playChallenge: "Compare 'Tight Pair' vs 'Wide Separation' — how does dipole moment p = q·d change with distance?",
    script: `
      const g = new THREE.Group();
      const d = (PARAMS.sep ?? 0.7) * 0.5;
      const pos = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 28, 28),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.45 })
      );
      pos.position.set(-d, 0, 0);
      pos.name = "Positive Charge (+q)";
      const neg = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 28, 28),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.45 })
      );
      neg.position.set(d, 0, 0);
      neg.name = "Negative Charge (-q)";
      g.add(pos, neg);
      const loopMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
      for (let i = 0; i < 6; i++) {
        const torus = new THREE.Mesh(new THREE.TorusGeometry(d * 1.15, 0.012, 10, 48), loopMat);
        torus.rotation.x = (i / 6) * Math.PI;
        torus.scale.set(1.1, 0.75, 0.75);
        torus.name = "Electric Field Loop";
        g.add(torus);
      }
      scene.add(g);
    `,
  },
];

const ENGINE_LABS: Array<{
  id: UniversalSimKind;
  name: string;
  subtitle: string;
}> = [
  { id: "vector_field", name: "Electric Vector Field", subtitle: "Draggable +/− charges & field lines" },
  { id: "fourier_synth", name: "Fourier Sound Synth", subtitle: "Harmonic wave synthesis + live Web Audio" },
  { id: "particle_chamber", name: "Gas & Kinetics Chamber", subtitle: "60fps molecular collisions (PV = nRT)" },
  { id: "orbital_gravity", name: "Orbital Slingshot", subtitle: "Elliptical orbits & escape velocity" },
  { id: "gradient_descent", name: "Gradient Descent", subtitle: "Live ML optimization landscape" },
];

const VALID_LABS = new Set<string>(ENGINE_LABS.map((l) => l.id));

function StudioInner() {
  const searchParams = useSearchParams();
  const { studioCommand, updateScreen, askEcoliAbout, activeCustom3DWorld } = useEcoliAppState();
  const { user } = useAuth();
  const authUserId = user?.id || "default-guest";

  const urlExpr = searchParams.get("expr") || undefined;
  const urlLab = searchParams.get("lab") || undefined;
  const urlMode = searchParams.get("mode") || undefined;
  const urlPreset = searchParams.get("preset") || undefined;
  const urlCustom = searchParams.get("custom") === "1";

  const [savedWorlds, setSavedWorlds] = useState<Saved3DWorld[]>([]);
  const [customWorld, setCustomWorld] = useState<Saved3DWorld | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [comparePresetIdx, setComparePresetIdx] = useState(1);

  const loadSavedWorlds = useCallback(() => {
    fetch("/api/worlds3d")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.worlds && Array.isArray(d.worlds)) setSavedWorlds(d.worlds);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSavedWorlds();
  }, [loadSavedWorlds, authUserId]);

  useEffect(() => {
    if (activeCustom3DWorld) {
      setCustomWorld(activeCustom3DWorld);
      if (urlCustom) setThreePresetIdx(-1);
      return;
    }
    if (urlCustom) {
      try {
        const raw = window.sessionStorage.getItem("ecoli_custom_3d_world");
        if (raw) {
          setCustomWorld(JSON.parse(raw) as Saved3DWorld);
          setThreePresetIdx(-1);
        }
      } catch {
        // ignore
      }
    }
  }, [activeCustom3DWorld, urlCustom]);

  const [mode, setMode] = useState<"custom" | "engines" | "molecule">(() => {
    if (urlExpr) return "custom";
    if (urlLab && VALID_LABS.has(urlLab)) return "engines";
    if (urlMode === "molecule" || urlMode === "3d") return "molecule";
    return "custom";
  });
  const [engineKind, setEngineKind] = useState<UniversalSimKind>(() =>
    urlLab && VALID_LABS.has(urlLab) ? (urlLab as UniversalSimKind) : "vector_field"
  );
  const [threePresetIdx, setThreePresetIdx] = useState(() => {
    if (!urlPreset) return 0;
    const found = THREE_LIVE_PRESETS.findIndex((p) => p.id === urlPreset);
    return found >= 0 ? found : 0;
  });

  // Sync URL query params when navigated from Tutor / Feed / Equations
  useEffect(() => {
    if (urlExpr) {
      setMode("custom");
    } else if (urlLab && VALID_LABS.has(urlLab)) {
      setMode("engines");
      setEngineKind(urlLab as UniversalSimKind);
    } else if (urlMode === "molecule" || urlMode === "3d") {
      setMode("molecule");
      if (urlPreset) {
        const found = THREE_LIVE_PRESETS.findIndex((p) => p.id === urlPreset);
        if (found >= 0) setThreePresetIdx(found);
      }
    }
  }, [urlExpr, urlLab, urlMode, urlPreset]);

  // Sync live Co-Pilot frontend commands
  useEffect(() => {
    if (studioCommand?.expr || studioCommand?.params) {
      setMode("custom");
    }
  }, [studioCommand]);

  const handleExprChange = useCallback(
    (expr: string) => {
      updateScreen({ studioExpr: expr });
    },
    [updateScreen]
  );

  const effectiveExternalExpr = studioCommand?.expr || urlExpr;

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-stone-100 flex flex-col">
      {/* Unified Full-Bleed Editorial Desktop Header */}
      <header className="sticky top-0 z-30 px-5 h-14 border-b border-white/[0.07] flex items-center justify-between bg-[#0d0d10]/90 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-6">
          <Link href="/">
            <EcoliLogo size={26} />
          </Link>
          <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-stone-400">
            <Link href="/feed" className="hover:text-white transition">Feed</Link>
            <Link href="/voyage" className="hover:text-white transition">Voyage</Link>
            <Link href="/tutor" className="hover:text-white transition">Tutor</Link>
            <Link href="/sky" className="hover:text-white transition">Sky</Link>
            <Link href="/studio" className="text-amber-300 font-semibold">Studio</Link>
            <Link href="/equations" className="hover:text-white transition">Equations</Link>
            <Link href="/you" className="hover:text-white transition">You</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-widest text-amber-400/90">
            Interactive Studio
          </span>
          <AuthButton />
        </div>
      </header>

      <main
        className={`flex-1 w-full mx-auto px-5 py-8 space-y-6 pb-24 md:pb-12 transition-all ${
          compareMode && mode === "molecule" ? "max-w-[1400px]" : "max-w-5xl"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl text-white tracking-tight">
              Interactive Simulation Lab
            </h1>
            <p className="text-sm text-stone-400 mt-1">
              Plot any custom formula with live derivatives &amp; integrals, or explore universal physics, sound &amp; AI engines.
            </p>
          </div>
          <div className="inline-flex rounded-full bg-white/[0.04] border border-white/[0.08] p-1 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setMode("custom")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                mode === "custom" ? "bg-amber-400 text-stone-950" : "text-stone-300 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Any f(x)
            </button>
            <button
              type="button"
              onClick={() => setMode("engines")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                mode === "engines" ? "bg-amber-400 text-stone-950" : "text-stone-300 hover:text-white"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Physics &amp; AI
            </button>
            <button
              type="button"
              onClick={() => setMode("molecule")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                mode === "molecule" ? "bg-amber-400 text-stone-950" : "text-stone-300 hover:text-white"
              }`}
            >
              <Atom className="w-3.5 h-3.5" /> 3D · AR Lab
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-[#111115] border border-white/[0.08] p-5 md:p-6">
          {mode === "custom" ? (
            <CustomEquationPlotter
              externalExpr={effectiveExternalExpr}
              externalParams={studioCommand?.params}
              onExprChange={handleExprChange}
            />
          ) : mode === "molecule" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {customWorld && (
                    <button
                      type="button"
                      onClick={() => setThreePresetIdx(-1)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                        threePresetIdx === -1
                          ? "bg-amber-400 text-stone-950 border-amber-300"
                          : "bg-amber-400/10 text-amber-200 border-amber-400/30 hover:bg-amber-400/20"
                      }`}
                    >
                      ✦ {customWorld.title}
                    </button>
                  )}
                  {THREE_LIVE_PRESETS.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setThreePresetIdx(idx)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                        threePresetIdx === idx
                          ? "bg-stone-100 text-stone-950 border-stone-100"
                          : "bg-white/[0.03] text-stone-300 border-white/[0.08] hover:border-white/25"
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                  {savedWorlds.map((sw, sIdx) => {
                    const code = 100 + sIdx;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setThreePresetIdx(code)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                          threePresetIdx === code
                            ? "bg-emerald-400 text-stone-950 border-emerald-300"
                            : "bg-emerald-500/10 text-emerald-200 border-emerald-400/25 hover:bg-emerald-500/20"
                        }`}
                      >
                        Saved: {sw.title}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setCompareMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition shrink-0 ${
                    compareMode
                      ? "bg-amber-400/20 border-amber-400/40 text-amber-200"
                      : "bg-white/[0.04] border-white/[0.09] text-stone-300 hover:text-white"
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  {compareMode ? "Single View" : "Compare A/B"}
                </button>
              </div>

              {(() => {
                const activeScene =
                  threePresetIdx === -1 && customWorld
                    ? customWorld
                    : threePresetIdx >= 100 && savedWorlds[threePresetIdx - 100]
                    ? savedWorlds[threePresetIdx - 100]
                    : THREE_LIVE_PRESETS[Math.max(0, threePresetIdx)] || THREE_LIVE_PRESETS[0];

                const primaryTitle = "title" in activeScene ? activeScene.title : activeScene.name;

                if (compareMode) {
                  const second = THREE_LIVE_PRESETS[comparePresetIdx] || THREE_LIVE_PRESETS[1];
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      <div className="min-w-0">
                        <ThreeLiveArtifact
                          presetId={activeScene.id}
                          title={primaryTitle}
                          caption={activeScene.caption}
                          script={activeScene.script}
                          sliders={activeScene.sliders}
                          hotspots={activeScene.hotspots}
                          playPills={activeScene.playPills}
                          playChallenge={activeScene.playChallenge}
                          fixGoal={activeScene.fixGoal}
                          scalePortals={activeScene.scalePortals}
                          showStudioHandoff={false}
                          onSavedToLab={loadSavedWorlds}
                          onMeshClick={(_meshName, prompt) => askEcoliAbout(prompt)}
                          height={360}
                        />
                      </div>
                      <div className="min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2 px-1">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400">
                            Compare Against:
                          </span>
                          <select
                            value={comparePresetIdx}
                            onChange={(e) => setComparePresetIdx(Number(e.target.value))}
                            className="rounded-lg bg-[#141418] border border-white/15 px-2.5 py-1 text-xs text-stone-100"
                          >
                            {THREE_LIVE_PRESETS.map((p, i) => (
                              <option key={p.id} value={i}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <ThreeLiveArtifact
                          presetId={second.id}
                          title={second.name}
                          caption={second.caption}
                          script={second.script}
                          sliders={second.sliders}
                          hotspots={second.hotspots}
                          playPills={second.playPills}
                          playChallenge={second.playChallenge}
                          fixGoal={second.fixGoal}
                          scalePortals={second.scalePortals}
                          showStudioHandoff={false}
                          onSavedToLab={loadSavedWorlds}
                          onMeshClick={(_meshName, prompt) => askEcoliAbout(prompt)}
                          height={326}
                        />
                      </div>
                    </div>
                  );
                }

                return (
                  <ThreeLiveArtifact
                    key={activeScene.id}
                    presetId={activeScene.id}
                    title={primaryTitle}
                    caption={activeScene.caption}
                    script={activeScene.script}
                    sliders={activeScene.sliders}
                    hotspots={activeScene.hotspots}
                    playPills={activeScene.playPills}
                    playChallenge={activeScene.playChallenge}
                    fixGoal={activeScene.fixGoal}
                    scalePortals={activeScene.scalePortals}
                    showStudioHandoff={false}
                    onSavedToLab={loadSavedWorlds}
                    onMeshClick={(_meshName, prompt) => askEcoliAbout(prompt)}
                    height={430}
                  />
                );
              })()}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {ENGINE_LABS.map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setEngineKind(lab.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                      engineKind === lab.id
                        ? "bg-stone-100 text-stone-950 border-stone-100"
                        : "bg-white/[0.03] text-stone-300 border-white/[0.08] hover:border-white/25"
                    }`}
                  >
                    {lab.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-stone-400">
                {ENGINE_LABS.find((l) => l.id === engineKind)?.subtitle}
              </p>
              <UniversalSim kind={engineKind} />
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 md:hidden">
        <BottomNav mobileOnly />
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
      <StudioInner />
    </Suspense>
  );
}
