# Architecture & File Index — farahpeter.github.io

> The technical map of the project. Pair with `docs/PROJECT_CONTEXT.md` (the
> "what & why") and the root `CLAUDE.md` (repo-level notes). The site was
> redesigned from the ground up in December 2026 ("Cedar").

---

## 1. How the site is wired

A flat static site. Every page is a standalone `.html` file that shares
**one** stylesheet (`site.css`) and **one** script (`site.js`). There is no
router, no templating, no bundler — links are plain relative `href`s between
`.html` files.

```
Browser ──> index.html / blog.html / server.html / privacy.html / 404.html / FUN/AQMgame.html
                 │              shared
                 ├── site.css        (Cedar: tokens for Day and Evening, self-hosted @font-face, every component)
                 └── site.js         (all shared interactions, one IIFE, no dependencies)

Assets ──> Files/  (CV PDF, profile + blog + journey images and their responsive derivatives,
                    fonts/ (WOFF2), images/og/ (share cards), images/icons/, favicon.ico)
Tool   ──> FUN/AQMgame.html  (the queue simulator: the one tracked file in FUN/)
SEO    ──> sitemap.xml, robots.txt, llms.txt, CNAME, site.webmanifest
Local  ──> server.py, serverV2.py, serverV3.py  (Flask telemetry — gitignored)
       ──> the other FUN/ tools, styles.css, script.js, the Inter / Space Grotesk /
           JetBrains Mono fonts  (pre-Cedar, local-only — gitignored)
Archive──> Old/, Old2/, OLD3/  (gitignored — ignore)
```

No external resources are loaded by any page: Zilla Slab, Fira Sans and
Fira Code are self-hosted under `Files/fonts/` (`@font-face` at the top of
`site.css`, SIL OFL — see `Files/fonts/LICENSE.md`).

**Every page shares the same chrome**, in this order: a one-line boot
`<script>` in `<head>` (applies the saved theme, or the system preference when
nothing is saved, before first paint and adds `html.js`), two `theme-color`
metas, canonical + Open Graph + Twitter tags pointing at a card in
`Files/images/og/`, the icon set + manifest, two font preloads
(`zilla-slab-700-latin`, `fira-sans-400-latin`), `site.css`; then the body: skip
link → `<header class="site-head">` with the nav (Work · Research · Simulator ·
Homelab · CV, plus the Day/Evening switch and the phone Menu button, current
page marked `aria-current="page"`) → `<main id="main">` → footer
(`.footer-links`: Home · Research · Queue simulator · Homelab · CV · LinkedIn ·
GitHub · Privacy) → the phone menu sheet (`#menu-sheet`) → `site.js`. Copy an
existing page when adding one. `404.html` uses root-absolute URLs because GitHub
Pages serves it at any depth; `FUN/AQMgame.html` prefixes every local URL with
`../`.

---

## 2. Active file index

### Pages (root)
| File | Role |
|------|------|
| `index.html` | Landing/profile. Hero (`#about`: name, lede, statement, portrait print with the "Now" index card overlapping it), the CoDel delay trace, Selected work (`#projects`: four case studies: the AQM testbed and the NAS as CSS 3D models built by the **models** module in `site.js` (each `.m3d` figure keeps a fallback picture for no-JS: the RTT traces chart and the NAS photo), the NAS's hosting and network ("Two lines in, one tunnel out": the seven web apps joined to cloudflared, whose tunnel reaches Cloudflare through either of two ISPs) as an inline SVG diagram that draws its wires when first seen, and the AI crew (Peter's agentic setup, "Nobody grades their own homework") as an inline SVG ledger played by the **plays** module, whose markup is a finished round for no-JS; then four smaller projects), Experience and education (`#experience`: a seven-stop route, newest first: an `<ol reversed>` whose stops keep their chronological numbers, 7 down to 1), Tools I use (`#skills`), Certificates and honors (`#certificates`), Beyond the work (`#beyond-the-work`, the last section: skiing and Formula 1 as prints, Barça and Lebanese basketball as two drawn plays animated by the **plays** module in `site.js` (each `.play` SVG holds the finished play for no-JS), then a Travel strip of five prints; it replaced the "Along the way" strip on 4 December 2026), Write to me (`#contact`, the cedar band the footer joins). JSON-LD `@graph` (WebSite + ProfilePage + Person). The old section ids are kept so inbound links still land. |
| `blog.html` | Research. Opens like the home page: the hero (`.hero` with `.hero-title`: title, lede, two actions, the lecture-hall print with "The finding" index card overlapping it) and the CoDel trace. Then a sticky "On this page" map beside the full articles: `#aqm-research` and `#home-nas`, each with section ids (`aqm-objective`, `nas-snapshots`, `nas-services`, `nas-zero-trust`, …). The Ubuntu home-server write-up (`#home-server`) was retired on 11 December 2026. Figures are photo prints with numbered captions; code sits in `.codeblock`. Nothing is collapsed. `Blog`/`BlogPosting` JSON-LD (no dates — the owner has to add `datePublished`). |
| `server.html` | "Homelab" — the self-hosted services behind Cloudflare Zero Trust (`.svc-row` per service), with the live reachability check from the **svcStatus** module. Lists the NAS's published applications except the telemetry collector, which is named in a note below the list. Parked services are commented out. **Not** related to `server*.py`. |
| `privacy.html` | What the telemetry records, why, and how to opt out (GPC / DNT). Linked from every footer. |
| `404.html` | "No route to that page" with three ways back (home, research, the simulator) and a small hop diagram; `noindex`; root-absolute URLs. |

### The queue simulator — `FUN/AQMgame.html`
The one tool kept in the repository, in the main nav as "Simulator". A live, deliberately simple model of seven AQM algorithms (FIFO, RED, CoDel, PIE, FQ, FQ-CoDel, Cake) on one UDP flow over a 2 Mbps link. The page uses the shared chrome with `../` paths plus an inline `<style>` for its layout (`.sim-*`: the algorithm picker reuses `.filters`, the queue and RTT canvases, `.sim-stats`, the controls, and the algorithm card with its parameter table). Its inline script holds the engine: one class per algorithm (`FIFO_AQM` … `Cake_AQM`, each with `enqueue`/`dequeue`/`update`), `Simulation` (1 ms ticks, 15 per frame), `AQM_INFO` (the card text), and a `requestAnimationFrame` loop that runs for every visitor. The charts read their colours from the `site.css` tokens and re-read them on `pf:theme`, and draw at the device pixel ratio. Treat the algorithm classes as Peter's model: restyle around them, don't "fix" their behaviour unasked. |

### Shared assets (root)
| File | Role |
|------|------|
| `site.css` | The Cedar stylesheet: `@font-face`, Day tokens on `:root`, Evening tokens for `[data-theme="dark"]` (and for `prefers-color-scheme: dark` when no theme is set), base, header and menu sheet, buttons, prints, every page's components, motion keyframes, responsive and print rules. The single source of truth for the look. |
| `site.js` | All shared interactivity, one `(function(){ 'use strict'; … })()`. Vanilla ES6+, no dependencies. See the module map below. |

### SEO / config (root)
| File | Role |
|------|------|
| `CNAME` | Custom domain: `peterfarah.com`. |
| `sitemap.xml` | Lists `/`, `blog.html`, `FUN/AQMgame.html`, `server.html`, `privacy.html`. Bump `<lastmod>` with every content change. |
| `robots.txt` | Allows all; points to sitemap. |
| `llms.txt` | Public "instructions for AI crawlers" easter-egg about the owner. **Site content, not dev docs — keep it.** Its skills list mirrors "Tools I use" on `index.html` — keep them in sync. |
| `site.webmanifest` | Name, Cedar colours and the 192/512 px icons for "add to home screen". |

### Assets folder — `Files/`
- `Files/CV/CV_V16/CV-Peter_Farah.pdf` — the résumé linked as "CV" across the site.
- `Files/images/profile/` — the home hero uses the `profile-{480,720,960,1280}.{webp,jpg}` derivatives; JSON-LD points at `profile-960.jpg`.
- `Files/images/Blog/` — images for each write-up: `AQMResearche/` and `NAS/`, with `-900`/`-1600` WebP/JPEG derivatives of the heavy ones. On the home page, `RTTtracesAQMs.jpg` and `NAS_main` are the no-JS fallbacks of the two 3D models.
- `Files/images/journey/web/` — photo prints at `-900` and `-1600` (portraits are 675×900 and 1200×1600), most from the retired Journey page. On the home page's Beyond the work: `14-mzaar` (skiing), `12-zandvoort` (F1) and the Travel strip (`05-platform`, `06-wing`, `09-paris-night`, `10-barcelona`, `11-rome`). `07-testbed` is in the research page's closing link, `02-amphi` in the research hero. `01-arrival`, `03-beirut-home`, `04-plateau`, `08-nas` and `13-murex` are currently unused.
- `Files/images/og/` — 1200×630 share cards, one per page (`og-home`, `og-blog`, `og-sim`, `og-server`; privacy reuses `og-home`, the 404 has none).
- `Files/images/icons/` — `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`; `Files/images/favicon.ico`. All match the inline SVG mark each page declares (a brass arch on cedar).
- `Files/fonts/` — Cedar's Zilla Slab (400/600/700), Fira Sans (400, 400 italic, 500, 600) and Fira Code (400) as WOFF2, latin + latin-ext. `LICENSE.md` covers them. (The pre-Cedar Inter, Space Grotesk and JetBrains Mono files are local-only now.)

### Local-only tools — the rest of `FUN/`
Since December 2026 every other single-file tool in `FUN/` is gitignored and lives on Peter's machine only, next to the pre-Cedar `styles.css`, `script.js` and fonts they load (also gitignored, at their old paths, so the tools still work locally). **Owner marked these out of scope; don't deep-dive, delete or publish them unless asked.**

### Telemetry backend — local-only, keep, don't delete
| File | Role |
|------|------|
| `server.py` | v1 Flask telemetry: heartbeat/click ingest → SQLite, basic dashboard. |
| `serverV2.py` | v2: adds Flask-Limiter rate limiting + User-Agent parsing. |
| `serverV3.py` | v3 (most evolved): GeoIP + UA enrichment, Chart.js dashboard, Prometheus `/metrics`, Docker `/healthz`, env-var config. |

All three run on Peter's NAS, never on GitHub Pages. The **telemetry**
module in `site.js` (every page, the simulator included) sends to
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
7. **models** — the CSS 3D models in `.m3d[data-model]` figures on the home page. A shared `stage()` builds the world (boxes are six positioned faces; planes for the pad, glass and the RTT sheet), scales it to the figure, folds it up from a flat drawing the first time a third of it is seen, sways it, turns it on drag (sideways on touch, both ways with a mouse, with inertia) and runs one `requestAnimationFrame` loop per model while it is on screen and the tab is visible. `queue`: sender, glass queue, gate and receiver on the pad; brass packets from pools, drops arcing into the tray, ACKs on the return lane; the delay follows curves drawn after the testbed captures (FIFO, RED, CoDel, 13 s each), is traced on the sheet with earlier runs ghosted, and the sheet's corner names the discipline after 6.5 s; "Swap the discipline" skips ahead. `nas`: the DS925+ at 1.15 px/mm; the Closed / Drives / SSD switch (or a click on the model) raises and lowers the `out`, `fan`, `lift`, `turn`, `open`, `ssd` classes one step at a time, and the CSS transitions do the motion; labels face the camera. If a build throws, the fallback picture stays.
8. **plays** — ink drawings that loop: the two in Beyond the work and the AI crew in Selected work, `.play[data-play]` figures whose inline SVG holds the finished play (the no-JS picture). One `requestAnimationFrame` loop per play while it is on screen and the tab is visible (steps capped at 50 ms). `messi`: a Catmull-Rom run through ten waypoints, sampled by length; the striped 10 touches the ball ahead every 0.4 s and the dashed brass route is drawn behind him; four defenders lunge too late and slide away dashed (`.beaten`); the keeper comes out and dives; the shot goes in, the net bulges and `.scored` turns the goal mouth brass. Each defender beaten, then the goal, brings in one of the five `.fb-call` lines, each larger than the last. A 9.6 s loop. `hoops`: the hoop from the side at 66 px to the metre (rim 3.05 m, three-point line 6.75 m); each shot is dribbled twice, rises, and flies on a true parabola (g = 9.81 m/s², drawn as one quadratic `Q`) through the rim; the net stretches, `+N` rises, the score climbs (back to 0 after 90), and the last three arcs stay as fading traces (`.hp-old.o1`–`o3`). `crew`: one 18 s round, drawn as a pure function of its clock. The brass `.cw-token` walks the six `.cw-gate` rows and the `.cw-fill` rail follows it (`stroke-dashoffset`); `SHIFT` says when each `.cw-agent[data-a]` group works (class `on`), and `MSG` routes the three `.cw-msg` dots: the ledger read at intake, the escalation arc (`.cw-up`), the finding to the verifiers, the checkers' verdicts to the lead, and every gate's record into the `STATUS.md` column, whose `.cw-tick` shows as the gate passes. The verifiers vote two `.cw-yes` to one `.cw-no` (which one dissents changes each round), then `.cw-verdict`, the lead's `.cw-stamp` and the `.cw-tag` release follow; the round fades and the tag's version goes up by one. If a play throws, its finished drawing is restored.
9. **route** — the career rail fills in brass with the reader (`--route-progress` on `.route`) and each `.hop` lights (`.lit`) as the fill passes; scroll/resize listeners exist only while the list is within 200 px of the viewport.
10. **readingMap** — on `blog.html`, marks the "On this page" link of the section being read (`aria-current="location"`); articles are tracked by their titles.
11. **telemetry** — analytics capture for the self-hosted collector at `hook.peterfarah.com` (`serverV3.py`). POSTs a `/heartbeat` on load, every 10 s while visible, on hide and on `pagehide`; POSTs `/track-click` from a delegated capture-phase listener on `a, button`. Guarded to `*.peterfarah.com`, skipped for Global Privacy Control / Do Not Track, fire-and-forget with `keepalive`, stops after 3 consecutive failures. `theme` reports the effective theme (`light`/`dark`).
12. **svcStatus** — `server.html` only (needs `.homelab`). Reveals the hidden check panel and status cells, then after `load` (at idle) `HEAD`s each `.svc-row`'s link once: cross-origin as `no-cors` (opaque: proves the edge answered and how fast), same-origin with a real status (under 500 counts as up). Credentials omitted, 8 s timeout, no polling; "Check again" re-runs it. Rows read "Answered in N ms", "HTTP 200 in N ms" or "No answer"; the summary reads "5 of 6 answered, median N ms. Checked at HH:MM."

The **queue simulator's engine** is not in `site.js`: it is the inline script at
the end of `FUN/AQMgame.html` (see the page index above).

---

## 4. `site.css` — structure

- `@font-face` for Zilla Slab, Fira Sans and Fira Code (`font-display: swap`, latin / latin-ext `unicode-range`).
- Tokens: Day on `:root` (sage paper `#E4E9DF`, sheet, graphite ink, moss, lichen, cedar `#1F3B30`, brass `#C98F2E` for lines and marks, its wash and `--brass-tint` (the wash made solid on a sheet), warn, rules, the paper grid, print colours, the one tinted shadow, the contact band), then Evening twice (inside `@media (prefers-color-scheme: dark)` for `:root:not([data-theme="light"])`, and for `:root[data-theme="dark"]`): cedar night `#16241E`, linen text, lamp brass `#E0A846` for actions. Fonts, the 1200 px wrap, the gutter and the easing are tokens too.
- Base (the body carries the 24 px engineering-pad grid and is a flex column so short pages keep the footer down), links, focus ring, `.visually-hidden`, `.skip-link`, `.wrap`, `.sec`, `.h2`, `.intro`, `.cap`.
- Components: buttons, header/nav/theme switch, the menu sheet (scrolls on short screens), footer and bands, photo prints (`.print`, with the develop state), hero and the index card (`.now-card`, also on the research page), the trace, case studies and `.facts`, the diagram (`.dg-*`, with the draw state), the AI crew (`.cw-*`: header, rail and gates, agents and their `on` state, the escalation arc, votes, verdict, stamp, tag, ledger boxes and ticks; it reuses `.play-sheet`), the 3D models (`.m3d-*` stage, faces and labels; `.m-*` testbed blocks, packets and RTT sheet; `.nas-*` the DS925+ and its open states, with model tokens `--m-*`, `--pkt-*`, `--drop-*`, `--ack-*` in both themes), smaller projects, the route (`.route`, `.hop`), tools, the photo strip (the Travel prints), honors, Beyond the work (`.pastimes` and `.pastime`; the plays on a `.play-sheet`: `.pl-*` the pitch with the `--mow` stripes token, `.fb-*` the Barça play, `.hp-*` the hoop, with `.kit-*` and `.lb-*` keeping Barça's and the Lebanese flag's own colours in both themes), contact, page headers, the research layout (`.reading`, `.toc`, `.post`, `.prose`, `.codeblock`, `.pull`, `.next`), Homelab (`.probe`, `.svc-*`), the filter-style buttons (`.filters`, the simulator's algorithm picker), simple pages and the 404 diagram.
- Motion keyframes (`pf-rise`, `pf-develop`, `pf-draw`, `pf-drift`, `pf-drop`) and the hidden-tab pause; one layout breakpoint at 900 px (nav folds into the menu, the index card stops overlapping) plus a no-JS rule that keeps the links in the bar; a 560 px refinement (which also enlarges the crew's labels, and the hoop's scoreboard and dimension label, with a CSS `transform` on `.hp-score` that overrides its SVG attribute); print rules. There are no motion-preference or idle/device suppression rules.
- The simulator's layout lives in its own `<style>` block in `FUN/AQMgame.html`.

---

## 5. Conventions (follow these)

- **HTML:** semantic HTML5; keep ARIA labels/roles and `aria-*` states intact; maintain mobile + desktop responsiveness.
- **CSS:** use the `site.css` tokens instead of hard-coded values; `kebab-case` class/id names. Every colour needs its Evening value too. Check text contrast against both page colours (graphite 12.7:1, lichen 5.1:1; linen 13:1, lamp brass 7.6:1); brass on paper is for lines and marks, never text.
- **Design language (Cedar):** sentence case; no tracked all-caps eyebrows, no middle-dot meta strings, no arrows appended to links, no monospace labels (Fira Code only inside code), numbering only for real sequences (the career route, figures). Radius follows the object (prints 2 px, cards 3 px, buttons 6 px, the theme switch round). One shadow, on paper that sits on the page.
- **JavaScript:** vanilla ES6+, no dependencies, `camelCase` names. Add new behaviour as a self-contained inner module inside the IIFE in `site.js`, guarding for missing elements (`if (!el) return;`).
- **Comments:** if a block is commented out, leave it commented unless explicitly asked (several pages park features in comments).
- **Shared edits propagate:** `site.css` and `site.js` are loaded by every page, the simulator included — a change affects the whole site. Sanity-check across pages and both themes.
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
| Edit a research write-up | `blog.html` (`#aqm-research` / `#home-nas`; update the "On this page" map too) |
| Edit the self-hosted service list | `server.html` (`.svc-row`) |
| Change how services are checked | `site.js` (**svcStatus**) |
| Change a shared interaction (theme, menu, prints, route…) | `site.js` |
| Change the queue simulator | `FUN/AQMgame.html` (layout in its `<style>`, text in `AQM_INFO`, behaviour in the algorithm classes) |
| Swap the CV or an image | `Files/…` (and update the `href`/`src`; regenerate the `-900`/`-1600` derivatives for large images) |
| Change the share card of a page | `Files/images/og/` + that page's `og:image` / `twitter:image` |
| Update crawler/SEO behaviour | `sitemap.xml`, `robots.txt`, `llms.txt`, each page's `<head>` |
| Change what the privacy page says | `privacy.html` (and the `telemetry` module if what is sent changes) |

## 7. Checks

`tests/portfolio.test.cjs` holds DOM regression checks for the Cedar pages:
shared chrome on every page (with no links to the retired Journey and Hub
pages, and the simulator in the nav, menu and footer), theme behaviour, the
menu's focus handling, copy feedback, the Homelab probe, the research page's
hero and reading map, the queue simulator's frame loop and controls, the
selected-work models, the Beyond the work plays (their finished no-JS drawings,
the loop, the score, and the pause off screen and in a hidden tab), the AI crew
(its finished round, the gates, the two-of-three vote, the release and the next
round, and the same pauses), the newest-first route, the footer's copyright line, CSS
fallbacks, that every local link and asset resolves to a file, and the
full-motion requirement under OS reduced motion, save-data, small devices and
60 seconds without input. `tests/motion-policy.test.cjs` scans live sources for forbidden
motion gates. The `Portfolio regression checks` GitHub Actions workflow runs both
on pull requests and pushes. Setup commands are in `AGENTS.md`; DOM tests do not
replace real-browser visual verification.
