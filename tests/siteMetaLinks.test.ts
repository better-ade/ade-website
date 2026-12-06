import { describe, expect, it } from "vitest";
import { parse, readBuilt } from "./paths";

/** Story W-meta-links: the home footer links to Get started and Shipped; the share and browser-bar tags match the page. */
const home = parse(readBuilt("index.html"));
const meta = (sel: string) => home.querySelector(sel)?.getAttribute("content");

describe("home_footer_links", () => {
  it("the home page's footer links to /get-started/ and /shipped/", () => {
    expect(home.querySelector('footer a[href="/get-started/"]'), "get started").not.toBeNull();
    expect(home.querySelector('footer a[href="/shipped/"]'), "shipped").not.toBeNull();
  });
});

describe("og_alt_matches_image", () => {
  it("og:image:alt is the text og.png shows", () => {
    expect(meta('meta[property="og:image:alt"]')).toBe("ADE: Verified, not vibed. Your AI delivery team. Done means tested.");
    expect(meta('meta[property="og:image:alt"]')).not.toMatch(/engineering leaders/i);
  });
});
