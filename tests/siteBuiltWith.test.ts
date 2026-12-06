import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { parse, readBuilt, readSite, site } from "./paths";

/** Story W-built-with: the products shipped with ADE, from one data file. */
const page = parse(readBuilt("shipped/index.html"));
const flat = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

type Product = { slug: string; name: string; url: string; blurb: string };
/** Reads site/_data/built_with.yml (flat entries of four quoted or plain scalars). */
function products(): Product[] {
  const out: Product[] = [];
  let cur: Record<string, string> | null = null;
  for (const line of readSite("_data/built_with.yml").split("\n")) {
    const m = /^(- )?\s*(slug|name|url|blurb):\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[3].trim();
    if (/^".*"$/.test(v)) v = JSON.parse(v);
    if (m[1]) { cur = {}; out.push(cur as Product); }
    cur![m[2]] = v;
  }
  return out;
}
const data = products();

describe("built_with_data", () => {
  it("site/_data/built_with.yml lists the 19 products, in order, with slug, name, https url and blurb, and an image each", () => {
    expect(data.length).toBe(19);
    expect(data.map((p) => p.slug).slice(0, 3)).toEqual(["w3io", "koneksi", "datark"]);
    expect(data.at(-1)!.name).toBe("One Over Zero");
    for (const p of data) {
      expect(p.name, p.slug).toBeTruthy();
      expect(p.blurb.length, p.slug).toBeGreaterThan(10);
      expect(p.url, p.slug).toMatch(/^https:\/\/\S+$/);
      expect(existsSync(site(`assets/img/built/${p.slug}.jpg`)), p.slug).toBe(true);
    }
    expect(new Set(data.map((p) => p.slug)).size).toBe(19);
  });
});

describe("shipped_page_cards", () => {
  it("/shipped/ shows the 19 cards with their blurbs, in order", () => {
    const cards = [...page.querySelectorAll(".page-body a.built-card")];
    expect(cards.length).toBe(19);
    cards.forEach((a, i) => {
      expect(flat(a.querySelector("h3")), data[i].slug).toBe(data[i].name);
      expect(flat(a.querySelector("p")), data[i].slug).toBe(data[i].blurb);
      expect(a.getAttribute("href"), data[i].slug).toBe(data[i].url);
      expect(a.querySelector("img")!.getAttribute("loading"), data[i].slug).toBe("lazy");
    });
  });
});

describe("built_with_one_source", () => {
  // The home page's #shipped section went with story W-version-c; /shipped/ is the one place the products are shown.
  it("/shipped/ renders site.data.built_with, and the old repo list is gone", () => {
    expect(readSite("shipped.md")).toContain("site.data.built_with");
    expect(existsSync(site("_data/shipped.yml"))).toBe(false);
  });
});
