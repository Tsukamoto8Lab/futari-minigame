/* =====================================================
   44. おもちすごろく
   - さいころを振って進み、先にゴールした人の勝ち
   - マスには「2すすむ」「3もどる」「1回休み」「もう1回」「いれかわり」がある
   - あいてと同じマスに止まると、あいてを2マス押し戻す
   ===================================================== */
const SG_T = [
  { n: '', c: '#fffdfa' },
  { n: '2すすむ', c: '#d6f5e3', v: 3, y: '≫' },
  { n: '3もどる', c: '#ffd9df', v: -3, y: '≪' },
  { n: '1回休み', c: '#e2e2f0', v: -3, y: 'zz' },
  { n: 'もう1回', c: '#fff0a8', v: 3, y: '↻' },
  { n: 'いれかわり', c: '#e6dcff', v: 0, y: '⇄' },
];
function sgDice(n, cls = '') {
  const P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] }[n] || [];
  return `<svg viewBox="0 0 100 100" class="sg-die ${cls}"><rect x="6" y="6" width="88" height="88" rx="22" fill="#fffdfa" stroke="#3b2350" stroke-width="6"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n === 1 ? 13 : 9}" fill="${n === 1 ? '#ff6f9f' : '#3b2350'}"/>`).join('')}</svg>`;
}
function sgBoard(len) {
  const t = Array(len + 1).fill(0);
  for (let i = 2; i < len - 1; i++) {
    const r = Math.random();
    if (r < .13) t[i] = 1; else if (r < .25) t[i] = 2; else if (r < .32) t[i] = 3; else if (r < .40) t[i] = 4; else if (r < .45) t[i] = 5;
  }
  return t;
}
const sgLog = (s, a) => { s.log = [a, ...(s.log || [])].slice(0, 4); };
function sgMove(s, p, n) {
  const from = s.pos[p], to = Math.min(s.len, from + n);
  s.pos[p] = to; s.ph = 'move'; s.step++; ev(s, 'drop');
  sgLog(s, [p, 0, n]);
  laterG(s, 650, s2 => sgLand(s2, p, 0));
}
/* 止まったマスの効果。depth は、すすむ／もどるで連続して動いた回数 */
function sgLand(s, p, depth) {
  const o = 1 - p, at = s.pos[p];
  if (at >= s.len) { s.st = 'over'; s.win = p; s.sc[p]++; ev(s, 'win'); return; }
  let again = false;
  if (at > 0 && s.pos[o] === at) { s.pos[o] = Math.max(0, at - 2); sgLog(s, [p, 6, 2]); ev(s, 'hit'); }
  const t = depth < 2 ? s.t[at] : 0;
  if (t === 1) { s.pos[p] = Math.min(s.len, at + 2); sgLog(s, [p, 1]); ev(s, 'ok'); laterG(s, 600, s2 => sgLand(s2, p, depth + 1)); return; }
  if (t === 2) { s.pos[p] = Math.max(0, at - 3); sgLog(s, [p, 2]); ev(s, 'bad'); laterG(s, 600, s2 => sgLand(s2, p, depth + 1)); return; }
  if (t === 3) { s.rest[p] = 1; sgLog(s, [p, 3]); ev(s, 'bad'); }
  if (t === 4) { again = true; sgLog(s, [p, 4]); ev(s, 'ok'); }
  if (t === 5) { [s.pos[0], s.pos[1]] = [s.pos[1], s.pos[0]]; sgLog(s, [p, 5]); ev(s, 'start'); }
  let nx = again ? p : o;
  if (!again && s.rest[nx]) { s.rest[nx] = 0; sgLog(s, [nx, 7]); nx = p; }
  s.turn = nx; s.ph = 'roll'; s.dice = s.mode === 1 ? [0, 0] : [0];
}
/* CPU 用：n マス進んだら、どれくらい得か */
function sgValue(s, p, n) {
  const to = Math.min(s.len, s.pos[p] + n);
  if (to >= s.len) return 999;
  const t = SG_T[s.t[to]], o = s.pos[1 - p];
  let v = n + (t.v || 0);
  if (s.t[to] === 5) v = o - to;
  if (to === o) v += 2;
  return v;
}
function sgCpuPick(s, opts) {
  if (CL === 0) return opts[rnd(opts.length)];
  let best = opts[0], bv = -1e9;
  for (const n of opts) { const v = sgValue(s, 1, n) + (CL === 1 ? Math.random() * 3 : 0) - (s.mode === 2 && CL === 2 ? n * .35 : 0); if (v > bv) { bv = v; best = n; } }
  return best;
}

defGame('sugo', 'board', {
  name: 'おもちすごろく',
  desc: 'さいころを振って進む、すごろくレース。止まったマスで大さわぎ。',
  hint: '<kbd>Space</kbd> さいころを振る（2個のときは <kbd>1</kbd><kbd>2</kbd>、カードは <kbd>1</kbd>〜<kbd>6</kbd> で選ぶ）',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#fff7e6"/><path d="M20 90 H200 Q220 90 220 70 V50 Q220 30 200 30 H40" fill="none" stroke="#e8d5c0" stroke-width="26" stroke-linecap="round"/>${[30, 70, 110, 150, 190].map((x, i) => `<rect x="${x - 14}" y="76" width="28" height="28" rx="7" fill="${['#fffdfa', '#d6f5e3', '#ffd9df', '#fff0a8', '#e6dcff'][i]}" stroke="#3b2350" stroke-width="2.5"/>`).join('')}${placed(face(0, true), 52, 36, 40)}${placed(face(1), 146, 6, 36)}<g transform="translate(176 40) rotate(12)">${sgDice(5).replace('class="sg-die "', 'width="40" height="40"')}</g></svg>`,
  modes: [
    { name: 'ふつう', desc: 'さいころ1個。運まかせで、マスのできごとを楽しむ。' },
    { name: 'さいころ2個', desc: '2個振って、使うほうを自分で選ぶ。止まるマスを狙える。' },
    { name: 'カード作戦', desc: 'さいころの代わりに1〜6のカード。使い切るまで同じ数は出せない。' },
  ],
  opts: [{ k: 'len', label: 'ゴールまで', vals: [20, 30, 40, 50], def: 1, fmt: v => `${v}マス`, note: 'マスのできごとは、毎回ちがう並びになります' }],
  rules: `<p>先にゴールに着いた人の勝ち（ぴったりでなくてOK）。あいてと同じマスに止まると、あいてを2マス押し戻せます。</p><ul><li><b>2すすむ／3もどる</b>：そのまま動く</li><li><b>1回休み</b>：次の番がとばされる</li><li><b>もう1回</b>：続けてもう一度</li><li><b>いれかわり</b>：あいてと場所を交換</li></ul>`,
  solo: 'CPU のいちごと対戦します。「ふつう」以上は、止まるマスを考えて選びます。',
  begin(s) {
    const len = [20, 30, 40, 50][s.opt.len];
    s.first = s.gid > 1 ? 1 - (s.first || 0) : 0;
    Object.assign(s, { len, t: sgBoard(len), pos: [0, 0], rest: [0, 0], turn: s.first, ph: 'roll', dice: s.mode === 1 ? [0, 0] : [0], log: [], step: 0, cards: [[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]] });
    ev(s, 'start');
  },
  act(s, p, a) {
    if (s.st !== 'play' || s.turn !== p) return false;
    if (a.k === 'roll' && s.ph === 'roll' && s.mode !== 2) {
      if (s.mode === 0) { s.dice = [1 + rnd(6)]; sgMove(s, p, s.dice[0]); }
      else { s.dice = [1 + rnd(6), 1 + rnd(6)]; s.ph = 'pick'; ev(s, 'drop'); }
      return true;
    }
    if (a.k === 'use' && s.ph === 'pick' && (a.v === 0 || a.v === 1)) { const n = s.dice[a.v]; s.dice = [n]; sgMove(s, p, n); return true; }
    if (a.k === 'card' && s.ph === 'roll' && s.mode === 2 && s.cards[p].includes(a.v)) {
      s.cards[p] = s.cards[p].filter(x => x !== a.v);
      if (!s.cards[p].length) s.cards[p] = [1, 2, 3, 4, 5, 6];
      s.dice = [a.v]; sgMove(s, p, a.v); return true;
    }
    return false;
  },
  cpu(s) {
    if (s.turn !== 1 || s.st !== 'play') return;
    if (s.ph === 'roll' && cpuReady('sg' + s.gid + '-' + s.step + 'r', 900)) {
      if (s.mode === 2) hostAct(1, { k: 'card', v: sgCpuPick(s, s.cards[1]) }); else hostAct(1, { k: 'roll' });
    }
    if (s.ph === 'pick' && cpuReady('sg' + s.gid + '-' + s.step + 'p', 1000)) {
      const n = sgCpuPick(s, s.dice); hostAct(1, { k: 'use', v: s.dice[0] === n ? 0 : 1 });
    }
  },
  build() { $('#stage').innerHTML = '<div class="sg"><div id="sg-b" class="sg-b"></div><div class="sg-side"><div id="sg-turn" class="turn"></div><div id="sg-ctl" class="sg-ctl"></div><ol id="sg-log" class="sg-log"></ol></div></div>'; },
  click(e) {
    const s = S; if (s.turn !== me()) return;
    if (e.target.closest('[data-roll]')) act({ k: 'roll' });
    const u = e.target.closest('[data-use]'); if (u) act({ k: 'use', v: +u.dataset.use });
    const c = e.target.closest('[data-card]'); if (c) act({ k: 'card', v: +c.dataset.card });
  },
  render() {
    const s = S, m = me(), cols = s.len <= 20 ? 7 : s.len <= 30 ? 8 : 10, rows = Math.ceil((s.len + 1) / cols);
    let h = '';
    for (let i = 0; i <= s.len; i++) {
      const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - (i % cols) : i % cols, T = SG_T[s.t[i]];
      const lab = i === 0 ? 'スタート' : i === s.len ? 'ゴール' : T.n;
      const who = [0, 1].filter(p => s.pos[p] === i);
      h += `<div class="sg-c${i === 0 ? ' st' : ''}${i === s.len ? ' gl' : ''}${s.t[i] ? ' ev' : ''}" style="grid-row:${rows - r};grid-column:${c + 1};background:${i === s.len ? '#ffd84d' : i === 0 ? '#c8ecff' : T.c}"><i>${i || ''}</i>${T.y && i && i < s.len ? `<em>${T.y}</em>` : ''}<span>${lab}</span>${who.map(p => `<b class="sg-tok p${p}${who.length > 1 ? ' two' : ''}">${face(p, s.win === p)}</b>`).join('')}</div>`;
    }
    const b = $('#sg-b'); b.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; b.style.gridTemplateRows = `repeat(${rows},minmax(0,1fr))`; b.innerHTML = h;
    const mine = s.turn === m && s.st === 'play';
    let t = s.st === 'over' ? 'ゴール！' : mine ? 'あなたの番です' : `${chip(s.turn)} の番です`;
    if (s.rest[0] || s.rest[1]) t += `<br><small class="sub">${[0, 1].filter(p => s.rest[p]).map(p => youOr(p)).join('・')} は次の番が休み</small>`;
    $('#sg-turn').innerHTML = t;
    let ctl = `<div class="sg-dice">${s.dice.map((d, i) => d ? sgDice(d, s.ph === 'pick' ? 'pk' : 'rolled') : `<span class="sg-q">?</span>`).join('')}</div>`;
    if (mine && s.ph === 'roll' && s.mode !== 2) ctl += `<button type="button" class="b-lemon big-b" data-roll="1"><kbd>Space</kbd>さいころを振る</button>`;
    if (mine && s.ph === 'pick') ctl = `<p class="sub">どちらを使う？</p><div class="sg-dice">${s.dice.map((d, i) => `<button type="button" class="sg-pick" data-use="${i}"><kbd>${i + 1}</kbd>${sgDice(d)}<small>${Math.min(s.len, s.pos[m] + d)}マス目へ</small></button>`).join('')}</div>`;
    if (s.mode === 2) ctl += [m, 1 - m].map(p => `<div class="sg-cards"><span>${youOr(p)}のカード</span>${[1, 2, 3, 4, 5, 6].map(n => {
      const has = s.cards[p].includes(n);
      return p === m && mine && s.ph === 'roll' && has ? `<button type="button" class="sg-card on" data-card="${n}">${n}</button>` : `<span class="sg-card${has ? '' : ' used'}">${n}</span>`;
    }).join('')}</div>`).join('');
    $('#sg-ctl').innerHTML = ctl;
    const L = ['が {n} すすんだ', 'は「2すすむ」！', 'は「3もどる」…', 'は「1回休み」…', 'は「もう1回」！', 'が「いれかわり」！ 場所を交換', 'があいてを2マス押し戻した！', 'は休みなので、とばし'];
    $('#sg-log').innerHTML = s.log.map(([p, k, n]) => `<li>${chip(p)} ${L[k].replace('{n}', n)}</li>`).join('');
  },
  result(s) { return `${youOr(0)} ${s.pos[0]}マス　${youOr(1)} ${s.pos[1]}マス`; },
  key(e) {
    const s = S; if (s.turn !== me() || s.st !== 'play') return;
    if ((e.key === ' ' || e.key === 'Enter') && s.ph === 'roll' && s.mode !== 2) { e.preventDefault(); act({ k: 'roll' }); }
    else if (s.ph === 'pick' && (e.key === '1' || e.key === '2' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) act({ k: 'use', v: e.key === '2' || e.key === 'ArrowRight' ? 1 : 0 });
    else if (s.mode === 2 && s.ph === 'roll' && /^[1-6]$/.test(e.key)) act({ k: 'card', v: +e.key });
  },
});

addCss(`
.sg{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(250px,1fr);gap:20px;align-items:start}
@media(max-width:860px){.sg{grid-template-columns:minmax(0,1fr)}}
.sg-b{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px;padding:12px;border:3px solid var(--line);border-radius:26px;box-shadow:0 8px 0 var(--line);
  background:repeating-linear-gradient(0deg,transparent 0 22px,rgba(232,213,192,.35) 22px 23px),#fff7e6}
.sg-c{aspect-ratio:1;border:2.5px solid #3b2350;border-radius:12px;position:relative;display:flex;align-items:flex-end;justify-content:center;padding:2px;min-width:0}
.sg-c i{position:absolute;left:4px;top:1px;font:10px var(--pop);font-style:normal;color:#a08a70}
.sg-c em{position:absolute;top:22%;left:0;right:0;text-align:center;font:clamp(14px,2vw,24px)/1 var(--pop);font-style:normal;color:#3b2350;opacity:.75}
.sg-c span{font-size:clamp(9px,1vw,12px);font-weight:700;line-height:1.1;text-align:center;word-break:keep-all}
.sg-c.st span,.sg-c.gl span{font:clamp(9px,1.1vw,13px) var(--pop)}
.sg-tok{position:absolute;left:50%;top:42%;width:78%;transform:translate(-50%,-50%);transition:all .3s;z-index:2;filter:drop-shadow(0 2px 0 rgba(59,35,80,.4))}
.sg-tok svg{width:100%;height:auto;display:block}
.sg-tok.two.p0{left:32%;width:62%}.sg-tok.two.p1{left:68%;width:62%}
.sg-side{display:grid;gap:12px}
.sg-ctl{background:var(--card);border:3px solid var(--line);border-radius:26px;box-shadow:0 7px 0 var(--line);padding:16px;display:grid;gap:12px;justify-items:center}
.sg-dice{display:flex;gap:12px;justify-content:center}
.sg-die{width:74px;height:74px}
.sg-die.rolled{animation:sgroll .5s cubic-bezier(.3,1.5,.6,1)}
@keyframes sgroll{0%{transform:rotate(-200deg) scale(.4)}100%{transform:none}}
.sg-q{width:74px;height:74px;border:4px dashed var(--line);border-radius:20px;display:grid;place-items:center;font:30px var(--pop);color:var(--mute)}
.sg-pick{flex-direction:column;padding:8px 12px;gap:4px;border-radius:22px}
.sg-pick small{font-size:12px;color:var(--mute)}
.big-b{font-size:18px;padding:10px 20px 10px 10px}
.sg-cards{display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:center;font-weight:700;font-size:13px}
.sg-cards>span:first-child{width:100%;text-align:center;color:var(--mute)}
.sg-card{width:38px;height:52px;border:2.5px solid #3b2350;border-radius:9px;display:grid;place-items:center;font:20px var(--pop);background:#fffdfa;padding:0;justify-content:center;box-shadow:0 3px 0 #3b2350}
.sg-card.on{background:var(--lemon);cursor:pointer}
.sg-card.used{opacity:.25}
.sg-log{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-weight:700;font-size:14px}
.sg-log li{background:var(--card);border:2px solid var(--line);border-radius:14px;padding:4px 10px}
.sg-log li:not(:first-child){opacity:.6}
`);
