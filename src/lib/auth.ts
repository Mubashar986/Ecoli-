import crypto from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { ensureDbSchema } from "@/db/client";

const scryptAsync = promisify(crypto.scrypt);

export const SESSION_COOKIE = "ecoli_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: string;
}

export function isProdCookie(): boolean {
  return process.env.NODE_ENV === "production";
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export async function createAuthSession(
  userId: string
): Promise<{ token: string; expiresAt: string }> {
  const db = await ensureDbSchema();
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  await db.execute({
    sql: "INSERT INTO auth_sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    args: [token, userId, expiresAt, now.toISOString()],
  });
  return { token, expiresAt };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = await ensureDbSchema();
  const res = await db.execute({
    sql: `SELECT u.id, u.email, u.name, u.avatar_url, u.provider, s.expires_at
          FROM auth_sessions s
          JOIN users u ON u.id = s.user_id
          WHERE s.token = ?
          LIMIT 1`,
    args: [token],
  });
  const row = res.rows[0];
  if (!row) return null;
  if (new Date(String(row.expires_at)).getTime() <= Date.now()) {
    await db.execute({ sql: "DELETE FROM auth_sessions WHERE token = ?", args: [token] });
    return null;
  }

  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    provider: String(row.provider),
  };
}

export async function getEffectiveUserId(): Promise<string> {
  const user = await getCurrentUser();
  return user?.id || "default-guest";
}

// Lightweight in-memory sliding-window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}
