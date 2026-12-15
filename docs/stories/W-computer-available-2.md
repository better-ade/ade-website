# W-computer-available-2: no link or paper still calls ADE Computer a preview

Status: **Approved** (owner, 2026-12-16: "yes please", to the three fixes listed below). Risk: **low**

Follows `W-computer-available.md` (PR #76), which left these alone. People arriving from the Product Hunt launch
(Wednesday 16 December, Pacific) would still see "preview" and the image's old apps.

## What changes

| Where | Now | After |
|---|---|---|
| Header button, every page (`site/_includes/header.html:16`) | Ask for a preview | Ask us to set one up |
| Home page's Start menu (`site/_layouts/home.html:26`) | Ask for a preview | Ask us to set one up |
| The email the ask-us links open (`site/assets/js/preview.js`) | subject "ADE Computer early preview"; "I would like an early preview of ADE Computer." | subject "Set up an ADE Computer"; "I would like help setting up an ADE Computer." The three questions stay. The file's top comment matches. |
| The paper PDF (`site/assets/ade-whitepaper.pdf`) | v0.1.8, VS Code, Brave | rebuilt from the paper's source (already v0.1.9, VSCodium, Chromium) with `_bmad-output/paper/build.sh` in ai-agent-hub-template |
| The words' source and the design (`docs/messaging.md:75,111,162`, `docs/design/version-c.dc.html:157,528`) and the comment that loads the script (`site/_includes/head.html:41`) | subject "ADE Computer early preview"; the menu's button and Start (Install, Ask for a preview); the design's header button and Start menu "Ask for a preview"; "Builds the early-preview email link" | subject "Set up an ADE Computer"; the menu's button and Start (Install, Ask us to set one up); the design says "Ask us to set one up"; "Builds the email link" |

The address, the issue form fallback and `site.preview_url` stay as they are.

## Acceptance criteria

1. No built page has a link that says "Ask for a preview"; the header and the Start menu say "Ask us to set one up". (sitePages or siteVersionC)
2. The email's subject is "Set up an ADE Computer", its body asks for help setting one up, and neither says "preview". (sitePreview)
3. The PDF's text says v0.1.9, VSCodium and Chromium, and does not name VS Code or Brave as the image's apps. (sitePaper, reading the PDF's text)
4. The verification command passes.
