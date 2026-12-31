# W-browser-extension: a home page section for ADE Browser

Status: built, waiting for the owner's yes to publish. Risk: low (copy and a picture on the home page, covered by tests).
Owner, 2026-12-31: "Add ade browser extension a section".

The apps section keeps its one-line card. A section of its own, right after it, says how the extension works and who
stays in control. It is true of ADE Browser 0.2.0 (the store's version on 2026-12-31) and ade-brain 1.7.0.

1. The home page has seven sections: `#browser` comes between the apps and security (`tests/siteVersionC.test.ts`,
   `vc_sections`).
2. Its words are `docs/messaging.md`'s, and each claim is held to ade-brain's main: the share code, the ask before each
   click and key press, automation mode off by default (`browser_section`).
3. It links the Chrome Web Store listing and the public repo, and says ADE must be on the same computer
   (`browser_section`).
4. Its picture is the site's own file, sized, described and loaded late (`browser_section`).
5. The page has 515 words or fewer (`tests/siteLessText.test.ts`, `home_word_count`).

Not claimed: that reading asks (it does not), or that nothing is asked for in automation mode without the hub's own line.
