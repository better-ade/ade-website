import { describe, it, expect } from "vitest";
import { readSite } from "./paths";

const css = readSite("assets/css/site.css");

/** Every declaration block in the stylesheet, with its selector. */
function blocks(): { selector: string; body: string }[] {
  const out: { selector: string; body: string }[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    out.push({ selector: m[1].trim().replace(/\s+/g, " "), body: m[2] });
  }
  return out;
}

/**
 * --term-bg is the terminal surface. It is deliberately dark in BOTH themes,
 * because it stands for a terminal, and so it is the one background token with
 * no light-mode override. --text flips: near-white on dark, near-black on light.
 *
 * Pairing them paints near-black on near-black the moment someone switches to
 * light mode. That shipped: the inline code chips in the feature cards
 * (.claude/agents/, CLAUDE.md, /BMad:tasks:) rendered at a contrast ratio of
 * 1.0, which is invisible rather than merely hard to read.
 *
 * Code chips elsewhere already use --code-bg, which does have a light value.
 */
describe("text is never painted on the terminal surface in a theme-flipping colour", () => {
  it("has no rule setting background var(--term-bg) with color var(--text)", () => {
    const bad = blocks().filter(
      (b) => /background[^;]*var\(--term-bg\)/.test(b.body) && /(^|[^-])color:\s*var\(--text\)\s*[;}]/.test(b.body),
    );
    expect(bad.map((b) => b.selector)).toEqual([]);
  });

  it("still defines --term-bg once, with no light-mode override, which is why the rule above matters", () => {
    const defs = css.match(/--term-bg:/g) ?? [];
    expect(defs.length).toBe(1);
  });

  it("gives --code-bg a value in both themes, so code chips have a safe background", () => {
    const defs = css.match(/--code-bg:/g) ?? [];
    expect(defs.length).toBeGreaterThanOrEqual(2);
  });
});

/** WCAG relative luminance and contrast, for opaque #rrggbb colours. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
function tokens(block: string): Record<string, string> {
  return Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

/**
 * Story W-enterprise-theme: every text token reads at AA (4.5 to 1) on every surface token, in light and in dark, and
 * the primary button's ink reads on the button. The values are literal hex, so the check needs no browser.
 */
describe("contrast AA in light and dark", () => {
  const light = tokens(/:root\s*\{([^}]*)\}/.exec(css)![1]);
  const darkData = tokens(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/.exec(css)![1]);
  const darkSystem = tokens(/@media \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme="light"\]\)\s*\{([^}]*)\}/.exec(css)![1]);
  const dark = { ...light, ...darkData };
  const INKS = ["text", "text-2", "text-3", "orange", "accent-text", "violet"];
  const SURFACES = ["bg", "bg-2", "panel", "panel-2"];

  it("the dark theme is the same whether the system or the toggle picks it", () => {
    expect(darkSystem).toEqual(darkData);
  });

  for (const [name, theme] of [["light", light], ["dark", dark]] as const) {
    it(`${name}: each text token is at least 4.5 to 1 on each surface`, () => {
      for (const ink of INKS) {
        for (const s of SURFACES) {
          expect(theme[ink], `--${ink}`).toMatch(/^#[0-9a-f]{6}$/i);
          expect(theme[s], `--${s}`).toMatch(/^#[0-9a-f]{6}$/i);
          expect(contrast(theme[ink], theme[s]), `${name}: --${ink} on --${s}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it(`${name}: the primary button's ink is at least 4.5 to 1 on the button`, () => {
      expect(contrast(theme["btn-ink"], theme["btn-bg"]), name).toBeGreaterThanOrEqual(4.5);
    });
  }
});
