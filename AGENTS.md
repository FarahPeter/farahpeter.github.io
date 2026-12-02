# Instructions for AI contributors

Applies to the entire repository. Read this file before editing, then use
`CLAUDE.md`, `docs/PROJECT_CONTEXT.md` and `docs/ARCHITECTURE.md` for context.

## Owner requirement: keep full motion enabled

Peter explicitly requires the animated portfolio experience to remain enabled.
**Never introduce or re-enable a reduced-motion, low-motion or automatic static
mode unless Peter explicitly requests a change to this requirement.** This
applies to every page, shared asset, inline script and stylesheet.

- Do not use `prefers-reduced-motion` (including `no-preference`) to gate
  animations, transitions, smooth scrolling or the Journey engine.
- Do not suppress motion based on save-data, memory, CPU/core count, battery,
  power-saving settings, device classification or inactivity while reading.
- Preserve the Cedar motion: the hero arrival (the name and lede rise, the
  portrait develops), the CoDel trace (draws in, then drifts), photo prints
  developing as they come into view, the career route filling with the reader,
  the diagram drawing its wires, the menu and theme transitions, and Journey's
  pinned scenes, route line, photo reels and packet path.
- Do not add a motion toggle, persist a low-motion setting, or replace the
  experience with a still frame as a generic accessibility/performance cleanup.
- Keep legitimate fallbacks: no JavaScript, missing browser APIs, engine
  failure and print. Hidden tabs and off-screen scenes may pause work provided
  their animations resume when visible.

This requirement supersedes earlier audit recommendations about reduced
motion, idle pauses or low-end devices. Those historical recommendations are
not permission to restore them. Accessibility improvements must preserve this
explicit owner decision.

On 3 December 2026 Peter approved the Cedar redesign, which retired the
network-node canvas, the aurora, the cursor glow and trail, the typing role,
the count-up stats, the glass catch-lights, per-section fade-ups and the
command palette. That was a design decision, not a motion reduction: do not
restore those effects as "motion fixes", and do not remove the Cedar motion
listed above.

## Regression checks

The `Portfolio regression checks` workflow runs `tests/*.test.cjs` on pull
requests and pushes. Its motion coverage exercises OS reduced-motion settings,
save-data, small hardware profiles, inactivity, tab visibility and Journey
initialization. It also scans live source for motion-preference gates.

Run the documented checks when changing animation behavior. Fix failures;
do not weaken, skip or remove motion checks to make a change pass. Only an
explicit new owner request can authorize changing the motion policy.

```sh
npm install --prefix /tmp/portfolio-checks --no-audit --no-fund jsdom@26.1.0 postcss@8.5.6
NODE_PATH=/tmp/portfolio-checks/node_modules node --test tests/*.test.cjs
node --check site.js
```

## Project boundaries

- Plain HTML, CSS and vanilla JavaScript; no runtime dependencies or build step.
- Root pages use `site.css` and `site.js`. `styles.css` and `script.js` are the
  pre-Cedar design, kept unchanged only because `FUN/AQMgame.html` loads them;
  don't link them from root pages and don't restyle the main site through them.
- Preserve keyboard navigation, focus handling, semantic HTML and both themes
  (Day and Evening).
- Ignore `Old/`, `Old2/`, `OLD3/` and `FUN/` except `FUN/AQMgame.html` unless asked.
- Preserve local-only, gitignored telemetry servers; never publish them.
- Prepare changes on a branch and open a PR. The owner decides when to merge;
  merging to `main` deploys the site.
