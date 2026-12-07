import { NextResponse } from "next/server";
import { dbGetTodayChallenge, dbSaveChallengeAttempts } from "@/db/repository";

export async function GET() {
  const challenge = await dbGetTodayChallenge();
  return NextResponse.json(challenge);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const challenge = await dbGetTodayChallenge();
    const attempts = Array.isArray(body.attempts) ? body.attempts : [];
    await dbSaveChallengeAttempts(challenge.dateKey, attempts);
    return NextResponse.json({ ...challenge, attempts });
  } catch {
    return NextResponse.json({ error: "Failed to save attempt" }, { status: 500 });
  }
}
