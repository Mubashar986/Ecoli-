import { NextResponse } from "next/server";
import { callFrontierGateway } from "@/harness/llmClient";
import { readProgressiveSkill } from "@/harness/skillLoader";
import { checkRateLimit, getCurrentUser } from "@/lib/auth";

function validateScript(script: string): { ok: boolean; reason?: string } {
  const s = String(script || "").trim();
  if (s.length < 30) return { ok: false, reason: "Mutated script is too short." };
  if (
    /\b(window|document|fetch|XMLHttpRequest|WebSocket|localStorage|globalThis|self|importScripts|eval|Function|constructor)\b/.test(
      s
    )
  ) {
    return { ok: false, reason: "Forbidden browser/worker global in 3D script." };
  }
  if (/\.clone\s*\(\s*\)/.test(s)) {
    return {
      ok: false,
      reason: "Do not call .clone() on Three-Live materials/geometries; construct new instances directly.",
    };
  }
  if (/\b(ExtrudeGeometry|THREE\.Plane)\b|\.lengthSq\s*\(\s*\)/.test(s)) {
    return {
      ok: false,
      reason: "Unsupported Three-Live API detected (ExtrudeGeometry, THREE.Plane, or .lengthSq()).",
    };
  }
  if (!/scene\.add\s*\(/.test(s)) {
    return { ok: false, reason: "Script must call scene.add(...)." };
  }
  try {
    // Parse-only syntax check
    // eslint-disable-next-line no-new-func
    new Function("THREE", "scene", "PARAMS", "ANIMATE", s);
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: `Syntax error: ${(err as Error).message}` };
  }
}

function escapeControlCharsInStrings(src: string): string {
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
    if (inStr && ch === "\r") continue;
    if (inStr && ch === "\t") {
      out += "\\t";
      continue;
    }
    out += ch;
  }
  return out;
}

function parseJsonSafe(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (!m) return null;
    const repaired = escapeControlCharsInStrings(m[0]).replace(/\\(?!["\\/bfnrtu])/g, "\\\\");
    try {
      return JSON.parse(repaired);
    } catch {
      const scriptMatch = m[0].match(/"script"\s*:\s*"([\s\S]*?)"\s*(?:,\s*"(?:sliders|playPills|hotspots|summary|title)"|\})/);
      if (scriptMatch) {
        return {
          script: scriptMatch[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\\\/g, "\\"),
          summary: "Applied live 3D scene update.",
        };
      }
      return null;
    }
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to edit 3D worlds with AI.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`mutate:${user.id}:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many 3D edit requests. Please wait a moment." },
      { status: 429 }
    );
  }
  const body = await req.json().catch(() => null);
  const currentScript = typeof body?.currentScript === "string" ? body.currentScript : "";
  const instruction = typeof body?.instruction === "string" ? body.instruction.trim() : "";
  const title = typeof body?.title === "string" ? body.title : "3D World";

  if (!currentScript || !instruction) {
    return NextResponse.json(
      { error: "currentScript and instruction are required" },
      { status: 400 }
    );
  }

  const skill = (await readProgressiveSkill("3d-world-craft")) || "";

  const systemPrompt = `You are Ecoli's Live 3D Scene Mutation Engine.
Given an existing Three-Live procedural Three.js script and a learner's natural-language modification request, surgically update the script while preserving working structure, lighting, named meshes, PARAMS bindings, and optional 60fps \`animate = (t) => { ... }\` motion.

${skill}

Return STRICT RAW JSON ONLY (no markdown fences):
{
  "title": "Updated concise title",
  "summary": "1-sentence description of what changed in the 3D scene",
  "script": "Complete updated Three.js script using THREE, scene, PARAMS, ANIMATE",
  "sliders": [ ...optional updated sliders array... ],
  "playPills": [ ...optional updated playPills array... ],
  "hotspots": [ ...optional updated hotspots array... ]
}`;

  const userPrompt = `Current 3D World Title: ${title}
Current Script:
\`\`\`js
${currentScript}
\`\`\`

Learner's Mutation Request: "${instruction}"

Apply this change cleanly and return the strict JSON object.`;

  const res = await callFrontierGateway({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    jsonMode: true,
    temperature: 0.45,
    maxTokens: 12288,
    timeoutMs: 60000,
  });

  if (!res?.message?.content) {
    return NextResponse.json({ error: "Mutation service temporarily unavailable" }, { status: 502 });
  }

  const parsed = parseJsonSafe(res.message.content);
  const nextScript = typeof parsed?.script === "string" ? parsed.script : "";
  const check = validateScript(nextScript);

  if (!check.ok) {
    return NextResponse.json(
      { error: `Could not safely apply 3D edit: ${check.reason}` },
      { status: 422 }
    );
  }

  return NextResponse.json({
    ok: true,
    title: typeof parsed?.title === "string" ? parsed.title : title,
    summary: typeof parsed?.summary === "string" ? parsed.summary : `Applied: ${instruction}`,
    script: nextScript,
    sliders: Array.isArray(parsed?.sliders) ? parsed.sliders : undefined,
    playPills: Array.isArray(parsed?.playPills) ? parsed.playPills : undefined,
    hotspots: Array.isArray(parsed?.hotspots) ? parsed.hotspots : undefined,
  });
}
