"use server";

import { and, asc, eq, notInArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { bool, files, int, isUniqueViolation, str } from "@/lib/admin";
import { slugify } from "@/lib/slug";
import { deleteImage, saveImage } from "@/lib/storage";
import type { FormState } from "@/components/admin/types";

/* ---------------- products ---------------- */

export async function saveProduct(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const name = str(fd, "name", 200);
  const slug = slugify(str(fd, "slug", 200) || name);
  if (!name) errors.name = "Give the product a name.";
  if (!slug) errors.slug = "Add a web address (slug).";

  // Variants arrive as parallel lists of inputs, one entry per row.
  const ids = fd.getAll("variant_id").map(String);
  const labels = fd.getAll("variant_label").map((v) => String(v).trim());
  const prices = fd.getAll("variant_price").map((v) => String(v).trim());
  const stocks = fd.getAll("variant_stock").map((v) => String(v).trim());
  const skus = fd.getAll("variant_sku").map((v) => String(v).trim());
  const variants: { id: number | null; label: string; price: number; stock: number | null; sku: string; sortOrder: number }[] = [];
  labels.forEach((label, i) => {
    if (!label && !prices[i]) return; // blank row
    const price = Math.round(Number(prices[i].replace(/[^\d.]/g, "")) * 100);
    const stock = stocks[i] === "" ? null : Number.parseInt(stocks[i], 10);
    if (!label) errors[`variant_${i}`] = "Each size needs a label, e.g. 250 g.";
    else if (!prices[i] || !Number.isFinite(price) || price <= 0) errors[`variant_${i}`] = `Enter a price for “${label}”.`;
    else if (stock !== null && (!Number.isFinite(stock) || stock < 0)) errors[`variant_${i}`] = `Stock for “${label}” must be 0 or more, or left blank.`;
    variants.push({ id: Number(ids[i]) || null, label, price, stock, sku: skus[i] ?? "", sortOrder: variants.length });
  });
  if (!variants.length) errors.variants = "Add at least one size with a price.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  const categoryId = int(fd, "categoryId") || null;
  const values = {
    name,
    slug,
    categoryId,
    shortDescription: str(fd, "shortDescription", 400),
    description: str(fd, "description"),
    ingredients: str(fd, "ingredients"),
    usage: str(fd, "usage"),
    storage: str(fd, "storage"),
    featured: bool(fd, "featured"),
    active: bool(fd, "active"),
    sortOrder: int(fd, "sortOrder"),
    updatedAt: new Date(),
  };

  let productId = id;
  try {
    await db.transaction(async (tx) => {
      if (productId) {
        await tx.update(schema.products).set(values).where(eq(schema.products.id, productId));
      } else {
        const [row] = await tx.insert(schema.products).values(values).returning({ id: schema.products.id });
        productId = row.id;
      }
      const keep = variants.map((v) => v.id).filter((v): v is number => Boolean(v));
      await tx
        .delete(schema.productVariants)
        .where(and(eq(schema.productVariants.productId, productId), keep.length ? notInArray(schema.productVariants.id, keep) : undefined));
      for (const v of variants) {
        const data = { label: v.label, price: v.price, stock: v.stock, sku: v.sku, sortOrder: v.sortOrder };
        if (v.id) {
          await tx
            .update(schema.productVariants)
            .set(data)
            .where(and(eq(schema.productVariants.id, v.id), eq(schema.productVariants.productId, productId)));
        } else {
          await tx.insert(schema.productVariants).values({ ...data, productId });
        }
      }
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, message: "Another product already uses that web address.", errors: { slug: "Already in use — try another." } };
    throw e;
  }

  updateTag("catalog");
  if (!id) redirect(`/admin/products/${productId}?created=1`);
  return { ok: true, message: "Saved. The website is updated." };
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const images = await db.query.productImages.findMany({ where: eq(schema.productImages.productId, id) });
  await db.delete(schema.products).where(eq(schema.products.id, id));
  await Promise.all(images.map((i) => deleteImage(i.url)));
  updateTag("catalog");
  redirect("/admin/products");
}

/* ---------------- product photos ---------------- */

export async function uploadProductImages(productId: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const list = files(fd, "photos");
  if (!list.length) return { ok: false, message: "Choose one or more photos first." };
  const product = await db.query.products.findFirst({ where: eq(schema.products.id, productId), with: { images: true } });
  if (!product) return { ok: false, message: "Product not found." };
  let order = product.images.reduce((m, i) => Math.max(m, i.sortOrder), -1) + 1;
  try {
    for (const file of list) {
      const url = await saveImage(file, `products/${product.slug}`);
      await db.insert(schema.productImages).values({ productId, url, alt: product.name, sortOrder: order++ });
    }
  } catch (e) {
    updateTag("catalog");
    return { ok: false, message: (e as Error).message };
  }
  updateTag("catalog");
  return { ok: true, message: list.length === 1 ? "Photo added." : `${list.length} photos added.` };
}

export async function deleteProductImage(imageId: number) {
  await requireAdmin();
  const [img] = await db.delete(schema.productImages).where(eq(schema.productImages.id, imageId)).returning();
  if (img) await deleteImage(img.url);
  updateTag("catalog");
}

/** Moves a photo one place earlier (-1) or later (+1). The first photo is the main one. */
export async function moveProductImage(imageId: number, dir: -1 | 1 | "first") {
  await requireAdmin();
  const img = await db.query.productImages.findFirst({ where: eq(schema.productImages.id, imageId) });
  if (!img) return;
  const all = await db.query.productImages.findMany({
    where: eq(schema.productImages.productId, img.productId),
    orderBy: [asc(schema.productImages.sortOrder), asc(schema.productImages.id)],
  });
  const ids = all.map((i) => i.id);
  const from = ids.indexOf(imageId);
  const to = dir === "first" ? 0 : Math.max(0, Math.min(ids.length - 1, from + dir));
  ids.splice(to, 0, ...ids.splice(from, 1));
  await db.transaction(async (tx) => {
    for (const [i, id] of ids.entries()) await tx.update(schema.productImages).set({ sortOrder: i }).where(eq(schema.productImages.id, id));
  });
  updateTag("catalog");
}

export async function saveImageAlt(imageId: number, alt: string) {
  await requireAdmin();
  await db.update(schema.productImages).set({ alt: alt.trim().slice(0, 200) }).where(eq(schema.productImages.id, imageId));
  updateTag("catalog");
}

/* ---------------- categories ---------------- */

export async function saveCategory(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name", 120);
  const slug = slugify(str(fd, "slug", 120) || name);
  if (!name) return { ok: false, message: "Give the category a name.", errors: { name: "Required" } };
  const values = { name, slug, description: str(fd, "description", 600), sortOrder: int(fd, "sortOrder") };
  try {
    if (id) await db.update(schema.categories).set(values).where(eq(schema.categories.id, id));
    else await db.insert(schema.categories).values(values);
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, message: "Another category already uses that web address.", errors: { slug: "Already in use" } };
    throw e;
  }
  updateTag("catalog");
  return { ok: true, message: id ? "Saved." : `Added “${name}”.` };
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  await db.delete(schema.categories).where(eq(schema.categories.id, id));
  updateTag("catalog");
}
