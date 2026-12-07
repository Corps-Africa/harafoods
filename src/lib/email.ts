import "server-only";

/** Sends an email through Resend if RESEND_API_KEY is set; otherwise does nothing. Never throws. */
export async function sendEmail(to: string | string[], subject: string, text: string, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  const recipients = (Array.isArray(to) ? to : to.split(",")).map((s) => s.trim()).filter(Boolean);
  if (!key || !recipients.length) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "HaRa Foods <onboarding@resend.dev>",
        to: recipients,
        subject,
        text,
        reply_to: replyTo,
      }),
    });
    if (!res.ok) console.error("Email failed", res.status, await res.text());
  } catch (err) {
    console.error("Email failed", err);
  }
}

export function siteUrl(path = ""): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return base.replace(/\/$/, "") + path;
}
