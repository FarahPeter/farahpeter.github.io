# CLAUDE.md — project context for `farahpeter.github.io`

**Project:** Peter Farah's personal portfolio. A **static** site (plain HTML +
CSS + vanilla JS) deployed on **GitHub Pages** at **https://peterfarah.com**.
No framework, no build step: edit a file, push to the default branch, it's live.

**Read and follow `AGENTS.md` first.** It contains the owner's requirements and
the regression checks. This file supplies additional project context.

**Full motion is mandatory:** never introduce or re-enable reduced/low-motion
modes, OS motion-preference gates, or animation suppression based on device
capabilities, save-data, battery or inactivity. Keep the queue simulator,
the CoDel trace, the selected-work 3D models and AI-crew diagram, the two
"Beyond the work" plays and the interactions animated. Only an explicit new request from Peter
may change this policy; older audit recommendations do not override it. See
`AGENTS.md` for legitimate fallbacks and the motion regression checks.

**Background reading:**
- `docs/PROJECT_CONTEXT.md` — what the project is, who it's for, the owner's factual bio, the design language, deployment, and what to ignore.
- `docs/ARCHITECTURE.md` — file-by-file index, the `site.js` module map, the `site.css` structure, and coding conventions.
- `docs/IMPROVEMENT_PLAN.md` — the September 2026 audit: what was found, what was changed, and the decisions left to the owner.

---

## Things worth knowing before editing

1. **Archived dirs — `Old/`, `Old2/`, `OLD3/`** are old snapshots. Not part of the live site, and **not in the repo** — they are gitignored and exist only on Peter's machine.
2. **`FUN/`** — only `FUN/AQMgame.html`, the **queue simulator**, is in the repo: live, maintained, in Cedar, and linked from the nav. The other single-file tools there are **local-only and gitignored** (since December 2026), together with the pre-Cedar `styles.css`, `script.js` and the Inter, Space Grotesk and JetBrains Mono fonts that they load. Don't delete or publish them.
3. **`server.py`, `serverV2.py`, `serverV3.py`** are Flask analytics apps that run on Peter's home server (never on GitHub Pages). **`serverV3.py` is live**: the `telemetry` module in `site.js` posts heartbeats and clicks to it via `https://hook.peterfarah.com`. `server.py` / `serverV2.py` are superseded. All three are kept on purpose — don't delete them — but they are **gitignored**, so they live on Peter's machine only and are never published to the public repo.
4. **`server.html` ≠ `server*.py`.** `server.html` is the public "Homelab" page (formerly the Service Access Panel); the `.py` files are the unrelated telemetry backend.
5. **`llms.txt`** is a deliberate public-facing site feature (an AI-crawler easter-egg about the owner), not developer documentation.
6. **Shared files hit every page.** `site.css` and `site.js` are loaded by every page, the queue simulator included, so a change there affects all of them.
7. **Design tokens.** The look ("Cedar", December 2026) comes from the tokens in `site.css`: sage engineering-pad paper by day, cedar green by evening, brass for lines and marks; Zilla Slab for headings, Fira Sans for reading, Fira Code only in code. Two themes, Day (`light`) and Evening (`dark`); the first visit follows the system setting.
8. **Commented-out blocks are often intentional** — several pages park features in comments.
9. **No build step.** No bundler, framework, or package manager. Test by opening the HTML or running a simple static server.
10. **The owner's bio is factual.** Don't invent skills, jobs, dates, or certs; use what's on the site / in `docs/PROJECT_CONTEXT.md`.

## Cross-references to keep in sync
When a page or section is added or renamed: the nav links, the phone menu sheet
(`#menu-sheet`) **and the footer link row** (every page carries the same set),
and `sitemap.xml` — and bump that page's `<lastmod>` in `sitemap.xml` in the same
commit as any content change.

Every page also carries the same `<head>` boilerplate: the one-line boot script
(theme + `html.js`), the two `theme-color` metas, canonical/Open Graph/Twitter
tags with a card from `Files/images/og/`, the icon set + `site.webmanifest`, two
font preloads and `site.css`. Copy an existing page's head when adding a new one.

---

## Repo at a glance
```
index.html  blog.html  server.html  privacy.html  404.html ← pages (root)
FUN/AQMgame.html                                           ← the queue simulator (the one tracked FUN/ file)
site.css  site.js                                          ← shared by every page (Cedar)
Files/                                                     ← CV, images (+ og/ cards, icons/), fonts/
FUN/*  styles.css  script.js  old fonts                    ← other tools + their legacy files (local-only, gitignored)
sitemap.xml  robots.txt  llms.txt  CNAME  site.webmanifest ← SEO / config
server.py  serverV2.py  serverV3.py                        ← Flask telemetry (local-only, gitignored)
docs/                                                      ← project context + architecture
Old/  Old2/  OLD3/                                         ← archived snapshots (local-only, gitignored)
```

## Running it

No build step. From the repo root: `python -m http.server 8873 --bind
127.0.0.1` → http://127.0.0.1:8873/ (mirrors `.claude/launch.json`'s
`static-site` config). JS syntax check: `node --check site.js`. A merge to
`main` deploys to production (GitHub Pages) — merging/pushing is the owner's
call.
