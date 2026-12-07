import { NextResponse } from "next/server";
import { ensureDbSchema } from "@/db/client";
import { getEffectiveUserId } from "@/lib/auth";

export async function GET() {
  try {
    const userId = await getEffectiveUserId();
    const db = await ensureDbSchema();
    const res = await db.execute({
      sql: `SELECT id, title, caption, script, sliders_json, play_pills_json, hotspots_json, play_challenge, created_at
            FROM saved_3d_worlds
            WHERE user_id = ? OR user_id IS NULL
            ORDER BY created_at DESC
            LIMIT 40`,
      args: [userId],
    });

    const worlds = res.rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      caption: r.caption ? String(r.caption) : undefined,
      script: String(r.script),
      sliders: safeParse(r.sliders_json, []),
      playPills: safeParse(r.play_pills_json, []),
      hotspots: safeParse(r.hotspots_json, []),
      playChallenge: r.play_challenge ? String(r.play_challenge) : undefined,
      createdAt: String(r.created_at),
    }));

    return NextResponse.json({ worlds });
  } catch {
    return NextResponse.json({ worlds: [] });
  }
}

export async function POST(req: Request) {
  const userId = await getEffectiveUserId();
  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "";
  const script = typeof body?.script === "string" ? body.script.trim() : "";
  if (!title || !script || script.length > 60_000) {
    return NextResponse.json({ error: "Valid title and script are required" }, { status: 400 });
  }

  const db = await ensureDbSchema();
  const now = new Date().toISOString();

  // Upsert by (user_id, title) so clicking Save twice updates cleanly instead of duplicating pills
  const existing = await db.execute({
    sql: "SELECT id FROM saved_3d_worlds WHERE user_id = ? AND title = ? LIMIT 1",
    args: [userId, title],
  });

  if (existing.rows[0]) {
    const existingId = String(existing.rows[0].id);
    await db.execute({
      sql: `UPDATE saved_3d_worlds
            SET caption = ?, script = ?, sliders_json = ?, play_pills_json = ?, hotspots_json = ?, play_challenge = ?, created_at = ?
            WHERE id = ? AND user_id = ?`,
      args: [
        typeof body?.caption === "string" ? body.caption : null,
        script,
        JSON.stringify(Array.isArray(body?.sliders) ? body.sliders : []),
        JSON.stringify(Array.isArray(body?.playPills) ? body.playPills : []),
        JSON.stringify(Array.isArray(body?.hotspots) ? body.hotspots : []),
        typeof body?.playChallenge === "string" ? body.playChallenge : null,
        now,
        existingId,
        userId,
      ],
    });
    return NextResponse.json({ ok: true, id: existingId, updated: true });
  }

  const id = `w3d-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await db.execute({
    sql: `INSERT INTO saved_3d_worlds
      (id, user_id, title, caption, script, sliders_json, play_pills_json, hotspots_json, play_challenge, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      userId,
      title,
      typeof body?.caption === "string" ? body.caption : null,
      script,
      JSON.stringify(Array.isArray(body?.sliders) ? body.sliders : []),
      JSON.stringify(Array.isArray(body?.playPills) ? body.playPills : []),
      JSON.stringify(Array.isArray(body?.hotspots) ? body.hotspots : []),
      typeof body?.playChallenge === "string" ? body.playChallenge : null,
      now,
    ],
  });

  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req: Request) {
  const userId = await getEffectiveUserId();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const db = await ensureDbSchema();
  await db.execute({
    sql: "DELETE FROM saved_3d_worlds WHERE id = ? AND (user_id = ? OR user_id IS NULL)",
    args: [id, userId],
  });
  return NextResponse.json({ ok: true });
}

function safeParse<T>(raw: unknown, fallback: T): T {
  try {
    return typeof raw === "string" ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
