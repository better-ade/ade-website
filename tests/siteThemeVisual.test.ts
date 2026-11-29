// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium, type Browser, type Page } from "playwright";
import { BUILT } from "./paths";

/**
 * Story W-enterprise-theme, as a browser draws it: the hero headline is two or three lines on a wide screen and
 * readable on a phone, and the secure storage figure is drawn for the theme it is shown in, not a white box on a
 * dark page.
 */
const TYPES: Record<string, string> = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".json": "application/json",
};

let server: Server;
let origin = "";
let browser: Browser;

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
  browser = await chromium.launch();
}, 60_000);

afterAll(async () => {
  await browser?.close();
  await new Promise((ok) => server?.close(ok));
});

/** Opens a page offline (the font origin blocked) in a theme, and runs `fn` on it. */
async function open<T>(path: string, width: number, theme: "light" | "dark", fn: (page: Page) => Promise<T>): Promise<T> {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce", bypassCSP: true });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const page = await ctx.newPage();
  try {
    await page.goto(origin + path, { waitUntil: "load" });
    return await fn(page);
  } finally {
    await ctx.close();
  }
}

describe("the hero headline", () => {
  // The site sets the headline in Inter, from Google Fonts, which a test cannot fetch. Arial (Liberation Sans on
  // Linux, metric-compatible) sets this headline within 3% of Inter's width at the same size, unlike the system
  // fallbacks, which differ by platform; so the test sets the headline in it to count lines as a reader sees them.
  const lines = (width: number) =>
    open("/", width, "light", async (page) => {
      await page.addStyleTag({ content: '.hero h1 { font-family: Arial, "Liberation Sans", sans-serif !important; }' });
      return page.evaluate(() => {
        const h1 = document.querySelector(".hero h1")!;
        const style = getComputedStyle(h1);
        return { lines: Math.round(h1.getBoundingClientRect().height / parseFloat(style.lineHeight)), size: parseFloat(style.fontSize) };
      });
    });

  for (const width of [1024, 1280, 1440, 1920]) {
    it(`is two or three lines at ${width}px, at 44px or larger`, async () => {
      const h = await lines(width);
      expect(h.lines, `${h.size}px`).toBeGreaterThanOrEqual(2);
      expect(h.lines, `${h.size}px`).toBeLessThanOrEqual(3);
      expect(h.size).toBeGreaterThanOrEqual(44);
    }, 60_000);
  }

  it("is readable at 375px: three lines at most, at 32px or larger", async () => {
    const h = await lines(375);
    expect(h.lines, `${h.size}px`).toBeLessThanOrEqual(3);
    expect(h.size).toBeGreaterThanOrEqual(32);
  }, 60_000);
});

describe("the secure storage figure follows the theme", () => {
  // The paper's Figure 4 (keys.svg) is drawn on white, and an <img> cannot take the page's colours; so the home page
  // shows it in the light theme and a dark drawing of the same figure in the dark one, whichever picks the theme.
  // tests/siteStorage.test.ts holds the two images and the dark drawing's words.
  /** The one figure image shown, its source, its background and the mean lightness (0-1) of what it draws. */
  const shown = (page: Page) =>
    page.evaluate(async () => {
      const all = [...document.querySelectorAll<HTMLImageElement>("#storage figure img")];
      const vis = all.filter((i) => getComputedStyle(i).display !== "none");
      const img = vis[0];
      img.loading = "eager";
      if (!img.complete || !img.naturalWidth) await new Promise((ok) => img.addEventListener("load", ok, { once: true }));
      const c = document.createElement("canvas");
      [c.width, c.height] = [220, 75];
      const g = c.getContext("2d")!;
      g.fillStyle = getComputedStyle(img).backgroundColor;
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      return { count: vis.length, src: img.getAttribute("src"), lightness: sum / (d.length / 4) };
    });

  const cases = [
    { name: "the system's dark theme", scheme: "dark", pick: null, dark: true },
    { name: "the toggle's dark theme on a light system", scheme: "light", pick: "dark", dark: true },
    { name: "the system's light theme", scheme: "light", pick: null, dark: false },
    { name: "the toggle's light theme on a dark system", scheme: "dark", pick: "light", dark: false },
  ] as const;
  for (const c of cases) {
    it(`in ${c.name} it is ${c.dark ? "dark, not a white box" : "the paper's figure on white"}`, async () => {
      const got = await open("/", 1440, c.scheme, async (page) => {
        if (c.pick) await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), c.pick);
        return shown(page);
      });
      expect(got.count).toBe(1);
      expect(got.src).toBe(c.dark ? "/assets/img/keys-dark.svg" : "/assets/img/paper/keys.svg");
      if (c.dark) expect(got.lightness).toBeLessThan(0.3);
      else expect(got.lightness).toBeGreaterThan(0.7);
    }, 60_000);
  }
});
