/* =====================================================
   52. 20の質問
   - 出題する人が、こっそりお題を決める
   - 当てる人は「はい／いいえ」で答えられる質問をして、お題を当てる
   - 決まった回数（または時間）以内に当てたら、当てた人に1点。当てられなければ出題した人に1点
   - 1ゲームで出題を交代して2回戦
   ひとりモードでは、CPU は下のお題データ（60個×18個の質問への答え）を使って答えたり質問したりする
   ===================================================== */
const Q20_Q = [
  '生き物ですか？', '動物ですか？', '食べ物ですか？', '手で持てますか？', '家の中にありますか？', '電気を使いますか？',
  '乗り物ですか？', '人より大きいですか？', '空を飛びますか？', '水の中にいますか（ありますか）？', '甘いですか？', '赤い色ですか？',
  '冷たいですか？', '毎日使いますか？', '音が出ますか？', '足がありますか？', '丸い形ですか？', '外にあることが多いですか？',
];
/* 例として見せる質問（お題を絞りこむコツ） */
const Q20_EX = [
  ['まずは大きく', ['生き物ですか？', '食べ物ですか？', '道具ですか？', '乗り物ですか？', '自然のものですか？']],
  ['大きさ・形', ['手で持てますか？', '人より大きいですか？', '丸い形ですか？', '重いですか？']],
  ['場所', ['家の中にありますか？', '外にあることが多いですか？', '水の中にいますか？', '学校にありますか？']],
  ['使い方・特徴', ['毎日使いますか？', '電気を使いますか？', '音が出ますか？', '甘いですか？', '赤い色ですか？', '冷たいですか？']],
];
/* [表示名, 別の書き方, 18個の質問への答え（1=はい 0=いいえ ?=どちらとも言えない）] */
const Q20_DB = [
  ['いぬ', '犬 イヌ', '110??000000000110?'], ['ねこ', '猫 ネコ', '11011000000000110?'], ['ぞう', '象 ゾウ', '110000010000001101'],
  ['きりん', 'キリン 麒麟', '110000010000000101'], ['ぺんぎん', 'ペンギン', '110000000100101101'], ['さかな', '魚 サカナ', '11?100000100100001'],
  ['くじら', '鯨 クジラ', '110000010100101001'], ['とり', '鳥 トリ', '110?00001000001101'], ['ちょう', '蝶 チョウ ちょうちょ', '110000001000000101'],
  ['かぶとむし', 'カブトムシ 兜虫', '110100001000000101'], ['たこ', 'タコ 蛸', '111000000101100101'], ['さくら', '桜 サクラ', '100000010000000001'],
  ['ひまわり', 'ヒマワリ 向日葵', '1000000000000000?1'], ['りんご', 'リンゴ 林檎', '001110000011000010'], ['いちご', 'イチゴ 苺', '001110000011?00000'],
  ['すいか', 'スイカ 西瓜', '001?100000110?0010'], ['ばなな', 'バナナ', '001110000010000000'], ['あいすくりーむ', 'アイスクリーム アイス', '0011100000101000?0'],
  ['おにぎり', 'おむすび オニギリ', '0011100000000?0000'], ['らーめん', 'ラーメン', '001010000?00000000'], ['けーき', 'ケーキ', '001110000010?000?0'],
  ['たまご', '卵 玉子 タマゴ', '001110000000??0010'], ['とまと', 'トマト', '001110000001000010'], ['ぎゅうにゅう', '牛乳 ミルク', '001110000??01?0000'],
  ['かれー', 'カレー カレーライス', '001010000000000000'], ['じてんしゃ', '自転車 チャリ', '0000001000000?10?1'], ['くるま', '車 クルマ 自動車', '00000?1100000?1001'],
  ['でんしゃ', '電車 デンシャ', '0000011100000?1001'], ['ひこうき', '飛行機 ヒコウキ', '00000?111000001001'], ['ふね', '船 フネ', '00000?110100001001'],
  ['ろけっと', 'ロケット', '00000?111000001001'], ['てれび', 'テレビ', '000011000000011000'], ['れいぞうこ', '冷蔵庫', '00001101000011?000'],
  ['すまほ', 'スマホ スマートフォン 携帯 けいたい', '0001?10000000110 0?'], ['えんぴつ', '鉛筆 エンピツ', '0001100000000?0000'], ['はさみ', 'ハサミ 鋏', '000110000000000000'],
  ['かさ', '傘 カサ', '0001?00000000000??'], ['とけい', '時計 トケイ', '000?1?000000011010'], ['まくら', '枕 マクラ', '000110000000010000'],
  ['はぶらし', '歯ブラシ ハブラシ', '000110000000010000'], ['ぼーる', 'ボール 球', '0001?000000?00001?'], ['ぴあの', 'ピアノ', '000010010000001100'],
  ['ふうせん', '風船 フウセン', '0001?0001000?0001?'], ['いす', '椅子 イス', '000?10000000010100'], ['つくえ', '机 ツクエ', '000010000000010100'],
  ['ふじさん', '富士山 ふじやま', '000000010000100001'], ['たいよう', '太陽 タイヨウ お日さま', '000000010001000011'], ['つき', '月 ツキ', '000000010000000011'],
  ['ゆきだるま', '雪だるま ユキダルマ', '0000000?0000100011'], ['うみ', '海 ウミ', '000000010100?01001'], ['かみなり', '雷 カミナリ', '00000101?000001001'],
  ['ぽすと', 'ポスト 郵便ポスト', '0000000?0001000001'], ['しんごう', '信号 信号機', '0000010?000100?011'], ['おばけ', 'お化け オバケ 幽霊', '0000?00?100010100?'],
  ['にんじゃ', '忍者 ニンジャ', '1?0000000000000101'], ['さんたくろーす', 'サンタクロース サンタ', '1?00?000?00100110?'], ['はんばーがー', 'ハンバーガー', '001110000000000010'],
  ['ちょこれーと', 'チョコレート チョコ', '001110000010?00000'], ['どーなつ', 'ドーナツ ドーナッツ', '001110000010000010'], ['かきごおり', 'かき氷 カキ氷 かきごうり', '0011?0000?1?10000?'],
].map(([n, al, b]) => { const bits = b.replace(/\s/g, '').padEnd(18, '?').slice(0, 18); return [n, al.split(' '), bits]; });
const Q20_A = ['はい', 'いいえ', 'わからない', 'おしい！', '正解！', 'ちがう'];
const q20Norm = t => [...String(t).normalize('NFKC')].map(ch => { const c = ch.codePointAt(0); return c >= 0x30a1 && c <= 0x30f6 ? String.fromCodePoint(c - 0x60) : ch; }).join('').replace(/[\s。、！？!?「」]/g, '').toLowerCase();
const q20Match = (it, t) => { const g = q20Norm(t); return !!g && [it[0], ...it[1]].some(x => q20Norm(x) === g); };
let q20Draft = '', q20Mine = '', q20Key = '', q20Pick = [], q20Cands = null, q20Asked = new Set(), q20ListOpen = false;
const Q20_LIM = [20, 10, 999];

function q20NewRound(s) {
  s.rd++; s.setter = (s.firstSetter + s.rd - 1) % 2; s.ph = 'pick'; s.log = []; s.used = 0; s.left = 180; s.ans = []; s.got = -1;
  SEC = [null, null]; s.cpuItem = -1;
  q20Cands = null; q20Asked = new Set();
}
function q20EndRound(s, guessed) {
  s.got = guessed ? 1 : 0; s.ph = 'end';
  const w = guessed ? 1 - s.setter : s.setter; s.pts[w]++;
  s.ans = SEC[s.setter] || (s.cpuItem >= 0 ? toCodes(Q20_DB[s.cpuItem][0], 30) : []);
  ev(s, guessed ? 'win' : 'bad');
}
/* CPU が答える（CPU が出題者のとき） */
function q20CpuAnswer(s) {
  const L = s.log[s.log.length - 1], it = Q20_DB[s.cpuItem];
  if (L.g) return q20Match(it, fromCodes(L.t, 40)) ? 4 : 5;
  const b = it[2][L.q]; return b === '1' ? 0 : b === '0' ? 1 : 2;
}
/* CPU が質問する（あなたが出題者のとき） */
function q20CpuAsk(s) {
  if (!q20Cands) q20Cands = Q20_DB.map((_, i) => i);
  /* これまでの答えで候補をしぼる */
  let c = Q20_DB.map((_, i) => i).filter(i => s.log.every(L => {
    if (L.a == null) return true;
    if (L.g) return L.a === 4 || L.gi !== i;
    const b = Q20_DB[i][2][L.q];
    return L.a === 0 ? b !== '0' : L.a === 1 ? b !== '1' : true;
  }));
  if (!c.length) c = Q20_DB.map((_, i) => i).filter(i => !s.log.some(L => L.g && L.gi === i));
  const left = Q20_LIM[s.mode] - s.used;
  const qs = [...Array(18).keys()].filter(q => !s.log.some(L => !L.g && L.q === q));
  const guessNow = c.length === 1 || !qs.length || left <= 1 || (CL === 0 && c.length <= 3 && Math.random() < .5) || (c.length <= 2 && left <= 3);
  if (guessNow) { const i = c[rnd(c.length)]; return { k: 'guess', gi: i, t: toCodes(Q20_DB[i][0], 30) }; }
  let best = qs[rnd(qs.length)];
  if (CL > 0 && !(CL === 1 && Math.random() < .35)) {
    let bv = 1e9;
    for (const q of shuffle(qs.slice())) {
      let y = 0, n = 0; for (const i of c) { const b = Q20_DB[i][2][q]; if (b === '1') y++; else if (b === '0') n++; else { y += .5; n += .5; } }
      const v = Math.abs(y - n) + (y === 0 || n === 0 ? 100 : 0); if (v < bv) { bv = v; best = q; }
    }
  }
  return { k: 'q', q: best, t: toCodes(Q20_Q[best], 40) };
}

defGame('q20', 'mind', {
  name: '20の質問',
  desc: '「はい」「いいえ」で答えられる質問だけで、あいてのお題を当てる。',
  hint: '質問を入力して <kbd>Enter</kbd>。例の質問はクリックするだけで送れます',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#e9f6ff"/><path d="M40 20 h96 a14 14 0 0 1 14 14 v22 a14 14 0 0 1 -14 14 h-62 l-18 14 v-14 h-16 a14 14 0 0 1 -14 -14 v-22 a14 14 0 0 1 14 -14z" fill="#fffdfa" stroke="#3b2350" stroke-width="3.5"/><text x="88" y="54" text-anchor="middle" font-size="18" font-family="Mochiy Pop One,sans-serif" fill="#3b2350">生き物？</text><path d="M154 52 h52 a12 12 0 0 1 12 12 v16 a12 12 0 0 1 -12 12 h-8 v12 l-14 -12 h-30 a12 12 0 0 1 -12 -12 v-16 a12 12 0 0 1 12 -12z" fill="#ffd84d" stroke="#3b2350" stroke-width="3.5"/><text x="180" y="80" text-anchor="middle" font-size="18" font-family="Mochiy Pop One,sans-serif" fill="#3b2350">はい</text>${placed(face(0), 6, 72, 44)}${placed(face(1, true), 190, 8, 40)}</svg>`,
  modes: [
    { name: '20問', desc: '質問は20回まで。答えを言うのも1回に数える。' },
    { name: '10問', desc: '質問は10回だけ。いい質問を選ぶのがカギ。' },
    { name: '3分タイムアタック', desc: '回数は無制限。3分以内に当てられるか。' },
  ],
  rules: `<p>出題する人はこっそりお題を決めます（候補から選ぶか、自分で書く）。当てる人は「はい／いいえ」で答えられる質問をします。出題する人は「はい・いいえ・わからない・おしい」で答えます。</p><p>分かったら「答えを言う」。当たったら当てた人に1点、当てられなければ出題した人に1点。出題を交代して2回戦です。</p>`,
  solo: 'CPU のいちごと交代で出題します。ひとりモードでは、質問は例の中から選び、あなたが出題するときはお題を一覧から選びます。',
  begin(s) {
    s.firstSetter = s.gid > 1 ? 1 - (s.firstSetter || 0) : 1;
    Object.assign(s, { rd: 0, rounds: 2, pts: [0, 0] });
    q20NewRound(s); ev(s, 'start');
  },
  act(s, p, a) {
    if (s.st !== 'play') return false;
    const asker = 1 - s.setter;
    if (a.k === 'set' && s.ph === 'pick' && p === s.setter) {
      const t = Array.isArray(a.t) ? a.t.filter(Number.isInteger).slice(0, 30) : [];
      if (!t.length) return false;
      SEC[p] = t; if (SOLO && Number.isInteger(a.i) && a.i >= 0 && a.i < Q20_DB.length) s.cpuItem = a.i;
      s.ph = 'ask'; ev(s, 'start'); return true;
    }
    if ((a.k === 'q' || a.k === 'guess') && s.ph === 'ask' && p === asker) {
      const t = Array.isArray(a.t) ? a.t.filter(Number.isInteger).slice(0, 40) : [];
      if (!t.length) return false;
      const L = { t, a: null }; if (a.k === 'guess') { L.g = 1; if (Number.isInteger(a.gi)) L.gi = a.gi; }
      if (a.k === 'q' && Number.isInteger(a.q) && a.q >= 0 && a.q < 18) L.q = a.q;
      s.log.push(L); s.used++; s.ph = 'answer'; ev(s, 'drop'); return true;
    }
    if (a.k === 'ans' && s.ph === 'answer' && p === s.setter && Number.isInteger(a.v)) {
      const L = s.log[s.log.length - 1];
      if (L.g ? !(a.v === 4 || a.v === 5 || a.v === 3) : !(a.v >= 0 && a.v <= 3)) return false;
      L.a = a.v; ev(s, a.v === 4 ? 'win' : a.v === 0 ? 'ok' : 'drop');
      if (a.v === 4) { q20EndRound(s, true); return true; }
      if (s.used >= Q20_LIM[s.mode]) { q20EndRound(s, false); return true; }
      s.ph = 'ask'; return true;
    }
    if (a.k === 'next' && s.ph === 'end') {
      if (s.rd >= s.rounds) { s.st = 'over'; const [x, y] = s.pts; s.win = x === y ? 'draw' : x > y ? 0 : 1; if (s.win !== 'draw') s.sc[s.win]++; ev(s, 'win'); return true; }
      q20NewRound(s); return true;
    }
    return false;
  },
  sec() { const s = S; if (s.mode === 2 && (s.ph === 'ask' || s.ph === 'answer')) { if (--s.left <= 0) q20EndRound(s, false); push(); } },
  cpu(s) {
    const id = 'q20' + s.gid + '-' + s.rd + '-' + s.log.length + s.ph;
    if (s.setter === 1) {
      if (s.ph === 'pick' && cpuReady(id, 800)) { const i = rnd(Q20_DB.length); hostAct(1, { k: 'set', i, t: toCodes(Q20_DB[i][0], 30) }); }
      if (s.ph === 'answer' && cpuReady(id, 900)) hostAct(1, { k: 'ans', v: q20CpuAnswer(s) });
    } else if (s.ph === 'ask' && cpuReady(id, lv([1800, 1500, 1200]))) hostAct(1, q20CpuAsk(s));
  },
  build() { $('#stage').innerHTML = '<div class="q2"><div class="q2-main"><div id="q2-top" class="q2-top"></div><div id="q2-log" class="q2-log"></div><div id="q2-ctl" class="q2-ctl"></div></div><aside id="q2-side" class="q2-side"></aside></div>'; },
  click(e) {
    const s = S, t = e.target;
    const ex = t.closest('[data-ex]'); if (ex) { const i = +ex.dataset.ex; q20Send('q', ex.dataset.q !== undefined ? +ex.dataset.q : undefined, ex.textContent.trim()); return; }
    if (t.closest('[data-send]')) return q20Send('q');
    if (t.closest('[data-guess]')) return q20Send('guess');
    const an = t.closest('[data-ans]'); if (an) return act({ k: 'ans', v: +an.dataset.ans });
    const pk = t.closest('[data-pk]'); if (pk) { const i = +pk.dataset.pk; q20Mine = Q20_DB[i][0]; act({ k: 'set', i, t: toCodes(Q20_DB[i][0], 30) }); return; }
    if (t.closest('[data-setfree]')) { const v = ($('#q2-free') || {}).value || ''; if (v.trim()) { q20Mine = v.trim().slice(0, 30); act({ k: 'set', t: toCodes(q20Mine, 30) }); } return; }
    if (t.closest('[data-shuf]')) { q20Pick = []; render(); return; }
    if (t.closest('[data-next]')) return act({ k: 'next' });
    if (t.closest('[data-list]')) { q20ListOpen = !q20ListOpen; render(); }
  },
  render() {
    const s = S, m = me(), setter = s.setter, asker = 1 - setter, iSet = m === setter;
    const key = s.gid + '-' + s.rd;
    if (q20Key !== key) { q20Key = key; q20Draft = ''; q20Pick = []; q20ListOpen = false; if (!iSet) q20Mine = ''; }
    const lim = Q20_LIM[s.mode];
    $('#q2-top').innerHTML = `<span class="q2-round">${s.rd} / ${s.rounds} 回戦</span><span>${chip(setter)} が出題・${chip(asker)} が当てる</span><span class="q2-cnt">${s.mode === 2 ? `のこり <b>${Math.floor(s.left / 60)}:${String(s.left % 60).padStart(2, '0')}</b>` : `質問 <b>${s.used}</b> / ${lim}`}</span>`;
    /* 質問と答えの記録 */
    const log = s.log.map(L => `<div class="q2-row${L.g ? ' g' : ''}"><div class="q2-b a">${face(asker)}<span>${L.g ? '答え：' : ''}${esc(fromCodes(L.t, 40))}</span></div>${L.a != null ? `<div class="q2-b s r${L.a}"><span>${Q20_A[L.a]}</span>${face(setter, L.a === 4)}</div>` : ''}</div>`).join('');
    const lg = $('#q2-log'), lk = s.log.length + '-' + s.log.map(L => L.a).join() + s.ph;
    if (lg.dataset.rk !== lk) { lg.dataset.rk = lk; lg.innerHTML = log || `<p class="q2-empty">${s.ph === 'pick' ? `${chip(setter)} がお題を決めています…` : 'まだ質問はありません。右の例を参考に、最初の質問をしてみよう'}</p>`; lg.scrollTop = lg.scrollHeight; }
    /* 操作 */
    let c = '';
    if (s.ph === 'pick') {
      if (iSet) {
        if (!q20Pick.length) q20Pick = shuffle(Q20_DB.map((_, i) => i)).slice(0, 8);
        c = `<p class="q2-h">お題を決めてください（あいてには見えません）</p>
          <div class="q2-picks">${(SOLO || q20ListOpen ? Q20_DB.map((_, i) => i) : q20Pick).map(i => `<button type="button" data-pk="${i}">${esc(Q20_DB[i][1][0] || Q20_DB[i][0])}</button>`).join('')}</div>
          ${SOLO ? '' : `<div class="q2-row2"><button type="button" class="q2-mini" data-shuf="1">ほかの候補</button><button type="button" class="q2-mini" data-list="1">${q20ListOpen ? '候補だけ表示' : '全部の候補を見る'}</button></div>
          <div class="q2-in"><input id="q2-free" maxlength="30" placeholder="自分で書く（例：パンダ）"><button type="button" class="b-lemon" data-setfree="1">これにする</button></div>`}`;
      } else c = `<p class="q2-h">${chip(setter)} がお題を考えています。どんな質問をするか、右の例を見ておこう</p>`;
    } else if (s.ph === 'ask' || s.ph === 'answer') {
      if (iSet) {
        c = `<p class="q2-secret">あなたのお題：<b>${esc(q20Mine || '（このPCでは見えません）')}</b></p>`;
        if (s.ph === 'answer') {
          const L = s.log[s.log.length - 1];
          c += L.g ? `<div class="q2-ans">${[[4, '正解！'], [3, 'おしい！'], [5, 'ちがう']].map(([v, n]) => `<button type="button" data-ans="${v}" class="r${v}">${n}</button>`).join('')}</div>`
            : `<div class="q2-ans">${[0, 1, 2, 3].map(v => `<button type="button" data-ans="${v}" class="r${v}"><kbd>${v + 1}</kbd>${Q20_A[v]}</button>`).join('')}</div>`;
        } else c += `<p class="q2-h">${chip(asker)} の質問を待っています…</p>`;
      } else {
        if (s.ph === 'answer') c = `<p class="q2-h">${chip(setter)} が答えを考えています…</p>`;
        else if (SOLO) c = `<p class="q2-h">右の質問をクリックして聞いてみよう。分かったら下に答えを入れて「答えを言う」</p><div class="q2-in"><input id="q2-in" maxlength="30" placeholder="答え（例：ぞう）" value="${esc(q20Draft)}"><button type="button" class="b-lemon" data-guess="1">答えを言う</button></div>`;
        else c = `<div class="q2-in"><input id="q2-in" maxlength="40" placeholder="質問を入力（例：それは生き物ですか？）" value="${esc(q20Draft)}"><button type="button" data-send="1">質問する</button><button type="button" class="b-lemon" data-guess="1">答えを言う</button></div><p class="sub">「答えを言う」は、入力した内容を答えとして伝えます（1回に数えます）</p>`;
      }
    } else if (s.ph === 'end') {
      c = `<div class="q2-end"><p>${s.got ? `${chip(asker)} が当てた！` : `時間（回数）切れ… ${chip(setter)} の勝ち`}</p><p>お題は <b>${esc(fromCodes(s.ans, 30))}</b> でした</p>${s.st === 'play' ? `<button type="button" class="b-lemon" data-next="1">${s.rd >= s.rounds ? '結果を見る' : '次の回へ（出題を交代）'}</button>` : ''}</div>`;
    }
    const ct = $('#q2-ctl'), ck = c + (document.activeElement && document.activeElement.id);
    if (ct.dataset.rh !== c) {
      const had = document.activeElement && (document.activeElement.id === 'q2-in' || document.activeElement.id === 'q2-free');
      ct.dataset.rh = c; ct.innerHTML = c;
      const inp = $('#q2-in'); if (inp) { inp.oninput = () => { q20Draft = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); q20Send(SOLO ? 'guess' : 'q'); } }; if (had || (!iSet && s.ph === 'ask')) inp.focus(); }
      const fr = $('#q2-free'); if (fr) fr.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ct.querySelector('[data-setfree]').click(); } };
    }
    /* 右側：例の質問 */
    const canAsk = !iSet && s.ph === 'ask';
    const side = SOLO ? `<h3>質問する（クリック）</h3><div class="q2-exs">${Q20_Q.map((q, i) => `<button type="button" data-ex="1" data-q="${i}"${canAsk && !s.log.some(L => L.q === i) ? '' : ' disabled'}>${q}</button>`).join('')}</div>`
      : `<h3>質問の例${canAsk ? '（クリックで送る）' : ''}</h3>${Q20_EX.map(([h, qs]) => `<p class="q2-exh">${h}</p><div class="q2-exs">${qs.map(q => `<button type="button" data-ex="1"${canAsk ? '' : ' disabled'}>${q}</button>`).join('')}</div>`).join('')}<p class="q2-tip">コツ：はじめは「生き物？」「食べ物？」のように大きく分けて、だんだん細かくしていくと当てやすい。</p>`;
    const sd = $('#q2-side'); if (sd.dataset.rh !== side) { sd.dataset.rh = side; sd.innerHTML = side; }
  },
  result(s) { return `${youOr(0)} ${s.pts[0]}点　${youOr(1)} ${s.pts[1]}点`; },
  key(e, inInput) {
    const s = S; if (inInput) return;
    if (s.ph === 'answer' && me() === s.setter && /^[1-4]$/.test(e.key) && !s.log[s.log.length - 1].g) act({ k: 'ans', v: +e.key - 1 });
    if (s.ph === 'end' && e.key === 'Enter') act({ k: 'next' });
  },
});
function q20Send(kind, qi, text) {
  const s = S; if (s.ph !== 'ask' || me() === s.setter) return;
  const t = (text !== undefined ? text : q20Draft).trim();
  if (!t) return;
  const a = { k: kind, t: toCodes(t, 40) };
  if (qi !== undefined) a.q = qi;
  if (SOLO && kind === 'guess') { const gi = Q20_DB.findIndex(it => q20Match(it, t)); if (gi >= 0) a.gi = gi; }
  if (text === undefined) q20Draft = '';
  act(a);
}

addCss(`
.q2{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;align-items:start}
@media(max-width:860px){.q2{grid-template-columns:minmax(0,1fr)}}
.q2-main{display:grid;gap:12px}
.q2-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:space-between;font-weight:700}
.q2-round{background:var(--lilac);border-radius:99px;padding:2px 12px}
.q2-cnt b{font:22px var(--pop);color:var(--ichigo)}
.q2-log{height:min(46vh,380px);overflow-y:auto;background:var(--card);border:3px solid var(--line);border-radius:26px;box-shadow:0 7px 0 var(--line);padding:14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;
  background-image:radial-gradient(circle,rgba(201,181,245,.35) 1.5px,transparent 2px);background-size:22px 22px}
.q2-empty{margin:auto;color:var(--mute);font-weight:700;text-align:center}
.q2-row{display:flex;flex-direction:column;gap:4px}
.q2-b{display:flex;align-items:flex-end;gap:6px;max-width:85%}
.q2-b svg{width:34px;height:30px;flex:none}
.q2-b span{background:#e9f6ff;border:2.5px solid #3b2350;border-radius:18px 18px 18px 4px;padding:6px 12px;font-weight:700;animation:pop .25s}
.q2-row.g .q2-b.a span{background:var(--lemon-l)}
.q2-b.s{align-self:flex-end}
.q2-b.s span{border-radius:18px 18px 4px 18px;background:#fff}
.q2-b.r0 span{background:#d6f5e3}.q2-b.r1 span{background:#ffd9df}.q2-b.r3 span{background:#fff0a8}.q2-b.r4 span{background:var(--lemon);font-size:18px}.q2-b.r5 span{background:#e2e2f0}
.q2-ctl{display:grid;gap:8px}
.q2-h{margin:0;font-weight:700;text-align:center}
.q2-in{display:flex;gap:8px}
.q2-in input{flex:1;min-width:0;font:inherit;font-weight:700;font-size:17px;padding:10px 14px;border:3px solid var(--line);border-radius:16px;background:var(--card)}
.q2-in input:focus{outline:3px solid var(--soda);outline-offset:1px}
.q2-in button{font-size:15px;padding:8px 14px;white-space:nowrap}
.q2-ans{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.q2-ans button{justify-content:center;font-size:18px;padding:12px 8px}
.q2-ans .r0{background:#d6f5e3}.q2-ans .r1{background:#ffd9df}.q2-ans .r3{background:#fff0a8}.q2-ans .r4{background:var(--lemon)}
.q2-secret{margin:0;text-align:center;font-weight:700}
.q2-secret b{font:22px var(--pop);background:var(--lemon-l);border-radius:12px;padding:0 10px}
.q2-picks{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-height:230px;overflow:auto}
.q2-picks button{font-size:15px;padding:6px 12px;box-shadow:0 3px 0 var(--line)}
.q2-row2{display:flex;gap:8px;justify-content:center}
.q2-mini{font-size:13px;padding:4px 12px;box-shadow:0 2px 0 var(--line)}
.q2-end{text-align:center;font-weight:700;background:var(--card);border:3px solid var(--line);border-radius:22px;padding:12px;box-shadow:0 5px 0 var(--line)}
.q2-end p{margin:4px 0}
.q2-end b{font:26px var(--pop);color:var(--ichigo)}
.q2-side{background:var(--card);border:3px dashed var(--line);border-radius:24px;padding:12px 14px;max-height:min(70vh,560px);overflow:auto}
.q2-side h3{font:15px var(--pop);margin:0 0 6px}
.q2-exh{margin:8px 0 4px;font-size:12px;font-weight:700;color:var(--mute)}
.q2-exs{display:flex;flex-wrap:wrap;gap:5px}
.q2-exs button{font-size:13px;padding:4px 10px;box-shadow:0 2px 0 var(--line);border-width:2px;text-align:left}
.q2-exs button:disabled{opacity:.45;cursor:default}
.q2-tip{font-size:12px;color:var(--mute);margin:10px 0 0;line-height:1.6}
`);
