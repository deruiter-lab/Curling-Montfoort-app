{
// ---------- Telling: geanimeerde voorbeelden ----------
const R = 100, SR = 13, NS = 'http://www.w3.org/2000/svg';
const Y = (x, y) => ({ c: 'g', x, y }), Rd = (x, y) => ({ c: 'r', x, y });
// stenen per voorbeeld in werpvolgorde (geel, rood, geel, ...)
const SC = [
  { t: 'Geel ligt het dichtst bij: 2 punten', s: [Y(70, 60), Rd(95, -10), Y(-100, 70), Rd(-40, 30), Y(-80, -95), Rd(30, -112), Y(14, -10), Rd(110, 40)] },
  { t: 'Drie rode stenen op rij: 4 punten', s: [Y(55, 40), Rd(-20, 85), Y(78, -58), Rd(-45, -25), Y(100, 90), Rd(30, -20), Y(-112, -10), Rd(-8, 12)] },
  { t: 'Geel onderbreekt de reeks: rood 2 punten', s: [Y(-30, -30), Rd(-60, 20), Y(10, -70), Rd(85, -30), Y(-75, 72), Rd(-20, 115), Y(105, 60), Rd(20, 25)] },
  { t: 'Vier gele stenen op rij: maximaal 5 punten', s: [Y(-10, 40), Rd(50, -35), Y(18, -28), Rd(-55, -50), Y(-22, -6), Rd(75, 55), Y(5, 8), Rd(-112, 0)] },
  { t: 'Steen op de rand: telt hij mee?', s: [Y(50, 60), Rd(-30, 85), Y(-115, -30), Rd(110, -60), Y(0, -95), Rd(-99, 25), Y(-90, -95), Rd(60, 105)], edge: true },
  { t: 'Precies even ver: nulscore', s: [Y(0, 70), Rd(0, -70), Y(100, 80), Rd(-100, -80), Y(-105, 60), Rd(105, -50), Y(30, 0), Rd(-30, 0)] },
  { t: 'Geen steen in de cirkel: nulscore', s: [Y(0, -118), Rd(115, -20), Y(-112, 30), Rd(-95, -82), Y(96, 86), Rd(42, 112), Y(-62, 106), Rd(82, -96)] },
  { t: 'Probeer het zelf: sleep de stenen', s: [-105, -75, -45, -15, 15, 45, 75, 105].map((x, i) => ({ c: i % 2 ? 'r' : 'g', x, y: 132 })), free: true }
];
let cur = 0, raf = 0, pos = [];
const box = document.getElementById('sccards');
box.innerHTML = SC.map((sc, i) => `<div class="qc sc" data-i="${i}"><div class="sc-title">${sc.t}</div><div class="ice"><svg class="hs" viewBox="-130 -135 260 290" role="img" aria-label="House met stenen"></svg></div><div class="result" aria-live="polite"></div></div>`).join('');
const cards = [...box.children], svgs = cards.map(c => c.querySelector('svg')), ress = cards.map(c => c.querySelector('.result'));
let svg = svgs[0];
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };

function score(st) {
  const v = st.map((s, i) => ({ ...s, i, d: Math.hypot(s.x, s.y) })).filter(s => s.d <= R).sort((a, b) => a.d - b.d);
  if (!v.length) return { zero: 'geen', v };
  if (v.length > 1 && v[0].c !== v[1].c && Math.abs(v[0].d - v[1].d) < 1) return { zero: 'gelijk', v };
  let n = 1; while (n < v.length && v[n].c === v[0].c) n++;
  return { c: v[0].c, n, pts: n + 1, v };
}
const nm = c => c === 'g' ? '<b class="g">Geel</b>' : '<b class="r">Rood</b>';
function resultText(r, sc) {
  if (r.zero === 'geen') return 'Geen enkele steen ligt voor meer dan de helft in de cirkel. <b>Nulscore</b>: niemand krijgt punten, hetzelfde team begint de volgende beurt.';
  if (r.zero) return 'De dichtstbijzijnde gele en rode steen liggen precies even ver van het midden. <b>Nulscore</b>: niemand krijgt punten, hetzelfde team begint opnieuw.';
  const parts = r.n === 1 ? 'alleen de winnende steen' : ['2', ...Array(r.n - 1).fill('1')].join(' + ');
  const other = r.c === 'g' ? 'rood' : 'geel';
  let t = `${nm(r.c)} wint de beurt: <b>${r.pts} punten</b> (${parts}). ${nm(r.c)} begint de volgende beurt, ${other} krijgt de laatste steen.`;
  if (sc.edge) t = 'De gele steen bovenaan telt mee, de rode links niet. ' + `${nm(r.c)} wint: <b>${r.pts} punten</b>.`;
  return t;
}

function drawHouse() {
  svg.innerHTML = '';
  el('rect', { x: -130, y: -135, width: 260, height: 290, fill: 'transparent' });
  [[R, '#0A4A9E'], [72, '#fff'], [48, '#E41B23'], [18, '#fff']].forEach(([r, f]) => el('circle', { r, fill: f }));
  el('line', { x1: -125, y1: 0, x2: 125, y2: 0, stroke: '#8aa3c4', 'stroke-width': .8, 'stroke-dasharray': '3 3' });
  el('line', { x1: 0, y1: -130, x2: 0, y2: 150, stroke: '#8aa3c4', 'stroke-width': .8, 'stroke-dasharray': '3 3' });
}
function stone(s, i, cls = '') {
  const g = el('g', { class: 'stone ' + cls, transform: `translate(${s.x} ${s.y})`, 'data-i': i });
  el('circle', { class: 'body', r: SR - 2, fill: s.c === 'g' ? '#F2B705' : '#E41B23', stroke: '#6b7186', 'stroke-width': 4 }, g);
  return g;
}
function drawStones(st, showMeasure) {
  drawHouse();
  const r = score(st);
  const valid = new Set(r.v.map(s => s.i));
  if (showMeasure && r.v.length) {
    const cnt = r.zero ? 0 : r.n;
    r.v.forEach((s, k) => {
      if (k > cnt + 0 && !r.zero) return;
      const counted = k < cnt, breaker = !r.zero && k === cnt;
      if (r.zero === 'gelijk' && k > 1) return;
      el('line', { x1: 0, y1: 0, x2: s.x, y2: s.y, stroke: counted ? (s.c === 'g' ? '#b08400' : '#E41B23') : '#4a5066', 'stroke-width': counted ? 2.2 : 1.4, 'stroke-dasharray': counted ? '' : '4 3' });
      void breaker;
    });
  }
  st.forEach((s, i) => stone(s, i, svg === svgs[SC.findIndex(x => x.free)] ? 'drag' : (showMeasure && !valid.has(i) ? 'out' : '')));
  if (showMeasure && !r.zero) r.v.slice(0, r.n + 1).forEach((s, k) => {
    const lx = s.x + (s.x >= 0 ? 17 : -17), ly = s.y - 15;
    el('circle', { cx: lx, cy: ly, r: 7, fill: k < r.n ? '#001A5E' : '#fff', stroke: '#001A5E', 'stroke-width': 1.2 });
    const t = el('text', { x: lx, y: ly, class: 'lbl', fill: k < r.n ? '#fff' : '#001A5E' }); t.textContent = k < r.n ? (k === 0 ? '2' : '+1') : '×';
  });
  return r;
}

function finalState(i) {
  svg = svgs[i]; const sc = SC[i];
  if (sc.free) { drawStones(sc.s.map(s => ({ ...s })), true); ress[i].innerHTML = 'Sleep de stenen in het house; de telling verandert direct mee.'; }
  else ress[i].innerHTML = resultText(drawStones(sc.s, true), sc);
}
function play(i = cur) {
  cancelAnimationFrame(raf);
  if (cur !== i) finalState(cur);
  cur = i; svg = svgs[i];
  const sc = SC[i], res = ress[i];
  document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
  pos = sc.s.map(s => ({ ...s }));
  if (sc.free) { drawStones(pos, true); res.innerHTML = 'Sleep de stenen in het house; de telling verandert direct mee.'; return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { res.innerHTML = resultText(drawStones(pos, true), sc); return; }
  res.innerHTML = 'Kijk mee: de stenen worden om en om gegooid…';
  const t0 = performance.now(), STEP = 380, DUR = 650;
  const tick = now => {
    svg = svgs[i];
    const t = now - t0;
    const frame = sc.s.map((s, k) => {
      const p = Math.min(1, Math.max(0, (t - k * STEP) / DUR)), e = 1 - (1 - p) ** 3;
      return p <= 0 ? null : { c: s.c, x: s.x * e, y: 150 + (s.y - 150) * e };
    }).filter(Boolean);
    drawHouse(); frame.forEach((s, k) => stone(s, k));
    if (t < (sc.s.length - 1) * STEP + DUR + 250) raf = requestAnimationFrame(tick);
    else res.innerHTML = resultText(drawStones(pos, true), sc);
  };
  raf = requestAnimationFrame(tick);
}
function liveText() { return resultText(score(pos), {}); }

// slepen in "probeer zelf" (laatste kaart)
let drag = null;
const fi = SC.findIndex(s => s.free), fsvg = svgs[fi];
const pt = e => { const m = fsvg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: Math.max(-120, Math.min(120, p.x)), y: Math.max(-125, Math.min(142, p.y)) }; };
fsvg.parentNode.classList.add('nodrag');
fsvg.addEventListener('pointerdown', e => {
  const g = e.target.closest('.stone'); if (!g) return;
  if (cur !== fi) { cur = fi; pos = SC[fi].s.map(s => ({ ...s })); }
  drag = +g.dataset.i; fsvg.setPointerCapture(e.pointerId); e.preventDefault();
});
fsvg.addEventListener('pointermove', e => {
  if (drag == null) return;
  svg = fsvg; const p = pt(e); pos[drag].x = p.x; pos[drag].y = p.y;
  drawStones(pos, true); ress[fi].innerHTML = liveText();
});
const end = () => { drag = null; };
fsvg.addEventListener('pointerup', end); fsvg.addEventListener('pointercancel', end);

// swipen tussen voorbeelden, zoals de snelstart-kaartjes
const active = () => Math.max(0, Math.min(cards.length - 1, Math.round(box.scrollLeft / (cards[0].offsetWidth + 12))));
let st = 0;
box.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { const i = active(); if (i !== cur && !started) cur = i; if (i !== cur && started) play(i); else document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join(''); }, 140); }, { passive: true });
window.cmSwooshWatch && window.cmSwooshWatch(box);
const goTo = i => box.scrollTo({ left: cards[i].offsetLeft - box.offsetLeft - (box.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth' });
document.getElementById('sc-prev').onclick = () => { window.cmSwooshNow(box, 'prev'); goTo(Math.max(0, active() - 1)); };
document.getElementById('sc-next').onclick = () => { window.cmSwooshNow(box, 'next'); goTo(Math.min(cards.length - 1, active() + 1)); };
document.getElementById('sc-play').onclick = () => play(active());

// werpen: schuiven vs roller
document.getElementById('th-play').onclick = () => {
  const box = document.querySelector('.throws');
  box.classList.remove('play'); void box.offsetWidth; box.classList.add('play');
};

// inhoudsbalk: markeer het onderdeel dat in beeld is
{ const links = [...document.querySelectorAll('.toc.steps a')], secs = links.map(a => document.getElementById(a.dataset.s));
  const mark = () => { let cur = secs[0]; for (const s of secs) if (s.getBoundingClientRect().top < 140) cur = s; links.forEach(a => a.classList.toggle('cur', a.dataset.s === cur.id)); };
  window.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark(); }

// werp-animaties starten vanzelf zodra ze in beeld komen
{ const tb = document.querySelector('.throws'); let done = false;
  new IntersectionObserver(es => { if (!done && es.some(x => x.isIntersecting)) { done = true; tb.classList.add('play'); } }, { threshold: .4 }).observe(tb); }

// start de animatie zodra de telling in beeld komt
let started = false;
SC.forEach((_, i) => finalState(i));
document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('');
const io = new IntersectionObserver(es => { if (!started && es.some(x => x.isIntersecting)) { started = true; play(active()); } }, { threshold: .3 });
io.observe(box);
}
