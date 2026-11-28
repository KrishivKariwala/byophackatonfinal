# Restaurant requests: how a restaurant gets listed

A restaurant is never listed straight away. The vendor sends a **request**; an **admin** reviews it; the two can **chat**; when an admin **approves**, the restaurant's first outlet is created and it appears on the vendor's restaurants page.

## The workflow
```
vendor fills in the form ──► Submitted ──► admin approves ─────────────────────► Approved (outlet created, listed)
                               │  ▲                    └─ rejects (with a reason) ─► Rejected (chat closes)
                               │  └── vendor edits and resubmits (Submitted again, version +1)
                               └─► admin asks for more details ──► Needs info ── (chat both ways) ──┘
vendor can withdraw while Submitted or Needs info ──► Withdrawn
```
| Status | Meaning | Who can do what next |
|---|---|---|
| Submitted | Waiting for an admin | Admin: approve, ask for more, reject. Vendor: chat, withdraw |
| Needs info | The admin asked a question | Vendor: chat, edit and resubmit, withdraw. Admin: chat, approve, reject |
| Approved | Listed; first outlet exists | Chat stays open for a welcome and follow-ups |
| Rejected / Withdrawn | Closed | Nothing (a new request can be sent) |

## What the form asks (all on `/v/restaurants/new`)
1. **Restaurant**: name, cuisine, tagline.
2. **First branch**: branch name, area, address, opening hours.
3. **Contact**: person, mobile number, email, best time to call.
4. **Look and theme**: up to four looks, up to three brand colours, lettering style, the room they imagine (round / diner / hall / garden / other), a description of the mood, up to three inspiration links, a logo. The team builds the restaurant's own look and 3D walkthrough from this after approval.
5. **Photos**: at least 3 (shopfront, inside, food), up to 12.
6. **Menu**: at least 3 dishes with price and veg / non-veg (and an optional description), up to 40.

All limits live in `lib/restaurant-request-options.ts`, which both the form and the server read.

## Pages and API
| Who | Page | Purpose |
|---|---|---|
| Vendor | `/v/outlets` | "Restaurant requests" list with status, "Add a restaurant" button |
| Vendor | `/v/restaurants/new` | the request form |
| Vendor | `/v/restaurants/requests/[id]` | status steps, chat, what was sent, edit / withdraw |
| Vendor | `/v/restaurants/requests/[id]/edit` | change a request and send it again (only while "Needs info") |
| Admin | `/admin/restaurants` | every request, waiting ones first (also linked from the admin menu and dashboard) |
| Admin | `/admin/restaurants/[id]` | everything that was sent, chat, and the three answers |

| Route | Method | Who |
|---|---|---|
| `/api/restaurant-requests` | GET, POST | vendor (own) or admin (all); vendor submits |
| `/api/restaurant-requests/[id]` | GET, PATCH, DELETE | view; vendor resubmits; vendor withdraws |
| `/api/restaurant-requests/[id]/messages` | POST | vendor account or admin |
| `/api/restaurant-requests/[id]/decision` | POST `{decision: approve / needs_info / reject, note}` | admin only |

Files shared in a request (photos, logo, chat attachments) are private uploads; `canReadRequestFile` lets the admins and the vendor account that owns the request open them, nobody else.

## Notifications
Admins are told about a new request, a resubmission and every vendor message. The vendor is told about every admin message, a request for details, an approval and a rejection (`notif.restaurantRequest*`, translated into Hindi and Kannada).

## Where the code is
`lib/restaurant-requests.ts` (the whole workflow, one transaction per step, each with an audit row and a chat timeline entry), `lib/restaurant-request-options.ts`, `components/restaurant-requests/*`, the pages and routes above, `tests/restaurant-requests.test.ts`, and the browser check in `scripts/e2e-kitchen-flow.ts`.

## Connecting a database (what is done and what is left)
**Done:** `supabase/migrations/0012_restaurant_requests.sql` (+ `.down.sql`): the two tables (with the same limits as constraints), row-level security that lets only the admins and the owning vendor account read them, one **function per workflow step** (`submit_restaurant_request`, `resubmit_restaurant_request`, `withdraw_restaurant_request`, `post_request_message`, `decide_restaurant_request`; approving creates the outlet in the same transaction) and a Realtime publication for the chat. Clients can never write the tables directly, so a status cannot be forged.

**Not done yet (written, never run):** the migration has not been applied to a database and the app does not call these functions. Until it does, on a database store (`STORE=supabase`) the API answers "not available" and the form page says so, so nothing is lost silently. To finish:
1. Apply `0012_restaurant_requests.sql` (`npm run db:migrate`) to a test database first, then run `npm run db:rls`-style checks for the new tables.
2. Add a Postgres adapter next to `lib/pg/*` that implements the same exported functions of `lib/restaurant-requests.ts` by calling the SQL functions (the validation in `cleanRequest` stays in the app; the SQL repeats the key limits as constraints).
3. Set `RESTAURANT_REQUESTS_PG=1` where the adapter is deployed (this switches off the "not available" answer).
4. Replace the 15-second refresh in `RequestChat` with a Realtime subscription on `restaurant_request_messages` (optional).
5. Real email or SMS for "needs your reply" notifications (today they are in-app notifications only, like the other notifications on the demo build).

## Rules worth knowing
- Adding another outlet to a restaurant that is already listed is still instant; only a brand-new restaurant needs approval.
- A restaurant name cannot contain a dot (`·` is how outlet names are built: "Restaurant · Branch").
- At most five requests can be waiting per vendor; two waiting requests cannot share a name.
