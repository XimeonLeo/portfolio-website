/* Calendly in a panel on the page, instead of a new tab.
   - Any link to calendly.com opens here (Ctrl/Cmd-click still opens a new tab).
   - A branded loader shows until Calendly says it is ready (it posts messages to the page when embedded).
   - Head start: connect to Calendly early, and load it quietly when someone hovers or touches a booking link. */
(() => {
  const IS_CAL = a => a && /^https:\/\/calendly\.com\//.test(a.getAttribute('href') || '');
  const LINES = ["Opening Simeon's calendar…", 'Finding the free slots…', 'Almost there…', 'Still loading. Calendly can be slow on some connections.'];

  // connect to Calendly's servers early so the first click is quicker
  const warm = () => ['https://calendly.com', 'https://assets.calendly.com'].forEach(h => {
    const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; document.head.appendChild(l);
  });
  setTimeout(warm, 1500);

  let ov, frame, stage, line, lineT = 0, slowT = 0, loadedUrl = '', ready = false, lastFocus = null;
  const days = Array.from({ length: 35 }, (_, i) => `<b style="--i:${i}"${[9, 11, 16, 18, 23, 25].includes(i) ? ' class="free"' : ''}></b>`).join('');

  function build() {
    if (ov) return;
    ov = document.createElement('div');
    ov.className = 'demo-ov book-ov'; ov.hidden = true;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Book a call with Simeon');
    ov.innerHTML = `<div class="demo-ov-card">
      <div class="demo-ov-bar"><span class="live-dot"></span><b>Book a call</b><span class="demo-ov-sub">Free 30-minute process audit</span><span class="book-done">✓ Booked, check your email</span>
        <button class="demo-ov-x" type="button" aria-label="Close">×</button></div>
      <div class="book-stage">
        <div class="book-load" aria-live="polite">
          <div class="book-cal" aria-hidden="true"><div class="book-cal-top"><i>SO</i><span></span></div><div class="book-days">${days}</div></div>
          <div><p></p><small class="book-slow" hidden>Taking a while? <a target="_blank" rel="noopener">Open the calendar in a new tab ↗</a></small></div>
        </div>
      </div></div>`;
    document.body.appendChild(ov);
    stage = ov.querySelector('.book-stage'); line = ov.querySelector('.book-load p');
    ov.querySelector('.demo-ov-x').onclick = close;
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
  }

  const embedUrl = href => {
    const u = new URL(href);
    u.searchParams.set('embed_domain', location.host || 'localhost');
    u.searchParams.set('embed_type', 'Inline');
    u.searchParams.set('hide_gdpr_banner', '1');
    u.searchParams.set('primary_color', 'ff4f1a');
    return u.toString();
  };

  // create (or reuse) the Calendly frame; preload=true keeps it hidden until the panel opens
  function load(href) {
    build();
    const url = embedUrl(href);
    if (frame && loadedUrl === url) return;
    if (frame) frame.remove();
    ready = false; ov.classList.remove('ready', 'booked');
    frame = document.createElement('iframe');
    frame.title = 'Calendly booking calendar'; frame.allow = 'payment';
    frame.src = url; loadedUrl = url;
    // Calendly's own "ready" messages are the real signal; the load event is a fallback
    frame.addEventListener('load', () => setTimeout(markReady, 900));
    stage.appendChild(frame);
    ov.querySelector('.book-slow a').href = href;
  }
  function markReady() { if (ready || !ov) return; ready = true; ov.classList.add('ready'); clearInterval(lineT); clearTimeout(slowT); }

  addEventListener('message', e => {
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    const ev = e.data.event;
    if (/calendly\.(event_type_viewed|profile_page_viewed|page_height|date_and_time_selected)/.test(ev)) markReady();
    if (ev === 'calendly.event_scheduled') ov.classList.add('booked');
  });

  function open(href) {
    load(href);
    lastFocus = document.activeElement;
    ov.hidden = false; requestAnimationFrame(() => ov.classList.add('on'));
    document.documentElement.style.overflow = 'hidden';
    ov.querySelector('.demo-ov-x').focus();
    if (!ready) {
      let i = 0; line.textContent = LINES[0]; ov.querySelector('.book-slow').hidden = true;
      clearInterval(lineT); lineT = setInterval(() => { i = Math.min(i + 1, LINES.length - 1); line.style.opacity = 0; setTimeout(() => { line.textContent = LINES[i]; line.style.opacity = 1; }, 220); }, 2600);
      clearTimeout(slowT); slowT = setTimeout(() => { ov.querySelector('.book-slow').hidden = false; }, 9000);
    }
  }
  function close() {
    if (!ov || ov.hidden) return;
    ov.classList.remove('on'); document.documentElement.style.overflow = '';
    clearInterval(lineT); clearTimeout(slowT);
    setTimeout(() => { ov.hidden = true; }, 250);
    if (ov.classList.contains('booked')) { frame.remove(); frame = null; loadedUrl = ''; } // fresh calendar next time
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a');
    if (!IS_CAL(a) || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault(); open(a.href);
  });
  // load quietly the moment someone shows interest, so the panel is often ready on click
  const pre = e => { const a = e.target.closest && e.target.closest('a'); if (IS_CAL(a)) load(a.href); };
  document.addEventListener('pointerover', pre, { passive: true });
  document.addEventListener('focusin', pre);
  document.addEventListener('touchstart', pre, { passive: true });
})();
