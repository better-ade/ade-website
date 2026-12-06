// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium, type Browser, type Page } from "playwright";
import { BUILT } from "./paths";

/**
 * Story W-enterprise-theme, as a browser draws it: the hero headline is short on a wide screen and readable on a
 * phone. Story W-version-c: the headline is the mockup's three sentences, one to a line, and the last may wrap once. (Its secure storage figure went with the storage section, story W-version-c.)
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
      await page.addStyleTag({ content: '#top h1 { font-family: Arial, "Liberation Sans", sans-serif !important; }' });
      return page.evaluate(() => {
        const h1 = document.querySelector("#top h1")!;
        const style = getComputedStyle(h1);
        return { lines: Math.round(h1.getBoundingClientRect().height / parseFloat(style.lineHeight)), size: parseFloat(style.fontSize) };
      });
    });

  for (const width of [1024, 1280, 1440, 1920]) {
    it(`is three or four lines at ${width}px, at 44px or larger`, async () => {
      const h = await lines(width);
      expect(h.lines, `${h.size}px`).toBeGreaterThanOrEqual(3);
      expect(h.lines, `${h.size}px`).toBeLessThanOrEqual(4);
      expect(h.size).toBeGreaterThanOrEqual(44);
    }, 60_000);
  }

  it("is readable at 375px: four lines at most, at 32px or larger", async () => {
    const h = await lines(375);
    expect(h.lines, `${h.size}px`).toBeLessThanOrEqual(4);
    expect(h.size).toBeGreaterThanOrEqual(32);
  }, 60_000);
});
