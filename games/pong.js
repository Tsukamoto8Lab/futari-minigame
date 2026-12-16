/* =====================================================
   15. おもち卓球
   - 左右のラケットで、ボールを打ち返し合う。後ろにそらしたら、あいての1点
   - ラケットに当たった位置で、打ち返す角度が変わる（はしっこで打つと鋭く返る）
   ===================================================== */
const PG = { W: 900, H: 500, X: [42, 858], PW: 16, PH: 56, R: 10, SPD: 7.5, KS: 9, MS: 14 };
let pgMine = null, pgRs = -1;
function pgServe(s, toward, i = 0) {
  const a = (Math.random() * .8 - .4), dir = toward === 0 ? -1 : 1, sp = PG.SPD;
  s.balls[i] = { x: PG.W / 2, y: PG.H / 2 + (Math.random() * 160 - 80), vx: dir * sp * Math.cos(a), vy: sp * Math.sin(a), on: 1, w: 0 };
}
function pgReset(s, toward) {
  s.ph = 'cd'; s.cd = 70; s.rally = 0; s.ph2 = [PG.PH, PG.PH]; s.rs++;
  s.balls = [];
  pgServe(s, toward, 0);
  if (s.mode === 2) { pgServe(s, 1 - toward, 1); s.balls[1].on = 0; s.balls[1].w = 60; }
}
/* 自分のラケットを動かす（キーかマウス） */
function pgMove(y, half) {
  const { dy } = rtDir();
  if (dy) y += dy * PG.KS;
  else if (rtPtr) { const d = rtPtr.y - y; y += Math.sign(d) * Math.min(Math.abs(d), PG.MS); }
  return clamp(y, half, PG.H - half);
}
function pgCpu(s) {
  const half = s.ph2[1], { W, H } = PG;
  /* いちばん早くこちらに来るボールの、届く高さを予想する */
  let ty = H / 2, best = 1e9;
  for (const b of s.balls) {
    if (!b.on || b.vx <= 0) continue;
    const t = (PG.X[1] - b.x) / b.vx; if (t < 0 || t > best) continue;
    if (CL === 0 && b.x < W * .45) continue;
    let y = b.y + b.vy * t; const P = 2 * (H - 2 * PG.R);
    y = ((y - PG.R) % P + P) % P; y = y > P / 2 ? P - y : y; y += PG.R;
    best = t; ty = y;
  }
  if (!s.cpuErr || s.cpuErr.k !== s.rally + '-' + s.rs) s.cpuErr = { k: s.rally + '-' + s.rs, v: (Math.random() * 2 - 1) * lv([60, 34, 14]) + (CL === 2 ? (Math.random() < .5 ? -1 : 1) * half * .45 : 0) };
  ty += s.cpuErr.v;
  const d = ty - s.pd[1]; s.pd[1] = clamp(s.pd[1] + Math.sign(d) * Math.min(Math.abs(d), lv([5, 7.2, 9.5])), half, H - half);
}
function pgPoint(s, scorer) {
  s.pts[scorer]++; s.last = scorer; ev(s, 'goal');
  if (s.pts[scorer] >= s.to) { rtEnd(s, scorer); return true; }
  return false;
}

defGame('pong', 'move', {
  name: 'おもち卓球',
  desc: 'ラケットでボールを打ち返し合う。はしっこで打つと鋭い球が返る。',
  hint: '<kbd>↑</kbd><kbd>↓</kbd>（または <kbd>W</kbd><kbd>S</kbd>）でラケットを動かす。マウスを台の上に乗せると、マウスでも動かせる',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#3fae7c"/><rect x="4" y="4" width="232" height="112" rx="6" fill="none" stroke="#fff" stroke-width="3"/><line x1="120" y1="4" x2="120" y2="116" stroke="#fff" stroke-width="4" stroke-dasharray="8 7"/><rect x="18" y="34" width="12" height="50" rx="6" fill="#45bdf7" stroke="#3b2350" stroke-width="3"/><rect x="210" y="46" width="12" height="50" rx="6" fill="#ff6f9f" stroke="#3b2350" stroke-width="3"/><circle cx="150" cy="56" r="8" fill="#fff" stroke="#3b2350" stroke-width="3"/>${placed(face(0, true), 36, 70, 40)}${placed(face(1), 164, 12, 40)}</svg>`,
  modes: [
    { name: 'ふつうの試合', desc: '打ち合うほど、少しずつ速くなる。' },
    { name: '加速ラリー', desc: '1回打つごとにぐんぐん速くなり、ラケットも小さくなる。' },
    { name: '2球ラリー', desc: 'ボールが2つ。片方に気を取られると、もう片方を落とす。' },
  ],
  opts: [{ k: 'to', label: '何点先取', vals: [5, 7, 11], def: 1, fmt: v => `${v}点` }],
  rules: '<p>ボールを打ち返し合い、あいての後ろにそらしたら1点。ラケットの真ん中で打つとまっすぐ、はしっこで打つと角度がついて返ります。</p>',
  solo: 'CPU のいちごと対戦します。「つよい」は、ラケットのはしで打って角度をつけてきます。',
  begin(s) {
    Object.assign(s, { pts: [0, 0], to: [5, 7, 11][s.opt.to], pd: [PG.H / 2, PG.H / 2], ph2: [PG.PH, PG.PH], balls: [], rs: 0, last: -1, cpuErr: null });
    pgReset(s, rnd(2)); ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k === 'pos' && p === 1 && s.st === 'play') { if (a.rs === s.rs) s.pd[1] = num(a.y, s.ph2[1], PG.H - s.ph2[1]); return false; }
    return false;
  },
  tick() {
    const s = S;
    if (role !== 'host') {
      if (s.st !== 'play') return;
      if (pgRs !== s.rs || pgMine == null) { pgRs = s.rs; pgMine = s.pd[1]; }
      pgMine = pgMove(pgMine, s.ph2[1]);
      rtSend({ k: 'pos', y: Math.round(pgMine), rs: s.rs });
      return;
    }
    if (s.st !== 'play') return;
    s.pd[0] = pgMove(s.pd[0], s.ph2[0]);
    if (SOLO) pgCpu(s);
    if (s.ph === 'cd') { if (--s.cd <= 0) { s.ph = 'play'; ev(s, 'start'); } push(); return; }
    if (s.ph === 'pt') { if (--s.cd <= 0) pgReset(s, 1 - s.last); push(); return; }
    const { W, H, X, PW, R } = PG, n = 4;
    for (const [bi, b] of s.balls.entries()) {
      if (!b.on) { if (--b.w <= 0) b.on = 1; continue; }
      for (let k = 0; k < n; k++) {
        b.x += b.vx / n; b.y += b.vy / n;
        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
        if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy); }
        for (let p = 0; p < 2; p++) {
          const px = X[p], half = s.ph2[p], toward = p === 0 ? b.vx < 0 : b.vx > 0;
          if (!toward || Math.abs(b.x - px) > PW / 2 + R || Math.abs(b.y - s.pd[p]) > half + R) continue;
          const off = clamp((b.y - s.pd[p]) / half, -1, 1), ang = off * 1.05;
          s.rally++;
          const inc = s.mode === 1 ? .85 : .32, sp = Math.min(s.mode === 1 ? 22 : 17, Math.hypot(b.vx, b.vy) + inc);
          b.vx = (p === 0 ? 1 : -1) * sp * Math.cos(ang); b.vy = sp * Math.sin(ang);
          b.x = px + (p === 0 ? 1 : -1) * (PW / 2 + R + 1);
          if (s.mode === 1) s.ph2[p] = Math.max(30, s.ph2[p] - 3);
          ev(s, 'hit');
        }
      }
      if (b.x < -R * 2 || b.x > W + R * 2) {
        const scorer = b.x < 0 ? 1 : 0;
        if (pgPoint(s, scorer)) { push(); return; }
        if (s.mode === 2) { pgServe(s, 1 - scorer, bi); s.balls[bi].on = 0; s.balls[bi].w = 50; s.balls[bi].x = W / 2; }
        else { s.ph = 'pt'; s.cd = 60; break; }
      }
    }
    push();
  },
  build() { rtSetup(PG.W, PG.H, '卓球台'); pgMine = null; pgRs = -1; },
  render() {},
  draw() {
    const s = S, { W, H, X, PW, R } = PG, x = rtCtx(W, H); if (!x) return;
    /* 台 */
    x.fillStyle = '#3fae7c'; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < W; i += 60) x.fillRect(i, 0, 30, H);
    x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(10, 10, W - 20, H - 20);
    x.lineWidth = 3; x.beginPath(); x.moveTo(10, H / 2); x.lineTo(W - 10, H / 2); x.stroke();
    x.setLineDash([12, 10]); x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); x.setLineDash([]);
    /* 点数 */
    x.font = '64px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.35)';
    x.fillText(s.pts[0], W / 2 - 90, 90); x.fillText(s.pts[1], W / 2 + 90, 90);
    x.font = '16px "Mochiy Pop One",sans-serif'; x.fillText(`${s.to}点先取${s.rally > 2 ? `　ラリー ${s.rally}` : ''}`, W / 2, H - 22);
    /* ラケット */
    const pd = s.pd.slice(); if (role === 'guest' && pgMine != null && s.rs === pgRs) pd[1] = pgMine;
    for (let p = 0; p < 2; p++) {
      const half = s.ph2[p], px = X[p];
      x.fillStyle = 'rgba(0,0,0,.15)'; x.beginPath(); x.roundRect(px - PW / 2 + 4, pd[p] - half + 6, PW, half * 2, 8); x.fill();
      x.fillStyle = COL[p]; x.strokeStyle = PLUM; x.lineWidth = 4; x.beginPath(); x.roundRect(px - PW / 2, pd[p] - half, PW, half * 2, 8); x.fill(); x.stroke();
      rtFace(x, p, px + (p ? -44 : 44), pd[p], 46, s.last === p && s.ph === 'pt' || s.win === p);
      if (p === me()) rtYou(x, px + (p ? -44 : 44), pd[p] - 32);
    }
    /* ボール */
    for (const b of s.balls) {
      if (!b.on) { x.globalAlpha = .35; }
      x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.arc(b.x + 4, b.y + 6, R, 0, 7); x.fill();
      x.fillStyle = '#fffdfa'; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#ffb36b'; x.beginPath(); x.arc(b.x - 3, b.y - 3, 3.2, 0, 7); x.fill();
      x.globalAlpha = 1;
    }
    if (s.ph === 'cd') rtText(x, s.rs === 1 ? 'よーい…' : 'サーブ！', W / 2, H / 2, 54);
    if (s.ph === 'pt') rtText(x, (s.last === me() ? 'あなた' : NAMES[s.last]) + 'の1点！', W / 2, H / 2, 48, COL[s.last]);
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}点　${youOr(1)} ${s.pts[1]}点`; },
});
