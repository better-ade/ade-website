# W-version-c-fit: the home page fits, links the paper, and names its models

Status: **Approved** (owner, 2026-12-06, on the live page after W-version-c: "the paper link disappeared"; "let's fit
this properly - no scrolls" (the Inside ADE diagram); "let's remove this Certified Services Partner, Claude Partner
Network / Through AR Data Intelligence Solutions Inc."; "also add a Works with Frontier Models: Anthropic, Deepseek
etc.."; "on the website").
Risk: **medium**. Public home page words, layout, CSS and tests. No secret, sign-in, data or money.
Verification: the repo's verification command (README.md, "Verification command").

## What changes
1. **Paper link.** The home menu gets "Paper" (to `/paper/`) between Channels and GitHub. The home footer's Trust
   column gets "The technical paper" (to `/paper/`).
2. **No partner badge.** The hero's badge and "Through AR Data Intelligence Solutions Inc." go. The home footer's badge
   and its "A Certified Services Partner in the Claude Partner Network…" sentence go. `partner-badge.png` goes if
   nothing else uses it. The other pages' footer sentence "From the Engineering Practices at AR Data Intelligence
   Solutions Inc." stays (test `from_ardata`).
3. **Frontier models.** Where the badge was, the hero says **"Works with frontier models: Anthropic, DeepSeek and
   Google."** Only providers ADE supports in merged work (Claude, DeepSeek, Gemini: the site already lists them).
4. **The diagram fits.** The Inside ADE diagram never scrolls sideways.
   - Wide screens: it scales to the figure's width (no `min-width`). The method box's right edge is inside the figure.
   - Below the width where its smallest text would render under 11 px, a stacked version shows instead: the same
     boxes and words, top to bottom (You → Channels → your lead agent with its Brain → Skills, Capabilities,
     Tasks → "Done, with proof" back to You; delivery to the Customer). Plain HTML and CSS is fine. Only one version
     is visible, and exposed to screen readers, at a time.
   - Both versions follow light and dark.
5. The words change in `docs/messaging.md` first. `docs/design/version-c.dc.html` gets items 1 to 3 and the wide
   diagram's fit, and still holds no preview email address.
6. **Self-improving.** In the numbers row, "0 keys typed into a chat" gives way to a word in the number's place:
   **Self-improving** "learns from your corrections, with your OK" (owner's review, 2026-12-06, relayed by the
   coordinator; true of merged ade-brain: `bin/learn` keeps rules from the person's corrections, each loaded only once
   they confirm it). The other four stay. The word fits cleanly, smaller than the numbers only as much as needed, with
   no overflow or sideways scroll at 1280, 900, 400 and 360 px. `docs/messaging.md` and the design file change with it.

## Acceptance criteria (each named by its test)
1. **fit_paper**: the home menu is Product, How it works, Apps, Security, Channels, Paper, GitHub, Ask for a preview;
   Paper and the footer's "The technical paper" link to `/paper/`.
2. **fit_no_partner**: the built home page has no "Partner Network", "Certified Services Partner" or
   `partner-badge.png`; `from_ardata` still passes on the other pages.
3. **fit_models**: the hero holds exactly "Works with frontier models: Anthropic, DeepSeek and Google.", and
   `docs/messaging.md` has the same words.
4. **fit_dia_wide**: in chromium and webkit at 1280 and 1440 px, the diagram's figure has no sideways scroll, the
   whole SVG is inside the figure, and its smallest text renders at 11 px or more.
5. **fit_dia_narrow**: at 360, 400, 600 and 900 px, only the stacked version is visible, nothing in it scrolls
   sideways, its text renders at 12 px or more, and it holds every box title of the wide version.
6. **fit_no_hscroll**: at 360, 400, 600, 900, 1024, 1280 and 1440 px, the home page has no sideways scroll
   (`scrollWidth` ≤ the viewport), in light and dark.
7. **fit_design**: the design file links `/paper/`, has no "Partner Network", has the models sentence and no
   `min-width: 1120px` on the diagram; no `mailto`, `preview@` or email address in it.
8. **fit_numbers**: the numbers row is exactly "30+ projects delivered with ADE", "13 personas, ready to use", "3 AI
   providers, chosen per role", "3 trackers: ClickUp, Jira, Linear", "Self-improving learns from your corrections,
   with your OK", as in `docs/messaging.md` and the design file, and ade-brain's `bin/learn` says it; in chromium and
   webkit at 1280, 900, 400 and 360 px nothing in the row overflows and "Self-improving" stays on one line.

The existing tests keep passing, changed only where this story changes what they check (the menu list, the badge alt,
the numbers list).

## Out of scope
The mascot's dark-mode outline, `og:image:alt`, `theme-color`, and the Get started and Shipped links.

## Verification
Reviewer, 2026-12-06, on 73a8041: `npm ci`, `bundle install`, `scripts/fetch-installers.sh site`, `bundle exec jekyll build -s site -d _site --strict_front_matter`, `npm test` -> "Test Files 19 passed (19)", "Tests 215 passed (215)", exit 0. Numbers row screenshots at 1280 and 400 show four counts plus Self-improving, no overflow.
Reviewer, 2026-12-06, re-gate on e6e8e44 (text-wrap: balance on .vc-num span): same command -> "Test Files 19 passed (19)", "Tests 215 passed (215)", exit 0. Screenshots retaken: "OK" no longer alone on a line at 1280; 400 unchanged, no overflow.
