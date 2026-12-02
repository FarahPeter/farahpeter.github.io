# Architecture & File Index — farahpeter.github.io

> The technical map of the project. Pair with `docs/PROJECT_CONTEXT.md` (the
> "what & why") and the root `CLAUDE.md` (repo-level notes). The site was
> redesigned from the ground up in December 2026 ("Cedar").

---

## 1. How the site is wired

A flat static site. Every root page is a standalone `.html` file that shares
**one** stylesheet (`site.css`) and **one** script (`site.js`). There is no
router, no templating, no bundler — links are plain relative `href`s between
`.html` files.

```
Browser ──> index.html / journey.html / blog.html / fun.html / server.html / privacy.html / 404.html
                 │              shared
                 ├── site.css        (Cedar: tokens for Day and Evening, self-hosted @font-face, every component)
                 └── site.js         (all shared interactions, one IIFE, no dependencies)

Legacy ──> styles.css + script.js  (the pre-Cedar design, kept ONLY because FUN/AQMgame.html loads them)
Assets ──> Files/  (CV PDF, profile + blog + journey images and their responsive derivatives,
                    fonts/ (WOFF2), images/og/ (share cards), images/icons/, favicon.ico)
Tools  ──> FUN/    (self-contained single-file HTML tools; AQMgame.html is the live one)
SEO    ──> sitemap.xml, robots.txt, llms.txt, CNAME, site.webmanifest
Local  ──> server.py, serverV2.py, serverV3.py  (Flask telemetry — gitignored)
Archive──> Old/, Old2/, OLD3/  (gitignored — ignore)
```

No external resources are loaded by the root pages: Zilla Slab, Fira Sans and
Fira Code are self-hosted under `Files/fonts/` (`@font-face` at the top of
`site.css`, SIL OFL — see `Files/fonts/LICENSE.md`).

**Every root page shares the same chrome**, in this order: a one-line boot
`<script>` in `<head>` (applies the saved theme, or the system preference when
nothing is saved, before first paint and adds `html.js`), two `theme-color`
metas, canonical + Open Graph + Twitter tags pointing at a card in
`Files/images/og/`, the icon set + manifest, two font preloads
(`zilla-slab-700-latin`, `fira-sans-400-latin`), `site.css`; then the body: skip
link → `<header class="site-head">` with the nav (Work · Research · Journey ·
Homelab · CV, plus the Day/Evening switch and the phone Menu button, current
page marked `aria-current="page"`) → `<main id="main">` → footer
(`.footer-links`: Home · Journey · Research · Hub · Homelab · CV · LinkedIn ·
GitHub · Privacy) → the phone menu sheet (`#menu-sheet`) → `site.js`. Copy an
existing page when adding one. `404.html` uses root-absolute URLs because GitHub
Pages serves it at any depth.

---

## 2. Active file index

### Pages (root)
| File | Role |
|------|------|
| `index.html` | Landing/profile. Hero (`#about`: name, lede, statement, portrait print with the "Now" index card overlapping it), the CoDel delay trace, Selected work (`#projects`: three case studies, the third with an inline SVG diagram of the home server, then four smaller projects), Experience and education (`#experience`: a numbered seven-stop route), Tools I use (`#skills`), Along the way (`#along-the-way`: a scrollable strip of journey photo prints), Certificates and honors (`#certificates`), Write to me (`#contact`, the cedar band the footer joins). JSON-LD `@graph` (WebSite + ProfilePage + Person). The old section ids are kept so inbound links still land. |
| `journey.html` | "Journey" — scrollytelling. Six pinned, scroll-scrubbed scenes (`data-scene`): opening (`open`), the route chart (`route`: time left to right, the line sits on Beirut or Paris; stops light and index cards land as the line reaches them, with a year readout), three photo reels (`reel`: prints land on a pile; 6 + 2 + 5 = 13 photos), and a packet's journey (`packet`: client → router (AQM) → Zero Trust tunnel → home server, with a packet card for TTL, hop and state). Two unpinned sections: the craft cards and the finale. Page-scoped `<style>` + an inline engine, all `jn-` prefixed. The head boot script adds `jn-on` (pinned layout); the engine adds `jn-boot` and drives each scene from its scroll progress while an IntersectionObserver marks it `.jn-live`. If the engine throws, or never runs by `load`, `jn-on` is removed and every scene reads as a static section in its finished state. Photos live in `Files/images/journey/web/` (`-900`/`-1600`). |
| `blog.html` | Research. A page header with an index of the three write-ups, then a sticky "On this page" map beside the full articles: `#aqm-research`, `#home-server`, `#home-nas`, each with section ids (`aqm-objective`, `server-observability`, `nas-snapshots`, …). Figures are photo prints with numbered captions; code sits in `.codeblock`. Nothing is collapsed. `Blog`/`BlogPosting` JSON-LD (no dates — the owner has to add `datePublished`). |
| `fun.html` | "Interactive Hub" — filterable list of the tools in `FUN/` (`.tool[data-tags]`), filter buttons with `aria-pressed` and a live result count (`#hub-count`), driven by the **hubFilter** module. Parked tools stay commented out. |
| `server.html` | "Homelab" — the self-hosted services behind Cloudflare Zero Trust (`.svc-row` per service), with the live reachability check from the **svcStatus** module. Parked services and the VM group are commented out. **Not** related to `server*.py`. |
| `privacy.html` | What the telemetry records, why, and how to opt out (GPC / DNT). Linked from every footer. |
| `404.html` | "No route to that page" with three ways back and a small hop diagram; `noindex`; root-absolute URLs. |

### Shared assets (root)
| File | Role |
|------|------|
| `site.css` | The Cedar stylesheet: `@font-face`, Day tokens on `:root`, Evening tokens for `[data-theme="dark"]` (and for `prefers-color-scheme: dark` when no theme is set), base, header and menu sheet, buttons, prints, every page's components, motion keyframes, responsive and print rules. The single source of truth for the look. |
| `site.js` | All shared interactivity, one `(function(){ 'use strict'; … })()`. Vanilla ES6+, no dependencies. See the module map below. |
| `styles.css`, `script.js` | **Legacy, not part of the Cedar design.** Loaded only by `FUN/AQMgame.html`; kept unchanged so that tool keeps working. Don't link them from root pages. |

### SEO / config (root)
| File | Role |
|------|------|
| `CNAME` | Custom domain: `peterfarah.com`. |
| `sitemap.xml` | Lists `/`, `blog.html`, `journey.html`, `fun.html`, `server.html`, `AQMgame.html`, `privacy.html`. Bump `<lastmod>` with every content change. |
| `robots.txt` | Allows all; points to sitemap. |
| `llms.txt` | Public "instructions for AI crawlers" easter-egg about the owner. **Site content, not dev docs — keep it.** Its skills list mirrors "Tools I use" on `index.html` — keep them in sync. |
| `site.webmanifest` | Name, Cedar colours and the 192/512 px icons for "add to home screen". |

### Assets folder — `Files/`
- `Files/CV/CV_V16/CV-Peter_Farah.pdf` — the résumé linked as "CV" across the site.
- `Files/images/profile/` — the hero and the Journey opening use the `profile-{480,720,960,1280}.{webp,jpg}` derivatives; JSON-LD points at `profile-960.jpg`.
- `Files/images/Blog/` — images for each write-up: `AQMResearche/`, `HomeServer/`, `NAS/`, with `-900`/`-1600` (or `-1467`) WebP/JPEG derivatives of the heavy ones.
- `Files/images/journey/web/` — the 13 Journey photos at `-900` and `-1600`; the home page reuses some (and `07-testbed` as the AQM case study).
- `Files/images/og/` — 1200×630 share cards, one per page (`og-home`, `og-journey`, `og-blog`, `og-hub`, `og-server`).
- `Files/images/icons/` — `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`; `Files/images/favicon.ico`. All match the inline SVG mark each page declares (a brass arch on cedar).
- `Files/fonts/` — Cedar's Zilla Slab (400/600/700), Fira Sans (400, 400 italic, 500, 600) and Fira Code (400) as WOFF2, latin + latin-ext; the older Inter, Space Grotesk and JetBrains Mono files stay for the legacy `styles.css`. `LICENSE.md` covers all six.

### Interactive tools — `FUN/`
- **`FUN/AQMgame.html`** — **LIVE & maintained.** "AQM Network Visualizer": animated simulation of RTT signatures for 7 AQM algorithms. Linked from the AQM case study, the AQM write-up and the Hub. Still uses the legacy `styles.css` + `script.js`.
- Everything else in `FUN/` — standalone single-file tools, some listed on `fun.html`, some parked. **Owner marked these out of scope; don't deep-dive unless asked.**

### Telemetry backend — local-only, keep, don't delete
| File | Role |
|------|------|
| `server.py` | v1 Flask telemetry: heartbeat/click ingest → SQLite, basic dashboard. |
| `serverV2.py` | v2: adds Flask-Limiter rate limiting + User-Agent parsing. |
| `serverV3.py` | v3 (most evolved): GeoIP + UA enrichment, Chart.js dashboard, Prometheus `/metrics`, Docker `/healthz`, env-var config. |

All three run on Peter's home server, never on GitHub Pages. The **telemetry**
module (in `site.js`, and in the legacy `script.js` for the AQM tool) sends to
`serverV3.py` behind `https://hook.peterfarah.com`; `server.py` and `serverV2.py`
are superseded but **retained intentionally**. All three are **gitignored**.

### Ignore entirely
- `Old/`, `Old2/`, `OLD3/` — archived older versions of the whole site. Gitignored.

---

## 3. `site.js` — module map

One IIFE containing independent sub-modules (each its own inner IIFE, each a
no-op when its markup is missing). Helpers: `$` / `$$`, `lockBackground(panel)`
(makes the rest of the body inert and restores exactly the prior state) and
`navigateSection(hash)` (updates the hash, focuses the target, scrolls smoothly).
Full motion is an explicit owner requirement (`AGENTS.md`): there is no
reduced-motion or device-based mode.

1. **theme** — Day (`light`) and Evening (`dark`). The head boot script applies `localStorage['pf-theme']`, or the system preference when nothing is saved. Clicking any `.theme-switch button[data-theme-value]` sets and saves the theme; every switch's `aria-pressed` and both `theme-color` metas stay in sync; fires `pf:theme`.
2. **visibility** — toggles `html.bg-hidden` while the tab is hidden (CSS pauses the drifting trace) and fires `pf:motion`. No inactivity timer, no OS/device/data-saving gates.
3. **menu** — the phone menu sheet: opens from `#menu-btn`, focuses `#menu-close`, wraps Tab, closes on Escape/Close with focus returned to the button, uses `lockBackground`, handles same-page anchors through `navigateSection`, and closes (focusing the wordmark) when the window widens past 900 px.
4. **copyEmail** — `#copy-email` copies the address; the button reads "Address copied" for 2.4 s and `#copy-status` announces it (with a readable failure message).
5. **prints** — every `.print[data-develop]` is armed and develops like film (CSS filter transition) the first time it is seen.
6. **diagrams** — every `.diagram` draws its wires (stroke-dash transitions on `pathLength="1"` paths) the first time it is seen.
7. **route** — the career rail fills in brass with the reader (`--route-progress` on `.route`) and each `.hop` lights (`.lit`) as the fill passes; scroll/resize listeners exist only while the list is within 200 px of the viewport.
8. **readingMap** — on `blog.html`, marks the "On this page" link of the section being read (`aria-current="location"`); articles are tracked by their titles.
9. **hubFilter** — on `fun.html`, filters `.tool[data-tags]` by the pressed `.filters` button and announces the count in `#hub-count`.
10. **telemetry** — analytics capture for the self-hosted collector at `hook.peterfarah.com` (`serverV3.py`). POSTs a `/heartbeat` on load, every 10 s while visible, on hide and on `pagehide`; POSTs `/track-click` from a delegated capture-phase listener on `a, button`. Guarded to `*.peterfarah.com`, skipped for Global Privacy Control / Do Not Track, fire-and-forget with `keepalive`, stops after 3 consecutive failures. `theme` reports the effective theme (`light`/`dark`).
11. **svcStatus** — `server.html` only (needs `.homelab`). Reveals the hidden check panel and status cells, then after `load` (at idle) `HEAD`s each `.svc-row`'s link once: cross-origin as `no-cors` (opaque: proves the edge answered and how fast), same-origin with a real status (under 500 counts as up). Credentials omitted, 8 s timeout, no polling; "Check again" re-runs it. Rows read "Answered in N ms", "HTTP 200 in N ms" or "No answer"; the summary reads "5 of 6 answered, median N ms. Checked at HH:MM."

The **Journey engine** is not in `site.js`: it is the inline script at the end of
`journey.html` (renderers `open`, `route`, `reel`, `packet`; one rAF-coalesced
loop over the scenes marked live; `beforeprint` renders every scene finished).

---

## 4. `site.css` — structure

- `@font-face` for Zilla Slab, Fira Sans and Fira Code (`font-display: swap`, latin / latin-ext `unicode-range`).
- Tokens: Day on `:root` (sage paper `#E4E9DF`, sheet, graphite ink, moss, lichen, cedar `#1F3B30`, brass `#C98F2E` for lines and marks, warn, rules, the paper grid, print colours, the one tinted shadow, the contact band), then Evening twice (inside `@media (prefers-color-scheme: dark)` for `:root:not([data-theme="light"])`, and for `:root[data-theme="dark"]`): cedar night `#16241E`, linen text, lamp brass `#E0A846` for actions. Fonts, the 1200 px wrap, the gutter and the easing are tokens too.
- Base (the body carries the 24 px engineering-pad grid and is a flex column so short pages keep the footer down), links, focus ring, `.visually-hidden`, `.skip-link`, `.wrap`, `.sec`, `.h2`, `.intro`, `.cap`.
- Components: buttons, header/nav/theme switch, the menu sheet (scrolls on short screens), footer and bands, photo prints (`.print`, with the develop state), hero and the "Now" index card, the trace, case studies and `.facts`, the diagram (`.dg-*`, with the draw state), smaller projects, the route (`.route`, `.hop`), tools, the photo strip, honors, contact, page headers, the research layout (`.post-index`, `.reading`, `.toc`, `.post`, `.prose`, `.codeblock`, `.pull`, `.next`), Homelab (`.probe`, `.svc-*`), Hub (`.filters`, `.tool`), simple pages and the 404 diagram.
- Motion keyframes (`pf-rise`, `pf-develop`, `pf-draw`, `pf-drift`, `pf-drop`) and the hidden-tab pause; one layout breakpoint at 900 px (nav folds into the menu, the index card stops overlapping) plus a no-JS rule that keeps the links in the bar; a 560 px refinement; print rules. There are no motion-preference or idle/device suppression rules.
- Journey's scene styling lives in its own `<style>` block in `journey.html`.

---

## 5. Conventions (follow these)

- **HTML:** semantic HTML5; keep ARIA labels/roles and `aria-*` states intact; maintain mobile + desktop responsiveness.
- **CSS:** use the `site.css` tokens instead of hard-coded values; `kebab-case` class/id names. Every colour needs its Evening value too. Check text contrast against both page colours (graphite 12.7:1, lichen 5.1:1; linen 13:1, lamp brass 7.6:1); brass on paper is for lines and marks, never text.
- **Design language (Cedar):** sentence case; no tracked all-caps eyebrows, no middle-dot meta strings, no arrows appended to links, no monospace labels (Fira Code only inside code), numbering only for real sequences (the career route, figures). Radius follows the object (prints 2 px, cards 3 px, buttons 6 px, the theme switch round). One shadow, on paper that sits on the page.
- **JavaScript:** vanilla ES6+, no dependencies, `camelCase` names. Add new behaviour as a self-contained inner module inside the IIFE in `site.js`, guarding for missing elements (`if (!el) return;`).
- **Comments:** if a block is commented out, leave it commented unless explicitly asked (several pages park features in comments).
- **Shared edits propagate:** `site.css` and `site.js` are loaded by every root page — a change affects the whole site. Sanity-check across pages and both themes.
- **Keep cross-references in sync:** when adding/renaming a page or major section, update the nav, the menu sheet and the footer links on every page, and `sitemap.xml` (with a fresh `<lastmod>`).
- **Motion (owner requirement):** keep full motion enabled. Never add reduced/low-motion modes, motion-preference gates, or device/save-data/battery/idle suppression; see `AGENTS.md`. Decorative loops may pause only in hidden tabs (`html.bg-hidden`). Preserve print and readable failure/no-JS fallbacks.
- **Images:** give every `<img>` `width`/`height` and alt text; anything above ~150 KB gets a WebP/JPEG derivative and `srcset`.
- **No build step:** test via a simple static server; there's nothing to compile.

---

## 6. Quick "where do I…?" map

| I want to… | Go to |
|------------|-------|
| Change colours, spacing, fonts, the overall look | `site.css` tokens |
| Edit profile content, the route, tools, projects | `index.html` |
| Edit a research write-up | `blog.html` (`#aqm-research` / `#home-server` / `#home-nas`; update the "On this page" map too) |
| Add or edit a Hub tool | `fun.html` (`.tool` with `data-tags`; links into `FUN/`) |
| Edit the self-hosted service list | `server.html` (`.svc-row`) |
| Change how services are checked | `site.js` (**svcStatus**) |
| Change a shared interaction (theme, menu, prints, route…) | `site.js` |
| Change a Journey scene | `journey.html` (markup, its `<style>`, and the inline engine's renderer) |
| Swap the CV or an image | `Files/…` (and update the `href`/`src`; regenerate the `-900`/`-1600` derivatives for large images) |
| Change the share card of a page | `Files/images/og/` + that page's `og:image` / `twitter:image` |
| Update crawler/SEO behaviour | `sitemap.xml`, `robots.txt`, `llms.txt`, each page's `<head>` |
| Change what the privacy page says | `privacy.html` (and the `telemetry` module if what is sent changes) |

## 7. Checks

`tests/portfolio.test.cjs` holds DOM regression checks for the Cedar pages:
shared chrome on every page, theme behaviour, the menu's focus handling, copy
feedback, the Hub filter, the Homelab probe, the research reading map, CSS
fallbacks, the Journey engine and its static fallback, and the full-motion
requirement under OS reduced motion, save-data, small devices and 60 seconds
without input. `tests/motion-policy.test.cjs` scans live sources for forbidden
motion gates. The `Portfolio regression checks` GitHub Actions workflow runs both
on pull requests and pushes. Setup commands are in `AGENTS.md`; DOM tests do not
replace real-browser visual verification.
