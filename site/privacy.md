---
layout: page
kicker: Legal
title: Privacy policy
permalink: /privacy/
description: What the ADE website and tools collect, what they do not, and how to ask for deletion.
lead: Last changed 26 December 2026.
---

This policy covers this website and the open source ADE tools. ADE comes from the Engineering Practices at AR Data
Intelligence Solutions Inc. ("we").

## This website

We set no cookies and run no analytics. Your light or dark theme and your platform choice are kept in your browser's
local storage and are not sent to us. The site is served by GitHub Pages and loads its fonts from Google Fonts, so
GitHub and Google receive your IP address and browser details when you open a page, under their own privacy terms.

## The `ade` command: usage metrics

Usage metrics are off until you say yes. `ade` asks once. `DO_NOT_TRACK` or `ADE_METRICS=off` always wins, and
`ade metrics off` turns them off at any time. `ade metrics show` prints the report.

If you say yes, `ade` sends one report a day:

- a random install ID;
- the day, the `ade` version and whether you are on macOS or Linux;
- how many hubs you have, and a hashed ID for each (the key to the hash stays on your machine);
- for each hub and Claude model (or "other"): the counts of input, output, cache write and cache read tokens.

It does not send your prompts, code, file names or paths. Our collector stores those fields only: no IP address,
no request log and no time of the request. It runs on Fly, whose network sees the address each request comes from.
We use the numbers to see how ADE is used. We do not sell them. We have set no automatic deletion date.

## The other tools

- **ADE Terminal** sends us no usage data.
- **ADE Browser** has [its own privacy policy](https://github.com/better-ade/ade-browser-extension/blob/main/docs/privacy.md).
- **AI services.** What your agents read and write goes to the AI services you set up, under your own account and
  their terms. It does not pass through us.
- **Downloads and updates** come from GitHub, which sees those requests.

## Email

If you write to us, we keep your message and address to answer you.

## Your choices

To have your usage data deleted, send us your install ID: it is in the report `ade metrics show`
prints. Copy it before you run `ade metrics off`, which removes it from your machine. To ask what we hold, or about anything here,
<a href="https://github.com/better-ade/ade-website/issues/new" data-privacy-mail>write to us</a>.

## Changes

We will post changes on this page and update the date above.
