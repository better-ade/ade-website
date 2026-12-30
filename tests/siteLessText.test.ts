import { describe, expect, it } from "vitest";
import { builtPages, isRedirect, parse, readBuilt, readRepo, readSite } from "./paths";

/**
 * Story W-less-text: the home page says what ADE is in about 450 words, not 1,400. Story W-built-with raised the cap to
 * 540 for the 19 product names of the "Shipped with ADE" grid (owner, 2026-11-30). Story W-version-c replaced the page
 * with the Version C mockup, whose words the owner approved (2026-12-06: "use what the mock has"): about 990 words,
 * so the cap was 1,000. Story W-docker-best adds the owner's "Works best with Docker" (2026-12-08): the cap is 1,005.
 * Story W-home-dec9 (home_word_cap) adds the terminal card's new line and Google Drive within the same cap: it cuts
 * "Client hubs: Claude, or Gemini with the client's yes." from Available now, which Security and Cost still say (owner
 * pick A, 2026-12-09).
 * Story W-simple (owner, 2026-12-14: "simplify", "less wording") says each thing once: the cap was 600.
 * Then "simplify the website": six sections a new visitor reads in a minute, so the cap is 350.
 * Story W-three adds the owner's three cards (coding agents, browser automation, sync to hub): the cap was 395.
 * Story W-computer-available (owner, 2026-12-15): "Get started" and "Ask us to set it up" in place of the early preview
 * add six words: the cap was 401.
 * Story W-fde (owner, 2026-12-16: "pick A") names forward deployed engineers in the hero's sub-line: the cap is 404.
 * The apps section holds four cards (owner, 2026-12-26: ade-terminal, ade-cli, ade-computer, ade-browser-extension): the cap is 433.
 * Story W-browser-extension (owner, 2026-12-31) gives ADE Browser a section of its own: the cap is 515.
 * Its sections are held in tests/siteVersionC.test.ts.
 */
const home = parse(readBuilt("index.html"));
const start = parse(readBuilt("get-started/index.html"));
const paper = parse(readBuilt("paper/index.html"));
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const flat = (el: Element | null) => plain(el?.textContent ?? "");

/**
 * The words a visitor sees on the home page: the text of <main>, without scripts, styles and drawings (inline SVG,
 * whose labels are pictures, not copy), and without anything hidden.
 */
function visibleWords(doc: Document): number {
  const main = doc.querySelector("main")!.cloneNode(true) as Element;
  for (const e of main.querySelectorAll("script, style, template, svg, [hidden]")) e.remove();
  return (main.textContent ?? "").match(/\S+/g)?.length ?? 0;
}

describe("home_word_count", () => {
  it("the visible home page text is 515 words or fewer", () => {
    expect(visibleWords(home)).toBeLessThanOrEqual(515);
  });
});

// Story W-three (owner, 2026-12-14): "ticket" makes ADE look like it only does small, fixed jobs.
describe("no_ticket_wording", () => {
  it("no page says ticket, in its text or its description, but for the dashboard's real button", () => {
    for (const page of builtPages()) {
      const doc = parse(readBuilt(page));
      if (isRedirect(doc)) continue;
      const metas = [...doc.querySelectorAll("meta[content]")].map((m) => m.getAttribute("content")).join(" ");
      expect(`${doc.title} ${metas} ${flat(doc.body)}`.replace("[tickets]", ""), page).not.toMatch(/ticket/i);
    }
    expect(readSite("assets/img/paper/dataflow.svg")).not.toMatch(/ticket/i);
  });
});

describe("no_day_section", () => {
  it("'A day with ADE' is gone, whole", () => {
    expect(home.querySelector("#story")).toBeNull();
    expect(flat(home.body)).not.toMatch(/A day with ADE|One engineer, four steps/);
  });
});

// Story W-simple: the numbers row says it, "learns from your corrections, with your OK" (#product).
describe("brain_lines", () => {
  it("the confirm step is ade-brain's: a learned rule waits for `bin/learn confirm`", () => {
    expect(readRepo("brain", "bin/learn")).toMatch(/bin\/learn confirm[^\n]*\n?[^\n]*own terminal/);
  });
});

describe("facts_retargeted", () => {
  it("the key detail the home page drops is still said, and true, on Get started and in the paper", () => {
    const gs = flat(start.querySelector("main"));
    const pp = flat(paper.querySelector("main"));
    const keys = readRepo("brain", "bin/keys");
    // Get started: how a key goes in, and the paste guard.
    expect(gs).toContain("bin/keys set <name>");
    expect(keys).toContain("keys set");
    expect(keys).toMatch(/hidden prompt/);
    expect(gs).toMatch(/the paste guard stops it and names the command that stores it/);
    expect(readRepo("brain", "bin/paste-guard")).toMatch(/UserPromptSubmit/);
    expect(gs).not.toMatch(/never (reach|reaches|written|stored)|no local file/i);
    // The paper: how a key is shared.
    for (const c of ["bin/keys share", "bin/keys receive"]) {
      expect(pp, c).toContain(c);
      expect(keys, c).toContain(c.replace("bin/keys ", "keys "));
    }
    // Get started: the guard plugin refuses commands that print a stored token.
    const guard = start.querySelector('[data-truth="plugin"]')!;
    expect(flat(guard)).toBe("guard");
    expect(flat(guard.parentElement)).toMatch(/guard plugin refuses commands that print a stored token/);
  });
});
