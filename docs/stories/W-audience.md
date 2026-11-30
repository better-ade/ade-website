# W-audience: the headline names who ADE is for

Status: **Approved** (owner, 2026-11-30: "Self-improving agentic AI for Hands-on CTO, Technical Architect, Principal
Software Engineers"). Risk: **low** (copy, and one small style for the new line). Verification: the command in README.md, "Verification command".

## Acceptance criteria (each named by its test)
1. The h1 is "Self-improving agentic AI.", and right under it a line reads "For hands-on CTOs, technical architects and
   principal software engineers." (owner, 2026-11-30: chose "Audience line under it", so the headline keeps to three
   lines). The home title, the description, the footer and the og:image alt text carry the whole sentence, and
   messaging.md records both lines (tests/siteHero.test.ts, "leads with self-improving agentic AI ...").
2. The headline stays within three lines at every width (tests/siteThemeVisual.test.ts, "the hero headline").
3. The home page stays within 500 words (tests/siteLessText.test.ts, home_word_count).

## Out of scope
- Any other copy, the sub-line, the layout, beyond the six words trimmed from "How it works" to keep the home page
  within its 500-word cap (siteLessText home_word_count).
