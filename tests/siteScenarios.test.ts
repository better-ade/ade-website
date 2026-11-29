import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse, readBuilt } from "./paths";

/** Stories W-scenarios and W-scenarios-more: people using ADE, told as six short scenarios in the owner's words. */
const home = parse(readBuilt("index.html"));
const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const flat = (el: Element | null) => plain(el?.textContent ?? "");
const section = home.querySelector("#scenarios")!;
const cards = () => [...home.querySelectorAll("#scenarios [data-scenario]")];
/** Story W-less-text: each scenario is one sentence, under its scene. */
const line = (card: Element) => card.querySelector(".scn-line");
const CLOSING =
  "In every scenario, the human runs the connection: the people, the decisions and the yes. AI agents run the execution and the support.";
const NAMES = ["Jan", "Alvin", "Robert", "Sam", "Ana", "Ben", "Chris", "Mia", "Leo"];
const SCENARIOS = [
  { name: "Jan, a new software engineer", line: "A private copilot that learns how Jan works, and ships tickets that are reviewed and tested." },
  { name: "Alvin, a new hands-on CTO", line: "Writes and approves the stories; agents build them, and each change is reviewed by its risk." },
  { name: "Robert, a one-person software consultancy", line: "One hub per client, so clients never mix, and a team's process with no team." },
  { name: "Sam, on call for the platform", line: "Asks the bot from the phone at night; nothing touches production without Sam's yes." },
  { name: "Ana, Ben and Chris, three engineers sharing one brain", line: "One shared memory and one bar for Done; each with their own agents and keys." },
  { name: "Mia teaching Leo, a senior and a junior engineer", line: "Leo builds with guard rails; Mia reviews the decisions, not every line." },
];
const SLUGS = ["jan", "alvin", "robert", "sam", "team", "mentor"];

const messaging = readFileSync(resolve(__dirname, "../docs/messaging.md"), "utf8");
/** The "## Scenarios" section of docs/messaging.md: each scenario's heading and its one sentence, and the closing line. */
function fromMessaging() {
  const start = messaging.indexOf("\n## Scenarios");
  expect(start, "messaging.md has a Scenarios section").toBeGreaterThan(-1);
  const body = messaging.slice(start + 1, messaging.indexOf("\n## ", start + 1));
  const strip = (s: string) => plain(s.replace(/\*\*/g, "").replace(/`/g, ""));
  const out: { name: string; line: string }[] = [];
  // A scenario is its bold heading, then its sentence up to a blank line.
  for (const block of body.split(/\n(?=\*\*[A-Z][a-z]+[ ,])/).slice(1)) {
    const [head, ...rest] = block.split("\n");
    out.push({ name: strip(head), line: strip(rest.join("\n").split(/\n\n/)[0]) });
  }
  const closing = /Closing line: "([\s\S]*?)"\n/.exec(body)![1];
  return { scenarios: out, closing: plain(closing) };
}

describe("scenarios_section", () => {
  it("the home page has #scenarios between #persona and #computer, with its kicker and headline", () => {
    expect(section).toBeTruthy();
    expect(home.querySelector("#persona")!.nextElementSibling).toBe(section);
    expect(section.nextElementSibling).toBe(home.querySelector("#computer"));
    expect(flat(section.querySelector(".kicker"))).toBe("Scenarios");
    expect(flat(section.querySelector("h2"))).toBe("How people use ADE.");
  });

  it("scenario_sentences: six cards in order, each its heading and one sentence, no steps (story W-less-text)", () => {
    expect(cards().map((c) => c.getAttribute("data-scenario"))).toEqual(SLUGS);
    expect(cards().map((c) => flat(c.querySelector("h3")))).toEqual(SCENARIOS.map((s) => s.name));
    for (const [i, c] of cards().entries()) {
      expect(c.querySelectorAll("ol, ul, li").length, SCENARIOS[i].name).toBe(0);
      expect(c.querySelectorAll("p").length, SCENARIOS[i].name).toBe(1);
      expect(flat(line(c)), SCENARIOS[i].name).toBe(SCENARIOS[i].line);
    }
  });

  it("the closing line comes after the six cards", () => {
    const close = section.querySelector(".scenarios-close")!;
    expect(flat(close)).toBe(CLOSING);
    const last = cards().at(-1)!;
    expect(last.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("scenarios_truth", () => {
  it("docs/messaging.md has the section, and the page says exactly its words", () => {
    const md = fromMessaging();
    expect(md.scenarios.map((s) => s.name)).toEqual(SCENARIOS.map((s) => s.name));
    expect(md.closing).toBe(CLOSING);
    for (const [i, c] of cards().entries()) {
      expect(flat(line(c)), md.scenarios[i].name).toBe(md.scenarios[i].line);
    }
  });

  it("the scenarios name no command and no persona: that detail is on Get started (story W-less-text)", () => {
    expect(section.querySelectorAll("code").length).toBe(0);
    expect(flat(section)).not.toMatch(/\bpersona\b/);
  });
});

describe("scenarios_names", () => {
  it("messaging.md's rule allows first names in scenarios only", () => {
    expect(messaging).toContain(
      "No customer names or full names; scenarios use first names only (Jan, Alvin, Robert, Sam, Ana, Ben, Chris, Mia, Leo)",
    );
    expect(messaging).not.toContain("No person or customer names");
  });

  it("the scenarios name only Jan, Alvin, Robert, Sam, Ana, Ben, Chris, Mia and Leo, by first name", () => {
    // Each heading names its people before its last comma ("Ana, Ben and Chris, three engineers ...").
    const head = (c: Element) => flat(c.querySelector("h3")).replace(/, [^,]*$/, "");
    const named = cards().flatMap((c) => head(c).match(/\b[A-Z][a-z]+/g) ?? []);
    expect(named).toEqual(NAMES);
    // Capitalised words that are not a sentence's first word: only the four names and ADE's own words.
    const known = new Set([...NAMES, "ADE", "CTO", "Telegram", "Done", "API", "DevOps/SRE", "AI"]);
    // Each card's sentence, each card heading and the closing line: every one starts a sentence.
    const texts = [
      ...cards().map((c) => flat(line(c))),
      ...cards().map((c) => flat(c.querySelector("h3"))),
      flat(section.querySelector(".scenarios-close")),
    ];
    const words = plain(texts.join(" . "))
      .replace(/(^|[.:!?]\s+|"|\d\.\s+)[A-Z][\w'/-]*/g, "$1")
      .match(/\b[A-Z][\w'/-]*/g) ?? [];
    const others = [...new Set(words.map((w) => w.replace(/'s$/, "")))].filter((w) => !known.has(w));
    expect(others).toEqual([]);
    // No surname after a name.
    expect(flat(section)).not.toMatch(new RegExp(`\\b(${NAMES.join("|")}) [A-Z][a-z]+`));
  });
});
