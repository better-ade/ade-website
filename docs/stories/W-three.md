# W-three: coding agents, browser automation, sync to hub

Status: built, waiting for the owner's yes to publish. Risk: low (copy on the home page, covered by tests).
Owner, 2026-12-14: "add coding agents and browser automation control", "on the website", "sync to hub".

Three short cards under the ADE Computer, each one line and true of what ships today. The page stays six sections.

1. The computer's section has three cards: "Coding agents", "Browser automation", "Sync to hub"
   (`tests/siteVersionC.test.ts`, `vc_sections`, `three_inside`).
2. The browser card says agents ask first, as ade-skills' `browse` does; the sync card names the secret check, as
   ade-brain's `bin/sync` does (`three_inside`).
3. The page has 395 words or fewer (`tests/siteLessText.test.ts`, `home_word_count`).
4. No page says "ticket", in its text or its description; only the dashboard's real `[tickets]` button does
   (owner, the same day: "it makes it looks like it's too scoped"; `no_ticket_wording`).

Not claimed: watching the agent's browser on the desktop (ade-brain story V6, not merged); a hub shared by several people.
