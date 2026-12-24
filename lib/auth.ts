import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users } from "@/db/schema";

/**
 * Sign-in for /admin.
 *
 * The session is an HMAC-signed cookie (HttpOnly, SameSite=Lax, Secure in
 * production). Admin writes are all server actions, which Next.js only accepts
 * from the site's own origin. Each token carries a fingerprint of the password
 * hash, so changing the password signs every other session out.
 */
const COOKIE = "tl-admin";
const TTL_SECONDS = 7 * 24 * 60 * 60;

type Session = { sub: string; exp: number; pw: string };
export type Admin = { id: number; username: string };

function secret(): string {
  const value = process.env.ADMIN_SECRET;
  if (!value || value.length < 16) {
    throw new Error("ADMIN_SECRET must be set to at least 16 random characters.");
  }
  return value;
}

export const isAuthConfigured = () => (process.env.ADMIN_SECRET?.length ?? 0) >= 16;

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest();
const fingerprint = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);

function encode(session: Session): string {
  const body = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${body}.${sign(body).toString("base64url")}`;
}

function decode(token: string): Session | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const given = Buffer.from(signature, "base64url");
  const expected = sign(body);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    return session.exp > Date.now() / 1000 ? session : null;
  } catch {
    return null;
  }
}

export async function startSession(user: { username: string; passwordHash: string }) {
  const token = encode({
    sub: user.username,
    exp: Math.floor(Date.now() / 1000) + TTL_SECONDS,
    pw: fingerprint(user.passwordHash),
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function getAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !isAuthConfigured()) return null;
  const session = decode(token);
  if (!session) return null;
  const [user] = await getDb().select().from(users).where(eq(users.username, session.sub));
  if (!user || user.role !== "admin" || fingerprint(user.passwordHash) !== session.pw) return null;
  return { id: user.id, username: user.username };
}

/** Use at the top of every admin page and every admin action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
