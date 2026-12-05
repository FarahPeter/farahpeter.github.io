/* ==========================================================================
   Peter Farah — site.js ("Cedar")
   Vanilla JS, no dependencies. Loaded by every page (the root pages and the
   queue simulator in FUN/); each module checks for its own markup and does
   nothing elsewhere. The simulator's own engine is inline in its page.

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

  /* ============================== 3D MODELS ============================== */
  /* Selected work: the testbed and the NAS as small CSS 3D models on the
     engineering pad. Each one folds up from a flat drawing the first time
     it is seen, sways gently, turns when dragged and keeps animating for
     every visitor; off-screen or in a hidden tab it waits, then carries on.
     If a model cannot be built (or without JavaScript) the figure keeps its
     fallback picture. */
  (function models() {
    const figs = $$('.m3d[data-model]');
    if (!figs.length) return;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const px = n => (Math.round(n * 100) / 100) + 'px';
    const t3 = (x, y, z) => 'translate3d(' + px(x) + ',' + px(y) + ',' + px(z) + ')';

    function el(cls, parent, html) {
      const node = document.createElement('div');
      node.className = cls;
      if (html) node.innerHTML = html;
      if (parent) parent.appendChild(node);
      return node;
    }
    /* A box centred on its own origin: each face is sized, centred, turned
       to its side and pushed out by half the box. */
    const SIDES = {
      front: (w, h, d) => [w, h, 'translateZ(' + px(d / 2) + ')'],
      back: (w, h, d) => [w, h, 'rotateY(180deg) translateZ(' + px(d / 2) + ')'],
      right: (w, h, d) => [d, h, 'rotateY(90deg) translateZ(' + px(w / 2) + ')'],
      left: (w, h, d) => [d, h, 'rotateY(-90deg) translateZ(' + px(w / 2) + ')'],
      top: (w, h, d) => [w, d, 'rotateX(90deg) translateZ(' + px(h / 2) + ')'],
      bottom: (w, h, d) => [w, d, 'rotateX(-90deg) translateZ(' + px(h / 2) + ')']
    };
    function box(parent, cls, w, h, d, sides) {
      const b = el('m3d-box ' + cls, parent);
      b.faces = {};
      (sides || 'front back right left top').split(' ').forEach(side => {
        const [fw, fh, turn] = SIDES[side](w, h, d);
        const f = el('m3d-face f-' + side, b);
        f.style.width = px(fw); f.style.height = px(fh);
        f.style.transform = 'translate(-50%,-50%) ' + turn;
        b.faces[side] = f;
      });
      return b;
    }
    /* A flat sheet centred at a point: the ground, glass, the RTT sheet. */
    function plane(parent, cls, w, h, transform, html) {
      const p = el('m3d-plane ' + cls, parent, html);
      p.style.width = px(w); p.style.height = px(h);
      p.style.transform = 'translate(-50%,-50%) ' + transform;
      return p;
    }
    /* A label that always faces the camera, anchored by its pin. */
    function face(node, x, y, z, cam) {
      node.style.transform = t3(x, y, z) + ' rotateY(' + (-cam.yaw).toFixed(2) + 'deg) rotateX(' +
        (-cam.pitch).toFixed(2) + 'deg) translate(-50%, calc(-100% - 26px))';
    }

    /* ------------------------------------------------------------ stage --- */
    function stage(fig, cfg) {
      const view = $('.m3d-stage', fig);
      const world = el('m3d-world', view);
      const pose = Object.assign({}, cfg.pose);     // eased toward goal
      const goal = Object.assign({}, cfg.pose);
      const user = { yaw: 0, pitch: 0, v: 0 };
      const cam = { yaw: cfg.from.yaw, pitch: cfg.from.pitch };
      const api = { view, world, goal, cam, tick: null, tap: null, kick, time: 0 };
      let k = 1, raf = 0, last = -1, intro = -1, inView = false, drag = null;

      function size() {
        k = (view.clientWidth || cfg.width) / cfg.width;
        view.style.perspective = px(cfg.persp * k);
      }
      function draw() {
        const e = intro < 0 ? 0 : easeInOut(clamp((api.time - intro) / 2, 0, 1));
        const sway = Math.sin(api.time * 2 * Math.PI / cfg.swayPeriod) * cfg.sway * e;
        cam.yaw = mix(cfg.from.yaw, pose.yaw + user.yaw + sway, e);
        cam.pitch = clamp(mix(cfg.from.pitch, pose.pitch + user.pitch, e), -89, -2);
        const s = (k * pose.zoom).toFixed(4);
        world.style.transform = 'translate3d(' + px((pose.ox || 0) * k) + ',' + px(pose.oy * k) + ',0) scale3d(' + s + ',' + s + ',' + s +
          ') rotateX(' + cam.pitch.toFixed(3) + 'deg) rotateY(' + cam.yaw.toFixed(3) + 'deg)';
      }
      function frame(now) {
        raf = 0;
        const t = (typeof now === 'number' ? now : performance.now()) / 1000;
        const dt = last < 0 ? 0 : clamp(t - last, 0, 0.05);
        last = t;
        api.time += dt;
        const f = 1 - Math.exp(-dt * 2.4);
        ['yaw', 'pitch', 'zoom', 'ox', 'oy'].forEach(p => { pose[p] += ((goal[p] || 0) - (pose[p] || 0)) * f; });
        if (!drag) {
          user.yaw = clamp(user.yaw + user.v * dt, -80, 80);
          user.v *= Math.exp(-dt * 3.2);
        }
        if (api.tick) api.tick(dt, api.time);
        draw();
        if (running()) raf = requestAnimationFrame(frame);
      }
      function running() { return inView && !motion.hidden; }
      function kick() {
        if (running() && !raf) { last = -1; raf = requestAnimationFrame(frame); }
      }

      /* Drag to turn: sideways turns it, and with a mouse, up and down tips it.
         On touch screens vertical swipes still scroll the page. */
      view.addEventListener('pointerdown', e => {
        if (e.button > 0) return;
        drag = { x: e.clientX, y: e.clientY, yaw: user.yaw, pitch: user.pitch, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0, mouse: e.pointerType === 'mouse' };
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* older engines */ }
      });
      view.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 6) { drag.moved = true; view.classList.add('grabbing'); }
        if (!drag.moved) return;
        user.yaw = clamp(drag.yaw + dx * 0.42, -80, 80);
        if (drag.mouse) user.pitch = clamp(drag.pitch - dy * 0.3, -40, 22);
        const span = Math.max(1, e.timeStamp - drag.lt);
        drag.v = mix(drag.v, (e.clientX - drag.lx) * 0.42 / span * 1000, 0.5);
        drag.lx = e.clientX; drag.lt = e.timeStamp;
        kick();
      });
      function release(e) {
        if (!drag) return;
        const tapped = e.type === 'pointerup' && !drag.moved;
        user.v = drag.moved ? clamp(drag.v, -260, 260) : 0;
        drag = null;
        view.classList.remove('grabbing');
        if (tapped && api.tap) api.tap();
        kick();
      }
      view.addEventListener('pointerup', release);
      view.addEventListener('pointercancel', release);
      view.addEventListener('lostpointercapture', release);

      size();
      if ('ResizeObserver' in window) new ResizeObserver(() => { size(); draw(); }).observe(view);
      else window.addEventListener('resize', () => { size(); draw(); });
      document.addEventListener('pf:motion', kick);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => entries.forEach(en => {
          inView = en.isIntersecting;
          /* fold up once a third of it is on screen */
          if (inView && intro < 0 && !(en.intersectionRatio < 0.3)) intro = api.time;
          kick();
        }), { threshold: [0, 0.3] }).observe(view);
      } else {
        inView = true; intro = 0;
      }
      api.draw = draw;
      return api;
    }

    /* ------------------------------------------------------ the testbed --- */
    /* A sender, one bottleneck queue with a hidden discipline, a receiver
       returning ACKs, and the round-trip time traced on a sheet behind. The
       delay follows curves drawn after the testbed captures (FIFO's plateau,
       RED's noisy shelf, CoDel's arches); the packets are paced to match. */
    function buildQueue(fig) {
      const st = stage(fig, {
        width: 640, persp: 1500, sway: 7, swayPeriod: 16,
        from: { yaw: 0, pitch: -88 }, pose: { yaw: -14, pitch: -31, zoom: 1.06, ox: 0, oy: 52 }
      });
      const w = st.world;
      const RUNS = ['FIFO', 'RED', 'CoDel'], RUN = 13, NAME_AT = 6.5;
      const CAP = 12, CUBE = 11, SLOT = 13.5, HEAD = 82, ENTRY = HEAD - CAP * SLOT + 4;
      const SEND = -174, RECV = 174, ACK_Z = 70, GATE = 100;
      const BIN = { x0: -34, x1: 40, z0: -92, z1: -56 };

      plane(w, 'm3d-ground wide', 700, 420, 'rotateX(90deg)');
      /* the drawing on the pad: lanes, the router's outline, the drop tray */
      const sx = x => x + 350, sz = z => z + 210;
      plane(w, 'm3d-ink', 700, 420, 'translateY(-0.6px) rotateX(90deg)',
        '<svg viewBox="0 0 700 420" aria-hidden="true" focusable="false">' +
        '<rect class="mi-box" x="' + sx(-96) + '" y="' + sz(-28) + '" width="214" height="56" rx="4"/>' +
        '<rect class="mi-bin" x="' + sx(BIN.x0) + '" y="' + sz(BIN.z0) + '" width="' + (BIN.x1 - BIN.x0) + '" height="' + (BIN.z1 - BIN.z0) + '" rx="3"/>' +
        '<text class="mi-t" x="' + sx(BIN.x0 - 8) + '" y="' + sz(-70) + '" text-anchor="end">drops</text>' +
        '<path class="mi-lane" d="M' + sx(SEND) + ' ' + sz(0) + 'H' + sx(ENTRY) + 'M' + sx(GATE + 6) + ' ' + sz(0) + 'H' + sx(RECV) + '"/>' +
        '<path class="mi-arrow" d="M' + sx(-140) + ' ' + sz(-5) + 'l6 5-6 5M' + sx(140) + ' ' + sz(-5) + 'l6 5-6 5"/>' +
        '<path class="mi-ack" d="M' + sx(RECV) + ' ' + sz(ACK_Z) + 'H' + sx(SEND) + '"/>' +
        '<path class="mi-arrow ack" d="M' + sx(6) + ' ' + sz(ACK_Z - 5) + 'l-6 5 6 5"/>' +
        '<text class="mi-t" x="' + sx(-92) + '" y="' + sz(46) + '">bottleneck, Linux tc: discipline hidden</text>' +
        '<text class="mi-t" x="' + sx(20) + '" y="' + sz(ACK_Z + 22) + '">ACKs back to the sender</text>' +
        '</svg>');

      /* the two hosts: paper blocks with their names on the front */
      [[SEND - 46, 'Sender', 'C client'], [RECV + 46, 'Receiver', 'C server']].forEach(([x, name, sub]) => {
        const b = box(w, 'm-solid', 92, 66, 132);
        b.style.transform = t3(x, -33, 22);
        b.faces.front.innerHTML = '<span class="m-name">' + name + '</span><span class="m-sub">' + sub + '</span>';
        const side = x < 0 ? b.faces.right : b.faces.left;
        side.innerHTML = '<i class="m-port" style="left:' + (x < 0 ? 44 : 88) + 'px"></i><i class="m-port" style="left:' + (x < 0 ? 114 : 18) + 'px"></i>';
      });
      /* the router's queue: a glass trough, and the gate packets leave by */
      const len = GATE - ENTRY;
      plane(w, 'm-glass', len, 20, t3(ENTRY + len / 2, -10, -10.5));
      plane(w, 'm-glass', len, 20, t3(ENTRY + len / 2, -10, 10.5));
      [-17, 17].forEach(z => { box(w, 'm-solid', 8, 36, 8).style.transform = t3(GATE, -18, z); });
      box(w, 'm-solid', 12, 7, 46).style.transform = t3(GATE, -39.5, 0);
      /* the sheet the round-trip times are traced on */
      const SW = 540, SH = 120;
      const sheet = plane(w, 'm-sheet', SW, SH, t3(0, -SH / 2 - 4, -150));
      box(w, 'm-solid', SW + 8, 4, 10).style.transform = t3(0, -2, -150);
      const NS = 'http://www.w3.org/2000/svg';
      sheet.innerHTML = '<svg viewBox="0 0 ' + SW + ' ' + SH + '" aria-hidden="true" focusable="false">' +
        '<path class="ms-grid" d="M22 30H' + (SW - 14) + 'M22 56H' + (SW - 14) + 'M22 82H' + (SW - 14) + '"/>' +
        '<path class="ms-base" d="M22 22V106H' + (SW - 14) + '"/>' +
        '<text class="ms-h" x="30" y="16">Round-trip time at the sender</text>' +
        '<text class="ms-t" x="' + (SW - 14) + '" y="117" text-anchor="end">time</text>' +
        '<text class="ms-verdict" x="' + (SW - 14) + '" y="16" text-anchor="end"><tspan class="ms-t">discipline</tspan> <tspan class="ms-v">?</tspan></text>' +
        '<g class="ms-olds"></g><path class="ms-now" d=""/></svg>';
      const nowPath = sheet.querySelector('.ms-now'), olds = sheet.querySelector('.ms-olds');
      const PX0 = 24, PX1 = SW - 18, PY0 = 104, PH = 80;
      /* the verdict, in the sheet's corner: hidden until the trace gives it away */
      const verdict = sheet.querySelector('.ms-verdict');
      const tagSub = verdict.firstChild, tagName = verdict.lastChild;

      /* tokens: packets (which can become drops) and ACKs, from fixed pools */
      function pool(n, cls, size) {
        return Array.from({ length: n }, () => {
          const b = box(w, cls, size, size, size);
          b.hidden = true;
          return { el: b, on: false };
        });
      }
      const pkts = pool(44, 'm-pkt', CUBE), acks = pool(14, 'm-ack', 7);
      function take(list) {
        const p = list.find(item => !item.on);
        if (!p) return null;
        p.on = true; p.el.hidden = false;
        return p;
      }
      function free(p) { p.on = false; p.el.hidden = true; p.el.classList.remove('is-drop'); }

      const ARCHES = [[4.7, 0.74], [3.9, 0.45], [3.9, 0.43], [3.9, 0.42]];
      const wobble = t => 0.5 * Math.sin(t * 5.3) + 0.3 * Math.sin(t * 11.7 + 1) + 0.2 * Math.sin(t * 23.1 + 2);
      function curve(kind, t) {
        const ramp = t => 0.03 + t / 2.9;
        if (kind === 'FIFO') return Math.min(1, ramp(t)) - 0.006 * Math.abs(Math.sin(t * 17));
        if (kind === 'RED') return Math.min(ramp(t), 0.6 + 0.07 * wobble(t));
        let a = 0;
        for (const [span, peak] of ARCHES) {
          if (t < a + span) return Math.min(ramp(t - a), 0.03 + peak * Math.sin(Math.PI * (t - a) / span));
          a += span;
          if (t < a + 0.24) return 0.03 + 0.04 * Math.sin(Math.PI * (t - a) / 0.24);   // the notch
          a += 0.24;
        }
        return 0.03;
      }

      let run = 0, rt = 0, named = false, nextArr = 0, nextSrv = 0.3, nextDrop = 0, clock = 0;
      let points = [], lastSample = -1;
      const queue = [];
      function drop(p, delay) {
        p.st = 'drop'; p.t0 = clock + (delay || 0);
        p.from = { x: p.x, y: p.y, z: p.z };
        p.to = { x: mix(BIN.x0 + 8, BIN.x1 - 8, Math.random()), z: mix(BIN.z0 + 8, BIN.z1 - 8, Math.random()) };
        p.spin = (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 260);
        p.el.classList.add('is-drop');
      }
      function reslot() { queue.forEach((p, i) => { p.slot = i; }); }
      function setTag(name, sub, isNamed) {
        tagName.textContent = name; tagSub.textContent = sub;
        verdict.classList.toggle('named', isNamed);
      }
      function newRun(next) {
        /* replacing the qdisc flushes the queue; the trace starts again */
        queue.forEach((p, i) => drop(p, i * 0.035));
        queue.length = 0;
        if (next === 0) olds.textContent = '';
        else if (points.length > 1) {
          const old = document.createElementNS(NS, 'path');
          old.setAttribute('class', 'ms-old');
          old.setAttribute('d', nowPath.getAttribute('d'));
          const end = points[points.length - 1];
          const label = document.createElementNS(NS, 'text');
          label.setAttribute('class', 'ms-t');
          label.setAttribute('x', String(PX1 - 2)); label.setAttribute('y', String(Math.max(30, end[1] - 6)));
          label.setAttribute('text-anchor', 'end');
          label.textContent = RUNS[run];
          olds.appendChild(old); olds.appendChild(label);
        }
        run = next; rt = 0; named = false; points = []; lastSample = -1;
        nowPath.setAttribute('d', '');
        setTag('?', 'discipline', false);
      }
      function render(p, extra) { p.el.style.transform = t3(p.x, p.y, p.z) + (extra || ''); }

      st.tick = (dt) => {
        clock += dt; rt += dt;
        if (rt >= RUN) newRun((run + 1) % RUNS.length);
        const kind = RUNS[run], d = curve(kind, rt), target = d * CAP;
        if (!named && rt >= NAME_AT) { named = true; setTag(kind, 'named by DTW:', true); }

        nextArr -= dt;
        if (nextArr <= 0) {
          nextArr += 0.13 * (0.85 + Math.random() * 0.3);
          const p = take(pkts);
          if (p) Object.assign(p, { st: 'up', x: SEND + CUBE / 2, y: -CUBE / 2, z: 0 });
        }
        nextSrv -= dt;
        if (nextSrv <= 0) {
          nextSrv += 0.27;
          const head = queue[0];
          if (head && Math.abs(head.x - HEAD) < 3) { queue.shift(); head.st = 'down'; reslot(); }
        }
        /* CoDel drops from the head while the delay has been above target */
        if (kind === 'CoDel' && queue.length > target + 1.5) {
          nextDrop -= dt;
          if (nextDrop <= 0) {
            nextDrop = 0.14;
            const head = queue.shift();
            if (head) { drop(head); reslot(); }
          }
        } else nextDrop = 0;

        pkts.forEach(p => {
          if (!p.on) return;
          if (p.st === 'up') {
            p.x += 240 * dt;
            if (p.x >= ENTRY) {
              const room = queue.length < Math.min(CAP, Math.ceil(target));
              const early = kind === 'RED' && queue.length >= 3 && Math.random() < 0.12;
              if (room && !early) { queue.push(p); p.st = 'q'; reslot(); } else drop(p);
            }
            render(p);
          } else if (p.st === 'q') {
            const to = HEAD - p.slot * SLOT;
            p.x = p.x < to ? Math.min(to, p.x + 240 * dt) : Math.max(to, p.x - 240 * dt);
            render(p);
          } else if (p.st === 'down') {
            p.x += 210 * dt;
            if (p.x >= RECV - CUBE / 2) {
              free(p);
              const a = take(acks);
              if (a) Object.assign(a, { x: RECV - 4, y: -3.5, z: ACK_Z });
            } else render(p);
          } else if (p.st === 'drop') {
            const u = (clock - p.t0) / 0.62;
            if (u < 0) return;
            const e = Math.min(1, u);
            p.x = mix(p.from.x, p.to.x, e); p.z = mix(p.from.z, p.to.z, e);
            p.y = mix(p.from.y, -CUBE / 2, e) - 46 * Math.sin(Math.PI * e);
            const spin = 'rotateX(' + (p.spin * Math.min(u, 1) * 0.62).toFixed(1) + 'deg) rotateZ(' + (p.spin * 0.4 * Math.min(u, 1)).toFixed(1) + 'deg)';
            if (u >= 2.6) { free(p); return; }
            const shrink = u > 1.9 ? Math.max(0.01, 1 - (u - 1.9) / 0.7) : 1;
            render(p, ' ' + spin + ' scale3d(' + shrink.toFixed(3) + ',' + shrink.toFixed(3) + ',' + shrink.toFixed(3) + ')');
          }
        });
        acks.forEach(a => {
          if (!a.on) return;
          a.x -= 270 * dt;
          if (a.x <= SEND + 4) free(a); else render(a);
        });

        /* trace the round-trip time */
        if (rt - lastSample >= 0.05 || lastSample < 0) {
          lastSample = rt;
          points.push([PX0 + (PX1 - PX0) * rt / RUN, PY0 - PH * d]);
          nowPath.setAttribute('d', 'M' + points.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'));
        }
      };
      const swap = () => { newRun((run + 1) % RUNS.length); st.kick(); };
      const btn = $('.m3d-swap', fig);
      if (btn) btn.addEventListener('click', swap);
      st.draw();
    }

    /* --------------------------------------------------------- the NAS --- */
    /* The DS925+ at 1.15 px to the millimetre. Click it (or use the
       switch) to slide the two 18 TB drives out of bays 1 and 2, then to
       turn it over and lift the 2 TB SSD out of its M.2 slot. */
    function buildNas(fig) {
      const POSES = {
        closed: { yaw: -32, pitch: -17, zoom: 1, ox: 0, oy: 64 },
        drives: { yaw: -36, pitch: -19, zoom: 0.8, ox: 78, oy: 70 },
        ssd: { yaw: -30, pitch: -20, zoom: 0.84, ox: -24, oy: 100 }
      };
      const st = stage(fig, { width: 640, persp: 1700, sway: 6, swayPeriod: 14, from: { yaw: 0, pitch: -3 }, pose: POSES.closed });
      const w = st.world;
      const W = 230, H = 190, D = 250;
      plane(w, 'm3d-ground', 760, 640, 'rotateX(90deg)');
      const shadow = plane(w, 'nas-shadow', 330, 360, '');
      shadow.style.transform = '';   // placed by the stylesheet, which moves it with the NAS
      const nas = el('m3d-group nas', w);
      const body = box(nas, 'nas-body', W, H, D, 'front back right left top bottom');
      const leds = [['status', 'STATUS', true], ['disk d1', 'DISK 1', true], ['disk d2', 'DISK 2', true], ['d3', 'DISK 3', false], ['d4', 'DISK 4', false]]
        .map(([cls, text, lit], i) => '<span class="nas-led ' + cls + (lit ? ' lit' : '') + '" style="top:' + (i * 12) + 'px"><em>' + text + '</em><i></i></span>').join('');
      body.faces.front.innerHTML = '<i class="nas-plate"></i>' +
        [0, 1, 2, 3].map(i => '<i class="nas-slot" style="left:' + (12 + i * 37.5) + 'px"></i>').join('') +
        '<i class="nas-lip"></i><div class="nas-col">' + leds + '<i class="nas-usb"></i><i class="nas-power"></i><span class="nas-model">DS925+</span></div>';
      body.faces.right.innerHTML = '<span class="nas-logo">Synology</span>';
      body.faces.left.innerHTML = '<span class="nas-logo">Synology</span>';
      body.faces.bottom.innerHTML = '<i class="nas-vents"></i><i class="nas-recess" style="left:' + (W / 2 + 14 - 58) + 'px;top:' + (D / 2 - 52 - 30) + 'px;width:116px;height:60px"></i>';
      /* the bays: drives in 1 and 2, blank trays in 3 and 4 */
      for (let i = 0; i < 4; i++) {
        const bay = el('m3d-group nas-bay bay-' + i + (i < 2 ? ' has-drive' : ''), nas);
        bay.style.transform = t3(-W / 2 + 12 + i * 37.5 + 17.5, -H / 2 + 14 + 76, D / 2);
        const show = el('m3d-group nas-show', el('m3d-group nas-slide', bay));
        box(show, 'nas-tray', 34, 150, 5, 'front right left top bottom').style.transform = t3(0, 0, 2.5);
        if (i > 1) continue;
        const hdd = box(show, 'nas-hdd', 26, 112, 166, 'back right left top bottom');
        hdd.style.transform = t3(0, 14, -83);
        hdd.faces.right.innerHTML = '<div class="hdd-label"><b>EXOS</b><span class="cap18">18 TB</span><span class="fine">3.5-inch enterprise hard drive</span><i></i></div>';
        hdd.faces.back.innerHTML = '<i class="hdd-sata" style="top:18px;height:22px"></i><i class="hdd-sata" style="top:46px;height:12px"></i>';
      }
      /* the underside: feet, and the M.2 slot under its cover */
      const under = el('m3d-group nas-under', nas);
      under.style.transform = 'rotateX(-90deg) translateZ(' + px(H / 2) + ')';
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
        box(under, 'nas-foot', 22, 22, 5, 'front right left top bottom').style.transform = t3(sx * (W / 2 - 24), sy * (D / 2 - 26), 2.5);
      });
      const cover = box(under, 'nas-cover', 112, 56, 2, 'front right left top bottom');
      const ssd = box(under, 'nas-ssd', 92, 24, 2, 'front back right left top bottom');
      ssd.faces.front.innerHTML = '<b>2 TB</b>M.2 SSD';

      const notes = {
        closed: 'Click the NAS to open it. Drag to turn it.',
        drives: 'Bays 1 and 2: two 18 TB Exos drives in SHR-1, so either one can fail.',
        ssd: 'Underneath: the 2 TB SSD in the M.2 slot, where the containers are deployed.'
      };
      const labels = {
        drives: el('m3d-label', w, '<b>Two 18 TB Exos drives</b>SHR-1 on Btrfs: either one can fail'),
        ssd: el('m3d-label', w, '<b>2 TB SSD, M.2 slot</b>Holds the container deployments')
      };
      const ANCHOR = { drives: [-100, -226, 208], ssd: [14, -214, 186] };
      const buttons = $$('[data-nas]', fig), note = $('.m3d-note', fig);

      /* each change runs in steps, undoing what is open before opening more */
      const ORDER = ['out', 'fan', 'lift', 'turn', 'open', 'ssd'];
      const STEP = { out: 760, fan: 560, lift: 520, turn: 900, open: 430, ssd: 620 };
      const WANT = { closed: [], drives: ['out', 'fan'], ssd: ['lift', 'turn', 'open', 'ssd'] };
      let state = 'closed', timer = 0;
      function step() {
        const want = WANT[state];
        const raised = ORDER.filter(f => nas.classList.contains(f));
        const lower = raised.filter(f => want.indexOf(f) < 0).pop();
        const flag = lower || ORDER.find(f => want.indexOf(f) >= 0 && !nas.classList.contains(f));
        if (!flag) return;
        nas.classList.toggle(flag, !lower);
        shadow.classList.toggle('lift', nas.classList.contains('lift') && !nas.classList.contains('turn'));
        shadow.classList.toggle('turn', nas.classList.contains('turn'));
        labels.drives.classList.toggle('on', nas.classList.contains('fan'));
        labels.ssd.classList.toggle('on', nas.classList.contains('ssd'));
        timer = setTimeout(step, STEP[flag]);
      }
      function go(next) {
        if (!WANT[next]) return;
        state = next;
        clearTimeout(timer);
        Object.assign(st.goal, POSES[next]);
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-nas') === next)));
        if (note) note.textContent = notes[next];
        fig.setAttribute('data-state', next);
        step();
        st.kick();
      }
      buttons.forEach(b => b.addEventListener('click', () => go(b.getAttribute('data-nas'))));
      st.tap = () => go(state === 'closed' ? 'drives' : state === 'drives' ? 'ssd' : 'closed');

      /* drive activity: the disk lights flicker while the drives are in */
      const activity = $$('.nas-led.disk', body.faces.front);
      let flick = 0;
      st.tick = dt => {
        flick -= dt;
        if (flick <= 0) {
          flick = 0.06 + Math.random() * 0.22;
          activity.forEach(led => led.classList.toggle('blink', Math.random() < 0.35));
        }
        Object.keys(labels).forEach(key => {
          const [x, y, z] = ANCHOR[key];
          face(labels[key], x, y, z, st.cam);
        });
      };
      fig.setAttribute('data-state', state);
      st.draw();
    }

    const BUILD = { queue: buildQueue, nas: buildNas };
    figs.forEach(fig => {
      const build = BUILD[fig.getAttribute('data-model')];
      const view = $('.m3d-stage', fig);
      if (!build || !view) return;
      try {
        build(fig);
        fig.classList.add('live');
      } catch (err) {
        view.textContent = '';   // keep the fallback picture
      }
    });
  })();

  /* ================================ PLAYS ================================ */
  /* Ink drawings that play on a loop for every visitor. In Beyond the work,
     Barça: a striped number 10 dribbles past four defenders and the keeper
     while the commentary repeats "Ankara Messi", louder each time; and
     Lebanese basketball: shots from around the arc drop through the net,
     each arc stays behind as a faint trace, and Lebanon's score climbs. In
     Selected work, the crew: my agentic AI setup walking its six gates.
     Off screen or in a hidden tab they wait, then carry on. Without
     JavaScript, or if a play cannot start, the drawing shows the finished
     play. */
  (function plays() {
    const figs = $$('.play[data-play]');
    if (!figs.length) return;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const lerp = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
    const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const easeOut = t => { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); };
    const n1 = v => Math.round(v * 10) / 10;
    const line = pts => (pts.length ? 'M' + pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L') : '');
    function place(node, x, y, extra) {
      node.setAttribute('transform', 'translate(' + n1(x) + ' ' + n1(y) + ')' + (extra || ''));
    }

    /* tick(dt) runs every frame while the figure is on screen and the tab
       is visible; in between, the play simply waits where it was. */
    function animate(fig, tick) {
      let raf = 0, last = -1, inView = false;
      const running = () => inView && !motion.hidden;
      function frame(now) {
        raf = 0;
        const t = (typeof now === 'number' ? now : performance.now()) / 1000;
        const dt = last < 0 ? 0 : clamp(t - last, 0, 0.05);
        last = t;
        tick(dt);
        if (running()) raf = requestAnimationFrame(frame);
      }
      function kick() {
        if (running() && !raf) { last = -1; raf = requestAnimationFrame(frame); }
      }
      document.addEventListener('pf:motion', kick);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => entries.forEach(en => { inView = en.isIntersecting; kick(); })).observe(fig);
      } else {
        inView = true; kick();
      }
    }

    /* A smooth run through the waypoints (Catmull-Rom), sampled by length
       so a player moves along it at an even pace. marks[i] is the distance
       at waypoint i. */
    function route(pts) {
      const n = pts.length;
      const P = [[2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]].concat(pts,
        [[2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]]]);
      const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      const xy = [], len = [], marks = [0];
      for (let i = 1; i < P.length - 2; i++) {
        for (let k = i === 1 ? 0 : 1; k <= 24; k++) {
          const t = k / 24;
          const p = [cr(P[i - 1][0], P[i][0], P[i + 1][0], P[i + 2][0], t), cr(P[i - 1][1], P[i][1], P[i + 1][1], P[i + 2][1], t)];
          const q = xy[xy.length - 1];
          len.push(q ? len[len.length - 1] + Math.hypot(p[0] - q[0], p[1] - q[1]) : 0);
          xy.push(p);
        }
        marks.push(len[len.length - 1]);
      }
      const total = len[len.length - 1];
      function index(s) {
        let lo = 0, hi = len.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
        return lo;
      }
      function at(s) {
        s = clamp(s, 0, total);
        const i = index(s);
        return lerp(xy[i], xy[i + 1], (s - len[i]) / Math.max(1e-6, len[i + 1] - len[i]));
      }
      function upTo(s) {
        if (s <= 0) return '';
        return line(xy.slice(0, index(Math.min(s, total)) + 1).concat([at(s)]));
      }
      return { total, marks, at, upTo };
    }

    /* ---------------------------------------------------- Ankara Messi --- */
    /* The 10 runs the dashed brass line, touching the ball ahead every
       0.4 s. Each defender lunges at the line just too late, slides past and
       goes dashed; every one beaten adds a louder "Ankara Messi". The keeper
       comes out, dives the wrong way, and the net gives. */
    function messi(fig, svg) {
      const one = s => svg.querySelector(s);
      const cast = one('.fb-play'), ten = one('.fb-ten'), ball = one('.fb-ball'), trail = one('.fb-route'),
        shot = one('.fb-shot'), net = one('.fb-net'), keeper = one('.fb-gk');
      const defs = $$('.fb-def', svg), calls = $$('.fb-call', svg);
      if (!cast || !ten || !ball || !trail || !shot || !net || !keeper || defs.length !== 4 || calls.length !== 5) throw new Error('play markup');

      const run = route([[96, 394], [168, 406], [250, 412], [300, 372], [340, 320], [382, 322], [424, 364], [462, 330], [494, 250], [536, 236]]);
      /* each defender stands off the line, lunges at it and slides across */
      const DEF = [
        { at: 2, home: [248, 372], lunge: [247, 400], slide: [244, 425] },
        { at: 4, home: [342, 358], lunge: [341, 332], slide: [339, 307] },
        { at: 6, home: [421, 324], lunge: [423, 352], slide: [425, 377] },
        { at: 8, home: [501, 290], lunge: [497, 262], slide: [492, 236] }
      ];
      const GK = { home: [592, 240], out: [577, 242], dive: [586, 214] };
      const POST = [603, 262], BACK = [616, 262];
      /* where each call is written: its transform in the markup */
      const SPOTS = calls.map(c => (c.getAttribute('transform') || '').match(/-?\d+(\.\d+)?/g).map(Number));
      const START = 0.6, RUN = 5.6, SHOT = 0.3, FADE = 0.6, LOOP = 9.6;
      const STOP = run.total - 14;                 // the 10 stops just behind the ball
      const pace = u => (u < 0.12 ? u * u / 0.24 : u - 0.06) / 0.94;
      const tip = run.at(run.total), back = run.at(run.total - 10);
      const dir = [(tip[0] - back[0]) / 10, (tip[1] - back[1]) / 10];
      const restNet = net.getAttribute('d');
      let t = START - 0.4, first = true, said = [], scored = false, netMoving = false;

      function goalNet(amp, y0) {
        const bump = y => amp * Math.exp(-Math.pow((y - y0) / 16, 2));
        const ys = Array.from({ length: 11 }, (v, k) => 207.1 + k * 6.58);
        let d = ys.map(y => 'M604 ' + n1(y) + 'H' + n1(622 + bump(y))).join('');
        [1 / 3, 2 / 3, 1].forEach(f => { d += line(ys.map(y => [604 + 18 * f + bump(y) * f, y])); });
        return d;
      }
      function reset() {
        said = []; scored = false;
        fig.classList.remove('scored');
        defs.concat(keeper).forEach(d => d.classList.remove('beaten'));
        shot.setAttribute('d', '');
      }

      function tick(dt) {
        t += dt;
        if (t >= LOOP) { t -= LOOP; first = false; reset(); }
        const u = clamp((t - START) / RUN, 0, 1), s = STOP * pace(u), ts = t - START - RUN;
        const fade = t > LOOP - FADE ? 1 - smooth((t - LOOP + FADE) / FADE) : first ? 1 : smooth(t / START);
        cast.setAttribute('opacity', fade.toFixed(3));

        /* the 10, and the line he has run */
        let me = run.at(s);
        if (ts > 0) { const k = 22 * easeOut(ts / 0.8); me = [me[0] + dir[0] * k, me[1] + dir[1] * k]; }
        place(ten, me[0], me[1]);
        trail.setAttribute('d', run.upTo(s));

        /* the ball: rolled ahead with each touch, then shot low at the far post */
        let b;
        if (ts < 0) {
          const ph = (Math.max(0, t - START) / 0.4) % 1;
          b = run.at(Math.min(run.total, s + 9 + 44 * ph * (1 - ph)));
        } else if (ts < SHOT) {
          b = lerp(tip, POST, easeOut(ts / SHOT));
        } else {
          b = lerp(POST, BACK, easeOut((ts - SHOT) / 0.14));
        }
        place(ball, b[0], b[1]);
        if (ts >= 0) shot.setAttribute('d', line([tip, b]));

        /* the defenders: a lunge as he arrives, a slide once he is past */
        DEF.forEach((d, i) => {
          const gap = s - run.marks[d.at];
          const past = gap > 3;
          const p = past ? lerp(d.lunge, d.slide, smooth((gap - 3) / 46)) : lerp(d.home, d.lunge, smooth((gap + 64) / 56));
          place(defs[i], p[0], p[1]);
          defs[i].classList.toggle('beaten', past);
          if (past && said[i] === undefined) said[i] = t;
        });

        /* the keeper comes out to narrow the angle, then dives the wrong way */
        let k = lerp(GK.home, GK.out, smooth((s - run.marks[8] - 10) / 60)), pose = '';
        if (ts > 0) {
          const dive = smooth(ts / 0.32);
          k = lerp(GK.out, GK.dive, dive);
          pose = ' rotate(' + n1(-30 * dive) + ') scale(1 ' + (1 - 0.22 * dive).toFixed(3) + ')';
        }
        place(keeper, k[0], k[1], pose);
        keeper.classList.toggle('beaten', ts > 0.12);

        /* the goal: the mouth turns brass, the net bulges and settles */
        if (ts >= SHOT && !scored) { scored = true; said[4] = t; fig.classList.add('scored'); }
        const since = ts - SHOT;
        if (scored && since < 2.4) {
          net.setAttribute('d', goalNet(7 * Math.exp(-since / 0.5) * Math.cos(since * 8), BACK[1]));
          netMoving = true;
        } else if (netMoving) {
          net.setAttribute('d', restNet);
          netMoving = false;
        }

        /* the commentary: each call lands a little larger, then settles */
        calls.forEach((c, i) => {
          if (said[i] === undefined) { c.setAttribute('opacity', '0'); return; }
          const age = t - said[i], grow = 1 + 0.3 * (1 - easeOut(age / 0.3));
          c.setAttribute('opacity', clamp(age / 0.14, 0, 1).toFixed(2));
          place(c, SPOTS[i][0], SPOTS[i][1], grow > 1.001 ? ' scale(' + grow.toFixed(3) + ')' : '');
        });
      }
      reset();
      tick(0);
      return tick;
    }

    /* --------------------------------------------- Lebanese basketball --- */
    /* The hoop from the side at 66 px to the metre: rim at 3.05 m, the
       three-point line at 6.75 m. The ball is dribbled twice, rises, and
       flies on a true parabola (g = 9.81 m/s²) through the rim; the arc is
       traced in brass as it flies, then kept as a fading trace. */
    function hoops(fig, svg) {
      const one = s => svg.querySelector(s);
      const ball = one('.hp-ball'), now = one('.hp-now'), net = one('.hp-net'), pts = one('.hp-pts'), plus = one('.hp-plus');
      const o1 = one('.hp-old.o1'), o2 = one('.hp-old.o2'), o3 = one('.hp-old.o3');
      if (!ball || !now || !net || !pts || !plus || !o1 || !o2 || !o3) throw new Error('play markup');

      const FLOOR = 420, K = 66, G = 9.81 * K, R = 8.5, RIM = { x: 512, y: 219 }, HAND = FLOOR - 1.05 * K;
      /* metres from the rim, top of the arc in metres, points */
      const SHOTS = [[6.9, 4.55, 3], [7.1, 4.8, 3], [4.6, 4.15, 2], [6.75, 4.6, 3]];
      const BOUNCE = 0.42, IN = 0.25, RISE = 0.34, NET = 0.16, AFTER = 1.3, OUT = 0.3;
      const restNet = net.getAttribute('d');
      let n = 0, t = 0, clock = 0, score = 0, spin = 0, sunk = false, loose = null, scoredAt = -9, netMoving = false;
      let plan = aim(SHOTS[0]);

      function aim(s) {
        const x0 = RIM.x - s[0] * K, y0 = FLOOR - 2.55 * K, top = FLOOR - s[1] * K, yT = RIM.y - 1;
        const vy = Math.sqrt(2 * G * (y0 - top)), T = vy / G + Math.sqrt(2 * (yT - top) / G);
        const release = 2 * BOUNCE + RISE, land = release + T;
        return { x0, y0, vy, vx: (RIM.x - x0) / T, T, pts: s[2], release, land, done: land + NET + AFTER };
      }
      /* the arc so far: a parabola is a quadratic curve, so one Q does it */
      function arc(tau) {
        const x = plan.x0 + plan.vx * tau, y = plan.y0 - plan.vy * tau + 0.5 * G * tau * tau;
        return 'M' + n1(plan.x0) + ' ' + n1(plan.y0) + 'Q' + n1(plan.x0 + plan.vx * tau / 2) + ' ' + n1(plan.y0 - plan.vy * tau / 2) + ' ' + n1(x) + ' ' + n1(y);
      }
      function hoopNet(stretch, flare, sway) {
        const bottom = 246 + 9 * stretch, hw = 9 * (1 + flare);
        const cords = [-2, -1, 0, 1, 2].map(j => {
          const tx = RIM.x + j * 7.5, bx = RIM.x + sway + j * hw / 2;
          return [0, 1 / 3, 2 / 3, 1].map(f => [mix(tx, bx, f) + j * flare * 3 * Math.sin(Math.PI * f), mix(RIM.y, bottom, f)]);
        });
        let d = cords.map(c => line([c[0], c[3]])).join('');
        for (let j = 0; j < 4; j++) d += line([cords[j][0], cords[j + 1][1], cords[j][2], cords[j + 1][3]]);
        return d + line([cords[0][3], cords[4][3]]);
      }
      function sink() {
        sunk = true;
        score += plan.pts;
        pts.textContent = String(score);
        plus.textContent = '+' + plan.pts;
        scoredAt = clock;
        now.setAttribute('d', arc(plan.T));
      }

      function tick(dt) {
        t += dt; clock += dt;
        if (t >= plan.done) {
          t -= plan.done;
          n = (n + 1) % SHOTS.length;
          plan = aim(SHOTS[n]);
          o3.setAttribute('d', o2.getAttribute('d') || '');
          o2.setAttribute('d', o1.getAttribute('d') || '');
          o1.setAttribute('d', now.getAttribute('d') || '');
          now.setAttribute('d', '');
          if (score >= 90) { score = 0; pts.textContent = '0'; [o1, o2, o3].forEach(p => p.setAttribute('d', '')); }
          sunk = false; loose = null;
        }
        let x, y;
        if (t < 2 * BOUNCE) {                       // two dribbles on the spot
          const ph = (t % BOUNCE) / BOUNCE;
          x = plan.x0 - 16; y = FLOOR - R - (FLOOR - R - HAND) * Math.abs(Math.cos(Math.PI * ph));
        } else if (t < plan.release) {              // the rise into the shot
          const p = easeOut((t - 2 * BOUNCE) / RISE);
          x = mix(plan.x0 - 16, plan.x0, p); y = mix(HAND, plan.y0, p);
        } else if (t < plan.land) {                 // the flight, with backspin
          const tau = t - plan.release;
          x = plan.x0 + plan.vx * tau; y = plan.y0 - plan.vy * tau + 0.5 * G * tau * tau;
          now.setAttribute('d', arc(tau));
          spin -= 720 * dt;
        } else if (t < plan.land + NET) {           // through the net
          if (!sunk) sink();
          const p = (t - plan.land) / NET;
          x = RIM.x + 2 * p; y = mix(RIM.y - 1, 256.5, p);
          spin -= 300 * dt;
        } else {                                    // dropped, bouncing, rolling
          if (!sunk) sink();
          if (!loose) loose = { x: RIM.x + 2, y: 256.5, vx: 26, vy: 180 };
          loose.vy += G * dt; loose.x += loose.vx * dt; loose.y += loose.vy * dt;
          if (loose.y > FLOOR - R) {
            loose.y = FLOOR - R;
            loose.vy = Math.abs(loose.vy) > 60 ? -Math.abs(loose.vy) * 0.56 : 0;
            loose.vx *= 0.85;
          }
          x = loose.x; y = loose.y;
          spin += loose.vx / R * 57.3 * dt;
        }
        const op = t < IN ? t / IN : t > plan.done - OUT ? (plan.done - t) / OUT : 1;
        ball.setAttribute('opacity', clamp(op, 0, 1).toFixed(2));
        place(ball, x, y, ' rotate(' + n1(spin % 360) + ')');

        /* the net stretches as the ball goes through, then springs back */
        const since = clock - scoredAt;
        const inside = t >= plan.land && t < plan.land + NET;
        const stretch = since >= 0 && since < 1.6 ? Math.exp(-since / 0.3) * Math.cos(since * 11) : 0;
        if (inside || Math.abs(stretch) > 0.01) {
          net.setAttribute('d', hoopNet(Math.max(-0.25, stretch), inside ? 0.35 : 0, 1.5 * stretch));
          netMoving = true;
        } else if (netMoving) {
          net.setAttribute('d', restNet);
          netMoving = false;
        }

        /* the points rise off the rim and fade */
        const shown = since >= 0 && since < 1.2;
        plus.setAttribute('opacity', shown ? (since < 0.6 ? 1 : 1 - smooth((since - 0.6) / 0.6)).toFixed(2) : '0');
        place(plus, 566, 150 - 14 * easeOut(since / 1.2));
      }
      /* start clean: no arcs yet, nothing on the board */
      [o1, o2, o3, now].forEach(p => p.setAttribute('d', ''));
      pts.textContent = '0';
      tick(0);
      return tick;
    }

    /* ----------------------------------------------------------- the crew --- */
    /* Selected work: the agentic setup I run heavy projects through, drawn
       as a ledger. Each round the orchestrator reads STATUS.md, then the
       brass marker walks the six gates. At each gate the agents that own it
       light up and do their part: three drafters plan, a routine task
       escalates to Opus, three adversaries hand a finding to three blind
       verifiers (two of three must reproduce it), the checkers report to
       the lead, who stamps the ship, and the ship-check tags a release.
       Every gate is written into the ledger and ticked before the marker
       moves on. An 18 s round, and each one ships the next version. */
    function crew(fig, svg) {
      const one = s => svg.querySelector(s);
      const token = one('.cw-token'), fill = one('.cw-fill'), up = one('.cw-up'), verdict = one('.cw-verdict'),
        stamp = one('.cw-stamp'), tag = one('.cw-tag'), version = one('.cw-tag text');
      const gates = $$('.cw-gate', svg), ticks = $$('.cw-tick', svg), msgs = $$('.cw-msg', svg);
      const votes = $$('.cw-vote', svg).map(v => ({ yes: v.querySelector('.cw-yes'), no: v.querySelector('.cw-no') }));
      const team = {};
      $$('.cw-agent[data-a]', svg).forEach(node => {
        const name = node.getAttribute('data-a');
        (team[name] = team[name] || []).push(node);
      });
      /* who works when: [gate, from, to, stagger], in seconds after the
         marker reaches the gate; a group's members start one stagger apart */
      const SHIFT = {
        orch: [0, 0.45, 1.1, 0], draft: [1, 0.1, 1.2, 0.2],
        hard: [2, 0.15, 1.9, 0], build: [2, 0.2, 0.9, 0], test: [2, 1.2, 1.9, 0],
        adv: [3, 0.1, 1.1, 0.15], ver: [3, 1.35, 2.5, 0.12],
        check: [4, 0.1, 1, 0.1], docs: [4, 0.3, 1, 0], lead: [4, 1.2, 1.95, 0],
        ship: [5, 0.1, 1.1, 0]
      };
      if (!token || !fill || !up || !verdict || !stamp || !tag || !version || gates.length !== 6 || ticks.length !== 6 ||
        msgs.length !== 3 || votes.length !== 3 || votes.some(v => !v.yes || !v.no) ||
        Object.keys(SHIFT).some(name => !team[name])) throw new Error('play markup');

      const ROW = [116, 180, 244, 308, 372, 436], RAIL = 34, LEDGER = 584;
      const WORK = [1.5, 1.7, 2.4, 3, 2.4, 1.6], MOVE = 0.5, HOLD = 2, FADE = 0.6;
      const at = [], off = [];                    // when the marker reaches and leaves each gate
      for (let g = 0, s = 0.3; g < 6; s += WORK[g] + MOVE, g++) { at.push(s); off.push(s + WORK[g]); }
      const LOOP = off[5] + HOLD + FADE;
      const lineTo = (x0, y0, x1, y1) => u => [mix(x0, x1, u), mix(y0, y1, u)];
      const curve = (p, q, r) => u => [
        (1 - u) * (1 - u) * p[0] + 2 * (1 - u) * u * q[0] + u * u * r[0],
        (1 - u) * (1 - u) * p[1] + 2 * (1 - u) * u * q[1] + u * u * r[1]
      ];
      /* messages in flight: [gate, from, to, path]; at most three at once */
      const MSG = [
        [0, 0.05, 0.55, lineTo(LEDGER, ROW[0], 221, ROW[0])],      // every session starts by reading the ledger
        [2, 0.6, 1.1, curve([447, 236], [398, 204], [350, 236])],   // a routine task escalates to Opus
        [3, 0.85, 1.35, lineTo(375, ROW[3], 433, ROW[3])],          // the verifiers get the repro steps, nothing else
        [4, 0.75, 1.3, lineTo(459, ROW[4], 221, ROW[4])],           // the checkers' verdicts reach the lead
        [4, 0.8, 1.27, lineTo(344, ROW[4], 221, ROW[4])],
        [4, 0.85, 1.24, lineTo(318, ROW[4], 221, ROW[4])]
      ];
      /* and every gate is written into the ledger before the marker moves on;
         each record leaves from the end of its row's work, so it never
         crosses the verdict or the stamp */
      [221, 247, 490, 556, 290, 308].forEach((x, g) => MSG.push([g, WORK[g] - 0.6, WORK[g] - 0.2, lineTo(x, ROW[g], LEDGER, ROW[g])]));
      const STAMP = stamp.getAttribute('transform') || '';
      let t = 0, round = 0;

      function markerY() {
        for (let g = 0; g < 6; g++) {
          if (t < at[g]) return g ? mix(ROW[g - 1], ROW[g], smooth((t - off[g - 1]) / MOVE)) : ROW[0];
          if (t <= off[g]) return ROW[g];
        }
        return ROW[5];
      }
      function draw() {
        const k = 1 - smooth((t - LOOP + FADE) / FADE);             // the finished round fades at the end
        const y = markerY();
        place(token, RAIL, y);
        token.setAttribute('opacity', Math.min(smooth(t / at[0]), 1 - smooth((t - off[5]) / 0.4)).toFixed(2));
        fill.setAttribute('stroke-dashoffset', (1 - (y - ROW[0]) / (ROW[5] - ROW[0])).toFixed(4));
        fill.setAttribute('opacity', k.toFixed(2));
        gates.forEach((gate, g) => gate.classList.toggle('done', t >= off[g] && t < LOOP - FADE));
        ticks.forEach((tick, g) => tick.setAttribute('opacity', (smooth((t - off[g] + 0.2) / 0.2) * k).toFixed(2)));
        Object.keys(SHIFT).forEach(name => {
          const [g, from, to, step] = SHIFT[name];
          team[name].forEach((node, i) => node.classList.toggle('on', t >= at[g] + from + i * step && t < at[g] + to));
        });
        let slot = 0;
        MSG.forEach(([g, from, to, path]) => {
          const u = (t - at[g] - from) / (to - from);
          if (u < 0 || u > 1 || slot >= msgs.length) return;
          const p = path(smooth(u)), node = msgs[slot++];
          place(node, p[0], p[1]);
          node.setAttribute('opacity', Math.min(1, u * 8, (1 - u) * 8).toFixed(2));
        });
        for (; slot < msgs.length; slot++) msgs[slot].setAttribute('opacity', '0');
        up.setAttribute('opacity', (smooth((t - at[2] - 0.45) / 0.3) * k).toFixed(2));
        const nay = (round + 2) % 3;                                // the verifier who cannot reproduce it
        votes.forEach((v, i) => {
          const o = (smooth((t - at[3] - 1.6 - i * 0.2) / 0.15) * k).toFixed(2);
          v.yes.setAttribute('opacity', i === nay ? '0' : o);
          v.no.setAttribute('opacity', i === nay ? o : '0');
        });
        verdict.setAttribute('opacity', (smooth((t - at[3] - 2.25) / 0.2) * k).toFixed(2));
        const s = smooth((t - at[4] - 1.55) / 0.18);                 // the lead's stamp comes down
        stamp.setAttribute('opacity', (s * k).toFixed(2));
        stamp.setAttribute('transform', STAMP + ' scale(' + (1.35 - 0.35 * s).toFixed(3) + ')');
        tag.setAttribute('opacity', (smooth((t - at[5] - 0.6) / 0.3) * k).toFixed(2));
      }
      function tick(dt) {
        t += dt;
        if (t >= LOOP) { t -= LOOP; round += 1; version.textContent = 'v1.' + round + '.0'; }
        draw();
      }
      /* each round starts clean: no gate passed, nothing ticked, no release */
      version.textContent = 'v1.0.0';
      draw();
      return tick;
    }

    const PLAY = { messi, hoops, crew };
    figs.forEach(fig => {
      const play = PLAY[fig.getAttribute('data-play')];
      const svg = $('svg', fig);
      if (!play || !svg) return;
      const finished = svg.innerHTML;
      try {
        const tick = play(fig, svg);
        animate(fig, tick);
        fig.classList.add('live');
      } catch (err) {
        svg.innerHTML = finished;                  // keep the finished play
        fig.classList.remove('scored');
      }
    });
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
