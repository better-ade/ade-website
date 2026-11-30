import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parse, readBuilt, readSite, site } from "./paths";

/** Story W-shipped: a page of the projects shipped with ADE. */
const page = parse(readBuilt("shipped/index.html"));
const home = parse(readBuilt("index.html"));
const start = parse(readBuilt("get-started/index.html"));
const ORG = "https://github.com/better-ade";
const ORDER = ["ade-terminal", "ade-cli", "ade-brain", "ade-method", "ade-skills", "ade-agent-registry", "ade-secrets", "ade-website"];
const flat = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
const rows = () => [...page.querySelectorAll(".page-body li")];

describe("shipped_lists_projects", () => {
  it("/shipped/ lists the eight projects in order, each with a description, its repo and its releases", () => {
    expect(rows().length).toBe(ORDER.length);
    rows().forEach((li, i) => {
      const name = ORDER[i];
      expect(flat(li.querySelector("strong")), name).toBe(name);
      const hrefs = [...li.querySelectorAll("a")].map((a) => a.getAttribute("href"));
      expect(hrefs, name).toEqual([`${ORG}/${name}`, `${ORG}/${name}/releases`]);
      const description = flat(li).replace(name, "").replace(/Source\s*·\s*Releases\s*$/, "").replace(/^:/, "").trim();
      expect(description.length, name).toBeGreaterThan(5);
    });
  });
});

describe("shipped_one_source", () => {
  const source = readSite("_data/shipped.yml");
  const names = [...source.matchAll(/^- name: (\S+)/gm)].map((m) => m[1]);
  it("the list comes from site/_data/shipped.yml", () => {
    expect(names).toEqual(ORDER);
    expect(readSite("shipped.md")).toContain("site.data.shipped");
    expect(readFileSync(site("shipped.md"), "utf8")).not.toMatch(/better-ade\/ade-/);
  });
  it("every repo it names is one the site already links to, or is ade-terminal or ade-website", () => {
    const linked = new Set<string>();
    for (const doc of [home, start]) {
      for (const a of doc.querySelectorAll('a[href*="github.com/better-ade/"]')) {
        linked.add(/\/better-ade\/([^/?#]+)/.exec(a.getAttribute("href")!)![1]);
      }
    }
    for (const n of names) {
      if (n === "ade-terminal" || n === "ade-website") continue;
      expect(linked.has(n), n).toBe(true);
    }
  });
});

describe("shipped_linked", () => {
  it("the header and the footer link to /shipped/, and the page marks itself current in the header", () => {
    for (const doc of [home, start, page]) {
      expect(doc.querySelector('#site-nav a[href="/shipped/"]'), "header").not.toBeNull();
      expect(doc.querySelector('footer a[href="/shipped/"]'), "footer").not.toBeNull();
    }
    expect(page.querySelector('#site-nav a[href="/shipped/"]')!.getAttribute("aria-current")).toBe("page");
    expect(home.querySelector('#site-nav a[href="/shipped/"]')!.getAttribute("aria-current")).toBeNull();
  });
});

describe("shipped_short", () => {
  it("the page's visible text is 250 words or fewer", () => {
    const main = page.querySelector("main")!.cloneNode(true) as Element;
    for (const e of main.querySelectorAll("script, style, template, svg, [hidden]")) e.remove();
    expect((main.textContent ?? "").match(/\S+/g)!.length).toBeLessThanOrEqual(250);
  });
});
