// 그림. 모두 직접 그린 SVG 조각이다. 굵은 검은 선과 단색 면만 쓴다.
// P.head(이름, 표정)은 160×160, P.item 들은 각자 적힌 크기다.
const P = (() => {
const C = {red:'#E8402A',yel:'#FFC400',grn:'#1F9D55',lgrn:'#A9D86E',blu:'#1C6DD0',org:'#F5821F',brn:'#8A4B22',tan:'#E9BC85',kraft:'#DDA45F',kraft2:'#F0C084',gry:'#A7B0B6',dgry:'#5D686F',sky:'#8FD3F0',pnk:'#F59A96',nav:'#1D2A5B'};
const g = (s, w = 6) => `<g stroke="#000" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none">${s}</g>`;
const svg = (w, h, s, c = '', x = 0, y = 0) => `<svg class="${c}" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false">${s}</svg>`;
const p = (d, f = 'none', o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const NO = 'stroke="none"';
// 눈: 보통, 웃음, 놀람, 얄미움
const eyes = (x1, x2, y, m, r = 6, col = '#000') => m === 'happy' ? p(`M${x1 - 10} ${y + 3}Q${x1} ${y - 11} ${x1 + 10} ${y + 3}M${x2 - 10} ${y + 3}Q${x2} ${y - 11} ${x2 + 10} ${y + 3}`, 'none', `stroke="${col}"`)
  : m === 'sad' ? p(`M${x1 - 9} ${y - 3}Q${x1} ${y + 9} ${x1 + 9} ${y - 3}M${x2 - 9} ${y - 3}Q${x2} ${y + 9} ${x2 + 9} ${y - 3}`, 'none', `stroke="${col}"`)
  : m === 'sly' ? p(`M${x1 - 11} ${y - 7}H${x1 + 11}M${x2 - 11} ${y - 7}H${x2 + 11}`, 'none', `stroke="${col}"`) + e(x1 + 3, y, r, r + 1, col, NO) + e(x2 + 3, y, r, r + 1, col, NO)
  : e(x1, y, r, r * 1.45, col, NO) + e(x2, y, r, r * 1.45, col, NO);

const HEAD = {
cat: m => p('M28 78L29 20Q30 10 39 16L65 35Q80 31 95 35L121 16Q130 10 131 20L132 78Q140 141 80 141Q20 141 28 78Z', C.org)
  + p('M80 36V54M63 39V52M97 39V52M30 70H43M130 70H117', 'none', `stroke="${C.brn}" stroke-width="7"`)
  + eyes(55, 105, 84, m) + p('M73 99H87L80 107Z', C.red, 'stroke-width="4"') + p('M80 108V112Q75 122 65 118M80 112Q85 122 95 118', 'none', 'stroke-width="5"')
  + p('M24 98L5 94M24 109L6 112M136 98L155 94M136 109L154 112', 'none', 'stroke-width="4"'),
dog: m => p('M80 24Q134 24 131 84Q129 140 80 140Q31 140 29 84Q26 24 80 24Z', '#fff') + p('M95 26Q134 32 131 84Q128 92 116 94Q96 90 94 62Z', C.brn)
  + p('M40 34Q8 34 10 78Q12 110 28 108Q40 100 42 66Z', C.brn) + p('M120 34Q152 34 150 78Q148 110 132 108Q120 100 118 66Z', C.brn)
  + eyes(58, 104, 74, m, 6, '#000') + p('M64 92Q80 82 96 92Q94 106 80 106Q66 106 64 92Z', '#000') + p('M80 106V114Q72 126 60 120M80 114Q88 126 100 120', 'none', 'stroke-width="5"') + (m === 'sly' ? '' : p('M72 121Q80 142 88 121', C.red, 'stroke-width="5"')),
mouse: m => c(36, 42, 27, C.gry) + c(124, 42, 27, C.gry) + c(36, 42, 13, C.pnk, NO) + c(124, 42, 13, C.pnk, NO)
  + p('M80 38Q128 40 126 88Q118 138 80 142Q42 138 34 88Q32 40 80 38Z', C.gry) + eyes(60, 100, 82, m) + e(80, 106, 9, 7, C.red, 'stroke-width="5"') + p('M80 113V119M72 119H88V130H72ZM80 119V130', '#fff', 'stroke-width="4"')
  + p('M40 104L16 100M42 114L18 118M120 104L144 100M118 114L142 118', 'none', 'stroke-width="4"'),
owl: m => p('M30 22Q52 30 80 28Q108 30 130 22Q134 40 130 54Q142 142 80 144Q18 142 30 54Q26 40 30 22Z', C.brn) + p('M52 104Q80 88 108 104Q110 138 80 138Q50 138 52 104Z', C.tan, 'stroke-width="5"') + p('M66 114Q70 120 74 114M86 114Q90 120 94 114M76 126Q80 132 84 126', 'none', 'stroke-width="4"')
  + c(56, 68, 24, '#fff') + c(104, 68, 24, '#fff') + eyes(58, 102, 69, m, 8) + p('M72 80L88 80L80 98Z', C.yel, 'stroke-width="5"'),
bear: m => c(36, 40, 21, C.brn) + c(124, 40, 21, C.brn) + c(36, 40, 9, C.tan, NO) + c(124, 40, 9, C.tan, NO) + e(80, 86, 56, 54, C.brn) + e(80, 106, 28, 23, C.tan) + eyes(56, 104, 76, m) + e(80, 95, 11, 8, '#000', NO)
  + p(m === 'sad' ? 'M68 120Q80 108 92 120' : 'M80 102V110Q72 120 64 114M80 110Q88 120 96 114', 'none', 'stroke-width="5"'),
goblin: m => p('M18 64Q2 58 4 78Q10 98 30 94M142 64Q158 58 156 78Q150 98 130 94', C.grn) + p('M80 30Q134 32 130 90Q124 142 80 142Q36 142 30 90Q26 32 80 30Z', C.grn)
  + p('M26 62Q20 40 36 42Q34 24 52 30Q60 16 76 26H88Q104 16 110 30Q128 24 126 42Q142 42 134 62Q122 56 116 48Q102 56 96 44Q80 54 70 44Q60 56 48 48Q40 58 26 62Z', '#000') + p('M66 32Q72 14 84 2Q92 16 96 32Q80 40 66 32Z', C.yel) + p('M70 22Q80 26 92 20', 'none', 'stroke-width="4"')
  + (m === 'sad' ? '' : p('M42 68L66 74M118 68L94 74', 'none', 'stroke-width="7"')) + eyes(56, 104, 86, m === 'sly' ? '' : m) + e(80, 100, 10, 7, '#0F6B38', 'stroke-width="4"')
  + (m === 'sad' ? p('M60 126Q80 112 100 126', 'none') : p('M52 114Q80 124 108 114Q104 134 80 134Q56 134 52 114Z', '#fff', 'stroke-width="5"') + p('M64 118L68 127L73 119M88 119L93 127L97 118', 'none', 'stroke-width="4"')),
robot: m => p('M80 30V14', 'none') + c(80, 11, 8, C.red) + p('M14 72H28V104H14ZM132 72H146V104H132Z', C.dgry) + p('M36 30H124Q134 30 134 40V130Q134 140 124 140H36Q26 140 26 130V40Q26 30 36 30Z', C.sky)
  + p('M44 54H116Q122 54 122 60V88Q122 94 116 94H44Q38 94 38 88V60Q38 54 44 54Z', '#0B2545', 'stroke-width="5"') + (m === 'happy' ? p('M50 79Q58 64 66 79M94 79Q102 64 110 79', 'none', `stroke="${C.yel}"`) : m === 'sly' ? p('M50 66H68V78H50ZM92 66H110V78H92Z', C.yel, NO) : c(58, 74, 9, C.yel, NO) + c(102, 74, 9, C.yel, NO)) + p('M52 110H108V124H52ZM66 110V124M80 110V124M94 110V124', '#fff', 'stroke-width="4"'),
rabbit: m => p('M58 62Q38 48 40 18Q42 2 54 6Q70 16 72 56Z', '#fff') + p('M102 62Q122 48 120 18Q118 2 106 6Q90 16 88 56Z', '#fff') + p('M56 46Q48 32 51 18Q62 28 63 48Z', C.pnk, NO) + p('M104 46Q112 32 109 18Q98 28 97 48Z', C.pnk, NO)
  + e(80, 98, 48, 44, '#fff') + eyes(60, 100, 92, m) + p('M74 104H86L80 111Z', C.red, 'stroke-width="4"') + p('M80 111V116M73 117H87V127H73ZM80 117V127', '#fff', 'stroke-width="4"'),
fox: m => p('M30 76L22 20Q22 10 32 16L62 38H98L128 16Q138 10 138 20L130 76Q132 104 80 146Q28 104 30 76Z', C.org) + p('M26 34L24 18Q28 12 36 20L44 26ZM134 34L136 18Q132 12 124 20L116 26Z', '#000', 'stroke-width="4"')
  + p('M33 86Q60 84 80 112Q100 84 127 86Q122 110 80 145Q38 110 33 86Z', '#fff', 'stroke-width="5"') + eyes(56, 104, 76, m === undefined ? 'sly' : m) + e(80, 138, 10, 8, '#000', NO),
penguin: m => p('M80 18Q138 20 136 92Q134 144 80 144Q26 144 24 92Q22 20 80 18Z', '#1B1F2A') + p('M80 58Q92 38 112 48Q128 62 118 98Q108 134 80 134Q52 134 42 98Q32 62 48 48Q68 38 80 58Z', '#fff', 'stroke-width="5"') + eyes(60, 100, 78, m) + p('M62 98Q80 88 98 98Q92 114 80 116Q68 114 62 98Z', C.org, 'stroke-width="5"'),
seal: m => p('M80 26Q136 28 134 92Q130 142 80 142Q30 142 26 92Q24 28 80 26Z', C.gry) + e(52, 46, 8, 6, C.dgry, NO) + e(108, 44, 9, 6, C.dgry, NO) + e(80, 40, 6, 5, C.dgry, NO) + p('M40 66L62 72M120 66L98 72', 'none', 'stroke-width="6"') + eyes(54, 106, 84, m === 'sly' ? '' : m) + e(66, 112, 18, 15, '#fff', 'stroke-width="5"') + e(94, 112, 18, 15, '#fff', 'stroke-width="5"') + e(80, 100, 11, 8, '#000', NO)
  + p('M70 126L66 138M90 126L94 138', '#fff', 'stroke-width="4"') + p('M46 108L24 102M46 118L24 122M114 108L136 102M114 118L136 122', 'none', 'stroke-width="4"'),
kid: m => p('M24 82Q20 20 80 20Q140 20 136 82Q138 122 122 136H38Q22 122 24 82Z', C.red) + e(80, 90, 42, 44, '#FFD9B0') + p('M40 84Q42 52 80 50Q118 52 120 84Q104 80 96 66Q74 84 40 84Z', '#000') + eyes(64, 98, 98, m, 5) + p(m === 'sad' ? 'M70 122Q80 112 90 122' : 'M68 114Q80 128 92 114', 'none', 'stroke-width="5"'),
dragon: m => p('M44 44Q28 28 34 8Q52 14 62 36ZM116 44Q132 28 126 8Q108 14 98 36Z', C.yel) + p('M80 30Q126 32 128 74Q128 88 122 96Q146 104 138 126Q126 146 80 146Q34 146 22 126Q14 104 38 96Q32 88 32 74Q34 32 80 30Z', C.grn) + p('M66 34L80 14L94 34', C.red) + p('M42 64L66 72M118 64L94 72', 'none', 'stroke-width="6"') + eyes(58, 102, 82, m === 'sly' ? '' : m) + e(62, 110, 6, 4, '#000', NO) + e(98, 110, 6, 4, '#000', NO)
  + p('M36 124Q80 138 124 124', 'none', 'stroke-width="5"') + p('M48 127L53 138L59 130M101 130L107 138L112 127', '#fff', 'stroke-width="4"')
};
const head = (n, m, cls) => svg(160, 152, g(HEAD[n](m)), cls || 'head', 0, -2);

// 상자 (144×108). open=열려서 빈 상자
const box = (n, o) => svg(148, 112, g(o
  ? p('M14 38L28 18H116L130 38Z', '#2B1A0C') + p('M14 38L28 18L10 4L-6 22ZM130 38L116 18L134 4L150 22Z', 'var(--f2)') + p('M14 38H130V102H14Z', 'var(--f)')
  : p('M14 38L28 18H116L130 38Z', 'var(--f2)') + p('M14 38H130V102H14Z', 'var(--f)') + p('M64 18H80L82 38V54H62V38Z', '#fff', 'stroke-width="4"')) + `<text x="72" y="${o ? 86 : 90}" class="no">${n}</text>`, 'pic', -2, -2);
// 집 (148×118)
const house = (n, o) => svg(148, 118, g(p('M24 56H120V110H24Z', 'var(--w2,#fff)') + p('M8 62L72 8L136 62L122 68L72 28L22 68Z', 'var(--f)') + p('M22 66L72 26L122 66Z', 'var(--f)') + `<g class="door">${o ? p('M50 110V86Q50 68 72 68Q94 68 94 86V110Z', '#2B1A0C') : p('M50 110V86Q50 68 72 68Q94 68 94 86V110Z', C.brn) + p('M72 69V109', 'none', 'stroke-width="4"') + c(64, 92, 2.5, '#000', NO) + c(80, 92, 2.5, '#000', NO)}</g>`) + `<text x="72" y="58" class="no s">${n}</text><text x="72" y="106" class="no w">${n}</text>`, 'pic', -2, 0);
// 사탕 (64×44)
const candy = (f = C.red, o = '') => svg(64, 44, g(p('M16 22L4 8Q1 22 4 36ZM48 22L60 8Q63 22 60 36Z', f) + c(32, 22, 16, f) + p('M24 12Q40 16 36 34M19 22Q28 24 27 36M34 7Q48 12 46 26', 'none', 'stroke="#fff" stroke-width="4"') + c(32, 22, 16, 'none') + o, 4), 'pic');
const gold = () => svg(64, 44, g(p('M16 22L4 8Q1 22 4 36ZM48 22L60 8Q63 22 60 36Z', C.yel) + c(32, 22, 16, C.yel) + p('M32 11L35.4 18.4L43 19.4L37.4 24.8L38.8 32.6L32 28.8L25.2 32.6L26.6 24.8L21 19.4L28.6 18.4Z', '#fff', 'stroke-width="3"'), 4), 'pic');
const chili = () => svg(64, 44, g(p('M14 12Q24 6 30 14Q34 30 58 36Q34 46 18 32Q10 24 14 12Z', C.red) + p('M12 14Q6 12 6 4M8 14Q16 4 26 12Q20 18 8 14Z', C.grn), 4), 'pic');
// 구슬 (60×60)
const marble = (n, f = C.sky) => svg(60, 60, g(c(30, 30, 25, f) + p('M16 24Q19 15 28 13', 'none', 'stroke="#fff" stroke-width="5"'), 5) + `<text x="31" y="41" class="no m">${n}</text>`, 'pic');
const fish = () => svg(64, 40, g(p('M44 20L60 6V34Z', C.sky) + p('M4 20Q22 -2 46 20Q22 42 4 20Z', C.sky) + c(16, 17, 2.5, '#000', NO) + p('M26 12Q32 20 26 28', 'none', 'stroke-width="3"'), 4), 'tok');
const bone = () => svg(64, 40, g(p('M14 14Q4 14 5 7Q8 1 15 5Q20 8 19 13H45Q44 8 49 5Q56 1 59 7Q60 14 50 14Q60 14 59 7M14 14H50Q60 14 59 7Q56 1 49 5Q44 8 45 13M14 14V26Q4 26 5 33Q8 39 15 35Q20 32 19 27H45Q44 32 49 35Q56 39 59 33Q60 26 50 26V14', '#fff') + p('M13 15H51V25H13Z', '#fff', NO), 4), 'tok');
const cheese = () => svg(64, 40, g(p('M4 20L44 4Q60 8 60 20V36H4Z', C.yel) + p('M4 20H60', 'none', 'stroke-width="3"') + c(18, 28, 3.5, C.org, 'stroke-width="3"') + c(42, 29, 4, C.org, 'stroke-width="3"'), 4), 'tok');
const candle = () => svg(40, 56, g(p('M20 4Q30 14 20 22Q10 14 20 4Z', C.yel, 'class="flame"') + p('M20 22V28', 'none', 'stroke-width="3"') + p('M10 28H30V52H10Z', '#fff'), 4), 'tok');
const flower = () => svg(100, 100, g([0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="26" rx="15" ry="19" fill="${C.red}" transform="rotate(${a} 50 50)"/>`).join('') + c(50, 50, 13, C.yel)), 'pic');
const gear = () => svg(100, 100, g(p([...Array(8)].map((_, i) => { const a = i * Math.PI / 4, q = (r, d) => (50 + r * Math.cos(a + d)).toFixed(1) + ' ' + (50 + r * Math.sin(a + d)).toFixed(1); return (i ? 'L' : 'M') + q(27, -.3) + 'L' + q(39, -.19) + 'L' + q(39, .19) + 'L' + q(27, .3) }).join('') + 'Z', C.blu) + c(50, 50, 11, '#fff')), 'pic');
const key = () => g(c(36, 50, 17, C.yel) + c(36, 50, 6, '#fff', 'stroke-width="4"') + p('M53 46H86V64H76V55H70V60H62V55H53Z', C.yel), 5);
// 쫓아오기 놀이의 집, 얼음집, 문 (한 칸 100×100)
const HOME = {
rabbit: () => p('M10 92V58Q50 6 90 58V92Z', C.brn) + p('M34 92V70Q34 52 50 52Q66 52 66 70V92Z', '#2B1A0C') + p('M50 30V14M50 22L64 12', 'none') + p('M62 4L78 10L66 20Z', C.red, 'stroke-width="4"'),
penguin: () => p('M8 90Q8 24 50 24Q92 24 92 90Z', '#fff') + p('M14 62H86M22 44H78M50 24V44M34 44V62M66 44V62M24 62V90M76 62V90', 'none', 'stroke-width="4"') + p('M36 90V74Q36 60 50 60Q64 60 64 74V90Z', '#0B2545'),
dragon: () => p('M14 94V44Q14 10 50 10Q86 10 86 44V94Z', C.gry) + p('M26 94V48Q26 24 50 24Q74 24 74 48V94Z', C.brn) + p('M50 25V93', 'none', 'stroke-width="4"') + c(62, 62, 5, C.yel, 'stroke-width="4"')
};
// 장면 뒤쪽 그림. hill 은 바탕보다 조금 진한 언덕(가로로 늘어난다), l 과 r 은 왼쪽과 오른쪽 끝에 선다.
const side = (w, h, s, r) => `<svg class="${r ? 'r' : 'l'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="x${r ? 'Max' : 'Min'}YMax meet" aria-hidden="true">${g(s)}</svg>`;
const hill = (d, f) => `<svg class="h" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="${f}"/></svg>`;
const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + p('M88 300V180H118V300Z', C.brn) + p('M46 206Q2 198 14 152Q8 108 50 98Q58 36 110 40Q166 36 172 96Q214 108 202 152Q212 200 166 206Z', '#0E7A40') + p('M66 120q14 -18 28 0M120 92q14 -18 28 0M118 160q14 -18 28 0M62 172q12 -14 24 0', 'none', `stroke="${C.lgrn}" stroke-width="5"`) + '</g>';
const pine = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + p('M88 300V240H114V300Z', C.brn) + p('M101 24L150 104H126L170 174H138L186 250H16L64 174H32L76 104H52Z', '#0E7A40') + '</g>';
const star = (x, y, r) => `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${C.yel}" stroke="none"/>`;
const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M20 70Q-6 68 4 46Q12 30 34 36Q44 6 76 14Q96 20 98 38Q126 30 130 54Q130 70 112 70Z" fill="#C4E9F8" stroke="none"/>`;
const BACK = {
dog: side(300, 460, cloud(-20, 0, 1.9) + cloud(60, 250, 1.3)) + side(300, 460, cloud(70, 90, 1.9), 1),
marble: side(330, 460, star(40, 150, 13) + star(150, 250, 9) + star(66, 330, 8) + star(232, 176, 8)) + side(330, 460, star(290, 120, 10) + star(196, 236, 9) + star(300, 300, 13) + star(96, 170, 7), 1),
candy: hill('M0 300V120Q150 20 330 110Q520 200 700 90Q860 10 1000 100V300Z', '#93C957'),
spicy: hill('M0 300V150L120 60L210 130L330 30L470 150L590 80L720 170L850 50L1000 160V300Z', '#B82A18'),
ox: hill('M0 300V190H90V130H170V190H280V230H720V170H800V90H880V170H1000V300Z', '#F0B200'),
rabbit: hill('M0 300V150Q170 70 340 140T680 130T1000 140V300Z', '#178548') + side(300, 420, tree(60, 92, 1.1) + pine(-54, 172, .84)) + side(300, 420, pine(70, 66, 1.18) + tree(150, 220, .68), 1),
penguin: hill('M0 300V170L140 90L260 170L420 110L600 180L780 100L900 160L1000 130V300Z', '#3496AA') + side(300, 420, p('M-20 440L22 196L66 232L112 96L176 238L212 206L256 440Z', '#fff') + p('M112 96L100 250L54 330M176 238L160 330L186 400', 'none', `stroke="${C.sky}"`)) + side(300, 420, p('M60 440L98 262L140 290L196 150L246 272L330 226V440Z', '#fff') + p('M196 150L190 290L150 360M246 272L238 380', 'none', `stroke="${C.sky}"`), 1),
dragon: hill('M0 300V110H70V60H140V110H210V60H280V110H350V160H650V110H720V60H790V110H860V60H930V110H1000V300Z', '#5A3725')
  + side(260, 420, p('M90 420V300H150V420Z', C.gry) + p('M76 292H164L148 322H92Z', C.dgry) + p('M120 150Q168 212 150 258Q146 288 120 292Q92 288 90 256Q84 224 108 206Q104 176 120 150Z', C.org) + p('M121 218Q142 246 134 270Q122 284 108 270Q102 244 121 218Z', C.yel, 'stroke-width="4"'))
  + side(260, 420, p('M84 120H236', 'none', 'stroke-width="14"') + p('M100 124H220V352L160 312L100 352Z', C.red) + p('M130 226L124 180L146 198L160 170L174 198L196 180L190 226Z', C.yel), 1)
};
const hand = () => svg(76, 96, g(p('M24 60V18Q24 8 32.5 8Q41 8 41 18V42L57 46Q68 49 66 61L62 78Q59 90 46 90H36Q27 90 21 81L8 63Q4 55 12 52Q19 51 24 60Z', '#fff'), 5), 'pic');
const basket = () => svg(160, 110, g(p('M34 50Q34 8 80 8Q126 8 126 50', 'none', 'stroke-width="9"') + p('M14 46H146L132 102H28Z', C.kraft) + p('M22 64H138M28 84H132M56 48L62 100M104 48L98 100', 'none', 'stroke-width="4"')), 'pic');
return {BACK, C, g, p, c, e, NO, svg, HOME, hand, basket, HEAD, head, box, house, candy, gold, chili, marble, fish, bone, cheese, candle, flower, gear, key};
})();
if (typeof module !== 'undefined') module.exports = P;
