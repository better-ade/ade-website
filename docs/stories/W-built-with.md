# W-built-with: the products shipped with ADE, back on the site

Status: **Approved** (owner, 2026-11-30: "Shipped with ADE means the projects from the previous site ... W3.io, Henry
etc", and "put it on the webpage ... main site"). Risk: **low** (static content). Verification: the command in
README.md, "Verification command".

## The idea
The site before commit 2a917d2 had a "Built with ADE" grid: 19 products in `site/_data/built_with.yml` with a
screenshot each in `site/assets/img/built/<slug>.jpg`. Restore them, in the same order and with the same names, URLs and
blurbs (`git show 2a917d2^:site/_data/built_with.yml`, and the images from `2a917d2^`).
- **Home page**: a "Shipped with ADE" section, before the closing call to action, showing the 19 as a grid of cards
  (screenshot and name, each linking to the product's site in a new tab), plus one link to /shipped/. To stay under
  the 500-word cap, the cards on the home page carry no blurbs.
- **/shipped/** (added in W-shipped) shows the 19 products as cards with screenshot, name and blurb, replacing the
  list of ADE's own repos. Those repos stay listed on get-started's "What ships with ADE". Remove
  `site/_data/shipped.yml` if nothing else uses it, and rewrite tests/siteShipped.test.ts to match.
- Use the site's current look (W-enterprise-theme), not the old CSS; reuse the old markup's structure where it fits.

## Acceptance criteria (each named by its test)
1. **built_with_data**: `site/_data/built_with.yml` lists the 19 products, in order, with slug, name, https url and
   blurb, and every slug has its image under `site/assets/img/built/`.
2. **home_built_with**: the home page has a `#shipped` section with 19 cards in the data's order, each an `<a>` to
   the product's URL with `target="_blank"` and `rel="noopener"`, an `<img>` with the product's name as alt text,
   width and height set and `loading="lazy"`, and a link to /shipped/.
3. **shipped_page_cards**: /shipped/ shows the 19 cards with their blurbs, in order.
4. **built_with_one_source**: both are rendered from `site.data.built_with`.
5. home_word_count (540 or fewer, see Changes), the pinned-line tests, sitePages, and the theme layout and visual tests (no
   sideways scroll at 375px) still pass.

## Out of scope
- New products, new screenshots, or changes to names or blurbs.

## Changes (owner, 2026-11-30)
- **Scope.** No separate home section. The existing "Used on real work" section becomes the grid: kicker kept, h2 "Shipped
  with ADE.", the intro "In production, built by the people who build ADE: ardata's client projects, CAIDen's agents and
  ardata academy's AI training." (same three links, so no fact or link is dropped, W-less-text), the 19 cards, then a link
  to /shipped/. Its id is now `#shipped` (was `#built-with`); tests and the CSS comment updated.
- **Word cap.** home_word_count goes from 500 to 540 to fit the 19 visible product names. Nothing was trimmed.
- **Exemptions.** The product cards (the home grid and /shipped/) are skipped by two checks that are about how the site
  describes ADE itself: sitePages "GitHub links go only to better-ade or BMAD" (zipfs lives at a personal account) and
  siteTruth "in the cloud is named only in a Later line" (DeltaVault's blurb). Names, URLs and blurbs stay unchanged.
- **/shipped/ cap.** Stays at 450 words (was 250 for the old repo list).
