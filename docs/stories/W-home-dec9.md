# W-home-dec9: the home page and Get started name what shipped

Status: **Approved** (owner, 2026-12-09, the site and paper approval page: "keep all 18", pick 9A "a small story of
their own (low risk), built in the same round"). It carries the approved items B1, B3 and B4, which W-paper-refresh
leaves out of scope ("the home page"). Risk: **low** (public copy; no secret, sign-in, data or money).
Verification: the repo's verification command (README.md).

## The change (the approved text, verbatim)
Each item gives the current lines (`path:start-end`) and the approved diff. Apply them as written.

### 1. Home, the terminal card: edits and the pull request, and both Linux builds
Why: audit gap 1 and S8. ade-terminal #169 and #170 (v0.32.0), #181 (v0.34.0, arm64).
- The home page may have at most 1,005 visible words (siteLessText L31). These edits add about 10, and I could not
  build to count them. If the count fails, drop the footer change first.
- `vc-checks` is not pinned by any test.

```
site/index.html:320-322
<ul class="vc-checks"><li><svg class="vc-tick" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke-width="2" stroke-linecap="round"></path></svg><span>Claude Code, Codex or any CLI agent, in tabs and split panes</span></li><li><svg class="vc-tick" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke-width="2" stroke-linecap="round"></path></svg><span>A fleet view with each agent’s real cost</span></li><li><svg class="vc-tick" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke-width="2" stroke-linecap="round"></path></svg><span>A prompt scratchpad that survives a crash</span></li><li><svg class="vc-tick" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke-width="2" stroke-linecap="round"></path></svg><span>Keys in your OS keychain, never synced</span></li></ul>
<div class="vc-copyrow"><span class="vc-prompt">$</span><code id="vc-app-cmd">curl -fsSL https://ade.ardata.tech/install.sh | bash</code><button type="button" class="vc-copy" data-vc-copy="vc-app-cmd">Copy</button></div>
<div class="vc-app-foot"><span>macOS and Linux · free, no account, no telemetry</span><span class="vc-links"><a href="https://github.com/better-ade/ade-terminal/releases/latest" class="nl">Download</a><a href="https://github.com/better-ade/ade-terminal" class="nl">Source</a></span></div>
```
```diff
-…<span>Keys in your OS keychain, never synced</span></li></ul>
+…<span>Keys in your OS keychain, never synced</span></li><li><svg class="vc-tick" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke-width="2" stroke-linecap="round"></path></svg><span>Each session’s edits and pull request, beside it</span></li></ul>
@@ 322
-<div class="vc-app-foot"><span>macOS and Linux · free, no account, no telemetry</span>…
+<div class="vc-app-foot"><span>macOS and Linux (x64 and arm64) · free, no account, no telemetry</span>…
```
(`…` stands for the unchanged rest of the line shown above. "no telemetry" stays.)
```
docs/messaging.md:167-171
  - Desktop app, "ADE terminal": A fast desktop terminal built around Claude Code. See every agent at once. The
    screenshot (caption: "The app itself: split panes, a live preview, and the scratchpad below."). Claude Code, Codex
    or any CLI agent, in tabs and split panes; A fleet view with each agent’s real cost; A prompt scratchpad that
    survives a crash; Keys in your OS keychain, never synced. `curl -fsSL https://ade.ardata.tech/install.sh | bash`.
    "macOS and Linux · free, no account, no telemetry". Download, Source.
```
```diff
     or any CLI agent, in tabs and split panes; A fleet view with each agent’s real cost; A prompt scratchpad that
-    survives a crash; Keys in your OS keychain, never synced. `curl -fsSL https://ade.ardata.tech/install.sh | bash`.
-    "macOS and Linux · free, no account, no telemetry". Download, Source.
+    survives a crash; Keys in your OS keychain, never synced; Each session’s edits and pull request, beside it.
+    `curl -fsSL https://ade.ardata.tech/install.sh | bash`. "macOS and Linux (x64 and arm64) · free, no account, no
+    telemetry". Download, Source.
```

### 2. Home, "Available now": add Google Drive
Why: audit S6. ade-skills #21 (K9, v0.14.0) has a ready recipe that goes through the claude.ai connector. siteVersionC
NUMBERS keeps "3 trackers: ClickUp, Jira, Linear", because Google Drive is not a tracker. get-started already names it
(siteNarrative).

```
site/index.html:300-300
<li>ClickUp, Jira, Linear.</li>
```
```diff
-<li>ClickUp, Jira, Linear.</li>
+<li>ClickUp, Jira, Linear, Google Drive.</li>
```
```
docs/messaging.md:161-162
  - "Available now": Guided setup, each step checked. A model per role. Client hubs: Claude, or Gemini with the
    client's yes. ClickUp, Jira, Linear. Your own Telegram bot, locked to you.
```
```diff
-    client's yes. ClickUp, Jira, Linear. Your own Telegram bot, locked to you.
+    client's yes. ClickUp, Jira, Linear, Google Drive. Your own Telegram bot, locked to you.
```

### 3. get-started: what is inside the ADE Computer
Why: audit gap 6. ADE Computer v0.1.5 (#15) has the ADE terminal, VS Code and Brave. The sitePages L161 words stay:
"Ubuntu desktop", "VS Code", "terminal", "database tools", "per project or per task" and "your own Docker".

```
site/get-started.md:105-107
- **One ADE Computer per engagement.** A mini PC, a compute instance or a container on your own Docker, for
  dedicated work or several contracts. Inside: an Ubuntu desktop with ADE, VS Code, a terminal and database tools,
  per project or per task. It is not given your home folder, keys or Docker socket, but agents inside have full
```
```diff
-  dedicated work or several contracts. Inside: an Ubuntu desktop with ADE, VS Code, a terminal and database tools,
+  dedicated work or several contracts. Inside: an Ubuntu desktop with ADE, the ADE terminal, VS Code, a browser and database tools,
   per project or per task. It is not given your home folder, keys or Docker socket, but agents inside have full
```

## Acceptance criteria (each named by its test)
1. **home_terminal_card**: the ADE terminal card lists "Each session's edits and pull request, beside it", and its foot
   says "macOS and Linux (x64 and arm64)".
2. **home_available_now**: the home page's "Available now" list names Google Drive. siteVersionC's "3 trackers:
   ClickUp, Jira, Linear" stays.
3. **get_started_computer**: Get started's ADE Computer line names the ADE terminal and a browser. sitePages' pinned
   words stay: "Ubuntu desktop", "VS Code", "terminal", "database tools", "per project or per task", "your own Docker".
4. **home_word_cap**: the home page stays within its 1,005 visible words (siteLessText, existing). The approved text
   came to 1,013 words, and 1,010 without the foot change. Owner pick A (2026-12-09, "Home word cap: A (recommended)"):
   keep the cap, keep the foot, and cut "Client hubs: Claude, or Gemini with the client's yes." from Available now. The
   page still says it under Security ("Client data, client terms") and Cost ("Client data"). The page is 1,004 words.

## Out of scope
The paper and its page (W-paper-refresh); the learns card (waits for ade-brain BR1a-ii); Fish Audio and ElevenLabs on
the home page.
