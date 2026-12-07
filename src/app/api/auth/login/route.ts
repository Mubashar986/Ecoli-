import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { ensureDbSchema } from "@/db/client";
import {
  createAuthSession,
  hashPassword,
  SESSION_COOKIE,
  verifyPassword,
  isProdCookie,
  checkRateLimit,
} from "@/lib/auth";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`auth:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }
  const body = await req.json().catch(() => null);
  const mode = body?.mode === "signup" ? "signup" : "login";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const rawName = typeof body?.name === "string" ? body.name.trim() : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters." },
      { status: 400 }
    );
  }

  const db = await ensureDbSchema();
  const existing = await db.execute({
    sql: "SELECT id, email, name, avatar_url, provider, password_hash FROM users WHERE email = ? LIMIT 1",
    args: [email],
  });
  const row = existing.rows[0];

  let user: {
    id: string;
    email: string;
    name: string;
    avatarUrl: string | null;
    provider: string;
  };

  if (mode === "signup") {
    if (row) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }
    const id = `usr-${crypto.randomBytes(8).toString("hex")}`;
    const name = rawName || email.split("@")[0];
    const pwHash = await hashPassword(password);
    await db.execute({
      sql: "INSERT INTO users (id, email, name, avatar_url, provider, password_hash, created_at) VALUES (?, ?, ?, ?, 'email', ?, ?)",
      args: [id, email, name, null, pwHash, new Date().toISOString()],
    });
    user = { id, email, name, avatarUrl: null, provider: "email" };
  } else {
    if (!row) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    const storedHash = row.password_hash ? String(row.password_hash) : "";
    if (!storedHash || !(await verifyPassword(password, storedHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    user = {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
      provider: String(row.provider),
    };
  }

  const { token, expiresAt } = await createAuthSession(user.id);
  const res = NextResponse.json({ ok: true, user });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProdCookie(),
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
  return res;
}
