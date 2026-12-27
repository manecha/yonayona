/* ===== 始まる前の確認：操作方法を見せて、全員がOKしたら始める ===== */
// 説明書に操作の欄がないゲームの操作（短く）
const CTL0={jin:['自分の札をめくると、役が見える。まわりに見せない。','夜は、力を使う相手の名前を押して決定。投票も同じ。'],thief:['怪盗：進む部屋を順番に押して「これで決定」。盗むときは「宝を盗む」もつける。','警備員：動かす人を選び、行き先の部屋を押して「これで決定」。','カメラや懐中電灯などのスキルは、下のボタンで使う。'],maze:['罠師：床を押して罠を置き、「この配置で始める」。','探検家：となりの床を押して進む。動かないときは「今回は動かさない」。'],odd:['自分に出たお題の答えを書いて「答える」。お題は声に出さない。','投票では、ちがうお題だと思う人の名前を押す。'],dict:['言葉のうその意味を書いて「これでだます」。','並んだ説明から、本物だと思うものを1つ押す。'],bid:['手札の数字を1つ押して出す。','全員が出すと、いっせいに公開される。'],escape:['見えているものは人ごとにちがう。声で伝え合う。','担当の画面にだけ、答えを入れるボタンや欄が出る。'],draw:['描く番：指やマウスで、お題の絵を描く。文字は書かない。','当てる番：答えを声で言う。'],yell:['自分の画面に出る指示は、だれかの装置のこと。声に出して読む。','自分の装置が呼ばれたら、すぐに押す・回す・切りかえる。'],
 fugo:['出す札を押して選び、「◯枚出す」を押す。','出せないとき、出したくないときは「パス」。'],baba:['自分の番に、となりの人の裏向きの札を1枚押し、「この札を引く」。'],shichi:['出せる札だけ明るく見える。押して選び、出す。','出せないときは「パス」。'],doubt:['言う数字は順番に決まっている。その数字として出す札を選ぶ。','うそだと思ったら「ダウト！」を押す。'],shinkei:['自分の番に、裏向きの札を2枚押してめくる。'],page:['出す札を押して選び、もう一度押すと出る。','残り1枚になったら、すぐに「ページワン！」を押す。'],poker:['「受ける」「賭ける」「降りる」のどれかを押す。','交換のときは、いらない札を押して選ぶ。'],bj:['賭ける枚数を押す。','「引く」か「◯で止める」を押す。21をこえたら負け。'],speed:['自分の札を押すと、出せる台に出る。順番はなく、早い者勝ち。']};
const ctlOf=g=>{let c=null;try{c=guideOf(g).ctl}catch{}return c?.length?c:CTL0[g]||[]};
const preIds=r=>seatsOf(r).filter(x=>!isBot(x));
// 部屋主：全員そろったら始める（通信が切れている人は待たない）
function preCheck(){if(!R?.pre||R.G)return;const l=preIds(R).filter(p=>{const q=R.players.find(x=>x.id===p);return q&&live(q)});if(l.length&&l.every(p=>R.pre.ok.includes(p)))begin()}
function preOk(pid){if(!R?.pre||R.G||!R.players.some(p=>p.id===pid))return;if(!R.pre.ok.includes(pid))R.pre.ok.push(pid);push();preCheck()}
let okAt=0;
function meOk(){sfx('ok');if(R)return preOk(me.pid);okAt=V.pre.id;send('h',{t:'ok',pid:me.pid,id:V.pre.id});render()}
setInterval(()=>{if(R)return preCheck();if(me&&V?.pre&&okAt===V.pre.id&&!V.pre.ok.includes(me.pid))send('h',{t:'ok',pid:me.pid,id:okAt})},1500);
function preScreen(){const g=V.sel,I=INFO[g],ids=preIds(V),G=guideOf(g),ok=V.pre.ok,mine=ids.includes(me.pid),done=ok.includes(me.pid)||okAt===V.pre.id,left=ids.filter(p=>!ok.includes(p)&&V.players.find(x=>x.id===p)?.on),touch=matchMedia('(any-pointer:coarse)').matches,ctl=ctlOf(g).filter(t=>touch?!/^PC：/.test(t):!/^スマホ：/.test(t)).map(t=>t.replace(/^(スマホ|PC)：/,''));
  put('pre',`<div class="prh"><i>${ART[g]}</i><div><p class="sub">これから遊ぶゲーム</p><h1 class="d">${I.n}</h1><p>${goalOf(g,cfgNow(g))[0]}</p></div></div>
  <section class="prc"><h2>操作</h2><ul>${ctl.map(t=>`<li>${t}</li>`).join('')}</ul></section>
  <section><h2>遊び方</h2>${gOL(G.first)}<button class="gmore" data-rule="${g}">くわしい説明を読む</button></section>
  <section><h2>みんなの準備</h2><div class="prp">${ids.map(p=>{const q=V.players.find(x=>x.id===p),o=ok.includes(p);return`<span class="${o?'ok':''}">${picoP(p,34)}<b>${esc(nm(p))}</b><em>${o?'OK':q?.on?'確認中':'通信待ち'}</em></span>`}).join('')}</div></section>
  <div class="startbar">${mine?done?`<p class="clue">${left.length?`あと${left.length}人（${left.map(p=>esc(nm(p))).join('・')}）`:'始まります'}</p>`:`<button class="go" data-do="ok">OK！　準備できた</button>`:`<p class="clue">観戦です。あと${left.length}人のOKを待っています</p>`}${R?`<div class="row prb"><button data-do="preback">ゲーム選びにもどる</button><button data-do="prego">待たずに始める</button></div>`:''}</div>`)}
