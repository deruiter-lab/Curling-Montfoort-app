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
box.innerHTML = SC.map((sc, i) => `<div class="qc sc" data-i="${i}"><div class="sc-title">${sc.t}</div><div class="ice"><svg class="hs" viewBox="-130 -135 260 290" role="img" aria-label="House met stenen"></svg></div><div class="result" aria-live="polite"></div>${sc.free ? '' : '<div class="sc-ctrl"><button class="sc-go" type="button"></button><button class="sc-all" type="button">Toon uitslag</button></div>'}</div>`).join('');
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

// per voorbeeld: hoeveel stenen zijn er al gegooid (0..8), en is de telling getoond
const thrown = SC.map(() => 0), told = SC.map(() => false);
const dot = c => `<span class="sdot ${c}"></span>`;
function nowText(st) {
  const r = score(st);
  if (r.zero === 'geen') return 'Nog geen steen ligt voor meer dan de helft in de cirkel.';
  if (r.zero) return 'Geel en rood liggen nu precies even ver van het midden.';
  return `${nm(r.c)} ligt nu het dichtst bij het midden.`;
}
function render(i) {
  svg = svgs[i]; const sc = SC[i], res = ress[i];
  if (sc.free) { drawStones(sc.s.map(s => ({ ...s })), true); res.innerHTML = 'Sleep de stenen in het huis; de telling verandert direct mee.'; return; }
  const n = thrown[i], go = cards[i].querySelector('.sc-go'), all = cards[i].querySelector('.sc-all');
  if (told[i]) { res.innerHTML = resultText(drawStones(sc.s, true), sc); }
  else {
    drawHouse(); sc.s.slice(0, n).forEach((s, k) => stone(s, k));
    res.innerHTML = n === 0 ? 'Gooi de stenen één voor één, om en om: geel begint. Of tik op <b>Toon uitslag</b>.'
      : `Steen ${n} van 8 ${dot(sc.s[n - 1].c)} ligt er. ${nowText(sc.s.slice(0, n))}`;
  }
  const next = sc.s[n];
  go.innerHTML = told[i] ? '↻ Opnieuw' : n < 8 ? `${dot(next.c)} Gooi steen ${n + 1} van 8` : 'Tel de punten';
  all.hidden = told[i];
}
function throwStone(i) {
  cancelAnimationFrame(raf);
  const sc = SC[i];
  if (told[i]) { thrown[i] = 0; told[i] = false; return render(i); }
  if (thrown[i] >= 8) { told[i] = true; return render(i); }
  const k = thrown[i], s = sc.s[k];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { thrown[i]++; if (thrown[i] === 8) told[i] = true; return render(i); }
  const t0 = performance.now(), DUR = 520;
  const tick = now => {
    svg = svgs[i];
    const p = Math.min(1, (now - t0) / DUR), e = 1 - (1 - p) ** 3;
    drawHouse(); sc.s.slice(0, k).forEach((q, m) => stone(q, m));
    stone({ c: s.c, x: s.x * e, y: 150 + (s.y - 150) * e }, k);
    if (p < 1) raf = requestAnimationFrame(tick);
    else { thrown[i]++; if (thrown[i] === 8) { render(i); setTimeout(() => { if (thrown[i] === 8 && !told[i]) { told[i] = true; render(i); } }, 700); } else render(i); }
  };
  raf = requestAnimationFrame(tick);
}
function showAll(i) { cancelAnimationFrame(raf); thrown[i] = 8; told[i] = true; render(i); }
cards.forEach((c, i) => { const go = c.querySelector('.sc-go'); if (!go) return; go.onclick = () => throwStone(i); c.querySelector('.sc-all').onclick = () => showAll(i); });
function liveText() { return resultText(score(pos), {}); }

// slepen in "probeer zelf" (laatste kaart)
let drag = null;
const fi = SC.findIndex(s => s.free), fsvg = svgs[fi];
const pt = e => { const m = fsvg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: Math.max(-120, Math.min(120, p.x)), y: Math.max(-125, Math.min(142, p.y)) }; };
fsvg.parentNode.classList.add('nodrag');
fsvg.addEventListener('pointerdown', e => {
  const g = e.target.closest('.stone'); if (!g) return;
  if (!pos.length || pos.fi !== fi) { pos = SC[fi].s.map(s => ({ ...s })); pos.fi = fi; }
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
  const mark = () => { let cur = secs[0]; for (const s of secs) if (s.getBoundingClientRect().top < 140) cur = s; links.forEach(a => a.classList.toggle('cur', a.dataset.s === cur.id)); };
  window.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark(); }

// werp-animaties starten vanzelf zodra ze in beeld komen
{ const tb = document.querySelector('.throws'); let done = false;
  new IntersectionObserver(es => { if (!done && es.some(x => x.isIntersecting)) { done = true; tb.classList.add('play'); } }, { threshold: .4 }).observe(tb); }

SC.forEach((_, i) => render(i));
document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('');
}
