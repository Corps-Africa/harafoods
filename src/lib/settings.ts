import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

export type SiteSettings = {
  phone: string;
  whatsapp: string; // international digits, e.g. 233241234567
  email: string;
  address: string;
  mapQuery: string;
  hours: string;
  announcement: string;
  instagram: string;
  linkedin: string;
  facebook: string;
  tiktok: string;
  notifyEmails: string; // comma-separated: who receives new-order and enquiry emails
  pickupEnabled: boolean;
  pickupLabel: string;
  codEnabled: boolean;
  codLabel: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: "",
  whatsapp: "",
  email: "harafoodsltd@gmail.com",
  address: "Bole, Savannah Region, Ghana",
  mapQuery: "Bole, Savannah Region, Ghana",
  hours: "",
  announcement: "Solar-dried in Bole, Savannah Region · Delivery across Ghana · Pay with Mobile Money or card",
  instagram: "https://www.instagram.com/harafoods_ltd/",
  linkedin: "https://www.linkedin.com/company/hara-foods-ltd/",
  facebook: "",
  tiktok: "",
  notifyEmails: "harafoodsltd@gmail.com",
  pickupEnabled: true,
  pickupLabel: "Pick up from HaRa Foods, Bole (free)",
  codEnabled: true,
  codLabel: "Pay on delivery (cash or Mobile Money)",
};

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("days");
  cacheTag("settings");
  return readSettings();
}

/** Uncached read, for admin screens and server actions. */
export async function readSettings(): Promise<SiteSettings> {
  const row = await db.query.settings.findFirst({ where: eq(schema.settings.key, "site") });
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<SiteSettings>) ?? {}) };
}

export async function saveSettings(next: SiteSettings) {
  await db
    .insert(schema.settings)
    .values({ key: "site", value: next })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: next } });
}

export function whatsappUrl(number: string, message = "Hello HaRa Foods, I would like to know more about your products."): string {
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
