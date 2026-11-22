/* Ambient layer: day/night theme, a quiet "automation running in the background" canvas with the sky
   (sun and birds by day, moon, stars and the odd meteor at night), and a custom cursor.
   Everything sits behind the content or follows the pointer; nothing here changes how the page works. */
(() => {
  const root = document.documentElement;
  const KEY = 'site-theme';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const meta = document.querySelector('meta[name="theme-color"]');
  const isNight = () => root.dataset.theme === 'night';

  /* ---------------- theme ---------------- */
  const btn = document.getElementById('themeBtn');
  function paintBtn() {
    if (!btn) return;
    const n = isNight();
    btn.setAttribute('aria-pressed', n);
    btn.setAttribute('aria-label', n ? 'Switch to day mode' : 'Switch to night mode');
    btn.title = n ? 'Day mode' : 'Night mode';
  }
  function apply(t) {
    root.dataset.theme = t;
    if (meta) meta.content = t === 'night' ? '#0B0E14' : '#F3EFE6';
    paintBtn(); sky.flip(t);
  }
  /* the new theme opens as a circle from the switch (View Transitions); without that, it simply swaps.
     Nothing is left half-way if the animation can't run. */
  function setTheme(t, save, from) {
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    if (reduce || !document.startViewTransition || document.hidden) { apply(t); return; }
    const x = from ? from.x : innerWidth - 60, y = from ? from.y : 40;
    root.style.setProperty('--vt-x', x + 'px'); root.style.setProperty('--vt-y', y + 'px');
    root.style.setProperty('--vt-r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    try { document.startViewTransition(() => apply(t)); } catch (e) { apply(t); }
    // if the page can't draw a frame (background tab, busy device), switch anyway
    setTimeout(() => { if (root.dataset.theme !== t) apply(t); }, 250);
  }
  if (btn) btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect();
    setTheme(isNight() ? 'day' : 'night', true, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  });
  if (meta && isNight()) meta.content = '#0B0E14';
  paintBtn();

  /* ---------------- the canvas ---------------- */
  const cv = document.createElement('canvas');
  cv.className = 'amb-canvas'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const cx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, docH = 0;
  const mouse = { x: -999, y: -999 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  // quality: 1 = full, drops to .5 / .3 by itself when frames get slow (see frame())
  let Q = 1;
  // soft glows are drawn once into small images and stamped, instead of building gradients every frame
  const sprites = {};
  function glow(rgb) {
    if (sprites[rgb]) return sprites[rgb];
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sprites[rgb] = c);
  }
  function cloudSprite() {
    if (sprites.cloud) return sprites.cloud;
    const c = document.createElement('canvas'); c.width = 200; c.height = 110; const g = c.getContext('2d');
    g.filter = 'blur(10px)'; g.fillStyle = '#fff'; g.beginPath();
    [[60, 60, 24], [86, 50, 28], [114, 60, 22], [88, 68, 24]].forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.29); });
    g.fill(); return (sprites.cloud = c);
  }

  /* the data current: soft particles drifting along slow flowing curves across the whole page.
     They curl around the cursor, stretch into streaks when the page scrolls, and now and then one
     carries an orange spark. Night: they glow like fireflies. */
  let parts = [], lastSY = scrollY, scrollV = 0;
  function buildFlows() {
    const n = Math.round(Math.min(90, Math.max(28, W * H / 15000)) * (Q < 1 ? .55 : 1));
    parts = Array.from({ length: n }, () => newPart(true));
  }
  function newPart(anywhere) {
    return { x: anywhere ? Math.random() * W : -10, y: Math.random() * H, vx: 0, vy: 0,
      r: rnd(1.1, 2.6), a: rnd(.35, 1), spark: Math.random() < .07, age: anywhere ? rnd(0, 10) : 0, max: rnd(7, 15), life: rnd(0, 6.3), sp: rnd(.7, 1.3), o: rnd(-.6, .6) };
  }
  // a smooth, slowly changing direction field (cheap layered waves, no noise library)
  const angleAt = (x, y, t) => Math.sin(x * .0019 + t * .07) * 1.3 + Math.cos(y * .0024 - t * .05) * 1.1 + Math.sin((x - y) * .0009 + t * .03) * .9;
  function drawFlows(dt, sy, t) {
    const night = isNight();
    const dy = sy - lastSY; lastSY = sy;
    scrollV += ((dt > 0 ? dy / dt : 0) - scrollV) * Math.min(1, dt * 6);
    const sv = Math.max(-2400, Math.min(2400, scrollV));
    const ink = night ? '226,232,255' : '40,34,24', spark = '255,106,50';
    const k = W < 700 ? .6 : 1; // phones: softer, text sits everywhere there
    if (night) cx.globalCompositeOperation = 'lighter';
    cx.lineCap = 'round';
    for (const p of parts) {
      const ang = angleAt(p.x, p.y + sy * .35, t) + p.o;
      let fx = Math.cos(ang) * 22 + 14, fy = Math.sin(ang) * 22;
      // the cursor: a gentle whirl, pulling particles into an orbit
      const mx = mouse.x - p.x, my = mouse.y - p.y, d2 = mx * mx + my * my;
      let near = 0;
      if (d2 < 48000) { const d = Math.sqrt(d2) || 1; near = 1 - d / 219; fx += (-my / d * 120 + mx / d * 28) * near; fy += (mx / d * 120 + my / d * 28) * near; }
      const e = Math.min(1, dt * 2.2);
      p.vx += (fx * p.sp - p.vx) * e; p.vy += (fy * p.sp - p.vy) * e;
      if (!reduce) { p.x += p.vx * dt; p.y += p.vy * dt - dy * .35; }
      p.life += dt; p.age += dt;
      if (p.age > p.max) { Object.assign(p, newPart(true)); p.age = 0; }
      if (p.x > W + 20 || p.x < -30 || p.y < -40 || p.y > H + 40) { Object.assign(p, newPart(false)); if (dy > 4) { p.x = Math.random() * W; p.y = H + 20; } else if (dy < -4) { p.x = Math.random() * W; p.y = -20; } }
      const tw = (.65 + .35 * Math.sin(p.life * 1.7)) * Math.sin(Math.min(1, p.age / p.max) * Math.PI);
      let al = (night ? .5 : .42) * p.a * tw * k + near * (night ? .45 : .35);
      const col = p.spark ? spark : ink;
      if (p.spark) al = Math.min(1, al * (night ? 1.7 : 2.2));
      // streak: longer when the page is scrolling or the particle is fast
      const sl = .16 + Math.min(.5, Math.abs(sv) / 3000);
      const tx = p.x - p.vx * sl, ty = p.y - p.vy * sl + sv * sl * .06;
      cx.strokeStyle = `rgba(${col},${al})`; cx.lineWidth = p.r;
      cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(p.x, p.y); cx.stroke();
      if ((night || p.spark) && Q > .4) {
        const R = p.r * 5; cx.globalAlpha = Math.min(1, al * .5);
        cx.drawImage(glow(col), p.x - R, p.y - R, R * 2, R * 2); cx.globalAlpha = 1;
      }
    }
    // faint threads between close neighbours near the cursor: the "network" forms where you look
    if (mouse.x > -100 && Q >= 1) {
      const close = parts.filter(p => Math.hypot(mouse.x - p.x, mouse.y - p.y) < 200);
      cx.lineWidth = .7;
      for (let i = 0; i < close.length; i++) for (let j = i + 1; j < close.length; j++) {
        const a = close[i], b = close[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 70) { cx.strokeStyle = `rgba(${night ? '255,138,92' : '255,79,26'},${(1 - d / 70) * (night ? .28 : .22)})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
      }
    }
    cx.globalCompositeOperation = 'source-over';
  }

  /* sky */
  const sky = {
    mode: isNight() ? 'night' : 'day', fade: 1, dim: 1, dimTo: 1,
    stars: [], birds: [], nextBirds: rnd(2, 6), meteor: null, nextMeteor: rnd(4, 10), clouds: [],
    flip(t) { if (t !== this.mode) { this.mode = t; this.fade = 0; this.birds = []; this.meteor = null; this.nextBirds = rnd(1, 3); this.nextMeteor = rnd(2, 6); } },
  };
  function buildSky() {
    sky.stars = Array.from({ length: Math.round(Math.min(140, W * H / 9000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: rnd(.4, 1.5), a: rnd(.25, .9), s: rnd(.6, 2.2), p: Math.random() * 6.3 }));
    sky.clouds = Array.from({ length: 2 }, (_, i) => ({ x: rnd(0, W), y: rnd(110, H * .3), s: rnd(.8, 1.2), v: rnd(4, 8) * (i % 2 ? 1 : .7) }));
  }

  function resize() {
    DPR = Math.min(1.5, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    docH = document.documentElement.scrollHeight;
    buildFlows(); buildSky();
  }

  /* silk ribbons: bands of fine lines sweeping across the page, slowly twisting, carrying glowing pulses */
  const ribbons = [
    { y0: .22, amp: 70, f: .0032, s: .22, ph: 0, lines: 8, gap: 6, hot: false },
    { y0: .62, amp: 95, f: .0022, s: -.16, ph: 2.1, lines: 10, gap: 5.4, hot: true },
    { y0: 1.05, amp: 60, f: .0041, s: .27, ph: 4.2, lines: 6, gap: 7, hot: false },
  ].map(r => ({ ...r, pulses: [{ u: Math.random(), v: rnd(.05, .09) }, { u: Math.random(), v: rnd(.04, .07) }] }));
  function ribbonY(r, x, i, t, base) {
    const tw = Math.sin(x * .0016 + t * .35 + r.ph) ; // the twist: lines bunch up and fan out
    return base + Math.sin(x * r.f + t * r.s + r.ph) * r.amp + Math.sin(x * r.f * 2.3 - t * r.s * 1.4) * r.amp * .28 + (i - r.lines / 2) * r.gap * (1.15 + tw);
  }
  function drawRibbons(dt, sy, t) {
    const night = isNight(), span = H + 520;
    const ink = night ? '205,214,255' : '60,48,30', hot = '255,96,40';
    const k = W < 700 ? .55 : 1, step = W < 700 ? 30 : 34;
    if (night) cx.globalCompositeOperation = 'lighter';
    for (const r of ribbons) {
      // ribbons drift past slower than the page (parallax) and wrap around
      let base = ((r.y0 * span - sy * .32) % span + span) % span - 260;
      if (base < -260 || base > H + 260) continue;
      const col = r.hot ? hot : ink, key = W + col;
      if (r.key !== key) { // one fade-at-the-ends gradient per ribbon, rebuilt only on resize or theme change
        r.key = key; r.grad = cx.createLinearGradient(0, 0, W, 0);
        r.grad.addColorStop(0, `rgba(${col},0)`); r.grad.addColorStop(.18, `rgba(${col},1)`); r.grad.addColorStop(.82, `rgba(${col},1)`); r.grad.addColorStop(1, `rgba(${col},0)`);
      }
      cx.strokeStyle = r.grad; cx.lineWidth = 1.1;
      const every = Q >= 1 ? 1 : 2;
      for (let i = 0; i < r.lines; i += every) {
        const edge = 1 - Math.abs(i - r.lines / 2) / (r.lines / 2); // brighter in the middle of the band
        cx.globalAlpha = (night ? .1 : .1) * (.35 + edge) * k * (r.hot ? (night ? 1.25 : 1) : 1);
        cx.beginPath();
        for (let x = -20; x <= W + 20; x += step) { const y = ribbonY(r, x, i, t, base); x < 0 ? cx.moveTo(x, y) : cx.lineTo(x, y); }
        cx.stroke();
      }
      cx.globalAlpha = 1;
      // pulses running along the middle of the band
      for (const p of r.pulses) {
        if (!reduce) p.u = (p.u + p.v * dt) % 1.15;
        if (p.u > 1) continue;
        const x = p.u * W, y = ribbonY(r, x, r.lines / 2, t, base);
        const fade = Math.sin(Math.min(1, p.u) * Math.PI);
        const rad = 26;
        cx.globalAlpha = (night ? .5 : .38) * fade * k; cx.drawImage(glow(hot), x - rad, y - rad, rad * 2, rad * 2); cx.globalAlpha = 1;
        // a short comet tail along the curve
        cx.strokeStyle = `rgba(${hot},${.55 * fade * k})`; cx.lineWidth = 2; cx.lineCap = 'round';
        cx.beginPath(); for (let j = 0; j <= 8; j++) { const xx = x - j * 9, yy = ribbonY(r, xx, r.lines / 2, t, base); j ? cx.lineTo(xx, yy) : cx.moveTo(xx, yy); } cx.stroke();
        cx.fillStyle = `rgba(255,${night ? 230 : 220},200,${.9 * fade * k})`; cx.beginPath(); cx.arc(x, y, 2.2, 0, 6.29); cx.fill();
      }
    }
    cx.globalCompositeOperation = 'source-over';
  }

  function drawBird(b, t) {
    const flap = Math.sin(t * b.f + b.p) * 4 * b.s, s = b.s;
    cx.beginPath();
    cx.moveTo(b.x - 9 * s, b.y - flap);
    cx.quadraticCurveTo(b.x - 4 * s, b.y - 3 * s - flap * .3, b.x, b.y);
    cx.quadraticCurveTo(b.x + 4 * s, b.y - 3 * s - flap * .3, b.x + 9 * s, b.y - flap);
    cx.stroke();
  }

  /* the sun or moon steps back when text or a card scrolls over it, so it never fights the content */
  const BUSY = 'p,h1,h2,h3,h4,li,a,button,img,video,input,textarea,label,.case,.rev,.svc,.step,.card,.trust-card,.sol,.chip,.tag,[data-r]';
  // phones have no empty margins: a smaller, softer sun or moon tucked into the corner under the nav
  function sunSpot() { return W < 700 ? { x: W - 44, y: 104, k: .62, soft: .55 } : { x: W - Math.min(130, W * .14), y: 118, k: 1, soft: 1 }; }
  setInterval(() => {
    if (document.hidden) return;
    const c = sunSpot(); let busy = false;
    for (const [dx, dy] of [[0, 0], [-30, 0], [30, 0], [0, -30], [0, 30]]) {
      const el = document.elementFromPoint(c.x + dx, c.y + dy);
      if (el && el.closest && el.closest(BUSY) && !el.closest('.nav')) { busy = true; break; }
    }
    sky.dimTo = busy ? .22 : 1;
  }, 300);
  function drawSky(dt, t) {
    sky.fade = Math.min(1, sky.fade + dt * 1.2);
    sky.dim += (sky.dimTo - sky.dim) * Math.min(1, dt * 3);
    const spot = sunSpot(), night = sky.mode === 'night', a = sky.fade * sky.dim * spot.soft;
    const { x: sx, y: syy } = spot;
    cx.save(); cx.translate(sx, syy); cx.scale(spot.k, spot.k); cx.translate(-sx, -syy);
    if (!night) {
      // sun: a warm glow, slow rays
      const g = cx.createRadialGradient(sx, syy, 0, sx, syy, 260);
      g.addColorStop(0, `rgba(255,196,92,${.42 * a})`); g.addColorStop(.18, `rgba(255,170,70,${.18 * a})`); g.addColorStop(1, 'rgba(255,170,70,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(sx, syy, 260, 0, 6.29); cx.fill();
      cx.save(); cx.translate(sx, syy); cx.rotate(t * .03);
      cx.strokeStyle = `rgba(255,170,60,${.16 * a})`; cx.lineWidth = 2; cx.lineCap = 'round';
      for (let i = 0; i < 12; i++) { cx.rotate(Math.PI / 6); cx.beginPath(); cx.moveTo(0, 38 + Math.sin(t * 1.2 + i) * 3); cx.lineTo(0, 52 + Math.sin(t * 1.2 + i) * 4); cx.stroke(); }
      cx.restore();
      const c = cx.createRadialGradient(sx - 7, syy - 7, 4, sx, syy, 28);
      c.addColorStop(0, `rgba(255,236,170,${.85 * a})`); c.addColorStop(1, `rgba(255,178,64,${.7 * a})`);
      cx.fillStyle = c; cx.beginPath(); cx.arc(sx, syy, 28, 0, 6.29); cx.fill();
      cx.restore();
      // soft clouds drifting
      for (const k of sky.clouds) {
        k.x += k.v * dt * (reduce ? 0 : 1); if (k.x - 140 * k.s > W) k.x = -160 * k.s;
        cx.globalAlpha = .28 * sky.fade; cx.drawImage(cloudSprite(), k.x - 60 * k.s, k.y - 60 * k.s, 200 * k.s, 110 * k.s); cx.globalAlpha = 1;
      }
      // birds: a small flock now and then
      sky.nextBirds -= dt;
      if (sky.nextBirds <= 0 && !reduce) {
        const n = 2 + Math.floor(Math.random() * 4), y = rnd(70, H * .42), v = rnd(38, 60), dir = Math.random() < .7 ? 1 : -1, s = rnd(.8, 1.2);
        for (let i = 0; i < n; i++) sky.birds.push({ x: dir > 0 ? -30 - i * rnd(18, 30) : W + 30 + i * rnd(18, 30), y: y + rnd(-18, 18) + (i % 2) * 10, v: v * rnd(.92, 1.08) * dir, s: s * rnd(.75, 1), f: rnd(7, 10), p: Math.random() * 6, dy: rnd(-3, 3) });
        sky.nextBirds = rnd(9, 18);
      }
      cx.strokeStyle = `rgba(40,36,28,${.38 * sky.fade})`; cx.lineWidth = 1.4; cx.lineCap = 'round';
      sky.birds = sky.birds.filter(b => { b.x += b.v * dt; b.y += Math.sin(t * .8 + b.p) * .15 + b.dy * dt; drawBird(b, t); return b.x > -80 && b.x < W + 80; });
    } else {
      cx.restore();
      // stars
      for (const s of sky.stars) {
        const tw = reduce ? s.a : s.a * (.55 + .45 * Math.sin(t * s.s + s.p));
        cx.fillStyle = `rgba(236,232,221,${tw * sky.fade})`; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.29); cx.fill();
        if (s.r > 1.3) { cx.strokeStyle = `rgba(236,232,221,${tw * sky.fade * .35})`; cx.lineWidth = .6; cx.beginPath(); cx.moveTo(s.x - 4, s.y); cx.lineTo(s.x + 4, s.y); cx.moveTo(s.x, s.y - 4); cx.lineTo(s.x, s.y + 4); cx.stroke(); }
      }
      // moon: a crescent first, then its glow slipped in behind (so the dark side stays sky)
      cx.save(); cx.translate(sx, syy); cx.scale(spot.k, spot.k); cx.translate(-sx, -syy);
      cx.save();
      cx.beginPath(); cx.arc(sx, syy, 26, 0, 6.29); cx.clip();
      const m = cx.createRadialGradient(sx - 10, syy - 10, 2, sx, syy, 32);
      m.addColorStop(0, `rgba(250,246,232,${.95 * a})`); m.addColorStop(1, `rgba(214,210,196,${.9 * a})`);
      cx.fillStyle = m; cx.fillRect(sx - 32, syy - 32, 64, 64);
      cx.fillStyle = `rgba(160,156,145,${.28 * a})`;
      [[-8, -6, 5], [6, 8, 4], [-2, 12, 3], [9, -10, 2.5]].forEach(([dx, dy, r]) => { cx.beginPath(); cx.arc(sx + dx, syy + dy, r, 0, 6.29); cx.fill(); });
      cx.globalCompositeOperation = 'destination-out';
      cx.fillStyle = '#000'; cx.beginPath(); cx.arc(sx + 14, syy - 8, 24, 0, 6.29); cx.fill();
      cx.restore();
      cx.save(); cx.globalCompositeOperation = 'destination-over';
      const g = cx.createRadialGradient(sx, syy, 8, sx, syy, 170);
      g.addColorStop(0, `rgba(220,226,255,${.14 * a})`); g.addColorStop(1, 'rgba(220,226,255,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(sx, syy, 170, 0, 6.29); cx.fill();
      cx.restore(); cx.restore();
      // the occasional meteor
      sky.nextMeteor -= dt;
      if (!sky.meteor && sky.nextMeteor <= 0 && !reduce) { sky.meteor = { x: rnd(W * .35, W * 1.05), y: rnd(-20, H * .25), vx: -rnd(520, 760), vy: rnd(220, 330), life: 0, max: rnd(.8, 1.3) }; sky.nextMeteor = rnd(7, 18); }
      const me = sky.meteor;
      if (me) {
        me.life += dt; me.x += me.vx * dt; me.y += me.vy * dt;
        const k = me.life / me.max, alpha = Math.sin(Math.min(1, k) * Math.PI) * sky.fade, len = 120;
        const nx = me.vx / Math.hypot(me.vx, me.vy), ny = me.vy / Math.hypot(me.vx, me.vy);
        const tail = cx.createLinearGradient(me.x, me.y, me.x - nx * len, me.y - ny * len);
        tail.addColorStop(0, `rgba(255,248,230,${alpha})`); tail.addColorStop(1, 'rgba(255,248,230,0)');
        cx.strokeStyle = tail; cx.lineWidth = 1.8; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(me.x, me.y); cx.lineTo(me.x - nx * len, me.y - ny * len); cx.stroke();
        cx.fillStyle = `rgba(255,252,240,${alpha})`; cx.beginPath(); cx.arc(me.x, me.y, 1.6, 0, 6.29); cx.fill();
        if (me.life >= me.max) sky.meteor = null;
      }
    }
  }

  let last = performance.now(), running = true, raf = 0;
  function frame(now) {
    const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now;
    // watch the frame time: if this computer struggles, quietly use less detail
    frame.avg = (frame.avg || .016) * .95 + Math.min(.1, raw) * .05;
    if ((frame.n = (frame.n || 0) + 1) > 90 && frame.avg > .024 && Q > .3) { Q = Q >= 1 ? .5 : .3; frame.n = 0; buildFlows(); }
    cx.clearRect(0, 0, W, H);
    const t = now / 1000;
    drawSky(dt, t);
    drawRibbons(dt, scrollY, t);
    drawFlows(dt, scrollY, t);
    if (running) raf = requestAnimationFrame(frame);
  }
  resize();
  addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  // the page grows as images and the work grid load: keep the graph covering it
  if (window.ResizeObserver) new ResizeObserver(() => { const h = document.documentElement.scrollHeight; if (Math.abs(h - docH) > 300) { docH = h; } }).observe(document.body);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf); });
  if (reduce) { running = false; frame(performance.now()); addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); }
  else raf = requestAnimationFrame(frame);

  /* ---------------- cursor ---------------- */
  if (!fine) return;
  root.classList.add('has-cursor');
  const dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'cur-dot'; ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
  document.body.append(ring, dot);
  const label = ring.firstChild;
  let rx = -100, ry = -100, tx = -100, ty = -100, shown = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY; mouse.x = tx; mouse.y = ty;
    dot.style.transform = `translate(${tx}px,${ty}px)`;
    if (!shown) { shown = true; rx = tx; ry = ty; root.classList.add('cur-on'); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { root.classList.remove('cur-on'); shown = false; mouse.x = mouse.y = -999; });
  const HOT = 'a,button,[role="button"],[role="tab"],summary,label,select,.case,[data-ex]';
  document.addEventListener('pointerover', e => {
    const el = e.target.closest && e.target.closest(HOT + ',input,textarea,[contenteditable="true"]');
    const typing = el && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,[contenteditable="true"]');
    root.classList.toggle('cur-text', !!typing);
    root.classList.toggle('cur-hot', !!el && !typing);
    const card = el && el.closest('.case');
    const txt = card ? (card.dataset.video ? 'Watch' : 'Open') : '';
    label.textContent = txt; root.classList.toggle('cur-label', !!txt);
  });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    root.classList.add('cur-down');
    const p = document.createElement('i'); p.className = 'cur-ping'; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
    document.body.appendChild(p); setTimeout(() => p.remove(), 650);
  });
  addEventListener('pointerup', () => root.classList.remove('cur-down'));
  (function follow() {
    rx += (tx - rx) * .2; ry += (ty - ry) * .2;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();
})();
