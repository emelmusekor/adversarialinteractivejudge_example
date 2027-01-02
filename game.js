// 화면. 판정은 judge.js, 그림은 pictures.js 에 있다.
(() => {
'use strict';
const J = Judge, $ = q => document.querySelector(q);
const tabs = $('#tabs'), scene = $('#scene'), host = $('#host'), sayEl = $('#say'), levels = $('#levels'), play = $('#play'), bar = $('#bar');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const range = n => Array.from({length: n}, (_, i) => i + 1);
const el = (cls, html = '', tag = 'div') => { const d = document.createElement(tag); if (cls) d.className = cls; d.innerHTML = html; return d; };
const btn = (cls, html, fn, label) => { const b = el(cls, html, 'button'); b.type = 'button'; if (fn) b.onclick = fn; if (label) b.setAttribute('aria-label', label); return b; };

// 기록은 이 기기에만 저장한다
const KEY = 'find-play:v1';
let store = {last: 'cat', lv: {}, rec: {}, seen: {}};
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') for (const k in store) if (typeof s[k] === typeof store[k] && s[k]) store[k] = s[k]; } catch {}
const nth = i => ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'][i - 1] + ' 번째';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

const G = [
{id: 'cat', name: '고양이 상자', face: 'cat', kind: 'hidden', unit: '상자', cnt: '개', lv: [8, 16, 32, 64], min: 8, max: 80, look: 'plank', ratio: 148 / 112, pic: P.box, tok: P.fish, tip: '생선 하나에 한 번 물어요.',
  open: '고양이가 상자 하나에 숨었어요. 상자를 몇 개 골라 물어보세요.', ask: '여기 있나요?', yes: '야옹! 여기 있어요.', no: '조용해요. 거기 없어요.', guess: '이제 상자 하나를 열어 보세요.',
  won: '고양이를 찾았어요!', lost: i => `고양이는 ${i}번 상자에 있었어요.`, rule: '고양이는 언제나 상자가 많은 쪽에 숨어요.', go: n => `상자 ${n}개 찾기`},
{id: 'dog', name: '강아지 집', face: 'dog', kind: 'hidden', unit: '집', cnt: '채', lv: [12, 24, 48, 72], min: 8, max: 80, look: 'grass', ratio: 148 / 118, pic: P.house, tok: P.bone, tip: '뼈다귀 하나에 한 번 물어요.',
  open: '강아지가 집 하나에 들어갔어요. 집을 몇 채 골라 물어보세요.', ask: '이 집들에 있나요?', yes: '멍멍! 이 안에 있어요.', no: '조용해요. 이 안에는 없어요.', guess: '이제 집 하나를 열어 보세요.',
  won: '강아지를 찾았어요!', lost: i => `강아지는 ${i}번 집에 있었어요.`, rule: '강아지는 언제나 집이 많은 쪽에 숨어요.', go: n => `집 ${n}채 찾기`},
{id: 'basket', name: '사탕 접시', face: 'mouse', host: 'mouse', kind: 'basket', unit: '사탕', cnt: '개', lv: [9, 27, 81], min: 9, max: 81, tok: P.cheese, tip: '치즈 하나에 한 번 냄새를 맡아요.',
  open: '반짝 사탕 하나가 섞여 있어요. 세 접시에 모두 나누어 담아 보세요.', go: n => `사탕 ${n}개 찾기`},
{id: 'marble', name: '무거운 구슬', face: 'owl', host: 'owl', kind: 'marble', unit: '구슬', cnt: '개', lv: [3, 9, 27], tok: P.candle, tip: '촛불 하나에 한 번 재요.',
  open: '구슬 하나가 조금 더 무거워요. 구슬을 눌러 저울에 올려 보세요.', go: n => `구슬 ${n}개 재기`},
{id: 'candy', name: '마지막 사탕', face: 'bear', foe: 'bear', kind: 'take', rule: 'win', unit: '사탕', who: '곰이', whom: '곰', lv: [[7, 3], [15, 3], [21, 3], [22, 4]], go: (n, l) => `사탕 ${l[0]}개 놀이`},
{id: 'spicy', name: '매운 사탕', face: 'goblin', foe: 'goblin', kind: 'take', rule: 'lose', unit: '사탕', who: '도깨비가', whom: '도깨비', lv: [[6, 3], [14, 3], [20, 3], [18, 4]], go: (n, l) => `사탕 ${l[0]}개 놀이`},
{id: 'ox', name: 'OX 로봇', face: 'robot', foe: 'robot', kind: 'ox', unit: '먼저', lv: ['나', '로봇'], go: () => '로봇이 먼저 두기'},
{id: 'rabbit', name: '토끼와 여우', face: 'rabbit', kind: 'chase', unit: '길', me: 'rabbit', foe: 'fox', who: '여우가', whom: '여우는', meIs: '토끼를', place: '집', ground: ['#A9D86E', '#0E5A30'],
  lv: [['S....G', '.####.', '.#....', '.#.###', '.#....', 'E.....'], ['....E..', '.###..G', '.#....#', 'S.....#', '..##...', '....##.'], ['.........', '..#.....G', '.S#....#.', '.....#.#.', '..####.#.', '#....#...', '######E..']], go: n => `${n}번 길 가기`},
{id: 'penguin', name: '펭귄과 물범', face: 'penguin', kind: 'chase', unit: '길', me: 'penguin', foe: 'seal', who: '물범이', whom: '물범은', meIs: '펭귄을', place: '얼음집', ground: ['#fff', '#0E93AE'],
  lv: [['S..#G', '.#.#.', '.#...', '...#.', 'E....'], ['......G', '.......', '.#...#.', '.#.E.#.', 'S#...#.', '.....#.', '######.'], ['.......EG', 'S..###...', '.#.#####.', '.#.......', '.#...###.', '.#.###...', '.#.......']], go: n => `${n}번 길 가기`},
{id: 'dragon', name: '열쇠와 용', face: 'dragon', kind: 'chase', unit: '길', me: 'kid', foe: 'dragon', who: '용이', whom: '용은', meIs: '아이를', place: '문', ground: ['#E9BC85', '#5D686F'],
  lv: [['S...K', '.###.', '...#.', '.#...', 'E...G'], ['.###...', '..###G.', 'S......', '..##...', '.....E.', '....K..'], ['......K..', '..#.####.', '..#.##...', '..#.##.G.', '..#.#...E', '.S...###.', '.......#.']], go: n => `${n}번 길 가기`}
];
const byNum = g => g.min || g.kind === 'marble';
const keyOf = (g, i) => g.id + ':' + (byNum(g) ? g.lv[i] : i);

let cur = null, run = 0, relay = () => {};
const later = (ms, f) => { const r = run; setTimeout(() => { if (r === run) f(); }, still ? Math.min(ms, 50) : ms); };
const say = t => { sayEl.textContent = t; sayEl.classList.remove('pop'); void sayEl.offsetWidth; sayEl.classList.add('pop'); };

// 위쪽: 놀이 고르기
for (const g of G) { const b = btn('tab', P.head(g.face) + `<span>${g.name}</span><span class="marks">${g.lv.map(() => '<i></i>').join('')}</span>`, () => start(g.id)); b.dataset.g = g.id; tabs.append(b); }
function drawTabs() {
  for (const b of tabs.children) {
    const g = G.find(x => x.id === b.dataset.g), on = cur && cur.g === g; b.setAttribute('aria-pressed', !!on);
    let w = 0; [...b.querySelectorAll('.marks i')].forEach((m, i) => { const ok = !!(store.rec[keyOf(g, i)] || {}).w; w += ok; m.classList.toggle('on', ok); });
    if (w === g.lv.length && !b.dataset.all) { b.dataset.all = 1; b.querySelector('.head').outerHTML = P.head(g.face, 'happy'); }
    b.setAttribute('aria-label', `${g.name}, 성공한 판 ${w}/${g.lv.length}`);
  }
}
// 판 고르기
function drawLevels() {
  const g = cur.g, L = [];
  L.push(el('nm', g.unit, 'span')); levels.setAttribute('aria-label', g.unit + ' 고르기');
  g.lv.forEach((v, i) => { const t = g.kind === 'take' ? v[0] : g.kind === 'chase' ? i + 1 : v; const b = btn((store.rec[keyOf(g, i)] || {}).w ? 'won' : '', t, () => start(g.id, i), g.kind === 'ox' ? `${v} 먼저` : g.kind === 'chase' ? `${t}번 길` : `${g.unit} ${t}${g.cnt || '개'}`); b.setAttribute('aria-pressed', cur.lv === i); L.push(b); });
  if (g.min) {
    if (cur.lv >= 0) L.push(btn('oth', '다른 수', () => start(g.id, -1, cur.n)));
    else {
      const set = v => start(g.id, -1, Math.max(g.min, Math.min(g.max, v || g.min)));
      const inp = el('', '', 'input'); inp.type = 'number'; inp.inputMode = 'numeric'; inp.min = g.min; inp.max = g.max; inp.value = cur.n; inp.setAttribute('aria-label', `${g.unit} 수`); inp.onchange = () => set(parseInt(inp.value));
      L.push(btn('st', PM(0), () => { set(cur.n - 1); levels.querySelector('.st').focus({preventScroll: true}); }, '하나 줄이기'), inp, btn('st2', PM(1), () => { set(cur.n + 1); levels.querySelector('.st2').focus({preventScroll: true}); }, '하나 늘리기'));
    }
  }
  levels.replaceChildren(...L);
}

const PM = plus => `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10H18${plus ? 'M10 2V18' : ''}" stroke="#000" stroke-width="4" stroke-linecap="round"/></svg>`;
const KIND = {};
function start(id, lv, n) {
  const g = G.find(x => x.id === id) || G[0];
  if (lv === undefined) { lv = store.lv[g.id]; if (!(lv in g.lv)) lv = 0; }
  run++; drop();
  cur = {g, lv, n: lv < 0 ? n : byNum(g) ? g.lv[lv] : lv};
  cur.key = lv < 0 ? g.id + ':' + n : keyOf(g, lv);
  store.last = g.id; if (lv >= 0) store.lv[g.id] = lv; save();
  document.body.dataset.g = g.id; document.body.dataset.k = g.kind;
  try { history.replaceState(null, '', '#' + g.id); } catch {}
  host.innerHTML = g.host ? P.head(g.host) : ''; bar.className = ''; scene.className = '';
  drawTabs(); drawLevels(); play.replaceChildren(); bar.replaceChildren();
  if (P.BACK[g.id]) play.append(el('back', P.BACK[g.id]));
  KIND[g.kind](g, cur.n);
}
const again = () => start(cur.g.id, cur.lv, cur.n);
function nextStep() {
  const g = cur.g; if (cur.lv < 0) return null;
  if (cur.lv + 1 < g.lv.length) { const i = cur.lv + 1; return {label: g.go(byNum(g) ? g.lv[i] : i + 1, g.lv[i]), fn: () => start(g.id, i)}; }
  const at = G.indexOf(g);
  for (let k = 1; k < G.length; k++) { const x = G[(at + k) % G.length], i = x.lv.findIndex((_, j) => !(store.rec[keyOf(x, j)] || {}).w); if (i >= 0) return {label: x.name + ' 하기', fn: () => start(x.id, i)}; }
  return null;
}
// 끝난 뒤: 그림 하나, 한두 줄, 단추 둘
function finish(o) {
  const tall = play.clientHeight;
  const r = store.rec[cur.key] || (store.rec[cur.key] = {t: 0, w: 0, s: 0, b: 0});
  r.t++; if (o.ok) { r.w++; r.s++; r.b = Math.max(r.b, r.s); } else r.s = 0;
  if (o.ok && o.steps) r.m = Math.min(r.m || 999, o.steps);
  save(); drawTabs(); drawLevels(); say(o.say); scene.classList.add('end', o.ok ? 'ok' : 'miss'); bar.className = 'end';
  const res = el('res', o.lines.filter(Boolean).map((t, i) => `<p class="${i ? 'sub' : ''}">${t}</p>`).join('') + `<p class="sub">이 판 기록: ${r.t}번 해서 ${r.w}번 성공${r.s > 1 ? `, ${r.s}번 연속 성공` : ''}</p>`);
  const nx = o.ok ? nextStep() : null, B = el('btns');
  if (nx) B.append(btn('go', nx.label, nx.fn), btn('re', '한 번 더', again)); else B.append(btn('go', o.ok ? '한 번 더' : '다시 하기', again));
  bar.replaceChildren(...(o.chart ? [el('bars', o.chart)] : []), res, B); if (Math.abs(play.clientHeight - tall) > 8) relay();
}
const restart = () => btn('re', '처음부터', again);
const tokens = (pic, m, used, label) => { const d = el('toks', range(m).map(i => `<span class="${i > m - used ? 'used' : ''}">${pic()}</span>`).join('')); d.setAttribute('role', 'img'); d.setAttribute('aria-label', label); return d; };

// 질문할 때마다 몇 개로 줄었는지 막대로 보여 준다. 빨간 부분은 더 줄일 수 있던 만큼이다.
function shrink(mine, best, unit) {
  const W = mine.length > 6 ? 46 : 56, n = mine[0]; let s = '';
  mine.forEach((v, i) => {
    const b = best[i] ?? 1, H = x => Math.max(5, 66 * x / n), x = i * W + 5, w = W - 10, hb = H(Math.min(b, v)), hv = H(v);
    if (v > b) s += `<rect x="${x}" y="${92 - hv}" width="${w}" height="${hv - hb}" fill="#E8402A" stroke="#000" stroke-width="3"/>`;
    s += `<rect x="${x}" y="${92 - hb}" width="${w}" height="${hb}" fill="#FFC400" stroke="#000" stroke-width="3"/><text x="${x + w / 2}" y="${84 - hv}" font-size="18" text-anchor="middle">${v}</text><text x="${x + w / 2}" y="108" font-size="15" text-anchor="middle">${i ? i + '번' : '처음'}</text>`;
  });
  return `<svg width="${mine.length * W}" height="112" viewBox="0 0 ${mine.length * W} 112" role="img" aria-label="${unit} 수: ${mine.join(', ')}. 가장 빠른 길: ${best.join(', ')}">${s}</svg>`;
}
const wasteAt = (path, b) => path.findIndex((v, i) => i && v > Math.ceil(path[i - 1] / b));

// 여러 개를 한 번에 훑어 고르기
function sweep(box, cls, can, isOn, set) {
  let mode = null, last = null; const hit = (x, y) => { const t = document.elementFromPoint(x, y), b = t && t.closest('.' + cls); return b && box.contains(b) && can(b) ? b : null; };
  box.onpointerdown = e => { if (e.button) return; const b = hit(e.clientX, e.clientY); if (!b) return; mode = !isOn(b); last = [e.clientX, e.clientY]; try { box.setPointerCapture(e.pointerId); } catch {} set(b, mode); };
  box.onpointermove = e => {
    if (mode === null) return; const [x0, y0] = last, dx = e.clientX - x0, dy = e.clientY - y0, k = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12)); last = [e.clientX, e.clientY];
    for (let i = 1; i <= k; i++) { const b = hit(x0 + dx * i / k, y0 + dy * i / k); if (b && isOn(b) !== mode) set(b, mode); }
  };
  box.onpointerup = box.onpointercancel = () => { mode = null; };
  box.onclick = e => { if (e.detail) return; const b = e.target.closest('.' + cls); if (b && can(b)) set(b, !isOn(b)); };
}
// 자리를 옮기는 모습 보여 주기
function fly(nodes, change, ms = 240) {
  const a = nodes.map(n => n.getBoundingClientRect()); change(); if (still) return;
  nodes.forEach((n, i) => { const b = n.getBoundingClientRect(); if (!b.width || !a[i].width) return; n.animate([{transformOrigin: '0 0', transform: `translate(${a[i].x - b.x}px,${a[i].y - b.y}px) scale(${a[i].width / b.width})`}, {transformOrigin: '0 0', transform: 'none'}], {duration: ms, easing: 'cubic-bezier(.3,1.2,.5,1)'}); });
}
// n개를 W×H 안에 가장 크게 놓는 칸 수. 줄이 딱 맞는 쪽을 더 좋아한다.
function fit(n, W, H, ratio, gap = 0, cap = 999) {
  let best = null;
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), w = Math.min(cap, W / c, (H / r - gap) * ratio); if (w <= 0) continue; const s = w * (n % c ? .82 : 1); if (!best || s > best.s + .01) best = {c, r, w, s}; }
  return best || {c: n, r: 1, w: W / n, s: 0};
}
// 처음 온 사람에게 손가락으로 한 번 보여 준다
let handEl = null, handOff = null;
function drop() { if (handEl) handEl.remove(); handEl = null; if (handOff) scene.removeEventListener('pointerdown', handOff); handOff = null; }
function teach(kind, pts) {
  if (store.seen[kind] || still) return;
  handOff = () => { store.seen[kind] = 1; save(); drop(); }; scene.addEventListener('pointerdown', handOff);
  later(900, () => {
    if (!handOff) return; const S = scene.getBoundingClientRect(), q = pts().filter(Boolean).map(b => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2 - S.x, r.y + r.height / 2 - S.y]; }); if (!q.length) return;
    handEl = el('hand', P.hand()); scene.append(handEl); const at = (p, s = 1) => `translate(${p[0] - 24}px,${p[1] - 4}px) scale(${s})`;
    const k = [{transform: at(q[0], 1.25), opacity: 0, offset: 0}, {transform: at(q[0], 1), opacity: 1, offset: .12}]; q.forEach((p, i) => k.push({transform: at(p), opacity: 1, offset: .18 + .6 * i / Math.max(1, q.length - 1)})); k.push({transform: at(q[q.length - 1], 1.2), opacity: 0, offset: .92}, {transform: at(q[q.length - 1]), opacity: 0, offset: 1});
    handEl.animate(k, {duration: 2600, iterations: Infinity});
  });
}

/* ── 상자 속 고양이, 집 속 강아지 ── */
KIND.hidden = (g, n) => {
  const m = J.times(n, 2), path = [n], split = []; let poss = range(n), sel = new Set(), q = 0, phase = 'ask', ans = 0;
  const box = el('rows ' + g.look); play.append(box); const node = i => box.querySelector(`[data-i="${i}"]`);
  const build = () => {
    const f = fit(n, play.clientWidth - 30, Math.max(play.clientHeight - 6, innerWidth < 760 ? Math.ceil(n / 7) * 52 : 0), g.ratio, 14, 236), live = new Set(poss); box.replaceChildren(); box.style.setProperty('--w', f.w + 'px'); box.classList.toggle('tiny', f.w < 92);
    for (let r = 0; r < f.r; r++) { const row = el('row'); row.style.width = f.c * f.w + 'px'; for (let c = 1; c <= f.c && r * f.c + c <= n; c++) { const i = r * f.c + c, b = btn('bx', g.pic(i, !live.has(i) || i === ans), null, `${g.unit} ${i}번`); b.dataset.i = i; b.setAttribute('aria-pressed', sel.has(i)); if (!live.has(i) && i !== ans) { b.classList.add('gone'); b.disabled = true; } row.append(b); } box.append(row); }
    if (ans) pop(ans, true);
  };
  const pop = (i, mood) => { const b = node(i); b.classList.remove('gone'); b.classList.add('here'); b.innerHTML = g.pic(i, true) + `<span class="popout">${P.head(g.face, mood ? 'happy' : 'sly')}</span>`; };
  const shut = i => { const b = node(i); b.innerHTML = g.pic(i, true); b.classList.add('gone'); b.disabled = true; b.setAttribute('aria-pressed', false); };
  const draw = () => {
    const go = btn('go', g.ask, ask); go.disabled = phase !== 'ask' || !sel.size;
    bar.replaceChildren(tokens(g.tok, m, q, `질문 ${m - q}번 할 수 있어요`), go, ...(q ? [el('gap'), restart()] : [el('tip', g.tip, 'p')]));
  };
  function ask() {
    const r = J.askGroup(poss, sel), out = poss.filter(x => !r.poss.includes(x)); split.push([sel.size, poss.length - sel.size]); poss = r.poss; path.push(poss.length); q++;
    for (const i of sel) node(i).setAttribute('aria-pressed', false); sel = new Set(); if (q >= m) phase = 'wait';
    say(`${r.yes ? g.yes : g.no} ${poss.length > 1 ? `이제 ${poss.length}${g.cnt} 중 하나예요.` : ''}`);
    const gap = Math.min(40, 420 / Math.max(1, out.length)); out.forEach((i, k) => later(120 + k * gap, () => shut(i))); draw();
    if (phase === 'wait') later(900, () => { phase = 'guess'; say(poss.length > 1 ? `${g.guess} ${poss.length}${g.cnt} 중 하나예요.` : g.guess); });
  }
  function pick(i) {
    phase = 'end'; const r = J.pickOne(poss, i); ans = r.ans;
    if (r.ok) pop(i, true); else { shut(i); }
    later(r.ok ? 350 : 500, () => {
      if (!r.ok) pop(ans, false); const w = wasteAt(path, 2), s = w > 0 && split[w - 1], h = w > 0 && path[w - 1];
      finish({ok: r.ok, say: r.ok ? `${g.won} ${m}번 물었어요.` : g.lost(ans), chart: shrink(path, J.bestPath(n, 2), g.unit),
        lines: r.ok ? [`${g.unit} ${n}${g.cnt}는 적어도 ${m}번 물어야 해요. 가장 적게 물었어요.`, '둘로 똑같이 나누어 찾는 방법을 이분 탐색이라고 해요.'] : [`${g.rule} 둘로 똑같이 나누어 물어보세요.`, w > 0 && `${nth(w)} 질문에서 ${h}${g.cnt}를 ${Math.max(...s)}${g.cnt}와 ${Math.min(...s)}${g.cnt}로 나누었어요.`]});
    });
  }
  sweep(box, 'bx', b => !b.disabled && (phase === 'ask' || phase === 'guess'), b => phase === 'ask' && sel.has(+b.dataset.i), (b, on) => {
    const i = +b.dataset.i; if (phase === 'guess') return pick(i); on ? sel.add(i) : sel.delete(i); b.setAttribute('aria-pressed', on); const go = bar.querySelector('.go'); if (go) go.disabled = !sel.size;
  });
  relay = build; build(); draw(); say(g.open); teach('hidden', () => { const k = Math.min(4, Math.round(n / 2)); return [node(1), node(k)]; });
  const wig = () => later(2600, () => { if (phase === 'end') return; const b = node(poss[Math.floor(Math.random() * poss.length)]); if (b) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 520); } wig(); }); if (!still) wig();
};

/* ── 세 접시 ── */
const PL = {r: '빨강', b: '파랑', y: '노랑'};
KIND.basket = (g, n) => {
  const m = J.times(n, 3), path = [n], split = []; let poss = range(n), as = {}, on = 'r', q = 0, phase = 'ask', ans = 0;
  const box = el('basket'), plates = el('plates'), pool = el('pool'); box.append(plates, pool); play.append(box); const P3 = {}, cd = {}, slot = {};
  for (const k of 'rby') { const d = el('plate', '<div class="put"></div><span class="cnt"></span>'); d.dataset.k = k; const b = btn('', '', () => { if (phase !== 'ask') return; on = k; mark(); }, ''); d.prepend(b); plates.append(d); P3[k] = {d, b, put: d.querySelector('.put'), cnt: d.querySelector('.cnt')}; }
  for (const i of range(n)) { const s = el('slot'), b = btn('cd', P.candy(), null, `사탕 ${i}번`); b.dataset.i = i; s.append(b); pool.append(s); slot[i] = s; cd[i] = b; }
  plates.style.setProperty('--pa', n > 27 ? 1.9 : n > 9 ? 1.55 : 1.2);
  const size = () => {
    const W = play.clientWidth, H = play.clientHeight, ph = H * (n > 50 ? .5 : n > 20 ? .4 : .3), f = fit(Math.max(poss.length, 3), W, ph, 64 / 48, 0, 104); pool.style.width = Math.ceil(f.c * f.w) + 2 + 'px'; pool.style.setProperty('--s', f.w + 'px'); pool.style.setProperty('--sh', f.w * .75 + 'px');
  };
  const mark = () => {
    for (const k of 'rby') { const p = P3[k], c = poss.filter(x => as[x] === k).length; p.d.classList.toggle('on', phase === 'ask' && on === k); p.b.setAttribute('aria-pressed', on === k); p.b.setAttribute('aria-label', `${PL[k]} 접시, 사탕 ${c}개`); p.cnt.textContent = c; const r = p.put, f = fit(Math.max(4, c), r.clientWidth, r.clientHeight, 64 / 48, 3, 78); r.style.setProperty('--ps', f.w - 2 + 'px'); r.style.setProperty('--psh', (f.w - 2) * .72 + 'px'); }
    if (phase === 'end') return; const rest = poss.filter(x => !as[x]).length, go = btn('go', '어느 접시인가요?', ask); go.disabled = phase !== 'ask' || rest > 0;
    bar.replaceChildren(tokens(g.tok, m, q, `질문 ${m - q}번 할 수 있어요`), go, ...(phase === 'ask' && rest && rest < poss.length ? [el('tip', `안 담은 사탕이 ${rest}개 있어요.`, 'p')] : q ? [] : [el('tip', g.tip, 'p')]), ...(q ? [el('gap'), restart()] : []));
  };
  const put = (i, k) => fly([cd[i]], () => { if (k) { as[i] = k; P3[k].put.append(cd[i]); } else { delete as[i]; slot[i].append(cd[i]); } mark(); });
  function ask() {
    const r = J.askPlates(poss, as), out = poss.filter(x => !r.poss.includes(x)); split.push('rby'.split('').map(k => poss.filter(x => as[x] === k).length)); poss = r.poss; path.push(poss.length); q++; phase = 'wait'; mark();
    say(`킁킁, ${PL[r.plate]} 접시에 있어요.${poss.length > 1 ? ` 이제 ${poss.length}개 중 하나예요.` : ''}`); P3[r.plate].d.classList.add('said'); out.forEach((i, k) => later(250 + k * Math.min(40, 400 / out.length), () => cd[i].classList.add('eaten')));
    later(1150, () => { out.forEach(i => { cd[i].remove(); slot[i].remove(); }); P3[r.plate].d.classList.remove('said'); fly(poss.map(i => cd[i]), () => { poss.forEach(i => { delete as[i]; slot[i].append(cd[i]); }); size(); phase = q >= m ? 'guess' : 'ask'; mark(); }, 320); if (phase === 'guess') say('이제 반짝 사탕 하나를 골라 보세요.'); });
  }
  function pick(i) {
    phase = 'end'; const r = J.pickOne(poss, i); ans = r.ans; if (!r.ok) cd[i].classList.add('off');
    later(r.ok ? 60 : 420, () => { cd[ans].innerHTML = P.gold(); cd[ans].classList.add('ans'); });
    later(r.ok ? 420 : 800, () => { const w = wasteAt(path, 3), h = w > 0 && path[w - 1], s = w > 0 && split[w - 1].slice().sort((a, b) => b - a); finish({ok: r.ok, say: r.ok ? `반짝 사탕을 찾았어요! ${m}번 물었어요.` : `반짝 사탕은 ${ans}번이었어요.`, chart: shrink(path, J.bestPath(n, 3), '사탕'),
      lines: r.ok ? [`사탕 ${n}개는 적어도 ${m}번 물어야 해요. 가장 적게 물었어요.`, '셋으로 똑같이 나누면 한 번에 3분의 1로 줄어요.'] : ['반짝 사탕은 언제나 사탕이 많은 접시에 있어요. 세 접시에 똑같이 나누어 보세요.', w > 0 && `${nth(w)} 질문에서 ${h}개를 ${s.join('개, ')}개로 나누었어요.`]}); });
  }
  sweep(box, 'cd', () => phase === 'ask' || phase === 'guess', b => phase === 'ask' && !!as[b.dataset.i], (b, o) => { const i = +b.dataset.i; if (phase === 'guess') return pick(i); put(i, o ? on : null); });
  const plateClick = box.onclick; box.onclick = e => { if (!e.target.closest('.plate>button')) plateClick(e); };
  relay = () => { size(); mark(); }; relay(); say(g.open); teach('basket', () => [cd[1], P3.r.d]);
};

/* ── 저울 ── */
KIND.marble = (g, n) => {
  const m = J.times(n, 3), path = [n], split = []; let poss = range(n), L = new Set(), R = new Set(), q = 0, phase = 'ask', ans = 0;
  const box = el('weigh'), sc = el('scale', '<div class="post"></div><div class="foot"></div><div class="beam"></div>'), pool = el('pool'), pan = {}, mb = {}, slot = {};
  for (const k of ['l', 'r']) { const d = el('pan ' + k, '<svg class="rope" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 0L4 92M50 0L96 92" stroke="#FFC400" stroke-width="5" vector-effect="non-scaling-stroke"/></svg><div class="put"></div><div class="dish"></div>'); pan[k] = {d, put: d.querySelector('.put')}; sc.append(d); }
  box.append(sc, pool); play.append(box);
  for (const i of range(n)) { const s = el('slot'), b = btn('mb', P.marble(i), null, `구슬 ${i}번`); b.dataset.i = i; s.append(b); pool.append(s); slot[i] = s; mb[i] = b; }
  const size = () => {
    const W = play.clientWidth, H = play.clientHeight, f = fit(n, W, H * (n > 9 ? .34 : .26), 1, 0, 92); pool.style.width = Math.ceil(f.c * f.w) + 2 + 'px'; pool.style.setProperty('--s', f.w + 'px'); pool.style.setProperty('--sh', f.w + 'px');
    sc.style.setProperty('--dy', Math.round(sc.clientWidth * .034)); const pw = pan.l.put.clientWidth, t = fit(Math.max(3, Math.floor(n / 2)), pw, Math.max(60, sc.clientHeight - 130), 1, 2, 76); sc.style.setProperty('--ps', Math.floor(t.w) - 1 + 'px');
  };
  const draw = () => {
    const go = btn('go', '저울 보기', cmp), same = L.size === R.size; go.disabled = phase !== 'ask' || !L.size || !same;
    bar.replaceChildren(tokens(g.tok, m, q, `저울을 ${m - q}번 쓸 수 있어요`), go, ...(phase === 'ask' && !same ? [el('tip', '양쪽에 같은 개수로 올려요.', 'p')] : q ? [] : [el('tip', g.tip, 'p')]), ...(q ? [el('gap'), restart()] : []));
  };
  const put = (i, o) => fly([mb[i]], () => { if (o) { const s = L.size <= R.size ? 'l' : 'r'; (s === 'l' ? L : R).add(i); pan[s].put.append(mb[i]); } else { L.delete(i); R.delete(i); slot[i].append(mb[i]); } draw(); });
  function cmp() {
    const r = J.weigh(poss, L, R), out = poss.filter(x => !r.poss.includes(x)); split.push([L.size, R.size, poss.length - L.size - R.size]); poss = r.poss; path.push(poss.length); q++; phase = 'wait'; draw(); if (r.side !== 'same') sc.classList.add(r.side);
    later(520, () => say({left: '왼쪽이 내려갔어요.', right: '오른쪽이 내려갔어요.', same: '똑같아요. 안 올린 구슬 중에 있어요.'}[r.side] + (poss.length > 1 ? ` 이제 ${poss.length}개 중 하나예요.` : '')));
    later(1700, () => { sc.classList.remove('left', 'right'); fly([...L, ...R].map(i => mb[i]), () => { for (const i of [...L, ...R]) slot[i].append(mb[i]); }, 320); out.forEach(i => { mb[i].classList.add('off'); mb[i].disabled = true; }); L = new Set(); R = new Set(); phase = q >= m ? 'guess' : 'ask'; draw(); if (phase === 'guess') say('이제 무거운 구슬 하나를 골라 보세요.'); });
  }
  function pick(i) {
    phase = 'end'; const r = J.pickOne(poss, i); ans = r.ans; if (!r.ok) mb[i].classList.add('off');
    later(r.ok ? 60 : 420, () => { mb[ans].innerHTML = P.marble(ans, P.C.yel); mb[ans].classList.add('ans'); });
    later(r.ok ? 420 : 800, () => { const w = wasteAt(path, 3), h = w > 0 && path[w - 1], s = w > 0 && split[w - 1]; finish({ok: r.ok, say: r.ok ? `무거운 구슬을 찾았어요! ${m}번 쟀어요.` : `무거운 구슬은 ${ans}번이었어요.`, chart: shrink(path, J.bestPath(n, 3), '구슬'),
      lines: r.ok ? [`구슬 ${n}개는 적어도 ${m}번 재야 해요. 가장 적게 쟀어요.`, '저울은 왼쪽, 오른쪽, 안 올린 구슬까지 세 무리를 한 번에 알려 줘요.'] : ['무거운 구슬은 언제나 구슬이 많은 쪽에 있어요. 왼쪽, 오른쪽, 안 올린 쪽을 똑같이 나누어 보세요.', w > 0 && `${nth(w)}에 ${h}개 중 ${s[0]}개와 ${s[1]}개를 올리고 ${s[2]}개는 안 올렸어요.`]}); });
  }
  sweep(box, 'mb', b => !b.disabled && (phase === 'ask' || phase === 'guess'), b => phase === 'ask' && (L.has(+b.dataset.i) || R.has(+b.dataset.i)), (b, o) => { const i = +b.dataset.i; if (phase === 'guess') return pick(i); put(i, o); });
  relay = size; size(); draw(); say(g.open); teach('marble', () => [mb[1], pan.l.d]);
};

/* ── 사탕 가져가기 ── */
KIND.take = (g, lv) => {
  const [total, max] = g.lv[lv], base = max + 1, win = g.rule === 'win', log = []; let c = total, sel = 0, phase = 'me', own = null;
  const box = el('take'), pile = el('pile'); const side = (cls, name, face) => el('who ' + cls, `<div class="face">${face}</div><div class="nm">${name}</div><div class="got"></div>`);
  const me = side('me', '나', P.basket()), foe = side('foe', g.whom, P.head(g.foe)); box.append(me, pile, foe); play.append(box);
  const node = k => pile.querySelector(`[data-b="${k}"]`); // 뒤에서 k번째 (1 = 마지막 특별한 것)
  const build = () => {
    pile.replaceChildren(); const body = win ? total : total - 1, rows = Math.ceil(body / base) + (win ? 0 : 1), thin = innerWidth < 760, W = thin ? play.clientWidth : Math.min(play.clientWidth - 400, 640), s = Math.min(W / base, (play.clientHeight - (thin ? 116 : 20) - rows * 6) / rows / .72, 156);
    box.style.setProperty('--s', s + 'px'); box.style.setProperty('--sh', s * .72 + 'px');
    const line = list => { const d = el('ln'); for (const k of list) { const t = k > total ? el('tk') : btn('tk', k === 1 ? (win ? P.gold() : P.chili()) : P.candy(), null, ''); if (k <= total) { t.dataset.b = k; if (k > c) { t.innerHTML = ''; t.disabled = true; } } d.append(t); } pile.append(d); };
    const off = win ? 0 : 1; for (let r = Math.ceil(body / base) - 1; r >= 0; r--) line(range(base).map(x => off + (r + 1) * base - x + 1)); if (!win) line([1, ...Array(base - 1).fill(total + 1)].reverse()); mark(); if (own) paint();
  };
  const paint = () => { pile.classList.add('done'); for (const t of pile.querySelectorAll('button')) { const [w, a, z] = own[t.dataset.b]; t.disabled = true; t.className = `tk own ${w}${a ? ' a' : ''}${z ? ' z' : ''}`; t.setAttribute('aria-label', w === 'me' ? '내가 가져간 것' : `${g.who} 가져간 것`); } };
  const mark = () => {
    for (const t of pile.querySelectorAll('button')) { const k = +t.dataset.b, f = c - k + 1, can = phase === 'me' && f >= 1 && f <= max; t.classList.toggle('can', can); t.classList.toggle('up', can && f <= sel); t.disabled = !can; if (can) { t.setAttribute('aria-label', `${f}개 고르기`); t.setAttribute('aria-pressed', f <= sel); } else t.setAttribute('aria-label', k > c ? '빈자리' : k === 1 ? (win ? '금색 사탕' : '매운 고추') : '사탕'); }
    for (const l of pile.children) l.classList.toggle('full', [...l.children].filter(t => +t.dataset.b <= c).length === base);
    foe.classList.toggle('turn', phase === 'foe'); if (phase === 'end') return;
    const go = btn('go', sel ? `${sel}개 가져가기` : '가져가기', () => take('me', sel)); go.disabled = phase !== 'me' || !sel;
    bar.replaceChildren(go, el('tip', `앞에서부터 1개에서 ${max}개까지 가져가요.`, 'p'), ...(log.length ? [el('gap'), restart()] : []));
  };
  function take(who, t) {
    const from = range(t).map(f => node(c - f + 1)).filter(Boolean), rect = from.map(x => x.getBoundingClientRect()), got = (who === 'me' ? me : foe).querySelector('.got'), ln = el('', from.map(x => x.innerHTML).join('')); got.append(ln);
    if (!still) [...ln.children].forEach((p, i) => { const b = p.getBoundingClientRect(); p.animate([{transformOrigin: '0 0', transform: `translate(${rect[i].x - b.x}px,${rect[i].y - b.y}px) scale(${rect[i].width / b.width})`}, {transformOrigin: '0 0', transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,.9,.5,1)'}); });
    from.forEach(x => { x.innerHTML = ''; x.classList.remove('up', 'can'); }); c -= t; log.push([who, t]); sel = 0;
    if (c === 0) { const ok = (who === 'me') === win; phase = 'end'; mark(); return later(480, () => done(ok)); }
    if (who === 'me') { phase = 'foe'; mark(); later(750, () => { const k = J.foeTake(c, g.rule, max); take('foe', k); }); }
    else { phase = 'me'; mark(); say(`${g.who} ${t}개 가져갔어요. ${c > 1 ? `${c}개 있어요.` : win ? '금색 사탕만 있어요!' : '매운 고추만 있어요!'}`); }
  }
  function done(ok) {
    foe.querySelector('.face').innerHTML = P.head(g.foe, ok ? 'sad' : 'happy');
    // 가져간 사탕을 처음 자리에 다시 놓고, 누가 가져갔는지 색으로 칠한다. 꽉 찬 줄이 서로 합해서 맞춘 줄이다.
    let at = total; own = {}; for (const [w, t] of log) for (let j = 0; j < t; j++) own[at--] = [w, j === 0, j === t - 1];
    c = total; phase = 'end'; build();
    const key = `<span class="key me"></span>내가 가져간 것 <span class="key foe"></span>${g.who} 가져간 것`;
    finish({ok, say: win ? (ok ? '금색 사탕을 가져왔어요. 이겼어요!' : `${g.who} 금색 사탕을 가져갔어요.`) : ok ? `${g.who} 매운 고추를 먹었어요. 이겼어요!` : '매운 고추를 먹었어요. 졌어요.',
      lines: ok ? [`${g.who} 몇 개를 가져가도 내가 합해서 ${base}개로 맞추면 이겨요.`, key] : [`${g.who} 나와 합해서 ${base}개가 되도록 가져갔어요. 나도 ${win ? '꽉 찬 줄만' : '꽉 찬 줄과 고추만'} 넘겨 보세요.`, key]});
  }
  pile.onclick = e => { const t = e.target.closest('button'); if (!t || t.disabled || phase !== 'me') return; const f = c - +t.dataset.b + 1; sel = sel === f ? 0 : f; mark(); };
  relay = build; build(); say(win ? '금색 사탕을 가져가면 이겨요. 앞에 있는 사탕부터 눌러 고르세요.' : '매운 고추를 가져가면 져요. 앞에 있는 사탕부터 눌러 고르세요.'); teach('take', () => [node(c), node(c - 1)]);
};

/* ── OX 로봇 ── */
KIND.ox = (g, lv) => {
  let b = Array(9).fill(''), phase = 'me', seen = 0; const hist = [];
  const box = el('ox'), grid = el('grid'); box.append(el('who', `<div class="face">${P.flower()}</div><div class="nm">나</div>`), grid, el('who foe', `<div class="face">${P.head('robot')}</div><div class="nm">로봇</div>`)); play.append(box);
  const cell = range(9).map(i => { const c = btn('', '', () => mine(i - 1)); grid.append(c); return c; }), foe = box.querySelector('.foe');
  const draw = () => {
    cell.forEach((c, i) => { c.disabled = !!b[i] || phase !== 'me'; const has = c.dataset.v || ''; if (has !== b[i]) { c.dataset.v = b[i]; c.innerHTML = b[i] === 'X' ? P.flower() : b[i] === 'O' ? P.gear() : ''; } c.setAttribute('aria-label', `${i + 1}번 칸 ${b[i] === 'X' ? '꽃' : b[i] === 'O' ? '톱니바퀴' : '빈 칸'}`); }); foe.classList.toggle('turn', phase === 'foe');
    if (phase !== 'end') bar.replaceChildren(el('tip', seen ? `로봇은 이번에 판 ${seen.toLocaleString()}가지를 계산하고 두었어요.` : '로봇은 나올 수 있는 판을 모두 계산하고 둬요. 지지 않고 비기면 성공이에요.', 'p'), ...(hist.length ? [el('gap'), restart()] : []));
  };
  const robot = () => { phase = 'foe'; draw(); later(620, () => { const i = J.oxRobot(b); seen = J.oxSeen(); b[i] = 'O'; phase = 'me'; if (!end()) { say(hist.length ? '내 차례예요. 로봇의 한 줄을 막아 보세요.' : '로봇이 먼저 두었어요. 빈 칸을 누르세요.'); draw(); } }); };
  function mine(i) { if (b[i] || phase !== 'me') return; hist.push({b: [...b], i}); b[i] = 'X'; if (!end()) robot(); }
  function end() {
    const w = J.oxWon(b); if (!w) return false; phase = 'end'; draw(); const l = w !== 'd' && J.LINES.find(x => x.every(k => b[k] === w)); if (l) l.forEach(k => cell[k].classList.add('ln')); foe.querySelector('.face').innerHTML = P.head('robot', w === 'O' ? 'happy' : 'sly');
    // 졌으면 비길 수 있었던 때로 돌아가 그 칸을 보여 준다
    let lines = ['로봇도 나도 실수하지 않으면 늘 비겨요. 로봇을 막아 냈어요.'], chart = '';
    if (w === 'O') {
      const bad = hist.findIndex(h => { const t = [...h.b]; t[h.i] = 'X'; return J.oxValue(h.b, 'X') === 0 && J.oxValue(t, 'O') === 10; }), h = hist[bad];
      if (h) {
        const good = range(9).map(x => x - 1).filter(i => { if (h.b[i]) return false; const t = [...h.b]; t[i] = 'X'; return J.oxValue(t, 'O') <= 0; });
        chart = `<svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label="${nth(bad + 1)} 차례의 판. 노란 칸에 두면 비겨요.">${range(9).map(x => { const i = x - 1, X = 5 + i % 3 * 34, Y = 5 + Math.floor(i / 3) * 34, v = h.b[i]; return `<rect x="${X}" y="${Y}" width="34" height="34" fill="${good.includes(i) ? '#FFC400' : '#fff'}" stroke="#000" stroke-width="4"/>` + (v ? `<svg x="${X + 5}" y="${Y + 5}" width="24" height="24" viewBox="0 0 100 100">${(v === 'X' ? P.flower() : P.gear()).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>` : i === h.i ? `<path d="M${X + 10} ${Y + 10}L${X + 24} ${Y + 24}M${X + 24} ${Y + 10}L${X + 10} ${Y + 24}" stroke="#E8402A" stroke-width="5"/>` : ''); }).join('')}</svg>`;
        lines = [`${nth(bad + 1)} 차례에 노란 칸에 두었으면 비길 수 있었어요.`, '빨간 표시가 내가 둔 칸이에요.'];
      }
    }
    later(w === 'O' ? 500 : 300, () => finish({ok: w !== 'O', say: w === 'O' ? '로봇이 한 줄을 만들었어요.' : w === 'X' ? '꽃이 한 줄이 되었어요!' : '비겼어요. 성공이에요!', chart, lines})); return true;
  }
  relay = () => { const s = innerWidth < 760 ? Math.min(play.clientHeight - 92, play.clientWidth) : Math.min(play.clientHeight - 26, play.clientWidth * .52, 520); box.style.setProperty('--s', Math.max(200, s) + 'px'); };
  relay(); if (lv === 1) { say('로봇이 먼저 둬요.'); robot(); } else { say('빈 칸을 누르세요. 꽃이 내 표시예요.'); draw(); }
};

/* ── 쫓아오기 ── */
KIND.chase = (g, lv) => {
  const m = J.maze(g.lv[lv]), best = J.chaseBest(m), walk = [m.P]; let s = {P: m.P, F: m.F, got: false}, phase = 'me', foeWalk = [m.F];
  const field = el('field'); play.append(field); const at = p => `translate(${p[1] * 100}px,${p[0] * 100}px)`, [floor, wall] = g.ground;
  const SIZE = {rabbit: [38, 4, 84, 138], fox: [20, 12, 120, 136], penguin: [22, 16, 116, 130], seal: [22, 24, 116, 120], kid: [22, 18, 116, 120], dragon: [12, 6, 136, 142]};
  const head = (n, mood) => { const [x, y, w, h] = SIZE[n], k = 82 / Math.max(w, h); return `<g transform="translate(${50 - (x + w / 2) * k} ${50 - (y + h / 2) * k}) scale(${k})">${P.g(P.HEAD[n](mood), 7)}</g>`; };
  const wallArt = (r, c) => { const x = c * 100, y = r * 100; return g.id === 'rabbit' ? `<path d="M${x + 22} ${y + 40}q12 -16 24 0M${x + 54} ${y + 66}q12 -16 24 0M${x + 58} ${y + 30}q8 -10 16 0M${x + 18} ${y + 76}q8 -10 16 0" stroke="#5BBF6A" stroke-width="6"/>` : g.id === 'penguin' ? `<path d="M${x + 14} ${y + 38}q12 -12 24 0t24 0t24 0M${x + 14} ${y + 70}q12 -12 24 0t24 0t24 0" stroke="#8FD3F0" stroke-width="6"/>` : `<path d="M${x} ${y + 34}H${x + 100}M${x} ${y + 67}H${x + 100}M${x + 50} ${y}V${y + 34}M${x + 22} ${y + 34}V${y + 67}M${x + 74} ${y + 34}V${y + 67}M${x + 50} ${y + 67}V${y + 100}" stroke="#3B444A" stroke-width="5"/>`; };
  let svg = `<svg class="map" viewBox="-6 -6 ${m.W * 100 + 12} ${m.H * 100 + 12}" role="img" aria-label="${g.unit} ${lv + 1}번"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="0" y="0" width="${m.W * 100}" height="${m.H * 100}" rx="16" fill="${floor}" stroke="#000" stroke-width="12"/>`, edge = '';
  for (let r = 0; r < m.H; r++) for (let c = 0; c < m.W; c++) { if (m.wall(r, c)) { svg += `<rect x="${c * 100 - 1}" y="${r * 100 - 1}" width="102" height="102" fill="${wall}"/>` + wallArt(r, c); for (const [dr, dc, d] of [[-1, 0, 'h100'], [1, 0, 'h100'], [0, -1, 'v100'], [0, 1, 'v100']]) if (!m.wall(r + dr, c + dc)) edge += `M${(c + (dc > 0 ? 1 : 0)) * 100} ${(r + (dr > 0 ? 1 : 0)) * 100}${d}`; } else svg += `<circle cx="${c * 100 + 50}" cy="${r * 100 + 50}" r="5" fill="#000" opacity=".22"/>`; }
  svg += `<path d="${edge}" stroke="#000" stroke-width="7"/><rect x="0" y="0" width="${m.W * 100}" height="${m.H * 100}" rx="16" stroke="#000" stroke-width="12"/></g><g class="trail"></g><g transform="translate(${m.G[1] * 100 + 7} ${m.G[0] * 100 + 7}) scale(.86)">${P.g(P.HOME[g.id](), 6)}</g>${m.K ? `<g class="key" transform="translate(${m.K[1] * 100} ${m.K[0] * 100})">${P.key()}</g>` : ''}<g class="hops"></g><g class="way"></g><g class="mv foe" style="transform:${at(m.F)}">${head(g.foe)}</g><g class="mv me" style="transform:${at(m.P)}">${head(g.me)}</g></svg>`;
  field.innerHTML = svg; const q = x => field.querySelector(x), pads = [[-1, 0, '위로'], [1, 0, '아래로'], [0, -1, '왼쪽으로'], [0, 1, '오른쪽으로']].map(([r, c, t]) => { const b = btn('hop', '', e => { e.stopPropagation(); if (!e.detail) go([r, c]); }, t + ' 한 칸'); field.append(b); return {b, r, c}; });
  const way = () => { let F = s.F, d = ''; for (let i = 0; i < 40; i++) { const n = J.chaseStep(m, s.P, F); if (J.same(n, F)) break; F = n; if (J.same(F, s.P)) break; d += `<circle cx="${F[1] * 100 + 50}" cy="${F[0] * 100 + 50}" r="${i ? 9 : 13}" fill="#E8402A" stroke="#000" stroke-width="4"/>`; } q('.way').innerHTML = phase === 'me' ? d : ''; q('.hops').innerHTML = phase === 'me' ? m.near(s.P).filter(p => !J.same(p, s.F) && !J.same(p, m.G) && !(m.K && !s.got && J.same(p, m.K))).map(p => `<circle cx="${p[1] * 100 + 50}" cy="${p[0] * 100 + 50}" r="20" fill="#FFC400" stroke="#000" stroke-width="6"/>`).join('') : ''; };
  const draw = () => {
    const C = field.clientWidth / (m.W + .12), o = .06 * C; for (const p of pads) { const r = s.P[0] + p.r, c = s.P[1] + p.c, ok = phase === 'me' && !m.wall(r, c); p.b.hidden = !ok; if (ok) { p.b.style.left = c * C + o + 'px'; p.b.style.top = r * C + o + 'px'; p.b.style.setProperty('--c', C + 'px'); } }
    way(); if (phase !== 'end') bar.replaceChildren(el('tip', walk.length > 1 ? `${walk.length - 1}칸 걸었어요. 빨간 점은 ${g.who} 올 길이에요.` : `옆 칸을 누르거나 밀면 한 칸 가요. ${g.who} 뒤따라 한 칸 와요.`, 'p'), ...(walk.length > 1 ? [el('gap'), restart()] : []));
  };
  function go(d) {
    if (phase !== 'me') return; const t = J.chaseMove(m, s, d); if (t.blocked) return; const was = s; s = {P: t.P, F: t.F, got: !!t.got}; walk.push(t.P); foeWalk.push(t.F); phase = 'move'; draw(); q('.me').style.transform = at(t.P); if (t.key) { q('.key').innerHTML = ''; say('열쇠를 가졌어요. 이제 문으로 가세요.'); }
    later(190, () => { q('.foe').style.transform = at(t.end === 'caughtBy' ? [t.P[0] + (was.F[0] - t.P[0]) * .72, t.P[1] + (was.F[1] - t.P[1]) * .72] : t.end === 'caught' ? [t.F[0] + d[0] * .6, t.F[1] + d[1] * .6] : t.F); later(190, () => {
      if (!t.end) { phase = 'me'; draw(); return; } phase = 'end'; draw(); const steps = walk.length - 1, B = best.length - 1;
      if (t.end === 'home') { const line = (a, col, w, dash) => `<polyline points="${a.map(p => `${p[1] * 100 + 50},${p[0] * 100 + 50}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`; q('.trail').innerHTML = line(walk, '#000', 22) + line(walk, '#FFC400', 12) + (steps > B ? line(best, '#000', 9, '2 20') : ''); q('.me').innerHTML = head(g.me, 'happy'); }
      else field.classList.add('caught'), q('.map').append(q('.foe')), q('.me').innerHTML = head(g.me, 'sad');
      later(t.end === 'home' ? 200 : 600, () => finish(t.end === 'home' ? {ok: true, steps, say: `${g.place}에 도착했어요! ${steps}칸 걸었어요.`, lines: [steps === B ? `가장 짧은 길이 ${B}칸이에요. 딱 맞게 왔어요.` : `가장 짧은 길은 ${B}칸이에요. 점선으로 그려 두었어요.`, `${g.whom} 언제나 가장 가까운 길로 와요. 그래서 다음 칸을 미리 알 수 있어요.`]}
        : {ok: false, say: `${g.who} 따라잡았어요.`, lines: [lv ? `${g.whom} 언제나 가장 가까운 길로 와요. ${g.place} 반대쪽으로 꾀어낸 다음 돌아가 보세요.` : `${g.whom} 언제나 가장 가까운 길로 와요. 빨간 점을 보고 피해 보세요.`, `${steps}칸 걸었어요.`]}));
    }); });
  }
  // 누른 쪽, 민 쪽, 화살표 쪽으로 한 칸
  const toward = (x, y) => { const R = field.getBoundingClientRect(), C = R.width / (m.W + .12), dx = (x - R.x) / C - (s.P[1] + .56), dy = (y - R.y) / C - (s.P[0] + .56); if (Math.hypot(dx, dy) < .45) return; const h = [0, Math.sign(dx)], v = [Math.sign(dy), 0], o = Math.abs(dx) > Math.abs(dy) ? [h, v] : [v, h]; for (const d of o) if ((d[0] || d[1]) && !m.wall(s.P[0] + d[0], s.P[1] + d[1])) { if (d === o[1] && Math.abs(d[0] ? dy : dx) < .5) continue; return go(d); } };
  let st = null; field.onpointerdown = e => { st = [e.clientX, e.clientY]; }; field.onpointerup = e => { if (!st) return; const dx = e.clientX - st[0], dy = e.clientY - st[1]; st = null; if (Math.hypot(dx, dy) > 28) go(Math.abs(dx) > Math.abs(dy) ? [0, Math.sign(dx)] : [Math.sign(dy), 0]); else toward(e.clientX, e.clientY); };
  cur.key4 = go; const fitMap = () => { const k = Math.min((play.clientWidth - 4) / (m.W + .12), (play.clientHeight - 26) / (m.H + .12), 104); field.style.setProperty('--fw', k * (m.W + .12) + 'px'); field.style.setProperty('--fh', k * (m.H + .12) + 'px'); };
  relay = () => { fitMap(); draw(); }; relay(); say(m.K ? `${g.meIs} 움직여 열쇠를 먼저 가지고 문으로 가세요.` : `${g.meIs} 움직여 ${g.place}까지 가세요.`); teach('chase', () => { const p = pads.filter(x => !x.b.hidden); const n = best[1], h = p.find(x => s.P[0] + x.r === n[0] && s.P[1] + x.c === n[1]) || p[0]; return [q('.me'), h.b]; });
};
addEventListener('keydown', e => { const d = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}[e.key]; if (!d || !cur || cur.g.kind !== 'chase' || /INPUT/.test(e.target.tagName)) return; e.preventDefault(); cur.key4(d); });

let rz = 0, size0 = ''; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const k = innerWidth + 'x' + innerHeight; if (k !== size0) { size0 = k; relay(); } }, 120); });
const h = location.hash.slice(1); start(G.some(g => g.id === h) ? h : G.some(g => g.id === store.last) ? store.last : 'cat');
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => relay());
})();
