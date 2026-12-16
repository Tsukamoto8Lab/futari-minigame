/* =====================================================
   73. 2人で1匹（協力アクション）
   - 1匹のキャラを2人で動かす。ひとりは左右、もうひとりはジャンプ（モードで分け方が変わる）
   - トゲに当たったり落ちたりすると、そのステージの最初から。ゴールの旗に着いたら次のステージ
   ===================================================== */
/* ---- PHYSICS-BEGIN（この範囲は、ステージが必ずクリアできるかの確認にも使う） ---- */
const DU = { T: 32, C: 28, R: 15, W: 896, H: 480, PW: 24, PH: 26, SPD: 3.6, G: .55, JV: -11, BV: -15.5, MAXV: 12, COY: 6, BUF: 7 };
const DU_STAGES = [
  ['はじめの一歩', [
    ' S          ##            G ',
    '############################']],
  ['すきまをジャンプ', [
    ' S                        G ',
    '######   #####   ###  ######',
    '######   #####   ###  ######']],
  ['かいだん', [
    '                         G  ',
    '                      ######',
    '                  ###       ',
    '              ###           ',
    '          ###               ',
    ' S    ###                   ',
    '############################']],
  ['トゲに注意', [
    ' S     ^^     ^^^     ^^  G ',
    '############################']],
  ['ばねで びよーん', [
    '                        G   ',
    '                    --------',
    '                            ',
    '                            ',
    '                            ',
    ' S              B           ',
    '############################']],
  ['うえへ うえへ', [
    '  G                         ',
    '------                      ',
    '                            ',
    '       ------               ',
    '                            ',
    '              ------        ',
    '                            ',
    '                     ------ ',
    ' S                          ',
    '############################']],
  ['トゲの谷', [
    ' S                        G ',
    '#####^^^##^^^##^^^##^^^#####',
    '############################']],
  ['ばねリレー', [
    '                          G ',
    '                  ##########',
    '                            ',
    '                            ',
    '                            ',
    '             B              ',
    '          #####             ',
    '                            ',
    ' S   B                      ',
    '############################']],
  ['とびいし', [
    '                          G ',
    ' S                       ###',
    '####  #   #   #   #   #  ###']],
  ['おおきなかべ', [
    '           #                ',
    '           #                ',
    '           #                ',
    '           #                ',
    '           #                ',
    ' S      B  #             G  ',
    '############################']],
  ['小さくジャンプ', [
    '############################',
    '   vvvvvvvvvv     vvvvvvvv  ',
    '                            ',
    '                            ',
    '                            ',
    ' S       ^^         ^^    G ',
    '############################']],
  ['ジグザグ', [
    '                        G   ',
    '                     -------',
    '                            ',
    '            -------         ',
    '                            ',
    '   -------                  ',
    '                            ',
    '          -------           ',
    '                            ',
    '                  -------   ',
    ' S                          ',
    '############################']],
  ['ほしあつめ', [
    '      *           *         ',
    '    -----       -----       ',
    '                            ',
    ' S     *    ^^    *     G   ',
    '############################']],
  ['ういた足場', [
    '                            ',
    ' S                       G  ',
    '###   ==   ==   ==   ==  ###',
    '                            ',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^']],
  ['トンネル', [
    '############################',
    '#                          #',
    '# S   #####   #####   ###  #',
    '#####   v       v      G   #',
    '#   ##########################',
    '############################']],
  ['ばねの谷', [
    '                          G ',
    '                   #########',
    '                            ',
    '                            ',
    '                            ',
    ' S                          ',
    '####    B     BB            ',
    '^^^^^^^^#^^^^^##^^^^^^^^^^^^']],
  ['のぼりざか', [
    '                         G  ',
    '                       #####',
    '                    ##      ',
    '                 ##   ^     ',
    '              ##            ',
    '           ##               ',
    '        ##    ^             ',
    ' S   ##                     ',
    '############################']],
  ['すきまだらけ', [
    ' S                          ',
    '###                         ',
    '     ##    ##    ##    ##   ',
    '                         G  ',
    '                        ####',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^']],
  ['たかいとう', [
    '                G           ',
    '              #####         ',
    '                            ',
    '           --               ',
    '                            ',
    '      --                    ',
    '                            ',
    '           --               ',
    '                            ',
    '      --                    ',
    '                            ',
    ' S         B                ',
    '############################']],
  ['さいごのしれん', [
    '                         G  ',
    '                       #####',
    '                 -----      ',
    '                            ',
    '           B         ^      ',
    '        #####               ',
    '                            ',
    ' S   ^^     *     ^^^    *  ',
    '####################   #####']],
].map(([name, rows]) => {
  const g = rows.map(r => r.padEnd(DU.C, ' ').slice(0, DU.C));
  while (g.length < DU.R) g.unshift(' '.repeat(DU.C));
  return [name, g.slice(-DU.R)];
});
const duTile = (L, c, r) => c < 0 || c >= DU.C ? '#' : r < 0 ? ' ' : r >= DU.R ? ' ' : L[r][c];
const duSolid = ch => ch === '#' || ch === '=' || ch === 'B';
function duStart(L) { for (let r = 0; r < DU.R; r++) { const c = L[r].indexOf('S'); if (c >= 0) return { x: c * DU.T + (DU.T - DU.PW) / 2, y: (r + 1) * DU.T - DU.PH }; } return { x: 40, y: 40 }; }
/* 1コマすすめる。b = { x, y, vy, gr(地面にいる), coy, buf }、inp = { dx(-1..1), jump(押した瞬間), hold } */
function duStep(b, L, inp) {
  const { T, PW, PH } = DU;
  /* 横 */
  b.x += inp.dx * DU.SPD;
  if (inp.dx) {
    const edge = inp.dx > 0 ? b.x + PW : b.x, c = Math.floor((edge - (inp.dx > 0 ? .01 : 0)) / T);
    for (let r = Math.floor(b.y / T); r <= Math.floor((b.y + PH - .01) / T); r++) if (duSolid(duTile(L, c, r))) { b.x = inp.dx > 0 ? c * T - PW : (c + 1) * T; break; }
  }
  /* ジャンプ（少し早めに押しても、足場から少し出てからでも跳べる） */
  if (inp.jump) b.buf = DU.BUF; else if (b.buf > 0) b.buf--;
  if (b.gr) b.coy = DU.COY; else if (b.coy > 0) b.coy--;
  if (b.buf > 0 && b.coy > 0) { b.vy = DU.JV; b.buf = 0; b.coy = 0; b.jumped = 1; }
  if (!inp.hold && b.vy < -4) b.vy += .5; // 早く離すと低いジャンプ
  /* 縦 */
  const prevBot = b.y + PH;
  b.vy = Math.min(DU.MAXV, b.vy + DU.G); b.y += b.vy; b.gr = false;
  const c0 = Math.floor(b.x / T), c1 = Math.floor((b.x + PW - .01) / T);
  if (b.vy > 0) {
    const r = Math.floor((b.y + PH) / T);
    for (let c = c0; c <= c1; c++) {
      const ch = duTile(L, c, r);
      if (duSolid(ch) || (ch === '-' && prevBot <= r * T + .01)) {
        b.y = r * T - PH;
        if (ch === 'B') { b.vy = DU.BV; b.spring = 1; } else { b.vy = 0; b.gr = true; }
        break;
      }
    }
  } else if (b.vy < 0) {
    const r = Math.floor(b.y / T);
    for (let c = c0; c <= c1; c++) if (duSolid(duTile(L, c, r))) { b.y = (r + 1) * T; b.vy = 0; break; }
  }
  /* さわったもの */
  const hit = { dead: b.y > DU.H + 10, goal: false, star: [] };
  for (let r = Math.floor((b.y + 4) / T); r <= Math.floor((b.y + PH - 4) / T); r++) for (let c = Math.floor((b.x + 4) / T); c <= Math.floor((b.x + PW - 4) / T); c++) {
    const ch = duTile(L, c, r);
    if (ch === '^' || ch === 'v') {
      /* トゲは見た目より少し小さく判定する */
      const top = ch === '^' ? r * T + 12 : r * T, bot = ch === '^' ? (r + 1) * T : (r + 1) * T - 12;
      if (b.y + PH > top && b.y < bot && b.x + PW > c * T + 6 && b.x < (c + 1) * T - 6) hit.dead = true;
    }
    if (ch === 'G') hit.goal = true;
    if (ch === '*') hit.star.push(r * DU.C + c);
  }
  return hit;
}
/* ---- PHYSICS-END ---- */

let duIn = { l: 0, r: 0, j: 0 }, duJumpPress = false, duWired = false, duSentIn = '';
/* だれが何を動かすか：mode0 左右=ソーダ・ジャンプ=いちご／mode1 10秒ごとに入れかわる／mode2 ソーダ=左、いちご=右、ジャンプは2人同時 */
function duRoles(s) {
  if (s.mode === 0) return { move: [0], jump: [1] };
  if (s.mode === 1) { const a = Math.floor(s.f / 600) % 2; return { move: [a], jump: [1 - a] }; }
  return { left: 0, right: 1, both: 1 };
}
function duNewStage(s, i) {
  s.si = i; s.stars = []; const L = DU_STAGES[i][1], st = duStart(L);
  s.b = { x: st.x, y: st.y, vy: 0, gr: false, coy: 0, buf: 0 }; s.ph = 'go'; s.pt = 0; s.jp = [-99, -99];
}

defGame('duo', 'coop', {
  name: '2人で1匹',
  coop: true,
  desc: '1匹を2人で動かす。ひとりは左右、もうひとりはジャンプ。息を合わせてゴールへ。',
  hint: '<kbd>←</kbd><kbd>→</kbd>（<kbd>A</kbd><kbd>D</kbd>）で左右、<kbd>Space</kbd> か <kbd>↑</kbd>（<kbd>W</kbd>）でジャンプ。自分の担当の操作だけが効きます',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#e4f6ff"/><rect y="92" width="240" height="28" fill="#9ed98f"/><rect y="92" width="240" height="6" fill="#7cc46c"/><rect x="150" y="62" width="60" height="14" rx="5" fill="#ffd9e6" stroke="#3b2350" stroke-width="3"/><path d="M196 34 v28 M196 34 l18 6 l-18 6" stroke="#3b2350" stroke-width="3" fill="#ffd84d"/><g transform="translate(78 44)"><ellipse cx="22" cy="26" rx="26" ry="22" fill="#c9b5f5" stroke="#3b2350" stroke-width="3.5"/><ellipse cx="14" cy="24" rx="3" ry="4" fill="#3b2350"/><ellipse cx="30" cy="24" rx="3" ry="4" fill="#3b2350"/><path d="M18 32 q4 3 8 0" stroke="#3b2350" stroke-width="2.5" fill="none"/></g>${placed(face(0, true), 6, 6, 36)}${placed(face(1, true), 46, 6, 36)}<path d="M96 38 l-30 -14 M110 38 l-24 -14" stroke="#3b2350" stroke-width="2" stroke-dasharray="4 4"/></svg>`,
  modes: [
    { name: '役割固定', desc: 'ソーダが左右、いちごがジャンプ。ずっと同じ担当。' },
    { name: '入れかわり', desc: '10秒ごとに担当が入れかわる。切りかわりの瞬間があぶない。' },
    { name: '左右分担', desc: 'ソーダが左、いちごが右。ジャンプは2人がほぼ同時に押したときだけ。' },
  ],
  opts: [{ k: 'from', label: 'スタートのステージ', vals: DU_STAGES.map((_, i) => i), def: 0, fmt: v => `${v + 1}「${DU_STAGES[v][0]}」`, note: `全部で ${DU_STAGES.length} ステージ。選んだステージから最後まで続けて遊びます` }],
  rules: '<p>トゲに当たったり下に落ちたりすると、そのステージの最初からやり直し。旗に着いたら次のステージです。★はおまけ（集めた数が結果に出ます）。</p><p>ジャンプは、短く押すと低く、長く押すと高く跳べます。ばねに乗ると高く跳べます。うすい足場は、下からすり抜けて乗れます。</p>',
  solo: 'ひとりモードでは、あなたが全部の操作をします（練習やステージの下見に）。',
  begin(s) { Object.assign(s, { f: 0, deaths: 0, got: 0, total: 0, from: s.opt.from }); duNewStage(s, s.opt.from); ev(s, 'start'); },
  act(s, p, a) {
    if (a.k === 'in' && p === 1) { s.in1 = { l: a.l ? 1 : 0, r: a.r ? 1 : 0, j: a.j ? 1 : 0 }; if (a.jp) s.jp1 = (s.jp1 || 0) + 1; return false; }
    return false;
  },
  tick() {
    const s = S; if (s.st !== 'play') return;
    const myIn = { l: keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0, r: keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0, j: keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0 };
    if (role !== 'host') {
      const jp = duJumpPress; duJumpPress = false;
      const k = myIn.l + '' + myIn.r + myIn.j;
      if (k !== duSentIn || jp) { duSentIn = k; send({ t: 'act', a: { k: 'in', ...myIn, jp: jp ? 1 : 0 } }); }
      return;
    }
    s.f++;
    if (s.ph === 'dead' || s.ph === 'clear') {
      if (--s.pt <= 0) {
        if (s.ph === 'dead') duNewStage(s, s.si);
        else if (s.si + 1 >= DU_STAGES.length) { s.st = 'over'; s.win = 'clear'; ev(s, 'win'); }
        else duNewStage(s, s.si + 1);
      }
      push(); return;
    }
    const in0 = myIn, jp0 = duJumpPress; duJumpPress = false;
    const in1 = SOLO ? in0 : (s.in1 || { l: 0, r: 0, j: 0 });
    const jp1n = s.jp1 || 0, jp1 = SOLO ? jp0 : jp1n !== (s.jp1seen || 0); s.jp1seen = jp1n;
    const ins = [in0, in1], jps = [jp0, jp1];
    let dx = 0, jump = false, hold = false;
    if (SOLO) { dx = in0.r - in0.l; jump = jp0; hold = !!in0.j; }
    else {
      const R = duRoles(s);
      if (R.both) {
        dx = ins[1].r - ins[0].l;
        for (let p = 0; p < 2; p++) if (jps[p]) s.jp[p] = s.f;
        if (Math.abs(s.jp[0] - s.jp[1]) <= 14 && Math.max(s.jp[0], s.jp[1]) === s.f) { jump = true; s.jp = [-99, -99]; }
        hold = !!(ins[0].j || ins[1].j);
      } else {
        dx = ins[R.move[0]].r - ins[R.move[0]].l; jump = jps[R.jump[0]]; hold = !!ins[R.jump[0]].j;
      }
    }
    const L = DU_STAGES[s.si][1];
    const hit = duStep(s.b, L, { dx, jump, hold });
    if (s.b.jumped) { s.b.jumped = 0; ev(s, 'drop'); }
    if (s.b.spring) { s.b.spring = 0; ev(s, 'ok'); }
    for (const k of hit.star) if (!s.stars.includes(k)) { s.stars.push(k); s.got++; ev(s, 'ok'); }
    if (hit.dead) { s.ph = 'dead'; s.pt = 50; s.deaths++; ev(s, 'bad'); s.got -= s.stars.length; }
    else if (hit.goal) { s.ph = 'clear'; s.pt = 80; ev(s, 'goal'); }
    push();
  },
  enter() {
    if (!duWired) { duWired = true; addEventListener('keydown', e => { if (scene === 'duo' && !e.repeat && ['Space', 'ArrowUp', 'KeyW'].includes(e.code)) duJumpPress = true; }); }
  },
  build() { rtSetup(DU.W, DU.H, '2人で1匹のステージ'); },
  render() {},
  draw() {
    const s = S, { W, H, T, C, R, PW, PH } = DU, x = rtCtx(W, H); if (!x) return;
    const L = DU_STAGES[s.si][1], m = me();
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, ['#d9f0ff', '#ffe9f2', '#eafbe7', '#f1e9ff'][s.si % 4]); sky.addColorStop(1, '#fffaf2'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 4; i++) { const cx = (i * 260 + 80 + s.f * .2 * (1 + i % 2)) % (W + 120) - 60; x.beginPath(); x.ellipse(cx, 50 + i * 30, 50, 14, 0, 0, 7); x.fill(); }
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const ch = L[r][c], tx = c * T, ty = r * T;
      if (ch === '#') {
        const top = r === 0 || L[r - 1][c] !== '#';
        x.fillStyle = '#c99a74'; x.fillRect(tx, ty, T, T);
        x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(tx + 4, ty + 10, 8, 4); x.fillRect(tx + 18, ty + 20, 8, 4);
        if (top) { x.fillStyle = '#7cc46c'; x.fillRect(tx, ty, T, 9); x.fillStyle = '#9ed98f'; x.fillRect(tx, ty, T, 5); }
      } else if (ch === '=') { x.fillStyle = '#ffd9e6'; x.strokeStyle = PLUM; x.lineWidth = 2.5; x.beginPath(); x.roundRect(tx + 1, ty + 1, T - 2, T - 2, 6); x.fill(); x.stroke(); }
      else if (ch === '-') { x.fillStyle = '#ffe7a8'; x.strokeStyle = PLUM; x.lineWidth = 2.5; x.beginPath(); x.roundRect(tx, ty, T, 10, 5); x.fill(); x.stroke(); }
      else if (ch === '^' || ch === 'v') {
        x.fillStyle = '#e0dcef'; x.strokeStyle = PLUM; x.lineWidth = 2;
        for (let k = 0; k < 2; k++) { x.beginPath(); if (ch === '^') { x.moveTo(tx + k * 16, ty + T); x.lineTo(tx + 8 + k * 16, ty + 10); x.lineTo(tx + 16 + k * 16, ty + T); } else { x.moveTo(tx + k * 16, ty); x.lineTo(tx + 8 + k * 16, ty + T - 10); x.lineTo(tx + 16 + k * 16, ty); } x.closePath(); x.fill(); x.stroke(); }
      } else if (ch === 'B') {
        x.fillStyle = PLUM; x.fillRect(tx + 8, ty + 14, 16, 12);
        x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 3; k++) { x.moveTo(tx + 8, ty + 16 + k * 5); x.lineTo(tx + 24, ty + 18 + k * 5); } x.stroke();
        x.fillStyle = '#ff6f9f'; x.beginPath(); x.roundRect(tx + 2, ty + 8, T - 4, 8, 4); x.fill(); x.stroke();
        x.fillStyle = PLUM; x.fillRect(tx + 4, ty + 26, T - 8, 6);
      } else if (ch === 'G') {
        x.strokeStyle = PLUM; x.lineWidth = 4; x.beginPath(); x.moveTo(tx + 8, ty + T); x.lineTo(tx + 8, ty - 30); x.stroke();
        x.fillStyle = '#ffd84d'; x.lineWidth = 3; x.beginPath(); x.moveTo(tx + 8, ty - 30); x.lineTo(tx + 34, ty - 20 + Math.sin(s.f / 8) * 2); x.lineTo(tx + 8, ty - 10); x.closePath(); x.fill(); x.stroke();
      } else if (ch === '*' && !s.stars.includes(r * C + c)) {
        x.fillStyle = '#ffd84d'; x.strokeStyle = PLUM; x.lineWidth = 2.5; x.beginPath();
        for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2 + Math.sin(s.f / 20) * .15, rr = k % 2 ? 6 : 13; x.lineTo(tx + 16 + Math.cos(a) * rr, ty + 16 + Math.sin(a) * rr); }
        x.closePath(); x.fill(); x.stroke();
      }
    }
    /* キャラ（2人の色を半分ずつ） */
    const b = s.b, cx = b.x + PW / 2, cy = b.y + PH / 2;
    if (s.ph !== 'dead' || s.pt % 8 < 4) {
      x.save(); x.translate(cx, cy + 2); const sq = b.gr ? 1 : clamp(1 + b.vy / 40, .85, 1.2); x.scale(1 / sq, sq);
      x.beginPath(); x.ellipse(0, 0, 19, 16, 0, 0, 7); x.save(); x.clip();
      x.fillStyle = COL[0]; x.fillRect(-20, -18, 20, 36); x.fillStyle = COL[1]; x.fillRect(0, -18, 20, 36); x.restore();
      x.strokeStyle = PLUM; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 19, 16, 0, 0, 7); x.stroke();
      x.fillStyle = PLUM; x.beginPath(); x.ellipse(-6, -2, 2.6, 3.4, 0, 0, 7); x.ellipse(6, -2, 2.6, 3.4, 0, 0, 7); x.fill();
      x.strokeStyle = PLUM; x.lineWidth = 2.2; x.beginPath(); x.arc(0, 3, 3.5, .2, Math.PI - .2); x.stroke();
      x.restore();
    }
    /* 上の帯：ステージ名と担当 */
    x.fillStyle = 'rgba(255,253,250,.85)'; x.beginPath(); x.roundRect(8, 8, W - 16, 34, 17); x.fill();
    x.font = '16px "Mochiy Pop One",sans-serif'; x.textAlign = 'left'; x.fillStyle = PLUM;
    x.fillText(`ステージ ${s.si + 1}/${DU_STAGES.length}「${DU_STAGES[s.si][0]}」`, 22, 31);
    x.textAlign = 'right';
    let roleTxt = '';
    if (SOLO) roleTxt = 'ひとりで全部の操作';
    else {
      const Rr = duRoles(s);
      if (Rr.both) roleTxt = m === 0 ? 'あなた：← 左　ジャンプは同時押し' : 'あなた：→ 右　ジャンプは同時押し';
      else roleTxt = `あなた：${Rr.move[0] === m ? '← → 左右' : 'ジャンプ'}${s.mode === 1 ? `（あと ${10 - Math.floor(s.f / 60) % 10}秒で交代）` : ''}`;
    }
    x.fillText(`${roleTxt}　ミス ${s.deaths}　★ ${s.got}`, W - 22, 31);
    if (s.ph === 'clear') rtText(x, s.si + 1 >= DU_STAGES.length ? 'ぜんぶクリア！' : 'ステージクリア！', W / 2, H / 2, 50);
    if (s.ph === 'dead') rtText(x, 'あっ…！', W / 2, H / 2, 46, '#ff6f9f');
  },
  result(s) { return `ステージ ${s.from + 1}〜${DU_STAGES.length} をクリア　ミス ${s.deaths}回　★ ${s.got}個`; },
});
