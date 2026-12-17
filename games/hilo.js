/* =====================================================
   57. ハイ＆ロー
   - めくられたカード（1〜13）の次のカードが、大きいか小さいかを当てる
   - つみあげ：当てるたびに得点がたまる。やめれば自分の点、外すと全部なくなる
   - 同時予想：2人が同時に予想して、当たれば1点
   - カウンティング：山札は1組だけ。出たカードを見て、自信の分だけ点をかける
   山札の並びはホストだけが持つ（ゲストから見えないように、状態には入れない）
   ===================================================== */
let hlDeck = [], hlBet = 1, hlRound = -1;
const HL_SUIT = ['♥', '♦', '♣', '♠'];
const HL_LEN = [[8, 12, 16], [8, 12, 16]];
function hlNewDeck() { hlDeck = shuffle([...Array(52)].map((_, i) => i)); }
function hlDraw(s) {
  if (!hlDeck.length) { if (s.mode === 2) return -1; hlNewDeck(); s.seen = Array(13).fill(0); }
  const c = hlDeck.pop(); s.seen[c % 13]++; return c;
}
const hlN = c => c % 13 + 1;
/* 次が大きい確率・小さい確率（山札の残りから） */
function hlProb(s) {
  const v = hlN(s.cur); let hi = 0, lo = 0, eq = 0;
  for (let n = 1; n <= 13; n++) { const left = 4 - s.seen[n - 1]; if (n > v) hi += left; else if (n < v) lo += left; else eq += left; }
  const t = hi + lo + eq || 1; return { hi: hi / t, lo: lo / t };
}
function hlCard(c, cls = '') {
  if (c < 0) return `<div class="hl-card back ${cls}"></div>`;
  const n = hlN(c), su = HL_SUIT[Math.floor(c / 13)], red = Math.floor(c / 13) < 2;
  return `<div class="hl-card ${red ? 'red' : 'blue'} ${cls}"><i>${n}<br>${su}</i><b>${n}</b><em>${su}</em><i class="r">${n}<br>${su}</i></div>`;
}
function hlEnd(s) {
  const [a, b] = s.bank; s.st = 'over'; s.win = a === b ? 'draw' : a > b ? 0 : 1;
  if (s.win !== 'draw') s.sc[s.win]++; ev(s, 'win');
}
function hlCpuGuess(s) {
  const p = hlProb(s), v = hlN(s.cur);
  if (CL === 0) return Math.random() < .5 ? 1 : -1;
  if (CL === 1) return v < 7 ? 1 : v > 7 ? -1 : (Math.random() < .5 ? 1 : -1);
  return p.hi >= p.lo ? 1 : -1;
}

defGame('hilo', 'mind', {
  name: 'ハイ＆ロー',
  desc: '次のカードは大きい？小さい？ 欲ばるか、ここでやめるか。',
  hint: '<kbd>↑</kbd> 大きい　<kbd>↓</kbd> 小さい　（つみあげ：<kbd>Enter</kbd> ここでやめる／カウンティング：<kbd>1</kbd>〜<kbd>3</kbd> かける点）',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#ffeef3"/><rect x="58" y="18" width="56" height="80" rx="10" fill="#fffdfa" stroke="#3b2350" stroke-width="3.5" transform="rotate(-8 86 58)"/><text x="80" y="70" font-size="32" font-family="Mochiy Pop One,sans-serif" fill="#ff6f9f" transform="rotate(-8 86 58)">7</text><rect x="126" y="18" width="56" height="80" rx="10" fill="#c9b5f5" stroke="#3b2350" stroke-width="3.5" transform="rotate(8 154 58)"/><text x="146" y="68" font-size="30" font-family="Mochiy Pop One,sans-serif" fill="#fffdfa" transform="rotate(8 154 58)">?</text><path d="M206 40 l12 -14 l12 14 M206 80 l12 14 l12 -14" stroke="#3b2350" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${placed(face(0, true), 6, 70, 40)}</svg>`,
  modes: [
    { name: 'つみあげ', desc: '交互に挑戦。当てるほど点がたまる。外すとその回の点は0。先に目標点に着いたら勝ち。' },
    { name: '同時予想', desc: '2人が同時に予想。当たれば1点、3連続で当てるとおまけ1点。' },
    { name: 'カウンティング', desc: '山札は1組だけ。出たカードを覚えて、自信の分だけ1〜3点かける。' },
  ],
  opts: [{ k: 'len', label: 'ゲームの長さ', vals: [0, 1, 2], def: 1, fmt: v => ['みじかい', 'ふつう', 'ながい'][v], note: 'つみあげは目標点が 8／12／16点、ほかのモードは予想する回数が 8／12／16回になります' }],
  rules: `<p>カードは1〜13。今のカードより、次のカードが大きいか小さいかを当てます。同じ数が出たら、当たりでも外れでもありません。</p><p>「つみあげ」は、当てるたびに続けるかやめるかを選べます。やめるとたまった点が自分のものに。外すとその回の点はなくなり、あいての番になります。</p>`,
  solo: 'CPU のいちごと対戦します。「つよい」は山札に残っているカードから確率を計算します。',
  begin(s) {
    hlNewDeck();
    const v = s.opt.len;
    s.first = s.gid > 1 ? 1 - (s.first || 0) : 0;
    Object.assign(s, { seen: Array(13).fill(0), bank: [0, 0], pile: 0, turn: s.first, ph: 'guess', round: 1, rounds: HL_LEN[1][v], target: HL_LEN[0][v], hist: [], last: null, ready: [0, 0], res: null, streak: [0, 0], step: 0 });
    s.cur = hlDraw(s); hlBet = 1; ev(s, 'start');
  },
  act(s, p, a) {
    if (s.st !== 'play') return false;
    if (s.mode === 0) {
      if (s.turn !== p) return false;
      if (a.k === 'stop' && s.ph === 'decide') {
        s.bank[p] += s.pile; s.last = { k: 'stop', p, n: s.pile }; s.pile = 0; s.step++; ev(s, 'ok');
        if (s.bank[p] >= s.target) { hlEnd(s); return true; }
        s.turn = 1 - p; s.ph = 'guess'; return true;
      }
      if (a.k === 'g' && (s.ph === 'guess' || s.ph === 'decide') && (a.v === 1 || a.v === -1)) {
        const prev = s.cur, nx = hlDraw(s), d = Math.sign(hlN(nx) - hlN(prev));
        s.hist = [prev, ...s.hist].slice(0, 10); s.cur = nx; s.step++;
        if (d === 0) { s.last = { k: 'tie', p }; s.ph = 'decide'; if (!s.pile) s.ph = 'guess'; ev(s, 'drop'); return true; }
        if (d === a.v) {
          s.pile++; s.last = { k: 'hit', p, v: a.v }; ev(s, 'ok');
          if (s.bank[p] + s.pile >= s.target) { s.bank[p] += s.pile; s.pile = 0; hlEnd(s); return true; }
          s.ph = 'decide'; return true;
        }
        s.last = { k: 'miss', p, n: s.pile, v: a.v }; s.pile = 0; s.ph = 'bust'; ev(s, 'bad');
        laterG(s, 1500, s2 => { s2.turn = 1 - p; s2.ph = 'guess'; s2.step++; });
        return true;
      }
      return false;
    }
    /* 同時予想・カウンティング */
    if (a.k !== 'g' || s.ph !== 'guess' || s.ready[p] || (a.v !== 1 && a.v !== -1)) return false;
    const bet = s.mode === 2 ? clamp(Math.round(a.b) || 1, 1, 3) : 1;
    SEC[p] = [a.v, bet]; s.ready[p] = 1;
    if (s.ready[0] && s.ready[1]) {
      const prev = s.cur, nx = hlDraw(s), d = Math.sign(hlN(nx) - hlN(prev));
      s.hist = [prev, ...s.hist].slice(0, 10); s.cur = nx;
      s.res = [0, 1].map(q => {
        const [g, b] = SEC[q];
        if (d === 0) return [g, b, 0];
        if (g === d) { s.streak[q]++; let pt = s.mode === 2 ? b : 1; if (s.mode === 1 && s.streak[q] % 3 === 0) pt++; s.bank[q] += pt; return [g, b, pt]; }
        s.streak[q] = 0; const pt = s.mode === 2 ? -b : 0; s.bank[q] += pt; return [g, b, pt];
      });
      s.ph = 'reveal'; ev(s, d === 0 ? 'drop' : 'ok');
      laterG(s, 2200, s2 => {
        if (s2.round >= s2.rounds || (s2.mode === 2 && !hlDeck.length)) { hlEnd(s2); return; }
        s2.round++; s2.ready = [0, 0]; s2.res = null; s2.ph = 'guess';
      });
    }
    return true;
  },
  cpu(s) {
    if (s.mode === 0) {
      if (s.turn !== 1) return;
      const key = 'hl' + s.gid + '-' + s.step;
      if (s.ph === 'guess' && cpuReady(key + 'g', lv([900, 800, 700]))) hostAct(1, { k: 'g', v: hlCpuGuess(s) });
      if (s.ph === 'decide' && cpuReady(key + 'd', 900)) {
        const p = hlProb(s), best = Math.max(p.hi, p.lo), pile = s.pile;
        let stop;
        if (CL === 0) stop = Math.random() < .35;
        else if (CL === 1) stop = pile >= 3 || best < .6;
        else stop = best * (pile + 1) < pile + .15 || s.bank[1] + pile >= s.target || (pile >= 2 && s.bank[0] >= s.target - 2 ? false : pile >= 5);
        if (s.pile === 0) stop = false;
        hostAct(1, stop ? { k: 'stop' } : { k: 'g', v: hlCpuGuess(s) });
      }
      return;
    }
    if (s.ph === 'guess' && !s.ready[1] && cpuReady('hl' + s.gid + '-' + s.round, 700 + rnd(900))) {
      const p = hlProb(s), best = Math.max(p.hi, p.lo);
      const b = CL === 0 ? 1 + rnd(3) : CL === 1 ? (best > .7 ? 2 : 1) : best > .82 ? 3 : best > .66 ? 2 : 1;
      hostAct(1, { k: 'g', v: hlCpuGuess(s), b });
    }
  },
  build() { $('#stage').innerHTML = '<div class="hl"><div id="hl-score" class="hl-score"></div><div class="hl-table"><div id="hl-hist" class="hl-hist"></div><div id="hl-main" class="hl-main"></div></div><div id="hl-msg" class="turn"></div><div id="hl-ctl" class="hl-ctl"></div><div id="hl-count" class="hl-count"></div></div>'; },
  click(e) {
    const b = e.target.closest('[data-g]'); if (b) return hlGuess(+b.dataset.g);
    if (e.target.closest('[data-stop]')) act({ k: 'stop' });
    const bt = e.target.closest('[data-bet]'); if (bt) { hlBet = +bt.dataset.bet; render(); }
  },
  render() {
    const s = S, m = me(), o = 1 - m;
    if (s.round !== hlRound) { hlRound = s.round; hlBet = 1; }
    const goal = s.mode === 0 ? `目標 ${s.target}点` : `${s.round} / ${s.rounds} 回目`;
    $('#hl-score').innerHTML = [m, o].map(p => `<div class="hl-p p${p}${s.mode === 0 && s.turn === p && s.st === 'play' ? ' now' : ''}">${face(p, s.win === p)}<span>${youOr(p)}</span><b>${s.bank[p]}</b><small>点</small>${s.mode === 0 && s.turn === p && s.pile ? `<em>+${s.pile} 挑戦中</em>` : ''}${s.mode === 1 && s.streak[p] ? `<em>${s.streak[p]}連続</em>` : ''}</div>`).join(`<div class="hl-goal">${goal}</div>`);
    $('#hl-hist').innerHTML = `<small>これまで</small>${s.hist.slice(0, 6).map(c => hlCard(c, 'mini')).join('')}`;
    const mk = s.gid + '-' + s.cur + '-' + s.hist.length + '-' + s.seen.join('');
    const mn = $('#hl-main'); if (mn.dataset.rk !== mk) { mn.dataset.rk = mk; mn.innerHTML = hlCard(s.cur, 'big flipin') + (s.mode === 2 ? `<small class="sub">山札のこり ${52 - s.seen.reduce((x, y) => x + y, 0)}枚</small>` : ''); }
    let msg = '', ctl = '';
    const L = s.last;
    if (s.st === 'over') msg = '決着！';
    else if (s.mode === 0) {
      const mine = s.turn === m, who = mine ? 'あなた' : NAMES[s.turn];
      if (s.ph === 'bust') msg = `はずれ…！ ${who}の${L.n}点はなくなりました`;
      else if (L && L.k === 'hit' && s.ph === 'decide') msg = `当たり！ ${who}は今 ${s.pile}点 ためています`;
      else if (L && L.k === 'tie') msg = '同じ数！ セーフ。もう一度予想';
      else if (L && L.k === 'stop' && s.ph === 'guess') msg = `${L.p === m ? 'あなた' : NAMES[L.p]}は ${L.n}点 もらってやめました。${mine ? 'あなた' : chip(s.turn)} の番`;
      else msg = mine ? 'あなたの番。次は大きい？小さい？' : `${chip(s.turn)} の番です`;
      if (mine && (s.ph === 'guess' || s.ph === 'decide')) ctl = hlBtns() + (s.ph === 'decide' && s.pile ? `<button type="button" class="hl-stop" data-stop="1"><kbd>Enter</kbd>ここでやめて ${s.pile}点 もらう</button>` : '');
    } else {
      if (s.ph === 'reveal' && s.res) msg = [m, o].map(p => { const [g, b, pt] = s.res[p]; return `${youOr(p)}：${g > 0 ? '大きい' : '小さい'}${s.mode === 2 ? `（${b}点）` : ''} → <b class="${pt > 0 ? 'ok' : pt < 0 ? 'ng' : ''}">${pt > 0 ? '+' + pt : pt < 0 ? pt : '±0'}</b>`; }).join('　');
      else msg = s.ready[m] ? 'あいての予想を待っています…' : `次は大きい？小さい？${s.ready[o] ? `（${chip(o)} は予想ずみ）` : ''}`;
      if (s.ph === 'guess' && !s.ready[m]) ctl = (s.mode === 2 ? `<div class="hl-bets"><span>かける点</span>${[1, 2, 3].map(b => `<button type="button" data-bet="${b}" class="${hlBet === b ? 'on' : ''}"><kbd>${b}</kbd>${b}点</button>`).join('')}</div>` : '') + hlBtns();
    }
    $('#hl-msg').innerHTML = msg;
    const c = $('#hl-ctl'); if (c.dataset.rh !== ctl) { c.dataset.rh = ctl; c.innerHTML = ctl; }
    $('#hl-count').innerHTML = s.mode === 2 ? `<small>まだ出ていない枚数</small>${[...Array(13)].map((_, i) => `<span class="${4 - s.seen[i] ? '' : 'z'}"><b>${i + 1}</b>${'●'.repeat(4 - s.seen[i])}${'○'.repeat(s.seen[i])}</span>`).join('')}` : '';
  },
  result(s) { return `${youOr(0)} ${s.bank[0]}点　${youOr(1)} ${s.bank[1]}点`; },
  key(e) {
    const s = S;
    if (e.key === 'ArrowUp') { e.preventDefault(); hlGuess(1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hlGuess(-1); }
    else if (e.key === 'Enter' && s.mode === 0 && s.ph === 'decide' && s.turn === me()) act({ k: 'stop' });
    else if (s.mode === 2 && /^[1-3]$/.test(e.key)) { hlBet = +e.key; render(); }
  },
});
const hlBtns = () => `<button type="button" class="hl-b up" data-g="1"><span>▲</span>大きい<kbd>↑</kbd></button><button type="button" class="hl-b dn" data-g="-1"><span>▼</span>小さい<kbd>↓</kbd></button>`;
function hlGuess(v) {
  const s = S; if (s.st !== 'play') return;
  if (s.mode === 0) { if (s.turn === me() && (s.ph === 'guess' || s.ph === 'decide')) act({ k: 'g', v }); return; }
  if (s.ph === 'guess' && !s.ready[me()]) act({ k: 'g', v, b: hlBet });
}

addCss(`
.hl{max-width:760px;margin:auto}
.hl-score{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.hl-p{display:flex;align-items:center;gap:6px;background:var(--card);border:3px solid var(--line);border-radius:99px;padding:4px 16px 4px 6px;font-weight:700;box-shadow:0 4px 0 var(--line);position:relative}
.hl-p svg{width:40px;height:36px}
.hl-p b{font:26px var(--pop)}
.hl-p em{position:absolute;top:-14px;right:-6px;background:var(--ichigo);color:#fffdfa;font:12px var(--pop);font-style:normal;padding:2px 8px;border-radius:99px;animation:pop .3s}
.hl-p.now{background:var(--lemon)}
.hl-goal{font:15px var(--pop);color:var(--mute)}
.hl-table{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:16px;background:radial-gradient(ellipse at center,#ff9ec0,#f27aa6);border:3px solid var(--line);border-radius:30px;box-shadow:0 8px 0 var(--line);padding:22px 18px;min-height:220px}
.hl-hist{display:flex;flex-wrap:wrap;gap:4px;align-content:center;justify-content:flex-end}
.hl-hist small{width:100%;text-align:right;font-weight:700;color:#fffdfa}
.hl-main{display:flex;flex-direction:column;align-items:center;gap:8px}
.hl-main .sub{color:#fffdfa}
.hl-card{width:120px;height:170px;border:3.5px solid #3b2350;border-radius:16px;background:#fffdfa;position:relative;display:grid;place-items:center;box-shadow:0 6px 0 #3b2350;flex:none}
.hl-card b{font:64px/1 var(--pop)}
.hl-card em{position:absolute;bottom:28px;font-style:normal;font-size:22px}
.hl-card i{position:absolute;left:8px;top:6px;font:13px/1.05 var(--pop);font-style:normal;text-align:center}
.hl-card i.r{left:auto;top:auto;right:8px;bottom:6px;transform:rotate(180deg)}
.hl-card.red{color:#ff4f86}.hl-card.blue{color:#2c8fd6}
.hl-card.back{background:repeating-linear-gradient(45deg,#c9b5f5 0 10px,#b39ce8 10px 20px)}
.hl-card.mini{width:36px;height:50px;border-width:2px;border-radius:7px;box-shadow:0 2px 0 #3b2350}
.hl-card.mini b{font-size:18px}.hl-card.mini em,.hl-card.mini i{display:none}
.hl-card.flipin{animation:rvflip .45s ease-in-out}
.hl-ctl{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;min-height:70px}
.hl-b{font-size:20px;padding:12px 24px;border-radius:22px;gap:8px}
.hl-b span{font-size:18px}
.hl-b.up{background:var(--lemon)}.hl-b.dn{background:#c8ecff}
.hl-stop{font-size:16px;background:var(--ichigo-l);padding:10px 18px 10px 10px}
.hl-bets{display:flex;align-items:center;gap:8px;width:100%;justify-content:center;font-weight:700}
.hl-bets button{font-size:15px;padding:6px 12px 6px 6px;box-shadow:0 3px 0 var(--line)}
.hl-bets button.on{background:var(--lemon)}
#hl-msg b.ok{color:#22a35a}#hl-msg b.ng{color:#e8456f}
.hl-count{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:16px}
.hl-count small{width:100%;text-align:center;font-weight:700;color:var(--mute)}
.hl-count span{display:flex;flex-direction:column;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:12px;padding:2px 6px;font-size:9px;letter-spacing:-1px;color:var(--ichigo)}
.hl-count span b{font:15px var(--pop);color:var(--ink);letter-spacing:0}
.hl-count span.z{opacity:.35}
`);
