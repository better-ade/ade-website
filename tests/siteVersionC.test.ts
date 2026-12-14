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
  "Pick a persona", "Give it access", "One persona per customer",
  "ade dispatch", "A second opinion", "Every hub, one page", "Watch the agent's browser",
  "ADE terminal", "ade",
  "Keys in secure storage", "Clients stay apart", "Your yes on risk", "A record of every change",
  "Cost", "Setup", "Your team",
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
      "3 trackers: ClickUp, Jira, Linear", "Self-improving learns from your corrections, with your OK",
    ]);
    expect(texts(".vc-eyebrow")).toEqual([
      "ADE Computer · early preview", "Inside ADE", "01 · People lead", "02 · Agents do the work",
      "03 · Every result is verified", "The apps", "Channels", "Security and governance",
    ]);
    expect(texts(".vc-header nav a")).toEqual(["Product", "How it works", "Apps", "Security", "Channels", "Paper", "GitHub", "Ask for a preview"]);
    expect(texts(".vc-runs li strong")).toEqual(["Mini PCs", "Raspberry Pi", "Laptops", "Desktop computers", "ADE Computer cloud"]);
      expect(texts("#verified .vc-chips li strong")).toEqual(["Ticket", "Build", "Review", "Verified", "Done"]);
    expect(texts("#channels .vc-chan strong")).toEqual(["Telegram", "Terminal", "Slack", "Discord", "Teams"]);
    expect(said(home.querySelector("#security .vc-used"))).toBe("Used on real work: ardata's client projects, CAIDen's agents, ardata academy.");
    // "Soon" and "Planned" read as Coming; neither word is left on the page.
    expect(plain(home.querySelector("main")!.textContent!)).not.toMatch(/\bSoon\b|\bsoon\b|\bPlanned\b/);
    expect(said(home.querySelector("#computer .vc-head > p:last-child"))).toBe(
      "An Ubuntu desktop with ADE inside: a mini PC, your own cloud VM, or a container on your Docker. Hosted: Coming.");
  });

  // Story W-simple: one short sentence under a heading, and each truth once.
  it("simple_once: what repeated is gone, and the client data line is said once", () => {
    for (const gone of [".vc-works", ".vc-pick", ".vc-steps", ".vc-list", ".vc-card", ".mq"]) {
      expect(home.querySelector(gone), gone).toBeNull();
      expect(css, gone).not.toMatch(new RegExp(gone.replace(".", "\\.") + "(?![\\w-])"));
      expect(js, gone).not.toMatch(new RegExp(gone.replace(".", "\\.") + "(?![\\w-])"));
    }
    const main = said(home.querySelector("main"));
    for (const once of ["Client hubs run on Claude", "DeepSeek never; Gemini only with your client's yes",
      "Agents never see them", "High-risk work waits for your yes", "The tools are free and MIT"]) {
      expect(main.split(once).length - 1, once).toBe(1);
    }
  });

  it("simple_sentence: a section's head says at most one sentence, apart from the ADE Computer's Hosted: Coming", () => {
    const heads = [...home.querySelectorAll("main .vc-head > p:not(.vc-eyebrow), main .vc-chan-head > p:not(.vc-eyebrow)")];
    expect(heads.length).toBeGreaterThanOrEqual(5);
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
  it("two real pictures of an ADE Computer: the site's own files, sized, described; only the hero's loads at once", () => {
    const shots = [
      ["#top .vc-window img.vc-screen", "computer-work.webp", null],
      ["#computer .vc-shot img", "computer-setup.webp", "lazy"],
    ] as const;
    for (const [sel, file, loading] of shots) {
      const img = home.querySelector(sel)!;
      expect(img, sel).not.toBeNull();
      expect(img.getAttribute("src")).toBe(`/assets/img/${file}`);
      expect([img.getAttribute("width"), img.getAttribute("height"), img.getAttribute("loading")]).toEqual(["1440", "900", loading]);
      expect(img.getAttribute("alt")).toMatch(/^The desktop of an ADE Computer: /);
      const bytes = readFileSync(join(BUILT, "assets/img", file));
      expect(bytes.subarray(0, 4).toString() + bytes.subarray(8, 12).toString(), file).toBe("RIFFWEBP");
      expect(bytes.length, file).toBeLessThan(150_000);
    }
    // The setup picture's seven steps are the ones Get started names.
    expect(home.querySelector("#computer .vc-shot img")!.getAttribute("alt")).toContain("the seven steps of ade setup");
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
        };
      }, { marks: live.marks, hidden: STILL_HIDDEN });
      expect(r.animations).toBe(0);
      expect(r.moving).toEqual([]);
      expect(r.notShown).toEqual([]);
      expect(r.word).toEqual(["Tests passed ✓"]);
      expect(r.mring.every((o) => o === "0")).toBe(true);
      expect(r.shown.every((o) => o === "1")).toBe(true);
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

const MODELS = "Works with frontier models: Anthropic, DeepSeek and Google.";
const design = readFileSync(resolve(__dirname, "../docs/design/version-c.dc.html"), "utf8");

describe("fit_paper", () => {
  it("the menu has Paper between Channels and GitHub, and the footer's Trust column has The technical paper", () => {
    expect(texts(".vc-header nav a")).toEqual(
      ["Product", "How it works", "Apps", "Security", "Channels", "Paper", "GitHub", "Ask for a preview"]);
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
    const line = [...hero.querySelectorAll("p")].filter((p) => said(p).includes("frontier models"));
    expect(line.map((p) => said(p))).toEqual([MODELS]);
    expect(said(hero).split(MODELS).length).toBe(2);
    expect(plain(messaging)).toContain(MODELS);
  });
});

describe("fit_dia_wide", () => {
  for (const engine of ENGINES) {
    it(`${engine}: at 1280 and 1440 the diagram fits its figure, with no sideways scroll and text at 11px or more`, async () => {
      for (const width of [1280, 1440]) {
        const page = await open(engine, { width, scheme: "light", reduce: true });
        const r = await page.evaluate(() => {
          const fig = document.querySelector("#copilot figure")!;
          const svg = fig.querySelector("svg.vc-dia") as SVGSVGElement;
          const stack = fig.querySelector(".vc-ds");
          const f = fig.getBoundingClientRect();
          const s = svg.getBoundingClientRect();
          const method = svg.querySelector("rect[stroke-dasharray]")!.getBoundingClientRect();
          const scrolls = [fig, ...fig.querySelectorAll("*")].filter((e) => e instanceof HTMLElement && e.scrollWidth > e.clientWidth)
            .map((e) => `${e.tagName}.${e.className}`);
          // Each text's size on screen: its font size times the scale the SVG is drawn at.
          const min = Math.min(...[...svg.querySelectorAll("text")].map((t) => parseFloat(getComputedStyle(t).fontSize) * t.getScreenCTM()!.a));
          return {
            scrolls,
            inside: s.width > 0 && s.left >= f.left - 0.5 && s.right <= f.right + 0.5,
            methodInside: method.right <= f.right + 0.5,
            min,
            stackShown: !!stack && stack.getClientRects().length > 0,
          };
        });
        expect(r.scrolls, `${width}px`).toEqual([]);
        expect(r.inside, `${width}px`).toBe(true);
        expect(r.methodInside, `${width}px`).toBe(true);
        expect(r.min, `${width}px`).toBeGreaterThanOrEqual(11);
        expect(r.stackShown, `${width}px`).toBe(false);
        await page.context().close();
      }
    }, 60_000);
  }
});

/** The wide diagram's box titles; the stacked version holds each (case aside: the drawing sets some in capitals). */
const BOX_TITLES = ["You", "Customer", "Channels", "Your lead agent", "Brain", "Skills", "Capabilities", "Tasks", "The ADE method"];

describe("fit_dia_narrow", () => {
  for (const engine of ENGINES) {
    it(`${engine}: at 360, 400, 600 and 900 only the stacked version shows, it fits, its text is 12px or more`, async () => {
      for (const width of [360, 400, 600, 900]) {
        const page = await open(engine, { width, scheme: "light", reduce: true });
        const r = await page.evaluate(() => {
          const fig = document.querySelector("#copilot figure")!;
          const svg = fig.querySelector("svg.vc-dia")!;
          const stack = fig.querySelector(".vc-ds") as HTMLElement | null;
          if (!stack) return null;
          const f = fig.getBoundingClientRect();
          const box = stack.getBoundingClientRect();
          const all = [stack, ...stack.querySelectorAll("*")];
          const scrolls = all.filter((e) => e instanceof HTMLElement && e.scrollWidth > e.clientWidth).map((e) => `${e.tagName}.${e.className}`);
          const out = all.filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < box.left - 0.5 || b.right > box.right + 0.5); })
            .map((e) => `${e.tagName}.${e.getAttribute("class")}`);
          const small: string[] = [];
          const walker = document.createTreeWalker(stack, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            if (!n.textContent!.trim()) continue;
            const el = n.parentElement!;
            let size = parseFloat(getComputedStyle(el).fontSize);
            if (el instanceof SVGGraphicsElement) size *= el.getScreenCTM()!.a;
            if (size < 12) small.push(`${n.textContent!.trim()} ${size}px`);
          }
          const said = all.map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase());
          const words = (stack.textContent ?? "").replace(/\s+/g, " ").toLowerCase();
          const svgWords = [...svg.querySelectorAll("text")].filter((t) => !t.matches(".st:not(.stl)"))
            .map((t) => (t.textContent ?? "").trim().toLowerCase());
          return {
            svgShown: svg.getClientRects().length > 0,
            stackShown: stack.getClientRects().length > 0 && getComputedStyle(stack).visibility === "visible",
            inside: box.left >= f.left - 0.5 && box.right <= f.right + 0.5,
            scrolls, out, small, said, svgWords, missing: svgWords.filter((w) => !words.includes(w)),
          };
        });
        expect(r, `${width}px: no stacked version`).not.toBeNull();
        expect(r!.svgShown, `${width}px`).toBe(false);
        expect(r!.stackShown, `${width}px`).toBe(true);
        expect(r!.inside, `${width}px`).toBe(true);
        expect(r!.scrolls, `${width}px`).toEqual([]);
        expect(r!.out, `${width}px`).toEqual([]);
        expect(r!.small, `${width}px`).toEqual([]);
        for (const t of BOX_TITLES) {
          expect(r!.svgWords, `the wide diagram has ${t}`).toContain(t.toLowerCase());
          expect(r!.said, `${width}px: the stacked version has ${t}`).toContain(t.toLowerCase());
        }
        expect(r!.missing, `${width}px: the stacked version has the wide one's words`).toEqual([]);
        await page.context().close();
      }
    }, 90_000);
  }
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

const NUMBERS = ["30+ projects delivered with ADE", "13 personas, ready to use", "3 AI providers, chosen per role", "3 trackers: ClickUp, Jira, Linear"];
const WORD = "Self-improving learns from your corrections, with your OK";

describe("fit_numbers", () => {
  it("the numbers row is the four counts and Self-improving, in docs/messaging.md and the design file, without the keys number", () => {
    expect(texts("#product .vc-num")).toEqual([...NUMBERS, WORD]);
    expect(plain(home.querySelector("main")!.textContent!)).not.toContain("keys typed into a chat");
    expect(messaging).not.toContain("keys typed into a chat");
    for (const n of [...NUMBERS, "Self-improving", "learns from your corrections, with your OK"]) {
      expect(plain(messaging), n).toContain(n);
      expect(design, n).toContain(n.replace(/^(30\+|13|3) /, ""));
    }
    expect(design).not.toContain("keys typed into a chat");
    // The claim is ade-brain's: bin/learn keeps rules from the person's corrections, each loaded only once they confirm it.
    const learn = readRepo("brain", "bin/learn");
    expect(learn).toContain("bin/learn feedback");
    expect(learn).toContain("Every capture waits: it loads only once the person confirms it.");
  });

  for (const engine of ENGINES) {
    it(`${engine}: five in a row at 1280, four counts then the word at 900, one column at 400 and 360, nothing overflowing`, async () => {
      for (const [width, rows] of [[1280, 1], [900, 2], [400, 5], [360, 5]] as const) {
        const page = await open(engine, { width, scheme: "light", reduce: true });
        const r = await page.evaluate(() => {
          const row = document.querySelector("#product .vc-nums")!.getBoundingClientRect();
          const els = [...document.querySelectorAll("#product .vc-num")];
          const items = els.map((e) => e.getBoundingClientRect());
          const counts = items.slice(0, 4);
          const word = els[4].querySelector("strong")!;
          return {
            rows: new Set(items.map((b) => Math.round(b.top))).size,
            countsInOneRow: new Set(counts.map((b) => Math.round(b.top))).size === 1,
            inside: [...document.querySelectorAll("#product .vc-num, #product .vc-num *")]
              .every((e) => { const b = e.getBoundingClientRect(); return b.left >= row.left - 0.5 && b.right <= row.right + 0.5; }),
            scrolls: [...document.querySelectorAll("#product *")].filter((e) => e instanceof HTMLElement && e.scrollWidth > e.clientWidth)
              .map((e) => `${e.tagName}.${e.className}`),
            wordLines: Math.round(word.getBoundingClientRect().height / parseFloat(getComputedStyle(word).lineHeight)),
            wordPx: parseFloat(getComputedStyle(word).fontSize),
          };
        });
        expect(r.rows, `${width}px`).toBe(rows);
        if (width >= 900) expect(r.countsInOneRow, `${width}px`).toBe(true);
        expect(r.inside, `${width}px`).toBe(true);
        expect(r.scrolls, `${width}px`).toEqual([]);
        expect(r.wordLines, `${width}px: Self-improving on one line`).toBe(1);
        expect(r.wordPx, `${width}px`).toBeGreaterThanOrEqual(24);
        await page.context().close();
      }
    }, 60_000);
  }
});

/**
 * Story W-home-dec9: the home page names what shipped. The ADE terminal card adds the Changes panel and the pull
 * request viewer (ade-terminal v0.32.0) and both Linux builds (v0.34.0); "Give it access" names Google Drive, a ready
 * ade-skills recipe (it was "Available now" until story W-simple). Each line is said as docs/messaging.md gives it.
 */
const TERMINAL_CHECKS = [
  "Claude Code, Codex or any CLI agent, in tabs and split panes", "A fleet view with each agent's real cost",
  "Each session's edits and pull request, beside it",
];
const TERMINAL_FOOT = "macOS and Linux (x64 and arm64) · free, no account, no telemetry";

describe("home_terminal_card", () => {
  it("the ADE terminal card lists each session's edits and pull request, and its foot names x64 and arm64", () => {
    const card = [...home.querySelectorAll("#apps .vc-app")].find((a) => said(a.querySelector("h3")) === "ADE terminal")!;
    expect(card).toBeTruthy();
    expect(texts(".vc-checks li", card)).toEqual(TERMINAL_CHECKS);
    expect(said(card.querySelector(".vc-app-foot > span:first-child"))).toBe(TERMINAL_FOOT);
    for (const s of [TERMINAL_CHECKS.join("; "), TERMINAL_FOOT]) expect(plain(messaging), s).toContain(s);
  });
});

describe("home_available_now", () => {
  it("Give it access names Google Drive, a ready ade-skills recipe, and the numbers row keeps its three trackers", () => {
    const card = [...home.querySelectorAll("#how .vc-soft-card")].find((c) => said(c.querySelector("h3")) === "Give it access")!;
    expect(card).toBeTruthy();
    expect(said(card)).toContain("Your repos, ClickUp, Jira, Linear, Google Drive.");
    expect(plain(messaging)).toContain("Your repos, ClickUp, Jira, Linear, Google Drive.");
    const recipe = JSON.parse(readRepo("skills", "plugins/guard/connectors/google-drive.json"));
    expect(recipe.title).toBe("Google Drive");
    expect(recipe.state).toBe("ready");
    // Google Drive is not a tracker: the numbers row still counts three.
    expect(texts("#product .vc-num")).toContain("3 trackers: ClickUp, Jira, Linear");
  });
});
