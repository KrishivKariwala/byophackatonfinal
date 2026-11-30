# Where things are

## On the Desktop
```
Desktop/
  save-a-plate 2/        this project
  Screenshots/           every new screenshot and screen recording lands here (macOS setting)
    Screen Recordings/   the recordings made so far
  Projects/
    MESA BYOB/           the earlier school project
    Krishiv/             an empty folder that was on the Desktop
```
New screenshots and recordings are saved to `Desktop/Screenshots` automatically. To change that: press Cmd+Shift+5, choose Options, then "Save to".

## Inside this project
```
app/ components/ lib/ public/ scripts/ tests/ tests-db/ supabase/   the app (do not rename: the tools expect these names)
docs/                    notes, PRD, issues, screenshots
  reference/             bundle docs, font manifest, mood board
  translations/          TRANSLATION_REVIEW.md (made by `npx tsx scripts/translation-review.ts`)
media/brag-video/        the launch video, its plan and its working files (not in git)
creative-skills/         design skill pack (not in git)
  skills/
    1 Web and App UI Design      apple-design, design-taste-frontend, frontend-design, impeccable, ui-styling, ui-ux-pro-max
    2 Brand and Design Systems   brand, design, design-system, theme-factory
    3 Marketing and Ads          ad-creative, banner-design, mktg-psychology
    4 Slides and Presentations   frontend-slides, ui-ux-slides
    5 Video and Motion           hyperframes, remotion-best-practices
    6 Posters and Art            canvas-design
data/                    the demo database and uploads (made while the app runs, not in git)
test-results/            reports written by the check scripts (not in git)
README.md START_HERE.txt launch.sh and the config files stay at the top because the tools look for them there.
```
Folders that start with a dot (`.claude`, `.agents`, `.adal` and so on) belong to coding tools; they are hidden in Finder and were left alone on purpose.

## What moved on 2026-11-28 (to undo, move it back)
| Was | Is now |
|---|---|
| Desktop/Screenshot ….png | Desktop/Screenshots/ |
| Desktop/Screen Recording ….mov | Desktop/Screenshots/Screen Recordings/ |
| Desktop/MESA BYOB | Desktop/Projects/MESA BYOB |
| Desktop/Krishiv | Desktop/Projects/Krishiv |
| Desktop/sap-perfold (empty build-cache folders only) | Trash |
| creative-skills/skills/<skill> | creative-skills/skills/<topic folder>/<skill> |
| reference/ | docs/reference/ |
| TRANSLATION_REVIEW.md | docs/translations/TRANSLATION_REVIEW.md |
| brag-output/ | media/brag-video/ |
