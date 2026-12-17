/* =====================================================
   28. 障害物レース
   - 2人がそれぞれのレーンを自動で走る。ハードルはジャンプ、バーはしゃがんでよける
   - ぶつかると少しの間スピードが落ちる。先にゴールしたほうの勝ち
   自分の走りは自分のPCで計算して、位置だけを送る（ジャンプの反応が遅れないように）
   ===================================================== */
const RN = { W: 900, H: 520, LANE: 250, GROUND: 200, SPD: 4.6, G: .62, JV: -11.5, HH: 54, DH: 28 };
let rnMe = null, rnCpu = null, rnKey = '', rnJump = false, rnDash = false, rnWired = false;
function rnCourse(s) {
  const L = s.len, ob = []; let x = 420;
  while (x < L - 200) {
    const r = Math.random();
    let t = 0;
    if (s.mode >= 1 && r < .38) t = 1;
    ob.push([Math.round(x), t]);
    if (s.mode === 2 && Math.random() < .4) ob.push([Math.round(x + 90 + Math.random() * 40), 2, Math.random() < .5 ? 1 : 0]);
    if (t === 0 && Math.random() < .18) { x += 110; ob.push([Math.round(x), 0]); }
    x += 220 + Math.random() * 200;
  }
  return ob;
}
const rnNew = () => ({ x: 60, y: 0, vy: 0, duck: 0, st: 0, done: {}, dash: 0, dt: 0, fin: 0 });
/* 1コマ分すすめる。inp = { jump, duck, dash } */
function rnStep(r, s, inp) {
  if (r.fin) return;
  const onGround = r.y >= 0;
  if (inp.jump && onGround && !r.duck) { r.vy = RN.JV; ev(s, 'drop'); }
  r.duck = inp.duck && onGround ? 1 : 0;
  if (inp.dash && r.dash > 0 && r.dt <= 0) { r.dash--; r.dt = 70; ev(s, 'ok'); }
  r.vy += RN.G; r.y = Math.min(0, r.y + r.vy); if (r.y >= 0) r.vy = 0;
  let sp = RN.SPD; if (r.st > 0) { r.st--; sp = 1.4; } if (r.dt > 0) { r.dt--; sp += 3.4; }
  r.x += sp;
  const h = r.duck ? RN.DH : RN.HH, top = -r.y + h, bot = -r.y; // 地面からの高さ
  s.ob.forEach(([ox, t, hi], i) => {
    if (r.done[i] || Math.abs(ox - r.x) > 22) return;
    if (t === 2) { const cy = hi ? 70 : 24; if (bot < cy + 14 && top > cy - 14) { r.done[i] = 1; r.dash = Math.min(3, r.dash + 1); ev(s, 'ok'); } return; }
    const hit = t === 0 ? bot < 38 : top > 42;
    if (hit) { r.done[i] = 1; if (r.dt <= 0) { r.st = 45; ev(s, 'bad'); } }
  });
  if (r.x >= s.len) r.fin = 1;
}
const rnPack = r => [Math.round(r.x), Math.round(r.y), r.duck, r.st > 0 ? 1 : 0, r.dt > 0 ? 1 : 0, r.dash, r.fin];
function rnCpuInput(r, s) {
  const inp = { jump: false, duck: false, dash: false };
  const next = s.ob.map((o, i) => [o, i]).filter(([o, i]) => o[0] > r.x - 18 && !r.done[i] && o[1] !== 2).sort((a, b) => a[0][0] - b[0][0])[0];
  if (next) {
    const [[ox, t], i] = next, d = ox - r.x, speed = RN.SPD + (r.dt > 0 ? 3.4 : 0);
    if (r.plan == null || r.plan.i !== i) r.plan = { i, err: (Math.random() * 2 - 1) * lv([30, 16, 6]), miss: Math.random() < lv([.22, .08, .02]) };
    if (!r.plan.miss) {
      if (t === 0 && d < speed * 9 + 14 + r.plan.err && d > 0) inp.jump = true;
      if (t === 1 && d < 40 + Math.abs(r.plan.err) && d > -26) inp.duck = true;
    }
  }
  if (r.dash > 0 && Math.random() < lv([.005, .02, .05])) inp.dash = true;
  return inp;
}
function rnInput() { const inp = { jump: rnJump || keys.has('ArrowUp') || keys.has('KeyW') || keys.has('Space'), duck: keys.has('ArrowDown') || keys.has('KeyS'), dash: rnDash }; rnJump = false; rnDash = false; return inp; }

defGame('race', 'move', {
  name: '障害物レース',
  desc: 'ハードルをジャンプ、バーをしゃがんでよけて、先にゴールを目指す。',
  hint: '<kbd>Space</kbd> か <kbd>↑</kbd> でジャンプ、<kbd>↓</kbd> でしゃがむ、<kbd>→</kbd> でダッシュ（アイテムモード）。クリックでもジャンプ',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#fff2df"/><rect y="88" width="240" height="32" fill="#f7a76c"/><path d="M0 96 H240 M0 108 H240" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/><rect x="150" y="62" width="6" height="26" fill="#3b2350"/><rect x="186" y="62" width="6" height="26" fill="#3b2350"/><rect x="146" y="58" width="50" height="10" rx="4" fill="#ff6f9f" stroke="#3b2350" stroke-width="2.5"/>${placed(face(0, true), 70, 34, 48)}${placed(face(1), 10, 50, 40)}<path d="M64 70 h-14 M66 78 h-20" stroke="#3b2350" stroke-width="3" stroke-linecap="round"/></svg>`,
  modes: [
    { name: 'ジャンプだけ', desc: 'ハードルだけのコース。タイミングよく跳ぶ。' },
    { name: 'ジャンプ＋しゃがむ', desc: '頭の高さのバーも出てくる。跳ぶか、しゃがむか。' },
    { name: 'アイテム', desc: 'にんじんを取るとダッシュが使える（3回まで）。ダッシュ中は、ぶつかっても転ばない。' },
  ],
  opts: [{ k: 'len', label: 'コースの長さ', vals: [2000, 3200, 5000], def: 1, fmt: v => `${v / 100}m` }],
  rules: '<p>キャラは自動で走ります。ぶつかると少しの間スピードが落ちます。ダッシュ（アイテムモード）は → キーで使えます。</p>',
  solo: 'CPU のいちごと競走します。',
  begin(s) {
    s.len = [2000, 3200, 5000][s.opt.len]; s.ob = rnCourse(s); s.r = [rnPack(rnNew()), rnPack(rnNew())]; s.cd = 150; s.rk = s.gid; s.fin = [0, 0];
    rnMe = null; rnCpu = null; rnKey = ''; ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k === 'pos' && p === 1 && s.st === 'play' && a.rk === s.rk && Array.isArray(a.v)) {
      const v = a.v.map(x => num(x, -400, 99999)); s.r[1] = v;
      if (v[6] && !s.fin[1]) { s.fin[1] = 1; if (!s.fin[0]) rtEnd(s, 1); return true; }
    }
    return false;
  },
  tick() {
    const s = S; if (s.st !== 'play') return;
    if (!rnMe || rnKey !== s.gid + '-' + s.rk) { rnKey = s.gid + '-' + s.rk; rnMe = rnNew(); rnCpu = rnNew(); }
    if (role !== 'host') {
      if (s.cd > 0) return;
      rnStep(rnMe, s, rnInput());
      rtSend({ k: 'pos', rk: s.rk, v: rnPack(rnMe) });
      return;
    }
    if (!rtCount(s)) { push(); return; }
    rnStep(rnMe, s, rnInput()); s.r[0] = rnPack(rnMe);
    if (SOLO) { rnStep(rnCpu, s, rnCpuInput(rnCpu, s)); s.r[1] = rnPack(rnCpu); }
    if (s.r[0][6] && !s.fin[0]) { s.fin[0] = 1; if (!s.fin[1]) rtEnd(s, 0); }
    if (SOLO && s.r[1][6] && !s.fin[1]) { s.fin[1] = 1; if (!s.fin[0]) rtEnd(s, 1); }
    push();
  },
  enter() {
    if (!rnWired) {
      rnWired = true;
      addEventListener('keydown', e => { if (scene !== 'race' || e.repeat) return; if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) rnJump = true; if (['ArrowRight', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(e.code)) rnDash = true; });
    }
  },
  build() { rtSetup(RN.W, RN.H, '障害物レースのコース'); rnKey = ''; rnMe = null; const cv = $('#cv'); cv.addEventListener('pointerdown', () => { rnJump = true; }); },
  render() {},
  draw() {
    const s = S, { W, H, LANE, GROUND } = RN, x = rtCtx(W, H); if (!x) return;
    const m = me();
    x.fillStyle = '#fff2df'; x.fillRect(0, 0, W, H);
    for (let lane = 0; lane < 2; lane++) {
      const p = lane, oy = 20 + lane * LANE;
      const r = p === m && rnMe && role === 'guest' && s.st === 'play' ? rnPack(rnMe) : s.r[p];
      const cam = r[0] - 180;
      x.save(); x.beginPath(); x.rect(0, oy, W, LANE - 10); x.clip();
      const sky = x.createLinearGradient(0, oy, 0, oy + GROUND); sky.addColorStop(0, p ? '#ffe7f0' : '#e2f4ff'); sky.addColorStop(1, '#fff8ee'); x.fillStyle = sky; x.fillRect(0, oy, W, LANE);
      /* 遠くの丘と雲（ゆっくり流れる） */
      x.fillStyle = p ? '#ffd0e0' : '#cfeaff';
      for (let i = -1; i < 6; i++) { const hx = i * 260 - (cam * .3) % 260; x.beginPath(); x.ellipse(hx, oy + GROUND, 150, 60, 0, Math.PI, 0); x.fill(); }
      x.fillStyle = '#f7a76c'; x.fillRect(0, oy + GROUND, W, LANE - GROUND);
      x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; x.setLineDash([24, 18]); x.lineDashOffset = cam % 42;
      x.beginPath(); x.moveTo(0, oy + GROUND + 16); x.lineTo(W, oy + GROUND + 16); x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
      /* ゴール */
      const gx = s.len - cam; if (gx < W + 40) { x.fillStyle = '#fff'; for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? PLUM : '#fff'; x.fillRect(gx, oy + 40 + k * 20, 14, 20); } rtText(x, 'GOAL', gx + 7, oy + 26, 22); }
      /* 障害物 */
      s.ob.forEach(([ox, t, hi]) => {
        const sx = ox - cam; if (sx < -40 || sx > W + 40) return;
        const gy = oy + GROUND;
        if (t === 0) { x.fillStyle = PLUM; x.fillRect(sx - 12, gy - 36, 5, 36); x.fillRect(sx + 7, gy - 36, 5, 36); x.fillStyle = '#ff6f9f'; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.roundRect(sx - 16, gy - 40, 32, 10, 4); x.fill(); x.stroke(); }
        else if (t === 1) { x.fillStyle = PLUM; x.fillRect(sx - 16, gy - 110, 5, 110); x.fillRect(sx + 11, gy - 110, 5, 110); x.fillStyle = '#ffd84d'; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.roundRect(sx - 20, gy - 110, 40, 66, 6); x.fill(); x.stroke(); x.fillStyle = PLUM; x.font = '13px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.fillText('しゃがむ', sx, gy - 72); }
        else { const cy = gy - (hi ? 70 : 24); x.fillStyle = '#ff9a3c'; x.strokeStyle = PLUM; x.lineWidth = 2.5; x.beginPath(); x.moveTo(sx - 7, cy - 8); x.lineTo(sx + 7, cy - 8); x.lineTo(sx, cy + 14); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#5cc06e'; x.beginPath(); x.ellipse(sx - 3, cy - 13, 3, 6, -.4, 0, 7); x.ellipse(sx + 3, cy - 13, 3, 6, .4, 0, 7); x.fill(); }
      });
      /* ランナー */
      const [rx, ry, duck, st, dt] = r, sx = rx - cam, gy = oy + GROUND + ry;
      x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.ellipse(sx, oy + GROUND + 2, 22, 6, 0, 0, 7); x.fill();
      if (dt) { x.strokeStyle = COL[p]; x.lineWidth = 4; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(sx - 24 - k * 10, gy - 30 + k * 6); x.lineTo(sx - 40 - k * 14, gy - 30 + k * 6); x.stroke(); } }
      x.save(); x.translate(sx, gy); if (duck) x.scale(1.15, .55); if (st) x.rotate(Math.sin(Date.now() / 60) * .3);
      rtFace(x, p, 0, -26, 58, s.win === p); x.restore();
      if (p === m) rtYou(x, sx, gy - (duck ? 40 : 66));
      x.restore();
      /* レーンの名前と進み具合 */
      x.fillStyle = COL[p]; x.font = '15px "Mochiy Pop One",sans-serif'; x.textAlign = 'left'; x.fillText(`${p === m ? 'あなた' : NAMES[p]}　${Math.max(0, Math.round((s.len - r[0]) / 100))}m`, 14, oy + 22);
      if (s.mode === 2) { x.textAlign = 'right'; x.fillText('ダッシュ ' + '●'.repeat(r[5]) + '○'.repeat(3 - r[5]), W - 14, oy + 22); }
    }
    /* 進み具合のバー */
    x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.roundRect(200, 4, W - 400, 10, 5); x.fill();
    for (let p = 0; p < 2; p++) { const fx = 200 + (W - 400) * clamp(s.r[p][0] / s.len, 0, 1); x.fillStyle = COL[p]; x.beginPath(); x.arc(fx, 9, 8, 0, 7); x.fill(); x.strokeStyle = PLUM; x.lineWidth = 2; x.stroke(); }
    rtCountText(x, s, W, H);
  },
  result(s) { return s.win === 'draw' ? '' : `${youOr(s.win)} が先にゴール！`; },
});
