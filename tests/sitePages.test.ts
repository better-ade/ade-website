import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { BUILT, builtPages, isRedirect, parse, readBuilt, readSite } from "./paths";

/**
 * Checks on the built site (_site), page by page: what a visitor and a search engine get. The verification command
 * builds the site before running the tests.
 */
const PAGES = builtPages().map((path) => ({ path, doc: parse(readBuilt(path)) }));
const CONTENT = PAGES.filter((p) => !isRedirect(p.doc));
/** The pages with the shared footer. The home page has the mockup's own (story W-version-c, siteVersionC); every page
 * has the same menu (story W-one-menu, siteOneMenu). */
const SHARED = PAGES.filter((p) => p.path !== "index.html");
const urlOf = (path: string) => "/" + path.replace(/index\.html$/, "");

/** The file a site-relative URL resolves to, or null. */
function fileFor(url: string): string | null {
  const clean = decodeURI(url.split("#")[0].split("?")[0]);
  const p = join(BUILT, clean);
  if (existsSync(p) && statSync(p).isFile()) return p;
  if (existsSync(join(p, "index.html"))) return join(p, "index.html");
  return null;
}

/** The pages this site no longer has. Links to them are in the repos' READMEs, so each one still answers. */
const REMOVED = ["/guide/", "/guide/setup/", "/guide/ui/", "/guide/tickets/", "/guide/telegram/", "/guide/connectors/", "/guide/keys/", "/repos/", "/app/"];
/** Older addresses that used to redirect to one of those. */
const OLDER = [
  "/agent-hub/", "/guide/agents/", "/guide/anti-slop/", "/guide/contracts/", "/guide/files/", "/guide/integrations/", "/guide/project-setup/",
  "/guide/scratchpad/", "/guide/settings/", "/guide/shortcuts/", "/guide/sync/", "/guide/terminal/", "/guide/tokens/", "/guide/troubleshooting/",
];

/** Where /repos/ now leads: the list of what ships, on Get started. */
const SHIPS = "/get-started/#what-ships-with-ade";

describe("every page", () => {
  it("the site is six pages: the home page, Get started, Shipped, the technical paper, Privacy and Terms", () => {
    expect(CONTENT.map((p) => urlOf(p.path)).sort()).toEqual(["/", "/get-started/", "/paper/", "/privacy/", "/shipped/", "/terms/"]);
  });

  it("the guide, the Repos page and the ADE app page are gone, and each of their addresses redirects to the home page (Repos to Get started's list of what ships)", () => {
    const moved = Object.fromEntries(
      PAGES.filter((p) => isRedirect(p.doc)).map(({ path, doc }) => [
        urlOf(path),
        /url=(\S+)/.exec(doc.querySelector('meta[http-equiv="refresh"]')!.getAttribute("content")!)![1],
      ]),
    );
    for (const u of REMOVED) expect(moved[u], u).toBe(u === "/repos/" ? SHIPS : "/");
    expect(parse(readBuilt("get-started/index.html")).getElementById(SHIPS.split("#")[1]), "the section /repos/ now leads to").not.toBeNull();
    // Every older address that pointed at one of them now points at the home page too: none is left behind them.
    for (const u of OLDER) expect(moved[u], u).toBe("/");
    for (const [from, to] of Object.entries(moved)) expect(["/", SHIPS, "/get-started/"], from).toContain(to);
    expect(moved["/training/"]).toBe("/get-started/");
    // The link a visitor is shown, when the refresh does not fire, goes to the same place.
    for (const { path, doc } of PAGES.filter((p) => isRedirect(p.doc))) {
      expect(doc.querySelector("main a")!.getAttribute("href"), path).toBe(moved[urlOf(path)]);
    }
    // Nothing still links to a removed address: not a page, not the header, not the footer.
    for (const { path, doc } of PAGES) {
      for (const a of doc.querySelectorAll("a[href]")) {
        const href = a.getAttribute("href")!.split("#")[0];
        expect([...REMOVED, ...OLDER].includes(href), `${path} -> ${href}`).toBe(false);
        expect(href, path).not.toMatch(/^\/(guide|repos|app)(\/|$)/);
      }
    }
  });

  it("the header's menu has no item for a removed page", () => {
    for (const { path, doc } of SHARED) {
      const items = [...doc.querySelectorAll("#site-nav a")].map((a) => (a.textContent ?? "").trim());
      // Story W-one-menu: the home page's menu, on every page.
      expect(items, path).toEqual(["Product", "How it works", "Apps", "Security", "Paper", "GitHub", "Ask us to set one up"]);
      expect(doc.querySelector(".brand small"), path).toBeNull();
    }
  });

  it("has a title and a description, and no two pages share a title", () => {
    const titles = new Map<string, string>();
    for (const { path, doc } of PAGES) {
      const title = doc.querySelector("title")?.textContent?.trim() ?? "";
      const desc = doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "";
      expect(title.length, `${path}: title`).toBeGreaterThan(3);
      expect(desc.length, `${path}: description`).toBeGreaterThan(40);
      expect(titles.get(title), `${path} and ${titles.get(title)} share the title "${title}"`).toBeUndefined();
      titles.set(title, path);
      expect(doc.querySelectorAll("h1").length, `${path}: one h1`).toBe(1);
    }
  });

  it("every internal link and image resolves to a built file, and every #anchor to an id on its page", () => {
    const broken: string[] = [];
    for (const { path, doc } of PAGES) {
      const refs = [
        ...[...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!),
        ...[...doc.querySelectorAll("img[src], script[src]")].map((e) => e.getAttribute("src")!),
        ...[...doc.querySelectorAll('link[rel="stylesheet"][href], link[rel="icon"][href], link[rel="apple-touch-icon"][href]')]
          .map((e) => e.getAttribute("href")!),
      ];
      for (const ref of refs) {
        if (/^(https?:|mailto:)/.test(ref)) continue;
        const [target, anchor] = ref.startsWith("#") ? [urlOf(path), ref.slice(1)] : ref.split("#");
        expect(target.startsWith("/"), `${path}: relative link ${ref} (use relative_url)`).toBe(true);
        const file = fileFor(target);
        if (!file) { broken.push(`${path} -> ${ref}`); continue; }
        if (anchor && file.endsWith(".html")) {
          const t = parse(readFileSync(file, "utf8"));
          if (!t.getElementById(anchor)) broken.push(`${path} -> ${ref} (no #${anchor})`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("every old address points at a page that exists", () => {
    const redirects = PAGES.filter((p) => isRedirect(p.doc));
    expect(redirects.length).toBeGreaterThan(0);
    for (const { path, doc } of redirects) {
      const to = /url=(\S+)/.exec(doc.querySelector('meta[http-equiv="refresh"]')!.getAttribute("content")!)![1];
      expect(fileFor(to), `${path} -> ${to}`).not.toBeNull();
      expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content"), path).toBe("noindex");
    }
  });

  it("the sitemap lists every content page and no moved one", () => {
    const sitemap = readFileSync(join(BUILT, "sitemap.xml"), "utf8");
    const locs = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
    for (const { path } of CONTENT) expect(locs, path).toContain(urlOf(path));
    for (const { path } of PAGES.filter((p) => isRedirect(p.doc))) expect(locs, path).not.toContain(urlOf(path));
  });
});

describe("privacy and terms", () => {
  const footerLinks = (path: string) => [...parse(readBuilt(path)).querySelectorAll("footer a")].map((a) => a.getAttribute("href"));
  const text = (path: string) => parse(readBuilt(path)).body.textContent!.replace(/\s+/g, " ");

  it("every content page links both from its footer", () => {
    for (const { path } of CONTENT) {
      expect(footerLinks(path), path).toContain("/privacy/");
      expect(footerLinks(path), path).toContain("/terms/");
    }
  });

  it("the privacy policy says what is sent, what is not kept and how to ask for deletion", () => {
    const t = text("privacy/index.html");
    for (const said of ["off until you say yes", "install ID", "no IP address", "ade metrics off", "Google Fonts", "GitHub Pages", "Fly", "delete"]) {
      expect(t, said).toContain(said);
    }
    expect(parse(readBuilt("privacy/index.html")).querySelector("a[data-privacy-mail]")).not.toBeNull();
  });

  it("the terms say the software is MIT licensed and comes without warranty", () => {
    const t = text("terms/index.html");
    for (const said of ["MIT", "without warranty", "AR Data Intelligence Solutions Inc."]) expect(t, said).toContain(said);
  });
});

describe("the ADE app's installers", () => {
  it("are served from the site root, as the frozen app's install command expects", () => {
    const sh = readFileSync(join(BUILT, "install.sh"), "utf8");
    expect(sh.split("\n")[0]).toMatch(/^#!/);
    expect(statSync(join(BUILT, "install.ps1")).size).toBeGreaterThan(0);
  });

  // The app's page is gone; the scripts stay, because installs of the app and its own README fetch them from here.
});

/** The issue form the "ask us to set one up" links fall back to. GitHub reads it from the default branch of this repo. */
const PREVIEW_FORM = ".github/ISSUE_TEMPLATE/ade-computer-preview.yml";
const PREVIEW_URL = "https://github.com/better-ade/ade-website/issues/new?template=ade-computer-preview.yml";

describe("the home page leads with ADE Computer", () => {
  const home = CONTENT.find((p) => p.path === "index.html")!.doc;
  const hero = home.querySelector("main section")!;

  it("the first section names ADE Computer in the page's one h1 block, and the ADE Computer section says what it is", () => {
    expect(hero.querySelector("h1")).not.toBeNull();
    const text = (hero.textContent ?? "").replace(/\s+/g, " ");
    expect(text).toContain("ADE Computer");
    // The hero stays one line; the ADE Computer section says what it is in one more.
    const computer = (home.querySelector("#computer")!.textContent ?? "").replace(/\s+/g, " ");
    for (const word of ["Ubuntu desktop", "your Docker"]) expect(computer, word).toContain(word);
    // What is inside it is on Get started.
    const start = CONTENT.find((p) => p.path === "get-started/index.html")!.doc;
    const inside = [...start.querySelectorAll("main li")].map((li) => (li.textContent ?? "").replace(/\s+/g, " ")).find((t) => /ADE Computer/.test(t))!;
    for (const word of ["Ubuntu desktop", "VSCodium", "Chromium", "terminal", "database tools", "many engagements", "your own Docker"]) {
      expect(inside, word).toContain(word);
    }
  });

  // Story W-home-dec9: the image carries the ADE terminal and a browser. Story W-computer-available: since v0.1.9 the
  // editor is VSCodium and the browser Chromium (VS Code, Brave and Chrome can't be redistributed in a public image).
  it("get_started_computer: Get started's ADE Computer line names the ADE terminal, VSCodium and Chromium", () => {
    const start = CONTENT.find((p) => p.path === "get-started/index.html")!.doc;
    // kramdown curls the apostrophe in "VS Code's"; the words are the same.
    const inside = [...start.querySelectorAll("main li")].map((li) => (li.textContent ?? "").replace(/\s+/g, " ").replace(/’/g, "'")).find((t) => /ADE Computer/.test(t))!;
    expect(inside).toContain("Inside: an Ubuntu desktop with ADE, the ADE terminal, VSCodium (VS Code's open-source build), Chromium and database tools. One computer holds several engagements, each with its own hub and projects, and runs many tasks at once.");
    // What sharing one computer means is said next to it.
    expect(inside).toContain("Engagements in one computer share its user, files and sign-ins: use another computer for a customer you must keep apart.");
  });

  // Story W-many-engagements: one ADE Computer holds one engagement or several, never "one per" anything.
  it("many_engagements: no page and not the preview issue form says a computer is per project, per task or per engagement", () => {
    for (const page of CONTENT) {
      const text = (page.doc.body?.textContent ?? "").replace(/\s+/g, " ");
      expect(text, page.path).not.toContain("per project or per task");
      expect(text, page.path).not.toMatch(/per engagement/i);
    }
    const form = readFileSync(join(BUILT, "..", PREVIEW_FORM), "utf8").replace(/\s+/g, " ");
    expect(form).not.toContain("per project or per task");
    expect(form).toContain("one for all your engagements, or one each");
  });

  // The links themselves, and the email they open, are held in tests/sitePreview.test.ts. Story W-computer-available:
  // Get started's ADE Computer item ends "Or ask us to set one up."; the form it falls back to says an issue is public.
  it("the issue form the ask-us links fall back to exists, and Get started's ADE Computer item ends with one", () => {
    expect(existsSync(join(BUILT, "..", PREVIEW_FORM))).toBe(true);
    const start = CONTENT.find((p) => p.path === "get-started/index.html")!.doc;
    const link = [...start.querySelectorAll("main a")].find((a) => a.getAttribute("href") === PREVIEW_URL)!;
    expect(link).toBeTruthy();
    expect((link.textContent ?? "").trim()).toBe("ask us to set one up");
    expect(link.hasAttribute("data-preview-mail")).toBe(true);
    expect(link.closest("li")!.id).toBe("computer");
    expect((link.parentElement!.textContent ?? "").replace(/\s+/g, " ").trim()).toBe("Or ask us to set one up.");
  });

  it("the issue form asks the four questions, and opens with the note that issues are public", () => {
    const form = readFileSync(join(BUILT, "..", PREVIEW_FORM), "utf8");
    // Story W-computer-available: the form is the ask-us path for a computer that is available; it names the image's
    // apps as the pages do.
    expect(form).not.toMatch(/early preview|not public yet/i);
    expect(form.replace(/VS Code's open-source build/g, "")).not.toMatch(/\bVS Code\b|\bBrave\b/);
    expect(form).toMatch(/^name: \S/m);
    expect(form).toMatch(/^description: \S/m);
    const types = [...form.matchAll(/^  - type: (\w+)/gm)].map((m) => m[1]);
    expect(types[0]).toBe("markdown");
    const note = form.slice(form.indexOf("- type: markdown"), form.indexOf("- type:", form.indexOf("- type: markdown") + 1));
    expect(note).toMatch(/public/);
    expect(note).toMatch(/nothing private/);
    const ids = [...form.matchAll(/^    id: ([a-z-]+)/gm)].map((m) => m[1]);
    expect(ids).toEqual(["use", "team-size", "platform", "anything-else"]);
    for (const os of ["macOS", "Linux"]) expect(form, os).toMatch(new RegExp(`^        - ${os}`, "m"));
    // Only what it would be used for is required; nobody is made to say more.
    expect([...form.matchAll(/required: true/g)].length).toBe(1);
    // No assignee, no person, no address: the form is client-neutral like the pages.
    expect(form).not.toMatch(/assignees:|@[A-Za-z0-9-]+|mailto:/);
  });
});

describe("keys", () => {
  // The keys guide is gone with the guide. What Get started says about keys is held here.
  const start = CONTENT.find((p) => p.path === "get-started/index.html")!.doc;
  const card = [...start.querySelectorAll("main li")].find((li) => /hidden prompt/.test(li.textContent ?? ""))!;

  it("Get started names the two places a key is typed, and that it is never in a chat, a file or a command line", () => {
    expect(card).toBeTruthy();
    const codes = [...card.querySelectorAll("code")].map((c) => c.textContent ?? "");
    for (const c of ["ade setup", "bin/keys set <name>"]) expect(codes, c).toContain(c);
    const text = (card.textContent ?? "").replace(/\s+/g, " ");
    for (const phrase of ["hidden prompt", "only at your own terminal", "Agents never need a value", "Never in a chat, a file or a command line"]) {
      expect(text, phrase).toContain(phrase);
    }
  });

  it("shows nothing shaped like a key", () => {
    for (const { path, doc } of CONTENT) {
      const body = doc.body.textContent ?? "";
      expect(body.match(/\b(sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|\d{8,10}:[A-Za-z0-9_-]{35})\b/g) ?? [], path).toEqual([]);
    }
  });
});

describe("what the pages never say", () => {
  const text = CONTENT.map(({ path, doc }) => ({ path, body: doc.body.textContent ?? "" }));

  it("no pricing, subscription or hosted service", () => {
    for (const { path, body } of text) {
      expect(body.match(/\bpric(e|es|ing)\b|subscri(be|ption)|hosted (service|version)|per seat|\$\s?\d/gi) ?? [], path).toEqual([]);
    }
  });

  it("no AI attribution", () => {
    for (const { path, body } of text) expect(body.match(/generated with|co-authored-by/gi) ?? [], path).toEqual([]);
  });

  it("GitHub links go only to the better-ade organisation or BMAD, never to a personal account", () => {
    for (const { path, doc } of PAGES) {
      // The product cards (story W-built-with) link to the owner's products, wherever they live: this check is about
      // how the site describes ADE itself.
      for (const a of doc.querySelectorAll('a[href*="github.com"]:not(.built-card)')) {
        const href = a.getAttribute("href")!;
        expect(href, path).toMatch(/^https:\/\/(github\.com|raw\.githubusercontent\.com)\/(better-ade|bmad-code-org)(\/|$)/);
      }
    }
  });

  it("no link to a better-ade repo that is not on the list of public repos (a private repo is never linked)", () => {
    const listed = new Set([...readSite("_data/repos.yml").matchAll(/^- name: (\S+)/gm)].map((m) => m[1]));
    expect(listed.has("ade-cli") && listed.has("ade-website")).toBe(true);
    // Story W-computer-available: ade-computer is public, so it is listed (it was the private repo never linked).
    expect(listed.has("ade-computer")).toBe(true);
    for (const { path, doc } of PAGES) {
      for (const a of doc.querySelectorAll('a[href*="github.com/better-ade/"], a[href*="githubusercontent.com/better-ade/"]')) {
        const repo = /\/better-ade\/([^/?#]+)/.exec(a.getAttribute("href")!)![1];
        expect(listed.has(repo), `${path}: ${repo}`).toBe(true);
      }
    }
  });
});

/** Story W-computer-available: ADE Computer 0.1.9 is an open image anyone can pull. */
describe("ADE Computer is available (story W-computer-available)", () => {
  const start = CONTENT.find((p) => p.path === "get-started/index.html")!.doc;
  /** A page's words, and the words of its pictures (alt text): the hero's screenshot is described in its alt. */
  const words = (doc: Document) =>
    [doc.body.textContent ?? "", ...[...doc.querySelectorAll("[alt]")].map((e) => e.getAttribute("alt") ?? "")].join(" ").replace(/\s+/g, " ");

  it("computer_available: no page says early preview or not public yet about ADE Computer", () => {
    for (const { path, doc } of CONTENT) expect(words(doc).match(/early preview|not public yet/gi) ?? [], path).toEqual([]);
  });

  it("computer_linked: ade-computer is a line of What ships with ADE, linked, with its release; the unlinked line is gone", () => {
    const ships = [...start.querySelectorAll("main li")].filter((li) => li.closest("ul")!.previousElementSibling?.id === "what-ships-with-ade");
    const line = ships.find((li) => (li.textContent ?? "").trim().startsWith("ade-computer"))!;
    expect(line).toBeTruthy();
    expect(line.querySelector("a")!.getAttribute("href")).toBe("https://github.com/better-ade/ade-computer");
    const release = /^ade_computer:\s*(\S+)\s*$/m.exec(readSite("_data/releases.yml"))![1];
    expect(line.textContent).toContain(`ade-computer (v${release}):`);
    expect(ships.filter((li) => /^ADE Computer\b/.test((li.textContent ?? "").trim()))).toEqual([]);
  });

  it("computer_commands: the commands that start an ADE Computer are only in Get started's ADE Computer item (siteTruth holds them to ade-computer)", () => {
    const item = start.getElementById("computer")!;
    expect(item.tagName).toBe("LI");
    expect((item.querySelector("pre code")?.textContent ?? "").trim().split("\n").length).toBe(3);
    for (const { path, doc } of CONTENT) {
      const copy = doc.body.cloneNode(true) as HTMLElement;
      if (path === "get-started/index.html") copy.querySelector("#computer")!.remove();
      expect((copy.textContent ?? "").match(/docker (pull|run|build|login)|ghcr\.io|bin\/ade-computer/gi) ?? [], path).toEqual([]);
    }
  });

  it("image_apps: no page says the image carries VS Code or Brave (it carries VSCodium and Chromium)", () => {
    for (const { path, doc } of CONTENT) {
      // ADE Browser's own section names the person's browsers, not the image's (story W-browser-extension).
      const rest = doc.cloneNode(true) as Document;
      rest.querySelector("#browser")?.remove();
      const said = words(rest).replace(/VS Code['’]s open-source build/g, "");
      expect(said.match(/\bVS Code\b|\bBrave\b/g) ?? [], path).toEqual([]);
    }
  });
});

/** Story W-computer-available-2: no link still calls ADE Computer a preview. */
describe("no link calls ADE Computer a preview (story W-computer-available-2)", () => {
  const said = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

  it("ask_links: no built page has a link that says Ask for a preview; the header and the home page's Start menu say Ask us to set one up", () => {
    for (const { path, doc } of PAGES) {
      expect([...doc.querySelectorAll("a")].map(said).filter((t) => /ask for (a|an early) preview/i.test(t)), path).toEqual([]);
      const header = doc.querySelector("header.vc-header a[data-preview-mail]");
      expect(said(header), path).toBe("Ask us to set one up");
      expect(header!.getAttribute("href"), path).toBe(PREVIEW_URL);
    }
    const home = PAGES.find((p) => p.path === "index.html")!.doc;
    const start = [...home.querySelectorAll('footer nav[aria-label="Start"] a')];
    expect(start.map(said)).toEqual(["Get started", "Install", "Ask us to set one up"]);
    expect(start[2].getAttribute("href")).toBe(PREVIEW_URL);
    expect(start[2].hasAttribute("data-preview-mail")).toBe(true);
  });
});

describe("the home page has no What works today section (story W-no-today)", () => {
  it("no_today_section: no #today section, no kicker, no Merged and working heading", () => {
    const home = PAGES.find((p) => p.path === "index.html")!.doc;
    expect(home.querySelector("#today")).toBeNull();
    const text = (home.body.textContent ?? "").replace(/\s+/g, " ");
    expect(text).not.toMatch(/What works today/);
    expect(text).not.toMatch(/Merged and working\./);
  });

  it("no_today_link: no page links to /#today, and the footer's link is gone", () => {
    for (const { path, doc } of PAGES) {
      for (const a of doc.querySelectorAll("a[href]")) expect(a.getAttribute("href"), path).not.toMatch(/#today$/);
      expect(doc.body.textContent ?? "", path).not.toMatch(/What works today/);
    }
  });
});

describe("the footer note is only the licence line (story W-no-today)", () => {
  it("no_built_on: no footer says what ADE is built on", () => {
    for (const { path, doc } of PAGES) {
      const foot = doc.querySelector("footer")?.textContent ?? "";
      expect(foot, path).not.toMatch(/Built on|BMAD/);
    }
  });

  it("from_ardata: the footer has exactly the sentence From the Engineering Practices at AR Data Intelligence Solutions Inc.", () => {
    for (const { path, doc } of SHARED) {
      const el = doc.querySelector("footer .built-on");
      expect(el?.textContent, path).toBe("From the Engineering Practices at AR Data Intelligence Solutions Inc.");
    }
  });

  it("no_coming_note: the footer carries no note about what is not merged yet", () => {
    for (const { path, doc } of PAGES) {
      const foot = doc.querySelector("footer");
      if (!foot) continue;
      expect(foot.textContent ?? "", path).not.toMatch(/not merged yet/);
      expect(foot.querySelector(".coming"), path).toBeNull();
      if (path !== "index.html") expect(foot.querySelector(".footer-note")?.textContent ?? "", path).toContain("open source, MIT licensed");
    }
  });
});
