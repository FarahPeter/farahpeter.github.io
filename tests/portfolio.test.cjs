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
const pages = fs.readdirSync(root).filter(file => file.endsWith('.html'));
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
    assert.equal(d.querySelector('link[href$="styles.css"], script[src$="script.js"]'), null, 'the legacy files are only for FUN/AQMgame.html');
    assert.equal(d.querySelectorAll('.site-nav a[href$="fun.html"], #menu-sheet a[href$="fun.html"]').length, 0, 'no Hub link in the menus');
    assert.ok(d.querySelector('.footer-links a[href$="fun.html"]'), 'the Hub stays reachable from the footer');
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
  });
}

/* -------------------------------------------------------------- home --- */
test('homepage order, evidence and assets work without the shared script', t => {
  const { dom, d } = setup('index.html', { load: false });
  t.after(() => dom.window.close());
  assert.deepEqual([...d.querySelectorAll('main > section')].map(el => el.id),
    ['projects', 'experience', 'skills', 'along-the-way', 'certificates', 'contact']);
  assert.ok(d.getElementById('about'), 'the hero keeps the old #about anchor');
  assert.equal(d.querySelector('.hero .btn-primary').getAttribute('href'), '#projects');
  assert.equal(d.querySelectorAll('.case').length, 3);
  assert.equal(d.querySelectorAll('.route .hop').length, 7);
  assert.equal(d.querySelectorAll('.route .hop.now').length, 1, 'exactly one current stop');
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
  for (const img of d.querySelectorAll('.case img, .strip img')) assert.equal(img.getAttribute('loading'), 'lazy');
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

/* ------------------------------------------------------------ research --- */
test('research write-ups are fully readable and the reading map follows them', t => {
  const { dom, d, observerFor } = setup('blog.html');
  t.after(() => dom.window.close());
  for (const id of ['aqm-research', 'home-server', 'home-nas']) {
    const post = d.getElementById(id);
    assert.ok(post, id);
    assert.equal(post.closest('[inert]'), null, `${id} is never collapsed away`);
  }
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

/* ----------------------------------------------------------------- hub --- */
test('hub filters announce what they show', t => {
  const { dom, d } = setup('fun.html');
  t.after(() => dom.window.close());
  const crypto = d.querySelector('.filters [data-filter="Cryptography"]');
  crypto.click();
  const shown = [...d.querySelectorAll('.tool')].filter(tool => !tool.hidden);
  assert.ok(shown.length > 0);
  for (const tool of shown) assert.match(tool.getAttribute('data-tags'), /Cryptography/);
  assert.equal(crypto.getAttribute('aria-pressed'), 'true');
  assert.match(d.getElementById('hub-count').textContent, /shown for Cryptography$/);
  d.querySelector('.filters [data-filter="all"]').click();
  assert.equal([...d.querySelectorAll('.tool')].filter(tool => tool.hidden).length, 0);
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

/* ------------------------------------------------------------- journey --- */
for (const reduceMotion of [false, true]) {
  test(`Journey boots and renders its scenes with OS reduced motion ${reduceMotion}`, t => {
    const { dom, w, d, observers, runFrame } = setup('journey.html', { reduceMotion, clock: true });
    t.after(() => dom.window.close());
    const html = d.documentElement;
    assert.equal(html.classList.contains('jn-on'), true, 'pinned layout starts in the head script');
    d.querySelectorAll('body script:not([src]):not([type])').forEach(script => w.eval(script.textContent));
    assert.equal(html.classList.contains('jn-boot'), true, 'the engine initializes');
    const sceneObserver = observers.find(io => io.config && io.config.rootMargin === '50% 0px 50% 0px');
    const pinned = d.querySelectorAll('.jn-scene[data-scene]');
    assert.equal(pinned.length, 6);
    assert.equal(sceneObserver.targets.length, pinned.length, 'every pinned scene registers');
    sceneObserver.callback([...pinned].map(target => ({ target, isIntersecting: true })));
    runFrame();

    const route = d.getElementById('jn-route');
    assert.equal(route.classList.contains('jn-live'), true);
    assert.equal(route.querySelector('.ln-draw').style.strokeDashoffset, '0.0000', 'the route line is drawn');
    assert.equal(route.querySelectorAll('.st.on').length, 7);
    assert.equal(route.querySelectorAll('.jn-stop.on').length, 4);
    assert.equal(d.getElementById('jn-year').textContent, '2026');

    assert.equal(d.querySelectorAll('.jn-frame').length, 13, 'all photo-reel frames are retained');
    const away = d.getElementById('jn-away');
    assert.equal(away.querySelectorAll('.jn-ticks i').length, 6);
    assert.equal(away.querySelector('.jn-frame[data-state="now"]').querySelector('img').getAttribute('src'), 'Files/images/journey/web/06-wing-900.jpg');
    assert.equal(away.querySelectorAll('.jn-frame[data-state="past"]').length, 5);

    assert.equal(d.getElementById('jn-ttl').textContent, '61');
    assert.equal(d.getElementById('jn-hop').textContent, '3 of 3');
    assert.equal(d.getElementById('jn-state').textContent, 'delivered');

    d.getElementById('jn-replay').click();
    assert.equal(w.lastScroll.behavior, 'smooth');
  });
}

test('Journey falls back to a static page when its engine cannot run', t => {
  const failed = setup('journey.html', { ioThrows: true, load: false });
  t.after(() => failed.dom.window.close());
  failed.d.querySelectorAll('body script:not([src]):not([type])').forEach(script => failed.w.eval(script.textContent));
  assert.equal(failed.d.documentElement.classList.contains('jn-on'), false, 'engine failure drops the pinned layout');

  const missing = setup('journey.html', { load: false });
  t.after(() => missing.dom.window.close());
  missing.w.dispatchEvent(new missing.w.Event('load'));
  assert.equal(missing.d.documentElement.classList.contains('jn-on'), false, 'an engine that never ran drops it too');
});
