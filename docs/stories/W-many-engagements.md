# W-many-engagements: one ADE Computer, many engagements

Status: built, waiting for the owner's yes to publish. Risk: low (public copy, covered by tests).
Owner, 2026-12-14: "a ade computer can have multiple tasks inside so anyone can do multiple engagement with it."

The site said "One ADE Computer per engagement." That reads as a limit that does not exist: a computer runs many tasks
(`ade dispatch`) and holds several hubs (`ade hub new`, `ade hub use`), one per customer. Replaces the wording of
W-computer-per-engagement.

1. The home page says "One ADE Computer, many engagements." and, under the picture, "One runs many tasks. Add more to
   keep customers apart." (`tests/siteVersionC.test.ts`, `vc_sections`, `many_computers`).
2. Get started says one computer holds several engagements, and what they then share: the user, files and sign-ins
   (`tests/sitePages.test.ts`, `get_started_computer`).
3. No page says "per engagement", and the preview form does not either (`many_engagements`).
4. The home page has 395 words or fewer (`tests/siteLessText.test.ts`, `home_word_count`).
