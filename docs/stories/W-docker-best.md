# W-docker-best: the site says ADE works best with Docker

risk: low (one hero line and one requirements line; the claim is held to ade-brain's bin/doctor)
Status: **Approved** by the owner's own words (2026-12-08): "add on the website: Works best with Docker", then
"its factual right?" (yes, as long as it never reads as required).
Verification: the repo's verification command (README.md).

## Why it is true
ade-brain's `bin/doctor` (story V4): Docker is "recommended, never needed, so WARN at worst"; agents use it for
isolated local tests, and it runs ADE Computers on your own machine.

## Change
- Home, the hero's ticks: a fourth, `Works best with Docker`, with Docker's mark before the name (the owner, 2026-12-08:
  "docker logo please"), from SVG Logos (CC0) like the other marks. The home page's word cap goes from 1,000 to 1,005.
- Get started, "What you need": `**Docker**, recommended, not required: agents run your projects' tests in it.` (It does
  not name the ADE Computer: that page's first item naming it is the one describing it.)

## Acceptance criteria (tests/siteDocker.test.ts)
1. **the hero says it**: the home page's ticks include `Works best with Docker`.
2. **get started says it is not required**: "What you need" has a Docker line with `recommended, not required`.
3. **the tick shows Docker's mark**: `logo logo-docker`, hidden from screen readers, before the name; tests/siteLogos.test.ts
   counts 9 marks and lists docker.svg with its source and trademark line.
4. **it stays true**: ade-brain's `bin/doctor` still calls Docker recommended and never fails on it (no `line FAIL
   docker`).
