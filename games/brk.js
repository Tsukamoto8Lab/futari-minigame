/* =====================================================
   16. ブロック崩し対戦
   - 真ん中にお菓子のブロック。2人とも自分のボールを打ち返して、ブロックをこわす
   - 自分のボールでこわしたブロックは自分の点。自分の後ろにボールを落とすと減点
   ===================================================== */
const BK = { W: 900, H: 520, X: [34, 866], PW: 14, PH: 50, R: 9, SPD: 7, BX: 330, BY: 20, CW: 40, CH: 48, C: 6, Rw: 10 };
let bkMine = null, bkRs = -1;
const BK_COL = ['', '#ffd0e0', '#c8ecff', '#ffd84d', '#d6f5e3', '#e6dcff'];
function bkBlocks(s) {
  const b = [];
  for (let r = 0; r < BK.Rw; r++) for (let c = 0; c < BK.C; c++) {
    let v = (r + c) % 2 ? 1 : 2;
    if (s.mode === 2) { const q = Math.random(); if (q < .07) v = 3; else if (q < .13) v = 4; else if (q < .18) v = 5; }
    b.push(v);
  }
  return b;
}
function bkBall(s, o, i) {
  const px = BK.X[o] + (o ? -1 : 1) * 26, a = Math.random() * .9 - .45;
  const b = { x: px, y: s.pd[o], vx: (o ? -1 : 1) * BK.SPD * Math.cos(a), vy: BK.SPD * Math.sin(a), o, on: 0, w: 50 };
  if (i === undefined) s.balls.push(b); else s.balls[i] = b;
}
function bkGain(s, p, n) { s.pts[p] = Math.max(0, s.pts[p] + n); s.fx.push([p, n]); if (s.fx.length > 6) s.fx.shift(); }
function bkCell(x, y) {
  const c = Math.floor((x - BK.BX) / BK.CW), r = Math.floor((y - BK.BY) / BK.CH);
  return c >= 0 && c < BK.C && r >= 0 && r < BK.Rw ? r * BK.C + c : -1;
}
function bkHit(s, b, i) {
  const v = s.bl[i]; if (!v) return;
  ev(s, 'hit');
  if (v === 2) { s.bl[i] = 1; if (s.mode !== 1) bkGain(s, b.o, 1); return; }
  s.bl[i] = 0; s.brk++;
  if (s.mode === 1) return;
  bkGain(s, b.o, v === 3 ? 5 : 1);
  if (v === 4) s.big[b.o] = 60 * 8;
  if (v === 5 && s.balls.length < 6) { bkBall(s, b.o); const nb = s.balls[s.balls.length - 1]; nb.on = 1; nb.w = 0; nb.x = b.x; nb.y = b.y; nb.vx = -b.vx; nb.vy = b.vy || 3; nb.extra = 1; }
  if (!s.bl.some(Boolean)) { s.bl = bkBlocks(s); ev(s, 'goal'); }
}
const bkHalf = (s, p) => BK.PH * (s.big[p] > 0 ? 1.6 : 1);
function bkMove(y, half) {
  const { dy } = rtDir();
  if (dy) y += dy * 9; else if (rtPtr) { const d = rtPtr.y - y; y += Math.sign(d) * Math.min(Math.abs(d), 14); }
  return clamp(y, half, BK.H - half);
}
function bkCpu(s) {
  const half = bkHalf(s, 1); let ty = BK.H / 2, best = 1e9;
  for (const b of s.balls) {
    if (!b.on || b.vx <= 0 || b.x < BK.BX + BK.C * BK.CW - 10) continue;
    const t = (BK.X[1] - b.x) / b.vx; if (t > best) continue;
    let y = b.y + b.vy * t; const P = 2 * (BK.H - 2 * BK.R); y = ((y - BK.R) % P + P) % P; y = y > P / 2 ? P - y : y; y += BK.R;
    best = t; ty = y;
  }
  if (!s.cerr || s.cerr.k !== s.hits) s.cerr = { k: s.hits, v: (Math.random() * 2 - 1) * lv([55, 30, 12]) };
  ty += s.cerr.v;
  const d = ty - s.pd[1]; s.pd[1] = clamp(s.pd[1] + Math.sign(d) * Math.min(Math.abs(d), lv([4.6, 6.8, 9])), half, BK.H - half);
}

defGame('brk', 'move', {
  name: 'ブロック崩し対戦',
  desc: 'お菓子のブロックを、あいてより多くこわす。自分の後ろに落とすと減点。',
  hint: '<kbd>↑</kbd><kbd>↓</kbd>（または <kbd>W</kbd><kbd>S</kbd>）でパドルを動かす。マウスを乗せるとマウスでも動かせる',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#fff6ea"/>${[...Array(3)].map((_, c) => [...Array(5)].map((_, r) => `<rect x="${92 + c * 20}" y="${8 + r * 21}" width="17" height="18" rx="5" fill="${['#ffd0e0', '#c8ecff', '#ffd84d'][(r + c) % 3]}" stroke="#3b2350" stroke-width="2.5"/>`).join('')).join('')}<rect x="12" y="40" width="9" height="40" rx="4" fill="#45bdf7" stroke="#3b2350" stroke-width="2.5"/><rect x="219" y="30" width="9" height="40" rx="4" fill="#ff6f9f" stroke="#3b2350" stroke-width="2.5"/><circle cx="60" cy="50" r="7" fill="#45bdf7" stroke="#3b2350" stroke-width="2.5"/><circle cx="186" cy="80" r="7" fill="#ff6f9f" stroke="#3b2350" stroke-width="2.5"/>${placed(face(0, true), 24, 76, 38)}${placed(face(1), 178, 4, 38)}</svg>`,
  modes: [
    { name: 'ブロック得点', desc: 'こわしたブロック1個で1点（かたいブロックは2回）。落としたら −2点。時間内に多いほうの勝ち。' },
    { name: 'ゴールねらい', desc: 'ブロックはじゃまもの。あいての後ろにボールを通したら1点。' },
    { name: 'アイテム', desc: '★は +5点、緑はパドルが大きく、紫はボールが増える。' },
  ],
  opts: [{ k: 'len', label: '長さ', vals: [0, 1, 2], def: 1, fmt: v => ['みじかい', 'ふつう', 'ながい'][v], note: 'ブロック得点・アイテムは 45／60／90秒、ゴールねらいは 3／5／7点先取' }],
  rules: '<p>どちらのボールでも打ち返せますが、ブロックをこわした点は、そのボールの持ち主に入ります。ボールの色が持ち主です。</p><p>ブロックが全部なくなったら、新しいブロックが出てきます。</p>',
  solo: 'CPU のいちごと対戦します。',
  begin(s) {
    const L = s.opt.len;
    Object.assign(s, { pts: [0, 0], t: [45, 60, 90][L], total: [45, 60, 90][L], to: [3, 5, 7][L], pd: [BK.H / 2, BK.H / 2], big: [0, 0], balls: [], bl: [], brk: 0, hits: 0, fx: [], cd: 150, rs: 1 });
    s.bl = bkBlocks(s); bkBall(s, 0); bkBall(s, 1); ev(s, 'start');
  },
  act(s, p, a) { if (a.k === 'pos' && p === 1 && s.st === 'play') { if (a.rs === s.rs) s.pd[1] = num(a.y, BK.PH, BK.H - BK.PH); } return false; },
  sec() { const s = S; if (s.mode === 1 || s.cd > 0) return; if (--s.t <= 0) { s.t = 0; const [a, b] = s.pts; rtEnd(s, a === b ? 'draw' : a > b ? 0 : 1); } },
  tick() {
    const s = S;
    if (role !== 'host') {
      if (s.st !== 'play') return;
      if (bkRs !== s.rs || bkMine == null) { bkRs = s.rs; bkMine = s.pd[1]; }
      bkMine = bkMove(bkMine, bkHalf(s, 1)); rtSend({ k: 'pos', y: Math.round(bkMine), rs: s.rs }); return;
    }
    if (s.st !== 'play') return;
    s.pd[0] = bkMove(s.pd[0], bkHalf(s, 0)); if (SOLO) bkCpu(s);
    for (let p = 0; p < 2; p++) if (s.big[p] > 0) s.big[p]--;
    if (!rtCount(s)) { push(); return; }
    const { W, H, X, PW, R } = BK, n = 3;
    for (let bi = s.balls.length - 1; bi >= 0; bi--) {
      const b = s.balls[bi];
      if (!b.on) { b.y = s.pd[b.o]; if (--b.w <= 0) b.on = 1; continue; }
      for (let k = 0; k < n; k++) {
        const ox = b.x, oy = b.y;
        b.x += b.vx / n; b.y += b.vy / n;
        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
        if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy); }
        /* ブロック */
        const ch = bkCell(b.x + Math.sign(b.vx) * R, b.y), cv = bkCell(b.x, b.y + Math.sign(b.vy) * R);
        if (ch >= 0 && s.bl[ch]) { bkHit(s, b, ch); b.vx = -b.vx; b.x = ox; }
        else if (cv >= 0 && s.bl[cv]) { bkHit(s, b, cv); b.vy = -b.vy; b.y = oy; }
        /* パドル */
        for (let p = 0; p < 2; p++) {
          const px = X[p], half = bkHalf(s, p), toward = p === 0 ? b.vx < 0 : b.vx > 0;
          if (!toward || Math.abs(b.x - px) > PW / 2 + R || Math.abs(b.y - s.pd[p]) > half + R) continue;
          const ang = clamp((b.y - s.pd[p]) / half, -1, 1) * 1.0, sp = Math.min(13, Math.hypot(b.vx, b.vy) + .12);
          b.vx = (p ? -1 : 1) * sp * Math.cos(ang); b.vy = sp * Math.sin(ang); b.x = px + (p ? -1 : 1) * (PW / 2 + R + 1);
          s.hits++; ev(s, 'wall');
        }
      }
      if (b.x < -R * 2 || b.x > W + R * 2) {
        const side = b.x < 0 ? 0 : 1;
        if (s.mode === 1) { bkGain(s, 1 - side, 1); ev(s, 'goal'); if (s.pts[1 - side] >= s.to) { rtEnd(s, 1 - side); push(); return; } }
        else { bkGain(s, side, -2); ev(s, 'bad'); }
        if (b.extra) s.balls.splice(bi, 1); else bkBall(s, b.o, bi);
      }
    }
    push();
  },
  build() { rtSetup(BK.W, BK.H, 'ブロック崩しの台'); bkMine = null; bkRs = -1; },
  render() {},
  draw() {
    const s = S, { W, H, X, PW, R, BX, BY, CW, CH } = BK, x = rtCtx(W, H); if (!x) return;
    x.fillStyle = '#fff6ea'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#e8f6ff'; x.fillRect(0, 0, BX - 20, H); x.fillStyle = '#ffeef4'; x.fillRect(BX + BK.C * CW + 20, 0, W, H);
    x.fillStyle = 'rgba(201,181,245,.35)'; for (let i = 0; i < W; i += 36) for (let j = 0; j < H; j += 36) if ((i + j) % 72 === 0) { x.beginPath(); x.arc(i + 18, j + 18, 3, 0, 7); x.fill(); }
    /* ブロック */
    for (let i = 0; i < s.bl.length; i++) {
      const v = s.bl[i]; if (!v) continue;
      const c = i % BK.C, r = Math.floor(i / BK.C), bx = BX + c * CW + 3, by = BY + r * CH + 3, bw = CW - 6, bh = CH - 6;
      x.fillStyle = BK_COL[v === 2 ? 1 : v === 1 ? 2 : v]; x.strokeStyle = PLUM; x.lineWidth = 3;
      x.beginPath(); x.roundRect(bx, by, bw, bh, 9); x.fill(); x.stroke();
      if (v === 2) { x.strokeStyle = 'rgba(59,35,80,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx + 6, by + bh / 2); x.lineTo(bx + bw - 6, by + bh / 2); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.roundRect(bx + 5, by + 5, bw * .4, 6, 3); x.fill();
      const mark = v === 3 ? '★' : v === 4 ? '⇕' : v === 5 ? '●●' : '';
      if (mark) { x.fillStyle = PLUM; x.font = '17px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(mark, bx + bw / 2, by + bh / 2 + 2); x.textBaseline = 'alphabetic'; }
    }
    /* 点数と時間 */
    x.font = '40px "Mochiy Pop One",sans-serif'; x.textAlign = 'center';
    x.fillStyle = COL[0]; x.fillText(s.pts[0], (BX - 20) / 2 + 10, 56); x.fillStyle = COL[1]; x.fillText(s.pts[1], (W + BX + BK.C * CW + 20) / 2 - 10, 56);
    x.font = '16px "Mochiy Pop One",sans-serif'; x.fillStyle = PLUM;
    x.fillText(s.mode === 1 ? `${s.to}点先取` : `のこり ${s.t}秒`, W / 2, H - 4);
    const pd = s.pd.slice(); if (role === 'guest' && bkMine != null && bkRs === s.rs) pd[1] = bkMine;
    for (let p = 0; p < 2; p++) {
      const half = bkHalf(s, p), px = X[p];
      x.fillStyle = COL[p]; x.strokeStyle = PLUM; x.lineWidth = 4; x.beginPath(); x.roundRect(px - PW / 2, pd[p] - half, PW, half * 2, 7); x.fill(); x.stroke();
      rtFace(x, p, px + (p ? -40 : 40), pd[p], 42, s.win === p);
      if (p === me()) rtYou(x, px + (p ? -40 : 40), pd[p] - 30);
    }
    for (const b of s.balls) {
      x.globalAlpha = b.on ? 1 : .5;
      x.fillStyle = COL[b.o]; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(b.x - 3, b.y - 3, 2.5, 0, 7); x.fill();
      x.globalAlpha = 1;
    }
    rtCountText(x, s, W, H);
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}点　${youOr(1)} ${s.pts[1]}点`; },
});
