// Pure client-safe TypeScript interfaces — ZERO prompts, ZERO server secrets.

export type TutorWidget =
  | {
      type: "calibration_gate";
      concept: string;
      tierLabel: string;
      question: string;
    }
  | {
      type: "prediction_commit";
      phaseLabel: string;
      conflictPrompt: string;
      hint: string;
    }
  | {
      type: "inline_mcq";
      eyebrow: string;
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      conflictNote?: string;
    }
  | {
      type: "interactive_sim";
      title: string;
      caption: string;
      simId:
        | "motion_road"
        | "velocity_graph"
        | "projectile_arc"
        | "quadratic_parabola"
        | "water_molecule"
        | "sigmoid_neuron"
        | "attention_weights"
        | "custom_plotter";
      customExpr?: string;
      sliders?: Array<{
        key: string;
        label: string;
        min: number;
        max: number;
        step: number;
        defaultValue: number;
        unit?: string;
      }>;
    }
  | {
      type: "concept_diagram";
      title: string;
      nodes: Array<{ id: string; label: string; sub?: string; highlight?: boolean }>;
      edges: Array<{ from: string; to: string; label?: string }>;
    }
  | {
      type: "visual_illustration";
      title: string;
      caption: string;
      scene:
        | "gravity_apples"
        | "attention_spotlight"
        | "water_magnet"
        | "bacteria_growth"
        | "wave_ripple";
      imageUrl?: string;
    }
  | {
      type: "recovery_protocol";
      normalizeText: string;
      originPain: string;
      tinyStepPrompt: string;
    }
  | {
      type: "live_artifact";
      title: string;
      caption?: string;
      html: string;
    }
  | {
      type: "mermaid_diagram";
      title: string;
      chart: string;
      caption?: string;
    }
  | {
      type: "three_live_scene";
      title: string;
      script: string;
      caption?: string;
      sliders?: Array<{
        name: string;
        label: string;
        min: number;
        max: number;
        step?: number;
        value: number;
        unit?: string;
      }>;
      hotspots?: Array<{
        meshName: string;
        label: string;
        summary: string;
      }>;
      playPills?: Array<{
        label: string;
        params?: Record<string, number>;
        xray?: boolean;
        explode?: boolean;
      }>;
      playChallenge?: string;
      fixGoal?: {
        label: string;
        param: string;
        targetMin: number;
        targetMax: number;
        brokenValue: number;
        xpReward?: number;
      };
      scalePortals?: Array<{
        scale: "Macro" | "Micro" | "Quantum";
        label: string;
        params?: Record<string, number>;
        xray?: boolean;
        explode?: boolean;
      }>;
    };

export interface AppAction {
  label: string;
  href: string;
  kind: "studio" | "voyage" | "equation" | "challenge" | "sky";
}

export type FrontendCommand =
  | { type: "navigate"; href: string; reason: string }
  | { type: "set_studio_expr"; expr: string; reason: string }
  | { type: "set_studio_params"; params: Record<string, number>; reason: string };

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imageDataUrl?: string;
  formulaLatex?: string;
  widgets?: TutorWidget[];
  appActions?: AppAction[];
  followUps?: string[];
  frontendCommands?: FrontendCommand[];
  error?: boolean;
  retryPrompt?: string;
  createdAt?: string;
}

export interface TutorSessionSummary {
  sessionId: string;
  title: string;
  activeTopic: string | null;
  updatedAt: string;
  messageCount: number;
}

export interface Saved3DWorld {
  id: string;
  title: string;
  caption?: string;
  script: string;
  sliders?: Array<{
    name: string;
    label: string;
    min: number;
    max: number;
    step?: number;
    value: number;
    unit?: string;
  }>;
  playPills?: Array<{
    label: string;
    params?: Record<string, number>;
    xray?: boolean;
    explode?: boolean;
  }>;
  hotspots?: Array<{
    meshName: string;
    label: string;
    summary: string;
  }>;
  playChallenge?: string;
  fixGoal?: {
    label: string;
    param: string;
    targetMin: number;
    targetMax: number;
    brokenValue: number;
    xpReward?: number;
  };
  scalePortals?: Array<{
    scale: "Macro" | "Micro" | "Quantum";
    label: string;
    params?: Record<string, number>;
    xray?: boolean;
    explode?: boolean;
  }>;
  createdAt?: string;
}

export interface ActiveScreenState {
  route: string;
  activeEquationTitle?: string;
  activeEquationLatex?: string;
  studioExpr?: string;
  studioParams?: Record<string, number>;
  voyageSubject?: string;
  voyageLessonTitle?: string;
  live3dTelemetry?: {
    title: string;
    activePill?: string;
    params?: Record<string, number>;
    xray?: boolean;
    explode?: boolean;
    slicePct?: number;
    lastClickedMesh?: string;
  };
}
