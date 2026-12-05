# Instructions for AI contributors

Applies to the entire repository. Read this file before editing, then use
`CLAUDE.md`, `docs/PROJECT_CONTEXT.md` and `docs/ARCHITECTURE.md` for context.

## Owner requirement: keep full motion enabled

Peter explicitly requires the animated portfolio experience to remain enabled.
**Never introduce or re-enable a reduced-motion, low-motion or automatic static
mode unless Peter explicitly requests a change to this requirement.** This
applies to every page, shared asset, inline script and stylesheet.

- Do not use `prefers-reduced-motion` (including `no-preference`) to gate
  animations, transitions, smooth scrolling or the queue simulator.
- Do not suppress motion based on save-data, memory, CPU/core count, battery,
  power-saving settings, device classification or inactivity while reading.
- Preserve the Cedar motion: the hero arrival on the home and research pages
  (the title and lede rise, the photo develops), the CoDel trace on both (draws
  in, then drifts), photo prints developing as they come into view, the career
  route filling with the reader, the diagram drawing its wires, the menu and
  theme transitions, and the queue simulator (`FUN/AQMgame.html`), whose queue
  and round-trip charts redraw every frame for every visitor.
- Preserve the selected-work 3D models Peter asked for on 3 December 2026: the
  testbed model (folds up from a plan drawing, sways, streams packets through
  the queue, drops them, and traces and names each discipline) and the NAS
  model (folds up, sways, slides its two drives out, turns over to lift the
  SSD out). Both turn when dragged and animate for every visitor.
- Preserve the two plays in "Beyond the work" Peter asked for on 4 December
  2026: the Barça play (the striped number 10 dribbles past four defenders and
  the keeper and scores while the "Ankara Messi" calls grow louder) and the
  Lebanese basketball play (shots fly on true arcs through the net, each arc
  stays as a fading trace, and Lebanon's score climbs). Both loop for every
  visitor.
- Preserve the AI-crew diagram Peter asked for on 5 December 2026, the fourth
  selected-work case: a brass marker walks six gates from intake to ship, the
  agents at each gate light up (a routine task escalates to Opus, three
  adversaries hand a finding to three blind verifiers who vote two of three,
  the lead's stamp comes down), each gate is ticked in the STATUS.md ledger,
  and every round tags the next version. It loops for every visitor.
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

Later that day Peter asked for the Journey page to be removed and for every
`FUN/` tool except the queue simulator to leave the repository; Journey's
photos moved to the home page. Removing pages at his request is not a motion
reduction, and it does not license removing any of the motion listed above.

## Regression checks

The `Portfolio regression checks` workflow runs `tests/*.test.cjs` on pull
requests and pushes. Its motion coverage exercises OS reduced-motion settings,
save-data, small hardware profiles, inactivity, tab visibility, the queue
simulator's frame loop, the selected-work models, the two plays and the AI
crew. It also scans live source for motion-preference gates,
and checks that every local link and asset on a published page resolves.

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
- Every published page uses `site.css` and `site.js`, the queue simulator
  included. The pre-Cedar `styles.css`, `script.js` and the Inter, Space Grotesk
  and JetBrains Mono fonts are no longer in the repository: they stay on Peter's
  machine, gitignored, for the local-only `FUN/` tools. Don't re-add or link them.
- Preserve keyboard navigation, focus handling, semantic HTML and both themes
  (Day and Evening).
- Ignore `Old/`, `Old2/`, `OLD3/` and the local-only `FUN/` tools (all of `FUN/`
  except `FUN/AQMgame.html`) unless asked.
- Preserve local-only, gitignored files (the telemetry servers, the other `FUN/`
  tools and the legacy files they load); never publish them.
- Prepare changes on a branch and open a PR. The owner decides when to merge;
  merging to `main` deploys the site.
