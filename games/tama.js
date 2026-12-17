/* =====================================================
   30. 玉入れ
   - 真ん中の高いかごに、玉を投げ入れる。入った数の多いほうの勝ち
   - 向きはマウス（または ↑↓）、強さは押している長さで決まる
   ===================================================== */
const TM = { W: 900, H: 520, GY: 478, RIM: 150, RW: 92, R: 10, G: .34, VMAX: 17.5, CD: 16 };
let tmAng = 55, tmCharge = -1, tmHold = false, tmMineX = null, tmKey = '', tmWired = false;
function tmBasketX(s) { return s.mode === 1 ? TM.W / 2 + Math.sin(s.f / 90) * 150 : TM.W / 2; }
function tmThrow(s, p, ang, pw) {
  if (s.cool[p] > 0) return false;
  ang = clamp(ang, 12, 86) * Math.PI / 180; pw = clamp(pw, .15, 1);
  const v = 6 + pw * (TM.VMAX - 6), dir = p ? -1 : 1, px = s.px[p];
  s.balls.push({ x: px + dir * 16, y: TM.GY - 46, vx: dir * v * Math.cos(ang), vy: -v * Math.sin(ang), o: p, t: 0 });
  s.cool[p] = TM.CD; ev(s, 'drop'); return true;
}
/* 投げたらどう飛ぶか（ねらいの点線用） */
function tmPath(s, p, ang, pw, n = 26) {
  const a = ang * Math.PI / 180, v = 6 + pw * (TM.VMAX - 6), dir = p ? -1 : 1, pts = [];
  let x = s.px[p] + dir * 16, y = TM.GY - 46, vx = dir * v * Math.cos(a), vy = -v * Math.sin(a);
  for (let i = 0; i < n * 3; i++) { vy += TM.G; vx += s.wind; x += vx; y += vy; if (i % 3 === 0) pts.push([x, y]); }
  return pts;
}
/* 投げたとき、かごの高さを下りながら通る位置と、そこまでのコマ数 */
function tmCross(s, p, ang, pw) {
  const a = ang * Math.PI / 180, v = 6 + pw * (TM.VMAX - 6), dir = p ? -1 : 1;
  let x = s.px[p] + dir * 16, y = TM.GY - 46, vx = dir * v * Math.cos(a), vy = -v * Math.sin(a);
  for (let i = 0; i < 400; i++) { const py = y; vy += TM.G; vx += s.wind; x += vx; y += vy; if (py < TM.RIM && y >= TM.RIM && vy > 0) return [x, i]; if (y > TM.GY) break; }
  return null;
}
/* その場所に落ちる強さを、くり返し試して探す */
function tmSolve(s, p, ang, tx) {
  let lo = 0, hi = 1;
  for (let k = 0; k < 18; k++) {
    const mid = (lo + hi) / 2, c = tmCross(s, p, ang, mid);
    const far = c ? (p ? tx - c[0] : c[0] - tx) : -1; // 正なら行きすぎ
    if (far > 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}
/* CPU も人と同じように、強さの分だけ「ためて」から投げる（1 フレームで 1/55 ずつたまる） */
function tmCpu(s) {
  const c = s.cc;
  if (c) { c.t++; s.cch = Math.min(c.pw, c.t / 55); if (c.t >= c.need) { tmThrow(s, 1, c.a, c.pw); s.cc = null; s.cch = -1; } return; }
  if (s.cool[1] > 0 || Math.random() > lv([.04, .06, .09])) return;
  const ang = 66 + (Math.random() * 8 - 4);
  const wind = s.wind; if (CL < 2) s.wind = 0; // よわい・ふつうは風を考えない
  let tx = tmBasketX(s), pw = tmSolve(s, 1, ang, tx);
  if (s.mode === 1 && CL >= 1) {
    for (let k = 0; k < 2; k++) {
      const cr = tmCross(s, 1, ang, pw); if (!cr) break;
      const ahead = cr[1] + Math.round(clamp(pw, .15, 1) * 55) + 2;
      tx = TM.W / 2 + Math.sin((s.f + ahead) / 90) * 150; pw = tmSolve(s, 1, ang, tx);
    }
  }
  s.wind = wind;
  pw = clamp(pw + (Math.random() * 2 - 1) * lv([.11, .055, .015]), .15, 1);
  s.cc = { a: ang, pw, need: Math.round(pw * 55), t: 0 }; s.cch = 0;
}

defGame('tama', 'move', {
  name: '玉入れ',
  desc: '高いかごに玉を投げ入れる。たくさん入れたほうの勝ち。',
  hint: 'マウスで向きを決めて、押している長さで強さを決める。キーボードなら <kbd>↑</kbd><kbd>↓</kbd> で向き、<kbd>Space</kbd> を押して離すと投げる。<kbd>←</kbd><kbd>→</kbd> で立ち位置を動かす',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#e9f7ff"/><rect y="104" width="240" height="16" fill="#9ed98f"/><rect x="117" y="40" width="6" height="64" fill="#c9a27a" stroke="#3b2350" stroke-width="2"/><path d="M96 26 h48 l-8 22 h-32z" fill="#fffdfa" stroke="#3b2350" stroke-width="3"/><path d="M100 30 l8 16 M112 30 l4 16 M128 30 l-4 16 M140 30 l-8 16" stroke="#cdbdf2" stroke-width="2"/><circle cx="110" cy="20" r="6" fill="#45bdf7" stroke="#3b2350" stroke-width="2"/><circle cx="130" cy="14" r="6" fill="#ff6f9f" stroke="#3b2350" stroke-width="2"/>${placed(face(0, true), 20, 66, 44)}${placed(face(1), 176, 66, 44)}</svg>`,
  modes: [
    { name: 'ふつう', desc: 'かごは止まっている。ねらいを決めて、たくさん投げる。' },
    { name: 'かごが動く', desc: 'かごが左右にゆっくり動く。タイミングを読んで投げる。' },
    { name: '風あり', desc: 'ときどき風向きが変わる。旗を見て、ねらいを調整。' },
  ],
  opts: [{ k: 'time', label: '時間', vals: [30, 45, 60], def: 1, fmt: v => `${v}秒` }],
  rules: '<p>玉はいくつでも投げられます（少しだけ間をあけて）。かごの口に上から入った玉が得点です。時間切れで多いほうの勝ち。</p>',
  solo: 'CPU のいちごと対戦します。「つよい」は動くかごや風も計算に入れます。',
  begin(s) {
    const T = [30, 45, 60][s.opt.time];
    Object.assign(s, { t: T, total: T, pts: [0, 0], px: [150, TM.W - 150], balls: [], cool: [0, 0], wind: 0, f: 0, cd: 150, rs: (s.rs || 0) + 1, pops: [], cc: null, cch: -1 });
    ev(s, 'start');
  },
  act(s, p, a) {
    if (p !== 1 || s.st !== 'play') return false;
    if (a.k === 'pos' && a.rs === s.rs) s.px[1] = num(a.x, TM.W / 2 + 120, TM.W - 40);
    if (a.k === 'throw' && s.cd <= 0) tmThrow(s, 1, num(a.a, 12, 86), num(a.v, 0, 1));
    return false;
  },
  sec() {
    const s = S; if (s.cd > 0) return;
    if (s.mode === 2 && s.t % 6 === 0) s.wind = Math.round((Math.random() * 2 - 1) * 9) / 100;
    if (--s.t <= 0) { s.t = 0; const [a, b] = s.pts; rtEnd(s, a === b ? 'draw' : a > b ? 0 : 1); }
  },
  tick() {
    const s = S; if (s.st !== 'play') return;
    if (tmKey !== s.gid + '-' + s.rs) { tmKey = s.gid + '-' + s.rs; tmMineX = null; tmCharge = -1; }
    const m = me();
    /* 自分の立ち位置・向き・ため */
    if (tmMineX == null) tmMineX = s.px[m];
    const { dx, dy } = rtDir();
    tmMineX = m ? clamp(tmMineX + dx * 4, TM.W / 2 + 120, TM.W - 40) : clamp(tmMineX + dx * 4, 40, TM.W / 2 - 120);
    if (rtPtr) { const ddx = (rtPtr.x - tmMineX) * (m ? -1 : 1), ddy = (TM.GY - 46) - rtPtr.y; tmAng = clamp(Math.atan2(ddy, Math.max(1, ddx)) * 180 / Math.PI, 12, 86); }
    else if (dy) tmAng = clamp(tmAng - dy * 1.2, 12, 86);
    const holding = tmHold || rtDown;
    if (holding && s.cd <= 0) { if (tmCharge < 0) tmCharge = 0; tmCharge = Math.min(1, tmCharge + 1 / 55); }
    let threw = null;
    if (!holding && tmCharge >= 0) { threw = { a: tmAng, v: tmCharge }; tmCharge = -1; }
    if (role !== 'host') {
      rtSend({ k: 'pos', x: Math.round(tmMineX), rs: s.rs });
      if (threw) send({ t: 'act', a: { k: 'throw', a: threw.a, v: threw.v } });
      return;
    }
    s.px[0] = tmMineX;
    if (!rtCount(s)) { push(); return; }
    s.f++;
    if (threw) tmThrow(s, 0, threw.a, threw.v);
    if (SOLO) tmCpu(s);
    for (let p = 0; p < 2; p++) if (s.cool[p] > 0) s.cool[p]--;
    const bx = tmBasketX(s), L = bx - TM.RW / 2, Rr = bx + TM.RW / 2, R = TM.R;
    for (let i = s.balls.length - 1; i >= 0; i--) {
      const b = s.balls[i], py = b.y;
      b.vy += TM.G; b.vx += s.wind; b.x += b.vx; b.y += b.vy; b.t++;
      /* かごの口に上から入った */
      if (py < TM.RIM && b.y >= TM.RIM && b.x > L + 6 && b.x < Rr - 6 && b.vy > 0) { s.pts[b.o]++; s.pops.push([Math.round(b.x), b.o, s.f]); if (s.pops.length > 6) s.pops.shift(); ev(s, 'ok'); s.balls.splice(i, 1); continue; }
      /* かごのふち（左右のはし）で跳ね返る */
      for (const ex of [L, Rr]) { const dx2 = b.x - ex, dy2 = b.y - TM.RIM, d = Math.hypot(dx2, dy2); if (d < R + 4 && d > 0) { const nx = dx2 / d, ny = dy2 / d, dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.7 * dot * nx; b.vy -= 1.7 * dot * ny; } b.x = ex + nx * (R + 4); b.y = TM.RIM + ny * (R + 4); } }
      /* かごの外側の面とポール */
      if (b.y > TM.RIM && b.y < TM.RIM + 56) { const k = (b.y - TM.RIM) / 56, wl = L + 12 * k, wr = Rr - 12 * k; if (b.x > wl - R && b.x < wl + 4 && b.vx > 0) { b.vx = -Math.abs(b.vx) * .5; } if (b.x < wr + R && b.x > wr - 4 && b.vx < 0) { b.vx = Math.abs(b.vx) * .5; } }
      if (b.y > TM.RIM + 56 && Math.abs(b.x - bx) < R + 4) { b.vx = (b.x < bx ? -1 : 1) * Math.abs(b.vx) * .6; b.x = bx + (b.x < bx ? -1 : 1) * (R + 4); }
      if (b.y > TM.GY - R) { b.y = TM.GY - R; b.vy *= -.35; b.vx *= .7; }
      if (b.t > 260 || b.x < -40 || b.x > TM.W + 40) s.balls.splice(i, 1);
    }
    push();
  },
  enter() {
    tmHold = false;
    if (!tmWired) { tmWired = true; addEventListener('keydown', e => { if (e.code === 'Space' && scene === 'tama') tmHold = true; }); addEventListener('keyup', e => { if (e.code === 'Space') tmHold = false; }); addEventListener('blur', () => { tmHold = false; }); }
  },
  build() { rtSetup(TM.W, TM.H, '玉入れの校庭'); tmMineX = null; tmKey = ''; },
  render() {},
  draw() {
    const s = S, { W, H, GY, RIM, RW, R } = TM, x = rtCtx(W, H); if (!x) return;
    const m = me();
    const sky = x.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#d9f0ff'); sky.addColorStop(1, '#f5fbff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    /* 万国旗 */
    x.strokeStyle = '#b9a6e8'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 40); x.quadraticCurveTo(W / 2, 90, W, 40); x.stroke();
    for (let i = 1; i < 18; i++) { const fx = i * W / 18, fy = 40 + Math.sin(i / 18 * Math.PI) * 25; x.fillStyle = ['#ff9ec0', '#ffd84d', '#8fd7ff', '#9ed98f', '#c9b5f5'][i % 5]; x.beginPath(); x.moveTo(fx - 10, fy); x.lineTo(fx + 10, fy); x.lineTo(fx, fy + 18); x.closePath(); x.fill(); }
    x.fillStyle = '#9ed98f'; x.fillRect(0, GY, W, H - GY); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, GY + 2); x.lineTo(W, GY + 2); x.stroke();
    /* 風 */
    if (s.mode === 2) { x.fillStyle = PLUM; x.font = '18px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; const wv = Math.round(s.wind * 100); x.fillText(wv === 0 ? '風なし' : (wv < 0 ? '← ' : '') + '風 ' + Math.abs(wv) + (wv > 0 ? ' →' : ''), W / 2, 120); }
    /* かご */
    const bx = tmBasketX(s), L = bx - RW / 2, Rr = bx + RW / 2;
    x.fillStyle = '#c9a27a'; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.roundRect(bx - 5, RIM + 50, 10, GY - RIM - 50, 4); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(L, RIM); x.lineTo(Rr, RIM); x.lineTo(Rr - 12, RIM + 56); x.lineTo(L + 12, RIM + 56); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#cdbdf2'; x.lineWidth = 2; for (let k = 1; k < 6; k++) { const t = k / 6; x.beginPath(); x.moveTo(L + RW * t, RIM); x.lineTo(L + 12 + (RW - 24) * t, RIM + 56); x.stroke(); }
    x.strokeStyle = '#ff9ec0'; x.lineWidth = 6; x.beginPath(); x.moveTo(L, RIM); x.lineTo(Rr, RIM); x.stroke();
    for (const [px, o, f] of s.pops) { const age = s.f - f; if (age > 50) continue; x.globalAlpha = 1 - age / 50; rtText(x, '+1', px, RIM - 20 - age, 26, COL[o]); x.globalAlpha = 1; }
    /* 人 */
    for (let p = 0; p < 2; p++) {
      const px = p === m && tmMineX != null ? tmMineX : s.px[p];
      x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.ellipse(px, GY, 30, 7, 0, 0, 7); x.fill();
      rtFace(x, p, px, GY - 28, 64, s.win === p);
      if (p === m) rtYou(x, px, GY - 70);
      /* CPU がためている強さ */
      if (p !== m && s.cch >= 0 && s.st === 'play') { x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.roundRect(px - 30, GY + 10, 60, 10, 5); x.fill(); x.fillStyle = COL[p]; x.beginPath(); x.roundRect(px - 30, GY + 10, 60 * s.cch, 10, 5); x.fill(); }
    }
    /* ねらいの点線とため */
    if (s.st === 'play' && s.cd <= 0) {
      const p = m, px = tmMineX != null ? tmMineX : s.px[p];
      const save = s.px[p]; s.px[p] = px;
      const pts = tmPath(s, p, tmAng, tmCharge >= 0 ? tmCharge : .5, tmCharge >= 0 ? 24 : 7);
      s.px[p] = save;
      x.fillStyle = COL[p]; pts.forEach(([qx, qy], i) => { x.globalAlpha = 1 - i / pts.length; x.beginPath(); x.arc(qx, qy, 3.5, 0, 7); x.fill(); }); x.globalAlpha = 1;
      if (tmCharge >= 0) { x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.roundRect(px - 30, GY + 10, 60, 10, 5); x.fill(); x.fillStyle = COL[p]; x.beginPath(); x.roundRect(px - 30, GY + 10, 60 * tmCharge, 10, 5); x.fill(); }
    }
    for (const b of s.balls) { x.fillStyle = COL[b.o]; x.strokeStyle = PLUM; x.lineWidth = 2.5; x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(b.x - 3, b.y - 3, 3, 0, 7); x.fill(); }
    x.font = '40px "Mochiy Pop One",sans-serif'; x.textAlign = 'center';
    x.fillStyle = COL[0]; x.fillText(s.pts[0], 120, 110); x.fillStyle = COL[1]; x.fillText(s.pts[1], W - 120, 110);
    x.fillStyle = PLUM; x.font = '18px "Mochiy Pop One",sans-serif'; x.fillText(`のこり ${s.t}秒`, W / 2, H - 12);
    rtCountText(x, s, W, H);
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}個　${youOr(1)} ${s.pts[1]}個`; },
});
