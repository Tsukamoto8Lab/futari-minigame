/* =====================================================
   58. ばくだんパス
   - ばくだんを持っている人は、出てきた問題を解くと、あいてにばくだんを渡せる
   - ばくだんがいつ爆発するかは、だれにも分からない（ホストだけが知っている）
   - 爆発したときに持っていた人は、ハートが1つ減る。ハートがなくなったら負け
   ===================================================== */
const BM_WORDS = ['りんご', 'すいか', 'ねこ', 'いちご', 'そーだ', 'おもち', 'ばくだん', 'たいこ', 'うさぎ', 'めろん', 'ぷりん', 'かめ', 'おにぎり', 'ふうせん', 'ひこうき', 'てがみ', 'くつした', 'ゆきだるま', 'かきごおり', 'さくらんぼ', 'たんぽぽ', 'ぺんぎん', 'らっこ', 'きつね', 'ほうき', 'にんじゃ', 'かっぱ', 'まくら', 'ぱんだ', 'こあら', 'ちくわ', 'みかん', 'とけい', 'えんぴつ', 'でんしゃ', 'しゃぼんだま'];
const BM_AR = ['↑', '→', '↓', '←'];
let bmFuse = 0, bmIn = '', bmTask = '', bmTyper = null, bmArr = 0, bmShake = 0;
function bmNewTask(s) {
  s.tn++; const lvl = Math.min(6, Math.floor(s.passes / 3));
  if (s.mode === 0) {
    const t = rnd(3);
    if (t === 0) { const a = 2 + rnd(8 + lvl * 4), b = 2 + rnd(8 + lvl * 3); s.task = [a, b, 0]; }
    else if (t === 1) { const a = 8 + rnd(12 + lvl * 4), b = 1 + rnd(a - 1); s.task = [a, b, 1]; }
    else { const a = 2 + rnd(Math.min(8, 4 + lvl)), b = 2 + rnd(8); s.task = [a, b, 2]; }
  } else if (s.mode === 1) s.task = [...Array(Math.min(9, 4 + Math.floor(lvl / 2) + rnd(2)))].map(() => rnd(4));
  else { let i; do i = rnd(BM_WORDS.length); while (i === s.task[0] && BM_WORDS.length > 1); s.task = [i]; }
}
const bmAnswer = t => t[2] === 0 ? t[0] + t[1] : t[2] === 1 ? t[0] - t[1] : t[0] * t[1];
function bmNewBomb(s, holder) {
  s.hold = holder; s.ph = 'play'; s.hot = 0; s.passes = s.passes || 0; bmNewTask(s);
  bmFuse = performance.now() + (s.opt.fuse === 0 ? 8000 + Math.random() * 10000 : s.opt.fuse === 1 ? 12000 + Math.random() * 16000 : 20000 + Math.random() * 25000);
  ev(s, 'start');
}
function bmSvg(hot, boom) {
  if (boom) return `<svg viewBox="0 0 200 200" class="bm-svg boom"><path d="M100 10 L118 62 L170 40 L142 88 L194 104 L140 120 L164 172 L110 140 L96 194 L80 140 L28 168 L56 118 L6 100 L58 84 L32 34 L84 60Z" fill="#ffd84d" stroke="#3b2350" stroke-width="6" stroke-linejoin="round"/><path d="M100 50 L110 84 L146 78 L118 102 L140 132 L104 118 L92 150 L84 116 L50 124 L76 100 L56 70 L90 82Z" fill="#ff6f9f"/></svg>`;
  return `<svg viewBox="0 0 200 200" class="bm-svg${hot ? ' hot' : ''}"><path d="M120 46 Q140 20 160 28" stroke="#8a6a4a" stroke-width="8" fill="none" stroke-linecap="round"/><g class="spark"><circle cx="162" cy="26" r="9" fill="#ffd84d"/><path d="M162 8 V18 M162 34 V44 M144 26 H154 M170 26 H180" stroke="#ff9a5c" stroke-width="4" stroke-linecap="round"/></g><rect x="96" y="40" width="34" height="26" rx="6" fill="#6b5f85" stroke="#3b2350" stroke-width="5" transform="rotate(25 113 53)"/><circle cx="96" cy="118" r="64" fill="${hot ? '#e8456f' : '#4a4060'}" stroke="#3b2350" stroke-width="6"/><ellipse cx="70" cy="90" rx="16" ry="10" fill="#fff" opacity=".35" transform="rotate(-30 70 90)"/><ellipse cx="78" cy="122" rx="7" ry="9" fill="#fffdfa"/><ellipse cx="114" cy="122" rx="7" ry="9" fill="#fffdfa"/><circle cx="79" cy="124" r="4" fill="#3b2350"/><circle cx="115" cy="124" r="4" fill="#3b2350"/><path d="M86 146 q10 ${hot ? '-8' : '8'} 20 0" stroke="#fffdfa" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
}

defGame('bomb', 'quick', {
  name: 'ばくだんパス',
  desc: '問題を解いて、ばくだんをあいてに渡す。いつ爆発するかはだれにも分からない。',
  /* 矢印コマンドは十字キーをそのまま矢印として使う。ほかはカーソルで数字のボタンを押す */
  pad: s => s.mode === 1 && s.ph === 'play' ? 'keys' : 'focus',
  hint: 'けいさん：数字を入れて <kbd>Enter</kbd>　矢印：矢印キーか <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>　タイピング：ローマ字で打つ',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#ffe3c9"/>${placed(face(0), 10, 60, 50)}${placed(face(1), 180, 60, 50)}<g transform="translate(78 4) scale(.52)">${bmSvg(false).replace(/<svg[^>]*>/, '').replace('</svg>', '')}</g><path d="M60 40 q60 -40 120 0" stroke="#3b2350" stroke-width="3" stroke-dasharray="6 6" fill="none"/></svg>`,
  modes: [
    { name: 'けいさん', desc: 'たし算・ひき算・かけ算を解いて渡す。だんだんむずかしく。' },
    { name: '矢印コマンド', desc: '出てきた矢印の順にキーを押して渡す。まちがえたら最初から。' },
    { name: 'タイピング', desc: '出てきたことばをローマ字で打って渡す。' },
  ],
  opts: [
    { k: 'life', label: 'ハートの数', vals: [1, 2, 3, 5], def: 2, fmt: v => '♥'.repeat(v) },
    { k: 'fuse', label: 'ばくだんの長さ', vals: [0, 1, 2], def: 1, fmt: v => ['みじかい', 'ふつう', 'ながい'][v], note: 'みじかい：8〜18秒／ふつう：12〜28秒／ながい：20〜45秒のどこかで爆発します' },
  ],
  rules: `<p>ばくだんを持っている人だけに問題が出ます。解くとばくだんがあいてに移ります。爆発したときに持っていた人はハートが1つ減り、次のばくだんはあいてから始まります。</p><p>爆発までの時間は毎回ランダム。爆発が近づくと、ばくだんが赤くなります。</p>`,
  solo: 'CPU のいちごと対戦します。強さで問題を解く速さが変わります。',
  begin(s) {
    const L = [1, 2, 3, 5][s.opt.life];
    s.first = s.gid > 1 ? 1 - (s.first || 0) : rnd(2);
    Object.assign(s, { life: [L, L], maxl: L, passes: 0, tn: 0, task: [0], booms: 0, lastBoom: -1 });
    bmNewBomb(s, s.first);
  },
  act(s, p, a) {
    if (a.k !== 'done' || s.ph !== 'play' || s.hold !== p || a.tn !== s.tn) return false;
    if (s.mode === 0 && a.v !== bmAnswer(s.task)) return false;
    s.hold = 1 - p; s.passes++; bmNewTask(s); ev(s, 'hit');
    return true;
  },
  tick() {
    const s = S; if (role !== 'host' || s.st !== 'play' || s.ph !== 'play') return;
    const left = bmFuse - performance.now();
    if (!s.hot && left < 4500) { s.hot = 1; push(); }
    if (left <= 0) {
      const p = s.hold; s.life[p]--; s.ph = 'boom'; s.lastBoom = p; s.booms++; ev(s, 'bad');
      if (s.life[p] <= 0) { laterG(s, 1600, s2 => { s2.st = 'over'; s2.win = 1 - p; s2.sc[1 - p]++; ev(s2, 'win'); }); }
      else laterG(s, 2200, s2 => bmNewBomb(s2, 1 - p));
      push();
    }
  },
  cpu(s) {
    if (s.ph !== 'play' || s.hold !== 1) return;
    const len = s.mode === 1 ? s.task.length : s.mode === 2 ? BM_WORDS[s.task[0]].length : 2;
    const ms = s.mode === 0 ? lv([3800, 2600, 1600]) + (s.task[2] === 2 ? 600 : 0) : s.mode === 1 ? len * lv([520, 360, 240]) + 500 : len * lv([700, 450, 300]) + 600;
    if (cpuReady('bm' + s.gid + '-' + s.tn, ms * (.8 + Math.random() * .5))) hostAct(1, { k: 'done', tn: s.tn, v: s.mode === 0 ? bmAnswer(s.task) : 0 });
  },
  build() { $('#stage').innerHTML = '<div class="bm"><div id="bm-p0" class="bm-p"></div><div class="bm-mid"><div id="bm-bomb" class="bm-bomb"></div><div id="bm-task" class="bm-task"></div></div><div id="bm-p1" class="bm-p"></div></div><div id="bm-msg" class="turn"></div>'; },
  click(e) { const k = e.target.closest('[data-k]'); if (k) bmKey(k.dataset.k); },
  render() {
    const s = S, m = me(), mine = s.hold === m && s.ph === 'play' && s.st === 'play';
    const key = s.gid + '-' + s.tn;
    if (bmTask !== key) { bmTask = key; bmIn = ''; bmArr = 0; bmTyper = s.mode === 2 ? new Typer(BM_WORDS[s.task[0]]) : null; }
    /* 自分を左、あいてを右に */
    [m, 1 - m].forEach((p, side) => {
      const el = $('#bm-p' + side);
      el.className = 'bm-p' + (s.hold === p && s.ph === 'play' ? ' hold' : '') + (s.lastBoom === p && s.ph === 'boom' ? ' hit' : '');
      el.innerHTML = `<div class="bm-face">${face(p, s.win === p)}</div><b>${youOr(p)}</b><div class="bm-life">${[...Array(s.maxl)].map((_, i) => `<span class="${i < s.life[p] ? 'on' : ''}">♥</span>`).join('')}</div>`;
    });
    const bb = $('#bm-bomb');
    const bk = s.ph + s.hot + s.hold + s.booms;
    if (bb.dataset.rk !== bk) { bb.dataset.rk = bk; bb.innerHTML = bmSvg(s.hot, s.ph === 'boom'); }
    bb.className = 'bm-bomb ' + (s.ph === 'boom' ? 'mid' : s.hold === m ? 'left' : 'right');
    let t = '';
    if (s.ph === 'play' && s.st === 'play') {
      if (s.mode === 0) {
        const [a, b, o] = s.task;
        t = `<div class="bm-q">${a} ${['＋', '−', '×'][o]} ${b} ＝ <span class="bm-ans${bmShake ? ' ng' : ''}">${mine ? esc(bmIn) || '?' : '?'}</span></div>`;
        if (mine) t += `<div class="bm-keys">${[7, 8, 9, 4, 5, 6, 1, 2, 3, 'けす', 0, 'OK'].map(k => `<button type="button" data-k="${k}" class="${k === 'OK' ? 'b-lemon' : ''}">${k}</button>`).join('')}</div>`;
      } else if (s.mode === 1) t = `<div class="bm-arr${bmShake ? ' ng' : ''}">${s.task.map((d, i) => `<span class="${mine && i < bmArr ? 'ok' : ''}">${BM_AR[d]}</span>`).join('')}</div>`;
      else {
        const w = BM_WORDS[s.task[0]];
        t = mine && bmTyper ? `<div class="bm-word"><b>${esc(w)}</b><div class="bm-roma"><span class="ok">${esc(bmTyper.typed)}</span>${esc(bmTyper.rest())}</div></div>` : `<div class="bm-word"><b>${esc(w)}</b></div>`;
      }
      if (!mine) t = `<div class="bm-wait">${t}<p>${chip(s.hold)} が解いています…</p></div>`;
    }
    const tk = $('#bm-task'); if (tk.dataset.rh !== t) { tk.dataset.rh = t; tk.innerHTML = t; }
    $('#bm-msg').innerHTML = s.st === 'over' ? '' : s.ph === 'boom' ? `ドカーン！ ${s.lastBoom === m ? 'あなた' : chip(s.lastBoom)} のハートが1つ減った` : mine ? `ばくだんを持っています！ ${['問題を解いて', '矢印のとおりに押して', 'ことばを打って'][s.mode]}あいてに渡そう${s.hot ? '　<b class="bm-warn">あぶない！</b>' : ''}` : `${chip(s.hold)} がばくだんを持っています${s.hot ? '　<b class="bm-warn">あぶない！</b>' : ''}`;
  },
  result(s) { return `パスした回数 ${s.passes}回`; },
  key(e) {
    const s = S; if (s.hold !== me() || s.ph !== 'play' || s.st !== 'play') return;
    if (s.mode === 0) {
      if (/^[0-9]$/.test(e.key)) bmKey(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); bmKey('けす'); }
      else if (e.key === 'Enter') bmKey('OK');
      else if (e.key === '-') bmKey('-');
      return;
    }
    if (s.mode === 1) {
      const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3 }[e.key];
      if (d === undefined || e.repeat) return; e.preventDefault();
      if (s.task[bmArr] === d) { bmArr++; if (bmArr >= s.task.length) { act({ k: 'done', tn: s.tn }); return; } }
      else { bmArr = 0; bmMiss(); }
      render(); return;
    }
    if (s.mode === 2 && bmTyper && e.key.length === 1) {
      const ok = bmTyper.key(e.key.toLowerCase());
      if (!ok) bmMiss();
      if (bmTyper.done()) { act({ k: 'done', tn: s.tn }); return; }
      render();
    }
  },
});
function bmMiss() { bmShake = 1; clearTimeout(bmMiss.t); bmMiss.t = setTimeout(() => { bmShake = 0; render(); }, 300); }
function bmKey(k) {
  const s = S; if (s.hold !== me() || s.ph !== 'play' || s.mode !== 0) return;
  if (k === 'けす') bmIn = bmIn.slice(0, -1);
  else if (k === 'OK') {
    if (!bmIn) return;
    if (+bmIn === bmAnswer(s.task)) { act({ k: 'done', tn: s.tn, v: +bmIn }); return; }
    bmIn = ''; bmMiss();
  } else if (bmIn.length < 4) bmIn += k;
  render();
}

addCss(`
.bm{display:grid;grid-template-columns:170px minmax(0,1fr) 170px;gap:16px;align-items:center;max-width:900px;margin:auto}
@media(max-width:760px){.bm{grid-template-columns:1fr 1fr}.bm-mid{grid-column:1/-1;grid-row:2}}
.bm-p{display:flex;flex-direction:column;align-items:center;gap:6px;background:var(--card);border:3px solid var(--line);border-radius:26px;padding:16px 10px;box-shadow:0 6px 0 var(--line);font-weight:700;transition:transform .2s}
.bm-p.hold{background:var(--lemon-l);transform:scale(1.04)}
.bm-p.hit{animation:bmhit .5s}
@keyframes bmhit{20%,60%{transform:translateX(-8px) rotate(-3deg)}40%,80%{transform:translateX(8px) rotate(3deg)}}
.bm-face svg{width:80px;height:72px}
.bm-life{display:flex;gap:3px;font-size:22px}
.bm-life span{color:#e2d8f3}.bm-life span.on{color:#ff6f9f;text-shadow:0 2px 0 #3b2350}
.bm-mid{display:flex;flex-direction:column;align-items:center;gap:12px;min-height:330px}
.bm-bomb{width:170px;height:170px;transition:transform .45s cubic-bezier(.4,1.6,.6,1)}
.bm-bomb.left{transform:translateX(-90px) rotate(-12deg)}.bm-bomb.right{transform:translateX(90px) rotate(12deg)}
@media(max-width:760px){.bm-bomb.left{transform:translateX(-50px)}.bm-bomb.right{transform:translateX(50px)}}
.bm-svg{width:100%;height:100%;overflow:visible}
.bm-svg .spark{transform-origin:162px 26px;animation:bmsp .25s infinite alternate}
@keyframes bmsp{to{transform:scale(1.35) rotate(20deg)}}
.bm-svg.hot{animation:bmhot .18s infinite alternate}
@keyframes bmhot{to{transform:scale(1.05) rotate(3deg)}}
.bm-svg.boom{animation:pop .4s cubic-bezier(.3,1.8,.6,1)}
.bm-task{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px}
.bm-q{font:clamp(28px,4.5vw,44px) var(--pop);background:var(--card);border:3px solid var(--line);border-radius:22px;padding:6px 24px;box-shadow:0 5px 0 var(--line)}
.bm-ans{color:var(--ichigo);display:inline-block;min-width:1.2em}
.bm-ans.ng,.bm-arr.ng{animation:bmhit .3s}
.bm-keys{display:grid;grid-template-columns:repeat(3,64px);gap:7px}
.bm-keys button{height:44px;justify-content:center;padding:0;font-size:18px;box-shadow:0 3px 0 var(--line)}
.bm-arr{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.bm-arr span{width:52px;height:52px;display:grid;place-items:center;font:28px var(--pop);background:var(--card);border:3px solid var(--line);border-radius:14px;box-shadow:0 4px 0 var(--line)}
.bm-arr span.ok{background:var(--soda);color:#fffdfa;transform:translateY(3px);box-shadow:0 1px 0 var(--line)}
.bm-word{display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--card);border:3px solid var(--line);border-radius:22px;padding:10px 26px;box-shadow:0 5px 0 var(--line)}
.bm-word b{font:clamp(30px,4.5vw,44px) var(--pop)}
.bm-roma{font:20px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.06em;color:var(--mute)}
.bm-roma .ok{color:var(--soda);font-weight:700}
.bm-wait{opacity:.55;display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:700}
.bm-wait p{margin:0}
.bm-warn{color:#e8456f;animation:blink .5s steps(2) infinite}
`);
