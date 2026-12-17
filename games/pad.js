/* =====================================================
   コントローラー（Switch の Pro コントローラー、Xbox のコントローラーなど）
   ブラウザの Gamepad API で読み取り、2つのやり方でゲームを動かす
   - 「キー」：十字キー（左スティック）を矢印キーに、ボタンを Space などに置きかえる
               （走る・投げるなどの、キャンバスで描くゲームとメニュー）
   - 「カーソル」：画面の押せるところを十字キーで選び、A で押す
               （ボードゲーム、カード、モードを選ぶ画面、結果の画面など）
   ボタンの位置（標準の並び）
     0 下・1 右：決定（Switch の B/A、Xbox の A/B のどちらでも）
     2 左・3 上：サブ（カーソルでは右クリックと同じ。地雷さがしの旗など。キーでは Shift か、ゲームが決めたキー）
     4 L・5 R：Tab（モードを選び直す・CPU の強さ）
     8 −／ビュー：Esc（メニューに戻る）　9 ＋／メニュー：Enter（もう一度）
     12〜15：十字キー
   ===================================================== */
const PAD_KEY = {
  ' ': ['Space'], Enter: ['Enter'], Escape: ['Escape'], Tab: ['Tab'], Shift: ['ShiftLeft'], Backspace: ['Backspace'],
  ArrowUp: ['ArrowUp'], ArrowDown: ['ArrowDown'], ArrowLeft: ['ArrowLeft'], ArrowRight: ['ArrowRight'],
};
/* カーソルで選べるもの（ボタンと、クリックで反応する data- の付いたもの） */
const PAD_SEL = ['button:not(:disabled)', '.card', 'input:not([type=hidden])',
  ...['i', 'c', 'h', 'k', 'pad', 'g', 'bet', 'stop', 'nx', 'same', 'send', 'ans', 'ex', 'guess', 'list', 'next', 'pk', 'setfree', 'shuf', 'card', 'roll', 'use', 'go', 'hbk'].map(d => `#stage [data-${d}]`)].join(',');
let padEl = null, padAt = null, padSig = '', padPrev = {}, padRep = {}, padHeld = new Set(), padLastMode = '';

function padKeyEv(type, name, extra = {}) {
  const k = name.length === 1 && name !== ' ' ? { key: name, code: 'Key' + name.toUpperCase() } : { key: name, code: (PAD_KEY[name] || [name])[0] };
  const ev = new KeyboardEvent(type, { ...k, bubbles: true, cancelable: true, ...extra });
  (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev);
}
function padPress(name) { padKeyEv('keydown', name); padKeyEv('keyup', name); }
/* 押しっぱなし（Space で力をためる、矢印で走り続けるなど） */
function padHold(name, on) {
  if (on && !padHeld.has(name)) { padHeld.add(name); padKeyEv('keydown', name); }
  else if (!on && padHeld.has(name)) { padHeld.delete(name); padKeyEv('keyup', name); }
}
function padReleaseAll() { [...padHeld].forEach(n => padHold(n, false)); }

const padVisible = el => el.isConnected && el.getClientRects().length > 0 && !el.closest('[hidden]') && getComputedStyle(el).visibility !== 'hidden';
const padCands = () => [...document.querySelectorAll(PAD_SEL)].filter(padVisible);
const padCenter = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const padSigOf = el => el.tagName + '|' + el.className.toString().replace(/\bpad-f\b/, '').trim() + '|' + JSON.stringify(el.dataset);

function padFocus(el) {
  if (padEl && padEl !== el) padEl.classList.remove('pad-f');
  padEl = el;
  if (!el) return;
  el.classList.add('pad-f'); padAt = padCenter(el); padSig = padSigOf(el);
  const r = el.getBoundingClientRect();
  if (r.top < 70 || r.bottom > innerHeight - 10) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
/* 画面が描き直されて、選んでいたものが消えたら、同じもの（なければ近いもの）を選び直す */
function padKeep() {
  if (!padEl) return;
  if (padEl.isConnected && padVisible(padEl)) { if (!padEl.classList.contains('pad-f')) padEl.classList.add('pad-f'); return; }
  const cs = padCands(); if (!cs.length) { padEl = null; return; }
  const same = cs.find(el => padSigOf(el) === padSig);
  if (same) return padFocus(same);
  const at = padAt || { x: 0, y: 0 };
  padFocus(cs.sort((a, b) => { const p = padCenter(a), q = padCenter(b); return Math.hypot(p.x - at.x, p.y - at.y) - Math.hypot(q.x - at.x, q.y - at.y); })[0]);
}
function padDefault() {
  for (const q of ['#res .res-k button', '.mode.on', '.mode', '#stage button:not(:disabled)']) { const el = [...document.querySelectorAll(q)].find(padVisible); if (el) return el; }
  return padCands()[0] || null;
}
/* その向きでいちばん近いもの */
function padMove(dx, dy) {
  if (!padEl || !padEl.isConnected) return padFocus(padDefault());
  const c = padCenter(padEl), cs = padCands().filter(el => el !== padEl);
  let best = null, bs = Infinity;
  for (const el of cs) {
    const p = padCenter(el), vx = p.x - c.x, vy = p.y - c.y;
    const main = dx ? vx * dx : vy * dy, side = dx ? Math.abs(vy) : Math.abs(vx);
    if (main <= 4) continue;
    const sc = main + side * 2.2;
    if (sc < bs) { bs = sc; best = el; }
  }
  if (best) padFocus(best);
}
function padClick(el) {
  if (!el) return;
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { el.focus(); return; }
  const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1, isPrimary: true };
  el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o));
  el.click();
}
function padSub(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
}

/* いまの画面は「キー」と「カーソル」のどちらで動かすか */
function padMode() {
  if (scene === 'menu') return 'keys';
  if (scene === 'lobby' || !S) return 'focus';
  const g = GAMES[scene];
  if (S.st === 'pick' || (S.st === 'over' && $('#res'))) return 'focus';
  if (g && g.pad) return typeof g.pad === 'function' ? g.pad(S) : g.pad;
  if (scene !== 'draw' && $('#stage canvas')) return 'keys';
  return 'focus';
}

function padRead() {
  const st = { up: 0, down: 0, left: 0, right: 0, a: 0, x: 0, y: 0, l: 0, r: 0, sel: 0, start: 0 };
  let any = false;
  for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) {
    if (!gp || !gp.connected) continue; any = true;
    const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5);
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    st.up |= b(12) || ay < -.5; st.down |= b(13) || ay > .5; st.left |= b(14) || ax < -.5; st.right |= b(15) || ax > .5;
    st.a |= b(0) || b(1); st.x |= b(2); st.y |= b(3); st.l |= b(4) || b(6); st.r |= b(5) || b(7); st.sel |= b(8); st.start |= b(9);
  }
  return any ? st : null;
}

function padLoop() {
  requestAnimationFrame(padLoop);
  const st = padRead();
  if (!st) { if (padHeld.size) padReleaseAll(); return; }
  const now = performance.now(), mode = padMode(), g = GAMES[scene];
  const edge = k => st[k] && !padPrev[k];
  /* 押し続けたときのくり返し（最初は少し待つ） */
  const rep = (k, first, every) => {
    if (!st[k]) { delete padRep[k]; return false; }
    if (!padPrev[k]) { padRep[k] = now + first; return true; }
    if (now >= padRep[k]) { padRep[k] = now + every; return true; }
    return false;
  };
  if (mode !== padLastMode) { padReleaseAll(); padLastMode = mode; if (mode === 'keys') padFocus(null); }

  const DIRS = [['up', 'ArrowUp', 0, -1], ['down', 'ArrowDown', 0, 1], ['left', 'ArrowLeft', -1, 0], ['right', 'ArrowRight', 1, 0]];
  if (mode === 'keys') {
    for (const [k, name] of DIRS) {
      padHold(name, !!st[k]);
      /* 押しっぱなしのあいだ、キーボードと同じように keydown をくり返す（カーリングの強さなど） */
      if (st[k] && !padPrev[k]) padRep[k] = now + 300;
      else if (st[k] && now >= padRep[k]) { padRep[k] = now + 45; padKeyEv('keydown', name, { repeat: true }); }
    }
    /* ボタンは、押した瞬間のキーを覚えておき、離したときに同じキーを離す */
    const btn = (k, key) => {
      if (edge(k)) { padBtnKey[k] = key; padHold(key, true); }
      else if (!st[k] && padPrev[k] && padBtnKey[k]) { padHold(padBtnKey[k], false); padBtnKey[k] = null; }
    };
    btn('a', scene === 'menu' || (S && S.st === 'over') ? 'Enter' : (g && g.padA) || ' ');
    btn('x', (g && g.padX) || 'Shift');
    btn('y', (g && g.padY) || (g && g.padX) || 'Shift');
  } else {
    padKeep();
    if (g && g.padDir && S && S.st === 'play') {
      /* もぐらたたき：スティックの向きで穴を選ぶ（何も押さないと真ん中） */
      const dx = (st.right ? 1 : 0) - (st.left ? 1 : 0), dy = (st.down ? 1 : 0) - (st.up ? 1 : 0);
      const el = g.padDir(dx, dy); if (el && el !== padEl) padFocus(el);
    } else for (const [k, , dx, dy] of DIRS) if (rep(k, 320, 130)) padMove(dx, dy);
    if (edge('a')) { if (!padEl || !padEl.isConnected) padFocus(padDefault()); else padClick(padEl); }
    if (edge('x') || edge('y')) padSub(padEl);
  }
  if (edge('l')) { padKeyEv('keydown', 'Tab', { shiftKey: true }); padKeyEv('keyup', 'Tab'); }
  if (edge('r')) padPress('Tab');
  if (edge('start')) padPress('Enter');
  if (edge('sel')) padPress('Escape');
  padPrev = st;
}
const padBtnKey = {};

/* コントローラーをつないでいるときだけ、操作説明の下に出す一文 */
const PAD_HINT = {
  hockey: '十字キー（スティック）で動く',
  curl: '十字キーの上下で向き、左右で強さ、A で投げる',
  four: '十字キーの左右で列を選び、A で落とす',
  brk: '十字キーの上下でパドルを動かす',
  snow: '十字キーで動き、A で投げる',
  race: 'A でジャンプ、十字キーの下でしゃがむ、右（または X・Y）でダッシュ',
  tama: '十字キーの上下で向き、左右で立ち位置。A を押している長さで強さが決まり、離すと投げる',
  fall: '十字キーで1マスずつ動く',
  duo: '十字キーの左右で動き、A でジャンプ（短く押すと低いジャンプ）',
  sync: 'A でジャンプ',
  maze: '十字キーで進む。上ボタン（Y／X）でかべモード、左ボタンで向きを変え、A で置く',
  mole: 'スティックを倒した向きの穴を選び、A でたたく（倒さないと真ん中）',
  ms: '十字キーでマスを選び、A であける。左・上のボタンで旗',
  bomb: 'けいさんは画面の数字ボタンを選んで A。矢印コマンドは十字キーをそのまま押す',
  typing: '文字を打つところはキーボードを使ってください',
  draw: '絵を描くところと答えを打つところは、マウスとキーボードを使ってください',
  q20: '質問は「例の質問」から選べます。自分で書く質問はキーボードで',
  ishin: '4択はコントローラーで選べます。自由に答えるモードはキーボードで',
};
const padCount = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected).length;
function padHintLine() {
  const h = $('#g-hint'); if (!h) return;
  let el = $('#g-pad');
  if (!padCount() || !GAMES[scene]) { if (el) el.remove(); return; }
  const txt = `🎮 ${PAD_HINT[scene] || '十字キーで選んで、A で決定'}。＋（≡）でもう一度、L・R でモードを選び直す、−（⧉）でメニュー`;
  if (!el) { el = document.createElement('p'); el.id = 'g-pad'; el.className = 'pad-hint'; h.after(el); }
  if (el.textContent !== txt) el.textContent = txt;
}
setInterval(padHintLine, 500);
addEventListener('gamepadconnected', () => {
  toast('コントローラーをつなぎました。十字キーで選んで A で決定、＋（≡）でもう一度、−（⧉）でメニューに戻ります');
});
/* マウスや本物のキーボードを使ったら、カーソルの印を消す */
addEventListener('pointermove', e => { if (e.isTrusted && padEl && (Math.abs(e.movementX) + Math.abs(e.movementY) > 2)) padFocus(null); }, { passive: true });
addEventListener('keydown', e => { if (e.isTrusted && padEl) padFocus(null); });
addCss(`.pad-hint{margin:6px 0 0;font-weight:700;color:var(--mute);font-size:14px}
.pad-f{outline:4px dashed var(--soda)!important;outline-offset:4px}
.pad-f.mode,.pad-f.card{outline-color:var(--ichigo)!important}`);
requestAnimationFrame(padLoop);
