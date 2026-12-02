import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import type { User, UserRole } from "./types";

const SESSION_COOKIE = "madar_session";
const SESSION_TTL_DAYS = 7;
const DEV_AUTH_SECRET = crypto.randomBytes(32).toString("hex");

function getSecret(): string {
  const configuredSecret = process.env.AUTH_SECRET;
  if (configuredSecret) return configuredSecret;

  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be configured in production");
  }

  return DEV_AUTH_SECRET;
}

function signToken(sessionId: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(sessionId)
    .digest("hex");
  return `${sessionId}.${sig}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const idx = cookieValue.lastIndexOf(".");
  if (idx <= 0) return null;
  const sessionId = cookieValue.slice(0, idx);
  const sig = cookieValue.slice(idx + 1);
  if (!sessionId || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(sessionId)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  return sessionId;
}

export async function createSession(userId: number): Promise<void> {
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  const sessionId = demoMode
    ? `demo-admin:${userId}`
    : crypto.randomBytes(24).toString("hex");
  if (!demoMode) {
    const db = await getDb();
    const expiresAt = new Date(
      Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();
    await db.prepare(
      `INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)`
    ).run(sessionId, userId, expiresAt);
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signToken(sessionId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (raw) {
    const sessionId = verifySignedToken(raw);
    if (sessionId && process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
      const db = await getDb();
      await db.prepare(`DELETE FROM sessions WHERE id = ?`).run(sessionId);
    }
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  const sessionId = verifySignedToken(raw);
  if (!sessionId) return null;

  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  if (demoMode) {
    if (!sessionId.startsWith("demo-admin:")) return null;
    const userId = Number(sessionId.slice("demo-admin:".length));
    if (!Number.isSafeInteger(userId) || userId < 1) return null;
    return {
      id: userId,
      name: process.env.SEED_ADMIN_NAME?.trim() || "مدير العرض",
      email: process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase() || "admin@madar.demo",
      phone: null,
      role: "ADMIN",
      city: null,
      address: null,
      created_at: new Date().toISOString(),
    };
  }

  const db = await getDb();
  const row = await db.prepare(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.city, u.address, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ?`
  ).get(sessionId) as (Record<string, unknown> & { expires_at: string }) | undefined;

  if (!row) return null;

  if (new Date(String(row.expires_at)).getTime() <= Date.now()) {
    await db.prepare(`DELETE FROM sessions WHERE id = ?`).run(sessionId);
    return null;
  }

  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    role: row.role as UserRole,
    city: row.city ? String(row.city) : null,
    address: row.address ? String(row.address) : null,
    created_at: String(row.created_at),
  };
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  if (user.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return user;
}
