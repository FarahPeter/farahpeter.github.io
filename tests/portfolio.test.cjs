'use strict';

// DOM regressions for the Cedar redesign (December 2026). These checks do not
// replace visual or assistive-technology QA. Setup and run command: AGENTS.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const postcss = require('postcss');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
// Every published page: the root pages plus the queue simulator, the one tool
// in FUN/ that is still tracked (the others are local-only, see .gitignore).
const pages = [...fs.readdirSync(root).filter(file => file.endsWith('.html')), 'FUN/AQMgame.html'];
const flush = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };

function setup(file = 'index.html', options = {}) {
  const dom = new JSDOM(read(file), { url: `https://portfolio.test/${file}`, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document, observers = [], frames = [], media = new Map();
  w.matchMedia = query => {
    if (!media.has(query)) media.set(query, {
      matches: query.includes('prefers-reduced-motion') ? !!options.reduceMotion
        : query.includes('prefers-color-scheme: dark') ? !!options.darkOS
        : query.includes('pointer: fine') && !!options.finePointer,
      addEventListener(type, listener) { this.listener = listener; }
    });
    return media.get(query);
  };
  Object.defineProperty(w.HTMLElement.prototype, 'inert', {
    get() { return this.hasAttribute('inert'); },
    set(value) { this.toggleAttribute('inert', !!value); }
  });
  Object.defineProperties(w.navigator, {
    connection: { value: { saveData: !!options.saveData } },
    deviceMemory: { value: options.deviceMemory ?? 8 },
    hardwareConcurrency: { value: options.cores ?? 8 }
  });
  if (options.clipboard) Object.defineProperty(w.navigator, 'clipboard', { value: options.clipboard });
  if (options.fetch) w.fetch = options.fetch;
  w.HTMLElement.prototype.scrollIntoView = function (opts) { this.dataset.scrolled = 'true'; this.scrollOptions = opts; };
  w.scrollTo = opts => { w.lastScroll = opts; };
  w.requestAnimationFrame = callback => { frames.push(callback); return frames.length; };
  w.cancelAnimationFrame = () => {};
  w.IntersectionObserver = class {
    constructor(callback, config) {
      if (options.ioThrows) throw new Error('no observer here');
      this.callback = callback; this.config = config; this.targets = []; observers.push(this);
    }
    observe(target) { this.targets.push(target); }
    unobserve() {}
    disconnect() {}
  };
  const clock = { now: 0 };
  if (options.clock) {
    const timers = new Map();
    let nextId = 0;
    w.performance.now = () => clock.now;
    w.setTimeout = (callback, delay = 0) => {
      const id = ++nextId;
      timers.set(id, { at: clock.now + delay, callback });
      return id;
    };
    w.clearTimeout = id => timers.delete(id);
    clock.advance = ms => {
      const end = clock.now + ms;
      let next;
      while ((next = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0])) {
        timers.delete(next[0]);
        clock.now = next[1].at;
        next[1].callback();
      }
      clock.now = end;
    };
  }
  const runFrame = () => frames.splice(0).forEach(callback => callback(clock.now));
  const setVisible = visible => {
    Object.defineProperty(d, 'hidden', { configurable: true, value: !visible });
    Object.defineProperty(d, 'visibilityState', { configurable: true, value: visible ? 'visible' : 'hidden' });
    d.dispatchEvent(new w.Event('visibilitychange'));
  };
  if (options.hidden) setVisible(false);
  if (options.theme) w.localStorage.setItem('pf-theme', options.theme);
  d.querySelectorAll('head script:not([type])').forEach(script => w.eval(script.textContent));
  if (options.load !== false) w.eval(read('site.js'));
  const key = (element, name, extra = {}) => {
    const event = new w.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...extra });
    element.dispatchEvent(event);
    return event;
  };
  const observerFor = predicate => observers.find(io => io.targets.some(predicate));
  return { dom, w, d, key, observers, observerFor, frames, media, clock, runFrame, setVisible };
}

/* ------------------------------------------------------------ every page --- */
for (const file of pages) {
  test(`${file}: shared script initializes, Cedar assets load, nav stays tidy`, t => {
    const { dom, d } = setup(file);
    t.after(() => dom.window.close());
    assert.ok(d.querySelector('link[rel="stylesheet"][href$="site.css"]'), 'Cedar stylesheet');
    assert.ok(d.querySelector('script[src$="site.js"]'), 'Cedar script');
    assert.equal(d.querySelector('link[href$="styles.css"], script[src$="script.js"], link[href*="fonts.googleapis"]'), null,
      'no page loads the pre-Cedar files or third-party fonts');
    assert.equal(d.querySelector('a[href$="journey.html"], a[href$="fun.html"]'), null, 'nothing links the retired Journey and Hub pages');
    for (const where of ['.site-nav', '#menu-sheet', '.footer-links']) {
      assert.ok(d.querySelector(`${where} a[href$="AQMgame.html"]`), `the queue simulator is linked from ${where}`);
    }
    const ids = [...d.querySelectorAll('[id]')].map(el => el.id);
    assert.equal(new Set(ids).size, ids.length, 'no duplicate IDs');
    for (const list of d.querySelectorAll('.nav-links')) {
      for (const item of list.children) {
        assert.equal(item.tagName, 'LI');
        assert.equal(item.querySelectorAll('a').length, 1, 'one destination per navbar item');
      }
    }
    assert.equal(d.getElementById('menu-sheet').inert, true, 'the closed menu is out of the tab order');
    assert.equal(d.getElementById('menu-btn').getAttribute('aria-expanded'), 'false');
    for (const button of d.querySelectorAll('.theme-switch button[data-theme-value="light"]')) {
      assert.equal(button.getAttribute('aria-pressed'), 'true', 'Day is shown as selected by default');
    }
    assert.equal(d.querySelector('#cmd-palette, #net-canvas, #mouse-trail, #cursor-dot, #bg-aurora, #back-to-top'), null,
      'retired effects stay retired');
    assert.match(d.querySelector('.foot-note').textContent.trim(), /^© \d{4} Peter Farah$/, 'the footer note is the copyright line alone');
  });
}

/* -------------------------------------------------------------- home --- */
test('homepage order, evidence and assets work without the shared script', t => {
  const { dom, d } = setup('index.html', { load: false });
  t.after(() => dom.window.close());
  assert.deepEqual([...d.querySelectorAll('main > section')].map(el => el.id),
    ['projects', 'experience', 'skills', 'certificates', 'beyond-the-work', 'contact']);
  assert.ok(d.getElementById('about'), 'the hero keeps the old #about anchor');
  assert.equal(d.querySelector('.hero .btn-primary').getAttribute('href'), '#projects');
  assert.equal(d.querySelectorAll('.case').length, 4);
  const hops = [...d.querySelectorAll('.route .hop')];
  assert.equal(hops.length, 7);
  assert.equal(d.querySelectorAll('.route .hop.now').length, 1, 'exactly one current stop');
  assert.equal(hops[0].classList.contains('now'), true, 'the route opens with the current role');
  assert.equal(d.querySelector('.route').hasAttribute('reversed'), true, 'and counts down');
  assert.deepEqual(hops.map(h => h.querySelector('.hop-n').textContent), ['7', '6', '5', '4', '3', '2', '1'],
    'each stop keeps the number of when it happened');
  const starts = hops.map(h => Date.parse('1 ' + h.querySelector('.hop-dates b').textContent.split(' – ')[0]));
  assert.ok(starts.every((s, i) => !Number.isNaN(s) && (i === 0 || s <= starts[i - 1])), 'the latest stop comes first');
  assert.equal(d.querySelector('.typing-effect, .hero-stat-number'), null, 'no typing role or count-up stats');
  assert.equal(d.querySelector('.trace-draw').getAttribute('pathLength'), '1');
  assert.equal(d.querySelectorAll('.trace-run svg').length, 2, 'two identical tiles make the seamless loop');
  assert.equal(d.querySelector('.armed'), null, 'nothing waits on a script that did not run');
  for (const img of d.querySelectorAll('main img')) {
    const src = img.getAttribute('src');
    assert.ok(fs.existsSync(path.join(root, src)), `${src} exists`);
    assert.ok(Number(img.getAttribute('width')) > 0 && Number(img.getAttribute('height')) > 0, `${src} reserves its space`);
    assert.ok(img.hasAttribute('alt'), `${src} has alt text`);
  }
  for (const img of d.querySelectorAll('.case img, .strip img, .pastime img')) assert.equal(img.getAttribute('loading'), 'lazy');
  assert.equal(d.querySelector('.m3d.live'), null, 'without the script the work section shows its pictures');
  assert.equal(d.querySelectorAll('.m3d .m3d-fallback img').length, 2, 'both models keep a fallback picture');
  const network = d.querySelector('.case .diagram');
  assert.ok(network, 'the NAS network keeps its drawn diagram');
  assert.equal(network.querySelectorAll('.dg-tunnel').length, 2, 'one tunnel line for each ISP');
  assert.doesNotMatch(d.getElementById('projects').textContent, /Ubuntu/, 'the Ubuntu machine has left the work');
  assert.doesNotMatch(read('index.html'), /GTA|Gemini|YouTube Shorts/, 'the Shorts generator is told on the Homelab page only');

  // The plays (Barça and basketball in Beyond the work, the AI crew in
  // Selected work): without the script each shows its finished drawing
  assert.equal(d.querySelectorAll('#beyond-the-work .play[data-play]').length, 2);
  assert.equal(d.querySelector('.play.live'), null);
  for (const svg of d.querySelectorAll('.play svg')) {
    assert.equal(svg.getAttribute('role'), 'img', 'each play is one picture');
    const title = d.getElementById(svg.getAttribute('aria-labelledby'));
    assert.ok(title && title.textContent.trim().length > 40, 'and says what it shows');
  }
  assert.equal(d.querySelectorAll('.fb-call').length, 5, 'all five calls are written out');
  assert.equal(d.querySelectorAll('.fb-def.beaten').length, 4, 'all four defenders are beaten');
  assert.ok(d.querySelector('.fb-gk.beaten'), 'and so is the keeper');
  assert.notEqual(d.querySelector('.fb-route').getAttribute('d'), '', 'the run is drawn');
  assert.ok(Number(d.querySelector('.hp-pts').textContent) > 0, 'Lebanon has points on the board');
  assert.notEqual(d.querySelector('.hp-now').getAttribute('d'), '', 'the last shot is traced');
  assert.ok(d.querySelector('#beyond-the-work .strip .print img'), 'the travel prints keep their strip');
  const crew = d.querySelector('.case .play[data-play="crew"]');
  assert.ok(crew, 'the AI crew is drawn in the selected work');
  const drawn = sel => [...crew.querySelectorAll(sel)].filter(n => n.getAttribute('opacity') !== '0').length;
  assert.equal(crew.querySelectorAll('.cw-gate.done').length, 6, 'a finished round has passed all six gates');
  assert.equal(drawn('.cw-tick'), 6, 'and ticked each one in the ledger');
  assert.equal(drawn('.cw-yes'), 2, 'two verifiers reproduce the finding');
  assert.equal(drawn('.cw-no'), 1, 'one does not');
  assert.match(crew.querySelector('.cw-tag text').textContent, /^v\d+\.\d+\.\d+$/, 'the round ends in a tagged release');
  assert.equal(drawn('.cw-msg') + drawn('.cw-token'), 0, 'and nothing is left in flight');
});

/* ------------------------------------------------------------- theme --- */
test('theme follows the system until a choice is saved, then the choice wins', t => {
  const dark = setup('index.html', { darkOS: true });
  t.after(() => dark.dom.window.close());
  assert.equal(dark.d.documentElement.getAttribute('data-theme'), 'dark');
  assert.equal(dark.d.querySelector('.site-nav [data-theme-value="dark"]').getAttribute('aria-pressed'), 'true');

  const saved = setup('index.html', { darkOS: true, theme: 'light' });
  t.after(() => saved.dom.window.close());
  assert.equal(saved.d.documentElement.getAttribute('data-theme'), 'light');
});

test('Day and Evening buttons switch, persist and stay in sync', t => {
  const { dom, w, d } = setup('blog.html');
  t.after(() => dom.window.close());
  d.querySelector('.site-nav [data-theme-value="dark"]').click();
  assert.equal(d.documentElement.getAttribute('data-theme'), 'dark');
  assert.equal(w.localStorage.getItem('pf-theme'), 'dark');
  for (const b of d.querySelectorAll('.theme-switch [data-theme-value="dark"]')) assert.equal(b.getAttribute('aria-pressed'), 'true');
  d.querySelector('#menu-sheet [data-theme-value="light"]').click();
  assert.equal(d.documentElement.getAttribute('data-theme'), 'light');
  for (const b of d.querySelectorAll('.theme-switch [data-theme-value="light"]')) assert.equal(b.getAttribute('aria-pressed'), 'true');
});

/* -------------------------------------------------------------- menu --- */
test('menu traps focus, restores the page and keeps pre-existing state', t => {
  const { dom, d, key } = setup();
  t.after(() => dom.window.close());
  const footer = d.querySelector('footer');
  footer.inert = true;
  d.body.style.overflow = 'clip';
  const btn = d.getElementById('menu-btn');
  btn.focus(); btn.click();
  const sheet = d.getElementById('menu-sheet'), close = d.getElementById('menu-close');
  assert.equal(sheet.classList.contains('open'), true);
  assert.equal(btn.getAttribute('aria-expanded'), 'true');
  assert.equal(d.activeElement, close);
  assert.equal(d.querySelector('main').inert, true);
  const controls = [...sheet.querySelectorAll('a[href], button:not([disabled])')];
  const first = controls[0], last = controls[controls.length - 1];
  first.focus();
  key(first, 'Tab', { shiftKey: true });
  assert.equal(d.activeElement, last, 'Shift+Tab on the first control wraps to the last');
  key(last, 'Tab');
  assert.equal(d.activeElement, first, 'Tab on the last control wraps to the first');
  key(d.activeElement, 'Escape');
  assert.equal(sheet.classList.contains('open'), false);
  assert.equal(sheet.inert, true);
  assert.equal(d.activeElement, btn);
  assert.equal(footer.inert, true, 'pre-existing inert state survives');
  assert.equal(d.querySelector('main').inert, false);
  assert.equal(d.body.style.overflow, 'clip');
});

test('menu section links navigate in place and desktop width releases the page', t => {
  const { dom, w, d, media } = setup();
  t.after(() => dom.window.close());
  d.getElementById('menu-btn').click();
  d.querySelector('#menu-sheet a[href="index.html#projects"]').click();
  assert.equal(w.location.hash, '#projects');
  assert.equal(d.activeElement.id, 'projects');
  assert.equal(d.getElementById('projects').scrollOptions.behavior, 'smooth');
  assert.equal(d.querySelector('main').inert, false);
  d.getElementById('menu-btn').click();
  media.get('(min-width: 901px)').listener({ matches: true });
  assert.equal(d.querySelector('main').inert, false);
  assert.equal(d.body.style.overflow, '');
  assert.equal(d.activeElement, d.querySelector('.site-nav .wordmark'));
});

/* ------------------------------------------------------- copy email --- */
test('copy address confirms, announces and resets', async t => {
  const copied = [];
  const { dom, d, clock } = setup('index.html', { clock: true, clipboard: { writeText: async text => { copied.push(text); } } });
  t.after(() => dom.window.close());
  const btn = d.getElementById('copy-email');
  btn.click();
  await flush();
  assert.deepEqual(copied, ['peter@peterfarah.com']);
  assert.equal(btn.textContent, 'Address copied');
  assert.equal(d.getElementById('copy-status').textContent, 'Email address copied');
  clock.advance(2500);
  assert.equal(btn.textContent, 'Copy address');
  assert.equal(d.getElementById('copy-status').textContent, '');
});

/* -------------------------------------------------------- full motion --- */
// The owner requires the full animated experience even when these settings
// would otherwise select a static mode. Exercise observable behaviour, not flags.
for (const [label, options] of [
  ['OS reduced motion', { reduceMotion: true }],
  ['save-data', { saveData: true }],
  ['2 GB device', { deviceMemory: 2 }],
  ['2 CPU cores', { cores: 2 }],
  ['all settings combined', { reduceMotion: true, saveData: true, deviceMemory: 1, cores: 1 }]
]) {
  test(`full motion survives ${label} and 60 seconds without input`, t => {
    const { dom, d, observerFor, clock, runFrame } = setup('index.html', { ...options, finePointer: true, clock: true });
    t.after(() => dom.window.close());
    const html = d.documentElement;

    // the hero arrival and the CoDel trace are CSS keyed on html.js; nothing removes them
    assert.equal(html.classList.contains('js'), true);
    assert.ok(d.querySelector('.trace-run .trace-draw'));

    // photo prints develop when seen
    const print = d.querySelector('.print[data-develop]');
    const prints = observerFor(target => target === print);
    assert.ok(prints, 'prints keep their develop observer');
    assert.equal(print.classList.contains('armed'), true);
    prints.callback([{ target: print, isIntersecting: true }]);
    assert.equal(print.classList.contains('developed'), true);

    // the diagram draws its wires when seen
    const diagram = d.querySelector('.diagram');
    const draw = observerFor(target => target === diagram);
    assert.ok(draw, 'the diagram keeps its draw observer');
    draw.callback([{ target: diagram, isIntersecting: true }]);
    assert.equal(diagram.classList.contains('drawn'), true);

    // the career route fills with the reader
    const list = d.querySelector('.route');
    const route = observerFor(target => target === list);
    assert.ok(route, 'the route keeps its scroll link');
    route.callback([{ target: list, isIntersecting: true }]);
    runFrame();
    assert.notEqual(list.style.getPropertyValue('--route-progress'), '', 'route progress is drawn');
    assert.ok(list.querySelectorAll('.hop.lit').length > 0, 'stops light as the rail passes');

    clock.advance(60000); runFrame();
    for (const cls of ['bg-idle', 'bg-static', 'bg-hidden']) assert.equal(html.classList.contains(cls), false, cls);
    assert.ok(d.querySelector('.trace-run .trace-draw'), 'reading without input never removes the trace');
  });
}

test('decorative loops pause only in hidden tabs and resume when shown', t => {
  const { dom, d, setVisible } = setup('index.html', { hidden: true, clock: true });
  t.after(() => dom.window.close());
  const html = d.documentElement;
  assert.equal(html.classList.contains('bg-hidden'), true);
  setVisible(true);
  assert.equal(html.classList.contains('bg-hidden'), false);
  setVisible(false);
  assert.equal(html.classList.contains('bg-hidden'), true);
  setVisible(true);
  assert.equal(html.classList.contains('bg-hidden'), false);
});

/* ---------------------------------------------------------- 3D models --- */
// Selected work: the testbed and the NAS are CSS 3D models. Like everything
// else they animate for every visitor; only a hidden tab pauses them.
test('the selected-work models build, fold up, animate, name the queue and open the NAS', t => {
  const { dom, w, d, observerFor, clock, runFrame, frames, setVisible } = setup('index.html', { clock: true, reduceMotion: true, saveData: true, cores: 1 });
  t.after(() => dom.window.close());
  const queue = d.querySelector('.m3d[data-model="queue"]'), nas = d.querySelector('.m3d[data-model="nas"]');
  for (const fig of [queue, nas]) {
    assert.equal(fig.classList.contains('live'), true, 'the model replaced its fallback picture');
    assert.ok(fig.querySelector('.m3d-world .m3d-face'), 'faces were built');
  }
  const play = (ms, step = 25) => { for (let i = 0; i < ms / step; i++) { clock.advance(step); runFrame(); } };

  // the testbed folds up from a flat drawing when seen, then keeps running
  const stage = queue.querySelector('.m3d-stage'), world = stage.querySelector('.m3d-world');
  const seen = observerFor(target => target === stage);
  assert.ok(seen, 'the testbed waits for the reader');
  const flat = world.style.transform;
  assert.match(flat, /rotateX\(-88/, 'it starts as a plan drawing');
  seen.callback([{ target: stage, isIntersecting: true, intersectionRatio: 1 }]);
  play(6000);
  assert.notEqual(world.style.transform, flat, 'it folded up into 3D');
  assert.ok([...queue.querySelectorAll('.m-pkt')].filter(p => !p.hidden).length > 4, 'packets are in flight');
  assert.ok(queue.querySelector('.ms-now').getAttribute('d').split('L').length > 50, 'the round-trip time is traced');
  assert.equal(queue.querySelector('.ms-verdict .ms-v').textContent, '?', 'the discipline starts hidden');
  play(1000);
  assert.equal(queue.querySelector('.ms-verdict .ms-v').textContent, 'FIFO', 'the trace gives the discipline away');
  queue.querySelector('.m3d-swap').click();
  assert.equal(queue.querySelector('.ms-verdict .ms-v').textContent, '?', 'a new discipline starts hidden again');
  assert.equal(queue.querySelectorAll('.ms-old').length, 1, 'the last run stays on the sheet for comparison');
  play(7000);
  assert.equal(queue.querySelector('.ms-verdict .ms-v').textContent, 'RED');

  // a hidden tab pauses the model; showing the tab resumes it
  setVisible(false);
  runFrame();
  assert.equal(frames.length, 0, 'no frames while the tab is hidden');
  setVisible(true);
  assert.equal(frames.length, 1, 'the model resumes when the tab is shown');

  // the NAS: the switch, then the model itself, open it in steps
  const body = nas.querySelector('.nas'), flags = ['out', 'fan', 'lift', 'turn', 'open', 'ssd'];
  const raised = () => flags.filter(f => body.classList.contains(f));
  const drives = nas.querySelector('[data-nas="drives"]');
  drives.click();
  assert.equal(drives.getAttribute('aria-pressed'), 'true');
  assert.equal(nas.querySelectorAll('[data-nas][aria-pressed="true"]').length, 1, 'one view at a time');
  assert.match(nas.querySelector('.m3d-note').textContent, /two 18 TB Exos drives/);
  assert.deepEqual(raised(), ['out'], 'the drives slide out first');
  clock.advance(2000);
  assert.deepEqual(raised(), ['out', 'fan'], 'then turn to show their labels');
  nas.querySelector('[data-nas="ssd"]').click();
  clock.advance(300);
  assert.deepEqual(raised(), ['out'], 'the drives turn back, then slide in, before it turns over');
  clock.advance(6000);
  assert.deepEqual(raised(), ['lift', 'turn', 'open', 'ssd'], 'it turns over and lifts the SSD out of its slot');
  assert.match(nas.querySelector('.m3d-note').textContent, /2 TB SSD/);
  const nasStage = nas.querySelector('.m3d-stage');
  nasStage.dispatchEvent(new w.Event('pointerdown'));
  nasStage.dispatchEvent(new w.Event('pointerup'));
  assert.equal(nas.getAttribute('data-state'), 'closed', 'clicking the model moves to the next view');
  clock.advance(6000);
  assert.deepEqual(raised(), [], 'and it closes back up');
});

/* -------------------------------------------------------------- plays --- */
// Beyond the work: the Barça and basketball plays run on a loop for every
// visitor. Off screen or in a hidden tab they wait, then carry on.
test('the Barça and basketball plays run, score, start over and wait off screen', t => {
  const { dom, d, observerFor, clock, runFrame, frames, setVisible } = setup('index.html', { clock: true, reduceMotion: true, saveData: true, cores: 1 });
  t.after(() => dom.window.close());
  const messi = d.querySelector('.play[data-play="messi"]'), hoops = d.querySelector('.play[data-play="hoops"]');
  for (const fig of [messi, hoops]) assert.equal(fig.classList.contains('live'), true, 'the play took over its drawing');
  const play = (ms, step = 25) => { for (let i = 0; i < ms / step; i++) { clock.advance(step); runFrame(); } };
  const said = () => [...messi.querySelectorAll('.fb-call')].filter(c => Number(c.getAttribute('opacity')) > 0.5).length;
  const beaten = () => messi.querySelectorAll('.fb-def.beaten').length;

  // Barça kicks off from nothing: no run drawn, no calls, nobody beaten
  const run = messi.querySelector('.fb-route');
  assert.equal(run.getAttribute('d'), '');
  assert.equal(said(), 0);
  assert.equal(beaten(), 0);
  const pitch = observerFor(target => target === messi);
  assert.ok(pitch, 'the play waits for the reader');
  pitch.callback([{ target: messi, isIntersecting: true }]);
  play(3000);
  assert.notEqual(run.getAttribute('d'), '', 'the run is drawn as he goes');
  assert.ok(beaten() >= 1 && beaten() < 4, 'defenders fall one at a time');
  assert.ok(said() >= 1, 'and the commentary starts');
  assert.equal(messi.classList.contains('scored'), false);
  play(4000);
  assert.equal(beaten(), 4);
  assert.equal(messi.querySelector('.fb-gk').classList.contains('beaten'), true, 'the keeper dives the wrong way');
  assert.equal(messi.classList.contains('scored'), true, 'and it goes in');
  assert.equal(said(), 5, 'the goal gets the loudest call');
  play(3000);
  assert.equal(messi.classList.contains('scored'), false, 'the play starts over');
  assert.equal(said(), 0);

  // the hoop: dribble, shoot, swish, and Lebanon's score climbs
  const board = hoops.querySelector('.hp-pts'), flight = hoops.querySelector('.hp-now');
  assert.equal(board.textContent, '0', 'the board starts at zero');
  assert.equal(flight.getAttribute('d'), '', 'and the sheet starts clean');
  const court = observerFor(target => target === hoops);
  assert.ok(court, 'the hoop waits for the reader');
  court.callback([{ target: hoops, isIntersecting: true }]);
  play(3000);
  assert.equal(board.textContent, '3', 'a three from beyond the arc');
  assert.match(flight.getAttribute('d'), /^M[\d. ]+Q[\d. -]+$/, 'its flight is one parabola');
  play(9000);
  assert.ok(Number(board.textContent) > 3, 'the score keeps climbing');
  for (const ghost of ['o1', 'o2']) assert.notEqual(hoops.querySelector(`.hp-old.${ghost}`).getAttribute('d'), '', 'earlier shots stay as traces');

  // a hidden tab pauses both plays; showing it resumes them
  setVisible(false);
  runFrame();
  assert.equal(frames.length, 0, 'no frames while the tab is hidden');
  setVisible(true);
  assert.equal(frames.length, 2, 'both plays resume when the tab is shown');

  // off screen a play waits where it was, and carries on when seen again
  pitch.callback([{ target: messi, isIntersecting: false }]);
  runFrame();
  const ten = messi.querySelector('.fb-ten'), where = ten.getAttribute('transform');
  play(2000);
  assert.equal(ten.getAttribute('transform'), where, 'off screen the play waits');
  pitch.callback([{ target: messi, isIntersecting: true }]);
  play(2000);
  assert.notEqual(ten.getAttribute('transform'), where, 'and carries on when seen');
});

/* --------------------------------------------------------------- crew --- */
// Selected work: the agentic AI setup as a ledger of six gates, asked for by
// the owner on 5 December 2026. Like the plays it loops for every visitor;
// off screen or in a hidden tab it waits, then carries on.
test('the AI crew walks its gates, confirms a bug two of three, ships and starts the next round', t => {
  const { dom, d, observerFor, clock, runFrame, frames, setVisible } = setup('index.html', { clock: true, reduceMotion: true, saveData: true, cores: 1 });
  t.after(() => dom.window.close());
  const crew = d.querySelector('.play[data-play="crew"]');
  assert.equal(crew.classList.contains('live'), true, 'the drawing came alive');
  const play = (ms, step = 25) => { for (let i = 0; i < ms / step; i++) { clock.advance(step); runFrame(); } };
  const shown = sel => [...crew.querySelectorAll(sel)].filter(n => Number(n.getAttribute('opacity')) > 0.5).length;
  const passed = () => crew.querySelectorAll('.cw-gate.done').length;
  const tag = crew.querySelector('.cw-tag');

  // a round starts clean: no gate passed, nothing in the ledger, no release
  assert.equal(passed(), 0);
  assert.equal(shown('.cw-tick'), 0);
  assert.equal(crew.querySelector('.cw-fill').getAttribute('stroke-dashoffset'), '1.0000', 'the rail starts empty');
  assert.equal(Number(tag.getAttribute('opacity')), 0);
  const seen = observerFor(target => target === crew);
  assert.ok(seen, 'the crew waits for the reader');
  seen.callback([{ target: crew, isIntersecting: true }]);
  play(2600);
  assert.ok(crew.querySelectorAll('.cw-agent[data-a="draft"].on').length > 0, 'the drafters work the plan gate');
  play(1700);
  assert.equal(passed(), 2, 'intake and plan are passed');
  assert.equal(shown('.cw-tick'), 2, 'and written into the ledger');
  assert.notEqual(crew.querySelector('.cw-fill').getAttribute('stroke-dashoffset'), '1.0000', 'the rail fills behind the marker');
  play(5700);
  assert.equal(shown('.cw-yes'), 2, 'two blind verifiers reproduce the finding');
  assert.equal(shown('.cw-no'), 1, 'one cannot');
  assert.equal(shown('.cw-verdict'), 1, 'so it is confirmed');
  play(5600);
  assert.equal(passed(), 6, 'review and ship are passed too');
  assert.equal(shown('.cw-tick'), 6);
  assert.equal(shown('.cw-stamp'), 1, 'the lead stamped the ship');
  assert.equal(Number(tag.getAttribute('opacity')), 1);
  assert.equal(tag.textContent.trim(), 'v1.0.0', 'the round shipped a release');
  play(3000);
  assert.equal(passed(), 0, 'the next round starts over');
  assert.equal(shown('.cw-tick'), 0);
  assert.equal(tag.textContent.trim(), 'v1.1.0', 'and will ship the next version');

  // a hidden tab pauses it; showing the tab resumes it
  setVisible(false);
  runFrame();
  assert.equal(frames.length, 0, 'no frames while the tab is hidden');
  setVisible(true);
  assert.equal(frames.length, 1, 'the crew resumes when the tab is shown');

  // off screen it waits where it was, and carries on when seen again
  seen.callback([{ target: crew, isIntersecting: false }]);
  runFrame();
  const marker = crew.querySelector('.cw-token'), where = marker.getAttribute('transform');
  play(2000);
  assert.equal(marker.getAttribute('transform'), where, 'off screen the crew waits');
  seen.callback([{ target: crew, isIntersecting: true }]);
  play(2000);
  assert.notEqual(marker.getAttribute('transform'), where, 'and carries on when seen');
});

/* ------------------------------------------------------------ research --- */
test('research write-ups are fully readable and the reading map follows them', t => {
  const { dom, d, observerFor } = setup('blog.html');
  t.after(() => dom.window.close());
  for (const id of ['aqm-research', 'home-nas']) {
    const post = d.getElementById(id);
    assert.ok(post, id);
    assert.equal(post.closest('[inert]'), null, `${id} is never collapsed away`);
  }
  assert.equal(d.querySelectorAll('article.post').length, 2, 'two write-ups');
  assert.equal(d.getElementById('home-server'), null, 'the Ubuntu write-up is retired');
  assert.doesNotMatch(read('blog.html'), /GTA|Gemini|YouTube Shorts/, 'the Shorts generator stays off Research');
  assert.equal(d.querySelector('.cover-toggle'), null);
  for (const a of d.querySelectorAll('.toc a[href^="#"]')) {
    assert.ok(d.getElementById(a.getAttribute('href').slice(1)), `${a.getAttribute('href')} exists`);
  }
  const title = d.querySelector('#home-nas h2');
  const map = observerFor(target => target === title);
  assert.ok(map, 'articles are tracked by their titles');
  map.callback([{ target: title, isIntersecting: true }]);
  assert.equal(d.querySelector('.toc a[href="#home-nas"]').getAttribute('aria-current'), 'location');
});

test('research opens like the home page: hero, index card and the CoDel trace', t => {
  const { dom, d } = setup('blog.html', { load: false });
  t.after(() => dom.window.close());
  assert.equal(d.querySelector('.hero h1').textContent.trim(), 'Research');
  assert.equal(d.querySelectorAll('h1').length, 1);
  assert.ok(d.querySelector('.hero .print img'), 'a photo print');
  assert.ok(d.querySelector('.hero .now-card h2'), 'with an index card');
  assert.equal(d.querySelector('.trace-draw').getAttribute('pathLength'), '1');
  assert.equal(d.querySelectorAll('.trace-run svg').length, 2, 'two identical tiles make the seamless loop');
  assert.equal(d.querySelector('.hero .btn-primary').getAttribute('href'), '#aqm-research');
});

/* ----------------------------------------------------------- simulator --- */
test('the queue simulator runs every frame and its controls work', t => {
  // OS reduced motion and save-data on: the simulation must animate anyway.
  const { dom, w, d, runFrame } = setup('FUN/AQMgame.html', { reduceMotion: true, saveData: true });
  t.after(() => dom.window.close());
  assert.ok(d.querySelector('link[rel="stylesheet"][href="../site.css"]'));
  assert.ok(d.querySelector('script[src="../site.js"]'));

  // jsdom has no canvas: hand the charts a 2D context that accepts any call
  const calls = [];
  const ctx = new Proxy({}, {
    get: (store, key) => (key in store ? store[key] : (...args) => { calls.push(key); }),
    set: (store, key, value) => { store[key] = value; return true; }
  });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  d.querySelectorAll('body script:not([src])').forEach(script => w.eval(script.textContent));

  const text = id => d.getElementById(id).textContent;
  assert.equal(text('info-title'), 'FIFO (Tail-Drop)');
  for (let i = 0; i < 400; i++) runFrame(); // 400 frames x 15 ms = 6 s simulated
  assert.ok(Number(text('sv-queue')) > 0, 'the queue builds at 102% load');
  assert.match(text('queue-meta'), /^\d+ of 100 packets, \d+%$/);
  assert.ok(calls.includes('stroke') && calls.includes('fillRect'), 'both charts draw');

  const codel = d.querySelector('.aqm-tab[data-aqm="CoDel"]');
  codel.click();
  assert.equal(codel.getAttribute('aria-pressed'), 'true');
  assert.equal(d.querySelectorAll('.aqm-tab[aria-pressed="true"]').length, 1, 'one algorithm at a time');
  assert.equal(text('info-title'), 'CoDel (Controlled Delay)');
  assert.ok(d.querySelectorAll('#info-params tr').length > 0);

  const pause = d.getElementById('btn-pause');
  runFrame();
  pause.click();
  assert.equal(pause.textContent, 'Resume');
  const frozen = text('rtt-meta');
  for (let i = 0; i < 60; i++) runFrame();
  assert.equal(text('rtt-meta'), frozen, 'paused, the clock stops');
  pause.click();
  assert.equal(pause.textContent, 'Pause');

  const slider = d.getElementById('traffic-slider');
  slider.value = '80';
  slider.dispatchEvent(new w.Event('input'));
  assert.equal(text('traffic-val'), '80%');
  assert.equal(d.getElementById('btn-burst').disabled, true, 'burst stays locked');
});

/* --------------------------------------------------------------- links --- */
test('every local link, image, script and stylesheet resolves to a file', () => {
  for (const file of pages) {
    const d = new JSDOM(read(file)).window.document;
    for (const el of d.querySelectorAll('a[href], link[href], img[src], img[srcset], source[srcset], script[src]')) {
      const urls = el.hasAttribute('srcset')
        ? el.getAttribute('srcset').split(',').map(part => part.trim().split(/\s+/)[0])
        : [el.getAttribute('href') || el.getAttribute('src')];
      if (el.hasAttribute('src') && el.hasAttribute('srcset')) urls.push(el.getAttribute('src'));
      for (const url of urls) {
        if (!url || /^(?:[a-z]+:|#|\/\/)/i.test(url)) continue;
        const clean = decodeURI(url.split('#')[0].split('?')[0]);
        if (!clean) continue;
        const target = clean.startsWith('/') ? path.join(root, clean) : path.join(root, path.dirname(file), clean);
        const resolved = clean.endsWith('/') ? path.join(target, 'index.html') : target;
        assert.ok(fs.existsSync(resolved), `${file} links ${url}, which does not exist`);
      }
    }
  }
});

/* ------------------------------------------------------------- homelab --- */
test('homelab probe runs once from the browser and reports plainly', async t => {
  const calls = [];
  const fetch = (url, init) => { calls.push([url, init]); return Promise.resolve({ status: 200 }); };
  const { dom, w, d, clock } = setup('server.html', { clock: true, fetch });
  t.after(() => dom.window.close());
  w.dispatchEvent(new w.Event('load'));
  clock.advance(10);
  await flush(10);
  const rows = d.querySelectorAll('.svc-row');
  assert.equal(calls.length, rows.length, 'one request per listed service');
  assert.match(d.querySelector('.probe-note').textContent, /GTA 6 YouTube Shorts generator/, 'the Shorts generator is named here, with no row to check');
  for (const [, init] of calls) {
    assert.equal(init.method, 'HEAD');
    assert.equal(init.credentials, 'omit');
  }
  assert.equal(d.getElementById('svc-probe').hidden, false);
  for (const stat of d.querySelectorAll('.svc-stat')) {
    assert.equal(stat.hidden, false);
    assert.equal(stat.getAttribute('data-state'), 'reach');
    assert.match(stat.textContent, /^Answered in \d+ ms$/);
  }
  assert.match(d.getElementById('svc-probe-text').textContent, new RegExp(`^${rows.length} of ${rows.length} answered`));
  assert.doesNotMatch(d.getElementById('svc-probe-text').textContent, /·/, 'no middle-dot strings');
});

/* ----------------------------------------------------------------- CSS --- */
test('CSS parses and keeps the no-JS and short-screen fallbacks', () => {
  const css = postcss.parse(read('site.css'));
  const rules = [];
  css.walkRules(rule => rules.push(rule));
  const has = (selector, prop, value) => rules.some(rule => rule.selector === selector &&
    rule.nodes.some(n => n.prop === prop && (value === undefined || n.value === value)));
  assert.ok(has('.menu-sheet', 'overflow-y', 'auto'), 'the menu scrolls on short screens');
  assert.ok(has('html:not(.js) .menu-btn', 'display', 'none'), 'without JS the links stay in the bar');
  assert.ok(has('.trace-run', 'animation'), 'the trace drifts');
  assert.ok(rules.some(rule => /^html\.js \.print\.armed img$/.test(rule.selector)), 'only script-armed prints start undeveloped');
  assert.ok(!rules.some(rule => /\.reveal/.test(rule.selector)), 'no content hides behind generic reveals');
  let drift = false;
  css.walkAtRules('keyframes', at => { if (at.params === 'pf-drift') drift = true; });
  assert.ok(drift);
});
