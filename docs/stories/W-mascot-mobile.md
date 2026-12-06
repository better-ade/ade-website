# W-mascot-mobile: the mascot shows on phones

Status: **Approved** (owner, 2026-12-06, on the live site: "Mascot isnmr showing up on mobile site").
Risk: **medium**. Public home page CSS and tests. No secret, sign-in, data or money.
Verification: the repo's verification command (README.md, "Verification command").

## Today
`site/assets/css/site.css` hides the hero's mascot at 640 px and below (`.mascot{display:none !important}`), and the
hero's stacked row gap shrinks to 48 px. Phones never see it.

## The change
At 640 px and below the mascot stays where the design puts it, above the window's top-right corner with its speech
bubble, drawn smaller (100 × 107 px instead of 150 × 160). The stacked hero's row gap becomes 112 px so it has room
under the hero text. Nothing else in the hero moves.

## Acceptance criteria (each named by its test)
1. **vc_mascot_place**: in chromium and webkit at 1280, 1060, 900, 600, 400 and 360 px the mascot is shown, covers
   nothing in the hero (text, window, cards, toast) and is not cut off.
2. **vc_mascot**: the CSS no longer hides the mascot at 640 px; at 640 px and below it draws at 100 × 107 px, 104 px
   above the window column, and the stacked row gap is 112 px.

`fit_no_hscroll` keeps passing (no sideways scroll from 360 to 1440 px, light and dark).

## Out of scope
The mascot's look, animation and words; its dark-mode outline; anything outside the hero.

## Verification
Reviewer, 2026-12-06, on 6863672: `npm ci`, `bundle install`, `scripts/fetch-installers.sh site`, `bundle exec jekyll build -s site -d _site --strict_front_matter`, `npm test` -> "Test Files 19 passed (19)", "Tests 215 passed (215)", exit 0. vc_mascot_place passes in chromium and webkit; vc_mascot passes. Extra check (not in the suite): chromium and webkit at 640, 600, 400 and 360 px, light and dark, reduced motion and not: the mascot's bubble and body overlap nothing in the hero, are not cut off at the top or sides, and the page does not scroll sideways. Screenshot: /private/tmp/claude-504/s/658063329555/scratchpad/shots/mascot400.png.
