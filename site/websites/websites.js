/* /websites/ — all interactivity for the website design side. No dependencies (icons.js gives brand logos). */
(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const icon = (name, size = 18) => { const i = (window.ICONS || {})[name]; return i ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path fill="${i.c}" d="${i.p}"/></svg>` : ''; };

/* ---------- nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });
$('#menuBtn').onclick = () => { const o = nav.classList.toggle('menu'); $('#menuBtn').setAttribute('aria-expanded', o); };
$$('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('menu')));
$('#yr').textContent = new Date().getFullYear();
// highlight the section in view
(() => {
  const links = $$('.nav-links a[href^="#"]'), secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const pick = () => { const y = innerHeight * .35; let id = null; secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) id = s.id; });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id)); };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; pick(); }); }, { passive: true }); pick();
})();

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
$$('[data-r]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

/* ---------- hero wall: drifts with the pointer, pauses when out of view ---------- */
(() => {
  const wall = $('#wsWall'), inner = wall && $('.ws-wall-in', wall); if (!inner) return;
  const hero = $('.ws-hero');
  new IntersectionObserver(([e]) => $$('.wcol', inner).forEach(c => c.style.animationPlayState = e.isIntersecting ? 'running' : 'paused')).observe(hero);
  if (reduce || !matchMedia('(pointer:fine)').matches) return;
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    inner.style.transform = `rotateX(${24 - y * 6}deg) rotateY(${-18 + x * 8}deg) rotateZ(11deg)`;
  });
  hero.addEventListener('pointerleave', () => inner.style.transform = '');
})();

/* ---------- BUILD: the homepage assembles itself as you scroll ---------- */
(() => {
  const sec = $('#build'), bx = $('#bx'), mini = $('#mini'), view = $('#bxView'), stage = $('#wsbStage');
  if (!sec || !bx) return;
  const steps = $$('#wsbSteps li'), N = steps.length, url = $('#bxUrl'), cur = $('#cur');
  const dots = $('#wsbDots'); dots.innerHTML = steps.map(() => '<i></i>').join('');
  const dotEls = $$('i', dots);
  const mN = $('#wsbN'), mT = $('#wsbT'), mD = $('#wsbD');
  const toastIcon = $('.m-toast .wa'); if (toastIcon && window.ICONS && ICONS.whatsapp) toastIcon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.whatsapp.p}"/></svg>`;
  $$('.m-grid i', mini).forEach((g, i) => g.style.transitionDelay = i * 45 + 'ms');

  // the mini page is drawn at 1200x750; scale it to whatever the browser window is
  const fit = () => { mini.style.transform = `scale(${view.clientWidth / 1200})`; };
  new ResizeObserver(fit).observe(view); fit();

  // where the "Simeon" cursor sits for each step (mini-page pixels)
  const CUR = [[830, 330], [560, 46], [640, 552], [470, 262], [900, 270], [1010, 446], [1090, 690], [1090, 690], [1090, 690]];
  const LIVE = 'himalexy-auto.pages.dev';
  let now = -1, timers = [], typer = 0;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearMotion = () => { timers.forEach(clearTimeout); timers = []; bx.classList.remove('hot', 'press', 'toast'); mini.classList.remove('replay'); };

  function set(n) {
    if (n === now) return; const prev = now; now = n;
    bx.dataset.stage = n;
    for (let k = 1; k < N; k++) bx.classList.toggle('s' + k, n >= k);
    steps.forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); });
    mN.textContent = String(n + 1).padStart(2, '0'); mT.textContent = $('b', steps[n]).textContent; mD.textContent = $('span', steps[n]).textContent;
    stage.classList.toggle('devices', n >= 7);
    sec.classList.toggle('is-live', n >= 8);
    const [x, y] = CUR[n]; cur.style.transform = `translate(${x}px,${y}px)`;
    clearMotion();
    if (n === 6 && !reduce) {           // motion: words slide in again, the cursor taps the booking button, WhatsApp opens
      void mini.offsetWidth; mini.classList.add('replay');
      later(() => bx.classList.add('hot'), 900);
      later(() => { bx.classList.add('press'); cur.classList.remove('click'); void cur.offsetWidth; cur.classList.add('click'); }, 1400);
      later(() => { bx.classList.remove('press'); bx.classList.add('toast'); }, 1650);
    }
    clearInterval(typer);
    if (n >= 8) {                        // live: the real address types itself into the bar
      if (prev < 8) { let i = 0; url.textContent = ''; typer = setInterval(() => { url.textContent = LIVE.slice(0, ++i); if (i >= LIVE.length) clearInterval(typer); }, reduce ? 0 : 38); }
      else url.textContent = LIVE;
    } else url.textContent = n >= 2 ? 'draft · himalexy-homepage' : 'untitled';
  }

  if (reduce) { set(N - 1); return; }
  const progress = () => {
    const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
    const p = clamp(-r.top / span, 0, .9999), f = p * N, n = Math.floor(f);
    dotEls.forEach((d, i) => d.style.setProperty('--f', i < n ? 1 : i === n ? (f - n).toFixed(3) : 0));
    set(n);
  };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; progress(); }); }, { passive: true });
  addEventListener('resize', progress); progress();
  // tap a step to jump to it
  steps.forEach((li, i) => li.addEventListener('click', () => {
    const top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight;
    scrollTo({ top: top + span * (i + .5) / N, behavior: 'smooth' });
  }));
})();

/* ---------- BEFORE / AFTER ---------- */
const STUDIES = [
  { id: 'dental', tab: 'Dental practice', name: 'Larkhill Dental Care', sub: 'A family dental practice in the UK.',
    changes: [['Booking in one tap', '“Book a check-up” and “Call” at the top, instead of a phone number in the footer.'], ['Prices you can see', '“Please call” and a PDF became clear starting prices.'], ['A route for nervous patients', 'The headline speaks to the people most likely to put off booking.'], ['Same-day emergencies', 'A clear path for patients in pain today.']] },
  { id: 'roofing', tab: 'Roofing', name: 'Ironpeak Roofing', sub: 'A family-run roofer in Texas.',
    changes: [['Urgency first', '“Roof leaking? On site within 24 hours” replaces “Welcome to our website”.'], ['Estimate form in the first screen', 'Pick the job, add a zip code and phone. No hunting for a contact page.'], ['Trust you can count', 'Reviews, years in business and the warranty, side by side.'], ['A call bar that stays on screen', 'On phones, for homeowners with water coming through the ceiling.']] },
  { id: 'events', tab: 'Events', name: 'Nightfall Events', sub: 'Concerts, corporate nights and weddings.',
    changes: [['Work you can see', 'Past events shown as a scrolling reel, not a list of claims.'], ['Services in four clear blocks', 'Production, management, artists and crew, instead of one long paragraph.'], ['A real brief, not a form', 'Event type, date and guest numbers, sent in one go.'], ['A look that matches the nights', 'Dark, bold and modern, like the events themselves.']] },
  { id: 'salon', tab: 'Hair salon', name: 'Maison Ivy Hair Studio', sub: 'A boutique colour studio.',
    changes: [['Book now, always visible', 'Booking sits at the top and, on phones, stays on screen as you scroll.'], ['A menu with real prices', '“POA” replaced with clear starting prices and what’s included.'], ['Reviews before the price list', 'Proof first, so the prices feel worth it.'], ['A style that sells colour', 'Soft tones and big photography instead of clip-art fonts.']] },
];
const beforeURL = id => `/websites/studies/before/${id}.html`, afterURL = id => `/websites/studies/${id}/`;

const compare = (() => {
  const cmp = $('#cmp'); if (!cmp) return null;
  const [fb, fa] = $$('iframe', cmp), after = $('.cmp-a', cmp), bar = $('.cmp-bar', cmp), rng = $('.cmp-range', cmp);
  const tabs = $('#wscTabs'), play = $('#wscPlay');
  let study = STUDIES[0], v = 50, dev = 'desk', loaded = false, raf = 0;

  const layout = () => {
    const w = cmp.clientWidth, h = cmp.clientHeight; if (!w) return;
    const vb = dev === 'desk' ? 1440 : 960, va = dev === 'desk' ? 1440 : 390;
    [[fb, vb], [fa, va]].forEach(([f, vw]) => { const s = w / vw; f.style.width = vw + 'px'; f.style.height = Math.ceil(h / s) + 'px'; f.style.transform = `scale(${s})`; });
  };
  new ResizeObserver(layout).observe(cmp);
  // the framed pages are scaled down, so hide their own scrollbars
  [fb, fa].forEach(f => f.addEventListener('load', () => { try { const st = f.contentDocument.createElement('style'); st.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}'; f.contentDocument.head.appendChild(st); } catch (e) {} }));
  const set = x => { v = clamp(x, 0, 100); after.style.clipPath = `inset(0 0 0 ${v}%)`; bar.style.left = v + '%'; rng.value = Math.round(v); };

  // drag anywhere on the frame
  let dragging = false;
  const at = e => { const r = cmp.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  cmp.addEventListener('pointerdown', e => { dragging = true; cmp.classList.add('drag'); cmp.setPointerCapture(e.pointerId); at(e); });
  cmp.addEventListener('pointermove', e => { if (dragging) at(e); });
  const end = () => { dragging = false; cmp.classList.remove('drag'); };
  cmp.addEventListener('pointerup', end); cmp.addEventListener('pointercancel', end);
  rng.addEventListener('input', () => set(+rng.value));

  // play: both pages scroll together, then glide back up
  const docs = () => [fb, fa].map(f => { try { return f.contentDocument && f.contentDocument.scrollingElement; } catch (e) { return null; } }).filter(Boolean);
  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.setAttribute('aria-pressed', 'false'); $('.pl', play).textContent = 'Scroll both pages'; };
  const toTop = () => docs().forEach(d => d.scrollTo({ top: 0 }));
  play.addEventListener('click', () => {
    if (raf) { stop(); return; }
    const ds = docs(); if (!ds.length) return;
    play.setAttribute('aria-pressed', 'true'); $('.pl', play).textContent = 'Pause';
    const start = ds.map(d => d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight));
    const p0 = Math.max(...start, 0), DOWN = 11000 * (1 - p0), UP = 1400, t0 = performance.now();
    const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const step = t => {
      const e = t - t0; let p;
      if (e < DOWN) p = p0 + (1 - p0) * ease(e / DOWN);
      else if (e < DOWN + 700) p = 1;
      else if (e < DOWN + 700 + UP) p = 1 - ease((e - DOWN - 700) / UP);
      else { toTop(); stop(); return; }
      ds.forEach(d => d.scrollTop = p * (d.scrollHeight - d.clientHeight));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  });

  const side = () => {
    $('#wscName').textContent = study.name; $('#wscSub').textContent = study.sub + ' Fictional business.';
    $('#wscChg').innerHTML = study.changes.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
    $('#wscOpen').href = afterURL(study.id);
  };
  const load = () => { stop(); fb.src = beforeURL(study.id); fa.src = afterURL(study.id); loaded = true; };
  const pick = id => {
    study = STUDIES.find(s => s.id === id) || STUDIES[0];
    $$('button', tabs).forEach(b => { const on = b.dataset.id === study.id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    side(); if (loaded) load(); set(50);
  };
  tabs.innerHTML = STUDIES.map(s => `<button type="button" role="tab" data-id="${s.id}">${s.tab}</button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); });
  $$('.wsc-ctl .wsc-dev button').forEach(b => b.addEventListener('click', () => {
    dev = b.dataset.dev; cmp.dataset.dev = dev; $$('.wsc-ctl .wsc-dev button').forEach(x => x.classList.toggle('on', x === b));
    stop(); layout(); toTop(); requestAnimationFrame(layout);
  }));
  pick(STUDIES[0].id);
  // on a phone, compare the phone versions by default
  if (matchMedia('(max-width:640px)').matches) $('.wsc-ctl .wsc-dev button[data-dev="phone"]').click();

  // load the pages only when the section is close, then sweep the line once to show it moves
  let swept = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !loaded) { load(); layout(); } }, { rootMargin: '600px 0px' }).observe(cmp);
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || swept || reduce) return; swept = true;
    const keys = [[0, 50], [700, 80], [1500, 22], [2200, 50]], t0 = performance.now();
    const step = t => { if (dragging) return; const e2 = t - t0; let i = 0; while (i < keys.length - 2 && e2 > keys[i + 1][0]) i++;
      const [ta, va] = keys[i], [tb, vb] = keys[i + 1], k = clamp((e2 - ta) / (tb - ta), 0, 1), s = k * k * (3 - 2 * k);
      set(va + (vb - va) * s); if (e2 < keys[keys.length - 1][0]) requestAnimationFrame(step); };
    setTimeout(() => requestAnimationFrame(step), 500);
  }, { threshold: .55 }).observe(cmp);

  return { pick };
})();

/* ---------- GALLERY ---------- */
(() => {
  const grid = $('#wsgGrid'); if (!grid) return;
  grid.innerHTML = STUDIES.map(s => `
    <article class="wc" data-r>
      <div class="wc-vis"><span class="wc-kind">Design study</span>
        <img class="d" src="/websites/img/s/${s.id}-desktop.jpg" alt="${s.name} redesign on a laptop" loading="lazy" width="900" height="562">
        <img class="m" src="/websites/img/s/${s.id}-mobile.jpg" alt="" loading="lazy" width="420" height="909"></div>
      <h3>${s.name}</h3><p>${s.sub} Fictional business, real working page.</p>
      <div class="wc-btns"><button class="wbtn p" type="button" data-view="${afterURL(s.id)}" data-title="${s.name} · design study">Open it</button><button class="wbtn" type="button" data-compare="${s.id}">Before &amp; after</button></div>
    </article>`).join('') + `
    <article class="wc self" data-r>
      <div><p class="big">You're on one of my sites <em>right now.</em></p><p>This page and the whole portfolio, with the live workflow editors and the AI receptionist demo, are designed and coded by me.</p></div>
      <a class="wbtn" href="/">See the automation side →</a>
    </article>
    <article class="wc next" data-r>
      <span class="plus">+</span><h3>Your site, next</h3><p>Client redesigns join this wall as each owner says yes. Want to see yours?</p>
      <a class="wbtn p" href="#contact">Ask for a homepage concept</a>
    </article>`;
  $$('[data-r]', grid).forEach(el => io.observe(el));
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-compare]'); if (!c || !compare) return;
    compare.pick(c.dataset.compare); $('#studies').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  // the laptop + phone tilt toward the pointer
  const feat = $('.wsg-feature'), dev = feat && $('[data-tilt]', feat);
  if (dev && !reduce && matchMedia('(pointer:fine)').matches) {
    feat.addEventListener('pointermove', e => { const r = feat.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      dev.style.transform = `perspective(1400px) rotateY(${x * -10}deg) rotateX(${y * 7}deg)`; });
    feat.addEventListener('pointerleave', () => dev.style.transform = '');
  }
})();

/* ---------- VIEWER: open any site inside the page ---------- */
(() => {
  const ov = $('#wsv'), frame = $('#wsvFrame'), st = $('#wsvStage'); if (!ov) return;
  let last = null;
  const open = (src, title) => {
    last = document.activeElement; frame.src = src; $('#wsvUrl').textContent = title || src; $('#wsvNew').href = src;
    ov.hidden = false; document.body.classList.add('wsv-lock'); requestAnimationFrame(() => ov.classList.add('open')); $('#wsvX').focus();
  };
  const close = () => { ov.classList.remove('open'); document.body.classList.remove('wsv-lock'); setTimeout(() => { ov.hidden = true; frame.src = 'about:blank'; }, 300); if (last) last.focus(); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) { e.preventDefault(); open(b.dataset.view, b.dataset.title); } });
  $('#wsvX').onclick = close;
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) close(); });
  $$('[data-vdev]', ov).forEach(b => b.addEventListener('click', () => { st.dataset.vdev = b.dataset.vdev; $$('[data-vdev]', ov).forEach(x => x.classList.toggle('on', x === b)); }));
})();

/* ---------- IN EVERY SITE: small live demos ---------- */
$$('.flow [data-app]').forEach(s => s.insertAdjacentHTML('afterbegin', icon(s.dataset.app)));
(() => {
  const card = $('.b-motion'), btn = card && $('.mag-btn', card), vis = card && $('.bt-vis', card); if (!btn || reduce) return;
  vis.addEventListener('pointermove', e => { const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    btn.style.transform = `translate(${clamp(dx * .35, -26, 26)}px,${clamp(dy * .35, -18, 18)}px)`; });
  vis.addEventListener('pointerleave', () => btn.style.transform = '');
})();

/* ---------- CONTACT: brief opens WhatsApp or email, ready to send ---------- */
(() => {
  const form = $('#wsBrief'); if (!form) return;
  const goals = $('#wGoal');
  goals.addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.classList.toggle('on'); });
  let via = 'wa';
  $$('button[type="submit"]', form).forEach(b => b.addEventListener('click', () => via = b.dataset.via));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const site = $('#wSite').value.trim(), name = $('#wName').value.trim();
    const first = $$('button.on', goals).map(b => b.textContent.toLowerCase()).join(', ');
    const msg = ['Hi Simeon, I would like to see a concept of my homepage.', '', 'Website: ' + site, first && 'Visitors should first: ' + first, name && 'Name: ' + name].filter(x => x !== false && x !== '').join('\n');
    const wa = ($('[data-s="waText"]') || {}).textContent || '', num = (wa.match(/\+?[\d\s]{8,}/) || ['2348110117004'])[0].replace(/\D/g, '') || '2348110117004';
    const mail = (($('[data-s="email"]') || {}).textContent || 'simeono.automation@gmail.com').trim();
    if (via === 'mail') location.href = `mailto:${mail}?subject=${encodeURIComponent('Homepage concept' + (name ? ' for ' + name : ''))}&body=${encodeURIComponent(msg)}`;
    else open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
})();
})();

/* client review video: English subtitles on by default, Dutch or off with the buttons under it */
(() => {
  const v = document.getElementById('wstVideo'); if (!v) return;
  const pills = [...document.querySelectorAll('.wst-subs [data-sub]')];
  let lang = 'en';
  const apply = () => {
    [...v.textTracks].forEach(t => { t.mode = t.language === lang ? 'showing' : 'disabled'; });
    pills.forEach(p => p.setAttribute('aria-pressed', String(p.dataset.sub === lang)));
  };
  pills.forEach(p => p.addEventListener('click', () => { lang = p.dataset.sub; apply(); }));
  v.textTracks.addEventListener && v.textTracks.addEventListener('addtrack', apply);
  v.addEventListener('loadedmetadata', apply);
  apply();
})();
