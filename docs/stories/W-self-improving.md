# W-self-improving: the home page says ADE is self-improving agentic AI for software engineers

risk: low (copy on the public site; no secret, sign-in, data or money)
Status: **Approved** (owner, 2026-11-30: "Can we change the ade website to say ade is a self-improving agentic ai for
software engineers?", then "Headline + proof line").

## Story
As a software engineer landing on the home page, I want the first line to say what ADE is, self-improving agentic AI
for software engineers, and the next line to say what makes it self-improving, so the claim is one I can check.

## Acceptance criteria (tests/siteHero.test.ts, "leads with self-improving agentic AI ...")
1. The h1 is "Self-improving agentic AI for software engineers.", the gradient on "for software engineers.".
2. The sub-line says "It learns how you work, with your yes." and that nothing counts as done until the tests pass.
3. The home page's title and meta description say the same; the footer line and the social image's alt text too.
4. `docs/messaging.md` holds the headline and the sub-line first (the existing messaging test holds the sub-line).

The tagline stays "Verified, not vibed.". The claim rests only on what is true on main: `bin/learn` (rules recorded
with your yes). "Takes each verified release on its own" is added once ade-brain 1.1.1 ships (stories U2 and U3:
until then a real hub's update stops at its checks).
