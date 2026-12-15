import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { BUILT, REPOS, builtPages, parse, readBuilt, readRepo, readSite } from "./paths";

/**
 * The technical paper, at /paper/. Its text comes from the paper's source through scripts/paper-page.py; the page
 * is held here to its place on the site, and to the repos where it names a role, a release or a service. Every
 * `ade` command and every Coming item in it is also covered by tests/siteTruth.test.ts, which reads every page.
 */
const PDF = "/assets/ade-whitepaper.pdf";
const paper = parse(readBuilt("paper/index.html"));
const main = paper.querySelector("main")!;
const text = (main.textContent ?? "").replace(/\s+/g, " ");

describe("the technical paper's page", () => {
  it("exists at /paper/, with its title as the one h1, the byline and a description", () => {
    expect(builtPages()).toContain("paper/index.html");
    expect(paper.querySelectorAll("h1").length).toBe(1);
    expect(paper.querySelector("h1")!.textContent).toBe("Fast and verified: delivering software with a team of AI agents");
    expect((main.querySelector(".lead")!.textContent ?? "").trim()).toBe("The ADE team · Conceived May 2025 · This edition December 2026");
    expect(text).not.toMatch(/draft for review/i);
    expect(paper.querySelector('meta[name="description"]')!.getAttribute("content")!.length).toBeGreaterThan(80);
  });

  it("is in the sitemap", () => {
    const sitemap = readFileSync(join(BUILT, "sitemap.xml"), "utf8");
    expect(sitemap).toMatch(/<loc>https:\/\/[^/<]+\/paper\/<\/loc>/);
  });

  // Story W-one-menu: every page has the home page's menu, where Paper is the sixth item.
  it("is in the menu of every page", () => {
    for (const page of builtPages()) {
      const items = [...parse(readBuilt(page)).querySelectorAll("#site-nav a")];
      expect(items[4].textContent, page).toBe("Paper");
      expect(items[4].getAttribute("href"), page).toBe("/paper/");
    }
    expect(paper.querySelector('#site-nav a[aria-current="page"]')!.textContent).toBe("Paper");
  });

  it("has a table of contents that lists every section, each linked to its heading", () => {
    const toc = [...main.querySelectorAll("#markdown-toc a")];
    const sections = [...main.querySelectorAll("h2, h3")].filter((h) => h.textContent !== "Contents");
    expect(main.querySelectorAll("h2").length).toBeGreaterThanOrEqual(11);
    expect(sections.length).toBeGreaterThanOrEqual(19);
    expect(toc.map((a) => a.textContent)).toEqual(sections.map((h) => h.textContent));
    for (const [i, a] of toc.entries()) expect(a.getAttribute("href")).toBe("#" + sections[i].id);
    expect(sections[0].textContent).toBe("Abstract");
  });

  it("renders its tables as tables, inside the page's prose so they take the site's table rules", () => {
    const tables = [...main.querySelectorAll(".prose table")];
    expect(tables.length).toBe(5);
    for (const t of tables) {
      expect(t.querySelectorAll("thead th").length).toBeGreaterThanOrEqual(2);
      expect(t.querySelectorAll("tbody tr").length).toBeGreaterThanOrEqual(3);
    }
    // No markdown left unrendered.
    expect(text).not.toMatch(/\|---|\*\*|^#+ /m);
    const css = readSite("assets/css/site.css");
    expect(css).toMatch(/\.prose table\s*\{[^}]*overflow-x:\s*auto/);
    expect(css).toMatch(/\.prose\s*\{[^}]*overflow-wrap:\s*break-word/);
  });

  it("shows its five figures from the site's own files, each with its caption as the alt text and under it", () => {
    const figures = [...main.querySelectorAll("figure.paper-fig")];
    expect(figures.map((f) => f.querySelector("img")!.getAttribute("src"))).toEqual(
      ["lifecycle", "arch", "dataflow", "keys", "sharing"].map((n) => `/assets/img/paper/${n}.svg`),
    );
    for (const [i, f] of figures.entries()) {
      const img = f.querySelector("img")!;
      const caption = (f.querySelector("figcaption")!.textContent ?? "").trim();
      expect(caption).toMatch(/^Figure [1-5]\. \S/);
      expect(img.getAttribute("alt")).toBe(caption);
      const file = join(BUILT, img.getAttribute("src")!);
      expect(existsSync(file), img.getAttribute("src")!).toBe(true);
      // A drawing of its own: nothing fetched, nothing run.
      const svg = readFileSync(file, "utf8");
      expect(svg).toMatch(/^<svg /);
      expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', "")).not.toMatch(/https?:|<script|<image|<foreignObject|\son[a-z]+=|@import|url\((?!#)/);
      expect(i).toBeLessThan(5);
    }
    expect(figures.length).toBe(5);
    // The numbered list that figures 4 and 5 sit in keeps counting: the security model's six points are one list.
    const list = main.querySelector("[id=\"5-security-model\"] ~ ol")!;
    expect(list.querySelectorAll(":scope > li").length).toBe(6);
    expect(list.querySelector(":scope > li:nth-child(1) figure.paper-fig img")!.getAttribute("src")).toBe("/assets/img/paper/keys.svg");
    // Figure 5, keys sealed to one person (ade-brain story I4), sits in the sixth point, which names the command.
    const sixth = list.querySelector(":scope > li:nth-child(6)")!;
    expect(sixth.querySelector("figure.paper-fig img")!.getAttribute("src")).toBe("/assets/img/paper/sharing.svg");
    expect(sixth.textContent).toMatch(/bin\/keys share/);
    expect(sixth.textContent).toMatch(/bin\/keys receive/);
  });

  it("lists its references as one numbered list, and every citation in the text points at one of them", () => {
    const refs = [...main.querySelectorAll("ol.paper-refs > li")];
    expect(refs.length).toBe(7);
    expect(main.querySelector("#references + ol.paper-refs")).not.toBeNull();
    // The citation numbers stay plain text: "[5]" in a sentence, never a link.
    const cited = new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
    expect(cited.size).toBeGreaterThan(0);
    for (const n of cited) expect(n >= 1 && n <= refs.length, `[${n}]`).toBe(true);
    for (const a of main.querySelectorAll("a")) expect(a.textContent).not.toMatch(/^\[\d+\]$/);
    // An address in a reference is a link to exactly that address, and none is to a GitHub account the site may not link.
    const links = refs.flatMap((li) => [...li.querySelectorAll("a")]);
    expect(links.length).toBeGreaterThanOrEqual(5);
    for (const a of links) {
      expect(a.getAttribute("href")).toBe(a.textContent);
      expect(a.getAttribute("href")).toMatch(/^https:\/\//);
      if (a.getAttribute("href")!.includes("github.com")) expect(a.getAttribute("href")).toMatch(/^https:\/\/github\.com\/(better-ade|bmad-code-org)\//);
    }
  });

  it("offers the PDF, and the file it links is a PDF of this paper", () => {
    const link = [...main.querySelectorAll("a")].find((a) => (a.textContent ?? "").trim() === "Download PDF")!;
    expect(link).toBeTruthy();
    expect(link.getAttribute("href")).toBe(PDF);
    const file = join(BUILT, PDF);
    expect(existsSync(file)).toBe(true);
    const bytes = readFileSync(file);
    expect(bytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(20000);
    // The page itself prints without the menu, the footer or the button.
    const css = readSite("assets/css/site.css");
    const print = /@media print \{((?:[^{}]|\{[^{}]*\})*)\}/.exec(css)![1];
    expect(print).toMatch(/\.site-header, \.site-footer, \.skip, \.paper-actions\s*\{\s*display:\s*none/);
    expect(print).toMatch(/\.prose table\s*\{[^}]*display:\s*table/);
    expect(css).toMatch(/@page\s*\{\s*size:\s*A4/);
  });

  // Story W-computer-available-2: the PDF is rebuilt from the paper's source, which names the image's apps as
  // ade-computer v0.1.9 ships them. Its text is read with pdftotext (poppler; CI installs it).
  it("paper_pdf_apps: the PDF's text says the image is v0.1.9 with VSCodium and Chromium, and names neither VS Code nor Brave as its apps", () => {
    const raw = execFileSync("pdftotext", ["-enc", "UTF-8", join(BUILT, PDF), "-"], { encoding: "utf8" });
    // A word the column hyphenated at a line end is joined again; then one space between words.
    const pdf = raw.replace(/-\n(?=\S)/g, "").replace(/\s+/g, " ");
    expect(pdf).toContain("The image (v0.1.9) also carries");
    expect(pdf).toMatch(/VSCodium \(VS Code['’]s open-?source build\)/);
    expect(pdf).toContain("the Chromium browser");
    expect(pdf).not.toContain("The image (v0.1.8)");
    expect(pdf).not.toMatch(/early preview/i);
    expect(pdf.replace(/VS Code['’]s open-?source build/g, "").match(/\bVS Code\b|\bBrave\b/g) ?? []).toEqual([]);
  });
});

describe("what the paper says is true of the repos", () => {
  it("its four core roles are ade-method's, in order", () => {
    const core: { name: string }[] = JSON.parse(readRepo("method", "ade.json")).core_roles;
    const para = [...main.querySelectorAll("p")].find((p) => /^Four core roles do the work\./.test((p.textContent ?? "").trim()))!;
    const named = [...para.querySelectorAll("strong")].map((s) => (s.textContent ?? "").toLowerCase()).slice(0, core.length);
    expect(named).toEqual(core.map((r) => r.name));
  });

  it("its evidence table keeps the first build's counts and adds the count to 14 December, with each repo's release (story W-paper-refresh)", () => {
    const table = main.querySelector("[id=\"6-evidence-building-ade-with-ade\"] ~ table")!;
    expect([...table.querySelectorAll("thead th")].map((th) => (th.textContent ?? "").trim())).toEqual(
      ["Repository", "Merged, 20 to 23 Nov", "Merged, 20 Nov to 14 Dec", "Latest release"],
    );
    const rows = Object.fromEntries(
      [...table.querySelectorAll("tbody tr")].map((tr) => {
        const cells = [...tr.querySelectorAll("td")].map((td) => (td.textContent ?? "").trim());
        return [cells[0], cells];
      }),
    );
    // The release column is each repo's latest on the date the paper names, 14 December 2026: a later release changes
    // site/_data/releases.yml (siteTruth.test.ts), never this table.
    const released = { "ade-cli": "v0.2.24", "ade-brain": "v1.4.0", "ade-skills": "v0.14.0", "ade-secrets": "v0.3.1", "ade-method": "v2.4.0", "ade-agent-registry": "v1.1.0" };
    for (const [name, version] of Object.entries(released)) expect(rows[name][3], name).toBe(version);
    // ade-terminal (the ADE terminal) and ade-drill are counted from 20 November; neither was in the first count.
    expect(rows["ade-terminal"].slice(1)).toEqual(["(not counted)", "98", "v0.39.1"]);
    expect(text).toContain("a release is the repository’s latest on 14 December 2026");
    expect(rows["ade-drill"].slice(1)).toEqual(["(none)", "15", "v0.1.0"]);
    // Each column's total is the sum of its rows: the first build's 142 over eight repos, kept as counted, and 500 over ten.
    const names = Object.keys(rows).filter((name) => name !== "Total");
    expect(names.length).toBe(10);
    const sum = (col: number) => names.map((n) => Number(rows[n][col]) || 0).reduce((a, b) => a + b, 0);
    expect(names.filter((n) => /^\d+$/.test(rows[n][1])).length).toBe(8);
    expect(sum(1)).toBe(Number(rows.Total[1]));
    expect(sum(2)).toBe(Number(rows.Total[2]));
    expect(rows.Total[1]).toBe("142");
    expect(rows.Total[2]).toBe("500");
    for (const n of names) expect(Number(rows[n][2]), n).toBeGreaterThanOrEqual(Number(rows[n][1]) || 0);
  });

  it("the abstract and section 6 give the same counts and the same \"as of\" dates, and say what the new count covers", () => {
    const abstract = text.slice(text.indexOf("Abstract"), text.indexOf("Keywords:"));
    const sec = text.slice(text.lastIndexOf("6. Evidence"), text.lastIndexOf("7. Related work"));
    expect(abstract).toContain("142 pull requests merged across eight repositories in the first four days (as of 23 November 2026)");
    expect(abstract).toContain("500 across ten repositories from 20 November to 14 December (as of 14 December 2026)");
    expect(sec).toContain("The first build took four days (20 to 23 November 2026); its numbers are as of 23 November 2026, 14:10 UTC");
    expect(sec).toContain("from 20 November to 14 December 2026, 09:27 UTC; its numbers are as of 14 December 2026");
    expect(sec).toMatch(/ade-terminal \(the ADE terminal, built since February 2026, with 193 pull requests merged in all; only those from 20 November are counted\)/);
    expect(sec).toContain("Two are not counted: ade-metrics (one pull request, on 8 December) and the .github repository (six)");
    expect(sec).toContain("A count is the pull requests GitHub lists as merged in the window");
    // The adversarial-review figures are the first build's, not extended: still 17, still dated 21 to 23 November.
    expect(abstract).toContain("all 17 adversarial reviews with a recorded verdict in the first days");
    expect(sec).toContain("Between 21 and 23 November the hub’s journal records 17 adversarial reviews with a verdict");
    expect(sec).toContain("The review figures below are from the first build and were not counted again");
  });

  it("paper_belief: the abstract opens on the belief and the conclusion closes on it (story W-paper-refresh)", () => {
    const belief = "We believe this is how software will be built: people lead, AI agents do the work, and every result is verified.";
    // The first paragraph after each heading (the contents list also says "Abstract", so no text slicing here).
    const opening = (main.querySelector("#abstract + p")!.textContent ?? "").replace(/\s+/g, " ").trim();
    const closing = (main.querySelector("[id=\"9-conclusion\"] + p")!.textContent ?? "").replace(/\s+/g, " ").trim();
    expect(opening.startsWith(belief)).toBe(true);
    expect(closing.endsWith(belief)).toBe(true);
  });

  it("the services it says ADE runs today are the ones ade-cli can test live, and the rest are labelled Coming", () => {
    const cli = readRepo("cli", "ade");
    const live = /^LIVE_PROVIDERS="([^"]*)"/m.exec(cli)![1].split(/\s+/);
    const gated = new Set([...cli.matchAll(/"([a-z]+)\|[^"|]*\(needs the live check\)"/g)].map((m) => m[1]));
    const para = [...main.querySelectorAll("p")].find((p) => /^Each role can run on a different service\./.test((p.textContent ?? "").trim()))!;
    expect(para.textContent).toContain("Today ADE runs Claude, DeepSeek and Gemini");
    for (const id of ["anthropic", "deepseek", "gemini"]) {
      expect(live, id).toContain(id);
      expect(gated.has(id), id).toBe(false);
    }
    // Kimi and Qwen are rows in ade-brain with no go line yet; no provider has an orchestrator go.
    const lib = readRepo("brain", "bin/lib.sh");
    const rows = /^providers\(\) \{ echo "([^"]*)"; \}/m.exec(lib)![1].split(/\s+/);
    for (const id of ["kimi", "qwen"]) {
      expect(rows, id).toContain(id);
      expect(lib, id).not.toMatch(new RegExp(`^\\s*${id}:[a-z]+\\) return 0`, "m"));
    }
    expect(lib).not.toMatch(/^\s*[a-z]+:orchestrator\) return 0/m);
    const said = (para.textContent ?? "").replace(/\s+/g, " ");
    expect(said).toContain("with Kimi and Qwen waiting on their live test");
    expect(said).toContain("The orchestrator runs on Claude; running it on DeepSeek, Kimi or Qwen, in the owner’s own hubs only, is next");
    expect(para.querySelectorAll(".coming").length).toBe(2);
  });

  it("the sixth security point says what bin/keys receive checks in a signed block (ade-brain story I5)", () => {
    const sec = text.slice(text.lastIndexOf("age does not prove who sealed a block"), text.lastIndexOf("6. Evidence"));
    const keys = readRepo("brain", "bin/keys");
    // Signed with the sender's SSH key before sealing; checked against the keys GitHub publishes for that sender.
    expect(keys).toContain("ssh-keygen -Y sign");
    expect(keys).toContain("ssh-keygen -Y verify");
    expect(keys).toContain("github.com/");
    expect(sec).toMatch(/signs its contents with their SSH key before sealing/);
    expect(sec).toMatch(/checks it against the keys GitHub publishes for that sender/);
    expect(keys).toContain("(verified: signed by $sfp)");
    expect(sec).toMatch(/shows verified with the key.s fingerprint/);
    // The refusals the text names, and --from.
    expect(keys).toMatch(/not you \(forwarded\?\); --any-to takes it anyway/);
    expect(sec).toContain("sealed to someone else and passed on");
    expect(keys).toMatch(/--from \$want/);
    expect(sec).toMatch(/with --from <user> it refuses any other sender/);
    expect(keys).toContain("store these? [y/N]");
    expect(sec).toContain("receive asks before storing anything");
    // One-time links (ade-brain story I6): only ciphertext goes to the service; a refused block is kept.
    expect(keys).toContain("/api/v3/guest/secret/conceal");
    expect(keys).toMatch(/refuse\(\) \{[^\n]*keep_block/);
    expect(sec).toMatch(/With --link, share posts the sealed block to a Onetime Secret service/);
    expect(sec).toContain("keeps the sealed copy so the receiver can try again");
    // Section 8 says what the signature does not prove.
    expect(text.slice(text.lastIndexOf("8. Limits"))).toContain("A signature proves a key, not a person.");
  });

  it("section 3.8 says what ade-brain installs for Docker, and that it never joins the docker group", () => {
    const sec = text.slice(text.lastIndexOf("3.8 Isolated local tests"), text.lastIndexOf("4. The owner"));
    const lib = readRepo("brain", "bin/lib.sh"), server = readRepo("brain", "bin/server"), doctor = readRepo("brain", "bin/doctor");
    expect(lib).toContain("brew install colima docker docker-compose");
    expect(sec).toMatch(/Colima[\s\S]*docker and docker-compose clients/);
    expect(/server_docker\(\) \{ echo "([^"]*)"/.exec(server)![1].split(" ")).toEqual(expect.arrayContaining(["docker.io", "docker-compose-v2"]));
    expect(sec).toContain("docker.io and docker-compose-v2");
    // Published ports stay on loopback; the group is printed, never joined.
    expect(server).toContain('{"ip": "127.0.0.1"}');
    expect(sec).toContain("publish their ports on the server itself only");
    expect(server).not.toMatch(/^\s*run [^#\n]*(usermod|gpasswd)/m);
    expect(sec).toMatch(/never adds the hub.s user to the docker group/);
    expect(doctor).toMatch(/WARN/);
    expect(sec).toMatch(/warn when it is missing and never fail/);
  });

  it("section 2 and Appendix A carry ade-method's ask-before-installing rule (M3) and its attribution setting", () => {
    const rules = readRepo("method", "rules.md").replace(/\s+/g, " ");
    expect(rules).toContain("**Ask before installing.** When a task seems to need a skill, plugin or specialist that isn't installed, the coordinator names it, says why, and asks; it is installed only after the owner says yes.");
    expect(rules).toContain("follows the project's setting (`HUB_AI_ATTRIBUTION`; off unless the owner turns it on)");
    expect(readRepo("method", "VERSION").trim()).toBe("2.4.0");
    const sec = text.slice(text.lastIndexOf("2. The ADE method"), text.lastIndexOf("3. Architecture"));
    expect(sec).toMatch(/Ask before installing\. When a task seems to need a skill, plugin or specialist that is not installed, the coordinator names it, says why, and asks; it is installed only after the owner says yes/);
    expect(sec).toContain("(ade-method 2.4.0)");
    expect(sec).toContain("AI attribution is off unless the owner turns it on");
    const appendix = text.slice(text.lastIndexOf("Appendix A"), text.lastIndexOf("Appendix B"));
    expect(appendix).toContain("Ask before installing. A skill, plugin or specialist is installed only after the owner says yes.");
  });

  it("section 3.1 says what ade-brain's bin/update does (ADR 0008), as the script does it", () => {
    const sec = text.slice(text.lastIndexOf("3.1 The hub"), text.lastIndexOf("3.2 Roles"));
    const update = readRepo("brain", "bin/update") + readRepo("brain", "bin/update.py");
    const adr = readRepo("brain", ".ade/context/decisions/0008-hub-template-updates.md").replace(/\s+/g, " ");
    expect(sec).toMatch(/`?update`?, `?brain`? and others/);
    // Release tags, three-way merges, a temporary worktree, and a fast-forward after the gate.
    expect(adr).toContain("Source: ade-brain's release tags");
    expect(sec).toContain("fetches ade-brain’s release tags, shows what changes, asks once");
    expect(update).toContain(`"git", "merge-file"`);
    expect(sec).toContain("merged three ways");
    expect(adr).toContain("Any conflict stops the whole update with both sides shown; nothing is half-applied.");
    expect(sec).toContain("A real clash stops the whole update with both sides shown");
    expect(adr).toMatch(/new `hub\.conf` keys are appended with their defaults; an existing value is never changed/i);
    expect(sec).toContain("an existing value is never changed");
    expect(sec).toContain("moves only by a fast-forward after the gate passes");
    // Refused in an agent session.
    expect(update).toMatch(/in_agent_session && refuse "refused in an agent session/);
    expect(sec).toContain("bin/update is refused in an agent session");
    expect(readRepo("brain", "CHANGELOG.md")).toMatch(/## 1\.1\.1[\s\S]*A hub from before `bin\/update` can take a release/);
    expect(sec).toContain("Since 1.1.1 a hub made before bin/update existed can take a release too");
  });

  it("section 3.9 names the ADE terminal and its artifact viewer, and section 8 states the viewer's residual", () => {
    const sec = text.slice(text.lastIndexOf("3.9 The ADE terminal, the desktop app"), text.lastIndexOf("4. The owner"));
    expect(main.querySelector("[id=\"39-the-ade-terminal-the-desktop-app\"]")).not.toBeNull();
    expect(sec).toContain("The ADE terminal (ade-terminal) is a desktop terminal for macOS and Linux built around Claude Code");
    expect(sec).toContain("Since v0.32.0 each session has a live Changes panel with its edits and a read-only pull request viewer");
    expect(sec).toContain("and Redis connections (redis-cli) open in a tab too (v0.37.0)");
    expect(sec).toContain("the app writes no method files into a project it opens");
    expect(sec).toContain("Since v0.28.0 it opens a claude.ai artifact link in a side panel");
    expect(sec).toContain("no IPC permission names it and the app refuses any command from it");
    expect(sec).toContain("Only claude.ai and its sign-in pages may be its top frame");
    // The site already names the repo's job the same way (site/_data/repos.yml).
    expect(readSite("_data/repos.yml")).toContain("The ADE terminal, the desktop app");
    const limits = text.slice(text.lastIndexOf("8. Limits"), text.lastIndexOf("9. Conclusion"));
    expect(limits).toContain("The artifact viewer’s residual.");
    expect(limits).toContain("The owner accepted this on 30 November 2026");
  });

  it("section 5 says what ade connect does, and section 8 keeps GitHub and npm under Coming; ade install and the app's updater have shipped", () => {
    const changelog = readRepo("cli", "CHANGELOG.md").replace(/\s+/g, " ");
    expect(changelog).toContain("`ade connect <service>` at a person's terminal installs the guard and the service's plugin in project scope");
    expect(changelog).toContain("ade never reads, stores or prints a token");
    expect(text).toContain("ade connect <service> sets one up at the person’s own terminal: it installs the guard and the service’s plugin");
    expect(text).toContain("ade never reads, stores or prints a token");
    // GitHub's recipe is held in ade-skills, so ade connect for GitHub stays Coming.
    expect(JSON.parse(readRepo("skills", "plugins/guard/connectors/github.json")).state).toBe("held");
    const coming = [...main.querySelectorAll("li")].find((li) => li.querySelector(".coming") && /ade connect for GitHub/.test(li.textContent ?? ""))!;
    expect(coming).toBeTruthy();
    const said = (coming.textContent ?? "").replace(/\s+/g, " ");
    expect(said).toContain("on non-Claude models; ade on npm.");
    expect(existsSync(resolve(REPOS.cli, "package.json"))).toBe(false);
    // Not merged: ade-llm-gateway (siteTruth NOT_MERGED); named here under Coming. Database connections and Redis
    // shipped in ade-terminal v0.37.0 (DT2 #204, DT3 #205), so they are off this line.
    expect(said).toContain("ade connect for GitHub; ADE’s own LLM gateway");
    expect(said).not.toMatch(/database connections|Redis/);
    // Shipped in ade-cli 0.2.23 (A46, A47): section 3's table says both, and neither is under Coming.
    expect(said).not.toMatch(/ade install|ade update/);
    expect(readRepo("cli", "ade")).toMatch(/^\s*install\) cmd_install/m);
    expect(changelog).toContain("`ade update` updates Better Terminal (A46)");
    expect(text).toContain("ade install, which puts everything ADE needs on a computer after one yes; ade update, which keeps it current, the ADE terminal too (0.2.23)");
  });

  it("the connectors and the guard it names are ade-skills plugins, and the specialists are in the registry", () => {
    const plugins: { name: string }[] = JSON.parse(readRepo("skills", ".claude-plugin/marketplace.json")).plugins;
    for (const n of ["clickup", "jira", "linear", "orgo", "google-drive", "elevenlabs", "fishaudio", "guard"]) expect(plugins.map((p) => p.name), n).toContain(n);
    for (const n of ["ClickUp", "Jira", "Linear", "Orgo", "Google Drive", "ElevenLabs", "Fish Audio"]) expect(text, n).toContain(n);
    const roles: { name: string }[] = JSON.parse(readRepo("registry", "registry.json")).roles;
    for (const n of ["support", "sysadmin"]) expect(roles.map((r) => r.name), n).toContain(n);
  });
});
