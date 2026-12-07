import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { ensureDbSchema } from "@/db/client";
import { createAuthSession, SESSION_COOKIE, isProdCookie } from "@/lib/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("ecoli_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState || !clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/you?auth=google_error`);
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(`${origin}/you?auth=google_error`);
  }

  const tokenData = await tokenRes.json();
  const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userInfoRes.ok) {
    return NextResponse.redirect(`${origin}/you?auth=google_error`);
  }

  const profile = await userInfoRes.json();
  const email = String(profile.email || "").trim().toLowerCase();
  const emailVerified = profile.email_verified === true;
  const name = String(profile.name || email.split("@")[0] || "Learner");
  const avatarUrl = profile.picture ? String(profile.picture) : null;

  if (!email || !emailVerified) {
    return NextResponse.redirect(`${origin}/you?auth=google_unverified`);
  }

  const db = await ensureDbSchema();
  const existing = await db.execute({
    sql: "SELECT id FROM users WHERE email = ? LIMIT 1",
    args: [email],
  });

  let userId: string;
  if (existing.rows[0]) {
    userId = String(existing.rows[0].id);
    await db.execute({
      sql: "UPDATE users SET name = ?, avatar_url = ? WHERE id = ?",
      args: [name, avatarUrl, userId],
    });
  } else {
    userId = `usr-${crypto.randomBytes(8).toString("hex")}`;
    await db.execute({
      sql: "INSERT INTO users (id, email, name, avatar_url, provider, password_hash, created_at) VALUES (?, ?, ?, ?, 'google', NULL, ?)",
      args: [userId, email, name, avatarUrl, new Date().toISOString()],
    });
  }

  const { token, expiresAt } = await createAuthSession(userId);
  const res = NextResponse.redirect(`${origin}/you`);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProdCookie(),
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
  res.cookies.set("ecoli_oauth_state", "", { maxAge: 0, path: "/" });
  return res;
}
