import { VoyageWorld, VoyageSubjectId } from "@/types/ecoli";

export const VOYAGE_WORLDS: VoyageWorld[] = [
  // ================= PHYSICS =================
  {
    id: "world-phy-1",
    subject: "physics",
    slug: "motion",
    number: 1,
    title: "Motion",
    summary: "Where things are and how they move: position, velocity, projectiles.",
    accentColor: "#38bdf8",
    units: [
      {
        id: "unit-phy-pos-vel",
        worldId: "world-phy-1",
        slug: "position-and-velocity",
        order: 1,
        title: "Position and velocity",
        summary: "Pin down where an object sits on a line and how fast it moves.",
        heroLatex: "v = \\frac{\\Delta x}{\\Delta t}",
        starPos: { x: 18, y: 52 },
        lessons: [
          {
            id: "les-phy-1-1",
            unitId: "unit-phy-pos-vel",
            order: 1,
            title: "Where am I?",
            durationMins: 6,
            xpReward: 25,
            steps: [
              {
                id: "s1",
                type: "learn",
                eyebrow: "LEARN · POSITION AND VELOCITY",
                title: "A number line turns space into math",
                bullets: [
                  "Pick an origin (x = 0) anywhere you like—a signpost, a bench, or a launchpad.",
                  "Right of the origin is positive; left of the origin is negative.",
                  "The sign only tells you which side you are on.",
                ],
                simId: "motion_road",
                formulaLatex: "\\Delta x = x_{\\text{end}} - x_{\\text{start}}",
              },
              {
                id: "s2",
                type: "try_it",
                eyebrow: "TRY IT · POSITION AND VELOCITY",
                title: "Drag yourself along the road",
                prompt: "Move the position slider to see how displacement Δx changes relative to the origin.",
                simId: "motion_road",
                sliders: [
                  { key: "pos", label: "Position x", min: -6, max: 6, step: 0.5, defaultValue: -4, unit: "m" },
                ],
              },
              {
                id: "s3",
                type: "mcq_text",
                eyebrow: "QUICK CHECK",
                prompt: "A car starts at x = 2 m and ends at x = 8 m. What is its displacement?",
                promptLatex: "\\Delta x = x_{\\text{end}} - x_{\\text{start}}",
                options: ["10 m", "−6 m", "6 m", "16 m"],
                correctIndex: 2,
                explanation:
                  "Displacement is end minus start: 8 − 2 = 6 m. Adding gives 10 m (a classic trap), and −6 m subtracts in the wrong order.",
              },
              {
                id: "s4",
                type: "mcq_svg",
                eyebrow: "PREDICT",
                prompt: "Which position–time graph shows a car that is standing still?",
                graphOptions: [
                  { id: "g1", preset: "accel_up" },
                  { id: "g2", preset: "linear_up" },
                  { id: "g3", preset: "linear_down" },
                  { id: "g4", preset: "flat" },
                ],
                correctIndex: 3,
                explanation:
                  "A flat horizontal line means position x stays constant as time t ticks forward—velocity is zero.",
              },
            ],
          },
          {
            id: "les-phy-1-2",
            unitId: "unit-phy-pos-vel",
            order: 2,
            title: "How fast?",
            durationMins: 7,
            xpReward: 30,
            steps: [
              {
                id: "v1",
                type: "learn",
                eyebrow: "LEARN · VELOCITY",
                title: "Velocity is the slope of position over time",
                bullets: [
                  "Steeper line = faster motion.",
                  "Downward slope = moving back toward negative x.",
                  "Constant velocity draws a perfectly straight line.",
                ],
                simId: "velocity_graph",
                formulaLatex: "x(t) = x_0 + v\\,t",
              },
              {
                id: "v2",
                type: "try_it",
                eyebrow: "TRY IT · VELOCITY",
                title: "Tune starting position and velocity",
                prompt: "Change both sliders and watch the slope and live equation update together.",
                simId: "velocity_graph",
                sliders: [
                  { key: "x0", label: "Start x₀", min: -4, max: 4, step: 0.5, defaultValue: 0, unit: "m" },
                  { key: "v", label: "Velocity v", min: -3, max: 4, step: 0.5, defaultValue: 2, unit: "m/s" },
                ],
              },
              {
                id: "v3",
                type: "mcq_text",
                eyebrow: "QUICK CHECK",
                prompt: "You move at v = −3 m/s for 4 seconds starting from x₀ = 10 m. Where do you end up?",
                options: ["22 m", "−2 m", "7 m", "−12 m"],
                correctIndex: 1,
                explanation: "x(4) = 10 + (−3)(4) = 10 − 12 = −2 m. You crossed past the origin!",
              },
            ],
          },
        ],
      },
      {
        id: "unit-phy-projectiles",
        worldId: "world-phy-1",
        slug: "projectiles",
        order: 2,
        title: "Projectiles",
        summary: "Launch angles, parabolic arcs, and why 45° flies farthest.",
        heroLatex: "R = \\frac{v_0^2 \\sin(2\\theta)}{g}",
        starPos: { x: 48, y: 28 },
        lessons: [
          {
            id: "les-phy-2-1",
            unitId: "unit-phy-projectiles",
            order: 1,
            title: "The arc of gravity",
            durationMins: 7,
            xpReward: 35,
            steps: [
              {
                id: "p1",
                type: "learn",
                eyebrow: "LEARN · PROJECTILES",
                title: "Horizontal and vertical motion don't interfere",
                bullets: [
                  "Sideways speed stays constant (ignoring air drag).",
                  "Gravity only pulls straight down at g = 9.8 m/s².",
                  "Combined together, every thrown object traces a parabola.",
                ],
                simId: "projectile_arc",
                formulaLatex: "R = \\frac{v_0^2 \\sin(2\\theta)}{g}",
              },
              {
                id: "p2",
                type: "try_it",
                eyebrow: "TRY IT · PROJECTILES",
                title: "Find the farthest launch angle",
                prompt: "Sweep the launch angle θ and initial speed v₀ to maximize horizontal range R.",
                simId: "projectile_arc",
                sliders: [
                  { key: "angle", label: "Launch angle θ", min: 15, max: 80, step: 1, defaultValue: 45, unit: "°" },
                  { key: "speed", label: "Speed v₀", min: 10, max: 30, step: 1, defaultValue: 20, unit: "m/s" },
                ],
              },
              {
                id: "p3",
                type: "mcq_text",
                eyebrow: "PREDICT",
                prompt: "On flat ground with no air resistance, which launch angle maximizes range?",
                options: ["30°", "45°", "60°", "75°"],
                correctIndex: 1,
                explanation: "Because range is proportional to sin(2θ), it peaks when 2θ = 90°, which means θ = 45°.",
              },
            ],
          },
        ],
      },
      {
        id: "unit-phy-vectors",
        worldId: "world-phy-1",
        slug: "vectors",
        order: 3,
        title: "Vectors & frames",
        summary: "Magnitude, direction, and relative motion.",
        heroLatex: "\\vec{v}_{AC} = \\vec{v}_{AB} + \\vec{v}_{BC}",
        starPos: { x: 80, y: 58 },
        lessons: [],
      },
    ],
  },
  {
    id: "world-phy-2",
    subject: "physics",
    slug: "forces",
    number: 2,
    title: "Forces & Newton",
    summary: "Why things accelerate: Newton's laws, friction, springs, circular motion.",
    accentColor: "#60a5fa",
    units: [
      {
        id: "unit-phy-newton",
        worldId: "world-phy-2",
        slug: "newtons-laws",
        order: 1,
        title: "Newton's laws",
        summary: "Inertia, F = ma, and action–reaction pairs.",
        heroLatex: "\\vec{F} = m\\vec{a}",
        starPos: { x: 25, y: 40 },
        lessons: [],
      },
      {
        id: "unit-phy-friction",
        worldId: "world-phy-2",
        slug: "friction-and-drag",
        order: 2,
        title: "Friction & drag",
        summary: "Why moving objects slow down in the real world.",
        heroLatex: "f_k = \\mu_k N",
        starPos: { x: 68, y: 65 },
        lessons: [],
      },
    ],
  },

  // ================= MATHS =================
  {
    id: "world-math-1",
    subject: "maths",
    slug: "functions-and-curves",
    number: 1,
    title: "Functions & curves",
    summary: "See algebra bend space: slopes, parabolas, and roots.",
    accentColor: "#fbbf24",
    units: [
      {
        id: "unit-math-parabolas",
        worldId: "world-math-1",
        slug: "parabolas",
        order: 1,
        title: "Shaping parabolas",
        summary: "How a, b, and c stretch, flip, and shift a quadratic curve.",
        heroLatex: "y = ax^2 + bx + c",
        starPos: { x: 24, y: 56 },
        lessons: [
          {
            id: "les-math-1-1",
            unitId: "unit-math-parabolas",
            order: 1,
            title: "Bending a curve",
            durationMins: 6,
            xpReward: 25,
            steps: [
              {
                id: "m1",
                type: "learn",
                eyebrow: "LEARN · PARABOLAS",
                title: "Three knobs control every parabola",
                bullets: [
                  "The coefficient a controls curvature—flip its sign to invert the bowl.",
                  "The constant c lifts or drops the whole curve vertically.",
                  "Where the curve crosses y = 0 are the roots of the equation.",
                ],
                simId: "quadratic_parabola",
                formulaLatex: "y = ax^2 + c",
              },
              {
                id: "m2",
                type: "try_it",
                eyebrow: "TRY IT · PARABOLAS",
                title: "Flip and shift the parabola",
                prompt: "Drag a through zero into negative values and watch the parabola invert.",
                simId: "quadratic_parabola",
                sliders: [
                  { key: "a", label: "Curvature a", min: -2, max: 2, step: 0.25, defaultValue: 1 },
                  { key: "c", label: "Shift c", min: -3, max: 3, step: 0.5, defaultValue: -1 },
                ],
              },
              {
                id: "m3",
                type: "mcq_text",
                eyebrow: "QUICK CHECK",
                prompt: "For y = x² + 2, how many real roots (x-intercepts) exist?",
                options: ["0 real roots", "1 real root", "2 real roots", "Infinitely many"],
                correctIndex: 0,
                explanation: "Since x² ≥ 0 everywhere, x² + 2 is always at least 2—the parabola sits completely above the x-axis.",
              },
            ],
          },
        ],
      },
      {
        id: "unit-math-calculus",
        worldId: "world-math-1",
        slug: "derivatives",
        order: 2,
        title: "Instantaneous slope",
        summary: "Zooming in until any smooth curve looks like a straight line.",
        heroLatex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}",
        starPos: { x: 72, y: 34 },
        lessons: [],
      },
    ],
  },

  // ================= CHEMISTRY =================
  {
    id: "world-chem-1",
    subject: "chemistry",
    slug: "atoms-and-molecules",
    number: 1,
    title: "Atoms & molecules",
    summary: "Geometry of bonds, polarity, and why water bends at 104.5°.",
    accentColor: "#34d399",
    units: [
      {
        id: "unit-chem-water",
        worldId: "world-chem-1",
        slug: "water-geometry",
        order: 1,
        title: "Molecular geometry",
        summary: "Lone electron pairs push bonds into 3D shapes.",
        heroLatex: "\\angle(\\text{H-O-H}) = 104.5^\\circ",
        starPos: { x: 30, y: 48 },
        lessons: [
          {
            id: "les-chem-1-1",
            unitId: "unit-chem-water",
            order: 1,
            title: "A water molecule, turning",
            durationMins: 6,
            xpReward: 25,
            steps: [
              {
                id: "c1",
                type: "learn",
                eyebrow: "LEARN · MOLECULAR GEOMETRY",
                title: "Why water is bent, not straight",
                bullets: [
                  "Oxygen has two lone electron pairs that repel the hydrogen atoms downward.",
                  "That 104.5° bend makes water polar—one end slightly negative, one slightly positive.",
                  "Drag the molecule below to inspect it from different angles!",
                ],
                simId: "water_molecule",
                draggableHint: "Drag horizontally to rotate the H₂O molecule",
                formulaLatex: "\\mu = q \\cdot d",
              },
              {
                id: "c2",
                type: "try_it",
                eyebrow: "TRY IT · BOND ANGLE",
                title: "Test bond angle vs. polarity",
                prompt: "Slide the H–O–H bond angle toward 180° and see what happens to the net dipole moment.",
                simId: "water_molecule",
                sliders: [
                  { key: "bondAngle", label: "Bond angle", min: 90, max: 180, step: 1, defaultValue: 105, unit: "°" },
                ],
              },
              {
                id: "c3",
                type: "mcq_text",
                eyebrow: "QUICK CHECK",
                prompt: "If water were completely linear (180° like CO₂), what would its net dipole moment be?",
                options: ["Zero (nonpolar)", "Doubled", "Unchanged", "Infinite"],
                correctIndex: 0,
                explanation: "At 180°, the two equal O–H bond dipoles point in exact opposite directions and cancel to zero.",
              },
            ],
          },
        ],
      },
      {
        id: "unit-chem-gases",
        worldId: "world-chem-1",
        slug: "ideal-gases",
        order: 2,
        title: "Pressure & heat",
        summary: "How billions of tiny collisions create steady pressure.",
        heroLatex: "PV = nRT",
        starPos: { x: 74, y: 62 },
        lessons: [],
      },
    ],
  },

  // ================= AI & ML (OUR 10x DIFFERENTIATOR COURSE!) =================
  {
    id: "world-ai-1",
    subject: "ai",
    slug: "neural-foundations",
    number: 1,
    title: "How neural nets think",
    summary: "From single neurons and sigmoids to Transformer attention.",
    accentColor: "#fb923c",
    units: [
      {
        id: "unit-ai-sigmoid",
        worldId: "world-ai-1",
        slug: "activation-curves",
        order: 1,
        title: "Neurons & activations",
        summary: "Squashing any real score into a smooth probability between 0 and 1.",
        heroLatex: "\\sigma(z) = \\frac{1}{1 + e^{-z}}",
        starPos: { x: 22, y: 55 },
        lessons: [
          {
            id: "les-ai-1-1",
            unitId: "unit-ai-sigmoid",
            order: 1,
            title: "Turning scores into probabilities",
            durationMins: 6,
            xpReward: 30,
            steps: [
              {
                id: "a1",
                type: "learn",
                eyebrow: "LEARN · NEURAL ACTIVATIONS",
                title: "The S-curve that gates decisions",
                bullets: [
                  "A raw neuron score z = wx + b can range from −∞ to +∞.",
                  "The sigmoid σ(z) smoothly compresses it into a probability between 0 and 1.",
                  "Weight w controls how sharp the decision boundary is; bias b shifts it left or right.",
                ],
                simId: "sigmoid_neuron",
                formulaLatex: "\\sigma(wx+b) = \\frac{1}{1 + e^{-(wx+b)}}",
              },
              {
                id: "a2",
                type: "try_it",
                eyebrow: "TRY IT · NEURON WEIGHTS",
                title: "Tune weight w and bias b",
                prompt: "Crank weight w high to turn the smooth S-curve into a sharp step switch.",
                simId: "sigmoid_neuron",
                sliders: [
                  { key: "w", label: "Weight w", min: 0.4, max: 5, step: 0.2, defaultValue: 1.4 },
                  { key: "b", label: "Bias b", min: -3, max: 3, step: 0.25, defaultValue: 0 },
                ],
              },
              {
                id: "a3",
                type: "mcq_svg",
                eyebrow: "PREDICT",
                prompt: "Which activation curve corresponds to a very large positive weight w?",
                graphOptions: [
                  { id: "ag1", preset: "sigmoid_flat" },
                  { id: "ag2", preset: "sigmoid_steep" },
                  { id: "ag3", preset: "linear_down" },
                  { id: "ag4", preset: "flat" },
                ],
                correctIndex: 1,
                explanation: "Large weight w makes the transition around the threshold extremely steep—almost a binary 0-to-1 switch.",
              },
            ],
          },
        ],
      },
      {
        id: "unit-ai-attention",
        worldId: "world-ai-1",
        slug: "attention-temperature",
        order: 2,
        title: "Softmax & attention",
        summary: "How LLMs focus sharply or broadly across tokens using temperature.",
        heroLatex: "p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}",
        starPos: { x: 62, y: 30 },
        lessons: [
          {
            id: "les-ai-2-1",
            unitId: "unit-ai-attention",
            order: 1,
            title: "Focus and temperature",
            durationMins: 7,
            xpReward: 35,
            steps: [
              {
                id: "att1",
                type: "learn",
                eyebrow: "LEARN · SOFTMAX & ATTENTION",
                title: "Temperature controls how decisive an LLM is",
                bullets: [
                  "Softmax converts raw token logits into probabilities that sum to 100%.",
                  "Low temperature (T < 1) makes the highest logit win almost all the attention.",
                  "High temperature (T > 1) flattens weights so the model explores more tokens.",
                ],
                simId: "attention_weights",
                formulaLatex: "p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}",
              },
              {
                id: "att2",
                type: "try_it",
                eyebrow: "TRY IT · TEMPERATURE",
                title: "Adjust LLM sampling temperature T",
                prompt: "Slide T from 0.2 (greedy focus) to 3.0 (creative spread) and watch token weights shift.",
                simId: "attention_weights",
                sliders: [
                  { key: "temp", label: "Temperature T", min: 0.2, max: 3.0, step: 0.1, defaultValue: 1.0 },
                ],
              },
              {
                id: "att3",
                type: "mcq_text",
                eyebrow: "QUICK CHECK",
                prompt: "What happens to softmax probabilities as temperature T approaches 0?",
                options: [
                  "All tokens become equally likely",
                  "The highest-scoring token approaches 100% probability",
                  "Probabilities become negative",
                  "Sum of probabilities drops to 0",
                ],
                correctIndex: 1,
                explanation: "Dividing by a tiny T amplifies differences between logits, concentrating nearly 100% weight on the top token (argmax).",
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getWorldsBySubject(subject: VoyageSubjectId): VoyageWorld[] {
  return VOYAGE_WORLDS.filter((w) => w.subject === subject);
}

export function getAllLessons() {
  return VOYAGE_WORLDS.flatMap((w) => w.units.flatMap((u) => u.lessons));
}

export function getLessonById(lessonId: string) {
  for (const w of VOYAGE_WORLDS) {
    for (const u of w.units) {
      for (const l of u.lessons) {
        if (l.id === lessonId) {
          return { world: w, unit: u, lesson: l };
        }
      }
    }
  }
  return null;
}
