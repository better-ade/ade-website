# W-shots-vscodium: the ADE Computer pictures show VSCodium and Chromium

risk: low (replaces two pictures with new ones of the same name, size and subject; no new public text)
Status: **Approved** by the owner's own words (2026-12-16): "should we update the screenshots?", then, to retaking
both on 0.1.9 and opening a website PR, "ok please do before we submit to PH".
Verification: the repo's verification command (README.md).

## Story
As the owner, I want the home page's ADE Computer pictures to show what 0.1.9 ships, VSCodium and Chromium, because
the hero still shows VS Code and the clinic-web window still shows Google Chrome, and Product Hunt visitors arrive
on Wed 16 Dec.

## Design
Retake both on `ghcr.io/better-ade/computer:0.1.9`, in throwaway containers, with the same made-up projects and the
same layout:

- `site/assets/img/computer-work.webp` (1440x900, the hero): VSCodium on `shop-api/src/refund.js`, the ADE terminal
  (v0.41.0) in front, where `npm test --silent` reports 4 tests passed and none failed.
- `site/assets/img/computer-clinic-web.webp` (1080x675, hostname `clinic-web`): Chromium on the clinic's "Book a
  visit" page, and a terminal where `npm test` reports 3 tests passed and none failed.

The names, sizes and alt texts stay, so `site/index.html` does not change.

## Acceptance criteria
1. **the hero shows VSCodium** (evidence: the picture, in the PR): the editor in the hero is VSCodium; the alt text
   still describes it. siteVersionC "real pictures of ADE Computers" holds the name, size, format and weight.
2. **the clinic window shows Chromium** (evidence: the picture, in the PR): the browser is Chromium; the same test
   holds the file.
3. The verification command passes.

## Out of scope
The shop-api and billing-api pictures (they show no browser or editor); Product Hunt's gallery (updated by hand
from the same file).
