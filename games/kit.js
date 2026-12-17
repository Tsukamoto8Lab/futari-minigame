/* =====================================================
   新しいゲームの共通部品
   - 3つのモードを選ぶ画面と、ルールの設定（−／＋で変える）
   - 結果の表示（Enter でもう一度、Tab でモードを選び直す）
   - CPU が「少し考えてから動く」ためのタイマー
   ここで定義したものは、games/ のほかのファイルから使う
   ===================================================== */
const CATS = [
  { key: 'move', name: 'からだを動かす', sub: 'リアルタイムでぶつかり合う', ids: ['hockey', 'curl'] },
  { key: 'quick', name: '反射神経・記憶', sub: 'すばやさと集中力の勝負', ids: ['typing'] },
  { key: 'board', name: 'ボード・すごろく', sub: '交互に打って、じっくり読み合う', ids: ['four'] },
  { key: 'mind', name: 'かけひき・推理', sub: 'あいての考えを読む', ids: ['hb'] },
  { key: 'coop', name: '協力・おしゃべり', sub: '通話しながら遊ぶと盛り上がる', ids: ['draw'] },
];
const addCss = css => { const el = document.createElement('style'); el.textContent = css; document.head.appendChild(el); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* CPU 用：同じ key のまま ms ミリ秒たったら、1回だけ true を返す */
const cpuT = { k: '', t: 0 };
function cpuReady(key, ms) {
  const now = performance.now();
  if (cpuT.k !== key) { cpuT.k = key; cpuT.t = now + ms; return false; }
  if (now >= cpuT.t) { cpuT.t = Infinity; return true; }
  return false;
}
/* ホスト側の遅延処理。同じゲームの回（gid）のままのときだけ動かす */
function laterG(s, ms, fn) { const g = s.gid; later(ms, s2 => { if (s2.gid === g && s2.st === 'play') fn(s2); }); }

const youOr = p => p === me() ? 'あなた' : NAMES[p];
function resultTitle(s) {
  if (s.win === 'clear') return '<span class="hop">クリア！</span>';
  if (s.win === 'fail') return 'ざんねん…';
  if (s.win === 'draw') return '引き分け！';
  return s.win === me() ? '<span class="hop">あなたの勝ち！</span>' : chip(s.win, true) + ' の勝ち';
}

let pkSel = 0, resMin = false;
/* ゲームを登録する。g に書くもの：
   name, desc, icon, hint, coop, modes[3]{name, desc}, opts[{k,label,vals,def,fmt,note}], rules, solo,
   begin(s)（モードが決まったときの準備）, act(s,p,a), build()（遊ぶ画面の土台）, render(), key(e),
   result(s)（結果の下に出す説明）, tick(), draw(), cpu(s), sec(), enter(), leave() */
function defGame(id, cat, g) {
  const start = s => { s.gid++; s.st = 'play'; s.win = null; SEC = [null, null]; g.begin(s); };
  const G = {
    name: g.name, desc: g.desc, icon: g.icon, coop: !!g.coop, hint: g.hint,
    /* コントローラーの設定（games/pad.js が読む） */
    pad: g.pad, padA: g.padA, padX: g.padX, padY: g.padY, padDir: g.padDir,
    init() {
      const s = { st: 'pick', mode: 0, gid: 0, sc: g.coop ? null : [0, 0], win: null, opt: {} };
      (g.opts || []).forEach(o => { s.opt[o.k] = o.def; });
      return s;
    },
    enter() {
      pkSel = 0;
      $('#stage').dataset.v = '';
      $('#stage').onclick = e => {
        const s = S; if (!s) return;
        const m = e.target.closest('[data-mode]');
        if (m && (s.st === 'pick' || s.st === 'over')) return act({ k: 'mode', v: +m.dataset.mode });
        const o = e.target.closest('[data-od]');
        if (o && s.st === 'pick') { pkSel = +o.dataset.oi; return act({ k: 'opt', i: +o.dataset.oi, d: +o.dataset.od }); }
        const r = e.target.closest('[data-res]');
        if (r && s.st === 'over') {
          if (r.dataset.res === 'min') { resMin = !resMin; return render(); }
          return act({ k: r.dataset.res === 'again' ? 'again' : 'pick' });
        }
        g.click && g.click(e);
      };
      g.enter && g.enter();
    },
    act(s, p, a) {
      if (a.k === 'mode' && (s.st === 'pick' || s.st === 'over')) {
        if (!Number.isInteger(a.v) || !g.modes[a.v]) return false;
        if (a.v !== s.mode && s.sc) s.sc = [0, 0];
        s.mode = a.v; start(s); return true;
      }
      if (a.k === 'opt' && s.st === 'pick') {
        const o = (g.opts || [])[a.i]; if (!o || !Number.isInteger(a.i)) return false;
        s.opt[o.k] = clamp(s.opt[o.k] + (a.d > 0 ? 1 : -1), 0, o.vals.length - 1); return true;
      }
      if (a.k === 'pick' && s.st === 'over') { s.st = 'pick'; return true; }
      if (a.k === 'again' && s.st === 'over') { start(s); return true; }
      if (s.st === 'pick') return false;
      return g.act ? g.act(s, p, a) : false;
    },
    render() {
      const s = S, st = $('#stage');
      if (s.st === 'pick') { st.dataset.v = 'pick'; return renderPick(g); }
      if (st.dataset.v !== 'game') { st.dataset.v = 'game'; st.innerHTML = ''; g.build && g.build(); }
      g.render();
      let r = $('#res');
      if (s.st !== 'over') resMin = false;
      if (s.st === 'over') {
        const html = `<button type="button" class="res-x" data-res="min" aria-label="${resMin ? '結果を大きく表示' : '結果を小さくして、最後の画面を見る'}">${resMin ? '▲' : '▼'}</button><div class="res-t">${resultTitle(s)}</div>${g.result && !resMin ? `<div class="res-d">${g.result(s)}</div>` : ''}
          <div class="res-k"><button type="button" data-res="again"><kbd>Enter</kbd>もう一度</button><button type="button" data-res="pick"><kbd>Tab</kbd>モードを選び直す</button></div>`;
        if (!r) { r = document.createElement('div'); r.id = 'res'; st.appendChild(r); }
        r.classList.toggle('min', resMin);
        if (r.dataset.rh !== html) { r.dataset.rh = html; r.innerHTML = html; }
      } else if (r) r.remove();
    },
    key(e) {
      const s = S, inInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
      if (s.st === 'pick') {
        const opts = g.opts || [];
        if (/^[1-3]$/.test(e.key) && g.modes[+e.key - 1]) return act({ k: 'mode', v: +e.key - 1 });
        if (!opts.length) return;
        if (e.key === 'ArrowDown') { pkSel = (pkSel + 1) % opts.length; render(); }
        else if (e.key === 'ArrowUp') { pkSel = (pkSel + opts.length - 1) % opts.length; render(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') act({ k: 'opt', i: pkSel, d: e.key === 'ArrowRight' ? 1 : -1 });
        return;
      }
      if (s.st === 'over' && !inInput) {
        if (e.key === 'Enter') return act({ k: 'again' });
        if (e.key === 'Tab') { e.preventDefault(); return act({ k: 'pick' }); }
        return;
      }
      g.key && g.key(e, inInput);
    },
    tick: g.tick && (() => { if (S && S.st !== 'pick') g.tick(); }),
    draw: g.draw && (() => { if (S && S.st !== 'pick' && $('#stage').dataset.v === 'game') g.draw(); }),
    cpu: g.cpu && (s => { if (s.st === 'play') g.cpu(s); }),
    /* 時間切れで終わったときも、結果をすぐ画面に出す */
    sec: g.sec && (() => { if (S && S.st === 'play') { g.sec(); if (S.st !== 'play') push(); } }),
  };
  GAMES[id] = G; SCENES.push(id); ORDER.push(id);
  (CATS.find(c => c.key === cat) || CATS[0]).ids.push(id);
  return G;
}

function renderPick(g) {
  const s = S;
  const who = g.coop ? `${face(0, true)}<b class="heart">♥</b>${face(1, true)}` : `${face(0)}<b>VS</b>${face(1)}`;
  const opts = g.opts || [];
  if (pkSel >= opts.length) pkSel = 0;
  $('#stage').innerHTML = `<div class="pick">
    <p class="big">どのモードで遊ぶ？</p>
    ${opts.length ? `<div class="opts">${opts.map((o, i) => {
      const v = o.vals[s.opt[o.k]];
      return `<div class="opt${i === pkSel ? ' on' : ''}"><span class="ol">${o.label}</span>
        <button type="button" data-oi="${i}" data-od="-1" aria-label="${o.label}を減らす"${s.opt[o.k] <= 0 ? ' disabled' : ''}>−</button>
        <b>${o.fmt ? o.fmt(v, s) : v}</b>
        <button type="button" data-oi="${i}" data-od="1" aria-label="${o.label}を増やす"${s.opt[o.k] >= o.vals.length - 1 ? ' disabled' : ''}>＋</button>
        ${o.note ? `<small>${o.note}</small>` : ''}</div>`;
    }).join('')}<p class="sub"><kbd>↑</kbd><kbd>↓</kbd> で項目を選び、<kbd>←</kbd><kbd>→</kbd> で変える（クリックでもOK）。どちらのPCからでも変えられます。</p></div>` : ''}
    <div class="modes m3">${g.modes.map((md, i) => `<button type="button" class="mode${g.coop ? ' coop' : ''}${s.gid && s.mode === i ? ' on' : ''}" data-mode="${i}">
      <span class="who">${who}</span><span class="nm"><kbd>${i + 1}</kbd>${md.name}</span><span class="ds">${md.desc}</span></button>`).join('')}</div>
    <p class="sub" style="text-align:center">数字キーの <kbd>1</kbd>〜<kbd>3</kbd> か、クリックでモードを選ぶと始まります。</p>
    ${g.rules ? `<div class="rulebox"><h3>あそびかた</h3>${g.rules}</div>` : ''}
    ${SOLO && g.solo ? `<p class="solo-tip">ひとりモード：${g.solo}</p>` : ''}
  </div>`;
}

addCss(`
.modes.m3{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:760px){.modes.m3{grid-template-columns:minmax(0,1fr)}}
.opts{background:var(--card);border:3px solid var(--line);border-radius:24px;padding:14px 18px;box-shadow:0 6px 0 var(--line);margin:0 auto 22px;max-width:640px;display:grid;gap:8px}
.opt{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(5.5em,auto) auto;gap:10px;align-items:center;padding:6px 10px;border-radius:16px;font-weight:700}
.opt.on{background:var(--lemon-l);outline:3px dashed var(--soda)}
.opt b{font:20px var(--pop);text-align:center}
.opt button{width:40px;height:40px;padding:0;justify-content:center;font-size:22px;box-shadow:0 3px 0 var(--line)}
.opt button:disabled{opacity:.3;cursor:default}
.opt small{grid-column:1/-1;color:var(--mute);font-size:13px;margin-top:-4px}
.rulebox{background:var(--card);border:3px dashed var(--line);border-radius:24px;padding:14px 22px;margin:22px auto 0;max-width:760px;line-height:1.8}
.rulebox h3{font:17px var(--pop);margin:0 0 4px}
.rulebox p{margin:4px 0}
.rulebox ul{margin:4px 0;padding-inline-start:1.3em}
.solo-tip{text-align:center;font-weight:700;background:var(--lemon-l);border-radius:16px;padding:8px 14px;max-width:760px;margin:14px auto 0}
#stage{position:relative}
#res{position:absolute;left:50%;top:18px;transform:translateX(-50%);z-index:20;width:min(520px,94%);background:var(--card);border:4px solid var(--line);border-radius:28px;box-shadow:0 8px 0 var(--line);padding:18px 18px 16px;text-align:center;animation:pop .4s cubic-bezier(.3,1.6,.6,1)}
.res-t{font:34px/1.3 var(--pop)}
.res-x{position:absolute;right:10px;top:10px;width:34px;height:34px;padding:0;justify-content:center;font-size:14px;box-shadow:0 3px 0 var(--line)}
#res.min{top:auto;bottom:-6px;padding:8px 54px 10px 16px;display:flex;align-items:center;gap:12px;justify-content:center;flex-wrap:wrap;animation:none;width:auto;max-width:94%}
#res.min .res-t{font-size:20px}
#res.min .res-k{margin:0}
#res.min .res-x{top:50%;transform:translateY(-50%)}
.res-d{font-weight:700;color:var(--mute);margin-top:6px;line-height:1.7}
.res-k{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.res-k button{font-size:15px;padding:8px 16px 8px 8px;box-shadow:0 4px 0 var(--line)}
.res-k button:first-child{background:var(--lemon)}
.turn{text-align:center;font:clamp(18px,2.6vw,24px)/1.4 var(--pop);margin:4px 0 14px}
.panel2{background:var(--card);border:3px solid var(--line);border-radius:26px;box-shadow:0 7px 0 var(--line);padding:18px}
.pill{display:inline-flex;align-items:center;gap:6px;border:2px solid var(--line);border-radius:99px;padding:2px 12px;font-weight:700;background:var(--card)}
`);

/* =====================================================
   リアルタイムのゲーム（キャンバスで描くもの）の共通部品
   ===================================================== */
let rtPtr = null, rtDown = false, rtSentKey = '';
/* キャンバスを置いて、マウスの位置をゲームの座標（W×H）で覚える */
function rtSetup(W, H, label, extra = '') {
  $('#stage').innerHTML = `<div class="rt" style="max-width:max(420px,calc((100vh - 240px) * ${(W / H).toFixed(3)}))"><canvas id="cv" aria-label="${label}"></canvas>${extra}</div>`;
  const cv = $('#cv'); rtPtr = null; rtDown = false; rtSentKey = '';
  const at = e => { const r = cv.getBoundingClientRect(); rtPtr = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  cv.addEventListener('pointerenter', at); cv.addEventListener('pointermove', at);
  cv.addEventListener('pointerleave', () => { rtPtr = null; });
  cv.addEventListener('pointerdown', e => { at(e); rtDown = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointerup', () => { rtDown = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  return cv;
}
/* 描く準備：画面の幅に合わせてキャンバスの大きさを決め、W×H の座標で描けるようにする */
function rtCtx(W, H) {
  const cv = $('#cv'); if (!cv) return null;
  const dpr = devicePixelRatio || 1, cw = cv.clientWidth, ch = cw * H / W;
  if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.height = ch + 'px'; }
  const x = cv.getContext('2d'), k = cv.width / W;
  x.setTransform(k, 0, 0, k, 0, 0); x.lineJoin = 'round'; x.lineCap = 'round';
  return x;
}
/* 大きな文字（ふちどり付き） */
function rtText(x, msg, cx, cy, size = 42, color = '#ffb800') {
  x.font = `${size}px "Mochiy Pop One",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = Math.max(6, size / 8); x.strokeStyle = '#fff'; x.strokeText(msg, cx, cy);
  x.fillStyle = color; x.fillText(msg, cx, cy);
  x.lineWidth = Math.max(2, size / 40); x.strokeStyle = PLUM; x.strokeText(msg, cx, cy);
  x.textBaseline = 'alphabetic';
}
/* キャラの顔を描く（imgs は本体で作った画像） */
function rtFace(x, p, cx, cy, w, happy = false) { x.drawImage(imgs[p][happy ? 1 : 0], cx - w / 2, cy - w * .5, w, w * .9); }
function rtYou(x, cx, cy) { x.font = '16px "Mochiy Pop One",sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#fff'; x.strokeText('あなた', cx, cy); x.fillStyle = PLUM; x.fillText('あなた', cx, cy); }
/* 押されている方向キー（矢印か WASD） */
function rtDir() {
  let dx = 0, dy = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx--;
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx++;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy--;
  if (keys.has('ArrowDown') || keys.has('KeyS')) dy++;
  return { dx, dy };
}
/* ゲストが自分の位置などをホストに送る（変わったときだけ） */
function rtSend(a) { const k = JSON.stringify(a); if (k !== rtSentKey) { rtSentKey = k; send({ t: 'act', a }); } }
/* 開始前のカウントダウン（s.cd はフレーム数）。0 になったら true */
function rtCount(s) { if (s.cd > 0) { s.cd--; if (s.cd === 0) ev(s, 'start'); return false; } return true; }
function rtCountText(x, s, W, H) { if (s.cd > 0 && s.st === 'play') rtText(x, String(Math.ceil(s.cd / 60)), W / 2, H / 2, 120); }
function rtEnd(s, w) { s.st = 'over'; s.win = w; if (w === 0 || w === 1) s.sc[w]++; ev(s, w === 'fail' ? 'bad' : 'win'); }
addCss(`.rt{position:relative;margin:auto}.rt canvas{width:100%;display:block;border-radius:26px;border:3px solid var(--line);box-shadow:0 8px 0 var(--line);touch-action:none}`);
