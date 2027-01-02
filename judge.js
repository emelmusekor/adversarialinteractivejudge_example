// 판정. 답을 미리 정해 두지 않고, 놀이하는 사람에게 가장 나쁜 경우로 대답한다.
// 화면과 상관없는 계산만 둔다. poss 는 '아직 답일 수 있는 번호'의 배열(작은 수부터)이다.
const Judge = (() => {
// b갈래 질문으로 n개에서 하나를 찾는 데 드는 가장 적은 횟수
const times = (n, b) => { let m = 0; for (let k = 1; k < n; k *= b) m++; return m; };
// 가장 잘 물었을 때 줄어드는 모양: 8 → 4 → 2 → 1
const bestPath = (n, b) => { const a = [n]; while (n > 1) a.push(n = Math.ceil(n / b)); return a; };

// 고른 묶음 안에 있나요? 안과 밖 중 많은 쪽에 있다고 대답한다. 같으면 안쪽.
function askGroup(poss, picked) {
  const a = poss.filter(x => picked.has(x)), b = poss.filter(x => !picked.has(x));
  return !a.length || b.length > a.length ? {yes: false, poss: b} : {yes: true, poss: a};
}
// 어느 접시에 있나요? 가장 많이 담긴 접시. 같으면 빨강, 파랑, 노랑 순서.
function askPlates(poss, as) {
  const g = ['r', 'b', 'y'].map(k => ({k, a: poss.filter(x => as[x] === k)})).sort((x, y) => y.a.length - x.a.length)[0];
  return {plate: g.k, poss: g.a};
}
// 저울: 왼쪽, 오른쪽, 안 올린 구슬 중 가장 많은 쪽에 무거운 구슬이 있다.
function weigh(poss, L, R) {
  const t = [['left', poss.filter(x => L.has(x))], ['right', poss.filter(x => R.has(x))], ['same', poss.filter(x => !L.has(x) && !R.has(x))]].sort((x, y) => y[1].length - x[1].length)[0];
  return {side: t[0], poss: t[1]};
}
// 마지막에 하나를 고르기. 후보가 둘 이상이면 답은 고르지 않은 쪽이다.
function pickOne(poss, i) {
  if (poss.length === 1 && poss[0] === i) return {ok: true, ans: i};
  return {ok: false, ans: poss.find(x => x !== i) || poss[0] || i};
}

// 사탕 가져가기. rule 'win': 마지막을 가져가면 이긴다. 'lose': 마지막을 가져가면 진다.
function canWin(c, rule, max = 3, memo = {}) {
  if (c in memo) return memo[c];
  if (c === 0) return memo[c] = rule === 'lose';
  for (let t = 1; t <= Math.min(max, c); t++) if (!canWin(c - t, rule, max, memo)) return memo[c] = true;
  return memo[c] = false;
}
function foeTake(c, rule, max = 3) {
  for (let t = 1; t <= Math.min(max, c); t++) if (!canWin(c - t, rule, max)) return t;
  return 1;
}

// OX. 로봇은 끝까지 두어 보고 가장 좋은 첫 칸을 고른다.
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function oxWon(b) { for (const w of LINES) if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[1]] === b[w[2]]) return b[w[0]]; return b.every(Boolean) ? 'd' : null; }
let seen = 0; // 로봇이 이번에 따져 본 판의 수
function mm(b, t) {
  seen++;
  const w = oxWon(b); if (w === 'O') return 10; if (w === 'X') return -10; if (w === 'd') return 0;
  const s = []; for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = t; s.push(mm(b, t === 'O' ? 'X' : 'O')); b[i] = ''; }
  return t === 'O' ? Math.max(...s) : Math.min(...s);
}
function oxRobot(B) { const b = [...B]; let best = -99, idx = -1; seen = 0; for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = 'O'; const s = mm(b, 'X'); b[i] = ''; if (s > best) { best = s; idx = i; } } return idx; }

// 쫓아오기. # 벽, S 나, E 쫓는 쪽, G 집, K 열쇠
function maze(rows) {
  const H = rows.length, W = rows[0].length, m = {rows, H, W, K: null};
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const x = rows[r][c]; if (x === 'S') m.P = [r, c]; if (x === 'E') m.F = [r, c]; if (x === 'G') m.G = [r, c]; if (x === 'K') m.K = [r, c]; }
  m.wall = (r, c) => r < 0 || c < 0 || r >= H || c >= W || rows[r][c] === '#';
  m.near = p => [[p[0] - 1, p[1]], [p[0] + 1, p[1]], [p[0], p[1] - 1], [p[0], p[1] + 1]].filter(x => !m.wall(x[0], x[1]));
  return m;
}
const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
// 쫓는 쪽은 언제나 가장 가까운 길로 한 칸 온다.
function chaseStep(m, P, F) {
  const q = [P], dist = {[P]: 0};
  for (let h = 0; h < q.length; h++) for (const n of m.near(q[h])) if (!(n in dist)) { dist[n] = dist[q[h]] + 1; q.push(n); }
  let best = F, bd = dist[F] ?? 999;
  for (const n of m.near(F)) { const d = dist[n] ?? 999; if (d < bd) { bd = d; best = n; } }
  return best;
}
// 한 번 움직이기. s = {P, F, got}. 결과 end: 'caught'(내가 가서 만남) 'caughtBy'(따라옴) 'home' 또는 없음
function chaseMove(m, s, d) {
  const np = [s.P[0] + d[0], s.P[1] + d[1]];
  if (m.wall(np[0], np[1])) return {...s, blocked: true};
  const t = {P: np, F: s.F, got: s.got};
  if (same(np, s.F)) return {...t, end: 'caught'};
  if (m.K && same(np, m.K)) { if (!t.got) t.key = true; t.got = true; }
  if (same(np, m.G) && (!m.K || t.got)) return {...t, end: 'home'};
  t.F = chaseStep(m, np, s.F);
  if (same(np, t.F)) t.end = 'caughtBy';
  return t;
}
// 잡히지 않고 가는 가장 짧은 길(칸의 배열). 없으면 null
function chaseBest(m) {
  const k = s => s.P + '|' + s.F + '|' + (s.got ? 1 : 0), s0 = {P: m.P, F: m.F, got: false}, from = {[k(s0)]: null}, q = [s0];
  for (let h = 0; h < q.length; h++) for (const d of [[-1,0],[1,0],[0,-1],[0,1]]) {
    const t = chaseMove(m, q[h], d); if (t.blocked || t.end === 'caught' || t.end === 'caughtBy') continue;
    if (t.end === 'home') { const path = [t.P]; for (let s = q[h]; s; s = from[k(s)]) path.unshift(s.P); return path; }
    const s = {P: t.P, F: t.F, got: !!t.got}; if (!(k(s) in from)) { from[k(s)] = q[h]; q.push(s); }
  }
  return null;
}
return {times, bestPath, askGroup, askPlates, weigh, pickOne, canWin, foeTake, oxWon, oxRobot, oxValue: (b, t) => mm([...b], t), oxSeen: () => seen, LINES, maze, same, chaseStep, chaseMove, chaseBest};
})();
if (typeof module !== 'undefined') module.exports = Judge;
