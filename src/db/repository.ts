import { ensureDbSchema } from "@/db/client";
import { EQUATIONS } from "@/data/equations";
import { VOYAGE_WORLDS } from "@/data/voyage";
import { EquationCard, VoyageWorld, UserState } from "@/types/ecoli";

let autoSeeded = false;

const INITIAL_SRS_BANK = [
  {
    cardId: "srs-projectile-45",
    question: "On flat ground with zero air drag, which launch angle maximizes projectile range R?",
    options: ["30°", "45°", "60°", "90°"],
    correctIndex: 1,
    explanation: "sin(2θ) peaks at 2θ = 90°, which gives θ = 45°.",
  },
  {
    cardId: "srs-softmax-temp",
    question: "In Softmax Attention, what happens as Temperature T approaches 0?",
    options: [
      "All tokens receive equal weight",
      "The highest-scoring token approaches 100% weight",
      "Weights become negative",
      "Total probability drops to 0",
    ],
    correctIndex: 1,
    explanation: "Dividing logits by a tiny T amplifies gaps, converging to greedy argmax.",
  },
  {
    cardId: "srs-water-dipole",
    question: "Why does water (H₂O) have a strong net dipole moment while CO₂ does not?",
    options: [
      "Water is perfectly linear (180°)",
      "Oxygen's lone pairs bend water to 104.5°",
      "Hydrogen is heavier than carbon",
      "CO₂ has no polar bonds",
    ],
    correctIndex: 1,
    explanation: "The 104.5° bend prevents the two O–H bond dipoles from canceling out.",
  },
  {
    cardId: "srs-newton-limits",
    question: "Where does classical Newtonian F = ma begin to break down?",
    options: [
      "Only in a vacuum",
      "Near the speed of light or at quantum atomic scales",
      "Whenever friction is present",
      "For objects heavier than 1,000 kg",
    ],
    correctIndex: 1,
    explanation: "At relativistic speeds you need relativistic momentum γmv; at atomic scales you need quantum mechanics.",
  },
];

export async function ensureSeeded(): Promise<void> {
  if (autoSeeded) return;
  const db = await ensureDbSchema();

  const eqCountRes = await db.execute("SELECT COUNT(*) as c FROM equations");
  if (Number(eqCountRes.rows[0]?.c ?? 0) === 0) {
    const stmts = EQUATIONS.map((eq) => ({
      sql: `INSERT OR REPLACE INTO equations (
        id, slug, subject, variant, topic_label, title, latex, typed_notation,
        hook, why_it_exists, plain_english, how_to_use_json, symbols_json,
        worked_example_json, applications_json, origin, when_it_stops_working,
        canvas_preset, interactive_sim_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        eq.id,
        eq.slug,
        eq.subject,
        eq.variant,
        eq.topicLabel,
        eq.title,
        eq.latex,
        eq.typedNotation,
        eq.hook,
        eq.whyItExists,
        eq.plainEnglish,
        JSON.stringify(eq.howToUse),
        JSON.stringify(eq.symbols),
        JSON.stringify(eq.workedExample),
        JSON.stringify(eq.applications),
        eq.origin,
        eq.whenItStopsWorking,
        eq.canvasPreset,
        eq.interactiveSim ? JSON.stringify(eq.interactiveSim) : null,
      ],
    }));
    await db.batch(stmts, "write");
  }

  const wCountRes = await db.execute("SELECT COUNT(*) as c FROM voyage_worlds");
  if (Number(wCountRes.rows[0]?.c ?? 0) === 0) {
    const wStmts = VOYAGE_WORLDS.map((w) => ({
      sql: `INSERT OR REPLACE INTO voyage_worlds (
        id, subject, slug, number, title, summary, accent_color, units_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        w.id,
        w.subject,
        w.slug,
        w.number,
        w.title,
        w.summary,
        w.accentColor,
        JSON.stringify(w.units),
      ],
    }));
    await db.batch(wStmts, "write");
  }

  autoSeeded = true;
}

function rowToEquation(row: Record<string, unknown>): EquationCard {
  return {
    id: String(row.id),
    slug: String(row.slug),
    subject: String(row.subject) as EquationCard["subject"],
    variant: String(row.variant) as EquationCard["variant"],
    topicLabel: String(row.topic_label),
    title: String(row.title),
    latex: String(row.latex),
    typedNotation: String(row.typed_notation),
    hook: String(row.hook),
    whyItExists: String(row.why_it_exists),
    plainEnglish: String(row.plain_english),
    howToUse: JSON.parse(String(row.how_to_use_json)),
    symbols: JSON.parse(String(row.symbols_json)),
    workedExample: JSON.parse(String(row.worked_example_json)),
    applications: JSON.parse(String(row.applications_json)),
    origin: String(row.origin),
    whenItStopsWorking: String(row.when_it_stops_working),
    canvasPreset: String(row.canvas_preset) as EquationCard["canvasPreset"],
    interactiveSim: row.interactive_sim_json
      ? JSON.parse(String(row.interactive_sim_json))
      : undefined,
  };
}

export async function dbGetEquations(subject?: string, query?: string): Promise<EquationCard[]> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  let sql = "SELECT * FROM equations";
  const args: string[] = [];
  const clauses: string[] = [];

  if (subject && subject !== "all" && subject !== "for_you") {
    clauses.push("subject = ?");
    args.push(subject);
  }
  if (query && query.trim()) {
    clauses.push(
      "(LOWER(title) LIKE ? OR LOWER(topic_label) LIKE ? OR LOWER(hook) LIKE ? OR LOWER(plain_english) LIKE ?)"
    );
    const like = `%${query.trim().toLowerCase()}%`;
    args.push(like, like, like, like);
  }
  if (clauses.length > 0) {
    sql += " WHERE " + clauses.join(" AND ");
  }

  const res = await db.execute({ sql, args });
  return res.rows.map((r) => rowToEquation(r as unknown as Record<string, unknown>));
}

export async function dbGetEquationBySlug(slug: string): Promise<EquationCard | null> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  const res = await db.execute({
    sql: "SELECT * FROM equations WHERE slug = ? LIMIT 1",
    args: [slug],
  });
  if (res.rows.length === 0) return null;
  return rowToEquation(res.rows[0] as unknown as Record<string, unknown>);
}

export async function dbGetVoyageWorlds(): Promise<VoyageWorld[]> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  const res = await db.execute("SELECT * FROM voyage_worlds ORDER BY subject, number ASC");
  return res.rows.map((row) => ({
    id: String(row.id),
    subject: String(row.subject) as VoyageWorld["subject"],
    slug: String(row.slug),
    number: Number(row.number),
    title: String(row.title),
    summary: String(row.summary),
    accentColor: String(row.accent_color),
    units: JSON.parse(String(row.units_json)),
  }));
}

export async function dbGetUserProgress(userId: string): Promise<UserState | null> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  const res = await db.execute({
    sql: "SELECT state_json FROM user_progress WHERE user_id = ? LIMIT 1",
    args: [userId],
  });
  if (res.rows.length === 0) return null;
  return JSON.parse(String(res.rows[0].state_json)) as UserState;
}

export async function dbSaveUserProgress(userId: string, state: UserState): Promise<void> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  await db.execute({
    sql: `INSERT INTO user_progress (user_id, state_json, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
    args: [userId, JSON.stringify(state), new Date().toISOString()],
  });
}

// ================= REAL FSRS SPACED REPETITION =================
export interface SrsCardRow {
  cardId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  stability: number;
  difficulty: number;
  reps: number;
  dueAt: string;
  lastReviewedAt: string | null;
}

export async function dbGetSrsCards(userId: string): Promise<SrsCardRow[]> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  const existing = await db.execute({
    sql: "SELECT * FROM srs_cards WHERE user_id = ? ORDER BY due_at ASC",
    args: [userId],
  });

  if (existing.rows.length === 0) {
    const nowIso = new Date().toISOString();
    await db.batch(
      INITIAL_SRS_BANK.map((c) => ({
        sql: `INSERT OR IGNORE INTO srs_cards (
          user_id, card_id, question, options_json, correct_index, explanation,
          stability, difficulty, reps, due_at
        ) VALUES (?, ?, ?, ?, ?, ?, 1.0, 5.0, 0, ?)`,
        args: [
          userId,
          c.cardId,
          c.question,
          JSON.stringify(c.options),
          c.correctIndex,
          c.explanation,
          nowIso,
        ],
      })),
      "write"
    );
    return dbGetSrsCards(userId);
  }

  return existing.rows.map((r) => ({
    cardId: String(r.card_id),
    question: String(r.question),
    options: JSON.parse(String(r.options_json)),
    correctIndex: Number(r.correct_index),
    explanation: String(r.explanation),
    stability: Number(r.stability),
    difficulty: Number(r.difficulty),
    reps: Number(r.reps),
    dueAt: String(r.due_at),
    lastReviewedAt: r.last_reviewed_at ? String(r.last_reviewed_at) : null,
  }));
}

export async function dbReviewSrsCard(
  userId: string,
  cardId: string,
  correct: boolean
): Promise<SrsCardRow | null> {
  const db = await ensureDbSchema();
  const res = await db.execute({
    sql: "SELECT * FROM srs_cards WHERE user_id = ? AND card_id = ? LIMIT 1",
    args: [userId, cardId],
  });
  if (res.rows.length === 0) return null;

  const r = res.rows[0];
  const prevStab = Number(r.stability);
  const prevDiff = Number(r.difficulty);
  const prevReps = Number(r.reps);

  // FSRS-style stability & difficulty update
  const nextReps = correct ? prevReps + 1 : 0;
  const nextDiff = Math.max(1, Math.min(10, correct ? prevDiff - 0.35 : prevDiff + 0.8));
  const nextStab = correct ? Number((prevStab * (2.1 - nextDiff * 0.06)).toFixed(2)) : 0.5;
  const intervalHours = Math.max(1, Math.round(nextStab * 24));
  const now = new Date();
  const due = new Date(now.getTime() + intervalHours * 3600 * 1000).toISOString();

  await db.execute({
    sql: `UPDATE srs_cards
          SET stability = ?, difficulty = ?, reps = ?, due_at = ?, last_reviewed_at = ?
          WHERE user_id = ? AND card_id = ?`,
    args: [nextStab, nextDiff, nextReps, due, now.toISOString(), userId, cardId],
  });

  return {
    cardId,
    question: String(r.question),
    options: JSON.parse(String(r.options_json)),
    correctIndex: Number(r.correct_index),
    explanation: String(r.explanation),
    stability: nextStab,
    difficulty: nextDiff,
    reps: nextReps,
    dueAt: due,
    lastReviewedAt: now.toISOString(),
  };
}

// ================= REAL DATE-SEEDED DAILY CHALLENGE =================
export interface DailyChallengeRecord {
  dateKey: string;
  title: string;
  targetRange: number;
  gravity: number;
  tolerance: number;
  attempts: Array<{ angle: number; speed: number; range: number; err: number }>;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function dbGetTodayChallenge(): Promise<DailyChallengeRecord> {
  await ensureSeeded();
  const db = await ensureDbSchema();
  const dateKey = getTodayKey();

  const res = await db.execute({
    sql: "SELECT * FROM daily_challenges WHERE date_key = ? LIMIT 1",
    args: [dateKey],
  });

  if (res.rows.length === 0) {
    // Deterministic date hash -> realistic target between 36m and 78m
    const seed = dateKey.split("-").reduce((acc, n) => acc * 31 + Number(n), 7);
    const targetRange = Number((36 + (seed % 42) + 0.5).toFixed(1));
    await db.execute({
      sql: `INSERT OR IGNORE INTO daily_challenges (date_key, title, target_range, gravity, tolerance, attempts_json)
            VALUES (?, ?, ?, 9.8, 1.5, '[]')`,
      args: [dateKey, `Daily Probe Drop · ${dateKey}`, targetRange],
    });
    return {
      dateKey,
      title: `Daily Probe Drop · ${dateKey}`,
      targetRange,
      gravity: 9.8,
      tolerance: 1.5,
      attempts: [],
    };
  }

  const r = res.rows[0];
  return {
    dateKey: String(r.date_key),
    title: String(r.title),
    targetRange: Number(r.target_range),
    gravity: Number(r.gravity),
    tolerance: Number(r.tolerance),
    attempts: JSON.parse(String(r.attempts_json || "[]")),
  };
}

export async function dbSaveChallengeAttempts(
  dateKey: string,
  attempts: DailyChallengeRecord["attempts"]
): Promise<void> {
  const db = await ensureDbSchema();
  await db.execute({
    sql: "UPDATE daily_challenges SET attempts_json = ? WHERE date_key = ?",
    args: [JSON.stringify(attempts), dateKey],
  });
}
