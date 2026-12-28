/* /ai-video/ — all interactivity for the AI video side. No dependencies.
   Prices in TYPES / LEN / EXTRA below are DRAFTS until Simeon approves them (see NEXT-STEPS.md section 40). */
(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const M = '/ai-video/media/';

/* ---------- nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });
$('#menuBtn').onclick = () => { const o = nav.classList.toggle('menu'); $('#menuBtn').setAttribute('aria-expanded', o); };
$$('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('menu')));
$('#yr').textContent = new Date().getFullYear();
(() => {
  const links = $$('.nav-links a[href^="#"]'), secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const pick = () => { const y = innerHeight * .35; let id = null; secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) id = s.id; });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id)); };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; pick(); }); }, { passive: true }); pick();
})();

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
const reveal = root => $$('[data-r]', root).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
reveal(document);

/* ---------- videos: load on demand, muted loops play only while on screen ---------- */
const load = v => { if (v && !v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; return v; };
const play = v => { load(v); const p = v.play(); if (p && p.catch) p.catch(() => {}); };
const loopIO = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !reduce && !v.closest('.is-out')) play(v); else if (!v.paused) v.pause();
}), { threshold: .35 });
$$('.sc video, .avw-card video, #sizeFrame video').forEach(v => loopIO.observe(v));
if (reduce) $$('.avw-card').forEach(c => { const v = $('video', c); c.addEventListener('pointerenter', () => play(v)); c.addEventListener('pointerleave', () => v.pause()); });

/* ---------- hero: running timecode + the stack follows the pointer ---------- */
(() => {
  const tc = $('#avTc'), t0 = performance.now();
  const pad = n => String(n).padStart(2, '0');
  const tick = () => { const f = Math.floor((performance.now() - t0) / 40), s = Math.floor(f / 25);
    tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 25)}`; };
  if (reduce) tick(); else { let on = true; new IntersectionObserver(([e]) => on = e.isIntersecting).observe($('.av-hero'));
    (function loop() { if (on) tick(); requestAnimationFrame(loop); })(); }
  const hero = $('.av-hero'), inner = $('.av-stack-in');
  if (reduce || !fine || !inner) return;
  hero.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    inner.style.transform = `rotateY(${-13 + x * 10}deg) rotateX(${5 - y * 6}deg)`; });
  hero.addEventListener('pointerleave', () => inner.style.transform = '');
})();

/* ---------- the work: what each piece is (copy reviewed against the real videos) ---------- */
const ITEMS = {
  glowlab: { kind: 'AI UGC ad', title: 'GlowLab Vitamin C serum', brand: 'GlowLab · skincare', type: 'ugc', orient: 'tall',
    src: 'glowlab-a.mp4', poster: 'glowlab-a.jpg',
    hooks: [['Hook A · question', 'glowlab-a'], ['Hook B · bold claim', 'glowlab-b']],
    desc: 'A creator-style ad for a vitamin C serum, aimed at people whose skin reacts to vitamin C. The body of the ad is the same in both versions; only the opening changes, so the ad account can show which one stops more people.',
    did: ['Script and two opening hooks written for sensitive-skin buyers', 'One AI creator, the same face in every shot', 'Close-ups of the serum and its texture', 'Captions timed to the voice, and a 20% off code on the end card'],
    meta: ['0:20', '9:16', '2 hooks'] },
  neuronest: { kind: 'Product story ad', title: 'Neuronest sensory balance board', brand: 'Neuronest · kids', type: 'story', orient: 'wide',
    src: 'neuronest.mp4', poster: 'neuronest.jpg',
    desc: 'A boy overwhelmed by noise covers his ears. Headphones and the balance board help him settle. Then the board takes centre stage, and the price closes it out.',
    did: ['A child character kept the same through the whole story', 'Problem, product, calm, offer: one clear arc', 'Product hero shots of the board', 'Price and “Tap to shop now” end card'],
    meta: ['0:48', '16:9'] },
  cream: { kind: 'Cinematic product film', title: 'Ultra rich body cream', brand: 'Body care · product film', type: 'film', orient: 'wide',
    src: 'cream.mp4', poster: 'cream.jpg',
    desc: 'A slow, glossy film for a body cream: water splashing around the jar, the jar turning in the light, and close-ups of the cream itself.',
    did: ['Splash and liquid shots in slow motion', 'Texture close-ups of the cream', 'Water, light and reflections that make the jar the hero', 'A music-led edit that needs no voice'],
    meta: ['0:17', '16:9'] },
  homecare: { kind: 'Course lesson videos', title: 'Homecare Startup Academy', brand: 'Online course · 6 modules', type: 'lesson', orient: 'wide',
    src: 'course/c11.mp4', poster: 'course/c11.jpg', more: '#course',
    desc: 'A course for people starting a non-medical homecare agency. The lessons existed as PDFs and slides. Each one became a short presented video, 31 in all, in one consistent style.',
    did: ['31 lesson videos made from the course PDFs and slides', 'AI presenters with one consistent look', 'Lesson titles and lower thirds', 'Clean 1080p files, ready for the course platform'],
    meta: ['31 lessons', '6 modules', '16:9'] },
  staff: { kind: 'Training video', title: 'Interviewing and onboarding caregivers', brand: 'Homecare Startup Academy · lesson 5.3', type: 'training', orient: 'wide',
    src: 'course/c53.mp4', poster: 'course/c53.jpg', more: '#course',
    desc: 'A training video for homecare agency owners: how to interview, background-check, onboard and train a caregiver. It started as course notes in a PDF.',
    did: ['Course notes turned into a short presented video', 'An AI presenter with on-screen titles', 'One of a set of 31 videos'],
    meta: ['0:35', '16:9'] },
  taxis: { kind: 'Local business ad', title: '001 Airport Taxis', brand: '001 Airport Taxis · Shropshire, UK', type: 'local', orient: 'tall',
    src: 'taxis.mp4', poster: 'taxis.jpg',
    desc: 'Why drive to the airport and pay to park? The ad sets the hassle and cost of airport parking against the holiday itself, then ends on a long-distance taxi booked in the 001 app.',
    did: ['Each shot generated with Google Veo and cut into one story', 'Car park, plane window, packing the car, the £27 parking meter', 'Then the holiday you would rather spend it on, and a traveller with the 001 app', 'Their real logo and call to action on the end card'],
    meta: ['0:37', '9:16'] },
  van: { kind: 'Branded B-roll', title: 'Van on a British high street', brand: '001 Airport Taxis · B-roll', type: 'broll', orient: 'tall',
    src: 'van.mp4', poster: 'van.jpg',
    desc: 'A short branded shot of a van in a real-looking British street, made to drop into ads, reels and the website whenever a moving shot is needed.',
    did: ['Vehicle colours and stripe kept to the brand', 'Natural street light and movement', 'Vertical, ready for Reels and Stories'],
    meta: ['0:08', '9:16'] },
  presenter: { kind: 'AI spokesperson', title: 'Presenter to camera', brand: 'AI spokesperson · office', type: 'spokes', orient: 'wide',
    src: 'presenter.mp4', poster: 'presenter.jpg',
    desc: 'An AI presenter speaking to camera from an office, cut between several camera angles without her face, hair or outfit changing.',
    did: ['One presenter, locked look across every angle', 'Several camera angles cut together', 'A voice paced like a real person, with pauses', 'Works for ads, announcements, onboarding and FAQs'],
    meta: ['1:08', '16:9'] },
  cartoon: { kind: 'Animated episode', title: 'Color America Adventures', brand: 'Kids’ 3D series', type: 'cartoon', orient: 'wide',
    src: 'cartoon.mp4', poster: 'cartoon.jpg',
    desc: 'A 3D kids’ series: Milo and his puppy Scout explore Florida, then paint what they found. This is a short cut from a 1:34 episode.',
    did: ['Two characters that stay the same in every scene', 'A bright 3D look made for children', 'Places, story and narration in one episode'],
    meta: ['0:19 cut', '16:9'] },
  drama: { kind: 'Drama series episode', title: 'The wedding episode', brand: 'Vertical drama · one full episode', type: 'drama', orient: 'tall',
    src: 'drama.mp4', poster: 'drama.jpg',
    desc: 'The bride disappears on her wedding day, so her sister is sent down the aisle in her place. By nightfall the groom knows, and his father says the contract still holds. A full episode, ending on the question that brings people back for the next one.',
    did: ['Story and dialogue built around a twist and a cliffhanger', 'Six characters: both sisters, their mother, the groom, his father and the officiant', 'Wide shots, close-ups and reaction shots cut like a TV scene', 'Subtitles timed to the dialogue, and a “next episode” end card'],
    meta: ['3:06', '9:16', '6 characters'] },
  host: { kind: 'AI podcast host', title: 'Night-time studio podcast', brand: 'Podcast clip · relationship advice', type: 'podcast', orient: 'tall',
    src: 'host.mp4', poster: 'host.jpg',
    desc: 'A podcast host talking straight to camera, with natural hands and expressions. There was no studio, no microphone and no filming day.',
    did: ['An AI host with a set designed around her', 'Gestures and expressions that follow the words', 'One-word captions timed to the voice', 'A format you can repeat every day with the same host'],
    meta: ['0:30', '9:16'] },
  baby: { kind: 'Talking baby podcast', title: 'Little Voices', brand: 'Podcast clip · parenting', type: 'podcast', orient: 'tall',
    src: 'baby.mp4', poster: 'baby.jpg',
    desc: 'A toddler host with a secret for mum and dad: a hug can heal a sad heart faster than a pile of gifts. It is a short, warm format made to be shared.',
    did: ['An AI toddler host, so no real child is filmed', 'A branded set: wall sign, microphone cube and mug', 'One simple message in under 12 seconds', 'Captions timed to the voice'],
    meta: ['0:12', '9:16'] }
};

/* ---------- work filters ---------- */
(() => {
  const grid = $('#avwGrid'), btns = $$('.avw-filters button');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    grid.classList.toggle('flt', f !== 'all');
    $$('.avw-card', grid).forEach(c => { const out = f !== 'all' && c.dataset.cat !== f; c.classList.toggle('is-out', out); if (out) $('video', c).pause(); });
  }));
})();

/* ---------- theater: plays one piece with sound and says what went into it ---------- */
const theater = (() => {
  const box = $('#avt'), v = $('#avtVideo'), stage = $('#avtStage'), hooksEl = $('#avtHooks');
  const order = () => $$('.avw-card:not(.is-out)').map(c => c.dataset.item);
  let cur = null, back = null;
  const show = (id, hook = 0) => {
    const it = ITEMS[id]; if (!it) return; cur = id;
    stage.className = 'avt-stage ' + it.orient;
    const src = it.hooks ? it.hooks[hook][1] + '.mp4' : it.src, poster = it.hooks ? it.hooks[hook][1] + '.jpg' : it.poster;
    v.poster = M + poster; v.src = M + src; v.muted = false;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    hooksEl.innerHTML = it.hooks ? it.hooks.map((h, i) => `<button type="button" class="${i === hook ? 'on' : ''}" data-h="${i}">${h[0]}</button>`).join('') : '';
    $('#avtKind').textContent = it.kind; $('#avtTitle').textContent = it.title; $('#avtBrand').textContent = it.brand; $('#avtDesc').textContent = it.desc;
    $('#avtDid').innerHTML = it.did.map(d => `<li>${d}</li>`).join('');
    $('#avtMeta').innerHTML = it.meta.map(m => `<span>${m}</span>`).join('');
    const more = $('#avtMore'); more.hidden = !it.more; if (it.more) more.setAttribute('href', it.more);
    const o = order(), i = o.indexOf(id); $('#avtCount').textContent = i >= 0 ? `${i + 1} / ${o.length}` : '';
  };
  const open = (id, hook) => {
    back = document.activeElement; box.hidden = false; document.body.classList.add('avt-lock');
    requestAnimationFrame(() => box.classList.add('open')); show(id, hook); $('#avtX').focus();
  };
  const close = () => { box.classList.remove('open'); v.pause(); document.body.classList.remove('avt-lock');
    setTimeout(() => { box.hidden = true; v.removeAttribute('src'); v.load(); }, 250); if (back) back.focus({ preventScroll: true }); };
  const step = d => { const o = order(); if (!o.length) return; const i = o.indexOf(cur); show(o[(i + d + o.length) % o.length]); };
  $('#avtX').onclick = close;
  $('#avtPrev').onclick = () => step(-1); $('#avtNext').onclick = () => step(1);
  box.addEventListener('click', e => { if (e.target === box) close(); });
  hooksEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(cur, +b.dataset.h); });
  $('#avtPrice').addEventListener('click', e => { e.preventDefault(); const t = ITEMS[cur].type; close(); setTimeout(() => priceType(t, true), 260); });
  $('#avtMore').addEventListener('click', () => close());
  addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && e.target.tagName !== 'VIDEO') step(1);
    else if (e.key === 'ArrowLeft' && e.target.tagName !== 'VIDEO') step(-1);
    else if (e.key === 'Tab') { const f = $$('button:not([hidden]), a:not([hidden]), video', box).filter(x => x.offsetParent);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  $$('.avw-card').forEach(c => c.addEventListener('click', () => open(c.dataset.item)));
  document.addEventListener('click', e => { const w = e.target.closest('[data-watch]'); if (w) { e.preventDefault(); open(w.dataset.watch); } });
  return { open };
})();

/* ---------- hook lab ---------- */
(() => {
  const lab = $('.avh-lab'), A = $('#hookA'), B = $('#hookB'), go = $('#hookGo'); if (!lab) return;
  const vids = { a: A, b: B };
  let timer = 0;
  const reset = () => { clearTimeout(timer); lab.classList.remove('run'); };
  const setSound = which => {
    $$('.avh-phone').forEach(p => p.classList.toggle('snd', p.dataset.hook === which));
    $$('.avh-snd').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.snd === which)));
    Object.entries(vids).forEach(([k, v]) => { v.muted = k !== which; });
  };
  go.addEventListener('click', () => {
    reset(); setSound(null);
    [A, B].forEach(v => { load(v); v.currentTime = 0; play(v); });
    void lab.offsetWidth; lab.classList.add('run');
    go.innerHTML = '<span class="pl" aria-hidden="true"></span>Play again';
    timer = setTimeout(() => { [A, B].forEach(v => v.pause()); lab.classList.remove('run'); }, 3000);
  });
  $$('.avh-snd').forEach(b => b.addEventListener('click', () => {
    reset(); const k = b.dataset.snd, v = vids[k], o = vids[k === 'a' ? 'b' : 'a'];
    if (b.getAttribute('aria-pressed') === 'true' && !v.paused) { v.pause(); setSound(null); return; }
    o.pause(); setSound(k); load(v); v.currentTime = 0; play(v);
  }));
  $$('.avh-screen').forEach(s => s.addEventListener('click', () => { const v = $('video', s); reset(); if (v.paused) play(v); else v.pause(); }));
  [A, B].forEach(v => v.addEventListener('ended', () => setSound(null)));
  // aspect ratios
  const frame = $('#sizeFrame'), where = $('#sizeWhere'), arBtns = $$('.avh-ar button');
  arBtns.forEach(b => b.addEventListener('click', () => { arBtns.forEach(x => x.classList.toggle('on', x === b)); frame.dataset.ar = b.dataset.ar; where.textContent = b.dataset.where; }));
})();

/* ---------- MADE: the ad gets built as you scroll ---------- */
(() => {
  const sec = $('#made'), stage = $('#avmStage'); if (!sec) return;
  const steps = $$('#avmSteps li'), N = steps.length, vid = $('.ed-vid', stage), status = $('#edStatus'), tc = $('#edTc');
  const NAMES = ['Brief', 'Beats', 'Storyboard', 'Generating', 'Mixing', 'Branding', 'Delivered'];
  const TC = ['00', '00', '04', '09', '17', '34', '37'];
  let now = -1;
  const set = i => {
    i = clamp(i, 0, N - 1); if (i === now) return; now = i;
    stage.dataset.step = i;
    steps.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); });
    status.textContent = NAMES[i]; tc.textContent = TC[i];
    sec.classList.toggle('is-done', i === N - 1);
    if ([3, 4, 6].includes(i)) { if (!reduce) play(vid); else load(vid); } else vid.pause();
  };
  const pinned = () => matchMedia('(min-width:901px)').matches;
  const onScroll = () => {
    if (!pinned()) return;
    const r = sec.getBoundingClientRect(), run = sec.offsetHeight - innerHeight;
    set(Math.floor(clamp(-r.top / run, 0, .999) * N));
  };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; onScroll(); }); }, { passive: true });
  addEventListener('resize', onScroll);
  // phones: not pinned, so it plays through on its own while on screen
  let auto = 0;
  new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (e.isIntersecting && !pinned() && !reduce) auto = setInterval(() => set((now + 1) % N), 2600);
    if (!e.isIntersecting) vid.pause();
  }, { threshold: .3 }).observe(stage);
  steps.forEach((li, k) => li.addEventListener('click', () => {
    if (pinned()) { const run = sec.offsetHeight - innerHeight; scrollTo({ top: sec.offsetTop + run * (k + .5) / N, behavior: reduce ? 'auto' : 'smooth' }); }
    else { clearInterval(auto); set(k); }
  }));
  set(0); onScroll();
})();

/* ---------- COURSE: all 31 real lessons ---------- */
(() => {
  const list = $('#avcList'), v = $('#avcVideo'); if (!list) return;
  const MODS = [
    ['Foundations & Business Setup', [['c11', 'Non-medical homecare vs home health: key differences'], ['c12', 'Choosing your state, service area and niche'], ['c13', 'Understanding revenue models'], ['c14', 'Naming your agency and checking for conflicts'], ['c15', 'Forming your LLC (or entity): step-by-step overview']]],
    ['Legal, Tax & Compliance Basics', [['c21', 'Getting an EIN'], ['c22', 'Setting up state tax accounts'], ['c23', 'Local business license and registration'], ['c24', 'Opening a business bank account and basic bookkeeping'], ['c25', 'Insurance basics']]],
    ['State Licensing for Non-Medical Homecare', [['c31', 'Which states require a homecare license, and which don’t'], ['c32', 'Researching your state’s licensing rules'], ['c33', 'Typical licensing requirements'], ['c34', 'Application timelines, fees and inspections'], ['c35', 'Building your personal licensing action plan']]],
    ['Operations, Policies, Procedures & Systems', [['c41', 'Building your policies and procedures manual'], ['c42', 'Client intake, assessment and service planning'], ['c43', 'Scheduling and timekeeping tools'], ['c44', 'Documentation, visit notes and incident reporting'], ['c45', 'Quality assurance']]],
    ['HR, Hiring & Financial Workflows', [['c51', 'Defining caregiver roles and job descriptions'], ['c52', 'Recruiting caregivers'], ['c53', 'Interviewing, background checks, onboarding and training'], ['c54', 'Payroll process overview'], ['c55', 'Invoicing clients, collecting payments, tracking cash flow']]],
    ['Marketing, Growth & Ongoing Support', [['c61', 'Branding your agency'], ['c62', 'Creating or outsourcing your website'], ['c63', 'Marketing materials'], ['c64', 'Social media strategy'], ['c65', 'Referral marketing'], ['c66', 'Using the one-year support package and growing from here']]]
  ];
  const flat = [];
  list.innerHTML = MODS.map(([m, ls], mi) => `<div class="avc-m" role="listitem"><div class="avc-mh">Module ${mi + 1} · ${m}<small>${ls.length} lessons</small></div>` +
    ls.map(([c, t], li) => { flat.push({ c, t, m: `Module ${mi + 1} · ${m}`, n: `${mi + 1}.${li + 1}` });
      return `<button type="button" class="avc-l" data-c="${c}"><img src="${M}course/${c}.jpg" alt="" loading="lazy" width="72" height="41"><span>${t}<small>Lesson ${mi + 1}.${li + 1}</small></span></button>`; }).join('') + '</div>').join('');
  let idx = 0;
  const pick = (i, go) => {
    idx = (i + flat.length) % flat.length; const L = flat[idx];
    v.poster = M + 'course/' + L.c + '.jpg'; v.src = M + 'course/' + L.c + '.mp4';
    $('#avcMod').textContent = L.m; $('#avcTitle').textContent = L.t;
    $$('.avc-l', list).forEach(b => b.classList.toggle('on', b.dataset.c === L.c));
    const on = $('.avc-l.on', list); if (on && go) { const r = on.offsetTop - list.clientHeight / 2; list.scrollTo({ top: r, behavior: reduce ? 'auto' : 'smooth' }); }
    if (go) play(v);
  };
  list.addEventListener('click', e => { const b = e.target.closest('.avc-l'); if (b) pick(flat.findIndex(x => x.c === b.dataset.c), true); });
  v.addEventListener('ended', () => pick(idx + 1, true));
  // first lesson ready; preload="none" keeps it from downloading until someone presses play
  pick(0, false);
})();

/* ---------- PRICE BUILDER (draft prices, USD base) ---------- */
// Introductory prices (Dec 18): about half the first draft; raise them as reviews come in
const TYPES = [
  { id: 'ugc', name: 'AI UGC ad', kind: 'ad', base: 60, ex: 'glowlab', desc: 'A creator-style video of a person talking about and showing your product, with hooks to test.' },
  { id: 'story', name: 'Product story ad', kind: 'ad', base: 90, ex: 'neuronest', desc: 'A short story: the problem, your product, the happy ending, then the offer.' },
  { id: 'film', name: 'Cinematic product film', kind: 'ad', base: 100, ex: 'cream', desc: 'Slow motion, splashes, texture and light, with your product as the hero.' },
  { id: 'local', name: 'Local business promo', kind: 'ad', base: 75, ex: 'taxis', desc: 'For taxis, salons, clinics, restaurants and trades: your area, your offer, your number.' },
  { id: 'spokes', name: 'AI spokesperson', kind: 'ad', base: 75, ex: 'presenter', twin: true, desc: 'A presenter who speaks to camera for your brand, in the language you sell in.' },
  { id: 'lesson', name: 'Course lesson videos', kind: 'lesson', base: 35, ex: 'homecare', twin: true, desc: 'Your PDFs, slides or notes turned into presented lessons with one consistent look.' },
  { id: 'training', name: 'Training & explainer', kind: 'min', base: 80, ex: 'staff', twin: true, desc: 'Staff training, onboarding, product knowledge and how-to videos, priced per minute.' },
  { id: 'cartoon', name: 'Animated cartoon episode', kind: 'min', base: 120, ex: 'cartoon', desc: 'Characters that stay the same from scene to scene, for kids’ channels and brands.' },
  { id: 'drama', name: 'Drama series episode', kind: 'min', base: 100, ex: 'drama', tall: true, desc: 'Vertical story episodes with a cast, dialogue, subtitles and a cliffhanger, for TikTok, Facebook and YouTube.' },
  { id: 'podcast', name: 'AI podcast clip', kind: 'ad', base: 60, ex: 'host', twin: true, desc: 'A host, a studio and a message, with captions. A grown-up host or a talking baby, the same one every time.' },
  { id: 'char', name: '3D character ad', kind: 'ad', base: 130, icon: '◆', desc: 'A mascot or character that sells your product, designed once and reused in every ad.' },
  { id: 'broll', name: 'Branded B-roll pack', kind: 'pack', base: 75, ex: 'van', desc: 'Short clips of your van, shop, product or team for ads, reels and your website.' },
  { id: 'faceless', name: 'Faceless shorts', kind: 'ad', base: 25, icon: '▶', desc: 'Voice, visuals and captions for TikTok, Reels and Shorts. No presenter needed.' }
];
const LEN = {
  ad: { label: 'Length', opts: [['up to 15 s', .8], ['15–30 s', 1], ['30–60 s', 1.5], ['60–90 s', 2]], def: 1 },
  lesson: { label: 'Length of each lesson', opts: [['up to 1 min', 1], ['1–3 min', 2], ['3–5 min', 3]], def: 0 },
  min: { label: 'Length of each video', opts: [['1 min', 1], ['2 min', 2], ['3 min', 3], ['5 min', 5], ['8 min', 8], ['10 min', 10]], def: 0 },
  pack: { label: 'Clips in the pack', opts: [['10 clips', 1, 10], ['20 clips', 1.8, 20], ['40 clips', 3.2, 40]], def: 0 }
};
const QTY = { ad: [1, 2, 3, 5, 10, 20, 30], lesson: [1, 5, 10, 20, 30, 50], min: [1, 2, 3, 5, 10], pack: [1, 2, 3] };
const UNIT = { ad: ['video', 'videos'], lesson: ['lesson', 'lessons'], min: ['video', 'videos'], pack: ['pack', 'packs'] };
const SIZES = [['916', '9:16'], ['45', '4:5'], ['11', '1:1'], ['169', '16:9']];
// Volume pricing (DRAFT): every step up makes each video cheaper, so a bigger order feels like a better deal
const DISC = {
  ad: [[30, .4], [20, .35], [10, .3], [5, .2], [3, .15], [2, .1]],
  lesson: [[50, .4], [30, .35], [20, .3], [10, .25], [5, .15]],
  min: [[10, .3], [5, .2], [3, .15], [2, .1]],
  pack: [[3, .2], [2, .1]]
};
const discFor = (k, q) => (DISC[k].find(([n]) => q >= n) || [0, 0])[1];
const CUR = { USD: ['$', 1], GBP: ['£', .79], EUR: ['€', .92] };
const EXTRAS = [
  ['rush', 'Rush delivery', '+30%'],
  ['rev', 'Extra revision round', '+$10 / video'],
  ['raw', 'Raw clips and project files', '+$15'],
  ['twin', 'Your own AI twin (with your consent)', '+$45 once'],
  ['monthly', 'Monthly plan: same order every month', '−10%']
];
const S = { type: 'ugc', len: 1, qty: 1, hooks: 1, sizes: ['916'], lang: 0, ex: {}, cur: 'USD' };
let priceType;

(() => {
  const typesEl = $('#avpTypes'); if (!typesEl) return;
  const T = () => TYPES.find(t => t.id === S.type), K = () => T().kind;
  const money = (usd, round = 1) => { const [sym, r] = CUR[S.cur]; const v = Math.round(usd * r / round) * round; return sym + v.toLocaleString('en-US'); };
  typesEl.innerHTML = TYPES.map(t => `<button type="button" class="avp-t" data-t="${t.id}"><b>${t.name}</b><small data-from="${t.base}${t.kind === 'min' ? '/min' : t.kind === 'lesson' ? '/lesson' : ''}"></small></button>`).join('');
  $('#avpExtras').innerHTML = EXTRAS.map(([k, l, p]) => `<button type="button" data-x="${k}">${l}<small data-xp="${k}">${p}</small></button>`).join('');
  $('#avpSizes').innerHTML = SIZES.map(([k, l]) => `<button type="button" data-sz="${k}">${l}</button>`).join('');
  $('#avpHooks').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-h="${n}">${n}</button>`).join('');
  $('#avpLang').innerHTML = [0, 1, 2, 3].map(n => `<button type="button" data-l="${n}">${n ? '+' + n : 'English only'}</button>`).join('');

  const seg = (el, attr, val) => $$('button', el).forEach(b => b.classList.toggle('on', String(b.dataset[attr]) === String(val)));
  const fromLabels = () => $$('[data-from]', typesEl).forEach(s => { const [n, u = ''] = s.dataset.from.split('/'); s.textContent = 'from ' + money(+n) + (u ? ' / ' + u : ''); });
  const extraLabels = () => { const k = K();
    $('[data-xp="rev"]').textContent = '+' + money(10) + ' / ' + UNIT[k][0];
    $('[data-xp="raw"]').textContent = '+' + money(15);
    $('[data-xp="twin"]').textContent = '+' + money(45) + ' once'; };

  const draw = () => {
    const t = T(), k = t.kind, L = LEN[k];
    if (S.len >= L.opts.length) S.len = L.def;
    if (!QTY[k].includes(S.qty)) S.qty = QTY[k][0];
    seg(typesEl, 't', S.type);
    $('#avpLenLabel').textContent = L.label;
    $('#avpLen').innerHTML = L.opts.map((o, i) => `<button type="button" data-i="${i}" class="${i === S.len ? 'on' : ''}">${o[0]}</button>`).join('');
    $('#avpQty').innerHTML = QTY[k].map(n => { const c = compute(n), d = discFor(k, n);
      return `<button type="button" data-q="${n}" class="${n === S.qty ? 'on' : ''}"><b>${n}</b><span>${n === 1 ? UNIT[k][0] : UNIT[k][1]}</span><small>${sym()}${perOf(c).toLocaleString('en-US')} each</small>${d ? `<i>−${Math.round(d * 100)}%</i>` : ''}</button>`; }).join('');
    $('#avpQtyHint').textContent = `The more you order, the less each ${UNIT[k][0]} costs: up to ${Math.round(DISC[k][0][1] * 100)}% off.`;
    $('#avpHooksF').classList.toggle('off', k !== 'ad'); if (k !== 'ad') S.hooks = 1;
    $('#avpLangF').classList.toggle('off', k === 'pack'); if (k === 'pack') S.lang = 0;
    seg($('#avpHooks'), 'h', S.hooks); seg($('#avpLang'), 'l', S.lang);
    $$('#avpSizes button').forEach(b => b.classList.toggle('on', S.sizes.includes(b.dataset.sz)));
    const twinBtn = $('[data-x="twin"]'); twinBtn.disabled = !t.twin; if (!t.twin) S.ex.twin = false;
    $$('#avpExtras button').forEach(b => b.classList.toggle('on', !!S.ex[b.dataset.x]));
    $$('.avp-cur button').forEach(b => b.classList.toggle('on', b.dataset.cur === S.cur));
    fromLabels(); extraLabels();
    calc();
  };

  let last = null;
  const tween = (el, to, sym, tail) => {
    const from = +(el.dataset.v || 0); el.dataset.v = to; cancelAnimationFrame(el._raf);
    if (reduce || from === to) { el.textContent = sym + to.toLocaleString('en-US') + tail; return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3);
      el.textContent = sym + Math.round(from + (to - from) * e).toLocaleString('en-US') + tail; if (k < 1) el._raf = requestAnimationFrame(step); };
    el._raf = requestAnimationFrame(step);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  };
  const sym = () => CUR[S.cur][0];
  const roundTotal = usd => Math.round(usd * CUR[S.cur][1]);
  const perOf = c => Math.round(roundTotal(c.sub) / c.q);
  // everything for one quantity: the lines, the price after discounts (sub) and before them (full), in USD
  const compute = q => {
    const t = T(), k = t.kind, o = LEN[k].opts[S.len], mins = k === 'min' ? o[1] : 1;
    const lines = [], each = t.base * o[1], vids = each * q, d = discFor(k, q);
    lines.push([`${t.name} · ${o[0]} × ${q}`, vids]);
    if (d) lines.push([`Volume price: ${Math.round(d * 100)}% off each ${UNIT[k][0]}`, -vids * d, 'disc']);
    if (k === 'ad' && S.hooks > 1) lines.push([`${S.hooks - 1} extra hook${S.hooks > 2 ? 's' : ''} per video`, (S.hooks - 1) * 10 * q]);
    const xs = S.sizes.length - 1;
    if (xs > 0) lines.push([`${xs} extra size${xs > 1 ? 's' : ''} (${S.sizes.map(z => SIZES.find(x => x[0] === z)[1]).join(', ')})`, xs * (k === 'min' ? 10 : 5) * q]);
    if (S.lang) lines.push([`${S.lang} extra language${S.lang > 1 ? 's' : ''}`, S.lang * q * (k === 'ad' ? 20 : k === 'lesson' ? 10 : 15 * mins)]);
    if (S.ex.rev) lines.push(['Extra revision round', 10 * q]);
    if (S.ex.raw) lines.push(['Raw clips and project files', 15]);
    if (S.ex.twin) lines.push(['Your own AI twin', 45]);
    let sub = lines.reduce((a, l) => a + l[1], 0), full = sub + vids * d;
    if (S.ex.rush) { lines.push(['Rush delivery (+30%)', sub * .3]); sub *= 1.3; full *= 1.3; }
    if (S.ex.monthly) { lines.push(['Monthly plan (−10%)', -sub * .1, 'disc']); sub *= .9; }
    return { t, k, o, q, mins, lines, sub, full };
  };
  const calc = () => {
    const c = compute(S.qty), { t, k, o, q, mins, lines } = c;
    const [s0, r] = CUR[S.cur], unit = UNIT[k][0], mo = S.ex.monthly ? '/mo' : '';
    const total = roundTotal(c.sub), dep = Math.round(total / 2), per = perOf(c);
    const fullTotal = roundTotal(c.full), was = Math.round(fullTotal / q), save = fullTotal - total;
    $('#avpLines').innerHTML = lines.map(([l, v, cl]) => `<li class="${cl || ''}"><span>${l}</span><b>${v < 0 ? '−' : ''}${s0}${Math.abs(Math.round(v * r)).toLocaleString('en-US')}</b></li>`).join('');
    // the big number is the price of ONE video; it drops as the order grows
    $('#avpPerL').textContent = `Price per ${unit}, all in`;
    tween($('#avpPer'), per, s0, '');
    $('#avpPerU').textContent = '/ ' + unit + (S.ex.monthly ? ' a month' : '');
    $('#avpWas').textContent = save > 0 && was > per ? s0 + was.toLocaleString('en-US') : '';
    $('#avpSave').textContent = save > 0 ? `You save ${s0}${save.toLocaleString('en-US')} (${Math.round(save / fullTotal * 100)}%) on this order` : '';
    $('#avpTotalL').textContent = `Total for ${q} ${q === 1 ? unit : UNIT[k][1]}`;
    tween($('#avpTotal'), total, s0, mo);
    $('#avpDep').textContent = s0 + dep.toLocaleString('en-US'); $('#avpBal').textContent = s0 + (total - dep).toLocaleString('en-US');
    // nudge to the next step up: show how much cheaper each video gets
    const nx = QTY[k].find(n => n > q), nb = $('#avpNext');
    if (nx && discFor(k, nx) > discFor(k, q)) {
      const cn = compute(nx), pn = perOf(cn);
      nb.hidden = false; nb.classList.remove('top'); nb.dataset.q = nx;
      nb.innerHTML = `<span>Make it <b>${nx} ${UNIT[k][1]}</b> and each one drops to <b>${s0}${pn.toLocaleString('en-US')}</b>${per > pn ? ` (${s0}${(per - pn).toLocaleString('en-US')} less per ${unit})` : ''}.</span><span class="arr">→</span>`;
    } else if (discFor(k, q)) {
      nb.hidden = false; nb.classList.add('top'); delete nb.dataset.q;
      nb.innerHTML = `<span>You have the <b>best volume price</b>: ${Math.round(discFor(k, q) * 100)}% off each ${unit}.</span>`;
    } else nb.hidden = true;
    // delivery estimate in working days from the approved script
    let days = k === 'ad' ? 4 + Math.ceil((q - 1) * .8) + (o[1] >= 2 ? 1 : 0)
      : k === 'lesson' ? 4 + Math.ceil(q * .5)
      : k === 'min' ? 3 + Math.ceil(mins * q * .8)
      : 3 + Math.ceil(o[2] / 10) * 2 + (q - 1) * 2;
    if (S.lang) days += 1;
    if (S.ex.rush) days = Math.max(2, Math.ceil(days * .6));
    const batch = q >= 10 && k !== 'pack' ? ' Big orders arrive in batches, so the first videos come sooner.' : '';
    $('#avpEta').innerHTML = `Delivery in about <b>${days}–${days + 2} working days</b> from the approved script.${batch}`;
    $('#avpRevInc').textContent = (S.ex.rev ? '2 revision rounds' : '1 revision round') + ' per ' + unit;
    last = { t, o, q, lines, total: s0 + total.toLocaleString('en-US') + (S.ex.monthly ? ' a month' : ''), per: s0 + per.toLocaleString('en-US'), dep: s0 + dep.toLocaleString('en-US'), days };
  };

  typesEl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const was = K(); S.type = b.dataset.t;
    if (K() !== was) { S.len = LEN[K()].def; S.sizes = [K() === 'ad' || K() === 'pack' ? '916' : '169']; }
    clearPreset(); draw(); });
  $('#avpLen').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { S.len = +b.dataset.i; clearPreset(); draw(); } });
  $('#avpQty').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { S.qty = +b.dataset.q; clearPreset(); draw(); } });
  $('#avpNext').addEventListener('click', () => { const n = +$('#avpNext').dataset.q; if (n) { S.qty = n; clearPreset(); draw(); } });
  $('#avpHooks').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) { S.hooks = +b.dataset.h; clearPreset(); draw(); } });
  $('#avpLang').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { S.lang = +b.dataset.l; clearPreset(); draw(); } });
  $('#avpSizes').addEventListener('click', e => { const b = e.target.closest('[data-sz]'); if (!b) return; const z = b.dataset.sz;
    if (S.sizes.includes(z)) { if (S.sizes.length > 1) S.sizes = S.sizes.filter(x => x !== z); } else S.sizes.push(z); clearPreset(); draw(); });
  $('#avpExtras').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { S.ex[b.dataset.x] = !S.ex[b.dataset.x]; clearPreset(); draw(); } });
  $$('.avp-cur button').forEach(b => b.addEventListener('click', () => { S.cur = b.dataset.cur; draw(); }));

  const PRESETS = {
    test: { type: 'ugc', len: 1, qty: 3, hooks: 2, sizes: ['916', '45'], lang: 0, ex: {} },
    launch: { type: 'story', len: 2, qty: 5, hooks: 3, sizes: ['916', '45', '11'], lang: 0, ex: {} },
    monthly: { type: 'ugc', len: 1, qty: 10, hooks: 2, sizes: ['916', '45'], lang: 0, ex: { monthly: true } },
    course: { type: 'lesson', len: 0, qty: 30, hooks: 1, sizes: ['169'], lang: 0, ex: {} },
    training: { type: 'training', len: 3, qty: 1, hooks: 1, sizes: ['169'], lang: 0, ex: {} },
    episode: { type: 'cartoon', len: 1, qty: 1, hooks: 1, sizes: ['169'], lang: 0, ex: {} },
    series: { type: 'drama', len: 1, qty: 5, hooks: 1, sizes: ['916'], lang: 0, ex: {} }
  };
  const pBtns = $$('[data-preset]');
  const clearPreset = () => pBtns.forEach(b => b.classList.remove('on'));
  pBtns.forEach(b => b.addEventListener('click', () => { const p = PRESETS[b.dataset.preset];
    Object.assign(S, JSON.parse(JSON.stringify(p))); draw(); pBtns.forEach(x => x.classList.toggle('on', x === b)); }));

  priceType = (type, go) => { const t = TYPES.find(x => x.id === type); if (!t) return;
    S.type = type; S.len = LEN[t.kind].def; S.qty = QTY[t.kind][0]; S.hooks = t.kind === 'ad' ? 2 : 1;
    S.sizes = [t.tall || t.kind === 'ad' || t.kind === 'pack' ? '916' : '169']; S.lang = 0; S.ex = {}; clearPreset(); draw();
    if (go) $('#pricing').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };

  const send = via => {
    if (!last) return; const k = last.t.kind;
    const ex = EXTRAS.filter(([x]) => S.ex[x]).map(e => e[1]);
    const msg = ['Hi Simeon, I would like to order AI video:', '',
      `${last.t.name}: ${last.q} ${last.q === 1 ? UNIT[k][0] : UNIT[k][1]}, ${last.o[0]}`,
      k === 'ad' && S.hooks > 1 ? `Hooks per video: ${S.hooks}` : null,
      'Sizes: ' + S.sizes.map(s => SIZES.find(z => z[0] === s)[1]).join(', '),
      S.lang ? `Extra languages: ${S.lang}` : null,
      ex.length ? 'Extras: ' + ex.join(', ') : null,
      `Price shown: ${last.total} (${last.per} per ${UNIT[k][0]}; half upfront: ${last.dep})`,
      `Delivery shown: about ${last.days}-${last.days + 2} working days`].filter(x => x != null).join('\n');
    sendMsg(via, msg, 'AI video order: ' + last.t.name);
  };
  $('#avpWa').addEventListener('click', () => send('wa'));
  $('#avpMail').addEventListener('click', () => send('mail'));
  draw();
})();

function sendMsg(via, msg, subject) {
  const wa = ($('[data-s="waText"]') || {}).textContent || '', num = (wa.match(/\+?[\d\s]{8,}/) || ['2348110117004'])[0].replace(/\D/g, '') || '2348110117004';
  const mail = (($('[data-s="email"]') || {}).textContent || 'simeono.automation@gmail.com').trim();
  if (via === 'mail') location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
  else open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

/* ---------- WHAT I MAKE: the thirteen types, each with a real example where there is one ---------- */
(() => {
  const grid = $('#avkGrid'); if (!grid) return;
  const ACC = { ugc: '#F2A33A', story: '#7C8CF8', film: '#4FB8D8', local: '#E8E8E8', spokes: '#B9B2A6', lesson: '#3F6BE0', training: '#8DBF5A', cartoon: '#F5C542', char: '#B07CF8', broll: '#E2463A', drama: '#E7C27D', podcast: '#F29BB2', faceless: '#3DDC97' };
  grid.innerHTML = TYPES.map(t => { const it = t.ex && ITEMS[t.ex]; const u = t.kind === 'min' ? ' / min' : t.kind === 'lesson' ? ' / lesson' : t.kind === 'pack' ? ' / pack' : '';
    return `<article class="avk-c" data-r style="--acc:${ACC[t.id]}">
      <div class="avk-vis${it ? ' has" data-watch="' + t.ex : ''}">${it ? `<img src="${M}${it.poster}" alt="" loading="lazy"><span class="avk-ex">Example: ${it.title}</span>` : `<div class="ph">${t.icon}<small>Example on request</small></div>`}</div>
      <div class="avk-b"><h3>${t.name}</h3><p>${t.desc}</p><span class="avk-from">from <b data-base="${t.base}">$${t.base}</b>${u}</span>
      <div class="avk-btns">${it ? `<button type="button" data-watch="${t.ex}">▶ Watch</button>` : ''}<button type="button" class="pr" data-price="${t.id}">Price it →</button></div></div></article>`; }).join('') +
    `<a class="avk-c avk-ask" href="#contact" data-r><b>Not on the list?</b><span>Music videos, wedding invites, property tours, menus that move: if you can describe it, I'll tell you straight whether AI can do it well, and send free test frames.</span><i>Tell me what you have in mind →</i></a>`;
  grid.addEventListener('click', e => { const b = e.target.closest('[data-price]'); if (b) priceType(b.dataset.price, true); });
  const LOOP = { glowlab: 'glowlab-a-loop.mp4', neuronest: 'neuronest-loop.mp4', cream: 'cream-loop.mp4', taxis: 'taxis-loop.mp4', presenter: 'presenter-loop.mp4', homecare: 'course/c11.mp4', staff: 'course/c53.mp4', cartoon: 'cartoon-loop.mp4', van: 'van-loop.mp4', drama: 'drama-loop.mp4', host: 'host-loop.mp4' };
  if (fine && !reduce) $$('.avk-vis.has', grid).forEach(vis => {
    let v = null;
    vis.closest('.avk-c').addEventListener('pointerenter', () => {
      if (!v) { v = document.createElement('video'); v.className = 'hv'; v.muted = true; v.loop = true; v.playsInline = true; v.src = M + LOOP[vis.dataset.watch]; vis.insertBefore(v, vis.querySelector('.avk-ex')); }
      v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); v.classList.add('on'); });
    vis.closest('.avk-c').addEventListener('pointerleave', () => { if (v) { v.pause(); v.classList.remove('on'); } });
  });
  reveal(grid);
  // keep the "from" prices in the chosen currency
  const sync = () => { const [sym, r] = CUR[S.cur]; $$('[data-base]', grid).forEach(b => b.textContent = sym + Math.round(+b.dataset.base * r)); };
  $$('.avp-cur button').forEach(b => b.addEventListener('click', sync));
})();

/* ---------- CONTACT: free test frames request ---------- */
(() => {
  const form = $('#avBrief'); if (!form) return;
  $$('.chips', form).forEach(c => c.addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.classList.toggle('on'); }));
  let via = 'wa';
  $$('button[type="submit"]', form).forEach(b => b.addEventListener('click', () => via = b.dataset.via));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const prod = $('#aProduct').value.trim(), name = $('#aName').value.trim();
    const pick = id => $$('#' + id + ' button.on').map(b => b.textContent).join(', ');
    const ty = pick('aType'), wh = pick('aWhere');
    const msg = ['Hi Simeon, I would like 3 free test frames.', '', 'Product or business: ' + prod,
      ty ? 'Kind of video: ' + ty : null, wh ? 'It will run on: ' + wh : null,
      name ? 'Name: ' + name : null, '', 'I will send a photo of the product here.'].filter(x => x != null).join('\n');
    sendMsg(via, msg, 'Free test frames' + (name ? ' for ' + name : ''));
  });
})();

/* =================== the captivating layer =================== */

/* film-leader countdown: once per visit, skippable */
(() => {
  const root = document.documentElement; if (!root.classList.contains('av-intro-on')) return;
  const done = () => { if (!root.classList.contains('av-intro-on')) return; root.classList.remove('av-intro-on'); try { sessionStorage.setItem('av-intro', '1'); } catch (e) {} };
  setTimeout(done, 2150);
  $('#avIntro').addEventListener('click', done);
  addEventListener('keydown', done, { once: true });
})();

/* words with video inside them: an SVG clipPath shaped like the word, laid exactly over the HTML text */
(() => {
  const knocks = $$('.av-knock'); if (!knocks.length) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'kclips'); svg.setAttribute('aria-hidden', 'true');
  document.body.appendChild(svg);
  const parts = knocks.map((k, i) => {
    const kt = $('.kt', k), v = $('.kv', k), id = 'kclip' + i;
    const cp = document.createElementNS(NS, 'clipPath'); cp.id = id; cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
    const tx = document.createElementNS(NS, 'text'); tx.textContent = kt.textContent; cp.appendChild(tx); svg.appendChild(cp);
    const mark = document.createElement('i'); mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; kt.appendChild(mark);
    return { k, kt, v, tx, mark, id };
  });
  const fit = () => parts.forEach(({ k, kt, v, tx, mark, id }) => {
    const cs = getComputedStyle(kt), kr = k.getBoundingClientRect(), mr = mark.getBoundingClientRect(), tr = kt.getBoundingClientRect();
    // the video covers the word's box; the clip text sits on the same baseline, in the same font
    v.style.left = (tr.left - kr.left) + 'px'; v.style.top = (tr.top - kr.top) + 'px'; v.style.width = tr.width + 'px'; v.style.height = tr.height + 'px';
    const scale = kr.width / k.offsetWidth || 1; // ignore transforms while the line slides in
    tx.setAttribute('x', parseFloat(cs.paddingLeft) || 0);
    tx.setAttribute('y', ((mr.top - tr.top) / scale).toFixed(2));
    tx.setAttribute('font-family', cs.fontFamily); tx.setAttribute('font-size', cs.fontSize); tx.setAttribute('font-style', cs.fontStyle);
    tx.setAttribute('font-weight', cs.fontWeight); tx.setAttribute('letter-spacing', cs.letterSpacing);
    v.style.clipPath = `url(#${id})`; k.classList.add('ready');
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fit(); addEventListener('resize', fit); });
  parts.forEach(p => loopIO.observe(p.v));
})();

/* viewfinder: the focus box follows the pointer, and hunts on its own when the pointer is away */
(() => {
  const vf = $('.vf'), f = $('#vfFocus'), hero = $('.av-hero'); if (!vf || reduce) return;
  const spots = [[52, 30], [70, 22], [24, 42], [74, 74], [30, 84], [56, 58]];
  let k = 0, away = true;
  const to = (x, y) => { f.style.setProperty('--fx', x + '%'); f.style.setProperty('--fy', y + '%'); };
  setInterval(() => { if (away) { k = (k + 1) % spots.length; to(...spots[k]); } }, 3500);
  if (!fine) return;
  hero.addEventListener('pointermove', e => { const r = vf.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    away = !(x > 0 && x < 100 && y > 0 && y < 100); if (!away) to(x, y); });
  hero.addEventListener('pointerleave', () => away = true);
})();

/* SHOWREEL: the window grows to full screen as you scroll */
(() => {
  const sec = $('#reel'); if (!sec) return;
  const v = $('video', sec), tc = $('#avrTc'), stats = $$('[data-count]', sec);
  let counted = false;
  const count = () => { counted = true; stats.forEach(b => { const n = +b.dataset.count, t0 = performance.now();
    if (reduce) { b.textContent = n; return; }
    (function step(t) { const k = clamp((t - t0) / 1100, 0, 1); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0); }); };
  const upd = () => {
    if (reduce) { sec.style.setProperty('--p', 1); return; }
    const r = sec.getBoundingClientRect(), run = sec.offsetHeight - innerHeight;
    const p = clamp(-r.top / (run * .8), 0, 1);
    sec.style.setProperty('--p', p.toFixed(4));
    if (p > .75 && !counted) count();
  };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; upd(); }); }, { passive: true });
  addEventListener('resize', upd); upd();
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(v); if (reduce && !counted) count(); } else v.pause(); }, { threshold: .05 }).observe(sec);
  const pad = n => String(n).padStart(2, '0');
  v.addEventListener('timeupdate', () => { const s = v.currentTime; tc.textContent = `00:${pad(Math.floor(s))}:${pad(Math.floor((s % 1) * 24))}`; });
  $('.avr-win', sec).addEventListener('click', () => $('#work').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
})();

/* moving type: the two rows slide against each other with the scroll */
(() => {
  const band = $('.av-band'); if (!band || reduce) return;
  const rows = $$('.ab-row', band);
  const upd = () => { const r = band.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const k = (innerHeight - r.top) / (innerHeight + r.height);
    rows[0].style.transform = `translate3d(${-k * 30}%,0,0)`; rows[1].style.transform = `translate3d(${-30 + k * 30}%,0,0)`; };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; upd(); }); }, { passive: true }); upd();
})();

/* play cursor, card tilt and glare, magnetic buttons (mouse only) */
(() => {
  if (!fine || reduce) return;
  const cur = $('#avCursor'); let x = -200, y = -200;
  const targets = '.avw-card, .avk-vis.has';
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.style.setProperty('--cx', x + 'px'); cur.style.setProperty('--cy', y + 'px');
    cur.style.setProperty('--cs', e.target.closest(targets) && !e.target.closest('.avt') ? 1 : 0); }, { passive: true });
  addEventListener('scroll', () => { const el = document.elementFromPoint(x, y); cur.style.setProperty('--cs', el && el.closest(targets) ? 1 : 0); }, { passive: true });
  $$('.avw-card').forEach(c => {
    c.insertAdjacentHTML('beforeend', '<span class="glare"></span>');
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--ry', ((px - .5) * 7).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - py) * 7).toFixed(2) + 'deg');
      c.style.setProperty('--gx', px * 100 + '%'); c.style.setProperty('--gy', py * 100 + '%'); c.classList.add('tilt'); });
    c.addEventListener('pointerleave', () => c.classList.remove('tilt'));
  });
  $$('.btn.signal').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 10}px,${((e.clientY - r.top) / r.height - .5) * 8}px)`; });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
})();

/* headings arrive word by word */
(() => {
  if (reduce) return;
  const split = el => { let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) { const parts = n.textContent.split(/(\s+)/); const frag = document.createDocumentFragment();
        parts.forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(' '));
          else { const o = document.createElement('span'); o.className = 'wd'; const s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = w; o.appendChild(s); frag.appendChild(o); } });
        n.replaceWith(frag); }
      else if (n.nodeType === 1 && !n.classList.contains('wd')) walk(n); });
    walk(el); };
  $$('.sec-head h2, .avm-rail h2, .avf-in h2, .av-contact h2').forEach(h => { split(h);
    if (!h.closest('[data-r]')) { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { h.classList.add('in'); o.disconnect(); } }, { threshold: .4 }); o.observe(h); } });
})();
})();
