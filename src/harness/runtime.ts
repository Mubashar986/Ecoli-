import { dbGetEquations, dbGetVoyageWorlds, dbGetUserProgress, dbGetSrsCards } from "@/db/repository";
import { EquationCard } from "@/types/ecoli";
import { TutorWidget, AppAction, FrontendCommand, ActiveScreenState } from "@/types/tutor";
import {
  getOrCreateSession,
  saveSessionMemory,
  appendTutorMessage,
  getRecentMessages,
  recordHarnessTrace,
  SessionMemory,
} from "@/harness/memory";
import { InternalDepth, getSilentDepthDirective } from "@/harness/skills";
import { readMainMasteryPrompt, readProgressiveSkill } from "@/harness/skillLoader";
import {
  callFrontierGateway,
  ChatCompletionMessage,
  OpenAIToolDef,
} from "@/harness/llmClient";

export interface HarnessTurnInput {
  sessionId: string;
  message: string;
  imageDataUrl?: string;
  activeScreen?: ActiveScreenState;
  userId?: string;
  signal?: AbortSignal;
  onStatus?: (label: string) => void;
}

export interface HarnessTurnOutput {
  text: string;
  formulaLatex?: string;
  widgets: TutorWidget[];
  appActions: AppAction[];
  followUps: string[];
  frontendCommands: FrontendCommand[];
}

const APP_TOOLS: OpenAIToolDef[] = [
  {
    type: "function",
    function: {
      name: "search_equations",
      description:
        "Search Ecoli's database of STEM & AI equations, worked examples, symbols, and breakdown limits.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Keyword like 'newton', 'attention', 'gas', 'hubble', 'pH'" },
          subject: { type: "string", description: "Optional: physics, maths, chemistry, biology, astronomy, ai" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_voyage_curriculum",
      description: "Inspect available Voyage courses, worlds, units, and interactive lessons.",
      parameters: {
        type: "object",
        properties: {
          subject: { type: "string", description: "Optional: physics, maths, chemistry, ai" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_learner_progress",
      description: "Inspect the learner's XP, streak, completed lessons, saved equations, and due review cards.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "load_skill",
      description:
        "Load a specialized craft skill on-demand before generating a 3D scene, interactive 2D simulation, or conceptual diagram. ALWAYS call load_skill('3d-world-craft') before outputting a three_live_scene widget.",
      parameters: {
        type: "object",
        properties: {
          skill_name: {
            type: "string",
            enum: ["3d-world-craft", "2d-sim-craft", "diagram-craft"],
            description: "The specialized craft skill to load into context.",
          },
        },
        required: ["skill_name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "control_frontend",
      description:
        "Directly control Ecoli's live UI when the user asks to plot an equation in Studio, adjust Studio sliders, or jump to a page.",
      parameters: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["navigate", "set_studio_expr", "set_studio_params"],
          },
          href: { type: "string", description: "Route path for navigate, e.g. '/studio', '/voyage', '/equation/newtons-second-law'" },
          expr: { type: "string", description: "mathjs expression for set_studio_expr" },
          params: { type: "object", description: "Key-value numeric sliders for set_studio_params" },
          reason: { type: "string", description: "Short friendly note describing the UI update" },
        },
        required: ["type", "reason"],
      },
    },
  },
];

function inferSilentDepth(message: string, prevDepth: InternalDepth): InternalDepth {
  const m = message.toLowerCase();
  if (/\b(toddler|3 year|4 year|5 year|6 year|eli5|baby|preschool|kindergarten|little kid)\b/.test(m)) {
    return "early_childhood";
  }
  if (/\b(8 year|9 year|10 year|elementary|middle school|simple story|kid)\b/.test(m)) {
    return "elementary";
  }
  if (/\b(phd|research|lagrangian|hamiltonian|manifold|theorem|proof|asymptotic|covariant)\b/.test(m)) {
    return "frontier";
  }
  if (/\b(undergrad|university|calculus|eigen|matrix|gradient|backprop|softmax|attention|schrodinger|diffusion)\b/.test(m)) {
    return "university";
  }
  if (/^\s*[0-3]\s*$/.test(m) || m.length < 18) return prevDepth;
  return "secondary";
}

function detectFrustration(message: string): boolean {
  return /\b(don't get it|dont get it|too hard|confused|lost|just tell me|give up|impossible|stuck|makes no sense)\b/i.test(
    message
  );
}

function parseCalibrationReply(message: string): number | null {
  const exact = message.trim().match(/^([0-3])$/);
  if (exact) return Number(exact[1]);
  const levelMatch = message.match(/\blevel\s*([0-3])\b/i);
  if (levelMatch) return Number(levelMatch[1]);
  return null;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Pass 1: Direct parse
  try {
    return JSON.parse(cleaned);
  } catch {
    // continue
  }

  // Pass 2: Extract outermost {...}, repair unescaped LaTeX backslashes AND raw newlines inside string literals
  const match = cleaned.match(/\{[\s\S]*\}/);
  const candidate = match ? match[0] : cleaned;
  const escapeControlCharsInStrings = (src: string) => {
    let out = "";
    let inStr = false;
    let esc = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (esc) {
        out += ch;
        esc = false;
        continue;
      }
      if (ch === "\\" && inStr) {
        out += ch;
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        out += ch;
        continue;
      }
      if (inStr && ch === "\n") {
        out += "\\n";
        continue;
      }
      if (inStr && ch === "\r") {
        continue;
      }
      if (inStr && ch === "\t") {
        out += "\\t";
        continue;
      }
      out += ch;
    }
    return out;
  };
  const repaired = escapeControlCharsInStrings(candidate)
    // Protect LaTeX commands starting with b/f/r/t/u/n from turning into JSON control chars
    .replace(/\\(?=(?:frac|theta|tau|text|times|to|beta|bar|begin|boxed|rho|right|rightarrow|nabla|neq|nu|uparrow|underline)\b)/g, "\\\\")
    .replace(/\\(?!["\\/bfnrtu])/g, "\\\\");
  try {
    return JSON.parse(repaired);
  } catch {
    // continue
  }

  // Pass 3: Salvage fields from truncated/malformed JSON so raw JSON NEVER leaks to the user
  const textMatch = candidate.match(/"text"\s*:\s*"((?:[^"\\]|\\.)*)"/);
  if (textMatch) {
    const salvagedText = textMatch[1]
      .replace(/\\n/g, "\n")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
    const latexMatch = candidate.match(/"formulaLatex"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    return {
      text: salvagedText,
      formulaLatex: latexMatch
        ? latexMatch[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\")
        : undefined,
      widgets: [],
      appActions: [],
      followUps: ["Build an interactive simulation for this", "Give me a quick check"],
    };
  }

  return null;
}

function validateThreeLiveScript(script: string): { ok: boolean; reason?: string } {
  const s = String(script || "").trim();
  if (s.length < 40) return { ok: false, reason: "3D script is too short or empty." };
  if (/\b(window|document|fetch|XMLHttpRequest|WebSocket|localStorage|globalThis|self|importScripts|eval|Function|constructor)\b/.test(s)) {
    return { ok: false, reason: "Forbidden browser/worker global detected inside 3D script." };
  }
  if (/\.clone\s*\(\s*\)/.test(s)) {
    return { ok: false, reason: "Avoid .clone() in Three-Live worker; instantiate fresh materials/vectors directly." };
  }
  if (/\b(ExtrudeGeometry|THREE\.Plane)\b|\.lengthSq\s*\(\s*\)/.test(s)) {
    return { ok: false, reason: "Unsupported Three-Live API detected (ExtrudeGeometry, THREE.Plane, or .lengthSq())." };
  }
  if (!/scene\.add\s*\(/.test(s)) {
    return { ok: false, reason: "3D script must call scene.add(...) to mount geometry." };
  }
  try {
    // Parse-only syntax validation (does not execute)
    // eslint-disable-next-line no-new-func
    new Function("THREE", "scene", "PARAMS", "ANIMATE", s);
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: `JavaScript syntax error: ${(err as Error).message}` };
  }
}

function sanitizeAppHref(rawHref: string): string {
  const trimmed = String(rawHref || "").trim();
  if (!trimmed.startsWith("/")) return "/studio";
  const [pathPart, queryPart] = trimmed.split("?");
  const cleanPath = pathPart.replace(/\/+$/, "") || "/";
  const qs = queryPart ? `?${queryPart}` : "";

  if (cleanPath === "/voyage") return `/voyage${qs}`;
  if (cleanPath.startsWith("/voyage/")) {
    const seg = cleanPath.split("/")[2];
    return seg ? `/voyage?world=${encodeURIComponent(seg)}` : "/voyage";
  }
  if (cleanPath === "/studio") return `/studio${qs}`;
  if (cleanPath.startsWith("/studio/")) {
    const seg = cleanPath.split("/")[2] || "";
    if (/3d|molecule|ar|vr/i.test(seg)) return "/studio?mode=3d";
    return `/studio${qs}`;
  }
  if (
    cleanPath === "/" ||
    cleanPath === "/feed" ||
    cleanPath === "/tutor" ||
    cleanPath === "/sky" ||
    cleanPath === "/challenge" ||
    cleanPath === "/equations" ||
    cleanPath === "/you" ||
    cleanPath.startsWith("/equation/")
  ) {
    return `${cleanPath}${qs}`;
  }
  return "/studio";
}

function sanitizeOutput(
  out: {
    text: string;
    formulaLatex?: string;
    widgets?: TutorWidget[];
    appActions?: AppAction[];
    followUps?: string[];
  },
  frontendCommands: FrontendCommand[],
  memory: SessionMemory
): { result: HarnessTurnOutput; passed: boolean } {
  let text = String(out.text || "").trim();
  let passed = true;

  const leaks = /\b(Mode:\s*\w+|inferredDepth|detectedLevel|SQLite|Harness|Pre-Phase 0|control_frontend)\b/gi;
  if (leaks.test(text)) {
    text = text.replace(leaks, "").replace(/\s{2,}/g, " ").trim();
    passed = false;
  }

  if (/mastery of ["']?[0-3]["']?/i.test(text) && memory.activeTopic) {
    text = text.replace(/mastery of ["']?[0-3]["']?/i, `mastery of ${memory.activeTopic}`);
    passed = false;
  }

  const widgets = Array.isArray(out.widgets)
    ? out.widgets.filter((w) => w && typeof w === "object" && "type" in w)
    : [];

  const appActions = Array.isArray(out.appActions)
    ? out.appActions
        .filter((a) => a && typeof a.label === "string" && typeof a.href === "string")
        .map((a) => ({ ...a, href: sanitizeAppHref(a.href) }))
    : [];

  const safeCommands: FrontendCommand[] = frontendCommands.map((cmd) =>
    cmd.type === "navigate" ? { ...cmd, href: sanitizeAppHref(cmd.href) } : cmd
  );

  const followUps = Array.isArray(out.followUps)
    ? out.followUps.filter((f) => typeof f === "string" && f.trim().length > 0).slice(0, 3)
    : [];

  return {
    result: {
      text: text || "Let's explore this together.",
      formulaLatex: out.formulaLatex || undefined,
      widgets,
      appActions,
      followUps,
      frontendCommands: safeCommands,
    },
    passed,
  };
}

export async function runEcoliHarness(input: HarnessTurnInput): Promise<HarnessTurnOutput> {
  const startedAt = Date.now();
  const {
    sessionId,
    message,
    imageDataUrl,
    activeScreen,
    userId = "default-guest",
    signal,
    onStatus,
  } = input;
  const trimmed = message.trim() || (imageDataUrl ? "Help me understand this image step by step." : "");

  const memory = await getOrCreateSession(sessionId, userId);
  const recent = await getRecentMessages(sessionId, 8);

  await appendTutorMessage({
    id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sessionId,
    role: "user",
    text: trimmed,
    createdAt: new Date().toISOString(),
  });

  const calNum = parseCalibrationReply(trimmed);
  const frustrated = detectFrustration(trimmed);
  const isPredictionReply =
    memory.awaitingInputType === "prediction" || /^my prediction:/i.test(trimmed);

  memory.inferredDepth = inferSilentDepth(trimmed, memory.inferredDepth);

  if (calNum !== null) {
    memory.priorKnowledge = calNum;
    if (!memory.activeTopic && activeScreen?.activeEquationTitle) {
      memory.activeTopic = activeScreen.activeEquationTitle;
    }
    memory.currentPhase = calNum >= 2 ? "cognitive_conflict" : "prediction_commit";
    memory.awaitingInputType = "prediction";
  } else if (isPredictionReply) {
    memory.currentPhase = "first_principles_sim";
    memory.awaitingInputType = "open";
  } else if (!frustrated) {
    const looksLikeNewTopic = trimmed.length > 6 && !/^(yes|no|ok|next|continue)$/i.test(trimmed);
    if (looksLikeNewTopic || !memory.activeTopic) {
      memory.activeTopic = trimmed.slice(0, 120);
      if (memory.title === "New Conversation") {
        memory.title = trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed;
      }
      memory.priorKnowledge = null;
      memory.currentPhase =
        memory.inferredDepth === "early_childhood" ? "play_wonder" : "calibration";
      memory.awaitingInputType =
        memory.inferredDepth === "early_childhood" ? "open" : "calibration";
    }
  }

  // Load the ONE full, intact 20-Phase Universal Mastery main system prompt (prefix-cached!)
  const mainMasteryPrompt = await readMainMasteryPrompt();
  // Only trigger proactive 3D build mode when user explicitly asks to build/create/generate/show a 3D model,
  // NOT on conceptual follow-up questions about an existing 3D simulation (e.g. "I clicked on Oxygen Atom").
  const isMeshOrDiscoveryQuestion =
    /^in the ["'].*["'] 3d simulation, i clicked on/i.test(trimmed) ||
    /^i tested the ["'].*["'] 3d simulation/i.test(trimmed);
  const wants3dNow =
    !isMeshOrDiscoveryQuestion &&
    /\b(build|create|generate|genrate|make|show|design|render|visualize|simulate)\b[\s\S]{0,40}\b(3d|3-d|three\.js|three-live|solenoid|molecule|helix|lattice|orbital|ar\b|vr\b)\b/i.test(
      trimmed
    );
  const wantsVisualNow =
    !isMeshOrDiscoveryQuestion &&
    /\b(build|create|generate|genrate|show|make|simulate|draw|plot|visualize)\b/i.test(trimmed);
  const preloaded3dSkill = wants3dNow ? await readProgressiveSkill("3d-world-craft") : null;
  const toolsCalled: string[] = preloaded3dSkill ? ["load_skill:3d-world-craft"] : [];
  const frontendCommands: FrontendCommand[] = [];

  const screenContextSummary = activeScreen
    ? JSON.stringify(activeScreen)
    : '{"route":"/tutor"}';

  const fullSystemPrompt = `${mainMasteryPrompt}
${preloaded3dSkill ? `\n---\nPRE-LOADED CRAFT SKILL (FOLLOW STRICTLY):\n${preloaded3dSkill}\n` : ""}
---
RUNTIME SESSION CONTEXT (INTERNAL ONLY — NEVER REVEAL):
- Silent depth directive: ${getSilentDepthDirective(memory.inferredDepth)}
- Frustration detected: ${frustrated ? "YES — activate Emotional Recovery Protocol immediately!" : "no"}
- Active frontend screen: ${screenContextSummary}
- Active topic: ${memory.activeTopic || trimmed}
- Prior knowledge (0–3): ${memory.priorKnowledge ?? "not calibrated yet"}
- Current phase: ${memory.currentPhase}
${wants3dNow ? "- DIRECTIVE: The learner explicitly requested a 3D interactive model. DO NOT block them behind a calibration quiz — IMMEDIATELY output a rich `three_live_scene` widget with `sliders`, `playPills`, `hotspots`, and `playChallenge` on THIS turn!" : wantsVisualNow ? "- DIRECTIVE: The learner explicitly requested a visual/simulation — include an interactive widget immediately on this turn rather than only a calibration gate." : ""}
${imageDataUrl ? "- The learner attached a homework/equation image. Guide them Socratically through it!" : ""}

FINAL RESPONSE SCHEMA (STRICT RAW JSON ONLY — NO MARKDOWN FENCES):
{
  "text": "2-4 warm, clear sentences. Supports Markdown (**bold**, *italic*, inline $math$ and $$block$$).",
  "formulaLatex": "optional hero KaTeX string without $ signs",
  "widgets": [
    // Pick 1-2 highest-value widgets for this turn:
    // { "type": "three_live_scene", "title": "...", "caption": "...", "script": "...", "sliders": [{"name":"...","label":"...","min":0,"max":10,"step":0.1,"value":5,"unit":""}], "playPills": [{"label":"Normal","params":{"...":5},"xray":false,"explode":false}], "hotspots": [{"meshName":"...","label":"...","summary":"..."}], "playChallenge": "1-sentence discovery mission" }
    // { "type": "live_artifact", "title": "...", "caption": "...", "html": "<div ...><svg/canvas/sliders/script>...</script></div>" }
    // { "type": "mermaid_diagram", "title": "...", "chart": "flowchart TD\\n  A[Start] --> B[End]", "caption": "..." }
    // { "type": "calibration_gate", "concept": "...", "tierLabel": "...", "question": "..." }
    // { "type": "prediction_commit", "phaseLabel": "Commit Your Prediction", "conflictPrompt": "...", "hint": "..." }
    // { "type": "inline_mcq", "eyebrow": "QUICK CHECK", "question": "...", "options": ["..."], "correctIndex": 0, "explanation": "..." }
    // { "type": "interactive_sim", "title": "...", "caption": "...", "simId": "projectile_arc"|"motion_road"|"velocity_graph"|"quadratic_parabola"|"water_molecule"|"sigmoid_neuron"|"attention_weights"|"custom_plotter", "customExpr": "...", "sliders": [...] }
    // { "type": "recovery_protocol", "normalizeText": "...", "originPain": "...", "tinyStepPrompt": "..." }
  ],
  "appActions": [
    // Optional 1-2 deep links: { "label": "Explore in Studio", "href": "/studio", "kind": "studio"|"voyage"|"equation"|"challenge"|"sky" }
  ],
  "followUps": ["2-3 natural clickable follow-up prompts"]
}`;

  const validImageUrl =
    typeof imageDataUrl === "string" &&
    imageDataUrl.startsWith("data:image/") &&
    imageDataUrl.length <= 4_500_000
      ? imageDataUrl
      : undefined;

  const userContent = validImageUrl
    ? [
        { type: "text" as const, text: trimmed },
        { type: "image_url" as const, image_url: { url: validImageUrl } },
      ]
    : trimmed;

  const messages: ChatCompletionMessage[] = [
    { role: "system", content: fullSystemPrompt },
    ...recent.slice(-6).map((r) => ({
      role: r.role as "user" | "assistant",
      content: r.text,
    })),
    { role: "user", content: userContent },
  ];

  type RawHarnessResult = {
    text: string;
    formulaLatex?: string;
    widgets?: TutorWidget[];
    appActions?: AppAction[];
    followUps?: string[];
  };
  let parsedResult: RawHarnessResult | null = null;
  let usedModel = "fallback";

  onStatus?.("Thinking...");

  for (let round = 0; round < 3; round++) {
    const isFinalRound = round === 2;
    const forceJsonDirect = isFinalRound || Boolean(preloaded3dSkill);
    const res = await callFrontierGateway({
      messages,
      tools: forceJsonDirect ? undefined : APP_TOOLS,
      jsonMode: forceJsonDirect,
      temperature: 0.55,
      signal,
    });

    if (!res) break;
    usedModel = res.model;

    const msg = res.message;
    if (msg.tool_calls && msg.tool_calls.length > 0 && !isFinalRound) {
      messages.push(msg);
      for (const tc of msg.tool_calls) {
        toolsCalled.push(tc.function.name);
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(tc.function.arguments || "{}");
        } catch {
          args = {};
        }

        let toolOut = "{}";
        if (tc.function.name === "search_equations") {
          onStatus?.("Checking equations...");
          const hits = await dbGetEquations(
            args.subject ? String(args.subject) : undefined,
            String(args.query || "")
          );
          toolOut = JSON.stringify(
            hits.slice(0, 3).map((e) => ({
              title: e.title,
              slug: e.slug,
              subject: e.subject,
              latex: e.latex,
              hook: e.hook,
              plainEnglish: e.plainEnglish,
              limits: e.whenItStopsWorking,
              example: e.workedExample,
            }))
          );
        } else if (tc.function.name === "get_voyage_curriculum") {
          onStatus?.("Checking courses...");
          const worlds = await dbGetVoyageWorlds();
          const filtered = args.subject
            ? worlds.filter((w) => w.subject === String(args.subject))
            : worlds;
          toolOut = JSON.stringify(
            filtered.map((w) => ({
              subject: w.subject,
              world: w.title,
              units: w.units.map((u) => ({ title: u.title, lessons: u.lessons.map((l) => l.title) })),
            }))
          );
        } else if (tc.function.name === "get_learner_progress") {
          const [progress, srs] = await Promise.all([
            dbGetUserProgress(userId),
            dbGetSrsCards(userId),
          ]);
          toolOut = JSON.stringify({
            xp: progress?.xp ?? 0,
            streak: progress?.streak ?? 0,
            completedLessons: progress?.completedLessonIds.length ?? 0,
            dueReviews: srs.filter((c) => new Date(c.dueAt).getTime() <= Date.now()).length,
          });
        } else if (tc.function.name === "load_skill") {
          const skillName = String(args.skill_name || "");
          onStatus?.("Loading design craft...");
          const skillBody = await readProgressiveSkill(skillName);
          toolOut = skillBody
            ? skillBody
            : JSON.stringify({ error: `Unknown skill: ${skillName}` });
        } else if (tc.function.name === "control_frontend") {
          const cmdType = String(args.type || "");
          const reason = String(args.reason || "Updated view");
          if (cmdType === "navigate" && typeof args.href === "string") {
            frontendCommands.push({ type: "navigate", href: args.href, reason });
          } else if (cmdType === "set_studio_expr" && typeof args.expr === "string") {
            frontendCommands.push({ type: "set_studio_expr", expr: args.expr, reason });
          } else if (cmdType === "set_studio_params" && args.params && typeof args.params === "object") {
            frontendCommands.push({
              type: "set_studio_params",
              params: args.params as Record<string, number>,
              reason,
            });
          }
          toolOut = JSON.stringify({ ok: true, queued: cmdType });
        }

        messages.push({
          role: "tool",
          tool_call_id: tc.id,
          name: tc.function.name,
          content: toolOut,
        });
      }
      continue;
    }

    if (msg.content) {
      const obj = extractJsonObject(msg.content);
      if (obj && typeof obj.text === "string") {
        // Pre-flight syntax & safety validation for any generated 3D scene
        const widgetsArr = Array.isArray(obj.widgets) ? (obj.widgets as TutorWidget[]) : [];
        const invalid3d = widgetsArr.find((w) => {
          if (w && typeof w === "object" && w.type === "three_live_scene") {
            return !validateThreeLiveScript(w.script).ok;
          }
          return false;
        });
        if (invalid3d && invalid3d.type === "three_live_scene") {
          if (round < 2) {
            const check = validateThreeLiveScript(invalid3d.script);
            onStatus?.("Polishing 3D scene...");
            messages.push({ role: "assistant", content: msg.content });
            messages.push({
              role: "user",
              content: `Repair the three_live_scene script (${check.reason}) and return the complete valid JSON response again.`,
            });
            continue;
          }
          // On final round, strip invalid 3D widgets so unsafe/broken scripts never execute
          obj.widgets = widgetsArr.filter(
            (w) => !(w && typeof w === "object" && w.type === "three_live_scene" && !validateThreeLiveScript(w.script).ok)
          );
        }
        parsedResult = obj as unknown as RawHarnessResult;
      } else if (!msg.content.trim().startsWith("{")) {
        parsedResult = {
          text: msg.content,
          widgets: [],
          appActions: [],
          followUps: ["Build an interactive simulation for this", "Quiz me on this"],
        };
      }
      break;
    }
  }

  if (!parsedResult) {
    parsedResult = {
      text: "I hit a temporary connection slowdown while generating that response. Tap **Regenerate** and I'll answer your exact question right away.",
      widgets: [],
      appActions: [],
      followUps: ["Try again", "Explain this simply first"],
    };
  }

  // Deterministic navigation fallback when user explicitly asks to open Studio or Voyage
  if (frontendCommands.length === 0) {
    const low = trimmed.toLowerCase();
    if (/\b(open|go to|take me to|launch|switch to)\b.*\b(3d|ar|vr)\b.*\b(studio|lab)?\b/.test(low)) {
      frontendCommands.push({
        type: "navigate",
        href: "/studio?mode=3d",
        reason: "Opening 3D · AR Lab in Studio",
      });
    } else if (/\b(open|go to|take me to|launch|switch to)\b.*\bstudio\b/.test(low)) {
      const labHint = /fourier|sound|wave/.test(low)
        ? "?lab=fourier_synth"
        : /vector|electric|field/.test(low)
        ? "?lab=vector_field"
        : /gas|kinetic|particle/.test(low)
        ? "?lab=particle_chamber"
        : /orbit|planet|gravity/.test(low)
        ? "?lab=orbital_gravity"
        : /gradient|descent|ml|ai/.test(low)
        ? "?lab=gradient_descent"
        : /3d|molecule|dna|water|ar/.test(low)
        ? "?mode=3d"
        : "";
      frontendCommands.push({
        type: "navigate",
        href: `/studio${labHint}`,
        reason: "Opening Equation Studio",
      });
    } else if (/\b(open|go to|take me to|launch|switch to)\b.*\bvoyage\b/.test(low)) {
      frontendCommands.push({
        type: "navigate",
        href: "/voyage",
        reason: "Opening Voyage courses",
      });
    }
  }

  const { result: finalOut, passed } = sanitizeOutput(parsedResult, frontendCommands, memory);

  await saveSessionMemory(memory, userId);
  await appendTutorMessage({
    id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sessionId,
    role: "assistant",
    text: finalOut.text,
    formulaLatex: finalOut.formulaLatex,
    widgets: finalOut.widgets,
    appActions: finalOut.appActions,
    followUps: finalOut.followUps,
    createdAt: new Date().toISOString(),
  });

  await recordHarnessTrace({
    sessionId,
    model: usedModel,
    loadedSkills: ["mastery-system.md"],
    toolsCalled,
    latencyMs: Date.now() - startedAt,
    evaluatorPassed: passed,
  });

  return finalOut;
}
