import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { parse, readBuilt, readRepo, site } from "./paths";

/**
 * The home page's secure storage section (story W-secure-storage): where a key lives, held to ade-brain's main so the
 * page cannot claim a store or a command the hub does not have.
 */
const home = parse(readBuilt("index.html"));
const sec = home.querySelector("#storage");
const text = ((sec?.textContent) ?? "").replace(/\s+/g, " ");

describe("the home page's secure storage section", () => {
  // Story W-enterprise-theme puts the home page in buyer order: How it works, then Trust, then this section as the
  // detail of Trust's security point. It no longer sits right after How it works, nor right before the close.
  it("is a section of its own, with its kicker and heading, right after Trust", () => {
    expect(sec).not.toBeNull();
    expect(sec!.querySelector(".kicker")!.textContent).toBe("Secure storage");
    expect(sec!.querySelector("h2")!.textContent).toBe("Keys stay in secure storage.");
    const ids = [...home.querySelectorAll("main section[id]")].map((s) => s.id);
    expect(ids.indexOf("trust")).toBe(ids.indexOf("how-it-works") + 1);
    expect(ids.indexOf("storage")).toBe(ids.indexOf("trust") + 1);
    expect(ids[ids.length - 1]).toBe("built-with");
  });

  it("keeps the sections alternating plain and tinted", () => {
    const secs = [...home.querySelectorAll("main section[id]")].filter((s) => s.id !== "");
    const tints = secs.map((s) => s.classList.contains("tint"));
    for (let i = 1; i < tints.length; i++) expect(tints[i], secs[i].id).toBe(!tints[i - 1]);
  });

  it("shows the paper's Figure 4 from the site's own files, with alt text, and links to the paper", () => {
    const img = sec!.querySelector("img")!;
    expect(img.getAttribute("src")).toBe("/assets/img/paper/keys.svg");
    expect(existsSync(site("assets/img/paper/keys.svg"))).toBe(true);
    expect((img.getAttribute("alt") ?? "").length).toBeGreaterThan(40);
    expect([...sec!.querySelectorAll("a")].some((a) => a.getAttribute("href") === "/paper/")).toBe(true);
  });

  // Story W-less-text: the section is one line now. The detail it dropped (where a key lives, how it goes in, how it
  // is shared, the paste guard) is checked where the site still says it: tests/siteLessText.test.ts, facts_retargeted.
  it("says in one line that a key is typed once, at a hidden prompt, as ade-brain's bin/keys does", () => {
    expect(readRepo("brain", "bin/keys")).toMatch(/hidden prompt/);
    expect(text).toContain("A key is typed once, at a hidden prompt. Agents never see the value.");
    expect(sec!.querySelector("ul")).toBeNull();
  });
});

describe("the secure storage figure in both themes (story W-enterprise-theme)", () => {
  // The paper's Figure 4 (keys.svg) is drawn on white, and an <img> cannot take the page's colours; so the section
  // shows it in the light theme and a dark drawing of the same figure in the dark one. tests/siteThemeVisual.test.ts
  // checks which one a browser shows, whichever picks the theme.
  const figure = sec!.querySelector("figure")!;
  const imgs = [...figure.querySelectorAll("img")];

  it("has the paper's figure for light and a dark drawing of it for dark, with the same words for a screen reader", () => {
    expect(imgs.map((i) => [i.className, i.getAttribute("src")])).toEqual([
      ["fig-light", "/assets/img/paper/keys.svg"],
      ["fig-dark", "/assets/img/keys-dark.svg"],
    ]);
    expect(imgs[1].getAttribute("alt")).toBe(imgs[0].getAttribute("alt"));
    const dark = readFileSync(site("assets/img/keys-dark.svg"), "utf8");
    expect(dark).not.toMatch(/fill="(#fff|#ffffff|white)"/i);
    // The same figure: every word of the paper's drawing is in the dark one.
    const words = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
    expect(words(dark)).toEqual(words(readFileSync(site("assets/img/paper/keys.svg"), "utf8")));
  });
});
