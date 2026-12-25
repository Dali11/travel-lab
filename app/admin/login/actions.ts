"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { endSession, isAuthConfigured, startSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { clearLimit, clientIp, tooMany } from "@/lib/rate-limit";
import { clean } from "@/lib/text";

export async function signIn(_: { error?: string; username?: string }, form: FormData): Promise<{ error?: string; username?: string }> {
  const username = clean(form.get("username"), 120);
  const password = typeof form.get("password") === "string" ? (form.get("password") as string).slice(0, 500) : "";
  if (!username || !password) return { error: "Enter your username and password.", username };
  if (!isAuthConfigured()) return { error: "Sign-in is not set up. Add ADMIN_SECRET (16 characters or more) to the environment and restart the site.", username };

  const keys = [`login-ip:${clientIp(await headers())}`, `login-user:${username.toLowerCase()}`];
  if (keys.map((key) => tooMany(key, 8, 15 * 60 * 1000)).some(Boolean)) return { error: "Too many tries. Wait 15 minutes, then try again.", username };

  try {
    const [user] = await getDb().select().from(users).where(eq(users.username, username));
    if (!user || user.role !== "admin" || !verifyPassword(password, user.passwordHash)) return { error: "That username and password do not match.", username };
    keys.forEach(clearLimit);
    await startSession(user);
  } catch (error) {
    console.error("Sign-in failed:", error instanceof Error ? error.message : error);
    return { error: "The database could not be reached. Check DATABASE_URL, then try again.", username };
  }
  redirect("/admin");
}

export async function signOut(): Promise<{ error?: string }> {
  await endSession();
  redirect("/admin/login");
}
