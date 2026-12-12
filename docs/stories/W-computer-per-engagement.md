# W-computer-per-engagement: one ADE Computer holds an engagement's projects

Status: **Approved** (owner, 2026-12-12: "remove the one computer, one project. It's more like: one computer, multiple
project or one computer, one engagement"). Risk: **low** (public copy; no secret, sign-in, data or money).
Verification: the repo's verification command (README.md).

## Why
The home page already says "One ADE Computer per engagement." Get started, the paper, the preview issue form and the
messaging guide still say a computer is made "per project or per task". One computer holds all of an engagement's
projects.

## The change
1. `site/get-started.md:107`: "…database tools, per project or per task." becomes "…database tools. One computer holds
   all of the engagement's projects."
2. `site/paper.md:188-189`, and its source `_bmad-output/paper/ade-technical-paper.md:168-169` in ade-brain, so the
   next `scripts/paper-page.py` run keeps it: "created per project or per task and optionally saved as an image"
   becomes "created per engagement, holding all of its projects, and optionally saved as an image".
3. `.github/ISSUE_TEMPLATE/ade-computer-preview.yml:11-12`: "one per project or per task" becomes "one per engagement,
   holding all of its projects".
4. `docs/messaging.md:61-62`: "One per project or per task" becomes "One per engagement, holding all of its projects".

## Acceptance criteria (tests in `tests/sitePages.test.ts`)
1. `get_started_computer`: Get started's ADE Computer line ends "One computer holds all of the engagement’s projects." (the site prints a curly apostrophe)
2. `computer_per_engagement`: no built page, and not the preview issue form, says "per project or per task".

## Out of scope
The home page (it already says "per engagement"), the ade-computer repo's README, and the paper's pending refresh.

## Verification (reviewer, 2026-12-12)
Run on bfe1815 (on origin/main 9608646), macOS, Ruby 3.3, in the worktree.
- `npm ci`: exit 0
- `bundle install && scripts/fetch-installers.sh site && bundle exec jekyll build -s site -d _site --strict_front_matter`: exit 0
- `npm test`: Test Files 23 passed (23); Tests 239 passed (239)
- Scope: the commit changes only the four copy spots, this story and tests/sitePages.test.ts.
- Tests: `get_started_computer` pins the new sentence and `computer_per_engagement` rejects "per project or per task" on every built page and the issue form; both fail on the old copy.
