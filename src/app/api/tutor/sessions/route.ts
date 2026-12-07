import { NextResponse } from "next/server";
import { ensureDbSchema } from "@/db/client";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to view your saved chats.", code: "AUTH_REQUIRED" },
        { status: 401 }
      );
    }

    const db = await ensureDbSchema();
    const res = await db.execute({
      sql: `SELECT s.session_id, s.title, s.active_topic, s.updated_at,
                   COUNT(m.id) AS msg_count
            FROM tutor_sessions s
            LEFT JOIN tutor_messages m ON m.session_id = s.session_id
            WHERE s.user_id = ?
            GROUP BY s.session_id
            ORDER BY s.updated_at DESC
            LIMIT 30`,
      args: [user.id],
    });

    const sessions = res.rows.map((r) => ({
      sessionId: String(r.session_id),
      title: String(r.title || r.active_topic || "New Conversation"),
      activeTopic: r.active_topic ? String(r.active_topic) : null,
      updatedAt: String(r.updated_at),
      messageCount: Number(r.msg_count ?? 0),
    }));

    return NextResponse.json({ sessions });
  } catch {
    return NextResponse.json({ sessions: [] });
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required", code: "AUTH_REQUIRED" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId.trim() : "";
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 80) : "";
  if (!sessionId || !title) {
    return NextResponse.json({ error: "sessionId and title required" }, { status: 400 });
  }
  const db = await ensureDbSchema();
  await db.execute({
    sql: "UPDATE tutor_sessions SET title = ?, updated_at = ? WHERE session_id = ? AND user_id = ?",
    args: [title, new Date().toISOString(), sessionId, user.id],
  });
  return NextResponse.json({ ok: true, title });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required", code: "AUTH_REQUIRED" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ error: "sessionId required" }, { status: 400 });
  }
  const db = await ensureDbSchema();
  const owned = await db.execute({
    sql: "SELECT session_id FROM tutor_sessions WHERE session_id = ? AND user_id = ? LIMIT 1",
    args: [sessionId, user.id],
  });
  if (!owned.rows[0]) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  await db.batch(
    [
      { sql: "DELETE FROM tutor_messages WHERE session_id = ?", args: [sessionId] },
      { sql: "DELETE FROM tutor_sessions WHERE session_id = ?", args: [sessionId] },
    ],
    "write"
  );
  return NextResponse.json({ ok: true });
}
