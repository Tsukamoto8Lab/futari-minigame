/* =====================================================
   49. おもち入札（得点カードのせり）
   - 真ん中に得点カードがめくられる。2人は手札から同時に1枚（または2枚）出す
   - 大きいほう（合計）が得点カードをもらう。同じならカードは次に持ち越し
   - 手札の数と、同時に出す枚数は設定で変えられる
   ===================================================== */
let bdSel = [], bdCur = 0, bdRound = -1;
const bdSum = a => a.reduce((x, y) => x + y, 0);

function bdDeal(s) {
  s.round++;
  const k = Math.min(s.per, s.hand[0].length, s.prizes.length);
  if (k <= 0 || !s.hand[0].length) { bdEnd(s); return; }
  s.cur = s.prizes.splice(0, Math.min(k, s.prizes.length)); s.k = Math.min(k, s.hand[0].length);
  s.ready = [0, 0]; s.play = [[], []]; s.ph = 'choose';
}
function bdEnd(s) {
  s.st = 'over'; s.win = s.pts[0] === s.pts[1] ? 'draw' : s.pts[0] > s.pts[1] ? 0 : 1;
  if (s.win !== 'draw') s.sc[s.win]++;
  ev(s, 'win');
}
/* CPU の出し方 */
function bdCpu(s) {
  const h = s.hand[1].slice().sort((a, b) => a - b), k = s.k, opp = s.hand[0].slice().sort((a, b) => a - b);
  const val = bdSum(s.cur) + bdSum(s.pot);
  if (CL === 0) return shuffle(h.slice()).slice(0, k);
  /* 残りの得点カードの中で、今のカードが何番目に大きいかに合わせて、手札の同じ順位のカードを出す */
  const all = [...s.prizes, ...s.cur].sort((a, b) => a - b);
  const rank = all.length > 1 ? all.indexOf(Math.max(...s.cur)) / (all.length - 1) : 1;
  const reverse = s.mode === 1; // さかさま：小さいほうが勝つ
  let idx = Math.round((reverse ? 1 - rank : rank) * (h.length - 1));
  if (CL === 1) idx = clamp(idx + rnd(3) - 1, 0, h.length - 1);
  let pick = [h[idx]];
  if (CL === 2 && k === 1) {
    /* つよい：あいての手札で勝てるか考える */
    if (!reverse) {
      const oMax = opp[opp.length - 1];
      if (val >= all[all.length - 1] && h[h.length - 1] > oMax) pick = [h.find(c => c > oMax)];
      else if (val <= all[Math.floor(all.length / 3)]) pick = [h[0]];
    } else {
      const oMin = opp[0];
      if (val >= all[all.length - 1] && h[0] < oMin) pick = [h.slice().reverse().find(c => c < oMin)];
      else if (val <= all[Math.floor(all.length / 3)]) pick = [h[h.length - 1]];
    }
  }
  if (k === 2) {
    const rest = h.filter(c => c !== pick[0]);
    const j = clamp(Math.round((reverse ? 1 - rank : rank) * (rest.length - 1)) + (CL === 1 ? rnd(3) - 1 : 0), 0, rest.length - 1);
    pick.push(rest[j]);
  }
  return pick.slice(0, k);
}
const bdCard = (v, cls = '', extra = '') => `<div class="bd-card ${cls}"${extra}><b>${v}</b><i>${v}</i></div>`;

defGame('bid', 'mind', {
  name: 'おもち入札',
  desc: '手札を同時に出して、得点カードをせり落とす。手札の数も変えられる。',
  hint: '<kbd>←</kbd><kbd>→</kbd> でカードを選び <kbd>Space</kbd> でえらぶ、<kbd>Enter</kbd> で出す（クリックでもOK）',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#e5f4ec"/><rect x="96" y="18" width="48" height="66" rx="8" fill="#ffd84d" stroke="#3b2350" stroke-width="3.5"/><text x="120" y="62" text-anchor="middle" font-size="30" font-family="Mochiy Pop One,sans-serif" fill="#3b2350">8</text><rect x="22" y="48" width="40" height="56" rx="7" fill="#dcf3ff" stroke="#3b2350" stroke-width="3" transform="rotate(-10 42 76)"/><rect x="178" y="48" width="40" height="56" rx="7" fill="#ffe1ec" stroke="#3b2350" stroke-width="3" transform="rotate(10 198 76)"/>${placed(face(0), 30, 6, 34)}${placed(face(1), 176, 6, 34)}</svg>`,
  modes: [
    { name: 'ふつうのせり', desc: '大きいほう（合計）が、得点カードをもらう。' },
    { name: 'さかさませり', desc: '小さいほう（合計）が、得点カードをもらう。大きいカードの使い道がむずかしい。' },
    { name: 'かくし得点', desc: '得点カードは伏せたまま。出し終わってから数字が分かる。' },
  ],
  opts: [
    { k: 'hand', label: '手札の数', vals: [5, 6, 7, 8, 9, 10, 11, 12, 13], def: 5, fmt: v => `${v}枚（1〜${v}）` },
    { k: 'per', label: '同時に出す枚数', vals: [1, 2], def: 0, fmt: v => `${v}枚`, note: '2枚のときは、得点カードも2枚ずつめくり、出した2枚の合計で比べます' },
  ],
  rules: `<p>2人とも同じ手札（1〜手札の数）を持ちます。得点カードを見てから、手札を同時に出して比べ、勝ったほうが得点カードの数字ぶん点をもらいます。</p><p>同じ数のときは、得点カードは次の回に持ち越し（まとめてもらえる）。出したカードはもう使えません。合計点の多いほうの勝ち。</p>`,
  solo: 'CPU のいちごと対戦します。「つよい」は、あなたの残りの手札を見て出すカードを決めます。',
  begin(s) {
    const H = [5, 6, 7, 8, 9, 10, 11, 12, 13][s.opt.hand], per = [1, 2][s.opt.per];
    const cards = [...Array(H)].map((_, i) => i + 1);
    Object.assign(s, { H, per, hand: [cards.slice(), cards.slice()], prizes: shuffle(cards.slice()), pts: [0, 0], pot: [], round: 0, cur: [], k: 1, ready: [0, 0], play: [[], []], ph: 'choose', last: null });
    bdSel = []; bdCur = 0; bdDeal(s); ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k !== 'play' || s.ph !== 'choose' || s.ready[p] || !Array.isArray(a.v)) return false;
    const v = a.v.filter(x => Number.isInteger(x));
    if (v.length !== s.k || new Set(v).size !== v.length || !v.every(x => s.hand[p].includes(x))) return false;
    SEC[p] = v; s.ready[p] = 1;
    if (s.ready[0] && s.ready[1]) {
      s.play = [SEC[0], SEC[1]]; s.ph = 'show';
      s.hand = s.hand.map((h, q) => h.filter(x => !s.play[q].includes(x)));
      const t0 = bdSum(s.play[0]), t1 = bdSum(s.play[1]);
      let w = -1; if (t0 !== t1) w = (s.mode === 1 ? t0 < t1 : t0 > t1) ? 0 : 1;
      const gain = bdSum(s.cur) + bdSum(s.pot);
      if (w >= 0) { s.pts[w] += gain; s.pot = []; ev(s, 'ok'); } else { s.pot = [...s.pot, ...s.cur]; ev(s, 'drop'); }
      s.last = { w, gain };
      laterG(s, 2600, s2 => { if (!s2.hand[0].length) bdEnd(s2); else bdDeal(s2); });
    }
    return true;
  },
  cpu(s) {
    if (s.ph !== 'choose' || s.ready[1]) return;
    if (cpuReady('bid' + s.gid + '-' + s.round, 700 + rnd(900))) hostAct(1, { k: 'play', v: bdCpu(s) });
  },
  build() { $('#stage').innerHTML = '<div class="bd"><div id="bd-opp" class="bd-hand opp"></div><div id="bd-mid" class="bd-mid"></div><div id="bd-msg" class="turn"></div><div id="bd-me" class="bd-hand me"></div></div>'; },
  click(e) {
    const c = e.target.closest('[data-c]'); if (c) { bdToggle(+c.dataset.c); return; }
    if (e.target.closest('[data-go]')) bdSubmit();
  },
  render() {
    const s = S, m = me(), o = 1 - m;
    if (s.round !== bdRound) { bdRound = s.round; bdSel = []; bdCur = 0; }
    const myHand = s.hand[m];
    if (bdCur >= myHand.length) bdCur = Math.max(0, myHand.length - 1);
    const showing = s.ph === 'show' || s.st === 'over';
    const hidden = s.mode === 2 && !showing;
    $('#bd-opp').innerHTML = `<div class="bd-who">${chip(o)} の手札　<b>${s.pts[o]}点</b></div><div class="bd-row">${[...Array(s.H)].map((_, i) => bdCard(i + 1, `mini${s.hand[o].includes(i + 1) ? '' : ' used'}`)).join('')}</div>`;
    const prize = s.cur.map(v => hidden ? `<div class="bd-card prize back"><b>?</b></div>` : bdCard(v, 'prize')).join('');
    const pot = s.pot.length ? `<div class="bd-pot">持ち越し ${hidden ? s.pot.length + '枚' : '+' + bdSum(s.pot) + '点'}</div>` : '';
    const played = q => `<div class="bd-pl">${showing && s.play[q].length ? s.play[q].map(v => bdCard(v, `c${q + 1} flipin`)).join('') + (s.k > 1 ? `<em>計${bdSum(s.play[q])}</em>` : '')
      : [...Array(s.k)].map(() => s.ready[q] ? '<div class="bd-card back"><b>✓</b></div>' : '<div class="bd-card empty"></div>').join('')}</div>`;
    $('#bd-mid').innerHTML = `<div class="bd-slot">${played(o)}<span>${youOr(o)}</span></div><div class="bd-prize"><small>得点カード</small><div class="bd-row">${prize}</div>${pot}<small>のこり ${s.prizes.length}枚</small></div><div class="bd-slot">${played(m)}<span>あなた</span></div>`;
    let msg;
    if (s.st === 'over') msg = '決着！';
    else if (s.ph === 'show' && s.last) msg = s.last.w < 0 ? `同じ${s.k > 1 ? '合計' : '数'}！ 得点カードは次に持ち越し` : `${s.last.w === m ? 'あなた' : chip(s.last.w)} が ${s.last.gain}点 もらった！`;
    else if (s.ready[m]) msg = 'あいてを待っています…';
    else msg = `${s.k === 2 ? '2枚えらんで' : '1枚えらんで'}出してください${s.mode === 1 ? '（小さいほうが勝ち）' : ''}${s.ready[o] ? `　${chip(o)} はもう出しました` : ''}`;
    $('#bd-msg').innerHTML = msg;
    const can = s.ph === 'choose' && !s.ready[m];
    $('#bd-me').innerHTML = `<div class="bd-row">${myHand.map((v, i) => bdCard(v, `c${m + 1}${bdSel.includes(v) ? ' sel' : ''}${can && i === bdCur ? ' cur' : ''}`, ` data-c="${v}"`)).join('')}</div>
      <div class="bd-foot"><span class="bd-who">あなたの手札　<b>${s.pts[m]}点</b></span>${can ? `<button type="button" class="b-lemon" data-go="1"${bdSel.length === s.k ? '' : ' disabled'}><kbd>Enter</kbd>出す（${bdSel.length}/${s.k}）</button>` : ''}</div>`;
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}点　${youOr(1)} ${s.pts[1]}点`; },
  key(e) {
    const s = S, h = s.hand[me()]; if (s.ph !== 'choose' || s.ready[me()]) return;
    if (e.key === 'ArrowLeft') bdCur = Math.max(0, bdCur - 1);
    else if (e.key === 'ArrowRight') bdCur = Math.min(h.length - 1, bdCur + 1);
    else if (e.key === ' ') { e.preventDefault(); return bdToggle(h[bdCur]); }
    else if (e.key === 'Enter') { if (s.k === 1 && !bdSel.length) bdSel = [h[bdCur]]; return bdSubmit(); }
    else return;
    render();
  },
});
function bdToggle(v) {
  const s = S; if (s.ph !== 'choose' || s.ready[me()]) return;
  if (bdSel.includes(v)) bdSel = bdSel.filter(x => x !== v);
  else { bdSel.push(v); if (bdSel.length > s.k) bdSel.shift(); }
  const i = s.hand[me()].indexOf(v); if (i >= 0) bdCur = i;
  render();
}
function bdSubmit() { const s = S; if (bdSel.length !== s.k || s.ready[me()]) return; act({ k: 'play', v: bdSel.slice() }); }

addCss(`
.bd{background:radial-gradient(ellipse at center,#7fc8a0,#5aa57d);border:3px solid var(--line);border-radius:30px;box-shadow:0 8px 0 var(--line);padding:16px 18px 20px;color:#3b2350}
.bd .turn{background:#fffdfa;border-radius:99px;padding:6px 16px;width:fit-content;margin:10px auto}
.bd-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.bd-who{font-weight:700;color:#fffdfa;text-shadow:0 2px 0 #3b2350;display:flex;align-items:center;gap:6px;justify-content:center;margin-bottom:6px}
.bd-who b{font:22px var(--pop)}
.bd-card{width:62px;height:88px;border-radius:12px;border:3px solid #3b2350;background:#fffdfa;position:relative;display:grid;place-items:center;box-shadow:0 4px 0 #3b2350;flex:none;transition:transform .15s}
.bd-card b{font:30px var(--pop)}
.bd-card i{position:absolute;left:6px;top:2px;font:12px var(--pop);font-style:normal}
.bd-card.c1{background:#dcf3ff}.bd-card.c2{background:#ffe1ec}
.bd-card.mini{width:30px;height:42px;border-width:2px;box-shadow:0 2px 0 #3b2350;border-radius:7px}
.bd-card.mini b{font-size:14px}.bd-card.mini i{display:none}
.bd-card.used{opacity:.25}
.bd-card.prize{width:84px;height:118px;background:#ffd84d}
.bd-card.prize b{font-size:44px}
.bd-card.back{background:repeating-linear-gradient(45deg,#c9b5f5 0 8px,#b39ce8 8px 16px)}
.bd-card.back b{color:#fffdfa;text-shadow:0 2px 0 #3b2350}
.bd-card.prize.back{width:84px;height:118px}
.bd-card.empty{background:rgba(255,255,255,.25);border-style:dashed;box-shadow:none}
.bd-card.flipin{animation:rvflip .5s ease-in-out}
.bd-me .bd-card,.bd-hand.me .bd-card{cursor:pointer}
.bd-hand.me .bd-card:hover{transform:translateY(-6px)}
.bd-card.sel{transform:translateY(-16px)!important;outline:4px solid var(--lemon);outline-offset:2px}
.bd-card.cur{box-shadow:0 4px 0 #3b2350,0 0 0 4px var(--soda)}
.bd-mid{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:center;margin:14px 0}
.bd-slot{display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:700;color:#fffdfa;text-shadow:0 2px 0 #3b2350}
.bd-pl{display:flex;gap:6px;align-items:center}
.bd-pl em{font:18px var(--pop);font-style:normal;background:#fffdfa;color:#3b2350;text-shadow:none;border-radius:99px;padding:2px 10px}
.bd-prize{display:flex;flex-direction:column;align-items:center;gap:6px;background:rgba(255,255,255,.3);border-radius:22px;padding:10px 18px;font-weight:700}
.bd-pot{background:var(--ichigo);color:#fffdfa;border-radius:99px;padding:2px 12px;font:14px var(--pop)}
.bd-foot{display:flex;justify-content:center;align-items:center;gap:18px;margin-top:14px;flex-wrap:wrap}
.bd-foot .bd-who{margin:0}
.bd-foot button{font-size:16px;padding:8px 16px 8px 8px}
.bd-foot button:disabled{opacity:.5}
`);
