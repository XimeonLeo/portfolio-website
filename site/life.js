/* Depth and gentle movement. One loop that rests when nothing on screen needs it; still pictures if the visitor asked for less motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = -1, b = 1) => Math.min(b, Math.max(a, v)), C = 6, R = 4, F = C * R, items = [];

  /* where each object goes: [parent, object, class, size, opts] */
  const HOME = !!$('.hero-me'), WEB = !!$('.ws-hero'), VID = !!$('.av-hero'), ABT = $('.ab-scene'), steps = (s, l) => l.map((n, i) => [`${s}:nth-child(${i + 1})`, n]);
  const PLACE = HOME ? [
    ['.hero-me', 'bubble', 'h1', 0, { sway: 1, z: 92 }], ['.hero-me', 'calendar', 'h2', 0, { sway: 1, z: innerWidth < 900 ? 60 : -30, ph: 2 }], ['.hero-me', 'check', 'h3', 0, { sway: 1, z: 110, ph: 4 }],
    ['#leaks .sec-head', 'phone', '', 132], ['#reviews .sec-head', 'star', '', 124], ['#services .sec-head', 'bot', '', 136],
    ['#plans .sec-head', 'doc', '', 124], ['#faq .sec-head', 'mail', '', 124], ...steps('#process .step', ['flow', 'bot', 'bell', 'key']),
  ] : WEB ? [
    ['#studies .sec-head', 'browser', '', 136], ['#review .sec-head', 'star', '', 124], ['#included .sec-head', 'cursor', '', 118], ...steps('#wspSteps li', ['browser', 'flow', 'check', 'bell']),
  ] : VID ? [
    ['#work .sec-head', 'clap', '', 132], ['#hooks .sec-head', 'play', '', 132], ['#pricing .sec-head', 'doc', '', 124], ...steps('.avs-steps li', ['play', 'doc', 'clap', 'bubble', 'check']),
  ] : ABT ? [
    ['.ab-scene', 'bubble', 'a1', 0, { sway: 1, z: 96 }], ['.ab-scene', 'calendar', 'a2', 0, { sway: 1, z: 40, ph: 2 }], ['#photos .sec-head', 'star', '', 118],
  ] : [];

  for (const [sel, name, cls = '', size = 0, o = {}] of PLACE) {
    const host = $(sel); if (!host) continue;
    const el = document.createElement('i'); el.className = 'o3 ' + cls; el.setAttribute('aria-hidden', 'true');
    if (size) el.style.setProperty('--s', size + 'px');
    el.innerHTML = '<span class="o3-in"><img alt="" decoding="async"></span>'; if (host.classList.contains('sec-head')) host.classList.add('has3');
    host.append(el);
    items.push({ el, img: $('img', el), src: `/assets/3d/${name}.webp?v=2`, o, q: .5, f: -1, vis: false, y: 0, h: 0 });
  }
  const frame = (it, q) => { const f = Math.round(clamp(q, 0, 1) * (F - 1)); if (f === it.f) return; it.f = f; it.img.style.transform = `translate3d(${-(f % C) * 100 / C}%,${-Math.floor(f / C) * 100 / R}%,0)`; };
  const near = new IntersectionObserver(es => es.forEach(e => { const it = items.find(i => i.el === e.target); if (e.isIntersecting && !it.img.src) { it.img.src = it.src; it.img.decode().then(() => it.el.classList.add('on'), () => {}); } }), { rootMargin: '2600px' });
  items.forEach(it => { near.observe(it.el); frame(it, .5); });
  if (reduce) return;

  /* things that move: hero scene, screens that stand up, the demo phone */
  const me = $('.hero-me'), stands = $$('.hero-visual > *:first-child, #replay .ed-window, .about-photo').map(el => (el.classList.add('stand'), { el, vis: false })), phone = $('.try-visual .iphone');
  const seen = new Map(); const see = new IntersectionObserver(es => { es.forEach(e => { seen.get(e.target).vis = e.isIntersecting; }); wake(); }, { rootMargin: '80px' });
  const hero = { el: me, vis: false }, ph = { el: phone, vis: false };
  [...items, ...stands, hero, ph].forEach(t => { if (t.el) { seen.set(t.el, t); see.observe(t.el); } });

  let mx = 0, my = 0, cx = 0, cy = 0, sy = scrollY, cs = scrollY, raf = 0, still = 0, last = 0, busy = true;
  if (fine) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
  addEventListener('scroll', () => { sy = scrollY; wake(); }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  function wake() { still = 0; busy = true; if (!raf && !document.hidden) raf = requestAnimationFrame(loop); }
  function loop(t) {
    raf = 0; if (document.hidden) return;
    const vis = items.filter(i => i.vis), sway = vis.some(i => i.o.sway) || hero.vis;
    if (t - last < (busy ? 15 : 40)) { raf = requestAnimationFrame(loop); return; } last = t;
    cx += (mx - cx) * .07; cy += (my - cy) * .07; cs += (sy - cs) * .16;
    const vh = innerHeight, lag = sy - cs, T = t / 1000;
    /* read first, then write, so the page is measured once a frame */
    const box = vis.map(i => i.o.z != null ? null : i.el.parentElement.getBoundingClientRect());
    const sb = stands.map(s => s.vis ? s.el.parentElement.getBoundingClientRect() : null), pb = ph.vis ? phone.parentElement.getBoundingClientRect() : null;
    vis.forEach((it, k) => {
      const o = it.o, p = o.ph || 0;
      if (o.z != null) { frame(it, .5 + cx * .3 + Math.sin(T * .7 + p) * .26 + clamp(sy / vh) * .25); it.el.style.transform = `translateZ(${o.z}px) translate(${cx * o.z * .09}px,${Math.sin(T * .9 + p) * 9 + cy * o.z * .06}px)`; }
      else { const c = clamp((box[k].top + box[k].height / 2 + lag) / vh * 2 - 1); frame(it, .5 - c * .42 + cx * .16 + Math.sin(T * .6 + k * 2) * .1); it.el.style.transform = `translate3d(0,${(c * 20 + Math.sin(T * .8 + k * 2) * 5).toFixed(1)}px,0)`; }
    });
    if (hero.vis) { const out = clamp(cs / vh, 0, 1); if (me.classList.contains('in')) me.style.transform = `perspective(1200px) rotateX(${(-cy * 6 + out * 20).toFixed(2)}deg) rotateY(${(-9 + cx * 11 + Math.sin(T * .5) * 1.6).toFixed(2)}deg) translateZ(${(-out * 160).toFixed(1)}px)`; }
    stands.forEach((s, k) => { if (!sb[k]) return; const c = clamp((sb[k].top + lag - vh * .22) / vh, 0, 1); const v = `perspective(1400px) rotateX(${(c * 22).toFixed(1)}deg) rotateY(${(cx * 3).toFixed(1)}deg)`; if (v !== s.v) s.el.style.transform = s.v = v; });
    if (pb) { const c = clamp((pb.top + pb.height / 2 + lag) / vh * 2 - 1); const v = `perspective(1100px) rotateY(${(-13 - c * 14 + cx * 7).toFixed(1)}deg) rotateX(${(5 + c * 7 - cy * 4).toFixed(1)}deg)`; if (v !== ph.v) phone.style.transform = ph.v = v; }
    const settled = Math.abs(mx - cx) + Math.abs(my - cy) < .01 && Math.abs(lag) < .6;
    busy = !settled;
    still = settled && !sway && !vis.length ? still + 1 : 0;
    if (still < 4) raf = requestAnimationFrame(loop);
  }
  wake();

  /* cards lean toward the mouse */
  if (fine) document.addEventListener('pointerover', e => {
    const el = e.target.closest && e.target.closest('.case,.rev,.step,.plan-card,[data-tilt]'); if (!el || el._t) return; el._t = 1; el.classList.add('lean');
    let b; el.addEventListener('pointerenter', () => { b = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', v => { b = b || el.getBoundingClientRect(); const s = Math.min(1, 420 / b.width); el.classList.add('leaning'); el.style.setProperty('--ty', (((v.clientX - b.left) / b.width - .5) * 9 * s).toFixed(2)); el.style.setProperty('--tx', ((.5 - (v.clientY - b.top) / b.height) * 7 * s).toFixed(2)); el.style.setProperty('--up', '12px'); }, { passive: true });
    el.addEventListener('pointerleave', () => { b = 0; el.classList.remove('leaning'); ['--tx', '--ty', '--up'].forEach(k => el.style.removeProperty(k)); });
  }, { passive: true });
})();
