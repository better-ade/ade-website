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

Then the **ADE Computer**: one machine per engagement (a mini PC, a compute instance, or the container on your own
Docker), for dedicated work or several contracts. Examples stay generic: "a fintech client", "an agency project".
The home page no longer tells it (story `docs/stories/W-less-text.md`, 2026-11-29); the detail of each step is on Get
started.

## Positioning

For product engineers who want AI to ship real work, ADE is the self-improving, AI-native delivery environment that
turns tickets into verified, reviewed changes, unlike general AI assistants that leave you to check everything they do.
(Owner, 2026-12-10: the site speaks to product engineers; ADE reads as "AI-native Delivery Environment".)

## Tagline

**Verified, not vibed.**

Alternates:

- Your AI delivery team. Done means tested.
- Agents that ship work you can trust.

## Pillars, with proof

| Pillar | Proof |
|---|---|
| **Verified** | The verification command gates Done. No agent approves its own work. Review scales with risk. |
| **A team, not a chatbot** | 4 core roles plus specialists from ade-agent-registry. An orchestrator that dispatches tickets. Reviewers on a different model. |
| **It remembers** | The brain indexes decisions, the journal and project context. Crash recovery. |
| **You stay in control** | High-risk work waits for your approval. Secrets never reach agents. Each customer kept separate. |
| **Works where you are** | `ade ui` tabs and the file viewer in any terminal, `ade web` on your phone, the desktop app, Telegram, Remote Control, your tracker (ClickUp, Jira, Linear; every change asks first), a Mac or an Ubuntu server, an ADE Computer. |

## ADE Computer (the home page leads with it)

- **What it is.** An isolated Ubuntu desktop with ADE, VS Code, a terminal and database tools already installed. One
  per engagement, holding all of its projects, on your own Docker today. You watch its desktop in your browser, on your own machine only.
- **Early preview.** The image and its launcher are not public yet. The home page's first button is **Ask for an
  early preview**: it opens an email to the preview address (the mailbox "preview" at ardata.tech), with the subject
  "ADE Computer early preview" and a short body asking what they would use it for, their team size and their
  platform. The address is never written in a page: a small script (`site/assets/js/preview.js`) builds the link on
  click. Without JavaScript the button opens this repo's issue form
  (`.github/ISSUE_TEMPLATE/ade-computer-preview.yml`), and a small link under the button, "or open a GitHub issue",
  opens the same form. The form itself says that an issue is public.
- **Honest about the wall.** A computer is a container, not a separate machine. It is not given your home folder,
  your keys or the Docker socket, and a project folder is shared only when you name one. It can reach the internet
  and, on Docker Desktop, services on your machine that listen on localhost. Say this wherever "isolated" is said.
- **In the cloud.** Coming. Name no provider and promise no service: it is a computer you start, not one we run.
- **Never on the site:** a link to its repo (private), a command that installs or starts it, a date.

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

- **Page title.** "ADE: AI-native delivery environment for product engineers".
- **Announcement.** "The ADE Computer early preview is open." Link: "Ask for one".
- **Menu.** Product, How it works, Apps, Security, Channels, Paper (to `/paper/`), GitHub, and the button "Ask for a
  preview".
- **Hero.** Eyebrow "ADE Computer · early preview". Headline: "People lead. Agents do the work. Every result is
  verified." Sub-line: "Self-improving AI delivery for product engineers, in a computer you control. Done only when
  the tests pass." Buttons: "Ask for an early preview" and "See how it works". Three ticks: "Runs on machines you control",
  "Open source tools, MIT", "macOS and Ubuntu". Then one line, each maker's logo before its name: "Works with frontier
  models: Anthropic, DeepSeek and Google." (story W-version-c-fit: the partner badge is gone from the home page;
  story W-logos: the logos).
- **The live ADE Computer** (a drawing, beside the hero's words). "ADE Computer · ade web", "live". "Shop client ·
  projects": web "2 agents working", api "1 waits on you", mobile "idle". "Ticket 42 · refund rounds wrong · risk
  medium": "Failing test written", "Fix built", "Reviewed by another agent", "Reviewer runs the tests" "62 ok, exit
  0", then "Done" "Sent to your Telegram, with proof." Around it: "You lead" "Plan approved"; "Agents do the work"
  "builder · reviewer · QA"; the seal "VERIFIED · TESTS DECIDE DONE"; the Telegram note "Telegram · your bot" "now"
  "Ticket 42 is Done" "62 ok, exit 0, with proof".
- **The ADE agent.** The logo as a mascot on the window: the hexagon, its three corner nodes, the `>_` prompt as its
  mouth, and two eyes. Its bubble says "Planning…", "Building…", "Tests passed ✓". The lead agent in the Inside ADE
  diagram has the same eyes. CSS only; hidden on a phone.
- **Runs on.** Mini PCs "An always-on ADE Computer"; Raspberry Pi "Small, quiet, low power"; Laptops "macOS or
  Ubuntu"; Desktop computers "The machine at your desk"; ADE Computer cloud "Your ADE Computer, hosted" (Coming).
- **Works with.** Claude, DeepSeek, Gemini, ClickUp, Jira, Linear, Telegram, Docker, macOS, Ubuntu (a moving row with
  a Pause button).
- **Numbers.** "30+ projects delivered with ADE"; "13 personas, ready to use"; "3 AI providers, chosen per role"; "3
  trackers: ClickUp, Jira, Linear"; then a word in the number's place: "Self-improving" "learns from your corrections,
  with your OK" (ade-brain's `bin/learn`: rules from the person's corrections, each loaded only once they confirm it).
  Story W-version-c-fit replaced the keys number.
- **Inside ADE.** "One lead agent, everything it needs." "It remembers, plans, builds and reports back, inside a
  method that accepts only passing tests." The diagram: You (the engineer, leads, decides) asks and approves through
  Channels (Terminal, Telegram; Slack · Discord · Teams Coming); Your lead agent (a persona you pick) with its BRAIN
  (Journal of every session, Decisions and project state, Rules from your corrections, A morning briefing), A focus
  agent per project, A second opinion, read-only; it uses Skills (Plan, stories, build, review; 13 personas, or your
  own), acts with Capabilities (Repos, trackers, a browser; Claude, DeepSeek or Gemini; Keys from secure storage),
  works Tasks (Tickets with a risk level; One agent per ticket; High risk waits for your yes), inside THE ADE METHOD
  ("Plan → build, test first → verify. Done only when the tests pass."), and brings back "Done, with proof"; You
  deliver it to the Customer (your client). The diagram fits its frame and never scrolls sideways; on a narrow screen
  the same boxes and words stack top to bottom: You, Channels, the lead agent with its Brain, Skills, Capabilities and
  Tasks inside the method, "Done, with proof" back to You, and delivery to the Customer.
- **01 · People lead.** "You own the judgment." "Set it up once per customer. Then lead from anywhere."
  - "Pick a persona": Tech lead, staff engineer, fractional CTO and 10 more, or your own.
  - "Give it access": Your repos, trackers and AI services, per hub.
  - "One persona per customer": Its own hub, a focus agent per project.
  - "Run it anywhere": Your terminal at the desk, a chat app on the phone.
  - "Pick your role": "Same tool, four ways to work." Who you are, four steps each:
    - Small agency: One hub per client (Code, rules and keys kept apart.); Tickets to agents (ade dispatch starts low
      and medium risk; high risk waits for you.); Reviews by risk (Deep review only where it matters.); Delivers with
      proof (Each change carries its test output.)
    - Solo consultancy: One hub per client (Code, rules and keys never mix.); Gets a team’s process (Agents plan,
      build and review.); Works from anywhere (Follows on Telegram, approves at the terminal.); Ships like a team
      (Nothing counts until the tests pass.)
    - On call: Gets paged (Something is wrong at night.); Asks from the phone (“check why the API is slow”); The SRE
      agent digs in (It finds the cause and drafts the fix.); Stays in control (Nothing touches production without a
      yes.)
    - A team of three: One shared hub (Joined with ade hub import --share.); Shared memory (Same journal, decisions
      and state.); Own agents, own keys (Each person uses their own keys.); One bar for Done (Same rules and tests for
      all.)
- **02 · Agents do the work.** "One ADE Computer per engagement." "An Ubuntu desktop with ADE inside: a mini PC, your
  own cloud VM, or a container on your Docker. Hosted: Coming."
  - "A clear prompt": Say exactly what you want. The project's agent does it and reports back.
  - "Deep work": A focus agent in its own tab, in the project's code.
  - "ade dispatch": One agent per ready ticket. High risk waits for your yes.
  - "A second opinion": Another AI model reads and reports. It never edits.
  - "Every hub, one page" (Coming): `ade web` shows each hub's agents and what waits on you.
  - "Watch the agent's browser" (Coming): It opens on the desktop. Take over any time.
  - "It learns how you work": Your corrections become rules, only with your yes.
- **03 · Every result is verified.** "Done means the tests passed." "A reviewer runs them, never the builder."
  Ticket (Small, with a risk level.), Build (Failing test first.), Review (As deep as the risk.), Verified (The
  reviewer runs the tests.), Done (Green only.)
  - "Available now": Guided setup, each step checked. A model per role. ClickUp, Jira, Linear, Google Drive.
    Your own Telegram bot, locked to you.
  - "Every change leaves a record": A journal of each session. Decisions kept where every agent reads them. Commits
    that carry the real test output.
- **The apps.** "The app and the command." "Run your agents in the ADE desktop app, or bring ADE to any terminal with
  `ade`. Use one, or both."
  - Desktop app, "ADE terminal": A fast desktop terminal built around Claude Code. See every agent at once. The
    screenshot (caption: "The app itself: split panes, a live preview, and the scratchpad below."). Claude Code, Codex
    or any CLI agent, in tabs and split panes; A fleet view with each agent’s real cost; A prompt scratchpad that
    survives a crash; Keys in your OS keychain, never synced; Each session’s edits and pull request, beside it.
    `curl -fsSL https://ade.ardata.tech/install.sh | bash`. "macOS and Linux (x64 and arm64) · free, no account, no
    telemetry". Download, Source.
  - Command line, "ade": One command for ADE in any terminal, with or without the app. A terminal ("any terminal")
    shows `ade setup`, `ade work projects/api` and `ade web` with ade-cli's own output lines. `ade setup`: a guided
    first run, each step checked; `ade work`: start or resume a session; `ade web`: watch your agents from a browser;
    `ade init`: the method in any repo. The ade-cli install line. "macOS and Ubuntu · open source". Source.
- **Channels.** "Talk to it where you are." "Send a task, get Done with proof, say yes. Only you can answer."
  Telegram and Terminal "Works today"; Slack, Discord, Teams Coming. Each card shows the app's logo above its name;
  Terminal shows a drawn terminal (story W-logos).
- **Security and governance.** "Control by default." "Built for client work, where trust is the product."
  - "Machines you control": A mini PC, a Raspberry Pi, a laptop or desktop, your own cloud VM, or your own Docker.
  - "Keys in secure storage": Keychain, pass, or a file only you can read. Agents never see them. A paste guard
    catches a pasted key.
  - "Clients stay apart": One hub per client: code, rules and keys kept apart.
  - "Your yes on risk": High-risk work waits for your yes, production included.
  - "A record of every change": Journal, decisions, and commits with the test output.
  - "Client data, client terms": Client hubs run on Claude. Gemini only with your client's yes.
  - "Guarded chat": Only you can answer.
  - "Open source": The command, hub and app: MIT. Read every line.
  - "Used on real work: ardata's client projects, CAIDen's agents, ardata academy."
- **What it takes.** "Cost": The tools are free and MIT. You pay your AI provider. Free during the preview. "Setup":
  `ade setup`: 7 checked steps to a working hub, 2 of them optional. "Your team": One shared hub per client. Each
  developer keeps their own sign-ins. "Client data": Client hubs run on Claude. DeepSeek never; Gemini only with your
  client's yes.
- **Close.** "Lead the work. Ship it verified." "Tell us about your team. We set up your first ADE Computer with you."
  Buttons: "Ask for an early preview", "See how it works".
- **Footer.** "People lead. Agents do the work. Every result is verified." Product (ADE Computer, How it works,
  Channels), Trust (Security, Source on GitHub, The technical paper), Start (Install, Ask for a preview). "ADE · open
  source tools, MIT" · "macOS and Ubuntu". No partner badge (story W-version-c-fit).
- **Kept from before.** The early-preview mechanism below; the small "or open a GitHub issue" link under the hero's
  buttons; the download count line under them; the light and dark themes and their switch.

## The pages

- The site is three pages: the home page, **Get started** and the **technical paper**.
- **The home page** is the Version C page above, in its order: announcement, menu, hero with the live ADE
  Computer, Runs on, Works with, numbers, Inside ADE, the three acts, the apps, channels, security, what it takes, the
  close and its footer. Everything else is on Get started.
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

On the home page three more carry it: **every hub on one page** in `ade web` (ade-cli story M4), **the agent's
browser on the ADE Computer desktop** (story V6) and **ADE Computer in the cloud** ("ADE Computer cloud", "Hosted"),
and the chat apps beyond Telegram (Slack, Discord, Teams). The paper's Later line still names the cloud until its next
edition.

**Later** is one quiet line without labels: Kimi and ChatGPT, ADE Computer in the cloud, keys per hub, the `codesec`
plugin, Telegram commands for status and progress. Every sentence that says approvals happen on Telegram says what
works today (approvals are given at your own terminal) or carries the Coming label.

## What ships with ADE (Get started)

One line per public better-ade repo listed with a `job` in `site/_data/repos.yml`: its job, its latest release (from
`site/_data/releases.yml`, held to each repo's `VERSION` by the tests) and a link to the repo. ADE Computer is a line
marked early preview, with no link. `/repos/` redirects to `/get-started/#what-ships-with-ade`.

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

- **Developers.** "Hand off the ticket, keep the judgement. ADE builds test-first on the model you pick, reviews by
  risk, and you merge only what's green."
- **Product managers.** "Write what you want in plain words. Follow it from Telegram and get proof when it is
  done, without reading code. Approvals are given at your own terminal today; approval buttons in Telegram are Coming."
- **Forward deployed engineers and consultancies.** "One hub per customer. Their approved models only, their data stays
  put, every engagement document drafted."
- **Support.** "Reproduce, investigate, draft the reply. Nothing reaches a customer without your yes."

## Versus

- **General assistants (OpenClaw, Hermes).** "They're assistants for everything; ADE is a delivery team for one thing:
  shipping verified work." Respectful; no attack.
- **Coding copilots and agents alone.** "An agent writes code; ADE runs the whole loop: ticket → build → review →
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
