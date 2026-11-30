import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { parse, readBuilt, readSite, site } from "./paths";

/** Story W-built-with: the products shipped with ADE, from one data file. */
const home = parse(readBuilt("index.html"));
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

describe("home_built_with", () => {
  const sec = home.querySelector("#shipped")!;
  const cards = () => [...sec.querySelectorAll("a.built-card")];
  it("the #shipped section has 19 cards in the data's order, each a new-tab link with a lazy, sized image", () => {
    expect(sec).not.toBeNull();
    expect(flat(sec.querySelector(".kicker"))).toBe("Used on real work");
    expect(flat(sec.querySelector("h2"))).toBe("Shipped with ADE.");
    expect(cards().length).toBe(19);
    cards().forEach((a, i) => {
      const p = data[i];
      expect(a.getAttribute("href"), p.slug).toBe(p.url);
      expect(a.getAttribute("target"), p.slug).toBe("_blank");
      expect(a.getAttribute("rel"), p.slug).toBe("noopener");
      const img = a.querySelector("img")!;
      expect(img.getAttribute("alt"), p.slug).toBe(p.name);
      expect(img.getAttribute("src"), p.slug).toContain(`/assets/img/built/${p.slug}.jpg`);
      expect(Number(img.getAttribute("width")), p.slug).toBeGreaterThan(0);
      expect(Number(img.getAttribute("height")), p.slug).toBeGreaterThan(0);
      expect(img.getAttribute("loading"), p.slug).toBe("lazy");
      expect(flat(a), p.slug).toBe(p.name);   // a name, no blurb, on the home page
    });
  });
  it("keeps the three links of the intro line, and links to /shipped/", () => {
    expect(flat(sec.querySelector(".section-head p"))).toMatch(/^In production, built by the people who build ADE: ardata.s client projects, CAIDen.s agents and ardata academy.s AI training\.$/);
    expect([...sec.querySelectorAll(".section-head a")].map(flat)).toEqual(["ardata", "CAIDen", "ardata academy"]);
    expect(sec.querySelector('a[href="/shipped/"]')).not.toBeNull();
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
  it("the home page and /shipped/ both render site.data.built_with, and the old repo list is gone", () => {
    expect(readSite("index.html")).toContain("site.data.built_with");
    expect(readSite("shipped.md")).toContain("site.data.built_with");
    expect(existsSync(site("_data/shipped.yml"))).toBe(false);
  });
});
