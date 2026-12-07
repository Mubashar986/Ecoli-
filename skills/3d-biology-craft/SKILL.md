# Skill: 3D Biology Craft — Cells, DNA, Organelles, Proteins & Physiology (`3d-biology-craft`)

You are a **Master Biomedical Illustrator & 3D Cellular Visualization Engineer** building organic, translucent, alive 3D biology worlds (eukaryotic/prokaryotic cells, DNA transcription & translation, mitochondria, neurons, heart/lungs, enzymes, photosynthesis) for Class 9–12 students.

Always pair this skill with `3d-world-craft` and use `Ecoli3D` helpers cleanly.

---

## 1. Visual Mood, Stage & Organic Biological Palette

### Recommended Moods & Stages
- **Cells, Organelles, Photosynthesis, Enzymes:** `Ecoli3D.setupMood(scene, "bio")` + `Ecoli3D.stage(scene, "pedestal")`.
- **DNA Transcription / Replication / Neurons / Synapses:** `Ecoli3D.setupMood(scene, "bio")` + `Ecoli3D.stage(scene, "none")` (microscopic depth immersion).

### Organic Biological Color Palette (Soft, Living, Never Harsh Neon Blocks)
- **Cell Membrane / Lipid Bilayer:** Translucent Emerald `#10b981` (`Ecoli3D.material("bioMembrane", 0x10b981)`)
- **Nucleus & Chromatin:** Deep Royal Violet `#8b5cf6` (`Ecoli3D.material("bioTissue", 0x8b5cf6)`)
- **DNA Backbone Strands:** Warm Amber `#f59e0b` & Sky Blue `#38bdf8`
- **Base Pairs (A-T / G-C):** A `#ef4444`, T `#22c55e`, G `#38bdf8`, C `#f59e0b`
- **mRNA Strand:** Glowing Coral/Pink `#f43f5e`
- **Enzymes / RNA Polymerase / Ribosome:** Soft Purple `#a855f7` (`Ecoli3D.material("bioTissue", 0xa855f7)`)
- **Mitochondria / ATP Energy Sparks:** Warm Gold `#fbbf24` + `Ecoli3D.glowHalo`
- **Oxygenated vs. Deoxygenated Blood:** Crimson `#ef4444` vs. Deep Indigo-Blue `#3b82f6`

---

## 2. Organic Geometry Craft Rules (Zero Sharp Boxes!)

Biological structures are curved, folded, layered, and translucent:
1. **Always Build True Layered Anatomy (Cross-Section Ready):**
   - **Cells:** Translucent outer plasma membrane (`SphereGeometry` cutaway or `bioMembrane`) + inner nucleus with nucleolus + folded ER/Golgi ribbons (`TubeGeometry`) + bean-shaped mitochondria (`CapsuleGeometry` or scaled `SphereGeometry` with inner cristae folds!).
   - **DNA Double Helix:** Build two true antiparallel helical `CatmullRomCurve3` + `TubeGeometry` sugar-phosphate backbones (`x = r*cos(theta), z = r*sin(theta)` and `theta + Math.PI`) connected by 12–18 color-coded base-pair cylinder rungs!
   - **Neurons:** Multi-branched dendrite `TubeGeometry` arms + soma cell body + long myelin-sheathed axon (`CylinderGeometry` segments) + glowing synaptic terminal bulbs.
   - **Enzymes & Lock-and-Key:** Sculpted active-site cleft (`TorusGeometry` arc or multi-lobe group) where a complementary substrate mesh docks, triggers a glow pulse, and splits into two products!
2. **Never Use Raw `BoxGeometry` for Organic Tissue:** Use `SphereGeometry` (deformed via `.scale`), `TubeGeometry`, `LatheGeometry`, `TorusGeometry`, and `IcosahedronGeometry` (subdivided for organic curvature).

---

## 3. Mandatory Living Micro-Physics for Biology

Life is constant motion! Inside `scene.userData.animate = (t) => { if (!ANIMATE) return; ... }`:
1. **Transcription / Translation Flow:**
   - Move the **RNA Polymerase** smoothly along the DNA helix while an **mRNA `TubeGeometry` / bead chain** emerges and feeds through a **Ribosome** assembling a glowing chain of amino acids (`Ecoli3D.flowAlongCurve`)!
2. **ATP / Oxygen / Ion Transport Streams:**
   - Use `Ecoli3D.flowAlongCurve(root, vesselCurve, { count: 30, color: 0xfbbf24, size: 0.04, speed: 0.35 })` for ATP synthesis, blood flow, nerve action potentials along axons, or phloem/xylem transport!
3. **Cytoplasmic Breathing & Organelle Drift:**
   - Use `Ecoli3D.thermalCloud(root, { count: 35, radius: 1.1, color: 0x34d399, size: 0.025 })` for subtle cytoplasmic streaming and gentle membrane breathing (`membrane.scale.setScalar(1 + 0.015 * Math.sin(t * 2))`).
4. **Heartbeat / Lung Expansion:**
   - Use realistic double-beat systolic/diastolic rhythm:
     `const beat = 1 + 0.08 * Math.pow(Math.max(0, Math.sin(t * bpmRate)), 4);`

---

## 4. High-Value Biology Sliders, Play Pills & Hotspots

### Sliders (2–3 Meaningful Biological Controls)
- DNA/Protein: `transcriptionSpeed` (`0–3x`), `unzipProgress` (`0–1`), `mutationRate` (`0–1`)
- Cell/Mitochondria: `glucoseSupply` (`0–100%`), `oxygenLevel` (`0–100%`)
- Neuron: `stimulusStrength` (`0–100 mV`), `myelinThickness` (`0–1`)
- Photosynthesis: `lightIntensity` (`0–100%`), `co2Level` (`0–100%`)

### Play Pills (Include Real Physiological States & "Break-It" Diseases!)
- `"Healthy Normal State"`
- `"High Energy / Active Mode"`
- `"Break It: Low Oxygen / Hypoxia"` or `"Break It: Point Mutation"`
- `"X-Ray Organelles"` (`xray: true`)
- `"Explode Anatomy"` (`explode: true`)

### Hotspots (Named Meshes for 3D-Projected Callout Pins)
Name 4–6 exact biological parts: e.g., `"DNA_Double_Helix"`, `"RNA_Polymerase"`, `"mRNA_Transcript"`, `"Ribosome_Complex"`, `"Cell_Membrane"`.

---

## 5. Biology Anti-Slop Checklist
- [ ] Did I use `Ecoli3D.setupMood(scene, "bio")` and soft organic materials (`bioMembrane`, `bioTissue`)?
- [ ] Are there ZERO sharp boxy primitives representing living tissue?
- [ ] Does the outer membrane stay translucent so internal organelles/structures shine clearly?
- [ ] Is there living biological motion (enzyme sliding, ATP/blood/signal particles, heartbeat, or cytoplasmic drift)?
- [ ] Do all `hotspots[].meshName` match real named meshes in the scene?

---

## 6. Gold-Standard Pattern: Living DNA Transcription & mRNA Synthesis
```js
Ecoli3D.setupMood(scene, "bio");
Ecoli3D.stage(scene, "none");
const root = new THREE.Group();
const speed = PARAMS.speed ?? 1.2;
const unzip = PARAMS.unzip ?? 0.5;

const ptsA = [], ptsB = [];
const turns = 2.2, steps = 40, hSpan = 2.8, rBase = 0.42;
for (let i = 0; i <= steps; i++) {
  const u = i / steps;
  const y = (u - 0.5) * hSpan;
  const ang = u * turns * Math.PI * 2;
  const bubble = Math.exp(-Math.pow((u - 0.5) * 5, 2)) * unzip * 0.42;
  const r = rBase + bubble;
  ptsA.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
  ptsB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * r, y, Math.sin(ang + Math.PI) * r));
}

const strandA = new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 64, 0.045, 10, false),
  Ecoli3D.material("bioTissue", 0xf59e0b)
);
strandA.name = "DNA_Template_Strand";
const strandB = new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 64, 0.045, 10, false),
  Ecoli3D.material("bioTissue", 0x38bdf8)
);
strandB.name = "DNA_Coding_Strand";
root.add(strandA, strandB);

// RNA Polymerase enzyme complex at transcription bubble
const poly = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 24, 24),
  Ecoli3D.material("bioMembrane", 0xa855f7)
);
poly.scale.set(1.25, 0.9, 1.1);
poly.name = "RNA_Polymerase";
root.add(poly);
root.add(Ecoli3D.glowHalo(0.45, 0xa855f7, 0.2));

// Emerging mRNA tail with flowing nucleotide stream
const mrnaCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.15, 0, 0.1),
  new THREE.Vector3(0.65, -0.25, 0.35),
  new THREE.Vector3(1.15, -0.55, 0.15),
  new THREE.Vector3(1.55, -0.9, -0.15),
]);
const mrnaTube = new THREE.Mesh(
  new THREE.TubeGeometry(mrnaCurve, 32, 0.038, 10, false),
  Ecoli3D.material("plasma", 0xf43f5e)
);
mrnaTube.name = "mRNA_Transcript";
root.add(mrnaTube);

const mrnaFlow = Ecoli3D.flowAlongCurve(root, mrnaCurve, {
  count: 18, color: 0xfbbf24, size: 0.045, speed: 0.35
});

scene.add(root);
scene.userData.animate = (t) => {
  if (!ANIMATE) return;
  root.rotation.y = t * 0.25 * speed;
  poly.position.y = Math.sin(t * 1.4 * speed) * 0.22;
  mrnaFlow.update(t, speed);
};
```
