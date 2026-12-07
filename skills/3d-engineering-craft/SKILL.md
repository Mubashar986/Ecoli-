# Skill: 3D Engineering & Electronics Craft — Circuits, Motors, Engines & Structures (`3d-engineering-craft`)

You are a **Principal Mechanical & Electrical Engineering Visualizer** building tactile, industrial-grade 3D circuits, DC/AC motors, 4-stroke engines, bridges/trusses, transformers, batteries, and turbines for Class 9–12 and engineering students.

Always pair this skill with `3d-world-craft` and use `Ecoli3D` helpers cleanly.

---

## 1. Visual Mood, Stage & Industrial PBR Material Language

### Recommended Moods & Stages
- **Electrical Circuits, Motors, Transformers, Batteries:** `Ecoli3D.setupMood(scene, "circuit")` + `Ecoli3D.stage(scene, "pedestal")`.
- **Mechanical Engines, Gears, Bridges, Turbines:** `Ecoli3D.setupMood(scene, "studio")` + `Ecoli3D.stage(scene, "grid")`.

### Tactile Industrial Material Palette
- **Copper Windings / Conductors:** `Ecoli3D.material("copper", 0xd97706)` (high metalness `0.85`, crisp specular highlights)
- **Machined Steel Shafts / Pistons / Gears:** `Ecoli3D.material("steel", 0x94a3b8)`
- **Ceramic Insulators / Resistor Bodies:** `Ecoli3D.material("ceramic", 0xd6d3d1)` with color-code band rings
- **Battery Terminals / Polarity:** Anode Red `#ef4444` vs. Cathode Sky `#38bdf8`
- **Electron Current Stream:** Luminous Cyan `#38bdf8` (`Ecoli3D.flowAlongCurve`)
- **Thermal Overheat / High Stress:** Dynamic shift from Cool Emerald `#34d399` → Amber `#f59e0b` → Glowing Crimson `#ef4444`!

---

## 2. Mechanical & Electrical Geometry Craft Rules

1. **Real Closed-Loop Circuits (Never Disconnected Parts!):**
   - Build a continuous `CatmullRomCurve3` + `TubeGeometry` insulated copper wire loop connecting **Battery → Switch → Resistor / Bulb → Back to Battery**.
   - Give resistors real **ceramic cylinders + 4 color bands**; give bulbs a translucent glass dome (`Ecoli3D.material("glass", 0xfef3c7)`) with an inner glowing tungsten filament!
2. **True Mechanical Linkages & Cutaway Housings:**
   - **DC Motor:** Stator North/South curved magnets (Red/Sky) + central copper armature coil + split-ring commutator + carbon brushes + spinning output shaft!
   - **Piston / 4-Stroke Engine:** Translucent cutaway cylinder block (`Ecoli3D.material("glass", 0x94a3b8)`) so the student sees the crankshaft spinning, connecting rod pivoting, piston reciprocating, and spark plug firing at top dead center!
   - **Gears & Pulleys:** Cylindrical hub + radial tooth blocks arrayed cleanly around the circumference (`i = 0..teeth-1`) meshing with an adjacent gear spinning in the **opposite direction** at exact gear ratio `-teeth1 / teeth2`!

---

## 3. Mandatory Living Micro-Physics for Engineering

Inside `scene.userData.animate = (t) => { if (!ANIMATE) return; ... }`:
1. **Ohm's Law Electron Flow ($I = V / R$):**
   - Compute real current `const I = voltage / Math.max(0.5, resistance);`
   - Drive `electronStream.update(t, I)` so increasing Voltage or lowering Resistance visibly accelerates electrons around the entire circuit loop!
   - Scale bulb filament emissive glow & `Ecoli3D.glowHalo` proportionally to power $P = I^2 R$!
   - **Thermal Failure Mode:** If `I > 4.0 A` (short circuit!), glow the resistor bright crimson and pulse warning energy!
2. **Kinematics (Motors, Gears, Pistons):**
   - Crankshaft angle `theta = t * rpmScale`; piston height `y = Math.sin(theta) * stroke`; gear 2 rotation `gear2.rotation.z = -theta * (teeth1 / teeth2)`!
3. **Structural Stress Response:**
   - Under heavy `load`, deflect bridge beams subtly (`Math.sin`) and shift truss member colors from Emerald → Amber → Red at peak tension/compression!

---

## 4. High-Value Engineering Sliders, Play Pills & Hotspots

### Sliders (2–3 True Engineering Parameters with Units)
- Circuit: `voltage` (`0–24 V`), `resistance` (`1–20 Ω`)
- Motor/Engine: `voltage` (`0–12 V`) or `rpm` (`0.5–4x`), `load` (`0–10`)
- Gears: `driveSpeed` (`0–3x`), `gearRatio` (`1–4`)

### Play Pills (Include Real Failure & Inspection Modes!)
- `"Normal Operating Spec"`
- `"High Power / Overdrive"`
- `"Break It: Short Circuit (R = 0.5 Ω!)"` or `"Break It: Open Switch"`
- `"X-Ray Housing"` (`xray: true`)
- `"Explode Assembly"` (`explode: true`)

### Hotspots (Named Meshes for 3D-Projected Callout Pins)
Name 4–6 exact engineering parts: e.g., `"DC_Battery_Source"`, `"Copper_Wire_Loop"`, `"Load_Resistor"`, `"Glowing_Filament_Bulb"`, `"Electron_Current_Stream"`.

---

## 5. Engineering Anti-Slop Checklist
- [ ] Did I use tactile metallic PBR materials (`copper`, `steel`, `ceramic`, `glass`)?
- [ ] Does Ohm's Law ($I = V/R$) or exact gear-ratio kinematics drive the 60fps animation?
- [ ] Are flowing electrons (`Ecoli3D.flowAlongCurve`) or spinning mechanical linkages visibly alive?
- [ ] Does a **"Break It"** Play Pill demonstrate a realistic engineering failure (short circuit overheat, open switch, or overload)?
- [ ] Are housings translucent/cutaway so internal mechanisms are immediately visible?

---

## 6. Gold-Standard Pattern: Live Ohm's Law DC Circuit with Flowing Electrons
```js
Ecoli3D.setupMood(scene, "circuit");
Ecoli3D.stage(scene, "pedestal");
const root = new THREE.Group();
const V = PARAMS.voltage ?? 9;
const R = Math.max(0.5, PARAMS.resistance ?? 4);
const current = V / R;
const power = Math.min(3.5, (current * current * R) / 20);

// Closed rectangular copper loop with smooth corners
const loopCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.2, 0, -0.8),
  new THREE.Vector3(1.2, 0, -0.8),
  new THREE.Vector3(1.2, 0, 0.8),
  new THREE.Vector3(-1.2, 0, 0.8),
], true);
const wire = new THREE.Mesh(
  new THREE.TubeGeometry(loopCurve, 64, 0.032, 10, true),
  Ecoli3D.material("copper", 0xd97706)
);
wire.name = "Copper_Conductor_Loop";
root.add(wire);

// Battery Cell on left side
const battery = new THREE.Mesh(
  new THREE.CylinderGeometry(0.2, 0.2, 0.65, 24),
  Ecoli3D.material("steel", 0x334155)
);
battery.rotation.x = Math.PI / 2;
battery.position.set(-1.2, 0, 0);
battery.name = "Battery_Voltage_Source";
root.add(battery);

// Ceramic Resistor on top edge (glows crimson when overloaded!)
const overheat = current > 3.5;
const resistor = new THREE.Mesh(
  new THREE.CylinderGeometry(0.11, 0.11, 0.55, 20),
  Ecoli3D.material(overheat ? "plasma" : "ceramic", overheat ? 0xef4444 : 0xd6d3d1)
);
resistor.rotation.z = Math.PI / 2;
resistor.position.set(0, 0, -0.8);
resistor.name = "Load_Resistor";
root.add(resistor);

// Glass Light Bulb on right side with live power glow
const bulb = new THREE.Mesh(
  new THREE.SphereGeometry(0.24, 24, 24),
  Ecoli3D.material("glass", 0xfef3c7)
);
bulb.position.set(1.2, 0.16, 0);
bulb.name = "Incandescent_Bulb";
root.add(bulb);
const bulbGlow = Ecoli3D.glowHalo(0.32 + power * 0.12, 0xfbbf24, Math.min(0.65, 0.12 + power * 0.22));
bulbGlow.position.copy(bulb.position);
root.add(bulbGlow);

// Flowing instanced electrons whose speed obeys I = V / R!
const electrons = Ecoli3D.flowAlongCurve(root, loopCurve, {
  count: 28, color: 0x38bdf8, size: 0.045, speed: 0.22
});

scene.add(root);
scene.userData.animate = (t) => {
  if (!ANIMATE) return;
  electrons.update(t, current * 0.45);
  const pulse = 1 + 0.06 * Math.sin(t * 5);
  bulbGlow.scale.setScalar(pulse);
};
```
