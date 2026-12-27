/* ===== 停電の館：仕事をする住人と、まぎれこんだ影 ===== */
const YW=50,YH=37;
// 部屋：[名前, x, y, 幅, 高さ, 床の色2つ]
const YRM=[['温室',2,2,10,8,'#5C9A62','#528C58'],['音楽室',15,2,9,8,'#9A5B7A','#8E5270'],['図書室',27,2,10,8,'#8A6440','#7E5A38'],['天文室',40,2,8,8,'#4A5FA5','#435697'],
 ['食堂',2,14,10,9,'#B0713F','#A46838'],['大広間',17,13,16,11,'#B9A98A','#AE9E7F'],['書斎',39,14,9,9,'#6E7F4E','#647446'],
 ['台所',2,27,10,8,'#8FA9B5','#839DA9'],['ワイン蔵',15,28,9,7,'#7A4A56','#6F424D'],['ボイラー室',27,28,10,7,'#77787F','#6C6D74'],['寝室',40,27,8,8,'#7C64A8','#725B9C']];
// 廊下：[x, y, 幅, 高さ, 向き]
const YCR=[[12,5,3,2],[24,5,3,2],[37,5,3,2],[6,10,2,4],[19,10,2,3],[30,10,2,3],[43,10,2,4],[12,17,5,2],[33,17,6,2],[6,23,2,4],[43,23,2,4],[12,30,3,2],[24,30,3,2],[37,30,3,2],[20,24,2,4],[30,24,2,4]];
// 家具：[x, y, 幅, 高さ, 種類]
const YFN=[[5,5,1,1,'plant'],[8,5,1,1,'plant'],[5,8,4,1,'bed1'],[18,5,3,2,'piano'],[29,4,1,4,'shelf'],[32,4,1,4,'shelf'],[35,4,1,2,'shelf'],[43,5,2,2,'scope'],[5,17,4,3,'table'],[23,17,4,3,'bell'],[18,14,1,1,'pot'],[31,14,1,1,'pot'],[18,22,1,1,'pot'],[31,22,1,1,'pot'],[42,17,3,2,'desk'],[5,30,4,2,'counter'],[17,30,1,3,'barrel'],[20,30,1,3,'barrel'],[31,30,2,3,'boiler'],[42,30,3,2,'bedd']];
const YM=(()=>{const m=new Uint8Array(YW*YH).fill(1),f=(x,y,w,h,v)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)m[b*YW+a]=v};for(const r of YRM)f(r[1],r[2],r[3],r[4],0);for(const r of YCR)f(...r,0);for(const r of YFN)f(r[0],r[1],r[2],r[3],2);return m})();
// 仕事：[名前, 部屋, x, y, やり方, 画面の種類]
const YJ=[['花に水をやる',0,3,3,'水がちょうどいい線に来るまで押しつづける','water'],['ピアノを直す',1,19.5,7.6,'鳴った順番に、同じ鍵盤をたたく','piano'],['本をならべる',2,34,8.5,'背の低い順に、左からならべる','books'],['望遠鏡を合わせる',3,44,7.6,'星が真ん中に来るように動かす','scope'],
 ['食器をならべる',4,7,20.6,'同じ絵の皿を2枚ずつ見つける','plates'],['柱時計のねじを巻く',5,32,18.5,'ねじを、右回りにぐるぐる回す','clock'],['金庫を閉める',6,46.5,15.5,'書いてある番号に合わせる','safe'],
 ['皿を洗う',7,3,28.5,'こすって、よごれを全部落とす','wash'],['ワインをさがす',8,22.6,33.5,'言われたラベルの瓶を選ぶ','wine'],['圧力を下げる',9,35.5,29.5,'針が緑に入ったときに押す。3回','press'],['ベッドを整える',10,43.5,32.7,'シーツの角を、ベッドの角まで引っぱる','bed'],
 ['ろうそくをともす',5,18.6,18.5,'ろうそくを全部ともす。ゆっくりすると消える','candle'],['かざり皿をみがく',4,10.6,15.4,'こすって、くもりを全部とる','polish'],['手紙を仕分ける',6,40.4,21.6,'色の合う箱に入れる','mail'],['荷物を運び入れる',8,16,33.7,'大きい順に押す','boxes']];
const YP2=[[1.0,0,'温室の隠し戸',2.6,8.4],[1,4,'食堂の隠し戸',2.6,21.6],[1,7,'台所の隠し戸',10.6,33.6],[2,2,'図書室の隠し戸',27.6,2.6],[2,3,'天文室の隠し戸',47.4,2.6],[2,6,'書斎の隠し戸',39.6,14.6],[3,1,'音楽室の隠し戸',15.6,2.6],[3,8,'ワイン蔵の隠し戸',23.4,28.6],[3,10,'寝室の隠し戸',47.4,34.4]]; // [組, 部屋, 名前, x, y]
const YBR=[35.5,33.6],YV=[[28,34],[4,2.6]],YBELL=[25,18.5]; // 配電盤、ボイラーの弁2つ、集合の鐘
const YLK=[43.5,14.9]; // 書斎の見取り図
// 住人の特別な役：[名前, できること]
const YEX={det:['探偵','自分が知らせた会議で、いつごろ明かりが消えたかと、影が逃げた部屋が分かる'],eng:['技師','影と同じ隠し通路を使える。一度使うと15秒待つ'],eye:['夜目','停電になっても、見える広さが変わらない']};
const yExN=(c,r)=>c.ex==='auto'?r>=9?3:r>=7?2:r>=5?1:0:c.ex?Math.min(3,Math.max(1,Math.floor(r/3))):0;
const YT={R:.34,V:3.9,GV:5.4,KILL:1.5,USE:1.45,REP:3.2};
const yRoom=(x,y)=>YRM.findIndex(r=>x>=r[1]&&x<r[1]+r[3]&&y>=r[2]&&y<r[2]+r[4]);
// 部屋の出入り口（廊下が部屋に接しているマス）
const YDR=(()=>{const o=YRM.map(()=>[]);for(const c of YCR)for(let y=c[1];y<c[1]+c[3];y++)for(let x=c[0];x<c[0]+c[2];x++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const r=yRoom(x+dx,y+dy);if(r>=0)o[r].push(y*YW+x)}return o})();
const yWall=(x,y,sh)=>{const i=Math.floor(y)*YW+Math.floor(x),v=YM[i];return v===undefined||v===1||!!(sh&&sh.includes(i))},ySolid=(x,y,sh)=>{const i=Math.floor(y)*YW+Math.floor(x);return YM[i]!==0||!!(sh&&sh.includes(i))};
const ySee=(a,b,sh)=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/.15);for(let i=1;i<n;i++)if(yWall(a.x+dx*i/n,a.y+dy*i/n,sh))return false;return true};
function yMove(o,vx,vy,dt,sh,ghost){const r=YT.R;if(ghost){o.x=cl(o.x+vx*dt,1,YW-1);o.y=cl(o.y+vy*dt,1,YH-1);return}
  const hit=(x,y)=>ySolid(x-r,y-r,sh)||ySolid(x+r,y-r,sh)||ySolid(x-r,y+r,sh)||ySolid(x+r,y+r,sh),n=Math.max(1,Math.ceil(Math.hypot(vx,vy)*dt/.12)),stuck=hit(o.x,o.y);
  for(let i=0;i<n;i++){const ax=vx*dt/n,ay=vy*dt/n,sp=Math.hypot(ax,ay);let mx=0,my=0;if(stuck&&!ySolid(o.x+ax,o.y+ay)||!hit(o.x+ax,o.y)){o.x+=ax;mx=1}if(stuck&&!ySolid(o.x,o.y+ay)||!hit(o.x,o.y+ay)){o.y+=ay;my=1}
    if(!mx&&Math.abs(ax)>Math.abs(ay)*1.5)for(const s of[1,-1])if(!hit(o.x+ax,o.y+s*.45)&&!hit(o.x,o.y+s*sp*.7)){o.y+=s*sp*.7;break}
    if(!my&&Math.abs(ay)>Math.abs(ax)*1.5)for(const s of[1,-1])if(!hit(o.x+s*.45,o.y+ay)&&!hit(o.x+s*sp*.7,o.y)){o.x+=s*sp*.7;break}}}
const YBF={};function yBfs(t){let k=t;if(YBF[k])return YBF[k];const d=new Int16Array(YM.length).fill(9999);d[t]=0;const q=[t];for(let i=0;i<q.length;i++)for(const e of[1,-1,YW,-YW]){const n=q[i]+e;if(YM[n]===0&&d[n]===9999){d[n]=d[q[i]]+1;q.push(n)}}return YBF[k]=d}
const yId=(x,y)=>{let i=Math.floor(y)*YW+Math.floor(x);if(YM[i]===0)return i;for(const e of[1,-1,YW,-YW,YW+1,YW-1,1-YW,-1-YW])if(YM[i+e]===0)return i+e;return i};
const yN=(c,n)=>c.sh?Math.min(c.sh,Math.max(1,Math.ceil(n/2)-1)):n<9?1:n<14?2:3;
GAMES.yakata={rt:true,rtq:true,waiting(){return[]},bot(){return null},
  init(solo,duo,c){const all=[solo,...duo],n=all.length,G={...coNew('yakata',solo,duo,c),phase:'walk',count:5,role:{},alive:{},P:{},body:[],jobs:{},done:0,need:0,sab:null,sabT:15,shut:null,meet:null,hist:[],gl:{},mt:{},round:1},s=shuf(all).slice(0,yN(c,n));
    for(const p of all){G.role[p]=s.includes(p)?'sh':'re';G.alive[p]=1;G.mt[p]=c.bell;G.jobs[p]=shuf(YJ.map((_,i)=>i)).slice(0,c.jobs).map(i=>({i,d:0}))}
    G.ex={};const xs=shuf(all.filter(p=>G.role[p]==='re')),xk=shuf(Object.keys(YEX));for(let i=0;i<yExN(c,xs.length);i++)G.ex[xs[i]]=xk[i];G.cn=0;G.need=(n-s.length)*c.jobs;this.seat(G);return G},
  seat(G){const l=G.all;l.forEach((p,i)=>{const a=i/l.length*Math.PI*2-Math.PI/2,o=G.P[p]=G.P[p]||{};Object.assign(o,{x:25+Math.cos(a)*4.6,y:18.5+Math.sin(a)*3.4,cd:Math.max(10,this.kcd(G)*.6),tgt:null,tp:(o.tp||0)+1,job:null,bk:null,bc:Math.max(8,o.bc||0),vc:0,tr:[]})})},
  sp:G=>YT.V*G.c.sp,kcd:G=>Math.round(G.c.cd*(G.all.length<6?1.4:1)), // 人数が少ないときは、影の間隔を長くする
  vis(G,p){const s=G.role[p]==='sh';return s?6.5*G.c.see:(G.sab?.k==='dark'&&G.ex[p]!=='eye'?2.1:5*G.c.see)},
  look:(G,q)=>G.P[q].bk&&G.alive[q]?G.P[q].bk.as:q, // ほかの人から見える姿
  sees(G,p,q){const a=G.P[p],b=G.P[q],d=Math.hypot(a.x-b.x,a.y-b.y);return d<=this.vis(G,p)+.3&&(d<.8||ySee(a,b,G.shut?.d))},
  n(G,r){return G.all.filter(p=>G.alive[p]&&G.role[p]===r).length},
  /* ---------- 操作 ---------- */
  act(G,p,a){const o=G.P[p];if(!o||G.over)return false;
    if(a.k==='pos'){if(G.phase==='walk'&&G.count<=0&&a.tp===o.tp&&Number.isFinite(a.x+a.y)&&(!G.alive[p]||!yWall(a.x,a.y))){o.x=cl(a.x,0,YW);o.y=cl(a.y,0,YH)}return false}
    if(G.phase==='meet')return this.actMeet(G,p,a);
    if(G.phase!=='walk'||G.count>0)return false;const al=G.alive[p],sh=G.role[p]==='sh',near=(x,y,r=YT.USE)=>Math.hypot(o.x-x,o.y-y)<r+.6;
    if(a.k==='job'){const j=G.jobs[p].find(j=>j.i===a.i&&!j.d);if(!j||sh||!near(YJ[j.i][2],YJ[j.i][3]))return false;j.d=1;G.done++;coS(G,p,'job');coEv(G,{k:'job',p});o.tr?.push({j:a.i});if(YJ[a.i][5]==='clock')coEv(G,{k:'chime'});if(YJ[a.i][5]==='candle')G.cn++;if(G.done>=G.need)this.fin(G,'re','住人が仕事をすべて終わらせ、館に明かりがもどった');return true}
    if(a.k==='fix'&&G.sab){const s=G.sab;if(s.k==='dark'&&near(...YBR)&&al){coS(G,p,'fix');G.sab=null;G.sabT=G.c.sab;coEv(G,{k:'fixed',w:'dark'});return true}return false}
    if(!al)return false;
    if(a.k==='vent'&&!sh&&G.ex[p]==='eng'){const v=YP2[a.v],f=YP2.find(q=>q[0]===v?.[0]&&q!==v&&near(q[3],q[4]));if(!v||!f||o.vc>0)return false;o.x=v[3];o.y=v[4];o.tp++;o.vc=15;coEv(G,{k:'vent',x:f[3],y:f[4],by:p});return true}
    if(a.k==='rep'){const b=G.body.find(b=>Math.hypot(b.x-o.x,b.y-o.y)<YT.REP&&ySee(o,b,G.shut?.d));if(!b)return false;coS(G,p,'rep');this.meet(G,p,b.p);return true}
    if(a.k==='bell'){if(!(G.mt[p]>0)||G.sab?.k==='boil'||!near(YBELL[0],YBELL[1],3.2))return false;G.mt[p]--;this.meet(G,p,null);return true}
    if(!sh)return false;
    if(a.k==='kill'){const q=a.v,t=G.P[q];if(!t||!G.alive[q]||G.role[q]==='sh'||o.cd>0||Math.hypot(t.x-o.x,t.y-o.y)>YT.KILL+.7||!ySee(o,t,G.shut?.d))return false;G.alive[q]=0;G.body.push({p:q,x:r2(t.x),y:r2(t.y),t:G.t,k:p,r:yRoom(t.x,t.y)});o.cd=this.kcd(G);o.x=t.x;o.y=t.y;o.tp++;coS(G,p,'kill');coEv(G,{k:'kill',x:t.x,y:t.y,p:q,by:p});
      for(const w of G.all)if(isBot(w)&&w!==p&&w!==q&&G.alive[w]&&G.role[w]==='re'&&this.sees(G,w,p))(G.gl[w]=G.gl[w]||{})[this.look(G,p)]=9;this.check(G);return true}
    if(a.k==='vent'){const v=YP2[a.v],f=YP2.find(q=>q[0]===v?.[0]&&q!==v&&near(q[3],q[4]));if(!v||!f)return false;o.x=v[3];o.y=v[4];o.tp++;coEv(G,{k:'vent',x:f[3],y:f[4],by:p});return 2}
    if(a.k==='bake'){if(!G.c.bake||o.bc>0||o.bk||!G.P[a.v]||a.v===p)return false;o.bk={as:a.v,l:14};o.bc=40;coEv(G,{k:'bake',x:r2(o.x),y:r2(o.y),by:p});return true}
    if(a.k==='sab'){if(G.sab||G.sabT>0)return false;if(a.w==='dark')G.sab={k:'dark'};else if(a.w==='boil')G.sab={k:'boil',l:G.c.boil,p:[0,0]};else if(a.w==='shut'&&YRM[a.v]&&!G.shut){G.shut={r:a.v,d:YDR[a.v],l:10}}else return false;G.sabT=a.w==='shut'?G.c.sab*.6:G.c.sab;coS(G,p,'sab');coEv(G,{k:'sab',w:a.w,r:a.v});return true}
    return false},
  /* ---------- 会議 ---------- */
  meet(G,by,b){G.phase='meet';const B=G.body.find(x=>x.p===b),tr=Object.fromEntries(G.all.map(p=>[p,(G.P[p].tr||[]).slice(-7)])),tip=B&&G.ex[by]==='det'?{s:Math.max(5,Math.round((G.t-B.t)/5)*5),r:B.to??null}:null;G.sab=null;G.shut=null;G.sabT=Math.max(G.sabT,12);G.meet={by,b,rm:B?B.r:null,tr,tip,st:'talk',l:G.c.talk,v:{},say:{},ok:{},res:null};G.fresh=G.body.map(x=>x.p);G.body0=G.body;G.body=[];this.seat(G);G.round++;coEv(G,{k:'meet',by,b});
    for(const p of G.all)if(isBot(p)&&G.alive[p]){const m=G.P[p].mem||{},l=Object.entries(m).filter(([q,x])=>G.alive[q]&&G.t-x.t<14).sort((x,y)=>y[1].t-x[1].t)[0],o=G.gl[p]=G.gl[p]||{};
      const w=Object.entries(o).filter(x=>G.alive[x[0]]&&x[1]>=6)[0];if(w&&G.role[p]==='re')G.meet.say[p]={k:'saw',q:w[0]};else if(l&&Math.random()<.75)G.meet.say[p]={k:'near',q:l[0],r:l[1].r};else{const j=tr[p].filter(x=>x.j!=null).at(-1);if(G.role[p]==='sh')G.meet.say[p]={k:'job',j:rint(YJ.length)};else if(j)G.meet.say[p]={k:'job',j:j.j}}
      const bd=G.body0.find(x=>x.p===b);if(bd)for(const q in m)if(G.alive[q]&&m[q].r===yRoom(bd.x,bd.y)&&G.t-m[q].t<12)o[q]=(o[q]||0)+1.2;G.P[p].mem={}}},
  actMeet(G,p,a){const M=G.meet;if(!G.alive[p])return false;if(a.k==='ok'&&M.st==='talk'){M.ok[p]=1;return true}if(a.k==='vote'&&M.st==='vote'&&M.v[p]==null&&(a.v==='skip'||G.alive[a.v])){M.v[p]=a.v;return true}return false},
  tickMeet(G,dt){const M=G.meet,L=G.all.filter(p=>G.alive[p]),off=G.off||[],hu=L.filter(p=>!isBot(p)&&!off.includes(p));M.l-=dt;
    if(M.st==='talk'){if(!hu.length)M.l=Math.min(M.l,6);if(hu.length&&hu.filter(p=>M.ok[p]).length>hu.length/2)M.l=0;if(M.l<=0){M.st='vote';M.l=G.c.vote;M.t0=G.t;G.dirty=1}return}
    if(M.st==='vote'){M.w=(M.w||0)+dt;for(const p of L)if(isBot(p)&&M.v[p]==null&&M.w>2+(+p.slice(3)*1.7)%8){M.v[p]=this.brainVote(G,p);G.dirty=1}
      if(M.l<=0||L.every(p=>M.v[p]!=null||off.includes(p))){const n={};for(const p of L)n[M.v[p]??'skip']=(n[M.v[p]??'skip']||0)+1;const m=Math.max(...Object.values(n)),t=Object.keys(n).filter(k=>n[k]===m),x=t.length===1&&t[0]!=='skip'?t[0]:null;for(const p of L)if(G.role[p]==='re'&&G.role[M.v[p]]==='sh')coS(G,p,'eye');
        M.st='res';M.l=8;M.res={x,n,tie:t.length>1};if(x){G.alive[x]=0}G.dirty=1}return}
    if(M.l<=0){G.phase='walk';G.meet=null;this.seat(G);G.count=3;for(const p of G.all)G.P[p].cd=Math.max(12,this.kcd(G)*.7);this.check(G);G.dirty=1}},
  brainVote(G,p){const o=G.gl[p]||{},c=G.all.filter(q=>q!==p&&G.alive[q]&&!(G.role[p]==='sh'&&G.role[q]==='sh')),said={};for(const w of Object.values(G.meet.say))if(w.k==='saw')said[w.q]=(said[w.q]||0)+4;for(const v of Object.values(G.meet.v))if(v!=='skip')said[v]=(said[v]||0)+.7;const s=c.map(q=>[q,(G.role[p]==='sh'?0:o[q]||0)+(said[q]||0)+Math.random()*1.3]).sort((a,b)=>b[1]-a[1])[0];return s&&s[1]>(G.meet.b?1.5:2.2)?s[0]:'skip'},
  check(G){if(G.over||G.phase==='meet')return;const s=this.n(G,'sh'),r=this.n(G,'re');if(!s)this.fin(G,'re','影をすべて館から追い出した');else if(s>=r)this.fin(G,'sh','影の数が、住人の数に追いついた')},
  fin(G,w,why){if(G.over)return;G.phase='over';G.over={win:'all',side:w,top:G.all.filter(p=>G.role[p]===w),why}},
  /* ---------- 進行 ---------- */
  tick(G,dt){if(G.over)return;if(G.phase==='meet')return this.tickMeet(G,dt);if(G.count>0){G.count-=dt;return}G.t+=dt;G.sabT=Math.max(0,G.sabT-dt);const off=G.off||[];
    if((G.trT=(G.trT||0)-dt)<=0){G.trT=.25;for(const p of G.all){const o=G.P[p],r=yRoom(o.x,o.y),l=o.tr=o.tr||[];if(r>=0&&l.filter(x=>x.r!=null).at(-1)?.r!==r){l.push({r});if(l.length>12)l.shift()}}for(const b of G.body)if(b.to==null&&b.k){const r=yRoom(G.P[b.k].x,G.P[b.k].y);if(r>=0&&r!==b.r)b.to=r}}
    if(!G.need)this.fin(G,'re','仕事がない');
    for(const p of G.all){const o=G.P[p];if(G.alive[p]&&G.role[p]==='sh')o.cd=Math.max(0,o.cd-dt);o.bc=Math.max(0,(o.bc||0)-dt);o.vc=Math.max(0,(o.vc||0)-dt);if(o.bk&&(o.bk.l-=dt)<=0){o.bk=null;coEv(G,{k:'bake',x:r2(o.x),y:r2(o.y),by:p})}if(isBot(p))this.brain(G,p,dt);else if(off.includes(p)){o.gone=(o.gone||0)+dt}else o.gone=0}
    if(G.shut&&(G.shut.l-=dt)<=0){G.shut=null;G.dirty=1}
    if(G.sab?.k==='boil'){const s=G.sab,L=G.all.filter(p=>G.alive[p]),need=L.length>2?2:1;s.l-=dt;s.p=YV.map(v=>L.some(p=>Math.hypot(G.P[p].x-v[0],G.P[p].y-v[1])<YT.USE)?1:0);s.need=need;if(s.p[0]+s.p[1]>=need){for(const p of L)if(YV.some(v=>Math.hypot(G.P[p].x-v[0],G.P[p].y-v[1])<YT.USE))coS(G,p,'fix');G.sab=null;G.sabT=G.c.sab;coEv(G,{k:'fixed',w:'boil'});G.dirty=1}else if(s.l<=0)this.fin(G,'sh','ボイラーの暴走を止められなかった')}
    // 通信が切れたままの人の仕事は、少しずつ自動で終わる
    for(const p of G.all)if(!isBot(p)&&G.P[p].gone>20&&G.role[p]==='re'){const j=G.jobs[p].find(j=>!j.d);if(j){j.d=1;G.done++;G.P[p].gone=8;if(G.done>=G.need)this.fin(G,'re','住人が仕事をすべて終わらせ、館に明かりがもどった')}}},
  /* ---------- CPU ---------- */
  brain(G,p,dt){const o=G.P[p],al=G.alive[p],sh=G.role[p]==='sh';o.think=(o.think??Math.random()*.3)-dt;if(o.wait>0){o.wait-=dt;if(o.wait<=0&&o.job!=null){const j=G.jobs[p].find(j=>j.i===o.job&&!j.d);if(j&&!sh){this.act(G,p,{k:'job',i:j.i})}else if(j)j.d=1;o.job=null;o.tgt=null}}
    if(o.think<=0){o.think=.25;const me=yId(o.x,o.y),L=G.all.filter(q=>q!==p&&G.alive[q]);
      if(al){o.mem=o.mem||{};const v=L.filter(q=>this.sees(G,p,q));for(const q of v)o.mem[this.look(G,q)]={t:G.t,r:yRoom(G.P[q].x,G.P[q].y)};delete o.mem[p];
        const b=G.body.find(b=>Math.hypot(b.x-o.x,b.y-o.y)<Math.min(YT.REP,this.vis(G,p))&&ySee(o,b,G.shut?.d));
        if(b&&(!sh||G.t-b.t>6&&Math.random()<.04)&&G.t-b.t>.8){this.act(G,p,{k:'rep'});return}
        if(sh){const pr=v.filter(q=>G.role[q]==='re'&&Math.hypot(G.P[q].x-o.x,G.P[q].y-o.y)<4.5);if(o.cd<=0&&pr.length===1&&v.filter(q=>G.role[q]==='re').length===1&&G.t>12){const t=G.P[pr[0]];if(Math.hypot(t.x-o.x,t.y-o.y)<YT.KILL){this.act(G,p,{k:'kill',v:pr[0]});o.wait=0;o.job=null;const vv=YP2.findIndex(q=>Math.hypot(q[3]-o.x,q[4]-o.y)<YT.USE);if(vv>=0){const t2=YP2.findIndex((q,i)=>i!==vv&&q[0]===YP2[vv][0]);this.act(G,p,{k:'vent',v:t2})}o.tgt=yId(...YJ[rint(YJ.length)].slice(2,4));return}o.wait=0;o.job=null;o.tgt=yId(t.x,t.y);o.hunt=1}
          else if(o.cd<=5&&!o.hunt&&(o.stT=(o.stT||0)-.25)<=0){o.stT=6;const c=Math.random()<.4?null:L.filter(q=>G.role[q]==='re').map(q=>[q,Math.hypot(G.P[q].x-o.x,G.P[q].y-o.y)+9*L.filter(w=>w!==q&&G.role[w]==='re'&&Math.hypot(G.P[w].x-G.P[q].x,G.P[w].y-G.P[q].y)<5).length]).sort((a,b)=>a[1]-b[1])[0];if(c){o.job=null;o.wait=0;o.tgt=yId(G.P[c[0]].x,G.P[c[0]].y)}}
          else if(o.hunt){o.hunt=0;o.tgt=null}
          if(G.c.bake&&!o.bk&&o.bc<=0&&o.cd<4&&!v.length&&Math.random()<.05)this.act(G,p,{k:'bake',v:pick(L)});
          if(!G.sab&&G.sabT<=0&&Math.random()<.02)this.act(G,p,{k:'sab',...pick([{w:'dark'},{w:'boil'},{w:'shut',v:rint(YRM.length)}])})}
        else if(G.sab){const near=[...G.all].filter(q=>G.alive[q]&&isBot(q)&&G.role[q]==='re').sort((a,b)=>G.P[a].k0-G.P[b].k0);if(G.sab.k==='dark'){const d=yBfs(yId(...YBR)),l=G.all.filter(q=>G.alive[q]&&isBot(q)&&G.role[q]==='re').sort((a,b)=>d[yId(G.P[a].x,G.P[a].y)]-d[yId(G.P[b].x,G.P[b].y)]);if(l[0]===p){o.tgt=yId(...YBR);o.job=null;o.wait=0;if(Math.hypot(o.x-YBR[0],o.y-YBR[1])<YT.USE){o.fx=(o.fx||0)+.25;if(o.fx>2.5){o.fx=0;o.tgt=null;this.act(G,p,{k:'fix'})}return}}}
          else{const l=G.all.filter(q=>G.alive[q]&&isBot(q)&&G.role[q]==='re'),k=YV.map(v=>{const d=yBfs(yId(...v));return[...l].sort((a,b)=>d[yId(G.P[a].x,G.P[a].y)]-d[yId(G.P[b].x,G.P[b].y)])}),a=k[0][0],b2=k[1].find(q=>q!==a),t=p===a?YV[0]:p===b2?YV[1]:null;if(t){o.job=null;o.wait=0;o.tgt=yId(...t);o.hold=1;if(Math.hypot(o.x-t[0],o.y-t[1])<.7)return}}}
        if(o.hold&&!G.sab){o.hold=0;o.tgt=null}}
      if(o.wait>0)return;
      if(o.tgt==null){const l=G.jobs[p].filter(j=>!j.d),d=yBfs(me);if(l.length&&(al||!sh)){const j=l.map(j=>[j,d[yId(YJ[j.i][2],YJ[j.i][3])]+Math.random()*14]).sort((a,b)=>a[1]-b[1])[0][0];o.job=j.i;o.tgt=yId(YJ[j.i][2],YJ[j.i][3])}else{if(sh&&!l.length)for(const j of G.jobs[p])j.d=0;o.job=null;o.tgt=yId(...YJ[rint(YJ.length)].slice(2,4))}}
      if(me===o.tgt){if(o.job!=null)o.wait=4.5+Math.random()*5;else if(!o.hold)o.tgt=null;o.nx=null;return}
      const d=yBfs(o.tgt);let nx=me,sd=G.shut?.d||[];for(const e of[1,-1,YW,-YW]){const n=me+e;if(d[n]<d[nx]&&!(al&&sd.includes(n)))nx=n}o.nx=nx}
    if(o.nx==null||o.wait>0)return;const tx=o.nx%YW+.5,ty=Math.floor(o.nx/YW)+.5,L=Math.hypot(tx-o.x,ty-o.y);if(L<.1){o.think=0;return}const v=Math.min(this.sp(G)*.92,L/dt);yMove(o,(tx-o.x)/L*v,(ty-o.y)/L*v,dt,al?G.shut?.d:null,false)},
  /* ---------- 送るもの ---------- */
  frame(G,p){const god=p==='god',al=G.alive[p],o=god?null:G.P[p],all=god||!al,sh=!god&&G.role[p]==='sh',walk=G.phase==='walk',L=G.all.filter(q=>q!==p&&(all||G.alive[q]&&walk&&this.sees(G,p,q)));
    return{t:r2(G.t),c:r2(G.count),ph:G.phase,x:o?r2(o.x):null,y:o?r2(o.y):null,tp:o?.tp,cd:sh?r2(o.cd):0,st:sh?r2(G.sabT):0,dn:G.done,v:god?0:r2(this.vis(G,p)),pl:walk||G.over?L.map(q=>[q,r2(G.P[q].x),r2(G.P[q].y),G.alive[q]?0:1,...(this.look(G,q)!==q?[this.look(G,q)]:[])]):[],cn:G.cn,...(sh&&al?{bc:r2(o.bc||0),bk:o.bk?[o.bk.as,r2(o.bk.l)]:null}:{}),...(!god&&G.ex[p]==='eng'?{vc:r2(o.vc||0)}:{}),...(walk&&!god&&Math.hypot(o.x-YLK[0],o.y-YLK[1])<2.4?{lk:YRM.map((_,i)=>G.all.filter(q=>G.alive[q]&&yRoom(G.P[q].x,G.P[q].y)===i).length)}:{}),
      bd:G.body.filter(b=>all||Math.hypot(b.x-o.x,b.y-o.y)<=this.vis(G,p)&&ySee(o,b,G.shut?.d)).map(b=>[b.p,b.x,b.y]),
      sb:G.sab?[G.sab.k,r2(G.sab.l||0),G.sab.p||[0,0],G.sab.need||0]:null,sh:G.shut?[G.shut.r,r2(G.shut.l)]:null,ml:G.meet?r2(G.meet.l):0,
      ev:coEvs(G).filter(e=>e.k==='kill'?all||e.by===p||e.p===p||Math.hypot(e.x-o.x,e.y-o.y)<this.vis(G,p)&&ySee(o,e):e.k==='vent'?all||e.by===p||Math.hypot(e.x-o.x,e.y-o.y)<this.vis(G,p)&&ySee(o,e):true)}},
  view(G,p){const god=p==='god',see=god||!G.alive[p]||!!G.over,M=G.meet;return{g:'yakata',all:G.all,phase:G.phase,round:G.round,alive:see?G.alive:G.phase==='walk'?G.known||Object.fromEntries(G.all.map(q=>[q,1])):this.pub(G),role:god?null:G.role[p],mates:god||G.role[p]!=='sh'?[]:G.all.filter(q=>q!==p&&G.role[q]==='sh'),roles:see?G.role:null,ex:god?null:G.ex[p]||null,exs:G.over?G.ex:null,bake:G.c.bake,jobs:god?[]:G.jobs[p],need:G.need,done:G.done,ns:G.all.filter(q=>G.role[q]==='sh').length,bell:god?0:G.mt[p],
      meet:M?{by:M.by,b:M.b,rm:M.rm,tr:god?[]:M.tr[p]||[],tip:p===M.by?M.tip:null,st:M.st,v:M.st==='res'?M.v:Object.fromEntries(Object.keys(M.v).map(k=>[k,k===p||see&&!G.alive[p]?M.v[k]:1])),ok:M.ok,say:M.say,fresh:G.fresh,res:M.res?{...M.res,r:G.c.rev&&M.res.x?G.role[M.res.x]:undefined,left:G.c.rev?this.n(G,'sh'):undefined}:null}:null}},
  // 会議のときだけ、だれがいなくなったかが全員に分かる
  pub(G){return G.known={...G.alive}}
};
GAMES.yakata.aw=[['働き者','job',n=>`仕事を${n}個終わらせた`],['第一発見者','rep',n=>`${n}回知らせた`],['見抜く目','eye',n=>`影に${n}回投票した`],['修理屋','fix',n=>`故障を${n}回直した`],['闇の支配者','kill',n=>`明かりを${n}個消した`],['いたずら王','sab',n=>`いたずら${n}回`]];
