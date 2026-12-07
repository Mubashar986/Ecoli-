import { EquationCard } from "@/types/ecoli";
import { GENERATED_EQUATIONS } from "@/data/generatedEquations";

export const CORE_EQUATIONS: EquationCard[] = [
  {
    id: "eq-newton-2",
    slug: "newtons-second-law",
    subject: "physics",
    variant: "equation",
    topicLabel: "Classical mechanics",
    title: "Newton's second law",
    latex: "\\vec{F} = m\\vec{a}",
    typedNotation: "F = m * a",
    hook: "Push harder, it speeds up faster. Make it heavier, it fights back.",
    whyItExists:
      "Before Newton, people thought motion required a constant push. This law showed that force is not what keeps things moving—it is what changes how they move.",
    plainEnglish:
      "The net force acting on an object equals its mass multiplied by its acceleration. Mass measures inertia: how stubbornly an object resists changing its velocity.",
    howToUse: [
      "Sum all vector forces acting on the object to find net force F.",
      "Divide net force by mass m to predict acceleration a.",
      "Integrate acceleration over time to track velocity and position.",
    ],
    symbols: [
      { symbol: "\\vec{F}", name: "Net force", meaning: "Total push or pull acting on the body", unit: "N (kg·m/s²)" },
      { symbol: "m", name: "Mass", meaning: "Inertial resistance to acceleration", unit: "kg" },
      { symbol: "\\vec{a}", name: "Acceleration", meaning: "Rate of change of velocity", unit: "m/s²" },
    ],
    workedExample: {
      prompt: "A 1,200 kg electric car experiences a net forward force of 4,800 N. What is its acceleration?",
      stepsLatex: [
        "a = \\frac{F}{m}",
        "a = \\frac{4800\\,\\text{N}}{1200\\,\\text{kg}} = 4.0\\,\\text{m/s}^2",
      ],
      answer: "4.0 m/s² (0 to 100 km/h in ~6.9 seconds)",
    },
    applications: [
      "Rocket thrust and staging calculations",
      "Automotive braking and crash-safety engineering",
      "Robotics actuator torque control",
    ],
    origin: "Published by Isaac Newton in Philosophiæ Naturalis Principia Mathematica (1687), originally stated in terms of momentum change dp/dt.",
    whenItStopsWorking:
      "Breaks down near the speed of light (where relativistic momentum γmv is required) and at atomic scales (where quantum wavefunctions govern).",
    canvasPreset: "waves",
    interactiveSim: { simType: "projectile", label: "Explore motion & acceleration" },
  },
  {
    id: "eq-attention",
    slug: "scaled-dot-product-attention",
    subject: "ai",
    variant: "equation",
    topicLabel: "Transformers & LLMs",
    title: "Scaled dot-product attention",
    latex: "\\text{Attention}(Q,K,V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V",
    typedNotation: "Attention(Q, K, V) = softmax((Q @ K.T) / sqrt(d_k)) @ V",
    hook: "Every token asks a question, matches against every key, and blends the answers.",
    whyItExists:
      "Recurrent neural networks struggled to remember words far apart in a sentence. Attention lets every token directly look at every other token in a single parallel matrix step.",
    plainEnglish:
      "Queries (Q) are compared with Keys (K) via dot products, scaled by √d_k so softmax doesn't saturate into tiny gradients, normalized into probabilities, and used to take a weighted sum of Values (V).",
    howToUse: [
      "Project each token embedding into Query, Key, and Value vectors.",
      "Compute similarity scores QKᵀ and divide by √d_k.",
      "Apply softmax row-wise to get attention weights summing to 1, then multiply by V.",
    ],
    symbols: [
      { symbol: "Q", name: "Queries", meaning: "What each token is looking for", unit: "ℝ^(n×d_k)" },
      { symbol: "K", name: "Keys", meaning: "What each token advertises it contains", unit: "ℝ^(n×d_k)" },
      { symbol: "V", name: "Values", meaning: "Information payload passed forward", unit: "ℝ^(n×d_v)" },
      { symbol: "\\sqrt{d_k}", name: "Scale factor", meaning: "Prevents dot-product variance explosion", unit: "dimensionless" },
    ],
    workedExample: {
      prompt: "If two token vectors have dot product 4.0 and key dimension d_k = 16, what is the scaled logit before softmax?",
      stepsLatex: [
        "\\text{logit} = \\frac{q \\cdot k}{\\sqrt{d_k}}",
        "\\text{logit} = \\frac{4.0}{\\sqrt{16}} = \\frac{4.0}{4} = 1.0",
      ],
      answer: "1.0 (keeping gradients healthy instead of saturating softmax)",
    },
    applications: [
      "Large Language Models (Gemini, GPT, Claude)",
      "AlphaFold protein structure prediction",
      "Vision Transformers and video generation",
    ],
    origin: "Introduced by Vaswani et al. in 'Attention Is All You Need' (Google, 2017).",
    whenItStopsWorking:
      "Standard attention scales quadratically O(n²) in sequence length n, requiring FlashAttention, sparse patterns, or linear/state-space hybrids at million-token contexts.",
    canvasPreset: "neural",
    interactiveSim: { simType: "sigmoid", label: "Explore neural activation & scaling" },
  },
  {
    id: "eq-compound-return",
    slug: "continuously-compounded-return",
    subject: "maths",
    variant: "worked_example",
    topicLabel: "Worked example",
    title: "Continuously compounded return",
    latex: "r = \\ln\\frac{P_1}{P_0}",
    typedNotation: "r = ln(P1 / P0)",
    hook: "Log returns add cleanly across time—no messy compounding products.",
    whyItExists:
      "Simple percentage gains aren't symmetric (+50% then -50% leaves you at 75%). Log returns are perfectly time-additive and symmetric.",
    plainEnglish:
      "Taking the natural logarithm of the price ratio converts multiplicative growth into an additive continuous rate.",
    howToUse: [
      "Divide final value P₁ by initial value P₀.",
      "Take the natural logarithm ln(P₁/P₀).",
      "Sum multi-period log returns directly to get total continuous return.",
    ],
    symbols: [
      { symbol: "r", name: "Log return", meaning: "Continuous rate of return", unit: "dimensionless" },
      { symbol: "P_1", name: "Final price", meaning: "Asset value at end of period", unit: "currency" },
      { symbol: "P_0", name: "Initial price", meaning: "Asset value at start of period", unit: "currency" },
    ],
    workedExample: {
      prompt: "A stock moves from 50 to 55. Find its continuously compounded return.",
      stepsLatex: [
        "r = \\ln\\left(\\frac{55}{50}\\right) = \\ln(1.10)",
        "r \\approx 0.09531 = 9.53\\%",
      ],
      answer: "9.53% continuous return (vs. 10.00% simple return)",
    },
    applications: [
      "Black-Scholes option pricing and quantitative finance",
      "Population and bacterial growth rate modeling",
      "Radioactive decay and compound interest",
    ],
    origin: "Rooted in Jacob Bernoulli's discovery of the constant e (1683) while studying continuous compounding.",
    whenItStopsWorking:
      "Undefined if P₁ ≤ 0 (e.g., bankruptcies or negative commodity futures prices) and does not sum linearly across assets in a portfolio.",
    canvasPreset: "curve",
    interactiveSim: { simType: "compound", label: "Explore exponential growth" },
  },
  {
    id: "eq-schrodinger",
    slug: "schrodinger-equation",
    subject: "physics",
    variant: "equation",
    topicLabel: "Quantum mechanics",
    title: "Time-dependent Schrödinger equation",
    latex: "i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\hat{H}\\psi",
    typedNotation: "i * hbar * d(psi)/dt = H * psi",
    hook: "Energy rotates a quantum wave's phase; the Hamiltonian drives the future.",
    whyItExists:
      "Classical trajectories fail for electrons inside atoms. Schrödinger found the wave equation governing how quantum probability amplitudes evolve in time.",
    plainEnglish:
      "The rate at which a quantum state ψ evolves in time is determined by applying the total-energy operator (Hamiltonian Ĥ) to it, scaled by the reduced Planck constant ħ.",
    howToUse: [
      "Write the Hamiltonian Ĥ = kinetic energy + potential energy V(x).",
      "Solve for eigenstates ψ_n with discrete energies E_n.",
      "Compute |ψ(x,t)|² to find the probability density of detecting the particle at x.",
    ],
    symbols: [
      { symbol: "i", name: "Imaginary unit", meaning: "√−1, enabling wave-like phase rotation", unit: "dimensionless" },
      { symbol: "\\hbar", name: "Reduced Planck constant", meaning: "Quantum scale of action h / 2π", unit: "1.055 × 10⁻³⁴ J·s" },
      { symbol: "\\psi", name: "Wavefunction", meaning: "Complex probability amplitude of the system", unit: "m^(−3/2)" },
      { symbol: "\\hat{H}", name: "Hamiltonian", meaning: "Total energy operator (T + V)", unit: "J" },
    ],
    workedExample: {
      prompt: "For a stationary state with energy E = 2.0 eV, how fast does its phase rotate in radians per second?",
      stepsLatex: [
        "\\omega = \\frac{E}{\\hbar} = \\frac{2.0 \\times 1.602 \\times 10^{-19}\\,\\text{J}}{1.055 \\times 10^{-34}\\,\\text{J}\\cdot\\text{s}}",
        "\\omega \\approx 3.04 \\times 10^{15}\\,\\text{rad/s}",
      ],
      answer: "3.04 × 10¹⁵ rad/s (optical frequency)",
    },
    applications: [
      "Semiconductor transistor and microchip design",
      "Quantum chemistry and drug discovery",
      "Lasers, MRI scanners, and quantum computing",
    ],
    origin: "Formulated by Erwin Schrödinger in 1925 and published in 1926, earning the 1933 Nobel Prize in Physics.",
    whenItStopsWorking:
      "Non-relativistic and ignores electron spin; at high speeds or particle creation/annihilation you need the Dirac equation or Quantum Field Theory.",
    canvasPreset: "waves",
    interactiveSim: { simType: "wave", label: "Explore quantum wave interference" },
  },
  {
    id: "eq-ideal-gas",
    slug: "ideal-gas-law",
    subject: "chemistry",
    variant: "equation",
    topicLabel: "Thermodynamics",
    title: "Ideal gas law",
    latex: "PV = nRT",
    typedNotation: "P * V = n * R * T",
    hook: "Heat a trapped gas and its molecules slam the walls harder—pressure climbs.",
    whyItExists:
      "Unifies Boyle's, Charles's, and Avogadro's empirical gas laws into a single state equation connecting microscopic motion to macroscopic pressure and temperature.",
    plainEnglish:
      "Pressure times volume is proportional to the number of gas molecules (in moles) and the absolute temperature in Kelvin.",
    howToUse: [
      "Convert temperature to Kelvin: T(K) = T(°C) + 273.15.",
      "Match units of R (8.314 J/(mol·K) for Pa and m³).",
      "Solve for whichever of P, V, n, or T is unknown.",
    ],
    symbols: [
      { symbol: "P", name: "Pressure", meaning: "Force per unit area from molecular collisions", unit: "Pa" },
      { symbol: "V", name: "Volume", meaning: "Container space occupied by gas", unit: "m³" },
      { symbol: "n", name: "Moles", meaning: "Amount of gas substance", unit: "mol" },
      { symbol: "R", name: "Gas constant", meaning: "8.314 J/(mol·K)", unit: "J/(mol·K)" },
      { symbol: "T", name: "Temperature", meaning: "Absolute temperature", unit: "K" },
    ],
    workedExample: {
      prompt: "1 mole of ideal gas sits in a 0.025 m³ tank at 300 K. What is its pressure?",
      stepsLatex: [
        "P = \\frac{nRT}{V} = \\frac{1 \\times 8.314 \\times 300}{0.025}",
        "P = 99{,}768\\,\\text{Pa} \\approx 0.985\\,\\text{atm}",
      ],
      answer: "99.8 kPa (nearly 1 standard atmosphere)",
    },
    applications: [
      "Scuba diving and altitude physiology",
      "Internal combustion engines and turbines",
      "Weather forecasting and atmospheric physics",
    ],
    origin: "First combined by Émile Clapeyron in 1834.",
    whenItStopsWorking:
      "Fails at very high pressures or low temperatures where molecular volume and intermolecular attractions matter (use the Van der Waals equation).",
    canvasPreset: "particles",
    interactiveSim: { simType: "ideal_gas", label: "Compress & heat the gas chamber" },
  },
  {
    id: "eq-logistic-growth",
    slug: "logistic-growth",
    subject: "biology",
    variant: "equation",
    topicLabel: "Population dynamics",
    title: "Logistic growth equation",
    latex: "\\frac{dN}{dt} = rN\\left(1 - \\frac{N}{K}\\right)",
    typedNotation: "dN/dt = r * N * (1 - N / K)",
    hook: "Bacteria divide exponentially—until food runs tight and growth bends into an S-curve.",
    whyItExists:
      "Pure exponential growth predicts infinite organisms in a finite petri dish. Adding the (1 − N/K) brake captures real resource limits.",
    plainEnglish:
      "Growth rate is fast when population N is small, peaks at half carrying capacity (K/2), and smoothly flattens to zero as N approaches K.",
    howToUse: [
      "Measure intrinsic growth rate r during early abundant-resource phase.",
      "Identify environmental carrying capacity K.",
      "Track the S-shaped population curve over time.",
    ],
    symbols: [
      { symbol: "N", name: "Population", meaning: "Number of cells or organisms", unit: "count" },
      { symbol: "r", name: "Growth rate", meaning: "Intrinsic per-capita reproduction rate", unit: "s⁻¹ or hr⁻¹" },
      { symbol: "K", name: "Carrying capacity", meaning: "Maximum sustainable population", unit: "count" },
    ],
    workedExample: {
      prompt: "An E. coli colony with r = 2.0 hr⁻¹ and K = 10⁹ cells currently has N = 5 × 10⁸ cells. How fast is it growing?",
      stepsLatex: [
        "\\frac{dN}{dt} = 2.0(5\\times 10^8)\\left(1 - 0.5\\right)",
        "\\frac{dN}{dt} = 5.0 \\times 10^8\\,\\text{cells/hr}",
      ],
      answer: "500 million new cells per hour (peak growth rate!)",
    },
    applications: [
      "Microbial fermentation and bioreactor optimization",
      "Epidemiology and infectious disease modeling",
      "Technology adoption S-curves and ecology",
    ],
    origin: "Proposed by Belgian mathematician Pierre François Verhulst in 1838.",
    whenItStopsWorking:
      "Assumes constant carrying capacity K and instant feedback; ignores predator-prey cycles, time delays, and mutation bursts.",
    canvasPreset: "helix",
    interactiveSim: { simType: "sigmoid", label: "Explore the S-curve growth brake" },
  },
  {
    id: "eq-escape-velocity",
    slug: "escape-velocity",
    subject: "astronomy",
    variant: "equation",
    topicLabel: "Orbital mechanics",
    title: "Escape velocity",
    latex: "v_e = \\sqrt{\\frac{2GM}{r}}",
    typedNotation: "v_e = sqrt(2 * G * M / r)",
    hook: "Throw fast enough and gravity never quite pulls you back to zero.",
    whyItExists:
      "Determines the exact minimum launch speed needed to break free from a planet's or star's gravitational well without further thrust.",
    plainEnglish:
      "Derived by setting kinetic energy ½mv² equal to gravitational potential energy GMm/r. Remarkably, the spacecraft's own mass m cancels out!",
    howToUse: [
      "Plug in the planet's mass M and starting distance r from its center.",
      "Multiply by 2G and take the square root.",
      "Note: direction doesn't matter (as long as you don't hit the planet).",
    ],
    symbols: [
      { symbol: "v_e", name: "Escape velocity", meaning: "Minimum speed to escape gravity", unit: "m/s" },
      { symbol: "G", name: "Gravitational constant", meaning: "6.674 × 10⁻¹¹ m³/(kg·s²)", unit: "m³/(kg·s²)" },
      { symbol: "M", name: "Central mass", meaning: "Mass of planet, star, or black hole", unit: "kg" },
      { symbol: "r", name: "Radius", meaning: "Distance from center of mass", unit: "m" },
    ],
    workedExample: {
      prompt: "Calculate Earth's escape velocity from its surface (M = 5.97 × 10²⁴ kg, r = 6.37 × 10⁶ m).",
      stepsLatex: [
        "v_e = \\sqrt{\\frac{2(6.674\\times 10^{-11})(5.97\\times 10^{24})}{6.37\\times 10^6}}",
        "v_e \\approx 11{,}186\\,\\text{m/s} \\approx 11.2\\,\\text{km/s}",
      ],
      answer: "11.2 km/s (about Mach 33)",
    },
    applications: [
      "Interplanetary mission design (Voyager, Mars rovers)",
      "Understanding why small moons lose their atmospheres",
      "Calculating the Schwarzschild radius of black holes (set v_e = c)",
    ],
    origin: "Follows directly from Newton's law of universal gravitation (1687) and conservation of energy.",
    whenItStopsWorking:
      "Ignores atmospheric drag, planetary rotation boost, and general relativistic spacetime curvature near black holes.",
    canvasPreset: "orbit",
    interactiveSim: { simType: "gravity", label: "Explore orbital velocity & gravity" },
  },
  {
    id: "eq-bayes",
    slug: "bayes-theorem",
    subject: "maths",
    variant: "equation",
    topicLabel: "Probability & inference",
    title: "Bayes' theorem",
    latex: "P(A\\mid B) = \\frac{P(B\\mid A)\\,P(A)}{P(B)}",
    typedNotation: "P(A|B) = (P(B|A) * P(A)) / P(B)",
    hook: "How rational minds update beliefs when surprising new evidence arrives.",
    whyItExists:
      "Our intuition routinely confuses 'chance of positive test given disease' with 'chance of disease given positive test.' Bayes' theorem flips conditional probabilities cleanly.",
    plainEnglish:
      "Your updated belief (posterior) equals how likely the evidence is under your hypothesis (likelihood), weighted by how plausible the hypothesis was beforehand (prior), normalized by total evidence probability.",
    howToUse: [
      "Start with your prior probability P(A) before seeing data.",
      "Multiply by the likelihood P(B|A) of observing the evidence.",
      "Divide by total probability P(B) across all competing hypotheses.",
    ],
    symbols: [
      { symbol: "P(A\\mid B)", name: "Posterior", meaning: "Updated probability of A after seeing B", unit: "[0, 1]" },
      { symbol: "P(B\\mid A)", name: "Likelihood", meaning: "Probability of evidence B if A is true", unit: "[0, 1]" },
      { symbol: "P(A)", name: "Prior", meaning: "Initial belief in A before evidence", unit: "[0, 1]" },
      { symbol: "P(B)", name: "Evidence", meaning: "Total probability of observing B", unit: "[0, 1]" },
    ],
    workedExample: {
      prompt: "A rare condition affects 1% of people. A test is 99% sensitive and has a 5% false-positive rate. If you test positive, what is P(disease | +)?",
      stepsLatex: [
        "P(D\\mid +) = \\frac{0.99 \\times 0.01}{0.99(0.01) + 0.05(0.99)}",
        "P(D\\mid +) = \\frac{0.0099}{0.0594} \\approx 16.7\\%",
      ],
      answer: "Only 16.7%—false positives outnumber true positives when the base rate is low!",
    },
    applications: [
      "Medical diagnostics and clinical screening",
      "Spam filters and Bayesian machine learning",
      "Autonomous vehicle sensor fusion (Kalman/particle filters)",
    ],
    origin: "Discovered by Reverend Thomas Bayes and published posthumously by Richard Price in 1763.",
    whenItStopsWorking:
      "Computationally intractable in high dimensions when the denominator integral P(B) has no closed form—requiring MCMC or variational inference.",
    canvasPreset: "curve",
  },
  {
    id: "eq-diffusion-forward",
    slug: "diffusion-forward-process",
    subject: "ai",
    variant: "equation",
    topicLabel: "Generative AI",
    title: "Diffusion forward process",
    latex: "x_t = \\sqrt{\\bar{\\alpha}_t}\\,x_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\epsilon",
    typedNotation: "x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * eps",
    hook: "Jump straight to any noise level t in one shot—then teach a network to reverse it.",
    whyItExists:
      "Adding tiny noise 1,000 times sequentially during training would be painfully slow. This closed-form shortcut teleports clean image x₀ directly to noisy step x_t.",
    plainEnglish:
      "Mixes the original clean signal x₀ with pure Gaussian noise ε using weights whose squares sum to 1, preserving total variance at every step.",
    howToUse: [
      "Pick a random timestep t between 1 and T.",
      "Sample Gaussian noise ε ~ N(0, I).",
      "Blend x₀ and ε with √ᾱ_t and √(1 − ᾱ_t), then train a neural network to predict ε.",
    ],
    symbols: [
      { symbol: "x_t", name: "Noisy sample", meaning: "Image/latent at noise step t", unit: "tensor" },
      { symbol: "\\bar{\\alpha}_t", name: "Signal schedule", meaning: "Cumulative signal retention at step t", unit: "(0, 1]" },
      { symbol: "x_0", name: "Clean data", meaning: "Original training image or audio", unit: "tensor" },
      { symbol: "\\epsilon", name: "Gaussian noise", meaning: "Standard normal random tensor N(0, I)", unit: "tensor" },
    ],
    workedExample: {
      prompt: "At the midpoint where ᾱ_t = 0.5, what weights multiply the clean image and the noise?",
      stepsLatex: [
        "\\sqrt{0.5} \\approx 0.707",
        "x_t \\approx 0.707\\,x_0 + 0.707\\,\\epsilon",
      ],
      answer: "Equal 0.707 amplitude each (50% signal variance, 50% noise variance)",
    },
    applications: [
      "Text-to-image generation (Imagen, Flux, Stable Diffusion)",
      "AI video synthesis and 3D asset generation",
      "De novo protein backbone design (RFdiffusion)",
    ],
    origin: "Popularized by Ho, Jain, and Abbeel in 'Denoising Diffusion Probabilistic Models' (DDPM, 2020).",
    whenItStopsWorking:
      "Standard discrete DDPM requires many denoising steps at inference; modern Flow Matching and Consistency Models straighten trajectories for 1–4 step generation.",
    canvasPreset: "neural",
  },
  {
    id: "eq-griffith",
    slug: "griffith-fracture-stress",
    subject: "physics",
    variant: "worked_example",
    topicLabel: "Worked example",
    title: "Griffith fracture stress",
    latex: "\\sigma_f = \\sqrt{\\frac{2E\\gamma}{\\pi a}}",
    typedNotation: "sigma_f = sqrt((2 * E * gamma) / (pi * a))",
    hook: "A microscopic scratch cuts glass strength by 100x—stress concentrates at the tip.",
    whyItExists:
      "Real glass shatters at 1% of its theoretical atomic bond strength. A. A. Griffith proved in 1921 that tiny surface cracks amplify stress until crack growth releases more elastic energy than it costs to create new surface.",
    plainEnglish:
      "The critical stress needed to snap a brittle material drops inversely with the square root of crack length a.",
    howToUse: [
      "Identify Young's modulus E and surface energy γ of the brittle material.",
      "Measure half-length a of the largest flaw.",
      "Compute σ_f to know the exact breaking stress.",
    ],
    symbols: [
      { symbol: "\\sigma_f", name: "Fracture stress", meaning: "Critical tensile stress causing sudden failure", unit: "Pa" },
      { symbol: "E", name: "Young's modulus", meaning: "Material stiffness", unit: "Pa" },
      { symbol: "\\gamma", name: "Surface energy", meaning: "Energy needed to create unit fracture area", unit: "J/m²" },
      { symbol: "a", name: "Crack half-length", meaning: "Size of the microscopic flaw", unit: "m" },
    ],
    workedExample: {
      prompt: "A glass sheet has Young's modulus 70 GPa, surface energy 1 J/m², and a 40 μm crack. Find its fracture stress in MPa.",
      stepsLatex: [
        "\\sigma_f = \\sqrt{\\frac{2(70\\times 10^9\\,\\text{Pa})(1\\,\\text{J/m}^2)}{\\pi(4\\times 10^{-5}\\,\\text{m})}}",
        "\\sigma_f \\approx 33.4\\,\\text{MPa}",
      ],
      answer: "33.4 MPa (far below glass's ~10 GPa ideal bond strength!)",
    },
    applications: [
      "Smartphone Gorilla Glass ion-exchange toughening",
      "Aerospace fuselage fatigue and inspection",
      "Ceramic turbine blades and civil bridge safety",
    ],
    origin: "Derived by Alan Arnold Griffith in 1921, founding modern fracture mechanics.",
    whenItStopsWorking:
      "Applies to brittle materials; ductile metals absorb massive extra energy via plastic deformation at the crack tip (requiring Irwin's plastic-zone correction).",
    canvasPreset: "waves",
  },
  {
    id: "eq-euler",
    slug: "eulers-identity",
    subject: "maths",
    variant: "equation",
    topicLabel: "Complex analysis",
    title: "Euler's identity",
    latex: "e^{i\\pi} + 1 = 0",
    typedNotation: "e^(i * pi) + 1 = 0",
    hook: "Walk halfway around the unit circle in the complex plane—you land cleanly at −1.",
    whyItExists:
      "Links five of mathematics' most fundamental constants (e, i, π, 1, 0) in one breathtaking equation, showing that imaginary exponents are simply rotations.",
    plainEnglish:
      "Because e^(iθ) = cos(θ) + i·sin(θ), rotating by angle π radians (180°) takes you from +1 directly to −1. Adding 1 brings you back to 0.",
    howToUse: [
      "Use Euler's formula e^(iθ) = cos θ + i sin θ to convert oscillations into simple exponentials.",
      "Multiply complex numbers by adding their angles instead of grinding trig identities.",
    ],
    symbols: [
      { symbol: "e", name: "Euler's number", meaning: "Base of natural growth (2.71828...)", unit: "dimensionless" },
      { symbol: "i", name: "Imaginary unit", meaning: "90° rotation operator (i² = −1)", unit: "dimensionless" },
      { symbol: "\\pi", name: "Pi", meaning: "Half-turn in radians (3.14159...)", unit: "rad" },
    ],
    workedExample: {
      prompt: "Evaluate e^(i·π/2) using Euler's formula.",
      stepsLatex: [
        "e^{i\\pi/2} = \\cos\\!\\left(\\frac{\\pi}{2}\\right) + i\\sin\\!\\left(\\frac{\\pi}{2}\\right)",
        "e^{i\\pi/2} = 0 + i(1) = i",
      ],
      answer: "i (a 90° counterclockwise quarter-turn)",
    },
    applications: [
      "Fourier transforms (MP3 audio, Wi-Fi, 5G signals)",
      "AC electrical impedance and circuit design",
      "Quantum mechanics wave phases",
    ],
    origin: "Published by Leonhard Euler in Introductio in analysin infinitorum (1748).",
    whenItStopsWorking:
      "Never stops working—it is an exact mathematical theorem over the complex numbers!",
    canvasPreset: "orbit",
    interactiveSim: { simType: "wave", label: "Explore phase rotation & waves" },
  },
  {
    id: "eq-arrhenius",
    slug: "arrhenius-equation",
    subject: "chemistry",
    variant: "equation",
    topicLabel: "Chemical kinetics",
    title: "Arrhenius equation",
    latex: "k = A\\,e^{-E_a / (RT)}",
    typedNotation: "k = A * exp(-E_a / (R * T))",
    hook: "Warm a reaction by 10°C and its speed often doubles—more molecules clear the energy hill.",
    whyItExists:
      "Explains why refrigeration preserves food and why catalysts transform industrial chemistry by lowering the activation energy barrier E_a.",
    plainEnglish:
      "The reaction rate constant k equals the collision frequency factor A multiplied by the exponentially small fraction of collisions carrying enough thermal energy to clear barrier E_a.",
    howToUse: [
      "Plot ln(k) against 1/T; the slope equals −E_a / R.",
      "Compare two temperatures to see how sensitive a reaction is to heat.",
    ],
    symbols: [
      { symbol: "k", name: "Rate constant", meaning: "Speed factor of the chemical reaction", unit: "varies by order" },
      { symbol: "A", name: "Pre-exponential factor", meaning: "Frequency of properly oriented collisions", unit: "same as k" },
      { symbol: "E_a", name: "Activation energy", meaning: "Minimum energy hill to react", unit: "J/mol" },
      { symbol: "T", name: "Temperature", meaning: "Absolute temperature", unit: "K" },
    ],
    workedExample: {
      prompt: "If a catalyst drops E_a/(RT) from 10 to 5, by what factor does the reaction speed up?",
      stepsLatex: [
        "\\frac{k_{\\text{cat}}}{k_0} = \\frac{e^{-5}}{e^{-10}} = e^{5}",
        "e^{5} \\approx 148.4\\times\\text{ faster}",
      ],
      answer: "148× faster reaction rate!",
    },
    applications: [
      "Enzyme catalysis inside living cells",
      "Battery aging and semiconductor reliability testing",
      "Cooking, food preservation, and industrial catalysis",
    ],
    origin: "Proposed by Svante Arrhenius in 1889 (Nobel Prize in Chemistry, 1903).",
    whenItStopsWorking:
      "Deviates at ultra-low temperatures where quantum tunneling lets protons/electrons pass through the barrier instead of climbing over it.",
    canvasPreset: "particles",
  },
];

export const EQUATIONS: EquationCard[] = [
  ...CORE_EQUATIONS,
  ...GENERATED_EQUATIONS,
];

export function getEquationBySlug(slug: string): EquationCard | undefined {
  return EQUATIONS.find((e) => e.slug === slug);
}
