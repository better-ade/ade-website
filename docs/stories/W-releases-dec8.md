# W-releases-dec8: the pages show the releases of 8 December 2026

risk: low (version numbers and a date; no new claims)
Status: **Asked for** by the owner (2026-12-08): "let's update teh website". The coordinator's default: the
release numbers first, then the hero's real terminal (W-hero-real-terminal).
Verification: the repo's verification command (README.md).

## Story
Since 6 December ade-cli, ade-brain, ade-skills, ade-method and ade-terminal have released. The daily CI is red,
because `site/_data/releases.yml` and the paper's evidence table no longer match each repo's VERSION on main.

| Repo | Was | Now |
|---|---|---|
| ade-cli | 0.2.21 | 0.2.22 |
| ade-brain | 1.2.0 | 1.3.0 |
| ade-skills | 0.12.1 | 0.14.0 |
| ade-method | 2.3.0 | 2.4.0 |
| ade-terminal | 0.32.0 | 0.33.1 |

## Design
- `site/_data/releases.yml`: the four VERSIONs above.
- `site/paper.md`: the evidence table's Latest release column, its date (8 December 2026), and section 2's
  "(ade-method 2.4.0)".
- `tests/sitePaper.test.ts`: ade-terminal's release, the date, and ade-method's VERSION.

## Acceptance criteria
1. **siteTruth** (tests/siteTruth.test.ts): every number in `releases.yml` is that repo's VERSION on main.
2. **sitePaper** (tests/sitePaper.test.ts): the evidence table's releases are each repo's VERSION on main;
   ade-terminal's is v0.33.1; the paper names 8 December 2026.
3. **sitePaper** (same file): section 2 cites ade-method 2.4.0, and ade-method's VERSION is 2.4.0.
4. The verification command passes.

## Out of scope
The pull request counts (kept as counted to 30 November); the hero (W-hero-real-terminal).
