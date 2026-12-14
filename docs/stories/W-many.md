# W-many: three ADE Computers at once

Status: built, waiting for the owner's yes to publish. Risk: low (a picture on the home page, covered by tests).
Owner, 2026-12-14: "add a visual of having multiple ade-computers", "on the website".

"One ADE Computer per engagement" showed one computer. It now shows three, one window over the other.

1. Three windows, each with its computer's name and "running" (`tests/siteVersionC.test.ts`, `many_computers`).
2. The pictures are real, the site's own files, each described (`simple_pictures`).
3. The page has 395 words or fewer (`tests/siteLessText.test.ts`, `home_word_count`).

The pictures: three throwaway computers, started with `ade-computer up <name> --ephemeral`, ran at the same time with
made-up projects; the tests in the terminals are real runs.
