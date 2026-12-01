# SAVE A PLATE

**Rescuing good food, reducing waste, and making every meal count.**

A surplus-food marketplace for Bengaluru. Restaurants list the day's leftover food at 30% off or more, customers reserve it and collect it with a one-time pickup code, and food meant for charity goes free to verified NGOs. An admin checks every restaurant and charity before they can take part.

**Live:** https://byophackatonfinal.vercel.app

> Pilot demo. Restaurants, charities and people marked "(Demo)" are made up. Payments are simulated (or Razorpay test mode when keys are set): no real money moves.

## Try it

| To do this | Go here |
|---|---|
| Create a real account (customer, restaurant or NGO) | Landing page → pick a side → **Register** with name, mobile number and password |
| Use a ready-made demo account | **Sign in** → **Demo account** → approved Google account (or the access code) |
| Open the admin | **Sign in** → **Admin sign-in** → admin passcode |
| Sign out | Account menu (top right) → **Sign out** |

A five-minute walkthrough: demo vendor lists a dish → demo customer reserves it → vendor marks it ready and enters the pickup code → the order shows as picked up, and the impact numbers move.

## What it does

| Side | Features |
|---|---|
| Customer | Browse by restaurant, dish or map; search and filters; live stock; reserve with online (test) payment or pay at pickup; QR pickup pass; orders, impact, passport, alerts, referrals; 3D street and walk-in kitchens |
| Restaurant | Registration with licence and documents; 3D kitchen or Quick list to publish food; "NGO only (free)" dishes; live orders board; QR or 4-digit handover; past listings, analytics, payouts, receipts, team and outlets; **Add a restaurant** (a request the admin approves) |
| NGO | Registration and verification; donation feed; claim a whole batch (first claim wins); collection code; receipts and distribution log |
| Admin | Dashboard; approvals with automatic checks and a printable report before deciding; restaurant requests; reports, flagged accounts, moderation, settings |

Everything is in English, Hindi and Kannada.

## How it is built

Next.js 15 (App Router) and TypeScript, Tailwind, Supabase Postgres, hosted on Vercel. 3D scenes with Three.js (react-three-fiber), motion with GSAP.

```
Browser ──► Next.js on Vercel ──► Supabase Postgres
            pages (server rendered)   tables + database functions
            /api route handlers       row-level security
            middleware (sessions, cross-site block)
```

- **Business rules** are enforced on the server (`lib/`); the browser is never trusted. Prices, stock, roles and times come from the database.
- **Busy actions** (reserve, pay, hand over, claim) run inside database functions that lock the row, so the last portion cannot be sold twice.
- **Live updates** reach other screens through a server-sent event stream.

A plain-language tour, with common questions: [docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md).

## Sign-in and security

- Mobile number and password. Passwords are stored only as salted **scrypt** hashes.
- Sessions are signed, `HttpOnly`, `Secure`, `SameSite=Lax` cookies that expire after 7 days. **Sign out ends the session on the server**; changing the password signs out other devices.
- Wrong passwords are limited (5 per number, then a 15-minute wait), counted in the database.
- Demo accounts open only with an approved Google account (OAuth with PKCE), or with an access code when Google is not set up; the admin needs its own passcode.
- Roles come from the stored account, never from the request. Every protected API route is checked by an automated sweep.
- Row-level security on every table, and the database's public API roles have no access at all: only the app's server talks to it.
- Secrets live in server environment variables; none are in the code or sent to the browser.

Details and known limits: [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md).

## Built with AI

The app was built with AI coding assistance (Claude Code): planning, code, tests, translations (first pass), reviews and deployment. People decided what to build and checked the result; the checks that keep it honest are the automated tests below. See [docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md#how-it-was-built-with-ai).

## Run it locally

```bash
npm install
```
```bash
cp .env.example .env.local
```
```bash
npm run build && npm start
```

Set `SESSION_SECRET` in `.env.local`. With `STORE` unset the app uses a local JSON demo store (no database needed), the demo accounts are open and the admin has no passcode unless you set one.

### Environment variables

| Name | Used for |
|---|---|
| `SESSION_SECRET` | signing session cookies (required) |
| `STORE=supabase`, `SUPABASE_DB_URL` | use the Postgres database |
| `ADMIN_PASSCODE` | admin sign-in on the live site (8+ characters) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DEMO_GOOGLE_EMAILS` | demo accounts open only for these Google addresses |
| `DEMO_ACCESS_CODE` | without Google: opens the demo accounts (6+ characters; the admin passcode also works) |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay test payments (optional) |
| `KITCHEN_ENABLED`, `SHOWCASE_ONLY` | 3D kitchens and the featured restaurants |

### Database

```bash
npm run db:backup
```
```bash
npm run db:migrate
```
`db:migrate` applies the files in `supabase/migrations/` that have not run yet, each in one transaction. `npm run db:status` lists them.

## Tests

| Command | What it checks |
|---|---|
| `npm test` | translations complete in 3 languages, and the service tests |
| `npm run typecheck` / `npm run lint` | types and code style |
| `npx tsx scripts/e2e-*.ts` (after a build) | real Chrome: sign-in, registration, orders, kitchens, NGO, admin |
| `npm run test:concurrency` | 50 customers race for 10 units: exactly 10 succeed |
| `npm run security:check` | every API route refuses visitors without the right session |
| `npm run a11y:audit` | accessibility checks on every screen |

## Folders

```
app/        screens (c = customer, v = restaurant, n = NGO, admin) and api/ routes
components/ shared interface
lib/        rules, services, sign-in, database adapter, translations
supabase/   database migrations
tests/      unit tests          scripts/  browser, load and security tests
public/     logo, pictures      docs/     notes
```

## Known limits

- Mobile numbers are not verified by text message, and there is no "forgot password" yet.
- No Content-Security-Policy yet.
- Payments are test mode only.
- Every database read loads the whole dataset: fine for a pilot, to be replaced before real scale.
- Translations are a first pass and need a native review.
