# W-less-text: a shorter home page

risk: medium (public copy on the home page and the scenario stage's markup; no script, no secret, no new origin)
Status: **Approved** (owner, 2026-11-29: "There's too much text on the website", and the section-by-section plan below).
Verification: the repo's verification command (README.md).

## Story
As a visitor, I want the home page to say what ADE is in far fewer words, so that I read it instead of scrolling past
it. The home page goes from about 1,400 words to about 450; the layout and the look stay. The detail it drops is on
Get started and in the paper, and the tests that held it now hold it there.

## Plan (the owner's, section by section)
1. Hero: unchanged.
2. Problem: the heading stays; the paragraph is "ADE puts a separate reviewer, a key store and a computer you control
   between the agents and your work."
3. Ticket to Done: unchanged.
4. Trust: four cards, one line each ("The reviewer, never the builder, runs the tests." / "Typed once at a hidden
   prompt; agents never see them." / "Read every line:" and the repo links / "Your Mac, Linux, or an ADE Computer.").
5. Secure storage: the heading, the figure (light and dark), one line ("A key is typed once, at a hidden prompt.
   Agents never see the value.") and "How it works →" to the paper. The five detail lines go.
6. "A day with ADE" goes, whole.
7. The brain: the heading and the five numbered titles, each with one short line; no commands or examples; the closing
   line shortened to "One hub per client, so clients never mix."; the GitHub link.
8. Scenarios: six people and the picker stay; each scenario is one sentence instead of its steps; the closing line
   stays. The scenes still play one frame at a time.
9. ADE Computer and Used on real work: kept, no fact or link dropped.

## Acceptance criteria (each named by its test)
1. **home_word_count**: the visible home page text is 500 words or fewer (tests/siteLessText.test.ts).
2. **problem_line**: the problem section is its heading and exactly the new paragraph.
3. **trust_lines**: the four trust cards each say their one line; the open-source card keeps its five repo links.
4. **keys_one_line**: Secure storage is its heading, the light and dark figure, the one line and "How it works →" to
   the paper; no detail list.
5. **no_day_section**: no `#story` section; the sections still alternate plain and tinted.
6. **brain_lines**: the five titles each with their one line, no code in the section, the shortened closing line and
   the ade-brain link.
7. **scenario_sentences**: six panels, each its heading, its scene and its one sentence (tests/siteScenarios,
   siteScenarioAnimations and siteScenariosStage updated: the sentence shows beside the scene, the frames still play
   in turn, nothing moves with reduced motion).
8. **messaging_matches**: docs/messaging.md ("Home page for buyers", "The brain", "Scenarios", "The pages") says what
   the page now says.
9. **facts_retargeted**: the key detail the home page drops (`bin/keys set`, the paste guard, `bin/keys share` and
   `receive`, the guard plugin) is checked where it still is, on Get started and in the paper.
10. The site gate stays green (README, "Verification command").

## Out of scope
Get started, the paper, the hero, the scenes' drawings, any new wording beyond the plan.
