// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium, type Browser } from "playwright";
import { BUILT } from "./paths";

/**
 * Story W-enterprise-theme: the new look holds on a phone. Each page, in both themes, is no wider than the window at
 * 375px (and at 1440px), so nothing scrolls sideways.
 */
const PAGES = ["/", "/get-started/", "/paper/"];
const WIDTHS = [375, 1440];
const THEMES = ["light", "dark"] as const;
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

describe("no horizontal scroll", () => {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      it(`${width}px ${theme}: every page is no wider than the window`, async () => {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce" });
        // Block the font origin: the layout must hold with the fallback fonts too, and the test stays offline.
        await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
        const page = await ctx.newPage();
        try {
          for (const path of PAGES) {
            await page.goto(origin + path, { waitUntil: "load" });
            const wide = await page.evaluate(() => {
              const root = document.documentElement;
              const offenders = [...document.querySelectorAll("body *")]
                .filter((el) => el.getBoundingClientRect().right > root.clientWidth + 1 && !el.closest("pre, .table-wrap, table, [hidden]"))
                .filter((el) => getComputedStyle(el).position !== "fixed" && el.getBoundingClientRect().width > 0)
                .slice(0, 5)
                .map((el) => `${el.tagName.toLowerCase()}.${(el.getAttribute("class") ?? "").split(" ")[0]}`);
              return { scroll: root.scrollWidth, client: root.clientWidth, offenders };
            });
            expect(wide.scroll, `${path} at ${width}px ${theme}: ${wide.offenders.join(", ")}`).toBeLessThanOrEqual(wide.client);
          }
        } finally {
          await ctx.close();
        }
      }, 60_000);
    }
  }
});
