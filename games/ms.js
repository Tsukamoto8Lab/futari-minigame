/* =====================================================
   75. 協力地雷さがし
   - 2人で同じ盤面をあけていく。地雷を踏むと、2人で共有のハートが1つ減る
   - 地雷でないマスを全部あけたらクリア
   地雷の場所はホストだけが持つ（msMines）。最初にあけたマスのまわりには地雷を置かない
   ===================================================== */
const MS_SIZES = [[9, 9, 10], [12, 12, 24], [16, 12, 38]];
const MS_SHARE = [6, 10, 14];
let msMines = null, msMinesKey = '', msCur = -1, msFlagMode = false, msHv = -1, msKey = '', msSentHv = -1;
const msNb = (s, i) => { const x = i % s.w, y = Math.floor(i / s.w), r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < s.w && b < s.h) r.push(b * s.w + a); } return r; };
function msPlace(s, safe) {
  const n = s.w * s.h, ban = new Set([safe, ...msNb(s, safe)]), cand = [];
  for (let i = 0; i < n; i++) if (!ban.has(i)) cand.push(i);
  shuffle(cand); msMines = new Uint8Array(n); cand.slice(0, s.nm).forEach(i => { msMines[i] = 1; }); msMinesKey = s.gid + '';
}
const msCount = (s, i) => msNb(s, i).reduce((a, j) => a + msMines[j], 0);
/* p がマス i をあける。地雷なら true を返す */
function msOpen(s, p, i) {
  if (!msMines || msMinesKey !== s.gid + '') msPlace(s, i);
  if (s.c[i] !== -1 || s.fl[i]) return false;
  if (msMines[i]) { s.c[i] = 9; s.own[i] = p; s.life--; s.boom = [i, s.gid, Date.now() % 100000]; ev(s, 'bad'); return true; }
  const q = [i]; s.c[i] = msCount(s, i); s.own[i] = p;
  while (q.length) {
    const k = q.pop(); if (s.c[k] !== 0) continue;
    for (const j of msNb(s, k)) if (s.c[j] === -1 && !s.fl[j] && !msMines[j]) { s.c[j] = msCount(s, j); s.own[j] = p; q.push(j); }
  }
  ev(s, 'drop');
  return false;
}
function msCheck(s) {
  const n = s.w * s.h;
  if (s.life <= 0) {
    for (let i = 0; i < n; i++) if (msMines[i] && s.c[i] === -1) s.c[i] = 10;
    s.st = 'over'; s.win = 'fail'; ev(s, 'bad'); return;
  }
  let open = 0; for (let i = 0; i < n; i++) if (s.c[i] >= 0 && s.c[i] <= 8) open++;
  if (open === n - s.nm) { for (let i = 0; i < n; i++) if (msMines[i] && s.c[i] === -1) s.fl[i] = 3; s.st = 'over'; s.win = 'clear'; ev(s, 'win'); }
}
/* その人に数字が見えるか（「ないしょの数字」モードでは、自分があけたマスと、教えてもらったマスだけ） */
const msSees = (s, viewer, i) => s.mode !== 1 || s.st === 'over' || s.own[i] === viewer || s.sh[i] || s.c[i] === 0 || s.c[i] >= 9;
/* CPU：見えている数字だけから、確実に分かるマスを探す */
function msDeduce(s, viewer) {
  const n = s.w * s.h;
  for (let i = 0; i < n; i++) {
    const v = s.c[i]; if (v < 1 || v > 8 || !msSees(s, viewer, i)) continue;
    const nb = msNb(s, i), hid = nb.filter(j => s.c[j] === -1 && !s.fl[j]), known = nb.filter(j => s.fl[j] || s.c[j] === 9).length;
    if (!hid.length) continue;
    if (v - known === 0) return { k: 'open', i: hid[rnd(hid.length)] };
    if (v - known === hid.length) return { k: 'flag', i: hid[0] };
  }
  return null;
}

defGame('ms', 'coop', {
  name: '協力地雷さがし',
  coop: true,
  desc: '2人で同じ盤面をあけていく。地雷を踏むと、2人のハートが減る。',
  hint: 'クリックであける、右クリック（または <kbd>F</kbd>）で旗。キーボードなら <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> で選んで <kbd>Space</kbd> であける',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#efe8ff"/>${[...Array(3)].map((_, r) => [...Array(7)].map((_, c) => { const x = 22 + c * 28, y = 18 + r * 28, o = (r * 7 + c) % 3 !== 0; return `<rect x="${x}" y="${y}" width="25" height="25" rx="7" fill="${o ? (c < 4 ? '#d8f1ff' : '#ffe0ec') : '#c9b5f5'}" stroke="#3b2350" stroke-width="2.5"/>` + (o && (r + c) % 4 === 1 ? `<text x="${x + 12.5}" y="${y + 18}" text-anchor="middle" font-size="15" font-weight="900" fill="${['#3a8fd6', '#3aa064', '#e0457b'][(r + c) % 3]}">${1 + (r + c) % 3}</text>` : ''); }).join('')).join('')}<path d="M190 22 v22" stroke="#3b2350" stroke-width="3"/><path d="M190 22 l16 6 l-16 6z" fill="#ff6f9f" stroke="#3b2350" stroke-width="2"/>${placed(face(0, true), 16, 86, 34)}${placed(face(1, true), 190, 86, 34)}</svg>`,
  modes: [
    { name: 'みんなで', desc: '数字は2人とも見える。どんどん同時にあけよう。' },
    { name: 'ないしょの数字', desc: '数字は、あけた人にしか見えない。自分の数字をクリックすると、相手に教えられる（回数に限りあり）。' },
    { name: 'こうたい', desc: '1マスずつ交代であける。旗はいつでも立てられる。' },
  ],
  opts: [{ k: 'size', label: '広さ', vals: [0, 1, 2], def: 0, fmt: v => ['9×9　地雷10', '12×12　地雷24', '16×12　地雷38'][v] }],
  rules: '<p>数字は「まわり8マスにある地雷の数」。地雷を踏んでもすぐには終わらず、ハートが1つ減ります（ハートは2人で3つ）。最初にあけるマスのまわりには地雷がありません。</p><p>マスの下の色で、だれがあけたかが分かります。相手がどこを見ているかは、色のついた枠で表示されます。</p>',
  solo: 'CPU のいちごが相棒になります。いちごは確実に分かるマスだけをあけます（「つよい」ほど早い）。',
  begin(s) {
    const [w, h, nm] = MS_SIZES[s.opt.size];
    Object.assign(s, { w, h, nm, c: Array(w * h).fill(-1), own: Array(w * h).fill(-1), fl: Array(w * h).fill(0), sh: Array(w * h).fill(0), life: 3, t: 0, turn: 0, hv: [-1, -1], shares: MS_SHARE[s.opt.size], boom: null, idle: 0 });
    msMines = null; msMinesKey = ''; msCur = Math.floor(h / 2) * w + Math.floor(w / 2); msFlagMode = false;
    ev(s, 'start');
  },
  act(s, p, a) {
    if (s.st !== 'play') return false;
    const n = s.w * s.h;
    if (a.k === 'hv') { const i = Number.isInteger(a.i) && a.i >= -1 && a.i < n ? a.i : -1; if (s.hv[p] === i) return false; s.hv[p] = i; return true; }
    const i = a.i; if (!Number.isInteger(i) || i < 0 || i >= n) return false;
    if (a.k === 'flag') { if (s.c[i] !== -1) return false; s.fl[i] = s.fl[i] ? 0 : p + 1; ev(s, 'wall'); return true; }
    if (a.k !== 'open') return false;
    /* 自分の数字をクリック：ないしょモードなら「教える」、それ以外は、旗の数が合っていればまわりを一気にあける */
    if (s.c[i] >= 1 && s.c[i] <= 8) {
      if (s.mode === 1 && s.own[i] === p && !s.sh[i]) { if (s.shares <= 0) return false; s.sh[i] = 1; s.shares--; ev(s, 'ok'); return true; }
      if (!msSees(s, p, i)) return false;
      const nb = msNb(s, i), f = nb.filter(j => s.fl[j] || s.c[j] === 9).length;
      if (f !== s.c[i]) return false;
      if (s.mode === 2 && s.turn !== p) return false;
      for (const j of nb) if (s.c[j] === -1 && !s.fl[j]) msOpen(s, p, j);
    } else {
      if (s.mode === 2 && s.turn !== p) return false;
      if (s.c[i] !== -1 || s.fl[i]) return false;
      msOpen(s, p, i);
    }
    s.idle = 0;
    if (s.mode === 2) s.turn = 1 - p;
    msCheck(s);
    return true;
  },
  sec() { const s = S; s.t++; s.idle++; push(); },
  cpu(s) {
    const thinkMs = s.mode === 2 ? lv([1500, 1000, 700]) : lv([2600, 1600, 900]);
    if (s.mode === 2 && s.turn !== 1) return;
    if (!cpuReady('ms' + s.gid + '|' + s.c.join(',') + '|' + s.fl.join('') + '|' + s.sh.join('') + '|' + s.turn, thinkMs)) return;
    let mv = msDeduce(s, 1);
    if (mv && mv.k === 'flag') { hostAct(1, mv); return; }
    if (s.mode === 1 && s.shares > 0 && Math.random() < .5) {
      /* まだ教えていない自分の数字で、まわりにあいていないマスが多いものを教える */
      let best = -1, bv = 0;
      for (let i = 0; i < s.w * s.h; i++) if (s.own[i] === 1 && s.c[i] >= 1 && s.c[i] <= 8 && !s.sh[i]) { const h = msNb(s, i).filter(j => s.c[j] === -1).length; if (h > bv) { bv = h; best = i; } }
      if (best >= 0 && bv >= 2) { hostAct(1, { k: 'open', i: best }); return; }
    }
    if (!mv && s.mode === 2) {
      /* 交代モードで、確実なマスがない：数字から遠いマスに賭ける */
      const hid = []; for (let i = 0; i < s.w * s.h; i++) if (s.c[i] === -1 && !s.fl[i]) hid.push(i);
      const far = hid.filter(i => msNb(s, i).every(j => s.c[j] < 0 || s.c[j] > 8));
      const pool = far.length ? far : hid; if (pool.length) mv = { k: 'open', i: pool[rnd(pool.length)] };
    }
    if (mv) hostAct(1, mv);
  },
  build() {
    $('#stage').innerHTML = `<div class="ms"><div id="ms-top" class="ms-top"></div><div id="ms-b" class="ms-b"></div><div class="ms-foot"><button type="button" id="ms-fm" class="ms-fm"><kbd>F</kbd><span></span></button><span id="ms-msg"></span></div></div>`;
    const b = $('#ms-b');
    b.addEventListener('contextmenu', e => { const c = e.target.closest('[data-i]'); if (!c) return; e.preventDefault(); if (S.st === 'play') act({ k: 'flag', i: +c.dataset.i }); });
    b.addEventListener('pointermove', e => { const c = e.target.closest('[data-i]'); msHover(c ? +c.dataset.i : -1); });
    b.addEventListener('pointerleave', () => msHover(-1));
    msKey = '';
  },
  click(e) {
    if (e.target.closest('#ms-fm')) { msFlagMode = !msFlagMode; return render(); }
    const c = e.target.closest('[data-i]'); if (!c || S.st !== 'play') return;
    const i = +c.dataset.i; msCur = i;
    act({ k: msFlagMode && S.c[i] === -1 ? 'flag' : 'open', i });
  },
  render() {
    const s = S, m = me(), n = s.w * s.h, b = $('#ms-b');
    const key = s.gid + '-' + s.w + 'x' + s.h;
    if (msKey !== key) {
      msKey = key; b.style.setProperty('--w', s.w); b.style.setProperty('--h', s.h);
      b.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" class="ms-c" data-i="${i}" aria-label="マス ${i % s.w + 1}列 ${Math.floor(i / s.w) + 1}行"></button>`).join('');
    }
    const cells = b.children, boomNow = s.boom && s.boom[1] === s.gid ? s.boom[0] : -1;
    for (let i = 0; i < n; i++) {
      const el = cells[i], v = s.c[i], cls = ['ms-c'];
      let html = '';
      if (v === -1) {
        cls.push('hid');
        if (s.fl[i]) { cls.push('fl'); html = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3 v14" stroke="#3b2350" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3 l10 4 l-10 4z" fill="${s.fl[i] === 3 ? '#ffd84d' : COL[s.fl[i] - 1]}" stroke="#3b2350" stroke-width="1.6" stroke-linejoin="round"/></svg>`; }
      } else if (v >= 9) { cls.push(v === 9 ? 'boom' : 'mine'); html = '<i></i>'; if (i === boomNow) cls.push('now'); }
      else {
        cls.push('op', 'o' + s.own[i]);
        if (v > 0) { if (msSees(s, m, i)) { html = v; cls.push('n' + v); if (s.mode === 1 && s.sh[i]) cls.push('shared'); } else { html = '?'; cls.push('secret'); } }
        if (s.mode === 1 && s.own[i] === m && v > 0 && !s.sh[i] && s.st === 'play') cls.push('canshare');
      }
      if (i === msCur && s.st === 'play') cls.push('cur');
      const pv = s.hv[1 - m]; if (i === pv && s.st === 'play' && !SOLO) cls.push('peer', 'peer' + (1 - m));
      const c2 = cls.join(' ');
      if (el.className !== c2) el.className = c2;
      if (el.dataset.rh !== String(html)) { el.dataset.rh = String(html); el.innerHTML = html; }
    }
    let flags = 0; s.fl.forEach(f => { if (f) flags++; });
    const hearts = [0, 1, 2].map(k => `<span class="ms-heart${k < s.life ? '' : ' lost'}">♥</span>`).join('');
    let mid = '';
    if (s.mode === 2 && s.st === 'play') mid = s.turn === m ? `<span class="turn-me">あなたの番</span>` : `${chip(s.turn)} の番`;
    if (s.mode === 1) mid = `教えられる回数 <b>${s.shares}</b>`;
    $('#ms-top').innerHTML = `<span class="ms-h">${hearts}</span><span class="ms-mid">${mid}</span><span class="pill">地雷 ${s.nm - flags}</span><span class="pill">${Math.floor(s.t / 60)}:${String(s.t % 60).padStart(2, '0')}</span>`;
    const fm = $('#ms-fm'); fm.classList.toggle('on', msFlagMode); fm.querySelector('span').textContent = msFlagMode ? '旗モード：オン（クリックで旗）' : '旗モード：オフ';
    $('#ms-msg').textContent = s.mode === 1 ? '自分があけた「数字のマス」をクリックすると、相手にも見えるようになります' : s.mode === 2 ? '旗は、自分の番でなくても立てられます' : '';
  },
  key(e) {
    const s = S; if (s.st !== 'play') return;
    const w = s.w, h = s.h; let x = msCur % w, y = Math.floor(msCur / w);
    if (e.key === 'ArrowUp') y = Math.max(0, y - 1);
    else if (e.key === 'ArrowDown') y = Math.min(h - 1, y + 1);
    else if (e.key === 'ArrowLeft') x = Math.max(0, x - 1);
    else if (e.key === 'ArrowRight') x = Math.min(w - 1, x + 1);
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); return act({ k: msFlagMode && s.c[msCur] === -1 ? 'flag' : 'open', i: msCur }); }
    else if (e.key === 'f' || e.key === 'F') return act({ k: 'flag', i: msCur });
    else return;
    e.preventDefault(); msCur = y * w + x; msHover(msCur); render();
  },
  result(s) {
    const t = `${Math.floor(s.t / 60)}分${s.t % 60}秒`;
    let o = [0, 0]; s.own.forEach((v, i) => { if (v >= 0 && s.c[i] <= 8) o[v]++; });
    return s.win === 'clear' ? `タイム ${t}　のこりハート ${s.life}　あけたマス ${youOr(0)} ${o[0]}・${youOr(1)} ${o[1]}` : `あけたマス ${youOr(0)} ${o[0]}・${youOr(1)} ${o[1]}`;
  },
});
function msHover(i) {
  if (i === msHv) return; msHv = i;
  if (role === 'host') { if (S.st === 'play' && !SOLO) { S.hv[0] = i; push(); } }
  else if (msSentHv !== i) { msSentHv = i; send({ t: 'act', a: { k: 'hv', i } }); }
}

addCss(`
.ms{max-width:min(860px,100%);margin:auto;display:flex;flex-direction:column;align-items:center;gap:12px}
.ms-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;font-weight:700}
.ms-h{display:flex;gap:2px;font-size:28px;line-height:1}
.ms-heart{color:#ff6f9f;-webkit-text-stroke:2px #3b2350;transition:transform .3s}
.ms-heart.lost{color:transparent;transform:scale(.8)}
.ms-mid b{font:22px var(--pop)}
.turn-me{background:var(--lemon);border:3px solid var(--line);border-radius:99px;padding:2px 14px;color:#3b2350}
.ms-b{--cell:min(calc((100vh - 290px) / var(--h)),calc(min(860px,100vw - 40px) / var(--w)),46px);display:grid;grid-template-columns:repeat(var(--w),var(--cell));gap:3px;padding:10px;
  background:#c9b5f5;border:3px solid var(--line);border-radius:22px;box-shadow:0 7px 0 var(--line);touch-action:manipulation}
.ms-c{width:var(--cell);height:var(--cell);border:0;padding:0;border-radius:calc(var(--cell) * .26);font:calc(var(--cell) * .52) var(--pop);display:grid;place-items:center;cursor:pointer;position:relative;color:#3b2350}
.ms-c.hid{background:linear-gradient(#f6f0ff,#e4d8ff);box-shadow:inset 0 -4px 0 #a993e0,0 0 0 2px #3b2350}
.ms-c.hid:hover{background:linear-gradient(#fff,#efe7ff)}
.ms-c.op{background:#fffaf2;box-shadow:inset 0 0 0 2px rgba(59,35,80,.12);cursor:default}
.ms-c.op.o0{box-shadow:inset 0 -4px 0 #9ed8f7,inset 0 0 0 2px rgba(59,35,80,.12)}
.ms-c.op.o1{box-shadow:inset 0 -4px 0 #ffb3cc,inset 0 0 0 2px rgba(59,35,80,.12)}
.ms-c.canshare{cursor:pointer;animation:msblink 1.8s ease-in-out infinite}
@keyframes msblink{50%{background:#fff3c4}}
.ms-c.shared::after{content:"";position:absolute;right:3px;top:3px;width:6px;height:6px;border-radius:50%;background:var(--lemon);border:1.5px solid #3b2350}
.ms-c.secret{color:#b9a6e8}
.ms-c.n1{color:#3a8fd6}.ms-c.n2{color:#2f9a5c}.ms-c.n3{color:#e0457b}.ms-c.n4{color:#7b4bc4}.ms-c.n5{color:#c46b1b}.ms-c.n6{color:#1b9aa0}.ms-c.n7{color:#3b2350}.ms-c.n8{color:#777}
.ms-c svg{width:70%;height:70%}
.ms-c.fl svg{animation:pop .3s cubic-bezier(.3,1.6,.6,1)}
.ms-c.boom,.ms-c.mine{background:#ffe0ec;box-shadow:inset 0 0 0 2px #3b2350}
.ms-c.boom{background:#ff6f9f}
.ms-c.boom i,.ms-c.mine i{width:46%;height:46%;border-radius:50%;background:#3b2350;box-shadow:0 0 0 3px #fff inset}
.ms-c.boom.now{animation:msboom .5s ease-out}
@keyframes msboom{0%{transform:scale(1.5)}100%{transform:scale(1)}}
.ms-c.cur{outline:3px dashed #3b2350;outline-offset:1px;z-index:1}
.ms-c.peer{z-index:1}
.ms-c.peer0{outline:3px solid #45bdf7;outline-offset:1px}
.ms-c.peer1{outline:3px solid #ff6f9f;outline-offset:1px}
.ms-foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;font-size:14px}
.ms-fm{border:3px solid var(--line);border-radius:99px;background:var(--card);padding:4px 14px 4px 6px;font-weight:700;cursor:pointer;display:flex;gap:8px;align-items:center;color:inherit}
.ms-fm.on{background:var(--lemon);color:#3b2350}
@media (prefers-reduced-motion:reduce){.ms-c.canshare,.ms-c.boom.now,.ms-c.fl svg{animation:none}}
`);
