/* =====================================================
   33. くずれる床
   - 空に浮かんだ床の上を、マス目に沿って動く
   - 床がくずれて、落ちたほうの負け。最後まで立っていた人の勝ち
   ===================================================== */
const FL2 = { W: 900, H: 520, CD: 9 };
let flTimers = [], flMineCd = 0, flLastDir = null;
const FL_D = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
function flN(s) { return [7, 9, 11][s.opt.size]; }
function flCrack(s, i, frames) { if (s.t[i] === 1) { s.t[i] = 2; flTimers[i] = frames; } }
function flMove(s, p, d) {
  const N = s.N, [r, c] = s.pp[p], [dr, dc] = FL_D[d] || [0, 0];
  if (!dr && !dc || s.cool[p] > 0 || s.dead[p]) return false;
  const nr = r + dr, nc = c + dc;
  if (nr < 0 || nc < 0 || nr >= N || nc >= N) return false;
  const o = 1 - p, [or, oc] = s.pp[o];
  if (nr === or && nc === oc) {
    if (s.mode !== 2 || s.dead[o]) return false;
    /* 体当たり：あいてを1マス押し出す */
    const pr = or + dr, pc = oc + dc;
    s.pp[o] = [pr, pc]; s.push = [o, s.f]; ev(s, 'hit');
    if (s.mode === 2 && s.t[r * N + c] === 1) flCrack(s, r * N + c, 24);
    s.pp[p] = [nr, nc]; s.stay[p] = 0; s.stay[o] = 0; s.cool[p] = FL2.CD + 4; s.cool[o] = Math.max(s.cool[o], 14);
    return true;
  }
  if (s.t[nr * N + nc] === 0) return false; // 穴には自分から入らない
  if (s.mode !== 1 && s.t[r * N + c] === 1) flCrack(s, r * N + c, 24);
  s.pp[p] = [nr, nc]; s.cool[p] = FL2.CD; s.stay[p] = 0; ev(s, 'drop');
  return true;
}
/* そこから行ける床の数（CPU 用） */
function flArea(s, r, c, block) {
  const N = s.N, seen = new Uint8Array(N * N), q = [[r, c]]; seen[r * N + c] = 1; let n = 0;
  while (q.length && n < 60) {
    const [a, b] = q.pop(); n++;
    for (const [dr, dc] of Object.values(FL_D)) {
      const x = a + dr, y = b + dc, k = x * N + y;
      if (x < 0 || y < 0 || x >= N || y >= N || seen[k] || s.t[k] !== 1 || (block && x === block[0] && y === block[1])) continue;
      seen[k] = 1; q.push([x, y]);
    }
  }
  return n;
}
function flCpu(s) {
  if (s.cool[1] > 0 || s.dead[1]) return;
  if (Math.random() < lv([.25, .12, .05])) return; // ときどき迷う
  const N = s.N, [r, c] = s.pp[1], o = s.pp[0];
  let best = null, bv = -1e9;
  const here = s.t[r * N + c];
  for (const [d, [dr, dc]] of Object.entries(FL_D)) {
    const nr = r + dr, nc = c + dc; if (nr < 0 || nc < 0 || nr >= N || nc >= N) continue;
    let v;
    if (nr === o[0] && nc === o[1]) {
      if (s.mode !== 2) continue;
      const pr = o[0] + dr, pc = o[1] + dc, out = pr < 0 || pc < 0 || pr >= N || pc >= N || s.t[pr * N + pc] === 0;
      v = out ? 999 : 2 + Math.random();
      if (CL === 0) v = Math.random() * 3;
    } else {
      const k = nr * N + nc; if (s.t[k] === 0) continue;
      v = (s.t[k] === 2 ? -20 : 0) + flArea(s, nr, nc, o) * (CL === 0 ? .3 : 1) + Math.random() * lv([8, 2, .5]);
      /* あいてから少しはなれる（体当たりモード） */
      if (s.mode === 2 && CL > 0) v += Math.min(3, Math.abs(nr - o[0]) + Math.abs(nc - o[1])) * .8;
    }
    if (v > bv) { bv = v; best = d; }
  }
  /* 足元がくずれそうでなければ、あまり動かない（動くほど床が減るので） */
  if (here === 1 && Math.random() > (s.mode === 1 ? .5 : lv([.1, .05, .035]))) return;
  if (best) flMove(s, 1, best);
}
const flDirKey = () => { const { dx, dy } = rtDir(); return dy < 0 ? 'up' : dy > 0 ? 'down' : dx < 0 ? 'left' : dx > 0 ? 'right' : null; };

defGame('fall', 'move', {
  name: 'くずれる床',
  desc: '空に浮かぶ床の上で、最後まで落ちなかったほうの勝ち。',
  hint: '<kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd>（または <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>）で1マスずつ動く。押しっぱなしで歩き続ける',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#dff2ff"/><ellipse cx="40" cy="24" rx="26" ry="9" fill="#fff"/><ellipse cx="200" cy="100" rx="30" ry="9" fill="#fff"/>${[...Array(4)].map((_, r) => [...Array(6)].map((_, c) => (r + c * 3) % 5 === 1 ? '' : `<rect x="${54 + c * 22}" y="${18 + r * 22}" width="19" height="15" rx="4" fill="${(r + c) % 2 ? '#ffd9e6' : '#d7f0ff'}" stroke="#3b2350" stroke-width="2"/><rect x="${54 + c * 22}" y="${31 + r * 22}" width="19" height="5" rx="2" fill="#b8a7e6"/>`).join('')).join('')}${placed(face(0, true), 54, 10, 34)}${placed(face(1), 150, 54, 34)}</svg>`,
  modes: [
    { name: '踏んだら落ちる', desc: '一度立った床は、はなれるとくずれる。逃げ道を残して動こう。' },
    { name: 'ランダム', desc: '床がランダムにひび割れて、少しして落ちる。ひびを見たら逃げる！' },
    { name: '体当たり', desc: '踏んだら落ちる＋あいてにぶつかると1マス押し出せる。' },
  ],
  opts: [{ k: 'size', label: '床の広さ', vals: [0, 1, 2], def: 1, fmt: v => ['7×7', '9×9', '11×11'][v] }],
  rules: '<p>床がなくなったマス（穴）には、自分からは入れません。同じ床に2秒半いると、その床にもひびが入ります。体当たりで押し出されたり、立っている床がくずれたりすると落ちます。</p>',
  solo: 'CPU のいちごと対戦します。「ふつう」以上は、広く動ける場所を選びます。',
  begin(s) {
    const N = flN(s); s.N = N; s.t = Array(N * N).fill(1); s.pp = [[N - 1, 0], [0, N - 1]]; s.cool = [0, 0]; s.dead = [0, 0]; s.cd = 150; s.f = 0; s.push = [-1, 0]; s.fallAt = [0, 0]; s.endAt = 0; s.stay = [0, 0];
    flTimers = Array(N * N).fill(0); flMineCd = 0; ev(s, 'start');
  },
  act(s, p, a) { if (a.k === 'mv' && p === 1 && s.st === 'play' && s.cd <= 0) { s.cool[1] = Math.max(0, s.cool[1] - 3); return flMove(s, 1, a.d); } return false; },
  tick() {
    const s = S; if (s.st !== 'play') return;
    if (role !== 'host') {
      if (flMineCd > 0) flMineCd--;
      const d = flDirKey(); if (d && flMineCd <= 0 && s.cd <= 0) { send({ t: 'act', a: { k: 'mv', d } }); flMineCd = FL2.CD; }
      return;
    }
    if (!rtCount(s)) { push(); return; }
    s.f++;
    for (let p = 0; p < 2; p++) if (s.cool[p] > 0) s.cool[p]--;
    const d = flDirKey(); if (d) flMove(s, 0, d);
    if (SOLO) flCpu(s);
    const N = s.N;
    /* 同じ床に長く立っていると、その床にもひびが入る（立ち止まり続けられないように） */
    if (s.mode !== 1) for (let p = 0; p < 2; p++) { if (s.dead[p]) continue; if (++s.stay[p] > 150) { const [r, c] = s.pp[p]; if (r >= 0 && c >= 0 && r < N && c < N) flCrack(s, r * N + c, 45); } }
    /* ひびの入った床を落とす */
    for (let i = 0; i < N * N; i++) if (s.t[i] === 2 && --flTimers[i] <= 0) { s.t[i] = 0; }
    if (s.mode === 1) {
      const rate = .012 + s.f / 60 * .004;
      if (Math.random() < rate) { const solid = s.t.map((v, i) => v === 1 ? i : -1).filter(i => i >= 0); if (solid.length) flCrack(s, solid[rnd(solid.length)], 70); }
    }
    /* 落ちたかどうか */
    for (let p = 0; p < 2; p++) {
      if (s.dead[p]) continue;
      const [r, c] = s.pp[p];
      if (r < 0 || c < 0 || r >= N || c >= N || s.t[r * N + c] === 0) { s.dead[p] = 1; s.fallAt[p] = s.f; ev(s, 'bad'); }
    }
    if (s.dead[0] || s.dead[1]) {
      if (!s.endAt) s.endAt = s.f + 50;
      if (s.f >= s.endAt) { s.endAt = 0; rtEnd(s, s.dead[0] && s.dead[1] ? 'draw' : s.dead[0] ? 1 : 0); }
    }
    push();
  },
  build() { rtSetup(FL2.W, FL2.H, 'くずれる床'); },
  render() {},
  draw() {
    const s = S, { W, H } = FL2, x = rtCtx(W, H); if (!x) return;
    const N = s.N, T = Math.min(52, Math.floor(440 / N)), ox = (W - N * T) / 2, oy = (H - N * T) / 2 + 6;
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#bfe6ff'); sky.addColorStop(1, '#f3e9ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const t = Date.now() / 1000;
    x.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 6; i++) { const cx = ((i * 190 + t * 12 * (1 + i % 3)) % (W + 200)) - 100, cy = 60 + (i * 83) % (H - 100); x.beginPath(); x.ellipse(cx, cy, 60, 18, 0, 0, 7); x.ellipse(cx + 30, cy - 10, 34, 16, 0, 0, 7); x.fill(); }
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const v = s.t[r * N + c]; if (!v) continue;
      let tx = ox + c * T, ty = oy + r * T;
      if (v === 2) { tx += Math.sin(t * 60 + r * 3 + c) * 2; }
      x.fillStyle = '#b8a7e6'; x.beginPath(); x.roundRect(tx + 2, ty + 8, T - 4, T - 6, 8); x.fill();
      x.fillStyle = v === 2 ? '#ffe7a8' : (r + c) % 2 ? '#ffd9e6' : '#d7f0ff'; x.strokeStyle = PLUM; x.lineWidth = 2.5;
      x.beginPath(); x.roundRect(tx + 2, ty + 2, T - 4, T - 8, 8); x.fill(); x.stroke();
      if (v === 2) { x.strokeStyle = PLUM; x.lineWidth = 2; x.beginPath(); x.moveTo(tx + T * .3, ty + 6); x.lineTo(tx + T * .5, ty + T * .4); x.lineTo(tx + T * .4, ty + T * .6); x.moveTo(tx + T * .5, ty + T * .4); x.lineTo(tx + T * .75, ty + T * .5); x.stroke(); }
    }
    for (let p = 0; p < 2; p++) {
      const [r, c] = s.pp[p], cx = ox + c * T + T / 2, cy = oy + r * T + T / 2 - 6;
      if (s.dead[p]) { const k = clamp(1 - (s.f - s.fallAt[p]) / 40, 0, 1); x.globalAlpha = k; x.save(); x.translate(cx, cy + (1 - k) * 60); x.rotate((1 - k) * 3); rtFace(x, p, 0, 0, T * 1.1 * Math.max(.3, k)); x.restore(); x.globalAlpha = 1; continue; }
      x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.ellipse(cx, cy + T * .38, T * .34, T * .1, 0, 0, 7); x.fill();
      rtFace(x, p, cx, cy, T * 1.15, s.win === p);
      if (p === me()) rtYou(x, cx, cy - T * .55);
    }
    x.font = '17px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.fillStyle = PLUM;
    x.fillText(['はなれた床はくずれる', '床にひびが入ったら逃げて！', 'ぶつかって押し出せ！'][s.mode], W / 2, 26);
    rtCountText(x, s, W, H);
  },
  result(s) { return s.win === 'draw' ? '2人同時に落ちました' : `${youOr(1 - s.win)} が落ちました`; },
});
