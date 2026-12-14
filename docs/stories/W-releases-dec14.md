# W-releases-dec14: the site shows ade-cli 0.2.24, and the paper says `ade install` has shipped

risk: low (a version number, and one claim moved from Coming to shipped)
Status: built, waiting for the owner's yes to publish.
Verification: the repo's verification command (README.md).

## Story
ade-cli released 0.2.23 and 0.2.24 on 14 December 2026. CI on main is red for two reasons: `site/_data/releases.yml`
still says 0.2.22, and the paper still lists `ade install` and the ADE terminal's update under Coming; both shipped in
0.2.23 (A46, A47).

## Design
- `site/_data/releases.yml`: ade_cli 0.2.24.
- `site/paper.md`: section 8's Coming line keeps `ade connect` for GitHub, the LLM gateway and npm; section 3's table
  names `ade install` and `ade update`. The evidence table stays as counted on 9 December 2026.
- `tests/sitePaper.test.ts`: the evidence table's releases are those of its own date, so a later release no longer turns
  CI red for a dated table; only `releases.yml` follows each repo's main (tests/siteTruth.test.ts).

## Acceptance criteria
1. **siteTruth**: every number in `releases.yml` is that repo's VERSION on main, and Get started names it.
2. **sitePaper**: the evidence table's releases are those of 9 December 2026.
3. **sitePaper**: section 3 names `ade install` and `ade update`; section 8 names neither; `ade install` is in ade-cli.
4. The verification command passes.

## Out of scope
`site/assets/ade-whitepaper.pdf` still carries the 9 December 2026 text (as it does for the page's edits since then);
it is made again with the paper's next refresh. W-releases-dec8's criterion 2 (the table follows each repo's main) is
replaced by criterion 2 here.
