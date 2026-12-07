import { ensureDbSchema } from "@/db/client";
import { InternalDepth } from "@/harness/skills";
import { TutorWidget, AppAction } from "@/types/tutor";

export type AwaitingType = "topic" | "calibration" | "prediction" | "open";

export interface SessionMemory {
  sessionId: string;
  title: string;
  activeTopic: string | null;
  inferredDepth: InternalDepth;
  priorKnowledge: number | null;
  currentPhase: string;
  awaitingInputType: AwaitingType;
  misconceptions: string[];
  summary: string;
}

export interface PersistedTutorMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  text: string;
  formulaLatex?: string;
  widgets?: TutorWidget[];
  appActions?: AppAction[];
  followUps?: string[];
  createdAt: string;
}

function safeJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getOrCreateSession(
  sessionId: string,
  userId = "default-guest"
): Promise<SessionMemory> {
  const db = await ensureDbSchema();
  const res = await db.execute({
    sql: "SELECT * FROM tutor_sessions WHERE session_id = ? LIMIT 1",
    args: [sessionId],
  });

  if (res.rows.length > 0) {
    const r = res.rows[0];
    return {
      sessionId: String(r.session_id),
      title: String(r.title || r.active_topic || "New Conversation"),
      activeTopic: r.active_topic ? String(r.active_topic) : null,
      inferredDepth: String(r.inferred_depth || "secondary") as InternalDepth,
      priorKnowledge:
        r.prior_knowledge !== null && r.prior_knowledge !== undefined
          ? Number(r.prior_knowledge)
          : null,
      currentPhase: String(r.current_phase || "calibration"),
      awaitingInputType: String(r.awaiting_input_type || "topic") as AwaitingType,
      misconceptions: safeJson<string[]>(r.misconceptions_json, []),
      summary: String(r.summary || ""),
    };
  }

  const initial: SessionMemory = {
    sessionId,
    title: "New Conversation",
    activeTopic: null,
    inferredDepth: "secondary",
    priorKnowledge: null,
    currentPhase: "calibration",
    awaitingInputType: "topic",
    misconceptions: [],
    summary: "",
  };

  await saveSessionMemory(initial, userId);
  return initial;
}

export async function saveSessionMemory(
  mem: SessionMemory,
  userId = "default-guest"
): Promise<void> {
  const db = await ensureDbSchema();
  await db.execute({
    sql: `INSERT INTO tutor_sessions (
            session_id, user_id, title, active_topic, inferred_depth, prior_knowledge,
            current_phase, awaiting_input_type, misconceptions_json, summary, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(session_id) DO UPDATE SET
            user_id = COALESCE(NULLIF(tutor_sessions.user_id, 'default-guest'), excluded.user_id),
            title = excluded.title,
            active_topic = excluded.active_topic,
            inferred_depth = excluded.inferred_depth,
            prior_knowledge = excluded.prior_knowledge,
            current_phase = excluded.current_phase,
            awaiting_input_type = excluded.awaiting_input_type,
            misconceptions_json = excluded.misconceptions_json,
            summary = excluded.summary,
            updated_at = excluded.updated_at`,
    args: [
      mem.sessionId,
      userId,
      mem.title,
      mem.activeTopic,
      mem.inferredDepth,
      mem.priorKnowledge,
      mem.currentPhase,
      mem.awaitingInputType,
      JSON.stringify(mem.misconceptions),
      mem.summary,
      new Date().toISOString(),
    ],
  });
}

export async function appendTutorMessage(msg: PersistedTutorMessage): Promise<void> {
  const db = await ensureDbSchema();
  await db.execute({
    sql: `INSERT INTO tutor_messages (
            id, session_id, role, text, formula_latex, widgets_json,
            app_actions_json, follow_ups_json, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      msg.id,
      msg.sessionId,
      msg.role,
      msg.text,
      msg.formulaLatex ?? null,
      msg.widgets ? JSON.stringify(msg.widgets) : null,
      msg.appActions ? JSON.stringify(msg.appActions) : null,
      msg.followUps ? JSON.stringify(msg.followUps) : null,
      msg.createdAt,
    ],
  });
}

export async function getRecentMessages(
  sessionId: string,
  limit = 30,
  userId?: string
): Promise<PersistedTutorMessage[]> {
  const db = await ensureDbSchema();
  if (userId) {
    const ownerCheck = await db.execute({
      sql: "SELECT user_id FROM tutor_sessions WHERE session_id = ? LIMIT 1",
      args: [sessionId],
    });
    if (
      ownerCheck.rows[0] &&
      ownerCheck.rows[0].user_id &&
      String(ownerCheck.rows[0].user_id) !== "default-guest" &&
      String(ownerCheck.rows[0].user_id) !== userId
    ) {
      return [];
    }
  }
  const res = await db.execute({
    sql: `SELECT * FROM tutor_messages WHERE session_id = ? ORDER BY created_at DESC LIMIT ?`,
    args: [sessionId, limit],
  });
  return res.rows
    .map((r) => ({
      id: String(r.id),
      sessionId: String(r.session_id),
      role: String(r.role) as "user" | "assistant",
      text: String(r.text),
      formulaLatex: r.formula_latex ? String(r.formula_latex) : undefined,
      widgets: r.widgets_json ? safeJson<TutorWidget[] | undefined>(r.widgets_json, undefined) : undefined,
      appActions: r.app_actions_json
        ? safeJson<AppAction[] | undefined>(r.app_actions_json, undefined)
        : undefined,
      followUps: r.follow_ups_json
        ? safeJson<string[] | undefined>(r.follow_ups_json, undefined)
        : undefined,
      createdAt: String(r.created_at),
    }))
    .reverse();
}

export async function recordHarnessTrace(trace: {
  sessionId: string;
  model: string;
  loadedSkills: string[];
  toolsCalled: string[];
  latencyMs: number;
  evaluatorPassed: boolean;
}): Promise<void> {
  try {
    const db = await ensureDbSchema();
    await db.execute({
      sql: `INSERT INTO harness_traces (
              id, session_id, model, loaded_skills_json, tools_called_json,
              latency_ms, evaluator_passed, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trace.sessionId,
        trace.model,
        JSON.stringify(trace.loadedSkills),
        JSON.stringify(trace.toolsCalled),
        trace.latencyMs,
        trace.evaluatorPassed ? 1 : 0,
        new Date().toISOString(),
      ],
    });
  } catch {
    // non-fatal observability log
  }
}
