import { NextResponse } from "next/server";
import { dbGetSrsCards, dbReviewSrsCard } from "@/db/repository";
import { getEffectiveUserId } from "@/lib/auth";

export async function GET() {
  const userId = await getEffectiveUserId();
  const cards = await dbGetSrsCards(userId);
  const now = Date.now();
  const dueCount = cards.filter((c) => new Date(c.dueAt).getTime() <= now).length;
  const retentionPct =
    cards.length > 0
      ? Math.round(
          (cards.reduce((acc, c) => acc + Math.min(1, c.stability / 8), 0) / cards.length) * 100
        )
      : 0;
  return NextResponse.json({ userId, cards, dueCount, retentionPct });
}

export async function POST(req: Request) {
  const userId = await getEffectiveUserId();
  const body = await req.json().catch(() => null);
  const cardId = typeof body?.cardId === "string" ? body.cardId : "";
  const correct = Boolean(body?.correct);
  if (!cardId) {
    return NextResponse.json({ error: "cardId required" }, { status: 400 });
  }
  const updated = await dbReviewSrsCard(userId, cardId, correct);
  return NextResponse.json({ ok: true, card: updated });
}
