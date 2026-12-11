# Changelog

All notable changes to this project are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
semantic versioning. On this repo a merge to `main` deploys to production
(GitHub Pages → https://peterfarah.com), so every released version equals a
deployed state.

## [Unreleased]

### Changed: the NAS hosts everything, on two ISPs; the Ubuntu machine leaves (11 December 2026)

At the owner's request, the site follows his new home setup: the NAS is now
connected to two ISPs for redundancy and publishes seven applications through
one Cloudflare Zero Trust tunnel, while the Ubuntu machine project leaves the
site. The NAS also runs a GTA 6 YouTube Shorts generator with Gemini, which
the owner wants only mentioned, on the Homelab page.

- **Selected work.** The home-server case gives way to "Two lines in, one
  tunnel out": the NAS as a server, with everything it hosts behind one
  tunnel and two ISPs. Its ink diagram is redrawn to match: the seven apps
  joined to cloudflared, whose tunnel reaches Cloudflare by two brass routes,
  one through each ISP. It still draws its wires the first time it is seen.
  The NAS storage case keeps its model and hands the tunnel and the shop link
  to the new case.
- **Research.** The home-server write-up is retired. The NAS write-up gains
  "Two ISPs and the local network" and "What it hosts" (the seven
  applications and their hostnames), and its Zero Trust section now covers
  all seven routes. The reading map, the structured data, the descriptions
  and the menu ("Two long write-ups") follow.
- **Homelab.** The list matches the applications the NAS publishes: 3ayle
  Award joins, and `farmavetservices.com` leaves, since GitHub Pages serves
  it. A note names the two that have no page to open: the visit-statistics
  collector and the GTA 6 Shorts generator. The parked Ubuntu VM group is
  removed.
- **Assets.** The twelve home-server screenshots and the outdated Cloudflare
  routes screenshot (it showed the Ubuntu machine's applications) leave the
  repository.
- **Phones.** The diagram's labels are drawn larger on narrow screens, as
  the crew's are.
- **Checks.** The homepage test checks the diagram's two tunnel lines and
  that the Ubuntu machine has left the selected work; the research test
  checks two write-ups and that `#home-server` is gone. Both pages are
  checked to say nothing of the Shorts generator, and the Homelab test to
  name it.

### Added: the AI crew; Experience and education runs newest first (5 December 2026)

At the owner's request, the home page now says how he works with AI,
Experience and education lists the latest stop first, and the footer loses its
last sentence.

- **Nobody grades their own homework.** A fourth case study, after the home
  server, presents the agentic setup he runs his heavy projects through: a
  Fable orchestrator that plans, owns all security-critical code and leads the
  final review; Opus on hard builds and bug hunts; Sonnet on routine builds and
  every test; escalations that only climb a tier; a bug confirmed only when two
  of three blind verifiers reproduce it; a lead reviewer whose veto is
  absolute; and a status ledger any cold session can resume from.
- **The crew, drawn.** An ink ledger on a sheet: six gates, intake to ship,
  against a column each for Fable, Opus and Sonnet and a `STATUS.md` column of
  check boxes. A brass marker walks the gates and fills the rail behind it;
  whoever works at a gate is ringed in brass, a routine task escalates to Opus,
  three adversaries hand a finding to three blind verifiers who vote two to
  one, the lead's stamp comes down, and every gate is ticked in the ledger.
  Each 18-second round ends in a tagged release, and the next round tags the
  next version. It is the third drawing in the `plays` module.
- **AI elsewhere.** The hero closes on a sentence about the setup, the tools
  group becomes "Programming and AI" (adding Claude Code and multi-agent
  orchestration), the structured data adds agentic AI and multi-agent
  orchestration to `knowsAbout`, and `llms.txt` follows.
- **Newest first.** Experience and education runs from Murex down to AUB, as
  an `<ol reversed>` whose stops keep their numbers, 7 down to 1, so the brass
  "now" stop leads the route.
- **Footer.** "Hand-built with HTML, CSS and JavaScript." leaves every page;
  the line is now the copyright alone.
- **Motion.** The crew loops for every visitor; off screen or in a hidden tab
  it waits, then carries on, and `AGENTS.md` lists it with the motion to
  preserve. Without JavaScript, or if it fails to start, the drawing shows a
  finished round. New `--brass-tint` token in both themes; on phones the
  crew's labels are drawn larger.
- **Checks.** The every-page test checks the footer line; the homepage test
  checks four case studies, the route's order and numbering, and the crew's
  finished round without the script. A new test runs the crew: the gates pass
  and are ticked one by one, two verifiers of three confirm the bug, the
  release is tagged, the next round starts on the next version, and the
  drawing pauses with the tab and off screen (28 tests).

### Changed: "Along the way" becomes "Beyond the work" (4 December 2026)

At the owner's request, the home page's photo strip gives way to a section
about his interests outside work. It is the last section, just above the
"Write to me" band.

- **Skiing.** A new print from Mzaar, Lebanon (`14-mzaar`, at 900 and 1600).
- **Formula 1.** The Zandvoort print moves here from the strip.
- **Barça.** A play drawn on a pitch: the striped number 10 runs a dashed
  brass line past four defenders, each of whom lunges too late and slides
  away; the keeper comes out and dives the wrong way, the shot goes in and the
  net gives. Every defender beaten, and then the goal, adds an "Ankara Messi"
  to the commentary, each one larger than the last, the final one in brass.
- **Lebanese basketball.** A hoop seen from the side at 66 px to the metre.
  Threes from around the arc and a two from mid-range are dribbled, released
  and flown on a true parabola (g = 9.81 m/s²) through the net; each arc is
  traced in brass as it flies and then kept as a fading trace, and Lebanon's
  score climbs on a scoreboard with the Lebanese flag.
- **Travel.** The platform, the wing, Paris at night, Barcelona and Rome keep
  a strip of their own. The Palaiseau, Beirut, plateau and Murex prints leave
  the home page; the files stay, and the lecture hall is still in the research
  hero.
- **Motion.** Both plays loop for every visitor; off screen or in a hidden
  tab they wait, then carry on. Without JavaScript, or if a play fails to
  start, each drawing shows its finished play. New `--mow` token for the
  pitch stripes in both themes; on phones the scoreboard and the 6.75 m label
  are drawn larger.
- **Checks.** The homepage test follows the new section order and checks both
  finished drawings without the script. A new test runs both plays with OS
  reduced motion, save-data and one CPU core set: the defenders fall one at a
  time, the goal brings the fifth call, the play starts over, the first shot
  scores three, the score climbs with earlier arcs kept, and both plays pause
  with the tab and off screen (27 tests).

### Added: the selected work in 3D (3 December 2026)

At the owner's request, the first two case studies on the home page are now
CSS 3D models standing on the engineering pad, with no library or build step.
The home server diagram is unchanged.

- **Name that queue.** The office photo gives way to a theoretical view of
  the testbed: a C client streaming UDP into a bottleneck router whose queue
  discipline is hidden, a glass queue that fills, drains and drops packets
  into a tray, a server returning ACKs, and the round-trip time traced live on
  a sheet behind. The delay follows curves drawn after the testbed captures
  for FIFO, RED and CoDel; each run stays on the sheet, ghosted, for
  comparison, and the sheet's corner names the discipline once the trace gives
  it away. "Swap the discipline" skips ahead.
- **Production values at home.** A model of the DS925+ replaces the photo.
  Click it, or use the Closed / Drives / SSD switch: the two 18 TB Exos drives
  slide out of bays 1 and 2 and turn to show their labels (the status light
  goes amber while they are out), then the NAS lies on its back, the M.2 cover
  comes off and the 2 TB SSD that holds the container deployments lifts out.
  The Built line now mentions the SSD.
- **Motion.** Both models fold up from a flat drawing the first time they are
  seen, sway gently, turn when dragged (sideways on touch so the page still
  scrolls) and animate for every visitor; only a hidden tab or an off-screen
  model pauses, and it carries on when seen again. Both themes are covered by
  new `--m-*`, `--pkt-*`, `--drop-*` and `--ack-*` tokens.
- **Fallbacks.** Without JavaScript, or if a model fails to build, the figure
  shows the RTT traces chart from the research and the NAS photo.
- **Checks.** A new test builds both models with OS reduced motion, save-data
  and one CPU core set, plays the testbed until it names FIFO, swaps to RED,
  pauses and resumes it with the tab, and opens the NAS step by step through
  the switch and a click on the model (26 tests).

### Changed: the queue simulator and the research page join Cedar; Journey, the Hub and the other tools leave (3 December 2026)

At the owner's request, the remaining pages now match the Cedar home page and
the site loses the pages he no longer wants.

- **Queue simulator** (`FUN/AQMgame.html`, formerly the AQM Network
  Visualizer). Rebuilt in Cedar on `site.css` and `site.js`, with the shared
  header, menu and footer, and a place in the main nav as "Simulator". The
  algorithm picker, queue and round-trip charts, stats, controls and an index
  card for each algorithm follow the Day and Evening themes; the charts draw in
  brass at the screen's pixel density. The simulation itself (the seven
  algorithm classes, the timing and the descriptions) is unchanged, and it
  still animates every frame for every visitor. New share card `og-sim`.
- **Research.** Opens like the home page: a hero with the lecture-hall print
  and "The finding" index card, then the CoDel trace. The old list of
  write-ups is gone; the "On this page" map lists them.
- **Removed.** `journey.html` and the Interactive Hub (`fun.html`), with their
  share cards. Journey's three unused photos (the lecture hall, the wing,
  Barcelona) join the home page's "Along the way" strip, now eleven prints.
  The nav's Journey slot goes to the simulator; the footer's Hub link becomes
  "Queue simulator"; the 404 page offers the simulator in place of Journey.
- **Local-only.** The other 22 tools in `FUN/` leave the repository but stay on
  the owner's machine, gitignored, together with the pre-Cedar `styles.css`,
  `script.js` and the Inter, Space Grotesk and JetBrains Mono fonts they load.
  The CI syntax check no longer looks for `script.js`.
- **Checks.** The Journey and Hub tests give way to tests for the research
  hero, the simulator (frame loop, algorithm picker, pause, load slider) and a
  check that every local link and asset on a published page resolves (25
  tests).

### Changed: Cedar, a ground-up redesign (3 December 2026)

Every root page is rebuilt on a new design approved by the owner: cozy and
professional, with every "generated design" tell removed. Content, facts,
page URLs and section anchors are kept; the three write-ups are carried over
in full.

- **Look.** Sage engineering-pad paper by day and cedar green by evening, with
  brass for lines and marks. Zilla Slab and Fira Sans replace Inter, Space
  Grotesk and JetBrains Mono (self-hosted, OFL; Fira Code only in code blocks).
  Photos become paper prints with their captions, "Now" and the Journey stops
  become ruled index cards, and the home-server sketch is redrawn as an ink
  diagram.
- **Shared files.** New `site.css` and `site.js` serve every root page. The
  previous `styles.css` and `script.js` are untouched and remain only for
  `FUN/AQMgame.html`.
- **Home.** Hero with the portrait print and the "Now" card; a brass CoDel
  delay trace (drawn after the testbed captures) replaces the network canvas;
  three case studies, four smaller projects, a numbered seven-stop career
  route, tools as plain lists, a strip of journey photos, honors, and a
  "Write to me" band with a copy button.
- **Research.** All three write-ups readable in full beside an "On this page"
  map; numbered figure captions; real code blocks instead of fake terminals.
- **Journey.** A new engine: an opening, a route chart (time against city)
  that draws as you scroll, three photo reels where prints land on a pile, the
  craft cards, a packet's journey with a live packet card, and a finale. All
  13 photos kept. Without JavaScript, or if the engine fails, it reads as a
  static page.
- **Homelab** (`server.html`, formerly the Service Access Panel), the Hub,
  Privacy and the 404 page follow the same system; the live service check
  reports in plain sentences.
- **Themes.** Day and Evening; the first visit follows the system setting and
  a choice is saved as before (`pf-theme`).
- **Retired** (owner-approved): network-node canvas, aurora, cursor glow and
  trail, typing role, count-up stats, glass catch-lights, per-section
  fade-ups, the ⌘K command palette and the back-to-top button. Full motion stays
  for every visitor; `AGENTS.md` lists the Cedar motion to preserve.
- **Checks.** `tests/portfolio.test.cjs` is rewritten for Cedar (27 tests,
  including full motion under OS reduced motion, save-data, small devices and
  60 seconds without input); the motion-policy tripwire is unchanged.

### Changed: copy edits (29 November 2026)

Wording and punctuation pass on the visible text of every page, the page
titles and link-preview descriptions, and the AQM Network Visualizer. Layout,
styles and motion are unchanged.

### Changed — Homepage motion: quiet telemetry, typeset (3 October 2026)

`index.html` borrows the Journey's visual vocabulary at a much lower volume:
motion that rewards attention without competing with the content. Copy,
structure, ids and every fallback are unchanged.

- **Hero boot.** The glass panel is there at first paint and its lines rise in
  sequence; the name settles with a slight scale; the "now" tile rises, the
  stats strip fades in. The portrait, the page's largest paint (LCP), is never
  faded: it is visible from the first frame and only settles 14 px. The role
  types with a human cadence and an inline caret that sits right after the last
  character (no more tall bar at the box edge on phones), blinks four times,
  then rests dimmed.
- **Stats.** The figures count 90 ms apart (easeOutQuart, tabular numerals) once
  the strip is visible, and the hairline dividers draw with them. The authored
  values no longer fade in and then reset to zero.
- **One heartbeat.** The "now" dot and the current timeline hop share a sonar
  ping instead of blinking and pulsing.
- **Section heads.** The kicker's dash draws and its label decodes once (the
  real words stay readable to screen readers, and the label is back to plain
  text afterwards); the title rises past a fixed edge; the hairline rule is
  revealed in place with a packet on its visible tip; the ghost number and the
  intro follow.
- **Career route trace.** A brighter line fills down the timeline rail with the
  reader, a packet on its tip, lighting each hop it passes. On phones it stays
  hidden until the cards have landed, so it never draws over them.
- **Hover and arrival.** Glass rings catch the light at the cursor (and along the
  top edge for a keyboard-focused card), with per-theme strength so dark and
  light read alike; a soft glare follows the pointer over the portrait;
  case-study images open through an aperture and zoom slightly on hover; skills
  ports power on; certificate chips glint once.
- **Fixes.** Project and skill cards lift on hover again: the grid entrance now
  uses `translate`, leaving `transform` to the hover lift. A card reached by
  keyboard enters at once.
- **Fallbacks.** Without JS nothing is hidden or animated. Print shows the real
  figures, the full role and identical timeline hops, and nothing injected.
  Hidden tabs pause the cascade, the typing and the caret, which resume when
  visible. Full motion is unconditional, per `AGENTS.md`.

### Changed — Journey redesign: maximum motion (3 October 2026)

`journey.html` was rebuilt around a single continuous "flight". The nine scenes,
the copy, the 13 photos and every fallback are kept; the motion is new.

- **Boot sequence.** A terminal types `traceroute --life peter.farah` (Beirut
  2018 → Paris 2023 → Palaiseau 2024 → Beirut 2026), then an iris opens onto the
  hero. CSS-timed and `pointer-events: none`, so it always clears itself; any
  wheel, touch, key or click fast-forwards it, and it is skipped when the page
  is restored mid-scroll.
- **Two full-page canvases.** A 3D warp starfield whose streaks follow scroll
  velocity (scrolling back reverses them), and a dotted Earth: 12k land dots
  from a 2.3 KB run-length mask derived from Natural Earth (public domain) via
  world-atlas. Its camera is one move across three chapters: an "Earthrise"
  horizon under the name, the whole planet behind the statement, then a flight
  Beirut → Paris → a zoom into Évry/Palaiseau → home, with great-circle arcs,
  arrival shockwaves and live lat/lon, km and year telemetry.
- **Every chapter has its own motion.** The hero name decodes out of random
  glyphs, shies away from the pointer and detonates letter by letter into
  hyperspace; the statement assembles from a 3D cloud of words over two
  scroll-driven marquees; route cards materialise like holograms; the three
  photo reels use three different transitions (iris aperture, glitch shutter,
  fly-in prints) with light leaks and decoding stamps; the craft gallery is a 3D
  coverflow with a spinning conic border; the packet flow gains a streaming
  handshake, sparks, shockwaves, camera shake and a TTL readout; the finale adds
  sonar rings, an orbiting name ring, a packet burst and a "Replay the journey"
  button that rewinds the whole page VHS-style.
- **Keyboard and fallbacks.** Every coverflow link and every finale button is
  now a tab stop: focusing one scrolls to where it is centred and fully visible
  (previously only the centred card's link and already-revealed buttons were
  reachable). No canvas → the SVG route returns; engine failure → the static
  article with the engine's inline states stripped; print drops the pinned
  layout. Full motion is unconditional, per `AGENTS.md`.

### Fixed — restore full motion (14 September 2026)

- Removed OS reduced-motion gates, save-data / low-hardware static backgrounds,
  and the six-second visible-page idle pause. Reveals, counters, typing, smooth
  scrolling, pointer effects and Journey retain the full animated experience.
- Preserved hidden-tab pause/resume, off-screen scene culling, print styles and
  readable no-JS / missing-API / engine-failure fallbacks.
- Added the owner's full-motion rule to `AGENTS.md`, Claude/Copilot instructions
  and project docs; marked conflicting historical audit guidance as superseded.
- Added motion behavior tests and a live-source guard, run by the new
  `Portfolio regression checks` workflow on pull requests and pushes.

### Changed — portfolio review (13 September 2026)

- Removed HUB from desktop and mobile navigation on every root page.
- Brought selected work ahead of the career timeline, added a View projects
  action, and condensed three featured projects into illustrated case studies.
- Added readable HTML fallbacks for the role and metrics, clarified raw NAS
  capacity, and updated the structured-data portrait.
- Fixed empty-search keyboard behavior, section focus/hash navigation,
  drawer scrolling and focus wrapping, and dialog background restoration.
- Made reveal/blog hiding depend on initialized handlers and handled unavailable
  decorative canvases without stopping other interactions.
- Added 16 DOM regression checks. Findings, verification commands, and the
  visual-validation limitation are in `docs/PORTFOLIO_REVIEW_2026-09-13.md`.

### Changed — site-wide improvement pass (September 2026)

The plan behind this pass, with every finding and the decisions left to the
owner, is in `docs/IMPROVEMENT_PLAN.md`. `FUN/` was left untouched.

- **Fixed things that were broken.** `Files/images/favicon.ico` is now a real file
  (16/32/48 px), with an `apple-touch-icon`, 192/512 px icons and a
  `site.webmanifest`. The ⌘K palette is usable from the keyboard again (the panel's
  `visibility` transition kept the input unfocusable; Escape now closes it and
  focus returns to the trigger). Blog write-ups expand from a real
  `<button aria-expanded>`; collapsed bodies are `inert`, and navigating to
  `blog.html#home-nas` from the page's own nav now opens the post (`hashchange`).
  The mobile drawer is out of the tab order while closed, moves focus in and out,
  and makes the page behind it `inert`. Sections no longer disappear when
  JavaScript is unavailable (`html.js` guards the reveal rules), and a one-line
  boot script in every `<head>` applies the saved theme before first paint, so
  light-theme visitors no longer see a dark flash.
- **One navigation on every page.** Home · Journey · Research · Hub · Server · CV
  on every navbar and drawer (index/journey keep their section anchors, the blog
  its post anchors), `aria-current` on the current page, the ⌘K palette on every
  content page, a skip link and a `<main>` landmark, and a footer with the same
  links plus the new privacy page. The Interactive Hub was previously reachable
  only through the palette. The skip link lands on a focusable `<main>`, so it
  moves focus and not just the hash, and without JavaScript the blog write-ups
  render in full (the collapse and its `content-visibility` are both guarded by
  `html.js`) rather than being hidden with no way to open them.
- **Faster first paint.** The hero portrait and the three blog covers now ship as
  responsive WebP/JPEG derivatives with `width`/`height` (614 KB → ~40 KB for the
  portrait at 720 px; 1.9 MB → ~50–130 KB per cover), the first cover is
  `fetchpriority="high"`, collapsed blog bodies no longer pull their images
  (`content-visibility: hidden`), and the three typefaces are self-hosted as
  variable WOFF2 under `Files/fonts/` instead of a render-blocking Google Fonts
  `@import` (which also removes the third-party request).
- **Historical motion change — reverted on 14 September 2026 per the owner's
  full-motion requirement (`AGENTS.md`).** This pass had honoured `prefers-reduced-motion`
  in `script.js` and the journey engine (static layout, still network frame, no
  count-ups or typing), and a new `motionBudget` module pauses the aurora and the
  canvas loops after six seconds without input, in hidden tabs, and on
  save-data / very low-end devices; the mouse trail only animates while a point
  is fading.
- **Accessibility.** Theme toggles expose `aria-pressed` and update
  `meta theme-color`; the palette is a proper combobox/listbox with a focus trap;
  hub filter pills are `aria-pressed` and announce the result count; the
  auto-hiding navbar never hides while focused; journey's split hero name has real
  text, its off-stage links are not tab stops, and rail labels show on keyboard
  focus; copy-email toast actually announces; `role="list"` on styled lists;
  underlines on in-text links; larger drawer close target; light-theme
  `--accent-2` (2.4:1 → 4.4:1) and `--faint` in both themes now pass AA, with
  primary buttons on light starting from the deep accent.
- **SEO and sharing.** `rel="canonical"`, full Open Graph + Twitter card tags and
  a dedicated 1200×630 card per page (`Files/images/og/`), a `@graph` of
  WebSite/ProfilePage/Person on the home page, `Blog`/`BlogPosting` data for the
  three write-ups, real `lastmod` dates in `sitemap.xml`, a trailing newline in
  `robots.txt`, `noindex` on `404.html`, and `llms.txt` trimmed to the skills the
  site actually lists.
- **Privacy.** New `privacy.html` describing what the telemetry records; the
  heartbeat stops in hidden tabs; visitors sending Global Privacy Control or Do
  Not Track are not tracked at all; `Referrer-Policy` meta on every page.
- **Journey page.** Pinned layout is applied from `<head>` (no layout flip after
  first paint), `will-change` and the decorative loops are scoped to the scene on
  screen (`.jn-live`), 3× phones now get the 900 px reel frames, the engine falls
  back to the static article if it throws, and the undefined `--stroke` variable
  is gone.
- **Content and copy.** Télécom SudParis, Clash Royale, "36 TB", "Career" kicker,
  consistent British spelling, descriptive alt text on every blog figure, a
  themed results legend, a shorter home `<title>`, and named "Open …" links in
  the Hub.
- **Housekeeping.** Dead CSS removed (skill meters, legacy alias variables,
  `#cursor-ring`), a print stylesheet, `type="button"` on every button,
  `docs/ARCHITECTURE.md` refreshed.

### Added

- **Live service status on `server.html`.** Each entry in the Service Access Panel now
  carries a status dot and the round-trip time measured from the visitor's own browser,
  with a summary line (“N/M responding · median X ms”) and a Re-check button above the
  list. Implemented as the `svcStatus` module in `script.js`, guarded on `.server-panel`
  so it is a no-op on every other page; the styling is page-local, in `server.html`'s
  inline `<style>`, so `styles.css` is untouched.
  Probes are `HEAD` requests with an 8 s timeout, run once on load and then only on
  demand — there is no polling loop against the home server. Credentials are omitted,
  so a visitor's Cloudflare Access session is never attached to a probe.
  The limits are stated on the page rather than papered over: cross-origin responses
  are opaque to JavaScript, so a reachable service means the edge answered and how
  fast, not that the application behind it is healthy. Only same-origin services report
  a real HTTP status, and there anything under 500 counts as up, since a 404 or a 405
  is still a live host. The markup ships `hidden` and is revealed by the module, so a
  visitor without JavaScript sees the panel exactly as it was.

- **Re-enabled site analytics capture.** `script.js` gains a `telemetry` module that
  posts `/heartbeat` (on load, every 10 s, on tab-hide and on `pagehide`) and
  `/track-click` to the self-hosted collector at `https://hook.peterfarah.com`
  (`serverV3.py`). The payload matches that app's existing handlers, so the server
  needed no changes. Requests are fire-and-forget with `keepalive` and swallow their
  own errors, and the module is guarded to `*.peterfarah.com` so local development
  never writes to the database. It gives up after 3 consecutive failures, so an
  offline collector costs a visitor 3 console errors rather than 6 per minute.

## [1.0.0] — 2026-07-24

Baseline. The existing live portfolio site as deployed at
https://peterfarah.com — commit `2bd6233`, tagged `v1.0.0`. Pages:
`index.html`, `journey.html`, `blog.html`, `fun.html`, `server.html`,
`404.html`, plus the `FUN/AQMgame.html` visualizer; shared `styles.css` /
`script.js`; SEO files (`sitemap.xml`, `robots.txt`, `llms.txt`, `CNAME`).
