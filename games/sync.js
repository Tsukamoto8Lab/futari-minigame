/* =====================================================
   77. シンクロジャンプ（協力）
   - 2人で同時にジャンプ！ タイミングがそろえば成功、どちらかがずれるとハートが減る
   - 時間は「ホストの時計」にそろえて判定する（hostNow）。押した瞬間の時刻を送るので、通信の遅れで不利にならない
   ===================================================== */
const SY = { W: 900, H: 520, GY: 430, LAG: 260, JUMP: 440, JH: 92 };
let syPress = [[], []], syCpuPlan = new Map(), syMyJump = -1e9, syWired = false, syLocalKey = '';
const syWin = s => [175, 175, 140][s.mode];
function syPer(s) { return Math.max(560, 1150 * Math.pow(.972, s.cnt)); }
const syBeat = s => 60000 / Math.min(138, 96 + s.cnt * 1.1);
const SY_BARS = ['2-2-', '0-1-', '2-01', '01-2', '2--2', '0-2-', '1-2-', '2020', '2121', '22--', '0101', '2-2-'];
function sySchedule(s, now) {
  const start = Math.max(s.base, now + 600);
  let last = s.q.length ? s.q[s.q.length - 1][0] : null;
  while (s.q.length < 6) {
    if (s.mode === 0) { last = last === null ? start : last + syPer(s); s.q.push([last, 2, s.nid++]); }
    else if (s.mode === 1) {
      const gap = (900 + Math.random() * 650) * Math.max(.6, Math.pow(.985, s.cnt));
      last = last === null ? start : last + gap; s.q.push([last, 2, s.nid++]);
      if (s.cnt > 4 && Math.random() < .22) { last += 470; s.q.push([last, 2, s.nid++]); }
    } else {
      /* 4拍ずつ。休みがあっても拍はずれないように、拍の時刻（grid）を別に持つ */
      const b = syBeat(s); if (s.grid == null || s.grid < now - b) s.grid = start - b;
      const bar = SY_BARS[rnd(Math.min(SY_BARS.length, 4 + Math.floor(s.cnt / 3)))];
      for (let k = 0; k < 4; k++) { s.grid += b; if (bar[k] !== '-') s.q.push([s.grid, +bar[k], s.nid++]); }
      last = s.grid;
    }
  }
}
function syTakePress(p, t, W) {
  const arr = syPress[p]; let bi = -1, bd = 1e9;
  arr.forEach((x, i) => { const d = Math.abs(x - t); if (d <= W && d < bd) { bd = d; bi = i; } });
  if (bi < 0) return null; const x = arr[bi]; arr.splice(bi, 1); return x - t;
}
function syPressAt(s, p, t) {
  if (s.st !== 'play') return;
  syPress[p].push(t); if (syPress[p].length > 12) syPress[p].shift();
  s.jt[p] = t;
}

defGame('sync', 'coop', {
  name: 'シンクロジャンプ',
  coop: true,
  desc: '2人で同時にジャンプ！ タイミングをそろえて、目標の回数をめざす。',
  hint: '<kbd>Space</kbd> か <kbd>↑</kbd>（またはクリック）でジャンプ。声で「せーの！」と合わせるのがコツ',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#fff0f6"/><rect y="98" width="240" height="22" fill="#c9b5f5"/><path d="M24 70 Q120 140 216 70" stroke="#ff9a3c" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="14" y="60" width="12" height="24" rx="4" fill="#3b2350"/><rect x="214" y="60" width="12" height="24" rx="4" fill="#3b2350"/>${placed(face(0, true), 66, 22, 46)}${placed(face(1, true), 128, 22, 46)}<path d="M70 82 q6 6 12 0 M150 82 q6 6 12 0" stroke="#3b2350" stroke-width="2" fill="none"/><text x="120" y="18" text-anchor="middle" font-size="14" font-weight="900" fill="#3b2350">せーの！</text></svg>`,
  modes: [
    { name: 'なわとび', desc: 'なわが下に来たら、2人でジャンプ。成功するほど、なわが速くなる。' },
    { name: 'ハードル', desc: '2人で並んで走る。ハードルが来たらジャンプ。連続ハードルもある。' },
    { name: 'リズム', desc: '音符に合わせて押す。「いっしょ」の音符は2人同時、色つきの音符はその人だけ。' },
  ],
  opts: [{ k: 'goal', label: '目標', vals: [20, 40, 60], def: 0, fmt: v => `${v}回` }],
  rules: '<p>ハートは2人で3つ。タイミングがずれるとハートが1つ減ります。目標の回数まで成功したらクリア！</p><p>2人の押したタイミングの差が小さいと「ぴったり！」。最後に、ぴったりの回数も出ます。</p>',
  solo: 'CPU のいちごが相棒です。「よわい」はタイミングが少しばらつきます。',
  begin(s) {
    const now = hostNow();
    Object.assign(s, { grid: null, goal: [20, 40, 60][s.opt.goal], cnt: 0, life: 3, q: [], nid: 1, base: now + 3200, t0: now, jt: [-1e9, -1e9], last: [], lastT: now, perfect: 0, both: 0, hit: -1e9, miss: -1e9 });
    syPress = [[], []]; syCpuPlan = new Map(); syMyJump = -1e9;
    sySchedule(s, now); ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k === 'jp' && p === 1 && s.st === 'play') { const now = hostNow(); syPressAt(s, 1, clamp(num(a.t, 0, 1e12), now - 900, now + 150)); return true; }
    return false;
  },
  tick() {
    const s = S; if (s.st !== 'play' || role !== 'host') return;
    const now = hostNow(), W = syWin(s);
    /* CPU の相棒 */
    if (SOLO) for (const [t, k, id] of s.q) {
      if (k === 0) continue;
      if (!syCpuPlan.has(id)) {
        const sd = lv([95, 60, 30]) * (s.mode === 2 ? .8 : 1); const g = (Math.random() + Math.random() + Math.random() - 1.5) * 2 * sd;
        syCpuPlan.set(id, Math.random() < lv([.07, .035, .01]) ? -1 : t + g);
      }
      const pt = syCpuPlan.get(id);
      if (pt > 0 && now >= pt) { syPressAt(s, 1, pt); syCpuPlan.set(id, 0); }
    }
    /* 判定（相手の時刻が届くのを少し待ってから） */
    while (s.q.length && now > s.q[0][0] + W + (SOLO ? 30 : SY.LAG)) {
      const [t, k, id] = s.q.shift(); syCpuPlan.delete(id);
      const need = k === 2 ? [0, 1] : [k], d = [null, null];
      for (const p of need) d[p] = syTakePress(p, t, W);
      const ok = need.every(p => d[p] !== null);
      let mark = ok ? 1 : 0;
      if (ok && k === 2) { s.both++; if (Math.abs(d[0] - d[1]) <= 45) { s.perfect++; mark = 2; } }
      s.last.push([Math.round(t), k, mark, d[0] === null ? 9999 : Math.round(d[0]), d[1] === null ? 9999 : Math.round(d[1])]); if (s.last.length > 5) s.last.shift();
      s.lastT = t;
      if (ok) { s.cnt++; s.hit = now; ev(s, mark === 2 ? 'goal' : 'ok'); }
      else {
        s.life--; s.miss = now; ev(s, 'bad');
        if (s.mode === 0) { s.q = []; s.base = now + 1500; syCpuPlan.clear(); }
      }
      if (s.cnt >= s.goal) { s.st = 'over'; s.win = 'clear'; ev(s, 'win'); break; }
      if (s.life <= 0) { s.st = 'over'; s.win = 'fail'; break; }
    }
    /* 使われなかった古い押し */
    for (const arr of syPress) while (arr.length && arr[0] < now - 2500) arr.shift();
    if (s.st === 'play') sySchedule(s, now);
    push();
  },
  enter() {
    if (!syWired) {
      syWired = true;
      addEventListener('keydown', e => { if (scene === 'sync' && !e.repeat && ['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); syJump(); } });
    }
  },
  build() { rtSetup(SY.W, SY.H, 'シンクロジャンプ'); syLocalKey = ''; $('#cv').addEventListener('pointerdown', () => syJump()); },
  render() {},
  draw() {
    const s = S, { W, H, GY } = SY, x = rtCtx(W, H); if (!x) return;
    const now = hostNow(), m = me();
    if (syLocalKey !== s.gid + '') { syLocalKey = s.gid + ''; syMyJump = -1e9; }
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, ['#fff0f6', '#e3f4ff', '#f3ecff'][s.mode]); bg.addColorStop(1, '#fffaf2'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const jumpY = p => { const t0 = p === m ? Math.max(syMyJump, s.jt[p]) : s.jt[p], u = (now - t0) / SY.JUMP; return u >= 0 && u <= 1 ? 4 * SY.JH * u * (1 - u) : 0; };
    const flashOk = now - s.hit < 350, flashBad = now - s.miss < 500;
    if (s.mode === 0) {
      /* なわとび：なわが下に来る時刻 = 予定の時刻 */
      x.fillStyle = '#c9b5f5'; x.fillRect(0, GY, W, H - GY);
      /* なわは「次の予定の時刻」にちょうど下に来るように回す。止まっているあいだは下で待つ */
      const next = s.q.length ? s.q[0][0] : null;
      let th = 0;
      if (next && s.st === 'play') { const per = Math.min(syPer(s), Math.max(1, next - s.lastT)), u = 1 - (next - now) / per; if (u > 0 && u < 1) th = 2 * Math.PI * u; }
      const back = Math.sin(th) > 0;
      const ropeY = GY + 10 - (1 + Math.cos(th)) / 2 * 0 - (1 - Math.cos(th)) / 2 * 330;
      const rope = () => { x.strokeStyle = '#ff9a3c'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(110, GY - 90); x.quadraticCurveTo(W / 2, ropeY * 2 - (GY - 90), W - 110, GY - 90); x.stroke(); };
      if (back) rope();
      for (let p = 0; p < 2; p++) { const cx = W / 2 + (p ? 70 : -70), y = GY - 30 - jumpY(p); x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.ellipse(cx, GY + 4, 34 - jumpY(p) / 6, 7, 0, 0, 7); x.fill(); rtFace(x, p, cx, y, 72, flashOk || s.win === 'clear'); if (p === m && !SOLO) rtYou(x, cx, y - 50); }
      if (!back) rope();
      /* なわを回す人（棒） */
      for (const hx of [110, W - 110]) { x.fillStyle = PLUM; x.beginPath(); x.roundRect(hx - 9, GY - 100, 18, 100, 8); x.fill(); x.fillStyle = '#ffd84d'; x.beginPath(); x.arc(hx, GY - 100, 14, 0, 7); x.fill(); x.strokeStyle = PLUM; x.lineWidth = 3; x.stroke(); }
    } else if (s.mode === 1) {
      /* ハードル：2レーン */
      const SP = .42, X0 = 230;
      for (let p = 0; p < 2; p++) {
        const gy = p ? GY : GY - 150;
        x.fillStyle = p ? '#ffd9e6' : '#d7f0ff'; x.fillRect(0, gy, W, 26);
        x.strokeStyle = '#fff'; x.lineWidth = 3; x.setLineDash([20, 16]); x.lineDashOffset = (now * SP) % 36; x.beginPath(); x.moveTo(0, gy + 13); x.lineTo(W, gy + 13); x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
        for (const [t] of s.q) { const hx = X0 + (t - now) * SP; if (hx < -30 || hx > W + 30) continue; x.fillStyle = PLUM; x.fillRect(hx - 14, gy - 48, 5, 48); x.fillRect(hx + 9, gy - 48, 5, 48); x.fillStyle = '#ff6f9f'; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.roundRect(hx - 18, gy - 52, 36, 11, 4); x.fill(); x.stroke(); }
        const y = gy - 30 - jumpY(p);
        x.fillStyle = 'rgba(59,35,80,.15)'; x.beginPath(); x.ellipse(X0, gy + 2, 28, 6, 0, 0, 7); x.fill();
        rtFace(x, p, X0, y, 64, flashOk || s.win === 'clear');
        if (p === m && !SOLO) rtYou(x, X0, y - 46);
      }
    } else {
      /* リズム：音符が右から流れてきて、左の輪に重なったら押す */
      const SP = .36, X0 = 200, ly = [GY - 210, GY - 70];
      for (let p = 0; p < 2; p++) {
        x.fillStyle = p ? 'rgba(255,111,159,.12)' : 'rgba(69,189,247,.12)'; x.beginPath(); x.roundRect(110, ly[p] - 40, W - 140, 80, 40); x.fill();
        x.strokeStyle = PLUM; x.lineWidth = 4; x.beginPath(); x.arc(X0, ly[p], 34, 0, 7); x.stroke();
        rtFace(x, p, 66, ly[p] - jumpY(p) * .4, 62, flashOk || s.win === 'clear');
        if (p === m && !SOLO) rtYou(x, 66, ly[p] - 44);
      }
      for (const [t, k] of s.q) {
        const nx = X0 + (t - now) * SP; if (nx > W + 40) continue;
        if (k === 2) { x.strokeStyle = PLUM; x.lineWidth = 6; x.beginPath(); x.moveTo(nx, ly[0]); x.lineTo(nx, ly[1]); x.stroke(); x.strokeStyle = '#ffd84d'; x.lineWidth = 3; x.stroke(); }
        for (const p of k === 2 ? [0, 1] : [k]) { x.fillStyle = k === 2 ? '#ffd84d' : COL[p]; x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.arc(nx, ly[p], 24, 0, 7); x.fill(); x.stroke(); }
        if (k === 2) { x.fillStyle = PLUM; x.font = '13px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.fillText('いっしょ', nx, (ly[0] + ly[1]) / 2 + 5); }
      }
    }
    /* 判定の文字 */
    const L = s.last[s.last.length - 1];
    if (L && now - L[0] < 900 + SY.LAG) {
      const txt = L[2] === 2 ? 'ぴったり！' : L[2] ? 'OK！' : 'ずれた…';
      rtText(x, txt, W / 2, 150, L[2] === 2 ? 52 : 40, L[2] ? (L[2] === 2 ? '#ff9a3c' : '#2f9a5c') : '#e0457b');
      if (L[1] === 2 && L[3] !== 9999 && L[4] !== 9999) { x.fillStyle = PLUM; x.font = '15px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.fillText(`2人の差 ${Math.abs(L[3] - L[4])}ミリ秒`, W / 2, 196); }
    }
    if (flashBad) { x.fillStyle = 'rgba(255,111,159,.18)'; x.fillRect(0, 0, W, H); }
    /* 上の帯 */
    x.fillStyle = 'rgba(255,253,250,.88)'; x.beginPath(); x.roundRect(10, 10, W - 20, 40, 20); x.fill();
    x.font = '26px "Mochiy Pop One",sans-serif'; x.textAlign = 'left';
    for (let k = 0; k < 3; k++) { x.fillStyle = k < s.life ? '#ff6f9f' : 'rgba(59,35,80,.15)'; x.fillText('♥', 28 + k * 30, 40); }
    x.textAlign = 'center'; x.fillStyle = PLUM; x.font = '20px "Mochiy Pop One",sans-serif'; x.fillText(`${s.cnt} / ${s.goal} 回`, W / 2, 38);
    x.textAlign = 'right'; x.font = '15px "Mochiy Pop One",sans-serif'; x.fillText(`ぴったり ${s.perfect}`, W - 28, 37);
    /* はじまりのカウント */
    const left = s.base - now;
    if (s.st === 'play' && s.cnt === 0 && left > 0 && now - s.t0 < 3600) rtText(x, left > 2000 ? '3' : left > 1000 ? '2' : left > 0 ? '1' : '', W / 2, H / 2 - 20, 90);
    if (s.st === 'play' && s.mode === 0 && (s.cnt > 0 || s.life < 3) && left > 0) rtText(x, 'せーの…', W / 2, H / 2 - 20, 50);
  },
  result(s) { return `成功 ${s.cnt}回　ぴったり ${s.perfect}回（2人いっしょの ${s.both}回のうち）`; },
});
function syJump() {
  const s = S; if (!s || s.st !== 'play') return;
  const t = hostNow(); syMyJump = t;
  if (role === 'host') syPressAt(s, 0, t);
  else send({ t: 'act', a: { k: 'jp', t } });
}
