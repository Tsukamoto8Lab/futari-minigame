/* =====================================================
   5. もぐらたたき対決
   - 穴から出てくるもぐらを、先にたたいた人に点が入る
   - キーボードは 7 8 9 / 4 5 6 / 1 2 3（テンキーの並び）か、Q W E / A S D / Z X C。クリックでもOK
   出す・引っこめるはホストだけが決める。たたいた順番もホストが決める
   ===================================================== */
const ML_KEYS = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8, q: 0, w: 1, e: 2, a: 3, s: 4, d: 5, z: 6, x: 7, c: 8 };
const ML_LAB = ['7 Q', '8 W', '9 E', '4 A', '5 S', '6 D', '1 Z', '2 X', '3 C'];
/* 種類：1 ふつう(+1) 2 金(+3) 3 ばくだん(−2) */
const ML_PT = [0, 1, 3, -2];
let mlUntil = Array(9).fill(0), mlNext = 0, mlCpuSeen = {}, mlFx = {};
function mlFace(type) {
  const body = type === 2 ? '#ffd84d' : type === 3 ? '#4a4060' : '#c99a74', belly = type === 2 ? '#fff3b0' : type === 3 ? '#6b5f85' : '#f1d3b5';
  const eyes = type === 3 ? '<path d="M38 44 l10 6 M48 44 l-10 6 M72 44 l10 6 M82 44 l-10 6" stroke="#ffd84d" stroke-width="4" stroke-linecap="round"/>' : '<ellipse cx="44" cy="48" rx="5" ry="6.5" fill="#3b2350"/><ellipse cx="76" cy="48" rx="5" ry="6.5" fill="#3b2350"/><circle cx="46" cy="45.5" r="1.8" fill="#fff"/><circle cx="78" cy="45.5" r="1.8" fill="#fff"/>';
  const extra = type === 3 ? '<path d="M60 6 q4 -8 12 -6" stroke="#3b2350" stroke-width="4" fill="none"/><circle cx="74" cy="0" r="5" fill="#ff9a5c"/>' : type === 2 ? '<path d="M44 12 l6 -12 l10 10 l10 -10 l6 12 z" fill="#ffb800" stroke="#3b2350" stroke-width="3" stroke-linejoin="round"/>' : '';
  return `<svg viewBox="0 -10 120 130"><path d="M14 130 V60 Q14 14 60 14 Q106 14 106 60 V130 Z" fill="${body}" stroke="#3b2350" stroke-width="5"/><ellipse cx="60" cy="96" rx="30" ry="26" fill="${belly}"/>${eyes}<ellipse cx="60" cy="62" rx="9" ry="6.5" fill="${type === 3 ? '#ff6f9f' : '#ff8fae'}" stroke="#3b2350" stroke-width="3"/><path d="M52 72 q8 6 16 0" stroke="#3b2350" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="62" rx="7" ry="4" fill="#ff8fae" opacity=".6"/><ellipse cx="86" cy="62" rx="7" ry="4" fill="#ff8fae" opacity=".6"/>${extra}</svg>`;
}
function mlSpawnGap(s) {
  const t = s.total - s.t, base = s.mode === 2 ? Math.max(260, 900 - t * 22) : 820;
  return base * (.6 + Math.random() * .8);
}
function mlLife(s) { const t = s.total - s.t; return s.mode === 2 ? Math.max(550, 1300 - t * 25) : 1250; }

defGame('mole', 'quick', {
  name: 'もぐらたたき対決',
  desc: '出てきたもぐらを、先にたたいたほうの得点。早い者勝ち！',
  /* コントローラー：スティック（十字キー）を倒した向きの穴を選び、A でたたく。倒さないと真ん中 */
  padDir: (dx, dy) => document.querySelector(`[data-h="${(dy + 1) * 3 + dx + 1}"]`),
  hint: '<kbd>7</kbd><kbd>8</kbd><kbd>9</kbd>/<kbd>4</kbd><kbd>5</kbd><kbd>6</kbd>/<kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> か <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd>/<kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>/<kbd>Z</kbd><kbd>X</kbd><kbd>C</kbd> でたたく（クリックでもOK）',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#a6e29a"/><circle cx="30" cy="20" r="3" fill="#fff" opacity=".6"/><circle cx="200" cy="30" r="3" fill="#fff" opacity=".6"/>${[40, 120, 200].map((x, i) => `<ellipse cx="${x}" cy="96" rx="32" ry="12" fill="#5b4033"/>${i !== 2 ? `<g transform="translate(${x - 22} ${i ? 40 : 52}) scale(.37)">${mlFace(i ? 2 : 1).replace('<svg viewBox="0 -10 120 130">', '').replace('</svg>', '')}</g>` : ''}<path d="M${x - 32} 96 a32 12 0 0 0 64 0" fill="#a6e29a"/>`).join('')}</svg>`,
  modes: [
    { name: 'スタンダード', desc: 'ふつうのもぐらだけ。1匹1点。' },
    { name: 'ばくだんまじり', desc: '金のもぐらは +3点。ばくだんもぐらをたたくと −2点。' },
    { name: 'スピード', desc: 'だんだん速くなる。からぶり（いない穴をたたく）は −1点。' },
  ],
  opts: [{ k: 'time', label: '時間', vals: [20, 30, 45, 60], def: 1, fmt: v => `${v}秒` }],
  rules: `<p>9つの穴から、もぐらが顔を出します。先にたたいた人に点が入ります。時間切れで点の多いほうの勝ち。</p><p>キーボードの配置は、テンキーの並び（7 8 9 が上の段）か、左手の Q W E / A S D / Z X C です。</p>`,
  solo: 'CPU のいちごと対戦します。強さで反応の速さが変わります。',
  begin(s) {
    const T = [20, 30, 45, 60][s.opt.time];
    Object.assign(s, { total: T, t: T, cd: 3, h: Array(9).fill(0), id: Array(9).fill(0), by: Array(9).fill(-1), pts: [0, 0], fx: [] });
    mlUntil = Array(9).fill(0); mlNext = 0; mlCpuSeen = {}; mlFx = {}; ev(s, 'start');
  },
  act(s, p, a) {
    if (a.k !== 'hit' || s.st !== 'play' || s.cd > 0 || !Number.isInteger(a.i) || a.i < 0 || a.i > 8) return false;
    const i = a.i, ty = s.h[i];
    if (ty > 0 && s.by[i] < 0) {
      s.by[i] = p; s.pts[p] += ML_PT[ty]; mlUntil[i] = performance.now() + 380;
      s.fx = [[i, p, ML_PT[ty], s.id[i]], ...s.fx].slice(0, 6); ev(s, ty === 3 ? 'bad' : ty === 2 ? 'goal' : 'hit');
      return true;
    }
    if (s.mode === 2 && ty === 0) { s.pts[p] -= 1; s.fx = [[i, p, -1, -s.id[i] - 1000 * (s.fx.length + 1)], ...s.fx].slice(0, 6); return true; }
    return false;
  },
  tick() {
    const s = S; if (role !== 'host' || s.st !== 'play' || s.cd > 0) return;
    const now = performance.now(); let ch = false;
    for (let i = 0; i < 9; i++) if (s.h[i] && now >= mlUntil[i]) { s.h[i] = 0; s.by[i] = -1; ch = true; }
    if (now >= mlNext) {
      const free = [...Array(9).keys()].filter(i => !s.h[i]);
      if (free.length) {
        const i = free[rnd(free.length)], r = Math.random();
        s.h[i] = s.mode === 1 ? (r < .14 ? 2 : r < .36 ? 3 : 1) : 1; s.id[i]++; s.by[i] = -1;
        mlUntil[i] = now + mlLife(s) * (s.h[i] === 2 ? .65 : 1); ch = true;
        if (s.mode === 2 && Math.random() < Math.min(.5, (s.total - s.t) / 50)) mlNext = now + 120; else mlNext = now + mlSpawnGap(s);
      } else mlNext = now + 200;
    }
    if (ch) push();
  },
  sec() {
    const s = S;
    if (s.cd > 0) { s.cd--; if (!s.cd) { ev(s, 'start'); mlNext = performance.now() + 300; } push(); return; }
    if (--s.t <= 0) { s.t = 0; s.st = 'over'; const [a, b] = s.pts; s.win = a === b ? 'draw' : a > b ? 0 : 1; if (s.win !== 'draw') s.sc[s.win]++; ev(s, 'win'); }
    push();
  },
  cpu(s) {
    if (s.cd > 0) return;
    const now = performance.now();
    for (let i = 0; i < 9; i++) {
      if (!s.h[i] || s.by[i] >= 0) continue;
      const key = i + '-' + s.id[i];
      if (!mlCpuSeen[key]) {
        /* よわいは、ときどきばくだんもたたいてしまう */
        const skip = s.h[i] === 3 && Math.random() < lv([.55, .85, .97]);
        mlCpuSeen[key] = skip ? Infinity : now + lv([620, 430, 300]) + Math.random() * lv([450, 300, 160]);
      }
      if (now >= mlCpuSeen[key]) { mlCpuSeen[key] = Infinity; hostAct(1, { k: 'hit', i }); }
    }
  },
  build() {
    $('#stage').innerHTML = `<div class="ml"><div class="ml-top"><div id="ml-p0" class="ml-p"></div><div id="ml-clock"></div><div id="ml-p1" class="ml-p"></div></div>
      <div class="ml-field">${[...Array(9)].map((_, i) => `<div class="ml-hole" data-h="${i}"><div class="ml-pit"></div><div class="ml-mask"><div class="ml-m"></div></div><div class="ml-rim"></div><kbd class="ml-k">${ML_LAB[i]}</kbd><div class="ml-fx"></div></div>`).join('')}<div id="ml-cd" class="ml-cd"></div></div></div>`;
    $('.ml-field').onpointerdown = e => { const h = e.target.closest('[data-h]'); if (h) { e.preventDefault(); act({ k: 'hit', i: +h.dataset.h }); } };
  },
  render() {
    const s = S, m = me();
    [0, 1].forEach(p => { $('#ml-p' + p).innerHTML = `${face(p, s.win === p)}<span>${youOr(p)}</span><b>${s.pts[p]}</b>`; $('#ml-p' + p).className = 'ml-p p' + p + (p === m ? ' me' : ''); });
    $('#ml-clock').innerHTML = clockHtml(s.t, s.total);
    $('#ml-cd').textContent = s.cd > 0 && s.st === 'play' ? s.cd : '';
    $('#ml-cd').hidden = !(s.cd > 0 && s.st === 'play');
    document.querySelectorAll('.ml-hole').forEach((el, i) => {
      const ty = s.h[i], mm = el.querySelector('.ml-m');
      if (mm.dataset.rk !== ty + '-' + s.id[i]) { mm.dataset.rk = ty + '-' + s.id[i]; mm.innerHTML = ty ? mlFace(ty) : mm.innerHTML; }
      el.classList.toggle('up', ty > 0 && s.by[i] < 0);
      el.classList.toggle('bonk', ty > 0 && s.by[i] >= 0);
    });
    for (const [i, p, pt, id] of s.fx) {
      const k = i + ':' + id + ':' + p; if (mlFx[k]) continue; mlFx[k] = 1;
      const fx = document.querySelectorAll('.ml-fx')[i]; if (!fx) continue;
      const b = document.createElement('b'); b.className = 'p' + p + (pt < 0 ? ' neg' : ''); b.textContent = (pt > 0 ? '+' : '') + pt;
      fx.appendChild(b); setTimeout(() => b.remove(), 800);
    }
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}点　${youOr(1)} ${s.pts[1]}点`; },
  key(e) { const i = ML_KEYS[e.key.toLowerCase()]; if (i !== undefined && !e.repeat) act({ k: 'hit', i }); },
});

addCss(`
.ml{max-width:720px;margin:auto}
.ml-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.ml-top .clock{width:64px;height:64px}
.ml-p{display:flex;align-items:center;gap:8px;background:var(--card);border:3px solid var(--line);border-radius:99px;padding:4px 18px 4px 6px;font-weight:700;box-shadow:0 4px 0 var(--line);min-width:150px}
.ml-p svg{width:42px;height:38px}
.ml-p b{font:30px var(--pop);margin-inline-start:auto}
.ml-p.p0.me{background:var(--soda-l)}.ml-p.p1.me{background:var(--ichigo-l)}
.ml-field{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4% 6%;padding:4% 6% 5%;border:3px solid var(--line);border-radius:32px;box-shadow:0 8px 0 var(--line);user-select:none;touch-action:manipulation;
  background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.35) 0 3px,transparent 4px) 0 0/46px 46px,radial-gradient(circle at 70% 60%,rgba(80,160,70,.35) 0 4px,transparent 5px) 0 0/58px 58px,#a6e29a;
  cursor:pointer;max-height:calc(100vh - 290px);aspect-ratio:4/3;margin:auto}
.ml-hole{position:relative;aspect-ratio:1.25}
.ml-pit{position:absolute;left:4%;right:4%;bottom:6%;height:34%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#2e1f19,#5b4033 70%);border:3px solid #3b2350}
.ml-mask{position:absolute;left:0;right:0;bottom:23%;top:-30%;overflow:hidden;border-radius:0 0 40% 40%}
.ml-m{position:absolute;left:20%;width:60%;bottom:0;transform:translateY(105%);transition:transform .12s ease-out}
.ml-m svg{width:100%;height:auto;display:block}
.ml-hole.up .ml-m{transform:translateY(8%)}
.ml-hole.bonk .ml-m{transform:translateY(40%) scaleY(.78);transition:transform .06s}
.ml-rim{position:absolute;left:4%;right:4%;bottom:6%;height:17%;border-radius:0 0 50% 50%/0 0 100% 100%;background:#a6e29a;border:3px solid #3b2350;border-top:none;pointer-events:none}
.ml-k{position:absolute;right:2%;bottom:-6%;font-size:11px;opacity:.75}
.ml-fx{position:absolute;inset:0;pointer-events:none}
.ml-fx b{position:absolute;left:50%;top:10%;transform:translateX(-50%);font:28px var(--pop);color:#fffdfa;-webkit-text-stroke:2px #3b2350;animation:mlup .8s ease-out forwards}
.ml-fx b.p0{color:var(--soda)}.ml-fx b.p1{color:var(--ichigo)}.ml-fx b.neg{color:#6b5f85}
@keyframes mlup{0%{transform:translate(-50%,10px) scale(.6);opacity:0}25%{transform:translate(-50%,-6px) scale(1.2);opacity:1}100%{transform:translate(-50%,-40px);opacity:0}}
.ml-cd{position:absolute;inset:0;display:grid;place-items:center;font:120px var(--pop);color:#fffdfa;-webkit-text-stroke:4px #3b2350;text-shadow:0 8px 0 #3b2350;pointer-events:none;animation:pop .5s}
@media (prefers-reduced-motion:reduce){.ml-m{transition:none}}
`);
