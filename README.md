# HaRa Foods Ltd website

Online shop and company website for **HaRa Foods Ltd** (Bole, Savannah Region, Ghana), *Naturally Solar Dried Goodness*. It includes an admin dashboard where the team manages products, photos, orders and site content.

- **Stack:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4.
- **Data:** Postgres (Neon on Vercel) through Drizzle ORM.
- **Photos:** Vercel Blob.
- **Payments:** Paystack (MTN MoMo, Telecel Cash, AirtelTigo Money, Visa/Mastercard) plus pay on delivery.
- **Email (optional):** Resend.

## What's included

| Area | Pages / features |
|---|---|
| Storefront | Home, Shop (with categories), product pages, cart, checkout with a delivery fee by Ghana region, order confirmation |
| Company | About, Our impact, Wholesale & partnerships (enquiry form), News & stories, FAQ, Contact (form and Google Map), Delivery & returns, Terms, Privacy |
| Integrations | WhatsApp click-to-chat (floating button and buttons on product and contact pages), Instagram and LinkedIn links, Google Maps, sitemap.xml, robots.txt, structured data for SEO |
| Admin (`/admin`) | Dashboard; orders (status, payment, notes; cancelling returns stock); products (sizes, prices, stock, multiple photos that are resized automatically, main photo, featured/hidden); categories; enquiries; news posts; testimonials; delivery zones and fees; site settings (phone, WhatsApp, email, address, map, announcement bar, social links, pickup and pay-on-delivery options, notification emails); admin users and passwords |

Storefront pages are cached and served instantly. Admin changes refresh the affected pages straight away.

## Local development

You need Node 20.9+ and Docker.

```bash
cp .env.example .env.local        # then edit AUTH_SECRET / ADMIN_* as you like
docker compose up -d              # Postgres on localhost:5432
npm install
npm run db:migrate                # create tables
npm run db:seed                   # admin user + sample products, zones, posts (safe to re-run)
npm run dev                       # http://localhost:3000 — admin at /admin
```

Other scripts: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run db:generate` (after editing `src/db/schema.ts`), `npm run db:studio`.

Without `BLOB_READ_WRITE_TOKEN`, uploaded photos go to `public/uploads/`. That folder is ignored by git and only works in development.

## Deploying to Vercel

> **Plan:** Vercel's free Hobby plan is for non-commercial use only. An online shop needs **Vercel Pro** (about US$20/month), unless you move to another host. Neon's and Vercel Blob's free tiers are enough to start with.

1. **Import** the GitHub repo into Vercel (framework preset: Next.js). The build command `vercel-build` runs the database migrations automatically before `next build`.
2. **Database (required before the first build succeeds):** in the Vercel project, open *Storage* → *Create Database* → **Neon (Postgres)** and connect it to the project for Production and Preview. This sets `DATABASE_URL` (a `POSTGRES_URL` or custom-prefixed name also works). Without it the build stops with “No database connection string found”.
3. **Photos:** *Storage* → *Create* → **Blob** and connect it. This sets `BLOB_READ_WRITE_TOKEN`.
4. **Environment variables** (*Settings → Environment Variables*):
   - `AUTH_SECRET`: a long random string (`openssl rand -base64 32`)
   - `NEXT_PUBLIC_SITE_URL`: e.g. `https://harafoods.com`
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD`: the first admin login
   - `PAYSTACK_SECRET_KEY`: from Paystack → Settings → API Keys (start with the `sk_test_…` key, then switch to `sk_live_…`)
   - `RESEND_API_KEY` and `EMAIL_FROM` (optional): order and enquiry emails. Verify the sending domain in Resend first.
5. **Deploy.** Then create the first admin and the starting data once, from your computer, against the production database:
   ```bash
   vercel env pull .env.production.local
   npx tsx --env-file=.env.production.local scripts/seed.ts
   ```
   The seed only adds data that's missing. Delete the `[SAMPLE]` products and posts in the admin once the real ones are in.
6. **Paystack webhook:** in Paystack → Settings → API Keys & Webhooks, set the webhook URL to
   `https://YOUR-DOMAIN/api/paystack/webhook`. Payments are also confirmed when the customer returns to the site, so the webhook is a safety net.
7. **Domain:** *Settings → Domains*, add the domain and follow the DNS instructions.
8. Sign in at `/admin` and **change the password** (*Admin users*). Then fill in *Site settings*, especially the WhatsApp number, which turns on all the WhatsApp buttons.

## Project layout

```
src/app/(site)/        public website pages
src/app/admin/         admin dashboard (login, (panel)/…, _actions/ server actions)
src/app/api/paystack/  payment callback + webhook
src/components/        site, shop, cart, forms and admin components
src/db/schema.ts       database tables
src/lib/               catalog (cached reads), settings, auth, orders, paystack, storage, email
scripts/               migrate + seed
drizzle/               SQL migrations
```

How it works:
- **Prices** are stored in pesewas (integers).
- **Checkout** re-prices every order on the server and checks stock.
- **Stock** is deducted once: when a pay-on-delivery order is placed, or when a Paystack payment is confirmed.
- **Admin access:** pages and actions check the session (`requireAdmin`), and `src/proxy.ts` redirects signed-out visitors to the login page.

See [docs/CONTENT-CHECKLIST.md](docs/CONTENT-CHECKLIST.md) for what HaRa Foods still needs to provide.
