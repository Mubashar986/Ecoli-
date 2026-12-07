import { NextResponse } from "next/server";
import { ensureDbSchema } from "@/db/client";
import { getCurrentUser } from "@/lib/auth";
import { dbGetUserProgress, dbGetSrsCards } from "@/db/repository";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required", code: "AUTH_REQUIRED" }, { status: 401 });
  }

  try {
    const db = await ensureDbSchema();
    const [sessionsRes, progress, srsCards] = await Promise.all([
      db.execute({
        sql: `SELECT session_id, title, active_topic, updated_at
              FROM tutor_sessions
              WHERE user_id = ? AND active_topic IS NOT NULL AND active_topic != ''
              ORDER BY updated_at DESC
              LIMIT 3`,
        args: [user.id],
      }),
      dbGetUserProgress(user.id),
      dbGetSrsCards(user.id),
    ]);

    const recentTopics = sessionsRes.rows
      .map((r) => ({
        sessionId: String(r.session_id),
        topic: String(r.active_topic || r.title || "").trim(),
        updatedAt: String(r.updated_at),
      }))
      .filter((t) => t.topic.length > 2);

    const dueCount = srsCards.filter(
      (c) => new Date(c.dueAt).getTime() <= Date.now()
    ).length;

    const latestTopic = recentTopics[0]?.topic || null;
    const firstName = user.name.split(/\s+/)[0] || "Explorer";

    let greeting = `Welcome back, ${firstName}!`;
    let warmUpPrompt: string | null = null;

    if (latestTopic) {
      greeting = `Welcome back, ${firstName}! Last time you explored "${latestTopic.slice(0, 48)}${latestTopic.length > 48 ? "…" : ""}". Want a 60-second warm-up?`;
      warmUpPrompt = `Give me a fun 60-second warm-up quiz on ${latestTopic.slice(0, 80)} to check what I still remember.`;
    } else if (dueCount > 0) {
      greeting = `Welcome back, ${firstName}! You have ${dueCount} review card${dueCount > 1 ? "s" : ""} ready in your Progress Sky.`;
    }

    return NextResponse.json({
      firstName,
      greeting,
      warmUpPrompt,
      latestTopic,
      recentTopics,
      dueReviewCount: dueCount,
      xp: progress?.xp ?? 0,
      streak: progress?.streak ?? 0,
    });
  } catch (err) {
    console.error("Tutor memory error:", err);
    return NextResponse.json({
      firstName: user.name.split(/\s+/)[0] || "Explorer",
      greeting: `Welcome back, ${user.name.split(/\s+/)[0] || "Explorer"}!`,
      warmUpPrompt: null,
      latestTopic: null,
      recentTopics: [],
      dueReviewCount: 0,
      xp: 0,
      streak: 0,
    });
  }
}
