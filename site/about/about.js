/* About page: menu, sections that come up as you scroll, tilt on the opening photos, full-size photos, copy the bio. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nav = $('#nav'), menu = $('#menuBtn');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });
  menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('menu'));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('menu'); menu.setAttribute('aria-expanded', false); }));
  $('#yr').textContent = new Date().getFullYear();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('[data-r]').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

  const scene = $('.ab-scene'), hero = $('.ab-hero');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    hero.addEventListener('pointermove', e => { scene.style.setProperty('--ry', (-7 + (e.clientX / innerWidth - .5) * 14).toFixed(1) + 'deg'); scene.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 8).toFixed(1) + 'deg'); }, { passive: true });
    hero.addEventListener('pointerleave', () => { scene.style.removeProperty('--ry'); scene.style.removeProperty('--rx'); });
  }

  const box = $('#box'), img = $('#boxImg');
  $$('.ab-open').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey || !box.showModal) return; e.preventDefault(); const p = $('img', a); img.src = a.href; img.alt = p.alt; $('#boxCap').textContent = p.alt; box.showModal(); }));
  $('#boxX').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target !== img) box.close(); });

  const copy = $('#copyBio');
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText($('#bio').textContent.trim()); copy.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($('#bio')); copy.textContent = 'Selected, now copy it'; }
    setTimeout(() => copy.textContent = 'Copy the bio', 2400);
  };
})();
