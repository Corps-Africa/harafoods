"use server";

import bcrypt from "bcryptjs";
import { eq, ne } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { bool, cedis, files, int, isUniqueViolation, str } from "@/lib/admin";
import { slugify } from "@/lib/slug";
import { deleteImage, saveImage } from "@/lib/storage";
import { GHANA_REGIONS } from "@/lib/ghana";
import { readSettings, saveSettings, type SiteSettings } from "@/lib/settings";
import type { FormState } from "@/components/admin/types";

/* ---------------- news posts ---------------- */

export async function savePost(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const title = str(fd, "title", 200);
  const slug = slugify(str(fd, "slug", 200) || title);
  if (!title) return { ok: false, message: "Give the story a title.", errors: { title: "Required" } };

  const existing = id ? await db.query.posts.findFirst({ where: eq(schema.posts.id, id) }) : null;
  let coverUrl = existing?.coverUrl ?? null;
  const [cover] = files(fd, "cover");
  try {
    if (cover) coverUrl = await saveImage(cover, "posts");
  } catch (e) {
    return { ok: false, message: (e as Error).message, errors: { cover: (e as Error).message } };
  }
  if (bool(fd, "removeCover")) coverUrl = null;

  const published = bool(fd, "published");
  const dateText = str(fd, "publishedAt");
  const publishedAt = published ? (dateText ? new Date(`${dateText}T09:00:00Z`) : (existing?.publishedAt ?? new Date())) : (existing?.publishedAt ?? null);
  const values = { title, slug, category: str(fd, "category", 60), excerpt: str(fd, "excerpt", 400), body: str(fd, "body", 50000), coverUrl, published, publishedAt };

  let postId = id;
  try {
    if (id) await db.update(schema.posts).set(values).where(eq(schema.posts.id, id));
    else [{ id: postId }] = await db.insert(schema.posts).values(values).returning({ id: schema.posts.id });
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, message: "Another story already uses that web address.", errors: { slug: "Already in use" } };
    throw e;
  }
  if (existing?.coverUrl && existing.coverUrl !== coverUrl) await deleteImage(existing.coverUrl);

  updateTag("posts");
  if (!id) redirect(`/admin/posts/${postId}?created=1`);
  return { ok: true, message: published ? "Saved and published." : "Saved as a draft (not visible on the website)." };
}

export async function deletePost(id: number) {
  await requireAdmin();
  const [post] = await db.delete(schema.posts).where(eq(schema.posts.id, id)).returning();
  if (post?.coverUrl) await deleteImage(post.coverUrl);
  updateTag("posts");
  redirect("/admin/posts");
}

/* ---------------- testimonials ---------------- */

export async function saveTestimonial(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name", 120);
  const quote = str(fd, "quote", 1500);
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Required";
  if (!quote) errors.quote = "Required";
  if (Object.keys(errors).length) return { ok: false, message: "Please fill in the name and quote.", errors };

  const existing = id ? await db.query.testimonials.findFirst({ where: eq(schema.testimonials.id, id) }) : null;
  let photoUrl = existing?.photoUrl ?? null;
  const [photo] = files(fd, "photo");
  try {
    if (photo) photoUrl = await saveImage(photo, "testimonials");
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
  if (bool(fd, "removePhoto")) photoUrl = null;

  const values = { name, quote, role: str(fd, "role", 160), photoUrl, published: bool(fd, "published"), sortOrder: int(fd, "sortOrder") };
  if (id) await db.update(schema.testimonials).set(values).where(eq(schema.testimonials.id, id));
  else await db.insert(schema.testimonials).values(values);
  if (existing?.photoUrl && existing.photoUrl !== photoUrl) await deleteImage(existing.photoUrl);

  updateTag("testimonials");
  return { ok: true, message: id ? "Saved." : "Testimonial added." };
}

export async function deleteTestimonial(id: number) {
  await requireAdmin();
  const [row] = await db.delete(schema.testimonials).where(eq(schema.testimonials.id, id)).returning();
  if (row?.photoUrl) await deleteImage(row.photoUrl);
  updateTag("testimonials");
}

/* ---------------- delivery zones ---------------- */

export async function saveZone(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name", 120);
  const fee = cedis(fd, "fee");
  const regions = fd.getAll("regions").map(String).filter((r) => (GHANA_REGIONS as readonly string[]).includes(r));
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Required";
  if (fee === null) errors.fee = "Enter the fee in cedis, e.g. 20 (or 0 for free).";
  if (!regions.length) errors.regions = "Tick at least one region.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  // A region can only belong to one active zone.
  const others = await db.query.deliveryZones.findMany({ where: id ? ne(schema.deliveryZones.id, id) : undefined });
  const clash = others.filter((z) => z.active).flatMap((z) => z.regions.filter((r) => regions.includes(r)).map((r) => `${r} (in “${z.name}”)`));
  if (clash.length && bool(fd, "active")) return { ok: false, message: `Already covered by another zone: ${clash.join(", ")}.`, errors: { regions: "Remove regions covered elsewhere." } };

  const values = { name, fee: fee!, regions, eta: str(fd, "eta", 120), active: bool(fd, "active"), sortOrder: int(fd, "sortOrder") };
  if (id) await db.update(schema.deliveryZones).set(values).where(eq(schema.deliveryZones.id, id));
  else await db.insert(schema.deliveryZones).values(values);
  updateTag("delivery");
  return { ok: true, message: id ? "Saved." : "Zone added." };
}

export async function deleteZone(id: number) {
  await requireAdmin();
  await db.delete(schema.deliveryZones).where(eq(schema.deliveryZones.id, id));
  updateTag("delivery");
}

/* ---------------- site settings ---------------- */

const url = (v: string) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v);

export async function saveSiteSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const current = await readSettings();
  const whatsapp = str(fd, "whatsapp").replace(/\D/g, "").replace(/^0(\d{9})$/, "233$1");
  const errors: Record<string, string> = {};
  if (whatsapp && !/^\d{10,15}$/.test(whatsapp)) errors.whatsapp = "Use the full number with country code, e.g. 233241234567.";
  const email = str(fd, "email", 200);
  if (email && !z.email().safeParse(email).success) errors.email = "Enter a valid email.";
  const notifyEmails = str(fd, "notifyEmails", 500)
    .split(/[,;\s]+/)
    .filter(Boolean);
  if (notifyEmails.some((e) => !z.email().safeParse(e).success)) errors.notifyEmails = "One of these isn’t a valid email address.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  const next: SiteSettings = {
    ...current,
    phone: str(fd, "phone", 60),
    whatsapp,
    email,
    address: str(fd, "address", 300),
    mapQuery: str(fd, "mapQuery", 300),
    hours: str(fd, "hours", 200),
    announcement: str(fd, "announcement", 200),
    instagram: url(str(fd, "instagram", 300)),
    linkedin: url(str(fd, "linkedin", 300)),
    facebook: url(str(fd, "facebook", 300)),
    tiktok: url(str(fd, "tiktok", 300)),
    notifyEmails: notifyEmails.join(", "),
    pickupEnabled: bool(fd, "pickupEnabled"),
    pickupLabel: str(fd, "pickupLabel", 160) || current.pickupLabel,
    codEnabled: bool(fd, "codEnabled"),
    codLabel: str(fd, "codLabel", 160) || current.codLabel,
  };
  await saveSettings(next);
  updateTag("settings");
  return { ok: true, message: "Settings saved. The website is updated." };
}

/* ---------------- admin users ---------------- */

export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const user = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.id, me.id) });
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("password") ?? "");
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { ok: false, message: "Your current password is wrong.", errors: { current: "Incorrect" } };
  if (next.length < 10) return { ok: false, message: "Use at least 10 characters.", errors: { password: "At least 10 characters" } };
  if (next !== String(fd.get("confirm") ?? "")) return { ok: false, message: "The new passwords don’t match.", errors: { confirm: "Doesn’t match" } };
  await db.update(schema.adminUsers).set({ passwordHash: await bcrypt.hash(next, 12) }).where(eq(schema.adminUsers.id, me.id));
  return { ok: true, message: "Password changed." };
}

export async function addAdmin(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const email = str(fd, "email", 200).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!z.email().safeParse(email).success) errors.email = "Enter a valid email.";
  if (password.length < 10) errors.password = "At least 10 characters.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };
  try {
    await db.insert(schema.adminUsers).values({ email, name: str(fd, "name", 120), passwordHash: await bcrypt.hash(password, 12) });
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, message: "That email already has an admin account.", errors: { email: "Already added" } };
    throw e;
  }
  redirect("/admin/account?added=1");
}

export async function removeAdmin(id: number) {
  const me = await requireAdmin();
  if (id === me.id) return;
  await db.delete(schema.adminUsers).where(eq(schema.adminUsers.id, id));
  redirect("/admin/account");
}
