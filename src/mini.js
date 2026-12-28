/* ===== ミニゲーム大会（部屋主が出題と順位、遊ぶのは各自の端末） ===== */
// [名前, やり方, 分野 r反射 b頭 f感覚 g駆け引き, 秒, CPUの成績]
const bn=(a,b,f)=>()=>{const v=a+(Math.random()+Math.random())/2*(b-a);return f(v)};
const MGS={
 stop:['ぴったり止めろ',S=>`時計が<b>${S.a}.00秒</b>になる瞬間に押せ。数字は途中で消える`,'r',13,bn(.05,1.1,v=>[-v,`${v.toFixed(2)}秒ちがい`])],
 mash:['連打','<b>とにかくたたけ</b>','r',5,bn(22,42,v=>[Math.round(v),`${Math.round(v)}回`])],
 react:['合図で押せ','<b>緑になったら</b>すぐ押せ。早すぎると失格','r',9,bn(260,520,v=>Math.random()<.08?[null,'フライング']:[-Math.round(v),`${(v/1000).toFixed(3)}秒`])],
 mole:['もぐらたたき','<b>もぐらだけ</b>たたけ。うさぎをたたくと2点へる','r',9,bn(6,15,v=>[Math.round(v),`${Math.round(v)}点`])],
 dodge:['よけろ！','指で動かして、<b>ボールをよけ続けろ</b>','r',14,bn(3,14,v=>[v,v>13.5?'逃げきった':`${v.toFixed(1)}秒`])],
 catch:['星を受けろ','かごを左右に動かして<b>星を受けろ</b>。爆弾は3点へる','r',10,bn(7,18,v=>[Math.round(v),`${Math.round(v)}点`])],
 stack:['つみあげろ','動く箱を、<b>真上に来たとき</b>押して積め','r',14,bn(4,12,v=>[Math.floor(v),`${Math.floor(v)}段`])],
 flick:['矢印フリック','青は<b>矢印の向き</b>、赤は<b>反対の向き</b>','r',9,bn(6,14,v=>[Math.round(v),`${Math.round(v)}点`])],
 count:['いくつあった？','いっしゅんだけ見える丸を<b>数えろ</b>','b',10,()=>{const e=pick([0,0,1,1,2,3]);return[-e*1000-Math.random()*40,e?`${e}ちがい`:'ぴったり']}],
 order:['順番タッチ','<b>1から順番に</b>タッチ','b',18,bn(9,17,v=>[1000-v,`${v.toFixed(1)}秒`])],
 stroop:['だまされるな','書いてある言葉ではなく、<b>文字の色</b>を選べ','b',9,bn(4,11,v=>[Math.round(v),`${Math.round(v)}点`])],
 odd:['ひとつだけちがう','<b>1つだけちがう</b>ものを押せ','b',11,bn(4,10,v=>[Math.round(v),`${Math.round(v)}問`])],
 calc:['ひらめき計算','<b>計算の答え</b>を選べ','b',11,bn(3,9,v=>[Math.round(v),`${Math.round(v)}問`])],
 memo:['矢印を覚えろ','出てくる<b>矢印の順番</b>を覚えて、同じ順に押せ','b',16,bn(2,7.9,v=>[Math.floor(v),`${Math.floor(v)}個`])],
 more:['多いのはどっち','<b>丸が多いほう</b>を押せ','b',9,bn(5,12,v=>[Math.round(v),`${Math.round(v)}点`])],
 pairs:['いそいで神経衰弱','<b>同じ絵</b>を2枚ずつめくれ','b',22,bn(11,21,v=>[1000-v,`${v.toFixed(1)}秒`])],
 face:['この人をさがせ','上に出ている人と<b>同じ人</b>をさがして押せ','b',12,bn(3,8,v=>[Math.round(v),`${Math.round(v)}人`])],
 circle:['まるを描け','一筆で<b>きれいな円</b>を描け','f',9,bn(55,95,v=>[v,`${Math.round(v)}点`])],
 len:['同じ長さにしろ','線の長さを覚えて、<b>同じ長さ</b>まで引っぱれ','f',9,bn(1,18,v=>[-v,`${v.toFixed(1)}%ちがい`])],
 half:['だいたいこのへん','言われた割合の<b>場所を押せ</b>。3回','f',11,bn(2,14,v=>[-v,`${v.toFixed(1)}%ちがい`])],
 color:['同じ色にしろ','つまみを動かして、<b>上と同じ色</b>にしろ','f',11,bn(2,24,v=>[-v,`${Math.round(100-v)}点`])],
 exact:['ちょうど押せ',S=>`<b>ちょうど${S.a}回</b>押せ。数は出ない`,'f',8,()=>{const e=pick([0,1,1,2,2,3,4]);return[-e,e?`${e}回ちがい`:'ぴったり']}],
 hold:['がまんくらべ','<b>押しっぱなし</b>で風船をふくらませ、割れる前にはなせ。大きい人が上','g',14,S=>{const v=1.5+Math.random()*6;return v>S.b?[null,'割れた']:[v,`${v.toFixed(1)}秒`]}],
 uniq:['かぶるな','数字を1つ選べ。<b>だれともかぶらなかった</b>人だけに点。数字が大きいほど上','g',10,S=>[1+rint(S.n),'']],
 golf:['ひとさしゴルフ','引っぱってはなし、<b>球を穴に入れろ</b>。3打まで。打つ数が少ないほど上','f',17,bn(0,26,v=>v<9?[8,'2打でイン']:v<15?[7,'3打でイン']:[-(v-12),`あと${Math.round((v-12)*3)}cm`])],
 maze:['指めいろ','左上から<b>右下のゴール</b>まで、指で道をなぞれ','b',22,bn(6,19,v=>[1000-v,`${v.toFixed(1)}秒`])],
 slash:['くだもの切り','飛んでくる<b>くだものを切れ</b>。爆弾は3点へる。すばやく続けて切ると2点','r',11,bn(9,26,v=>[Math.round(v),`${Math.round(v)}点`])],
 jump:['とびこえろ','<b>押すとジャンプ</b>。箱にぶつかるまで走れ','r',17,bn(4,17,v=>[v,v>16.5?'走りきった':`${v.toFixed(1)}秒`])],
 rhythm:['リズムを続けろ','最初の4回を聞いて、そのあと<b>同じ速さで8回</b>たたけ','f',10,bn(28,130,v=>[-Math.round(v),`${Math.round(v)}ミリ秒ずれ`])],
 same:['みんなに合わせろ','<b>みんなが選びそうな</b>ものを選べ。同じ人が多いほど上','g',10,S=>[rint(5),'']],
 fish:['魚つり','うきが<b>深くしずんだ瞬間</b>に押せ。小さなゆれは、にせもの。3回','r',15,bn(90,265,v=>[Math.round(v),`${Math.round(v)}点`])],
 bal:['バランスほうき','ほうきが<b>かたむいた側</b>を押して、手を動かして支えろ','r',15,bn(4,16,v=>[Math.min(15,v),v>=15?'たおさなかった':`${v.toFixed(1)}秒`])],
 cave:['洞くつ飛行','<b>押している間は上がり</b>、はなすと下がる。かべに当たるな','r',16,bn(4,17,v=>[Math.min(16,v),v>=16?'飛びきった':`${v.toFixed(1)}秒`])],
 brick:['ブロックくずし','指かマウスで板を動かして球をはね返し、<b>ブロックをこわせ</b>','r',18,bn(8,24,v=>[Math.round(v),`${Math.round(v)}個`])],
 bubble:['この色だけ割れ','上に出ている<b>色のしゃぼん玉だけ</b>割れ。ちがう色は2点へる','r',12,bn(9,22,v=>[Math.round(v),`${Math.round(v)}点`])],
 tiles:['黒だけふめ','<b>一番下の黒いマス</b>を、順番にふめ。まちがえると少し止まる','r',9,bn(18,42,v=>[Math.round(v),`${Math.round(v)}マス`])],
 snake:['へびのごはん','へびの向きを変えて、<b>りんごを食べろ</b>。自分の体に当たると終わり','r',18,bn(4,12,v=>[Math.round(v),`${Math.round(v)}個`])],
 keep:['落とすな！','ボールをたたいて、<b>落とさずに何回つける</b>か','r',15,bn(6,24,v=>[Math.round(v),`${Math.round(v)}回`])],
 rps:['あとだしじゃんけん','相手の手を見て、<b>言われたとおり</b>の手を出せ','b',10,bn(5,13,v=>[Math.round(v),`${Math.round(v)}点`])],
 clock:['いま何時？','時計の針を読んで、<b>正しい時刻</b>を選べ','b',12,bn(3,9,v=>[Math.round(v),`${Math.round(v)}問`])],
 flag:['旗あげ','<b>言われたとおりに</b>旗を上げ下げしろ。「〜ないで」に注意','b',15,bn(4,8.9,v=>[Math.floor(v),`${Math.floor(v)}／8`])],
 cups:['玉はどこだ','<b>玉が入ったコップ</b>を、目で追え。3回','b',22,()=>{const v=pick([1,1,2,2,2,3,3]);return[v,`${v}回あたり`]}],
 grid:['光ったマス','<b>光ったマス</b>を覚えて、全部押せ。1つずつふえる','b',18,bn(2,5.9,v=>[Math.floor(v),`${Math.floor(v)}問`])],
 make:['ちょうど作れ','数字をいくつか選んで、<b>合計を上の数</b>にしろ','b',15,bn(2,8,v=>[Math.round(v),`${Math.round(v)}問`])],
 kanji:['まぎれた1文字','<b>1つだけちがう文字</b>をさがして押せ','b',13,bn(4,10,v=>[Math.round(v),`${Math.round(v)}問`])],
 mirror:['回しただけはどっち','上の形を<b>回しただけ</b>のものを選べ。もう1つは裏返し','b',12,bn(3,10,v=>[Math.round(v),`${Math.round(v)}点`])],
 angle:['同じ角度にしろ','針の向きを覚えて、<b>同じ角度</b>にしろ','f',10,bn(1,22,v=>[-v,`${v.toFixed(1)}度ちがい`])],
 trace:['なぞり書き','左の点から右の点まで、<b>線の上をなぞれ</b>','f',11,bn(48,95,v=>[v,`${Math.round(v)}点`])],
 cut:['まっぷたつ','指で切って、<b>同じ大きさの2つ</b>に分けろ。1回だけ','f',10,()=>{const v=Math.random()**1.5*17;return[-v,`${(50-v).toFixed(1)}%と${(50+v).toFixed(1)}%`]}],
 dart:['ダーツ','動く線を2回止めて、<b>まん中をねらえ</b>。2投の合計','f',14,bn(30,175,v=>[Math.round(v),`${Math.round(v)}点`])],
 pour:['ぴったり注げ','<b>押している間だけ</b>注げる。線ぴったりで止めろ。1回だけ','f',11,bn(.5,16,v=>[-v,`${v.toFixed(1)}%ちがい`])],
 chick:['がけっぷちレース','<b>押すと加速</b>、はなすとブレーキ。がけの手前ぎりぎりで止まれ','f',12,()=>{const v=Math.random()*32;return Math.random()<.18?[null,'落ちた']:[-v,`あと${v.toFixed(1)}m`]}],
 avg:['3分の2をねらえ','0〜100の数を選べ。<b>全員の平均の、3分の2</b>に近い人が勝ち','g',15,()=>[pick([12,18,22,25,30,33,33,40,45,50,60]),'']],
 wari:['山分け',S=>`<b>${S.n}個</b>の宝を取り合う。多く取るほど上。ただし合計が${S.n}個をこえたら、<b>一番多く取った人は失格</b>`,'g',12,()=>[2+rint(8),'']]
};
const MGSEEN=new Set;
const MGRP=['uniq','same','avg','wari']; // ほかの人の選び方で結果が決まる種目
const MGK=Object.keys(MGS),MGCAT={r:'反射神経',b:'頭の回転',f:'感覚',g:'かけひき'},MPT=[10,8,7,6,5,4,3,2,1];
const mRng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
GAMES.mini={
  init(solo,duo,c){const all=[solo,...duo],G={g:'mini',solo,duo,all,c,pts:Object.fromEntries(all.map(p=>[p,0])),round:0,max:c.rounds,phase:'play',cur:null,res:{},hist:[],over:null};this.nx(G);return G},
  pool:G=>{const l=MGK.filter(k=>G.c['m_'+MGS[k][2]]&&(G.c.set!=='new'||!MGOLD.has(k)));return l.length?l:MGK},
  nx(G){G.round++;const p=this.pool(G);let l=p.filter(k=>!G.hist.includes(k));
    // 前の大会までに出た種目は、ひと回りするまで出さない
    {const f=l.filter(k=>!MGSEEN.has(k));if(f.length)l=f;else if(p.length>8)MGSEEN.clear()}if(!l.length){G.hist=G.hist.slice(-1);l=p.filter(k=>!G.hist.includes(k));if(!l.length)l=p}const lc=G.hist.length?MGS[G.hist.at(-1)][2]:'';const m=l.filter(k=>MGS[k][2]!==lc);const mm=m.length?m:l,cs=[...new Set(mm.map(k=>MGS[k][2]))].flatMap(c=>Array({r:3,b:3,f:2,g:2}[c]).fill(c)),cc=pick(cs),k=pick(mm.filter(k=>MGS[k][2]===cc));G.hist.push(k);MGSEEN.add(k);
    const seed=1+rint(1e9),S={k,seed,big:G.c.last&&G.round===G.max&&G.max>1?2:1,sec:MGS[k][3]};if(k==='stop')S.a=5+rint(5);if(k==='exact')S.a=14+rint(15);if(k==='hold')S.b=2.6+Math.random()*7;if(k==='uniq')S.n=Math.max(4,G.all.length+1);if(k==='wari')S.n=G.all.length*5;if(k==='low')S.n=Math.max(5,G.all.length+1);if(k==='greed')S.n=Math.max(2,Math.floor(G.all.length/3));if(k==='press3')S.a=3+rint(5);// 特別な種目：チーム戦（勝った組は全員に点）と、逆転（下位半分は点が2倍）
    if(G.c.sp&&S.big<2){const n=G.all.length,q=G.round%5;if(q===3&&n>=4&&!MGRP.includes(k)){S.md='team';S.tm=Object.fromEntries(shuf([...G.all]).map((p,i)=>[p,i%2]))}else if(q===0&&G.round>1&&n>2){const s=[...G.all].sort((a,b)=>G.pts[a]-G.pts[b]);S.md='back';S.low=s.filter(p=>G.pts[p]<=G.pts[s[Math.floor(n/2)-1]]&&G.pts[p]<G.pts[s[n-1]]);if(!S.low.length)delete S.md}}
    G.cur=S;G.res={};G.ok={};G.phase='play';G.end=Date.now()+(S.sec+7.5)*1000},
  act(G,p,a){if(!G.all.includes(p)||a.r!==G.round)return false;
    if(a.k==='sc'&&G.phase==='play'&&!G.res[p]){const v=a.v==null||!Number.isFinite(+a.v)?null:+a.v;G.res[p]={v,t:String(a.t||'').slice(0,14)};if(G.all.every(q=>isBot(q)||G.res[q]))this.rank(G);return true}
    if(a.k==='ok'&&G.phase==='res'){G.ok[p]=1;return true}return false},
  rank(G){const S=G.cur,A=G.all;for(const p of A)if(!G.res[p]){if(isBot(p)){const[v,t]=MGS[S.k][4](S);G.res[p]={v,t}}else G.res[p]={v:null,t:'時間切れ'}}
    if(S.k==='uniq'||S.k==='same'){const n={};for(const p of A){const v=G.res[p].v;if(v!=null)n[v]=(n[v]||0)+1}for(const p of A){const r=G.res[p];if(r.v==null)continue;r.c=r.v;if(S.k==='uniq'){r.t=`${r.v}${n[r.v]>1?'（かぶり）':''}`;if(n[r.v]>1)r.v=null}else{r.t=n[r.v]>1?`${n[r.v]}人が同じ`:'自分だけ';r.v=n[r.v]>1?n[r.v]:null}}}
    if(S.k==='avg'){const l=A.filter(p=>G.res[p].v!=null),m=l.reduce((a,p)=>a+G.res[p].v,0)/(l.length||1)*2/3;S.hit=r2(m);for(const p of l){const r=G.res[p];r.t=`${r.v}（ねらい${m.toFixed(1)}）`;r.v=-Math.abs(r.v-m)}}
    if(MGJ[S.k])MGJ[S.k](A.filter(p=>G.res[p].v!=null),G);
    if(S.k==='wari'){const l=A.filter(p=>G.res[p].v!=null),n=l.reduce((a,p)=>a+G.res[p].v,0),mx=Math.max(...l.map(p=>G.res[p].v));for(const p of l){const r=G.res[p];r.t=`${r.v}個`;if(n>S.n&&r.v===mx){r.v=null;r.t+='（取りすぎ）'}}}
    const s=[...A].sort((a,b)=>(G.res[b].v??-1e9)-(G.res[a].v??-1e9));const od=l=>Object.fromEntries(l.map(p=>[p,l.filter(q=>G.pts[q]>G.pts[p]).length])),o0=od(A);let k=0;s.forEach((p,i)=>{const r=G.res[p];if(i&&r.v!==G.res[s[i-1]].v)k=i;r.k=r.v==null?null:k+1;r.g=r.v==null?0:(MPT[k]??1)*S.big*(S.low?.includes(p)?2:1);if(r.k===1)coS(G,p,'win');if(r.v==null)coS(G,p,'out');if(r.k&&r.k<=3)coS(G,p,'top')});
    if(S.md==='team'){const a=[0,1].map(t=>{const l=A.filter(p=>S.tm[p]===t);return l.reduce((x,p)=>x+G.res[p].g,0)/l.length});S.av=a.map(v=>Math.round(v*10)/10);S.wt=a[0]===a[1]?null:a[0]>a[1]?0:1;if(S.wt!=null)for(const p of A)if(S.tm[p]===S.wt){G.res[p].g+=5;coS(G,p,'team')}}
    for(const p of A)G.pts[p]+=G.res[p].g;const o1=od(A);G.mv=G.round>1?Object.fromEntries(A.map(p=>[p,o0[p]-o1[p]])):{};G.rk=s;G.phase='res';G.end=Date.now()+9500},
  time(G,now){if(G.over)return false;if(G.phase==='play'){if(now<G.end&&!G.all.every(p=>isBot(p)||G.res[p]||(G.off||[]).includes(p)))return false;this.rank(G);return true}
    const h=G.all.filter(p=>!isBot(p)&&!(G.off||[]).includes(p));if(now<G.end&&!(h.length&&h.every(p=>G.ok[p])))return false;if(G.round>=G.max)rankOver(G,`${G.max}種目を戦い抜いた`);else this.nx(G);return true},
  waiting(G){return G.phase==='play'?G.all.filter(p=>!isBot(p)&&!G.res[p]):[]},bot(){return null},
  view(G,p){const o=G.phase!=='play';return{g:'mini',all:G.all,pts:G.pts,round:G.round,max:G.max,phase:G.phase,cur:G.cur,res:o||p==='god'?G.res:Object.fromEntries(Object.keys(G.res).map(q=>[q,q===p?G.res[q]:1])),rk:o?G.rk:null,mv:o?G.mv:null,ok:G.ok,left:Math.max(0,G.end-Date.now())}}
};
GAMES.mini.aw=[['金メダル王','win',n=>`1位を${n}回`],['安定の実力者','top',n=>`3位以内に${n}回`],['頼れる仲間','team',n=>`チーム戦で${n}回勝った`],['伝説の失敗','out',n=>`失格${n}回`]];
