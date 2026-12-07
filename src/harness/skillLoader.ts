import fs from "node:fs/promises";
import path from "node:path";
import { ActiveScreenState } from "@/types/tutor";

const SKILLS_DIR = path.resolve(process.cwd(), "skills");
const SYSTEM_PROMPT_PATH = path.join(SKILLS_DIR, "mastery-system.md");

export const AVAILABLE_SKILLS = [
  {
    name: "3d-world-craft",
    label: "3D World Engine",
    description:
      "Core universal 3D & AR engineering: Ecoli3D mood/lighting/stage/PBR/particle helpers, named clickable meshes for 3D callout pins, live PARAMS sliders, Play Pills, and Discovery Challenges.",
  },
  {
    name: "3d-physics-craft",
    label: "Physics 3D craft",
    description:
      "Physics 3D craft: mechanics, pendulums, springs, optics/lenses/prisms, waves, electromagnetism, thermodynamics, live 3D force/velocity/field vectors and kinematics.",
  },
  {
    name: "3d-chemistry-craft",
    label: "Chemistry 3D craft",
    description:
      "Chemistry 3D craft: CPK molecules, exact VSEPR bond angles (104.5°, 109.5°, 120°), translucent lone-pair clouds, orbitals, hydrogen bonds, crystal lattices, thermal vibration.",
  },
  {
    name: "3d-biology-craft",
    label: "Biology 3D craft",
    description:
      "Biology 3D craft: organic translucent cells, DNA double helix, transcription/translation, organelles, enzymes, neurons, physiology, ATP/blood flow particles.",
  },
  {
    name: "3d-maths-craft",
    label: "Mathematics 3D craft",
    description:
      "Mathematics 3D craft: parametric 3D surfaces z=f(x,y), height-mapped vertex colors, tangent planes & gradients, conic sections, solids of revolution, 3D linear algebra transforms.",
  },
  {
    name: "3d-astronomy-craft",
    label: "Astronomy 3D craft",
    description:
      "Astronomy 3D craft: deep cosmic starfields, Keplerian elliptical orbits, spacetime curvature gravity wells, eclipses, planetary rings, black hole accretion disks.",
  },
  {
    name: "3d-ai-craft",
    label: "AI & Computing 3D craft",
    description:
      "AI & Computing 3D craft: 3D neural networks with pulsing activation packets, Transformer Q·K·V self-attention beams, 3D gradient descent loss landscapes.",
  },
  {
    name: "3d-engineering-craft",
    label: "Engineering 3D craft",
    description:
      "Engineering & Electronics 3D craft: closed-loop Ohm's Law DC circuits with flowing electrons, motors, 4-stroke engines, gears, trusses, and thermal overload states.",
  },
  {
    name: "2d-sim-craft",
    label: "2D Simulation craft",
    description:
      "Interactive 2D Canvas/SVG + Web Audio explorable explanations with preset Play Pills and 60fps numeric readouts.",
  },
  {
    name: "diagram-craft",
    label: "Diagram craft",
    description:
      "Clean, bug-free Mermaid conceptual flowcharts, causal maps, and state diagrams.",
  },
] as const;

export type ProgressiveSkillName = (typeof AVAILABLE_SKILLS)[number]["name"];
export type Domain3dSkillName =
  | "3d-physics-craft"
  | "3d-chemistry-craft"
  | "3d-biology-craft"
  | "3d-maths-craft"
  | "3d-astronomy-craft"
  | "3d-ai-craft"
  | "3d-engineering-craft";

const VALID_SKILL_NAMES = new Set<string>(AVAILABLE_SKILLS.map((s) => s.name));

const DOMAIN_PATTERNS: Array<{ skill: Domain3dSkillName; regex: RegExp }> = [
  {
    skill: "3d-physics-craft",
    regex:
      /\b(pendulum|force|newton|gravity|friction|torque|pulley|spring|harmonic|wave|double.?slit|interference|prism|lens|refraction|snell|optics|laser|magnet|solenoid|faraday|induction|thermodynamics|carnot|kinetic|gas|pressure|entropy|projectile|velocity|acceleration|momentum|doppler|قوت|نیوٹن|کشش|مقناطیس|موج|روشنی|لینز|حرارت|دباؤ|बल|गुरुत्वाकर्षण|प्रकाश|तरंग|चुंबक)\b/i,
  },
  {
    skill: "3d-chemistry-craft",
    regex:
      /\b(molecule|water|h2o|co2|methane|ch4|ammonia|nh3|benzene|glucose|caffeine|ethanol|atom|orbital|electron|proton|neutron|vsepr|bond|covalent|ionic|hydrogen bond|crystal|diamond|graphite|nacl|lattice|acid|base|ph|reaction|catalyst|polymer|isomer|hybridization|sp3|sp2|alkane|ketone|aldehyde|مالیکیول|ایٹم|پانی|بانڈ|کیمسٹری|الیکٹران|کرسٹل|अणु|परमाणु|रासायनिक|बंध|रसायन)\b/i,
  },
  {
    skill: "3d-biology-craft",
    regex:
      /\b(cell|dna|rna|mrna|protein|transcription|translation|ribosome|polymerase|mitochondria|chloroplast|photosynthesis|neuron|axon|synapse|heart|lung|blood|enzyme|membrane|nucleus|organelle|bacteria|virus|mitosis|meiosis|osmosis|gene|chromosome|atp|خلیہ|ڈی این اے|پروٹین|دل|خون|دماغ|نیورون|خليو|پروٽين|कोशिका|प्रोटीन|हृदय|प्रकाशसंश्लेषण)\b/i,
  },
  {
    skill: "3d-maths-craft",
    regex:
      /\b(parabola|paraboloid|saddle|hyperbola|ellipse|conic|matrix|eigen|vector|cross product|dot product|derivative|gradient|integral|riemann|calculus|surface|tangent|fourier|sine|cosine|polynomial|quadratic|geometry|cone|sphere|torus|determinant|shear|ریاضی|ویکٹر|میٹرکس|مساوات|گراف|गणित|सदिश|अवकलन|समाकलन)\b/i,
  },
  {
    skill: "3d-astronomy-craft",
    regex:
      /\b(planet|orbit|kepler|solar system|sun|moon|earth|mars|saturn|black hole|accretion|spacetime|relativity|eclipse|umbra|star|galaxy|nebula|comet|asteroid|satellite|escape velocity|gravity well|سیارہ|مدار|سورج|چاند|زمین|بلیک ہول|کہکشاں|ग्रह|कक्षा|सूर्य|चंद्रमा|ब्लैक होल)\b/i,
  },
  {
    skill: "3d-ai-craft",
    regex:
      /\b(neural|transformer|attention|qkv|softmax|gradient descent|loss landscape|backprop|perceptron|cnn|convolution|embedding|token|llm|diffusion|machine learning|deep learning|ai model|relu|sigmoid|نیورل|ٹرانسفارمر|مصنوعی ذہانت)\b/i,
  },
  {
    skill: "3d-engineering-craft",
    regex:
      /\b(circuit|resistor|capacitor|inductor|battery|voltage|current|ohm|bulb|led|motor|generator|engine|piston|crankshaft|4-stroke|turbine|gear|bridge|truss|transistor|diode|amplifier|transformer coil|سرکٹ|بیٹری|موٹر|انجن|گیئر|برق|परिपथ|बैटरी|मोटर|इंजन)\b/i,
  },
];

/**
 * 3-Tier Hybrid Domain Router (Tier 1: activeScreen context, Tier 2: multilingual concept scoring).
 * Returns 1 domain skill (or 2 max for strong cross-disciplinary queries).
 */
export function route3dDomainSkills(
  message: string,
  activeTopic?: string | null,
  activeScreen?: ActiveScreenState
): Domain3dSkillName[] {
  const scores = new Map<Domain3dSkillName, number>();
  const bump = (skill: Domain3dSkillName, pts: number) => {
    scores.set(skill, (scores.get(skill) || 0) + pts);
  };

  // Tier 1: Active screen context (0ms, high-confidence signal)
  const screenBlob = [
    activeScreen?.route || "",
    activeScreen?.activeEquationTitle || "",
    activeScreen?.studioExpr || "",
    activeScreen?.live3dTelemetry?.title || "",
  ]
    .join(" ")
    .toLowerCase();

  for (const { skill, regex } of DOMAIN_PATTERNS) {
    if (screenBlob && regex.test(screenBlob)) {
      bump(skill, 2);
    }
  }

  // Tier 2: Multilingual message + active topic concept scoring
  const combined = `${message} ${activeTopic || ""}`;
  for (const { skill, regex } of DOMAIN_PATTERNS) {
    const globalRegex = new RegExp(regex.source, "gi");
    const matches = combined.match(globalRegex);
    if (matches && matches.length > 0) {
      bump(skill, Math.min(6, matches.length * 2));
    }
  }

  const ranked = [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) return ["3d-physics-craft"];
  if (ranked.length >= 2 && ranked[1][1] >= 2 && ranked[1][1] >= ranked[0][1] - 2) {
    return [ranked[0][0], ranked[1][0]];
  }
  return [ranked[0][0]];
}

export function getSkillLabel(name: string): string {
  return AVAILABLE_SKILLS.find((s) => s.name === name)?.label || name;
}

let cachedSystemPrompt: string | null = null;
const cachedSkills = new Map<string, string>();

export async function readMainMasteryPrompt(): Promise<string> {
  if (cachedSystemPrompt) return cachedSystemPrompt;
  try {
    cachedSystemPrompt = await fs.readFile(SYSTEM_PROMPT_PATH, "utf8");
    return cachedSystemPrompt;
  } catch {
    return "You are Ecoli, a first-principles Socratic tutor. Never start with a dry definition.";
  }
}

export async function readProgressiveSkill(name: string): Promise<string | null> {
  const clean = String(name || "").trim();
  if (!VALID_SKILL_NAMES.has(clean)) return null;
  if (cachedSkills.has(clean)) return cachedSkills.get(clean)!;
  try {
    const filePath = path.join(SKILLS_DIR, clean, "SKILL.md");
    const content = await fs.readFile(filePath, "utf8");
    cachedSkills.set(clean, content);
    return content;
  } catch {
    return null;
  }
}
