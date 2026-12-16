/* =====================================================
   35. おもちリバーシ（オセロと同じルール）
   - 真ん中に2つずつ斜めに置いて始める。先攻から交互に打つ
   - 相手のおもちを、自分のおもちで縦・横・斜めにはさむと、自分の色に変わる
   - はさめる場所がないときはパス。2人とも打てなくなったら、多いほうの勝ち
   ===================================================== */
const RV_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
let rvCur = -1, rvSeen = -1;

/* 置いたときに返るおもちの一覧（置けないときは空） */
function rvFlips(b, n, i, v) {
  if (b[i]) return [];
  const r0 = Math.floor(i / n), c0 = i % n, out = [];
  for (const [dr, dc] of RV_DIRS) {
    const line = []; let r = r0 + dr, c = c0 + dc;
    while (r >= 0 && r < n && c >= 0 && c < n && b[r * n + c] === 3 - v) { line.push(r * n + c); r += dr; c += dc; }
    if (line.length && r >= 0 && r < n && c >= 0 && c < n && b[r * n + c] === v) out.push(...line);
  }
  return out;
}
const rvMoves = (b, n, v) => { const m = []; for (let i = 0; i < n * n; i++) if (rvFlips(b, n, i, v).length) m.push(i); return m; };
const rvCount = (b, v) => b.filter(x => x === v).length;

/* 盤の場所ごとの価値（角は高く、角のとなりは低い） */
function rvWeights(n) {
  const w = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const er = r === 0 || r === n - 1, ec = c === 0 || c === n - 1;
    const nr = r === 1 || r === n - 2, nc = c === 1 || c === n - 2;
    let v = 1;
    if (er && ec) v = 100;
    else if ((er && nc) || (ec && nr)) v = -25;
    else if (nr && nc) v = -45;
    else if (er || ec) v = 12;
    else if (nr || nc) v = -3;
    w.push(v);
  }
  return w;
}
function rvPlay(b, n, i, v) { const nb = b.slice(); nb[i] = v; for (const f of rvFlips(b, n, i, v)) nb[f] = v; return nb; }
function rvEval(b, n, v, W) {
  let s = 0;
  for (let i = 0; i < b.length; i++) if (b[i] === v) s += W[i]; else if (b[i]) s -= W[i];
  s += 6 * (rvMoves(b, n, v).length - rvMoves(b, n, 3 - v).length);
  if (!b.includes(0)) s = (rvCount(b, v) - rvCount(b, 3 - v)) * 1000;
  return s;
}
function rvSearch(b, n, v, me2, depth, a, bt, W) {
  const ms = rvMoves(b, n, v);
  if (depth === 0 || (!ms.length && !rvMoves(b, n, 3 - v).length)) return rvEval(b, n, me2, W);
  if (!ms.length) return rvSearch(b, n, 3 - v, me2, depth - 1, a, bt, W);
  if (v === me2) {
    let best = -1e9;
    for (const i of ms) { best = Math.max(best, rvSearch(rvPlay(b, n, i, v), n, 3 - v, me2, depth - 1, a, bt, W)); a = Math.max(a, best); if (a >= bt) break; }
    return best;
  }
  let best = 1e9;
  for (const i of ms) { best = Math.min(best, rvSearch(rvPlay(b, n, i, v), n, 3 - v, me2, depth - 1, a, bt, W)); bt = Math.min(bt, best); if (a >= bt) break; }
  return best;
}
function rvCpuPick(s) {
  const n = s.n, v = 2, ms = rvMoves(s.b, n, v), W = rvWeights(n);
  if (!ms.length) return -1;
  if (CL === 0) {
    if (Math.random() < .5) return ms[rnd(ms.length)];
    return ms.sort((x, y) => rvFlips(s.b, n, y, v).length - rvFlips(s.b, n, x, v).length)[0];
  }
  if (CL === 1) {
    let best = ms[0], bs = -1e9;
    for (const i of ms) { const sc = W[i] + rvFlips(s.b, n, i, v).length * 2 + Math.random() * 8; if (sc > bs) { bs = sc; best = i; } }
    return best;
  }
  const empty = s.b.filter(x => !x).length, depth = empty <= 10 ? 8 : 4;
  let best = ms[0], bs = -1e9;
  for (const i of ms) { const sc = rvSearch(rvPlay(s.b, n, i, v), n, 1, v, depth - 1, -1e9, 1e9, W); if (sc > bs) { bs = sc; best = i; } }
  return best;
}
function rvAfter(s) {
  const n = s.n, nx = 1 - s.turn;
  if (rvMoves(s.b, n, nx + 1).length) { s.turn = nx; s.pass = -1; }
  else if (rvMoves(s.b, n, s.turn + 1).length) { s.pass = nx; ev(s, 'bad'); }
  else {
    const a = rvCount(s.b, 1), c = rvCount(s.b, 2);
    s.st = 'over'; s.win = a === c ? 'draw' : a > c ? 0 : 1;
    if (s.win !== 'draw') s.sc[s.win]++;
    ev(s, 'win'); return;
  }
  s.left = 10;
}

defGame('rev', 'board', {
  name: 'おもちリバーシ',
  desc: 'はさんで、ひっくり返して、自分の色を広げる。オセロと同じルール。',
  hint: 'クリックで置く。キーボードなら <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> で場所を選んで <kbd>Enter</kbd>',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#7fc8a0"/>${[...Array(5)].map((_, i) => `<line x1="${40 + i * 40}" y1="0" x2="${40 + i * 40}" y2="120" stroke="#5aa57d" stroke-width="3"/>`).join('')}<line x1="0" y1="40" x2="240" y2="40" stroke="#5aa57d" stroke-width="3"/><line x1="0" y1="80" x2="240" y2="80" stroke="#5aa57d" stroke-width="3"/>${placed(face(0), 82, 44, 36)}${placed(face(1), 122, 44, 36)}${placed(face(1), 82, 4, 36)}${placed(face(0, true), 122, 84, 36)}${placed(face(0), 162, 44, 36)}</svg>`,
  modes: [
    { name: 'ふつうの 8×8', desc: 'いちばん定番の広さ。角を取ると強い。' },
    { name: 'ミニ 6×6', desc: 'せまい盤で、すぐ決着。1戦が短い。' },
    { name: '持ち時間 10秒', desc: '8×8で、1手10秒以内に打つ。時間切れは、置ける場所のどこかに自動で置かれる。' },
  ],
  rules: `<p>はさんだ相手のおもちは、自分の色に変わります。はさめる場所がないときは自動でパス。2人とも打てなくなったら、多いほうの勝ちです。</p><p>先攻と後攻は1戦ごとに入れかわります。打てる場所には点が出ます。</p>`,
  solo: 'CPU のいちごと対戦します。「つよい」は数手先まで読みます。',
  begin(s) {
    const n = s.mode === 1 ? 6 : 8, b = Array(n * n).fill(0), h = n / 2;
    b[(h - 1) * n + h - 1] = 2; b[h * n + h] = 2; b[(h - 1) * n + h] = 1; b[h * n + h - 1] = 1;
    s.first = s.gid > 1 ? 1 - (s.first || 0) : 0;
    Object.assign(s, { n, b, turn: s.first, last: -1, flip: [], pass: -1, left: 10 });
    rvCur = -1; ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k !== 'put' || s.st !== 'play' || s.turn !== p || !Number.isInteger(a.i)) return false;
    const f = rvFlips(s.b, s.n, a.i, p + 1); if (!f.length) return false;
    s.b[a.i] = p + 1; f.forEach(i => { s.b[i] = p + 1; });
    s.last = a.i; s.flip = f; ev(s, 'drop');
    rvAfter(s); return true;
  },
  sec() {
    const s = S; if (s.mode !== 2) return;
    if (--s.left <= 0) {
      const ms = rvMoves(s.b, s.n, s.turn + 1);
      if (ms.length) hostAct(s.turn, { k: 'put', i: ms[rnd(ms.length)] });
      return;
    }
    push();
  },
  cpu(s) {
    if (s.turn !== 1) return;
    if (cpuReady('rev' + s.gid + '-' + s.b.join(''), lv([700, 800, 900]))) { const i = rvCpuPick(s); if (i >= 0) hostAct(1, { k: 'put', i }); }
  },
  build() { $('#stage').innerHTML = '<div class="rv"><div id="rv-top" class="turn"></div><div id="rv-b" class="rv-b"></div><div id="rv-cnt" class="rv-cnt"></div></div>'; },
  click(e) { const c = e.target.closest('[data-i]'); if (c && S.st === 'play' && S.turn === me()) act({ k: 'put', i: +c.dataset.i }); },
  render() {
    const s = S, m = me(), n = s.n, mine = s.turn === m && s.st === 'play';
    const legal = mine ? rvMoves(s.b, n, m + 1) : [];
    if (rvCur < 0 || rvCur >= n * n) rvCur = legal[0] ?? Math.floor(n * n / 2);
    const fresh = s.last !== rvSeen; rvSeen = s.last;
    const b = $('#rv-b'); b.style.setProperty('--n', n);
    b.innerHTML = s.b.map((v, i) => {
      const cls = ['rv-c']; if (legal.includes(i)) cls.push('ok'); if (mine && i === rvCur) cls.push('cur');
      const d = v ? `<div class="d d${v}${s.st === 'over' && s.win === v - 1 ? ' w' : ''}${fresh && i === s.last ? ' put' : ''}${fresh && s.flip.includes(i) ? ' fl' : ''}"></div>` : '';
      return `<div class="${cls.join(' ')}" data-i="${i}">${d}${i === s.last ? '<i class="lastdot"></i>' : ''}</div>`;
    }).join('');
    let t;
    if (s.st === 'over') t = '決着！';
    else if (s.pass >= 0) t = `${chip(s.pass)} は置ける場所がないのでパス。${s.turn === m ? 'もう一度あなたの番です' : chip(s.turn) + ' がもう一度打ちます'}`;
    else t = mine ? 'あなたの番です。点のある場所に置けます' : `${chip(s.turn)} が考え中…`;
    if (s.mode === 2 && s.st === 'play') t += `　<span class="pill">のこり ${s.left}秒</span>`;
    $('#rv-top').innerHTML = t;
    $('#rv-cnt').innerHTML = [0, 1].map(p => `<span class="rv-n${s.turn === p && s.st === 'play' ? ' now' : ''}">${face(p, s.win === p)}${youOr(p)}<b>${rvCount(s.b, p + 1)}</b></span>`).join('');
  },
  result(s) { return `${youOr(0)} ${rvCount(s.b, 1)}個　${youOr(1)} ${rvCount(s.b, 2)}個`; },
  key(e) {
    const s = S, n = s.n; if (s.turn !== me() || s.st !== 'play') return;
    const r = Math.floor(rvCur / n), c = rvCur % n;
    if (e.key === 'ArrowUp') rvCur = Math.max(0, r - 1) * n + c;
    else if (e.key === 'ArrowDown') rvCur = Math.min(n - 1, r + 1) * n + c;
    else if (e.key === 'ArrowLeft') rvCur = r * n + Math.max(0, c - 1);
    else if (e.key === 'ArrowRight') rvCur = r * n + Math.min(n - 1, c + 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return act({ k: 'put', i: rvCur }); }
    else return;
    render();
  },
});

addCss(`
.rv{max-width:min(540px,calc(100vh - 300px));min-width:min(300px,100%);margin:auto}
.rv-b{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px;padding:12px;border:3px solid var(--line);border-radius:26px;box-shadow:0 8px 0 var(--line);
  background:radial-gradient(circle,#5aa57d 2px,transparent 3px) 0 0/24px 24px,#7fc8a0}
.rv-c{aspect-ratio:1;border-radius:12px;background:rgba(255,255,255,.18);position:relative;cursor:default}
.rv-c.ok{cursor:pointer}
.rv-c.ok::after{content:"";position:absolute;inset:38%;border-radius:50%;background:rgba(59,35,80,.28)}
.rv-c.ok:hover{background:rgba(255,255,255,.4)}
.rv-c.cur{outline:4px dashed var(--lemon);outline-offset:-2px}
.rv-c .d{inset:4% 4% 8%}
.rv-c .d.put{animation:pop .35s cubic-bezier(.3,1.6,.6,1)}
.rv-c .d.fl{animation:rvflip .5s ease-in-out}
@keyframes rvflip{0%{transform:rotateY(0)}50%{transform:rotateY(90deg) scale(1.1)}100%{transform:rotateY(0)}}
.lastdot{position:absolute;right:6%;top:6%;width:9px;height:9px;border-radius:50%;background:var(--lemon);border:2px solid #3b2350;z-index:2}
.rv-cnt{display:flex;justify-content:center;gap:16px;margin-top:18px;flex-wrap:wrap}
.rv-n{display:flex;align-items:center;gap:8px;background:var(--card);border:3px solid var(--line);border-radius:99px;padding:4px 18px 4px 6px;font-weight:700;box-shadow:0 4px 0 var(--line)}
.rv-n svg{width:40px;height:36px}
.rv-n b{font:26px var(--pop);margin-inline-start:4px}
.rv-n.now{background:var(--lemon);color:#3b2350}
`);
