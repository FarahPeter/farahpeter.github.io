# Project Context — farahpeter.github.io

> Written for a future AI assistant. Read this first to understand **what this
> project is** before touching anything. For the technical map (files, JS/CSS
> modules, conventions, what to ignore), read `docs/ARCHITECTURE.md`.
> For repo-level notes and things to know before editing, read the root
> `AGENTS.md` and `CLAUDE.md`.

---

## 1. One-line summary

A **static personal portfolio website** for **Peter Farah** — a Cybersecurity /
Network / Infrastructure-Automation engineer — built with **plain HTML, CSS, and
vanilla JavaScript**, deployed on **GitHub Pages** at **https://peterfarah.com**.

No framework, no build step, no bundler. Editing a file and pushing to the
default branch publishes it live.

---

## 2. Who it's for and what it does

- **Audience:** recruiters, hiring managers, and fellow engineers.
- **Goal:** present Peter's experience, research, projects, and résumé in a
  polished, performant, accessible way: cozy and professional, with an
  identity drawn from his own work rather than a template.
- **Content pillars:**
  1. **Profile** (`index.html`) — hero, selected work (the AQM testbed, the NAS, the NAS's hosting and network, and the AI crew), experience and education (newest first), tools, honors, beyond the work (skiing, Formula 1, Barça, Lebanese basketball, travel), contact.
  2. **Research** (`blog.html`) — two long-form technical write-ups, opening like the profile page.
  3. **Queue simulator** (`FUN/AQMgame.html`) — seven AQM algorithms simulated live in the browser; the companion to the AQM research.
  4. **Homelab** (`server.html`) — Peter's self-hosted services (behind Cloudflare Zero Trust) with a live reachability check.

  The Journey scrollytelling page and the Interactive Hub were retired in
  December 2026 at Peter's request, and Journey's photos moved to an "Along
  the way" strip on the profile page. On 4 December 2026 that strip gave way
  to "Beyond the work", the last section: his interests outside work, with the
  travel photos in a strip of their own.

---

## 3. About the owner (factual reference — do not invent beyond this)

These facts come from the site itself (`index.html`, `blog.html`, JSON-LD,
`llms.txt`). Use them as ground truth; **do not hallucinate skills, jobs,
certifications, or dates that aren't here or already on the site.**

- **Name:** Peter Farah
- **Current role:** Infrastructure Automation Engineer at **Murex**, Beirut, Lebanon (Mar 2026 – present). Stack: Ansible, Jenkins, Git, Kubernetes.
- **Education:**
  - M.Sc. Computer Science / Cybersecurity — **Institut Polytechnique de Paris** (graduated with highest distinction in M2).
  - B.E. Computer & Communication Engineering — **American University of Beirut** (Dean's Honor List).
- **Notable past experience:** Network Security Researcher (Polytechnique & Télécom SudParis — AQM research), SOC R&D Intern (Exeo), Cybersecurity & Network Engineer (Dar), Cyber Threat Intelligence Officer Intern (POTECH).
- **AI:** works with AI through his own agentic setup for heavy projects, run in Claude Code: a Fable orchestrator (plans, owns security-critical code, leads review), Opus for hard tasks, bug hunts and review checks, Sonnet for routine tasks and all testing; six gates (intake, plan, build, QA, review, ship) recorded in a `STATUS.md` ledger; adversarial QA where a finding is confirmed only when two of three blind verifiers reproduce it; a lead reviewer with an absolute veto; merging stays his call. Shown on the home page since 5 December 2026. The bootstrap prompt behind it is his own and private: describe the setup, never publish the prompt.
- **Contact / links:** peter@peterfarah.com · https://www.linkedin.com/in/peter-farah-i · https://github.com/FarahPeter
- **Home infrastructure (as of 11 December 2026):** the Synology NAS is the server. It is connected to two ISPs for redundancy and publishes seven applications through one Cloudflare Zero Trust tunnel: Treasury Vault (`nas-vaultprod.`), the telemetry collector (`hook.`), the Farmavet Services shop (`shop.farmavetservices.com`), 3ayle Award (`awards.`), Universal Clipboard (`clipboard.`), Clash Royale Stats (`clashroyal.`) and Fit Track (`pushup.peterfarah.com`). It also runs a GTA 6 YouTube Shorts generator with Gemini, built like the YouTube pipeline of the Ubuntu machine; at Peter's request the site only mentions it, on the Homelab page, and keeps it out of Selected work, the network diagram and Research. That Ubuntu machine project was dropped from the site at Peter's request on the same day. `farmavetservices.com` itself is served by GitHub Pages, not the NAS.

### The two blog write-ups (`blog.html`)
1. **`#aqm-research`** — Active Queue Management classification & analysis. Custom C testbed measuring bottleneck bitrates + UDP RTT traces; a two-stage Python classifier using Dynamic Time Warping (DTW) to identify AQM algorithms (CoDel, FQ-CoDel, Cake, PIE, RED, FIFO, FQ).
2. **`#home-nas`** — Synology DS925+ NAS (2×18 TB Exos, SHR-1, plus a 2 TB SSD in the M.2 slot underneath that holds the container deployments), snapshots, backups and cold storage, two ISPs and OpenWrt, Docker apps via Container Manager, the seven published applications, and Cloudflare Zero Trust.

---

## 4. Design language (the "look")

Defined centrally in `site.css` (tokens at the top). The design is
**"Cedar"** (December 2026): an engineer's notebook that is cozy without being
cream-and-terracotta, and professional without being bland.

- **Themes:** Day (`light`) and Evening (`dark`), switched from the nav; the
  first visit follows the system setting, and a choice is saved in
  `localStorage` under `pf-theme`.
- **Day:** sage engineering-pad paper `#E4E9DF` with a faint 24 px grid,
  graphite text `#1D2521`, cedar `#1F3B30` for headings and actions.
- **Evening:** cedar night `#16241E`, linen text `#ECE7D6`, lamp brass
  `#E0A846` for actions.
- **Brass** (`#C98F2E` by day) is for lines and marks: the trace, the current
  career stop, the rule on index cards.
- **Fonts (self-hosted, OFL):** Zilla Slab (headings, the name, ledes), Fira
  Sans (reading and UI), Fira Code (code blocks only).
- **Materials:** photo prints with a paper border and handwritten-style
  captions, index cards with ruled lines, ink diagrams; one tinted shadow.
- **Signature:** a brass CoDel delay trace under the home and research heroes,
  drawn after Peter's own testbed captures; it draws in once, then drifts. The
  queue simulator draws the same shapes live, in the same brass.
- **Models:** the first two case studies on the home page are CSS 3D models
  standing on the engineering pad: the testbed as paper blocks with brass
  packets, and the black DS925+. They start as flat drawings and fold up.
- **Plays:** "Beyond the work" draws Barça and Lebanese basketball in ink on a
  sheet: a pitch where the striped 10 beats four defenders and the keeper to
  "Ankara Messi" calls that grow louder, and a hoop seen from the side where
  shots fly on true arcs and Lebanon's score climbs. Barça's blue and garnet
  and the Lebanese flag keep their own colours in both themes.
- **The crew:** the fourth case study draws Peter's agentic AI setup the same
  way, in ink on a sheet: a ledger of six gates against three model columns
  (Fable, Opus, Sonnet) and a `STATUS.md` column of check boxes. A brass marker
  walks the gates and fills the rail behind it; passed gates fill in cedar like
  the career route, whoever is working is ringed in brass, and each round ends
  in a tagged release.
- **Motion:** the hero arrival, the trace, prints developing as they come into
  view, the 3D models (fold-up, sway, packets, drag to turn, the NAS opening),
  the two plays, the AI crew walking its gates, the career route filling with the reader, the diagram
  drawing, and the queue simulator's live charts. No cursor effects, typing, counters, glass or
  palette.
- **Language:** sentence case, no all-caps eyebrows, no middle-dot strings, no
  arrows on links, numbering only for real sequences.

Keep new work consistent with these tokens and patterns. Reuse the tokens
instead of hard-coding colours, and check both themes.

**Owner requirement — full motion stays enabled.** Never restore reduced-motion
or low-motion modes, motion-preference gates, or device/save-data/battery/idle
animation suppression. The queue simulator must keep animating. Only an
explicit new request from Peter can change this requirement. `AGENTS.md` defines
the permitted no-JS, missing-API, engine-failure, print and visibility fallbacks
and the regression checks. Earlier audit recommendations on motion are superseded.

---

## 5. Deployment & infrastructure

- **Hosting:** GitHub Pages, repo `https://github.com/FarahPeter/farahpeter.github.io`, served from the repo root.
- **Custom domain:** `peterfarah.com` (set in `CNAME`).
- **No build pipeline:** it's a static site. A push to the default branch deploys it. There is nothing to compile or transpile.
- **SEO / crawler files:** `sitemap.xml`, `robots.txt`, and `llms.txt`. (`llms.txt` is a deliberate, public-facing "instructions for AI crawlers" easter-egg about the owner — it is **site content/marketing, not developer documentation**. Don't confuse it with the files in `docs/` or `CLAUDE.md`, and don't delete it as part of any "AI docs cleanup".)

---

## 6. The telemetry servers (`server.py`, `serverV2.py`, `serverV3.py`)

Flask backend apps that sit in Peter's working copy but run on his **NAS**, never
on GitHub Pages. All three are **kept on purpose** — do not delete them — and all three are
**gitignored**, so they are local-only and never published to the public repo.

- They originally received analytics **heartbeats / click events** from the
  website's JS, enriched them with GeoIP + User-Agent data, stored them in
  SQLite, and served a real-time dashboard (`serverV3.py` is the most evolved:
  Chart.js dashboard, Prometheus `/metrics`, Docker `/healthz`).
- **`serverV3.py` is the live collector.** The site sends to it again: the
  **telemetry** module in `site.js` (every page, the simulator included)
  POSTs `/heartbeat` (on load, every 10 s, on
  tab-hide and on `pagehide`) and `/track-click`, to
  `https://hook.peterfarah.com`, which also serves the admin dashboard.
  `server.py` and `serverV2.py` are superseded, not wired up.
- Capture only produces data while that origin is actually running behind
  Cloudflare. When it isn't, the collector returns 502 and the client fails
  silently — nothing on the site changes.
- The client is guarded to `*.peterfarah.com`, so local development and preview
  hosts never write into the database.
- What a heartbeat records: IP (via `CF-Connecting-IP`) plus GeoIP country/city/ISP,
  user-agent, page, referrer, screen, language, timezone, theme, scroll depth, load
  time, connection info, and `utm_source`; clicks record the link text and target.
- **Naming caution:** `server.html` (the public "Homelab" page) is unrelated to
  `server*.py` (the telemetry backend). Don't conflate them.

---

## 7. What to ignore (owner's instruction)

The owner has explicitly marked these as **old / unused — do not read, index, or
modify** them unless specifically asked:

(All three archive dirs below are gitignored — local-only, absent from a fresh clone.)

- `Old/`
- `Old2/`
- `OLD3/` (a full older snapshot of the site, including its own stale `AGENTS.md` and `llms.txt`)
- `FUN/` — **except `FUN/AQMgame.html`**, the queue simulator: live, in Cedar, in the main nav, and linked from the AQM case study, the research page and the 404.

`FUN/` otherwise holds an assortment of self-contained, single-file browser
tools (subnet calc, JWT decoder, crypto playground, etc.). Since December 2026
they are **gitignored and local-only**, as are the pre-Cedar `styles.css`,
`script.js` and the Inter, Space Grotesk and JetBrains Mono fonts they load
(kept at their old paths so the tools still work on Peter's machine). Treat them
as standalone and low-priority; don't delete or publish them.

---

## 8. Pointers

- **Technical map / file-by-file index / conventions →** `docs/ARCHITECTURE.md`
- **Repo-level notes / things to know before editing →** `CLAUDE.md` (repo root)
