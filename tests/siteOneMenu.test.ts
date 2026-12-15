import { describe, expect, it } from "vitest";
import { builtPages, parse, readBuilt, readSite } from "./paths";

/** Story W-one-menu: every page has the home page's menu (_includes/header.html). */
const MENU = ["Product", "How it works", "Apps", "Security", "Paper", "GitHub", "Ask us to set one up"];
const SECTIONS = ["#computer", "#how", "#apps", "#security"];
const pages = builtPages().map((path) => ({ path, doc: parse(readBuilt(path)) }));
const home = pages.find((p) => p.path === "index.html")!.doc;
const said = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
const links = (doc: Document) => [...doc.querySelectorAll("header.vc-header nav a")];

describe("one_menu", () => {
  it("every page has one header, the home page's, with the same menu", () => {
    for (const { path, doc } of pages) {
      expect(doc.querySelectorAll("header.vc-header").length, path).toBe(1);
      expect(doc.querySelector(".site-header, .nav-toggle"), path).toBeNull();
      expect(links(doc).map(said), path).toEqual(MENU);
    }
  });

  it("off the home page, the brand and the section links go to the home page, whose sections exist", () => {
    for (const id of SECTIONS) expect(home.getElementById(id.slice(1)), id).not.toBeNull();
    expect(links(home).slice(0, SECTIONS.length).map((a) => a.getAttribute("href"))).toEqual(SECTIONS);
    expect(home.querySelector("header.vc-header .vc-brand")!.getAttribute("href")).toBe("#top");
    for (const { path, doc } of pages.filter((p) => p.path !== "index.html")) {
      expect(links(doc).slice(0, SECTIONS.length).map((a) => a.getAttribute("href")), path).toEqual(SECTIONS.map((s) => "/" + s));
      expect(doc.querySelector("header.vc-header .vc-brand")!.getAttribute("href"), path).toBe("/");
    }
  });

  it("the paper's page marks Paper as the current page; no other page marks anything", () => {
    for (const { path, doc } of pages) {
      const current = [...doc.querySelectorAll("header.vc-header [aria-current]")].map(said);
      expect(current, path).toEqual(path === "paper/index.html" ? ["Paper"] : []);
    }
  });

  it("the style sheet marks the current page and hides the menu in print", () => {
    const css = readSite("assets/css/site.css");
    expect(css).toMatch(/\.vc \.nl\[aria-current="page"\]\s*\{[^}]*color:\s*var\(--vc-ink\)/);
    // The menu has body.vc's type, so a page whose body differs shows it the same.
    const body = /body\.vc \{[^}]*font: ([^;]+); letter-spacing: ([^;]+);/.exec(css)!;
    expect(css).toContain(`.vc-header { font: ${body[1]}; letter-spacing: ${body[2]}; }`);
    const print = /@media print \{((?:[^{}]|\{[^{}]*\})*)\}/.exec(css)![1];
    expect(print).toMatch(/\.vc-header,[^{]*\{\s*display:\s*none/);
  });
});
