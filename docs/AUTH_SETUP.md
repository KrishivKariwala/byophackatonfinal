# Real sign-up: text-message codes and Google

What the app does (nothing here needs a code change, only settings in Vercel → Settings → Environment Variables):

| You set | What happens |
|---|---|
| nothing | **Demo mode.** The code is the fixed `123456`, no text is sent, the demo "Skip" accounts and personas show. Accounts made this way are marked demo. |
| `SMS_SIGNIN=on` and an SMS provider (below) | **Real mode.** A random 6-digit code is texted. 123456 stops working. Accounts made are real (the demo shortcut can never open them). |
| Google client id + secret | The **Continue with Google / Sign up with Google** button works. Without them the button is hidden. |
| `DATA_MODE=production` | Production lock: with no SMS provider, sign-in by text says "unavailable" instead of pretending; the demo shortcuts go away. |

## The rules the app enforces (all tested)

- **Wrong code** → "Sign-up failed. Wrong OTP. 4 tries left." Five wrong tries lock that code; ask for a new one. A code lasts 5 minutes and works once.
- **Already have an account** → "You already have an account with this number. Sign in instead." Nothing is texted for it.
- **No account yet** (signing in) → "There is no account with this number yet. Create an account first."
- **One account per number and side.** The same number can be a customer, a vendor and an NGO: three separate accounts, each signed into from its own side.
- Limits: 30 s between codes to one number, 5 codes an hour per number, 20 an hour per network address, 12 requests per 10 minutes per address. Codes are stored only as a keyed hash.
- **Google**: one Google account / verified e-mail = one account per side. A vendor or NGO that uses Google must still verify a phone number (admins need a reachable contact). Google must have verified the e-mail.

## 1. Text messages (pick one)

**Twilio** (works worldwide; for India you may need a registered sender/DLT):
`SMS_PROVIDER=twilio`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM` (your number) or `TWILIO_MESSAGING_SERVICE_SID`.

**MSG91** (India): `SMS_PROVIDER=msg91`, `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`. In India every promotional/OTP text needs a **DLT-registered template**; make one whose variable is the code. MSG91 sends sign-in codes only.

**Your own gateway**: `SMS_PROVIDER=webhook`, `SMS_WEBHOOK_URL` (we POST `{ "to": "+91…", "text": "…", "otp": "123456" }`), optional `SMS_WEBHOOK_SECRET` (returned in the `x-sms-secret` header).

Optional: `SITE_HOST=your-domain` adds `@your-domain #123456` to the end of the text, which lets Android fill the code in by itself.

Test it: sign up with your own number on the live site. If the text does not arrive, the screen says "We could not send the text message. Try again in a moment." and the Vercel log has the provider's reason (no secrets in it).

## 2. Google sign-in

1. Google Cloud Console → *APIs & Services* → *OAuth consent screen* (External; add your e-mail as a test user while testing).
2. *Credentials* → *Create credentials* → *OAuth client ID* → *Web application*.
3. **Authorised redirect URI**: `https://<your-domain>/api/auth/google/callback` (add `http://localhost:3000/api/auth/google/callback` for local tests, and one per preview domain you want to test).
4. Put `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Vercel (Production). Redeploy.

The app uses the authorization-code flow with PKCE, a signed `state` and a `nonce`, and checks Google's ID token signature (RS256), issuer, audience, expiry and nonce itself.

## Admin sign-in on the live site

The admin account is opened from the demo accounts on `/signin`. On the database (live) site it also asks for a passcode: set `ADMIN_PASSCODE` (at least 8 characters, known only to you) in Vercel → Environment Variables, **Production**, and redeploy. **With none set, admin sign-in is switched off there.** Changing it signs every admin out. On a laptop, in tests and on previews (demo store) the admin stays open unless you set one.

## My account

`/account` (menu → My account) changes the name or the sign-in number (the new number needs a code) and closes the account. Shared demo accounts and the admin cannot be changed. Privacy and terms pages are at `/privacy` and `/terms`: they are plain-language drafts, with no contact address yet.

## 3. Database

`supabase/migrations/0015_real_sign_in.sql` adds the `otp_challenges` table (used only in real mode on the database store), `profiles.google_sub`, and a unique index so one phone number can have only one profile. Apply with `npm run db:migrate` **after** `npm run db:backup`. If two profiles already share a number the migration prints a notice and skips the unique index (the app still enforces the rule).

`0016_confirmed_locations.sql` (map pins), `0017_account_closure.sql` (closing an account), `0019_one_number_per_side.sql` (one number on several sides) and `0018_uploads.sql` (uploaded files kept in the database; before it they were lost on the live site, and files uploaded back then cannot be recovered) go in the same run. Apply all five **before** deploying this code, then `npm run db:kitchens -- --apply` to write the corrected demo restaurant addresses.

## 4. Checks

`npx vitest run tests/otp-google.test.ts` (rules, limits, tokens) · `npx vitest run --config vitest.db.config.ts tests-db/auth.db.test.ts` (on the scratch schema, after `npm run db:scratch`) · `npx tsx scripts/e2e-auth.ts` (real Chrome, mock SMS network + mock Google: sign-up, wrong code, already registered, no account, resend countdown, Google sign-up / sign-in / unverified e-mail / forged callback).
