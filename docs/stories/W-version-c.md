# W-version-c: the Version C home page goes live

Status: **Approved** (owner, 2026-12-06: "apply … and deploy"; "1 - yes go ahead. 2 - use what the mock has";
"add an ai agent animation or mascot on the website … use the logo somehow").
Risk: **medium**. It replaces the public home page's words, layout, CSS and tests, with no secret, sign-in, data or
money involved. That is more than the low of earlier W stories.
Verification: the repo's verification command (README.md, "Verification command").

## The design
`docs/design/version-c.dc.html` is the approved mockup, after the 2026-12-06 review fixes. It is a design-canvas page:
- `{{name}}` holes and the `DCLogic` script at its end are the canvas's own wiring. They are not site code.
- `#preview-mail` marks the "Ask for an early preview" links.
- Images are `/_blob/<id>`:

| Blob | Site file |
|---|---|
| `33f82602…` | the ADE logo, `site/assets/img/logo.svg` |
| `8c86421f…` | the partner badge, `site/assets/img/partner-badge.png` (600×190, added) |
| `fce76ae4…` | the ADE terminal app, `site/assets/img/ade-terminal.webp` (1440×900; the repo's own former `hero.webp`, restored from `99bb85d^`) |

The audience is small dev team firms: agencies and dev shops doing client work.

## What changes
The home page (`site/index.html`) becomes the mockup's sections, in its order:
Announcement, Header, Hero (with the partner badge and the ADE agent mascot), Live ADE Computer, Works with, Numbers,
Inside ADE (the diagram), Act 1, Act 2, Act 3, Apps, Channels, Security and governance, What it takes, Close, Footer.

The words are the mockup's, with `docs/messaging.md` updated to them first, because it is the source of truth for
every word. Today's sections go: the hero drawing, problem, how-it-works, trust, storage, persona, the six scenario
scenes, computer and shipped, with their includes, CSS and tests. Get started, the paper and the redirects stay as
they are, except for a link to a removed anchor.

The site's rules still hold, and where the mockup differs, the site wins:
- **CSP:** no inline `style` attribute, inline script or event handler. All styling goes in `site/assets/css/site.css`;
  the mockup's interactions go in `site/assets/js/site.js`. These are the copy buttons, the persona picker, the
  marquee's pause and the live region.
- **Early preview:** the button keeps today's mechanism, a `data-preview-mail` link that falls back to the issue form.
  The address is in no page.
- **Coming:** anything not merged carries the site's **Coming** label (`.coming`, siteTruth's `NOT_MERGED`). The
  mockup's "Soon" becomes "Coming", so the site uses one word.
- **Themes:** both themes. The mockup is light; dark is drawn from the site's existing dark tokens.
- **Links:** GitHub links go only to public better-ade repos in `_data/repos.yml`.
- **Pricing:** no pricing words. "Free during the preview." passes the regex.

## Acceptance criteria (each named by its test, in a new `tests/siteVersionC.test.ts` unless stated)
1. **vc_sections**: the home page has the mockup's sections in its order, one `h1`, and each section heading's text
   exactly as in the mockup ("Soon" read as "Coming").
2. **vc_messaging**: every home page heading is in `docs/messaging.md`.
3. **vc_csp**: siteCsp passes unchanged, with no inline style, script or handler and the policy as it is.
4. **vc_preview**: every "Ask for an early preview" is a `data-preview-mail` link with the issue-form fallback.
   sitePreview passes, updated only for the new number of buttons.
5. **vc_truth**: siteTruth passes. Every `ade` command and output line named is real, and every unmerged item is
   labelled Coming (`NOT_MERGED` updated: multi-hub `ade web` (M4), the agent's browser on the desktop (V6), ADE
   Computer in the cloud).
6. **vc_images**: the partner badge and the terminal screenshot are local files with `width`, `height` and the
   mockup's alt text. The badge's alt is "Certified Services Partner, Claude Partner Network".
7. **vc_mascot**: the ADE agent mascot sits on the hero's ADE Computer window, as in the mockup. It is inline SVG drawn
   from the logo: the hexagon, its three corner nodes and the `>_` prompt as the mouth, with eyes. CSS keyframes make
   it float, blink, pulse its nodes in turn and blink the cursor. Its speech bubble cycles Planning…, Building… and
   Tests passed ✓. It is `aria-hidden`, has no script, and is hidden under 640px. The lead agent in the Inside ADE
   diagram has the same eyes.
8. **vc_motion** (browser): every animation is CSS. Under `prefers-reduced-motion: reduce` nothing moves and each
   animated element shows its last frame. The mascot's bubble shows "Tests passed ✓".
9. **vc_layout** (browser, Chromium and WebKit): at 1280 and 390 wide, in light and dark, nothing overflows
   sideways, no text is under 13px and text contrast is at least 4.5:1.
10. **vc_retired**: the old hero drawing, persona and scenario includes, their CSS and their tests are gone. sitePages
    passes, so every link and `#anchor` resolves and nothing links to a removed anchor.

## Out of scope
- Get started and paper copy.
- New pages.
- The ade-computer repo.
- Video.
- The deploy itself, which happens when the pull request merges (`pages.yml`).
