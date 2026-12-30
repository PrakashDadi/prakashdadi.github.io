{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
const load = f => fetch(f).then(r => { if (!r.ok) throw Error(f); return r.json(); });
// Small seeded generator, so the made-up examples look the same on each visit
const seeded = n => () => ((n = Math.imul(n ^ n >>> 15, 1 | n) + 0x6D2B79F5 | 0, (n ^ n >>> 14) >>> 0) / 4294967296);
const press = (box, chosen) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === chosen));
const chips = (box, items, pick) => {
  for (const [k, label] of items) { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = label; b.onclick = () => { press(box, k); pick(k); }; box.append(b); }
};

/* ---------- Summary, contact ---------- */
const dlg = $('#summary');
[$('#open-summary'), ...$$('[data-summary]')].forEach(b => b.onclick = () => dlg.showModal());
dlg.querySelector('.close').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$('#copy').onclick = async e => {
  try { await navigator.clipboard.writeText('dadi.prakash.edu@gmail.com'); e.target.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('.mail a')); e.target.textContent = 'Selected'; }
  setTimeout(() => e.target.textContent = 'Copy', 2000);
};
// File downloads only work once the site has its own address, not inside a preview frame
if (window.top === window) $('#vcf').hidden = false;

/* ---------- Framed photos that open in a viewer ---------- */
{
  const view = $('#viewer'), pic = view.querySelector('img'), cap = view.querySelector('figcaption'), n = view.querySelector('.turn p');
  const shots = $$('#journey img').filter(i => !i.closest('#start, .qr, .window')).map(img => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'shot'; b.setAttribute('aria-label', 'Enlarge photo: ' + img.alt);
    img.replaceWith(b); b.append(img); return { b, img };
  });
  let at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length; const { b, img } = shots[at], c = b.parentElement.matches('figure') && b.parentElement.querySelector('figcaption');
    pic.src = img.getAttribute('src'); pic.alt = img.alt; pic.width = img.getAttribute('width'); pic.height = img.getAttribute('height');
    cap.replaceChildren(...(c ? [...c.childNodes].map(k => k.cloneNode(true)) : [img.alt])); n.textContent = `${at + 1} of ${shots.length}`;
  };
  shots.forEach(({ b }, i) => b.onclick = () => { show(i); view.showModal(); });
  view.querySelectorAll('[data-step]').forEach(b => b.onclick = () => show(at + +b.dataset.step));
  view.querySelector('.close').onclick = () => view.close();
  view.onclick = e => { if (e.target === view) view.close(); };
  view.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); show(at + s); } };
  // Window shades lift as the flight comes into view
  const lift = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; lift.unobserve(e.target);
    if (!calm.matches) e.target.querySelector('.shade').animate([{ height: '92%' }, { height: '14%' }], { duration: 1500, delay: $$('.window').indexOf(e.target) * 280, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'backwards' });
  }), { threshold: .3 });
  $$('.window').forEach(w => lift.observe(w));
}

/* ---------- Opening route ---------- */
const drawOpening = (() => {
  let played = false;
  return () => {
    const box = $('#route'), svg = box.querySelector('svg'), o = box.getBoundingClientRect(), rnd = seeded(41);
    const pts = $$('#route a').map(a => { const r = a.getBoundingClientRect(); return [r.left - o.left + 7.5, r.top - o.top + 7.5]; });
    svg.replaceChildren();
    for (let i = 0; i < Math.round(o.width / 17); i++) {
      const x = rnd() * o.width, y = rnd() * o.height;
      if (pts.some(p => x > p[0] - 16 && x < p[0] + 110 && y > p[1] - 16 && y < p[1] + 84)) continue;
      svg.append(el('circle', { class: 'pt', cx: x, cy: y, r: 2.4 }));
    }
    const p = el('path', { d: 'M' + pts.map(q => q.join(' ')).join('L'), pathLength: 1 });
    svg.append(p);
    if (!played && !calm.matches) p.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 0' }], { duration: 2200, easing: 'cubic-bezier(.5,0,.2,1)' });
    played = true;
  };
})();

/* ---------- The line that runs through the story ---------- */
const spine = (() => {
  const root = $('#journey'), svg = $('#spine'), [base, done] = svg.querySelectorAll('path'), dot = svg.querySelector('circle');
  let total = 0, table = [], now = 0, frame = 0;
  const build = () => {
    const o = root.getBoundingClientRect(), W = o.width, small = W < 821, r = small ? 8 : 26;
    const last = $('#route li:last-child a').getBoundingClientRect();
    const gut = parseFloat(getComputedStyle($('.india')).paddingLeft), L = small ? 14 : gut - Math.min(46, gut * .5), R = small ? L : W - L;
    let x = last.left - o.left + 7.5, y = last.top - o.top + 7.5, d = `M${x} ${y}`;
    // Leave the last station sideways, clear of its label
    const out = Math.min(W - 12, last.right - o.left + 14); d += `H${out - r}Q${out} ${y} ${out} ${y + r}`; x = out;
    const cross = (to, at) => { if (Math.abs(to - x) < 1) return; const s = Math.sign(to - x); d += `V${at - r}Q${x} ${at} ${x + s * r} ${at}H${to - s * r}Q${to} ${at} ${to} ${at + r}`; x = to; };
    cross(L, $('.india').getBoundingClientRect().top - o.top + 26);
    for (const c of $$('.chapter[data-side]')) cross(c.dataset.side === 'right' ? R : L, c.getBoundingClientRect().top - o.top + (small ? 20 : 44));
    // The line runs on past the last chapter and off the edge
    const end = o.height - 60; d += `V${end - r}Q${x} ${end} ${x + r} ${end}H${W + 10}`;
    base.setAttribute('d', d); done.setAttribute('d', d);
    total = base.getTotalLength(); table = [];
    for (let i = 0; i <= 600; i++) { const q = base.getPointAtLength(total * i / 600); table.push(q.y); }
    now = 0; move();
  };
  const step = () => {
    const y = innerHeight * .62 - root.getBoundingClientRect().top; let i = 0;
    while (i < 600 && table[i + 1] <= y) i++;
    const goal = total * i / 600; now = calm.matches || Math.abs(goal - now) > 2600 ? goal : now + (goal - now) * .12;
    done.style.strokeDasharray = `${now} ${total}`;
    const p = base.getPointAtLength(now); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
    frame = Math.abs(goal - now) > 1 ? requestAnimationFrame(step) : 0;
  };
  const move = () => { if (!frame) frame = requestAnimationFrame(step); };
  addEventListener('scroll', move, { passive: true });
  return build;
})();
const layout = () => { drawOpening(); spine(); };
const sizer = new ResizeObserver(() => { clearTimeout(sizer.t); sizer.t = setTimeout(layout, 120); });
sizer.observe($('#journey'));
document.fonts?.ready.then(layout);

/* ---------- Maps ---------- */
const city = (svg, [x, y], name, id, dx = 16, dy = 8, anchor = 'start') => {
  const g = el('g', { class: 'city', 'data-c': id }); g.append(el('circle', { cx: x, cy: y, r: 9 }), el('text', { x: x + dx, y: y + dy, 'text-anchor': anchor }, name)); svg.append(g);
};
load('data/maps.json').then(({ india: m, world: w }) => {
  const a = $('#india svg'), b = $('#crossing svg');
  const fade = el('mask', { id: 'fade', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: m.w, height: m.h }), glow = el('radialGradient', { id: 'glow', gradientUnits: 'userSpaceOnUse', cx: 300, cy: 400, r: 390 });
  glow.append(el('stop', { offset: .62, 'stop-color': '#fff' }), el('stop', { offset: 1, 'stop-color': '#000' })); fade.append(glow, el('rect', { width: m.w, height: m.h, fill: 'url(#glow)' }));
  a.append(fade, el('path', { class: 'dots', d: m.dots }));
  const bow = (p, q, k) => { const mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) * k, my = (p[1] + q[1]) / 2 - (q[0] - p[0]) * k; return `M${p}Q${mx} ${my} ${q}`; };
  a.append(el('path', { class: 'legline', id: 'l1', pathLength: 1, d: bow(m.vizag, m.varanasi, .22) }), el('path', { class: 'legline', id: 'l2', pathLength: 1, d: bow(m.varanasi, m.vizag, .22) }), el('path', { class: 'legline', id: 'l3', pathLength: 1, d: bow(m.vizag, m.kolkata, .3) }));
  city(a, m.vizag, 'Vizag', 'vizag'); city(a, m.varanasi, 'Varanasi', 'varanasi', -16, -10, 'end'); city(a, m.kolkata, 'Kolkata', 'kolkata', 14, 30);
  // The two remote teams, on the same projection as the cities. Tamil Nadu marks the state, not one city
  const team = el('g', { class: 'teams' });
  for (const [q, k, name, dx, dy, end] of [[[163, 699], .46, 'Kochi', -14, 6, 'end'], [[221, 671], .42, 'Tamil Nadu', -10, -14, 'end']]) team.append(el('path', { d: bow(m.kolkata, q, k) }), el('circle', { cx: q[0], cy: q[1], r: 6 }), el('text', { x: q[0] + dx, y: q[1] + dy, 'text-anchor': end }, name));
  a.append(team);
  const legs = $$('.legs .chapter');
  const at = id => { const i = legs.findIndex(s => s.id === id); $$('#india .city').forEach(c => c.classList.toggle('on', c.dataset.c === (id === 'btech' ? 'vizag' : id))); team.classList.toggle('on', id === 'kolkata'); [1, 2, 3].forEach(n => $('#l' + n).classList.toggle('on', i >= n)); };
  at('vizag');
  const legWatch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && at(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
  legs.forEach(s => legWatch.observe(s));
  const arc = el('path', { class: 'legline', pathLength: 1, d: w.arc });
  b.append(el('path', { class: 'dots', d: w.dots }), arc);
  city(b, w.kolkata, 'Kolkata', 'k', 0, 38, 'middle'); city(b, w.stl, 'St. Louis', 's', 0, 38, 'middle');
  arc.style.transitionDuration = '2.6s';
  // A small aircraft follows the line it draws
  const plane = el('g', { class: 'plane' }); plane.append(el('path', { d: 'M17 0C17-2 14-2.6 11-2.6L4-2.6L-3-14H-7L-3.2-2.6H-9L-12-7H-15L-13 0L-15 7H-12L-9 2.6H-3.2L-7 14H-3L4 2.6H11C14 2.6 17 2 17 0Z' })); b.append(plane);
  const far = arc.getTotalLength(), place = t => { const s = t * far, p = arc.getPointAtLength(s), q = arc.getPointAtLength(Math.min(far, s + 2)), o = arc.getPointAtLength(Math.max(0, s - 2)); plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI}) scale(1.5)`); };
  const END = .62; let flown = false; place(END);
  const fly = () => {
    arc.classList.add('on'); if (flown || calm.matches) return; flown = true; const t0 = performance.now();
    arc.style.transition = 'none';
    const go = now => { const t = Math.min(1, (now - t0) / 5200), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; place(Math.max(.02, e * .93)); arc.style.strokeDashoffset = 1 - e; if (t < 1) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  };
  const arcWatch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && fly()), { threshold: .35 });
  arcWatch.observe(b);
}).catch(() => { $('#india').hidden = true; });

/* ---------- St. Louis and Texas ---------- */
load('data/places.json').then(m => {
  const s = $('#stl-map'), u = $('#us-map'), put = (svg, cls, d) => { const e = el('path', { class: cls, d }); svg.append(e); return e; };
  const words = (svg, x, y, t, cls, anchor = 'start', turn) => svg.append(el('text', { x, y, class: cls, 'text-anchor': anchor, ...(turn && { transform: `rotate(${turn} ${x} ${y})` }) }, t));
  put(s, 'county', m.county); put(s, 'zip', m.zips);
  const shade = Object.fromEntries(Object.entries(m.pins).map(([k, v]) => [k, put(s, 'area', v.z)]));
  put(s, 'river', m.miss); put(s, 'river', m.mo);
  words(s, 24, 424, 'Missouri River', 'water'); words(s, 806, 330, 'Mississippi River', 'water', 'middle', -62);
  const [ax, ay] = m.arch; put(s, 'archmark', `M${ax - 13} ${ay + 12}C${ax - 9} ${ay - 26} ${ax + 9} ${ay - 26} ${ax + 13} ${ay + 12}`); words(s, ax - 26, ay + 10, 'Gateway Arch', 'small', 'end');
  const name = { umsl: ['UMSL', 24, 8, 'start'], grimco: ['Grimco', -24, 8, 'end'], schnucks: ['Schnucks', -24, 8, 'end'] }, group = {};
  const choose = k => {
    $$('#places button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k));
    for (const q in group) group[q].classList.toggle('on', q === k); for (const q in shade) shade[q].classList.toggle('on', q === k);
    u.classList.toggle('on', k === 'dizolv'); s.classList.toggle('dim', k === 'dizolv');
  };
  for (const k in m.pins) {
    const [x, y] = m.pins[k].p, [t, dx, dy, end] = name[k], g = group[k] = el('g', { class: 'pinmark' });
    g.append(el('circle', { class: 'halo', cx: x, cy: y, r: 26 }), el('circle', { cx: x, cy: y, r: 10 }), el('text', { x: x + dx, y: y + dy, 'text-anchor': end }, t)); g.onclick = () => choose(k); s.append(g);
  }
  put(u, 'state', m.us.mo); put(u, 'state hot', m.us.tx); put(u, 'borders', m.us.lines);
  const [a, b] = [m.us.stl, m.us.hou]; put(u, 'hop', `M${a}Q${a[0] - 95} ${(a[1] + b[1]) / 2 - 10} ${b}`);
  for (const [p, t, dx, dy] of [[a, 'St. Louis', 18, -10], [b, 'Houston', 20, 22]]) { u.append(el('circle', { cx: p[0], cy: p[1], r: 11 })); words(u, p[0] + dx, p[1] + dy, t, ''); }
  u.onclick = () => choose('dizolv');
  $$('#places button').forEach(b => { b.onclick = () => choose(b.dataset.p); });
  choose('umsl');
}).catch(() => { $('.places figure').hidden = true; });

/* ---------- Chapter drawings ---------- */
{
  // Boundary layer grows with height to the power 1/4, as in natural convection
  const s = $('#heat'), base = 284, mix = t => `color-mix(in srgb, #a52c2c ${Math.round((1 - t) * 100)}%, #b9c4cd)`;
  for (let i = 9; i >= 1; i--) {
    const t = (i - 1) / 8, w = 24 + i * 50; let d = '';
    for (let y = 0; y <= 270; y += 6) d += (y ? 'L' : 'M') + (60 + w * Math.pow(y / 270, .25)).toFixed(1) + ' ' + (base - y);
    s.append(el('path', { d, fill: 'none', stroke: mix(t), 'stroke-width': 3.2 - t * 1.8 }));
  }
  s.append(el('rect', { x: 44, y: 14, width: 16, height: 270, fill: '#101b2d' }));
}
{
  const s = $('#lattice'), rnd = seeded(7), sites = [], links = [];
  const pos = (x, y, z) => [280 + (x - z) * 62, 232 + (x + z) * 21 - y * 62 - 42];
  for (let z = 0; z < 4; z++) for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
    const p = pos(x, y, z); sites.push({ p, order: rnd(), depth: x + z });
    for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) if (x + a < 4 && y + b < 3 && z + c < 4) links.push([p, pos(x + a, y + b, z + c)]);
  }
  for (const [a, b] of links) { s.append(el('path', { d: `M${a}L${b}`, stroke: '#aab4bd', 'stroke-width': 1.4 })); s.append(el('circle', { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, r: 3.4, fill: '#d5dbe0', stroke: '#8995a1' })); }
  sites.sort((a, b) => a.depth - b.depth).forEach(q => { q.c = el('circle', { cx: q.p[0], cy: q.p[1], r: 12, stroke: '#f8f9f8', 'stroke-width': 2 }); s.append(q.c); });
  const set = () => { const v = $('#nickel').value / 100; sites.forEach(q => q.c.setAttribute('fill', q.order < v ? '#a52c2c' : '#24344c')); };
  $('#nickel').oninput = set; set();
}

/* ---------- Case 1: zones ---------- */
load('data/zones.json').then(z => {
  const s = $('#zones'), col = i => `var(--z${i})`, range = $('#wipe');
  s.setAttribute('viewBox', `0 0 ${z.w} ${z.h}`);
  const clip = el('clipPath', { id: 'cut' }), rect = el('rect', { y: 0, width: z.w, height: z.h }); clip.append(rect); s.append(clip);
  const layer = (k, line) => { const g = el('g'); z.zips.forEach(p => g.append(el('path', { d: p[0], fill: col(p[k]), stroke: '#0f1a2b', 'stroke-width': 1.1, 'stroke-opacity': .45 }))); g.append(el('path', { d: line, fill: 'none', stroke: '#0f1a2b', 'stroke-width': 6, 'stroke-linejoin': 'round' })); return g; };
  const after = layer(2, z.after); after.setAttribute('clip-path', 'url(#cut)');
  const bar = el('line', { y1: 0, y2: z.h, stroke: '#fff', 'stroke-width': 4 }), knob = el('circle', { cy: z.h * .3, r: 17, fill: '#fff' });
  const depot = el('g'); depot.append(el('circle', { cx: z.depot[0], cy: z.depot[1], r: 11, fill: '#0f1a2b', stroke: '#fff', 'stroke-width': 4 }), el('text', { x: z.depot[0] - 20, y: z.depot[1] + 9, 'text-anchor': 'end', fill: '#fff', style: 'font:600 27px var(--sans);paint-order:stroke;stroke:#0f1a2b;stroke-width:7px' }, 'Depot'));
  s.append(layer(1, z.before), after, depot, bar, knob);
  const set = () => { const x = z.w * range.value / 100; rect.setAttribute('x', x); bar.setAttribute('x1', x); bar.setAttribute('x2', x); knob.setAttribute('cx', x); };
  range.oninput = set; set();
  const drag = e => { const r = s.getBoundingClientRect(), k = Math.min(r.width / z.w, r.height / z.h), left = r.left + (r.width - z.w * k) / 2; range.value = (e.clientX - left) / (z.w * k) * 100; set(); };
  s.onpointerdown = e => { s.setPointerCapture(e.pointerId); drag(e); };
  s.onpointermove = e => { if (s.hasPointerCapture(e.pointerId)) drag(e); };
}).catch(() => $('#zones').replaceWith('The map could not be loaded. Reload the page to try again.'));

/* ---------- Case 2: warehouse picking routes ---------- */
{
  // Same four methods as the Grimco simulator, on a made-up floor. Units: metres.
  const A = 8, GAP = 7, DEEP = 32, DOOR = [0, -5], X = a => 3 + a * GAP;
  const len = p => p.slice(1).reduce((t, q, i) => t + Math.abs(q[0] - p[i][0]) + Math.abs(q[1] - p[i][1]), 0);
  const home = p => { const [x] = p[p.length - 1]; p.push([x, 0], [DOOR[0], 0], DOOR); return p; };
  const start = () => [DOOR, [DOOR[0], 0]];
  const shorter = (o, order, f) => { const a = f(o, order), b = f(o, [...order].reverse()); return len(a) <= len(b) ? a : b; };
  const back = (o, order) => { const p = start(); for (const a of order) p.push([X(a), 0], [X(a), Math.max(...o[a])], [X(a), 0]); return home(p); };
  const snake = (o, order) => {
    const p = start(); let up = true;
    order.forEach((a, i) => { const last = i === order.length - 1, x = X(a); p.push([x, up ? 0 : DEEP]); p.push([x, last ? (up ? Math.max(...o[a]) : Math.min(...o[a])) : up ? DEEP : 0]); up = !up; });
    return home(p);
  };
  const twoSided = cut => (o, order) => {
    if (order.length < 2) return back(o, order);
    const p = start(), mid = order.slice(1, -1), [f, l] = [order[0], order[order.length - 1]];
    p.push([X(f), 0], [X(f), DEEP]);
    for (const a of mid) { const far = o[a].filter(y => y > cut(o[a])); if (far.length) p.push([X(a), DEEP], [X(a), Math.min(...far)], [X(a), DEEP]); }
    p.push([X(l), DEEP], [X(l), 0]);
    for (const a of [...mid].reverse()) { const near = o[a].filter(y => y <= cut(o[a])); if (near.length) p.push([X(a), 0], [X(a), Math.max(...near)], [X(a), 0]); }
    return home(p);
  };
  const gap = ys => { const s = [0, ...ys, DEEP].sort((a, b) => a - b); let g = 0, at = 0; for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] > g) { g = s[i] - s[i - 1]; at = s[i - 1]; } return at; };
  const METHODS = { snake: ['S-shape', snake], back: ['Return', back], mid: ['Midpoint', twoSided(() => DEEP / 2)], gap: ['Largest gap', twoSided(gap)] };
  const svg = $('#floor'), sx = x => 48 + x * 10.6, sy = y => 336 - y * 9.6, rnd = seeded(23);
  let order, method = 'gap', raf = 0;
  const fresh = () => { const o = {}; for (let i = 0; i < 13; i++) { const a = rnd() * A | 0, y = 2 + (rnd() * 15 | 0) * 2; o[a] ??= []; if (!o[a].includes(y)) o[a].push(y); } order = o; };
  const draw = () => {
    cancelAnimationFrame(raf); svg.replaceChildren();
    for (let a = 0; a < A; a++) { for (const s of [-1, 1]) svg.append(el('rect', { class: 'rack', x: sx(X(a)) + (s < 0 ? -28 : 9), y: sy(DEEP - 1), width: 19, height: (DEEP - 2) * 9.6 })); svg.append(el('text', { x: sx(X(a)), y: 366, 'text-anchor': 'middle' }, 'ABCDEFGH'[a])); }
    svg.append(el('text', { x: sx(0) + 16, y: sy(-5) + 12 }, 'Start'));
    const keys = Object.keys(order).map(Number).sort((a, b) => a - b), routes = Object.fromEntries(Object.entries(METHODS).map(([k, [, f]]) => [k, shorter(order, keys, f)]));
    const p = routes[method], d = 'M' + p.map(q => [sx(q[0]), sy(q[1])]).join('L'), L = len(p);
    svg.append(el('path', { class: 'path', d }));
    const hot = el('path', { class: 'path hot', d }), man = el('circle', { r: 8, fill: '#fff', stroke: '#e58b80', 'stroke-width': 4 });
    svg.append(hot);
    const stops = keys.flatMap(a => order[a].map(y => { const c = el('circle', { class: 'stop', cx: sx(X(a)), cy: sy(y), r: 5.5 }); svg.append(c); return { x: sx(X(a)), y: sy(y), c }; }));
    svg.append(man);
    const T = hot.getTotalLength(), t0 = performance.now(), ms = L * 26; let seen = 0;
    const tick = t => {
      const to = calm.matches ? T : Math.min(T, (t - t0) / ms * T);
      hot.style.strokeDasharray = `${to} ${T}`;
      for (; seen <= to; seen += 4) { const q = hot.getPointAtLength(seen); for (const s of stops) if (Math.hypot(s.x - q.x, s.y - q.y) < 5) s.c.classList.add('got'); }
      const q = hot.getPointAtLength(to); man.setAttribute('cx', q.x); man.setAttribute('cy', q.y);
      if (to < T) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const dist = Object.entries(routes).map(([k, r]) => [k, len(r)]), max = Math.max(...dist.map(r => r[1]));
    $('#bars').innerHTML = dist.map(([k, v]) => `<div class="${k === method ? 'on' : ''}"><span>${METHODS[k][0]}</span><i style="width:${v / max * 100}%"></i><span>${Math.round(v)} m</span></div>`).join('');
  };
  chips($('#methods'), Object.entries(METHODS).map(([k, v]) => [k, v[0]]), k => { method = k; draw(); });
  $('#new-order').onclick = () => { fresh(); draw(); };
  fresh(); press($('#methods'), method);
  const floorWatch = new IntersectionObserver(es => { if (es[0].isIntersecting) { floorWatch.disconnect(); draw(); } }, { rootMargin: '0px 0px -20% 0px' });
  floorWatch.observe(svg); draw();
}

/* ---------- Case 3: supply network (sample data) ---------- */
{
  const N = {}, E = [], svg = $('#net');
  const add = (tier, x, names, days, cost) => names.forEach((n, i) => N[n] = { n, tier, x, y: 34 + (i + .5) * 336 / names.length, days: days[i % days.length], cost: cost[i % cost.length] });
  add(0, 58, ['Supplier 1', 'Supplier 2', 'Supplier 3', 'Supplier 4', 'Supplier 5', 'Supplier 6'], [9, 12, 10, 14, 8, 11], [6, 5, 7, 4, 8, 6]);
  add(1, 230, ['Part A', 'Part B', 'Part C', 'Part D'], [6, 5, 7, 4], [9, 12, 8, 10]);
  add(2, 390, ['Plant 1', 'Plant 2'], [4, 5], [16, 14]);
  add(3, 488, ['Warehouse'], [2], [5]);
  add(4, 584, ['Customer'], [0], [0]);
  const MODES = { road: ['Road', 1, 1, 1], rail: ['Rail', 1.4, .75, .4], air: ['Air', .35, 2.6, 6] };
  [['1', 'A'], ['2', 'A'], ['2', 'B'], ['3', 'B'], ['3', 'C'], ['4', 'C'], ['5', 'C'], ['5', 'D'], ['6', 'D']].forEach(([s, p]) => E.push(['Supplier ' + s, 'Part ' + p]));
  E.push(['Part A', 'Plant 1'], ['Part B', 'Plant 1'], ['Part C', 'Plant 1'], ['Part C', 'Plant 2'], ['Part D', 'Plant 2'], ['Plant 1', 'Warehouse'], ['Plant 2', 'Warehouse'], ['Warehouse', 'Customer']);
  let mode = 'road', at = 'Supplier 3';
  const lines = E.map(([a, b]) => { const p = N[a], q = N[b], m = (p.x + q.x) / 2, e = el('path', { class: 'edge', d: `M${p.x} ${p.y}C${m} ${p.y} ${m} ${q.y} ${q.x} ${q.y}` }); svg.append(e); return [a, b, e]; });
  for (const n of Object.values(N)) {
    n.g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Trace from ' + n.n });
    n.g.append(el('circle', { cx: n.x, cy: n.y, r: 11 }), el('text', { x: n.x, y: n.y + (n.n === 'Warehouse' ? -20 : 30), 'text-anchor': 'middle' }, n.n));
    n.g.onpointerenter = n.g.onfocus = n.g.onclick = () => { at = n.n; show(); };
    n.g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); at = n.n; show(); } };
    svg.append(n.g);
  }
  const slowest = n => { let best = [n, []], out = lines.filter(l => l[0] === n); const own = N[n].days * (N[n].tier ? 1 : MODES[mode][1]); let days = 0; for (const l of out) { const r = slowest(l[1]); if (r.days > days || !best[1].length) { days = r.days; best = [n, r.path]; } } return { days: own + days, path: [n, ...best[1]] }; };
  const show = () => {
    const seen = new Set([at]); let grew = true; while (grew) { grew = false; for (const [a, b] of lines) if (seen.has(a) && !seen.has(b)) { seen.add(b); grew = true; } }
    lines.forEach(([a, , e]) => e.classList.toggle('on', seen.has(a))); Object.values(N).forEach(n => n.g.classList.toggle('on', seen.has(n.n)));
    const r = slowest(at), [name, , kc, kg] = MODES[mode], first = !N[at].tier;
    $('#trace').textContent = at === 'Customer' ? 'Every path ends here, with the customer.' :
      `${at} reaches the customer in ${Math.round(r.days)} days along its slowest path${r.path.length > 2 ? ', through ' + r.path.slice(1, -1).join(', ') : ''}.` + (first ? ` By ${name.toLowerCase()}, its first leg costs $${(N[at].cost * .5 * kc).toFixed(2)} a unit and emits ${(0.5 * kg).toFixed(1)} kg of carbon dioxide.` : '');
  };
  chips($('#modes'), Object.entries(MODES).map(([k, v]) => [k, v[0]]), k => { mode = k; if (N[at].tier) at = 'Supplier 3'; show(); });
  press($('#modes'), mode); show();
}

/* ---------- Solve a route ---------- */
{
  const svg = $('#board'), D = [300, 238], MAX = 11; let stops, mine, best, rnd = seeded(97);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const fresh = n => { stops = []; let tries = 0; while (stops.length < n && tries++ < 900) { const p = [38 + rnd() * 524, 38 + rnd() * 384]; if ([D, ...stops].every(q => d(p, q) > 66)) stops.push(p); } mine = []; best = null; };
  const tour = o => { const p = [D, ...o.map(i => stops[i])]; return p.slice(1).reduce((t, q, i) => t + d(p[i], q), 0) + (o.length === stops.length ? d(p[p.length - 1], D) : 0); };
  // Exact answer by dynamic programming (Held-Karp): considers every order of up to 11 stops
  const solve = () => {
    const n = stops.length, full = 1 << n, c = Array.from({ length: full }, () => new Float64Array(n).fill(1e9)), from = Array.from({ length: full }, () => new Int8Array(n).fill(-1));
    for (let i = 0; i < n; i++) c[1 << i][i] = d(D, stops[i]);
    for (let m = 1; m < full; m++) for (let i = 0; i < n; i++) if (m >> i & 1 && c[m][i] < 1e9) for (let j = 0; j < n; j++) if (!(m >> j & 1)) { const k = m | 1 << j, v = c[m][i] + d(stops[i], stops[j]); if (v < c[k][j]) { c[k][j] = v; from[k][j] = i; } }
    let m = full - 1, i = 0; for (let j = 1; j < n; j++) if (c[m][j] + d(stops[j], D) < c[m][i] + d(stops[i], D)) i = j;
    const o = []; while (i >= 0) { o.unshift(i); const p = from[m][i]; m ^= 1 << i; i = p; } return o;
  };
  const show = focus => {
    svg.replaceChildren();
    for (let x = 30; x < 600; x += 30) for (let y = 20; y < 460; y += 30) svg.append(el('circle', { cx: x, cy: y, r: 1.3, fill: '#c3cbd1' }));
    const line = (o, cls) => { if (!o.length) return; svg.append(el('path', { class: cls, d: 'M' + [D, ...o.map(i => stops[i])].join('L') + (o.length === stops.length ? 'Z' : '') })); };
    if (best) line(best, 'short'); line(mine, 'mine');
    svg.append(el('rect', { class: 'depot', x: D[0] - 13, y: D[1] - 13, width: 26, height: 26 }), el('text', { x: D[0], y: D[1] + 32, style: 'fill:#101b2d' }, 'Depot'));
    stops.forEach((p, i) => {
      const k = mine.indexOf(i), g = el('g', { tabindex: 0, role: 'button', class: k < 0 ? '' : 'on', 'aria-label': k < 0 ? `Stop ${i + 1}, not visited` : `Stop ${i + 1}, visited in position ${k + 1}` });
      g.append(el('circle', { cx: p[0], cy: p[1], r: 32 }), el('circle', { class: 'c', cx: p[0], cy: p[1], r: 14 })); if (k >= 0) g.append(el('text', { x: p[0], y: p[1] + 5 }, k + 1));
      const go = e => { e.stopPropagation(); if (mine.includes(i)) { if (mine[mine.length - 1] === i) mine.pop(); } else mine.push(i); show(i); };
      g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } };
      svg.append(g); if (focus === i) g.focus({ preventScroll: true });
    });
    const whole = mine.length === stops.length, m = tour(mine) / 10, b = best && tour(best) / 10, over = b && Math.round((m / b - 1) * 100);
    $('#score').textContent = !best ? (whole ? `Your route is ${m.toFixed(1)} km. Is there a shorter one?` : mine.length ? `${mine.length} of ${stops.length} stops, ${m.toFixed(1)} km so far.` : `${stops.length} stops to visit, then back to the depot.`)
      : whole ? (m - b < .01 ? `${b.toFixed(1)} km. You found the shortest route.` : over < 1 ? `Shortest is ${b.toFixed(1)} km. Yours is ${m.toFixed(1)} km, less than 1% longer.` : `Shortest is ${b.toFixed(1)} km. Yours is ${m.toFixed(1)} km, ${over}% longer.`) : `The shortest route is ${b.toFixed(1)} km. Can you trace it?`;
  };
  svg.onclick = e => {
    if (stops.length >= MAX) { $('#score').textContent = 'Eleven stops is the limit here.'; return; }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), q = [Math.min(575, Math.max(25, p.x)), Math.min(435, Math.max(25, p.y))];
    if ([D, ...stops].some(s => d(s, q) < 44)) return;
    stops.push(q); best = null; show();
  };
  $('#best').onclick = () => { best = solve(); show(); };
  $('#again').onclick = () => { mine = []; best = null; show(); };
  $('#fresh').onclick = () => { fresh(9); show(); };
  fresh(9); show();
}

/* ---------- Tools with logos, project index ---------- */
const icons = load('data/icons.json').catch(() => ({}));
const badge = (e, name, set) => { e.textContent = name; if (set[name]) { const s = el('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); const own = Array.isArray(set[name]); if (own) s.setAttribute('class', 'own'); s.append(el('path', { d: own ? set[name][0] : set[name] })); e.prepend(s); } return e; };
icons.then(set => $$('.stack li, .skills dt').forEach(li => badge(li, li.textContent, set)));
Promise.all([load('data/projects.json'), icons]).then(([all, set]) => {
  const list = $('#list'), add = (p, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; p.append(e); return e; };
  const fields = $('#filters'), kit = $('#toolkit');
  const show = (some, label) => {
    list.replaceChildren();
    $('#count').textContent = label ? `${some.length} of ${all.length} projects: ${label}` : `${all.length} projects`;
    for (const p of some) {
      const li = document.createElement('li'), a = document.createElement('div'), b = document.createElement('div');
      add(a, 'h3', '', p.title); add(a, 'p', 'meta', [p.when, p.tags.join(', ')].filter(Boolean).join('. ')); if (p.confirm) add(a, 'mark', '', 'My role to be confirmed');
      add(b, 'p', '', p.text);
      add(b, 'h4', '', 'Skills'); const sk = add(b, 'ul', 'stack did', ''); p.skills.forEach(s => badge(add(sk, 'li', '', s), s, set));
      if (p.tools.length) { add(b, 'h4', '', 'Tools'); const ul = add(b, 'ul', 'stack', ''); p.tools.forEach(t => badge(add(ul, 'li', t === label ? 'hit' : '', t), t, set)); }
      if (p.link) { const l = add(b, 'a', '', p.linkText); l.href = p.link; l.className = 'more'; }
      li.append(a, b); list.append(li);
    }
  };
  chips(fields, ['All', 'Supply chain', 'Data', 'Software', 'Security', 'Engineering'].map(t => [t, t]), f => { press(kit); show(all.filter(p => f === 'All' || p.tags.includes(f)), f === 'All' ? '' : f); });
  const uses = {}; all.forEach(p => p.tools.forEach(t => uses[t] = (uses[t] || 0) + 1));
  Object.keys(uses).sort((a, b) => uses[b] - uses[a]).forEach(t => {
    const b = badge(document.createElement('button'), t, set); b.type = 'button'; b.dataset.k = t;
    b.onclick = () => { press(kit, t); press(fields); show(all.filter(p => p.tools.includes(t)), t); };
    b.setAttribute('aria-pressed', false); add(b, 'span', '', uses[t]).setAttribute('aria-label', uses[t] + (uses[t] > 1 ? ' projects' : ' project')); kit.append(b);
  });
  press(fields, 'All'); show(all, '');
}).catch(() => { $('#list').textContent = 'The project list could not be loaded. Reload the page to try again.'; });
}
