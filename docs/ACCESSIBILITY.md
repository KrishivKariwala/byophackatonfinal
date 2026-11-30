# Accessibility (issue #23)

What was measured, what was fixed, and what still needs a person.

## Automated, run on every change

| Check | How | Result |
|---|---|---|
| axe-core (WCAG 2.0/2.1 A and AA, includes colour contrast) on every screen, three languages, every kind of visitor | `npm run build && npx tsx scripts/a11y-audit.ts` → `test-results/a11y-audit.json` | no serious or critical violations |
| axe on **every dropdown while it is open**, and each dropdown driven from the keyboard | `npx tsx scripts/e2e-a11y-menus.ts` → `test-results/a11y-menus.json` | see the file (all pass) |
| Colour contrast of the brand pairs, from the real palette and the WCAG formula, plus a scan of every class string in the source | `npx vitest run tests/contrast.test.ts` | all text pairs ≥ 4.5:1 |

### Contrast (WCAG formula, tokens from `tailwind.config.ts`)

| Text on background | Ratio | Use |
|---|---|---|
| tomato on white / canvas / cream | 5.9 / 5.4 / 5.3 | body text, links, buttons |
| white on tomato | 5.9 | primary buttons |
| cream on tomato | 5.3 | panels |
| burgundy on white / cream / peach | 11.6 / 10.3 / 8.4 | headings, chips |
| peach on burgundy | 8.4 | panels |
| muted on white / cream / peach | 7.8 / 6.9 / 5.6 | secondary text |
| veg green on white / cream | 5.4 / 4.8 | diet mark and text |
| **tomato on peach** | **4.3** | large text only (3:1) |
| **peach on tomato** | **4.3** | large display text only (3:1) |

The two 4.3 pairs are below 4.5:1, so they are allowed only for large text; the test fails the build if a new small-text pairing below AA appears. The test file lists every pair.

## What was wrong and is fixed

The header menus and every "More" menu (`components/Popover.tsx`) had a click and Escape, nothing else: focus stayed on the button, the arrow keys did nothing, Escape did not return focus, Tab left the menu open, a menu's items sat inside a list (invalid for `role="menu"`), and the notification and account pop-ups were labelled as menus though they hold text and buttons. Now:

- **Menu** (the top menu, language, and every "More"/"Take action" menu): the button has `aria-haspopup="menu"` and `aria-expanded`; Enter, Space or ArrowDown opens it with the first item focused (ArrowUp: the last); ArrowDown / ArrowUp / Home / End move between items; Escape closes it and returns focus to the button; Tab closes it and returns focus to the button; a click outside closes it. The lists inside are layout only (`role="none"`), so a screen reader hears a menu of items.
- **Panel** (notifications, account): a named dialog (`aria-haspopup="dialog"`); Tab walks through its content, Escape or leaving it from either end closes it and returns focus.

## Not done, and why

- **Lighthouse**: not run. It is not installed in this project and installing it needs a download. To run it: `npx lighthouse http://localhost:3000/c --only-categories=accessibility` (it will ask to install).
- **Screen reader (VoiceOver)**: cannot be done by a script; it needs a person. A 10-minute pass: turn on VoiceOver (Cmd+F5), then on the landing page, sign-in, Explore, Live listings, a dish page, checkout, the pickup pass and each header menu, check that (1) every control is announced with a name and role, (2) a menu says "collapsed/expanded" and, once open, how many items it has, (3) the code and error messages on sign-in are read when they appear, (4) nothing is announced twice. The accessibility tree these checks rely on (names, roles, states) is what `scripts/e2e-a11y-menus.ts` verifies.
