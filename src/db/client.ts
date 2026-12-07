import { createClient, type Client } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

let cachedClient: Client | null = null;
let schemaPromise: Promise<Client> | null = null;

export function getDb(): Client {
  if (cachedClient) return cachedClient;

  const url =
    process.env.DATABASE_URL ||
    process.env.TURSO_DATABASE_URL ||
    "file:data/ecoli.db";
  if (url.startsWith("file:")) {
    const filePath = url.replace(/^file:/, "");
    const dir = path.dirname(path.resolve(filePath));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  cachedClient = createClient({
    url,
    authToken:
      process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN,
  });
  return cachedClient;
}

export async function ensureDbSchema(): Promise<Client> {
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    const db = getDb();
    const url =
      process.env.DATABASE_URL ||
      process.env.TURSO_DATABASE_URL ||
      "file:data/ecoli.db";

    if (url.startsWith("file:")) {
      await db.execute("PRAGMA busy_timeout = 5000;");
      await db.execute("PRAGMA journal_mode = WAL;");
    }

  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS equations (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        subject TEXT NOT NULL,
        variant TEXT NOT NULL,
        topic_label TEXT NOT NULL,
        title TEXT NOT NULL,
        latex TEXT NOT NULL,
        typed_notation TEXT NOT NULL,
        hook TEXT NOT NULL,
        why_it_exists TEXT NOT NULL,
        plain_english TEXT NOT NULL,
        how_to_use_json TEXT NOT NULL,
        symbols_json TEXT NOT NULL,
        worked_example_json TEXT NOT NULL,
        applications_json TEXT NOT NULL,
        origin TEXT NOT NULL,
        when_it_stops_working TEXT NOT NULL,
        canvas_preset TEXT NOT NULL,
        interactive_sim_json TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS voyage_worlds (
        id TEXT PRIMARY KEY,
        subject TEXT NOT NULL,
        slug TEXT NOT NULL,
        number INTEGER NOT NULL,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        accent_color TEXT NOT NULL,
        units_json TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS user_progress (
        user_id TEXT PRIMARY KEY,
        state_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS srs_cards (
        user_id TEXT NOT NULL,
        card_id TEXT NOT NULL,
        question TEXT NOT NULL,
        options_json TEXT NOT NULL,
        correct_index INTEGER NOT NULL,
        explanation TEXT NOT NULL,
        stability REAL NOT NULL DEFAULT 1.0,
        difficulty REAL NOT NULL DEFAULT 5.0,
        reps INTEGER NOT NULL DEFAULT 0,
        due_at TEXT NOT NULL,
        last_reviewed_at TEXT,
        PRIMARY KEY (user_id, card_id)
      )`,
      `CREATE TABLE IF NOT EXISTS daily_challenges (
        date_key TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        target_range REAL NOT NULL,
        gravity REAL NOT NULL DEFAULT 9.8,
        tolerance REAL NOT NULL DEFAULT 1.5,
        attempts_json TEXT NOT NULL DEFAULT '[]'
      )`,
      `CREATE TABLE IF NOT EXISTS tutor_sessions (
        session_id TEXT PRIMARY KEY,
        title TEXT DEFAULT 'New Conversation',
        active_topic TEXT,
        inferred_depth TEXT DEFAULT 'secondary',
        prior_knowledge INTEGER,
        current_phase TEXT DEFAULT 'calibration',
        awaiting_input_type TEXT DEFAULT 'topic',
        misconceptions_json TEXT DEFAULT '[]',
        summary TEXT DEFAULT '',
        updated_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS tutor_messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        text TEXT NOT NULL,
        formula_latex TEXT,
        widgets_json TEXT,
        app_actions_json TEXT,
        follow_ups_json TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS harness_traces (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        model TEXT NOT NULL,
        loaded_skills_json TEXT NOT NULL,
        tools_called_json TEXT NOT NULL,
        latency_ms INTEGER NOT NULL,
        evaluator_passed INTEGER NOT NULL,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS saved_3d_worlds (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        caption TEXT,
        script TEXT NOT NULL,
        sliders_json TEXT DEFAULT '[]',
        play_pills_json TEXT DEFAULT '[]',
        hotspots_json TEXT DEFAULT '[]',
        play_challenge TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        avatar_url TEXT,
        provider TEXT NOT NULL DEFAULT 'email',
        password_hash TEXT,
        created_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS auth_sessions (
        token TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
    ],
    "write"
  );

  // Safe migrations & indexes if upgrading an existing local ecoli.db
  const migrations = [
    `ALTER TABLE tutor_sessions ADD COLUMN title TEXT DEFAULT 'New Conversation'`,
    `ALTER TABLE tutor_sessions ADD COLUMN summary TEXT DEFAULT ''`,
    `ALTER TABLE tutor_sessions ADD COLUMN user_id TEXT DEFAULT 'default-guest'`,
    `ALTER TABLE tutor_messages ADD COLUMN app_actions_json TEXT`,
    `ALTER TABLE tutor_messages ADD COLUMN follow_ups_json TEXT`,
    `ALTER TABLE saved_3d_worlds ADD COLUMN user_id TEXT DEFAULT 'default-guest'`,
    `CREATE INDEX IF NOT EXISTS idx_tutor_messages_session ON tutor_messages(session_id, created_at)`,
    `CREATE INDEX IF NOT EXISTS idx_tutor_sessions_user ON tutor_sessions(user_id, updated_at)`,
    `CREATE INDEX IF NOT EXISTS idx_saved_3d_worlds_user ON saved_3d_worlds(user_id, created_at)`,
    `CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id)`,
    `CREATE INDEX IF NOT EXISTS idx_srs_cards_user_due ON srs_cards(user_id, due_at)`,
  ];
  for (const sql of migrations) {
    try {
      await db.execute(sql);
    } catch {
      // column or index already exists
    }
  }

    return db;
  })();
  try {
    return await schemaPromise;
  } catch (err) {
    schemaPromise = null;
    throw err;
  }
}
