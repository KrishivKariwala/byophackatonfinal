# Going live with the 3D kitchens (step by step)

This is the plan for making the test version (branch `design/vendor-ux`) the main site, with the database, and keeping today's main site as a side copy. Nothing here runs by itself:
each step says who does it. Stop after any step if something looks wrong.

## What decides what

| Thing | Where it is decided |
|---|---|
| Which database a site uses | Vercel environment variables: `STORE=supabase` and `SUPABASE_DB_URL` (plus `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SESSION_SECRET`). Each variable is ticked for **Production**, **Preview** or both. Production = the `main` branch (the main domain); Preview = every other branch. |
| Whether the 3D street and kitchens exist | `KITCHEN_ENABLED=1` (live site). Always on in previews and `next dev`. |
| Whether customers see only the five restaurants (and Explore opens with them) | `SHOWCASE_ONLY=1` (live site). Always on in previews. Leave it off to show every restaurant. |
| The "TEST VERSION" ribbon | Previews only. Never on the live site. |

The three switches are independent. With only `KITCHEN_ENABLED=1`, the Walking Street, the walk-in kitchens, the owner's kitchen and the logos and pictures work, and customers still see every restaurant.

## Steps

1. **Backup branch (done).** `site` is an exact copy of the old `main`. It deploys as a preview, so it runs in demo mode (its own throw-away data), not on the database.
2. **Supabase backup** *(you)*: Supabase → Database → Backups (or Project settings → Backups). Take one before step 4.
3. **Check the Vercel variables** *(you)*: Settings → Environment Variables. For every variable above, note whether Production, Preview or both are ticked. The main domain should have the database variables on Production. Do not paste values anywhere.
4. **Database** *(me, with your OK; needs `SUPABASE_DB_URL` in `.env.local`)*, in this order:
   1. `npm run db:status`: lists which migrations ran and which are waiting (read-only).
   2. `npm run db:migrate`: applies the waiting ones (each in its own transaction). The new code needs everything up to `0013_applications`.
   3. `npm run db:kitchens`: DRY RUN, prints what would be added (one owner account, one vendor, six outlets, one membership) and changes nothing.
   4. `npm run db:kitchens -- --apply`: adds them. It only adds, never deletes. Safe to repeat.
   Do NOT run `npm run db:seed -- --public`: it deletes everything in the real database.
5. **Vercel Production variables** *(you)*: add `KITCHEN_ENABLED` = `1`, and `SHOWCASE_ONLY` = `1` if you want the five-restaurant Explore, both ticked for **Production** only.
6. **Merge** *(me, after your "go")*: `design/vendor-ux` into `main` (a fast-forward, nothing to resolve). Vercel builds `main` as Production.
7. **Check the live site** *(me)*: sign in as a customer and as the owner, open Explore, the Street, a walk-in and the owner's kitchen; check there is no ribbon and no errors.
8. **Side domain** *(you, optional)*: Vercel → Settings → Domains → add a domain and assign it to the Git branch `site`.

## Going back

- Quickest: Vercel → Deployments → pick the last good Production deployment → "Promote to Production" (or "Instant Rollback"). No Git change.
- To turn only the 3D off: delete `KITCHEN_ENABLED` (and `SHOWCASE_ONLY`) in Vercel and redeploy.
- The database changes are additive (new columns and six outlets, one demo owner). The old `site` code runs fine against them.

## Not in scope

- Real restaurants' own kitchens: a restaurant gets a 3D kitchen when its look and photos are added to `lib/kitchen-themes.ts`.
- The old demo rows already in the database (for example demo donation batches) stay until they are deleted; ask for a cleanup script if you want one.
