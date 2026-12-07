import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Cached reads for the public storefront. Admin changes call updateTag()/revalidateTag()
 * with the same tags (catalog, settings, posts, testimonials, delivery), so visitors see updates straight away.
 */

const productWith = {
  category: true as const,
  variants: { orderBy: [asc(schema.productVariants.sortOrder), asc(schema.productVariants.id)] },
  images: { orderBy: [asc(schema.productImages.sortOrder), asc(schema.productImages.id)] },
};

export type CatalogProduct = Awaited<ReturnType<typeof getProducts>>[number];

export async function getCategories() {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  return db.query.categories.findMany({ orderBy: [asc(schema.categories.sortOrder), asc(schema.categories.name)] });
}

export async function getProducts(categorySlug?: string) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  let categoryId: number | undefined;
  if (categorySlug) {
    const cat = await db.query.categories.findFirst({ where: eq(schema.categories.slug, categorySlug) });
    if (!cat) return [];
    categoryId = cat.id;
  }
  return db.query.products.findMany({
    where: categoryId ? and(eq(schema.products.active, true), eq(schema.products.categoryId, categoryId)) : eq(schema.products.active, true),
    orderBy: [asc(schema.products.sortOrder), asc(schema.products.name)],
    with: productWith,
  });
}

export async function getFeaturedProducts(limit = 8) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  const featured = await db.query.products.findMany({
    where: and(eq(schema.products.active, true), eq(schema.products.featured, true)),
    orderBy: [asc(schema.products.sortOrder), asc(schema.products.name)],
    limit,
    with: productWith,
  });
  if (featured.length) return featured;
  return db.query.products.findMany({
    where: eq(schema.products.active, true),
    orderBy: [asc(schema.products.sortOrder)],
    limit,
    with: productWith,
  });
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  return (
    (await db.query.products.findFirst({
      where: and(eq(schema.products.slug, slug), eq(schema.products.active, true)),
      with: productWith,
    })) ?? null
  );
}

export async function getRelatedProducts(productId: number, categoryId: number | null) {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  const list = await db.query.products.findMany({
    where: categoryId ? and(eq(schema.products.active, true), eq(schema.products.categoryId, categoryId)) : eq(schema.products.active, true),
    orderBy: [asc(schema.products.sortOrder)],
    limit: 5,
    with: productWith,
  });
  return list.filter((p) => p.id !== productId).slice(0, 4);
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  const rows = await db.select({ slug: schema.products.slug }).from(schema.products).where(eq(schema.products.active, true));
  return rows.map((r) => r.slug);
}

export async function getTestimonials(limit = 6) {
  "use cache";
  cacheLife("days");
  cacheTag("testimonials");
  return db.query.testimonials.findMany({
    where: eq(schema.testimonials.published, true),
    orderBy: [asc(schema.testimonials.sortOrder), asc(schema.testimonials.id)],
    limit,
  });
}

export async function getPosts(limit?: number) {
  "use cache";
  cacheLife("days");
  cacheTag("posts");
  return db.query.posts.findMany({
    where: eq(schema.posts.published, true),
    orderBy: [desc(schema.posts.publishedAt)],
    limit,
  });
}

export async function getPostSlugs() {
  "use cache";
  cacheLife("days");
  cacheTag("posts");
  const rows = await db.query.posts.findMany({ where: eq(schema.posts.published, true), columns: { slug: true } });
  return rows.map((r) => r.slug);
}

export async function getPost(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("posts");
  return (
    (await db.query.posts.findFirst({ where: and(eq(schema.posts.slug, slug), eq(schema.posts.published, true)) })) ?? null
  );
}

export async function getDeliveryZones() {
  "use cache";
  cacheLife("days");
  cacheTag("delivery");
  return db.query.deliveryZones.findMany({
    where: eq(schema.deliveryZones.active, true),
    orderBy: [asc(schema.deliveryZones.sortOrder)],
  });
}

/** Price range of a product's variants, in pesewas. */
export function priceRange(p: { variants: { price: number }[] }): [number, number] | null {
  if (!p.variants.length) return null;
  const prices = p.variants.map((v) => v.price);
  return [Math.min(...prices), Math.max(...prices)];
}

export function inStock(p: { variants: { stock: number | null }[] }): boolean {
  return p.variants.some((v) => v.stock === null || v.stock > 0);
}
