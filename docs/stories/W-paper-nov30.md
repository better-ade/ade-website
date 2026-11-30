# W: the paper's numbers counted again, and what shipped since 26 November

Status: **Approved** (owner, 2026-11-30: "can we also update the https://ade.ardata.tech/paper/"). Risk: **low** (public
docs, covered by tests). Verification: the site build, then `npm test`.

## Source and build
The paper's source (`ade-technical-paper.md`, `fig/`, `build.sh` for `ade-whitepaper.pdf`) is edited, the PDF rebuilt,
and `site/paper.md` and the PDF made again with `scripts/paper-page.py`. The page had drifted from the source by hand
(the four-step paragraph, `ade connect` in the parts table, Kimi and Qwen in 3.5, the Later line): those approved texts
are now in the source, and the script adds only the page's labels and the paragraph's `data-story`.

## Acceptance criteria (each named by its test in tests/sitePaper.test.ts)
1. Section 6's table keeps the first build's counts (142 over eight repos, 20 to 23 November) and adds a column to
   30 November 2026, 13:03 UTC (320 over ten repos, with ade-terminal and ade-drill), each column summing to its total;
   releases are each repo's VERSION on main ("its evidence table keeps the first build's counts ...").
2. The abstract and section 6 give the same counts and "as of" dates, say what the new count covers, and keep the
   adversarial-review figures (17, 21 to 23 November) as first counted ("the abstract and section 6 give the same
   counts ...").
3. Section 2 and Appendix A carry ade-method 2.3.0's ask-before-installing rule (M3) and the attribution setting
   ("section 2 and Appendix A carry ade-method's ask-before-installing rule ...").
4. Section 3.1 says what ade-brain's `bin/update` does, matched to the script, ADR 0008 and the 1.1.1 changelog
   ("section 3.1 says what ade-brain's bin/update does ...").
5. Section 3.9 names Better Terminal and its v0.28.0 artifact viewer; section 8 states the viewer's residual
   ("section 3.9 names Better Terminal ...").
6. Section 5 says what `ade connect` does; section 8 keeps `ade connect` for GitHub, `ade install`, the app's updater
   and npm (ade-cli stories A46, A47, A48) under Coming ("section 5 says what ade connect does ...").

`site/_data/releases.yml` moves to the releases on main (ade-cli 0.2.18, ade-brain 1.1.1, ade-skills 0.12.1, ade-method
2.3.0), which tests/siteTruth.test.ts and criterion 1 both require.

## Out of scope
New figures, the home page, the adversarial-review tallies after 23 November.
