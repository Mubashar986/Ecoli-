import fs from "node:fs/promises";
import path from "node:path";

const SKILLS_DIR = path.resolve(process.cwd(), "skills");
const SYSTEM_PROMPT_PATH = path.join(SKILLS_DIR, "mastery-system.md");

export const AVAILABLE_SKILLS = [
  {
    name: "3d-world-craft",
    description:
      "Museum-grade procedural Three.js 3D & AR scene engineering: 3-point lighting, Tube/Lathe/Torus/Extrude geometry, CPK/EM PBR materials, named clickable meshes, live PARAMS sliders, co-generated Play Pills, Hotspots, and Discovery Challenges.",
  },
  {
    name: "2d-sim-craft",
    description:
      "Interactive 2D Canvas/SVG + Web Audio explorable explanations with preset Play Pills and 60fps numeric readouts.",
  },
  {
    name: "diagram-craft",
    description:
      "Clean, bug-free Mermaid conceptual flowcharts, causal maps, and state diagrams.",
  },
] as const;

export type ProgressiveSkillName = (typeof AVAILABLE_SKILLS)[number]["name"];

const VALID_SKILL_NAMES = new Set<string>(AVAILABLE_SKILLS.map((s) => s.name));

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
