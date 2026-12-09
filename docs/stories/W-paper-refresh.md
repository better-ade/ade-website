# W-paper-refresh: the technical paper and its page tell the same story as the site

Status: **Approved** to draft (owner, 2026-11-28: "update the paper and paper page when appropriate"). The new text
goes to the owner as a diff before anything is built or published. Runs after W-narrative ships. Risk: **low**
(public copy; no secret, sign-in, data or money).
Verification: the repo's verification command (README.md).

## Source and build
- Source: the paper folder in the ade-brain hub, `_bmad-output/paper/` (`ade-technical-paper.md`, `fig/`, `build.sh`
  builds `ade-whitepaper.pdf`). The site page is made from it by `scripts/paper-page.py <folder>`; the page's text is
  the paper's own and is never edited by hand.

## The change (drafted, then the owner approves the diff)
1. **The belief**: the abstract opens, and the conclusion closes, on "people lead, AI agents do the work, and every
   result is verified", the home page's narrative (W-narrative). No other claim changes because of it.
2. **Numbers, re-counted**: section 6's evidence (pull requests merged, repositories, adversarial reviews with a
   verdict) counted again from GitHub on the day of the edit, with the "as of" date moved to that day; every number
   says how it was counted.
3. **What shipped since 23 November 2026**, only what is merged on main: e.g. joining a teammate's hub (`ade hub
   import --share`), Google Drive among the connectors, `ade docs` and the Docs page (U6) if merged, the check-ins.
   Each named in the section it belongs to (architecture, control surface or limits); "Coming" stays on anything not
   merged.
4. **Edition**: the byline's edition month stays November 2026 unless the edit lands later.

## Acceptance criteria (each named by its test)
1. **paper_source**: `site/paper.md`, the figures and `site/assets/ade-whitepaper.pdf` are exactly what
   `scripts/paper-page.py` makes from the approved source (sitePaper already checks this; it stays green).
2. **paper_truth**: every command, feature and number the new text names exists on main or is labelled Coming
   (sitePaper/siteTruth).
3. **paper_belief**: the abstract's first paragraph and the conclusion carry the belief line in the approved words.
4. **paper_asof**: the abstract and section 6 give the same "as of" date, and it is the day the numbers were counted.

## Out of scope
New sections, new figures, the home page.
