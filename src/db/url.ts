/**
 * Finds the Postgres connection string. Vercel's Neon/Postgres integrations may name it
 * DATABASE_URL or POSTGRES_URL (optionally with a custom prefix you chose when connecting).
 */
export function databaseUrl(): string {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    Object.entries(process.env).find(([k, v]) => v && /_(DATABASE|POSTGRES)_URL$/.test(k) && !/UNPOOLED|NON_POOLING|NO_SSL/.test(k))?.[1];
  if (!url) {
    throw new Error(
      [
        "No database connection string found (DATABASE_URL).",
        "On Vercel: open the project → Storage → Create Database → Neon (Postgres), connect it to this project",
        "for Production and Preview, then redeploy. Locally: copy .env.example to .env.local.",
      ].join("\n"),
    );
  }
  return url;
}
