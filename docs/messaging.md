# ADE messaging

The source of truth for every word on the site. Pages take their copy from here; when the story changes, change it
here first, then the pages. Approved by the owner.

## Core story

- **Problem.** AI agents write code fast, but nobody trusts what they ship. Teams spend their time checking,
  untangling and redoing agent work. Every session starts from zero, and the agent grades its own homework.
- **Turn.** Speed was never the hard part. Trust is.
- **Promise.** ADE gives you an AI delivery team that works like a good engineering team: it plans, builds and
  reviews, it remembers, and nothing counts as done until the tests say so.

## One engineer's day (the thread across the site)

Owner, 2026-11-24. The site follows one software engineer who builds several projects, for several customers. Every
page that introduces ADE tells it in the same four steps, in this order (story `docs/stories/W-narrative.md`):

1. **You.** Your persona (one of ade-brain's personas, picked by `ade hub new`), the roles around you (ade-method's
   core roles, ade-agent-registry's specialists) and your responsibilities (you approve; the verification command
   decides Done).
2. **Your context, tools and access.** Claude, each project's memory, and services connected one at a time with
   `ade connect <service>`. Name a service only if ade-skills has a recipe or a plugin for it; a `held` recipe
   (GitHub, Gmail, Slack, Outlook, Microsoft Teams, Discord in v0.9.0) is labelled Coming.
3. **Projects and customers.** `ade project add`, one focus agent per project (`ade work`), several tasks at once
   (`ade dispatch`), one hub per customer (`ade hub new`).
4. **Run it from the terminal or Telegram.** `ade ui` at the desk, the bot locked to you on the phone.

Then the **ADE Computer**: one machine for many engagements, or one each (a mini PC, a compute instance, or the container on your own
Docker), for dedicated work or several contracts. Examples stay generic: "a fintech client", "an agency project".
The home page no longer tells it (story `docs/stories/W-less-text.md`, 2026-11-29); the detail of each step is on Get
started.

## Positioning

**Never "ticket"** (owner, 2026-12-14: "it makes it looks like it's too scoped"): say the work, a goal, a feature. Only the
dashboard's real `[tickets]` button keeps the word.

For product and forward deployed engineers who want AI to ship real work, ADE is the self-improving, AI-native
delivery environment that turns your goals into verified, reviewed changes, unlike general AI assistants that leave
you to check everything they do.
(Owner, 2026-12-10: the site speaks to product engineers; ADE reads as "AI-native Delivery Environment". Owner,
2026-12-16, story W-fde: and to forward deployed engineers, in the hero and the page title.)

## Tagline

**Verified, not vibed.**

Alternates:

- Your AI delivery team. Done means tested.
- Agents that ship work you can trust.

## Pillars, with proof

| Pillar | Proof |
|---|---|
| **Verified** | The verification command gates Done. No agent approves its own work. Review scales with risk. |
| **A team, not a chatbot** | 4 core roles plus specialists from ade-agent-registry. An orchestrator that dispatches the work. Reviewers on a different model. |
| **It remembers** | The brain indexes decisions, the journal and project context. Crash recovery. |
| **You stay in control** | High-risk work waits for your approval. Secrets never reach agents. Each customer kept separate. |
| **Works where you are** | `ade ui` tabs and the file viewer in any terminal, `ade web` on your phone, the desktop app, Telegram, Remote Control, your tracker (ClickUp, Jira, Linear; every change asks first), a Mac or an Ubuntu server, an ADE Computer. |

## ADE Computer (the home page leads with it)

- **What it is.** An isolated Ubuntu desktop with ADE, VSCodium (VS Code's open-source build), Chromium, a terminal and
  database tools already installed. One
  holds many tasks and several engagements, each with its own hub (`ade hub new`, `ade dispatch`), on your own Docker today.
  Engagements in one computer share its user, files and sign-ins: say "add another" for a customer to keep apart. Never
  "one per engagement" (owner, 2026-12-14; story W-many-engagements). You watch its desktop in your browser, on your own machine only.
- **Available** (since v0.1.9; story W-computer-available). The image (`ghcr.io/better-ade/computer`) and its
  launcher (better-ade/ade-computer) are public. Get started gives the three commands ade-computer's README gives:
  pull the image, clone the repo, `bin/ade-computer up try`. The home page's first button, **Get an ADE Computer**,
  goes there. The image carries VSCodium and Chromium, never "VS Code" or "Brave".
- **Ask us to set it up.** "or ask us to set one up" under the hero's buttons, "Ask us to set it up" in the close and at
  the end of Get started's ADE Computer item: each opens an email to the preview address (the mailbox "preview" at
  ardata.tech), with the subject "Set up an ADE Computer" and a short body asking what they would use it for, their
  team size and their platform. The address is never written in a page: a small script (`site/assets/js/preview.js`)
  builds the link on click. Without JavaScript each opens this repo's issue form
  (`.github/ISSUE_TEMPLATE/ade-computer-preview.yml`). The form itself says that an issue is public.
- **Honest about the wall.** A computer is a container, not a separate machine. It is not given your home folder,
  your keys or the Docker socket, and a project folder is shared only when you name one. It can reach the internet
  and, on Docker Desktop, services on your machine that listen on localhost. Say this wherever "isolated" is said.
- **In the cloud.** Coming. Name no provider and promise no service: it is a computer you start, not one we run.
- **Never on the site:** a date. The commands that start one are only on Get started.

## AI services per role (on Get started, under step 2)

- **Headline.** "Mix AI services per role." Each role runs on the service you pick for it; `ade roles` shows which.
- **Roles.** One line per role, with the service it runs on in the hero's drawing: Orchestrator,
  Product and Architect on Claude, Developer on Gemini, Reviewer on DeepSeek.
- **Specialists.** **Support** and **Sysadmin**, "loaded when needed" (from ade-agent-registry).
- **Later, one quiet line (not a section, no labels).** "Later: Kimi and ChatGPT as services, ADE Computer in the
  cloud, keys per hub (`ade key`, `ade vault`), the `codesec` plugin, and Telegram commands for status and progress."
  Once, in the paper; the home page has no Later line.
- **Services.** Available today: **Claude**, **DeepSeek**, **Gemini**. Then **GLM**, **Muse**, **Kimi** and
  **ChatGPT**, each with its own Coming label.

## The home page (Version C, story W-version-c)

Owner, 2026-12-06: the approved mockup `docs/design/version-c.dc.html`. For product engineers (owner, 2026-12-10;
it was small dev team firms: agencies and dev shops doing client work). The words below are the page's, word for word; the page says nothing else. "Soon" and
"Planned" in the mockup are the site's **Coming** label.

**Say each thing once, in one short sentence** (owner, 2026-12-14, story W-simple: "simplify", "less wording"). A
section is a headline, at most one sentence, and the thing itself. A truth that fits two sections goes in one. Six
sections and 404 words at most (350 before story W-three, 395 before story W-computer-available, 401 before story W-fde): a new visitor understands the page in one minute ("simplify the website", the same
day). Details live on Get started, the paper and the repos' READMEs.

- **Page title.** "ADE: AI-native delivery environment for product and forward deployed engineers".
- **Announcement.** None: the hero says it (story W-computer-available; owner, 2026-12-16: "do we need this on the
  site?").
- **Menu.** Product, How it works, Apps, Security, Paper (to `/paper/`), GitHub, and the button "Ask us to
  set one up".
- **Hero.** Eyebrow "ADE Computer · available now". Headline: "People lead. Agents do the work. Every result is
  verified." Sub-line: "Self-improving AI delivery for product and forward deployed engineers, in a computer you
  control. Done only when the tests pass." Buttons: "Get an ADE Computer" (to Get started's ADE Computer item) and
  "See how it works". Under
  them, a small link: "or ask us to set one up". Three ticks: "Open source tools, MIT",
  "macOS and Ubuntu", "Works best with Docker". Then one line, the maker's logo before its name: "Works on Anthropic
  Frontier Models and Claude Code." (story W-version-c-fit: the partner badge is gone from the home page;
  story W-logos: the logos).
- **The ADE Computer, a real picture** (story W-simple; it was a drawing). A window titled "ADE Computer", "live",
  around a screenshot of one with a made-up project in it: the code editor, and the ADE terminal where `npm test` reports four
  tests passed. Around it: the seal "VERIFIED · TESTS DECIDE DONE"; the Telegram note "Telegram · your bot" "now"
  "The refunds feature is Done" "4 tests pass, with proof". A picture of a computer never shows a real project, a name or a key.
- **The ADE agent.** The logo as a mascot on the window: the hexagon, its three corner nodes, the `>_` prompt as its
  mouth, and two eyes. Its bubble says "Planning…", "Building…", "Tests passed ✓". CSS only.
- **How it works.** "You own the judgment." "Set it up once per customer, then lead from anywhere." Three cards, two
  points each:
  - 01 "People lead": Pick one of 13 personas, or your own. Give it your repos, ClickUp, Jira, Linear, Google Drive.
  - 02 "Agents do the work": `ade dispatch`: agents on everything that's ready, side by side. They learn from your corrections, with your OK.
    (ade-brain's `bin/learn`: rules from the person's corrections, each loaded only once they confirm it.)
  - 03 "Every result is verified": Failing test first, then the code. A reviewer runs the tests, never the builder.
- **The computer.** "One ADE Computer, many engagements." "An Ubuntu desktop with ADE inside: a mini PC, your own cloud
  VM, or a container on your Docker. Hosted: Coming." Beside it, real pictures of three computers that ran at once
  (`shop-api`, `billing-api`, `clinic-web`, made-up projects), one window over the other, each with its name (caption:
  "One runs many tasks. Add more to keep customers apart."; each has its own home, password and network: ade-computer's
  README, "The launcher"; stories W-many, W-many-engagements). Under them, three cards (story W-three; owner, 2026-12-14: "add coding agents and browser automation
  control", "sync to hub"):
  - "Coding agents": Claude Code and the Gemini CLI, installed. Or bring your own. (ade-computer's README.)
  - "Browser automation": Agents open pages, click and test. They ask before sending anything. (ade-skills' `browse`,
    "Ask first". Not "watch the agent's browser": ade-brain story V6 is not merged.)
  - "Sync to hub": Each session's notes go to your hub's git repo, after a secret check. (ade-brain's `bin/session-end`
    runs `bin/sync --auto`, which refuses to commit without gitleaks.)
- **The apps.** "The apps and the command." "The tools are free and MIT. You pay your AI provider." The ADE terminal's
  screenshot (caption: "Split panes, a live preview, and the scratchpad below."), and four cards, each one line, with one
  install command where there is one:
  - Desktop app, "ade-terminal": A fast desktop terminal built around Claude Code.
    `curl -fsSL https://ade.ardata.tech/install.sh | bash`. "macOS and Linux · no account, no telemetry". Download,
    Source.
  - Command line, "ade-cli": ADE in any terminal. The ade-cli install line. "macOS and Ubuntu".
    Source.
  - Isolated computer, "ade-computer": An isolated computer for ADE, in Docker. No command.
    "Docker · amd64 and arm64". Start it, Source.
  - Browser extension, "ade-browser-extension": Your agent uses the one tab you share. No command. "Chrome and Brave".
    Chrome Web Store, Source.
- **The browser extension** (owner, 2026-12-31; story W-browser-extension). "Your browser, one shared tab." "ADE Browser
  lets your agent work in your own Chrome or Brave." A picture of a shared tab (caption: "A shared tab, and Stop."), and three points:
  - Your agent asks for a tab. You check its code and share one.
  - Each click and key press asks you first. Stop ends it at once. (Reading the shared tab does not ask: never say it does.)
  - Automation mode, off by default: its own tabs, any site, no prompts. It never types into a password field.
  - Buttons: "Add to Chrome or Brave" (the Chrome Web Store) and "Source". Under them: "Needs ADE on the same computer."
- **Security and governance.** "Control by default."
  - "Keys in secure storage": Keychain, pass, or a file only you can read. Agents never see them.
  - "Clients stay apart": One hub per client. Client hubs run on Claude. DeepSeek never; Gemini only with your client's
    yes.
  - "Your yes on risk": High-risk work waits for your yes, production included.
  - "A record of every change": Journal, decisions, and commits with the test output.
  - One line for the channels that work today, each logo before its name: "Talk to it on Telegram or in the terminal.
    Only you can answer." Slack, Discord and Teams are not named until they work.
- **Close.** "Lead the work. Ship it verified." "Start one yourself, or tell us about your team and we set it up with
  you." Buttons: "Get started" (to Get started's ADE Computer item) and "Ask us to set it up".
- **Footer.** "People lead. Agents do the work. Every result is verified." Product (ADE Computer, How it works,
  Shipped with ADE), Trust (Security, Source on GitHub, The technical paper), Start (Install, Ask us to set one up). "ADE · open
  source tools, MIT" · "macOS and Ubuntu". No partner badge (story W-version-c-fit).
- **Kept from before.** The email and issue form of "Ask us to set it up" (ADE Computer, above); the download count
  line under the hero's buttons; the light and dark themes and their switch.

## The pages

- The site is three pages: the home page, **Get started** and the **technical paper**.
- **The home page** is the page above, in its order: menu, hero with the ADE Computer's picture, how it
  works, the computer, the apps, security, the close and its footer. Everything else is on Get started.
- **Get started** is numbered steps, one command each, then the ADE Computer, the verification commands and what
  ships. The guide, the Repos page
  and the ADE app page are gone; their addresses, and every older address that pointed at them, redirect to the
  home page.
- **The paper** (`/paper/`, "Paper" in the menu): "Fast and verified: delivering software with a team of AI
  agents", by "The ADE team · Conceived May 2025 · This edition November 2026", with the conception sentence after the abstract. Its text is the paper's own, copied as it is; the page adds a table of
  contents, a "Download PDF" link and the site's Coming label where the paper names work that is not merged. Its
  numbers are as of 23 November 2026 and say so. The Version C home page does not link it; the menu of the other pages does.
- Where a page used to link to a guide page, it links to the README of the public better-ade repo that documents the
  same thing, or to nothing.

## What works today, in plain words

- **The guided first run.** `ade setup`: seven steps from nothing to a working hub, two of them optional (Claude Code, sign in
  to Claude, sign in to GitHub, your hub, tools, your first project, Telegram), each said before it runs and checked after. A step that fails
  says what went wrong in one line and offers what fits; `ade setup` again resumes where you are.
- **Telegram control.** Your own bot, locked to you alone. Once it is locked, the chat runs in auto mode: your main
  agent acts on your messages without asking at the terminal, Claude Code's auto mode still refuses risky actions,
  and one line in `hub.conf` turns it off.
- **`ade web`.** A read-only page of your agents, their logs and the journal, keys hidden: on this machine, or on
  your tailnet for your phone.
- **`ade project`.** `ade project add <path or git address>` brings a repo you already have into the hub; `list`
  shows them; `--scan` finds the repos in a folder. Released in ade-cli v0.2.8.
- **`ade shot`.** Screenshots as proof, kept with the project; `--tg` sends one to you on Telegram. Released in
  ade-cli v0.2.8.
- **Connectors and the guard.** ClickUp, Jira, Linear and Orgo, each through the service's own server; reads are free,
  every change asks. The guard refuses the commands that print a stored token.
  `ade connect <service>` connects ClickUp, Jira, Linear or Google Drive to a project with your own sign-in; the
  project records names only.
- **Keys.** Typed only at a hidden prompt in your own terminal. Agents never see a value.

## Coming, and later

There is no Coming section on the home page. Whatever is not merged and is **next** keeps a small **Coming** label
where it is mentioned. Only three things are next: **approval buttons on Telegram**, **Telegram pairing without
commands**, and **the connectors beyond ClickUp, Jira, Linear and Google Drive** (`ade connect` is merged; the
GitHub, Gmail, Slack, Outlook, Microsoft Teams and Discord recipes are held). The GLM and
Muse providers, Gemini in `ade setup`'s live test and an Anthropic API key or DeepSeek for the orchestrator keep their
label too.

On the home page only one thing carries it: the hosted ADE Computer ("Hosted: Coming"). The page does not name what is
not merged: **every hub on one page** in `ade web` (ade-cli story M4), **the agent's browser on the ADE Computer
desktop** (story V6), and the chat apps beyond Telegram (Slack, Discord, Teams). The paper's Later line still names the
cloud until its next edition.

**Later** is one quiet line without labels: Kimi and ChatGPT, ADE Computer in the cloud, keys per hub, the `codesec`
plugin, Telegram commands for status and progress. Every sentence that says approvals happen on Telegram says what
works today (approvals are given at your own terminal) or carries the Coming label.

## What ships with ADE (Get started)

One line per public better-ade repo listed with a `job` in `site/_data/repos.yml`: its job, its latest release (from
`site/_data/releases.yml`, held to each repo's `VERSION` by the tests) and a link to the repo. ade-computer is one of
them (public since v0.1.9). `/repos/` redirects to `/get-started/#what-ships-with-ade`.

## The download count (the hero and Get started)

Owner, 2026-11-28 (story `docs/stories/W-download-count.md`). One plain line, under the hero's buttons and on Get
started: "**2,300+ downloads** of ADE and ade-terminal". The number is rounded down to the hundred, so it never
overstates, and has thousands separators.

- **What is counted.** The release asset downloads of ade-terminal and ade-cli, from GitHub's releases API, summed
  over every release. The Pages build fetches it (`scripts/fetch-downloads.sh`), and the daily build keeps it fresh.
- **What is not.** Installs from a package manager and a `git clone` are not counted, and the page never says they
  are.
- **No count, no line.** When the fetch fails the line is left out: never a 0 and never an old number shown as
  current. Plain text: no badge image, and nothing is fetched in the browser.

## Built on BMAD v6

The footer says "ADE · open source, MIT licensed" and, beside it, "From the Engineering Practices at AR Data Intelligence Solutions Inc." It does not say what ADE is built on, nor that unmerged work is marked Coming. The paper keeps its own account.

## Questions (said on Get started, under "What you need" and step 1)

- **Who pays for the AI models?** You do, directly: your own Claude account, or your own API key with each AI service
  you choose. ADE is free and open source, under the MIT license.
- **What is a hub?** Your persona's store: one git repository per owner or per client, made from ade-brain. It holds
  the memory, the journal, the agents' rules and each project's context. Your code stays in its own repos.
- **Where do my prompts go?** Only to the AI services you choose. ADE runs no server and collects nothing. Telegram
  messages pass through Telegram.

## Audience messages

- **Developers.** "Hand off the work, keep the judgement. ADE builds test-first on the model you pick, reviews by
  risk, and you merge only what's green."
- **Product managers.** "Write what you want in plain words. Follow it from Telegram and get proof when it is
  done, without reading code. Approvals are given at your own terminal today; approval buttons in Telegram are Coming."
- **Forward deployed engineers and consultancies.** "One hub per customer. Their approved models only, their data stays
  put, every engagement document drafted."
- **Support.** "Reproduce, investigate, draft the reply. Nothing reaches a customer without your yes."

## Versus

- **General assistants (OpenClaw, Hermes).** "They're assistants for everything; ADE is a delivery team for one thing:
  shipping verified work." Respectful; no attack.
- **Coding copilots and agents alone.** "An agent writes code; ADE runs the whole loop: plan → build → review →
  verified → done, with memory."
- **DIY scripts.** "The method, guardrails and recovery are already built and tested."

## Objections

- **Is it safe?** Approvals, owner-only actions, secrets out of agents' reach, per-customer isolation.
- **Lock-in?** Open source, any model, your own account.
- **Just prompts?** A tested system, verified by its own test suites.

## Tone

Calm, precise, engineering-honest, no hype. Show real output.

**Short** (owner, 2026-11-24: "too wordy"). Headlines of 2 to 6 words, one short sentence under each (two at most),
bullets over paragraphs, and each point made once on a page. The messages in this file are the meaning; the pages
may say them in fewer words. The home page has no separate pillars section: each pillar's proof sits in the story,
the ADE Computer or How it works.

## Rules for the pages

- **Truth.** Every claim matches what is merged on `main` in the better-ade repos today. Anything not merged yet is
  labelled **Coming**. The site's tests hold the pages to the repos where they can (see `tests/`).
- No hosted service, subscription or pricing. No customer names or full names. "Free during the preview." is not a price. No AI attribution.
- GitHub links go only to better-ade's public repos (the Repos page's list). Never a private repo.
- **Keys.** The site never shows a key, and never tells anyone to paste one into a chat, a file or a command line.

## Privacy and Terms

Two pages, `/privacy/` and `/terms/`, linked from the footer of every page. Their words are in `site/privacy.md` and
`site/terms.md`: a change to what a tool sends changes the privacy page in the same release.
