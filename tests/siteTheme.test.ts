import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { REPOS, parse, readBuilt, readRepo, readSite } from "./paths";

/**
 * Story W-enterprise-theme: a calm, enterprise-grade look (light first, warm neutral greys, the logo's orange as the
 * one brand colour, no glows, no gradient text, no decorative gradients) and a home page in buyer order with a trust
 * section whose every claim is true on main.
 */
const css = readSite("assets/css/site.css");
const home = parse(readBuilt("index.html"));
const flat = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

/** Every `name(...)` call in the stylesheet, with balanced brackets. */
function calls(name: string): string[] {
  const out: string[] = [];
  for (let i = css.indexOf(name + "("); i !== -1; i = css.indexOf(name + "(", i + 1)) {
    if (/[\w-]/.test(css[i - 1] ?? "")) continue;
    let depth = 0;
    let j = i + name.length;
    for (; j < css.length; j++) {
      if (css[j] === "(") depth++;
      else if (css[j] === ")" && --depth === 0) break;
    }
    out.push(css.slice(i, j + 1));
  }
  return out;
}

/** Hue (0-360), saturation and lightness (0-1) of an opaque colour. */
function hsl([r, g, b]: number[]): [number, number, number] {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

describe("no gradient text or glows", () => {
  it("the stylesheet clips no text to a background and fills none with transparent", () => {
    expect(css).not.toMatch(/background-clip:\s*text/);
    expect(css).not.toMatch(/text-fill-color:\s*transparent/);
    expect(css).not.toMatch(/\.grad-text\b/);
  });

  it("the stylesheet has no blur, drop shadow or backdrop filter, no radial gradient, and no --grad or --glow token", () => {
    expect(css).not.toMatch(/\bblur\(/);
    expect(css).not.toMatch(/drop-shadow\(/);
    expect(css).not.toMatch(/backdrop-filter/);
    expect(calls("radial-gradient")).toEqual([]);
    expect(css).not.toMatch(/--(grad|glow)[\w-]*\s*:/);
    expect(css).not.toMatch(/var\(--(grad|glow)/);
  });

  it("a linear gradient is only ever one flat colour (a drawn line or a progress fill), never two", () => {
    for (const g of calls("linear-gradient")) {
      const args = g.slice("linear-gradient(".length, -1).split(/,(?![^(]*\))/).map((a) => a.trim());
      const colours = args.filter((a) => !/^(-?[\d.]+deg|to )/.test(a)).map((a) => a.replace(/\s+[\d.]+(%|px)?$/, ""));
      expect(new Set(colours).size, g).toBe(1);
    }
  });

  it("no coloured glow is left in a box shadow", () => {
    for (const m of css.matchAll(/box-shadow:\s*([^;}]+)/g)) {
      expect(m[1], m[0]).not.toMatch(/rgba\((255, 138, 61|167, 139, 250)/);
    }
  });

  it("the built home page draws no glow: no radial gradient and no SVG filter", () => {
    expect(home.querySelectorAll("radialGradient").length).toBe(0);
    expect(home.querySelectorAll("filter, [filter]").length).toBe(0);
  });
});

describe("one brand colour", () => {
  it("no violet or purple is left in the stylesheet, except the agents' role colours", () => {
    const found: string[] = [];
    for (const line of css.split("\n")) {
      if (/--agent-[a-z]+:/.test(line)) continue;
      for (const m of line.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        const [h, s, l] = hsl(rgbOf(m[0]));
        if (h >= 250 && h <= 330 && s > 0.3 && l > 0.12 && l < 0.92) found.push(`${m[0]}: ${line.trim().slice(0, 80)}`);
      }
      for (const m of line.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)) {
        const [h, s] = hsl([+m[1], +m[2], +m[3]]);
        if (h >= 250 && h <= 330 && s > 0.3) found.push(`${m[0]}: ${line.trim().slice(0, 80)}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("--violet (a name the drawings bind) is now a neutral slate in both themes", () => {
    for (const m of css.matchAll(/--violet:\s*(#[0-9a-fA-F]{6})/g)) {
      expect(hsl(rgbOf(m[1]))[1], m[1]).toBeLessThan(0.25);
    }
  });

  it("the brand colour is the logo's orange", () => {
    const logo = readSite("assets/img/logo.svg");
    expect(logo.toLowerCase()).toContain("#ff5a1f");
    const light = /:root\s*\{([^}]*)\}/.exec(css)![1];
    const brand = /--orange:\s*(#[0-9a-fA-F]{6})/.exec(light)![1];
    const [h] = hsl(rgbOf(brand));
    const [logoHue] = hsl(rgbOf("#ff5a1f"));
    expect(Math.abs(h - logoHue)).toBeLessThan(8);
  });
});

/** The home page, in buyer order (section ids; the hero has none). */
const ORDER = ["problem", "how-it-works", "trust", "storage", "persona", "scenarios", "computer", "built-with"];

describe("the home page is in buyer order", () => {
  it("the problem, how it works, trust, its security detail, then the brain, the scenarios, the computer and the close", () => {
    const sections = [...home.querySelectorAll("main > section")];
    expect(sections[0].classList.contains("hero")).toBe(true);
    expect(sections.slice(1).map((s) => s.id)).toEqual(ORDER);
  });

  it("the problem section says it in a headline and one short paragraph", () => {
    const sec = home.querySelector("#problem")!;
    expect(flat(sec.querySelector(".kicker"))).toBe("The problem");
    expect(sec.querySelectorAll("h2").length).toBe(1);
    expect(sec.querySelectorAll("p").length).toBe(1);
  });
});

/** The four trust points, in order. */
const TRUST = ["verification", "security", "open-source", "local"];

describe("the home page has the trust section", () => {
  const sec = home.querySelector("#trust")!;
  const points = () => [...sec.querySelectorAll("[data-trust]")];

  it("has a kicker, one heading and four points, in order, each a title and one line", () => {
    expect(sec).not.toBeNull();
    expect(flat(sec.querySelector(".kicker"))).toBe("Trust");
    expect(sec.querySelectorAll("h2").length).toBe(1);
    expect(points().map((p) => p.getAttribute("data-trust"))).toEqual(TRUST);
    for (const p of points()) {
      expect(p.querySelectorAll("h3").length, p.getAttribute("data-trust")!).toBe(1);
      expect(p.querySelectorAll("p").length, p.getAttribute("data-trust")!).toBe(1);
    }
  });

  it("verification: the reviewer, never the builder, runs the verification command, as ade-method's rules say", () => {
    const text = flat(sec.querySelector('[data-trust="verification"]'));
    expect(text).toMatch(/reviewer, never the builder/);
    expect(readRepo("method", "rules.md")).toMatch(/reviewer\*\*, never the builder, runs the verification command/);
  });

  it("security: keys at a hidden prompt, out of agents' reach, as ade-brain ships it", () => {
    const el = sec.querySelector('[data-trust="security"]')!;
    const text = flat(el);
    expect(text).toMatch(/hidden prompt/);
    expect(text).toMatch(/agents never see/i);
    expect(readRepo("brain", "bin/keys")).toMatch(/hidden prompt/);
    // Story W-less-text: the guard is named on Get started now (tests/siteLessText.test.ts, facts_retargeted).
  });

  it("open source: every repo it names is a public better-ade repo whose LICENSE on main is MIT", () => {
    const el = sec.querySelector('[data-trust="open-source"]')!;
    expect(flat(el)).toMatch(/MIT/);
    const named = [...el.querySelectorAll("a[href^='https://github.com/better-ade/']")].map((a) => a.getAttribute("href")!.split("/")[4]);
    expect(named.length).toBeGreaterThan(2);
    const dirs: Record<string, string> = {
      "ade-cli": REPOS.cli, "ade-brain": REPOS.brain, "ade-method": REPOS.method,
      "ade-agent-registry": REPOS.registry, "ade-skills": REPOS.skills, "ade-secrets": REPOS.secrets,
    };
    for (const n of named) {
      expect(dirs[n], `${n} is a checkout the tests read`).toBeTruthy();
      const lic = readdirSync(dirs[n]).find((f) => /^LICEN[CS]E/i.test(f))!;
      expect(lic, n).toBeTruthy();
      expect(readRepo(Object.keys(REPOS).find((k) => REPOS[k as keyof typeof REPOS] === dirs[n]) as keyof typeof REPOS, lic), n).toMatch(/^MIT License/);
    }
  });

  it("runs locally: on machines you control, and it claims no hosted service, certification or customer count", () => {
    const text = flat(sec.querySelector('[data-trust="local"]'));
    expect(text).toMatch(/Mac/);
    expect(text).toMatch(/Linux/);
    expect(text).toMatch(/ADE Computer/);
    // Story W-less-text: what an ADE Computer is (one Ubuntu desktop) is said in its own section now.
    expect(flat(home.querySelector("#computer"))).toMatch(/Ubuntu desktop/);
    expect(flat(sec)).not.toMatch(/SOC ?2|ISO ?27001|HIPAA|GDPR|certified|compliant|trusted by|\d+\s*(teams|companies|customers)/i);
  });

  it("the copy is in docs/messaging.md, the source of truth for every word on the site", () => {
    const messaging = readFileSyncSafe("docs/messaging.md");
    const part = messaging.slice(messaging.indexOf("## Home page for buyers"));
    expect(part.length).toBeGreaterThan(100);
    expect(part).toContain(flat(sec.querySelector("h2")));
    for (const p of points()) expect(part, p.getAttribute("data-trust")!).toContain(flat(p.querySelector("h3")));
    const problem = home.querySelector("#problem")!;
    expect(part).toContain(flat(problem.querySelector("h2")));
    expect(part).toContain(flat(home.querySelector(".hero-sub")));
  });
});

function readFileSyncSafe(path: string): string {
  return readFileSync(resolve(__dirname, "..", path), "utf8");
}

describe("the browser's colour bar follows the new theme", () => {
  /** The value of `--<name>` in a block of the stylesheet. */
  const token = (block: string, name: string) => new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i").exec(block)![1].toLowerCase();
  const light = css.slice(css.indexOf(":root {"), css.indexOf("@media (prefers-color-scheme: dark)"));
  const dark = css.slice(css.indexOf(':root[data-theme="dark"] {'));
  const meta = (scheme: string) =>
    home.querySelector(`meta[name="theme-color"][media="(prefers-color-scheme: ${scheme})"]`)?.getAttribute("content")?.toLowerCase();

  it("each theme-color is the page background of its theme", () => {
    expect(meta("light")).toBe(token(light, "bg"));
    expect(meta("dark")).toBe(token(dark, "bg"));
    expect(meta("dark")).toBe("#0c0c0d");
  });
});
