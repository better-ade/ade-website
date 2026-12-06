# W-one-menu: every page has the home page's menu

risk: low (one shared include, two style lines; no new claims)
Status: **Asked for** by the owner (2026-12-06): "the navbar here is different from the home page
https://ade.ardata.tech/paper/". The coordinator's default: the home page's menu everywhere.
Verification: the repo's verification command (README.md).

## Story
Since W-version-c the home page has its own menu (Product, How it works, Apps, Security, Channels, Paper, GitHub, Ask
for a preview) and every other page keeps the old one (How it works, Paper, Projects, Shipped, GitHub, Get started).
One menu, the home page's, on every page.

## Design
- `site/_includes/header.html`: the home page's header. Off the home page the section links go to `/#computer` and
  so on, and the brand to `/`; on the paper's page Paper has `aria-current="page"`. The header carries the `vc`
  class, so the Version C styles apply on a page whose body is not `vc`.
- `site/_layouts/home.html`: includes `header.html` in place of its own copy.
- `site/assets/css/site.css`: the current page's link is underlined; the menu has `body.vc`'s type, so it matches
  on every page; print hides `.vc-header`.
- Projects, Shipped and Get started leave the menu; the footer still links to them.

## Acceptance criteria
1. **one_menu** (tests/siteOneMenu.test.ts): every built page has one `header.vc-header` with the home page's menu,
   and no old header or menu button.
2. **one_menu** (same file): off the home page, the brand goes to `/` and the section links to the home page's
   sections, which exist.
3. **one_menu** (same file): the paper's page marks Paper as current; no other page marks anything.
4. **one_menu** (same file): the style sheet underlines the current page, gives the menu `body.vc`'s type and hides
   it in print.
5. Changed to match: sitePages (the menu on every shared page), sitePaper (Paper is the sixth item on every page),
   siteShipped (the footer, not the menu, links to /shipped/).
6. The verification command passes.

## Out of scope
The footer (the home page keeps its own; the other pages keep `footer.html`); the old header's styles, left unused.
