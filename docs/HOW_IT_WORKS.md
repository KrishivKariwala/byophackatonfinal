# How Save a Plate works

A plain-language tour for presenting the project. Every claim here points to the file that does it.

## The idea in three lines
Restaurants have good food left at closing time. Customers buy it at 30% off or more and collect it. What should go to charity goes free to verified NGOs, and an admin checks everyone who lists or collects food.

## The pieces

| Piece | What it is | Where |
|---|---|---|
| Screens | Next.js pages, rendered on the server; small interactive parts run in the browser | `app/`, `components/` |
| API | Route handlers that take JSON and answer JSON | `app/api/` |
| Rules | Prices, stock, windows, caps, approvals | `lib/services.ts`, `lib/rules.ts` |
| Database | Supabase Postgres: tables, constraints, functions, row-level security | `supabase/migrations/` |
| Hosting | Vercel; every push to `main` deploys | |

For local work and tests the same rules run on a JSON file instead of Postgres, so tests never touch real data.

## What happens when a customer reserves food
1. The browser sends the dish, the quantity and the payment method. No price: the browser is not trusted with it.
2. The server reads who is asking from the signed session cookie.
3. A database function (`reserve_listing`) **locks that dish's row**, checks stock, pickup time, the 3-active-orders limit and the outlet's payment options, then lowers the stock.
4. Paying online holds the units for 5 minutes. Pay at pickup confirms at once.
5. The customer gets a pickup pass: a QR code and a 4-digit code. It works once, only at that restaurant, only in the pickup window.
6. Other open screens see the new stock through a live event stream.

**Why the row lock matters:** if two people press "reserve" on the last portion together, the second one waits for the first, then sees zero left and is refused.

## Sign-up, sign-in, sign-out
- **Sign up:** name, mobile number, password (`lib/signin.ts`). The password is turned into a salted **scrypt** hash (`lib/passwords.ts`) and only that is stored.
- **Sign in:** the typed password is hashed the same way and compared in constant time. A wrong password and an unknown number get the same message.
- **Guessing:** 5 wrong tries lock that number for 15 minutes. The count lives in the database, so every server shares it.
- **Session:** a signed cookie (HMAC) holding who, which session and when it ends. Scripts cannot read it (`HttpOnly`), it travels only over HTTPS, and other sites cannot send it with their forms.
- **Sign out:** the session is added to a list of ended sessions, so a copied cookie stops working too (`lib/session.ts`, `lib/credentials.ts`).

## Who can do what
Each account has one role stored in the database: customer, restaurant, NGO or admin. Every page and API route checks the stored role. A customer who calls an admin route gets refused. Restaurants and NGOs can do nothing until an admin approves them. Admin cannot be chosen at sign-up.

## Approval flow (restaurant, NGO, new restaurant)
Form with licence or registration and documents → automatic checks (licence number shape, expiry date, missing documents, duplicates) → admin opens a **printable report** → approves, asks for more in a chat, or rejects. Approving something with a failed check needs a written reason. Every decision is written to an audit log.

## Choices worth explaining
| Choice | Why |
|---|---|
| Mobile number + password | Real protection at no cost; text-message codes cost money for every user |
| One-click demo accounts | Anyone can try every side quickly; they hold made-up data, and the admin stays behind a passcode |
| Pay at pickup open to everyone | No hurdle for a first order; the 3-active-orders limit still applies |
| Automatic no-show pause switched off | Testers should not get locked out; the admin can still pause an account |
| "NGO only" dishes | A restaurant can give a specific dish straight to charity |
| Database functions for reserve, pay, hand over, claim | Correct even when many people act at once |
| Server decides prices, stock and time | The browser can be edited by anyone |

## How it was built with AI
- **Tool:** Claude Code, an AI coding assistant working directly in the project.
- **Loop:** describe what is wanted → the assistant reads the code, proposes and builds → automated tests and real-browser tests run → problems are fixed → the database is backed up → changes are deployed and checked on the live site.
- **People's part:** deciding the product (sides, flows, rules, look), choosing between options when the assistant asked, trying the app and reporting what was wrong.
- **What keeps AI work honest:** unit tests, browser tests, a 50-people-for-10-units race test, a sweep of every API route for missing permission checks, and a rehearsal of each database change on a throw-away copy.

## Common questions
**Where are the API keys?** In environment variables on the server (Vercel and a local `.env.local` that git ignores). The browser never receives them.

**What stops someone reading the database directly?** The public database roles have no privileges, and row-level security is on for every table. Only the server connects.

**What stops a fake pickup?** The code is random, stored hashed, single use and tied to one restaurant and one order.

**What would you do next?** Verify phone numbers by text, add password reset, add a Content-Security-Policy, switch on real payments, and replace whole-database reads with targeted queries.
