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

/** The mockup's sections, in its order: the element that holds each, and its heading. */
const SECTIONS: [string, string][] = [
  [".vc-announce", ""],
  ["header.vc-header", ""],
  ["main > section#top", "People lead. Agents do the work. Every result is verified."],
  ["main > section.vc-works", ""],
  ["main > section#product", ""],
  ["main > section#copilot", "One lead agent, everything it needs."],
  ["main > section#how", "You own the judgment."],
  ["main > section#computer", "One ADE Computer per engagement."],
  ["main > section#verified", "Done means the tests passed."],
  ["main > section#apps", "The app and the command."],
  ["main > section#channels", "Talk to it where you are."],
  ["main > section#security", "Control by default."],
  ["main > section#cost", ""],
  ["main > section#start", "Lead the work. Ship it verified."],
  ["footer.vc-footer", ""],
];
const H3S = [
  "Pick a persona", "Give it access", "One hub per customer", "Run it anywhere", "Pick your role",
  "A clear prompt", "Deep work", "ade dispatch", "A second opinion",
  "Every hub, one page", "Watch the agent's browser", "It learns how you work",
  "Available now", "Every change leaves a record", "ADE terminal", "ade",
  "Machines you control", "Keys in secure storage", "Clients stay apart", "Your yes on risk",
  "A record of every change", "Client data, client terms", "Guarded chat", "Open source",
  "Cost", "Setup", "Your team", "Client data",
];

describe("vc_sections", () => {
  it("the home page has the mockup's sections in its order, one h1, and each heading as the mockup words it", () => {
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
    // The labels, the announcement and the numbers, word for word.
    expect(said(home.querySelector(".vc-announce"))).toBe("The ADE Computer early preview is open. Ask for one");
    expect(texts("#product .vc-num")).toEqual([
      "30+ projects delivered with ADE", "13 personas, ready to use", "3 AI providers, chosen per role",
      "3 trackers: ClickUp, Jira, Linear", "0 keys typed into a chat",
    ]);
    expect(texts(".vc-eyebrow")).toEqual([
      "ADE Computer · early preview", "Inside ADE", "01 · People lead", "02 · Agents do the work",
      "03 · Every result is verified", "The apps", "Channels", "Security and governance",
    ]);
    expect(texts(".vc-header nav a")).toEqual(["Product", "How it works", "Apps", "Security", "Channels", "GitHub", "Ask for a preview"]);
    expect(texts(".vc-runs li strong")).toEqual(["Mini PCs", "Raspberry Pi", "Laptops", "Desktop computers", "ADE Computer cloud"]);
    expect(texts(".vc-works ul:not([aria-hidden]) li")).toEqual(
      ["Claude", "DeepSeek", "Gemini", "ClickUp", "Jira", "Linear", "Telegram", "Docker", "macOS", "Ubuntu"]);
    expect(texts("#how .vc-pick button")).toEqual(["Small agency", "Solo consultancy", "On call", "A team of three"]);
    expect(texts("#verified .vc-chips li strong")).toEqual(["Ticket", "Build", "Review", "Verified", "Done"]);
    expect(texts("#channels .vc-chan strong")).toEqual(["Telegram", "Terminal", "Slack", "Discord", "Teams"]);
    expect(said(home.querySelector("#security .vc-used"))).toBe("Used on real work: ardata's client projects, CAIDen's agents, ardata academy.");
    // "Soon" and "Planned" read as Coming; neither word is left on the page.
    expect(plain(home.querySelector("main")!.textContent!)).not.toMatch(/\bSoon\b|\bsoon\b|\bPlanned\b/);
    expect(said(home.querySelector("#computer .vc-head > p:last-child"))).toBe(
      "An Ubuntu desktop with ADE inside: a mini PC, your own cloud VM, or a container on your Docker. Hosted: Coming.");
  });

  it("the persona picker holds the mockup's four people, four steps each, in the page", () => {
    const panels = [...home.querySelectorAll("#how .vc-steps")];
    expect(panels.length).toBe(4);
    expect(panels.filter((p) => p.hasAttribute("hidden")).length).toBe(3);
    expect(home.querySelector("#how [aria-live='polite'] .vc-steps")).not.toBeNull();
    expect(texts("strong", panels[0])).toEqual(["One hub per client", "Tickets to agents", "Reviews by risk", "Delivers with proof"]);
    expect(texts("span", panels[0]).filter((t) => !t.startsWith("Step"))).toEqual([
      "Code, rules and keys kept apart.", "ade dispatch starts low and medium risk; high risk waits for you.",
      "Deep review only where it matters.", "Each change carries its test output."]);
    expect(texts("strong", panels[1])).toEqual(["One hub per client", "Gets a team's process", "Works from anywhere", "Ships like a team"]);
    expect(texts("strong", panels[2])).toEqual(["Gets paged", "Asks from the phone", "The SRE agent digs in", "Stays in control"]);
    expect(texts("span", panels[2])).toContain("“check why the API is slow”");
    expect(texts("strong", panels[3])).toEqual(["One shared hub", "Shared memory", "Own agents, own keys", "One bar for Done"]);
    expect(texts("span", panels[3])).toContain("Joined with ade hub import --share.");
    const buttons = [...home.querySelectorAll("#how .vc-pick button")];
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "false", "false", "false"]);
    expect(home.querySelector("#how .vc-pick")!.getAttribute("role")).toBe("group");
    expect(home.querySelector("#how .vc-pick")!.getAttribute("aria-label")).toBe("Who you are");
    expect(js).toMatch(/vc-pick/);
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
  it("every 'Ask for' link is a data-preview-mail link that falls back to the issue form", () => {
    const asks = [...home.querySelectorAll("a")].filter((a) => /^Ask for/.test(said(a)));
    expect(asks.map((a) => said(a))).toEqual([
      "Ask for one", "Ask for a preview", "Ask for an early preview", "Ask for an early preview", "Ask for a preview"]);
    for (const a of asks) {
      expect(a.getAttribute("href")).toBe(FORM_URL);
      expect(a.hasAttribute("data-preview-mail")).toBe(true);
    }
    expect(home.querySelector("#preview")!.hasAttribute("data-preview-mail")).toBe(true);
    expect(html).not.toMatch(/#preview-mail|mailto:/);
  });
});

describe("vc_truth", () => {
  const cli = readRepo("cli", "ade");
  const term = texts(".vc-term .vc-tl");

  it("the terminal's lines are ade-cli's own, and its commands are real", () => {
    expect(term).toEqual([
      "$ ade setup", "All set: your hub shop is ready (~/hubs/shop).",
      "$ ade work projects/api", "ade: projects/api is a tab in ade-shop-3f9a1c; ade ui shows it",
      "$ ade web", "ade web: the dashboard of the hub shop is open in your browser (read-only).",
    ]);
    expect(cli).toContain('echo "All set: your hub $(hub_label "$hub") is ready ($(tilde "$hub"))."');
    expect(cli).toContain('echo "ade: ${tab:-the focus work} is a tab in $s; ade ui shows it"');
    expect(cli).toMatch(/ui_session[\s\S]{0,400}ade-/);
    expect(cli).toContain('say("the dashboard of the hub %s is open in your browser (read-only)." % hide(LABEL))');
    expect(cli).toMatch(/"ade web: %s\\n"|"ade web: " \+ msg/);
    // Each command the page names is an entry in `ade --help` (an indented "  <command>  …" line, or "ade <command>").
    const start = cli.indexOf("usage()");
    const help = cli.slice(start, cli.indexOf("\nHELP\n", start));
    for (const c of ["setup", "work", "web", "init", "dispatch"]) expect(help, c).toMatch(new RegExp(`^\\s+(ade )?${c}\\s`, "m"));
  });

  it("the setup steps, the personas and the shared hub match the repos", () => {
    const steps = cli.match(/^GUIDE_STEPS="([^"]+)"/m)![1].split(" ");
    const optional = cli.match(/^GUIDE_OPTIONAL="([^"]+)"/m)![1].split(" ");
    expect(said(home.querySelector("#cost")).includes(
      `ade setup: ${steps.length} checked steps to a working hub, ${optional.length} of them optional.`)).toBe(true);
    const personas = readdirSync(resolve(REPOS.brain, "personas")).filter((f) => f.endsWith(".md"));
    expect(said(home.querySelector("#product"))).toContain(`${personas.length} personas, ready to use`);
    for (const p of ["tech-lead.md", "staff-software-engineer.md", "fractional-cto.md"]) expect(personas).toContain(p);
    expect(said(home.querySelector("#how"))).toContain(`fractional CTO and ${personas.length - 3} more, or your own.`);
    expect(cli).toMatch(/ade hub import <url\|path> \[--share\|/);
  });

  it("each unmerged item carries a Coming label", () => {
    const coming = (el: Element | null) => !!el && (!!el.querySelector(".coming") || !!el.closest("li, article")?.querySelector(".coming"));
    const cloud = [...home.querySelectorAll(".vc-runs li")].find((li) => said(li).startsWith("ADE Computer cloud"))!;
    expect(coming(cloud)).toBe(true);
    for (const h of ["Every hub, one page", "Watch the agent's browser"]) {
      const h3 = [...home.querySelectorAll("#computer h3")].find((e) => said(e) === h)!;
      expect(coming(h3), h).toBe(true);
    }
    expect([...home.querySelectorAll("#channels .vc-chan")].filter((c) => c.querySelector(".coming")).map((c) => said(c.querySelector("strong"))))
      .toEqual(["Slack", "Discord", "Teams"]);
    expect(home.querySelector("#computer .vc-head p .coming")).not.toBeNull();
    for (const c of home.querySelectorAll(".coming")) expect(said(c)).toBe("Coming");
    const truth = readFileSync(resolve(__dirname, "siteTruth.test.ts"), "utf8");
    for (const s of ["story M4", "story V6", "ADE Computer in the cloud"]) expect(truth).toContain(s);
  });
});

describe("vc_images", () => {
  const png = (file: string) => {
    const b = readFileSync(join(SITE, file));
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };
  it("the partner badge and the terminal screenshot are the site's own files, sized, with the mockup's alt", () => {
    const badges = [...home.querySelectorAll('img[src="/assets/img/partner-badge.png"]')];
    expect(badges.map((b) => [b.getAttribute("width"), b.getAttribute("height")])).toEqual([["174", "55"], ["150", "47"]]);
    for (const b of badges) expect(b.getAttribute("alt")).toBe("Certified Services Partner, Claude Partner Network");
    expect(png("assets/img/partner-badge.png")).toEqual([600, 190]);
    const shot = home.querySelector('img[src="/assets/img/ade-terminal.webp"]')!;
    expect(shot).not.toBeNull();
    expect([shot.getAttribute("width"), shot.getAttribute("height"), shot.getAttribute("loading")]).toEqual(["1440", "900", "lazy"]);
    expect(shot.getAttribute("alt")).toBe(
      "The ADE terminal: tabs api, web and claude; two split panes running git log and npm test; a live Markdown preview of the plan; and the Thoughts scratchpad below, with Send to Terminal.");
    expect(said(shot.closest("figure")!.querySelector("figcaption"))).toBe("The app itself: split panes, a live preview, and the scratchpad below.");
    for (const f of ["assets/img/partner-badge.png", "assets/img/ade-terminal.webp"]) expect(existsSync(join(BUILT, f)), f).toBe(true);
    for (const img of home.querySelectorAll("img")) expect(img.getAttribute("src")!.startsWith("/assets/"), img.getAttribute("src")!).toBe(true);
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
    // The lead agent in the Inside ADE diagram has the same eyes.
    expect(home.querySelectorAll("#copilot svg g.meyes2 rect").length).toBe(2);
    expect(home.querySelector("#copilot svg rect.mcur")).not.toBeNull();
  });

  it("CSS keyframes make it float, blink, pulse its nodes in turn, blink the cursor and cross-fade the bubble", () => {
    const flat = css.replace(/\s+/g, "");
    for (const k of ["mbob", "msh", "mlook", "mblink", "mnode", "mring", "blink"]) expect(css, k).toMatch(new RegExp(`@keyframes ${k}\\b`));
    expect(flat).toContain(".mn2{animation-delay:.8s}");
    expect(flat).toContain(".mn3{animation-delay:1.6s}");
    expect(flat).toContain("@keyframesmw1{0%,30%{opacity:1;transform:none}33%,96%{opacity:0;transform:translateY(-6px)}97%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:none}}");
    expect(flat).toContain("@keyframesmw2{0%,30%{opacity:0;transform:translateY(6px)}33%,63%{opacity:1;transform:none}66%,100%{opacity:0;transform:translateY(-6px)}}");
    expect(flat).toContain("@keyframesmw3{0%,63%{opacity:0;transform:translateY(6px)}66%,97%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-6px)}}");
    expect(flat).toMatch(/@media\(max-width:640px\)\{\.mascot\{display:none(!important)?\}/);
    // Above the window's top-right corner, as the design places it, with room above the window when the columns stack.
    expect(flat).toMatch(/\.mascot\{position:absolute;right:0;top:-150px;z-index:2;/);
    expect(flat).toMatch(/\.vc-hero-grid\{[^}]*gap:170px48px;/);
    expect(flat).toMatch(/@media\(max-width:640px\)\{\.mascot\{display:none(!important)?\}\.vc-hero-grid\{row-gap:48px\}/);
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

/** Elements meant to stay unseen once nothing moves (a pulse ring, the packets, the earlier status lines and words). */
const STILL_HIDDEN = ".mring, .pk, .st:not(.stl), .mw1, .mw2, .msh";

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
          mring: op(".mring"), shown: op(".pop, .dl, .stl"),
          twin: getComputedStyle(document.querySelector(".mq ul[aria-hidden]")!).display,
        };
      }, { marks: live.marks, hidden: STILL_HIDDEN });
      expect(r.animations).toBe(0);
      expect(r.moving).toEqual([]);
      expect(r.notShown).toEqual([]);
      expect(r.word).toEqual(["Tests passed ✓"]);
      expect(r.mring.every((o) => o === "0")).toBe(true);
      expect(r.shown.every((o) => o === "1")).toBe(true);
      expect(r.twin).toBe("none");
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
    it(`${engine}: at 1280, 1060 and 900 the mascot covers nothing in the hero and is not cut off; at 600 it is hidden`, async () => {
      for (const width of [1280, 1060, 900]) {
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
      const narrow = await open(engine, { width: 600, scheme: "light", reduce: true });
      expect(await narrow.evaluate(() => [
        getComputedStyle(document.querySelector(".mascot")!).display,
        getComputedStyle(document.querySelector(".vc-hero-grid")!).rowGap,
      ])).toEqual(["none", "48px"]);
      await narrow.context().close();
    }, 90_000);
  }
});
