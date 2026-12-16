# W-fde: the hero and the page title name forward deployed engineers

Status: **Approved** (owner, 2026-12-16: "I was thinking of adding Forward Deployed Engineers on the website messaging",
then "pick A" from the options page: the hero and the page title). Risk: **low**

The site speaks to product engineers (owner, 2026-12-10). Forward deployed engineers work inside several customers'
environments, which is what ADE's one hub per customer serves; docs/messaging.md already has their audience message.

## What changes

| Where | Now | After |
|---|---|---|
| Page title and og:title (`site/index.html:4`) | AI-native delivery environment for product engineers | AI-native delivery environment for product and forward deployed engineers |
| Hero sub-line and meta description (`site/index.html:5,13`) | Self-improving AI delivery for product engineers, in a computer you control. … | Self-improving AI delivery for product and forward deployed engineers, in a computer you control. … |
| Site description (`site/_config.yml:5-8`) | For product engineers who want AI to ship real work, … | For product and forward deployed engineers who want AI to ship real work, … |
| The words' source (`docs/messaging.md:39-41,99,105,108,114`) | product engineers; 401 words | product and forward deployed engineers; 404 words |
| The home page's word cap (`tests/siteLessText.test.ts`) | 401 | 404 (the sub-line's three new words) |

## Acceptance criteria

1. The hero's sub-line, the meta description and docs/messaging.md's Sub-line say "Self-improving AI delivery for
   product and forward deployed engineers, in a computer you control. Done only when the tests pass."
   (tests/siteLogos.test.ts, logos_tagline)
2. The page title, og:title and docs/messaging.md's Page title say "ADE: AI-native delivery environment for product
   and forward deployed engineers". (tests/siteLogos.test.ts, logos_tagline)
3. The home page's visible text is 404 words or fewer. (tests/siteLessText.test.ts, home_word_count)
4. The verification command passes.

## Out of scope
A page for FDEs (option C) and the How it works line (option B): not picked.
