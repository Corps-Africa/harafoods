/**
 * Seeds the database with starter content. Safe to run more than once:
 * - always ensures the first admin user exists (ADMIN_EMAIL / ADMIN_PASSWORD)
 * - only adds sample catalogue, zones, posts and testimonials when those tables are empty.
 *
 * Everything marked [SAMPLE] or "to be confirmed" is placeholder content until HaRa Foods sends the real details.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import * as schema from "../src/db/schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const client = postgres(url, { max: 1, prepare: false });
const db = drizzle(client, { schema });

const CATEGORIES = [
  { slug: "dried-fruits", name: "Dried fruits", description: "Sweet, chewy fruit slices dried in the sun — great for snacking, lunchboxes and baking." },
  { slug: "vegetable-powders", name: "Vegetable powders", description: "Concentrated vegetable powders that bring colour, flavour and nutrition to soups, stews and sauces." },
  { slug: "spices", name: "Spices & seasonings", description: "Sun-dried spices from the Savannah Region for everyday Ghanaian cooking." },
  { slug: "drink-mixes", name: "Drink mixes", description: "Dried flowers and fruit powders for refreshing, home-made drinks." },
  { slug: "flours-cereals", name: "Flours & cereals", description: "Wholesome flours and porridge mixes made from local grains." },
];

// [SAMPLE] products — names, sizes and prices are placeholders.
const PRODUCTS: { name: string; cat: string; short: string; sizes: [string, number][]; featured?: boolean }[] = [
  { name: "Solar-Dried Mango Slices", cat: "dried-fruits", short: "Ripe, sweet mango from Northern Ghana, sliced and dried in the sun. A naturally sweet, chewy snack.", sizes: [["100 g", 25], ["250 g", 55]], featured: true },
  { name: "Solar-Dried Pineapple", cat: "dried-fruits", short: "Tangy-sweet pineapple pieces, dried slowly to keep their bright flavour.", sizes: [["100 g", 25], ["250 g", 55]], featured: true },
  { name: "Tropical Dried Fruit Mix", cat: "dried-fruits", short: "A colourful mix of our solar-dried fruits — perfect for snacking or topping porridge and yoghurt.", sizes: [["200 g", 45]], featured: true },
  { name: "Tomato Powder", cat: "vegetable-powders", short: "Sun-dried tomatoes ground to a fine powder. Stir into stews, soups and jollof for rich tomato flavour all year round.", sizes: [["150 g", 30], ["500 g", 85]], featured: true },
  { name: "Okra Powder", cat: "vegetable-powders", short: "Dried, ground okra for quick, smooth okra soup any time of year.", sizes: [["150 g", 30]], featured: true },
  { name: "Moringa Leaf Powder", cat: "vegetable-powders", short: "Finely ground dried moringa leaves. Add to soups, sauces or smoothies.", sizes: [["100 g", 35]], featured: true },
  { name: "Hot Pepper Powder", cat: "spices", short: "Fiery red pepper, sun-dried and ground. A little goes a long way.", sizes: [["100 g", 25]], featured: true },
  { name: "Ginger Powder", cat: "spices", short: "Warm, aromatic ginger for cooking, baking and home-made drinks.", sizes: [["100 g", 28]] },
  { name: "Hibiscus (Sobolo) Drink Mix", cat: "drink-mixes", short: "Dried hibiscus flowers for making refreshing sobolo at home.", sizes: [["200 g", 30]], featured: true },
  { name: "Baobab Fruit Powder", cat: "drink-mixes", short: "Tangy baobab fruit powder for drinks, porridge and smoothies.", sizes: [["200 g", 40]] },
  { name: "Mixed Grain Porridge Flour", cat: "flours-cereals", short: "A wholesome blend of local grains for a filling breakfast porridge.", sizes: [["500 g", 35]] },
];

const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function isEmpty(table: any) {
  const [{ n }] = await db.select({ n: count() }).from(table);
  return n === 0;
}

async function main() {
  // Admin user
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (email && password) {
    const existing = await db.query.adminUsers.findFirst({ where: eq(schema.adminUsers.email, email) });
    if (!existing) {
      await db.insert(schema.adminUsers).values({ email, name: "HaRa Foods", passwordHash: await bcrypt.hash(password, 12) });
      console.log(`✓ Admin user created: ${email}`);
    }
  } else {
    console.warn("! ADMIN_EMAIL / ADMIN_PASSWORD not set — no admin user created");
  }

  // Catalogue
  if (await isEmpty(schema.categories)) {
    const cats = await db
      .insert(schema.categories)
      .values(CATEGORIES.map((c, i) => ({ ...c, sortOrder: i })))
      .returning();
    const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
    for (const [i, p] of PRODUCTS.entries()) {
      const [product] = await db
        .insert(schema.products)
        .values({
          slug: slugify(p.name),
          name: p.name,
          categoryId: catId[p.cat],
          shortDescription: p.short,
          description: `[SAMPLE] Sample product for the website preview — description, sizes and prices to be confirmed by HaRa Foods.\n\n${p.short}`,
          ingredients: "[To be confirmed]",
          usage: "[Usage suggestions to be supplied by HaRa Foods]",
          storage: "Store in a cool, dry place away from direct sunlight. Reseal after opening.",
          featured: Boolean(p.featured),
          sortOrder: i,
        })
        .returning();
      await db.insert(schema.productVariants).values(
        p.sizes.map(([label, cedis], j) => ({ productId: product.id, label, price: cedis * 100, stock: 50, sku: `SAMPLE-${product.id}-${j + 1}`, sortOrder: j })),
      );
    }
    console.log(`✓ ${CATEGORIES.length} categories and ${PRODUCTS.length} sample products`);
  }

  // Delivery zones [placeholder fees — confirm with HaRa Foods]
  if (await isEmpty(schema.deliveryZones)) {
    await db.insert(schema.deliveryZones).values([
      { name: "Savannah Region", regions: ["Savannah"], fee: 2000, eta: "1–2 working days", sortOrder: 0 },
      { name: "Northern Ghana", regions: ["Northern", "North East", "Upper East", "Upper West", "Bono East", "Bono"], fee: 4000, eta: "2–4 working days", sortOrder: 1 },
      {
        name: "Rest of Ghana (bus courier)",
        regions: ["Ahafo", "Ashanti", "Central", "Eastern", "Greater Accra", "Oti", "Volta", "Western", "Western North"],
        fee: 6000,
        eta: "2–5 working days",
        sortOrder: 2,
      },
    ]);
    console.log("✓ Delivery zones");
  }

  if (await isEmpty(schema.testimonials)) {
    await db.insert(schema.testimonials).values([
      { name: "[Customer name]", role: "Sample — replace with a real customer", quote: "The tomato powder has made cooking so much easier, especially when fresh tomatoes are expensive. [Replace with a real customer quote.]", sortOrder: 0 },
      { name: "[Shop owner name]", role: "Sample — replace with a real retailer", quote: "Our customers keep asking for the dried mango. Deliveries are always on time. [Replace with a real retailer quote.]", sortOrder: 1 },
      { name: "[Partner farmer name]", role: "Sample — replace with a real farmer", quote: "Now I have a buyer for my produce at harvest time, so less of it goes to waste. [Replace with a real farmer quote.]", sortOrder: 2 },
    ]);
    console.log("✓ Sample testimonials");
  }

  if (await isEmpty(schema.posts)) {
    const day = 24 * 60 * 60 * 1000;
    const note = "[SAMPLE] Sample post for the website preview — replace with HaRa Foods' own story.";
    await db.insert(schema.posts).values([
      {
        slug: "why-we-dry-with-the-sun",
        title: "Why we dry our food with the sun",
        category: "Behind the scenes",
        excerpt: "Solar drying is one of the oldest ways to preserve food. Here's how we use solar dehydrators to keep produce good for months.",
        body: `${note}\n\nDrying is one of the oldest ways people have preserved food. By removing most of the water from fruits and vegetables, it slows the processes that make fresh produce spoil.\n\nTraditional open-air drying can expose food to dust, insects and rain. A solar dehydrator keeps food enclosed while it uses the sun's heat to dry it, so it is cleaner and dries more evenly.\n\n## Why it matters in the Savannah Region\nOur region gets plenty of sunshine for much of the year. Using it to dry produce means we don't rely on firewood or expensive electricity — good for our costs and for the environment.`,
        published: true,
        publishedAt: new Date(Date.now() - 2 * day),
      },
      {
        slug: "reducing-post-harvest-losses",
        title: "Reducing post-harvest losses, one harvest at a time",
        category: "Impact",
        excerpt: "When harvests come in all at once, a lot of good food never reaches a plate. Here's how processing helps farmers and families.",
        body: `${note}\n\nMany crops in Northern Ghana are harvested within a few short weeks. Markets get flooded, prices drop and some produce spoils before it can be sold or eaten.\n\nBy buying produce at harvest time and drying it, HaRa Foods gives farmers another market for their crops and keeps nutritious food available later in the year.`,
        published: true,
        publishedAt: new Date(Date.now() - 11 * day),
      },
      {
        slug: "cooking-with-tomato-powder",
        title: "Three easy ways to cook with tomato powder",
        category: "Recipes",
        excerpt: "Tomato powder is a handy store-cupboard ingredient. Try it in stew, jollof and soups.",
        body: `${note}\n\nTomato powder is a handy store-cupboard ingredient — especially when fresh tomatoes are scarce or expensive.\n\n- **Stew:** stir a few spoonfuls into your base with a little water to build a rich tomato flavour.\n- **Jollof:** add with your spices for colour and depth.\n- **Soups:** sprinkle into light soup or groundnut soup as it simmers.`,
        published: true,
        publishedAt: new Date(Date.now() - 20 * day),
      },
    ]);
    console.log("✓ Sample posts");
  }

  await client.end();
  console.log("✓ Seed complete");
}

main().catch(async (err) => {
  console.error(err);
  await client.end();
  process.exit(1);
});
