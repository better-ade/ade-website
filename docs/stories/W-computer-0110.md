# W-computer-0110: the site names ADE Computer 0.1.10

Status: the site's own truth test asks for it (tests/siteTruth.test.ts: each release number is the repo's VERSION on
main). ADE Computer 0.1.10 was released on 2026-12-16 with the owner's yes. Risk: **low**

## What changes

`site/_data/releases.yml`: `ade_computer: 0.1.9` becomes `0.1.10`. Get started's ADE Computer item reads it, so its
first command becomes `docker pull ghcr.io/better-ade/computer:0.1.10`, as ade-computer's README says.

The paper (`site/paper.md`, the PDF) keeps "The image (v0.1.9)": it describes the image it was written against.

## Acceptance criteria

1. The release numbers the pages show are each repo's VERSION on main. (tests/siteTruth.test.ts, "the release numbers
   the pages show")
2. Get started gives `docker pull ghcr.io/better-ade/computer:0.1.10`, then the clone and `bin/ade-computer up try`.
   (tests/siteTruth.test.ts, computer_start)
3. The verification command passes.
