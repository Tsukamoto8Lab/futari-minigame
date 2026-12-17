/* =====================================================
   63. 以心伝心（協力）
   - お題（「夏といえば？」など）に、2人が同時に答える。同じ答えなら成功
   - 問題数は選べて、クリア目標はいつも問題数の7割（切り上げ）
   - 答えが少しちがっても、2人とも「同じ！」を押せば成功にできる
   ===================================================== */
const IS_Q = [
  ['赤い果物といえば？', 'りんご|林檎/いちご|苺/さくらんぼ/すいか|西瓜/トマト'],
  ['夏といえば？', '海|うみ/すいか|西瓜/花火|はなび/かき氷|かきごおり/夏休み|なつやすみ/せみ|蝉'],
  ['冬といえば？', '雪|ゆき/こたつ|炬燵/クリスマス/お正月|正月|おしょうがつ/みかん|蜜柑/雪だるま|ゆきだるま'],
  ['朝ごはんといえば？', 'パン|トースト|食パン/ごはん|ご飯|白ごはん|白米/たまごやき|卵焼き|玉子焼き/納豆|なっとう/みそしる|味噌汁|みそ汁'],
  ['黄色いものといえば？', 'バナナ/レモン/ひよこ/ひまわり|向日葵/たんぽぽ/信号|しんごう'],
  ['動物園の人気者といえば？', 'パンダ/ぞう|象/キリン|きりん/ライオン/ペンギン/コアラ'],
  ['おにぎりの具といえば？', '鮭|さけ|しゃけ/梅|うめ|梅干し|うめぼし/ツナマヨ|ツナ|ツナマヨネーズ/こんぶ|昆布/おかか/明太子|めんたいこ|たらこ'],
  ['学校にあるものといえば？', '黒板|こくばん/机|つくえ/先生|せんせい/体育館|たいいくかん/チャイム/給食|きゅうしょく'],
  ['お寿司のネタといえば？', 'まぐろ|マグロ|鮪|トロ/サーモン|さーもん/いくら/えび|海老|エビ/たまご|玉子/いか|イカ'],
  ['空にあるものといえば？', '雲|くも/太陽|たいよう/月|つき/星|ほし/飛行機|ひこうき/鳥|とり'],
  ['丸いものといえば？', 'ボール|ぼーる|球/月|つき/太陽|たいよう/ドーナツ/時計|とけい/ピザ'],
  ['お祭りの屋台といえば？', 'たこ焼き|たこやき/金魚すくい|きんぎょすくい/わたあめ|綿あめ|綿菓子|わたがし/りんご飴|りんごあめ/焼きそば|やきそば/かき氷|かきごおり'],
  ['甘いものといえば？', 'チョコ|チョコレート/ケーキ/あめ|飴|キャンディ/アイス|アイスクリーム/プリン/わたあめ|綿あめ'],
  ['白いものといえば？', '雪|ゆき/牛乳|ぎゅうにゅう|ミルク/豆腐|とうふ/紙|かみ/雲|くも/塩|しお'],
  ['カレーの具といえば？', 'じゃがいも|ジャガイモ|ポテト/にんじん|人参|ニンジン/たまねぎ|玉ねぎ|玉葱/肉|にく/牛肉|ぎゅうにく|ビーフ/豚肉|ぶたにく|ポーク'],
  ['春といえば？', '桜|さくら/お花見|花見|はなみ/入学式|にゅうがくしき/ちょうちょ|蝶|ちょう/たんぽぽ/新学期|しんがっき'],
  ['秋といえば？', '紅葉|もみじ|こうよう/焼き芋|やきいも|さつまいも/栗|くり/お月見|月見|つきみ/運動会|うんどうかい/読書|どくしょ'],
  ['海の生き物といえば？', '魚|さかな/くじら|鯨/イルカ|いるか/タコ|たこ|蛸/カニ|かに|蟹/クラゲ|くらげ'],
  ['乗り物といえば？', '車|くるま|自動車/電車|でんしゃ/飛行機|ひこうき/自転車|じてんしゃ/バス/新幹線|しんかんせん'],
  ['ラーメンの味といえば？', 'しょうゆ|醤油|しょうゆラーメン/みそ|味噌|みそラーメン/とんこつ|豚骨/しお|塩'],
  ['雨の日に使うものといえば？', '傘|かさ/長ぐつ|長靴|ながぐつ/レインコート|カッパ|雨合羽/タオル'],
  ['遊園地の乗り物といえば？', 'ジェットコースター/観覧車|かんらんしゃ/メリーゴーランド/コーヒーカップ/お化け屋敷|おばけやしき'],
  ['ピザの具といえば？', 'チーズ/トマト/サラミ/ピーマン/ベーコン/コーン|とうもろこし'],
  ['朝起きてまずすることといえば？', '顔を洗う|洗顔|かおをあらう/歯みがき|歯磨き|はみがき/トイレ/スマホを見る|スマホ/二度寝|にどね/着替え|きがえ'],
  ['かわいい動物といえば？', 'ねこ|猫|ネコ/いぬ|犬|イヌ/うさぎ|兎|ウサギ/ハムスター/パンダ/ひよこ'],
  ['運動会の競技といえば？', 'リレー/玉入れ|たまいれ/綱引き|つなひき/かけっこ|徒競走/騎馬戦|きばせん/大玉転がし|大玉ころがし'],
  ['コンビニで買うものといえば？', 'おにぎり/飲み物|のみもの|ジュース/お弁当|弁当|べんとう/アイス/からあげ|唐揚げ/パン'],
  ['緑色の野菜といえば？', 'ピーマン/キャベツ/ブロッコリー/きゅうり|胡瓜|キュウリ/ほうれん草|ほうれんそう/レタス'],
  ['誕生日にもらうとうれしいものといえば？', 'プレゼント/ケーキ/花|はな|花束/手紙|てがみ/お金|おかね/ゲーム'],
  ['お弁当のおかずといえば？', '卵焼き|たまごやき|玉子焼き/からあげ|唐揚げ/ウインナー|ソーセージ|たこさんウインナー/ハンバーグ/ミニトマト|プチトマト/ブロッコリー'],
  ['キャンプでするものといえば？', 'バーベキュー|BBQ/テント/たき火|焚き火/カレー/星を見る|星|星空/釣り|つり'],
  ['お鍋の具といえば？', '白菜|はくさい/豆腐|とうふ/ねぎ|ネギ|長ねぎ/きのこ|しいたけ|えのき/肉|にく/鶏肉|とりにく'],
  ['楽器といえば？', 'ピアノ/ギター/ドラム|太鼓|たいこ/バイオリン|ヴァイオリン/リコーダー|笛|ふえ/トランペット'],
  ['寝る前にすることといえば？', '歯みがき|歯磨き|はみがき/お風呂|おふろ|風呂/スマホ|スマホを見る/トイレ/読書|本を読む/ストレッチ'],
  ['犬の名前といえば？', 'ポチ/シロ/ハチ/コロ/モモ/ココ'],
  ['ねこの名前といえば？', 'タマ/ミケ/クロ/シロ/モモ/レオ'],
  ['クリスマスといえば？', 'サンタ|サンタクロース/プレゼント/ツリー|クリスマスツリー/ケーキ/トナカイ/チキン'],
  ['お正月といえば？', 'おもち|もち|餅|お餅/お年玉|おとしだま/おせち|おせち料理/初詣|はつもうで/年賀状|ねんがじょう/こたつ'],
  ['高級な果物といえば？', 'メロン/マンゴー/いちご|苺/ぶどう|葡萄|シャインマスカット/もも|桃/さくらんぼ'],
  ['夏休みの宿題といえば？', '自由研究|じゆうけんきゅう/絵日記|えにっき|日記/読書感想文|感想文/ドリル/ラジオ体操/工作|こうさく'],
  ['たまご料理といえば？', '卵焼き|たまごやき|玉子焼き/目玉焼き|めだまやき/オムライス/ゆで卵|ゆでたまご/茶わん蒸し|茶碗蒸し/卵かけご飯|たまごかけごはん|TKG'],
  ['体の中で2つあるものといえば？', '目|め/耳|みみ/手|て/足|あし/腕|うで/ほっぺ|頬'],
  ['魔法使いが持っているものといえば？', 'ほうき|箒/杖|つえ|ステッキ/帽子|ぼうし|とんがり帽子/マント/本|魔法の本/薬|くすり'],
  ['お化け屋敷にいるものといえば？', 'おばけ|お化け/ゆうれい|幽霊/ゾンビ/がいこつ|骸骨/ろくろ首|ろくろくび/のっぺらぼう'],
  ['冷蔵庫に入っているものといえば？', '牛乳|ぎゅうにゅう|ミルク/卵|たまご/野菜|やさい/お茶|おちゃ|麦茶/ジュース/バター'],
  ['赤いものといえば？', 'りんご|林檎/トマト/ポスト/消防車|しょうぼうしゃ/いちご|苺/信号|しんごう'],
  ['休みの日にすることといえば？', '寝る|ねる|昼寝/ゲーム/買い物|かいもの/散歩|さんぽ/映画|えいが/ゴロゴロ|ごろごろ'],
  ['カタカナの食べ物といえば？', 'カレー/パン/ラーメン/ピザ/ハンバーグ/ケーキ'],
  ['夏の虫といえば？', 'セミ|せみ|蝉/カブトムシ|かぶとむし/蚊|か/ホタル|ほたる|蛍/クワガタ/トンボ|とんぼ'],
  ['公園にあるものといえば？', 'すべり台|滑り台/ブランコ/砂場|すなば/ベンチ/鉄棒|てつぼう/噴水|ふんすい'],
  ['「パ」で始まる食べ物といえば？', 'パン/パスタ/パイナップル/パフェ/パンケーキ/パプリカ'],
  ['ジュースの味といえば？', 'オレンジ|みかん/りんご|アップル/ぶどう|グレープ/メロン/もも|ピーチ/コーラ'],
  ['サンドイッチの具といえば？', 'たまご|卵/ハム/ツナ/レタス/トマト/チーズ'],
  ['和食といえば？', '寿司|すし|お寿司/天ぷら|てんぷら/みそ汁|味噌汁|みそしる/そば|蕎麦/すき焼き|すきやき/焼き魚|やきざかな'],
  ['掃除道具といえば？', 'ほうき|箒/ぞうきん|雑巾/掃除機|そうじき/ちりとり/モップ/はたき'],
  ['アイスの味といえば？', 'バニラ/チョコ|チョコレート/いちご|ストロベリー/抹茶|まっちゃ/ソーダ/ミント|チョコミント'],
  ['宇宙にあるものといえば？', '星|ほし/月|つき/太陽|たいよう/ロケット/地球|ちきゅう/ブラックホール'],
  ['「ん」で終わる食べ物といえば？', 'ラーメン/みかん/パン/うどん/ごはん|ご飯/にんじん|人参'],
  ['プールで使うものといえば？', '浮き輪|うきわ/ゴーグル/水着|みずぎ/ビート板|びーとばん/タオル/帽子|水泳帽|ぼうし'],
  ['好きな給食のメニューといえば？', 'カレー|カレーライス/揚げパン|あげパン/ソフト麺|ソフトめん/からあげ|唐揚げ/プリン/シチュー'],
].map(([q, a]) => [q, a.split('/').map(x => x.split('|'))]);
const isNorm = t => q20Norm(t).replace(/[ー〜~]/g, '');
/* 答えが、お題のどの答えにあたるか（なければ -1） */
const isWhich = (qi, t) => { const g = isNorm(t); return g ? IS_Q[qi][1].findIndex(al => al.some(x => isNorm(x) === g)) : -1; };
const isSame = (qi, a, b) => { const x = isNorm(a), y = isNorm(b); if (!x || !y) return false; if (x === y) return true; const i = isWhich(qi, a); return i >= 0 && i === isWhich(qi, b); };
const IS_N = [5, 10, 15, 20];
let isDraft = '', isKey = '', isPicked = -1;

function isNext(s) {
  s.i++; s.ph = 'answer'; s.ready = [0, 0]; s.ans = [[], []]; s.m = 0; s.same = [0, 0]; s.nx = [0, 0]; s.mv = 0;
  s.left = s.mode === 2 ? 10 : 45; SEC = [null, null];
  const qi = s.qs[s.i - 1]; s.ch = shuffle(IS_Q[qi][1].slice(0, 4).map((_, j) => j));
  ev(s, 'start');
}
function isReveal(s) {
  if (s.ph !== 'answer') return;
  const qi = s.qs[s.i - 1];
  const t = [0, 1].map(p => SEC[p] == null ? '' : SEC[p]);
  s.ans = t.map(x => toCodes(x, 20));
  s.m = t[0] && t[1] && isSame(qi, t[0], t[1]) ? 1 : 0;
  if (s.m) s.ok++;
  s.hist.push(s.m); s.ph = 'reveal'; ev(s, s.m ? 'win' : 'bad');
}
function isAdvance(s) {
  if (s.i >= s.n) { s.st = 'over'; s.win = s.ok >= s.target ? 'clear' : 'fail'; ev(s, s.win === 'clear' ? 'win' : 'bad'); return; }
  isNext(s);
}
function isCpuAnswer(s) {
  const qi = s.qs[s.i - 1], ans = IS_Q[qi][1];
  const r = Math.random(), top = lv([.42, .6, .78]);
  let j = r < top ? 0 : r < top + (1 - top) * .55 ? 1 : 2 + rnd(Math.max(1, Math.min(4, ans.length) - 2));
  if (s.mode === 1) j = Math.min(j, 3);
  return ans[j][0];
}

defGame('ishin', 'coop', {
  name: '以心伝心',
  coop: true,
  desc: '「夏といえば？」に2人が同時に答える。同じ答えになったら成功！',
  hint: '答えを入力して <kbd>Enter</kbd>（4択は <kbd>1</kbd>〜<kbd>4</kbd>）　答え合わせのあとは <kbd>Enter</kbd> で次へ',
  icon: `<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#fff0f5"/><path d="M120 104 C70 72 58 50 70 34 C82 18 106 24 120 42 C134 24 158 18 170 34 C182 50 170 72 120 104Z" fill="#ff9ec0" stroke="#3b2350" stroke-width="4"/>${placed(face(0, true), 8, 50, 56)}${placed(face(1, true), 176, 50, 56)}<path d="M20 30 h52 a10 10 0 0 1 10 10 v8 a10 10 0 0 1 -10 10 h-30 l-10 8 v-8 h-12 a10 10 0 0 1 -10 -10 v-8 a10 10 0 0 1 10 -10z" fill="#fffdfa" stroke="#3b2350" stroke-width="3"/><text x="46" y="51" text-anchor="middle" font-size="15" font-family="Mochiy Pop One,sans-serif" fill="#3b2350">すいか</text><path d="M168 30 h52 a10 10 0 0 1 10 10 v8 a10 10 0 0 1 -10 10 h-12 v8 l-10 -8 h-30 a10 10 0 0 1 -10 -10 v-8 a10 10 0 0 1 10 -10z" fill="#fffdfa" stroke="#3b2350" stroke-width="3"/><text x="194" y="51" text-anchor="middle" font-size="15" font-family="Mochiy Pop One,sans-serif" fill="#3b2350">すいか</text></svg>`,
  modes: [
    { name: 'フリー回答', desc: '答えを自由に書く。1問45秒。いちばんありそうな答えを狙おう。' },
    { name: 'えらぶ（4択）', desc: '4つの候補から選ぶ。同じものを選べたら成功。' },
    { name: 'スピード', desc: '自由に書くけど、1問10秒。考えすぎるとそろわない。' },
  ],
  opts: [{ k: 'n', label: '問題数', vals: IS_N, def: 1, fmt: v => `${v}問（目標 ${Math.ceil(v * .7)}問）`, note: 'クリア目標は、いつも問題数の7割（切り上げ）です' }],
  rules: `<p>お題に2人が同時に答えます。同じ答えなら成功。ひらがな・カタカナ・漢字のちがいや、よくある言いかえ（「卵焼き」と「たまごやき」など）は同じとみなします。</p><p>判定でちがうと出ても、2人とも「同じ！」を押せば成功にできます。目標の数だけそろえばクリアです。</p>`,
  solo: 'CPU のいちごとペアで挑戦します。強さを上げると、いちごが「みんなが言いそうな答え」を選びやすくなります。',
  begin(s) {
    const n = IS_N[s.opt.n];
    Object.assign(s, { n, target: Math.ceil(n * .7), i: 0, ok: 0, hist: [], qs: shuffle(IS_Q.map((_, i) => i)).slice(0, n) });
    isNext(s);
  },
  act(s, p, a) {
    if (s.st !== 'play') return false;
    if (a.k === 'ans' && s.ph === 'answer' && SEC[p] == null) {
      let t = '';
      if (s.mode === 1) { if (!Number.isInteger(a.c) || a.c < 0 || a.c > 3) return false; t = IS_Q[s.qs[s.i - 1]][1][s.ch[a.c]][0]; }
      else t = fromCodes(Array.isArray(a.t) ? a.t : [], 20).trim();
      if (!t) return false;
      SEC[p] = t; s.ready[p] = 1;
      if (s.ready[0] && s.ready[1]) isReveal(s);
      return true;
    }
    if (a.k === 'same' && s.ph === 'reveal' && !s.m && s.ans[0].length && s.ans[1].length) {
      s.same[p] = 1;
      if (s.same[0] && s.same[1]) { s.m = 1; s.mv = 1; s.ok++; s.hist[s.hist.length - 1] = 1; ev(s, 'win'); }
      return true;
    }
    if (a.k === 'next' && s.ph === 'reveal') { s.nx[p] = 1; if (s.nx[0] && s.nx[1]) isAdvance(s); return true; }
    return false;
  },
  sec() { const s = S; if (s.ph === 'answer') { if (--s.left <= 0) isReveal(s); push(); } },
  cpu(s) {
    const id = 'is' + s.gid + '-' + s.i + s.ph;
    if (s.ph === 'answer' && !s.ready[1] && cpuReady(id, s.mode === 2 ? 2500 + rnd(4000) : 2500 + rnd(5000))) {
      const t = isCpuAnswer(s);
      if (s.mode === 1) hostAct(1, { k: 'ans', c: s.ch.indexOf(IS_Q[s.qs[s.i - 1]][1].findIndex(al => al[0] === t)) });
      else hostAct(1, { k: 'ans', t: toCodes(t, 20) });
    }
    if (s.ph === 'reveal') {
      if (s.same[0] && !s.same[1] && !s.m) hostAct(1, { k: 'same' });
      if (s.nx[0] && !s.nx[1]) hostAct(1, { k: 'next' });
    }
  },
  build() { $('#stage').innerHTML = '<div class="is"><div id="is-top" class="is-top"></div><div id="is-q" class="is-q"></div><div class="is-pair"><div id="is-a0" class="is-a"></div><div id="is-heart" class="is-heart"></div><div id="is-a1" class="is-a"></div></div><div id="is-ctl" class="is-ctl"></div></div>'; },
  click(e) {
    const c = e.target.closest('[data-c]'); if (c) { isPicked = +c.dataset.c; act({ k: 'ans', c: isPicked }); render(); return; }
    if (e.target.closest('[data-send]')) return isSend();
    if (e.target.closest('[data-same]')) return act({ k: 'same' });
    if (e.target.closest('[data-nx]')) return act({ k: 'next' });
  },
  render() {
    const s = S, m = me(), qi = s.qs[s.i - 1], key = s.gid + '-' + s.i;
    if (isKey !== key) { isKey = key; isDraft = ''; isPicked = -1; }
    $('#is-top').innerHTML = `<span>${s.i} / ${s.n} 問目</span><div class="is-dots">${[...Array(s.n)].map((_, j) => `<i class="${j < s.hist.length ? (s.hist[j] ? 'ok' : 'ng') : j === s.i - 1 ? 'now' : ''}"></i>`).join('')}</div><span>そろった <b>${s.ok}</b> / 目標 ${s.target}</span>${s.ph === 'answer' ? `<span class="is-left${s.left <= 5 ? ' warn' : ''}">のこり ${s.left}秒</span>` : ''}`;
    $('#is-q').textContent = IS_Q[qi][0];
    const rev = s.ph === 'reveal' || s.st === 'over';
    [0, 1].forEach(p => {
      const t = rev ? fromCodes(s.ans[p], 20) : '';
      $('#is-a' + p).innerHTML = `${face(p, rev && s.m)}<span class="is-b${rev ? (s.m ? ' ok' : ' ng') : s.ready[p] ? ' rd' : ''}">${rev ? (esc(t) || '（時間切れ）') : s.ready[p] ? '決めた！' : p === m ? '…' : '考え中…'}</span><small>${p === m ? 'あなた' : NAMES[p]}</small>`;
    });
    $('#is-heart').className = 'is-heart' + (rev ? (s.m ? ' ok' : ' ng') : '');
    $('#is-heart').innerHTML = rev ? (s.m ? (s.mv ? '同じ！<small>2人で決めた</small>' : 'そろった！') : 'ざんねん') : '';
    let c = '';
    if (s.ph === 'answer' && !s.ready[m]) {
      if (s.mode === 1) c = `<div class="is-ch">${s.ch.map((j, k) => `<button type="button" data-c="${k}"><kbd>${k + 1}</kbd>${esc(IS_Q[qi][1][j][0])}</button>`).join('')}</div>`;
      else c = `<div class="q2-in"><input id="is-in" maxlength="20" placeholder="答えを入力" autocomplete="off"><button type="button" class="b-lemon" data-send="1">決定</button></div>`;
    } else if (s.ph === 'answer') c = `<p class="is-wait">${s.ready[1 - m] ? '' : `${chip(1 - m)} の答えを待っています…`}</p>`;
    else if (s.ph === 'reveal') {
      c = `<div class="is-rv">${!s.m && s.ans[0].length && s.ans[1].length ? `<button type="button" data-same="1" class="${s.same[m] ? 'on' : ''}">${s.same[m] ? `${chip(1 - m)} の「同じ！」待ち` : 'これは同じ！'}${s.same[1 - m] && !s.same[m] ? '<em>あいてが押しました</em>' : ''}</button>` : ''}
        <button type="button" class="b-lemon" data-nx="1"${s.nx[m] ? ' disabled' : ''}><kbd>Enter</kbd>${s.nx[m] ? 'あいてを待っています' : s.i >= s.n ? '結果を見る' : '次の問題へ'}</button></div>
        <p class="is-pop">みんなが言いそうな答え：${IS_Q[qi][1].slice(0, 3).map(a => esc(a[0])).join('、')}</p>`;
    }
    const ct = $('#is-ctl');
    if (ct.dataset.rh !== c) {
      ct.dataset.rh = c; ct.innerHTML = c;
      const inp = $('#is-in');
      if (inp) { inp.value = isDraft; inp.oninput = () => { isDraft = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); isSend(); } }; inp.focus(); }
    }
  },
  result(s) { return `${s.n}問中 ${s.ok}問 そろいました（目標 ${s.target}問）`; },
  key(e, inInput) {
    const s = S; if (inInput) return;
    if (s.ph === 'answer' && s.mode === 1 && /^[1-4]$/.test(e.key) && !s.ready[me()]) { isPicked = +e.key - 1; act({ k: 'ans', c: isPicked }); }
    else if (s.ph === 'reveal' && e.key === 'Enter') act({ k: 'next' });
  },
});
function isSend() { const s = S; if (s.ph !== 'answer' || s.ready[me()]) return; const t = isDraft.trim(); if (!t) return; act({ k: 'ans', t: toCodes(t, 20) }); }

addCss(`
.is{max-width:760px;margin:auto;display:grid;gap:14px}
.is-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;font-weight:700}
.is-top b{font:22px var(--pop);color:var(--ichigo)}
.is-dots{display:flex;gap:4px;flex-wrap:wrap}
.is-dots i{width:14px;height:14px;border-radius:50%;border:2px solid var(--line);background:var(--card)}
.is-dots i.ok{background:var(--ichigo)}.is-dots i.ng{background:#cfc6dd}.is-dots i.now{background:var(--lemon);animation:blink 1s steps(2) infinite}
.is-left{background:var(--card);border:2px solid var(--line);border-radius:99px;padding:0 10px}
.is-left.warn{background:var(--ichigo);color:#fffdfa}
.is-q{text-align:center;font:clamp(26px,4.4vw,42px)/1.3 var(--pop);background:var(--card);border:4px solid var(--line);border-radius:30px;padding:18px 16px;box-shadow:0 8px 0 var(--line);
  background-image:radial-gradient(circle,rgba(255,158,192,.25) 2px,transparent 2.5px);background-size:20px 20px}
.is-pair{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}
.is-a{display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:700}
.is-a svg{width:70px;height:62px}
.is-a small{color:var(--mute)}
.is-b{min-width:140px;text-align:center;font:clamp(18px,2.6vw,24px) var(--pop);background:var(--card);border:3px solid var(--line);border-radius:20px;padding:8px 14px}
.is-b.rd{background:var(--lemon-l)}
.is-b.ok{background:#ffd6e4;animation:pop .4s}
.is-b.ng{background:#eee9f5}
.is-heart{width:96px;height:86px;display:grid;place-items:center;text-align:center;font:15px/1.2 var(--pop);color:#fffdfa;
  background:no-repeat center/contain url("data:image/svg+xml,%3Csvg viewBox='0 0 100 90' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M50 84 C14 58 4 36 16 20 C28 6 44 12 50 26 C56 12 72 6 84 20 C96 36 86 58 50 84Z' fill='%23e2d8f3' stroke='%233b2350' stroke-width='5'/%3E%3C/svg%3E");padding-bottom:10px}
.is-heart.ok{background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 100 90' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M50 84 C14 58 4 36 16 20 C28 6 44 12 50 26 C56 12 72 6 84 20 C96 36 86 58 50 84Z' fill='%23ff6f9f' stroke='%233b2350' stroke-width='5'/%3E%3C/svg%3E");animation:pop .5s cubic-bezier(.3,1.8,.6,1);text-shadow:0 2px 0 #3b2350}
.is-heart.ng{color:#6b5f85;font-size:13px}
.is-heart small{display:block;font-size:10px}
.is-ctl{display:grid;gap:8px;min-height:60px}
.is-ch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.is-ch button{font-size:20px;justify-content:center;padding:12px}
.is-wait{text-align:center;font-weight:700;color:var(--mute);margin:0}
.is-rv{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.is-rv button{font-size:16px;padding:8px 16px 8px 10px;position:relative}
.is-rv button.on{background:var(--ichigo-l)}
.is-rv button em{position:absolute;top:-12px;right:-8px;font:11px var(--pop);font-style:normal;background:var(--ichigo);color:#fffdfa;border-radius:99px;padding:2px 8px}
.is-pop{text-align:center;color:var(--mute);font-size:13px;font-weight:700;margin:0}
`);
