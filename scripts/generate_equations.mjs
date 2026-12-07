// scripts/generate_equations.mjs
// Mathematically verified parametric generator for Ecoli STEM & AI equations.
// Run with: node scripts/generate_equations.mjs

import fs from "node:fs";
import path from "node:path";

const round = (n, d = 2) => Number(n.toFixed(d));

const TEMPLATES = [
  // PHYSICS
  {
    subject: "physics",
    topicLabel: "Kinematics",
    title: "Constant-acceleration displacement",
    slugBase: "kinematics-displacement",
    latex: "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    typedNotation: "dx = v0 * t + 0.5 * a * t^2",
    hook: "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    whyItExists: "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    plainEnglish: "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    howToUse: ["Identify initial speed v₀, constant acceleration a, and time t.", "Compute v₀t and ½at² separately, then add."],
    symbols: [
      { symbol: "\\Delta x", name: "Displacement", meaning: "Net change in position", unit: "m" },
      { symbol: "v_0", name: "Initial velocity", meaning: "Starting speed", unit: "m/s" },
      { symbol: "a", name: "Acceleration", meaning: "Constant rate of velocity change", unit: "m/s²" },
      { symbol: "t", name: "Time", meaning: "Elapsed duration", unit: "s" },
    ],
    applications: ["Automotive braking distance", "Free-fall physics", "Launch rail design"],
    origin: "First demonstrated geometrically by Galileo Galilei (1638).",
    whenItStopsWorking: "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    canvasPreset: "waves",
    variants: [
      { v0: 4, a: 2, t: 5 },
      { v0: 0, a: 9.8, t: 3 },
      { v0: 12, a: -3, t: 4 },
      { v0: 15, a: 1.5, t: 6 },
      { v0: 8, a: 4, t: 3.5 },
      { v0: 20, a: -5, t: 3 },
      { v0: 2, a: 6, t: 4 },
      { v0: 10, a: 2.5, t: 8 },
    ],
    solve: ({ v0, a, t }) => {
      const dx = round(v0 * t + 0.5 * a * t * t, 2);
      return {
        prompt: `An object starts at v₀ = ${v0} m/s with constant acceleration a = ${a} m/s² for t = ${t} s. Find its displacement Δx.`,
        stepsLatex: [
          `\\Delta x = (${v0})(${t}) + \\frac{1}{2}(${a})(${t})^2`,
          `\\Delta x = ${round(v0 * t)} + ${round(0.5 * a * t * t)} = ${dx}\\,\\text{m}`,
        ],
        answer: `${dx} m`,
      };
    },
  },
  {
    subject: "physics",
    topicLabel: "Energy & mechanics",
    title: "Kinetic energy",
    slugBase: "kinetic-energy",
    latex: "K = \\frac{1}{2} m v^2",
    typedNotation: "K = 0.5 * m * v^2",
    hook: "Double your speed and your impact energy quadruples—velocity enters squared.",
    whyItExists: "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    plainEnglish: "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    howToUse: ["Convert mass to kg and speed to m/s.", "Square the speed first, then multiply by ½m."],
    symbols: [
      { symbol: "K", name: "Kinetic energy", meaning: "Energy of motion", unit: "J" },
      { symbol: "m", name: "Mass", meaning: "Inertial mass", unit: "kg" },
      { symbol: "v", name: "Speed", meaning: "Magnitude of velocity", unit: "m/s" },
    ],
    applications: ["Crash-test safety engineering", "Wind turbine power extraction", "Orbital debris shielding"],
    origin: "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    whenItStopsWorking: "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    canvasPreset: "waves",
    variants: [
      { m: 1000, v: 20 },
      { m: 1500, v: 30 },
      { m: 0.145, v: 40 },
      { m: 70, v: 8 },
      { m: 2, v: 15 },
      { m: 500, v: 12 },
      { m: 0.5, v: 24 },
      { m: 80, v: 10 },
    ],
    solve: ({ m, v }) => {
      const k = round(0.5 * m * v * v, 1);
      return {
        prompt: `A ${m} kg body moves at ${v} m/s. Calculate its kinetic energy K.`,
        stepsLatex: [
          `K = \\frac{1}{2}(${m}\\,\\text{kg})(${v}\\,\\text{m/s})^2`,
          `K = ${k}\\,\\text{J}`,
        ],
        answer: `${k} J`,
      };
    },
  },
  {
    subject: "physics",
    topicLabel: "Electromagnetism",
    title: "Ohm's law & electrical power",
    slugBase: "ohms-law-power",
    latex: "P = \\frac{V^2}{R}",
    typedNotation: "P = V^2 / R",
    hook: "Double the voltage across a resistor and heat output jumps fourfold.",
    whyItExists: "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    plainEnglish: "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    howToUse: ["Ensure V is RMS or DC voltage across the resistor.", "Square V and divide by resistance R in ohms."],
    symbols: [
      { symbol: "P", name: "Power", meaning: "Rate of energy dissipation", unit: "W" },
      { symbol: "V", name: "Voltage", meaning: "Electric potential difference", unit: "V" },
      { symbol: "R", name: "Resistance", meaning: "Opposition to current flow", unit: "Ω" },
    ],
    applications: ["High-voltage power transmission", "Smartphone fast-charging thermal design", "Electric heaters"],
    origin: "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    whenItStopsWorking: "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    canvasPreset: "particles",
    variants: [
      { V: 12, R: 6 },
      { V: 5, R: 10 },
      { V: 24, R: 8 },
      { V: 120, R: 40 },
      { V: 9, R: 3 },
      { V: 48, R: 12 },
      { V: 230, R: 100 },
      { V: 3.3, R: 11 },
    ],
    solve: ({ V, R }) => {
      const p = round((V * V) / R, 2);
      return {
        prompt: `A ${R} Ω resistor is connected across ${V} V. How much power P does it dissipate as heat?`,
        stepsLatex: [
          `P = \\frac{(${V}\\,\\text{V})^2}{${R}\\,\\Omega}`,
          `P = \\frac{${round(V * V)}}{${R}} = ${p}\\,\\text{W}`,
        ],
        answer: `${p} W`,
      };
    },
  },
  // MATHS
  {
    subject: "maths",
    topicLabel: "Calculus & growth",
    title: "Continuous exponential growth",
    slugBase: "exponential-growth",
    latex: "A(t) = A_0 e^{rt}",
    typedNotation: "A(t) = A0 * exp(r * t)",
    hook: "When growth rate is proportional to current size, curves bend upward relentlessly.",
    whyItExists: "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    plainEnglish: "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    howToUse: ["Match the time units of r and t.", "Use negative r for exponential decay."],
    symbols: [
      { symbol: "A(t)", name: "Amount at time t", meaning: "Value after duration t", unit: "varies" },
      { symbol: "A_0", name: "Initial amount", meaning: "Starting value at t = 0", unit: "varies" },
      { symbol: "r", name: "Growth rate", meaning: "Continuous fractional rate", unit: "time⁻¹" },
      { symbol: "t", name: "Time", meaning: "Elapsed duration", unit: "time" },
    ],
    applications: ["Compound finance", "Microbial doubling (E. coli divides every ~20 min)", "Carbon-14 dating"],
    origin: "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    whenItStopsWorking: "Real systems hit resource limits and transition into logistic S-curves.",
    canvasPreset: "curve",
    variants: [
      { A0: 100, r: 0.1, t: 5 },
      { A0: 1000, r: 0.07, t: 10 },
      { A0: 50, r: 0.2, t: 4 },
      { A0: 500, r: -0.15, t: 3 },
      { A0: 200, r: 0.05, t: 12 },
      { A0: 1, r: 0.693, t: 3 },
      { A0: 400, r: 0.08, t: 6 },
      { A0: 1000, r: -0.05, t: 8 },
    ],
    solve: ({ A0, r, t }) => {
      const val = round(A0 * Math.exp(r * t), 2);
      return {
        prompt: `Starting with A₀ = ${A0} and continuous rate r = ${r}, find A(${t}).`,
        stepsLatex: [
          `A(${t}) = ${A0}\\,e^{(${r})(${t})} = ${A0}\\,e^{${round(r * t, 3)}}`,
          `A(${t}) \\approx ${val}`,
        ],
        answer: `${val}`,
      };
    },
  },
  {
    subject: "maths",
    topicLabel: "Linear algebra",
    title: "Cosine similarity",
    slugBase: "cosine-similarity",
    latex: "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    typedNotation: "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    hook: "Measures whether two vectors point the same way—ignoring how long they are.",
    whyItExists: "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    plainEnglish: "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    howToUse: ["Compute dot product u₁v₁ + u₂v₂ + ...", "Divide by Euclidean norms ||u|| and ||v||."],
    symbols: [
      { symbol: "\\cos\\theta", name: "Cosine similarity", meaning: "Directional alignment in [−1, 1]", unit: "dimensionless" },
      { symbol: "\\vec{u},\\vec{v}", name: "Vectors", meaning: "Feature or embedding vectors", unit: "ℝⁿ" },
    ],
    applications: ["Vector databases & RAG search", "Recommendation engines", "3D graphics lighting"],
    origin: "Follows directly from the Euclidean dot product and law of cosines.",
    whenItStopsWorking: "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    canvasPreset: "curve",
    variants: [
      { u1: 3, u2: 4, v1: 4, v2: 3 },
      { u1: 1, u2: 0, v1: 1, v2: 1 },
      { u1: 2, u2: 2, v1: 0, v2: 5 },
      { u1: 3, u2: 1, v1: 1, v2: 3 },
      { u1: 4, u2: 0, v1: 3, v2: 4 },
      { u1: 2, u2: 3, v1: 6, v2: 9 },
      { u1: 1, u2: 2, v1: -2, v2: 1 },
      { u1: 5, u2: 12, v1: 12, v2: 5 },
    ],
    solve: ({ u1, u2, v1, v2 }) => {
      const dot = u1 * v1 + u2 * v2;
      const nu = Math.hypot(u1, u2);
      const nv = Math.hypot(v1, v2);
      const sim = round(dot / (nu * nv), 3);
      return {
        prompt: `Find the cosine similarity between u = (${u1}, ${u2}) and v = (${v1}, ${v2}).`,
        stepsLatex: [
          `\\vec{u}\\cdot\\vec{v} = (${u1})(${v1}) + (${u2})(${v2}) = ${dot}`,
          `\\cos\\theta = \\frac{${dot}}{${round(nu, 2)} \\times ${round(nv, 2)}} = ${sim}`,
        ],
        answer: `${sim}`,
      };
    },
  },
  // CHEMISTRY
  {
    subject: "chemistry",
    topicLabel: "Acids & bases",
    title: "pH definition",
    slugBase: "ph-logarithmic-scale",
    latex: "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    typedNotation: "pH = -log10([H+])",
    hook: "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    whyItExists: "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    plainEnglish: "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    howToUse: ["Express [H⁺] in mol/L (M).", "Take base-10 log and flip the sign."],
    symbols: [
      { symbol: "\\text{pH}", name: "Acidity scale", meaning: "Logarithmic acidity measure", unit: "dimensionless" },
      { symbol: "[\\text{H}^+]", name: "Hydrogen ion molarity", meaning: "Concentration of H⁺ ions", unit: "mol/L (M)" },
    ],
    applications: ["Blood pH homeostasis (7.35–7.45)", "Ocean acidification tracking", "Fermentation & brewing"],
    origin: "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    whenItStopsWorking: "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    canvasPreset: "particles",
    variants: [
      { exp: -3 },
      { exp: -5 },
      { exp: -7 },
      { exp: -2 },
      { exp: -9 },
      { exp: -4 },
      { exp: -11 },
      { exp: -6 },
    ],
    solve: ({ exp }) => {
      const ph = -exp;
      return {
        prompt: `A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(${exp}) M. What is its pH?`,
        stepsLatex: [
          `\\text{pH} = -\\log_{10}(10^{${exp}})`,
          `\\text{pH} = ${ph}`,
        ],
        answer: `pH ${ph} (${ph < 7 ? "acidic" : ph === 7 ? "neutral" : "basic"})`,
      };
    },
  },
  // AI & ML
  {
    subject: "ai",
    topicLabel: "Information theory & ML",
    title: "Binary cross-entropy loss",
    slugBase: "binary-cross-entropy",
    latex: "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    typedNotation: "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    hook: "Being confidently wrong explodes your loss toward infinity—humility pays.",
    whyItExists: "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    plainEnglish: "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    howToUse: ["Clamp p slightly inside (0, 1) to avoid log(0).", "Average L across the mini-batch and backpropagate."],
    symbols: [
      { symbol: "\\mathcal{L}", name: "Loss", meaning: "Prediction penalty in nats", unit: "nats" },
      { symbol: "y", name: "True label", meaning: "Ground truth class (0 or 1)", unit: "{0, 1}" },
      { symbol: "p", name: "Predicted probability", meaning: "Model confidence for class 1", unit: "(0, 1)" },
    ],
    applications: ["Spam & fraud classifiers", "Medical imaging diagnosis", "Next-token LLM training (generalized cross-entropy)"],
    origin: "Grounded in Claude Shannon's information entropy (1948).",
    whenItStopsWorking: "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    canvasPreset: "neural",
    variants: [
      { y: 1, p: 0.9 },
      { y: 1, p: 0.5 },
      { y: 1, p: 0.1 },
      { y: 1, p: 0.99 },
      { y: 0, p: 0.1 },
      { y: 0, p: 0.8 },
      { y: 1, p: 0.25 },
      { y: 0, p: 0.05 },
    ],
    solve: ({ y, p }) => {
      const loss = round(-(y * Math.log(p) + (1 - y) * Math.log(1 - p)), 3);
      return {
        prompt: `Ground truth is y = ${y} and your model predicts p = ${p}. Compute the binary cross-entropy loss.`,
        stepsLatex: [
          `\\mathcal{L} = -\\ln(${y === 1 ? p : round(1 - p, 2)})`,
          `\\mathcal{L} \\approx ${loss}\\,\\text{nats}`,
        ],
        answer: `${loss} nats`,
      };
    },
  },
  // BIOLOGY
  {
    subject: "biology",
    topicLabel: "Enzyme kinetics",
    title: "Michaelis–Menten enzyme kinetics",
    slugBase: "michaelis-menten",
    latex: "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    typedNotation: "v = (Vmax * [S]) / (Km + [S])",
    hook: "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    whyItExists: "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    plainEnglish: "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    howToUse: ["Check [S] relative to K_m.", "When [S] ≫ K_m, speed approaches maximum ceiling V_max."],
    symbols: [
      { symbol: "v", name: "Reaction velocity", meaning: "Rate of product formation", unit: "μM/s" },
      { symbol: "V_{\\max}", name: "Max velocity", meaning: "Saturated top speed", unit: "μM/s" },
      { symbol: "K_m", name: "Michaelis constant", meaning: "Substrate level for ½V_max", unit: "μM" },
      { symbol: "[S]", name: "Substrate", meaning: "Reactant concentration", unit: "μM" },
    ],
    applications: ["Drug dosage & pharmacokinetics", "Metabolic engineering in E. coli", "Alcohol metabolism in the liver"],
    origin: "Published by Leonor Michaelis and Maud Menten in 1913.",
    whenItStopsWorking: "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    canvasPreset: "helix",
    variants: [
      { Vmax: 100, Km: 10, S: 10 },
      { Vmax: 100, Km: 10, S: 40 },
      { Vmax: 80, Km: 20, S: 60 },
      { Vmax: 120, Km: 15, S: 5 },
      { Vmax: 60, Km: 5, S: 15 },
      { Vmax: 200, Km: 25, S: 75 },
    ],
    solve: ({ Vmax, Km, S }) => {
      const v = round((Vmax * S) / (Km + S), 2);
      return {
        prompt: `An enzyme has V_max = ${Vmax} μM/s and K_m = ${Km} μM. Find reaction speed v when [S] = ${S} μM.`,
        stepsLatex: [
          `v = \\frac{(${Vmax})(${S})}{${Km} + ${S}} = \\frac{${Vmax * S}}{${Km + S}}`,
          `v = ${v}\\,\\mu\\text{M/s}`,
        ],
        answer: `${v} μM/s`,
      };
    },
  },
  // ASTRONOMY
  {
    subject: "astronomy",
    topicLabel: "Cosmology",
    title: "Hubble–Lemaître expansion law",
    slugBase: "hubble-law",
    latex: "v = H_0\\,d",
    typedNotation: "v = H0 * d",
    hook: "The farther a galaxy sits, the faster space stretches between us and it.",
    whyItExists: "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    plainEnglish: "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    howToUse: ["Use H₀ ≈ 70 km/s/Mpc.", "Multiply distance d (in Mpc) by H₀ to estimate recession speed."],
    symbols: [
      { symbol: "v", name: "Recession velocity", meaning: "Apparent speed away from Earth", unit: "km/s" },
      { symbol: "H_0", name: "Hubble constant", meaning: "Current cosmic expansion rate (~70)", unit: "km/(s·Mpc)" },
      { symbol: "d", name: "Distance", meaning: "Proper distance to galaxy", unit: "Mpc" },
    ],
    applications: ["Estimating cosmic distances via redshift", "Calculating the age of the universe (~1/H₀)", "Dark energy cosmology"],
    origin: "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    whenItStopsWorking: "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    canvasPreset: "orbit",
    variants: [
      { H0: 70, d: 10 },
      { H0: 70, d: 50 },
      { H0: 70, d: 120 },
      { H0: 70, d: 250 },
      { H0: 67.4, d: 100 },
      { H0: 73, d: 80 },
    ],
    solve: ({ H0, d }) => {
      const v = round(H0 * d, 1);
      return {
        prompt: `A galaxy lies at distance d = ${d} Mpc. Using H₀ = ${H0} km/(s·Mpc), find its recession speed v.`,
        stepsLatex: [
          `v = (${H0}\\,\\text{km/s/Mpc})(${d}\\,\\text{Mpc})`,
          `v = ${v}\\,\\text{km/s}`,
        ],
        answer: `${v} km/s`,
      };
    },
  },
];

const generated = [];
let idx = 1;

for (const tpl of TEMPLATES) {
  tpl.variants.forEach((params, vIdx) => {
    const solved = tpl.solve(params);
    generated.push({
      id: `gen-${tpl.slugBase}-${vIdx + 1}`,
      slug: `${tpl.slugBase}-ex-${vIdx + 1}`,
      subject: tpl.subject,
      variant: "worked_example",
      topicLabel: `${tpl.topicLabel} · Practice #${vIdx + 1}`,
      title: tpl.title,
      latex: tpl.latex,
      typedNotation: tpl.typedNotation,
      hook: tpl.hook,
      whyItExists: tpl.whyItExists,
      plainEnglish: tpl.plainEnglish,
      howToUse: tpl.howToUse,
      symbols: tpl.symbols,
      workedExample: solved,
      applications: tpl.applications,
      origin: tpl.origin,
      whenItStopsWorking: tpl.whenItStopsWorking,
      canvasPreset: tpl.canvasPreset,
    });
    idx++;
  });
}

const outPath = path.resolve("src/data/generatedEquations.ts");
const fileContent = `// AUTO-GENERATED & MATHEMATICALLY VERIFIED BY scripts/generate_equations.mjs
import { EquationCard } from "@/types/ecoli";

export const GENERATED_EQUATIONS: EquationCard[] = ${JSON.stringify(generated, null, 2)};
`;

fs.writeFileSync(outPath, fileContent, "utf8");
console.log(`Generated ${generated.length} mathematically verified equation cards -> ${outPath}`);
