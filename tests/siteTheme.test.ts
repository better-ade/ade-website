import { describe, expect, it } from "vitest";
import { parse, readBuilt, readSite } from "./paths";

/**
 * Story W-enterprise-theme: a calm, enterprise-grade look (light first, warm neutral greys, the logo's orange as the
 * one brand colour, no glows, no gradient text, no decorative gradients). Its home page tests went with story
 * W-version-c.
 */
const css = readSite("assets/css/site.css");
const home = parse(readBuilt("index.html"));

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

// Story W-version-c retired "the home page is in buyer order" and "the home page has the trust section": the home page
// is the Version C mockup now, held section by section in tests/siteVersionC.test.ts.

describe("the browser's colour bar follows the new theme", () => {
  /** The value of `--<name>` in a block of the stylesheet. */
  const token = (block: string, name: string) => new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i").exec(block)![1].toLowerCase();
  const light = css.slice(css.indexOf(":root {"), css.indexOf("@media (prefers-color-scheme: dark)"));
  const dark = css.slice(css.indexOf(':root[data-theme="dark"] {'));
  const meta = (doc: Document, scheme: string) =>
    doc.querySelector(`meta[name="theme-color"][media="(prefers-color-scheme: ${scheme})"]`)?.getAttribute("content")?.toLowerCase();
  const start = parse(readBuilt("get-started/index.html"));

  // Story W-meta-links: the home page (body.vc) has its own light background, --vc-bg; the other pages keep --bg.
  it("each theme-color is the page background of its theme", () => {
    const vcLight = css.slice(css.lastIndexOf(":root {"), css.lastIndexOf("@media (prefers-color-scheme: dark)"));
    expect(meta(home, "light")).toBe(token(vcLight, "vc-bg"));
    expect(meta(start, "light")).toBe(token(light, "bg"));
    for (const doc of [home, start]) {
      expect(meta(doc, "dark")).toBe(token(dark, "bg"));
      expect(meta(doc, "dark")).toBe("#0c0c0d");
    }
  });
});
