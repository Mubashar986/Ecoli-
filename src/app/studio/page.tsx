"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Sparkles, SlidersHorizontal, Atom, Columns2 } from "lucide-react";
import { DesktopTopNav } from "@/components/DesktopTopNav";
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
      Ecoli3D.setupMood(scene, "bio");
      Ecoli3D.stage(scene, "none");
      const group = new THREE.Group();
      const twist = PARAMS.twist ?? 0.42;
      const r = PARAMS.radius ?? 0.42;
      const ptsA = [], ptsB = [];
      const steps = 24;
      for (let i = 0; i <= steps; i++) {
        const t = i * twist * 0.78;
        const y = (i - steps / 2) * 0.115;
        ptsA.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
        ptsB.push(new THREE.Vector3(-Math.cos(t) * r, y, -Math.sin(t) * r));
      }
      const curveA = new THREE.CatmullRomCurve3(ptsA);
      const curveB = new THREE.CatmullRomCurve3(ptsB);
      const strandA = new THREE.Mesh(
        new THREE.TubeGeometry(curveA, 64, 0.042, 12, false),
        Ecoli3D.material("bioTissue", 0xf59e0b)
      );
      strandA.name = "Sugar-Phosphate Strand A";
      const strandB = new THREE.Mesh(
        new THREE.TubeGeometry(curveB, 64, 0.042, 12, false),
        Ecoli3D.material("bioTissue", 0x38bdf8)
      );
      strandB.name = "Sugar-Phosphate Strand B";
      group.add(strandA, strandB);

      const baseColors = [0xef4444, 0x22c55e, 0x38bdf8, 0xfbbf24];
      for (let i = 1; i < steps; i += 2) {
        const p1 = ptsA[i], p2 = ptsB[i];
        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        const dir = new THREE.Vector3().subVectors(p2, p1);
        const len = dir.length();
        const rung = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, len, 10),
          Ecoli3D.material("ceramic", baseColors[i % baseColors.length])
        );
        rung.position.copy(mid);
        rung.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        rung.name = "Base Pair Rung";
        group.add(rung);
      }

      const flow = Ecoli3D.flowAlongCurve(group, curveA, { count: 16, color: 0xfef08a, size: 0.032, speed: 0.22 });
      const drift = Ecoli3D.thermalCloud(group, { count: 28, radius: 1.35, color: 0x34d399, size: 0.022 });
      scene.add(group);
      scene.userData.animate = (t) => {
        if (!ANIMATE) return;
        group.rotation.y = t * 0.42;
        flow.update(t, 1);
        drift.update(t, 0.5);
      };
    `,
  },
  {
    id: "water3d",
    name: "3D Water Molecule (H₂O)",
    caption: "Drag Bond Angle to compare 104.5° bent vs 180° linear · Watch the live Dipole arrow respond",
    sliders: [
      { name: "angleDeg", label: "H–O–H Bond Angle", min: 90, max: 180, step: 0.5, value: 104.5, unit: "°" },
      { name: "bondLen", label: "O–H Bond Length", min: 0.45, max: 0.95, step: 0.05, value: 0.72, unit: " Å" },
    ],
    hotspots: [
      { meshName: "Oxygen Atom (δ-)", label: "Oxygen (δ−)", summary: "High electronegativity pulls shared electrons closer, creating a partial negative charge." },
      { meshName: "Hydrogen Atom 1 (δ+)", label: "Hydrogen (δ+)", summary: "Partially exposed protons allow water to form strong hydrogen bonds with neighbors." },
      { meshName: "Lone Electron Pair Lobe", label: "Lone Electron Pairs", summary: "Two unshared electron pairs repel the O–H bonds down from 109.5° to 104.5°." },
    ],
    playPills: [
      { label: "Real Water (104.5°)", params: { angleDeg: 104.5, bondLen: 0.72 }, xray: false, explode: false },
      { label: "Break It: 180° Linear", params: { angleDeg: 180, bondLen: 0.72 }, xray: false, explode: false },
      { label: "Tetrahedral (109.5°)", params: { angleDeg: 109.5, bondLen: 0.74 }, xray: false, explode: false },
      { label: "X-Ray Electron Cloud", params: { angleDeg: 104.5, bondLen: 0.78 }, xray: true, explode: false },
    ],
    playChallenge: "Switch to 'Break It: 180° Linear' — watch the yellow Dipole Moment arrow vanish when water stops bending!",
    fixGoal: {
      label: "Restore polar H₂O bond angle (102°–107°)",
      param: "angleDeg",
      targetMin: 102,
      targetMax: 107,
      brokenValue: 180,
      xpReward: 25,
    },
    scalePortals: [
      { scale: "Macro", label: "Liquid H-Bond Network", params: { angleDeg: 104.5, bondLen: 0.72 }, xray: false, explode: false },
      { scale: "Micro", label: "Polar Dipole Geometry", params: { angleDeg: 104.5, bondLen: 0.82 }, xray: false, explode: true },
      { scale: "Quantum", label: "sp³ Lone-Pair Orbitals", params: { angleDeg: 104.5, bondLen: 0.75 }, xray: true, explode: false },
    ],
    script: `
      Ecoli3D.setupMood(scene, "clean");
      Ecoli3D.stage(scene, "pedestal");
      const g = new THREE.Group();
      const o = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 32, 32),
        Ecoli3D.material("ceramic", 0xef4444)
      );
      o.name = "Oxygen Atom (δ-)";
      g.add(o, Ecoli3D.glowHalo(0.52, 0xef4444, 0.2));

      const hMat = Ecoli3D.material("ceramic", 0xf1f5f9);
      const bondMat = Ecoli3D.material("steel", 0x94a3b8);
      const loneMat = Ecoli3D.material("glass", 0xf59e0b);
      const angDeg = PARAMS.angleDeg ?? 104.5;
      const ang = (angDeg / 2) * Math.PI / 180;
      const dist = PARAMS.bondLen ?? 0.72;
      const hydrogens = [];
      const lobes = [];
      [-1, 1].forEach((dir, idx) => {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 28), hMat);
        h.position.set(dir * Math.sin(ang) * dist, -Math.cos(ang) * dist, 0);
        h.name = "Hydrogen Atom " + (idx + 1) + " (δ+)";
        hydrogens.push({ mesh: h, dir, baseX: h.position.x, baseY: h.position.y });
        const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, dist, 16), bondMat);
        bond.position.set(dir * Math.sin(ang) * dist * 0.5, -Math.cos(ang) * dist * 0.5, 0);
        bond.rotation.z = dir * ang;
        bond.name = "Polar Covalent O-H Bond";
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), loneMat);
        lobe.position.set(0, 0.44, dir * 0.34);
        lobe.scale.set(0.85, 1.32, 0.85);
        lobe.rotation.x = dir * 0.45;
        lobe.name = "Lone Electron Pair Lobe";
        lobes.push(lobe);
        g.add(h, bond, lobe);
      });

      // Live Net Dipole Moment Vector (vanishes at 180° linear!)
      const polarity = Math.max(0, Math.cos(ang));
      if (polarity > 0.06) {
        const dipole = Ecoli3D.vectorArrow(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, -0.35, 0.45),
          0.35 + polarity * 0.75,
          0xfbbf24
        );
        dipole.name = "Net Dipole Vector";
        g.add(dipole);
      }

      scene.add(g);
      scene.userData.animate = (t) => {
        if (!ANIMATE) return;
        const vib = Math.sin(t * 6.5) * 0.022;
        hydrogens.forEach((item) => {
          item.mesh.position.x = item.baseX + item.dir * vib;
          item.mesh.position.y = item.baseY - vib * 0.6;
        });
        const lpPulse = 1 + 0.05 * Math.sin(t * 3.2);
        lobes.forEach((l) => l.scale.set(0.85 * lpPulse, 1.32 * lpPulse, 0.85 * lpPulse));
      };
    `,
  },
  {
    id: "orbit3d",
    name: "3D Planetary System",
    caption: "Keplerian 3D orbits over a spacetime gravity well · Click the Star or any Planet",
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
      Ecoli3D.setupMood(scene, "cosmic");
      Ecoli3D.stage(scene, "starfield");
      const g = new THREE.Group();
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 32, 32),
        Ecoli3D.material("plasma", 0xfbbf24)
      );
      sun.name = "Central Star (Mass M)";
      g.add(sun, Ecoli3D.glowHalo(0.56, 0xf59e0b, 0.34));
      g.add(new THREE.PointLight(0xfffbeb, 2.5, 18));

      // Warped spacetime curvature well beneath the star
      const wellGeo = new THREE.PlaneGeometry(4.0, 4.0, 24, 24);
      wellGeo.rotateX(-Math.PI / 2);
      const wp = wellGeo.attributes.position;
      for (let i = 0; i < wp.count; i++) {
        const x = wp.getX(i), z = wp.getZ(i);
        wp.setY(i, -0.58 - 0.48 / Math.sqrt(x * x + z * z + 0.35));
      }
      g.add(new THREE.Mesh(
        wellGeo,
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.2 })
      ));

      const tilt = PARAMS.tilt ?? 0.09;
      const sc = PARAMS.scale ?? 1.0;
      const rings = [
        { r: 0.68, color: 0x38bdf8, pr: 0.08, name: "Inner Planet", ringed: false },
        { r: 1.05, color: 0x34d399, pr: 0.11, name: "Habitable Planet", ringed: false },
        { r: 1.48, color: 0xc084fc, pr: 0.14, name: "Gas Giant", ringed: true }
      ];
      const orbiters = [];
      rings.forEach((rk, i) => {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(rk.r, 0.009, 12, 80),
          Ecoli3D.material("plasma", rk.color)
        );
        torus.rotation.x = Math.PI / 2 + i * tilt;
        torus.name = rk.name + " Orbit Ring";
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(rk.pr * sc, 28, 28),
          Ecoli3D.material("ceramic", rk.color)
        );
        planet.add(Ecoli3D.glowHalo(rk.pr * sc * 1.35, rk.color, 0.22));
        if (rk.ringed) {
          const satRing = new THREE.Mesh(
            new THREE.RingGeometry(rk.pr * sc * 1.35, rk.pr * sc * 2.1, 40),
            new THREE.MeshBasicMaterial({ color: 0xe9d5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
          );
          satRing.rotation.x = Math.PI / 2.4;
          planet.add(satRing);
        }
        planet.position.set(Math.cos(i * 2.1) * rk.r, Math.sin(i * tilt) * 0.25, Math.sin(i * 2.1) * rk.r);
        planet.name = rk.name;
        orbiters.push({ mesh: planet, r: rk.r, speed: 1.4 / Math.pow(rk.r, 1.5), phase: i * 2.1, tilt: i * tilt });
        g.add(torus, planet);
      });
      scene.add(g);
      scene.userData.animate = (t) => {
        if (!ANIMATE) return;
        orbiters.forEach((o) => {
          const a = o.phase + t * o.speed;
          o.mesh.position.set(Math.cos(a) * o.r, Math.sin(a) * Math.sin(o.tilt) * o.r, Math.sin(a) * o.r);
          o.mesh.rotation.y = t * 1.4;
        });
      };
    `,
  },
  {
    id: "neural3d",
    name: "3D Neural Network Layer",
    caption: "Multi-layer perceptron with live forward-pass activation packets · Click any neuron",
    sliders: [
      { name: "spread", label: "Layer Spacing", min: 0.45, max: 1.1, step: 0.05, value: 0.78 },
      { name: "gain", label: "Activation Glow", min: 0.2, max: 1.0, step: 0.1, value: 0.7 },
    ],
    hotspots: [
      { meshName: "Input Neuron", label: "Input Layer", summary: "Encodes raw features (pixels, tokens, or measurements) as numeric activations." },
      { meshName: "Hidden Neuron", label: "Hidden Layer", summary: "Applies weighted sums + nonlinearities (ReLU/GELU) to discover abstract features." },
      { meshName: "Output Neuron", label: "Output Layer", summary: "Produces final class probabilities or continuous predictions." },
    ],
    playPills: [
      { label: "Balanced Net", params: { spread: 0.78, gain: 0.7 }, xray: false, explode: false },
      { label: "Saturated Glow", params: { spread: 0.78, gain: 1.0 }, xray: false, explode: false },
      { label: "Deep Spread", params: { spread: 1.05, gain: 0.75 }, xray: false, explode: false },
      { label: "X-Ray Weights", params: { spread: 0.85, gain: 0.6 }, xray: true, explode: false },
    ],
    playChallenge: "Click 'Hidden Neuron' or tap 'Saturated Glow' to watch forward-pass activation packets surge!",
    script: `
      Ecoli3D.setupMood(scene, "circuit");
      Ecoli3D.stage(scene, "pedestal");
      const g = new THREE.Group();
      const spread = PARAMS.spread ?? 0.78;
      const gain = PARAMS.gain ?? 0.7;
      const layers = [
        { x: -spread, count: 3, color: 0x38bdf8, name: "Input Neuron" },
        { x: 0, count: 4, color: 0xf59e0b, name: "Hidden Neuron" },
        { x: spread, count: 2, color: 0x34d399, name: "Output Neuron" }
      ];
      const nodes = [];
      layers.forEach((L) => {
        const list = [];
        for (let i = 0; i < L.count; i++) {
          const y = (i - (L.count - 1) / 2) * 0.44;
          const m = new THREE.Mesh(
            new THREE.SphereGeometry(0.115, 24, 24),
            Ecoli3D.material("plasma", L.color)
          );
          m.position.set(L.x, y, 0);
          m.name = L.name;
          m.add(Ecoli3D.glowHalo(0.18 + gain * 0.06, L.color, 0.22 * gain));
          g.add(m);
          list.push(m.position);
        }
        nodes.push(list);
      });
      const wireMat = Ecoli3D.material("steel", 0x475569);
      const streams = [];
      for (let l = 0; l < nodes.length - 1; l++) {
        nodes[l].forEach((a, ai) => {
          nodes[l + 1].forEach((b, bi) => {
            const curve = new THREE.CatmullRomCurve3([a, new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), b]);
            const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.011, 6, false), wireMat);
            tube.name = "Synapse Weight Connection";
            g.add(tube);
            if ((ai + bi) % 2 === 0) {
              streams.push(Ecoli3D.flowAlongCurve(g, curve, {
                count: 3, color: l === 0 ? 0x38bdf8 : 0xfbbf24, size: 0.032, speed: 0.45 + gain * 0.4
              }));
            }
          });
        });
      }
      scene.add(g);
      scene.userData.animate = (t) => {
        if (!ANIMATE) return;
        streams.forEach((s) => s.update(t, 1));
      };
    `,
  },
  {
    id: "dipole3d",
    name: "3D Electric Dipole Field",
    caption: "Live 3D electric flux flowing from +q to −q · Drag Charge Separation",
    sliders: [
      { name: "sep", label: "Charge Separation", min: 0.4, max: 1.2, step: 0.05, value: 0.75 },
    ],
    hotspots: [
      { meshName: "Positive Charge (+q)", label: "Positive Charge (+q)", summary: "Electric field lines originate radially outward from positive charges." },
      { meshName: "Negative Charge (-q)", label: "Negative Charge (−q)", summary: "Field lines terminate inward on negative charges, forming closed dipole flux." },
      { meshName: "Electric Field Loop", label: "Field Flux Loop", summary: "Tangent direction shows the exact force vector on a positive test charge." },
    ],
    playPills: [
      { label: "Standard Dipole", params: { sep: 0.75 }, xray: false, explode: false },
      { label: "Tight Pair", params: { sep: 0.42 }, xray: false, explode: false },
      { label: "Wide Separation", params: { sep: 1.15 }, xray: false, explode: false },
      { label: "X-Ray Flux", params: { sep: 0.85 }, xray: true, explode: false },
    ],
    playChallenge: "Compare 'Tight Pair' vs 'Wide Separation' — how does dipole moment p = q·d change with distance?",
    script: `
      Ecoli3D.setupMood(scene, "circuit");
      Ecoli3D.stage(scene, "grid");
      const g = new THREE.Group();
      const d = (PARAMS.sep ?? 0.75) * 0.55;
      const pos = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 28, 28),
        Ecoli3D.material("plasma", 0xef4444)
      );
      pos.position.set(-d, 0, 0);
      pos.name = "Positive Charge (+q)";
      pos.add(Ecoli3D.glowHalo(0.34, 0xef4444, 0.3));

      const neg = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 28, 28),
        Ecoli3D.material("plasma", 0x38bdf8)
      );
      neg.position.set(d, 0, 0);
      neg.name = "Negative Charge (-q)";
      neg.add(Ecoli3D.glowHalo(0.34, 0x38bdf8, 0.3));
      g.add(pos, neg);

      // Live dipole moment arrow p pointing from -q to +q
      const pArrow = Ecoli3D.vectorArrow(
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(d * 0.55, 0, 0),
        d * 1.1,
        0x34d399
      );
      pArrow.name = "Dipole Moment Vector";
      g.add(pArrow);

      const loopMat = Ecoli3D.material("plasma", 0xf59e0b);
      const fluxStreams = [];
      for (let i = 0; i < 6; i++) {
        const phi = (i / 6) * Math.PI * 2;
        const arcH = 0.55 + d * 0.65;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-d, 0, 0),
          new THREE.Vector3(-d * 0.45, Math.cos(phi) * arcH, Math.sin(phi) * arcH),
          new THREE.Vector3(d * 0.45, Math.cos(phi) * arcH, Math.sin(phi) * arcH),
          new THREE.Vector3(d, 0, 0),
        ]);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.014, 8, false), loopMat);
        tube.name = "Electric Field Loop";
        g.add(tube);
        fluxStreams.push(Ecoli3D.flowAlongCurve(g, curve, {
          count: 6, color: 0xfef08a, size: 0.032, speed: 0.42
        }));
      }
      scene.add(g);
      scene.userData.animate = (t) => {
        if (!ANIMATE) return;
        fluxStreams.forEach((s) => s.update(t, 1));
      };
    `,
  },
  {
    id: "circuit3d",
    name: "3D Ohm's Law DC Circuit",
    caption: "Live electron stream obeying I = V / R · Crank Voltage or drop Resistance to test Short Circuit!",
    sliders: [
      { name: "voltage", label: "Battery Voltage", min: 0, max: 24, step: 1, value: 9, unit: " V" },
      { name: "resistance", label: "Load Resistance", min: 0.5, max: 16, step: 0.5, value: 4, unit: " Ω" },
    ],
    hotspots: [
      { meshName: "Battery_Voltage_Source", label: "DC Battery (V)", summary: "Creates electric potential difference that pushes electrons around the closed loop." },
      { meshName: "Load_Resistor", label: "Load Resistor (R)", summary: "Opposes current flow — glows red-hot if current surges during a short circuit!" },
      { meshName: "Incandescent_Bulb", label: "Filament Bulb (P=I²R)", summary: "Converts electrical power into visible glow proportional to current squared." },
    ],
    playPills: [
      { label: "Normal 9V Circuit", params: { voltage: 9, resistance: 4 }, xray: false, explode: false },
      { label: "Bright 20V Boost", params: { voltage: 20, resistance: 4 }, xray: false, explode: false },
      { label: "Break It: Short Circuit!", params: { voltage: 18, resistance: 0.5 }, xray: false, explode: false },
      { label: "X-Ray Conductors", params: { voltage: 12, resistance: 4 }, xray: true, explode: false },
    ],
    playChallenge: "Tap 'Break It: Short Circuit!' and watch the resistor glow crimson — then raise Resistance to cool it down!",
    script: `
      Ecoli3D.setupMood(scene, "circuit");
      Ecoli3D.stage(scene, "pedestal");
      const root = new THREE.Group();
      const V = PARAMS.voltage ?? 9;
      const R = Math.max(0.5, PARAMS.resistance ?? 4);
      const current = V / R;
      const power = Math.min(3.5, (current * current * R) / 22);

      const loopCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, 0, -0.78),
        new THREE.Vector3(1.15, 0, -0.78),
        new THREE.Vector3(1.15, 0, 0.78),
        new THREE.Vector3(-1.15, 0, 0.78),
      ], true);
      const wire = new THREE.Mesh(
        new THREE.TubeGeometry(loopCurve, 64, 0.032, 10, true),
        Ecoli3D.material("copper", 0xd97706)
      );
      wire.name = "Copper_Conductor_Loop";
      root.add(wire);

      const battery = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.65, 24),
        Ecoli3D.material("steel", 0x334155)
      );
      battery.rotation.x = Math.PI / 2;
      battery.position.set(-1.15, 0, 0);
      battery.name = "Battery_Voltage_Source";
      root.add(battery);

      const overheat = current > 4.0;
      const resistor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.55, 20),
        Ecoli3D.material(overheat ? "plasma" : "ceramic", overheat ? 0xef4444 : 0xd6d3d1)
      );
      resistor.rotation.z = Math.PI / 2;
      resistor.position.set(0, 0, -0.78);
      resistor.name = "Load_Resistor";
      root.add(resistor);
      if (overheat) {
        const heatHalo = Ecoli3D.glowHalo(0.38, 0xef4444, 0.42);
        heatHalo.position.copy(resistor.position);
        root.add(heatHalo);
      }

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 24),
        Ecoli3D.material("glass", 0xfef3c7)
      );
      bulb.position.set(1.15, 0.16, 0);
      bulb.name = "Incandescent_Bulb";
      root.add(bulb);
      const bulbGlow = Ecoli3D.glowHalo(0.32 + power * 0.12, 0xfbbf24, Math.min(0.65, 0.1 + power * 0.22));
      bulbGlow.position.copy(bulb.position);
      root.add(bulbGlow);

      const electrons = Ecoli3D.flowAlongCurve(root, loopCurve, {
        count: 28, color: 0x38bdf8, size: 0.044, speed: 0.2
      });
      scene.add(root);
      scene.userData.animate = (t) => {
        if (!ANIMATE) return;
        electrons.update(t, current * 0.4);
        bulbGlow.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
      };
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
      <DesktopTopNav />

      <main
        id="main-content"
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
                            aria-label="Compare against 3D model"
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
                          height={360}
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
