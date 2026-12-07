"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  Maximize2,
  RotateCcw,
  Box,
  Layers,
  Eye,
  Smartphone,
  Glasses,
  Camera,
  Download,
  Sparkles,
  Play,
  Square,
  X,
  Copy,
  Check,
  Scissors,
  Bookmark,
  ExternalLink,
  Wand2,
  Undo2,
  Redo2,
  Pause,
  Wrench,
  Trophy,
  MoreHorizontal,
  Mic,
  MicOff,
  Pin,
  Volume2,
  Trash2,
} from "lucide-react";
import { useEcoliAppState } from "@/context/EcoliAppStateContext";
import { useEcoli } from "@/context/EcoliContext";

export interface ThreeLiveSlider {
  name: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  unit?: string;
}

export interface ThreeLiveHotspot {
  meshName: string;
  label: string;
  summary: string;
}

export interface ThreeLivePlayPill {
  label: string;
  params?: Record<string, number>;
  xray?: boolean;
  explode?: boolean;
}

export interface ThreeLiveFixGoal {
  label: string;
  param: string;
  targetMin: number;
  targetMax: number;
  brokenValue: number;
  xpReward?: number;
}

export interface ThreeLiveScalePortal {
  scale: "Macro" | "Micro" | "Quantum";
  label: string;
  params?: Record<string, number>;
  xray?: boolean;
  explode?: boolean;
}

interface ThreeLiveArtifactProps {
  title: string;
  caption?: string;
  script: string;
  height?: number;
  presetId?: string;
  sliders?: ThreeLiveSlider[];
  hotspots?: ThreeLiveHotspot[];
  playPills?: ThreeLivePlayPill[];
  playChallenge?: string;
  fixGoal?: ThreeLiveFixGoal;
  scalePortals?: ThreeLiveScalePortal[];
  showStudioHandoff?: boolean;
  onSavedToLab?: () => void;
  onPopOut?: () => void;
  onMeshClick?: (meshName: string, prompt: string) => void;
}

let threeLiveLoader: Promise<void> | null = null;

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.head.appendChild(s);
  });
}

function ensureThreeLiveLoaded(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  const engineUrl = "/vendor/three-live.min.js";
  const existingCtor = customElements.get("three-live") as
    | (CustomElementConstructor & { sandboxEngineSrc?: string })
    | undefined;
  if (existingCtor) {
    existingCtor.sandboxEngineSrc = engineUrl;
    return Promise.resolve();
  }
  if (!threeLiveLoader) {
    threeLiveLoader = (async () => {
      await loadScriptOnce(engineUrl);
      const ctor = customElements.get("three-live") as
        | (CustomElementConstructor & { sandboxEngineSrc?: string })
        | undefined;
      if (ctor) ctor.sandboxEngineSrc = engineUrl;
      void Promise.all([
        loadScriptOnce("/vendor/three-live-studio.min.js"),
        loadScriptOnce("/vendor/three-live-animation.min.js"),
        loadScriptOnce("/vendor/three-live-cad.min.js"),
        loadScriptOnce("/vendor/three-live-procedural.min.js"),
        loadScriptOnce("/vendor/three-live-kit-science.min.js"),
        loadScriptOnce("/vendor/three-live-kit-electronics.min.js"),
        loadScriptOnce("/vendor/three-live-kit-mechanical.min.js"),
      ]);
    })();
  }
  return threeLiveLoader;
}

function releaseWebGL(container: HTMLElement | null) {
  if (!container) return;
  const canvases: HTMLCanvasElement[] = Array.from(container.querySelectorAll("canvas"));
  const threeEl = container.querySelector("three-live");
  if (threeEl?.shadowRoot) {
    canvases.push(...Array.from(threeEl.shadowRoot.querySelectorAll("canvas")));
  }
  for (const canvas of canvases) {
    try {
      const gl =
        (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
        (canvas.getContext("webgl") as WebGLRenderingContext | null);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      // ignore if already lost
    }
  }
}

export function ThreeLiveArtifact({
  title,
  caption,
  script,
  height = 380,
  presetId,
  sliders,
  hotspots,
  playPills,
  playChallenge,
  fixGoal,
  scalePortals,
  showStudioHandoff = true,
  onSavedToLab,
  onPopOut,
  onMeshClick,
}: ThreeLiveArtifactProps) {
  const { updateScreen, open3DWorldInStudio } = useEcoliAppState();
  const { awardBonusXp } = useEcoli();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const elRef = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedMesh, setSelectedMesh] = useState<string | null>(null);
  const [exploded, setExploded] = useState(false);
  const [xray, setXray] = useState(false);
  const [animating, setAnimating] = useState(true);
  const [sliceOpen, setSliceOpen] = useState(false);
  const [slicePct, setSlicePct] = useState(50);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [activePillIdx, setActivePillIdx] = useState<number | null>(null);
  const [activeScaleIdx, setActiveScaleIdx] = useState<number | null>(null);
  const [arModalOpen, setArModalOpen] = useState(false);
  const [vrStatus, setVrStatus] = useState<"checking" | "supported" | "unsupported">("checking");
  const [vrNotice, setVrNotice] = useState<string | null>(null);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showPins, setShowPins] = useState(true);

  // Live AI 3D Mutation + Undo/Redo History Stack (preserves mutated title/sliders/pills/hotspots!)
  const [scriptHistory, setScriptHistory] = useState<
    Array<{
      script: string;
      title?: string;
      sliders?: ThreeLiveSlider[];
      playPills?: ThreeLivePlayPill[];
      hotspots?: ThreeLiveHotspot[];
      note: string;
    }>
  >([{ script, title, sliders, playPills, hotspots, note: "Initial scene" }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [mutateOpen, setMutateOpen] = useState(false);
  const [mutateInput, setMutateInput] = useState("");
  const [mutating, setMutating] = useState(false);
  const [mutateFeedback, setMutateFeedback] = useState<string | null>(null);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [voiceNotes, setVoiceNotes] = useState<
    Array<{ id: string; part: string; text: string; createdAt: string }>
  >([]);
  const [recordingNote, setRecordingNote] = useState(false);

  const notesStorageKey = `ecoli_3d_voice_notes_v1_${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(notesStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setVoiceNotes(parsed);
      } else {
        setVoiceNotes([]);
      }
    } catch {
      setVoiceNotes([]);
    }
  }, [notesStorageKey]);

  const persistVoiceNotes = (
    next: Array<{ id: string; part: string; text: string; createdAt: string }>
  ) => {
    setVoiceNotes(next);
    try {
      window.localStorage.setItem(notesStorageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // Broken-World Fix-It Challenge Mode
  const [fixMode, setFixMode] = useState(false);
  const [fixSolved, setFixSolved] = useState(false);
  const fixArmedRef = useRef(false);

  const activeEntry = scriptHistory[historyIdx];
  const activeScript = activeEntry?.script ?? script;
  const activeTitle = activeEntry?.title ?? title;
  const activeSliders = activeEntry?.sliders ?? sliders;
  const activePlayPills = activeEntry?.playPills ?? playPills;
  const activeHotspots = activeEntry?.hotspots ?? hotspots;

  const initialSliderValues = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of activeSliders || []) map[s.name] = s.value;
    return map;
  }, [activeSliders]);

  const [paramValues, setParamValues] = useState<Record<string, number>>(initialSliderValues);
  // Debounced copy of params so dragging sliders smoothly doesn't thrash WebGL2 contexts
  const [debouncedParams, setDebouncedParams] = useState<Record<string, number>>(initialSliderValues);

  useEffect(() => {
    setParamValues(initialSliderValues);
    setDebouncedParams(initialSliderValues);
  }, [initialSliderValues]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedParams(paramValues), 110);
    return () => clearTimeout(t);
  }, [paramValues]);

  // Reset sticky states whenever the underlying scene script changes (e.g. switching presets)
  useEffect(() => {
    setScriptHistory([{ script, title, sliders, playPills, hotspots, note: "Initial scene" }]);
    setHistoryIdx(0);
    setMutateFeedback(null);
    setExploded(false);
    setXray(false);
    setSliceOpen(false);
    setTourIndex(null);
    setSelectedMesh(null);
    setFixMode(false);
    setFixSolved(false);
    fixArmedRef.current = false;
    setSavedOk(false);
    setActivePillIdx(null);
    setActiveScaleIdx(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script]);

  // Cancel any active speech narration on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    ensureThreeLiveLoaded().then(() => {
      if (active) setReady(true);
    });
    if (typeof navigator !== "undefined" && "xr" in navigator) {
      const xr = (
        navigator as Navigator & { xr?: { isSessionSupported?: (mode: string) => Promise<boolean> } }
      ).xr;
      xr?.isSessionSupported?.("immersive-vr")
        .then((ok) => {
          if (active) setVrStatus(ok ? "supported" : "unsupported");
        })
        .catch(() => {
          if (active) setVrStatus("unsupported");
        });
    } else {
      setVrStatus("unsupported");
    }
    return () => {
      active = false;
    };
  }, []);

  // Silent Play-Telemetry Loop
  useEffect(() => {
    updateScreen({
      live3dTelemetry: {
        title,
        activePill:
          activePillIdx !== null && playPills?.[activePillIdx]
            ? playPills[activePillIdx].label
            : undefined,
        params: paramValues,
        xray,
        explode: exploded,
        slicePct: sliceOpen ? slicePct : undefined,
        lastClickedMesh: selectedMesh || undefined,
      },
    });
  }, [
    title,
    activePillIdx,
    playPills,
    paramValues,
    xray,
    exploded,
    sliceOpen,
    slicePct,
    selectedMesh,
    updateScreen,
  ]);

  // Compiled procedural script with full Three-Live prototype polyfills + safe Explode (Slice & Live/Paused update in-place without tearing down WebGL!)
  const compiledScript = useMemo(() => {
    const paramsJson = JSON.stringify(debouncedParams);
    const explodeFactor = exploded ? 1.55 : 1.0;
    const xrayFlag = xray ? "true" : "false";
    return `
const PARAMS = ${paramsJson};
const ANIMATE = true;
(function() {
  const matClasses = ['MeshStandardMaterial','MeshBasicMaterial','MeshPhongMaterial','MeshPhysicalMaterial','MeshLambertMaterial','LineBasicMaterial','PointsMaterial'];
  for (const name of matClasses) {
    const C = THREE[name];
    if (C && C.prototype && typeof C.prototype.clone !== 'function') {
      C.prototype.clone = function() {
        const cfg = {};
        const props = ['color','emissive','emissiveIntensity','roughness','metalness','transparent','opacity','wireframe','side','flatShading','depthWrite','size'];
        for (const p of props) {
          if (this[p] !== undefined) cfg[p] = this[p];
        }
        return new C(cfg);
      };
    }
  }
  if (THREE.Vector3 && THREE.Vector3.prototype) {
    if (typeof THREE.Vector3.prototype.clone !== 'function') {
      THREE.Vector3.prototype.clone = function() { return new THREE.Vector3(this.x, this.y, this.z); };
    }
    if (typeof THREE.Vector3.prototype.lengthSq !== 'function') {
      THREE.Vector3.prototype.lengthSq = function() { return this.x * this.x + this.y * this.y + this.z * this.z; };
    }
    if (typeof THREE.Vector3.prototype.multiplyScalar !== 'function') {
      THREE.Vector3.prototype.multiplyScalar = function(s) { this.x *= s; this.y *= s; this.z *= s; return this; };
    }
  }
  if (THREE.Color && THREE.Color.prototype && typeof THREE.Color.prototype.clone !== 'function') {
    THREE.Color.prototype.clone = function() { return new THREE.Color(this.r, this.g, this.b); };
  }
})();

const Ecoli3D = {
  setupMood(sc, mood) {
    const m = mood || 'studio';
    if (m === 'cosmic') {
      sc.fog = new THREE.FogExp2(0x04050c, 0.045);
      sc.add(new THREE.AmbientLight(0x6366f1, 0.35));
      const key = new THREE.DirectionalLight(0xfffbeb, 1.55); key.position.set(4, 5, 4); sc.add(key);
      const rim = new THREE.DirectionalLight(0x38bdf8, 0.85); rim.position.set(-4, 2, -4); sc.add(rim);
    } else if (m === 'bio') {
      sc.fog = new THREE.FogExp2(0x06100e, 0.055);
      sc.add(new THREE.HemisphereLight(0xa7f3d0, 0x1e1b4b, 0.72));
      const key = new THREE.DirectionalLight(0xfef3c7, 1.3); key.position.set(3, 6, 4); sc.add(key);
      const rim = new THREE.DirectionalLight(0x10b981, 0.9); rim.position.set(-4, -1, -3); sc.add(rim);
    } else if (m === 'circuit') {
      sc.fog = new THREE.FogExp2(0x07080f, 0.05);
      sc.add(new THREE.AmbientLight(0x94a3b8, 0.45));
      const key = new THREE.DirectionalLight(0xf8fafc, 1.4); key.position.set(3.5, 5, 4); sc.add(key);
      const rim1 = new THREE.DirectionalLight(0xf59e0b, 0.95); rim1.position.set(-4, 2.5, -2); sc.add(rim1);
      const rim2 = new THREE.DirectionalLight(0x38bdf8, 0.75); rim2.position.set(3, -2, -4); sc.add(rim2);
    } else if (m === 'clean') {
      sc.add(new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.85));
      const key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(4, 6, 5); sc.add(key);
      const fill = new THREE.DirectionalLight(0xbae6fd, 0.65); fill.position.set(-4, 3, -3); sc.add(fill);
    } else {
      sc.fog = new THREE.FogExp2(0x09090d, 0.04);
      sc.add(new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.65));
      const key = new THREE.DirectionalLight(0xfff7ed, 1.45); key.position.set(3.5, 5, 4); sc.add(key);
      const rim = new THREE.DirectionalLight(0x38bdf8, 0.85); rim.position.set(-4, 2, -3); sc.add(rim);
    }
  },
  stage(sc, style) {
    if (style === 'none') return;
    if (style === 'starfield') {
      const pts = [];
      for (let i = 0; i < 420; i++) {
        const u = Math.random(), v = Math.random();
        const th = 2 * Math.PI * u, ph = Math.acos(2 * v - 1);
        const r = 14 + Math.random() * 12;
        pts.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.09, transparent: true, opacity: 0.78 }));
      stars.name = '__ecoli_stage_stars';
      sc.add(stars);
    } else if (style === 'grid') {
      const grid = new THREE.GridHelper(6, 18, 0x38bdf8, 0x1e293b);
      grid.position.y = -1.35;
      grid.name = '__ecoli_stage_grid';
      sc.add(grid);
    } else {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(1.75, 1.85, 0.06, 48),
        new THREE.MeshStandardMaterial({ color: 0x14141c, roughness: 0.35, metalness: 0.45, transparent: true, opacity: 0.78 })
      );
      disc.position.y = -1.38;
      disc.name = '__ecoli_stage_pedestal';
      sc.add(disc);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.8, 0.015, 12, 64),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.4 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.35;
      sc.add(ring);
    }
  },
  material(preset, colorHex) {
    const c = colorHex !== undefined ? colorHex : 0x94a3b8;
    if (preset === 'glass') return new THREE.MeshStandardMaterial({ color: c, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.36 });
    if (preset === 'copper') return new THREE.MeshStandardMaterial({ color: colorHex ?? 0xd97706, roughness: 0.24, metalness: 0.85 });
    if (preset === 'steel') return new THREE.MeshStandardMaterial({ color: colorHex ?? 0x94a3b8, roughness: 0.28, metalness: 0.8 });
    if (preset === 'bioTissue') return new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.05, emissive: c, emissiveIntensity: 0.12 });
    if (preset === 'bioMembrane') return new THREE.MeshStandardMaterial({ color: c, roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    if (preset === 'plasma') return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.1 });
    if (preset === 'ceramic') return new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.1 });
    return new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0.03 });
  },
  glowHalo(radius, colorHex, opacity) {
    return new THREE.Mesh(
      new THREE.SphereGeometry(radius || 0.5, 24, 24),
      new THREE.MeshBasicMaterial({
        color: colorHex ?? 0xfbbf24,
        transparent: true,
        opacity: opacity ?? 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
  },
  flowAlongCurve(parent, curve, opts) {
    const count = (opts && opts.count) || 20;
    const size = (opts && opts.size) || 0.04;
    const speed = (opts && opts.speed) || 0.35;
    const color = (opts && opts.color) ?? 0x38bdf8;
    const grp = new THREE.Group();
    const geo = new THREE.SphereGeometry(size, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color });
    const beads = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      grp.add(m);
      beads.push(m);
    }
    parent.add(grp);
    return {
      group: grp,
      update(t, speedMult) {
        const mult = speedMult !== undefined ? speedMult : 1;
        for (let i = 0; i < beads.length; i++) {
          const u = ((i / beads.length) + t * speed * mult) % 1;
          const pt = curve.getPointAt(u < 0 ? u + 1 : u);
          beads[i].position.set(pt.x, pt.y, pt.z);
        }
      },
    };
  },
  thermalCloud(parent, opts) {
    const count = (opts && opts.count) || 40;
    const radius = (opts && opts.radius) || 0.9;
    const size = (opts && opts.size) || 0.035;
    const color = (opts && opts.color) ?? 0xf59e0b;
    const grp = new THREE.Group();
    const geo = new THREE.SphereGeometry(size, 10, 10);
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.25 });
    const items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      const bx = (Math.random() - 0.5) * radius * 1.6;
      const by = (Math.random() - 0.5) * radius * 1.6;
      const bz = (Math.random() - 0.5) * radius * 1.6;
      m.position.set(bx, by, bz);
      grp.add(m);
      items.push({ m, bx, by, bz, ph: Math.random() * Math.PI * 2, fx: 2 + Math.random() * 4, fy: 2 + Math.random() * 4 });
    }
    parent.add(grp);
    return {
      group: grp,
      update(t, tempMult) {
        const tm = tempMult !== undefined ? tempMult : 1;
        const amp = 0.08 * Math.min(2.5, Math.max(0.15, tm));
        for (const it of items) {
          it.m.position.set(
            it.bx + Math.sin(t * it.fx * tm + it.ph) * amp,
            it.by + Math.cos(t * it.fy * tm + it.ph) * amp,
            it.bz + Math.sin(t * (it.fx * 0.8) * tm - it.ph) * amp
          );
        }
      },
    };
  },
  vectorArrow(dir, origin, length, colorHex) {
    const d = new THREE.Vector3(dir.x, dir.y, dir.z).normalize();
    const len = Math.max(0.15, length || 0.8);
    const col = colorHex ?? 0xef4444;
    const g = new THREE.Group();
    const shaftLen = len * 0.76;
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.3 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, shaftLen, 10), mat);
    shaft.position.y = shaftLen / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, len * 0.24, 12), mat);
    head.position.y = shaftLen + len * 0.12;
    g.add(shaft, head);
    g.position.set(origin.x, origin.y, origin.z);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    return g;
  },
};

${activeScript}
// Gentle non-rigid safety net: only add default studio lights if the script created zero lights
(function() {
  let hasLight = false;
  scene.traverse((o) => { if (o && o.isLight) hasLight = true; });
  if (!hasLight) Ecoli3D.setupMood(scene, 'studio');
})();
if (${exploded ? "true" : "false"} || ${xrayFlag}) {
  scene.traverse((obj) => {
    if (obj && obj.isMesh) {
      if (${exploded ? "true" : "false"} && obj.position) {
        const px = obj.position.x || 0;
        const py = obj.position.y || 0;
        const pz = obj.position.z || 0;
        if (px * px + py * py + pz * pz > 0.0001) {
          obj.position.set(px * ${explodeFactor}, py * ${explodeFactor}, pz * ${explodeFactor});
        }
      }
      if (${xrayFlag} && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          m.transparent = true;
          m.opacity = 0.34;
          m.wireframe = true;
        }
      }
    }
  });
}
`;
  }, [activeScript, debouncedParams, exploded, xray]);

  // Compute live Fix-It Challenge stability percentage safely + credit real XP!
  const fixStabilityPct = useMemo(() => {
    if (!fixGoal || !fixMode) return 0;
    const cur = paramValues[fixGoal.param];
    if (typeof cur !== "number") return 0;
    if (cur >= fixGoal.targetMin && cur <= fixGoal.targetMax) return 100;
    const mid = (fixGoal.targetMin + fixGoal.targetMax) / 2;
    const maxDist = Math.max(Math.abs(fixGoal.brokenValue - mid), 1);
    const dist = Math.abs(cur - mid);
    return Math.max(5, Math.min(95, Math.round((1 - dist / maxDist) * 100)));
  }, [fixGoal, fixMode, paramValues]);

  useEffect(() => {
    if (!fixMode || !fixGoal) return;
    const cur = paramValues[fixGoal.param];
    if (cur === fixGoal.brokenValue) {
      fixArmedRef.current = true;
      return;
    }
    if (fixArmedRef.current && !fixSolved && fixStabilityPct === 100) {
      setFixSolved(true);
      awardBonusXp(fixGoal.xpReward ?? 25);
    }
  }, [fixMode, fixGoal, paramValues, fixSolved, fixStabilityPct, awardBonusXp]);

  useEffect(() => {
    if (!ready || !hostRef.current) return;
    const host = hostRef.current;
    releaseWebGL(host);
    host.innerHTML = "";

    const el = document.createElement("three-live");
    el.setAttribute("capabilities", "scripts camera external_handoff");
    el.setAttribute("camera-controls", "");
    if (animating) {
      el.setAttribute("auto-rotate", "");
      el.setAttribute("autoplay", "");
    }
    if (sliceOpen) {
      const cutY = ((slicePct - 50) / 50) * 1.4;
      el.setAttribute("section-plane", `-y:${cutY.toFixed(3)}`);
    }
    el.setAttribute("ar", "");
    el.setAttribute("style", `width:100%;height:${height}px;display:block;background:#09090d;`);

    const scriptEl = document.createElement("script");
    scriptEl.type = "text/three";
    scriptEl.textContent = compiledScript;
    el.appendChild(scriptEl);

    const handleMeshClick = (e: Event) => {
      const detail = (e as CustomEvent<{ meshName?: string }>).detail;
      if (detail?.meshName) {
        setSelectedMesh(detail.meshName);
      }
    };
    el.addEventListener("meshclick", handleMeshClick);
    host.appendChild(el);
    elRef.current = el;

    return () => {
      el.removeEventListener("meshclick", handleMeshClick);
      releaseWebGL(host);
      elRef.current = null;
      host.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, compiledScript, height, reloadKey]);

  // Update GPU section-plane and auto-rotate IN PLACE without tearing down WebGL or resetting camera!
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (sliceOpen) {
      const cutY = ((slicePct - 50) / 50) * 1.4;
      el.setAttribute("section-plane", `-y:${cutY.toFixed(3)}`);
    } else {
      el.removeAttribute("section-plane");
    }
  }, [sliceOpen, slicePct]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (animating) {
      el.setAttribute("auto-rotate", "");
      el.setAttribute("autoplay", "");
    } else {
      el.removeAttribute("auto-rotate");
      el.removeAttribute("autoplay");
    }
  }, [animating]);

  const askAboutMesh = (meshName: string) => {
    const clean = meshName.replace(/_/g, " ");
    const prompt = `In the "${title}" 3D simulation, I clicked on "${clean}". What is its exact role and how does it affect the rest of the system?`;
    onMeshClick?.(meshName, prompt);
  };

  const handleSnapshot = () => {
    const host = hostRef.current;
    const canvas =
      host?.querySelector("canvas") ||
      (elRef.current?.shadowRoot?.querySelector("canvas") as HTMLCanvasElement | null);
    if (!canvas) return;
    try {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      a.click();
    } catch {
      // ignore if canvas cannot be exported
    }
  };

  const handleExportScene = () => {
    const blob = new Blob([compiledScript], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.three.js`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleARClick = () => {
    const isMobile =
      typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const anyEl = elRef.current as (HTMLElement & { activateAR?: () => void }) | null;
    if (isMobile && anyEl?.activateAR) {
      anyEl.activateAR();
      return;
    }
    setArModalOpen(true);
  };

  const handleVRClick = async () => {
    setMoreOpen(false);
    setTourIndex(null);
    if (vrStatus === "supported") {
      await loadScriptOnce("/vendor/three-xr.js");
      setVrNotice("WebXR headset detected — initializing immersive VR session.");
    } else {
      setVrNotice(
        "Connect a WebXR headset (Meta Quest, Apple Vision Pro, or Android XR) and open this page in the headset browser to step inside in VR."
      );
    }
    setTimeout(() => setVrNotice(null), 4500);
  };

  const handleSaveToLab = async () => {
    if (saving || savedOk) return;
    setSaving(true);
    try {
      const res = await fetch("/api/worlds3d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          caption,
          script: activeScript,
          sliders: sliders || [],
          playPills: playPills || [],
          hotspots: hotspots || [],
          playChallenge,
        }),
      });
      if (res.ok) {
        setSavedOk(true);
        onSavedToLab?.();
      }
    } finally {
      setSaving(false);
    }
  };

  const runMutationInstruction = async (rawInstruction: string) => {
    const instruction = rawInstruction.trim();
    if (!instruction || mutating) return;
    setMutating(true);
    setMutateFeedback(null);
    try {
      const res = await fetch("/api/worlds3d/mutate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          currentScript: activeScript,
          instruction,
          sliders,
          playPills,
          hotspots,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.script) {
        const nextList = scriptHistory.slice(0, historyIdx + 1);
        nextList.push({
          script: data.script,
          title: typeof data.title === "string" ? data.title : activeTitle,
          sliders: Array.isArray(data.sliders) ? data.sliders : activeSliders,
          playPills: Array.isArray(data.playPills) ? data.playPills : activePlayPills,
          hotspots: Array.isArray(data.hotspots) ? data.hotspots : activeHotspots,
          note: data.summary || instruction,
        });
        setScriptHistory(nextList);
        setHistoryIdx(nextList.length - 1);
        setSavedOk(false);
        setMutateFeedback(data.summary || `Updated: ${instruction}`);
        setMutateInput("");
      } else {
        setMutateFeedback(data?.error || "Could not mutate 3D scene.");
      }
    } catch {
      setMutateFeedback("Connection hiccup while mutating 3D scene.");
    } finally {
      setMutating(false);
    }
  };

  const handleMutateScene = async (e: React.FormEvent) => {
    e.preventDefault();
    await runMutationInstruction(mutateInput);
  };

  const execute3dVoiceCommand = (spoken: string) => {
    const cmd = spoken.toLowerCase().trim();
    if (!cmd) return;

    // 1. Direct viewport commands (English / Hinglish / Urdu)
    if (/\b(x-?ray|transparent|see through)\b/.test(cmd)) {
      setXray((v) => !v);
      setVoiceStatus(`Voice: Toggled X-Ray ("${spoken}")`);
      return;
    }
    if (/\b(explode|expand|apart|separate|khol)\b/.test(cmd)) {
      setExploded((v) => !v);
      setVoiceStatus(`Voice: Toggled Explode ("${spoken}")`);
      return;
    }
    if (/\b(pause|freeze|stop|ruko)\b/.test(cmd)) {
      setAnimating(false);
      setVoiceStatus(`Voice: Paused ("${spoken}")`);
      return;
    }
    if (/\b(play|resume|spin|chalu)\b/.test(cmd)) {
      setAnimating(true);
      setVoiceStatus(`Voice: Playing ("${spoken}")`);
      return;
    }
    if (/\b(slice|cut|cross section)\b/.test(cmd)) {
      setSliceOpen((v) => !v);
      setVoiceStatus(`Voice: Toggled Slice ("${spoken}")`);
      return;
    }
    if (/\b(reset|normal)\b/.test(cmd)) {
      setXray(false);
      setExploded(false);
      setSliceOpen(false);
      setAnimating(true);
      setVoiceStatus(`Voice: Reset view ("${spoken}")`);
      return;
    }

    // 2. Slider control ("increase temperature", "double speed", "decrease ...")
    if (sliders && sliders.length > 0 && /\b(increase|higher|more|double|badhao|up|decrease|lower|less|half|kam|down)\b/.test(cmd)) {
      const target =
        sliders.find(
          (s) =>
            cmd.includes(s.name.toLowerCase()) ||
            cmd.includes(s.label.toLowerCase().split(" ")[0])
        ) || sliders[0];
      const curr = paramValues[target.name] ?? target.value;
      const isUp = /\b(increase|higher|more|double|badhao|up)\b/.test(cmd);
      const delta = (target.max - target.min) * 0.25;
      const next = Math.max(
        target.min,
        Math.min(target.max, Number((curr + (isUp ? delta : -delta)).toFixed(2)))
      );
      setParamValues((prev) => ({ ...prev, [target.name]: next }));
      setVoiceStatus(`Voice: Set ${target.label} → ${next}${target.unit || ""}`);
      return;
    }

    // 3. Hotspot focus
    if (hotspots && hotspots.length > 0) {
      const matchIdx = hotspots.findIndex(
        (h) =>
          cmd.includes(h.label.toLowerCase().split(" ")[0]) ||
          cmd.includes(h.meshName.toLowerCase())
      );
      if (matchIdx >= 0) {
        setSelectedMesh(hotspots[matchIdx].meshName);
        setTourIndex(matchIdx);
        setVoiceStatus(`Voice: Inspecting ${hotspots[matchIdx].label}`);
        return;
      }
    }

    // 4. Voice-triggered "What-If" 3D physics/scene mutation
    setVoiceStatus(`Voice What-If: "${spoken}" — mutating 3D world…`);
    void runMutationInstruction(spoken);
  };

  const toggle3dVoiceControl = () => {
    if (typeof window === "undefined") return;
    type RecCtor = new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };
    const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setVoiceStatus("Voice commands need Chrome or Edge.");
      return;
    }
    const rec = new Rec();
    rec.lang = "en-IN";
    rec.continuous = false;
    rec.interimResults = false;
    setVoiceListening(true);
    setVoiceStatus('Listening… say "X-ray", "Explode", "Increase speed", or "What if gravity is zero?"');
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript || "";
      setVoiceListening(false);
      execute3dVoiceCommand(transcript);
    };
    rec.onerror = () => {
      setVoiceListening(false);
      setVoiceStatus("Couldn't catch that — try speaking closer to the mic.");
    };
    rec.onend = () => setVoiceListening(false);
    try {
      rec.start();
    } catch {
      setVoiceListening(false);
    }
  };

  const recordPinnedVoiceNote = () => {
    if (typeof window === "undefined") return;
    type RecCtor = new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    const partLabel =
      hotspots?.find((h) => h.meshName === selectedMesh)?.label ||
      selectedMesh ||
      title;
    if (!Rec) {
      const manual = window.prompt(`Add a study note pinned to "${partLabel}":`);
      if (manual?.trim()) {
        persistVoiceNotes([
          {
            id: `vn-${Date.now()}`,
            part: partLabel,
            text: manual.trim(),
            createdAt: new Date().toISOString(),
          },
          ...voiceNotes,
        ]);
      }
      return;
    }
    const rec = new Rec();
    rec.lang = "en-IN";
    rec.continuous = false;
    rec.interimResults = false;
    setRecordingNote(true);
    setVoiceStatus(`Recording pinned voice note for "${partLabel}"…`);
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript?.trim() || "";
      setRecordingNote(false);
      if (transcript) {
        persistVoiceNotes([
          {
            id: `vn-${Date.now()}`,
            part: partLabel,
            text: transcript,
            createdAt: new Date().toISOString(),
          },
          ...voiceNotes,
        ]);
        setVoiceStatus(`Pinned voice note to "${partLabel}"!`);
      }
    };
    rec.onerror = () => {
      setRecordingNote(false);
      setVoiceStatus("Mic unavailable for voice note.");
    };
    rec.onend = () => setRecordingNote(false);
    try {
      rec.start();
    } catch {
      setRecordingNote(false);
    }
  };

  const flyToHotspot = (index: number) => {
    if (!hotspots || !hotspots[index]) return;
    const hs = hotspots[index];
    setSelectedMesh(hs.meshName);
    setTourIndex(index);
    const el = elRef.current;
    if (el) {
      const azim = ((index * 68) % 360) - 35;
      const polar = index % 2 === 0 ? 68 : 82;
      el.setAttribute("camera-orbit", `${azim}deg ${polar}deg 105%`);
    }
  };

  const startOrNextTour = () => {
    if (!hotspots || hotspots.length === 0) return;
    setVrNotice(null);
    const nextIdx = tourIndex === null ? 0 : (tourIndex + 1) % hotspots.length;
    flyToHotspot(nextIdx);
    const hs = hotspots[nextIdx];
    if (playPills && playPills[nextIdx]) {
      const pill = playPills[nextIdx];
      setActivePillIdx(nextIdx);
      if (pill.params) setParamValues((prev) => ({ ...prev, ...pill.params }));
      if (typeof pill.xray === "boolean") setXray(pill.xray);
      if (typeof pill.explode === "boolean") setExploded(pill.explode);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`${hs.label}. ${hs.summary}`);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    }
  };

  const stopTour = () => {
    setTourIndex(null);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const arShareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/studio?mode=3d${presetId ? `&preset=${encodeURIComponent(presetId)}` : ""}&ar=1`
      : "/studio?mode=3d&ar=1";

  const activeHotspot =
    tourIndex !== null && hotspots?.[tourIndex] ? hotspots[tourIndex] : null;

  return (
    <div className="ecoli-dark-surface rounded-2xl bg-[#0b0b0f] border border-white/[0.09] overflow-hidden relative w-full max-w-full">
      {/* Compact, Non-Cluttered Toolbar (Primary 5 Controls + More Popover) */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.07] space-y-2 bg-[#111116]">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-stone-100 min-w-0">
            <Box className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{title}</span>
            <span className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 shrink-0">
              3D · AR
            </span>
          </span>
          {onPopOut && (
            <button
              type="button"
              onClick={onPopOut}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-amber-300 hover:bg-amber-400/10 transition shrink-0"
            >
              <Maximize2 className="w-3 h-3" /> Expand
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 relative">
          <button
            type="button"
            onClick={() => setAnimating((v) => !v)}
            title={animating ? "Pause 60fps animation" : "Play 60fps animation"}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
              animating
                ? "bg-white/[0.06] text-stone-200 hover:bg-white/[0.1]"
                : "bg-amber-400/15 text-amber-200 border border-amber-400/30"
            }`}
          >
            {animating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {animating ? "Live" : "Paused"}
          </button>

          {/* Voice-Controlled 3D Lab + What-If Trigger */}
          <button
            type="button"
            onClick={toggle3dVoiceControl}
            title='Speak 3D commands ("X-ray", "Explode", "Increase speed", "What if gravity is zero?")'
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
              voiceListening
                ? "bg-rose-500/20 text-rose-200 border-rose-400/45 animate-pulse"
                : "text-amber-200 bg-amber-400/10 hover:bg-amber-400/20 border-amber-400/25"
            }`}
          >
            {voiceListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
            {voiceListening ? "Listening…" : "Voice 3D"}
          </button>

          {showStudioHandoff && (
            <button
              type="button"
              onClick={() =>
                open3DWorldInStudio({
                  title,
                  caption,
                  script: activeScript,
                  sliders,
                  playPills,
                  hotspots,
                  playChallenge,
                  fixGoal,
                  scalePortals,
                })
              }
              title="Open this exact 3D world full-screen in Studio"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-amber-300 hover:bg-amber-400/15 border border-amber-400/25 transition"
            >
              <ExternalLink className="w-3 h-3" /> Studio
            </button>
          )}

          {scriptHistory.length > 1 && (
            <>
              <button
                type="button"
                disabled={historyIdx <= 0}
                onClick={() => setHistoryIdx((i) => Math.max(0, i - 1))}
                title="Undo 3D edit"
                aria-label="Undo 3D edit"
                className="p-1.5 rounded-lg text-stone-300 hover:text-white disabled:opacity-30 transition"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={historyIdx >= scriptHistory.length - 1}
                onClick={() => setHistoryIdx((i) => Math.min(scriptHistory.length - 1, i + 1))}
                title="Redo 3D edit"
                aria-label="Redo 3D edit"
                className="p-1.5 rounded-lg text-stone-300 hover:text-white disabled:opacity-30 transition"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* Overflow Menu for Secondary Lab Tools */}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-label="More 3D tools"
            aria-expanded={moreOpen}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition ml-auto ${
              moreOpen
                ? "bg-white/[0.12] text-white"
                : "text-stone-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08]"
            }`}
          >
            <MoreHorizontal className="w-3.5 h-3.5" /> Tools
          </button>
        </div>

        {/* Clean Expandable Secondary Tools Strip (never overflows or clips) */}
        {moreOpen && (
          <div className="pt-1.5 border-t border-white/[0.06] flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMutateOpen((v) => !v)}
              title="Live AI 3D scene mutation"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                mutateOpen
                  ? "bg-amber-400/20 text-amber-200 border border-amber-400/35"
                  : "text-stone-300 hover:text-white bg-white/[0.04]"
              }`}
            >
              <Wand2 className="w-3 h-3" /> Edit AI
            </button>

            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              title="Explode parts radially"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                exploded
                  ? "bg-amber-400/20 text-amber-200 border border-amber-400/35"
                  : "text-stone-300 hover:text-white bg-white/[0.04]"
              }`}
            >
              <Layers className="w-3 h-3" /> Explode
            </button>

            <button
              type="button"
              onClick={handleARClick}
              title="View on your desk in AR"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-amber-200 bg-amber-400/10 hover:bg-amber-400/20 transition"
            >
              <Smartphone className="w-3 h-3" /> AR
            </button>

            <button
              type="button"
              onClick={recordPinnedVoiceNote}
              title="Record a voice note pinned to this 3D part"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                recordingNote
                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/45 animate-pulse"
                  : "text-stone-300 hover:text-white bg-white/[0.04]"
              }`}
            >
              <Pin className="w-3 h-3" />
              {recordingNote ? "Recording…" : `Pin Note${voiceNotes.length ? ` (${voiceNotes.length})` : ""}`}
            </button>
            <button
              type="button"
              onClick={() => setXray((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                xray
                  ? "bg-amber-400/20 text-amber-200 border border-amber-400/35"
                  : "text-stone-300 hover:text-white bg-white/[0.04]"
              }`}
            >
              <Eye className="w-3 h-3" /> X-Ray
            </button>

            <button
              type="button"
              onClick={() => setSliceOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                sliceOpen
                  ? "bg-amber-400/20 text-amber-200 border border-amber-400/35"
                  : "text-stone-300 hover:text-white bg-white/[0.04]"
              }`}
            >
              <Scissors className="w-3 h-3" /> Slice
            </button>

            {hotspots && hotspots.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPins((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                  showPins
                    ? "bg-amber-400/20 text-amber-200 border border-amber-400/35"
                    : "text-stone-300 hover:text-white bg-white/[0.04]"
                }`}
              >
                <Pin className="w-3 h-3" /> {showPins ? "Hide Pins" : "Show Pins"}
              </button>
            )}

            {hotspots && hotspots.length > 0 && (
              <button
                type="button"
                onClick={tourIndex === null ? startOrNextTour : stopTour}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                  tourIndex !== null
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/35"
                    : "text-stone-300 hover:text-white bg-white/[0.04]"
                }`}
              >
                {tourIndex !== null ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                Director
              </button>
            )}

            {fixGoal && (
              <button
                type="button"
                onClick={() => {
                  if (!fixMode) {
                    fixArmedRef.current = false;
                    setFixSolved(false);
                    setParamValues((prev) => ({ ...prev, [fixGoal.param]: fixGoal.brokenValue }));
                    setFixMode(true);
                  } else {
                    setFixMode(false);
                    setFixSolved(false);
                    fixArmedRef.current = false;
                  }
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  fixMode
                    ? "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                    : "text-stone-300 hover:text-white bg-white/[0.04]"
                }`}
              >
                <Wrench className="w-3 h-3" /> Fix-It
              </button>
            )}

            <button
              type="button"
              onClick={handleSaveToLab}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                savedOk
                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/35"
                  : "text-stone-300 hover:text-white bg-white/[0.04]"
              }`}
            >
              {savedOk ? <Check className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
              {savedOk ? "Saved" : "Save"}
            </button>

            <button
              type="button"
              onClick={handleVRClick}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-stone-300 hover:text-white bg-white/[0.04] transition"
            >
              <Glasses className="w-3 h-3" /> VR
            </button>

            <button
              type="button"
              onClick={handleSnapshot}
              title="Save PNG snapshot"
              aria-label="Save PNG snapshot"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-stone-300 hover:text-white bg-white/[0.04] transition"
            >
              <Camera className="w-3 h-3" /> PNG
            </button>

            <button
              type="button"
              onClick={handleExportScene}
              title="Export 3D script"
              aria-label="Export 3D scene"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-stone-300 hover:text-white bg-white/[0.04] transition"
            >
              <Download className="w-3 h-3" /> Export
            </button>

            <button
              type="button"
              onClick={() => {
                setExploded(false);
                setXray(false);
                setSliceOpen(false);
                setSelectedMesh(null);
                setReloadKey((k) => k + 1);
              }}
              title="Reset 3D camera"
              aria-label="Reset 3D camera"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-stone-300 hover:text-white bg-white/[0.04] transition"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        )}
      </div>

      {/* 3D Viewport */}
      <div className="relative">
        <div ref={hostRef} style={{ minHeight: `${height}px` }} className="w-full bg-[#09090d]" />

        {/* Click-to-Ask 3D Inspector Pill */}
        {selectedMesh && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-10 rounded-xl bg-[#111116]/95 backdrop-blur-md border border-amber-400/35 px-3 py-2 flex items-center justify-between gap-2 shadow-2xl">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider font-mono text-amber-300">
                Selected Component
              </p>
              <p className="text-xs font-bold text-white truncate">
                {selectedMesh.replace(/_/g, " ")}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {onMeshClick && (
                <button
                  type="button"
                  onClick={() => askAboutMesh(selectedMesh)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-bold transition"
                >
                  <Sparkles className="w-3 h-3" /> Ask Ecoli
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedMesh(null)}
                aria-label="Dismiss selection"
                className="p-1 rounded-lg text-stone-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Floating Glassmorphic 3D Callout Pins (Director Camera Fly-To on Click) */}
        {showPins && hotspots && hotspots.length > 0 && !activeHotspot && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {hotspots.slice(0, 4).map((hs, i) => {
              const positions = [
                { top: "18%", left: "10%" },
                { top: "20%", right: "10%" },
                { bottom: "22%", left: "12%" },
                { bottom: "20%", right: "12%" },
              ];
              const pos = positions[i] || positions[0];
              const isSelected = selectedMesh === hs.meshName;
              return (
                <button
                  key={hs.meshName}
                  type="button"
                  onClick={() => flyToHotspot(i)}
                  style={pos}
                  className={`pointer-events-auto absolute inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium backdrop-blur-md border shadow-lg transition hover:scale-105 cursor-pointer ${
                    isSelected
                      ? "bg-amber-400/90 text-stone-950 border-amber-200 font-semibold"
                      : "bg-[#111118]/80 text-stone-100 border-white/20 hover:border-amber-400/60"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? "bg-stone-950" : "bg-amber-400 animate-pulse"
                    }`}
                  />
                  <span className="max-w-[120px] truncate">{hs.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Non-Colliding Top Overlay Slot (VR Notice OR Guided Tour, never both overlapping) */}
        {vrNotice ? (
          <div className="absolute top-3 left-3 right-3 z-10 rounded-xl bg-[#14141a]/95 border border-white/15 px-3.5 py-2.5 text-xs text-stone-200 shadow-xl flex items-center justify-between gap-2">
            <span>{vrNotice}</span>
            <button
              type="button"
              onClick={() => setVrNotice(null)}
              aria-label="Dismiss VR notice"
              className="p-1 text-stone-400 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : activeHotspot ? (
          <div className="absolute top-3 left-3 right-3 z-10 rounded-xl bg-[#111116]/95 backdrop-blur-md border border-emerald-400/35 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider font-mono text-emerald-300">
                Guided Tour · Step {(tourIndex ?? 0) + 1}/{hotspots?.length}
              </p>
              <p className="text-xs font-bold text-white">{activeHotspot.label}</p>
              <p className="text-[11px] text-stone-300 mt-0.5 line-clamp-2">
                {activeHotspot.summary}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={startOrNextTour}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-400 text-stone-950 text-[11px] font-bold"
              >
                Next →
              </button>
              <button
                type="button"
                onClick={stopTour}
                aria-label="Stop guided tour"
                className="p-1 text-stone-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Live AI 3D Mutation Bar (Responsive on 360px Mobile!) */}
      {mutateOpen && (
        <form
          onSubmit={handleMutateScene}
          className="px-3.5 py-2.5 border-t border-amber-400/25 bg-[#12121a] space-y-2"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              value={mutateInput}
              onChange={(e) => setMutateInput(e.target.value)}
              placeholder='Mutate 3D (e.g. "add golden halo ring")...'
              className="w-full sm:flex-1 min-w-0 bg-black/45 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-400/50"
            />
            <button
              type="submit"
              disabled={mutating || !mutateInput.trim()}
              className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-stone-950 text-xs font-bold shrink-0 transition"
            >
              {mutating ? "Mutating…" : "Apply"}
            </button>
          </div>
          {mutateFeedback && <p className="text-[11px] text-amber-200/90">{mutateFeedback}</p>}
        </form>
      )}

      {/* Broken-World Fix-It Stability Meter */}
      {fixMode && fixGoal && (
        <div
          className={`px-4 py-3 border-t space-y-2 ${
            fixSolved
              ? "border-emerald-400/35 bg-emerald-500/10"
              : "border-rose-400/30 bg-rose-500/[0.08]"
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white flex items-center gap-1.5">
              {fixSolved ? (
                <>
                  <Trophy className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  System Stabilized! +{fixGoal.xpReward ?? 25} XP
                </>
              ) : (
                <>
                  <Wrench className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  Fix-It Challenge: {fixGoal.label}
                </>
              )}
            </span>
            <span
              className={`font-mono text-[11px] font-bold shrink-0 ${
                fixSolved ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              Stability: {fixStabilityPct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-black/50 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                fixSolved ? "bg-emerald-400" : "bg-amber-400"
              }`}
              style={{ width: `${fixStabilityPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Multi-Scale Zoom Portals */}
      {scalePortals && scalePortals.length > 0 && (
        <div className="px-3.5 py-2 border-t border-white/[0.07] bg-[#0f0f15] flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider font-mono text-sky-400/90 mr-1">
            Scale:
          </span>
          {scalePortals.map((sp, idx) => (
            <button
              key={sp.label}
              type="button"
              onClick={() => {
                setActiveScaleIdx(idx);
                if (sp.params) setParamValues((prev) => ({ ...prev, ...sp.params }));
                if (typeof sp.xray === "boolean") setXray(sp.xray);
                if (typeof sp.explode === "boolean") setExploded(sp.explode);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                activeScaleIdx === idx
                  ? "bg-sky-400/25 border-sky-400/50 text-sky-100"
                  : "bg-white/[0.03] border-white/[0.09] text-stone-300 hover:border-sky-400/40"
              }`}
            >
              {sp.scale}: {sp.label}
            </button>
          ))}
        </div>
      )}

      {/* Cross-Section Slicer Bar */}
      {sliceOpen && (
        <div className="px-4 py-2.5 border-t border-amber-400/20 bg-[#121218] flex items-center gap-3">
          <span className="text-[11px] font-mono text-amber-300 shrink-0 flex items-center gap-1.5">
            <Scissors className="w-3.5 h-3.5" /> Slice Cut: {slicePct}%
          </span>
          <input
            type="range"
            min={5}
            max={100}
            step={1}
            value={slicePct}
            onChange={(e) => setSlicePct(Number(e.target.value))}
            className="flex-1 accent-amber-400 cursor-pointer"
          />
        </div>
      )}

      {/* Co-Generated Play & Mode Pills */}
      {playPills && playPills.length > 0 && (
        <div className="px-3.5 py-2.5 border-t border-white/[0.07] bg-[#111117] flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider font-mono text-amber-400/90 mr-1">
            Play:
          </span>
          {playPills.map((pill, idx) => (
            <button
              key={pill.label}
              type="button"
              onClick={() => {
                setActivePillIdx(idx);
                if (pill.params) setParamValues((prev) => ({ ...prev, ...pill.params }));
                if (typeof pill.xray === "boolean") setXray(pill.xray);
                if (typeof pill.explode === "boolean") setExploded(pill.explode);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                activePillIdx === idx
                  ? "bg-amber-400 text-stone-950 border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                  : "bg-white/[0.04] border-white/[0.1] text-stone-200 hover:border-amber-400/45 hover:text-amber-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      )}

      {/* Voice 3D Command Feedback & Pinned Voice Annotations */}
      {(voiceStatus || voiceNotes.length > 0) && (
        <div className="px-3.5 py-2 border-t border-white/[0.06] bg-[#0c0c11] space-y-2">
          {voiceStatus && (
            <p className="text-[11px] text-amber-200/90 flex items-center gap-1.5">
              <Mic className="w-3 h-3 text-amber-400 shrink-0" />
              <span>{voiceStatus}</span>
            </p>
          )}
          {voiceNotes.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-wider font-mono text-stone-500">
                Pinned Voice Study Notes
              </p>
              <div className="flex flex-wrap gap-1.5">
                {voiceNotes.map((n) => (
                  <div
                    key={n.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/[0.09] text-[11px] text-stone-200"
                  >
                    <span className="text-amber-300 font-semibold">{n.part}:</span>
                    <span className="max-w-[220px] truncate">{n.text}</span>
                    <button
                      type="button"
                      aria-label="Play pinned note"
                      onClick={() => {
                        if (typeof window !== "undefined" && "speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                          window.speechSynthesis.speak(new SpeechSynthesisUtterance(n.text));
                        }
                      }}
                      className="text-stone-400 hover:text-amber-300 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete pinned note"
                      onClick={() => persistVoiceNotes(voiceNotes.filter((x) => x.id !== n.id))}
                      className="text-stone-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive Hotspots Quick Chips */}
      {hotspots && hotspots.length > 0 && (
        <div className="px-3.5 py-2 border-t border-white/[0.06] bg-[#0e0e13] flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider font-mono text-stone-500 mr-1">
            Inspect:
          </span>
          {hotspots.map((hs, i) => (
            <button
              key={hs.meshName}
              type="button"
              onClick={() => {
                setSelectedMesh(hs.meshName);
                setTourIndex(i);
              }}
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition ${
                selectedMesh === hs.meshName
                  ? "bg-amber-400/20 border-amber-400/40 text-amber-200"
                  : "bg-white/[0.03] border-white/[0.08] text-stone-300 hover:bg-white/[0.08]"
              }`}
            >
              {i + 1}. {hs.label}
            </button>
          ))}
        </div>
      )}

      {/* Live 3D Parameter Sliders */}
      {sliders && sliders.length > 0 && (
        <div className="px-4 py-3 border-t border-white/[0.07] bg-[#101015] grid sm:grid-cols-2 gap-3">
          {sliders.map((s) => (
            <label key={s.name} className="block space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-300 font-medium">{s.label}</span>
                <span className="font-mono text-amber-300">
                  {paramValues[s.name] ?? s.value}
                  {s.unit || ""}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step ?? 0.1}
                value={paramValues[s.name] ?? s.value}
                onChange={(e) =>
                  setParamValues((prev) => ({ ...prev, [s.name]: Number(e.target.value) }))
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
            </label>
          ))}
        </div>
      )}

      {/* Co-Generated Interactive Discovery Quest */}
      {playChallenge && (
        <div className="px-4 py-2.5 border-t border-amber-400/20 bg-amber-500/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <p className="text-xs text-amber-100/95 leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400 mr-1.5">
              Discovery Quest:
            </span>
            {playChallenge}
          </p>
          {onMeshClick && (
            <button
              type="button"
              onClick={() => {
                const stateSummary = Object.entries(paramValues)
                  .map(([k, v]) => `${k}=${v}`)
                  .join(", ");
                const pillLabel =
                  activePillIdx !== null && playPills?.[activePillIdx]
                    ? ` (mode: "${playPills[activePillIdx].label}")`
                    : "";
                onMeshClick(
                  "Discovery_Quest",
                  `I tested the "${title}" 3D simulation${pillLabel}${stateSummary ? ` with ${stateSummary}` : ""}. Explain what physically happens in this state and test my intuition!`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 text-[11px] font-bold shrink-0 transition"
            >
              <Sparkles className="w-3 h-3" /> Test My Discovery
            </button>
          )}
        </div>
      )}

      {/* Caption Bar */}
      <div className="px-4 py-2 text-[11px] text-stone-400 border-t border-white/[0.06] bg-[#0f0f13]">
        <span>
          {caption || "Drag to orbit · Scroll to zoom · Click any 3D component to ask Ecoli"}
        </span>
      </div>

      {/* Desktop-to-Phone AR Handoff Modal */}
      {arModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Place on your desk in AR"
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#121218] border border-white/15 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-amber-400" />
                Place on Your Desk (AR)
              </h3>
              <button
                type="button"
                onClick={() => setArModalOpen(false)}
                aria-label="Close AR modal"
                className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              Open this link on an Android phone (Google Scene Viewer) or iPhone/iPad (Apple AR Quick Look) to drop <strong>{title}</strong> right onto your desk in AR.
            </p>
            <div className="rounded-xl bg-white p-3 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(arShareUrl)}`}
                alt="Scan to open in AR"
                width={180}
                height={180}
                className="rounded-lg"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={arShareUrl}
                className="flex-1 min-w-0 rounded-lg bg-black/50 border border-white/10 px-2.5 py-1.5 text-[11px] font-mono text-stone-300"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(arShareUrl);
                  setCopiedUrl(true);
                  setTimeout(() => setCopiedUrl(false), 1800);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 text-stone-950 text-xs font-bold shrink-0"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
