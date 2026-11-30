# W-shipped: a page of the projects shipped with ADE

Status: **Approved** (owner, 2026-11-30: "add the projects shipped using ADE ... on the website"; chose "ADE's own
repos"). Risk: **low** (a new static page and two links). Verification: the command in README.md,
"Verification command".

## The idea
A new page, `/shipped/`, titled "Shipped with ADE". ADE is built with ADE, and the page lists the public projects
built and released that way, one row each: the name, one short line on what it is, and links to its GitHub repo and
its releases. The projects are ADE Terminal (better-ade/ade-terminal), ade-cli, ade-brain, ade-method, ade-skills,
ade-agent-registry, ade-secrets and this website (better-ade/ade-website). There are no version numbers on the page,
so nothing on it goes stale; the releases link shows the latest. The header's and the footer's links reach it. The
home page is at its 500-word cap and gets no new words.

## Acceptance criteria (each named by its test)
1. **shipped_lists_projects**: /shipped/ builds and lists the eight projects in that order, each with a one-line
   description and links to `https://github.com/better-ade/<repo>` and `.../releases`.
2. **shipped_one_source**: the list comes from one data file (`site/_data/shipped.yml`), and every repo it names is
   one the site already links to or is ade-terminal or ade-website.
3. **shipped_linked**: the header and the footer each link to /shipped/, and the page marks itself current in the
   header.
4. **shipped_short**: the page's visible text is 250 words or fewer, in the site's short style (docs/messaging.md,
   "Short").
5. The home page still passes home_word_count, and the theme layout and visual tests still pass.

## Out of scope
- Client or third-party projects (only added later, by name, with the owner's OK).
- Version numbers, download counts, screenshots.
