import { NextResponse } from "next/server";
import { dbGetUserProgress, dbSaveUserProgress } from "@/db/repository";
import { getEffectiveUserId } from "@/lib/auth";
import { UserState } from "@/types/ecoli";

export async function GET() {
  const userId = await getEffectiveUserId();
  const state = await dbGetUserProgress(userId);
  return NextResponse.json({ userId, state });
}

export async function POST(req: Request) {
  const userId = await getEffectiveUserId();
  const body = await req.json().catch(() => null);
  if (!body || !body.state || typeof body.state !== "object") {
    return NextResponse.json({ error: "Missing state payload" }, { status: 400 });
  }
  await dbSaveUserProgress(userId, body.state as UserState);
  return NextResponse.json({ ok: true, userId });
}
