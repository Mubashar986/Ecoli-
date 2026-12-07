export type SubjectId =
  | "physics"
  | "maths"
  | "chemistry"
  | "biology"
  | "astronomy"
  | "ai";

export type VoyageSubjectId = "physics" | "maths" | "chemistry" | "ai";

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  color: string;
  bgTint: string;
  borderTint: string;
  glowRgba: string;
  totalCountLabel: string;
  tagline: string;
}

export interface EquationSymbol {
  symbol: string; // LaTeX
  name: string;
  meaning: string;
  unit?: string;
}

export interface EquationCard {
  id: string;
  slug: string;
  subject: SubjectId;
  variant: "equation" | "worked_example";
  topicLabel: string;
  title: string;
  latex: string;
  typedNotation: string;
  hook: string;
  whyItExists: string;
  plainEnglish: string;
  howToUse: string[];
  symbols: EquationSymbol[];
  workedExample: {
    prompt: string;
    stepsLatex: string[];
    answer: string;
  };
  applications: string[];
  origin: string;
  whenItStopsWorking: string;
  canvasPreset: "waves" | "helix" | "orbit" | "neural" | "curve" | "particles";
  interactiveSim?: {
    simType: "projectile" | "wave" | "sigmoid" | "gravity" | "compound" | "ideal_gas";
    label: string;
  };
}

export interface SliderSpec {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
}

export type LessonStep =
  | {
      id: string;
      type: "learn";
      eyebrow: string;
      title: string;
      bullets: string[];
      simId:
        | "motion_road"
        | "velocity_graph"
        | "projectile_arc"
        | "quadratic_parabola"
        | "water_molecule"
        | "sigmoid_neuron"
        | "attention_weights";
      draggableHint?: string;
      formulaLatex?: string;
    }
  | {
      id: string;
      type: "try_it";
      eyebrow: string;
      title: string;
      prompt: string;
      simId:
        | "motion_road"
        | "velocity_graph"
        | "projectile_arc"
        | "quadratic_parabola"
        | "water_molecule"
        | "sigmoid_neuron"
        | "attention_weights";
      sliders: SliderSpec[];
      liveFormulaTemplate?: string;
    }
  | {
      id: string;
      type: "mcq_text";
      eyebrow: "QUICK CHECK" | "PREDICT";
      prompt: string;
      promptLatex?: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      id: string;
      type: "mcq_svg";
      eyebrow: "PREDICT" | "QUICK CHECK";
      prompt: string;
      graphOptions: Array<{
        id: string;
        preset: "flat" | "linear_up" | "linear_down" | "accel_up" | "parabola_down" | "sigmoid_steep" | "sigmoid_flat" | "relu";
      }>;
      correctIndex: number;
      explanation: string;
    };

export interface VoyageLesson {
  id: string;
  unitId: string;
  order: number;
  title: string;
  durationMins: number;
  xpReward: number;
  steps: LessonStep[];
}

export interface VoyageUnit {
  id: string;
  worldId: string;
  slug: string;
  order: number;
  title: string;
  summary: string;
  heroLatex: string;
  lessons: VoyageLesson[];
  starPos: { x: number; y: number }; // 0..100 inside world constellation
}

export interface VoyageWorld {
  id: string;
  subject: VoyageSubjectId;
  slug: string;
  number: number;
  title: string;
  summary: string;
  accentColor: string;
  units: VoyageUnit[];
}

export interface UserState {
  seenEquationIds: string[];
  likedEquationIds: string[];
  savedEquationIds: string[];
  completedLessonIds: string[];
  completedUnitIds: string[];
  xp: number;
  streak: number;
  bestStreak: number;
  recentLessons: Array<{
    lessonId: string;
    title: string;
    scorePct: number;
    xpEarned: number;
    completedAt: string;
  }>;
  dismissedCoachmark: boolean;
}
