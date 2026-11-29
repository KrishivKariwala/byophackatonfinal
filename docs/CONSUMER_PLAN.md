# Consumer experience: build plan (test branch only)

Goal: make the consumer side (the people who reserve and pick up food) as good as the vendor side, on a phone first and on a laptop too. Vendors list; consumers buy.
Runs on the test branch `design/vendor-ux` behind `kitchenEnabled()` (preview and dev only). Nothing goes to the live site until the owner says so.

## Status
* Phase 1 (Explore): built and pushed 2026-11-29.
* Phase 2 (restaurant page): built 2026-11-29: `/c/restaurant/<outletId>`, sectioned menu, reserve sheet using the dish page's reserve box, restaurant look, follow, other outlets, sold-out dishes.
* Phase 3 (walk-in): built 2026-11-29/30: `/c/restaurant/<outletId>/walk`, the restaurant's own door and 3D kitchen with the whole signature menu (today's dishes carry live price and stock, the others are marked "Not on today"), a reserve sheet in the walk, "Also today" for other live dishes, "Animations off" remembered, automatic plain menu for no 3D / reduced motion.
* Phase 4 (Walking Street): built 2026-11-29: `/c/street`. The most-ordered themed shops on one street (cap 10), a swipe lane on a phone (default) and a 3D street on a roomy laptop (a choice, remembered), a plain list of the same shops always, streets built by search (matching shops plus the other matching restaurants), Bangalore's real weather and time of day (Open-Meteo from our server for fixed coordinates, falls back to time of day; test-only switch Live / Rain / Sunny / Night), a Street tab (4 tabs) and a banner on Explore. Test deployments only, like the 3D kitchens.
* Phase 5 (smooth ordering and automations): built 2026-11-29. "Your usual" on Explore and "Order again" on Orders (one tap, same checkout), the pickup pass at the counter (full-screen "I'm here" that keeps the screen on, calendar reminder file whose alert shows on the lock screen, the pass as a picture that works with no signal, a nudge when the phone is at the shop and has already allowed location), a kind no-show message (only says the food may reach charity when the restaurant donates leftovers), Alerts (`/c/alerts`: wishes and price waits kept on the phone and checked on open, places you follow), share a deal, English voice search. Not built, on purpose: push messages and a real wallet pass (need a server-side service), and "I'm here" does not tell the restaurant (that needs a vendor-side change).
* Phase 6 (delight and impact): built 2026-11-29. "You saved N meals" moment on an order after pickup (once with confetti, never with reduced motion; share, picture card, link to the passport), the rescue passport `/c/passport` (a stamp per restaurant, a gentle weekly streak that only counts up, places to stamp next, the neighbourhood's month shown as numbers only when at least 5 other people took part), a fix so weeks run Monday to Sunday (they used to roll over on Thursday), and a polish and performance pass over the whole consumer side (below).

## Street rebuild (2026-11-29, after review)
The first Street was flat painted cards in an empty scene. It was rebuilt:
* **Each restaurant's own shop from the vendor side:** its painted shopfront cut out to the building at the real size its door implies, the doorway left open, its two door leaves hung on hinges that swing inward, the painted lights glowing, a lit room behind, a step and warm light on the pavement. Entering walks up to that door, pushes it open and goes in; the restaurant's own 3D kitchen then opens with the door already behind you (`/walk?from=street`) and the main dishes and the other live dishes ("Also today") are there to reserve from.
* **A real street:** photographed tarmac, pavement, plaster and brick (Poly Haven CC0), a photographed sky with real clouds that drift (a different one for day, dawn, dusk, overcast and night), a sun or moon with soft shadows, ordinary buildings with windows, balconies and ledges, rooftop tanks, shops with boards, shutters and lit open fronts, street lamps (a photographed model), plastic chairs, electricity poles and cables, strings of lights.
* **Real weather:** rain is thousands of motion-blurred streaks that stay in place as you walk, with splashes spreading on the road and pavements, wet tarmac that mirrors the lights, puddles, fog; storms add heavier rain and lightning that lights the clouds; optional rain and thunder sound made in the browser (a tap on the sound button starts it).
* **3D is the default** on every device that can draw it (a lighter version on a phone), the plain lane stays one tap away; reduced motion, data saver, no WebGL, or a failed load fall back to the lane.
* **Photos:** a signature dish of a restaurant with its own look shows that restaurant's own photo everywhere (Explore, restaurant page, results), and the restaurant page opens with its real shopfront.
* Credits and licences: `public/street/CREDITS.md`. 21 MB of files.

## Five restaurants, always walkable (2026-11-29, second review)
After the street rebuild the owner asked for these seven changes, all on the customer side and on test deployments only:
1. **The three main restaurants are always there.** Explore opens with "Our restaurants": Paris Panini, Smash Guys and The Pizza Bakery (their own shopfront pictures, a "Walk in" button, and "Nothing listed right now" when no dish is listed), then two ordinary restaurants. A restaurant page for one of the three also lists its signature dishes that are not listed today, in grey, with the menu price. In the list of restaurants the themed ones come first.
2. **Five restaurants, not the whole demo list** (`lib/consumer/showcase.ts`): the three above plus Crumb & Co. Bakery and Masala Lane Kitchen (colour tiles until photos are added). Everything a customer can browse (Explore, search, the street, Decide for me, alerts) is limited to these five. The other demo restaurants are unchanged for vendors, charities and admins, and on the live site nothing is hidden.
3. **No random shops on the street.** The tailor, fruit and grocery boards, lit open shops and awnings are gone: ordinary buildings are flats and offices with a front door and windows.
4. **A street of five plots, zigzag** (left, right, left, right, left): the three restaurants take the first three, the other two plots are empty buildings with their shutters down and a "Coming soon" hoarding. A search leaves more plots empty.
5. **Looking around works in the 3D street:** drag with the mouse (any direction) or a finger (sideways; up and down is the walk), hold the arrows of the look pad (up, down, left, right, centre), or use the arrow keys (Shift for up and down). The view settles back to the road after a few seconds.
6. **Enter = the owner's own door and kitchen.** From a menu, Explore or the lane, "Walk in" shows the owner's own door (a copy of the owner's door in `components/consumer/walk/EntryDoor.tsx`): the same shopfront at dusk, doors, springs, bell and walk through the doorway, then the owner's 3D kitchen (a copy in `components/consumer/walk/scene`, because the owner's files must not change). From the 3D street, the street's own door is the entrance: it walks up to the restaurant's door, pushes the owner's door leaves open and goes in, and the kitchen opens straight away, with no second door. The whole kitchen is walked even with no dish listed: dishes that are not listed are in grey, without steam, with "Not listed today" on their tag.
7. **The dish card asks the customer's question.** The owner's card ("how many portions to list: 4, 8, 12") becomes "How many do you want to reserve?" at today's price, with the real payment choice, credit and total under it; a dish that is not listed shows the same card in grey with the quantity switched off and "Not available right now".
Third review (same day): a restaurant with several outlets is ONE card in Explore (it opens the nearest outlet and says "Also in <area>"; each dish names its area); the walk-in no longer hides the mouse arrow (the owner's stylesheet hides it because the owner's kitchen draws its own round cursor; the customer's kitchen shows the arrow, a hand over a dish, a grab hand while dragging); the street's door goes straight into the kitchen.
Not done: the two empty plots have no restaurant, people and vehicles are still missing, and the two ordinary restaurants have no photos yet.

## Fourth review: the Explore layout, one flow into the kitchen, and why the app felt slow (2026-11-29)
**Explore.** The view switch (Restaurants, Dishes, Map) and the Walk the street banner now come first, then the five restaurants, once each; nothing repeats them underneath (a search or a filter lists what it found instead).

**One flow.** Tapping Enter in the street is one movement: the street walks up to the door, the owner's door leaves swing open, and the real kitchen dissolves in through the open doorway while its own camera pushes in (a warm glow at the midpoint). The kitchen is fetched (`/api/customer/walk`) and built under the street while the visitor looks at a door (and it stops drawing frames while it waits), so nothing is built during the walk; there is no page load and no second door. Browser Back and the kitchen's arrow both return to the street where it was left. A phone builds the kitchen a moment later; if a kitchen cannot be fetched or is never ready, the old way (a page of its own) is the fallback. The brown room behind the street's doorway is never shown any more.

**Why it was slow and glitchy (measured on the Vercel preview from this machine, and locally):**
1. The street downloaded 15.8 MB of pictures (14.6 MB of textures saved at near-maximum JPEG quality) and the browser asked about every one again on every visit (`max-age=0, must-revalidate` is the default for files in /public). The street was ready after 12 s on a warm network and about 45 s on a cold one, behind a blank screen that said "Warming up the kitchen".
2. Every tap on a customer screen waited for the server to build the next screen (420 ms for Orders and You, 850 ms for a restaurant) and nothing on the screen changed meanwhile, which feels like a freeze.
3. Every page carried the whole English text catalog twice (127 KB in the page data and again in the code); the page data is re-sent on every live refresh.
4. The live connection kept running in hidden tabs and refreshed the page up to four times a second after any change anywhere.
5. The street redrew its shadow map on every frame although the street does not move, and had no way to lighten itself on a weaker machine.
6. Walking from the street into a kitchen was a full page load plus a second 3D scene being built, with a blank cream screen in between.

**What changed:** textures re-saved (14.3 MB to 3.8 MB, `scripts/optimise-street-assets.mjs`); pictures kept by the browser (`/street` a day, `/kitchen` an hour, then shown at once while a fresh copy is checked); a real progress bar for the street; a thin bar and a dimmed screen the instant a link is tapped (`NavProgress`); no English catalog sent to English visitors (127 KB less per page and per refresh); a hidden tab holds no live connection and refreshes at most once a second; shadows redrawn only when the walker has moved a few metres; the street measures its own frame rate and drops to the lighter look by itself (no shadows, no mirror road) when it cannot keep up; small shopfront pictures on the Explore cards (110 KB to 20 KB each); the kitchen built ahead and the one-flow entrance above.
`scripts/perf-street.ts` measures the street (frame times standing, walking and walking in, and the time to the kitchen).
**Still true:** the preview keeps its demo data in each server instance's memory (so it can reset after the instance sleeps) and a page takes a fresh trip to a server each time (about 150 to 400 ms once warm, about a second after a long idle). A shared database for the preview would fix the first; it needs access to the Vercel and Supabase accounts.

## Decisions made on your behalf overnight (change any of them)
| Topic | What I chose | Why |
|---|---|---|
| Street on the live site | The Street tab, banner and page exist on test deployments only (`kitchenEnabled()`), like the 3D kitchens | The live site has no themed restaurants, so the street would be empty there |
| Street on a laptop | Opens in 3D by itself on a roomy laptop; phones get the swipe lane; the choice is remembered; reduced motion, data saver and no WebGL always get the lane | Your rule: animation is a layer, plain is complete |
| Weather | Open-Meteo from our server for fixed Bangalore coordinates, 10-minute cache, a failure is not retried for a minute, falls back to time of day; demo switch (Live, Rain, Sunny, Night) on test deployments | No customer data leaves the app |
| Alerts | Kept on the customer's phone, checked when the app is open; no push messages | Push needs a server-side service; the preview's store is per instance |
| "I'm here" | Opens a full-screen pass that keeps the screen on; it does not tell the restaurant | Telling the restaurant needs a vendor-side change (not touched) |
| Lock-screen pass | A calendar reminder file (its alert shows on the lock screen) and the pass saved as a picture | A real wallet pass needs Apple and Google wallet setup |
| Pay with one tap | "Your usual" and "Order again" reserve one portion and go to the same checkout; pay-at-pickup only when it was earned and used last time | Same rules as the full reserve box |
| No-show message | Says the food may reach a charity only when the restaurant donates leftovers | No false claims |
| Neighbourhood numbers | Shown only with at least 5 other people (so one neighbour's rescues cannot be worked out) | Privacy |
| Voice search | English only (en-IN); Hindi and Kannada later | As you said |

## Performance and polish review (end of Phase 6)
* First-load JavaScript per consumer page (production build): Explore 170 kB, restaurant page 186 kB, walk-in 180 kB, Street 159 kB, order pass 162 kB, passport 147 kB, Alerts 151 kB, Impact 108 kB; the shared base is 103 kB. Three.js is fetched only when a 3D screen opens.
* Every consumer screen was measured at 320, 390 and 1280 px in English, Hindi and Kannada (`scripts/audit-consumer-polish.ts`): no sideways scroll and no touch target under 44 px (one 1 px overflow in Kannada on the sold-out row was found and fixed).
* Accessibility (axe, WCAG A and AA): 186 page checks in 3 languages on phone and laptop, none serious or critical.
* Battery: the 3D street and the walk-in stop drawing when the door is closed or the tab is hidden; the rain and confetti stop with reduced motion; the wake lock is held only while the full-screen pass is open.
* Not done: a real-device frame-rate test on a low-end phone (needs a physical phone); a push channel; real payments.

## Decisions (the owner's answers, 2026-11-29)
| Topic | Decision |
|---|---|
| Phone default | Plain restaurant page first with a big **Walk in** button; the walk-in opens by itself for people who chose it before; plain mode is automatic on weak phones, data saver or reduced motion |
| Tap a dish in the walk-in | **Reserve right there** (sheet: photo, price, stock, quantity, pickup time), existing payment and pass flow |
| "Most ordered" street | **Completed orders in the last 30 days**; all themed shops now (3), cap 10 later |
| Restaurants without a custom look | **No walk-in.** A well-curated, scrollable menu page (not a plain list): in the restaurant's own theme if it has one, otherwise the website's theme |
| Filters | **Deep set**: price range, diet (veg, non-veg, egg, vegan, Jain), allergens to avoid, cuisine, distance, rating, pickup window, discount %, surprise bags, open now, sorting, saved filters |
| Search | Worked out automatically from titles, categories and restaurants (Hindi and Kannada aliases, typo tolerance); **no vendor change** |
| Phone navigation | **Bottom tab bar**: Explore, Street, Orders, Profile |
| Cards with no photo | Tile in the restaurant's colour with the dish name |
| Landing after sign-in | **Explore** (search, moods, nearby) with the Street as a banner |
| Street look | **Weather-synced Bangalore street** (see Phase 4); falls back to the evening lane (string lights, awnings, warm pavement) |
| "Login pass" | Pickup pass on the phone's lock screen / wallet |
| Share orders | Share a deal with a friend as a link that opens the dish |
| "Price override" | Show each dish's next price drop clearly, and let the customer wait and be notified at a price they choose (prices stay set by the vendor) |
| Phase 5 automations | All four: pass near the shop with "I'm here"; reorder and "my usual"; alerts (favourite lists food, price drops); standing wishes and kind no-show handling |
| Voice search | English first; Hindi and Kannada later |
| Pace | **Stop after each phase** for the owner's review, then the next |

## What exists today (checked 2026-11-29)
* Consumer pages: `/c` Discover (filter form on top, grid of cards), `/c/listing/[id]`, `/c/checkout/[holdId]`, `/c/orders`, `/c/impact`, `/c/referrals`, `/c/following`.
* Search today is a substring match on dish title, category and restaurant name (`discover()` in `lib/services.ts`); filters: distance, category, diet, max price, pickup window. No cuisine, rating, allergen, open-now or sort.
* Most cards show a striped placeholder instead of a photo.
* Three restaurants have a custom look and a 3D walk-in (Paris Panini round kitchen, Smash Guys diner, The Pizza Bakery zigzag hall). The walk-in is vendor-only and its cart means "list these items", not "reserve these items".
* Other (about 30 demo) restaurants have no custom look: plain cards only.

## Ground rules for every phase
1. **Consumer only.** Vendor (`/v`, `app/api/vendor`) and NGO (`/n`) behaviour must not change. Shared code (`components/kitchen`, `lib/kitchen-themes.ts`) is extended with a `mode` that defaults to today's vendor behaviour.
2. **Phone first.** Every screen is designed at 375 px and 320 px first, thumb reach, 44 px targets, then laptop.
3. **Two modes always.** An animated walk-in and a plain, fast list ("normal Zomato" feel). The plain mode is complete on its own; animation is a layer.
4. **English, Hindi and Kannada** from the start; text expansion and long names tested.
5. **Design skills first.** Before each phase: read the creative-skills guidance for that kind of screen (ui-ux-pro-max, impeccable shape and craft, frontend-design, apple-design); after each phase: critique, harden, polish and audit passes (guidance only, bundled programs are never run).

## The scan gate (runs after every phase; the phase is not done until all pass)
| # | Check | How |
|---|---|---|
| 1 | Types, lint, 100% of unit tests, translations present in en/hi/kn | `tsc`, `npm run lint`, `npm test` |
| 2 | Production build | `npm run build` |
| 3 | New consumer flow in a real browser, phone (375 and 320) and laptop | a new `scripts/e2e-consumer-<phase>.ts` |
| 4 | Accessibility (axe, WCAG A/AA) in en, hi, kn, phone and laptop | extend `scripts/a11y-*` |
| 5 | **Vendor and NGO untouched**: vendor kitchen flow, registration flow, HTTP and browser suites, security check; plus a guard that fails if a vendor or NGO file changed | `e2e-kitchen-flow`, `e2e-registration`, `test:e2e-http`, `test:e2e-browser`, `security:check`, `scripts/guard-consumer-only.ts` |
| 6 | Leftover English in hi/kn, console errors, sideways scroll, slow loads | `i18n:scan`, `scan:console`, gap/overflow checks |
| 7 | Independent code review of the phase diff (correctness and permission bugs) | review agent, findings fixed and re-tested |
| 8 | Push to the preview and re-check the main flow there in the browser | built-in browser |

## Phases
### Phase 1 — Browse like a modern food app (plain mode, the base)
Search first, filters deep, photos real. Everything else builds on this.
* Home: one search bar (restaurants, dishes, cuisines, with suggestions, recent searches, forgiving of typos), mood chips (Hot now, Sweet, Veg, Under ₹150, Walking distance), "Decide for me".
* Results grouped by restaurant with their live dishes, or as a flat list; open-now and closing-soon badges; "closes in 38 min · 3 left"; next price drop.
* Filters (bottom sheet on phone, side panel on laptop): price range, diet (veg, non-veg, egg, vegan, Jain), allergens to avoid, cuisine, distance, rating, pickup window, discount %, surprise bags, sort (soonest, nearest, cheapest, best rated, most popular). Saved filters.
* Cards: real photo first, a restaurant-colour tile when there is none (never a striped placeholder).
* Needs: dish and cuisine tags worked out automatically from titles and categories (no vendor change), a "most ordered" score from completed orders.

### Phase 2 — The restaurant page, wearing the restaurant's own look
* A consumer page per restaurant using its theme (colours, lettering) with its live dishes and stock, outlet picker, hours, rating, follow.
* Reserve from here (quantity, pickup time) using the existing hold, checkout and pass flow.
* Restaurants with no custom look get no walk-in, but a **curated menu page** (not a plain list): sections by dish type, big photo tiles, sticky category bar, stock and price-drop chips, in the restaurant's own theme if it has one, else the website's theme.

### Phase 3 — Walk in (consumer mode of the existing 3D kitchens)
* Door, then the scroll-driven walk, for the three themed restaurants; dishes come from live listings with live stock; tap a dish to reserve; sold-out dishes are dimmed.
* "Animations off" switch always present; remembered; automatic plain mode when the phone is weak, data saver is on or motion is reduced.
* Budget: first walk-in frame in a few seconds on a mid-range phone; assets loaded only for the restaurant opened.

### Phase 4 — The Walking Street and search-built streets
* **The Street:** one street, shops on both sides, only the most ordered themed shops (all three now, up to 10 later); enter any shop through its door.
* **Search streets:** search "pizza" and the app builds a short street from the matching themed shops (and a plain list of the rest). Only the few shops near the camera are loaded; jump to a shop from search or the map.
* **Weather-synced street (possible, with a fallback):** the street shows Bangalore's real weather and time of day. Day or night comes from sunrise and sunset maths for Bangalore (no service needed). Rain, sun or cloud comes from a free public weather service (Open-Meteo, no key), asked from our server for Bangalore's fixed coordinates only (no customer data leaves the app) and cached for 10 minutes. Rain = falling rain and wet pavement; sun = warm light and shadows; night = lamps and string lights glowing. If the service is down, the street uses time of day only (evening lane look). A small preview-only switch (Live, Rain, Sunny, Night) lets you show every mood in a demo.
* Phone version designed for the thumb: swipe along the street, tap a door; plain list one tap away.

### Phase 5 — Smooth ordering and automations
* One-tap reserve with a saved (simulated) payment, "Reserve my usual", reorder.
* Pickup pass that comes to you: opens near the shop, large code, "I'm here", works offline, lock-screen pass.
* Alerts: favourite restaurant lists food, price drops, standing wishes ("veg under ₹150 within 2 km"), reminders, kind no-show message (food goes to charity).
* Share a deal or a bag; split an order with a friend.
* Voice search in Hindi, Kannada and English.
* Notifications that need a database are built against the demo store and marked as such.

### Phase 6 — Delight and impact
* After pickup: "You saved 2 meals" moment and a share card, rescue passport (a stamp per restaurant), gentle streaks, neighbourhood totals.
* Final polish pass over the whole consumer side; performance and battery review on phone.

## Not in these phases (later, on your word)
Real payments, real SMS or push, the shared database for the preview, anything on the vendor or NGO side.
