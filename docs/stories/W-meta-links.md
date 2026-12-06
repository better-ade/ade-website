# W-meta-links: the home page links to Get started and Shipped; the share and browser-bar tags match the page

risk: low (two meta tags and two footer links; no new claims)
Status: **Approved** by the owner (2026-12-06): "please pick them all up", on the coordinator's list holding these
three flags from the W-version-c gate.
Verification: the repo's verification command (README.md).

## Story
Since W-version-c the home page's own footer no longer links to Get started or Shipped; `og:image:alt` still names the
old tagline ("self-improving agentic AI for engineering leaders"), not what `og.png` shows; and the light theme's
browser bar is `#ffffff` on the home page's `#F7F6F2` (the other pages are white, so they keep it).

## Design
`site/_includes/head.html:15,17`
```diff
-<meta property="og:image:alt" content="ADE: self-improving agentic AI for engineering leaders. Verified, not vibed.">
+<meta property="og:image:alt" content="ADE: Verified, not vibed. Your AI delivery team. Done means tested.">
-<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
+<meta name="theme-color" content="{% if page.body_class contains 'vc' %}#F7F6F2{% else %}#ffffff{% endif %}" media="(prefers-color-scheme: light)">
```
`site/_layouts/home.html:47,49` (the footer)
```diff
-...<a href="#channels" class="nl">Channels</a></nav>
+...<a href="#channels" class="nl">Channels</a><a href="{{ '/shipped/' | relative_url }}" class="nl">Shipped with ADE</a></nav>
-<nav aria-label="Start"><strong>Start</strong><a href="#top" class="nl">Install</a>...
+<nav aria-label="Start"><strong>Start</strong><a href="{{ '/get-started/' | relative_url }}" class="nl">Get started</a><a href="#top" class="nl">Install</a>...
```
The header menu stays as the mockup has it.

## Acceptance criteria
1. **home_footer_links** (tests/siteMetaLinks.test.ts): the built home page's footer links to `/get-started/` and `/shipped/`.
2. **og_alt_matches_image** (tests/siteMetaLinks.test.ts): `og:image:alt` is the text `og.png` shows, and no built page says "engineering leaders"
   in it.
3. **each theme-color is the page background of its theme** (tests/siteTheme.test.ts, changed): the home page's light
   `theme-color` is `--vc-bg` (`#F7F6F2`), Get started's is `--bg` (`#ffffff`); both dark ones are `#0c0c0d`.
4. The verification command passes.

## Out of scope
A new `og.png`; the header menu; other pages.
