/* reels.js: "Follow one lead" tunnel, 3D work ring, review deck. Plain script, no library. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const V = "?v=teal1";

/* ---------- tunnel ---------- */
const lead = $("#lead");
let tunnel = () => {}, leadVis = false, sprs = [];
if (lead) {
  const world = $(".rx-world", lead), stations = $$(".rx-st", lead), stepEls = $$(".rx-steps li", lead), clock = $(".rx-clock", lead);
  const CLOCKS = ["11:48:00 pm", "11:48:00 pm", "11:48:02 pm", "11:48:02 pm", "11:48:03 pm", "11:49:10 pm"];
  const SP = 1700, NF = 26, frames = []; let lastStep = -1;
  sprs = $$(".rx-spr", lead).map((el, i) => { el.style.backgroundImage = `url(/assets/3d/${el.dataset.spr}.webp?v=2)`; return { el, off: i * 5, f: -1 }; });
  const setFrame = (s, f) => { f = ((f % 24) + 24) % 24; if (f === s.f) return; s.f = f; s.el.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 33.3333}%`; };
  sprs.forEach(s => setFrame(s, s.off));
  sprs.tick = f => sprs.forEach(s => setFrame(s, f + s.off));
  if (!reduce) {
    lead.classList.add("rx-on");
    for (let i = 0; i < NF; i++) { const f = document.createElement("div"); f.className = "rx-frame" + (i % 5 === 2 ? " t" : ""); world.prepend(f); frames.push({ el: f, z: -500 + i * ((stations.length - 1) * SP + 900) / NF, rot: i * 7 }); }
    lead.style.height = ((stations.length - 1) * 115 + 100) + "vh";
    const ease = f => { f = clamp((f - .22) / .56, 0, 1); return f * f * (3 - 2 * f); };
    tunnel = () => {
      const vh = innerHeight, b = lead.getBoundingClientRect();
      if (b.bottom < -vh || b.top > vh * 2) return;
      const p = clamp(-b.top / (b.height - vh), 0, 1), n = stations.length - 1;
      const t = p * n, i = Math.min(n - 1, Math.floor(t)), cam = (i + ease(t - i)) * SP, wide = innerWidth > 900;
      stations.forEach((el, k) => {
        const e = cam - k * SP; const o = e < -1500 ? 0 : e < -500 ? (e + 1500) / 1000 : e < 110 ? 1 : e < 430 ? 1 - (e - 110) / 320 : 0;
        if (o <= .01) { if (el.style.visibility !== "hidden") { el.style.visibility = "hidden"; el.style.opacity = 0; } return; }
        const x = wide && k ? (k % 2 ? -1 : 1) * Math.min(150, innerWidth * .1) * clamp(-e / 600, 0, 1) : 0;
        el.style.visibility = "visible"; el.style.opacity = o.toFixed(3); el.style.pointerEvents = o > .7 ? "auto" : "none";
        el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,0,${e.toFixed(1)}px)`;
      });
      for (const f of frames) {
        const e = cam - f.z; const o = e < -3400 ? 0 : e < -1800 ? (e + 3400) / 1600 : e < 300 ? 1 : e < 780 ? 1 - (e - 300) / 480 : 0;
        if (o <= .01) { if (f.on) { f.on = false; f.el.style.opacity = 0; } continue; }
        f.on = true; f.el.style.opacity = (o * .9).toFixed(3);
        f.el.style.transform = `translate(-50%,-50%) translate3d(0,0,${e.toFixed(1)}px) rotate(${(f.rot + cam * .004).toFixed(2)}deg)`;
      }
      const step = Math.round(cam / SP);
      if (step !== lastStep) { lastStep = step; stepEls.forEach((li, k) => li.classList.toggle("on", k === step)); clock.textContent = CLOCKS[step]; }
    };
    addEventListener("scroll", tunnel, { passive: true });
    addEventListener("resize", tunnel);
    tunnel();
  }
  new IntersectionObserver(es => { leadVis = es[0].isIntersecting; kick(); }, { rootMargin: "100px" }).observe(lead);
}

/* ---------- work ring ---------- */
const ringWrap = $("#rxRingWrap"), ring = $("#rxRing");
let ringVis = false, paintRing = () => {}, ringStep = () => {};
if (ring) {
  const WORK = [
    ["closing", "Law office · Live build", "Closing documents drafted from a 200-page title binder", "<b>14 pp</b> signing packet per sale"],
    ["matters", "Law office · Live build", "A matter tracker that files every document by itself", "<b>0</b> documents sorted by hand"],
    ["dvoice", "Local services · Demo build", "AI voice receptionist that books and hands off", "<b>2-4 s</b> per spoken reply, measured"],
    ["dwabi", "Beauty salon, Doha · Demo build", "Bilingual WhatsApp assistant, Arabic and English", "<b>AR + EN</b> replies in the customer's language"],
    ["dmissed", "Trades · Demo build", "Missed-call text-back with follow-ups", "<b>1</b> text per caller, even on a repeat call"],
    ["dtitle", "Law office · Demo build", "Title report PDF to a filled Word complaint", "<b>12.6 s</b> from PDF to filled complaint"],
    ["dinvoice", "Construction · Demo build", "AI invoice processing, checked before booking", "<b>6</b> checks in code before booking"],
    ["dcrm", "Any sales team · Demo build", "CRM follow-up that runs every morning", "<b>9</b> tasks created from 8 deals"],
    ["dscreen", "Logistics hiring · Demo build", "Blind AI resume screening with evidence", "<b>0</b> candidates rejected automatically"],
    ["leads", "Lead generation · Own build", "A lead engine that researches 1,000 businesses a run", "<b>1,000+</b> leads in one run"]
  ];
  const N = WORK.length, STEPA = 360 / N; let R = 500, ang = 0, tAng = 0, vel = 0, front = -1, touched = false, drag = null;
  const cards = WORK.map(w => { const d = document.createElement("div"); d.className = "rx-rc"; d.innerHTML = `<img src="assets/work/ring/${w[0]}.webp${V}" width="720" height="450" alt="${w[2]}" draggable="false">`; ring.append(d); return d; });
  const size = () => { const w = ring.offsetWidth; R = Math.round(w / 2 / Math.tan(Math.PI / N)) + 26; cards.forEach((c, i) => c.style.transform = `rotateY(${i * STEPA}deg) translateZ(${R}px)`); paintRing(true); };
  paintRing = force => {
    ring.style.transform = `translateZ(${-R}px) rotateY(${ang.toFixed(2)}deg)`;
    const f = ((Math.round(-ang / STEPA) % N) + N) % N;
    cards.forEach((c, i) => { const d = Math.abs((((i * STEPA + ang) % 360) + 540) % 360 - 180); c.style.opacity = d < 20 ? 1 : d < 60 ? .62 : .3; });
    if (f !== front || force) { front = f; const w = WORK[f]; $("#rxTag").textContent = w[1]; $("#rxTitle").textContent = w[2]; $("#rxStat").innerHTML = w[3]; }
  };
  ringStep = () => { if (!drag) { if (!touched && !reduce) tAng -= .045; ang += (tAng - ang) * (reduce ? 1 : .09); } paintRing(); };
  const to = k => { tAng = -k * STEPA; touched = true; if (reduce) { ang = tAng; paintRing(); } };
  const cur = () => Math.round(-tAng / STEPA);
  const open = () => { const id = WORK[front][0]; if (window.openCase && window.CASES && window.CASES[id]) window.openCase(id); else location.hash = "#work"; };
  $("#rxPrev").onclick = () => to(cur() - 1);
  $("#rxNext").onclick = () => to(cur() + 1);
  $("#rxOpen").onclick = open;
  ringWrap.addEventListener("keydown", e => { if (e.key === "ArrowLeft") to(cur() - 1); if (e.key === "ArrowRight") to(cur() + 1); if (e.key === "Enter") open(); });
  ringWrap.addEventListener("pointerdown", e => { if (e.button) return; drag = { x: e.clientX, a: ang, lx: e.clientX, lt: performance.now(), moved: 0 }; vel = 0; touched = true; });
  addEventListener("pointermove", e => {
    if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
    if (drag.moved > 6) { ringWrap.classList.add("drag"); try { ringWrap.setPointerCapture(e.pointerId); } catch (_) {} }
    const k = innerWidth < 700 ? .34 : .2; ang = tAng = drag.a + dx * k; const now = performance.now(); vel = (e.clientX - drag.lx) * k / Math.max(8, now - drag.lt) * 16; drag.lx = e.clientX; drag.lt = now;
    if (reduce) paintRing();
  });
  const end = e => {
    if (!drag) return; const d = drag; drag = null; ringWrap.classList.remove("drag");
    if (d.moved <= 6) { const b = ringWrap.getBoundingClientRect(), rel = (e.clientX - (b.left + b.width / 2)) / (ring.offsetWidth / 2);
      if (rel > 1.05) to(Math.round(-ang / STEPA) + 1); else if (rel < -1.05) to(Math.round(-ang / STEPA) - 1); else if (e.type === "pointerup") open(); return; }
    tAng = -Math.round((-ang - vel * 9) / STEPA) * STEPA; if (reduce) { ang = tAng; paintRing(); }
  };
  addEventListener("pointerup", end); addEventListener("pointercancel", end);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(size, 150); });
  addEventListener("load", size); size();
  new IntersectionObserver(es => { ringVis = es[0].isIntersecting; kick(); }).observe(ringWrap);
}

/* ---------- review deck ---------- */
const deck = $("#revTrack");
if (deck) {
  const rc = $$(".rev", deck), n = rc.length, count = $("#revCount"); let top = 0, dd = null;
  const lay = () => {
    rc.forEach((c, i) => { const k = (i - top + n) % n; c.style.zIndex = n - k; c.setAttribute("aria-hidden", k ? "true" : "false");
      if (k < 3) { c.style.opacity = 1; c.style.transform = `translate(${k * 14}px,${k * 14}px) rotate(${k * 2.2}deg) scale(${1 - k * .045})`; }
      else { c.style.opacity = 0; c.style.transform = "translate(42px,42px) rotate(6deg) scale(.86)"; } });
    if (count) count.textContent = `${top + 1} / ${n}`;
  };
  const next = dir => {
    const c = rc[top];
    if (dir > 0) { if (!reduce) { c.style.transform = "translate(-130%,-6%) rotate(-16deg)"; c.style.opacity = 0; } top = (top + 1) % n; setTimeout(lay, reduce ? 0 : 230); }
    else { top = (top - 1 + n) % n; const b = rc[top]; b.classList.add("move"); b.style.transform = "translate(-130%,-6%) rotate(-16deg)"; b.style.opacity = 0; b.style.zIndex = n + 1; b.offsetWidth; b.classList.remove("move"); lay(); }
  };
  $("#revNext").onclick = () => next(1); $("#revPrev").onclick = () => next(-1);
  deck.addEventListener("pointerdown", e => { if (e.button) return; dd = { x: e.clientX, c: rc[top], dx: 0 }; });
  addEventListener("pointermove", e => { if (!dd) return; dd.dx = e.clientX - dd.x; if (Math.abs(dd.dx) > 6) { dd.c.classList.add("move"); try { deck.setPointerCapture(e.pointerId); } catch (_) {}
    dd.c.style.transform = `translate(${dd.dx}px,${Math.abs(dd.dx) * -.05}px) rotate(${dd.dx * .05}deg)`; } });
  const endDeck = () => { if (!dd) return; const d = dd; dd = null; d.c.classList.remove("move");
    if (Math.abs(d.dx) > 70) { d.c.style.transform = `translate(${d.dx > 0 ? 130 : -130}%,-6%) rotate(${d.dx > 0 ? 16 : -16}deg)`; d.c.style.opacity = 0; top = (top + 1) % n; setTimeout(lay, 230); } else lay(); };
  addEventListener("pointerup", endDeck); addEventListener("pointercancel", endDeck);
  lay();
}

/* ---------- AI video reel ---------- */
const flow = $("#rxFlow");
if (flow) {
  const VIDS = [["glowlab-a", "AI UGC ad", "GlowLab"], ["taxis", "Local business ad", "001 Airport Taxis"], ["drama", "Drama series", "The wedding episode"], ["host", "AI podcast host", "Night-time studio"], ["baby", "Talking baby podcast", "Little Voices"], ["van", "Branded B-roll", "001 Airport Taxis"]];
  const n = VIDS.length; let cur = 0, vis = false, moved = false, fx = null;
  const vcs = VIDS.map((v, i) => { const d = document.createElement("div"); d.className = "rx-vc";
    d.innerHTML = `<img src="/ai-video/media/${v[0]}.jpg" width="720" height="1280" alt="${v[1]}: ${v[2]}" loading="lazy" decoding="async" draggable="false"><video muted playsinline loop preload="none"></video>`;
    d.onclick = () => { if (i !== cur && !moved) show(i); }; flow.append(d); return d; });
  const play = () => vcs.forEach((c, i) => { const v = c.querySelector("video");
    if (i === cur && vis && !reduce && !document.hidden) { if (!v.src) v.src = `/ai-video/media/${VIDS[i][0]}-loop.mp4`; const p = v.play(); if (p) p.then(() => c.classList.add("play")).catch(() => {}); }
    else { v.pause(); c.classList.remove("play"); } });
  const show = k => { cur = (k + n) % n;
    vcs.forEach((c, i) => { let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n; const a = Math.abs(d);
      c.style.transform = `translateX(${d * 74}%) translateZ(${-a * 170}px) rotateY(${-d * 24}deg)`; c.style.opacity = a > 2 ? 0 : 1; c.style.zIndex = 10 - a;
      c.style.filter = a ? `brightness(${a > 1 ? .4 : .62})` : "none"; c.style.pointerEvents = a > 2 ? "none" : "auto"; });
    $("#rxVidKind").textContent = VIDS[cur][1]; $("#rxVidName").textContent = VIDS[cur][2]; play(); };
  show(0);
  $("#rxVidNext").onclick = () => show(cur + 1); $("#rxVidPrev").onclick = () => show(cur - 1);
  flow.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  flow.addEventListener("pointerdown", e => { fx = e.clientX; moved = false; });
  addEventListener("pointerup", e => { if (fx === null) return; const dx = e.clientX - fx; fx = null; if (Math.abs(dx) > 40) { moved = true; show(cur + (dx < 0 ? 1 : -1)); setTimeout(() => moved = false, 50); } });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; play(); }, { threshold: .35 }).observe(flow);
  document.addEventListener("visibilitychange", play);
}

/* ---------- one loop, only while something is on screen ---------- */
let running = false, sprT = 0;
function loop(now) {
  if (!(leadVis || ringVis) || document.hidden) { running = false; return; }
  if (leadVis && sprs.tick && now - sprT > 100) { sprT = now; sprs.tick(Math.floor(now / 100)); }
  if (ringVis) ringStep();
  requestAnimationFrame(loop);
}
function kick() { if (!running && !reduce && (leadVis || ringVis)) { running = true; requestAnimationFrame(loop); } }
document.addEventListener("visibilitychange", kick);
})();
