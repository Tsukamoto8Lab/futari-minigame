/* =====================================================
   10. フラッシュ記憶
   - 一瞬だけ見せたものを覚えて、2人同時に答える
   - 正解で1点。先に正解した人は、さらに1点
   ===================================================== */
const FL_KIND = [
  { n: 'ハート', svg: '<path d="M50 86 C14 60 6 40 18 24 C30 10 46 16 50 30 C54 16 70 10 82 24 C94 40 86 60 50 86Z" fill="#ff6f9f" stroke="#3b2350" stroke-width="6"/>' },
  { n: 'ほし', svg: '<path d="M50 8 L62 36 L92 38 L68 58 L76 88 L50 72 L24 88 L32 58 L8 38 L38 36Z" fill="#ffd84d" stroke="#3b2350" stroke-width="6" stroke-linejoin="round"/>' },
  { n: 'しずく', svg: '<path d="M50 8 C66 34 82 50 82 64 A32 32 0 0 1 18 64 C18 50 34 34 50 8Z" fill="#45bdf7" stroke="#3b2350" stroke-width="6"/>' },
  { n: 'はっぱ', svg: '<path d="M14 84 C14 40 40 14 86 14 C86 60 60 86 14 84Z" fill="#7fd48a" stroke="#3b2350" stroke-width="6"/><path d="M20 78 L64 36" stroke="#3b2350" stroke-width="5" stroke-linecap="round"/>' },
];
const flIcon = (k, cls = '') => `<svg viewBox="0 0 100 100" class="${cls}">${FL_KIND[k].svg}</svg>`;
let flIn = '', flRound = -1, flSeq = [];
function flQuestion(s) {
  const r = s.round;
  if (s.mode === 0) { const n = Math.min(12, 3 + r); return { d: [...Array(n)].map((_, i) => i === 0 ? 1 + rnd(9) : rnd(10)), ms: 900 + n * 260 }; }
  if (s.mode === 1) {
    const n = Math.min(22, 7 + r * 2), cells = shuffle([...Array(30).keys()]).slice(0, n);
    const items = cells.map(c => [rnd(4), c % 6, Math.floor(c / 6)]);
    const ask = items[rnd(items.length)][0];
    return { items, ask, ms: 2200 + r * 120 };
  }
  const n = Math.min(12, 2 + r); return { seq: [...Array(n)].map(() => rnd(9)), ms: 0 };
}
function flCorrect(s) {
  if (s.mode === 0) return s.q.d.join('');
  if (s.mode === 1) return String(s.q.items.filter(x => x[0] === s.q.ask).length);
  return s.q.seq.join('');
}
function flNext(s) {
  s.round++; s.q = flQuestion(s); s.ans = [null, null]; s.ok = [0, 0]; s.ready = [0, 0]; s.first = -1; s.ph = 'show'; s.si = -1; s.left = 0;
  SEC = [null, null]; ev(s, 'start');
  if (s.mode === 2) {
    let i = 0; const step = () => laterG(s, i === 0 ? 700 : 620, s2 => { s2.si = i; i++; if (i <= s2.q.seq.length) step(); else flAsk(s2); });
    step();
  } else laterG(s, s.q.ms + 500, flAsk);
}
function flAsk(s) { s.ph = 'answer'; s.si = -1; s.left = 12 + (s.mode === 2 ? s.q.seq.length : 0); }
function flReveal(s) {
  if (s.ph !== 'answer') return;
  s.ph = 'reveal'; const c = flCorrect(s);
  s.ans = [0, 1].map(p => SEC[p] == null ? '' : SEC[p]);
  s.ok = s.ans.map(a => a === c ? 1 : 0);
  s.gain = [0, 1].map(p => s.ok[p] + (s.ok[p] && s.first === p && s.ok[1 - p] ? 1 : 0));
  /* どちらか片方だけ正解なら、その人に2点（はやさのおまけ込み） */
  s.gain = s.gain.map((g, p) => s.ok[p] && !s.ok[1 - p] ? 2 : g);
  s.pts[0] += s.gain[0]; s.pts[1] += s.gain[1];
  ev(s, s.ok[0] || s.ok[1] ? 'ok' : 'bad');
  s.ans = s.ans.map(a => [...String(a)].map(Number).slice(0, 14));
  laterG(s, 2600, s2 => {
    if (s2.round >= s2.rounds) { s2.st = 'over'; const [a, b] = s2.pts; s2.win = a === b ? 'draw' : a > b ? 0 : 1; if (s2.win !== 'draw') s2.sc[s2.win]++; ev(s2, 'win'); return; }
    flNext(s2);
  });
}

defGame('flash', 'quick', {
  name: 'フラッシュ記憶',
  desc: '一瞬だけ出たものを覚えて答える。だんだん長く、むずかしく。',
  hint: '数字キーで入力して <kbd>Enter</kbd>（<kbd>Backspace</kbd> で消す）。順番記憶は 7 8 9 / 4 5 6 / 1 2 3 か Q W E / A S D / Z X C でもOK',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#2f2346"/><circle cx="20" cy="18" r="2" fill="#ffd84d"/><circle cx="214" cy="96" r="2" fill="#fff"/><rect x="36" y="22" width="168" height="62" rx="18" fill="#fffdfa" stroke="#ffd84d" stroke-width="4"/><text x="120" y="66" text-anchor="middle" font-size="34" font-family="Mochiy Pop One,sans-serif" fill="#3b2350" letter-spacing="4">58302</text>${placed(face(0, true), 14, 76, 40)}${placed(face(1, true), 186, 76, 40)}</svg>`,
  modes: [
    { name: '数字フラッシュ', desc: '一瞬出る数字を覚えて入力。回を追うごとにケタが増える。' },
    { name: 'いくつあった？', desc: 'たくさんのマークが一瞬だけ出る。聞かれたマークの数を答える。' },
    { name: '順番記憶', desc: '光ったパネルの順番を覚えて、同じ順にたたく。' },
  ],
  opts: [{ k: 'n', label: '問題数', vals: [5, 8, 10, 12], def: 1, fmt: v => `${v}問` }],
  rules: `<p>2人とも同じ問題に同時に答えます。正解すると1点、先に正解した人はさらに1点。自分だけ正解なら2点です。</p><p>答える時間は12秒。問題が進むほど、覚えるものが増えます。</p>`,
  solo: 'CPU のいちごと対戦します。強さで、まちがえやすさと答える速さが変わります。',
  begin(s) {
    Object.assign(s, { round: 0, rounds: [5, 8, 10, 12][s.opt.n], pts: [0, 0], q: null, ans: [null, null], ok: [0, 0], ready: [0, 0], first: -1, gain: [0, 0] });
    flNext(s);
  },
  act(s, p, a) {
    if (a.k !== 'ans' || s.ph !== 'answer' || SEC[p] != null || !Array.isArray(a.v)) return false;
    let v = a.v.filter(x => Number.isInteger(x) && x >= 0 && x <= 9).slice(0, 14).join('');
    if (!v.length) return false;
    if (s.mode === 1) v = String(parseInt(v, 10));
    SEC[p] = v; if (v === flCorrect(s) && s.first < 0) s.first = p;
    s.ready = [SEC[0] != null ? 1 : 0, SEC[1] != null ? 1 : 0];
    if (s.ready[0] && s.ready[1]) flReveal(s);
    return true;
  },
  sec() { const s = S; if (s.ph === 'answer') { if (--s.left <= 0) flReveal(s); push(); } },
  cpu(s) {
    if (s.ph !== 'answer' || SEC[1] != null) return;
    const c = flCorrect(s), len = c.length;
    const think = s.mode === 1 ? lv([4200, 3000, 2000]) : lv([2600, 1800, 1100]) + len * lv([420, 300, 180]);
    if (!cpuReady('fl' + s.gid + '-' + s.round, think + Math.random() * 1200)) return;
    const diff = s.mode === 1 ? s.q.items.length / 22 : len / 12;
    const acc = clamp(lv([.85, .93, .99]) - diff * lv([.6, .45, .25]), .15, .99);
    let v = c;
    if (Math.random() > acc) {
      if (s.mode === 1) v = String(Math.max(0, +c + (Math.random() < .5 ? -1 : 1)));
      else { const a = [...c]; const i = rnd(a.length); a[i] = String((+a[i] + 1 + rnd(8)) % (s.mode === 2 ? 9 : 10)); v = a.join(''); }
    }
    hostAct(1, { k: 'ans', v: [...v].map(Number) });
  },
  build() { $('#stage').innerHTML = '<div class="fl"><div id="fl-top" class="fl-top"></div><div id="fl-scr" class="fl-scr"></div><div id="fl-msg" class="turn"></div><div id="fl-in" class="fl-in"></div></div>'; },
  click(e) {
    const k = e.target.closest('[data-k]'); if (k) return flKey(k.dataset.k);
    const pd = e.target.closest('[data-pad]'); if (pd) flPad(+pd.dataset.pad);
  },
  render() {
    const s = S, m = me(), o = 1 - m;
    if (s.round !== flRound) { flRound = s.round; flIn = ''; flSeq = []; }
    $('#fl-top').innerHTML = `<span class="fl-p p${m}">${face(m, s.win === m)}あなた<b>${s.pts[m]}</b></span><span class="fl-r">${s.round} / ${s.rounds} 問目${s.ph === 'answer' ? `　のこり <b>${s.left}</b>秒` : ''}</span><span class="fl-p p${o}">${face(o, s.win === o)}${NAMES[o]}<b>${s.pts[o]}</b></span>`;
    const scr = $('#fl-scr'); let h = '', key = s.round + s.ph + s.si;
    if (s.mode === 0) h = s.ph === 'show' ? `<div class="fl-num" style="--n:${s.q.d.length}">${s.q.d.join('')}</div>` : s.ph === 'reveal' ? `<div class="fl-num ans" style="--n:${s.q.d.length}">${s.q.d.join('')}</div>` : '<div class="fl-q">さっきの数字は？</div>';
    if (s.mode === 1) {
      const field = `<div class="fl-items">${s.q.items.map(([k, x, y]) => `<span style="left:${4 + x * 16 + (y * 7 % 5)}%;top:${4 + y * 19 + (x * 3 % 4)}%">${flIcon(k)}</span>`).join('')}</div>`;
      if (s.ph === 'show') h = field;
      else if (s.ph === 'answer') h = `<div class="fl-q">${flIcon(s.q.ask, 'fl-big')}${FL_KIND[s.q.ask].n}は、いくつあった？</div>`;
      else h = field.replace('fl-items', 'fl-items dim ask' + s.q.ask) + `<div class="fl-q over">${flIcon(s.q.ask, 'fl-big')}答えは ${flCorrect(s)}個</div>`;
    }
    if (s.mode === 2) {
      const lit = s.ph === 'show' && s.si >= 0 && s.si < s.q.seq.length ? s.q.seq[s.si] : -1;
      const pads = (sel) => `<div class="fl-pads">${[...Array(9)].map((_, i) => `<button type="button" class="fl-pad c${i % 3}${i === lit ? ' lit' : ''}${sel(i)}" data-pad="${i}"${s.ph !== 'answer' ? ' tabindex="-1"' : ''}><kbd>${ML_LAB[i]}</kbd></button>`).join('')}</div>`;
      h = pads(() => '');
      key += flSeq.join('');
      if (s.ph === 'show') h = `<p class="fl-cap">${s.si < 0 ? 'よく見て…' : `${Math.min(s.si + 1, s.q.seq.length)} / ${s.q.seq.length}`}</p>` + h;
      else if (s.ph === 'answer') h = `<p class="fl-cap">同じ順にたたこう　${flSeq.length} / ${s.q.seq.length}</p>` + h;
      else h = `<p class="fl-cap">答え：${s.q.seq.map(i => ML_LAB[i].split(' ')[0]).join(' → ')}</p>` + h;
    }
    if (scr.dataset.rk !== key) { scr.dataset.rk = key; scr.innerHTML = h; scr.className = 'fl-scr m' + s.mode + ' ' + s.ph; }
    let msg = '';
    if (s.ph === 'show') msg = '覚えて！';
    else if (s.ph === 'answer') msg = SEC[m] != null || s.ready[m] ? 'あいての答えを待っています…' : s.ready[o] ? `${chip(o)} はもう答えました！` : '答えを入力してください';
    else if (s.ph === 'reveal') msg = [m, o].map(p => `${youOr(p)}：<b class="${s.ok[p] ? 'ok' : 'ng'}">${s.ans[p].length ? s.ans[p].map(x => s.mode === 2 ? ML_LAB[x].split(' ')[0] : x).join(s.mode === 2 ? '→' : '') : '（時間切れ）'} ${s.ok[p] ? '○ +' + s.gain[p] : '×'}</b>`).join('　');
    $('#fl-msg').innerHTML = msg;
    let inp = '';
    if (s.mode !== 2 && s.ph === 'answer' && !s.ready[m]) inp = `<div class="fl-disp">${esc(flIn) || '<span>_</span>'}</div><div class="fl-keys">${[7, 8, 9, 4, 5, 6, 1, 2, 3, 'けす', 0, 'OK'].map(k => `<button type="button" data-k="${k}" class="${k === 'OK' ? 'b-lemon' : ''}">${k}</button>`).join('')}</div>`;
    const fi = $('#fl-in'); if (fi.dataset.rh !== inp) { fi.dataset.rh = inp; fi.innerHTML = inp; }
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}点　${youOr(1)} ${s.pts[1]}点`; },
  key(e) {
    const s = S; if (s.ph !== 'answer') return;
    if (s.mode === 2) { const i = ML_KEYS[e.key.toLowerCase()]; if (i !== undefined && !e.repeat) flPad(i); return; }
    if (/^[0-9]$/.test(e.key)) flKey(e.key);
    else if (e.key === 'Backspace') { e.preventDefault(); flKey('けす'); }
    else if (e.key === 'Enter') flKey('OK');
  },
});
function flKey(k) {
  const s = S; if (s.ph !== 'answer' || s.ready[me()]) return;
  if (k === 'けす') flIn = flIn.slice(0, -1);
  else if (k === 'OK') { if (flIn.length) act({ k: 'ans', v: [...flIn].map(Number) }); }
  else if (flIn.length < 14) flIn += k;
  render();
}
function flPad(i) {
  const s = S; if (s.mode !== 2 || s.ph !== 'answer' || s.ready[me()]) return;
  flSeq.push(i);
  const b = document.querySelectorAll('.fl-pad')[i]; if (b) { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); }
  if (flSeq.length >= s.q.seq.length) act({ k: 'ans', v: flSeq.slice() }); else render();
}

addCss(`
.fl{max-width:720px;margin:auto}
.fl-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.fl-p{display:flex;align-items:center;gap:6px;background:var(--card);border:3px solid var(--line);border-radius:99px;padding:3px 16px 3px 6px;font-weight:700;box-shadow:0 4px 0 var(--line)}
.fl-p svg{width:38px;height:34px}
.fl-p b{font:24px var(--pop);margin-inline-start:6px}
.fl-r{font-weight:700;color:var(--mute)}
.fl-r b{font:22px var(--pop);color:var(--ichigo)}
.fl-scr{position:relative;min-height:260px;border:4px solid #3b2350;border-radius:30px;box-shadow:0 8px 0 var(--line);display:grid;place-items:center;padding:18px;overflow:hidden;
  background:radial-gradient(circle at 15% 20%,rgba(255,216,77,.5) 0 2px,transparent 3px) 0 0/70px 70px,radial-gradient(circle at 60% 70%,rgba(255,255,255,.4) 0 1.5px,transparent 2.5px) 0 0/50px 50px,#2f2346;color:#fffdfa}
/* 桁が多いときは、枠の幅に収まるまで文字を小さくする */
.fl-scr{container-type:inline-size}
.fl-num{font:min(clamp(40px,8vw,84px),calc((100cqw - 40px) / (var(--n,6) * .92)))/1 var(--pop);white-space:nowrap;letter-spacing:.12em;color:#fffdfa;text-shadow:0 0 18px rgba(255,216,77,.8),0 5px 0 #ff6f9f;animation:pop .3s cubic-bezier(.3,1.6,.6,1)}
.fl-num.ans{color:var(--lemon);text-shadow:0 4px 0 #3b2350;font-size:min(clamp(32px,6vw,60px),calc((100cqw - 40px) / (var(--n,6) * .92)))}
.fl-q{font:clamp(20px,3vw,28px)/1.4 var(--pop);display:flex;align-items:center;gap:12px;text-align:center}
.fl-q.over{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fffdfa;color:#3b2350;border-radius:22px;padding:8px 20px;border:3px solid #3b2350}
.fl-big{width:56px;height:56px}
.fl-items{position:absolute;inset:10px}
.fl-items span{position:absolute;width:11%;aspect-ratio:1;animation:pop .25s}
.fl-items svg{width:100%;height:100%}
.fl-items.dim span{opacity:.18}
.fl-items.ask0 span:has(path[fill="#ff6f9f"]),.fl-items.ask1 span:has(path[fill="#ffd84d"]),.fl-items.ask2 span:has(path[fill="#45bdf7"]),.fl-items.ask3 span:has(path[fill="#7fd48a"]){opacity:1}
.fl-cap{position:absolute;top:10px;left:0;right:0;text-align:center;font-weight:700;margin:0}
.fl-pads{display:grid;grid-template-columns:repeat(3,84px);gap:12px;margin-top:22px}
.fl-pad{width:84px;height:84px;border-radius:22px;border:4px solid #3b2350;padding:0;justify-content:center;align-items:flex-end;box-shadow:0 5px 0 #1d1530;transition:transform .08s,filter .08s;filter:saturate(.45) brightness(.8)}
.fl-pad kbd{font-size:10px;margin-bottom:4px;opacity:.7}
.fl-pad.c0{background:#ff9ec0}.fl-pad.c1{background:#ffe27a}.fl-pad.c2{background:#8fd7ff}
.fl-pad.lit,.fl-pad.tap{filter:none;transform:scale(1.1);box-shadow:0 0 0 6px #fffdfa,0 0 30px 8px rgba(255,216,77,.9)}
.fl-pad.tap{animation:fltap .25s forwards}
@keyframes fltap{to{transform:none;box-shadow:0 5px 0 #1d1530;filter:saturate(.45) brightness(.8)}}
.answer .fl-pad{filter:none;cursor:pointer}
#fl-msg b.ok{color:#22a35a}#fl-msg b.ng{color:#e8456f}
.fl-in{display:flex;flex-direction:column;align-items:center;gap:10px}
.fl-disp{min-width:240px;text-align:center;font:34px var(--pop);letter-spacing:.12em;background:var(--card);border:3px solid var(--line);border-radius:18px;padding:4px 16px;box-shadow:inset 0 3px 0 rgba(59,35,80,.08)}
.fl-disp span{opacity:.3;animation:blink 1s steps(2) infinite}
.fl-keys{display:grid;grid-template-columns:repeat(3,72px);gap:8px}
.fl-keys button{height:48px;justify-content:center;padding:0;font-size:20px;box-shadow:0 4px 0 var(--line)}
@keyframes blink{50%{opacity:0}}
`);
