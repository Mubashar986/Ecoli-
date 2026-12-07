import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ensureDbSchema } from "@/db/client";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await ensureDbSchema();
    await db.execute({ sql: "DELETE FROM auth_sessions WHERE token = ?", args: [token] });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
