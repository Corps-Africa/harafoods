"use server";

import { z } from "zod";
import { db, schema } from "@/db";
import { readSettings } from "@/lib/settings";
import { sendEmail, siteUrl } from "@/lib/email";
import { ENQUIRY_FORMS, type EnquiryType } from "./definitions";

export type EnquiryState = { status: "idle" | "sent" | "error"; message?: string; fieldErrors?: Record<string, string> };

export async function submitEnquiry(type: EnquiryType, _prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const def = ENQUIRY_FORMS[type];
  if (!def) return { status: "error", message: "Unknown form." };

  // Honeypot: real people never fill this hidden field.
  if (String(formData.get("website") ?? "")) return { status: "sent" };

  const values: Record<string, string> = {};
  const fieldErrors: Record<string, string> = {};
  for (const f of def.fields) {
    const v = String(formData.get(f.name) ?? "").trim().slice(0, f.type === "textarea" ? 5000 : 300);
    if (f.required && !v) fieldErrors[f.name] = "Required";
    if (v && f.type === "email" && !z.email().safeParse(v).success) fieldErrors[f.name] = "Please enter a valid email";
    if (v && f.type === "select" && !f.options?.includes(v)) fieldErrors[f.name] = "Please choose an option";
    values[f.name] = v;
  }
  if (Object.keys(fieldErrors).length) return { status: "error", message: "Please fill in the required fields.", fieldErrors };

  const labelled = Object.fromEntries(def.fields.map((f) => [f.label, values[f.name]]));
  const [row] = await db
    .insert(schema.enquiries)
    .values({ type, name: values.name, email: values.email, phone: values.phone ?? "", fields: labelled })
    .returning();

  const settings = await readSettings();
  const who = values.organisation ? `${values.organisation} — ${values.name}` : values.name;
  await sendEmail(
    settings.notifyEmails,
    `[HaRa Foods website] ${def.title} from ${who}`,
    Object.entries(labelled)
      .map(([k, v]) => `${k}:\n${v || "—"}`)
      .join("\n\n") + `\n\nView in admin: ${siteUrl(`/admin/enquiries/${row.id}`)}`,
    values.email,
  );

  return { status: "sent" };
}
