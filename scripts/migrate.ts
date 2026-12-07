/** Applies pending database migrations (drizzle/). Runs automatically on Vercel before each build. */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { databaseUrl } from "../src/db/url";

async function main() {
  const url = databaseUrl();
  const client = postgres(url, { max: 1, prepare: false });
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();
  console.log("✓ Database migrations applied");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
