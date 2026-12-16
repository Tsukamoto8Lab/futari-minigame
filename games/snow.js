/* =====================================================
   25. 雪合戦
   - 自分の陣地（左右の半分）を動き回って、雪玉をあいてに当てる
   - 雪のかべに隠れると、雪玉を防げる
   ===================================================== */
const SN = { W: 900, H: 520, PR: 22, SPD: 3.6, BR: 8, BSPD: 9.5, CD: 32 };
const SN_WALLS = [[190, 110, 34, 96], [190, 314, 34, 96], [330, 222, 28, 76]];
let snMine = null, snRs = -1, snCool = 0, snSpace = false;
function snWalls(s) {
  const w = [];
  for (const [x, y, ww, h] of SN_WALLS) { w.push([x, y, ww, h, 3]); w.push([SN.W - x - ww, y, ww, h, 3]); }
  return w;
}
function snBlocked(s, x, y, r) { return s.walls.some(w => w[4] > 0 && x + r > w[0] && x - r < w[0] + w[2] && y + r > w[1] && y - r < w[1] + w[3]); }
function snStep(s, p, pos, dx, dy) {
  const { W, H, PR, SPD } = SN; if (dx && dy) { dx *= .7071; dy *= .7071; }
  const lo = p ? W / 2 + PR : PR, hi = p ? W - PR : W / 2 - PR;
  let nx = clamp(pos.x + dx * SPD, lo, hi), ny = clamp(pos.y + dy * SPD, PR, H - PR);
  if (!snBlocked(s, nx, pos.y, PR - 4)) pos.x = nx;
  if (!snBlocked(s, pos.x, ny, PR - 4)) pos.y = ny;
}
function snMove(s, p, pos) {
  const { dx, dy } = rtDir();
  snStep(s, p, pos, dx, dy);
  return dx || dy;
}
function snAim(s, p, from) {
  if (rtPtr) return { x: rtPtr.x, y: rtPtr.y };
  const o = s.pp[1 - p]; return { x: o.x, y: o.y };
}
function snThrow(s, p, ax, ay) {
  if (s.cool[p] > 0 || s.stun[p] > 30) return false;
  if (s.mode === 1 && s.ammo[p] <= 0) return false;
  const from = s.pp[p]; let dx = ax - from.x, dy = ay - from.y; const d = Math.hypot(dx, dy) || 1;
  dx /= d; dy /= d; if (p === 0 && dx < .15) dx = .15; if (p === 1 && dx > -.15) dx = -.15;
  const n = Math.hypot(dx, dy);
  s.bs.push({ x: from.x + dx / n * (SN.PR + 4), y: from.y + dy / n * (SN.PR + 4), vx: dx / n * SN.BSPD, vy: dy / n * SN.BSPD, o: p });
  s.cool[p] = SN.CD; if (s.mode === 1) s.ammo[p]--; ev(s, 'drop');
  return true;
}
function snCpu(s) {
  const me2 = s.pp[1], op = s.pp[0];
  if (!s.cpuT || Math.hypot(s.cpuT.x - me2.x, s.cpuT.y - me2.y) < 10 || Math.random() < .004) {
    /* かべの後ろ（右側）か、ランダムな場所へ */
    const ws = s.walls.filter(w => w[0] > SN.W / 2 && w[4] > 0);
    if (ws.length && Math.random() < lv([.3, .55, .7])) { const w = ws[rnd(ws.length)]; s.cpuT = { x: Math.min(SN.W - SN.PR, w[0] + w[2] + SN.PR + 8), y: w[1] + w[3] / 2 + (Math.random() * 40 - 20) }; }
    else s.cpuT = { x: SN.W / 2 + 60 + Math.random() * (SN.W / 2 - 100), y: 40 + Math.random() * (SN.H - 80) };
  }
  let dx = Math.sign(Math.round(s.cpuT.x - me2.x) / 6 | 0), dy = Math.sign(Math.round(s.cpuT.y - me2.y) / 6 | 0);
  /* 飛んでくる雪玉をよける（つよいほどよく見ている） */
  if (CL > 0) for (const b of s.bs) {
    if (b.o !== 0 || b.vx <= 0) continue;
    if (b.dg === undefined) b.dg = Math.random() < lv([0, .45, .75]) ? 1 : 0;
    if (!b.dg) continue;
    const t = (me2.x - b.x) / b.vx; if (t < 0 || t > lv([0, 22, 34])) continue;
    const yy = b.y + b.vy * t; if (Math.abs(yy - me2.y) < SN.PR + 12) { dy = yy < me2.y ? 1 : -1; if (me2.y > SN.H - 50) dy = -1; if (me2.y < 50) dy = 1; }
  }
  if (s.mode === 1 && s.ammo[1] <= 0) { dx = 0; dy = 0; }
  snStep(s, 1, me2, dx, dy);
  s.still[1] = dx || dy ? 0 : s.still[1] + 1;
  if (s.cool[1] <= 0 && Math.random() < lv([.02, .035, .06])) {
    const t = Math.abs(op.x - me2.x) / SN.BSPD, lead = CL === 2 ? t * .5 : 0;
    const err = (Math.random() * 2 - 1) * lv([70, 40, 18]);
    const ox = op.x + (s.lastV ? s.lastV.x * lead : 0), oy = op.y + (s.lastV ? s.lastV.y * lead : 0) + err;
    snThrow(s, 1, ox, oy);
  }
}

defGame('snow', 'move', {
  name: '雪合戦',
  desc: '雪のかべに隠れながら、雪玉をあいてに当てる。',
  hint: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> か矢印で動く。<kbd>Space</kbd> かクリックで投げる（マウスの方向へ。マウスが外にあるときは、あいてに向かって投げる）',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#eef7ff"/><circle cx="30" cy="20" r="3" fill="#cfe6fb"/><circle cx="200" cy="100" r="3" fill="#cfe6fb"/><rect x="70" y="40" width="22" height="50" rx="10" fill="#fff" stroke="#9cc8ec" stroke-width="4"/><rect x="148" y="30" width="22" height="50" rx="10" fill="#fff" stroke="#9cc8ec" stroke-width="4"/>${placed(face(0, true), 16, 48, 46)}${placed(face(1), 182, 30, 46)}<circle cx="122" cy="52" r="8" fill="#fff" stroke="#3b2350" stroke-width="3"/><path d="M96 66 Q108 50 114 54" stroke="#9cc8ec" stroke-width="3" fill="none" stroke-dasharray="4 4"/></svg>`,
  modes: [
    { name: 'ヒット先取', desc: '先に決まった回数だけ当てたほうの勝ち。雪玉は投げ放題。' },
    { name: '雪玉の補充', desc: '雪玉は5個まで。止まっていると少しずつたまる。投げるか、ためるか。' },
    { name: 'こわれるかべ', desc: '雪のかべは3回当たるとこわれる。隠れ場所がだんだん減る。' },
  ],
  opts: [{ k: 'to', label: '何回当てたら勝ち', vals: [3, 5, 7], def: 1, fmt: v => `${v}回` }],
  rules: '<p>自分の陣地（真ん中の線より手前）だけ動けます。雪玉は、真ん中のかべに当たると消えます。当てられると少しの間ふらふらして、その間は当たりません。</p>',
  solo: 'CPU のいちごと対戦します。「ふつう」以上は、飛んでくる雪玉をよけます。',
  begin(s) {
    Object.assign(s, { hits: [0, 0], to: [3, 5, 7][s.opt.to], pp: [{ x: 90, y: SN.H / 2 }, { x: SN.W - 90, y: SN.H / 2 }], bs: [], walls: snWalls(s), cool: [0, 0], stun: [0, 0], ammo: [5, 5], still: [0, 0], cd: 150, rs: (s.rs || 0) + 1, fx: [], cpuT: null, lastV: null });
    ev(s, 'start');
  },
  act(s, p, a) {
    if (s.st !== 'play' || p !== 1) return false;
    if (a.k === 'pos' && a.rs === s.rs) { s.pp[1].x = num(a.x, SN.W / 2 + SN.PR, SN.W - SN.PR); s.pp[1].y = num(a.y, SN.PR, SN.H - SN.PR); s.still[1] = a.st ? s.still[1] + 1 : 0; return false; }
    if (a.k === 'throw' && s.cd <= 0) { snThrow(s, 1, num(a.x, 0, SN.W), num(a.y, 0, SN.H)); return false; }
    return false;
  },
  tick() {
    const s = S;
    if (role !== 'host') {
      if (s.st !== 'play') return;
      if (snRs !== s.rs || !snMine) { snRs = s.rs; snMine = { ...s.pp[1] }; }
      const moving = s.stun[1] > 30 ? false : snMove(s, 1, snMine);
      rtSend({ k: 'pos', x: Math.round(snMine.x), y: Math.round(snMine.y), rs: s.rs, st: moving ? 0 : 1 });
      if (snCool > 0) snCool--;
      if ((snSpace || rtDown) && snCool <= 0 && s.cd <= 0) { const t = snAim(s, 1, snMine); send({ t: 'act', a: { k: 'throw', x: Math.round(t.x), y: Math.round(t.y) } }); snCool = SN.CD; rtDown = false; }
      return;
    }
    if (s.st !== 'play') return;
    const p0 = s.pp[0], b0 = { ...p0 };
    let mv = false;
    if (s.stun[0] <= 30) mv = snMove(s, 0, p0);
    s.lastV = { x: p0.x - b0.x, y: p0.y - b0.y };
    s.still[0] = mv ? 0 : s.still[0] + 1;
    if (SOLO && s.stun[1] <= 30 && s.cd <= 0) snCpu(s);
    for (let p = 0; p < 2; p++) {
      if (s.cool[p] > 0) s.cool[p]--; if (s.stun[p] > 0) s.stun[p]--;
      if (s.mode === 1 && s.still[p] > 0 && s.still[p] % 45 === 0 && s.ammo[p] < 5) s.ammo[p]++;
    }
    if (!rtCount(s)) { push(); return; }
    if ((snSpace || rtDown) && s.cool[0] <= 0) { const t = snAim(s, 0, p0); snThrow(s, 0, t.x, t.y); rtDown = false; }
    for (let i = s.bs.length - 1; i >= 0; i--) {
      const b = s.bs[i]; b.x += b.vx; b.y += b.vy;
      let dead = b.x < -20 || b.x > SN.W + 20 || b.y < -20 || b.y > SN.H + 20;
      for (const w of s.walls) if (!dead && w[4] > 0 && b.x > w[0] - SN.BR && b.x < w[0] + w[2] + SN.BR && b.y > w[1] - SN.BR && b.y < w[1] + w[3] + SN.BR) {
        dead = true; s.fx.push([Math.round(b.x), Math.round(b.y), 0]); ev(s, 'wall');
        if (s.mode === 2) { w[4]--; if (w[4] <= 0) ev(s, 'bad'); }
      }
      const o = 1 - b.o, op = s.pp[o];
      if (!dead && s.stun[o] <= 0 && Math.hypot(b.x - op.x, b.y - op.y) < SN.PR + SN.BR) {
        dead = true; s.hits[b.o]++; s.stun[o] = 70; s.fx.push([Math.round(b.x), Math.round(b.y), 1]); ev(s, 'hit');
        if (s.hits[b.o] >= s.to) { rtEnd(s, b.o); }
      }
      if (dead) s.bs.splice(i, 1);
    }
    if (s.fx.length > 8) s.fx.splice(0, s.fx.length - 8);
    push();
  },
  build() {
    rtSetup(SN.W, SN.H, '雪合戦の広場'); snMine = null; snRs = -1; snCool = 0;
  },
  enter() {
    snSpace = false;
    if (!snWired) { snWired = true; addEventListener('keydown', e => { if (e.code === 'Space' && scene === 'snow') snSpace = true; }); addEventListener('keyup', e => { if (e.code === 'Space') snSpace = false; }); addEventListener('blur', () => { snSpace = false; }); }
  },
  render() {},
  draw() {
    const s = S, { W, H, PR, BR } = SN, x = rtCtx(W, H); if (!x) return;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f4faff'); g.addColorStop(1, '#e3f1ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#d6e9fb'; for (let i = 0; i < 40; i++) { const px = (i * 137) % W, py = (i * 263) % H; x.beginPath(); x.arc(px, py, 2 + (i % 3), 0, 7); x.fill(); }
    x.strokeStyle = '#bcd8f3'; x.lineWidth = 4; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); x.setLineDash([]);
    for (const w of s.walls) {
      if (w[4] <= 0) continue;
      x.fillStyle = '#c4dcf5'; x.beginPath(); x.roundRect(w[0] + 3, w[1] + 6, w[2], w[3], 12); x.fill();
      x.fillStyle = '#fff'; x.strokeStyle = '#8fb9e3'; x.lineWidth = 3; x.beginPath(); x.roundRect(w[0], w[1], w[2], w[3], 12); x.fill(); x.stroke();
      if (s.mode === 2 && w[4] < 3) { x.strokeStyle = '#8fb9e3'; x.lineWidth = 2; x.beginPath(); x.moveTo(w[0] + 6, w[1] + 14); x.lineTo(w[0] + w[2] / 2, w[1] + w[3] / 2); x.lineTo(w[0] + w[2] - 5, w[1] + w[3] - 12); if (w[4] < 2) { x.moveTo(w[0] + w[2] - 4, w[1] + 10); x.lineTo(w[0] + 8, w[1] + w[3] - 20); } x.stroke(); }
    }
    const pp = s.pp.map(p => ({ ...p })); if (role === 'guest' && snMine && snRs === s.rs) pp[1] = snMine;
    const m = me();
    if (rtPtr && s.st === 'play') { const p = pp[m]; x.strokeStyle = 'rgba(59,35,80,.25)'; x.lineWidth = 3; x.setLineDash([6, 8]); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(rtPtr.x, rtPtr.y); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(rtPtr.x, rtPtr.y, 10, 0, 7); x.stroke(); }
    for (let p = 0; p < 2; p++) {
      const q = pp[p]; if (s.stun[p] > 0 && Math.floor(s.stun[p] / 5) % 2) x.globalAlpha = .4;
      x.fillStyle = 'rgba(59,35,80,.12)'; x.beginPath(); x.ellipse(q.x, q.y + PR * .8, PR, PR * .3, 0, 0, 7); x.fill();
      rtFace(x, p, q.x, q.y, PR * 2.4, s.win === p);
      x.globalAlpha = 1;
      if (p === m) rtYou(x, q.x, q.y - PR - 12);
      if (s.mode === 1) { for (let i = 0; i < 5; i++) { x.fillStyle = i < s.ammo[p] ? '#fff' : 'rgba(255,255,255,.3)'; x.strokeStyle = PLUM; x.lineWidth = 2; x.beginPath(); x.arc(q.x - 20 + i * 10, q.y + PR + 12, 4, 0, 7); x.fill(); x.stroke(); } }
    }
    for (const b of s.bs) { x.fillStyle = '#fff'; x.strokeStyle = PLUM; x.lineWidth = 2.5; x.beginPath(); x.arc(b.x, b.y, BR, 0, 7); x.fill(); x.stroke(); }
    for (const [fx, fy, h] of s.fx) { x.fillStyle = h ? 'rgba(255,111,159,.25)' : 'rgba(156,200,236,.3)'; x.beginPath(); x.arc(fx, fy, h ? 26 : 14, 0, 7); x.fill(); }
    x.font = '34px "Mochiy Pop One",sans-serif'; x.textAlign = 'center';
    for (let p = 0; p < 2; p++) { x.fillStyle = COL[p]; x.fillText(`${s.hits[p]} / ${s.to}`, p ? W - 90 : 90, 44); }
    rtCountText(x, s, W, H);
  },
  result(s) { return `${youOr(0)} ${s.hits[0]}回　${youOr(1)} ${s.hits[1]}回 当てた`; },
});
let snWired = false;
