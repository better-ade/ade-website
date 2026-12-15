# W-computer-available: ADE Computer is available

Status: **Approved** (owner, 2026-12-15: "then let's just update the site that it's now available"). Risk: **low**
(public copy; no secret, sign-in, data or money). Verification: the repo's verification command (README.md).
**Merge only when** ADE Computer 0.1.9 can be pulled without sign-in from `ghcr.io/better-ade/computer`, and the
`better-ade/ade-computer` repo is public. Until then the PR stays open.

## Why
ADE Computer 0.1.9 is published as an open image (ade-computer PC18, PC21). The site still calls it an early preview
to ask for by email, and says it is not public.

## The change (before → after)
| Where | Before | After |
|---|---|---|
| Announcement (`_layouts/home.html:13-19`) | "The ADE Computer early preview is open." · "Ask for one" | (removed: the hero says it; owner, 2026-12-16: "do we need this on the site?") |
| Hero eyebrow (`index.html:11`) | "ADE Computer · early preview" | "ADE Computer · available now" |
| Hero button (`index.html:15`) | "Ask for an early preview" (preview mail) | "Get an ADE Computer" (→ `/get-started/#computer`) |
| Under the hero buttons (`index.html:18`) | "or open a GitHub issue" | "or ask us to set one up" (preview mail, as today) |
| Close (`index.html:140-142`) | "Tell us about your team. We set up your first ADE Computer with you." · "Ask for an early preview" | "Start one yourself, or tell us about your team and we set it up with you." · "Get started" and "Ask us to set it up" |
| Get started (`get-started.md:108-110`) | "The container is in early preview: ask by email or open a GitHub issue, which is public: put nothing private in it." | "Start one (Docker needed):" then the three commands below, then "Or ask us to set one up." |
| What ships (`get-started.md:118`) | "ADE Computer (early preview): not public yet." | ade-computer in `_data/repos.yml`, with its release (`releases.yml`: `ade_computer: 0.1.9`) |
| What's inside (`get-started.md:105`) | "…the ADE terminal, VS Code, a browser and database tools." | "…the ADE terminal, VSCodium (VS Code's open-source build), Chromium and database tools." |
| Home screenshot's alt text (`index.html:51`) | "VS Code with a project's refund code…" | "The code editor with a project's refund code…" (the screenshot is from 0.1.8; a new one from 0.1.9 can follow) |
| Paper (`paper.md:198`, and its source before regenerating) | "The image (v0.1.8) also carries … VS Code, the Brave browser, …" | "The image (v0.1.9) also carries … VSCodium (VS Code's open-source build), the Chromium browser, …" |

The commands on Get started:
```
docker pull ghcr.io/better-ade/computer:0.1.9
git clone https://github.com/better-ade/ade-computer && cd ade-computer
bin/ade-computer up try
```
They match the Quick start in ade-computer's README (PC22). "Hosted: Coming" stays.
VS Code, Brave and Chrome can't be redistributed in a public image; the owner chose VSCodium and Chromium (2026-12-16:
"use vscodium and chromium instead"). No page names VS Code or Brave as part of the image.

## Acceptance criteria
1. No page says "early preview" or "not public yet" about ADE Computer (`sitePages`).
2. The home page has no announcement bar; its eyebrow, buttons and close read as above, in `docs/messaging.md` and the
   design mockup (`siteVersionC`).
3. Get started gives the three commands, and `bin/ade-computer up` exists on ade-computer's main. The version shown is
   ade-computer's `VERSION` (`siteTruth`).
4. ade-computer is in `_data/repos.yml` and linked. The rule "no command that installs an ADE Computer" is replaced by
   item 3 (`sitePages`).
5. The preview mail and issue form still work as the "ask us to set it up" path (`sitePreview`).
6. No page says the image carries VS Code or Brave (`sitePages`).
7. The verification command is green.
