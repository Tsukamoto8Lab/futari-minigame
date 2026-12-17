/* =====================================================
   46. かべおき迷路
   - 自分の番に「1マス進む」か「かべを1枚置く」のどちらかをする
   - 先に向こう側の列に着いた人の勝ち。かべで、あいての道をぐねぐねにする
   - どちらかのゴールへの道を完全にふさぐかべは置けない
   かべは「すきまの交差点」(r,c) を中心に、長さ2マス。o=0 が横向き、o=1 が縦向き
   ===================================================== */
const MZ = { cell: 60, gap: 14 };
let mzHover = null, mzWallMode = false, mzKeyWall = null;
const mzEnc = (N, r, c, o) => (r * (N - 1) + c) * 2 + o;
const mzDec = (N, w) => { const o = w % 2, k = (w - o) / 2; return [Math.floor(k / (N - 1)), k % (N - 1), o]; };
function mzSet(s) { const set = new Set(s.w); return set; }
function mzBlocked(N, ws, r, c, dr, dc) {
  const has = (rr, cc, o) => rr >= 0 && cc >= 0 && rr < N - 1 && cc < N - 1 && ws.has(mzEnc(N, rr, cc, o));
  if (dr === -1) return has(r - 1, c - 1, 0) || has(r - 1, c, 0);
  if (dr === 1) return has(r, c - 1, 0) || has(r, c, 0);
  if (dc === -1) return has(r - 1, c - 1, 1) || has(r, c - 1, 1);
  if (dc === 1) return has(r - 1, c, 1) || has(r, c, 1);
  return false;
}
const MZ_D = [[-1, 0], [1, 0], [0, -1], [0, 1]];
/* ゴールまでの最短の歩数（あいてのコマは無視）。道がなければ 999 */
function mzDist(N, ws, r, c, goalRow) {
  const seen = new Int16Array(N * N).fill(-1), q = [r * N + c]; seen[r * N + c] = 0;
  for (let h = 0; h < q.length; h++) {
    const k = q[h], rr = Math.floor(k / N), cc = k % N;
    if (rr === goalRow) return seen[k];
    for (const [dr, dc] of MZ_D) {
      const nr = rr + dr, nc = cc + dc;
      if (nr < 0 || nc < 0 || nr >= N || nc >= N || seen[nr * N + nc] >= 0 || mzBlocked(N, ws, rr, cc, dr, dc)) continue;
      seen[nr * N + nc] = seen[k] + 1; q.push(nr * N + nc);
    }
  }
  return 999;
}
const mzGoal = (s, p) => p === 0 ? 0 : s.N - 1;
/* 動ける場所（あいてがとなりにいたら、飛びこえる。後ろがかべなら、ななめにずれる） */
function mzMoves(s, p, ws = mzSet(s)) {
  const N = s.N, [r, c] = s.pp[p], [or, oc] = s.pp[1 - p], out = [];
  const inb = (a, b) => a >= 0 && b >= 0 && a < N && b < N;
  for (const [dr, dc] of MZ_D) {
    const nr = r + dr, nc = c + dc;
    if (!inb(nr, nc) || mzBlocked(N, ws, r, c, dr, dc)) continue;
    if (nr === or && nc === oc) {
      const jr = nr + dr, jc = nc + dc;
      if (inb(jr, jc) && !mzBlocked(N, ws, nr, nc, dr, dc)) out.push([jr, jc]);
      else for (const [er, ec] of dr ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]) {
        const sr = nr + er, sc = nc + ec;
        if (inb(sr, sc) && !mzBlocked(N, ws, nr, nc, er, ec)) out.push([sr, sc]);
      }
    } else out.push([nr, nc]);
  }
  return out;
}
/* かべを置けるか */
function mzCanWall(s, p, r, c, o, ws = mzSet(s)) {
  const N = s.N;
  if (s.left[p] <= 0 || r < 0 || c < 0 || r >= N - 1 || c >= N - 1) return false;
  if (ws.has(mzEnc(N, r, c, 0)) || ws.has(mzEnc(N, r, c, 1))) return false;
  if (o === 0 && ((c > 0 && ws.has(mzEnc(N, r, c - 1, 0))) || (c < N - 2 && ws.has(mzEnc(N, r, c + 1, 0))))) return false;
  if (o === 1 && ((r > 0 && ws.has(mzEnc(N, r - 1, c, 1))) || (r < N - 2 && ws.has(mzEnc(N, r + 1, c, 1))))) return false;
  ws.add(mzEnc(N, r, c, o));
  const ok = mzDist(N, ws, ...s.pp[0], 0) < 999 && mzDist(N, ws, ...s.pp[1], N - 1) < 999;
  ws.delete(mzEnc(N, r, c, o));
  return ok;
}
function mzCpu(s) {
  const N = s.N, ws = mzSet(s), me2 = 1, op = 0;
  const myD = mzDist(N, ws, ...s.pp[me2], N - 1), opD = mzDist(N, ws, ...s.pp[op], 0);
  const moves = mzMoves(s, me2, ws);
  const bestMove = () => {
    let b = moves[0], bd = 1e9;
    for (const m of shuffle(moves.slice())) { const d = mzDist(N, ws, m[0], m[1], N - 1); if (d < bd) { bd = d; b = m; } }
    return { k: 'mv', r: b[0], c: b[1] };
  };
  if (CL === 0 && (Math.random() < .8 || !s.left[me2])) return Math.random() < .2 ? { k: 'mv', r: moves[0][0], c: moves[0][1] } : bestMove();
  /* かべの候補を全部試して、あいての道がいちばん長くなるもの */
  let bw = null, bg = -1e9;
  if (s.left[me2] > 0) for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) for (let o = 0; o < 2; o++) {
    if (!mzCanWall(s, me2, r, c, o, ws)) continue;
    ws.add(mzEnc(N, r, c, o));
    const g = (mzDist(N, ws, ...s.pp[op], 0) - opD) - (mzDist(N, ws, ...s.pp[me2], N - 1) - myD) * 1.1;
    ws.delete(mzEnc(N, r, c, o));
    if (g > bg) { bg = g; bw = { k: 'wall', r, c, o }; }
  }
  if (CL === 0) return bw && bg >= 1 && Math.random() < .5 ? bw : bestMove();
  /* あいてが先にゴールしそうなときだけ、かべを使う */
  const behind = opD <= myD || opD <= 2;
  const need = CL === 2 ? (opD <= 3 ? 1 : 2) : (opD <= 4 ? 1 : 2);
  if (bw && behind && bg >= need) return bw;
  if (CL === 1 && bw && bg >= 3 && Math.random() < .3) return bw;
  return bestMove();
}
function mzAfter(s, p) {
  if (s.pp[p][0] === mzGoal(s, p)) { s.st = 'over'; s.win = p; s.sc[p]++; ev(s, 'win'); return; }
  s.turn = 1 - p; s.n++;
}

defGame('maze', 'board', {
  name: 'かべおき迷路',
  desc: 'かべを置いて、あいての道をぐねぐねに。先に向こう岸に着いたら勝ち。',
  /* コントローラー：十字キーで進む、A で置く、左ボタンで向きを変える、上ボタンでかべモード */
  pad: 'keys', padA: 'Enter', padX: ' ', padY: 'w',
  hint: '矢印キーで1マス進む　<kbd>W</kbd> かべを置くモード（矢印で動かし <kbd>Space</kbd> で向きを変え <kbd>Enter</kbd> で置く）　マウスでもOK',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#cdeccf"/>${[...Array(5)].map((_, r) => [...Array(9)].map((_, c) => `<rect x="${8 + c * 26}" y="${6 + r * 23}" width="20" height="18" rx="5" fill="#a8dbaa"/>`).join('')).join('')}<rect x="54" y="47" width="48" height="6" rx="3" fill="#ff9a5c" stroke="#3b2350" stroke-width="2"/><rect x="153" y="22" width="6" height="44" rx="3" fill="#ff9a5c" stroke="#3b2350" stroke-width="2"/>${placed(face(0, true), 104, 76, 36)}${placed(face(1), 104, 0, 36)}</svg>`,
  modes: [
    { name: 'ふつう 9×9', desc: 'かべは1人10枚。じっくり道を作り合う。' },
    { name: 'ミニ 7×7', desc: 'かべは1人6枚。すぐ決着する。' },
    { name: 'かべたっぷり', desc: '9×9で、かべは1人16枚。迷路がどんどん複雑に。' },
  ],
  rules: `<p>自分の番には「1マス進む」か「かべを1枚置く」のどちらかをします。あいてがとなりにいるときは、飛びこえられます。</p><p>かべは2マス分の長さ。重ねたり交差させたりはできません。どちらかのゴールへの道を完全にふさぐ置き方もできません。</p>`,
  solo: 'CPU のいちごと対戦します。CPU は、あなたが先にゴールしそうになると、かべで邪魔をします。',
  begin(s) {
    const N = s.mode === 1 ? 7 : 9, k = [10, 6, 16][s.mode], h = (N - 1) / 2;
    s.first = s.gid > 1 ? 1 - (s.first || 0) : 0;
    Object.assign(s, { N, pp: [[N - 1, h], [0, h]], w: [], left: [k, k], turn: s.first, last: null, n: 0 });
    mzHover = null; mzWallMode = false; mzKeyWall = null; ev(s, 'start');
  },
  act(s, p, a) {
    if (s.st !== 'play' || s.turn !== p) return false;
    if (a.k === 'mv') {
      if (!mzMoves(s, p).some(([r, c]) => r === a.r && c === a.c)) return false;
      s.pp[p] = [a.r, a.c]; s.last = { k: 0, p }; ev(s, 'drop'); mzAfter(s, p); return true;
    }
    if (a.k === 'wall') {
      if (!Number.isInteger(a.r) || !Number.isInteger(a.c) || (a.o !== 0 && a.o !== 1) || !mzCanWall(s, p, a.r, a.c, a.o)) return false;
      s.w.push(mzEnc(s.N, a.r, a.c, a.o)); s.left[p]--; s.last = { k: 1, p, w: mzEnc(s.N, a.r, a.c, a.o) }; ev(s, 'wall'); mzAfter(s, p); return true;
    }
    return false;
  },
  cpu(s) { if (s.turn === 1 && cpuReady('mz' + s.gid + '-' + s.n, lv([700, 900, 1000]))) hostAct(1, mzCpu(s)); },
  build() {
    $('#stage').innerHTML = `<div class="mz"><div class="mz-side" id="mz-o"></div><div class="mz-wrap"><svg id="mz-svg" class="mz-svg"></svg></div><div class="mz-side" id="mz-m"></div></div><div id="mz-t" class="turn"></div>`;
    const svg = $('#mz-svg');
    svg.onmousemove = e => { mzHover = mzPoint(e); mzKeyWall = null; render(); };
    svg.onmouseleave = () => { mzHover = null; render(); };
    svg.onclick = e => {
      const h = mzPoint(e), s = S; if (!h || s.turn !== me() || s.st !== 'play') return;
      if (h.t === 'cell') act({ k: 'mv', r: h.r, c: h.c }); else act({ k: 'wall', r: h.r, c: h.c, o: h.o });
    };
    svg.oncontextmenu = e => e.preventDefault();
  },
  render() {
    const s = S, m = me(), N = s.N, { cell, gap } = MZ, st = cell + gap, W = N * st + gap;
    const flip = m === 1, V = (r, c) => flip ? [N - 1 - r, N - 1 - c] : [r, c], VW = (r, c) => flip ? [N - 2 - r, N - 2 - c] : [r, c];
    const mine = s.turn === m && s.st === 'play', moves = mine ? mzMoves(s, m) : [];
    let g = `<rect x="0" y="0" width="${W}" height="${W}" rx="26" fill="#cdeccf"/>`;
    /* ゴールの列に色をつける（自分のゴールは上） */
    g += `<rect x="4" y="4" width="${W - 8}" height="${st}" rx="22" fill="${m ? '#ffd6e4' : '#d7f0ff'}" opacity=".8"/><rect x="4" y="${W - st - 4}" width="${W - 8}" height="${st}" rx="22" fill="${m ? '#d7f0ff' : '#ffd6e4'}" opacity=".8"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const [vr, vc] = V(r, c), ok = moves.some(([a, b]) => a === r && b === c);
      const hv = mzHover && mzHover.t === 'cell' && mzHover.r === r && mzHover.c === c;
      g += `<rect x="${gap + vc * st}" y="${gap + vr * st}" width="${cell}" height="${cell}" rx="14" fill="${ok ? (hv ? '#fff0a8' : '#f4fff0') : '#a8dbaa'}" ${ok ? 'stroke="#3b2350" stroke-width="2.5" stroke-dasharray="6 5"' : ''}/>`;
    }
    const wallRect = (r, c, o, fill, extra = '') => {
      const [vr, vc] = VW(r, c), x = gap + vc * st, y = gap + vr * st;
      return o === 0 ? `<rect x="${x - 2}" y="${y + cell + 1}" width="${cell * 2 + gap + 4}" height="${gap - 2}" rx="6" fill="${fill}" ${extra}/>` : `<rect x="${x + cell + 1}" y="${y - 2}" width="${gap - 2}" height="${cell * 2 + gap + 4}" rx="6" fill="${fill}" ${extra}/>`;
    };
    for (const w of s.w) { const [r, c, o] = mzDec(N, w); g += wallRect(r, c, o, s.last && s.last.w === w ? '#ff6f9f' : '#ff9a5c', 'stroke="#3b2350" stroke-width="3"'); }
    const ghost = mine && (mzKeyWall || (mzHover && mzHover.t === 'wall' ? mzHover : null));
    if (ghost) { const ok = mzCanWall(s, m, ghost.r, ghost.c, ghost.o); g += wallRect(ghost.r, ghost.c, ghost.o, ok ? 'rgba(255,154,92,.55)' : 'rgba(120,120,120,.35)', `stroke="${ok ? '#3b2350' : '#888'}" stroke-width="3" stroke-dasharray="6 4"`); }
    for (const p of [0, 1]) { const [vr, vc] = V(...s.pp[p]); g += placed(face(p, s.win === p || (mine && p === m)), gap + vc * st - 4, gap + vr * st - 2, cell + 8).replace('<svg ', '<svg class="mz-tok" '); }
    const svg = $('#mz-svg'); svg.setAttribute('viewBox', `0 0 ${W} ${W}`); svg.innerHTML = g;
    const side = p => `<div class="mz-who">${face(p)}<b>${youOr(p)}</b></div><div class="mz-walls">${[...Array(s.left[p])].map(() => '<i></i>').join('')}</div><small>のこりのかべ ${s.left[p]}枚</small><small>ゴールまで ${mzDist(N, mzSet(s), ...s.pp[p], mzGoal(s, p))}歩</small>`;
    $('#mz-o').innerHTML = side(1 - m); $('#mz-m').innerHTML = side(m);
    $('#mz-t').innerHTML = s.st === 'over' ? 'ゴール！' : mine ? (mzKeyWall ? 'かべを置くモード：矢印で動かし、Space で向きを変え、Enter で置く（W でもどる）' : 'あなたの番です。上の列まで進もう') : `${chip(s.turn)} が考え中…`;
  },
  result(s) { return `${youOr(s.win)} が先に向こう岸に着きました`; },
  key(e) {
    const s = S, m = me(), N = s.N; if (s.turn !== m || s.st !== 'play') return;
    const flip = m === 1, dir = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (e.key === 'w' || e.key === 'W') { mzKeyWall = mzKeyWall ? null : { t: 'wall', r: Math.floor((N - 2) / 2), c: Math.floor((N - 2) / 2), o: 0 }; mzHover = null; return render(); }
    if (mzKeyWall) {
      if (dir) { let [dr, dc] = dir; if (flip) { dr = -dr; dc = -dc; } mzKeyWall.r = clamp(mzKeyWall.r + dr, 0, N - 2); mzKeyWall.c = clamp(mzKeyWall.c + dc, 0, N - 2); e.preventDefault(); return render(); }
      if (e.key === ' ') { e.preventDefault(); mzKeyWall.o = 1 - mzKeyWall.o; return render(); }
      if (e.key === 'Enter') { const w = mzKeyWall; if (mzCanWall(s, m, w.r, w.c, w.o)) { mzKeyWall = null; act({ k: 'wall', r: w.r, c: w.c, o: w.o }); } return; }
      return;
    }
    if (dir) {
      e.preventDefault(); let [dr, dc] = dir; if (flip) { dr = -dr; dc = -dc; }
      const [r, c] = s.pp[m], mv = mzMoves(s, m);
      /* その向きの移動（飛びこえ・ななめも、その向きに進むものを選ぶ） */
      const cand = mv.filter(([a, b]) => Math.sign(a - r) === dr || Math.sign(b - c) === dc).filter(([a, b]) => dr ? Math.sign(a - r) === dr : Math.sign(b - c) === dc);
      const pick = cand.find(([a, b]) => (dr ? b === c : a === r)) || cand[0];
      if (pick) act({ k: 'mv', r: pick[0], c: pick[1] });
    }
  },
});
/* マウスの位置 → マスか、かべの場所か */
function mzPoint(e) {
  const s = S, N = s.N, svg = $('#mz-svg'), b = svg.getBoundingClientRect(), { cell, gap } = MZ, st = cell + gap, W = N * st + gap;
  let x = (e.clientX - b.left) / b.width * W - gap, y = (e.clientY - b.top) / b.height * W - gap;
  if (me() === 1) { x = (N * st - gap) - x; y = (N * st - gap) - y; }
  const ci = Math.floor(x / st), ri = Math.floor(y / st), fx = x - ci * st, fy = y - ri * st;
  const inGx = fx > cell - 6 || fx < -6, inGy = fy > cell - 6;
  if (ci < 0 || ri < 0 || ci >= N || ri >= N) return null;
  if (inGy && ri < N - 1) return { t: 'wall', o: 0, r: ri, c: clamp(fx < cell / 2 ? ci - 1 : ci, 0, N - 2) };
  if (inGx && ci < N - 1) return { t: 'wall', o: 1, c: ci, r: clamp(fy < cell / 2 ? ri - 1 : ri, 0, N - 2) };
  if (fx >= 0 && fx <= cell && fy >= 0 && fy <= cell) return { t: 'cell', r: ri, c: ci };
  return null;
}

addCss(`
.mz{display:grid;grid-template-columns:150px minmax(280px,min(560px,calc(100vh - 260px))) 150px;gap:18px;justify-content:center;align-items:center}
@media(max-width:820px){.mz{grid-template-columns:minmax(0,1fr)}.mz-side{flex-direction:row;flex-wrap:wrap;justify-content:center}}
.mz-wrap{width:100%}
.mz-svg{width:100%;height:auto;display:block;border:3px solid var(--line);border-radius:28px;box-shadow:0 8px 0 var(--line);cursor:pointer;touch-action:none}
.mz-tok{pointer-events:none;transition:x .25s,y .25s}
.mz-side{display:flex;flex-direction:column;align-items:center;gap:6px;background:var(--card);border:3px solid var(--line);border-radius:22px;padding:12px;box-shadow:0 5px 0 var(--line);font-weight:700}
.mz-side small{color:var(--mute)}
.mz-who{display:flex;flex-direction:column;align-items:center}
.mz-who svg{width:56px;height:50px}
.mz-walls{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:120px}
.mz-walls i{width:8px;height:30px;border-radius:4px;background:#ff9a5c;border:2px solid #3b2350}
`);
