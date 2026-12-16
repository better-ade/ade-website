import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { JSDOM } from "jsdom";
import { SITE, readBuilt, readSite } from "./paths";

/**
 * Story W-logos: the hero says "Self-improving AI delivery", and the models line and the channels line show
 * each maker's logo, drawn inline (the page's CSP blocks inline styles, so the marks use attributes only).
 */
const home = new JSDOM(readBuilt("index.html")).window.document;
const css = readSite("assets/css/site.css");
const messaging = readFileSync(resolve(__dirname, "../docs/messaging.md"), "utf8");
const said = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
const SUB = "Self-improving AI delivery for product and forward deployed engineers, in a computer you control. Done only when the tests pass.";
const TITLE = "ADE: AI-native delivery environment for product and forward deployed engineers";
const LOGOS = join(SITE, "_includes/logos");

describe("logos_tagline", () => {
  it("the hero's sub-line and the page description say self-improving, as docs/messaging.md does", () => {
    expect(said(home.querySelector("#top .vc-sub"))).toBe(SUB);
    expect(home.querySelector('meta[name="description"]')?.getAttribute("content")).toContain(SUB);
    expect(messaging.replace(/\s+/g, " ")).toContain(`Sub-line: "${SUB}"`);
  });

  it("the page title names product and forward deployed engineers, as docs/messaging.md does (owner, 2026-12-10; story W-fde, 2026-12-16)", () => {
    expect(said(home.querySelector("title"))).toBe(TITLE);
    expect(home.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe(TITLE);
    expect(messaging.replace(/\s+/g, " ")).toContain(`**Page title.** "${TITLE}"`);
  });
});

describe("logos_models", () => {
  it("each model in the hero's line has its maker's logo before its name, hidden from screen readers", () => {
    const models = [...home.querySelectorAll("#top .vc-models .vc-model")];
    expect(models.map((m) => said(m))).toEqual(["Anthropic", "DeepSeek", "Google"]);
    for (const [m, slug] of models.map((m, i) => [m, ["anthropic", "deepseek", "google"][i]] as const)) {
      const svg = m.firstElementChild!;
      expect(svg.tagName.toLowerCase(), slug).toBe("svg");
      expect(svg.getAttribute("class"), slug).toBe(`logo logo-${slug}`);
      expect(svg.getAttribute("aria-hidden"), slug).toBe("true");
      // No space between the mark and the name: the margin is the only gap.
      expect(svg.nextSibling?.textContent, slug).toBe(["Anthropic", "DeepSeek", "Google"][models.indexOf(m)]);
    }
    // Anthropic's mark is black: it takes the text colour, so it shows in the dark theme too.
    const a = home.querySelector("#top .logo-anthropic")!;
    expect([...a.querySelectorAll("[fill]")].map((e) => e.getAttribute("fill"))).toEqual(["currentColor"]);
    expect(css).toMatch(/\.vc \.logo-anthropic, \.vc \.logo-terminal \{ color: var\(--vc-ink\); \}/);
  });
});

describe("logos_channels", () => {
  it("the two channels that work today, in the Security line, each have their logo before the name", () => {
    const chans = [...home.querySelectorAll("#security .vc-talk .vc-model")];
    expect(chans.map((c) => said(c))).toEqual(["Telegram", "terminal"]);
    chans.forEach((c, i) => {
      const slug = ["telegram", "terminal"][i];
      const svg = c.firstElementChild!;
      expect(svg.getAttribute("class"), slug).toBe(`logo logo-${slug}`);
      expect(svg.getAttribute("aria-hidden"), slug).toBe("true");
    });
    expect(css).toContain(".vc-model .logo { display: inline-block; height: 14px;");
  });
});

describe("logos_safe", () => {
  it("the marks carry no script, link, inline style or handler, and their ids are unique on the page", () => {
    const logos = [...home.querySelectorAll("svg.logo")];
    expect(logos.length).toBe(6);
    for (const svg of logos) {
      const all = [svg, ...svg.querySelectorAll("*")];
      const what = svg.getAttribute("class")!;
      expect(svg.querySelector("script, foreignObject, a, image, use"), what).toBeNull();
      for (const e of all) for (const at of e.getAttributeNames())
        expect(/^on|^style$|href$/i.test(at), `${what} ${e.tagName} ${at}`).toBe(false);
      expect(svg.querySelector("title"), what).toBeNull();
    }
    const ids = [...home.querySelectorAll("[id]")].map((e) => e.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it("each brand's file names where it came from and that the mark is its owner's trademark", () => {
    const files = readdirSync(LOGOS).sort();
    expect(files).toEqual(["anthropic.svg", "deepseek.svg", "docker.svg", "google.svg", "telegram.svg", "terminal.svg"]);
    for (const f of files.filter((f) => f !== "terminal.svg")) {
      const head = readFileSync(join(LOGOS, f), "utf8").split("\n")[0];
      expect(head, f).toContain("SVG Logos (github.com/gilbarbara/logos, CC0)");
      expect(head, f).toContain("trademark");
    }
  });
});
