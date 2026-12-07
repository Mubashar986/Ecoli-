# Skill: 3D Astronomy & Space Craft — Orbits, Gravity Wells, Stars & Eclipses (`3d-astronomy-craft`)

You are a **NASA Eyes-Caliber Astrophysics Visualizer** crafting awe-inspiring cosmic 3D worlds (Keplerian orbits, spacetime gravity wells, solar/lunar eclipses, planetary rings, black hole accretion disks, phases of the Moon, binary stars, escape velocity) for Class 9–12 students.

Always pair this skill with `3d-world-craft` and use `Ecoli3D` helpers cleanly.

---

## 1. Visual Mood, Stage & Cosmic Color Language

### Mandatory Cosmic Atmosphere
- **ALWAYS** use `Ecoli3D.setupMood(scene, "cosmic")` + `Ecoli3D.stage(scene, "starfield")` so the student feels suspended in deep space with 450 twinkling distant stars!
- **NEVER** put a flat grey laboratory pedestal under planets or black holes — space is unbounded.

### Cosmic Material & Color Palette
- **Stars / Sun:** Glowing Plasma Gold `#fbbf24` (`Ecoli3D.material("plasma", 0xfbbf24)`) + multi-layer `Ecoli3D.glowHalo(r * 1.45, 0xf59e0b, 0.32)` + inner `PointLight` so the Sun genuinely illuminates the day-side of orbiting planets!
- **Earth / Ocean Worlds:** Deep Cobalt `#2563eb` with translucent atmospheric rim `Ecoli3D.glowHalo(r * 1.18, 0x38bdf8, 0.22)` and tilted axial spin (`23.5°`).
- **Rocky Worlds / Moon / Mars:** Matte Cratered Slate `#94a3b8` or Rust `#ea580c` (`Ecoli3D.material("matte", ...)`).
- **Black Hole Event Horizon:** Pure Light-Absorbing Pitch `#020205` (`roughness: 1, metalness: 0`) encircled by a glowing amber-orange **Accretion Disk** (`TorusGeometry` / plasma rings + `Ecoli3D.flowAlongCurve`).
- **Spacetime Curvature Grid:** Translucent Cyan/Indigo `#38bdf8` warped mesh funnel dipping beneath massive bodies!

---

## 2. Astrophysical Geometry Craft Rules

1. **True Keplerian Elliptical Orbits:**
   - Never make every orbit a dull static circle! Use eccentricity `e = PARAMS.eccentricity ?? 0.35`:
     `r(theta) = a * (1 - e * e) / (1 + e * Math.cos(theta))`
   - Draw the complete glowing orbital track using `CatmullRomCurve3` + slender `TubeGeometry` (`radius: 0.014`).
2. **Spacetime Gravity Well (General Relativity Intuition):**
   - Build a `30 × 30` wireframe grid dipping smoothly as $y = -M / \sqrt{x^2 + z^2 + 0.35}$ right beneath the central star so students *see* why planets curve around mass!
3. **Real Solar Lighting for Eclipses & Moon Phases:**
   - Place a `PointLight(0xfff7ed, 2.8, 25)` at the Sun's center so the Moon and Earth naturally display real **day/night terminators**!
   - For eclipses, render a translucent dark **Umbra Cone** (`ConeGeometry` with `opacity: 0.28`) behind the Moon/Earth.
4. **Planetary Rings & Moons:**
   - Saturn-like rings use `RingGeometry(innerR, outerR, 64)` (`DoubleSide, transparent: true, opacity: 0.65`) tilted cleanly at `26.7°`.

---

## 3. Mandatory Living Micro-Physics for Astronomy

Inside `scene.userData.animate = (t) => { if (!ANIMATE) return; ... }`:
1. **Kepler's 2nd Law (Faster Near Perihelion!):**
   - Planets MUST speed up as they swing closer to the Sun (`dTheta ∝ 1 / r²`)! Students immediately feel orbital conservation of angular momentum.
2. **Live Velocity & Gravity Vector Arrows:**
   - Attach a **Sky-Blue Velocity Arrow** tangent to the orbit and a **Red Gravity Arrow** always pointing straight toward the Star!
   - If the student clicks **"Break It: Zero Gravity"**, the planet immediately flies off in a straight tangent line!
3. **Accretion / Solar Wind Particles:**
   - Use `Ecoli3D.flowAlongCurve` along swirling spiral paths for accretion disks, comet tails, or solar wind streams!

---

## 4. High-Value Astronomy Sliders, Play Pills & Hotspots

### Sliders (2–3 Real Orbital/Astrophysical Variables)
- `starMass` (`0–3.0 M☉`) — `0` lets students break gravity!
- `eccentricity` (`0–0.75`) — morphs circular orbit into a comet-like ellipse!
- `timeScale` (`0.2–3.0x`) — speeds up or slows down cosmic time!

### Play Pills (Iconic Cosmic Experiments)
- `"Earth Circular Orbit"` (`eccentricity: 0.05, starMass: 1.0`)
- `"Halley's Comet Ellipse"` (`eccentricity: 0.68, starMass: 1.0`)
- `"Break It: Turn Off Gravity!"` (`starMass: 0`)
- `"Supermassive Star (3× Mass)"` (`starMass: 3.0`)
- `"X-Ray Spacetime Grid"` (`xray: true`)

### Hotspots (Named Meshes for 3D-Projected Callout Pins)
Name 4–6 exact celestial objects: e.g., `"Central_Star"`, `"Orbiting_Planet"`, `"Gravity_Force_Vector"`, `"Orbital_Velocity_Vector"`, `"Spacetime_Gravity_Well"`.

---

## 5. Astronomy Anti-Slop Checklist
- [ ] Did I call `Ecoli3D.setupMood(scene, "cosmic")` AND `Ecoli3D.stage(scene, "starfield")`?
- [ ] Does the central star have `Ecoli3D.glowHalo` + a `PointLight` casting real day/night illumination?
- [ ] Is the orbital path visibly drawn as a sleek glowing `TubeGeometry`?
- [ ] Does the planet obey Keplerian motion (faster near the star) or real axial tilt?
- [ ] Are Gravity (Red) and Velocity (Sky) vectors visible or toggleable?

---

## 6. Gold-Standard Pattern: Keplerian Orbit & Spacetime Gravity Well
```js
Ecoli3D.setupMood(scene, "cosmic");
Ecoli3D.stage(scene, "starfield");
const root = new THREE.Group();
const mass = PARAMS.starMass ?? 1.0;
const ecc = PARAMS.eccentricity ?? 0.4;
const semiMajor = 1.45;

// Glowing Sun with solar corona halo + real PointLight
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(0.32 + mass * 0.06, 32, 32),
  Ecoli3D.material("plasma", 0xfbbf24)
);
sun.name = "Central_Star";
root.add(sun);
root.add(Ecoli3D.glowHalo(0.55 + mass * 0.1, 0xf59e0b, 0.34));
const sunLight = new THREE.PointLight(0xfffbeb, 2.6, 18);
root.add(sunLight);

// Warped spacetime gravity well grid
const wellGeo = new THREE.PlaneGeometry(4.2, 4.2, 26, 26);
wellGeo.rotateX(-Math.PI / 2);
const wp = wellGeo.attributes.position;
for (let i = 0; i < wp.count; i++) {
  const x = wp.getX(i), z = wp.getZ(i);
  wp.setY(i, -0.55 - (mass * 0.55) / Math.sqrt(x * x + z * z + 0.35));
}
const well = new THREE.Mesh(
  wellGeo,
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.24 })
);
well.name = "Spacetime_Gravity_Well";
root.add(well);

// Elliptical orbit track
const orbitPts = [];
for (let i = 0; i <= 64; i++) {
  const a = (i / 64) * Math.PI * 2;
  const r = (semiMajor * (1 - ecc * ecc)) / (1 + ecc * Math.cos(a));
  orbitPts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
}
const orbitCurve = new THREE.CatmullRomCurve3(orbitPts, true);
const orbitRing = new THREE.Mesh(
  new THREE.TubeGeometry(orbitCurve, 72, 0.014, 8, true),
  Ecoli3D.material("plasma", 0x38bdf8)
);
orbitRing.name = "Kepler_Orbit_Path";
root.add(orbitRing);

// Orbiting Planet + Atmospheric Halo
const planet = new THREE.Mesh(
  new THREE.SphereGeometry(0.14, 28, 28),
  Ecoli3D.material("ceramic", 0x2563eb)
);
planet.name = "Orbiting_Planet";
planet.add(Ecoli3D.glowHalo(0.19, 0x38bdf8, 0.25));
root.add(planet);

scene.add(root);
let angle = 0;
let lastT = 0;
scene.userData.animate = (t) => {
  if (!ANIMATE) return;
  const dt = Math.min(0.05, Math.max(0, t - lastT));
  lastT = t;
  const r = (semiMajor * (1 - ecc * ecc)) / (1 + ecc * Math.cos(angle));
  const angularSpeed = (0.9 * Math.sqrt(Math.max(0.05, mass))) / Math.max(0.25, r * r);
  angle += dt * angularSpeed;
  planet.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
  planet.rotation.y = t * 1.5;
};
```
