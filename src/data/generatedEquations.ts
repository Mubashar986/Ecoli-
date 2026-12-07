// AUTO-GENERATED & MATHEMATICALLY VERIFIED BY scripts/generate_equations.mjs
import { EquationCard } from "@/types/ecoli";

export const GENERATED_EQUATIONS: EquationCard[] = [
  {
    "id": "gen-kinematics-displacement-1",
    "slug": "kinematics-displacement-ex-1",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #1",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 4 m/s with constant acceleration a = 2 m/s² for t = 5 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (4)(5) + \\frac{1}{2}(2)(5)^2",
        "\\Delta x = 20 + 25 = 45\\,\\text{m}"
      ],
      "answer": "45 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-2",
    "slug": "kinematics-displacement-ex-2",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #2",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 0 m/s with constant acceleration a = 9.8 m/s² for t = 3 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (0)(3) + \\frac{1}{2}(9.8)(3)^2",
        "\\Delta x = 0 + 44.1 = 44.1\\,\\text{m}"
      ],
      "answer": "44.1 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-3",
    "slug": "kinematics-displacement-ex-3",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #3",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 12 m/s with constant acceleration a = -3 m/s² for t = 4 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (12)(4) + \\frac{1}{2}(-3)(4)^2",
        "\\Delta x = 48 + -24 = 24\\,\\text{m}"
      ],
      "answer": "24 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-4",
    "slug": "kinematics-displacement-ex-4",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #4",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 15 m/s with constant acceleration a = 1.5 m/s² for t = 6 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (15)(6) + \\frac{1}{2}(1.5)(6)^2",
        "\\Delta x = 90 + 27 = 117\\,\\text{m}"
      ],
      "answer": "117 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-5",
    "slug": "kinematics-displacement-ex-5",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #5",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 8 m/s with constant acceleration a = 4 m/s² for t = 3.5 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (8)(3.5) + \\frac{1}{2}(4)(3.5)^2",
        "\\Delta x = 28 + 24.5 = 52.5\\,\\text{m}"
      ],
      "answer": "52.5 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-6",
    "slug": "kinematics-displacement-ex-6",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #6",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 20 m/s with constant acceleration a = -5 m/s² for t = 3 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (20)(3) + \\frac{1}{2}(-5)(3)^2",
        "\\Delta x = 60 + -22.5 = 37.5\\,\\text{m}"
      ],
      "answer": "37.5 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-7",
    "slug": "kinematics-displacement-ex-7",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #7",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 2 m/s with constant acceleration a = 6 m/s² for t = 4 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (2)(4) + \\frac{1}{2}(6)(4)^2",
        "\\Delta x = 8 + 48 = 56\\,\\text{m}"
      ],
      "answer": "56 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinematics-displacement-8",
    "slug": "kinematics-displacement-ex-8",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Kinematics · Practice #8",
    "title": "Constant-acceleration displacement",
    "latex": "\\Delta x = v_0 t + \\frac{1}{2} a t^2",
    "typedNotation": "dx = v0 * t + 0.5 * a * t^2",
    "hook": "Distance grows linearly from starting speed, and quadratically from steady acceleration.",
    "whyItExists": "Predicts exact stopping distances, rocket ascent heights, and falling-object trajectories without measuring every millisecond.",
    "plainEnglish": "Total displacement equals initial velocity times time plus half of acceleration times time squared.",
    "howToUse": [
      "Identify initial speed v₀, constant acceleration a, and time t.",
      "Compute v₀t and ½at² separately, then add."
    ],
    "symbols": [
      {
        "symbol": "\\Delta x",
        "name": "Displacement",
        "meaning": "Net change in position",
        "unit": "m"
      },
      {
        "symbol": "v_0",
        "name": "Initial velocity",
        "meaning": "Starting speed",
        "unit": "m/s"
      },
      {
        "symbol": "a",
        "name": "Acceleration",
        "meaning": "Constant rate of velocity change",
        "unit": "m/s²"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "s"
      }
    ],
    "workedExample": {
      "prompt": "An object starts at v₀ = 10 m/s with constant acceleration a = 2.5 m/s² for t = 8 s. Find its displacement Δx.",
      "stepsLatex": [
        "\\Delta x = (10)(8) + \\frac{1}{2}(2.5)(8)^2",
        "\\Delta x = 80 + 80 = 160\\,\\text{m}"
      ],
      "answer": "160 m"
    },
    "applications": [
      "Automotive braking distance",
      "Free-fall physics",
      "Launch rail design"
    ],
    "origin": "First demonstrated geometrically by Galileo Galilei (1638).",
    "whenItStopsWorking": "Fails if acceleration a changes over time (e.g., air drag or rocket mass burning off).",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-1",
    "slug": "kinetic-energy-ex-1",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #1",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 1000 kg body moves at 20 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(1000\\,\\text{kg})(20\\,\\text{m/s})^2",
        "K = 200000\\,\\text{J}"
      ],
      "answer": "200000 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-2",
    "slug": "kinetic-energy-ex-2",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #2",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 1500 kg body moves at 30 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(1500\\,\\text{kg})(30\\,\\text{m/s})^2",
        "K = 675000\\,\\text{J}"
      ],
      "answer": "675000 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-3",
    "slug": "kinetic-energy-ex-3",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #3",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 0.145 kg body moves at 40 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(0.145\\,\\text{kg})(40\\,\\text{m/s})^2",
        "K = 116\\,\\text{J}"
      ],
      "answer": "116 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-4",
    "slug": "kinetic-energy-ex-4",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #4",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 70 kg body moves at 8 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(70\\,\\text{kg})(8\\,\\text{m/s})^2",
        "K = 2240\\,\\text{J}"
      ],
      "answer": "2240 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-5",
    "slug": "kinetic-energy-ex-5",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #5",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 2 kg body moves at 15 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(2\\,\\text{kg})(15\\,\\text{m/s})^2",
        "K = 225\\,\\text{J}"
      ],
      "answer": "225 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-6",
    "slug": "kinetic-energy-ex-6",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #6",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 500 kg body moves at 12 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(500\\,\\text{kg})(12\\,\\text{m/s})^2",
        "K = 36000\\,\\text{J}"
      ],
      "answer": "36000 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-7",
    "slug": "kinetic-energy-ex-7",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #7",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 0.5 kg body moves at 24 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(0.5\\,\\text{kg})(24\\,\\text{m/s})^2",
        "K = 144\\,\\text{J}"
      ],
      "answer": "144 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-kinetic-energy-8",
    "slug": "kinetic-energy-ex-8",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Energy & mechanics · Practice #8",
    "title": "Kinetic energy",
    "latex": "K = \\frac{1}{2} m v^2",
    "typedNotation": "K = 0.5 * m * v^2",
    "hook": "Double your speed and your impact energy quadruples—velocity enters squared.",
    "whyItExists": "Quantifies the work needed to bring a moving mass to rest, explaining why highway crashes are dramatically more severe than city bumps.",
    "plainEnglish": "Kinetic energy equals half an object's mass multiplied by the square of its speed.",
    "howToUse": [
      "Convert mass to kg and speed to m/s.",
      "Square the speed first, then multiply by ½m."
    ],
    "symbols": [
      {
        "symbol": "K",
        "name": "Kinetic energy",
        "meaning": "Energy of motion",
        "unit": "J"
      },
      {
        "symbol": "m",
        "name": "Mass",
        "meaning": "Inertial mass",
        "unit": "kg"
      },
      {
        "symbol": "v",
        "name": "Speed",
        "meaning": "Magnitude of velocity",
        "unit": "m/s"
      }
    ],
    "workedExample": {
      "prompt": "A 80 kg body moves at 10 m/s. Calculate its kinetic energy K.",
      "stepsLatex": [
        "K = \\frac{1}{2}(80\\,\\text{kg})(10\\,\\text{m/s})^2",
        "K = 4000\\,\\text{J}"
      ],
      "answer": "4000 J"
    },
    "applications": [
      "Crash-test safety engineering",
      "Wind turbine power extraction",
      "Orbital debris shielding"
    ],
    "origin": "Coined by Émilie du Châtelet and Gottfried Leibniz (vis viva), formalized by Coriolis (1829).",
    "whenItStopsWorking": "At relativistic speeds (v > 0.1c), use K = (γ − 1)mc².",
    "canvasPreset": "waves"
  },
  {
    "id": "gen-ohms-law-power-1",
    "slug": "ohms-law-power-ex-1",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #1",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 6 Ω resistor is connected across 12 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(12\\,\\text{V})^2}{6\\,\\Omega}",
        "P = \\frac{144}{6} = 24\\,\\text{W}"
      ],
      "answer": "24 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-2",
    "slug": "ohms-law-power-ex-2",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #2",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 10 Ω resistor is connected across 5 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(5\\,\\text{V})^2}{10\\,\\Omega}",
        "P = \\frac{25}{10} = 2.5\\,\\text{W}"
      ],
      "answer": "2.5 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-3",
    "slug": "ohms-law-power-ex-3",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #3",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 8 Ω resistor is connected across 24 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(24\\,\\text{V})^2}{8\\,\\Omega}",
        "P = \\frac{576}{8} = 72\\,\\text{W}"
      ],
      "answer": "72 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-4",
    "slug": "ohms-law-power-ex-4",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #4",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 40 Ω resistor is connected across 120 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(120\\,\\text{V})^2}{40\\,\\Omega}",
        "P = \\frac{14400}{40} = 360\\,\\text{W}"
      ],
      "answer": "360 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-5",
    "slug": "ohms-law-power-ex-5",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #5",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 3 Ω resistor is connected across 9 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(9\\,\\text{V})^2}{3\\,\\Omega}",
        "P = \\frac{81}{3} = 27\\,\\text{W}"
      ],
      "answer": "27 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-6",
    "slug": "ohms-law-power-ex-6",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #6",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 12 Ω resistor is connected across 48 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(48\\,\\text{V})^2}{12\\,\\Omega}",
        "P = \\frac{2304}{12} = 192\\,\\text{W}"
      ],
      "answer": "192 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-7",
    "slug": "ohms-law-power-ex-7",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #7",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 100 Ω resistor is connected across 230 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(230\\,\\text{V})^2}{100\\,\\Omega}",
        "P = \\frac{52900}{100} = 529\\,\\text{W}"
      ],
      "answer": "529 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ohms-law-power-8",
    "slug": "ohms-law-power-ex-8",
    "subject": "physics",
    "variant": "worked_example",
    "topicLabel": "Electromagnetism · Practice #8",
    "title": "Ohm's law & electrical power",
    "latex": "P = \\frac{V^2}{R}",
    "typedNotation": "P = V^2 / R",
    "hook": "Double the voltage across a resistor and heat output jumps fourfold.",
    "whyItExists": "Connects voltage, resistance, and thermal dissipation so engineers size wires, CPUs, and fuses before they melt.",
    "plainEnglish": "Electrical power dissipated in an ohmic load equals voltage squared divided by resistance.",
    "howToUse": [
      "Ensure V is RMS or DC voltage across the resistor.",
      "Square V and divide by resistance R in ohms."
    ],
    "symbols": [
      {
        "symbol": "P",
        "name": "Power",
        "meaning": "Rate of energy dissipation",
        "unit": "W"
      },
      {
        "symbol": "V",
        "name": "Voltage",
        "meaning": "Electric potential difference",
        "unit": "V"
      },
      {
        "symbol": "R",
        "name": "Resistance",
        "meaning": "Opposition to current flow",
        "unit": "Ω"
      }
    ],
    "workedExample": {
      "prompt": "A 11 Ω resistor is connected across 3.3 V. How much power P does it dissipate as heat?",
      "stepsLatex": [
        "P = \\frac{(3.3\\,\\text{V})^2}{11\\,\\Omega}",
        "P = \\frac{10.89}{11} = 0.99\\,\\text{W}"
      ],
      "answer": "0.99 W"
    },
    "applications": [
      "High-voltage power transmission",
      "Smartphone fast-charging thermal design",
      "Electric heaters"
    ],
    "origin": "Combined from Georg Ohm's law (1827) and James Joule's heating law (1840).",
    "whenItStopsWorking": "Fails for non-ohmic components like diodes, LEDs, and transistors.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-exponential-growth-1",
    "slug": "exponential-growth-ex-1",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #1",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 100 and continuous rate r = 0.1, find A(5).",
      "stepsLatex": [
        "A(5) = 100\\,e^{(0.1)(5)} = 100\\,e^{0.5}",
        "A(5) \\approx 164.87"
      ],
      "answer": "164.87"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-2",
    "slug": "exponential-growth-ex-2",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #2",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 1000 and continuous rate r = 0.07, find A(10).",
      "stepsLatex": [
        "A(10) = 1000\\,e^{(0.07)(10)} = 1000\\,e^{0.7}",
        "A(10) \\approx 2013.75"
      ],
      "answer": "2013.75"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-3",
    "slug": "exponential-growth-ex-3",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #3",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 50 and continuous rate r = 0.2, find A(4).",
      "stepsLatex": [
        "A(4) = 50\\,e^{(0.2)(4)} = 50\\,e^{0.8}",
        "A(4) \\approx 111.28"
      ],
      "answer": "111.28"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-4",
    "slug": "exponential-growth-ex-4",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #4",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 500 and continuous rate r = -0.15, find A(3).",
      "stepsLatex": [
        "A(3) = 500\\,e^{(-0.15)(3)} = 500\\,e^{-0.45}",
        "A(3) \\approx 318.81"
      ],
      "answer": "318.81"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-5",
    "slug": "exponential-growth-ex-5",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #5",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 200 and continuous rate r = 0.05, find A(12).",
      "stepsLatex": [
        "A(12) = 200\\,e^{(0.05)(12)} = 200\\,e^{0.6}",
        "A(12) \\approx 364.42"
      ],
      "answer": "364.42"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-6",
    "slug": "exponential-growth-ex-6",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #6",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 1 and continuous rate r = 0.693, find A(3).",
      "stepsLatex": [
        "A(3) = 1\\,e^{(0.693)(3)} = 1\\,e^{2.079}",
        "A(3) \\approx 8"
      ],
      "answer": "8"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-7",
    "slug": "exponential-growth-ex-7",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #7",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 400 and continuous rate r = 0.08, find A(6).",
      "stepsLatex": [
        "A(6) = 400\\,e^{(0.08)(6)} = 400\\,e^{0.48}",
        "A(6) \\approx 646.43"
      ],
      "answer": "646.43"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-exponential-growth-8",
    "slug": "exponential-growth-ex-8",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Calculus & growth · Practice #8",
    "title": "Continuous exponential growth",
    "latex": "A(t) = A_0 e^{rt}",
    "typedNotation": "A(t) = A0 * exp(r * t)",
    "hook": "When growth rate is proportional to current size, curves bend upward relentlessly.",
    "whyItExists": "Describes compound interest, bacterial division, viral spread, and radioactive decay with one universal law.",
    "plainEnglish": "Amount A(t) equals starting amount A₀ multiplied by e raised to rate r times time t.",
    "howToUse": [
      "Match the time units of r and t.",
      "Use negative r for exponential decay."
    ],
    "symbols": [
      {
        "symbol": "A(t)",
        "name": "Amount at time t",
        "meaning": "Value after duration t",
        "unit": "varies"
      },
      {
        "symbol": "A_0",
        "name": "Initial amount",
        "meaning": "Starting value at t = 0",
        "unit": "varies"
      },
      {
        "symbol": "r",
        "name": "Growth rate",
        "meaning": "Continuous fractional rate",
        "unit": "time⁻¹"
      },
      {
        "symbol": "t",
        "name": "Time",
        "meaning": "Elapsed duration",
        "unit": "time"
      }
    ],
    "workedExample": {
      "prompt": "Starting with A₀ = 1000 and continuous rate r = -0.05, find A(8).",
      "stepsLatex": [
        "A(8) = 1000\\,e^{(-0.05)(8)} = 1000\\,e^{-0.4}",
        "A(8) \\approx 670.32"
      ],
      "answer": "670.32"
    },
    "applications": [
      "Compound finance",
      "Microbial doubling (E. coli divides every ~20 min)",
      "Carbon-14 dating"
    ],
    "origin": "Formalized by Leonhard Euler (1748) building on Jacob Bernoulli's compounding studies.",
    "whenItStopsWorking": "Real systems hit resource limits and transition into logistic S-curves.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-1",
    "slug": "cosine-similarity-ex-1",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #1",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (3, 4) and v = (4, 3).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (3)(4) + (4)(3) = 24",
        "\\cos\\theta = \\frac{24}{5 \\times 5} = 0.96"
      ],
      "answer": "0.96"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-2",
    "slug": "cosine-similarity-ex-2",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #2",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (1, 0) and v = (1, 1).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (1)(1) + (0)(1) = 1",
        "\\cos\\theta = \\frac{1}{1 \\times 1.41} = 0.707"
      ],
      "answer": "0.707"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-3",
    "slug": "cosine-similarity-ex-3",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #3",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (2, 2) and v = (0, 5).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (2)(0) + (2)(5) = 10",
        "\\cos\\theta = \\frac{10}{2.83 \\times 5} = 0.707"
      ],
      "answer": "0.707"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-4",
    "slug": "cosine-similarity-ex-4",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #4",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (3, 1) and v = (1, 3).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (3)(1) + (1)(3) = 6",
        "\\cos\\theta = \\frac{6}{3.16 \\times 3.16} = 0.6"
      ],
      "answer": "0.6"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-5",
    "slug": "cosine-similarity-ex-5",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #5",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (4, 0) and v = (3, 4).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (4)(3) + (0)(4) = 12",
        "\\cos\\theta = \\frac{12}{4 \\times 5} = 0.6"
      ],
      "answer": "0.6"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-6",
    "slug": "cosine-similarity-ex-6",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #6",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (2, 3) and v = (6, 9).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (2)(6) + (3)(9) = 39",
        "\\cos\\theta = \\frac{39}{3.61 \\times 10.82} = 1"
      ],
      "answer": "1"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-7",
    "slug": "cosine-similarity-ex-7",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #7",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (1, 2) and v = (-2, 1).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (1)(-2) + (2)(1) = 0",
        "\\cos\\theta = \\frac{0}{2.24 \\times 2.24} = 0"
      ],
      "answer": "0"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-cosine-similarity-8",
    "slug": "cosine-similarity-ex-8",
    "subject": "maths",
    "variant": "worked_example",
    "topicLabel": "Linear algebra · Practice #8",
    "title": "Cosine similarity",
    "latex": "\\cos\\theta = \\frac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\,\\|\\vec{v}\\|}",
    "typedNotation": "cos(theta) = dot(u, v) / (||u|| * ||v||)",
    "hook": "Measures whether two vectors point the same way—ignoring how long they are.",
    "whyItExists": "Lets search engines and AI embedding models compare semantic meaning regardless of document length.",
    "plainEnglish": "Divide the dot product of two vectors by the product of their lengths to get a similarity score from −1 to +1.",
    "howToUse": [
      "Compute dot product u₁v₁ + u₂v₂ + ...",
      "Divide by Euclidean norms ||u|| and ||v||."
    ],
    "symbols": [
      {
        "symbol": "\\cos\\theta",
        "name": "Cosine similarity",
        "meaning": "Directional alignment in [−1, 1]",
        "unit": "dimensionless"
      },
      {
        "symbol": "\\vec{u},\\vec{v}",
        "name": "Vectors",
        "meaning": "Feature or embedding vectors",
        "unit": "ℝⁿ"
      }
    ],
    "workedExample": {
      "prompt": "Find the cosine similarity between u = (5, 12) and v = (12, 5).",
      "stepsLatex": [
        "\\vec{u}\\cdot\\vec{v} = (5)(12) + (12)(5) = 120",
        "\\cos\\theta = \\frac{120}{13 \\times 13} = 0.71"
      ],
      "answer": "0.71"
    },
    "applications": [
      "Vector databases & RAG search",
      "Recommendation engines",
      "3D graphics lighting"
    ],
    "origin": "Follows directly from the Euclidean dot product and law of cosines.",
    "whenItStopsWorking": "Ignores magnitude—two vectors of lengths 1 and 1,000 in the same direction look identical.",
    "canvasPreset": "curve"
  },
  {
    "id": "gen-ph-logarithmic-scale-1",
    "slug": "ph-logarithmic-scale-ex-1",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #1",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-3) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-3})",
        "\\text{pH} = 3"
      ],
      "answer": "pH 3 (acidic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-2",
    "slug": "ph-logarithmic-scale-ex-2",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #2",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-5) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-5})",
        "\\text{pH} = 5"
      ],
      "answer": "pH 5 (acidic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-3",
    "slug": "ph-logarithmic-scale-ex-3",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #3",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-7) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-7})",
        "\\text{pH} = 7"
      ],
      "answer": "pH 7 (neutral)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-4",
    "slug": "ph-logarithmic-scale-ex-4",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #4",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-2) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-2})",
        "\\text{pH} = 2"
      ],
      "answer": "pH 2 (acidic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-5",
    "slug": "ph-logarithmic-scale-ex-5",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #5",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-9) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-9})",
        "\\text{pH} = 9"
      ],
      "answer": "pH 9 (basic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-6",
    "slug": "ph-logarithmic-scale-ex-6",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #6",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-4) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-4})",
        "\\text{pH} = 4"
      ],
      "answer": "pH 4 (acidic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-7",
    "slug": "ph-logarithmic-scale-ex-7",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #7",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-11) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-11})",
        "\\text{pH} = 11"
      ],
      "answer": "pH 11 (basic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-ph-logarithmic-scale-8",
    "slug": "ph-logarithmic-scale-ex-8",
    "subject": "chemistry",
    "variant": "worked_example",
    "topicLabel": "Acids & bases · Practice #8",
    "title": "pH definition",
    "latex": "\\text{pH} = -\\log_{10}[\\text{H}^+]",
    "typedNotation": "pH = -log10([H+])",
    "hook": "Every 1-point drop in pH means 10× more acid—a logarithmic zoom lens.",
    "whyItExists": "Hydrogen ion concentrations span 14 orders of magnitude; logs compress that vast range into a friendly 0–14 scale.",
    "plainEnglish": "pH is the negative base-10 logarithm of molar hydrogen ion concentration [H⁺].",
    "howToUse": [
      "Express [H⁺] in mol/L (M).",
      "Take base-10 log and flip the sign."
    ],
    "symbols": [
      {
        "symbol": "\\text{pH}",
        "name": "Acidity scale",
        "meaning": "Logarithmic acidity measure",
        "unit": "dimensionless"
      },
      {
        "symbol": "[\\text{H}^+]",
        "name": "Hydrogen ion molarity",
        "meaning": "Concentration of H⁺ ions",
        "unit": "mol/L (M)"
      }
    ],
    "workedExample": {
      "prompt": "A solution has hydrogen ion concentration [H⁺] = 1.0 × 10^(-6) M. What is its pH?",
      "stepsLatex": [
        "\\text{pH} = -\\log_{10}(10^{-6})",
        "\\text{pH} = 6"
      ],
      "answer": "pH 6 (acidic)"
    },
    "applications": [
      "Blood pH homeostasis (7.35–7.45)",
      "Ocean acidification tracking",
      "Fermentation & brewing"
    ],
    "origin": "Introduced by Danish chemist Søren Peder Lauritz Sørensen at Carlsberg Lab (1909).",
    "whenItStopsWorking": "In very concentrated solutions, use thermodynamic ion activity instead of raw molarity.",
    "canvasPreset": "particles"
  },
  {
    "id": "gen-binary-cross-entropy-1",
    "slug": "binary-cross-entropy-ex-1",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #1",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 1 and your model predicts p = 0.9. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.9)",
        "\\mathcal{L} \\approx 0.105\\,\\text{nats}"
      ],
      "answer": "0.105 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-2",
    "slug": "binary-cross-entropy-ex-2",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #2",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 1 and your model predicts p = 0.5. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.5)",
        "\\mathcal{L} \\approx 0.693\\,\\text{nats}"
      ],
      "answer": "0.693 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-3",
    "slug": "binary-cross-entropy-ex-3",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #3",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 1 and your model predicts p = 0.1. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.1)",
        "\\mathcal{L} \\approx 2.303\\,\\text{nats}"
      ],
      "answer": "2.303 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-4",
    "slug": "binary-cross-entropy-ex-4",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #4",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 1 and your model predicts p = 0.99. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.99)",
        "\\mathcal{L} \\approx 0.01\\,\\text{nats}"
      ],
      "answer": "0.01 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-5",
    "slug": "binary-cross-entropy-ex-5",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #5",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 0 and your model predicts p = 0.1. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.9)",
        "\\mathcal{L} \\approx 0.105\\,\\text{nats}"
      ],
      "answer": "0.105 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-6",
    "slug": "binary-cross-entropy-ex-6",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #6",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 0 and your model predicts p = 0.8. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.2)",
        "\\mathcal{L} \\approx 1.609\\,\\text{nats}"
      ],
      "answer": "1.609 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-7",
    "slug": "binary-cross-entropy-ex-7",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #7",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 1 and your model predicts p = 0.25. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.25)",
        "\\mathcal{L} \\approx 1.386\\,\\text{nats}"
      ],
      "answer": "1.386 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-binary-cross-entropy-8",
    "slug": "binary-cross-entropy-ex-8",
    "subject": "ai",
    "variant": "worked_example",
    "topicLabel": "Information theory & ML · Practice #8",
    "title": "Binary cross-entropy loss",
    "latex": "\\mathcal{L} = -\\big[y\\ln(p) + (1-y)\\ln(1-p)\\big]",
    "typedNotation": "L = -(y * ln(p) + (1 - y) * ln(1 - p))",
    "hook": "Being confidently wrong explodes your loss toward infinity—humility pays.",
    "whyItExists": "Gives neural networks steep, clean gradients whenever predicted probability p disagrees with ground-truth label y.",
    "plainEnglish": "If the true label is 1, loss is −ln(p). As p approaches 1, loss approaches 0; as p approaches 0, loss shoots to +∞.",
    "howToUse": [
      "Clamp p slightly inside (0, 1) to avoid log(0).",
      "Average L across the mini-batch and backpropagate."
    ],
    "symbols": [
      {
        "symbol": "\\mathcal{L}",
        "name": "Loss",
        "meaning": "Prediction penalty in nats",
        "unit": "nats"
      },
      {
        "symbol": "y",
        "name": "True label",
        "meaning": "Ground truth class (0 or 1)",
        "unit": "{0, 1}"
      },
      {
        "symbol": "p",
        "name": "Predicted probability",
        "meaning": "Model confidence for class 1",
        "unit": "(0, 1)"
      }
    ],
    "workedExample": {
      "prompt": "Ground truth is y = 0 and your model predicts p = 0.05. Compute the binary cross-entropy loss.",
      "stepsLatex": [
        "\\mathcal{L} = -\\ln(0.95)",
        "\\mathcal{L} \\approx 0.051\\,\\text{nats}"
      ],
      "answer": "0.051 nats"
    },
    "applications": [
      "Spam & fraud classifiers",
      "Medical imaging diagnosis",
      "Next-token LLM training (generalized cross-entropy)"
    ],
    "origin": "Grounded in Claude Shannon's information entropy (1948).",
    "whenItStopsWorking": "Sensitive to mislabeled outliers; focal loss or label smoothing helps on noisy datasets.",
    "canvasPreset": "neural"
  },
  {
    "id": "gen-michaelis-menten-1",
    "slug": "michaelis-menten-ex-1",
    "subject": "biology",
    "variant": "worked_example",
    "topicLabel": "Enzyme kinetics · Practice #1",
    "title": "Michaelis–Menten enzyme kinetics",
    "latex": "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    "typedNotation": "v = (Vmax * [S]) / (Km + [S])",
    "hook": "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    "whyItExists": "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    "plainEnglish": "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    "howToUse": [
      "Check [S] relative to K_m.",
      "When [S] ≫ K_m, speed approaches maximum ceiling V_max."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Reaction velocity",
        "meaning": "Rate of product formation",
        "unit": "μM/s"
      },
      {
        "symbol": "V_{\\max}",
        "name": "Max velocity",
        "meaning": "Saturated top speed",
        "unit": "μM/s"
      },
      {
        "symbol": "K_m",
        "name": "Michaelis constant",
        "meaning": "Substrate level for ½V_max",
        "unit": "μM"
      },
      {
        "symbol": "[S]",
        "name": "Substrate",
        "meaning": "Reactant concentration",
        "unit": "μM"
      }
    ],
    "workedExample": {
      "prompt": "An enzyme has V_max = 100 μM/s and K_m = 10 μM. Find reaction speed v when [S] = 10 μM.",
      "stepsLatex": [
        "v = \\frac{(100)(10)}{10 + 10} = \\frac{1000}{20}",
        "v = 50\\,\\mu\\text{M/s}"
      ],
      "answer": "50 μM/s"
    },
    "applications": [
      "Drug dosage & pharmacokinetics",
      "Metabolic engineering in E. coli",
      "Alcohol metabolism in the liver"
    ],
    "origin": "Published by Leonor Michaelis and Maud Menten in 1913.",
    "whenItStopsWorking": "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    "canvasPreset": "helix"
  },
  {
    "id": "gen-michaelis-menten-2",
    "slug": "michaelis-menten-ex-2",
    "subject": "biology",
    "variant": "worked_example",
    "topicLabel": "Enzyme kinetics · Practice #2",
    "title": "Michaelis–Menten enzyme kinetics",
    "latex": "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    "typedNotation": "v = (Vmax * [S]) / (Km + [S])",
    "hook": "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    "whyItExists": "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    "plainEnglish": "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    "howToUse": [
      "Check [S] relative to K_m.",
      "When [S] ≫ K_m, speed approaches maximum ceiling V_max."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Reaction velocity",
        "meaning": "Rate of product formation",
        "unit": "μM/s"
      },
      {
        "symbol": "V_{\\max}",
        "name": "Max velocity",
        "meaning": "Saturated top speed",
        "unit": "μM/s"
      },
      {
        "symbol": "K_m",
        "name": "Michaelis constant",
        "meaning": "Substrate level for ½V_max",
        "unit": "μM"
      },
      {
        "symbol": "[S]",
        "name": "Substrate",
        "meaning": "Reactant concentration",
        "unit": "μM"
      }
    ],
    "workedExample": {
      "prompt": "An enzyme has V_max = 100 μM/s and K_m = 10 μM. Find reaction speed v when [S] = 40 μM.",
      "stepsLatex": [
        "v = \\frac{(100)(40)}{10 + 40} = \\frac{4000}{50}",
        "v = 80\\,\\mu\\text{M/s}"
      ],
      "answer": "80 μM/s"
    },
    "applications": [
      "Drug dosage & pharmacokinetics",
      "Metabolic engineering in E. coli",
      "Alcohol metabolism in the liver"
    ],
    "origin": "Published by Leonor Michaelis and Maud Menten in 1913.",
    "whenItStopsWorking": "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    "canvasPreset": "helix"
  },
  {
    "id": "gen-michaelis-menten-3",
    "slug": "michaelis-menten-ex-3",
    "subject": "biology",
    "variant": "worked_example",
    "topicLabel": "Enzyme kinetics · Practice #3",
    "title": "Michaelis–Menten enzyme kinetics",
    "latex": "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    "typedNotation": "v = (Vmax * [S]) / (Km + [S])",
    "hook": "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    "whyItExists": "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    "plainEnglish": "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    "howToUse": [
      "Check [S] relative to K_m.",
      "When [S] ≫ K_m, speed approaches maximum ceiling V_max."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Reaction velocity",
        "meaning": "Rate of product formation",
        "unit": "μM/s"
      },
      {
        "symbol": "V_{\\max}",
        "name": "Max velocity",
        "meaning": "Saturated top speed",
        "unit": "μM/s"
      },
      {
        "symbol": "K_m",
        "name": "Michaelis constant",
        "meaning": "Substrate level for ½V_max",
        "unit": "μM"
      },
      {
        "symbol": "[S]",
        "name": "Substrate",
        "meaning": "Reactant concentration",
        "unit": "μM"
      }
    ],
    "workedExample": {
      "prompt": "An enzyme has V_max = 80 μM/s and K_m = 20 μM. Find reaction speed v when [S] = 60 μM.",
      "stepsLatex": [
        "v = \\frac{(80)(60)}{20 + 60} = \\frac{4800}{80}",
        "v = 60\\,\\mu\\text{M/s}"
      ],
      "answer": "60 μM/s"
    },
    "applications": [
      "Drug dosage & pharmacokinetics",
      "Metabolic engineering in E. coli",
      "Alcohol metabolism in the liver"
    ],
    "origin": "Published by Leonor Michaelis and Maud Menten in 1913.",
    "whenItStopsWorking": "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    "canvasPreset": "helix"
  },
  {
    "id": "gen-michaelis-menten-4",
    "slug": "michaelis-menten-ex-4",
    "subject": "biology",
    "variant": "worked_example",
    "topicLabel": "Enzyme kinetics · Practice #4",
    "title": "Michaelis–Menten enzyme kinetics",
    "latex": "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    "typedNotation": "v = (Vmax * [S]) / (Km + [S])",
    "hook": "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    "whyItExists": "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    "plainEnglish": "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    "howToUse": [
      "Check [S] relative to K_m.",
      "When [S] ≫ K_m, speed approaches maximum ceiling V_max."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Reaction velocity",
        "meaning": "Rate of product formation",
        "unit": "μM/s"
      },
      {
        "symbol": "V_{\\max}",
        "name": "Max velocity",
        "meaning": "Saturated top speed",
        "unit": "μM/s"
      },
      {
        "symbol": "K_m",
        "name": "Michaelis constant",
        "meaning": "Substrate level for ½V_max",
        "unit": "μM"
      },
      {
        "symbol": "[S]",
        "name": "Substrate",
        "meaning": "Reactant concentration",
        "unit": "μM"
      }
    ],
    "workedExample": {
      "prompt": "An enzyme has V_max = 120 μM/s and K_m = 15 μM. Find reaction speed v when [S] = 5 μM.",
      "stepsLatex": [
        "v = \\frac{(120)(5)}{15 + 5} = \\frac{600}{20}",
        "v = 30\\,\\mu\\text{M/s}"
      ],
      "answer": "30 μM/s"
    },
    "applications": [
      "Drug dosage & pharmacokinetics",
      "Metabolic engineering in E. coli",
      "Alcohol metabolism in the liver"
    ],
    "origin": "Published by Leonor Michaelis and Maud Menten in 1913.",
    "whenItStopsWorking": "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    "canvasPreset": "helix"
  },
  {
    "id": "gen-michaelis-menten-5",
    "slug": "michaelis-menten-ex-5",
    "subject": "biology",
    "variant": "worked_example",
    "topicLabel": "Enzyme kinetics · Practice #5",
    "title": "Michaelis–Menten enzyme kinetics",
    "latex": "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    "typedNotation": "v = (Vmax * [S]) / (Km + [S])",
    "hook": "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    "whyItExists": "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    "plainEnglish": "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    "howToUse": [
      "Check [S] relative to K_m.",
      "When [S] ≫ K_m, speed approaches maximum ceiling V_max."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Reaction velocity",
        "meaning": "Rate of product formation",
        "unit": "μM/s"
      },
      {
        "symbol": "V_{\\max}",
        "name": "Max velocity",
        "meaning": "Saturated top speed",
        "unit": "μM/s"
      },
      {
        "symbol": "K_m",
        "name": "Michaelis constant",
        "meaning": "Substrate level for ½V_max",
        "unit": "μM"
      },
      {
        "symbol": "[S]",
        "name": "Substrate",
        "meaning": "Reactant concentration",
        "unit": "μM"
      }
    ],
    "workedExample": {
      "prompt": "An enzyme has V_max = 60 μM/s and K_m = 5 μM. Find reaction speed v when [S] = 15 μM.",
      "stepsLatex": [
        "v = \\frac{(60)(15)}{5 + 15} = \\frac{900}{20}",
        "v = 45\\,\\mu\\text{M/s}"
      ],
      "answer": "45 μM/s"
    },
    "applications": [
      "Drug dosage & pharmacokinetics",
      "Metabolic engineering in E. coli",
      "Alcohol metabolism in the liver"
    ],
    "origin": "Published by Leonor Michaelis and Maud Menten in 1913.",
    "whenItStopsWorking": "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    "canvasPreset": "helix"
  },
  {
    "id": "gen-michaelis-menten-6",
    "slug": "michaelis-menten-ex-6",
    "subject": "biology",
    "variant": "worked_example",
    "topicLabel": "Enzyme kinetics · Practice #6",
    "title": "Michaelis–Menten enzyme kinetics",
    "latex": "v = \\frac{V_{\\max}[S]}{K_m + [S]}",
    "typedNotation": "v = (Vmax * [S]) / (Km + [S])",
    "hook": "Add more fuel and enzymes speed up—until every active site is busy and speed caps out.",
    "whyItExists": "Explains saturation in biochemical pathways and how competitive drug inhibitors shift apparent K_m.",
    "plainEnglish": "Reaction speed v rises hyperbolically with substrate concentration [S], reaching half of V_max exactly when [S] = K_m.",
    "howToUse": [
      "Check [S] relative to K_m.",
      "When [S] ≫ K_m, speed approaches maximum ceiling V_max."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Reaction velocity",
        "meaning": "Rate of product formation",
        "unit": "μM/s"
      },
      {
        "symbol": "V_{\\max}",
        "name": "Max velocity",
        "meaning": "Saturated top speed",
        "unit": "μM/s"
      },
      {
        "symbol": "K_m",
        "name": "Michaelis constant",
        "meaning": "Substrate level for ½V_max",
        "unit": "μM"
      },
      {
        "symbol": "[S]",
        "name": "Substrate",
        "meaning": "Reactant concentration",
        "unit": "μM"
      }
    ],
    "workedExample": {
      "prompt": "An enzyme has V_max = 200 μM/s and K_m = 25 μM. Find reaction speed v when [S] = 75 μM.",
      "stepsLatex": [
        "v = \\frac{(200)(75)}{25 + 75} = \\frac{15000}{100}",
        "v = 150\\,\\mu\\text{M/s}"
      ],
      "answer": "150 μM/s"
    },
    "applications": [
      "Drug dosage & pharmacokinetics",
      "Metabolic engineering in E. coli",
      "Alcohol metabolism in the liver"
    ],
    "origin": "Published by Leonor Michaelis and Maud Menten in 1913.",
    "whenItStopsWorking": "Does not fit cooperative allosteric enzymes like hemoglobin (use the Hill equation).",
    "canvasPreset": "helix"
  },
  {
    "id": "gen-hubble-law-1",
    "slug": "hubble-law-ex-1",
    "subject": "astronomy",
    "variant": "worked_example",
    "topicLabel": "Cosmology · Practice #1",
    "title": "Hubble–Lemaître expansion law",
    "latex": "v = H_0\\,d",
    "typedNotation": "v = H0 * d",
    "hook": "The farther a galaxy sits, the faster space stretches between us and it.",
    "whyItExists": "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    "plainEnglish": "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    "howToUse": [
      "Use H₀ ≈ 70 km/s/Mpc.",
      "Multiply distance d (in Mpc) by H₀ to estimate recession speed."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Recession velocity",
        "meaning": "Apparent speed away from Earth",
        "unit": "km/s"
      },
      {
        "symbol": "H_0",
        "name": "Hubble constant",
        "meaning": "Current cosmic expansion rate (~70)",
        "unit": "km/(s·Mpc)"
      },
      {
        "symbol": "d",
        "name": "Distance",
        "meaning": "Proper distance to galaxy",
        "unit": "Mpc"
      }
    ],
    "workedExample": {
      "prompt": "A galaxy lies at distance d = 10 Mpc. Using H₀ = 70 km/(s·Mpc), find its recession speed v.",
      "stepsLatex": [
        "v = (70\\,\\text{km/s/Mpc})(10\\,\\text{Mpc})",
        "v = 700\\,\\text{km/s}"
      ],
      "answer": "700 km/s"
    },
    "applications": [
      "Estimating cosmic distances via redshift",
      "Calculating the age of the universe (~1/H₀)",
      "Dark energy cosmology"
    ],
    "origin": "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    "whenItStopsWorking": "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    "canvasPreset": "orbit"
  },
  {
    "id": "gen-hubble-law-2",
    "slug": "hubble-law-ex-2",
    "subject": "astronomy",
    "variant": "worked_example",
    "topicLabel": "Cosmology · Practice #2",
    "title": "Hubble–Lemaître expansion law",
    "latex": "v = H_0\\,d",
    "typedNotation": "v = H0 * d",
    "hook": "The farther a galaxy sits, the faster space stretches between us and it.",
    "whyItExists": "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    "plainEnglish": "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    "howToUse": [
      "Use H₀ ≈ 70 km/s/Mpc.",
      "Multiply distance d (in Mpc) by H₀ to estimate recession speed."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Recession velocity",
        "meaning": "Apparent speed away from Earth",
        "unit": "km/s"
      },
      {
        "symbol": "H_0",
        "name": "Hubble constant",
        "meaning": "Current cosmic expansion rate (~70)",
        "unit": "km/(s·Mpc)"
      },
      {
        "symbol": "d",
        "name": "Distance",
        "meaning": "Proper distance to galaxy",
        "unit": "Mpc"
      }
    ],
    "workedExample": {
      "prompt": "A galaxy lies at distance d = 50 Mpc. Using H₀ = 70 km/(s·Mpc), find its recession speed v.",
      "stepsLatex": [
        "v = (70\\,\\text{km/s/Mpc})(50\\,\\text{Mpc})",
        "v = 3500\\,\\text{km/s}"
      ],
      "answer": "3500 km/s"
    },
    "applications": [
      "Estimating cosmic distances via redshift",
      "Calculating the age of the universe (~1/H₀)",
      "Dark energy cosmology"
    ],
    "origin": "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    "whenItStopsWorking": "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    "canvasPreset": "orbit"
  },
  {
    "id": "gen-hubble-law-3",
    "slug": "hubble-law-ex-3",
    "subject": "astronomy",
    "variant": "worked_example",
    "topicLabel": "Cosmology · Practice #3",
    "title": "Hubble–Lemaître expansion law",
    "latex": "v = H_0\\,d",
    "typedNotation": "v = H0 * d",
    "hook": "The farther a galaxy sits, the faster space stretches between us and it.",
    "whyItExists": "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    "plainEnglish": "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    "howToUse": [
      "Use H₀ ≈ 70 km/s/Mpc.",
      "Multiply distance d (in Mpc) by H₀ to estimate recession speed."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Recession velocity",
        "meaning": "Apparent speed away from Earth",
        "unit": "km/s"
      },
      {
        "symbol": "H_0",
        "name": "Hubble constant",
        "meaning": "Current cosmic expansion rate (~70)",
        "unit": "km/(s·Mpc)"
      },
      {
        "symbol": "d",
        "name": "Distance",
        "meaning": "Proper distance to galaxy",
        "unit": "Mpc"
      }
    ],
    "workedExample": {
      "prompt": "A galaxy lies at distance d = 120 Mpc. Using H₀ = 70 km/(s·Mpc), find its recession speed v.",
      "stepsLatex": [
        "v = (70\\,\\text{km/s/Mpc})(120\\,\\text{Mpc})",
        "v = 8400\\,\\text{km/s}"
      ],
      "answer": "8400 km/s"
    },
    "applications": [
      "Estimating cosmic distances via redshift",
      "Calculating the age of the universe (~1/H₀)",
      "Dark energy cosmology"
    ],
    "origin": "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    "whenItStopsWorking": "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    "canvasPreset": "orbit"
  },
  {
    "id": "gen-hubble-law-4",
    "slug": "hubble-law-ex-4",
    "subject": "astronomy",
    "variant": "worked_example",
    "topicLabel": "Cosmology · Practice #4",
    "title": "Hubble–Lemaître expansion law",
    "latex": "v = H_0\\,d",
    "typedNotation": "v = H0 * d",
    "hook": "The farther a galaxy sits, the faster space stretches between us and it.",
    "whyItExists": "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    "plainEnglish": "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    "howToUse": [
      "Use H₀ ≈ 70 km/s/Mpc.",
      "Multiply distance d (in Mpc) by H₀ to estimate recession speed."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Recession velocity",
        "meaning": "Apparent speed away from Earth",
        "unit": "km/s"
      },
      {
        "symbol": "H_0",
        "name": "Hubble constant",
        "meaning": "Current cosmic expansion rate (~70)",
        "unit": "km/(s·Mpc)"
      },
      {
        "symbol": "d",
        "name": "Distance",
        "meaning": "Proper distance to galaxy",
        "unit": "Mpc"
      }
    ],
    "workedExample": {
      "prompt": "A galaxy lies at distance d = 250 Mpc. Using H₀ = 70 km/(s·Mpc), find its recession speed v.",
      "stepsLatex": [
        "v = (70\\,\\text{km/s/Mpc})(250\\,\\text{Mpc})",
        "v = 17500\\,\\text{km/s}"
      ],
      "answer": "17500 km/s"
    },
    "applications": [
      "Estimating cosmic distances via redshift",
      "Calculating the age of the universe (~1/H₀)",
      "Dark energy cosmology"
    ],
    "origin": "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    "whenItStopsWorking": "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    "canvasPreset": "orbit"
  },
  {
    "id": "gen-hubble-law-5",
    "slug": "hubble-law-ex-5",
    "subject": "astronomy",
    "variant": "worked_example",
    "topicLabel": "Cosmology · Practice #5",
    "title": "Hubble–Lemaître expansion law",
    "latex": "v = H_0\\,d",
    "typedNotation": "v = H0 * d",
    "hook": "The farther a galaxy sits, the faster space stretches between us and it.",
    "whyItExists": "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    "plainEnglish": "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    "howToUse": [
      "Use H₀ ≈ 70 km/s/Mpc.",
      "Multiply distance d (in Mpc) by H₀ to estimate recession speed."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Recession velocity",
        "meaning": "Apparent speed away from Earth",
        "unit": "km/s"
      },
      {
        "symbol": "H_0",
        "name": "Hubble constant",
        "meaning": "Current cosmic expansion rate (~70)",
        "unit": "km/(s·Mpc)"
      },
      {
        "symbol": "d",
        "name": "Distance",
        "meaning": "Proper distance to galaxy",
        "unit": "Mpc"
      }
    ],
    "workedExample": {
      "prompt": "A galaxy lies at distance d = 100 Mpc. Using H₀ = 67.4 km/(s·Mpc), find its recession speed v.",
      "stepsLatex": [
        "v = (67.4\\,\\text{km/s/Mpc})(100\\,\\text{Mpc})",
        "v = 6740\\,\\text{km/s}"
      ],
      "answer": "6740 km/s"
    },
    "applications": [
      "Estimating cosmic distances via redshift",
      "Calculating the age of the universe (~1/H₀)",
      "Dark energy cosmology"
    ],
    "origin": "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    "whenItStopsWorking": "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    "canvasPreset": "orbit"
  },
  {
    "id": "gen-hubble-law-6",
    "slug": "hubble-law-ex-6",
    "subject": "astronomy",
    "variant": "worked_example",
    "topicLabel": "Cosmology · Practice #6",
    "title": "Hubble–Lemaître expansion law",
    "latex": "v = H_0\\,d",
    "typedNotation": "v = H0 * d",
    "hook": "The farther a galaxy sits, the faster space stretches between us and it.",
    "whyItExists": "Provided the first observational proof that our universe is expanding, pointing directly back to the Big Bang.",
    "plainEnglish": "A distant galaxy's recession speed v is directly proportional to its distance d in megaparsecs.",
    "howToUse": [
      "Use H₀ ≈ 70 km/s/Mpc.",
      "Multiply distance d (in Mpc) by H₀ to estimate recession speed."
    ],
    "symbols": [
      {
        "symbol": "v",
        "name": "Recession velocity",
        "meaning": "Apparent speed away from Earth",
        "unit": "km/s"
      },
      {
        "symbol": "H_0",
        "name": "Hubble constant",
        "meaning": "Current cosmic expansion rate (~70)",
        "unit": "km/(s·Mpc)"
      },
      {
        "symbol": "d",
        "name": "Distance",
        "meaning": "Proper distance to galaxy",
        "unit": "Mpc"
      }
    ],
    "workedExample": {
      "prompt": "A galaxy lies at distance d = 80 Mpc. Using H₀ = 73 km/(s·Mpc), find its recession speed v.",
      "stepsLatex": [
        "v = (73\\,\\text{km/s/Mpc})(80\\,\\text{Mpc})",
        "v = 5840\\,\\text{km/s}"
      ],
      "answer": "5840 km/s"
    },
    "applications": [
      "Estimating cosmic distances via redshift",
      "Calculating the age of the universe (~1/H₀)",
      "Dark energy cosmology"
    ],
    "origin": "Predicted by Georges Lemaître (1927) and confirmed observationally by Edwin Hubble (1929).",
    "whenItStopsWorking": "Local galaxies (like Andromeda) are bound by gravity; at extreme redshifts, relativistic cosmological models are needed.",
    "canvasPreset": "orbit"
  }
];
