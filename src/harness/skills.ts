export type HarnessSkillId =
  | "calibration"
  | "prediction_conflict"
  | "first_principles_sim"
  | "emotional_recovery"
  | "retrieval_transfer";

export type InternalDepth =
  | "early_childhood"
  | "elementary"
  | "secondary"
  | "university"
  | "frontier";

interface SkillModule {
  id: HarnessSkillId;
  summary: string;
  directive: string;
}

// Progressive Disclosure Registry:
// Only the 1-2 skill modules needed for the current phase are loaded into context.
export const SKILL_REGISTRY: Record<HarnessSkillId, SkillModule> = {
  calibration: {
    id: "calibration",
    summary: "Run Pre-Phase 0 calibration without lecturing.",
    directive:
      "Never start with a definition. Acknowledge the topic with one curiosity hook, emit a calibration_gate widget (0-3), and wait for the learner's response.",
  },
  prediction_conflict: {
    id: "prediction_conflict",
    summary: "Force Learner Prediction Commit before revealing cognitive conflict.",
    directive:
      "Ask the learner to commit a 1-sentence prediction via prediction_commit before revealing why naive intuition breaks. Only shatter the misconception after they commit.",
  },
  first_principles_sim: {
    id: "first_principles_sim",
    summary: "Ground explanation in first principles + interactive visual widget.",
    directive:
      "Explain from first principles in 2-4 crisp sentences calibrated to the learner's silent internal depth. Attach a grounded interactive_sim, concept_diagram, or inline_mcq widget.",
  },
  emotional_recovery: {
    id: "emotional_recovery",
    summary: "Normalize struggle, zoom out to origin pain, shrink task.",
    directive:
      "Learner showed frustration or stuckness. Immediately emit recovery_protocol: normalize the struggle, zoom out to why the idea exists, shrink to one tiny winnable interactive step.",
  },
  retrieval_transfer: {
    id: "retrieval_transfer",
    summary: "Closed-book recall pulse and cross-domain transfer test.",
    directive:
      "Test durable mastery by asking the learner to apply the principle to a completely different domain via inline_mcq or open transfer question.",
  },
};

export function loadSkillsForTurn(skillIds: HarnessSkillId[]): string {
  return skillIds
    .map((id) => `[SKILL:${id}] ${SKILL_REGISTRY[id].directive}`)
    .join("\n");
}

export function getSilentDepthDirective(depth: InternalDepth): string {
  switch (depth) {
    case "early_childhood":
      return "Speak warmly in 1-2 simple playful sentences using toys, animals, or everyday objects. Zero formulas or jargon. Use a friendly illustration or 2-option tap game. NEVER mention their age or level.";
    case "elementary":
      return "Use vivid real-world experiments, concrete everyday analogies, draggable visual toys, and 3-option checks. NEVER label the user's level.";
    case "secondary":
      return "Balance strong physical/visual intuition with clean KaTeX formulas, interactive sliders, and 4-option checks exposing common traps. NEVER label the user's level.";
    case "university":
      return "Use first-principles derivations, interactive f(x)/f'(x) plots, edge cases, and explicit domain limits ('when it stops working'). NEVER label the user's level.";
    case "frontier":
      return "Operate at deep research rigor: counterexamples, boundary failures, formal mathematical structure, and cross-domain transfer tests. NEVER label the user's level.";
  }
}
