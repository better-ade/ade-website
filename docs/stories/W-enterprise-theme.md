# W-enterprise-theme: a calm, enterprise-grade look, and a home page for buyers

risk: medium (the whole site's stylesheet and the home page's words; no script, no new origin, no secret)
Status: the look is **Approved** by the owner's own words (2026-11-29): "re-theme the entire site and make it more
professional and enterprise grade", with the direction "Calm enterprise" and the scope "Look and copy" picked. The new
home page copy is **awaiting the owner's approval** (public text needs it); nothing is pushed or published before it.
Verification: the repo's verification command (README.md).

## Story
As the owner, I want the site to look calm and enterprise grade, and the home page to speak to a buyer (the problem,
how ADE works, why it can be trusted), so that a team lead or CTO who lands on it takes ADE seriously. "Enterprise
grade" means the look and the clarity. It does not mean social proof: no customers, logos, numbers, testimonials,
certifications or compliance claims that are not true today.

## Design
**Direction.** Light first, with the dark theme kept. Warm neutral greys and one restrained brand colour, the logo's
orange. No glows, no gradient text, no decorative gradients. Flat, framed figures, generous whitespace, and tight,
confident type. In the vein of Linear, Stripe and Vercel's docs, without copying any of them.

**Palette tokens** (`site/assets/css/site.css`; the names stay, because tests and the drawings bind them):

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` / `--bg-2` | `#ffffff` / `#f7f7f5` | `#0c0c0d` / `#111112` | page, tinted sections |
| `--panel` / `--panel-2` | `#ffffff` / `#f3f3f1` | `#161617` / `#1c1c1e` | cards, insets |
| `--text` | `#111111` (logo near-black) | `#f4f3ee` (logo cream) | headings, body |
| `--text-2` / `--text-3` | `#4a4a46` / `#64635e` | `#b1b0aa` / `#97968f` | secondary, captions |
| `--orange` (brand) | `#c2410c` | `#ff7a45` | the one accent: kicker, links, the primary button |
| `--accent-text` | `#b93c0b` | `#ff8a5c` | accent words on a surface |
| `--violet` | `#475569` | `#a3adbb` | now a neutral slate, the drawings' second ink (name kept) |
| `--btn-bg` / `--btn-ink` | `#c2410c` / `#ffffff` | `#ff7a45` / `#111111` | the primary button |

`--grad*` and `--glow*` are gone. `--term-bg` stays defined once (dark in both themes). The radius drops from 16 to
10px.

**Type scale.** Inter for words, JetBrains Mono for code, as loaded today (no new origin). Hero h1 48 to 56px, section
h2 28 to 40px, letter-spacing -0.02em on headings; body 16px/1.65; kicker 12px uppercase in the brand colour.

**Components.** Flat cards with a 1px border and no coloured shadow. Figures framed by a 1px border on a white plate.
Kicker with no dot. Solid buttons: brand primary, outlined secondary. Focus is a 2px brand outline. The header is a
solid bar with no blur. The hero drawing and the scenario scenes lose their glows, drop shadows and gradient fills.

**Home page, in buyer order** (sections alternate plain and tinted): the hero; **The problem** (new); How it works;
**Trust** (new: verification, security, open source under MIT, runs on machines you control); Secure storage (the
security detail, kept); A day with ADE; The brain; Scenarios; One ADE Computer per engagement; Used on real work. The
hero gains one sub-line under the headline. The copy is in `docs/messaging.md`, "Home page for buyers".

## Acceptance criteria
1. **no gradient text or glows** (tests/siteTheme.test.ts): the stylesheet has no text clipped to a background, no
   transparent text fill, no blur or drop-shadow filter, no backdrop blur, no radial gradient, no gradient of two
   different colours, and no `--grad` or `--glow` token; the built home page has no radial gradient and no SVG filter.
2. **one brand colour** (tests/siteTheme.test.ts): no violet or purple hex is left in the stylesheet outside the
   agents' role colours, and `--violet` is a neutral.
3. **contrast AA in light and dark** (tests/siteThemeContrast.test.ts): each text token is at least 4.5 to 1 on each
   surface token in both themes, and the button ink on the button; the two dark blocks are the same.
4. **the home page is in buyer order** (tests/siteTheme.test.ts, tests/siteStorage.test.ts): the sections above, in
   that order, alternating plain and tinted; Secure storage follows Trust.
5. **the home page has the trust section** (tests/siteTheme.test.ts): `#trust` has four points (verification,
   security, open source, runs locally); the open source point names only repos whose LICENSE on main is MIT; the
   copy is in `docs/messaging.md`.
6. **the hero says what ADE does in one line** (tests/siteHero.test.ts): exactly one `p.hero-sub` under the headline.
7. **no horizontal scroll at 375px** (tests/siteThemeLayout.test.ts): the home page, Get started and the paper, light
   and dark, at 375 and 1440px wide, are no wider than the window.
8. The verification command passes.

## Out of scope
Get started's and the paper's words (they get the new look only); new pages; self-hosting the fonts; the logo; any
claim not already true on main.
