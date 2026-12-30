// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { JSDOM } from "jsdom";
import { chromium, webkit, type Browser, type BrowserType, type Page } from "playwright";
import { BUILT, REPOS, SITE, readBuilt, readRepo, readSite } from "./paths";

/**
 * Story W-version-c: the Version C home page (docs/design/version-c.dc.html) goes live. The page is read with jsdom;
 * vc_motion and vc_layout drive Chromium and WebKit through Playwright, because jsdom does no layout or painting.
 * The file runs in the node environment, which Playwright needs.
 */
const html = readBuilt("index.html");
const win = new JSDOM(html).window;
const home = win.document;
const Node = win.Node;
const css = readSite("assets/css/site.css");
const js = readSite("assets/js/site.js");
const messaging = readFileSync(resolve(__dirname, "../docs/messaging.md"), "utf8");
const FORM_URL = "https://github.com/better-ade/ade-website/issues/new?template=ade-computer-preview.yml";

const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
/** An element's words, a <br> read as a space. */
const said = (el: Element | null) => {
  if (!el) return "";
  const c = el.cloneNode(true) as Element;
  for (const br of c.querySelectorAll("br")) br.replaceWith(" ");
  return plain(c.textContent ?? "");
};
const texts = (sel: string, root: ParentNode = home) => [...root.querySelectorAll(sel)].map((e) => said(e));

/** The page's seven sections (stories W-simple, W-browser-extension), in order: the element that holds each, and its heading. Story
 * W-computer-available took the announcement bar off (owner, 2026-12-16: "do we need this on the site?"): the menu
 * comes first. */
const SECTIONS: [string, string][] = [
  ["header.vc-header", ""],
  ["main > section#top", "People lead. Agents do the work. Every result is verified."],
  ["main > section#how", "You own the judgment."],
  ["main > section#computer", "One ADE Computer, many engagements."],
  ["main > section#apps", "The apps and the command."],
  ["main > section#browser", "Your browser, one shared tab."],
  ["main > section#security", "Control by default."],
  ["main > section#start", "Lead the work. Ship it verified."],
  ["footer.vc-footer", ""],
];
const H3S = [
  "People lead", "Agents do the work", "Every result is verified",
  "Coding agents", "Browser automation", "Sync to hub",
  "ade-terminal", "ade-cli", "ade-computer", "ade-browser-extension",
  "Keys in secure storage", "Clients stay apart", "Your yes on risk", "A record of every change",
];

describe("vc_sections", () => {
  it("the home page has its seven sections in order, one h1, and each heading word for word", () => {
    const els = SECTIONS.map(([sel]) => home.querySelector(sel));
    els.forEach((e, i) => expect(e, SECTIONS[i][0]).not.toBeNull());
    for (let i = 1; i < els.length; i++) {
      expect(els[i - 1]!.compareDocumentPosition(els[i]!) & Node.DOCUMENT_POSITION_FOLLOWING, SECTIONS[i][0]).toBeTruthy();
    }
    // main holds exactly those sections, and nothing of the old page.
    expect([...home.querySelectorAll("main > section")].length).toBe(SECTIONS.filter(([s]) => s.startsWith("main")).length);
    expect(home.querySelectorAll("h1").length).toBe(1);
    for (const [sel, heading] of SECTIONS) {
      if (heading) expect(said(home.querySelector(sel)!.querySelector("h1, h2")), sel).toBe(heading);
    }
    expect(texts("main h2")).toEqual(SECTIONS.filter(([s, h]) => h && !s.endsWith("#top")).map(([, h]) => h));
    expect(texts("main h3")).toEqual(H3S);
    // The labels and the points, word for word.
    expect(texts("#how .vc-checks li")).toEqual([
      "Pick one of 13 personas, or your own.", "Give it your repos, ClickUp, Jira, Linear, Google Drive.",
      "ade dispatch: agents on everything that's ready, side by side.", "They learn from your corrections, with your OK.",
      "Failing test first, then the code.", "A reviewer runs the tests, never the builder.",
    ]);
    expect(texts(".vc-eyebrow")).toEqual([
      "ADE Computer · available now", "How it works", "The computer", "The apps", "The browser extension", "Security and governance",
    ]);
    expect(texts(".vc-header nav a")).toEqual(["Product", "How it works", "Apps", "Security", "Paper", "GitHub", "Ask us to set one up"]);
    expect(texts("#apps .vc-lede")).toEqual(["A fast desktop terminal built around Claude Code.", "ADE in any terminal.", "An isolated computer for ADE, in Docker.", "Your agent uses the one tab you share."]);
    expect(said(home.querySelector("#security .vc-talk"))).toBe("Talk to it on Telegram or in the terminal. Only you can answer.");
    // "Soon" and "Planned" read as Coming; neither word is left on the page.
    expect(plain(home.querySelector("main")!.textContent!)).not.toMatch(/\bSoon\b|\bsoon\b|\bPlanned\b/);
    expect(said(home.querySelector("#computer .vc-head > p:last-child"))).toBe(
      "An Ubuntu desktop with ADE inside: a mini PC, your own cloud VM, or a container on your Docker. Hosted: Coming.");
  });

  // Story W-three (owner, 2026-12-14: "add coding agents and browser automation control", "sync to hub").
  it("three_inside: the computer's three cards, word for word; the browser asks first, and the sync checks for secrets", () => {
    expect(texts("#computer .vc-inside p")).toEqual([
      "Claude Code and the Gemini CLI, installed. Or bring your own.",
      "Agents open pages, click and test. They ask before sending anything.",
      "Each session's notes go to your hub's git repo, after a secret check.",
    ]);
    expect(readRepo("skills", "plugins/browser/skills/browse/SKILL.md"))
      .toMatch(/## Ask first[\s\S]*Submitting a form, sending a message, buying/);
    expect(readRepo("brain", "bin/session-end")).toMatch(/bin\/sync" --auto/);
    expect(readRepo("brain", "bin/sync")).toMatch(/refused: gitleaks not installed \(the secret check must run/);
  });

  // Story W-simple: one short sentence under a heading, and each truth once.
  it("simple_once: what repeated is gone, and the client data line is said once", () => {
    for (const gone of [".vc-works", ".vc-pick", ".vc-steps", ".vc-list", ".vc-card", ".mq", "#copilot", ".vc-fig",
      ".vc-nums", ".vc-runs", ".vc-chips", ".vc-runbar", ".vc-term", ".vc-chan", ".vc-cost", ".vc-card-box", ".vc-used"]) {
      expect(home.querySelector(gone), gone).toBeNull();
      expect(css, gone).not.toMatch(new RegExp(gone.replace(".", "\\.") + "(?![\\w-])"));
      expect(js, gone).not.toMatch(new RegExp(gone.replace(".", "\\.") + "(?![\\w-])"));
    }
    const main = said(home.querySelector("main"));
    for (const once of ["Client hubs run on Claude", "DeepSeek never; Gemini only with your client's yes",
      "Agents never see them", "High-risk work waits for your yes", "The tools are free and MIT", "You pay your AI provider",
      "One ADE Computer, many engagements", "from your corrections"]) {
      expect(main.split(once).length - 1, once).toBe(1);
    }
  });

  it("simple_sentence: a section's head says at most one sentence, apart from the ADE Computer's Hosted: Coming", () => {
    const heads = [...home.querySelectorAll("main .vc-head > p:not(.vc-eyebrow)")];
    expect(heads.length).toBe(4);
    for (const p of heads) {
      const t = said(p);
      expect(t.split(/\s+/).length, t).toBeLessThanOrEqual(p.closest("#computer") ? 25 : 16);
    }
  });
});

describe("vc_messaging", () => {
  it("every home page heading is in docs/messaging.md", () => {
    const words = plain(messaging);
    for (const h of texts("h1, h2, h3")) expect(words, h).toContain(h);
  });
});

describe("vc_csp", () => {
  it("no inline style, style element, handler or new inline script, and the policy as it was", () => {
    expect(html).not.toMatch(/\sstyle="/);
    expect(home.querySelectorAll("[style], style").length).toBe(0);
    for (const el of home.querySelectorAll("*")) {
      for (const a of el.getAttributeNames()) expect(a.startsWith("on"), `${el.tagName} ${a}`).toBe(false);
    }
    expect([...home.querySelectorAll("script:not([src])")].length).toBe(1);
    const policy = home.querySelector('meta[http-equiv="Content-Security-Policy"]')!.getAttribute("content");
    expect(policy).toBe(
      "default-src 'self'; script-src 'self' 'sha256-FsIZN6Mqzes8U6LwztrW72hqF7cLDnCGBES+X937vAQ='; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'none'; object-src 'none'");
    // The mockup's wiring is gone.
    expect(html).not.toMatch(/\{\{|DCLogic|sc-for|_blob/);
  });
});

describe("vc_preview", () => {
  it("every 'Ask' link is a data-preview-mail link that falls back to the issue form", () => {
    const asks = [...home.querySelectorAll("a")].filter((a) => /^(or )?ask\b/i.test(said(a)));
    expect(asks.map((a) => said(a))).toEqual([
      "Ask us to set one up", "or ask us to set one up", "Ask us to set it up", "Ask us to set one up"]);
    for (const a of asks) {
      expect(a.getAttribute("href")).toBe(FORM_URL);
      expect(a.hasAttribute("data-preview-mail")).toBe(true);
    }
    expect(home.querySelector("#preview")!.hasAttribute("data-preview-mail")).toBe(true);
    expect(said(home.querySelector("#preview"))).toBe("Ask us to set it up");
    expect(html).not.toMatch(/#preview-mail|mailto:/);
  });
});

/* ---------- Story W-computer-available: ADE Computer is available ---------- */

/** The home page's words for it (docs/messaging.md, "The home page"), the same on the page and in the design. */
const AVAILABLE = {
  eyebrow: "ADE Computer · available now",
  hero: ["Get an ADE Computer", "See how it works"],
  under: "or ask us to set one up",
  close: "Start one yourself, or tell us about your team and we set it up with you.",
  closeButtons: ["Get started", "Ask us to set it up"],
};
const GET = "/get-started/#computer";

describe("computer_available", () => {
  const designDoc = new JSDOM(readFileSync(resolve(__dirname, "../docs/design/version-c.dc.html"), "utf8")).window.document;
  const said2 = (el: Element | null) => (el ? plain((el.cloneNode(true) as Element).textContent ?? "") : "");

  it("no announcement bar: not on the page, not in the CSS, not in the design (the hero says it)", () => {
    expect(home.querySelector(".vc-announce")).toBeNull();
    expect(home.body.firstElementChild!.matches("a.skip")).toBe(true);
    expect(home.querySelector("a.skip")!.nextElementSibling!.matches("header.vc-header")).toBe(true);
    expect(css).not.toMatch(/\.vc-announce\b/);
    for (const gone of ["The ADE Computer early preview is open.", "Ask for one", "ADE Computer is available."]) {
      expect(said(home.body), gone).not.toContain(gone);
      expect(plain(designDoc.body.textContent ?? ""), gone).not.toContain(gone);
    }
    expect(designDoc.body.innerHTML).not.toMatch(/<!-- Announcement -->/);
  });

  it("the hero: the label says it is available, the first button goes to Get started, the line under it asks us", () => {
    const hero = home.querySelector("#top")!;
    expect(said(hero.querySelector(".vc-eyebrow"))).toBe(AVAILABLE.eyebrow);
    const buttons = [...hero.querySelectorAll(".hero-cta a")];
    expect(buttons.map((a) => said(a))).toEqual(AVAILABLE.hero);
    expect(buttons[0].getAttribute("href")).toBe(GET);
    expect(buttons[0].hasAttribute("data-preview-mail")).toBe(false);
    const under = hero.querySelector(".hero-meta a")!;
    expect(said(under)).toBe(AVAILABLE.under);
    expect(under.getAttribute("href")).toBe(FORM_URL);
    expect(under.hasAttribute("data-preview-mail")).toBe(true);
  });

  it("the close: start one yourself or ask us, Get started and Ask us to set it up", () => {
    const close = home.querySelector("#start")!;
    expect(said(close.querySelector("p"))).toBe(AVAILABLE.close);
    const buttons = [...close.querySelectorAll(".vc-cta a")];
    expect(buttons.map((a) => said(a))).toEqual(AVAILABLE.closeButtons);
    expect(buttons[0].getAttribute("href")).toBe(GET);
    expect(buttons[0].hasAttribute("data-preview-mail")).toBe(false);
    expect(buttons[1].id).toBe("preview");
  });

  it("docs/messaging.md and the design say the same, and neither calls it an early preview", () => {
    const words = plain(messaging);
    const home_ = words.slice(words.indexOf("## The home page (Version C"), words.indexOf("## The pages"));
    for (const w of [AVAILABLE.eyebrow, ...AVAILABLE.hero, AVAILABLE.under, AVAILABLE.close, ...AVAILABLE.closeButtons]) {
      expect(home_, w).toContain(w);
    }
    expect(home_).not.toMatch(/early preview|Ask for one|Ask for an early preview|or open a GitHub issue/);
    expect(home_).toMatch(/\*\*Announcement\.\*\* None/);
    // The design: the hero's label and buttons, and the close.
    const ps = [...designDoc.querySelectorAll("p")].map((p) => said2(p));
    expect(ps).toContain(AVAILABLE.eyebrow);
    expect(ps).toContain(AVAILABLE.close);
    const links = [...designDoc.querySelectorAll("a")].map((a) => said2(a));
    for (const b of [...AVAILABLE.hero, ...AVAILABLE.closeButtons]) expect(links, b).toContain(b);
    const close = designDoc.querySelector("#start")!;
    expect([...close.querySelectorAll("a")].map((a) => said2(a))).toEqual(AVAILABLE.closeButtons);
    expect(plain(designDoc.body.textContent ?? "")).not.toMatch(/early preview|Tell us about your team\. We set up/);
  });

  // Story W-computer-available-2: the header button and the Start menu say "Ask us to set one up", and the email's
  // subject is "Set up an ADE Computer", in docs/messaging.md and the design as on the page.
  it("ask_words: docs/messaging.md and the design name the header button and Start menu Ask us to set one up, and the email's new subject", () => {
    const words = plain(messaging);
    expect(words).not.toMatch(/Ask for a preview|ADE Computer early preview/);
    expect(words).toContain('the subject "Set up an ADE Computer"');
    expect(words).toContain('GitHub, and the button "Ask us to set one up"');
    expect(words).toContain("Start (Install, Ask us to set one up)");
    const links = [...designDoc.querySelectorAll("a")].map((a) => said2(a));
    expect(links.filter((t) => /ask for a preview/i.test(t))).toEqual([]);
    const header = [...designDoc.querySelectorAll('a.btn-ink[href="#preview-mail"]')].map((a) => said2(a));
    expect(header).toEqual(["Ask us to set one up"]);
    const start = [...designDoc.querySelectorAll('nav[aria-label="Start"] a')].map((a) => said2(a));
    expect(start).toEqual(["Install", "Ask us to set one up"]);
  });
});

describe("vc_truth", () => {
  const cli = readRepo("cli", "ade");

  it("the commands the page names are real", () => {
    // Each is an entry in `ade --help` (an indented "  <command>  …" line, or "ade <command>").
    const named = [...new Set(texts("main code").map((c) => c.match(/^ade ([a-z]+)$/)?.[1]).filter(Boolean))];
    expect(named.sort()).toEqual(["dispatch"]);
    const start = cli.indexOf("usage()");
    const help = cli.slice(start, cli.indexOf("\nHELP\n", start));
    for (const c of named) expect(help, c).toMatch(new RegExp(`^\\s+(ade )?${c}\\s`, "m"));
  });

  it("the number of personas matches the repo", () => {
    const personas = readdirSync(resolve(REPOS.brain, "personas")).filter((f) => f.endsWith(".md"));
    expect(said(home.querySelector("#how"))).toContain(`Pick one of ${personas.length} personas, or your own.`);
  });

  it("what is not merged is off the page, and the hosted ADE Computer carries a Coming label", () => {
    const main = said(home.querySelector("main"));
    for (const w of ["Slack", "Discord", "Teams", "Every hub", "one page", "agent's browser", "ADE Computer cloud"]) expect(main, w).not.toContain(w);
    expect(main.split(/hosted/i).length - 1).toBe(1);
    expect(main).toContain("Hosted: Coming.");
    expect(home.querySelector("#computer .vc-head p .coming")).not.toBeNull();
    for (const c of home.querySelectorAll(".coming")) expect(said(c)).toBe("Coming");
    const truth = readFileSync(resolve(__dirname, "siteTruth.test.ts"), "utf8");
    for (const s of ["story M4", "story V6", "ADE Computer in the cloud"]) expect(truth).toContain(s);
  });
});

describe("vc_images", () => {
  // Story W-version-c-fit took the partner badge off the page (fit_no_partner).
  it("the terminal screenshot is the site's own file, sized, with the mockup's alt", () => {
    const shot = home.querySelector('img[src="/assets/img/ade-terminal.webp"]')!;
    expect(shot).not.toBeNull();
    expect([shot.getAttribute("width"), shot.getAttribute("height"), shot.getAttribute("loading")]).toEqual(["1440", "900", "lazy"]);
    expect(shot.getAttribute("alt")).toBe(
      "The ADE terminal: tabs api, web and claude; two split panes running git log and npm test; a live Markdown preview of the plan; and the Thoughts scratchpad below, with Send to Terminal.");
    expect(said(shot.closest("figure")!.querySelector("figcaption"))).toBe("Split panes, a live preview, and the scratchpad below.");
    expect(existsSync(join(BUILT, "assets/img/ade-terminal.webp"))).toBe(true);
    for (const img of home.querySelectorAll("img")) expect(img.getAttribute("src")!.startsWith("/assets/"), img.getAttribute("src")!).toBe(true);
  });
});

// Story W-simple: the drawn window gave way to pictures of a real ADE Computer (a throwaway one, with a made-up project).
describe("simple_pictures", () => {
  // Story W-many: the computer's section shows three at once.
  const THREE = ["shop-api", "billing-api", "clinic-web"];
  const webp = (file: string) => {
    const bytes = readFileSync(join(BUILT, "assets/img", file));
    expect(bytes.subarray(0, 4).toString() + bytes.subarray(8, 12).toString(), file).toBe("RIFFWEBP");
    expect(bytes.length, file).toBeLessThan(150_000);
  };
  it("real pictures of ADE Computers: the site's own files, sized, described; only the hero's loads at once", () => {
    const hero = home.querySelector("#top .vc-window img.vc-screen")!;
    expect(hero.getAttribute("src")).toBe("/assets/img/computer-work.webp");
    expect([hero.getAttribute("width"), hero.getAttribute("height"), hero.getAttribute("loading")]).toEqual(["1440", "900", null]);
    expect(hero.getAttribute("alt")).toMatch(/^The desktop of an ADE Computer: /);
    webp("computer-work.webp");
    for (const name of THREE) {
      const img = home.querySelector(`#computer img[src="/assets/img/computer-${name}.webp"]`)!;
      expect(img, name).not.toBeNull();
      expect([img.getAttribute("width"), img.getAttribute("height"), img.getAttribute("loading")]).toEqual(["1080", "675", "lazy"]);
      expect(img.getAttribute("alt")).toMatch(new RegExp(`^The desktop of the computer ${name}: `));
      webp(`computer-${name}.webp`);
    }
  });
  it("many_computers: three windows, each with its computer's name and running", () => {
    const wins = [...home.querySelectorAll("#computer .vc-many .vc-window")];
    expect(wins.map((w) => said(w.querySelector(".vc-wbar .vc-mono")))).toEqual(THREE);
    for (const w of wins) expect(said(w.querySelector(".vc-wbar .vc-row:last-child"))).toBe("running");
    expect(said(home.querySelector("#computer figure figcaption"))).toBe("One runs many tasks. Add more to keep customers apart.");
    expect(existsSync(join(BUILT, "assets/img/computer-setup.webp"))).toBe(false);
  });
});

describe("vc_mascot", () => {
  it("the logo as an agent sits on the hero's window, drawn in inline SVG, with no script", () => {
    const m = home.querySelector("#top .vc-live > .mascot")!;
    expect(m).not.toBeNull();
    expect(m.getAttribute("aria-hidden")).toBe("true");
    expect(m.querySelector("script")).toBeNull();
    const svg = m.querySelector("svg")!;
    expect([svg.getAttribute("width"), svg.getAttribute("height"), svg.getAttribute("viewBox")]).toEqual(["150", "160", "0 0 120 128"]);
    expect(svg.querySelector('.mbody path[d="M60 18 L98.1 40 V84 L60 106 L21.9 84 V40 Z"]')).not.toBeNull();
    expect(svg.querySelectorAll("circle.mn").length).toBe(3);
    expect(svg.querySelectorAll(".mlook .meyes rect").length).toBe(2);
    expect(svg.querySelector('path[d="M47 66 L56 73 L47 80"]')).not.toBeNull();
    expect(svg.querySelector("rect.mcur")).not.toBeNull();
    expect(svg.querySelector("circle.mring")).not.toBeNull();
    expect(texts(".mascot .mw")).toEqual(["Planning…", "Building…", "Tests passed ✓"]);
  });

  it("CSS keyframes make it float, blink, pulse its nodes in turn, blink the cursor and cross-fade the bubble", () => {
    const flat = css.replace(/\s+/g, "");
    for (const k of ["mbob", "msh", "mlook", "mblink", "mnode", "mring", "blink"]) expect(css, k).toMatch(new RegExp(`@keyframes ${k}\\b`));
    expect(flat).toContain(".mn2{animation-delay:.8s}");
    expect(flat).toContain(".mn3{animation-delay:1.6s}");
    expect(flat).toContain("@keyframesmw1{0%,30%{opacity:1;transform:none}33%,96%{opacity:0;transform:translateY(-6px)}97%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:none}}");
    expect(flat).toContain("@keyframesmw2{0%,30%{opacity:0;transform:translateY(6px)}33%,63%{opacity:1;transform:none}66%,100%{opacity:0;transform:translateY(-6px)}}");
    expect(flat).toContain("@keyframesmw3{0%,63%{opacity:0;transform:translateY(6px)}66%,97%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-6px)}}");
    // Phones keep it (story W-mascot-mobile): smaller, with room under the hero text.
    expect(flat).not.toMatch(/\.mascot\{display:none/);
    expect(flat).toContain("@media(max-width:640px){.mascot{top:-104px}.vc-msvg{width:100px;height:107px}.vc-hero-grid{row-gap:112px}}");
    // Above the window's top-right corner, as the design places it, with room above the window when the columns stack.
    expect(flat).toMatch(/\.mascot\{position:absolute;right:0;top:-150px;z-index:2;/);
    expect(flat).toMatch(/\.vc-hero-grid\{[^}]*gap:170px48px;/);
  });
});

describe("vc_retired", () => {
  it("the old hero drawing, persona and scenario includes, their CSS and their tests are gone", () => {
    for (const f of ["hero-computer", "scene-alvin", "scene-jan", "scene-mentor", "scene-robert", "scene-sam", "scene-team"]) {
      expect(existsSync(join(SITE, "_includes", `${f}.html`)), f).toBe(false);
    }
    for (const t of ["siteHero", "siteFlow", "sitePersona", "siteScenarios", "siteScenariosStage", "siteScenarioAnimations", "siteScenarioWebkit", "siteStorage"]) {
      expect(existsSync(resolve(__dirname, `${t}.test.ts`)), t).toBe(false);
    }
    expect(css).not.toMatch(/\.hx-|\.scn-|hero-computer|\.storage|\.trust\b|\.persona|#scenarios|\.problem\b/);
    // The old anchors are gone and nothing links to them.
    for (const a of ["how-it-works", "scenarios", "storage", "trust", "persona"]) {
      expect(home.getElementById(a), a).toBeNull();
      for (const page of ["get-started/index.html", "paper/index.html", "shipped/index.html", "index.html"]) {
        expect(readBuilt(page), `${page} links /#${a}`).not.toContain(`/#${a}"`);
      }
    }
  });
});

/* ---------- In real browsers: vc_motion and vc_layout ---------- */

const TYPES: Record<string, string> = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png",
  ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".json": "application/json",
};
let server: Server;
let origin = "";
const browsers: Record<string, Browser> = {};
const ENGINES = ["chromium", "webkit"] as const;

beforeAll(async () => {
  server = createServer((req, res) => {
    let file = normalize(join(BUILT, decodeURIComponent((req.url ?? "/").split("?")[0])));
    if (!file.startsWith(BUILT)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const addr = server.address();
  origin = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
  for (const [name, type] of [["chromium", chromium], ["webkit", webkit]] as [string, BrowserType][]) {
    browsers[name] = await type.launch();
  }
}, 60_000);

afterAll(async () => {
  await Promise.all(Object.values(browsers).map((b) => b.close()));
  await new Promise((ok) => server?.close(ok));
});

type Opts = { width: number; scheme: "light" | "dark"; reduce: boolean };
async function open(engine: string, { width, scheme, reduce }: Opts): Promise<Page> {
  const ctx = await browsers[engine].newContext({
    viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: reduce ? "reduce" : "no-preference",
  });
  const page = await ctx.newPage();
  await page.goto(`${origin}/`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** Elements meant to stay unseen once nothing moves (a pulse ring and the bubble's earlier words). */
const STILL_HIDDEN = ".mring, .mw1, .mw2, .msh";

describe("vc_motion", () => {
  it("site.js draws no animation: every animation on the page is CSS", () => {
    expect(js).not.toMatch(/requestAnimationFrame|\.animate\(|setInterval/);
  });

  for (const engine of ENGINES) {
    it(`${engine}: CSS animates the page; under reduced motion nothing moves and each element shows its last frame`, async () => {
      const moving = await open(engine, { width: 1280, scheme: "light", reduce: false });
      const live = await moving.evaluate(() => {
        const all = document.getAnimations();
        const marks: string[] = [];
        document.querySelectorAll("*").forEach((el, i) => {
          if (getComputedStyle(el).animationName !== "none") marks.push(String(i));
        });
        return {
          count: all.length,
          css: all.every((a) => a instanceof CSSAnimation || a instanceof CSSTransition),
          marks,
        };
      });
      expect(live.count).toBeGreaterThan(20);
      expect(live.css).toBe(true);
      await moving.context().close();

      const still = await open(engine, { width: 1280, scheme: "light", reduce: true });
      const r = await still.evaluate(({ marks, hidden }) => {
        const els = [...document.querySelectorAll("*")];
        const moving = els.filter((el) => getComputedStyle(el).animationName !== "none").map((el) => el.tagName + "." + el.getAttribute("class"));
        const op = (sel: string) => [...document.querySelectorAll(sel)].map((e) => getComputedStyle(e).opacity);
        const notShown = marks.map((m) => els[Number(m)]).filter((el) => !el.matches(hidden) && !el.closest("[hidden]"))
          .filter((el) => getComputedStyle(el).opacity !== "1" || !["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(el).transform))
          .map((el) => el.tagName + "." + el.getAttribute("class"));
        const word = [...document.querySelectorAll(".mascot .mw")].filter((e) => getComputedStyle(e).opacity === "1").map((e) => e.textContent);
        return {
          animations: document.getAnimations().length, moving, notShown, word,
          mring: op(".mring"),
        };
      }, { marks: live.marks, hidden: STILL_HIDDEN });
      expect(r.animations).toBe(0);
      expect(r.moving).toEqual([]);
      expect(r.notShown).toEqual([]);
      expect(r.word).toEqual(["Tests passed ✓"]);
      expect(r.mring.every((o) => o === "0")).toBe(true);
      await still.context().close();
    }, 60_000);
  }
});

/**
 * Text under 13px, and text under 4.5:1 against what is behind it, measured in the page. HTML text is held against
 * its ancestors' backgrounds, blended; SVG text against the last filled shape drawn under it, else the SVG's own
 * ground. The scale an SVG is drawn at counts, so a diagram shrunk to fit a phone is measured as it is seen.
 * The one exception is the seal's ring of words, a 100px badge drawn as the mockup has it (see the story's notes).
 */
async function measure(page: Page) {
  return page.evaluate(() => {
    type RGBA = [number, number, number, number];
    const parse = (c: string): RGBA | null => {
      const n = c.match(/[\d.]+/g);
      if (!n || !/^rgb/.test(c)) return null;
      return [+n[0], +n[1], +n[2], n[3] === undefined ? 1 : +n[3]];
    };
    const over = (top: RGBA, under: RGBA): RGBA => {
      const a = top[3];
      return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1];
    };
    const lum = ([r, g, b]: RGBA) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (a: RGBA, b: RGBA) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    };
    const opacity = (el: Element) => {
      let o = 1;
      for (let e: Element | null = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
      return o;
    };
    const htmlGround = (el: Element): RGBA => {
      const chain: Element[] = [];
      for (let e: Element | null = el; e; e = e.parentElement) chain.unshift(e);
      let bg: RGBA = [255, 255, 255, 1];
      for (const e of chain) {
        const c = parse(getComputedStyle(e).backgroundColor);
        if (c && c[3] > 0) bg = over(c, bg);
      }
      return bg;
    };
    const svgGround = (text: SVGGraphicsElement): RGBA => {
      const svg = text.ownerSVGElement!;
      let bg = htmlGround(svg);
      const r = text.getBoundingClientRect();
      const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
      for (const s of svg.querySelectorAll("rect, circle, ellipse, polygon, path")) {
        if (!(s.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
        const cs = getComputedStyle(s);
        const fill = parse(cs.fill);
        if (!fill || cs.display === "none") continue;
        const b = s.getBoundingClientRect();
        if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) continue;
        fill[3] *= +cs.fillOpacity * opacity(s);
        if (fill[3] > 0) bg = over(fill, bg);
      }
      return bg;
    };
    const small: string[] = [];
    const faint: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set<Element>();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent!.trim()) continue;
      const el = n.parentElement!;
      if (seen.has(el) || el.closest("script, style, title, .seal")) continue;
      seen.add(el);
      const cs = getComputedStyle(el);
      const r = el.getClientRects();
      if (!r.length || cs.visibility === "hidden" || el.closest("[hidden]")) continue;
      if (Math.max(...[...r].map((x) => x.width)) <= 1) continue; // visually hidden (.sr-only)
      const o = opacity(el);
      if (o === 0) continue;
      const label = `${el.tagName.toLowerCase()} "${n.textContent!.trim().slice(0, 40)}"`;
      const isSvg = el instanceof SVGElement;
      let size = parseFloat(cs.fontSize);
      if (isSvg) {
        const m = (el as unknown as SVGGraphicsElement).getScreenCTM()!;
        size *= Math.hypot(m.a, m.b);
      }
      if (size < 12.95) small.push(`${label} ${size.toFixed(1)}px`);
      const fg = parse(isSvg ? cs.fill : cs.color);
      if (!fg) continue;
      fg[3] *= o;
      const bg = isSvg ? svgGround(el as unknown as SVGGraphicsElement) : htmlGround(el);
      const c = ratio(over(fg, bg), bg);
      if (c < 4.5) faint.push(`${label} ${c.toFixed(2)}:1`);
    }
    const doc = document.scrollingElement!;
    return { small, faint, overflow: doc.scrollWidth - doc.clientWidth };
  });
}

describe("vc_layout", () => {
  for (const engine of ENGINES) {
    for (const width of [1280, 390]) {
      for (const scheme of ["light", "dark"] as const) {
        it(`${engine} ${width}px ${scheme}: nothing overflows sideways, no text under 13px, text contrast at least 4.5:1`, async () => {
          const moving = await open(engine, { width, scheme, reduce: false });
          expect(await moving.evaluate(() => document.scrollingElement!.scrollWidth - document.scrollingElement!.clientWidth)).toBeLessThanOrEqual(0);
          await moving.context().close();
          const page = await open(engine, { width, scheme, reduce: true });
          const m = await measure(page);
          expect(m.overflow).toBeLessThanOrEqual(0);
          expect(m.small).toEqual([]);
          expect(m.faint).toEqual([]);
          if (width === 390) {
            // The seal stays a circle when the floating badges stack on a phone.
            const seal = await page.evaluate(() => {
              const r = document.querySelector(".seal")!.getBoundingClientRect();
              return [Math.round(r.width), Math.round(r.height)];
            });
            expect(seal[0]).toBe(seal[1]);
            expect(seal[0]).toBe(100);
          } else {
            // The Telegram toast and the mascot, which owns the window's bottom-right corner, never cover each other.
            const hit = await page.evaluate(() => {
              const t = document.querySelector(".toast")!.getBoundingClientRect();
              return [...document.querySelectorAll(".mascot > *")].some((p) => {
                const r = p.getBoundingClientRect();
                return r.left < t.right && t.left < r.right && r.top < t.bottom && t.top < r.bottom;
              });
            });
            expect(hit).toBe(false);
          }
          await page.context().close();
        }, 90_000);
      }
    }
  }
});

describe("vc_mascot_place", () => {
  for (const engine of ENGINES) {
    it(`${engine}: at 1280, 1060, 900, 600, 400 and 360 the mascot is shown, covers nothing in the hero and is not cut off`, async () => {
      for (const width of [1280, 1060, 900, 600, 400, 360]) {
        const page = await open(engine, { width, scheme: "light", reduce: true });
        const r = await page.evaluate(() => {
          const box = (e: Element) => e.getBoundingClientRect();
          // The drawn parts: the speech bubble and the body. Its faint ground shadow may touch the agents card, as in the design.
          const parts = [...document.querySelectorAll(".mascot .vc-bubble, .mascot .mbody")].map(box);
          const others = [
            ...document.querySelectorAll("#top .vc-hcopy > *, #top .vc-window, #top .vc-live > .fy, #top .vc-live > .toast"),
          ];
          const hits = others
            .filter((o) => parts.some((p) => { const b = box(o); return p.left < b.right && b.left < p.right && p.top < b.bottom && b.top < p.bottom; }))
            .map((o) => o.className || o.tagName);
          const hero = box(document.querySelector("#top")!);
          const top = Math.min(...parts.map((p) => p.top));
          return { hits, clipped: top < hero.top, shown: getComputedStyle(document.querySelector(".mascot")!).display !== "none" };
        });
        expect(r, `${width}px`).toEqual({ hits: [], clipped: false, shown: true });
        await page.context().close();
      }
      // Phones (story W-mascot-mobile): drawn smaller, with room under the hero text.
      const narrow = await open(engine, { width: 400, scheme: "light", reduce: true });
      expect(await narrow.evaluate(() => {
        const svg = document.querySelector(".mascot .vc-msvg")!.getBoundingClientRect();
        return [Math.round(svg.width), Math.round(svg.height), getComputedStyle(document.querySelector(".vc-hero-grid")!).rowGap];
      })).toEqual([100, 107, "112px"]);
      await narrow.context().close();
    }, 120_000);
  }
});

/* ---------- Story W-hero-gap: the hero sits close under the menu ---------- */

describe("vc_hero_top_gap", () => {
  for (const engine of ENGINES) {
    it(`${engine}: at 1440, 1280, 900 and 390 the hero's label starts 24 to 48px under the menu`, async () => {
      for (const width of [1440, 1280, 900, 390]) {
        const page = await open(engine, { width, scheme: "light", reduce: true });
        const gap = await page.evaluate(() =>
          document.querySelector("#top .vc-pill-label")!.getBoundingClientRect().top -
          document.querySelector("header.vc-header")!.getBoundingClientRect().bottom);
        expect(gap, `${width}px`).toBeGreaterThanOrEqual(24);
        expect(gap, `${width}px`).toBeLessThanOrEqual(48);
        await page.context().close();
      }
    }, 90_000);
  }
});

/* ---------- Story W-version-c-fit: the home page fits, links the paper, and names its models ---------- */

const MODELS = "Works on Anthropic Frontier Models and Claude Code.";
const design = readFileSync(resolve(__dirname, "../docs/design/version-c.dc.html"), "utf8");

describe("fit_paper", () => {
  it("the menu has Paper between Security and GitHub, and the footer's Trust column has The technical paper", () => {
    expect(texts(".vc-header nav a")).toEqual(
      ["Product", "How it works", "Apps", "Security", "Paper", "GitHub", "Ask us to set one up"]);
    const paper = [...home.querySelectorAll(".vc-header nav a")].find((a) => said(a) === "Paper")!;
    expect(paper.getAttribute("href")).toBe("/paper/");
    const trust = home.querySelector('footer.vc-footer nav[aria-label="Trust"]')!;
    const link = [...trust.querySelectorAll("a")].find((a) => said(a) === "The technical paper");
    expect(link?.getAttribute("href")).toBe("/paper/");
    expect(existsSync(join(BUILT, "paper/index.html"))).toBe(true);
  });
});

describe("fit_no_partner", () => {
  it("the home page names no partner programme and shows no badge; the other pages keep their footer sentence", () => {
    for (const s of ["Partner Network", "Certified Services Partner", "partner-badge.png"]) expect(html, s).not.toContain(s);
    expect(existsSync(join(SITE, "assets/img/partner-badge.png"))).toBe(false);
    expect(css).not.toMatch(/\.vc-partner|\.vc-badge/);
    const paper = new JSDOM(readBuilt("paper/index.html")).window.document;
    expect(paper.querySelector("footer .built-on")?.textContent).toBe("From the Engineering Practices at AR Data Intelligence Solutions Inc.");
  });
});

describe("fit_models", () => {
  it("the hero says which frontier models ADE works with, in the words of docs/messaging.md", () => {
    const hero = home.querySelector("#top")!;
    const line = [...hero.querySelectorAll("p")].filter((p) => said(p).includes("Frontier Models"));
    expect(line.map((p) => said(p))).toEqual([MODELS]);
    expect(said(hero).split(MODELS).length).toBe(2);
    expect(plain(messaging)).toContain(MODELS);
  });
});

describe("fit_no_hscroll", () => {
  for (const engine of ENGINES) {
    for (const scheme of ["light", "dark"] as const) {
      it(`${engine} ${scheme}: from 360 to 1440px the home page never scrolls sideways`, async () => {
        const page = await open(engine, { width: 360, scheme, reduce: false });
        const wide: string[] = [];
        for (const width of [360, 400, 600, 900, 1024, 1280, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForTimeout(50);
          const [sw, vw] = await page.evaluate(() => [document.scrollingElement!.scrollWidth, window.innerWidth]);
          if (sw > vw) wide.push(`${width}px: scrollWidth ${sw}`);
        }
        expect(wide).toEqual([]);
        await page.context().close();
      }, 60_000);
    }
  }
});

describe("fit_design", () => {
  it("the design file links the paper, drops the badge, names the models and fits the diagram, with no email address", () => {
    expect(design).toMatch(/href="\/paper\/"/);
    expect(design).not.toContain("Partner Network");
    expect(plain(new JSDOM(design).window.document.body.textContent ?? "")).toContain(MODELS);
    expect(design).not.toMatch(/min-width:\s*1120px/);
    expect(design).not.toMatch(/mailto|preview@/i);
    expect(design).not.toMatch(/[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}\b/i);
  });
});

describe("fit_learns", () => {
  it("the page says what self-improving means, as ade-brain's bin/learn does it, and no keys number", () => {
    const line = "They learn from your corrections, with your OK.";
    expect(said(home.querySelector("#how"))).toContain(line);
    expect(plain(messaging)).toContain(line);
    for (const [what, text] of [["page", plain(home.querySelector("main")!.textContent!)], ["messaging", messaging], ["design", design]]) {
      expect(text, what).not.toContain("keys typed into a chat");
    }
    // The claim is ade-brain's: bin/learn keeps rules from the person's corrections, each loaded only once they confirm it.
    const learn = readRepo("brain", "bin/learn");
    expect(learn).toContain("bin/learn feedback");
    expect(learn).toContain("Every capture waits: it loads only once the person confirms it.");
  });
});

/** Stories W-home-dec9 and W-simple: what the ADE terminal card's foot says, and what an agent can be given. */
const TERMINAL_FOOT = "macOS and Linux · no account, no telemetry";

describe("home_terminal_card", () => {
  it("each app card is one line, one install command where there is one, and the ADE terminal's foot is docs/messaging.md's", () => {
    const cards = [...home.querySelectorAll("#apps .vc-app")];
    expect(cards.map((c) => said(c.querySelector("h3")))).toEqual(["ade-terminal", "ade-cli", "ade-computer", "ade-browser-extension"]);
    for (const c of cards) expect(c.querySelectorAll("p").length).toBe(1);
    // Only Get started shows ADE Computer's commands; the extension is added from the store.
    expect(cards.map((c) => c.querySelectorAll(".vc-copyrow code").length)).toEqual([1, 1, 0, 0]);
    const hrefs = (c: Element) => [...c.querySelectorAll(".vc-links a")].map((a) => a.getAttribute("href"));
    expect(hrefs(cards[2])).toContain("https://github.com/better-ade/ade-computer");
    expect(hrefs(cards[3])).toEqual([
      "https://chromewebstore.google.com/detail/ade-browser/jmkpcbgejknmjahabngijjcgnaodpcbj",
      "https://github.com/better-ade/ade-browser-extension",
    ]);
    expect(said(cards[0].querySelector(".vc-app-foot > span:first-child"))).toBe(TERMINAL_FOOT);
    expect(plain(messaging)).toContain(TERMINAL_FOOT);
  });
});

/** Story W-browser-extension: each claim is held to the hub's side of the extension (ade-brain). */
describe("browser_section", () => {
  const sec = home.querySelector("#browser")!;
  const points = [
    "Your agent asks for a tab. You check its code and share one.",
    "Each click and key press asks you first. Stop ends it at once.",
    "Automation mode, off by default: its own tabs, any site, no prompts. It never types into a password field.",
  ];

  it("says how a tab is shared, what asks and what automation mode does, in the words of docs/messaging.md", () => {
    expect(texts(".vc-checks li", sec)).toEqual(points);
    const words = [...points, said(sec.querySelector(".vc-head > p:last-child")), said(sec.querySelector("figcaption")), "Needs ADE on the same computer."];
    for (const w of words) {
      expect(said(sec), w).toContain(w);
      expect(plain(messaging), w).toContain(w);
    }
    expect(said(sec)).not.toMatch(/everything asks|every act|reading asks/i);
  });

  it("each claim is what ade-brain's main does", () => {
    const contract = plain(readRepo("brain", ".ade/context/browser-extension.md"));
    for (const tool of ["browser_click", "browser_type", "browser_press_key"]) expect(contract).toMatch(new RegExp(`Ask rules[^.]*${tool}`));
    expect(contract).toContain("No read asks.");
    expect(contract).toContain("The person's Stop");
    expect(contract).toContain("only a stored `true` is on");
    expect(contract).toContain("never into a password or secret field");
    expect(plain(readRepo("brain", "README.md"))).toContain("automation mode, off by default");
  });

  it("links the store and the source, and its picture is the site's own file, sized and described", () => {
    expect([...sec.querySelectorAll("a")].map((a) => [said(a), a.getAttribute("href")])).toEqual([
      ["Add to Chrome or Brave", "https://chromewebstore.google.com/detail/ade-browser/jmkpcbgejknmjahabngijjcgnaodpcbj"],
      ["Source", "https://github.com/better-ade/ade-browser-extension"],
    ]);
    const img = sec.querySelector("img")!;
    expect(["src", "width", "height", "loading"].map((a) => img.getAttribute(a))).toEqual(["/assets/img/browser-shared-tab.webp", "1216", "500", "lazy"]);
    expect(img.getAttribute("alt")!.length).toBeGreaterThan(40);
    const bytes = readFileSync(join(BUILT, "assets/img/browser-shared-tab.webp"));
    expect(bytes.subarray(8, 12).toString()).toBe("WEBP");
    expect(bytes.length).toBeLessThan(150_000);
  });
});

describe("home_available_now", () => {
  it("People lead names the three trackers and Google Drive, a ready ade-skills recipe", () => {
    const line = "Give it your repos, ClickUp, Jira, Linear, Google Drive.";
    expect(said(home.querySelector("#how .vc-soft-card"))).toContain(line);
    expect(plain(messaging)).toContain(line);
    const recipe = JSON.parse(readRepo("skills", "plugins/guard/connectors/google-drive.json"));
    expect(recipe.title).toBe("Google Drive");
    expect(recipe.state).toBe("ready");
  });
});
