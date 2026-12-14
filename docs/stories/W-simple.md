# W-simple: the home page says each thing once, with real pictures of an ADE Computer

Status: **Asked for** by the owner (2026-12-14): "let's simplify the ade website please", "less wording", "also let's
take snapshots of the computer".
Risk: **low** (copy, markup, styles and two pictures; no script added; no new claim)
Verification: the repo's verification command (README.md).

## The change
The home page had about 1,000 words and said several things two or three times. Now a section is a headline, at most
one short sentence, and the thing itself; a truth is said in one place.

- **Dropped, because another part says it:** the moving "Works with" row (the models line, the numbers row and the
  access card), the role picker, "Run it anywhere", "A clear prompt", "Deep work", "It learns how you work" (the numbers row), "Available now",
  "Every change leaves a record", the `ade` card's four checks (its terminal shows the commands), "Machines you
  control", "Guarded chat", "Open source", and one of the two client data texts.
- **Pictures.** The drawn window in the hero becomes a screenshot of a real ADE Computer, and a second one shows
  `ade setup` beside a project's database. Both come from a throwaway computer with a made-up project: no real
  project, name, sign-in or key.
- **The Inside ADE diagram goes**, in a commit of its own so it is one revert to bring back. The three acts under it
  say the same: who leads, who does the work, who verifies.
- **Get started** loses a few repeated phrases; its commands and facts stay. The paper is unchanged.

**The second pass** (owner, 2026-12-14: "simplify the website"). The page still had 577 words in about ten blocks. It
is now six: the hero, how it works, the computer, the apps, security and the close.

- **Gone:** "Runs on", the numbers row, the five steps strip, the two Coming cards, "A second opinion", the `ade` terminal
  demo, the app card's three checks, the Channels section (one line in Security names the two that work today), "Used on
  real work", and Cost, Setup and Your team (one line by the apps says what it costs).
- **The three ideas share one section**, two points each.

## Acceptance criteria (each named by its test)
1. **home_word_count**: the home page's visible words are 350 or fewer (they were 1,004, then 577).
2. **simple_once**: the dropped parts are gone from the page, the styles and the script, and the client data, keys,
   risk and cost lines are each said once.
3. **simple_sentence**: the text under a section's headline is one short sentence.
4. **simple_pictures**: both pictures are the site's own files, sized, described in words, and only the first loads at
   once.
5. **vc_sections**, **vc_messaging**: the sections, headings and labels are the ones in `docs/messaging.md`.
6. **vc_truth**, **vc_preview**: what is not merged is off the page or says Coming; no link to the ADE Computer's repo, no command
   that installs one, no date, no price.
7. **vc_layout**, **fit_no_hscroll**: no text under 13px, contrast of 4.5:1 or more, light and dark, and no sideways
   scroll from 360 to 1440px.

## Out of scope
The paper, the install commands, the design file (`docs/design/version-c.dc.html`, the approved mockup, kept
as it was), and the release numbers in `site/_data/releases.yml`.
