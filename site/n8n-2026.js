/* n8n 2026 look for the replay + builder editors (TEST PAGE ONLY until approved).
   1. Swaps the old coral n8n mark for the 2026 symbol (pink, from n8n's brand page) wherever logo('n8n') is drawn.
   2. Adds n8n-style connection handles, AI Agent sub-ports and the end "+" to the replay editor's nodes.
   Must load after icons.js and before motion.js runs (motion.js is deferred, so a plain script at the end of <body> is fine). */
(() => {
  const SYM = 'M15 30C16.4063 30 16.875 29.5313 16.875 28.125V24.375C16.875 18.75 18.75 16.875 24.375 16.875H28.125C33.75 16.875 35.625 18.75 35.625 24.375V28.125C35.625 29.5313 36.0938 30 37.5 30C38.9063 30 39.375 29.5313 39.375 28.125V24.375C39.375 18.75 41.25 16.875 46.875 16.875H50.625C56.25 16.875 58.125 18.75 58.125 24.375V28.125C58.125 29.5313 58.5938 30 60 30C61.4063 30 61.875 29.5313 61.875 28.125V24.375C61.875 18.75 63.75 16.875 69.375 16.875H73.125C74.5313 16.875 75 16.4063 75 15C75 13.5938 74.5313 13.125 73.125 13.125H69.375C63.75 13.125 61.875 11.25 61.875 5.625V1.875C61.875 0.46875 61.4063 0 60 0C58.5938 0 58.125 0.46875 58.125 1.875V5.625C58.125 11.25 56.25 13.125 50.625 13.125H46.875C41.25 13.125 39.375 11.25 39.375 5.625V1.875C39.375 0.46875 38.9063 0 37.5 0C36.0938 0 35.625 0.46875 35.625 1.875V5.625C35.625 11.25 33.75 13.125 28.125 13.125H24.375C18.75 13.125 16.875 11.25 16.875 5.625V1.875C16.875 0.46875 16.4063 0 15 0C13.5938 0 13.125 0.46875 13.125 1.875V5.625C13.125 11.25 11.25 13.125 5.625 13.125H1.875C0.46875 13.125 0 13.5938 0 15C0 16.4063 0.46875 16.875 1.875 16.875H5.625C11.25 16.875 13.125 18.75 13.125 24.375V28.125C13.125 29.5313 13.5938 30 15 30Z';
  window.ICONS = window.ICONS || {};
  // the symbol is 2.5:1, so it is drawn a little wider than the 24px box (logo() uses a fixed 24x24 viewBox)
  window.ICONS.n8n = { t: 'n8n', c: '#FF91AC', svg: `<svg x="-4" y="0" width="32" height="24" viewBox="0 0 75 30" overflow="visible"><path fill="#FF91AC" d="${SYM}"/></svg>` };
  document.documentElement.classList.add('n8n-2026');

  // ---- replay editor: decorate nodes each time motion.js rebuilds the canvas ----
  function decorate(world) {
    const win = world.closest('.ed-window');
    if (!win || !win.classList.contains('t-n8n') || win.classList.contains('bl-win')) return; // the builder already draws its own handles
    const nodes = [...world.querySelectorAll('.en.n8')];
    if (!nodes.length || nodes[0].dataset.dec) return;
    // which nodes have an outgoing wire? (wires are svg paths in order of the flow's edges; read them back from the positions)
    const lefts = nodes.map(n => parseFloat(n.style.left)), tops = nodes.map(n => parseFloat(n.style.top));
    const outs = new Set();
    world.querySelectorAll('path.ew').forEach(p => {
      const m = /^M([\d.]+) ([\d.]+)/.exec(p.getAttribute('d')); if (!m) return;
      const x = +m[1] - 90, y = +m[2] - 45; // n8n wires start at the node's right edge, middle
      nodes.forEach((n, i) => { if (Math.abs(lefts[i] - x) < 2 && Math.abs(tops[i] - y) < 2) outs.add(i); });
    });
    nodes.forEach((n, i) => {
      n.dataset.dec = '1';
      const face = n.querySelector('.n8-face'), sub = (n.querySelector('.n8-lbl small') || {}).textContent || '';
      if (!face) return;
      if (!n.classList.contains('trig')) face.insertAdjacentHTML('beforeend', '<i class="h2-in" aria-hidden="true"></i>');
      face.insertAdjacentHTML('beforeend', '<i class="h2-out" aria-hidden="true"></i>');
      if (!outs.has(i)) face.insertAdjacentHTML('beforeend', '<i class="h2-plus" aria-hidden="true"><b>+</b></i>');
      if (/agent/i.test(sub)) {
        n.classList.add('n8-agent');
        face.insertAdjacentHTML('beforeend', '<span class="ag-ports" aria-hidden="true"><i><em>Model</em></i><i><em>Memory</em></i><i><em>Tool</em></i></span>');
      }
    });
  }
  function watch() {
    document.querySelectorAll('#edWorld').forEach(w => {
      decorate(w);
      new MutationObserver(() => decorate(w)).observe(w, { childList: true });
      const win = w.closest('.ed-window');
      if (win) new MutationObserver(() => { const f = w.querySelector('.en.n8'); if (f && !f.dataset.dec) decorate(w); }).observe(win, { attributes: true, attributeFilter: ['class'] });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
