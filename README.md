# ade-website

The public website for ADE, served at https://ade.ardata.tech. ADE itself lives in the
[better-ade](https://github.com/better-ade) repos.

Where it fits: [ade](https://github.com/better-ade/ade-cli) is the command,
[ade-brain](https://github.com/better-ade/ade-brain) the hub, [ade-method](https://github.com/better-ade/ade-method)
the rules, [ade-skills](https://github.com/better-ade/ade-skills) the skills,
[ade-secrets](https://github.com/better-ade/ade-secrets) the keys, [ade-terminal](https://github.com/better-ade/ade-terminal)
the desktop app, and [ade-computer](https://github.com/better-ade/ade-computer) an isolated desktop to run it in.
This repo is the site that describes them.

## Layout

- `docs/messaging.md`: the source of truth for every word on the site (the story,
  positioning, tagline, pillars, audiences, comparisons, objections and tone). Change
  the copy there first, then the pages.
- `site/`: the Jekyll source. Six pages: the home page, Get started, Shipped, Privacy, Terms and the technical
  paper (`paper.md`, made by `scripts/paper-page.py`). `redirects/` holds every old
  address (the guide, the Repos page, the ADE app page and everything older), each
  pointing at the home page or Get started. `_data/repos.yml` lists the public
  better-ade repos, the only ones a page may link to.
- `site/assets/js/preview.js`: builds the "ask us to set one up" email link on
  click, so the address is in no page. Without JavaScript the link opens the issue
  form `.github/ISSUE_TEMPLATE/ade-computer-preview.yml`.
- `tests/`: vitest tests, run on the built site.
  - `sitePages`: the site is its six pages; every page has a title, a description
    and one `h1`; every internal link, image and `#anchor` resolves; every removed and
    older address redirects to the home page (or Get started) and nothing links to
    one; the header's menu (the home page has its own); the sitemap is complete; `/install.sh` and `/install.ps1`
    are built; no pricing, no AI attribution, no GitHub link outside the better-ade
    organisation and none to a repo that is not in `_data/repos.yml` (a private repo is
    never linked); the commands that start an ADE Computer only on Get started, no page
    saying early preview or that the image carries VS Code or Brave. The home page leads with
    ADE Computer; the issue form is held to its four questions and its "issues are
    public" note; the home page says where a key is typed; no page shows anything
    shaped like a key.
  - `sitePreview`: the "ask us to set one up" links (the hero's first button goes to
    Get started instead). Their fallback address, the script loaded the way `site.js` is,
    the mailto it builds on click (address, subject and body), and that the address is
    in no built page and not in one piece in the script.
  - `siteTruth`: holds the pages to `main` of the repos they describe. Every `ade`
    command and hub `bin/` script named exists, and each `ade` command is in `ade help`;
    every `ade ui` key and `ade-secrets` command named exists; the connectors named are
    ade-skills plugins that ask before a change; role, specialist and version numbers
    (`site/_data/releases.yml`) match; Get started's commands that start an ADE Computer
    match ade-computer's `main` (its VERSION, launcher, README and image); each repo's verification command, as the home
    page gives it, matches its CI; and anything not merged yet carries a **Coming**
    label (the `NOT_MERGED` list).
  - `siteVersionC`: the Version C home page (story W-version-c, design `docs/design/version-c.dc.html`). Its
    sections in the mockup's order with the mockup's words, each heading in `docs/messaging.md`; the preview links;
    the terminal's lines and commands against ade-cli; the Coming labels; the local images; the ADE agent mascot
    (inline SVG, no script). Through Playwright in Chromium and WebKit: every animation is CSS, and under reduced
    motion nothing moves and each element shows its last frame; at 1280 and 390px, light and dark, nothing
    overflows, no text is under 13px and contrast is at least 4.5:1. The old hero, persona and scenario parts are gone.
    Story W-version-c-fit (the `fit_*` tests): the menu and footer link the paper; no partner badge; the hero's models
    line; the numbers row's four counts and Self-improving; no sideways scroll from 360 to 1440px.
    Story W-simple (the `simple_*` tests): each truth once, one short sentence under a heading, and two real pictures
    of an ADE Computer. Story W-computer-available (`computer_available`): no announcement bar; the hero and the
    close go to Get started or ask us, the same in the mockup and `docs/messaging.md`.
  - `siteServices`: "Mix AI services per role", the section under the hero. A card for
    each role with its service, two ade-agent-registry specialists "loaded when
    needed", and the services: one is listed as available only when ade-cli runs it
    today, and each of the rest carries its own Coming label.
  - `sitePaper`: the technical paper's page. One `h1`, in the sitemap and the menu,
    on every page but the home page; its table of contents, tables, figures (the site's own
    files, caption as alt text), references and PDF link; the PDF's text names the image's
    release and apps (VSCodium and Chromium); and its roles, releases, services and plugins against the repos.
  - `siteCsp`, `siteThemeContrast`, `fetchInstallers`: the content security policy on
    every page (scripts connect to nothing but the site), the light/dark contrast rule,
    and the installer copy script.
  - `siteDownloads`: the download count. The script against a fake API (two pages, an error, an empty list), and
    the home page and Get started built from a copy of the site with each data file: the line rounded down to the
    hundred, or left out; the policy unchanged; the wording as `docs/messaging.md` gives it.
  - `siteTheme`, `siteThemeLayout`: the calm look (story W-enterprise-theme). No gradient text, glow, blur or
    two-colour gradient; the logo's orange the one brand colour; and no page wider than the window at 375 and 1440px, light and dark.
  - `siteThemeVisual`: the calm look as Chromium draws it, through Playwright: the hero headline three or four
    lines from 1024 to 1920px and at most four at 375px.
- `scripts/paper-page.py <folder>`: makes `site/paper.md` from the paper's source
  (`ade-technical-paper.md`), and copies its four figures and its PDF
  (`ade-whitepaper.pdf`) into `site/assets/`. The text is copied as it is; the few
  changes a page needs are listed at the top of the script. The PDF is made where the
  paper is written, not here.
- `scripts/fetch-installers.sh`: copies the ADE app's `install.sh` and `install.ps1`
  from ade-terminal (the latest release tag when it has both, else `main`) into `site/`,
  so `curl -fsSL https://ade.ardata.tech/install.sh | bash` keeps working. The
  installers are owned and tested in ade-terminal and are not committed here.
- `scripts/fetch-downloads.sh`: writes `site/_data/downloads.json`, the release asset downloads of ade-terminal and
  ade-cli (every page of each repo's releases), for the one line under the hero's buttons and on Get started. Run
  by the Pages build only; on any failure it removes the file and exits 0, and the pages leave the line out. Not
  committed here.
- `.github/workflows/pages.yml`: builds and deploys with GitHub Pages (source:
  GitHub Actions) on push to `main`, daily, and on demand.
- `.github/workflows/ci.yml`: the verification command below, on every PR, push to
  `main`, and daily (the repos the site describes can change without a commit here).

## Verification command

Needs Node 22, Ruby 3.3 with Bundler, Playwright's Chromium and WebKit (`npx playwright install chromium webkit`
after `npm ci`; CI adds `--with-deps`), `pdftotext` (poppler: `brew install poppler`, or `poppler-utils` on Ubuntu),
and checkouts of ade-cli, ade-brain, ade-method,
ade-agent-registry, ade-skills, ade-secrets and ade-computer at `main`: in `./repos/<name>` (what CI
makes), in `../<name>`, or at the paths in `ADE_CLI_DIR`, `ADE_BRAIN_DIR`, `ADE_METHOD_DIR`,
`ADE_REGISTRY_DIR`, `ADE_SKILLS_DIR`, `ADE_SECRETS_DIR` and `ADE_COMPUTER_DIR`. The site is built before the tests, because
most tests read the built pages. Each line must exit 0:

```
npm ci
bundle install && scripts/fetch-installers.sh site && bundle exec jekyll build -s site -d _site --strict_front_matter
npm test
```

The build uses the `github-pages` gem, the same gem set as GitHub Pages' old branch
build. That gem needs Ruby below 4.0.

## Local preview

```
bundle exec jekyll serve -s site
```
