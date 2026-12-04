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
  { t: 'Probeer het zelf: gooi de stenen', s: [], free: true }
];
let cur = 0, raf = 0, pos = [];
const box = document.getElementById('sccards');
box.innerHTML = SC.map((sc, i) => `<div class="qc sc" data-i="${i}"><div class="sc-title">${sc.t}</div><div class="ice"><svg class="hs" viewBox="-130 -135 260 290" role="img" aria-label="House met stenen"></svg></div><div class="result" aria-live="polite"></div>${sc.free ? '<div class="sc-ctrl"><button class="sc-go" type="button"></button></div>' : ''}</div>`).join('');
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
  const isFree = svg === svgs[SC.findIndex(x => x.free)];
  st.forEach((s, i) => stone(s, i, (isFree ? 'drag ' : '') + (showMeasure && !valid.has(i) ? 'out' : '')));
  if (isFree) st.forEach(s => { if (!valid.has(st.indexOf(s))) badge(s); });
  if (showMeasure && !r.zero) r.v.slice(0, r.n + 1).forEach((s, k) => {
    const lx = s.x + (s.x >= 0 ? 17 : -17), ly = s.y - 15;
    el('circle', { cx: lx, cy: ly, r: 7, fill: k < r.n ? '#001A5E' : '#fff', stroke: '#001A5E', 'stroke-width': 1.2 });
    const t = el('text', { x: lx, y: ly, class: 'lbl', fill: k < r.n ? '#fff' : '#001A5E' }); t.textContent = k < r.n ? (k === 0 ? '2' : '+1') : '×';
  });
  return r;
}

// voorbeelden 1-7: direct de eindstand met telling. Laatste kaart: zelf gooien, steen voor steen.
const dot = c => `<span class="sdot ${c}"></span>`;
const fi = SC.findIndex(s => s.free);
let free = [];          // gegooide stenen op de laatste kaart
function nowText(st) {
  const r = score(st);
  if (r.zero === 'geen') return 'Nog geen steen telt mee.';
  if (r.zero) return 'Geel en rood liggen nu precies even ver van het midden.';
  return `${nm(r.c)} ligt nu het dichtst bij het midden.`;
}
// willekeurige landingsplek: soms in het huis, soms ernaast; niet bovenop een andere steen
function landing() {
  for (let t = 0; t < 60; t++) {
    const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 128;
    const p = { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d * .95) };
    if (Math.abs(p.x) > 118 || p.y < -122 || p.y > 128) continue;
    if (free.every(s => Math.hypot(s.x - p.x, s.y - p.y) > 2 * SR + 2)) return p;
  }
  return { x: 0, y: 120 };
}
function badge(s) {
  const ok = Math.hypot(s.x, s.y) <= R, bx = s.x + 11, by = s.y - 11;
  el('circle', { cx: bx, cy: by, r: 6.5, fill: ok ? '#2E7D32' : '#fff', stroke: ok ? '#fff' : '#9aa1b5', 'stroke-width': 1.2 });
  const t = el('text', { x: bx, y: by, class: 'lbl', fill: ok ? '#fff' : '#6b7186' }); t.textContent = ok ? '✓' : '×';
}
function drawFree(anim) {
  svg = svgs[fi];
  if (free.length === 8 && !anim) { ress[fi].innerHTML = resultText(drawStones(free, true), {}) + ' <span class="hint2">Sleep een steen om te zien wat er verandert.</span>'; }
  else {
    drawHouse();
    free.forEach((s, k) => { stone(s, k, 'drag' + (Math.hypot(s.x, s.y) <= R ? '' : ' out')); badge(s); });
    if (anim) stone(anim, free.length);
    const n = free.length, last = free[n - 1];
    ress[fi].innerHTML = n === 0 ? 'Een lege baan. Gooi de stenen één voor één, om en om: geel begint.'
      : `Steen ${n} van 8 ${dot(last.c)} ${Math.hypot(last.x, last.y) <= R ? '<b class="ok">telt mee</b>: hij ligt voor meer dan de helft in de cirkel.' : '<b class="no">telt niet mee</b>: hij ligt niet voor meer dan de helft in de cirkel.'} ${nowText(free)}`;
  }
  const go = cards[fi].querySelector('.sc-go'), n = free.length;
  go.innerHTML = n < 8 ? `${dot(n % 2 ? 'r' : 'g')} Gooi steen ${n + 1} van 8` : '↻ Opnieuw';
}
function throwFree() {
  cancelAnimationFrame(raf);
  if (free.length >= 8) { free = []; return drawFree(); }
  const c = free.length % 2 ? 'r' : 'g', p = landing();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { free.push({ c, ...p }); return drawFree(); }
  const t0 = performance.now(), DUR = 480;
  const tick = now => {
    const q = Math.min(1, (now - t0) / DUR), e = 1 - (1 - q) ** 3;
    drawFree({ c, x: p.x * e, y: 150 + (p.y - 150) * e });
    if (q < 1) raf = requestAnimationFrame(tick); else { free.push({ c, ...p }); drawFree(); }
  };
  raf = requestAnimationFrame(tick);
}
function render(i) {
  if (i === fi) return drawFree();
  svg = svgs[i]; ress[i].innerHTML = resultText(drawStones(SC[i].s, true), SC[i]);
}
cards[fi].querySelector('.sc-go').onclick = throwFree;

// slepen op de laatste kaart: gegooide stenen kun je verschuiven, de telling loopt mee
let drag = null;
const fsvg = svgs[fi];
const pt = e => { const m = fsvg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: Math.max(-120, Math.min(120, p.x)), y: Math.max(-125, Math.min(142, p.y)) }; };
fsvg.parentNode.classList.add('nodrag');
fsvg.addEventListener('pointerdown', e => {
  const g = e.target.closest('.stone'); if (!g || g.dataset.i == null || +g.dataset.i >= free.length) return;
  drag = +g.dataset.i; fsvg.setPointerCapture(e.pointerId); e.preventDefault();
});
fsvg.addEventListener('pointermove', e => {
  if (drag == null) return;
  const p = pt(e); free[drag].x = p.x; free[drag].y = p.y; drawFree();
});
const end = () => { drag = null; };
fsvg.addEventListener('pointerup', end); fsvg.addEventListener('pointercancel', end);

// swipen tussen voorbeelden, zoals de snelstart-kaartjes
const active = () => Math.max(0, Math.min(cards.length - 1, Math.round(box.scrollLeft / (cards[0].offsetWidth + 12))));
let st = 0;
box.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { cur = active(); document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === cur ? 'on' : ''}"></i>`).join(''); }, 140); }, { passive: true });
window.cmSwooshWatch && window.cmSwooshWatch(box);
const goTo = i => box.scrollTo({ left: cards[i].offsetLeft - box.offsetLeft - (box.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth' });
document.getElementById('sc-prev').onclick = () => { window.cmSwooshNow(box, 'prev'); goTo(Math.max(0, active() - 1)); };
document.getElementById('sc-next').onclick = () => { window.cmSwooshNow(box, 'next'); goTo(Math.min(cards.length - 1, active() + 1)); };

// werpen: schuiven vs roller
document.getElementById('th-play').onclick = () => {
  const box = document.querySelector('.throws');
  box.classList.remove('play'); void box.offsetWidth; box.classList.add('play');
};

// inhoudsbalk: markeer het onderdeel dat in beeld is
{ const links = [...document.querySelectorAll('.toc.steps a')], secs = links.map(a => document.getElementById(a.dataset.s));
  const mark = () => { if (!secs[0].offsetParent) return; let cur = secs[0]; for (const s of secs) if (s.getBoundingClientRect().top < 140) cur = s; links.forEach(a => a.classList.toggle('cur', a.dataset.s === cur.id)); };
  window.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  window.addEventListener('hashchange', () => setTimeout(mark, 30)); mark(); }

// werp-animaties starten vanzelf zodra ze in beeld komen
{ const tb = document.querySelector('.throws'); let done = false;
  new IntersectionObserver(es => { if (!done && es.some(x => x.isIntersecting)) { done = true; tb.classList.add('play'); } }, { threshold: .4 }).observe(tb); }

SC.forEach((_, i) => render(i));
document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('');
}
