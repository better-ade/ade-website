import { beforeAll, describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BUILT, builtPages, parse, readBuilt, readSite } from "./paths";

/**
 * Asking us opens an email. The address is never written in a page: site/assets/js/preview.js builds the mailto link
 * when the link is clicked. Without JavaScript the link is a plain link to this repo's issue form.
 * Story W-computer-available: ADE Computer is available, so the hero's first button goes to Get started; the email is
 * the "ask us to set it up" path: the small link under the hero's buttons, the close's second button, and the end of
 * Get started's ADE Computer item.
 */
const FORM = ".github/ISSUE_TEMPLATE/ade-computer-preview.yml";
const FORM_URL = "https://github.com/better-ade/ade-website/issues/new?template=ade-computer-preview.yml";
const ADDRESS = ["preview", "ardata.tech"].join("@");
const html = readBuilt("index.html");
const home = parse(html);
const hero = home.querySelector("main section")!;
const close = home.querySelector("main section#start")!;
const start = parse(readBuilt("get-started/index.html"));
const script = readSite("assets/js/preview.js");
const ASK = /^(or )?ask us to set (one|it) up$/i;

describe("the ask-us path", () => {
  it("the hero's first button goes to Get started's ADE Computer item, not to the email", () => {
    const first = hero.querySelector("a.btn")!;
    expect((first.textContent ?? "").trim()).toBe("Get an ADE Computer");
    expect(first.getAttribute("href")).toBe("/get-started/#computer");
    expect(first.hasAttribute("data-preview-mail")).toBe(false);
  });

  it("the small link under the buttons, 'or ask us to set one up', opens the email; without JavaScript the issue form; no note about a public issue", () => {
    const cta = hero.querySelector(".hero-cta")!;
    const under = cta.nextElementSibling!;
    expect(under.classList.contains("hero-meta")).toBe(true);
    const link = under.querySelector("a")!;
    expect((link.textContent ?? "").trim()).toBe("or ask us to set one up");
    expect(link.getAttribute("href")).toBe(FORM_URL);
    expect(link.hasAttribute("data-preview-mail")).toBe(true);
    expect(link.classList.contains("btn")).toBe(false);
    expect(existsSync(join(BUILT, "..", FORM))).toBe(true);
    expect((hero.textContent ?? "").replace(/\s+/g, " ")).not.toMatch(/public GitHub issue|Put nothing private/);
  });

  it("every link that asks us, on the home page and on Get started, behaves the same way", () => {
    const asks = [home, start].flatMap((d) => [...d.querySelectorAll("main a")].filter((a) => ASK.test((a.textContent ?? "").trim())));
    expect(asks.map((a) => (a.textContent ?? "").trim())).toEqual(["or ask us to set one up", "Ask us to set it up", "ask us to set one up"]);
    for (const a of asks) {
      expect(a.getAttribute("href")).toBe(FORM_URL);
      expect(a.hasAttribute("data-preview-mail")).toBe(true);
    }
  });

  it("the script is loaded on every page the way site.js is: a deferred file of the site's own, not inline", () => {
    for (const page of builtPages()) {
      const doc = parse(readBuilt(page));
      const [site, preview] = ["site", "preview"].map((n) => doc.querySelector(`head script[src^="/assets/js/${n}.js"]`)!);
      expect(preview, page).not.toBeNull();
      expect(preview.getAttributeNames().sort()).toEqual(site.getAttributeNames().sort());
      expect(preview.hasAttribute("defer")).toBe(true);
      expect(preview.textContent).toBe("");
    }
    expect(existsSync(join(BUILT, "assets/js/preview.js"))).toBe(true);
    // The policy lets it run because it is the site's own file; it needs, and gets, no wider allowance.
    const csp = /content="(default-src[^"]+)"/.exec(readSite("_includes/head.html"))![1];
    expect(csp).toMatch(/script-src 'self' 'sha256-[A-Za-z0-9+/=]+'(;|$)/);
  });
});

describe("the script builds the email on click", () => {
  let before: string | null;
  let after: string | null;
  let other: string | null;

  let under: string | null;

  beforeAll(async () => {
    // The built hero and close, in this test's document; then the script itself, run as the page runs it.
    document.body.innerHTML = hero.outerHTML + close.outerHTML;
    // Stop the browser's own navigation, after the script has had the click.
    window.addEventListener("click", (e) => e.preventDefault());
    await import("../site/assets/js/preview.js");
    const button = document.querySelector<HTMLAnchorElement>("#preview")!;
    before = button.getAttribute("href");
    // A click on the text inside the button counts as a click on the button.
    button.querySelector("span")!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    after = button.getAttribute("href");
    const small = document.querySelector<HTMLAnchorElement>(".hero-meta a")!;
    small.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    under = small.getAttribute("href");
    const get = document.querySelector<HTMLAnchorElement>(".hero-cta a.btn")!;
    get.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    other = get.getAttribute("href");
  });

  it("until then the button still points at the issue form", () => {
    expect(before).toBe(FORM_URL);
  });

  it("the small link under the hero's buttons becomes the same mailto", () => {
    expect(under).toBe(after);
  });

  it("on click it becomes a mailto to the preview address", () => {
    expect(after!.startsWith("mailto:")).toBe(true);
    expect(after!.slice("mailto:".length).split("?")[0]).toBe(ADDRESS);
  });

  it("with the subject, and a short body asking what for, the team size and the platform", () => {
    const query = after!.slice(after!.indexOf("?") + 1);
    // Encoded as mail programs expect: %20 and %0A, never a plus sign or a raw space or line break.
    expect(query).not.toMatch(/[+\s]/);
    const parts = Object.fromEntries(query.split("&").map((kv) => kv.split("=").map(decodeURIComponent)));
    expect(Object.keys(parts)).toEqual(["subject", "body"]);
    // Story W-computer-available-2: it asks for help setting one up, not for a preview.
    expect(parts.subject).toBe("Set up an ADE Computer");
    expect(parts.body).toContain("I would like help setting up an ADE Computer.");
    expect(`${parts.subject}\n${parts.body}`).not.toMatch(/preview/i);
    const lines = parts.body.split("\n").filter((l: string) => l.trim() !== "");
    expect(lines.length).toBeLessThanOrEqual(6);
    expect(parts.body).toMatch(/What would you use it for\?/);
    expect(parts.body).toMatch(/Team size:/);
    expect(parts.body).toMatch(/Platform \(macOS or Linux\):/);
    // No name, price or promise in it.
    expect(parts.body).not.toMatch(/\$|pric|subscri|hosted/i);
  });

  it("leaves the Get started button alone", () => {
    expect(other).toBe("/get-started/#computer");
  });
});

describe("the address is never in a page as plain text", () => {
  it("no built page holds the address, an encoded form of it, or any mailto link", () => {
    for (const page of builtPages()) {
      const built = readBuilt(page);
      expect(built.includes(ADDRESS), page).toBe(false);
      expect(built.match(/mailto:/gi) ?? [], page).toEqual([]);
      expect(built.match(/preview\s*(@|&#0*64;|&#x0*40;|&commat;|%40|\(at\)|\[at\])\s*ardata/gi) ?? [], page).toEqual([]);
      expect(parse(built).body.textContent!.includes(ADDRESS), page).toBe(false);
    }
  });

  it("the script's top comment names the link it serves, Ask us to set one up, not a preview (story W-computer-available-2)", () => {
    const top = script.slice(0, script.indexOf("(function"));
    expect(top.split("\n")[0]).toBe('// ADE website: "Ask us to set one up" opens an email.');
    expect(top).not.toMatch(/early preview|Ask for/i);
    // So does the comment in head.html that loads it.
    const head = readSite("_includes/head.html");
    const comment = head.slice(head.lastIndexOf("<!--", head.indexOf("/assets/js/preview.js")), head.indexOf("/assets/js/preview.js"));
    expect(comment).toMatch(/^<!-- Builds the email link on click/);
    expect(comment).not.toMatch(/preview/i);
  });

  it("nor does the script's own source: it joins the parts when asked", () => {
    expect(script.includes(ADDRESS)).toBe(false);
    expect(script).not.toMatch(/@ardata/);
    expect(script).not.toMatch(/\beval\b|innerHTML|document\.write/);
  });
});
