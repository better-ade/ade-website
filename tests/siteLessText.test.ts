import { describe, expect, it } from "vitest";
import { parse, readBuilt, readRepo } from "./paths";

/** Story W-less-text: the home page says what ADE is in about 450 words, not 1,400. Story W-built-with raised the cap to 540 for the 19 product names of the "Shipped with ADE" grid (owner, 2026-11-30). */
const home = parse(readBuilt("index.html"));
const start = parse(readBuilt("get-started/index.html"));
const paper = parse(readBuilt("paper/index.html"));
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const flat = (el: Element | null) => plain(el?.textContent ?? "");

/**
 * The words a visitor sees on the home page: the text of <main>, without scripts, styles and drawings (inline SVG,
 * whose labels are pictures, not copy), and of the scenario panels only the picked one (the others are hidden until
 * their person is picked).
 */
function visibleWords(doc: Document): number {
  const main = doc.querySelector("main")!.cloneNode(true) as Element;
  for (const e of main.querySelectorAll("script, style, template, svg, [hidden]")) e.remove();
  const picked = main.querySelector<HTMLInputElement>("#scenarios input[type='radio'][checked]")?.value;
  for (const p of main.querySelectorAll("#scenarios [data-scenario]")) {
    if (p.getAttribute("data-scenario") !== picked) p.remove();
  }
  return (main.textContent ?? "").match(/\S+/g)?.length ?? 0;
}

describe("home_word_count", () => {
  it("the visible home page text is 540 words or fewer", () => {
    expect(visibleWords(home)).toBeLessThanOrEqual(540);
  });
});

describe("problem_line", () => {
  it("the problem section is its heading and the one new paragraph", () => {
    const sec = home.querySelector("#problem")!;
    expect(flat(sec.querySelector("h2"))).toBe("AI writes code fast. Trusting it is the hard part.");
    expect([...sec.querySelectorAll("p")].map(flat)).toEqual([
      "ADE puts a separate reviewer, a key store and a computer you control between the agents and your work.",
    ]);
  });
});

describe("trust_lines", () => {
  const card = (k: string) => home.querySelector(`#trust [data-trust="${k}"]`)!;
  it("each of the four cards says its one line", () => {
    const lines: [string, string, string][] = [
      ["verification", "Verified, not self-reported", "The reviewer, never the builder, runs the tests."],
      ["security", "Keys out of the agents' reach", "Typed once at a hidden prompt; agents never need them."],
      ["open-source", "Open source, under MIT", "Read every line: ade-cli, ade-brain, ade-method, ade-skills, ade-secrets."],
      ["local", "Runs on machines you control", "Your Mac, Linux, or an ADE Computer."],
    ];
    for (const [k, title, line] of lines) {
      expect(flat(card(k).querySelector("h3")), k).toBe(title);
      expect([...card(k).querySelectorAll("p")].map(flat), k).toEqual([line]);
    }
  });

  it("the open-source card keeps its five repo links", () => {
    const links = [...card("open-source").querySelectorAll("a")].map((a) => [flat(a), a.getAttribute("href")]);
    expect(links).toEqual(
      ["ade-cli", "ade-brain", "ade-method", "ade-skills", "ade-secrets"].map((r) => [r, `https://github.com/better-ade/${r}`]),
    );
  });
});

describe("keys_one_line", () => {
  const sec = home.querySelector("#storage")!;
  it("Secure storage is its heading, the figure in both themes, one line and a link to how it works", () => {
    expect(flat(sec.querySelector("h2"))).toBe("Keys stay in secure storage.");
    expect([...sec.querySelectorAll("figure img")].map((i) => i.className)).toEqual(["fig-light", "fig-dark"]);
    expect([...sec.querySelectorAll(".section-head p")].map(flat)).toEqual([
      "A key is typed once, at a hidden prompt. Agents never need the value.",
    ]);
    const link = [...sec.querySelectorAll("a")].find((a) => a.getAttribute("href") === "/paper/")!;
    expect(flat(link)).toBe("How it works →");
  });

  it("the five detail lines are gone", () => {
    expect(sec.querySelector("ul")).toBeNull();
    expect(flat(sec)).not.toMatch(/Where it lives|How it goes in|How it is used|How it is shared|paste one by mistake/);
  });
});

describe("no_day_section", () => {
  it("'A day with ADE' is gone, whole", () => {
    expect(home.querySelector("#story")).toBeNull();
    expect(flat(home.body)).not.toMatch(/A day with ADE|One engineer, four steps/);
  });
});

describe("brain_lines", () => {
  const sec = home.querySelector("#persona")!;
  it("the five titles, each with its one short line, and no commands or examples", () => {
    const want: [string, string][] = [
      ["1. Pick who it is.", "One of 13 personas, or your own."],
      ["2. Give it the work.", "Each project gets its own agent."],
      ["3. It starts each day knowing what is live.", "A morning briefing: what is open, waiting and stale."],
      ["4. It learns how you work, with your yes.", "It records your rules only after you confirm them."],
      ["5. It remembers everything, locally.", "Search every note and decision, on your machine."],
    ];
    const cards = [...sec.querySelectorAll("[data-persona]")];
    expect(cards.map((c) => [flat(c.querySelector(".feat-eyebrow")), [...c.querySelectorAll("p")].map(flat).join(" | ")])).toEqual(want);
    expect(sec.querySelectorAll("code").length).toBe(0);
  });

  it("the shortened closing line, then the ade-brain link", () => {
    expect(flat(sec.querySelector(".persona-close"))).toBe("One hub per client, so clients never mix.");
    expect(sec.querySelector("a[href*='github.com/better-ade/ade-brain']")).not.toBeNull();
  });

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
