# Cloudflare Pages + D1 Backend Setup Guide

This project deploys as a static Next.js export (`out/`) paired with **Cloudflare Pages Functions** (`functions/api/*`) and a private **Cloudflare D1** SQLite database.

Your domain registration and email mailboxes (`info@`, `hello@`, `partnerships@`) remain safely on **HostPinnacle cPanel**.

---

## 1. Local End-to-End Testing (Site + `/api/enroll` + Local D1)

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (`pk_test_...`).
2. Create a `.dev.vars` file (ignored by git) for local Cloudflare Functions secrets:
   ```ini
   PAYSTACK_SECRET_KEY=sk_test_...
   STAFF_API_TOKEN=local-dev-token
   ```
3. Build the static site, apply the local D1 migration, and start Cloudflare Pages locally:
   ```bash
   npm run build
   npm run cf:migrate:local
   npm run cf:dev
   ```
4. Test:
   - Submit any program enrollment form -> saves to local D1 via `POST /api/enroll`.
   - Export enrolments CSV:
     ```bash
     curl -H "Authorization: Bearer local-dev-token" "http://localhost:8788/api/staff/enrollments?format=csv"
     ```

---

## 2. Production Deployment on Cloudflare Pages (\$0/month)

1. **Create D1 database:**
   ```bash
   npx wrangler login
   npx wrangler d1 create vijana-db
   ```
   Copy the returned `database_id` into `wrangler.toml`, then run:
   ```bash
   npm run cf:migrate:remote
   ```

2. **Connect GitHub repository to Cloudflare Pages:**
   - In Cloudflare Dashboard -> **Workers & Pages** -> **Create**, click the **Pages** tab (or *"Looking to deploy Pages? Get started"*) — **not** the default **Workers** tab (Workers runs `npx wrangler deploy`, which is not needed here).
   - Choose **Import an existing Git repository** -> pick `Vijana-Empowerment-CBO`.
   - Framework preset: **Next.js (Static HTML Export)**
   - Build command: `npm run build`
   - Build output directory: `out`
   - Node version: auto-read from `.nvmrc` (`22`)

3. **Bind D1 & Secrets in Cloudflare Pages Dashboard** (*Settings -> Bindings / Variables and Secrets*):
   - **D1 Database Binding:** Variable name `DB` -> select `vijana-db`
   - **Plaintext env vars (Build & Production):**
     - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (`pk_test_...`, then `pk_live_...` after KYC)
     - `NEXT_PUBLIC_PAYSTACK_USD_ENABLED` (`false` until USD settlement is active)
   - **Encrypted Secrets (Production):**
     - `PAYSTACK_SECRET_KEY` (`sk_test_...`, then `sk_live_...`)
     - `RESEND_API_KEY` *(optional — free tier sends instant email alerts to `info@vijanaempowerment.org`)*
     - `NOTIFY_FROM_EMAIL` (`Vijana Empowerment <noreply@vijanaempowerment.org>`)
     - `NOTIFY_TO_EMAIL` (`info@vijanaempowerment.org`)
     - `STAFF_API_TOKEN` *(optional long random secret for bearer-token exports)*

4. **Register Paystack Webhook:**
   - In Paystack Dashboard -> *Settings -> API Keys & Webhooks*, set **Webhook URL** to:
     `https://www.vijanaempowerment.org/api/paystack-webhook`
   - Paystack signs every webhook with `x-paystack-signature` (verified via HMAC-SHA512).

5. **Protect `/api/staff/*` with Cloudflare Access (Free, up to 50 users):**
   - In Cloudflare Zero Trust -> *Access -> Applications*, add a Self-Hosted app for `www.vijanaempowerment.org/api/staff/*`.
   - Allow staff emails (`info@vijanaempowerment.org`, leadership emails) with One-Time PIN login.
   - Staff can then open `/api/staff/enrollments?format=csv` or `/api/staff/donations?format=csv` straight in their browser to download up-to-date Excel/CSV spreadsheets.

6. **Keep HostPinnacle Email Working:**
   - Do **not** alter your `MX`, `SPF`, `DKIM`, or `mail.` DNS records on HostPinnacle.
   - Only point `www` (CNAME) and root `@` (A/CNAME flattening) to your Cloudflare Pages custom domain.
