import { describe, expect, it } from "vitest";
import { parse, readBuilt } from "./paths";

/** Story W-shipped: a page of the products shipped with ADE (its cards are tested in siteBuiltWith.test.ts, story W-built-with). */
const page = parse(readBuilt("shipped/index.html"));
const start = parse(readBuilt("get-started/index.html"));

describe("shipped_linked", () => {
  // The home page's own footer links to /shipped/ too (story W-meta-links, tests/siteMetaLinks.test.ts).
  it("the header and the footer link to /shipped/, and the page marks itself current in the header", () => {
    for (const doc of [start, page]) {
      expect(doc.querySelector('#site-nav a[href="/shipped/"]'), "header").not.toBeNull();
      expect(doc.querySelector('footer a[href="/shipped/"]'), "footer").not.toBeNull();
    }
    expect(page.querySelector('#site-nav a[href="/shipped/"]')!.getAttribute("aria-current")).toBe("page");
    expect(start.querySelector('#site-nav a[href="/shipped/"]')!.getAttribute("aria-current")).toBeNull();
  });
});

describe("shipped_short", () => {
  it("the page's visible text is 450 words or fewer", () => {
    const main = page.querySelector("main")!.cloneNode(true) as Element;
    for (const e of main.querySelectorAll("script, style, template, svg, [hidden]")) e.remove();
    expect((main.textContent ?? "").match(/\S+/g)!.length).toBeLessThanOrEqual(450);
  });
});
