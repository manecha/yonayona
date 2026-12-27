/* ===== 全員で協力する、同時に動くゲーム =====
   どれもCPUなしで1人から遊べる。tick は部屋主の端末だけで動き、frame で各自に見える分を送る */
const COOP=['yell','yatai','ship','path'];
const coNew=(g,solo,duo,c)=>({g,solo,duo,all:[solo,...duo],c,phase:'play',count:3.4,t:0,evs:[],eid:0,over:null,off:[]});
const coEv=(G,o)=>{G.evs.push({id:++G.eid,at:G.t,...o});if(G.evs.length>18)G.evs.shift()};
const coEvs=G=>G.evs.filter(e=>G.t-e.at<1.6).map(({at,...e})=>e);
const coEnd=(G,ok,why)=>{G.phase='over';G.over={win:'coop',ok,why};G.over.rep=GAMES[G.g].rep(G,ok)};
// 1人ずつの活躍を数える／一番の人を選ぶ（同じ人ばかりにならないようにする）
const coS=(G,p,k,n=1)=>{const s=(G.sc=G.sc||{}),q=s[p]=s[p]||{};q[k]=(q[k]||0)+n};
const coAw=(G,L)=>{const out=[],used={};for(const[t,k,f]of L){const l=G.all.map(p=>[p,G.sc?.[p]?.[k]||0]).filter(x=>x[1]>=1).sort((a,b)=>(used[a[0]]||0)-(used[b[0]]||0)||b[1]-a[1]),m=Math.max(0,...l.map(x=>x[1])),w=l.find(x=>x[1]>=m*.8);if(w){used[w[0]]=(used[w[0]]||0)+1;out.push([t,w[0],f(w[1])])}}return out};
const on1=G=>{const l=G.all.filter(p=>!G.off.includes(p));return l.length?l:G.all}; // 今つながっている人
const r2=v=>Math.round(v*100)/100,cl=(v,a,b)=>v<a?a:v>b?b:v,frnd=(a,b)=>a+Math.random()*(b-a);
const adiff=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const mmss=s=>`${Math.floor(s/60)}分${String(Math.floor(s%60)).padStart(2,'0')}秒`;
const coCommon={rt:true,coop:true,waiting(){return[]},bot(){return null}};

/* ---------- 10. 叫べ！操縦室 ---------- */
const YA=['ぬるぬる','月面','右うしろの','反重力','おばあちゃんの','緊急','二代目','ふわふわ','極秘','朝食用','逆さま','銀河','うるさい','見習い','超音速','しめった','予備の','紫色の','伝説の','無口な','全自動','手動','裏側の','古代','よくすべる','一番大事な','たぶん','非常用','猫用','量子','からっぽの','第三','夜食用','暴れる','しびれる','静かな','七色','さびた','社長の','迷子の','気まぐれ','折りたたみ','にせ','水玉','巨大'];
const YN=['レバー','ポンプ','バルブ','コイル','アンテナ','ハッチ','エンジン','冷蔵庫','モーター','プロペラ','タンク','ヒーター','センサー','クラッチ','せんぷうき','ランプ','ボイラー','フィルター','カプセル','ロープ','シールド','炊飯器','ブースター','マイク','ネジ','まぜ棒','ソケット','ベルト','スピーカー','ワイパー','引き出し','チューブ','シャワー','ブレーキ','コンパス','ドリル','磁石','煙突','歯車','おみくじ'];
const YP=[['ぬるい','熱い','激熱'],['左','真ん中','右'],['甘口','中辛','辛口'],['朝','昼','夜'],['弱気','ふつう','強気'],['グー','チョキ','パー'],['犬','猫','鳥'],['ひそひそ','ふつう','大声']];
const YC=[['赤','#E23D28'],['青','#3F7BFF'],['黄','#FFCB2E']];
const YB=['押せ','たたけ','起動しろ','つつけ'];
GAMES.yell={...coCommon,
  init(solo,duo,c){const G=coNew('yell',solo,duo,c);Object.assign(G,{st:0,hp:100,ok:0,miss:0,hz:null,hzT:14,fog:{},gar:{},flip:{},rest:0});this.stage(G);return G},
  stage(G){G.st++;const n=G.all.length,k=Math.min(5,(n===1?5:n<4?4:n<6?4:3)+(G.st>2?1:0)+(G.st>4?1:0));G.need=5+n*2+G.st*2;G.got=0;G.pan={};G.task={};G.hz=null;G.hzT=12;G.fog={};G.gar={};G.flip={};
    const nouns=shuf(YN),adj=shuf(YA),pairs=G.st>=3;let i=0;
    for(const p of G.all){const w=Math.min(3,Math.ceil(k/2)),ty=shuf([...range2(w).map(()=>pick(['dial','pick','sl',...(G.st>1?['seq']:[])])),...range2(k-w).map(()=>pick(['btn','btn','sw',...(G.st>1?['tap']:[])]))]);G.pan[p]=range2(k).map(j=>{const id=i++,t=ty[j],nn=pairs?nouns[Math.floor(id/2)%nouns.length]:nouns[id%nouns.length],o={n:adj[id%adj.length]+nn,t,v:0,br:0};if(t==='sw')o.v=rint(2);if(t==='dial'){o.m=pick([3,4,5]);o.v=rint(o.m+1)}if(t==='sl'){o.m=9;o.v=rint(10)}if(t==='tap')o.at=0;if(t==='seq')o.v='';if(t==='pick'){o.w=pick(YP);o.v=rint(3)}return o})}
    for(const p of G.all)this.give(G,p);G.dirty=1},
  give(G,p){const used=Object.values(G.task).filter(Boolean).map(t=>t.o+t.i),pool=[];for(const q of on1(G))G.pan[q].forEach((o,i)=>{if(!used.includes(q+i)&&!o.br)pool.push([q,i])});const oth=pool.filter(x=>x[0]!==p),l=oth.length&&Math.random()<.85?oth:pool;if(!l.length){G.task[p]=null;return}
    const[o,i]=pick(l),x=G.pan[o][i];let v=1,tx;if(x.t==='btn')tx=`「${x.n}」を${pick(YB)}！`;else if(x.t==='tap'){v=pick([3,4,5,6]);x.v=0;tx=`「${x.n}」を${v}回たたけ！`}else if(x.t==='seq'){v=[0,0,0].map(()=>rint(3)).join('');x.v='';tx=`「${x.n}」を${[...v].map(q=>YC[q][0]).join('→')}の順に押せ！`}else if(x.t==='sl'){do v=rint(10);while(Math.abs(v-x.v)<2);tx=`「${x.n}」を${v}まで動かせ！`}else if(x.t==='sw'){v=1-x.v;tx=`「${x.n}」を${v?'入れろ':'切れ'}！`}else if(x.t==='dial'){do v=rint(x.m+1);while(v===x.v);tx=`「${x.n}」を${v}にしろ！`}else{do v=rint(3);while(v===x.v);tx=`「${x.n}」を「${x.w[v]}」にしろ！`}
    const m=this.lim(G);G.task[p]={o,i,v,tx,l:m,m}},
  lim:G=>G.c.sec*Math.pow(.9,G.st-1)*(G.all.length>5?1.1:1),
  act(G,p,a){if(G.count>0||G.rest>0||!G.pan[p])return false;
    if(a.k==='br'){if(G.hz?.k==='brace'){G.hz.p[p]=1;return 2}if(G.hz?.k==='met'){G.hz.cn++;coS(G,p,'met');return 2}return false}
    if(a.k==='w'){if(G.fog[p]>0){G.fog[p]--;return 2}return false}
    const x=G.pan[p][a.i];if(!x)return false;
    if(a.k==='fx'){if(x.br>0){x.br--;return 2}return false}
    if(a.k!=='c'||x.br||G.fog[p]>0)return false;const v=+a.v;if(!(v>=0&&v<=(x.m!=null?x.m:x.t==='pick'||x.t==='seq'?2:1)))return false;if(x.t==='tap'){x.v=G.t-x.at>2.2?1:x.v+1;x.at=G.t}else if(x.t==='seq')x.v=(x.v+v).slice(-3);else if(x.t!=='btn')x.v=v;
    for(const q of G.all){const t=G.task[q];if(t&&t.o===p&&t.i===a.i&&(x.t==='btn'||t.v===x.v)){G.got++;G.ok++;coS(G,p,'by');if(q!==p)coS(G,q,'ask');if(t.l>t.m*.6)coS(G,p,'fast');if(x.t==='tap')x.v=0;G.hp=Math.min(100,G.hp+3);coEv(G,{k:'ok',p:q,by:p,i:a.i});G.task[q]=null;this.give(G,q);break}}
    if(G.got>=G.need){if(G.st>=G.c.st)coEnd(G,true,`${G.c.st}区間を飛びきった。指示の成功${G.ok}回、失敗${G.miss}回`);else{G.rest=3.5;G.hp=Math.min(100,G.hp+15);coEv(G,{k:'clear',st:G.st})}}return 2},
  hurt(G,n,k){G.hp-=n;G.miss++;coEv(G,{k});if(G.hp<=0){G.hp=0;coEnd(G,false,`${G.st}区間目で力つきた。指示の成功${G.ok}回、失敗${G.miss}回`)}},
  tick(G,dt){if(G.over)return;if(G.count>0){G.count-=dt;return}G.t+=dt;if(G.rest>0){G.rest-=dt;if(G.rest<=0)this.stage(G);return}
    for(const p of on1(G)){const t=G.task[p];if(!t){this.give(G,p);continue}if(G.off.includes(t.o)){this.give(G,p);continue}t.l-=dt;if(t.l<=0){this.give(G,p);this.hurt(G,G.c.dmg,'miss');if(G.over)return}if(G.gar[p]>0)G.gar[p]-=dt;if(G.flip[p]>0)G.flip[p]-=dt}
    if(G.hz){G.hz.l-=dt;if(G.hz.k==='met'?G.hz.cn>=G.hz.need:on1(G).every(p=>G.hz.p[p])){G.hz=null;coEv(G,{k:'safe'})}else if(G.hz.l<=0){G.hz=null;this.hurt(G,G.c.dmg*1.5,'crash')}}
    if(G.c.hz){G.hzT-=dt;if(G.hzT<=0&&!G.hz){G.hzT=frnd(11,18)-G.st;const l=on1(G),k=G.st<2?pick(['brace','met']):pick(['brace','met','fog','broke','gar','broke','flip'].filter(k=>k!==G.lastH));G.lastH=k;if(k==='brace')G.hz={k,l:5.5,m:5.5,p:{}};else if(k==='met')G.hz={k,l:7,m:7,p:{},cn:0,need:l.length===1?12:l.length*8};else if(k==='flip')G.flip[pick(l)]=9;else if(k==='fog')G.fog[pick(l)]=8;else if(k==='gar')G.gar[pick(l)]=14;else{const p=pick(l),x=pick(G.pan[p]);x.br=6}coEv(G,{k:'hz',h:k})}}},
  frame(G,p){const f=q=>{const t=G.task[q];return t?[t.tx,r2(t.l),r2(t.m)]:null};return{c:r2(G.count),t:r2(G.t),st:G.st,got:G.got,need:G.need,hp:Math.round(G.hp),rest:r2(Math.max(0,G.rest)),tk:p==='god'?null:f(p),tks:p==='god'?G.all.map(q=>[q,...(f(q)||['',0,1])]):null,ct:p==='god'?null:G.pan[p].map(x=>[x.v,x.br]),fog:G.fog[p]||0,gar:G.gar[p]>0?1:0,flip:G.flip[p]>0?1:0,hz:G.hz?[G.hz.k,r2(G.hz.l),G.hz.m,G.hz.p[p]?1:0,G.all.filter(q=>!G.hz.p[q]&&!G.off.includes(q)).length,G.hz.cn||0,G.hz.need||0]:null,ev:coEvs(G)}},
  rep(G,ok){return{star:ok?(G.miss<=G.c.st*.8?3:G.miss<=G.c.st*2?2:1):0,aw:coAw(G,[['一番の操縦士','by',n=>`装置を${n}回正しく動かした`],['名司令官','ask',n=>`自分の指示を${n}回通した`],['早押し王','fast',n=>`すばやい操作${n}回`],['いん石ハンター','met',n=>`いん石を${n}発うった`]]),m:ok?[Math.round(G.hp)*10-G.miss,`体力${Math.round(G.hp)}で到着`]:null}},
  view(G,p){return{g:'yell',all:G.all,phase:G.phase,st:G.st,pan:p==='god'?null:G.pan[p]?.map(x=>({n:x.n,t:x.t,m:x.m,w:x.w,v:x.v}))}}
};
function range2(n){return[...Array(n).keys()]}

/* ---------- 11. 真夜中の屋台 ---------- */
const YI={m:['めん','P'],n:['ねぎ','B'],k:['肉','BG'],d:['だいこん','BP'],e:['たまご','P'],g:['ごはん',''],t:['とうふ',''],s:['えび','G']};
const YR=[['かけめん','mn',1],['ラーメン','mnk',2],['おでん','de',1],['おでん盛り','det',2],['肉どん','gk',1],['ねぎたま丼','gne',2],['焼き肉皿','kn',1],['肉どうふ','kt',1],['まかない丼','gkt',2],['味玉めん','me',1],['えび丼','gs',1],['海鮮めん','mns',2],['鉄板焼き','kns',2],['えびどうふ','st',1]];
const YS={B:'まな板',P:'なべ',G:'鉄板',D:'皿',W:'流し',S:'受け渡し口',T:'ゴミ箱'};
const YMAP=[
 ['cmnBkBdec','P.......c','P.......g','s.......t','c..ccc..c','c..ccc..c','G.......W','G.......D','c.......c','TccSSSccc'],
 ['mnkcccPPc','c...c...P','d...c...G','e...c...G','c...c...c','t...c...D','g...c...W','B...c...c','s...c...T','ccccccSSc'],
 ['cmsncckcc','B.......d','B.......e','c.cc.cc.c','c.cc.cc.c','P.......g','P.......t','G.cc.cc.W','G.......D','cTcSSScPc'],
 ['cmsncdcec','k.......P','c.ccccc.P','B.....c.P','B.cc..c.c','c.c..cc.G','g.c.....G','t.ccccc.c','W.......D','cTcSSSccc'],
 ['cBcPPcGGc','c.......c','D.......W','c.......s','cc.ccc.cc','m.......n','k.......d','e.......g','B.......t','ccTcSSScc']];
const yFin=k=>YI[k]?k+YI[k][1].length:'', yNeed=it=>it&&it.length===2&&YI[it[0]]?YI[it[0]][1][+it[1]]||'':'';
GAMES.yatai={...coCommon,W:9,H:10,
  init(solo,duo,c){const G=coNew('yatai',solo,duo,c),n=G.all.length,mi=c.map==='rand'?pick(n>1?[0,1,2,3,4]:[0,2,3,4]):+c.map===1&&n<2?0:+c.map;Object.assign(G,{map:YMAP[mi].join(''),mi,it:{},pr:{},time:c.time,pay:0,sold:0,lost:0,combo:0,clean:c.dish,sink:0,back:[],ord:[],oid:0,oT:0,chef:0,chT:c.turn,evT:26,dark:0,rain:0,cat:null,want:Math.round(this.goal(c,n,mi)/50)*50});
    const S=mi===1?[[2,2],[6,2],[2,6],[6,6],[2,4],[6,4],[2,8],[6,8]]:mi===2?[[1,1],[7,8],[4,1],[4,8],[1,5],[7,6],[4,5],[7,2]]:mi===3?[[1,1],[7,8],[7,1],[1,8],[4,1],[4,8]]:mi===4?[[2,2],[6,6],[6,2],[2,6],[4,2],[4,6]]:[[2,2],[6,7],[6,2],[2,7],[4,2],[4,7],[1,4],[7,4]];G.P={};G.all.forEach((p,i)=>G.P[p]={x:S[i][0]+.5,y:S[i][1]+.5,h:null,b:0,f:1});return G},
  goal:(c,n,mi)=>[0,400,850,1250,1650,2050,2450][Math.min(6,n)]*(c.time/180)*({easy:.65,mid:1,hard:1.35})[c.goal]*(mi===1?.5:1),
  cell:(G,i)=>G.map[i],near(G,p,i){const o=G.P[p],x=i%9+.5,y=((i/9)|0)+.5;return Math.hypot(o.x-x,o.y-y)<1.95},
  newOrd(G){const lv=G.time<G.c.time*.7?2:G.time<G.c.time*.88?1.5:1,l=YR.filter(r=>r[2]<=lv),r=pick(l),m=G.c.wait*(r[2]>1?1.25:1);G.ord.push({id:++G.oid,r:YR.indexOf(r),l:m,m});coEv(G,{k:'order'})},
  act(G,p,a){const o=G.P[p];if(!o||G.over)return false;
    if(a.k==='pos'){if(Number.isFinite(a.x)&&Number.isFinite(a.y)){o.x=cl(a.x,0,9);o.y=cl(a.y,0,10);o.f=a.f;if(a.b!=null){o.b=a.b;o.bc=a.c}}return 2}
    if(G.count>0)return false;
    if(a.k==='b'){o.b=a.on?1:0;o.bc=a.c;return 2}
    if(a.k!=='a')return false;const i=a.c|0,c=G.map[i];if(!c||c==='.'||!this.near(G,p,i))return false;const it=G.it[i]||null,h=o.h,pl=x=>x&&x[0]==='=';
    const add=(plate,x)=>x&&x.length===2&&YI[x[0]]&&x===yFin(x[0])&&!plate.includes(x[0])&&plate.length<5?'='+[...plate.slice(1),x[0]].sort().join(''):null;
    if(c==='T'){if(!h)return false;coS(G,p,'tr');o.h=pl(h)?'=':null;coEv(G,{k:'trash',i});return 2}
    if(c==='D'){if(!h&&G.clean>0){G.clean--;o.h='=';return 2}if(h==='='){G.clean++;o.h=null;return 2}const q=h&&G.clean>0&&add('=',h);if(q){G.clean--;o.h=q;return 2}return false}
    if(c==='S'){if(!pl(h)||h==='=')return false;const key=h.slice(1),l=G.ord.filter(q=>[...YR[q.r][1]].sort().join('')===key).sort((x,y)=>x.l-y.l)[0];if(!l){coEv(G,{k:'wrong',i});return 2}
      G.ord=G.ord.filter(q=>q!==l);const pr=YR[l.r][1].length*50,tip=Math.round(pr*.5*(l.l/l.m)/10)*10;G.combo++;const gain=pr+tip+Math.min(4,G.combo-1)*10;G.pay+=gain;G.sold++;coS(G,p,'sv');G.best=Math.max(G.best||0,G.combo);o.h=null;G.back.push(5);coEv(G,{k:'sold',i,n:gain,c:G.combo});return 2}
    if(YI[c]){if(!h){o.h=c+'0';return 2}if(pl(h)){const q=add(h,c+'0');if(q){o.h=q;return 2}}if(h===c+'0'){o.h=null;return 2}return false}
    if(c==='W')return false;
    if(!h){if(!it)return false;o.h=it;delete G.it[i];delete G.pr[i];return 2}
    if(!it){if((c==='P'||c==='G')&&yNeed(h)!==c)return coEv(G,{k:'no',i,p}),2;G.it[i]=h;o.h=null;G.pr[i]=0;return 2}
    if(pl(h)){const q=add(h,it);if(q){o.h=q;delete G.it[i];delete G.pr[i];return 2}if(pl(it)&&h==='='&&0)return false}
    if(pl(it)){const q=add(it,h);if(q){G.it[i]=q;o.h=null;return 2}}
    if(c!=='P'&&c!=='G'){G.it[i]=h;o.h=it;G.pr[i]=0;return 2}return false},
  tick(G,dt){if(G.over)return;if(G.count>0){G.count-=dt;return}G.t+=dt;if(G.time>30&&G.time-dt<=30)coEv(G,{k:'last'});G.time-=dt;const n=on1(G).length;
    // まっぷたつの屋台で片側がだれもいなくなったら、真ん中に通り道を開ける
    if(G.mi===1&&G.map[40]!=='.'){const l=on1(G).map(p=>G.P[p].x<4.5);if(l.every(v=>v)||!l.some(v=>v)){G.map=G.map.slice(0,40)+'.'+G.map.slice(41);delete G.it[40];delete G.pr[40];G.dirty=1;coEv(G,{k:'open'})}}
    // 焼く・煮る
    for(const k in G.it){const i=+k,c=G.map[i],x=G.it[i];if((c==='P'||c==='G')){if(yNeed(x)===c){G.pr[i]+=dt/G.c.cook;if(G.pr[i]>=1){G.it[i]=x[0]+(+x[1]+1);G.pr[i]=0;coEv(G,{k:'ding',i})}}else if(x!=='xx'&&G.c.burn){G.pr[i]+=dt/G.c.burn;if(G.pr[i]>=1){G.it[i]='xx';G.pr[i]=0;coEv(G,{k:'burnt',i})}}}}
    // 切る・洗う
    for(const p of on1(G)){const o=G.P[p],i=o.bc;if(!o.b||i==null||!this.near(G,p,i))continue;const c=G.map[i],x=G.it[i];if(c==='B'&&yNeed(x)==='B'){G.pr[i]=(G.pr[i]||0)+dt/1.9;if(G.pr[i]>=1){G.it[i]=x[0]+(+x[1]+1);G.pr[i]=0;coS(G,p,'cu');coEv(G,{k:'cut',i})}}if(c==='W'&&G.sink>0){G.pr[i]=(G.pr[i]||0)+dt/2;if(G.pr[i]>=1){G.pr[i]=0;G.sink--;G.clean++;coS(G,p,'wa');coEv(G,{k:'wash',i})}}}
    G.back=G.back.map(t=>t-dt).filter(t=>t>0||(G.sink++,0));
    // 注文
    for(const o of [...G.ord]){o.l-=dt;if(o.l<=0){G.ord=G.ord.filter(q=>q!==o);G.lost++;G.combo=0;G.pay=Math.max(0,G.pay-30);coEv(G,{k:'left'})}}
    G.oT-=dt;const mx=Math.min(5,1+n);if(G.ord.length<mx&&(G.oT<=0||!G.ord.length)){this.newOrd(G);G.oT=[0,26,17,12.5,10,8.5,7.5][Math.min(6,n)]}
    if(G.c.who==='one'&&n>1){G.chT-=dt;if(G.chT<=0){G.chT=G.c.turn;do G.chef=(G.chef+1)%G.all.length;while(G.off.includes(G.all[G.chef]));coEv(G,{k:'chef',p:G.all[G.chef]})}else if(G.off.includes(G.all[G.chef]))G.chT=0}
    // ハプニング
    G.dark=Math.max(0,G.dark-dt);G.rain=Math.max(0,G.rain-dt);
    if(G.cat){const q=G.cat,tx=q.tx,ty=q.ty,L=Math.hypot(tx-q.x,ty-q.y),v=q.run?4.2:1.9;if(!q.run&&on1(G).some(p=>Math.hypot(G.P[p].x-q.x,G.P[p].y-q.y)<1.1)){q.run=1;q.tx=-1.5;q.ty=q.y;coS(G,on1(G).find(p=>Math.hypot(G.P[p].x-q.x,G.P[p].y-q.y)<1.1),'cat');coEv(G,{k:'shoo'})}else if(L<.15){if(!q.run&&G.it[q.i]){q.h=G.it[q.i];delete G.it[q.i];delete G.pr[q.i];coEv(G,{k:'steal'});q.run=1;q.tx=10.5;q.ty=q.y}else if(!q.run){q.run=1;q.tx=10.5;q.ty=q.y}else G.cat=null}else{q.x+=(tx-q.x)/L*Math.min(L,v*dt);q.y+=(ty-q.y)/L*Math.min(L,v*dt)}}
    if(G.c.hz){G.evT-=dt;if(G.evT<=0&&G.time>12){G.evT=frnd(22,32);const its=Object.keys(G.it).filter(i=>'cB'.includes(G.map[i]));const k=pick(['dark','rain','rush',...(its.length&&!G.cat?['cat','cat']:[]),...(G.time<G.c.time*.6?['move']:[])]);
      if(k==='dark')G.dark=9;if(k==='rain')G.rain=11;if(k==='rush'){this.newOrd(G);this.newOrd(G)}if(k==='cat'){const i=+pick(its),y=((i/9)|0)+.5;G.cat={x:i%9<4?10:-1,y,tx:i%9+.5+(i%9<4?.6:-.6),ty:y,i,run:0,h:null}}
      if(k==='move'){const L=[...G.map].map((c,i)=>YI[c]?i:-1).filter(i=>i>=0),a=[...G.map],s=shuf(L.map(i=>a[i]));L.forEach((i,j)=>a[i]=s[j]);G.map=a.join('');G.dirty=1}coEv(G,{k:'hz',h:k})}}
    if(G.time<=0){G.time=0;const ok=G.pay>=G.want;coEnd(G,ok,`売り上げ${G.pay}円（目標${G.want}円）。${G.sold}皿売って、${G.lost}組のお客さんが帰った`)}},
  frame(G,p){const see=p==='god'||G.c.who!=='one'||G.all.length===1||G.all[G.chef]===p;return{c:r2(G.count),t:r2(G.t),tm:r2(G.time),pay:G.pay,cl:G.clean,sk:G.sink,it:G.it,pr:Object.fromEntries(Object.entries(G.pr).filter(e=>e[1]>0).map(([k,v])=>[k,r2(v)])),ord:see?G.ord.map(o=>[o.id,o.r,r2(o.l/o.m)]):null,no:G.ord.length,cu:G.ord.map(o=>[o.id,Math.round(o.l/o.m*10)/10]),cb:G.combo,chef:G.c.who==='one'&&G.all.length>1?G.all[G.chef]:null,ch:r2(G.chT),dk:G.dark>0?1:0,rn:G.rain>0?1:0,cat:G.cat?[r2(G.cat.x),r2(G.cat.y),G.cat.h,G.cat.tx>G.cat.x?1:-1]:null,pl:G.all.filter(q=>!G.off.includes(q)).map(q=>{const o=G.P[q];return[q,r2(o.x),r2(o.y),o.h,o.b,o.f]}),ev:coEvs(G)}},
  rep(G,ok){const k=G.pay/G.want;return{star:k>=1.5?3:k>=1.2?2:k>=1?1:0,aw:coAw(G,[['看板店員','sv',n=>`${n}皿とどけた`],['包丁の達人','cu',n=>`${n}回切った`],['皿洗い王','wa',n=>`${n}枚洗った`],['猫よけ','cat',n=>`猫を${n}回追い払った`],['もったいない','tr',n=>`${n}回捨てた`]]),m:G.pay>0?[G.pay,`${G.pay}円`]:null}},
  view(G,p){return{g:'yatai',all:G.all,phase:G.phase,map:G.map,want:G.want,P:Object.fromEntries(G.all.map(q=>[q,{x:G.P[q].x,y:G.P[q].y}])),pay:G.pay}}
};
// 屋台の中を歩く（部屋主も参加者も同じ計算）
function yWalk(map,o,vx,vy,dt){const R=.3,hit=(x,y)=>{for(const[a,b]of[[-R,-R],[R,-R],[-R,R],[R,R]]){const X=Math.floor(x+a),Y=Math.floor(y+b);if(X<0||Y<0||X>8||Y>9||map[Y*9+X]!=='.')return true}return false};
  const nx=o.x+vx*dt,ny=o.y+vy*dt;if(!hit(nx,o.y))o.x=nx;else if(!vy){const c=Math.floor(o.y)+.5,d=c-o.y;if(Math.abs(d)>.02&&!hit(nx,c))o.y+=Math.sign(d)*Math.min(Math.abs(d),Math.abs(vx)*dt)}
  if(!hit(o.x,ny))o.y=ny;else if(!vx){const c=Math.floor(o.x)+.5,d=c-o.x;if(Math.abs(d)>.02&&!hit(c,ny))o.x+=Math.sign(d)*Math.min(Math.abs(d),Math.abs(vy)*dt)}}
// 向いている先の台
function yAim(map,o){let b=null,bs=9;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=Math.floor(o.x)+dx,Y=Math.floor(o.y)+dy;if(X<0||Y<0||X>8||Y>9||map[Y*9+X]==='.')continue;const ex=X+.5-o.x,ey=Y+.5-o.y,L=Math.hypot(ex,ey);if(L>1.45)continue;const s=L-1.1*((ex*o.fx+ey*o.fy)/L);if(s<bs){bs=s;b=Y*9+X}}return b}

/* ---------- 12. ボロ船クルー ---------- */
const SH={R:3.3,HULL:4.1,ENG:.85,ARC:1.25};
const SSEAT=[{k:'gun',n:'大砲（右）',a:0},{k:'pilot',n:'操縦',a:Math.PI/4},{k:'gun',n:'大砲（下）',a:Math.PI/2},{k:'shield',n:'盾',a:Math.PI*3/4},{k:'gun',n:'大砲（左）',a:Math.PI},{k:'radar',n:'見張り',a:-Math.PI*3/4},{k:'gun',n:'大砲（上）',a:-Math.PI/2}].map(s=>({...s,x:Math.cos(s.a)*2.55,y:Math.sin(s.a)*2.55}));
const SE={bat:{hp:1,r:.55,v:2.5},gun:{hp:2,r:.65,v:2},rock:{hp:3,r:.95,v:1.3},blob:{hp:4,r:.95,v:1.25},mine:{hp:1,r:.6,v:.75},ram:{hp:26,r:1.9,v:2},boss:{hp:26,r:2.1,v:1.7}};
const isB=k=>k==='boss'||k==='ram',SUP=['','3方向','連射','大玉'];
GAMES.ship={...coCommon,
  init(solo,duo,c){const G=coNew('ship',solo,duo,c),n=G.all.length;Object.assign(G,{x:0,y:0,vx:0,vy:0,hp:c.hp,sh:-Math.PI/2,star:[],got:0,pla:[],en:[],bl:[],eb:[],hole:[],nid:0,sp:6,leak:0,inv:0,boss:0,seat:SSEAT.map(()=>null),cd:SSEAT.map(()=>0),aim:SSEAT.map(s=>s.a),up:SSEAT.map(()=>0),gem:[],kill:0});
    let a=frnd(0,6.3),x=0,y=0;for(let i=0;i<c.star;i++){a+=frnd(-1.3,1.3);const d=frnd(25,33);x+=Math.cos(a)*d;y+=Math.sin(a)*d;G.star.push({x,y})}
    for(let i=0;i<c.star*5;i++){const s=pick([{x:0,y:0},...G.star]),b=frnd(0,6.3),d=frnd(9,17),p={x:s.x+Math.cos(b)*d,y:s.y+Math.sin(b)*d,r:frnd(1.6,3.2),k:rint(4)};if(Math.hypot(p.x,p.y)>9+p.r&&G.star.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>5.5+p.r)&&G.pla.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>q.r+p.r+9))G.pla.push(p)}
    G.P={};G.all.forEach((p,i)=>{const b=i/n*6.283;G.P[p]={x:Math.cos(b)*1.6,y:Math.sin(b)*1.6,ax:0,ay:0,s:null,r:0}});return G},
  seatNear(G,o){let b=null,d=1.05;SSEAT.forEach((s,i)=>{const L=Math.hypot(s.x-o.x,s.y-o.y);if(L<d&&!G.seat[i]){d=L;b=i}});return b},
  act(G,p,a){const o=G.P[p];if(!o||G.over)return false;
    if(a.k==='pos'){if(a.r!=null)o.r=a.r?1:0;if(o.s!=null){o.ax=cl(+a.ax||0,-1,1);o.ay=cl(+a.ay||0,-1,1)}else if(Number.isFinite(a.x)&&Number.isFinite(a.y)&&Math.hypot(a.x,a.y)<SH.R+.2){o.x=a.x;o.y=a.y}return 2}
    if(a.k==='a'){if(o.s!=null){G.seat[o.s]=null;o.s=null;o.ax=o.ay=0;return 2}const i=a.s!=null&&SSEAT[a.s]&&!G.seat[a.s]&&Math.hypot(SSEAT[a.s].x-o.x,SSEAT[a.s].y-o.y)<1.8?a.s:this.seatNear(G,o);if(i==null)return false;G.seat[i]=p;o.s=i;o.x=SSEAT[i].x;o.y=SSEAT[i].y;o.r=0;return 2}
    if(a.k==='r'){o.r=a.on?1:0;return 2}return false},
  dmg(G,n,k){if(G.inv>0)return;G.hp-=n;G.inv=.7;coEv(G,{k:'hit',h:k});(G.why=G.why||{})[k]=(G.why[k]||0)+n;if(G.hole.length<4&&Math.random()<.75){const a=frnd(0,6.3),d=frnd(1.3,2.1);G.hole.push({x:r2(Math.cos(a)*d),y:r2(Math.sin(a)*d),p:0})}if(G.hp<=0){G.hp=0;coEnd(G,false,`星を${G.got}個集めたところで、船がこわれた。倒した敵は${G.kill}体`)}},
  spawn(G,k,d=13.5){const v=Math.hypot(G.vx,G.vy),a=v>1&&Math.random()<.5?Math.atan2(G.vy,G.vx)+frnd(-1,1):frnd(0,6.3),e=SE[k];const n=G.all.length;G.en.push({id:++G.nid,k,x:G.x+Math.cos(a)*d,y:G.y+Math.sin(a)*d,hp:isB(k)?Math.round((8+n*7)*G.c.lv):e.hp,m:isB(k)?Math.round((8+n*7)*G.c.lv):e.hp,cd:frnd(1.5,3),a:frnd(0,6.3),st:0,d:k==='rock'?Math.atan2(-Math.sin(a),-Math.cos(a))+frnd(-.4,.4):0})},
  tick(G,dt){if(G.over)return;if(G.count>0){G.count-=dt;return}G.t+=dt;G.inv=Math.max(0,G.inv-dt);const n=on1(G).length;
    for(const p of G.off)if(G.P[p].s!=null){G.seat[G.P[p].s]=null;G.P[p].s=null}
    // 席
    let tx=0,ty=0;G.seat.forEach((p,i)=>{G.cd[i]=Math.max(0,G.cd[i]-dt);if(!p)return;const o=G.P[p],s=SSEAT[i],L=Math.hypot(o.ax,o.ay);if(L<.25)return;const a=Math.atan2(o.ay,o.ax);
      if(s.k==='pilot'){coS(G,p,'pi',dt);tx=o.ax/Math.max(1,L);ty=o.ay/Math.max(1,L)}
      if(s.k==='shield')G.sh+=cl(adiff(a,G.sh),-5*dt,5*dt);
      if(s.k==='gun'){const w=cl(adiff(a,s.a),-SH.ARC,SH.ARC),t=s.a+w;G.aim[i]+=cl(adiff(t,G.aim[i]),-7*dt,7*dt);if(Math.abs(adiff(a,s.a))<SH.ARC+.5&&G.cd[i]<=0){const u=G.up[i];G.cd[i]=[.27,.34,.14,.42][u];for(const z of u===1?[-.24,0,.24]:[0]){const b=G.aim[i]+z;G.bl.push({p,x:G.x+Math.cos(s.a)*3.9+Math.cos(b)*.5,y:G.y+Math.sin(s.a)*3.9+Math.sin(b)*.5,vx:Math.cos(b)*13,vy:Math.sin(b)*13,l:.95,...(u===3?{big:1,hit:[]}:{})})}}}});
    const ac=3.1;G.vx+=tx*ac*dt;G.vy+=ty*ac*dt;const f=Math.exp(-dt*(tx||ty?.78:1.1));G.vx*=f;G.vy*=f;G.x+=G.vx*dt;G.y+=G.vy*dt;
    for(const q of G.pla){const dx=G.x-q.x,dy=G.y-q.y,L=Math.hypot(dx,dy),m=q.r+SH.HULL;if(L<m){const v=(G.vx*dx+G.vy*dy)/L;G.x=q.x+dx/L*m;G.y=q.y+dy/L*m;if(v<0){G.vx-=1.6*v*dx/L;G.vy-=1.6*v*dy/L;if(v<-1.2)this.dmg(G,1,'pla')}}}
    // 星
    for(const s of G.star)if(!s.g&&Math.hypot(s.x-G.x,s.y-G.y)<SH.HULL+.6){s.g=1;G.got++;coEv(G,{k:'star'});G.hp=Math.min(G.c.hp,G.hp+1);if(G.got>=G.star.length){if(G.c.boss){G.boss=1;G.bk=pick(['boss','ram']);this.spawn(G,G.bk,12);coEv(G,{k:'boss'})}else return coEnd(G,true,this.fin(G))}}
    // 敵
    G.sp-=dt;const lim=2+n+Math.floor(G.got/2);if(G.sp<=0&&G.en.filter(e=>e.k!=='rock').length<lim){G.sp=([0,11,7.5,4.8,3.6,3,2.5][Math.min(6,n)])/G.c.lv*(G.boss?1.7:1)*frnd(.7,1.3);this.spawn(G,pick(['bat','bat','rock',...(G.got?['gun','bat']:[]),...(G.got>1?['blob','mine']:[]),...(G.got>2?['gun','blob']:[])]))}
    // 強化の石
    for(const q of G.gem){q.l-=dt;const dx=G.x-q.x,dy=G.y-q.y,L=Math.hypot(dx,dy)||1;if(L<SH.HULL+3){q.x+=dx/L*5*dt;q.y+=dy/L*5*dt}if(L<SH.HULL+.5){q.l=0;const g=[0,2,4,6],f=g.filter(i=>!G.up[i]),i=pick(f.length?f:g),u=pick([1,2,3].filter(x=>x!==G.up[i]));G.up[i]=u;coEv(G,{k:'up',i,u})}}G.gem=G.gem.filter(q=>q.l>0);
    const shd=(x,y)=>G.seat[3]!=null&&Math.abs(adiff(Math.atan2(y-G.y,x-G.x),G.sh))<.95;
    for(const e of G.en){const dx=G.x-e.x,dy=G.y-e.y,L=Math.hypot(dx,dy)||1,E=SE[e.k];if(e.k==='bat'){e.x+=dx/L*E.v*dt+Math.cos(G.t*3+e.a)*.7*dt;e.y+=dy/L*E.v*dt+Math.sin(G.t*3+e.a)*.7*dt}
      else if(e.k==='blob'||e.k==='mine'){e.x+=dx/L*E.v*dt;e.y+=dy/L*E.v*dt}
      else if(e.k==='ram'){e.cd-=dt; // まわりを回る→止まってねらう→突進→（盾に当たると目を回す）
        if(e.st===0){const w=9.5,s=L>w+.5?1:L<w-.5?-1:0;e.x+=(dx/L*s*3-dy/L*2)*dt+G.vx*dt*.8;e.y+=(dy/L*s*3+dx/L*2)*dt+G.vy*dt*.8;if(e.cd<=0){e.st=1;e.cd=1.3;coEv(G,{k:'aim'})}}
        else if(e.st===1){e.x+=G.vx*dt;e.y+=G.vy*dt;e.d=Math.atan2(dy,dx);if(e.cd<=0){e.st=2;e.cd=1.7;coEv(G,{k:'dash'})}}
        else if(e.st===2){e.x+=Math.cos(e.d)*12*dt;e.y+=Math.sin(e.d)*12*dt;if(L<SH.HULL+E.r){if(shd(e.x,e.y)){e.st=3;e.cd=2.6;e.hp-=3;coS(G,G.seat[3],'bk',3);coEv(G,{k:'stun',x:r2(e.x-G.x),y:r2(e.y-G.y)})}else{this.dmg(G,2,'ram');if(G.over)return;e.st=0;e.cd=2.5}e.x-=dx/L*1.2;e.y-=dy/L*1.2}else if(e.cd<=0){e.st=0;e.cd=2.2/G.c.lv}}
        else{e.x+=G.vx*dt;e.y+=G.vy*dt;if(e.cd<=0){e.st=0;e.cd=2.4/G.c.lv}}if(e.hp<=0){G.kill++;return coEnd(G,true,this.fin(G))}}
      else if(e.k==='rock'){e.x+=Math.cos(e.d)*E.v*dt;e.y+=Math.sin(e.d)*E.v*dt;if(L>19)e.hp=-9}
      else{const w=e.k==='boss'?8.6:7.5,s=L>w+.5?1:L<w-.5?-1:0;e.x+=(dx/L*s*E.v-dy/L*.8)*dt+G.vx*dt*.75;e.y+=(dy/L*s*E.v+dx/L*.8)*dt+G.vy*dt*.75;e.cd-=dt;if(e.cd<=0&&L<11.5){const b=Math.atan2(dy,dx),q=(a,v)=>G.eb.push({id:++G.nid,x:e.x,y:e.y,vx:Math.cos(a)*v+G.vx*.6,vy:Math.sin(a)*v+G.vy*.6,l:4});if(e.k==='boss'){e.cd=3.3/G.c.lv;for(const k of G.all.length<4?[-.28,0,.28]:[-.5,-.25,0,.25,.5])q(b+k,3.9);if(Math.random()<.25)this.spawn(G,'bat',11)}else{e.cd=frnd(2.4,3.6);q(b,4.6)}}}
      if(L<SH.HULL+E.r&&!isB(e.k)){if(shd(e.x,e.y)){coS(G,G.seat[3],'bk');coEv(G,{k:'block',x:r2(e.x-G.x),y:r2(e.y-G.y)});if(e.k==='rock'){e.d=Math.atan2(-dy,-dx);e.x-=dx/L*.6;e.y-=dy/L*.6;e.hp-=1}else e.hp=-9}else{e.hp=-9;this.dmg(G,e.k==='mine'?2:1,e.k);if(G.over)return}}}
    for(const b of G.bl){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;for(const e of [...G.en])if(b.l>0&&e.hp>0&&!b.hit?.includes(e.id)&&Math.hypot(e.x-b.x,e.y-b.y)<SE[e.k].r+(b.big?.5:.25)){if(b.big)b.hit.push(e.id);else b.l=0;e.hp-=b.big?2:1;if(e.hp>0)coEv(G,{k:'dent',x:r2(b.x-G.x),y:r2(b.y-G.y)});if(e.hp<=0){G.kill++;coS(G,b.p,'ki');if(e.k==='blob')for(let z=0;z<3;z++)G.en.push({id:++G.nid,k:'bat',x:e.x+Math.cos(z*2.1)*.9,y:e.y+Math.sin(z*2.1)*.9,hp:1,m:1,cd:1,a:z*2,st:0,d:0});if(['gun','rock','blob'].includes(e.k)&&G.gem.length<2&&Math.random()<(G.up.some(u=>u)?.3:.6))G.gem.push({id:++G.nid,x:e.x,y:e.y,l:22});coEv(G,{k:'pop',x:r2(e.x-G.x),y:r2(e.y-G.y)});if(isB(e.k))return coEnd(G,true,this.fin(G))}}if(G.pla.some(q=>Math.hypot(q.x-b.x,q.y-b.y)<q.r))b.l=0}
    for(const b of G.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;const L=Math.hypot(b.x-G.x,b.y-G.y);if(L<SH.HULL+.55&&shd(b.x,b.y)){b.l=0;coS(G,G.seat[3],'bk');coEv(G,{k:'block',x:r2(b.x-G.x),y:r2(b.y-G.y)})}else if(L<SH.HULL){b.l=0;this.dmg(G,1,'shot');if(G.over)return}}
    G.bl=G.bl.filter(b=>b.l>0);G.eb=G.eb.filter(b=>b.l>0);G.en=G.en.filter(e=>e.hp>0);
    // 穴
    for(const h of G.hole){const k=on1(G).filter(p=>G.P[p].r&&G.P[p].s==null&&Math.hypot(G.P[p].x-h.x,G.P[p].y-h.y)<1.25).length;if(k){h.p+=dt/2.2*k;if(h.p>=1){for(const p of on1(G))if(G.P[p].r&&G.P[p].s==null&&Math.hypot(G.P[p].x-h.x,G.P[p].y-h.y)<1.25)coS(G,p,'fx');coEv(G,{k:'fix',x:h.x,y:h.y})}}}G.hole=G.hole.filter(h=>h.p<1);
    G.leak+=dt*G.hole.length;if(G.leak>13){G.leak=0;G.inv=0;this.dmg(G,1,'leak')}},
  fin:G=>`${mmss(G.t)}で脱出した。残りの体力${G.hp}、倒した敵は${G.kill}体`,
  frame(G,p){const o=G.P[p],rad=p==='god'||o&&o.s===5||G.all.length===1,q=e=>[e.id,r2(e.x-G.x),r2(e.y-G.y)];return{c:r2(G.count),t:r2(G.t),x:r2(G.x),y:r2(G.y),hp:G.hp,sh:r2(G.sh),got:G.got,seat:G.seat.map(s=>s?G.all.indexOf(s):-1),aim:G.aim.map(r2),en:G.en.filter(e=>Math.hypot(e.x-G.x,e.y-G.y)<15).map(e=>[...q(e),e.k,isB(e.k)?r2(e.hp/e.m):e.hp,e.st||0,r2(e.d||0)]),bl:G.bl.map(b=>[r2(b.x-G.x),r2(b.y-G.y),r2(b.vx),r2(b.vy),b.big?1:0]),up:G.up,gem:G.gem.map(q),eb:G.eb.map(b=>[...q(b),r2(b.vx),r2(b.vy)]),star:G.star.map((s,i)=>[i,s]).filter(([i,s])=>!s.g&&Math.hypot(s.x-G.x,s.y-G.y)<13).map(([i,s])=>q({id:i,...s})),hole:G.hole.map(h=>[h.x,h.y,r2(h.p)]),rd:rad?{s:G.star.filter(s=>!s.g).map(s=>[r2(s.x-G.x),r2(s.y-G.y)]),e:G.en.map(e=>[r2(e.x-G.x),r2(e.y-G.y),isB(e.k)?1:0])}:null,me:o?o.s:null,pl:G.all.filter(z=>!G.off.includes(z)).map(z=>[z,r2(G.P[z].x),r2(G.P[z].y),G.P[z].s,G.P[z].r]),ev:coEvs(G)}},
  rep(G,ok){const k=G.hp/G.c.hp;return{star:ok?(k>=.7?3:k>=.35?2:1):0,aw:coAw(G,[['撃墜王','ki',n=>`敵を${n}体倒した`],['鉄壁の盾','bk',n=>`${n}回ふせいだ`],['名パイロット','pi',n=>`${Math.round(n)}秒操縦した`],['修理屋','fx',n=>`穴を${n}個ふさいだ`]]),m:ok?[-Math.round(G.t),mmss(G.t)]:null}},
  view(G,p){return{g:'ship',all:G.all,phase:G.phase,pla:G.pla.map(q=>[r2(q.x),r2(q.y),r2(q.r),q.k]),ns:G.star.length,P:Object.fromEntries(G.all.map(q=>[q,{x:G.P[q].x,y:G.P[q].y}]))}}
};
function sWalk(o,vx,vy,dt){let x=o.x+vx*dt,y=o.y+vy*dt,L=Math.hypot(x,y);if(L>SH.R-.35){x*=(SH.R-.35)/L;y*=(SH.R-.35)/L;L=SH.R-.35}if(L<SH.ENG+.33){const k=(SH.ENG+.33)/(L||1);x=(x||.01)*k;y*=k}o.x=x;o.y=y}
