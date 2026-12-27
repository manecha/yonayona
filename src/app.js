/* ===== 小物 ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mem=(w,k,v)=>{try{const s=window[w];if(v===undefined)return JSON.parse(s.getItem('ov:'+k));v===null?s.removeItem('ov:'+k):s.setItem('ov:'+k,JSON.stringify(v))}catch{return null}};
const tab=(k,v)=>mem('sessionStorage',k,v),disk=(k,v)=>mem('localStorage',k,v);
const HTMLS={};const put=(id,h)=>{const e=$(id);if(e&&(HTMLS[id]!==h||!e.hasChildNodes())){HTMLS[id]=h;e.innerHTML=h}};
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.add('hide'),1500+700*String(t).split('\n').length)}

const jp=n=>n>=60?`${Math.floor(n/60)}分${n%60?n%60+'秒':''}`:n+'秒';
const INFO={
 thief:{n:'怪盗と警備員',solo:'怪盗',duo:'警備員',time:'10分くらい',
  goal:c=>[`姿を見せずに宝を${c.need}つ集め、出口から逃げる。`,'協力して怪盗を追い詰め、同じ部屋に入って捕まえる。'],
  rules:c=>['「となり」は、通路でつながった部屋のこと。壁をはさんだ部屋と斜めの部屋は、となりではない。',c.warp!=='no'&&`3つの出口はワープでつながっている。${c.warp==='all'?'怪盗も警備員も':'怪盗だけが'}、出口から別の出口へ1部屋分の移動で行ける。`,c.run?'怪盗は1ターンに1部屋、静かに動く。2部屋走ることもできるが、走り出した部屋の足音が全員に知られる。':'怪盗は1ターンに1部屋、静かに動く。',`警備員は1ターンに${c.gs===2?'2部屋まで':'1部屋ずつ'}動く。怪盗の位置は見えない。`,c.hear&&`怪盗が動いたとき、${c.hear===2?'2部屋以内':'となりの部屋'}にいた警備員の画面にだけ「気配」が出る。仲間には声で伝える。`,`宝が盗まれたことに警備員が気づくのは、${c.delay?'1ターン後':'盗まれてすぐ'}。`,
   c.fake&&`怪盗の「にせの足音」（${c.fake}回）：好きな部屋で足音を鳴らす。`,c.quant&&`怪盗の「量子化」（${c.quant}回）：動くかわりに、警備員のいない部屋のどれかへランダムに飛ぶ。そのターンは盗めず、使ったことは知られる。`,c.torch&&`警備員の「懐中電灯」（1人${c.torch}回）：今いる部屋から、通路ごしにまっすぐ見える部屋をすべて照らす。壁で止まり、ワープの先は見えない。`,c.cam&&`警備員の「カメラ」（1人${c.cam}回）：選んだ部屋かそのとなりに怪盗がいるか分かる。`,c.dog&&'番犬が館をうろうろしている。場所は全員に見える。怪盗が番犬のいる部屋を通ると、ほえて部屋がバレる。',c.big&&'「×2」の大物の宝は2個分。ただし、盗んだ瞬間に部屋がバレる。',`${c.turns}ターンで夜が明けると警備員の勝ち。`]},
 maze:{n:'罠師の迷宮',solo:'罠師',duo:'探検隊',time:'5〜10分',
  goal:c=>['罠にかけて、探検隊の体力をゼロにする。',`鍵を${c.keys}つ集めて、全員が出口に着く。`],
  rules:c=>[`探検隊には、仲間の周り8マスの罠だけが見える。自分の周りは${c.count?'「何個あるか」しか':'何も'}分からない。`,'近づきすぎると、自分の周りと重なった場所の罠は見えなくなる。',c.shift?'全員が同時に行動を決める。探検隊は1マス移動、罠師は罠を1つだけとなりへ動かせる。':'探検隊は同時に行動を決めて、1マスずつ動く。罠師は最初に罠を置くだけで、動かせない。',c.shift&&'罠が先に動き、そのあと探検隊が進む。つまり、声で教えた道は読まれるかもしれない。',`罠は${c.traps}個。踏むと全員共通の体力（${c.hearts}）が1減り、その罠は消える。`,c.sw&&`紫の「入れ替わりの罠」（${c.sw}個）：踏むと、仲間と場所が入れ替わる。体力はへらないので、近道に使う手もある。`,c.dark&&`罠師の「停電」（${c.dark}回）：使った次のターン、探検隊には罠も個数も見えなくなる。`,c.stone&&`探検隊の「石投げ」（1人${c.stone}回）：動くかわりに、となりのマスの罠をこわす。罠が先に動くので、読まれると空ぶりする。`,c.mum&&`ミイラ（${c.mum}体）：偶数ターンに1歩、一番近い探検隊へ近づく。さわられると体力が1減り、ミイラは棺にもどって眠る。罠を踏ませるか石を当てると、しばらく動けない。`,c.chest&&'宝箱を拾うと体力が1増える。',`${c.turns}ターンを過ぎると罠師の勝ち。`]},
 block:{n:'いじわるブロック',solo:'いじわる役',duo:'ブロック職人',time:'5分くらい',
  goal:c=>['いやなブロックを渡して、置けなくする。',`協力してブロックを置き、縦か横の列をそろえて${c.goal}列消す。`],
  rules:c=>[`いじわる役は手持ちの${c.hand}つから1つ選んで渡す。手持ちは職人に${c.open?'も見える':'は見えない'}。`,'職人は順番に1つずつ置く。','縦か横が8マス埋まると、その列が消える。',c.pass&&`職人は1人${c.pass}回だけ「いらない」と断れる。`,c.turn&&`職人は1人${c.turn}回、渡されたブロックを好きな向きに回せる。`,(c.dbl||c.bomb)&&`職人の「爆弾」：3×3マスを消せる。${c.dbl?'2列以上を同時に消すと1個もらえる。':''}全員で共有。`,c.spin&&`いじわる役の「盤面まわし」（${c.spin}回）：渡す前に、盤全体を右へ90度まわす。`,c.timer&&`いじわる役の「時限ブロック」（${c.timer}回）：置いてから${c.fuse}手以内に1マスも消せないと爆発し、がれきが6個落ちる。`,c.ice&&`いじわる役の「氷ブロック」（${c.ice}回）：列をそろえても1回目はとけるだけ。2回目で消える。`,c.cmb&&'2手続けて列を消すと、おまけで＋1列。',`${c.goal}列消せば職人の勝ち。打つ手がなくなると、いじわる役の勝ち。`]},
 tag:{n:'暗闇鬼ごっこ',solo:'鬼',duo:'逃げる人',time:'数分',
  goal:c=>[`${jp(c.time)}以内に全員捕まえる。`,`${c.mach}つの装置を全部動かす。`],
  rules:c=>['画面を指でなぞった方向に動く（PCは矢印キーかWASD）。見えるのは自分の周りだけ。',`装置に近づいて${c.work}秒いると動く。大勢でやると速いが、鬼に音の方向が伝わる。`,`鬼に触られると捕まる。仲間が${c.rescue}秒そばにいると助け出せる。`,`鬼の足は、逃げる人より${c.oni<3.7?'遅い':c.oni<3.9?'少し速い':'速い'}。`,c.howl&&`鬼は${c.howl}秒ごとに「遠吠え」で近くの人の居場所が分かる。ただし鬼の場所もバレる。`,c.foot&&'鬼には、近くの新しい足あとが見える。',c.item&&'逃げる人は、落ちているアイテムを拾える。ダッシュぐつ（足が速い）、すがた消し（鬼から見えない）、ランプ（遠くまで見える）。',c.flash&&`逃げる人は「閃光」を1人${c.flash}回使える。近くの鬼を2.6秒止める。`]},
 odd:{n:'ひとりだけ違う質問',kind:'対戦　3〜8人',time:'10分くらい',goal:c=>'答えを見せ合って、質問が違った1人を当てる。',
  rules:c=>['全員に質問が届く。1人だけ、少し違う質問が届く'+(c.same==='no'?'。':'ことがある。'),c.main?'全員が答えたら、答えと「みんなの質問」を公開。違う質問だった人は、話を合わせてごまかす。':'全員が答えたら、答えだけを公開。だれの質問が違うのかは、本人にも分からない。','話し合って「だれの質問が違ったか」に投票する。',c.same!=='no'&&'全員が同じ質問だった回もある。そう思ったら「全員同じ」に投票する。',`当てたら${c.hit}点。違う質問だった人は、だませた人数×${c.fool}点。全${c.rounds}問。`]},
 escape:{n:'三分割脱出',kind:'協力・チーム対抗',time:'5〜10分',goal:c=>c.team?`${c.team}チームに分かれて競争。先に${c.rooms}つの部屋を突破したチームの勝ち。`:`${jp(c.limit)}以内に、${c.rooms}つの部屋を突破する。`,
  rules:c=>[c.team?'声が相手チームに聞こえないよう、チームごとに別の通話に分かれる。':'「遊び方」を2〜4チームに変えると、チーム対抗で競争できる。',c.team&&`どのチームにも、同じ種類の謎が同じ順番で出る。${c.copy?'人数が同じチームどうしは、中身もまったく同じ。':'中身はチームごとに違うので、答えは写せない。'}`,c.team&&`制限時間は${jp(c.limit)}。全チームが時間切れなら、突破した部屋の数、次にまちがいの少なさで決まる。`,c.team&&'相手がどの部屋まで進んだかは、画面の上でいつでも見える。1チームは3〜6人で、足りない席にはCPUが入る。','同じチームの画面に、別々の情報が出る。声で伝え合わないと解けない。','答えを入力できる人は、部屋ごとに変わる。全員のボタンで動かす部屋や、全員が同時に選ぶ部屋もある。',c.pen?`まちがえると残り時間が${c.pen}秒へる。`:'まちがえても時間はへらない。',`謎は${KINDS.filter(k=>c[k]).length}種類の中から出る。最近出ていないものが優先。`,'問題は毎回変わる。画面を見せ合うのは禁止。','自分だけに見えるメモ帳がある。手書きでも文字でも書けて、次の部屋に進むと白紙になる。']},
 dict:{n:'ニセ辞書',kind:'対戦　3〜8人',time:'10分くらい',goal:c=>'知らない言葉の、本当の意味を当てる。ニセの意味でだます。',
  rules:c=>[`あまり知られていない言葉が1つ出る。${WORDS.length}語の中から、最近出ていないものが選ばれる。`,'全員が、それらしい意味をでっち上げて書く。',c.decoy?`本当の意味と、別の言葉の意味${c.decoy}つも混ぜて並べる。`:'本当の意味も混ぜて並べる。','本当の意味だと思うものを選ぶ。自分が書いたものは選べない。',`当てたら${c.hit}点。自分のニセの意味にだまされた人がいたら、1人につき${c.fool}点。全${c.rounds}語。`,'答え合わせのとき、面白かったニセの意味に「いいね」を送れる。','知っている言葉が出たら、知らないふりをして混乱させよう。']},
 draw:{n:'ふたりで一枚',kind:'協力　3〜8人',time:'10分くらい',goal:c=>'2人が交代で1画ずつ描いて、ほかの人に当ててもらう。',
  rules:c=>['描く2人にだけお題が見える。1画ずつ交代で描く。','描く2人の相談は禁止。1画の長さには限りがある。','当てる人は、いつでも声で答えてよい。合っていたら、描いている人が正解のボタンを押す。',`少ない画数で当たるほど高得点（最高5点）。${c.max}画で打ち止め。`,`お題は${DRAWS.length}種類。役を交代しながら${c.rounds}枚。${c.rounds*5}点満点。`]},
 fugo:{n:'大富豪',kind:'トランプ　3〜8人',time:'1回5分くらい',goal:c=>'前の人より強い札を出して、最初に手札をなくす。',
  rules:c=>['強さは 3が一番弱く、4、5…K、A、2の順。ジョーカーは何の代わりにもなり、1枚なら最強。','同じ数字なら2枚以上まとめて出せる。次の人は同じ枚数で、もっと強い札を出す。',c.run&&'同じマークの3枚以上の連番（階段）も出せる。','パスしたら、その場が流れるまで出せない。全員がパスすると場が流れ、最後に出した人から始める。',c.cut&&'8切り：8を含めて出すと場が流れ、もう一度自分の番。',c.rev&&'革命：同じ数字4枚か、5枚以上の階段で、強さがさかさまになる。',c.lock&&'しばり：同じマークが続くと、流れるまでそのマークしか出せない。',c.sp3&&'スペ3返し：1枚のジョーカーには♠3で勝てる。',c.jb&&'11バック：Jを出すと、流れるまで強さが逆。',c.ban&&'反則あがり：最後に2・8・ジョーカーを出すと最下位（革命中は2の代わりに3）。',c.rounds>1&&`2回戦からは札を交換する。大貧民は強い札を2枚、貧民は1枚差し出し、大富豪と富豪は好きな札を返す（3人なら1位と最下位だけ）。`,c.fall&&c.rounds>1&&'都落ち：大富豪が1位であがれないと、その場で最下位。','上の順位ほど点が高い。最下位は0点。']},
 baba:{n:'ババ抜き',kind:'トランプ　2〜8人',time:'5分くらい',goal:c=>c.type==='baba'?'最後にジョーカーを持っていた人の負け。':'1枚だけ抜いてあるので、どこかに相手のいない札（ジジ）がある。最後に持っていた人の負け。',
  rules:c=>['同じ数字が2枚そろうと、自動で捨てられる。','順番に、次の人の手札から1枚引く。','引かれる人は、札を1枚持ち上げて見せられる。本当に引いてほしい札か、ワナかは自由。声でもだまそう。','「まぜる」を押すと、自分の札の並びが変わる。','先に手札がなくなった人から順位が決まる。']},
 shichi:{n:'七並べ',kind:'トランプ　3〜8人',time:'5分くらい',goal:c=>'7から順番に札を並べて、最初に手札をなくす。',
  rules:c=>['最初に7が4枚並ぶ。','場にある札の、となりの数字を1枚ずつ出す。出せる札は明るく見える。',`出せないとき、出したくないときはパス。パスは${c.pass}回まで。`,'パスがなくなった後でもう一度パスすると脱落。手札は全部場に並ぶ。',c.tun&&'トンネル：7からA（またはK）まで並ぶと、反対の端からも出せる。','止めたい札を持ち続けて、相手を困らせよう。']},
 doubt:{n:'ダウト',kind:'トランプ　3〜8人',time:'10分くらい',goal:c=>'うそをつきながら札を出して、最初に手札をなくす。',
  rules:c=>['A、2、3…の順に、言う数字が決まっている。その数字として、1〜4枚を裏向きで出す。','本当にその数字でなくてもよい。',`ほかの人は、${c.wait}秒以内ならいつでも「ダウト！」と言える。早い者勝ち。`,'うそだったら、出した人が場の札を全部引き取る。本当だったら、ダウトと言った人が引き取る。','最後の1枚まで、うそがバレなければ勝ち。残り枚数の少ない順に順位が決まる。']},
 shinkei:{n:'神経衰弱',kind:'トランプ　2〜8人',time:'5〜10分',goal:c=>'裏向きの札を2枚めくって、同じ数字を多く集める。',
  rules:c=>['順番に2枚ずつめくる。同じ数字ならもらえて、続けてもう一度。',`はずれると、${c.show}秒見せてから裏にもどり、次の人の番。`,`全部で${c.pairs}組。集めた組の数が点になる。`,'めくった場所は全員に見える。声でじゃまするのも作戦のうち。']},
 page:{n:'ページワン',kind:'トランプ　2〜8人',time:'5分くらい',goal:c=>'同じマークか同じ数字の札を出して、最初に手札をなくす。',
  rules:c=>['場の一番上の札と、マークか数字が同じ札を1枚出せる。出せないときは山から1枚引く。','2：次の人は2枚引く。2かジョーカーで重ねると、その次の人へ回せる。','8：いつでも出せて、次のマークを選べる。','J：次の人をとばす。　A：回る向きが逆になる（2人のときは、もう一度自分の番）。',c.jk&&'ジョーカー：いつでも出せて、マークを選べる。次の人は4枚引く。','残り1枚になったら「ページワン！」を押す。押す前にほかの人が「言ってない！」を押すと、2枚引かされる。']},
 poker:{n:'ポーカー',kind:'トランプ　2〜7人',time:'10分くらい',goal:c=>'チップを賭けて、5枚の役の強さで勝負する。相手を降ろしても勝ち。',
  rules:c=>[`最初に参加料${c.ante}枚を出し、5枚もらう。チップは${c.chip}枚から。`,'「賭ける・受ける・降りる」を選ぶ。全員の賭けがそろったら、いらない札を1回だけ交換する。','もう一度賭けて、残った人どうしで手札を見せ合う。一番強い役の人が、出たチップを全部もらう。','全員降りれば、弱い手でも勝ち。手札は見せなくてよい。','役の強い順：ストレートフラッシュ、フォーカード、フルハウス、フラッシュ、ストレート、スリーカード、ツーペア、ワンペア、ハイカード。','今の自分の役は、手札の上に表示される。',`${c.rounds}回戦で、チップの多い人の勝ち。`]},
 bj:{n:'ブラックジャック',kind:'トランプ　1〜7人',time:'5分くらい',goal:c=>'21をこえないように、親より21に近づける。',
  rules:c=>['先に賭ける枚数を決める。相手は親（ゲーム）で、みんなで一緒に挑む。','J・Q・Kは10、Aは1か11の都合のよいほう。','「引く」で1枚増やし、「止める」で勝負。21をこえるとその場で負け（バースト）。','「倍賭け」は、最初の2枚のときだけ。賭けを2倍にして、1枚だけ引く。','親は17以上になるまで引く。','最初の2枚で21なら「ブラックジャック」で1.5倍もらえる。',`チップは${c.chip}枚から。${c.rounds}回戦で一番多い人の勝ち。`]},
 speed:{n:'スピード',kind:'トランプ　2人',time:'1回1分くらい',goal:c=>'順番なしの早い者勝ち。先に札を出しきる。',
  rules:c=>['まんなかの2つの山に、1つ大きいか1つ小さい数字を重ねる。AとKもつながる。','手前の4枚から、出せる札を押すだけ。自動で合う山に重なり、次の札が補充される。','2人とも出せなくなると、山から新しい札が出る。',`${c.rounds}回勝負。`,'3人以上いるときは2人ずつ。待っている人は観戦で、次の試合は優先して入れる。']},
 yell:{n:'叫べ！操縦室',kind:'協力　1〜8人',time:'5分くらい',goal:c=>`指示を叫び合って、おんぼろ宇宙船で${c.st}区間を飛びきる。`,
  rules:c=>['全員の手元に、変な名前のボタンやレバーが並ぶ。中身は1人ずつ違う。',`上に出る指示は、たいてい自分ではなく仲間の装置のもの。声に出して伝える。`,`1つの指示に使えるのは約${c.sec}秒。先の区間ほど短くなる。`,`間に合わないと船の体力が${c.dmg}減る（最大100）。成功すると少し回復する。`,'装置は、ボタン、レバー、つまみ、スライダー、連打、色の順番など。',c.hz&&'ハプニングあり。揺れたら全員で「つかまる」。いん石は全員で連打してうち落とす。画面がさかさまになることもある。くもりはこすって消し、こわれた装置は連打で直す。文字化けした指示は、だれかの装置と見比べて読み解く。','区間が進むと、名前のよく似た装置が混ざる。','1人のときは、全部自分の装置の指示になる。']},
 yatai:{n:'真夜中の屋台',kind:'協力　1〜6人',time:`3〜4分`,goal:c=>`${jp(c.time)}の営業時間で、目標の売り上げに届かせる。`,
  rules:c=>['材料を取り、切る・煮る・焼くをして、皿に盛って受け渡し口に出す。材料と手順は、画面の下の「作り方」で見られる。',c.who==='one'?`注文が見えるのは店番の1人だけ。声で伝える。店番は${c.turn}秒ごとに交代する。`:'注文は全員に見える。','スマホは画面を指でなぞって歩き、右下のボタンで「持つ・置く」「切る・洗う」。PCは矢印キーかWASDで歩き、スペースで持つ・置く、Fキーを押し続けて切る・洗う。',`煮る・焼くは${c.cook}秒。${c.burn?`そのまま${c.burn}秒置くとこげるので、ゴミ箱へ。`:'放っておいてもこげない。'}`,`皿は${c.dish}枚。出した皿は少しすると流しにもどるので、洗ってまた使う。`,'早く出すほどチップが増え、続けて売るとおまけがつく。待たせすぎるとお客さんが帰って30円減る。',c.hz&&'ハプニングあり。停電、雨で滑る床、注文ラッシュ、材料をねらう猫（近づくと逃げる）、棚の入れ替え。','目標の額は人数に合わせて変わる。']},
 ship:{n:'ボロ船クルー',kind:'協力　1〜6人',time:'3〜6分',goal:c=>`1せきの船にみんなで乗りこみ、${c.star}個の星を集めて帰る。`,
  rules:c=>['船の中を歩いて席にすわると、その装置を動かせる。席は大砲が4つと、操縦・盾・見張りが1つずつ。人より席が多いので、走り回って乗り換える。','操縦は、なぞった方向に進む。急には止まれない。','大砲は、向けた方向へ勝手に撃ち続ける。それぞれ自分の側しか狙えない。','盾は、人がすわっている間だけ、向けた方向の弾と敵をふせぐ。','星の方角と遠くの敵が見えるのは、見張り席にすわった人だけ。声で操縦席に伝える。','敵を倒すと、緑の石が出ることがある。船で拾うと、大砲のどれかが「3方向」「連射」「大玉」に強化される。',`船の体力は${c.hp}。当たると穴が開くことがあり、放っておくと体力が減る。穴のそばでボタンを押し続けると直る。2人で直すと速い。`,c.boss&&'最後の星を取ると親玉が出る。2種類いて、突っこんでくる方は盾ではね返すと大きなすきができる。','スマホは画面をなぞって動かし、右下のボタンですわる・立つ・直す。PCは矢印キーかWASDで動き、スペースですわる・立つ・直す。大砲と盾はマウスでも狙える。']},
 path:{n:'みんなで1本道',kind:'協力　1〜8人',time:'5〜10分',goal:c=>`力を合わせて、全員で${c.st}ステージのゴールに着く。`,
  rules:c=>['左右に動いてジャンプするだけ。仲間の頭の上に乗れる。','だれか1人でも落ちたり当たったりすると、全員が中間地点からやり直し。','高い壁は肩車で登る。先に登った人がボタンを踏むと、足場が出る。','重い箱は、書いてある人数で押す。昇降機は、書いてある人数が乗ると上がる。扉は、だれかがボタンを踏んでいる間だけ開く。','天びんは、1人が右に乗ってから残りが左に乗ると、右が持ち上がる。鍵は高い所にあり、取った人が扉まで運ぶ。','1人にしか見えない足場がある。見える人が声で案内する。だれかが踏んだ足場は、全員に見えるようになる。',c.mod&&'「ひも」のステージは、となりの人と離れられない。「追いかけっこ」のステージは、後ろから闇がせまる。','ステージは毎回変わり、人数に合わせて作られる。','スマホは下のボタン、PCは矢印キーかAとDで動き、スペースか上キーでジャンプ。']},
 bid:{n:'かぶったら負け',kind:'対戦　3〜6人',time:'5分くらい',goal:c=>'同時に数字を出し、かぶらずに勝って得点を集める。',
  rules:c=>[c.dbl&&`「2倍チャンス」（1人${c.dbl}回）：数字と一緒に使うと、その回の得点が2倍。ばくだんに当たると減点も2倍。`,c.sp&&`条件は${BR.length}種類の中から出る。`,c.reuse?'全員が1〜10の数字を持つ。同じ数字を何度出してもよい。':'全員が1〜10の数字を1枚ずつ持つ。使った数字はもう出せない。','毎回、全員が同時に1枚出す。同じ数字を出した人は、どちらも得点なし。',c.sp?`勝つ条件と点数は毎回変わる。${c.next?'次の回の条件も見えている。':'次の回の条件は、始まるまで分からない。'}`:'一番大きい数字を出した人が得点。点数は毎回変わる。',c.bomb&&'「ばくだん」の回だけは、一番大きい数字を出した人が減点される。',c.left&&!c.reuse&&'ほかの人が残している数字も見える。',`${c.rounds}回戦の合計点で勝負。`]}
};
const ORDER=['thief','maze','block','tag'],ORDER4=[...CARDG],ORDER2=['dict','odd','bid'],ORDER3=['escape','yell','yatai','ship','path','draw'],GROUPS=[['みんなで協力',ORDER3],['全員で対戦',ORDER2],['トランプ',ORDER4],['1人 対 みんな',ORDER]];
const ART={
 thief:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#1B2A66"/><path d="M118-10 40 160h130V-10z" fill="#FFCB2E" opacity=".9"/><g fill="#101935"><circle cx="112" cy="50" r="17"/><path d="M84 112c0-28 12-42 28-42s28 14 28 42z"/><rect x="88" y="33" width="48" height="6" rx="3"/><rect x="97" y="18" width="30" height="18" rx="4"/></g><rect x="98" y="45" width="28" height="9" rx="4.500" fill="#E23D28"/><path d="M0 98h170v52H0z" fill="#1B2A66" opacity=".88"/></svg>`,
 maze:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#2F6B4F"/><g fill="#D6E3C4"><path d="M12 12h42v38H12zM60 12h42v38H60zM108 12h50v38h-50zM12 56h42v38H12zM108 56h50v38h-50z"/></g><path d="M60 56h42v38H60z" fill="#173B2B"/><path d="m64 92 8-28 8 28zM80 92l8-28 8 28z" fill="#E23D28"/><circle cx="33" cy="74" r="12" fill="#1D5BD8"/><circle cx="132" cy="31" r="12" fill="#1D5BD8"/><path d="M0 98h170v52H0z" fill="#2F6B4F" opacity=".9"/></svg>`,
 block:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#C98A00"/><g stroke="#C98A00" stroke-width="3"><path d="M8 68h26v26H8zM34 68h26v26H34zM34 42h26v26H34zM112 68h26v26h-26zM138 68h26v26h-26zM138 42h26v26h-26z" fill="#1D5BD8"/><path d="M60 68h26v26H60zM86 68h26v26H86z" fill="#fff"/><path d="M72 6h26v26H72zM98 6h26v26H98zM98 32h26v26H98z" fill="#E23D28"/></g><path d="M0 98h170v52H0z" fill="#C98A00" opacity=".9"/></svg>`,
 tag:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#120C26"/><circle cx="85" cy="56" r="54" fill="#4A2A8C"/><circle cx="85" cy="56" r="36" fill="#7B50D6"/><path d="M61 82c-4-34 6-48 24-48s28 14 24 48z" fill="#E23D28"/><path d="m66 42-6-20 15 13zM104 42l6-20-15 13z" fill="#E23D28"/><circle cx="77" cy="56" r="5" fill="#FFCB2E"/><circle cx="94" cy="56" r="5" fill="#FFCB2E"/><path d="M0 98h170v52H0z" fill="#120C26" opacity=".9"/></svg>`,
 odd:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#B23A6B"/><g fill="#fff"><path d="M10 14h44v32H34l-10 11V46H10zM64 14h44v32H88L78 57V46H64z"/></g><path d="M118 14h44v32h-20l-10 11V46h-14z" fill="#FFCB2E"/><g fill="#101935" font-size="24" font-weight="700" text-anchor="middle"><text x="32" y="39">？</text><text x="86" y="39">？</text><text x="140" y="39">！</text></g><path d="M0 92h170v58H0z" fill="#B23A6B"/></svg>`,
 escape:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#8A3B12"/><path d="M52 96V16h66v80z" fill="#FFCB2E"/><path d="M74 13v86M97 13v86" stroke="#8A3B12" stroke-width="7"/><circle cx="108" cy="58" r="4" fill="#101935"/><path d="M0 96h170v54H0z" fill="#8A3B12"/></svg>`,
 dict:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#5B3FA8"/><path d="M85 24C66 10 40 12 20 18v66c20-6 46-6 65 6 19-12 45-12 65-6V18c-20-6-46-8-65 6z" fill="#fff"/><path d="M85 24v66" stroke="#5B3FA8" stroke-width="4"/><path d="M32 34h40M32 48h40M32 62h26" stroke="#B9AEE0" stroke-width="5"/><path d="M98 34h40M98 48h40M98 62h40" stroke="#E23D28" stroke-width="5"/><path d="M0 96h170v54H0z" fill="#5B3FA8"/></svg>`,
 draw:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#1583A8"/><rect x="30" y="10" width="110" height="80" fill="#fff"/><path d="M50 76c2-34 18-46 36-46" fill="none" stroke="#E23D28" stroke-width="7" stroke-linecap="round"/><path d="M86 30c22 0 34 18 36 46M66 62c12 12 28 10 38 0" fill="none" stroke="#1D5BD8" stroke-width="7" stroke-linecap="round"/><path d="M0 96h170v54H0z" fill="#1583A8"/></svg>`,
 yell:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#0F6A73"/><rect x="10" y="12" width="150" height="26" rx="5" fill="#FFCB2E"/><path d="M20 25h70M98 25h34" stroke="#101935" stroke-width="6"/><circle cx="36" cy="68" r="20" fill="#E23D28" stroke="#fff" stroke-width="5"/><rect x="70" y="48" width="30" height="40" rx="5" fill="#fff"/><path d="M85 82V56" stroke="#101935" stroke-width="9"/><circle cx="85" cy="56" r="9" fill="#E23D28"/><circle cx="132" cy="68" r="20" fill="#fff"/><path d="m132 68 11-12" stroke="#101935" stroke-width="7"/><path d="M0 98h170v52H0z" fill="#0F6A73"/></svg>`,
 yatai:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#4A1526"/><path d="M14 14h142v12H14z" fill="#8F5530"/><g fill="#E23D28"><path d="M18 26h32v30H18zM54 26h30v30H54zM88 26h30v30H88zM122 26h30v30h-30z"/></g><g fill="#fff"><circle cx="34" cy="40" r="7"/><circle cx="69" cy="40" r="7"/><circle cx="103" cy="40" r="7"/><circle cx="137" cy="40" r="7"/></g><path d="M50 70h70c0 18-12 28-35 28S50 88 50 70z" fill="#FFCB2E"/><path d="M52 70c4-12 18-10 24-6 8-6 34-6 42 6z" fill="#FFF0B8"/><path d="M112 74l28-22M118 78l28-20" stroke="#fff" stroke-width="4"/><path d="M0 98h170v52H0z" fill="#4A1526"/></svg>`,
 ship:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#16236B"/><circle cx="85" cy="54" r="42" fill="#F08A24"/><circle cx="85" cy="54" r="33" fill="#FFE9C9"/><circle cx="85" cy="54" r="9" fill="#E23D28"/><path d="M124 45h26v18h-26zM20 45h26v18H20zM76 2h18v14H76z" fill="#8C98BC"/><circle cx="66" cy="40" r="9" fill="#5B97FF" stroke="#101935" stroke-width="3"/><circle cx="104" cy="42" r="9" fill="#3BC98A" stroke="#101935" stroke-width="3"/><circle cx="82" cy="76" r="9" fill="#FF8FBF" stroke="#101935" stroke-width="3"/><path d="m148 10 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFCB2E"/><path d="M0 98h170v52H0z" fill="#16236B" opacity=".92"/></svg>`,
 path:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#E8894F"/><circle cx="126" cy="36" r="24" fill="#FFE0A8"/><path d="M0 92h108V60h62v90H0z" fill="#3A2B59"/><path d="M0 92h108v7H0zM108 60h62v7h-62z" fill="#8B6BD1"/><g stroke="#101935" stroke-width="3"><path d="M66 92V78c0-14 24-14 24 0v14z" fill="#5B97FF"/><path d="M66 66V52c0-14 24-14 24 0v14z" fill="#3BC98A" transform="translate(0 2)"/><path d="M66 40V26c0-14 24-14 24 0v14z" fill="#FFCB2E" transform="translate(0 4)"/><path d="M22 92V78c0-14 24-14 24 0v14z" fill="#FF8FBF"/></g><path d="M0 99h170v51H0z" fill="#3A2B59"/></svg>`,
 bid:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#0F6B4A"/><g font-size="34" font-weight="700" text-anchor="middle"><g transform="rotate(-10 40 54)"><rect x="18" y="20" width="44" height="62" rx="5" fill="#9DB8AC"/><text x="40" y="63" fill="#0F6B4A">8</text></g><g transform="rotate(10 130 54)"><rect x="108" y="20" width="44" height="62" rx="5" fill="#9DB8AC"/><text x="130" y="63" fill="#0F6B4A">8</text></g><rect x="62" y="12" width="46" height="66" rx="5" fill="#FFCB2E"/><text x="85" y="57" fill="#101935">7</text></g><path d="M0 96h170v54H0z" fill="#0F6B4A"/></svg>`};
const rot=r=>r.cfg?._?.rot||'turn';
const isCo=g=>!!GAMES[g].coop,fillMin=g=>OPT[g].find(o=>o.k==='fill')?.min,minP=g=>isCo(g)?1:g==='speed'?2:fillMin(g)??3;
const numP=g=>teamK(g,V?.cfg)?`${teamK(g,V.cfg)}〜${maxP(g,V.cfg)}人`:`${minP(g)}〜${MAXP[g]}人${g==='escape'?'（チーム対抗は16人まで）':''}`;
const cntNow=g=>V?.g?.g===g?1+V.g.duo.length:V?Math.max(minP(g),Math.min(maxP(g,V.cfg),V.players.filter(p=>!p.w).length)):3;
const cfgNow=g=>V?.g?.g===g?V.g.c:scaleCfg(g,cfgOf(g,V?.cfg?.[g]),cntNow(g));
const TIER='tier/',tierCard=()=>`<a class="poster" href="${TIER}" target="_blank" rel="noopener"><svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="170" height="150" fill="#2340D8"/><rect x="0" y="58" width="34.5" height="92" fill="#FF6B70"/><g transform="translate(17 54)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#FF6B70" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-5.5 -15v.1M5.5 -15v.1" stroke-width="5"/><path d="M-5 -8q5 5 10 0"/></g></g><rect x="34" y="64" width="34.5" height="86" fill="#FFAC59"/><g transform="translate(51 60)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#FFAC59" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-5.5 -15v.1M5.5 -15v.1" stroke-width="5"/><path d="M-4 -7q4 3 8 0"/></g></g><rect x="68" y="70" width="34.5" height="80" fill="#FFE05C"/><g transform="translate(85 66)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#FFE05C" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-9 -15h6M3 -15h6M-3 -7h6"/></g></g><rect x="102" y="76" width="34.5" height="74" fill="#8FDD75"/><g transform="translate(119 72)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#8FDD75" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-5.5 -15v.1M5.5 -15v.1" stroke-width="5"/><path d="M-6 -6q3 -4 6 0t6 0"/></g></g><rect x="136" y="82" width="34.5" height="68" fill="#74C6F5"/><g transform="translate(153 78)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#74C6F5" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-9 -18l5 5M-4 -18l-5 5M4 -18l5 5M9 -18l-5 5M-2 -6h4"/></g></g><path d="M0 87h170v63H0z" fill="#101935"/></svg><span><b>このTier、なんの表？</b><br><small>2〜12人　別ページで開く</small></span></a>`;
const poster=(g,tag,attr='')=>`<${tag} class="poster" ${attr}>${ART[g]}<span class="${CARDG.includes(g)?'cd':''}"><b>${INFO[g].n}</b><br><small>${INFO[g].kind||`${INFO[g].solo} 対 ${INFO[g].duo}`}</small></span></${tag}>`;
const rulesHTML=(g,role)=>{const c=cfgNow(g),J=INFO[g],I={...J,goal:J.goal(c),rules:J.rules(c).filter(Boolean)};if(I.kind)return `<p style="margin-top:8px"><b>${I.goal}</b></p><ol class="rules">${I.rules.map(r=>`<li>${r}</li>`).join('')}</ol>`;return `<div class="roles"><p><b class="r1">${I.solo}（1人）</b><br>${I.goal[0]}</p><p><b class="r2">${I.duo}（${V?cntNow(g)-1+'人':'2人〜'}）</b><br>${I.goal[1]}</p></div><ol class="rules">${I.rules.map(r=>`<li>${r}</li>`).join('')}</ol>`};

/* ===== 部屋 ===== */
let me=null,R=null,V=null; // me:自分 R:部屋の全情報（部屋主だけ） V:自分に見える情報
let lastHost=0,lastUp=0,botT=null,rtT=null,outbox=[],aid=Date.now(),rtcTry=0;
const nm=id=>{const p=V?.players.find(p=>p.id===id);return p?p.name:isBot(id)?`CPU${id.slice(3)}号`:'？'};
const my=()=>V?.watch?V.watch.as:me.pid; // 観戦中は、見ている相手の視点
const seatsOf=r=>{if(teamK(r.sel,r.cfg))return teamsOf(r).flat();const h=[...r.players.filter(p=>!p.w).map(p=>p.id)];const n=isCo(r.sel)?0:r.sel==='speed'?2:fillMin(r.sel)?cfgOf(r.sel,r.cfg?.[r.sel]).fill:3;while(h.length<n)h.push('cpu'+(h.filter(isBot).length+1));return h.slice(0,MAXP[r.sel])}; // 3人に足りない分はCPU、多すぎる分は観戦
const nextSolo=(r,g)=>{const s=seatsOf(r);if(rot(r)==='same'&&s.includes(g.solo))return g.solo;if(rot(r)==='rand')return pick(s);return s[(s.indexOf(g.solo)+1)%s.length]}; // 席の順に交代
const live=p=>p.id===R.host||Date.now()-p.at<13000;

function hostNew(name){const pid=rnd(8),room=rnd(6);R={v:1,room,host:pid,players:[{id:pid,name,at:Date.now(),col:getCol()}],sel:'escape',solo:pid,cfg:disk('cfg')||{},G:null,gid:0,score:{},acks:{}};me={pid,name,room,host:true};hostRun()}
function hostRun(){tab('me',me);connect(me.room,'h',onHost,()=>push(false));try{history.replaceState(null,'','#'+me.room)}catch{}screen='';push()}
const inGame=(G,p)=>G.solo===p||G.duo.includes(p);
function watchOf(pid){const G=R.G;if(!G||inGame(G,pid))return null;const e=R.players.find(p=>p.id===pid)?.eye;if(G.teams){const eye=e&&(inGame(G,e)||/^god\d$/.test(e)&&G.teams[+e[3]])?e:'god0';return{eye,as:eye.startsWith('god')?'god':eye}}const eye=e&&inGame(G,e)?e:'god';return{eye,as:eye==='god'&&!G.all&&!GAMES[G.g].rt?G.solo:eye}}
// 途中から来た人は観戦にして、席が空いていれば次の試合から参加
function seatAuto(){for(const p of R.players){if(!p.w&&!live(p)){p.w=1;p.auto=1}else if(p.w&&p.auto&&live(p)){p.w=0;p.auto=0}}if(!seatsOf(R).includes(R.solo))R.solo=seatsOf(R)[0]}
function sit(p){if(R.G)return;if(p.w){p.w=0;p.auto=0}else{p.w=1;p.auto=0;R.players=[...R.players.filter(q=>q!==p),p]}if(!seatsOf(R).includes(R.solo))R.solo=seatsOf(R)[0];push()}
function viewOf(pid){const G=R.G,w=watchOf(pid);return{v:R.v,gid:R.gid,room:R.room,host:R.host,players:R.players.map(p=>({id:p.id,name:p.name,col:p.col,on:live(p),w:p.w?1:0})),watch:w,team:R.team||{},sel:R.sel,solo:R.solo,cfg:R.cfg||{},score:R.score,ack:R.acks[pid]||0,
  g:G?{...GAMES[G.g].view(G,w?G.teams?w.eye:w.as:pid),c:G.c,solo:G.solo,duo:G.duo,over:G.over,wait:GAMES[G.g].waiting(G)}:null}}
function push(bump=true){if(!R)return;if(bump)R.v++;if(!R.G&&teamK(R.sel,R.cfg)){R.team=R.team||{};teamsOf(R).forEach((t,i)=>t.forEach(p=>{if(!isBot(p))R.team[p]=i}))}
  disk('host',R);for(const p of R.players)if(p.id!==R.host)send('p/'+p.id,{t:'view',view:viewOf(p.id)});
  setView(viewOf(R.host));bots();rtLoop()}
function onHost(m){
  if(!m||!R)return;const now=Date.now();let p=R.players.find(p=>p.id===m.pid);
  if(m.t==='join'){
    if(!p){const old=R.players.find(q=>q.id!==R.host&&q.name===m.name&&now-q.at>9000);
      if(old){old.at=now;send('p/'+m.pid,{t:'as',pid:old.id});return}
      R.players=R.players.filter(q=>!q.w||live(q)||q.id===R.host);      if(R.players.length>=20){send('p/'+m.pid,{t:'full'});return}
      let name=String(m.name||'ゲスト').slice(0,10);while(R.players.some(q=>q.name===name))name+='2';
      const w=R.G?1:0;R.players.push({id:m.pid,name,at:now,w,auto:w,col:freeCol(m.col,m.pid)});if(!seatsOf(R).includes(R.solo))R.solo=R.host;push()}
    else{p.at=now;send('p/'+p.id,{t:'view',view:viewOf(p.id)})}
    return}
  if(!p)return;const was=live(p);p.at=now;if(!was)push();
  if(m.t==='act')doAct(m.pid,m.id,m.a);
  else if(m.t==='rp'){if(rtOn()&&(m.gid==null||m.gid===R.gid)&&inGame(R.G,m.pid)&&!(m.q<=rpq[m.pid])){if(m.q)rpq[m.pid]=m.q;GAMES[R.G.g].act(R.G,m.pid,{...m,k:'pos'})}}
  else if(m.t==='rtc')rtcAnswer(m.pid,m.sdp,onHost);
  else if(m.t==='eye'){p.eye=m.eye;push()}
  else if(m.t==='sit')sit(p);
  else if(m.t==='team')moveTeam(p.id);
  else if(m.t==='col')setCol(p.id,m.c);
  else if(m.t==='bye'&&(!R.G||!inGame(R.G,p.id))){R.players=R.players.filter(q=>q!==p);if(!seatsOf(R).includes(R.solo))R.solo=R.host;push()}
}
// 同時に動くゲームは順番が入れ替わって届くことがあるので、番号の大小ではなく「受け取った番号の一覧」で重複を見分ける
function doAct(pid,id,a){if(rtOn()&&a.gid===R.gid){const g=got[pid]=got[pid]||[];if(g.includes(id))return;g.push(id);if(g.length>60)g.splice(0,30);R.acks[pid]=Math.max(R.acks[pid]||0,id-60);return apply(pid,a)}
  if(id<=(R.acks[pid]||0)){send('p/'+pid,{t:'view',view:viewOf(pid)});return}R.acks[pid]=id;
  if(a.gid!==R.gid||!R.G){push();return}apply(pid,a)}
function apply(pid,a){const G=R.G;if(G.over)return;let ok=false;try{ok=GAMES[G.g].act(G,pid,a)}catch(e){console.error(e)}if(isCo(G.g)?ok===true||G.dirty:ok||pid!==R.host){G.dirty=0;push()}finish()}
// チーム替え：次のチームへ動かす／くじ引き
function moveTeam(pid){if(!R||R.G||!teamK(R.sel,R.cfg))return;const T=teamsOf(R),k=T.length,c=T.findIndex(t=>t.includes(pid));if(c<0)return;for(let i=1;i<k;i++){const t=(c+i)%k;if(T[t].filter(p=>!isBot(p)).length<6){R.team[pid]=t;return push()}}}
const shufTeams=()=>{const k=teamK('escape',R.cfg),o=shuf([...Array(k).keys()]);R.team={};shuf(R.players.filter(p=>!p.w).slice(0,maxP('escape',R.cfg))).forEach((p,i)=>R.team[p.id]=o[i%k])};
function finish(){const G=R.G;if(!G?.over||G.done)return;G.done=1;if(GAMES[G.g].aw)G.over.rep={aw:coAw({all:G.all||[G.solo,...G.duo],sc:G.sc},GAMES[G.g].aw)};if(G.all){if(G.over.top)for(const p of G.all){const s=R.score[p]=R.score[p]||{s:0,d:0,n:0};s.m=(s.m||0)+1;if(G.over.top.includes(p))s.w=(s.w||0)+1}push();return}for(const p of [G.solo,...G.duo]){const s=R.score[p]=R.score[p]||{s:0,d:0,n:0};s.n++;if(G.over.win==='solo'&&p===G.solo)s.s++;if(G.over.win==='duo'&&p!==G.solo)s.d++}push()}
function act(a){if(!V?.g||V.watch)return;a={...a,gid:V.gid};if(R)return apply(me.pid,a);const m={t:'act',pid:me.pid,id:++aid,a};if(a.k!=='pv')outbox.push({m,at:Date.now(),n:0,rt:!!GAMES[V.g.g].rt});dcSend(hostDc,m);send('h',m)}
function start(){if(!R)return;seatAuto();if((GAMES[R.sel].need||0)>seatsOf(R).filter(x=>!isBot(x)).length){R.G=null;push();return}const T=teamK(R.sel,R.cfg)?teamsOf(R):null;if(T&&T.some(t=>t.every(isBot))){R.G=null;push();return}const s=seatsOf(R),solo=s.includes(R.solo)?R.solo:s[0];R.gid++;
  if(R.players.some(p=>!p.w&&!s.includes(p.id)))R.players=[...R.players.filter(p=>!s.includes(p.id)),...R.players.filter(p=>s.includes(p.id))]; // あふれた人を次の試合で優先
  R.G=GAMES[R.sel].init(solo,s.filter(x=>x!==solo),scaleCfg(R.sel,cfgOf(R.sel,R.cfg?.[R.sel]),s.length),T);push()}
let botK='';
function bots(){const G=R?.G,stop=()=>{clearTimeout(botT);botK=''};if(!G||G.over||GAMES[G.g].rt)return stop();const off=x=>{const q=R.players.find(p=>p.id===x);return!isBot(x)&&(!q||!live(q))},wait=(k,f,ms)=>{k=R.gid+':'+k;if(k===botK)return;clearTimeout(botT);botK=k;botT=setTimeout(()=>{botK='';if(R?.G===G&&!G.over)f()},ms)};
  // 人間が考えているあいだは、先にCPUの分を決めておく
  if(G.all&&G.phase==='show'&&G.all.every(x=>isBot(x)||GAMES[G.g].cards&&off(x)))return wait('show'+G.round,()=>apply(G.all[0],{k:'next',r:G.round,gid:R.gid}),4500);
  const wl=GAMES[G.g].waiting(G),p=wl.find(isBot)||GAMES[G.g].cards&&wl.find(off);if(!p)return stop();const s=G.teams?.find(t=>t.all.includes(p))||G;
  wait([p,s.round,G.phase].join(),()=>{const a=GAMES[G.g].bot(G,p);if(a){a.gid=R.gid;apply(p,a)}},({block:G.rotOn?500:1300,escape:s.rooms?.[s.round-1]?.k==='maze'?900:G.teams?4000:8000,draw:2500,odd:2200,dict:2500,bid:1200,fugo:1300,baba:1500,shichi:1000,doubt:G.phase==='call'?1300:1500,shinkei:1100,page:1200,poker:1300,bj:800,speed:G.c.lv*(.7+Math.random()*.6)})[G.g]*(isBot(p)?1:3)||900)}
setInterval(()=>{const G=R?.G;if(G&&!G.over&&GAMES[G.g].time?.(G,Date.now())){push();finish()}},500);
/* 同時に動くゲームの進行（部屋主の端末） */
let rtLast=0,rtMq=0,got={};const rpq={};
const rtOn=()=>!!R?.G&&!!GAMES[R.G.g].rt&&!R.G.over;
function rtLoop(){const on=rtOn();if(on===!!rtT)return;if(!on){clearInterval(rtT);rtT=null;return}
  got={};rtLast=performance.now();rtT=setInterval(()=>{if(!rtOn())return;const G=R.G,X=GAMES[G.g],now=performance.now(),dt=Math.min(.25,(now-rtLast)/1000);rtLast=now;
    if(X.coop)G.off=G.all.filter(p=>{const q=R.players.find(x=>x.id===p);return!q||!live(q)});
    // 画面を裏に回したなどで間があいたら、小さく刻んで進める
    for(let d=dt;d>0&&!G.over;d-=.05)X.tick(G,Math.min(d,.05));if(G.dirty){G.dirty=0;push()}const slow=now-rtMq>110;if(slow)rtMq=now;
    for(const p of R.players){if(p.id===R.host||!live(p))continue;const m={t:'f',gid:R.gid,n:now,f:X.frame(G,watchOf(p.id)?.as||p.id),a:got[p.id]?.slice(-24)};if(!dcSend(dcs[p.id]?.d,m)&&slow)send('p/'+p.id,m)}
    onFrame({gid:R.gid,n:now,f:X.frame(G,watchOf(R.host)?.as||R.host)});if(G.over){push();finish()}},50)}
/* 参加者側 */
function joinRoom(room,name,pid){me={pid:pid||rnd(8),name,room,host:false};R=null;V=null;outbox=[];tab('me',me);connect(room,'p/'+me.pid,onGuest,()=>send('h',{t:'join',pid:me.pid,name,col:getCol()}));lastHost=Date.now();screen='';render()}
function onGuest(m){if(!m)return;lastHost=Date.now();
  if(m.t==='view'){const first=!V;if(V&&m.view.v<V.v&&m.view.gid<=V.gid&&Date.now()-lastUp<15000)return;lastUp=Date.now();outbox=outbox.filter(o=>o.m.id>m.view.ack);setView(m.view);if(first)rtcOffer(me.pid,onGuest)}
  else if(m.t==='f'){if(m.a?.length)outbox=outbox.filter(o=>!m.a.includes(o.m.id));onFrame(m)}else if(m.t==='rtc')rtcOffer.pc?.setRemoteDescription(m.sdp).catch(()=>{});
  else if(m.t==='as'){joinRoom(me.room,me.name,m.pid)}
  else if(m.t==='full'){leave('この部屋は満員です。')}}
function setView(v){V=v;render()}
setInterval(()=>{if(!me)return;const now=Date.now();
  if(R){if(now-(R.beat||0)>3500){R.beat=now;push(false)}}
  else{if(!V)send('h',{t:'join',pid:me.pid,name:me.name,col:getCol()});else send('h',{t:'hb',pid:me.pid});
    if(V&&!dcOpen(hostDc)&&++rtcTry%5===0&&rtcTry<30)rtcOffer(me.pid,onGuest)}
  netMsg()},3000);
setInterval(()=>{const now=Date.now();for(const o of outbox)if(now-o.at>(o.rt?350:1000)){o.at=now;if(++o.n>12)outbox=outbox.filter(x=>x!==o);else send('h',o.m)}},400);
function netMsg(){const up=netUp(),alone=R&&R.players.length<2;let t='';if(me){if(!up&&!(alone&&V?.g))t='ネットにつなぎ直しています…';else if(!R&&V&&Date.now()-lastHost>12000)t=`${nm(V.host)}さん（部屋主）からの応答がありません。画面を開いているか確認してください`}
  $('net').textContent=t;$('net').classList.toggle('hide',!t)}
function leave(msg){if(me&&!me.host)send('h',{t:'bye',pid:me.pid});if(me?.host)disk('host',null);clearTimeout(botT);clearInterval(rtT);rtT=null;const c=clients;setTimeout(()=>c.forEach(x=>x.end(true)),300);clients=[];me=R=V=null;tab('me',null);try{history.replaceState(null,'',location.pathname)}catch{}screen='';render();$('homemsg').textContent=msg||''}

/* ===== 画面 ===== */
let screen='',lock=null;
function render(){
  const s=!me?'home':!V?'wait':V.g?'g'+V.gid+(V.watch?.eye||''):'lobby';
  if(s!==screen){screen=s;for(const k in HTMLS)delete HTMLS[k];document.body.className=V?.g?'g-'+V.g.g+(V.watch?' watch':''):'';window.scrollTo(0,0);
    if(s==='home')mountHome();else if(s==='wait')$('app').innerHTML=`<div class="wrap"><h1>部屋 ${esc(me.room)}</h1><p style="margin-top:12px">部屋をさがしています。部屋主の画面が開いているか確認してください。</p><button class="txt" data-do="leave">もどる</button></div>`;
    else if(s==='lobby')$('app').innerHTML='<div class="wrap" id="lob"></div>';else mountGame()}
  if(s==='lobby')lobby();else if(V?.g)drawGame();netMsg();
}
const pawn=(x,y,s,c,eye,look)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 120V60c0-34 10-46 22-56a26 26 0 1 1 28 0c12 10 22 22 22 56v60z" fill="${c}" stroke="#141B45" stroke-width="5"/>${look==='z'?`<path d="M${-14+eye} -16q5 5 10 0M${4+eye} -16q5 5 10 0" fill="none" stroke="#101935" stroke-width="3.500" stroke-linecap="round"/>`:`<circle cx="${-8+eye}" cy="-17" r="4.200" fill="${eyeC(c)}"/><circle cx="${8+eye}" cy="-17" r="4.200" fill="${eyeC(c)}"/>`}${look==='h'?`<path d="M-26 -14a26 28 0 0 1 52 0" fill="none" stroke="#F4F6FF" stroke-width="5"/><rect x="-32" y="-22" width="11" height="19" rx="5" fill="#F4F6FF"/><rect x="21" y="-22" width="11" height="19" rx="5" fill="#F4F6FF"/><path d="M-27 -3q2 13 16 13" fill="none" stroke="#F4F6FF" stroke-width="3.500" stroke-linecap="round"/>`:''}</g>`;
// 表紙：夜ふけに集まった15人
const CROWD=[[62,128,.86,'#7B50D6',5],[142,116,.86,'#F08A24',-3,'h'],[226,122,.86,'#2FA36B',4],[318,130,.86,'#E8799F',-6],[20,168,.96,'#FFCB2E',7,'h'],[104,160,.96,'#4C82F7',4],[184,158,.96,'#F4F6FF',-2,'z'],[270,162,.96,'#E23D28',-4,'h'],[362,170,.96,'#58B7D8',-7],[-14,214,1.06,'#2FA36B',9],[64,210,1.06,'#E23D28',6],[146,206,1.06,'#E8799F',2,'h'],[232,206,1.06,'#FFCB2E',-3],[314,210,1.06,'#7B50D6',-5,'h'],[398,216,1.06,'#F08A24',-8,'z']];
function mountHome(){
  $('app').innerHTML=`<div class="hero"><svg viewBox="-30 0 444 250" preserveAspectRatio="xMidYMax meet"><circle cx="352" cy="50" r="33" fill="#FFCB2E"/><circle cx="338" cy="42" r="28" fill="#141B45"/>${[[40,36],[96,58],[176,30],[250,52],[286,20],[4,72],[404,92]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.8:2.6}" fill="#F4F6FF"/>`).join('')}${CROWD.map(c=>pawn(...c)).join('')}</svg></div>
  <div class="wrap home"><h1>よなよな遊戯室</h1><p>通話しながら遊ぶゲームとトランプが${GROUPS.reduce((n,x)=>n+x[1].length,1)}種類。1部屋で8人まで（三分割脱出のチーム対抗は16人まで）遊べて、ほかの人は観戦できます。部屋はいくつでも作れます。</p>
  <label for="name">名前</label><input id="name" maxlength="10" autocomplete="nickname" placeholder="例：たろう">
  <p class="lb">自分の色</p><div id="mycol">${swatch(getCol())}</div>
  <div style="margin-top:14px"><button class="go" data-do="create">部屋をつくる</button></div>
  <label for="code">友達の部屋に入る</label><form class="join" id="joinf"><input id="code" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="6文字のコード"><button>入る</button></form>
  <p class="msg" id="homemsg" role="alert"></p>
  ${GROUPS.map(([t,l])=>`<section><h2>${t}</h2><div class="posters">${l.map(g=>poster(g,'button',`data-rule="${g}"`)).join('')}${l===ORDER2?tierCard():''}</div></section>`).join('')}<section><p class="sub" style="margin-top:8px">押すとルールが読めます。人が足りないときはCPUが入るか、いる人だけで遊べるので、1人でも試せます。</p></section></div>`;
  $('name').value=disk('name')||'';const h=location.hash.slice(1).toUpperCase();if(/^[A-Z0-9]{6}$/.test(h)){$('code').value=h;$('homemsg').textContent='名前を入れて「入る」を押してください。'}
  $('joinf').onsubmit=e=>{e.preventDefault();const n=getName(),c=$('code').value.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!n)return;if(c.length!==6){$('homemsg').textContent='部屋のコードは6文字です。';return}joinRoom(c,n)};
}
function getName(){const n=$('name').value.trim().slice(0,10);if(!n){$('homemsg').textContent='先に名前を入れてください。';$('name').focus();return''}disk('name',n);return n}
const scoreTable=()=>{const e=Object.entries(V.score).filter(([k])=>V.players.some(p=>p.id===k)||k.startsWith('cpu'));if(!e.length)return'';return`<table>${e.map(([k,s])=>`<tr><td>${esc(nm(k))}</td><td>${[s.n?`1人対みんな ${s.n}戦${s.s+s.d}勝`:'',s.m?`全員戦 ${s.m}回中1位${s.w||0}回`:''].filter(Boolean).join('　')}</td></tr>`).join('')}</table>`};
let optOpen=false;
const saveCfg=()=>{disk('cfg',R.cfg);push()};
function setOpt(k,v){if(k==='rot'){R.cfg._={rot:v};return saveCfg()}const g=R.sel,o=OPT[g].find(o=>o.k===k);if(!o)return;const val=o.t==='n'?+v:o.list[+v][0],c=cfgOf(g,{...cfgOf(g,R.cfg[g]),[k]:val},k);
  const ks=chipKeys(g),b=cfgOf(g,R.cfg[g]);if(ks.includes(k)&&!val&&!ks.some(x=>x!==k&&b[x]))return toast(g==='dict'?'ジャンルは1つ以上えらんでください':'謎は1種類以上えらんでください');
  R.cfg[g]=Object.fromEntries(changed(g,c).map(o=>[o.k,c[o.k]]));saveCfg()}
const chipKeys=g=>g==='escape'?KINDS:g==='dict'?DGK:[],isKind=(g,o)=>chipKeys(g).includes(o.k);
const changedText=(g,c)=>{const l=changed(g,c),k=l.some(o=>isKind(g,o));return[...l.filter(o=>!isKind(g,o)).map(o=>`${o.label}：${optText(o,c[o.k])}`),...(k?[`${g==='dict'?'ジャンル':'謎'}：${chipKeys(g).filter(x=>c[x]).length}/${chipKeys(g).length}種類`]:[])].join('、')};
function optHTML(g,host){
  const c=cfgOf(g,V.cfg[g]),P=PRE[g],ch=changed(g,c),dis=host?'':'disabled style="opacity:1"',keep=g==='escape'?{team:c.team,copy:c.copy}:{},same=x=>JSON.stringify(cfgOf(g,{...x,...keep}))===JSON.stringify(c);
  const seg=(k,list,v)=>`<div class="seg s${list.length}">${list.map(([x,t],i)=>`<button data-opt="${k}" data-v="${k==='rot'?x:i}" class="${v===x?'on':''}" ${dis}>${t}</button>`).join('')}</div>`;
  const row=o=>{const v=c[o.k],mod=v!==o.def;return`<div class="opt ${o.t}"><div>${o.label}${mod?`<small>標準は${optText(o,o.def)}</small>`:''}</div>${o.t==='n'?`<div class="stp"><button data-opt="${o.k}" data-v="${v-o.step}" aria-label="${o.label}を減らす" ${!host||v<=o.min?'disabled':''}>−</button><b class="${mod?'mod':''}">${optText(o,v)}</b><button data-opt="${o.k}" data-v="${v+o.step}" aria-label="${o.label}を増やす" ${!host||v>=o.max?'disabled':''}>＋</button></div>`:seg(o.k,o.list,v)}</div>`};
  return`<section><h2>ルール設定</h2>${P?`<p class="sub" style="margin-top:4px">${P[0]}</p><div class="seg">${P[1].map(([t,x],i)=>`<button data-pre="${i}" class="${same(x)?'on':''}" ${dis}>${t}</button>`).join('')}</div>`:''}
  <p style="margin:8px 0">${ch.length?`<b>変更中</b>　${changedText(g,c)}`:'<span class="sub">すべて標準のルールです。</span>'}</p>
  ${(()=>{const n=cntNow(g),sc=scaleCfg(g,c,n),d=OPT[g].filter(o=>sc[o.k]!==c[o.k]);return d.length?`<p class="clue" style="margin-bottom:8px">${n}人なので自動調整：${d.map(o=>`${o.label} ${optText(o,sc[o.k])}`).join('、')}</p>`:''})()}
  <button data-do="opts" style="width:100%" aria-expanded="${optOpen}">${optOpen?'設定をとじる':host?'細かく決める':'設定を全部見る'}</button>
  ${optOpen?`<div class="optsp">${INFO[g].kind?'':`<div class="opt c"><div>${ROT.label}</div>${seg('rot',ROT.list,rot(V))}</div>`}${OPT[g].filter(o=>!isKind(g,o)&&o.k!=='team'&&(o.k!=='copy'||c.team)).map(row).join('')}${g==='escape'?`<div class="opt c"><div>出す謎<small>${KINDS.filter(k=>c[k]).length}/${KINDS.length}種類を使用中${host?'。押すと入れたり外したりできる':''}</small></div>${host?'<div class="row"><button data-do="kall">全部入れる</button><button data-do="knone">1つだけにする</button></div>':''}</div>${[['ふつうの謎',k=>!PZ[k]?.live&&!PZ[k]?.all&&k!=='maze'&&k!=='same'],['全員のボタンで動かす謎',k=>PZ[k]?.live||k==='maze'],['全員が同時に選ぶ謎',k=>PZ[k]?.all||k==='same']].map(([t,f])=>`<p class="sub">${t}</p><div class="kchips">${KINDS.filter(f).map(k=>`<button data-opt="${k}" data-v="${c[k]?1:0}" class="${c[k]?'on':''}" aria-pressed="${!!c[k]}" ${dis}>${RN[k]}</button>`).join('')}</div>`).join('')}`:''}${g==='dict'?`<div class="opt c"><div>出すジャンル<small>${DGK.filter(k=>c[k]).length}/${DGK.length}種類、${WORDS.filter(w=>c['g_'+w[2]]).length}語${host?'。押すと入れたり外したりできる':''}</small></div></div><div class="kchips">${DGK.map(k=>`<button data-opt="${k}" data-v="${c[k]?1:0}" class="${c[k]?'on':''}" aria-pressed="${!!c[k]}" ${dis}>${DG[k.slice(2)]}</button>`).join('')}</div>`:''}${host?`<button data-pre="" ${ch.length?'':'disabled'}>このゲームを標準にもどす</button>`:''}</div>`:''}</section>`}
let gtab=null,gtSel='';const gtNow=()=>{if(gtSel!==V.sel){gtSel=V.sel;gtab=GROUPS.findIndex(x=>x[1].includes(V.sel))}return gtab};
function lobby(){
  const host=!!R,ids=seatsOf(V),I=INFO[V.sel],solo=ids.includes(V.solo)?V.solo:ids[0],wl=V.players.filter(p=>p.w),mw=wl.some(p=>p.id===me.pid),hc=V.players.filter(p=>!p.w).length,over=V.players.filter(p=>!p.w&&!ids.includes(p.id)),tk=teamK(V.sel,V.cfg),few=tk?teamsOf(V).some(t=>t.every(isBot)):(GAMES[V.sel].need||0)>V.players.filter(p=>!p.w).length;
  put('lob',`<div class="row" style="justify-content:space-between"><div><p class="sub">部屋コード</p><p class="d code">${esc(V.room)}</p></div><button data-do="share" style="flex:0 1 auto">招待リンクを送る</button></div>
  <section style="margin-top:14px">${V.sel==='escape'?`<h2>遊び方</h2><div class="seg tmode">${OPT.escape[0].list.map(([x,t],i)=>`<button data-opt="team" data-v="${i}" class="${tk===x?'on':''}" ${host?'':'disabled style="opacity:1"'}>${t}</button>`).join('')}</div>`:''}<h2 ${V.sel==='escape'?'style="margin-top:14px"':''}>${tk?'チーム分け':'メンバー'}</h2><p class="sub">${tk?`${host?'名前を押すと、となりのチームに移ります。':'自分の名前を押すと、となりのチームに移れます。'}3人に足りないチームにはCPUが入ります。通話はチームごとに分かれるのがおすすめです。`:isCo(V.sel)?'1人からでも遊べます。CPUは入りません。':I.kind?`${fillMin(V.sel)?'足りない席にはCPUが入ります。人数はルール設定で変えられます。':'足りない席にはCPUが入ります。'}`:host?'押した人が「1人側」になります。3人に足りない席にはCPUが入ります。':'赤い人が「1人側」です。'}</p>
  ${tk?teamLobby(host):`<div class="seats">${ids.map(id=>{const p=V.players.find(p=>p.id===id);return`<button class="seat ${id===me.pid?'mine':''} ${id===solo&&!I.kind?'solo':''} ${p&&!p.on?'off':''}" data-solo="${id}" ${host?'':'disabled style="opacity:1"'}>${isBot(id)?'':pico(colOf(id),36)}<span>${esc(nm(id))}</span><small>${I.kind?(isBot(id)?'空席':'参加'):id===solo?I.solo:I.duo}${id===me.pid?'<br>（あなた）':''}${p&&!p.on?'<br>通信待ち':''}</small></button>`}).join('')}</div>`}${wl.length?`<p style="margin-top:8px"><b>観戦</b>　${wl.map(p=>esc(p.name)+(p.id===me.pid?'（あなた）':'')).join('、')}</p>`:''}<div class="row" style="margin-top:8px"><button data-do="mycol">自分の色を変える</button><button data-do="sit">${mw?'席にすわる':'観戦にまわる'}</button></div>${over.length?`<p class="clue" style="margin-top:8px">「${I.n}」は最大${maxP(V.sel,V.cfg)}人です。${over.map(p=>esc(p.name)).join('・')}さんは今回は観戦で、次の試合は優先して入れます。</p>`:''}</section>
  <section><h2>ゲームを選ぶ</h2><div class="seg gtab">${GROUPS.map(([t,l],i)=>`<button data-gt="${i}" class="${gtNow()===i?'on':''}">${['協力','全員で対戦','トランプ','1人対みんな'][i]}</button>`).join('')}</div></section>${GROUPS.map(([t,l],i)=>`<section class="${gtNow()===i?'':'hide'}" style="margin-top:0"><div class="posters">${l.map(g=>poster(g,'button',`data-sel="${g}" ${host?'':'disabled style="opacity:1"'}`).replace('class="poster"',`class="poster ${V.sel===g?'sel':''}"`)).join('')}${l===ORDER2?tierCard():''}</div></section>`).join('')}
  ${optHTML(V.sel,host)}
  <div class="startbar">${host?`<button class="go" data-do="start" ${few?'disabled':''}>${few?tk?'どのチームにも1人は必要です':'このゲームは人間が2人以上必要です':`「${I.n}」をはじめる`}</button>`:`<p class="clue">${esc(nm(V.host))}さんが始めるのを待っています</p>`}</div>
  <section><h2>${I.n}のルール</h2><p class="sub">${numP(V.sel)}　${I.time}</p>${rulesHTML(V.sel)}</section>
  ${Object.keys(V.score).length?`<section class="res"><h2>これまでの結果</h2>${scoreTable()}</section>`:''}
  <button class="txt" data-do="leave" style="margin-top:20px">部屋を出る</button>`);
}
let ui={};
const watchBar=()=>`<div class="wbar"><b>観戦中</b><div class="seg">${[...(V.g.tv?V.g.tv.list.map((_,i)=>['god'+i,TN[i][0]]):[['god','全部見える']]),...(V.g.tv?V.g.tv.list.flatMap(t=>t.all).filter(x=>!isBot(x)):[V.g.solo,...V.g.duo]).map(x=>[x,nm(x)])].map(([k,t])=>`<button data-eye="${k}" class="${V.watch.eye===k?'on':''}">${esc(t)}</button>`).join('')}</div><p class="sub">通話でのネタバレに注意。</p></div>`;
function mountGame(){ui={};const g=V.g.g;$('app').innerHTML=`<header class="top"><h2>${INFO[g].n}</h2><span class="sub" id="nw"></span>${sndBtn()}<button data-rule="${g}">ルール</button><button data-do="quit">${R?'やめる':'出る'}</button></header>${V.watch?watchBar():''}<main class="play ${g}"><div class="status"><b id="st"></b><span id="ti"></span></div><div id="board"></div><div id="panel"></div></main>`;
  UI[g].mount?.();try{navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{})}catch{}}
function drawGame(){const g=V.g,role=g.solo===my()?'solo':g.duo.includes(my())?'duo':'';const nw=V.players.filter(p=>p.w).length;set('nw',nw?`観戦${nw}人`:'');UI[g.g].draw(g,role)}
const redraw=()=>V?.g&&drawGame();
const whoHTML=g=>`<div class="who"><span class="r1">${INFO[g.g].solo}：${esc(nm(g.solo))}</span><span class="r2">${INFO[g.g].duo}：${g.duo.map(x=>esc(nm(x))).join('・')}</span></div>`;
const waitText=g=>{const w=g.wait.filter(x=>x!==me.pid);return w.length?w.map(x=>esc(nm(x))).join('・')+'さんを待っています':'処理中…'};
function resultHTML(g,extra=''){const win=!V.watch&&g.over.win===(g.solo===me.pid?'solo':'duo'),nx=nextSolo(V,g);
  return`<div class="res"><h3 class="${g.over.win==='solo'?'r1':'r2'}">${g.over.win==='solo'?INFO[g.g].solo:INFO[g.g].duo}の勝ち</h3><p>${esc(g.over.why)}。${win?'おめでとうございます！':''}</p>${extra}${awHTML(g)}${scoreTable()}${R?`<button class="go" data-do="again">${rot(V)==='turn'?'交代して':''}もう1戦（${rot(V)==='rand'?`次の${INFO[g.g].solo}はランダム`:`次の${INFO[g.g].solo}：${esc(nm(nx))}`}）</button><button data-do="tolobby">ゲームを選び直す</button>`:`<p class="clue">${esc(nm(V.host))}さんが次を選んでいます</p>`}</div>`}

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-do],[data-gt],[data-rule],[data-sel],[data-col],[data-solo],[data-team],[data-opt],[data-pre],[data-eye],[data-a]');if(!t||t.disabled)return;const d=t.dataset;
  if(d.rule){$('dlg').innerHTML=`<h2>${INFO[d.rule].n}</h2><p class="sub">${numP(d.rule)}　${INFO[d.rule].time}</p>${rulesHTML(d.rule)}${(V?.g?.g===d.rule||V?.cfg)&&changed(d.rule,cfgNow(d.rule)).length?`<p class="clue" style="margin-top:12px">標準から変えたところ：${changedText(d.rule,cfgNow(d.rule))}</p>`:''}<button class="go" style="margin-top:16px" onclick="this.closest('dialog').close()">閉じる</button>`;$('dlg').showModal();$('dlg').scrollTop=0;return}
  if(d.gt){gtab=+d.gt;return render()}
  if(d.eye){if(R){R.players.find(p=>p.id===me.pid).eye=d.eye;push()}else send('h',{t:'eye',pid:me.pid,eye:d.eye});return}
  if(d.a!==undefined){if(V?.watch&&d.a!=='replay')return;UI[V?.g?.g]?.tap?.(d.a,d,V.g);return}
  if(d.col!==undefined){const c=+d.col;myCol=c;disk('col',c);if(!me){$('mycol').innerHTML=swatch(c)}else{if(R)setCol(me.pid,c);else send('h',{t:'col',pid:me.pid,c});$('dlg').close()}return}
  if(d.team){if(R)moveTeam(d.team);else send('h',{t:'team',pid:me.pid});return}
  if(R&&!R.G){if(d.sel){R.sel=d.sel;return push()}if(d.solo){R.solo=d.solo;return push()}if(d.pre!==undefined){const k0=R.sel==='escape'&&R.cfg.escape;R.cfg[R.sel]=d.pre===''?{}:{...PRE[R.sel][1][+d.pre][1]};if(k0?.team)R.cfg.escape={...R.cfg.escape,team:k0.team,...(k0.copy?{copy:1}:{})};return saveCfg()}if(d.opt)return setOpt(d.opt,d.v)}
  if(d.do==='create'){const n=getName();if(n)hostNew(n)}
  else if(d.do==='leave')leave();
  else if(d.do==='mycol')colDlg();
  else if(d.do==='snd'){disk('snd',SND.on()?0:1);t.outerHTML=sndBtn();sfx('ok')}
  else if(d.do==='start')start();
  else if(d.do==='opts'){optOpen=!optOpen;render()}
  else if((d.do==='kall'||d.do==='knone')&&R&&!R.G){const c={...R.cfg.escape};KINDS.forEach((k,i)=>{if(d.do==='kall'||i===0)delete c[k];else c[k]=0});R.cfg.escape=c;saveCfg()}
  else if(d.do==='sit'){if(R)sit(R.players.find(p=>p.id===me.pid));else send('h',{t:'sit',pid:me.pid})}
  else if(d.do==='tshuf'&&R&&!R.G){shufTeams();push()}
  else if(d.do==='reteam'&&R){shufTeams();start()}
  else if(d.do==='again'&&R){const g=R.G;if(!g.all)R.solo=nextSolo(R,g);start()}
  else if(d.do==='tolobby'&&R){const g=R.G;if(!g.all)R.solo=nextSolo(R,g);R.G=null;seatAuto();push()}
  else if(d.do==='quit')ask(R?'このゲームをやめて、部屋にもどりますか？（全員の画面がもどります）':'部屋を出ますか？',R?'やめる':'出る',()=>{if(R){R.G=null;seatAuto();push()}else leave()});
  else if(d.do==='share'){const u=location.origin+location.pathname+'#'+V.room,tx=location.protocol==='file:'?`部屋コード：${V.room}`:u;
    const cp=()=>navigator.clipboard?.writeText(tx).then(()=>toast('コピーしました'),()=>toast(tx))??toast(tx);
    if(navigator.share&&matchMedia('(pointer:coarse)').matches&&location.protocol!=='file:')navigator.share({title:'よなよな遊戯室',text:`部屋コード：${V.room}`,url:u}).catch(()=>{});else cp()}
});
document.addEventListener('submit',e=>{const f=e.target.dataset?.f;if(!f)return;e.preventDefault();if(V?.g&&!V.watch)UI[V.g.g].tap(f,{},V.g)});
function ask(q,yes,f){$('dlg').innerHTML=`<p style="font-weight:700">${q}</p><div class="row" style="margin-top:16px"><button id="no">つづける</button><button id="yes" class="on2">${yes}</button></div>`;$('dlg').showModal();$('no').onclick=()=>$('dlg').close();$('yes').onclick=()=>{$('dlg').close();f()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!me)return;if(R)push(false);else send('h',{t:'join',pid:me.pid,name:me.name,col:getCol()});if(V?.g)try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}});
function boot(){const m=tab('me');const h=disk('host');
  if(m?.host&&h?.room===m.room){me=m;R=h;R.cfg=R.cfg||{};for(const p of R.players)if(p.col==null)p.col=freeCol(-1,p.id);if(R.G&&(!R.G.c||R.G.g==='thief'&&!R.G.at||R.G.g==='maze'&&!R.G.sw||R.G.g==='block'&&!R.G.tm))R.G=null;R.acks=R.acks||{};if(rtOn())R.G.count=3;hostRun()}
  else if(m&&!m.host)joinRoom(m.room,m.name,m.pid);else render()}
