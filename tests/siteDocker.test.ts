import { describe, expect, it } from "vitest";
import { parse, readBuilt, readRepo } from "./paths";

/** W-docker-best: ADE works best with Docker, and the site never makes it sound required. */
describe("the site says ADE works best with Docker", () => {
  it("the home page's ticks say it", () => {
    const ticks = [...parse(readBuilt("index.html")).querySelectorAll(".vc-ticks li")].map((li) => li.textContent?.trim());
    expect(ticks).toContain("Works best with Docker");
  });

  it("get started says Docker is recommended, not required", () => {
    const need = [...parse(readBuilt("get-started/index.html")).querySelectorAll("h2")].find((h) => h.textContent === "What you need");
    const list = need?.nextElementSibling;
    const docker = [...(list?.querySelectorAll("li") ?? [])].find((li) => li.textContent?.startsWith("Docker"));
    expect(docker?.textContent).toMatch(/recommended, not required/);
  });

  it("stays true: ade-brain's doctor recommends Docker and never fails on it", () => {
    const doctor = readRepo("brain", "bin/doctor");
    expect(doctor).toMatch(/docker \(story V4\): recommended, never needed/);
    expect(doctor).not.toMatch(/line FAIL docker/);
  });
});
