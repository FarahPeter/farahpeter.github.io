/* ==========================================================================
   Peter Farah — site.js ("Cedar")
   Vanilla JS, no dependencies. Loaded by every root page; each module checks
   for its own markup and does nothing elsewhere.

   The older script.js is kept only for FUN/AQMgame.html.

   Owner requirement (AGENTS.md): full motion for every visitor. Do not add
   OS, device, data-saving or inactivity gates. Only hidden tabs pause
   decorative loops, and they resume when the tab is visible again.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  root.classList.add('js');   // the <head> boot script does this too
  const motion = { hidden: !!document.hidden };

  /* Make everything except `panel` inert, and restore exactly the state the
     page had before (elements that were already inert stay inert). */
  function lockBackground(panel) {
    const previousOverflow = document.body.style.overflow;
    const changed = $$('body > *').filter(el => el !== panel && el.tagName !== 'SCRIPT' && !el.inert);
    changed.forEach(el => { el.inert = true; });
    document.body.style.overflow = 'hidden';
    return () => {
      changed.forEach(el => { el.inert = false; });
      document.body.style.overflow = previousOverflow;
    };
  }

  /* Jump to a section on this page: update the URL, move focus there so
     keyboard reading continues from it, and scroll smoothly. */
  function navigateSection(hash) {
    let target = null;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return false; }
    if (!target) return false;
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    if (location.hash !== hash) location.hash = hash;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }

  /* ================================ THEME ================================ */
  /* Day (light) and Evening (dark). The head boot script has already applied
     the saved choice, or the system preference when nothing is saved. */
  (function theme() {
    function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
    if (!root.hasAttribute('data-theme')) {
      const prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
    function sync() {
      const t = current();
      $$('.theme-switch button[data-theme-value]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-value') === t));
      });
      /* the browser chrome follows the page colour */
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (bg) $$('meta[name="theme-color"]').forEach(m => m.setAttribute('content', bg));
      document.dispatchEvent(new CustomEvent('pf:theme', { detail: t }));
    }
    function set(t) {
      root.setAttribute('data-theme', t);
      try { localStorage.setItem('pf-theme', t); } catch (e) {}
      sync();
    }
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('.theme-switch button[data-theme-value]');
      if (b) set(b.getAttribute('data-theme-value') === 'dark' ? 'dark' : 'light');
    });
    sync();
  })();

  /* =========================== TAB VISIBILITY =========================== */
  /* html.bg-hidden pauses the drifting trace; it resumes when visible. */
  (function visibility() {
    function emit() {
      root.classList.toggle('bg-hidden', motion.hidden);
      document.dispatchEvent(new CustomEvent('pf:motion'));
    }
    document.addEventListener('visibilitychange', () => { motion.hidden = document.hidden; emit(); });
    emit();
  })();

  /* ================================ MENU ================================ */
  /* Phones: a full-screen sheet. Focus moves into it, Tab wraps inside it,
     Escape and Close return focus to the Menu button, and the page behind
     is inert until it closes. */
  (function menu() {
    const btn = $('#menu-btn'), sheet = $('#menu-sheet'), close = $('#menu-close');
    if (!btn || !sheet) return;
    btn.setAttribute('aria-controls', 'menu-sheet');
    btn.setAttribute('aria-expanded', 'false');
    sheet.inert = true;
    let unlock = null;
    const isOpen = () => sheet.classList.contains('open');

    function open() {
      sheet.inert = false;
      sheet.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      unlock = lockBackground(sheet);
      (close || $('a, button', sheet)).focus();
    }
    function shut(restoreFocus = true) {
      if (!isOpen()) return;
      sheet.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      sheet.inert = true;
      if (unlock) { unlock(); unlock = null; }
      if (restoreFocus) btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', () => (isOpen() ? shut() : open()));
    if (close) close.addEventListener('click', () => shut());

    $$('a', sheet).forEach(a => a.addEventListener('click', e => {
      const href = a.getAttribute('href') || '';
      shut(false);
      /* "#work", or "index.html#work" while already on the home page */
      const hashAt = href.indexOf('#');
      if (hashAt < 0) return;
      const path = href.slice(0, hashAt);
      const here = location.pathname.split('/').pop() || 'index.html';
      if (path === '' || path === here) {
        if (navigateSection(href.slice(hashAt))) e.preventDefault();
      }
    }));

    window.addEventListener('keydown', e => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); shut(); return; }
      if (e.key !== 'Tab') return;
      const controls = $$('a[href], button:not([disabled])', sheet);
      if (!controls.length) return;
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    });

    /* Widening past the phone layout closes the sheet and hands focus to
       the wordmark, so nothing is left trapped behind an invisible panel. */
    if (window.matchMedia) {
      const wide = window.matchMedia('(min-width: 901px)');
      const onChange = e => {
        if (!e.matches || !isOpen()) return;
        shut(false);
        const mark = $('.site-nav .wordmark');
        if (mark) mark.focus({ preventScroll: true });
      };
      if (wide.addEventListener) wide.addEventListener('change', onChange);
    }
  })();

  /* ============================= COPY EMAIL ============================= */
  (function copyEmail() {
    const btn = $('#copy-email');
    if (!btn) return;
    const label = btn.textContent.trim();
    const live = $('#copy-status');
    let timer = null;
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email') || 'peter@peterfarah.com';
      let ok = true;
      try {
        await navigator.clipboard.writeText(email);
      } catch (e) {
        try {
          const t = document.createElement('textarea');
          t.value = email; t.setAttribute('readonly', '');
          t.style.position = 'fixed'; t.style.opacity = '0';
          document.body.appendChild(t); t.select();
          ok = !!(document.execCommand && document.execCommand('copy'));
          t.remove();
        } catch (e2) { ok = false; }
      }
      btn.textContent = ok ? 'Address copied' : 'Copy failed: select the address instead';
      if (live) live.textContent = ok ? 'Email address copied' : 'Copying failed. Select the address to copy it.';
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = label; if (live) live.textContent = ''; }, 2400);
    });
  })();

  /* ============================ PRINTS DEVELOP ============================ */
  /* Photo prints develop like film the first time they come into view.
     Without IntersectionObserver the photos simply show as they are. */
  (function prints() {
    const items = $$('.print[data-develop]');
    if (!items.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('developed');
        io.unobserve(en.target);
      });
    }, { threshold: 0.2 });
    items.forEach(p => { p.classList.add('armed'); io.observe(p); });
  })();

  /* ============================ DIAGRAM DRAW ============================ */
  (function diagrams() {
    const items = $$('.diagram');
    if (!items.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('drawn');
        io.unobserve(en.target);
      });
    }, { threshold: 0.3 });
    items.forEach(d => { d.classList.add('armed'); io.observe(d); });
  })();

  /* ============================== THE ROUTE ============================== */
  /* The career rail fills in brass as the reader moves down it, and each
     stop lights as the fill passes. It only listens to scroll while the
     list is near the viewport. */
  (function route() {
    const list = $('.route');
    if (!list) return;
    const hops = $$('.hop', list);
    let live = false, queued = false;
    function update() {
      queued = false;
      const r = list.getBoundingClientRect();
      const line = (window.innerHeight || 800) * 0.6;
      const p = Math.max(0, Math.min(1, (line - r.top) / Math.max(1, r.height)));
      list.style.setProperty('--route-progress', p.toFixed(4));
      hops.forEach(h => h.classList.toggle('lit', h.getBoundingClientRect().top + 16 <= line));
    }
    function kick() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    function start() {
      if (live) return;
      live = true;
      window.addEventListener('scroll', kick, { passive: true });
      window.addEventListener('resize', kick);
      kick();
    }
    function stop() {
      live = false;
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
    }
    list.classList.add('armed');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? start() : stop())), { rootMargin: '200px 0px' }).observe(list);
    } else start();
    window.addEventListener('beforeprint', () => list.style.setProperty('--route-progress', '1'));
  })();

  /* ============================ READING MAP ============================ */
  /* research page: the table of contents marks the section being read */
  (function readingMap() {
    const links = $$('.toc a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const byId = {};
    links.forEach(a => { byId[a.getAttribute('href').slice(1)] = a; });
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const a = byId[en.target.getAttribute('data-toc') || en.target.id];
        if (!a) return;
        links.forEach(l => l.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'location');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    /* a whole article is taller than the reading band, so watch its title */
    Object.keys(byId).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const watch = el.tagName === 'ARTICLE' ? (el.querySelector('h2') || el) : el;
      watch.setAttribute('data-toc', id);
      io.observe(watch);
    });
  })();

  /* ============================== HUB FILTER ============================== */
  (function hubFilter() {
    const buttons = $$('.filters button[data-filter]');
    const tools = $$('.tool[data-tags]');
    if (!buttons.length || !tools.length) return;
    const status = $('#hub-count');
    buttons.forEach(btn => btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-filter');
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      tools.forEach(tool => {
        const tags = (tool.getAttribute('data-tags') || '').split(',').map(s => s.trim());
        const show = value === 'all' || tags.includes(value);
        tool.hidden = !show;
        if (show) shown++;
      });
      if (status) {
        status.textContent = shown + (shown === 1 ? ' tool shown' : ' tools shown') +
          (value === 'all' ? '' : ' for ' + btn.textContent.trim());
      }
    }));
  })();

  /* ============================== TELEMETRY ============================== */
  /* Heartbeat + click capture for the self-hosted collector at
     hook.peterfarah.com (serverV3.py). Payload keys mirror that app's
     /heartbeat and /track-click handlers exactly. Everything here is
     fire-and-forget and swallows its own errors, so a dead or slow collector
     can never surface to a visitor. */
  (function telemetry() {
    const ENDPOINT = 'https://hook.peterfarah.com';
    const INTERVAL = 10000;   // serverV3 credits 10 active seconds per beat

    // Live site only: keeps localhost and preview hosts out of the database.
    if (!/(^|\.)peterfarah\.com$/i.test(location.hostname)) return;
    // Visitors who ask not to be tracked (Global Privacy Control / Do Not Track) are not.
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

    let maxScroll = 0;
    let loadTime = null;
    let failures = 0;    // consecutive; the collector is self-hosted and may be down
    let beat = null;

    window.addEventListener('scroll', () => {
      const doc = document.documentElement;
      const height = doc.scrollHeight - doc.clientHeight;
      if (height <= 0) return;
      const pct = Math.round(((doc.scrollTop || document.body.scrollTop) / height) * 100);
      if (pct > maxScroll) maxScroll = Math.min(pct, 100);
    }, { passive: true });

    /* Deferred a tick: loadEventEnd is still 0 while the load handler itself runs. */
    window.addEventListener('load', () => setTimeout(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.loadEventEnd) loadTime = Math.round(nav.loadEventEnd - nav.startTime);
    }, 0));

    /* Give up after MAX_FAILURES consecutive misses. The browser logs its own
       CORS/network error for each attempt no matter what we catch, so an
       unreachable collector would otherwise fill a visitor's console forever. */
    const MAX_FAILURES = 3;

    function post(path, body) {
      if (failures >= MAX_FAILURES) return;
      try {
        fetch(ENDPOINT + path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          keepalive: true          // still fires if the tab closes or navigates
        })
          .then(r => { failures = r.ok ? 0 : failures + 1; })
          .catch(() => { failures += 1; })
          .then(() => {
            if (failures >= MAX_FAILURES && beat) { clearInterval(beat); beat = null; }
          });
      } catch (e) {}
    }

    function heartbeat() {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const params = new URLSearchParams(location.search);
      let tz = 'Unknown';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown'; } catch (e) {}

      post('/heartbeat', {
        page: location.pathname,
        referrer: document.referrer || 'Direct',
        user_agent: navigator.userAgent,
        screen: screen.width ? screen.width + 'x' + screen.height : 'Unknown',
        language: navigator.language || 'Unknown',
        timezone: tz,
        theme: root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
        max_scroll: maxScroll,
        load_time: loadTime,
        network_type: conn ? conn.effectiveType : 'unknown',
        downlink: conn ? conn.downlink : null,
        device_memory: navigator.deviceMemory || null,
        cores: navigator.hardwareConcurrency || null,
        visibility_state: document.visibilityState,
        utm_source: params.get('utm_source') || params.get('source') || null,
        is_bot: navigator.webdriver ? 1 : 0
      });
    }

    /* Delegated + capture phase, so links added after load are covered too. */
    document.addEventListener('click', e => {
      const el = e.target && e.target.closest && e.target.closest('a, button');
      if (!el) return;
      post('/track-click', {
        page: location.pathname,
        text: (el.innerText || '').trim().slice(0, 40) || el.getAttribute('aria-label') || 'icon/image',
        url: el.getAttribute('href') || 'button-click'
      });
    }, true);

    function start() { if (!beat && failures < MAX_FAILURES) beat = setInterval(heartbeat, INTERVAL); }
    function stop() { if (beat) { clearInterval(beat); beat = null; } }
    heartbeat();
    start();
    /* A hidden tab sends one closing beat and then stays quiet until it is
       visible again: no traffic for a tab nobody is looking at. */
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { heartbeat(); stop(); }
      else { heartbeat(); start(); }
    });
    window.addEventListener('pagehide', heartbeat);
  })();

  /* ========================= SERVICE STATUS PROBE ========================= */
  /* server.html only. Measures each listed service from the visitor's own
     browser: did it answer, and how fast. Deliberately not a health check. */
  (function svcStatus() {
    const panel = $('.homelab');
    if (!panel) return;                                   // every other page: no-op

    const box = $('#svc-probe');
    const text = $('#svc-probe-text');
    const foot = $('#svc-probe-foot');
    const btn = $('#svc-recheck');
    const rows = $$('.svc-row', panel)
      .map(row => ({ a: $('a.svc-open', row), stat: $('.svc-stat', row) }))
      .filter(r => r.a && r.stat);                        // commented-out services aren't in the DOM
    if (!box || !text || !rows.length) return;
    if (!window.fetch || !window.AbortController) return; // old browser: the list stays as authored

    const TIMEOUT = 8000;

    /* The panel and the status cells ship hidden, so a visitor without
       JavaScript never sees a check that cannot run. */
    box.hidden = false;
    if (foot) foot.hidden = false;
    rows.forEach(r => {
      r.stat.hidden = false;
      try { r.sameOrigin = new URL(r.a.href, location.href).origin === location.origin; } catch (e) { r.sameOrigin = false; }
    });

    function paint(r, state, label, title) {
      r.stat.setAttribute('data-state', state);
      r.stat.textContent = label;
      r.stat.setAttribute('title', title);
    }

    /* Same-origin gets a real, readable HTTP status. Cross-origin runs in
       `no-cors`, which yields an opaque response: it proves something answered
       and how long it took, and nothing else. Credentials are omitted, so a
       visitor's Cloudflare Access session is never attached. HEAD keeps each
       check to headers only; a 405 from a host that refuses HEAD is still a
       live host. */
    function probe(r) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), TIMEOUT);
      const t0 = performance.now();
      return fetch(r.a.href, {
        method: 'HEAD',
        mode: r.sameOrigin ? 'same-origin' : 'no-cors',
        cache: 'no-store',
        credentials: 'omit',
        signal: ctl.signal
      })
        .then(res => {
          const ms = Math.round(performance.now() - t0);
          if (!r.sameOrigin) {
            return { up: true, ms, state: 'reach', label: 'Answered in ' + ms + ' ms',
              title: 'Answered in ' + ms + ' ms. Cross-origin, so the HTTP status is opaque to this page.' };
          }
          /* Below 500 the server answered for itself, so it is up. */
          const alive = res.status < 500;
          return { up: alive, ms, state: alive ? 'ok' : 'fail',
            label: 'HTTP ' + res.status + ' in ' + ms + ' ms',
            title: 'HTTP ' + res.status + ' in ' + ms + ' ms. Same-origin, so this is the real status.' };
        })
        .catch(() => ({ up: false, ms: 0, state: 'fail', label: 'No answer',
          title: 'No response within ' + (TIMEOUT / 1000) + ' s, or the connection failed.' }))
        .then(res => { clearTimeout(timer); return res; });
    }

    function median(xs) {
      if (!xs.length) return 0;
      const s = xs.slice().sort((a, b) => a - b), h = s.length >> 1;
      return s.length % 2 ? s[h] : Math.round((s[h - 1] + s[h]) / 2);
    }

    let running = false;
    function run() {
      if (running) return;
      running = true;
      if (btn) { btn.disabled = true; btn.textContent = 'Checking…'; }
      text.textContent = 'Checking ' + rows.length + ' service' + (rows.length === 1 ? '' : 's') + '…';
      rows.forEach(r => paint(r, 'busy', 'Checking…', 'Checking…'));

      Promise.all(rows.map(r => probe(r).then(res => { paint(r, res.state, res.label, res.title); return res; })))
        .then(results => {
          const up = results.filter(x => x.up).length;
          const mid = median(results.filter(x => x.up && x.ms).map(x => x.ms));
          let msg = up + ' of ' + rows.length + ' answered';
          if (mid) msg += ', median ' + mid + ' ms';
          if (!up) {
            msg += navigator.onLine === false
              ? '. Your browser reports no network connection.'
              : '. Nothing answered from here.';
          } else {
            msg += '. Checked at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.';
          }
          text.textContent = msg;
        })
        .then(() => {
          running = false;
          if (btn) { btn.disabled = false; btn.textContent = 'Check again'; }
        });
    }

    /* Run once after the page has loaded (at idle, so the handshakes never
       compete with fonts and images), then only on demand. No polling. */
    if (btn) btn.addEventListener('click', run);
    function first() { ('requestIdleCallback' in window) ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 0); }
    if (document.readyState === 'complete') first();
    else window.addEventListener('load', first, { once: true });
  })();
})();
