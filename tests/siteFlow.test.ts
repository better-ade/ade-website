import { describe, expect, it } from "vitest";
import { parse, readBuilt, readRepo } from "./paths";

// "How it works" (owner, 2026-11-29): "Customer request to Spec to Done to Support.", six steps from Spec to Support.
describe("how it works: customer request to Spec to Done to Support", () => {
  const doc = parse(readBuilt("index.html"));
  const sec = doc.querySelector("#how-it-works")!;

  it("has the owner's heading", () => {
    expect(sec.querySelector("h2")!.textContent!.trim()).toBe("Customer request to Spec to Done to Support.");
  });

  it("lists the six steps in order, with no Ticket step", () => {
    const steps = [...sec.querySelectorAll(".flow-step")].map((e) => e.textContent!.trim());
    expect(steps).toEqual(["Spec", "Build", "Review", "Verified", "Done", "Support"]);
  });

  it("says Support only what the method says: the support and sysadmin specialists, and nothing live without a yes", () => {
    const items = [...sec.querySelectorAll(".flow li")];
    const support = items[items.length - 1].querySelector("p")!.textContent!;
    expect(support).toMatch(/support and sysadmin agents/);
    expect(support).toMatch(/without your yes/);
    const rules = readRepo("method", "rules.md").replace(/\s+/g, " ");
    expect(rules).toMatch(/the `support` and `sysadmin` specialists/);
    expect(rules).toMatch(/Nothing is sent to a customer, changed in an account, or run on a live system without your yes/);
  });
});
