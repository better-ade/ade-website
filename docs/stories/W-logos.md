# W-logos: the hero says self-improving; models and channels show their logos

risk: low (copy, markup and styles; no script; the claim is already on the page)
Status: **Asked for** by the owner (2026-12-06): "your self-improving AI delivery team, in a computer you control.
Done only when the tests pass."; "Works with frontier models: Anthropic, DeepSeek and Google. - use logos"; "use
actual logos https://ade.ardata.tech/#channels". The coordinator's default: a capital "Your" at the sentence start.
Verification: the repo's verification command (README.md).

## Story
The hero's sub-line and the page description become "Your self-improving AI delivery team, in a computer you control.
Done only when the tests pass." ("Self-improving" is already on the page, backed by the hub's `bin/learn`.) The models
line and the five channel cards show each maker's real logo; the visible words do not change.

## Design
- `site/_includes/logos/<name>.svg`: the marks of Anthropic, DeepSeek, Google, Telegram, Slack, Discord and Microsoft
  Teams, from SVG Logos (github.com/gilbarbara/logos, CC0), each with a first line naming its source and that the mark
  is its owner's trademark. Titles dropped, `aria-hidden="true"`, attributes only (the CSP blocks inline styles).
  Anthropic's black mark takes the text colour, so it shows in the dark theme. Terminal has no brand: a drawn terminal.
- `site/index.html`: the new sub-line and description; each model is `<span class="vc-model">` with its logo before
  its name; each channel card has its logo above its name.
- `site/assets/css/site.css`: 14px logos in the models line, 28px in the cards.
- `docs/messaging.md`: the sub-line, and that the line and the cards show logos.

## Acceptance criteria (tests/siteLogos.test.ts)
1. **logos_tagline**: the hero's sub-line, the page description and docs/messaging.md say the new sub-line.
2. **logos_models**: Anthropic, DeepSeek and Google each have their logo first, hidden from screen readers, with no
   space before the name; Anthropic's mark uses `currentColor`.
3. **logos_channels**: Telegram, Terminal, Slack, Discord and Teams each show their logo above the name.
4. **logos_safe**: the marks hold no script, link, image, inline style or handler; ids are unique on the page; each
   brand's file names its source and the trademark.
5. The existing models line test (fit_models) still reads "Works with frontier models: Anthropic, DeepSeek and Google."
6. The verification command passes.

## Cost the owner should know
CC0 covers the drawings, not the trademarks. Showing a maker's logo to say "works with" is common, but Google and
Microsoft have logo rules of their own (Microsoft asks for permission for its logos). Removing a mark is one line.

## Out of scope
og.png and its alt text (no source file); the "Works with" marquee lower on the page; docs/design/version-c.dc.html.
