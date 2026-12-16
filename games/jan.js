/* =====================================================
   50. じゃんけん階段
   - 2人が同時に手を出す。勝った人は、その手で決めた歩数だけ階段を上る
   - グー・チョキ・パーそれぞれの歩数と、ゴールまでの段数は、始める前に決められる
   ===================================================== */
const JN_HANDS = ['グー', 'チョキ', 'パー'];
const JN_ICON = [
  '<svg viewBox="0 0 60 60"><circle cx="30" cy="32" r="20" fill="#ffd9b8" stroke="#3b2350" stroke-width="3.5"/><path d="M16 28 q14 -8 28 0 M17 36 q13 -6 26 0" stroke="#3b2350" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 60 60"><path d="M22 34 L16 6 M34 34 L44 7" stroke="#3b2350" stroke-width="13" stroke-linecap="round"/><path d="M22 34 L16 6 M34 34 L44 7" stroke="#ffd9b8" stroke-width="7" stroke-linecap="round"/><circle cx="29" cy="40" r="15" fill="#ffd9b8" stroke="#3b2350" stroke-width="3.5"/></svg>',
  '<svg viewBox="0 0 60 60"><g stroke="#3b2350" stroke-width="12" stroke-linecap="round"><path d="M30 40 L30 8 M30 40 L18 10 M30 40 L42 10 M30 40 L50 20 M30 40 L11 26"/></g><g stroke="#ffd9b8" stroke-width="6" stroke-linecap="round"><path d="M30 40 L30 8 M30 40 L18 10 M30 40 L42 10 M30 40 L50 20 M30 40 L11 26"/></g><circle cx="30" cy="42" r="14" fill="#ffd9b8" stroke="#3b2350" stroke-width="3.5"/></svg>',
];
let jnPick = -1, jnRound = -1, jnShown = '';
const jnBeat = (a, b) => (a + 1) % 3 === b; // a が b に勝つ（グー→チョキ→パー→グー）

function jnSteps(s) { return s.mode === 1 ? s.cur : [s.opt.g + 1, s.opt.c + 1, s.opt.p + 1]; }
function jnNewRound(s) {
  s.round++; s.hand = [-1, -1]; s.ready = [0, 0]; s.ph = 'choose';
  if (s.mode === 1) s.cur = [1 + rnd(9), 1 + rnd(9), 1 + rnd(9)];
}

defGame('jan', 'mind', {
  name: 'じゃんけん階段',
  desc: '勝った手の歩数だけ階段を上る。歩数のルールは毎回決められる。',
  hint: '<kbd>1</kbd> グー　<kbd>2</kbd> チョキ　<kbd>3</kbd> パー（クリックでもOK）',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#fff2df"/>${[...Array(8)].map((_, i) => `<rect x="${10 + i * 28}" y="${100 - i * 11}" width="${240 - (10 + i * 28)}" height="12" fill="${i % 2 ? '#e8d5c0' : '#f4e3d0'}" stroke="#3b2350" stroke-width="2"/>`).join('')}${placed(face(0, true), 120, 26, 40)}${placed(face(1), 40, 58, 40)}<text x="200" y="22" font-size="20" font-family="Mochiy Pop One,sans-serif" fill="#ff6f9f">GOAL</text></svg>`,
  modes: [
    { name: 'きまりルール', desc: '下の設定のとおり。グー・チョキ・パーで進む歩数がずっと同じ。' },
    { name: 'まいかいシャッフル', desc: '毎回、それぞれの手の歩数がくじ引きで変わる。歩数を見てから手を選ぶ。' },
    { name: 'ぴったりゴール', desc: '設定のとおりに進むが、ゴールはぴったり止まる必要がある。越えた分は戻る。' },
  ],
  opts: [
    { k: 'g', label: 'グーで勝ったら', vals: [1, 2, 3, 4, 5, 6, 7, 8, 9], def: 2, fmt: v => `${v}歩` },
    { k: 'c', label: 'チョキで勝ったら', vals: [1, 2, 3, 4, 5, 6, 7, 8, 9], def: 5, fmt: v => `${v}歩` },
    { k: 'p', label: 'パーで勝ったら', vals: [1, 2, 3, 4, 5, 6, 7, 8, 9], def: 5, fmt: v => `${v}歩` },
    { k: 'goal', label: 'ゴールまで', vals: [10, 15, 20, 25, 30, 35, 40, 50, 60], def: 4, fmt: v => `${v}段`, note: '「まいかいシャッフル」では、手ごとの歩数の設定は使わず、毎回くじ引きで決まります' },
  ],
  rules: `<p>2人が同時に手を出し、勝った人だけが、その手の歩数ぶん階段を上ります。あいこはやり直し。先にゴールした人の勝ちです。</p><p>歩数の多い手ほど、あいても警戒します。どの手で勝ちにいくかの読み合いです。</p>`,
  solo: 'CPU のいちごと対戦します。「つよい」は歩数のルールから、いちばん損をしにくい出し方を計算します。',
  begin(s) {
    Object.assign(s, { pos: [0, 0], round: 0, hand: [-1, -1], ready: [0, 0], ph: 'choose', last: null, goal: [10, 15, 20, 25, 30, 35, 40, 50, 60][s.opt.goal], cur: [3, 6, 6] });
    jnNewRound(s); jnPick = -1; ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k !== 'hand' || s.ph !== 'choose' || s.ready[p] || ![0, 1, 2].includes(a.v)) return false;
    SEC[p] = a.v; s.ready[p] = 1;
    if (s.ready[0] && s.ready[1]) {
      s.hand = [SEC[0], SEC[1]]; s.ph = 'show';
      const [h0, h1] = s.hand, steps = jnSteps(s);
      let w = -1; if (jnBeat(h0, h1)) w = 0; else if (jnBeat(h1, h0)) w = 1;
      s.last = { w, n: w >= 0 ? steps[s.hand[w]] : 0, from: w >= 0 ? s.pos[w] : 0 };
      if (w >= 0) {
        let np = s.pos[w] + s.last.n;
        if (s.mode === 2 && np > s.goal) np = s.goal - (np - s.goal);
        s.pos[w] = np; ev(s, 'ok');
        if (np === s.goal || (s.mode !== 2 && np >= s.goal)) { s.pos[w] = s.goal; s.st = 'over'; s.win = w; s.sc[w]++; ev(s, 'win'); return true; }
      } else ev(s, 'drop');
      laterG(s, w >= 0 ? 2300 : 1300, s2 => { jnNewRound(s2); });
    }
    return true;
  },
  cpu(s) {
    if (s.ph !== 'choose' || s.ready[1]) return;
    if (!cpuReady('jan' + s.gid + '-' + s.round, 600 + rnd(900))) return;
    const st = jnSteps(s), [a, b, c] = st;
    let probs = [1, 1, 1];
    if (CL === 2 || (CL === 1 && Math.random() < .55)) {
      probs = [b, c, a]; // 釣り合いの取れた出し方：グーはチョキの歩数、チョキはパーの歩数、パーはグーの歩数に比例
      /* ゴールが近いときは、勝てばゴールできる手を少し増やす */
      if (CL === 2) for (let h = 0; h < 3; h++) if (s.pos[1] + st[h] >= s.goal && (s.mode !== 2 || s.pos[1] + st[h] === s.goal)) probs[h] *= 1.4;
    }
    let r = Math.random() * probs.reduce((x, y) => x + y), h = 0;
    while (r > probs[h]) { r -= probs[h]; h++; }
    hostAct(1, { k: 'hand', v: Math.min(h, 2) });
  },
  build() {
    $('#stage').innerHTML = `<div class="jn"><div id="jn-st" class="jn-stairs"></div>
      <div class="jn-side"><div id="jn-rule" class="panel2 jn-rule"></div><div id="jn-msg" class="turn"></div><div id="jn-hands" class="jn-hands"></div></div></div>`;
  },
  click(e) { const b = e.target.closest('[data-h]'); if (b) jnChoose(+b.dataset.h); },
  render() {
    const s = S, m = me(), steps = jnSteps(s), G = s.goal;
    if (s.round !== jnRound) { jnRound = s.round; jnPick = -1; }
    /* 階段：ゴールが右上。段数が多いときは、細かい段にする */
    const W = 720, H = 360, sw = (W - 80) / G, sh = (H - 70) / G;
    const sx = i => 30 + i * sw, sy = i => H - 20 - i * sh;
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="jn-svg" aria-label="階段"><defs><linearGradient id="jnsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9f1"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#jnsky)"/>`;
    for (let i = 0; i <= G; i++) svg += `<rect x="${sx(i)}" y="${sy(i)}" width="${W - sx(i)}" height="${sh + 1}" fill="${i === G ? '#ffd84d' : i % 5 === 0 ? '#e8d5c0' : '#f6e8d8'}" stroke="#3b2350" stroke-width="${G > 30 ? 1.2 : 2}"/>`;
    for (let i = 5; i < G; i += 5) svg += `<text x="${sx(i) + 4}" y="${sy(i) + sh - 3}" font-size="${Math.min(14, sh)}" fill="#a08a70" font-weight="700">${i}</text>`;
    svg += `<text x="${sx(G) + 8}" y="${sy(G) - 8}" font-size="22" font-family="Mochiy Pop One,sans-serif" fill="#ff6f9f">GOAL</text>`;
    const tok = p => { const i = s.pos[p], w = 54, x = sx(i) + (p ? sw * .5 + 4 : -4) , y = sy(i) - w * .82; return placed(face(p, s.win === p || (s.ph === 'show' && s.last && s.last.w === p)), x, y, w).replace('<svg ', '<svg class="jn-tok" '); };
    svg += tok(0) + tok(1) + '</svg>';
    $('#jn-st').innerHTML = svg;
    $('#jn-rule').innerHTML = `<h3>${s.mode === 1 ? 'この回の歩数' : '勝ったら進む歩数'}</h3><div class="jn-r">${steps.map((n, h) => `<span>${JN_ICON[h]}<b>${n}</b>歩</span>`).join('')}</div><p class="sub">ゴールまで ${G}段${s.mode === 2 ? '（ぴったり止まる）' : ''}　${youOr(0)} ${s.pos[0]}段・${youOr(1)} ${s.pos[1]}段</p>`;
    let msg = '';
    if (s.st === 'over') msg = '決着！';
    else if (s.ph === 'choose') msg = s.ready[m] ? `あいてを待っています…` : `手を選んでください${s.ready[1 - m] ? `（${chip(1 - m)} はもう決めました）` : ''}`;
    else if (s.last) msg = s.last.w < 0 ? 'あいこ！もう一度' : `${s.last.w === m ? 'あなた' : chip(s.last.w)} の勝ち！ ${s.last.n}歩すすむ`;
    $('#jn-msg').innerHTML = msg;
    const show = s.ph === 'show' || s.st === 'over';
    const key = [s.round, s.ph, s.ready.join(), jnPick, show && s.hand.join()].join('|');
    if (key !== jnShown) {
      jnShown = key;
      $('#jn-hands').innerHTML = show
        ? `<div class="jn-vs"><div class="jn-res r1">${JN_ICON[s.hand[0]] || ''}<span>${youOr(0)}</span></div><b>VS</b><div class="jn-res r2">${JN_ICON[s.hand[1]] || ''}<span>${youOr(1)}</span></div></div>`
        : JN_HANDS.map((n, h) => `<button type="button" class="jn-b${jnPick === h ? ' on' : ''}" data-h="${h}"${s.ready[m] ? ' disabled' : ''}>${JN_ICON[h]}<span><kbd>${h + 1}</kbd>${n}<small>${steps[h]}歩</small></span></button>`).join('');
    }
  },
  result(s) { return `${youOr(0)} ${s.pos[0]}段　${youOr(1)} ${s.pos[1]}段`; },
  key(e) { if (/^[1-3]$/.test(e.key)) jnChoose(+e.key - 1); },
});
function jnChoose(h) { const s = S; if (!s || s.ph !== 'choose' || s.ready[me()]) return; jnPick = h; act({ k: 'hand', v: h }); render(); }

addCss(`
.jn{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:start}
@media(max-width:860px){.jn{grid-template-columns:minmax(0,1fr)}}
.jn-svg{width:100%;height:auto;display:block;border:3px solid var(--line);border-radius:26px;box-shadow:0 8px 0 var(--line)}
.jn-tok{transition:all .5s cubic-bezier(.3,1.4,.6,1)}
.jn-side{display:grid;gap:14px}
.jn-rule h3{font:16px var(--pop);margin:0 0 6px}
.jn-r{display:flex;gap:10px;justify-content:space-around}
.jn-r span{display:flex;flex-direction:column;align-items:center;font-weight:700}
.jn-r svg{width:46px;height:46px}
.jn-r b{font:26px/1 var(--pop)}
.jn-hands{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.jn-b{flex-direction:column;padding:10px 6px;border-radius:22px;justify-content:center;gap:4px}
.jn-b svg{width:64px;height:64px}
.jn-b span{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:16px}
.jn-b small{font:700 13px "Zen Maru Gothic",sans-serif;color:var(--mute)}
.jn-b.on{background:var(--lemon)}
.jn-b:disabled{opacity:.55;cursor:default}
.jn-vs{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:16px;font:24px var(--pop)}
.jn-res{display:flex;flex-direction:column;align-items:center;border:3px solid var(--line);border-radius:22px;padding:8px 16px;animation:pop .4s cubic-bezier(.3,1.6,.6,1);font-size:15px}
.jn-res svg{width:84px;height:84px}
.jn-res.r1{background:var(--soda-l)}.jn-res.r2{background:var(--ichigo-l)}
`);
