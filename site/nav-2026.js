/* Top menu (live since 2026-11-26): 5 main links + a "More" menu (markup in index.html), and the link for the section you're reading is highlighted. */
(() => {
  const links = document.querySelector('.nav-links'), wrap = links && links.querySelector('.nav-more'); if (!wrap) return;
  const all = [...links.querySelectorAll('a')];
  const menu = wrap.querySelector('.nm-menu'), btn = wrap.querySelector('.nm-btn');
  const more = [...menu.querySelectorAll('a')];
  document.documentElement.classList.add('nav-2026');

  const open = o => { wrap.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
  btn.addEventListener('click', e => { e.stopPropagation(); open(!wrap.classList.contains('open')); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wrap.classList.contains('open')) { open(false); btn.focus(); } });
  // app.js closes the phone menu when a link is tapped; links moved into "More" keep their handlers, so nothing else to wire

  // highlight the section in view
  const ids = all.map(a => a.getAttribute('href')).filter(h => h && h.startsWith('#'));
  const secs = ids.map(h => document.querySelector(h)).filter(Boolean);
  let curId = null;
  const mark = id => {
    if (id === curId) return; curId = id;
    all.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
    btn.classList.toggle('on', more.some(a => a.getAttribute('href') === '#' + id));
  };
  const pick = () => {
    const y = innerHeight * .35; let best = null;
    secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = s.id; });
    mark(best);
  };
  let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; pick(); }); }, { passive: true });
  addEventListener('resize', pick); pick();
})();
