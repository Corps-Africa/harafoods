"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { endSession, startSession } from "@/lib/auth";

export async function login(_prev: { error?: string; email?: string }, fd: FormData): Promise<{ error?: string; email?: string }> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const user = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.email, email) });
  // Always run bcrypt so response time doesn't reveal whether the email exists.
  const ok = await bcrypt.compare(password, user?.passwordHash ?? "$2b$10$K7SW5QjvwVwgqo7opfmiG.YJhYyPZyUQchTY44ciVx2Wd0UfiugeK");
  if (!user || !ok) return { error: "That email and password don’t match.", email };

  await startSession(user);
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}
