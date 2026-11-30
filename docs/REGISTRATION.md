# Registration: how a vendor or an NGO gets in

Not anyone can list food or collect it. A **vendor** or an **NGO** has to **register**, answer verification questions, and be **verified by an admin** before they can work. Customers still just sign in with their phone number.

## The workflow
```
Register tab (name + phone + code) ─► account created, no application yet
        │
        ▼
answer the questions ─► Pending ("waiting for the admin") ──► admin verifies ─────────► Approved (they can work)
                           │  ▲                       └──► rejects, with a reason ───► Rejected (they can change answers and send again)
                           │  └── applicant changes answers and sends again (Pending)
                           └─► admin asks for more details ─► Pending + "more details needed" ─ (chat both ways) ─┘
```
* **Sign in** is only for people who already have an account. A vendor / NGO number with no account is told to register (`no_account`).
* **The demo accounts stay forever**: the "Skip, use demo vendor / NGO / customer" buttons and the demo account list are untouched. They are already verified.
* A registered but not verified vendor / NGO lands on `/v/onboarding` or `/n/onboarding`, which shows a four-step progress (account, answers sent, admin checking, verified), what to do next, the chat, and their answers (editable until verified).

## What each side is asked (`lib/application-fields.ts`, shown by `components/registration/ApplicationForm.tsx`)
**Vendor**: business name, type (restaurant, bakery, café, sweet shop, caterer, cloud kitchen, hotel, other), years in business, number of outlets, contact person, email, website (optional), address and area, opening hours, FSSAI licence number (14 digits) and **licence valid until** (an expired licence is refused), GSTIN (optional, checked), licence certificate (required file), payout UPI, logo (optional), what surplus they usually have and roughly how many portions a day, and a **declaration** that the answers are true.
**NGO**: organisation name, type (trust, society, section 8, other), year started, registration number (required) and certificate (required file), contact person, area and service radius, who they serve, collection capacity, volunteers who collect, vehicle and cold storage yes/no, food handling arrangements, 80G (optional), website (optional), and the same declaration.
The admin reads exactly these answers on the review page (`/admin/approvals/<vendor|ngo>/<id>`) next to the chat and the three buttons: **Verify and approve**, **Ask for more details**, **Reject**.

## Where it lives
| What | File |
|---|---|
| Questions and how each answer is checked (shared by the form and the server) | `lib/application-fields.ts` |
| Register (phone code, creates the account) | `app/api/auth/register/route.ts`, `registerApplicantAccount` in `lib/auth.ts` |
| Send the answers (also used to send again) | `submitVendorApplicationTx`, `submitNgoApplicationTx` in `lib/services.ts` (`/api/vendor/onboarding`, `/api/ngo/onboarding`) |
| Chat, ask for more details, who may see what | `lib/applications.ts`, `app/api/applications/[kind]/[id]/{messages,info}` |
| Approve / reject | `setApproval` in `lib/services.ts` (also logs the line in the chat) |
| Screens | `app/v/onboarding`, `app/n/onboarding`, `app/admin/approvals`, `app/admin/approvals/[kind]/[id]`, `components/registration/*`, `components/RoleSignIn.tsx` |

Who can see an application and its files: the applicant, and admins. Files shared in the chat open only for those two (`canReadApplicationFile`). Every step is audit-logged and notifies the other side.

## Connecting the database
The demo store runs all of this today. `supabase/migrations/0013_applications.sql` is written but **has not been run** and the app does not call it yet:
1. Run `0013_applications.sql` (and keep `0013_applications.down.sql` to undo it). It adds `needs_info` and `details` to `vendors` and `ngos`, the `application_messages` table with row-level security (read only), and the functions `request_application_info` and `post_application_message`.
2. Make the adapter in `lib/pg/` write the same `details`, `needs_info` and chat lines inside the existing submit and approve transactions (call `app_log` from there). The reasons are listed at the bottom of the migration.
3. Test on a copy first: register, send, ask more, send again, verify, and check a stranger gets nothing.

## Known limits (test version)
* The phone code is simulated (`123456`).
* The chat refreshes every 15 seconds, and straight after sending.
* An admin cannot yet see a list of who is waiting for an answer other than the "needs more details" chip in Approvals.

## What the admin sees (automatic checks) and where a place is

The review page (`/admin/approvals/<vendor|ngo>/<id>`) starts with **Automatic checks** (`lib/application-checks.ts`), problems first, each with an icon and a word:

- who is behind it: the phone was confirmed with a real text-message code (or only the demo code), the e-mail was verified by Google (or only typed);
- papers: documents attached; vendor: FSSAI number has 14 digits, licence expiry (expired = problem, within 60 days = warning), payout UPI looks valid; NGO: registration number, 80G certificate (expired = problem, none = warning), PAN or NGO Darpan ID, capacity against the people it says it serves;
- duplicates: another registration with the same phone, e-mail, licence/registration number (problem) or the same name (warning);
- the map: whether the owner **confirmed the spot** on a map.

The approvals list shows the verdict (ready / things to check / problems) on each application; the admin home is a "needs your attention" board (registrations, open reports, restaurant requests, flagged accounts), not a second approval list.

**Where a place is.** Registration asks for the address, then **Find this address on the map** (address search: `/api/geocode`; OpenStreetMap by default, `GOOGLE_GEOCODING_KEY` for Google) or **use my location** when standing at the shop. The owner picks the match and sees it on a map. Only a confirmed spot (`geo` = `pin` or `gps`, migration 0016) is used as coordinates by map links; an unconfirmed place gets Google Maps directions by name and address in words, never by the guessed centre of its area. Map links also no longer start from a fixed "Koramangala".
