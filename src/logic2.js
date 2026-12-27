/* ===== 3人で対等に遊ぶゲームのルール ===== */
const USED={};
function fresh(key,len,n){ // 最近出したものを避けて選ぶ
  let u=USED[key]||(typeof disk!=='undefined'&&disk('u_'+key))||[];let c=shuf([...Array(len).keys()].filter(i=>!u.includes(i)));if(c.length<n){u=[];c=shuf([...Array(len).keys()])}
  const r=c.slice(0,n);u=[...u,...r];USED[key]=u;if(typeof disk!=='undefined')disk('u_'+key,u);return r}
const base3=(g,solo,duo)=>({g,solo,duo,all:[solo,...duo],pts:Object.fromEntries([solo,...duo].map(p=>[p,0])),round:1,over:null});
function rankOver(G,why){const m=Math.max(...Object.values(G.pts));G.phase='over';G.over={win:'all',top:G.all.filter(p=>G.pts[p]===m),why}}
const human=p=>!isBot(p);

/* ---------- 5. ひとりだけ違う質問 ---------- */
GAMES.odd={
  init(solo,duo,c){const G={...base3('odd',solo,duo),c,max:c.rounds};const nn=c.type==='n'?c.rounds:c.type==='w'?0:Math.ceil(c.rounds*.6);const n=fresh('qn',QN.length,nn).map(i=>['n',i]),w=fresh('qw',QW.length,c.rounds-nn).map(i=>['w',i]);
    G.qs=shuf([...n,...w]);const none=c.same==='some'&&c.rounds>1?1+rint(c.rounds):0,pr={no:0,some:.1,many:.42}[c.same];let last=null;G.odds=[...Array(c.rounds).keys()].map(i=>i+1).map(r=>r===none||Math.random()<pr?null:(last=pick(G.all.filter(p=>p!==last||Math.random()<.3))));this.set(G);return G},
  set(G){const[t,i]=G.qs[G.round-1],q=t==='n'?QN[i]:QW[i],s=Math.random()<.5;
    const A=t==='n'?{q:q[0],r:[q[1],q[2]]}:{q:q[0],r:q[1]},B=t==='n'?{q:q[3],r:[q[4],q[5]]}:{q:q[2],r:q[3]};
    Object.assign(G,{phase:'ans',t,unit:t==='n'?q[6]:'',A:s?B:A,B:s?A:B,odd:G.odds[G.round-1],ans:{},vote:{},gain:null})},
  act(G,p,a){
    if(!G.all.includes(p))return false;
    if(G.phase==='ans'&&a.k==='ans'){let v=String(a.v??'').normalize('NFKC').trim();if(G.t==='n'){v=v.replace(/[,\s]/g,'');if(!/^\d{1,9}(\.\d+)?$/.test(v))return false;v=String(+v)}else v=v.slice(0,20);if(!v)return false;
      G.ans[p]=v;if(G.all.every(x=>G.ans[x]!=null))G.phase='vote';return true}
    if(G.phase==='vote'&&a.k==='vote'){if(a.v==='none'&&G.c.same==='no')return false;if(a.v!=='none'&&(!G.all.includes(a.v)||a.v===p))return false;G.vote[p]=a.v;
      if(G.all.every(x=>G.vote[x])){const g=G.gain=Object.fromEntries(G.all.map(x=>[x,0])),truth=G.odd||'none';
        for(const x of G.all){if(x===G.odd)continue;if(G.vote[x]===truth)g[x]+=G.c.hit;else if(G.odd)g[G.odd]+=G.c.fool}
        for(const x of G.all){G.pts[x]+=g[x];if(g[x])coS(G,x,x===G.odd?'fo':'hit',x===G.odd?g[x]/G.c.fool:1)}G.phase='show'}return true}
    if(G.phase==='show'&&a.k==='next'&&a.r===G.round){if(G.round>=G.max)rankOver(G,`${G.max}問おわり`);else{G.round++;this.set(G)}return true}
    return false},
  view(G,p){const v={g:'odd',all:G.all,pts:G.pts,phase:G.phase,round:G.round,max:G.max,t:G.t,unit:G.unit,mine:(p===G.odd?G.B:G.A).q,done:Object.fromEntries(G.all.map(x=>[x,G.phase==='ans'?G.ans[x]!=null:!!G.vote[x]])),my:G.phase==='ans'?G.ans[p]:G.vote[p]};
    const god=p==='god';if(G.phase!=='ans'||god){if(G.c.main||god||G.phase==='show'||G.over)v.main=G.A.q;v.ans=G.ans}if(G.phase==='show'||G.over||god){v.other=G.B.q;v.odd=G.odd;v.vote=G.vote;v.gain=G.gain}return v},
  waiting(G){return G.phase==='ans'?G.all.filter(x=>G.ans[x]==null):G.phase==='vote'?G.all.filter(x=>!G.vote[x]):[]},
  bot(G,p){if(G.phase==='ans'){const r=(p===G.odd?G.B:G.A).r;if(G.t==='w')return{k:'ans',v:pick(r)};const x=r[0]+Math.random()*(r[1]-r[0]),st=r[1]>5000?1000:r[1]>=1000?100:r[1]>60?5:1;return{k:'ans',v:Math.max(r[0],Math.round(x/st)*st)}}
    const o=G.all.filter(x=>x!==p);if(G.c.same!=='no'&&Math.random()<.3)return{k:'vote',v:'none'};if(G.t==='n'){const m=(G.A.r[0]+G.A.r[1])/2;return{k:'vote',v:o.sort((a,b)=>Math.abs(G.ans[b]-m)-Math.abs(G.ans[a]-m))[0]}}return{k:'vote',v:o.find(x=>!G.A.r.includes(G.ans[x]))&&Math.random()<.3?o.find(x=>!G.A.r.includes(G.ans[x])):pick(o)}}
};

/* ---------- 6. 三分割脱出 ---------- */
const COL=[['赤','#E23D28'],['青','#3F7BFF'],['黄','#FFCB2E'],['緑','#2FA36B'],['白','#F4F6FF']];
const WR=[ // 線を切るルール [説明,条件,切る線]
 ['赤い線が1本もないなら、上から2本目',w=>!w.includes(0),()=>1],['一番下の線が白なら、一番下',w=>w.at(-1)===4,w=>w.length-1],['青い線が2本以上あるなら、一番下にある青い線',w=>w.filter(x=>x===1).length>1,w=>w.lastIndexOf(1)],
 ['黄色い線がちょうど1本なら、一番上',w=>w.filter(x=>x===2).length===1,()=>0],['緑の線が1本もないなら、上から4本目',w=>!w.includes(3),()=>3],['赤い線がちょうど1本なら、その赤い線',w=>w.filter(x=>x===0).length===1,w=>w.indexOf(0)],['白い線が2本以上あるなら、上から3本目',w=>w.filter(x=>x===4).length>1,()=>2]];
const CL=[ // 数字の手がかり
 ()=>[d=>d[0]+d[1]+d[2],v=>`3つの数字を全部足すと${v}`],
 ...[[0,1],[1,2],[0,2]].flatMap(([a,b])=>[()=>[d=>d[a]-d[b],v=>v===0?`${a+1}番目と${b+1}番目は同じ数字`:v>0?`${a+1}番目は、${b+1}番目より${v}大きい`:`${a+1}番目は、${b+1}番目より${-v}小さい`],()=>[d=>d[a]*d[b],v=>`${a+1}番目と${b+1}番目をかけると${v}`],()=>[d=>d[a]+d[b],v=>`${a+1}番目と${b+1}番目を足すと${v}`]])];
const ROOMG={
  sym(N){const m=N-1,q=m===2?8:9,g=shuf([...Array(12).keys()]).slice(0,q),n=shuf([1,2,3,4,5,6,7,8,9]).slice(0,q),P=[...Array(m)].map(()=>[]);g.forEach((x,i)=>P[i%m].push([x,n[i]]));const S=P.map(p=>shuf(p)),door=shuf([0,1,2,3].map(i=>S[i%m][Math.floor(i/m)]));
    const k=rint(3),ds=door.map(x=>x[1]),ans=k===0?ds:k===1?[...ds].reverse():[...ds].sort((a,b)=>a-b);
    return{ans:ans.join(''),info:[{door:door.map(x=>x[0])},...P.slice(0,-1).map(p=>({tab:shuf(p)})),{tab:shuf(P.at(-1)),rule:['左から順に、そのまま入れる','右から左へ、逆の順に入れる','小さい数字から順に並べかえて入れる'][k]}]}},
  wire(N){for(;;){const w=[...Array(5+rint(2))].map(()=>rint(5)),rs=shuf(WR.map((_,i)=>i)).slice(0,6),h=rs.findIndex(i=>WR[i][1](w));if(h>3||h<0&&Math.random()<.7)continue;const cut=h<0?w.length-1:WR[rs[h]][2](w);if(!(cut>=0&&cut<w.length))continue;
    const all=[...rs.map(i=>WR[i][0]+'を切る'),'どれも当てはまらないなら、一番下を切る'].map((t,i)=>[i+1,t]);return{ans:cut,info:[{wires:w},...[...Array(N-1).keys()].map(j=>({rules:all.filter(x=>(x[0]-1)%(N-1)===j)}))]}}},
  maze(np){const N=6,V=[...Array(36)].map(()=>1),H=[...Array(36)].map(()=>1),seen=new Set([0]),st=[0]; // V[i]:iの右の壁 H[i]:iの下の壁
    const nb=i=>{const x=i%6,y=(i/6)|0,o=[];if(x<5)o.push([i+1,V,i]);if(x>0)o.push([i-1,V,i-1]);if(y<5)o.push([i+6,H,i]);if(y>0)o.push([i-6,H,i-6]);return o};
    while(st.length){const c=st.at(-1),o=nb(c).filter(x=>!seen.has(x[0]));if(!o.length){st.pop();continue}const[n,W,k]=pick(o);W[k]=0;seen.add(n);st.push(n)}
    for(let k=0;k<7;k++){const i=rint(36);if(Math.random()<.5){if(i%6<5)V[i]=0}else if(i<30)H[i]=0}
    const adj=[...Array(36).keys()].map(i=>nb(i).filter(([,W,k])=>!W[k]).map(x=>x[0]));const s=pick([0,5,30,35]),d=bfs(adj,s),far=[...d.keys()].filter(i=>d[i]>=8&&d[i]<=12);if(!far.length)return this.maze(np);
    const vs=[...V.keys()].filter(i=>V[i]&&i%6<5),hs=[...H.keys()].filter(i=>H[i]&&i<30);if(np>3){const P=[...Array(np-1)].map(()=>({v:[],h:[],mix:1}));shuf([...vs.map(i=>['v',i]),...hs.map(i=>['h',i])]).forEach(([k,i],j)=>P[j%P.length][k].push(i));return{adj,pos:s,goal:pick(far),info:[{},...P]}}
    return{adj,pos:s,goal:pick(far),info:[{},{v:vs},{h:hs}]}},
  code(N){if(N>3)for(;;){ // 4人以上は4けた。5人目からの手がかりは答え合わせ用
      const d=[1,1,1,1].map(()=>1+rint(9)),pr=[[0,1],[1,2],[2,3],[0,2],[1,3],[0,3]],nm=i=>`${i+1}番目`,all=[{f:x=>x[0]+x[1]+x[2]+x[3],t:v=>`4つの数字を全部足すと${v}`},...pr.flatMap(([a,b])=>[{f:x=>x[a]+x[b],t:v=>`${nm(a)}と${nm(b)}を足すと${v}`},{f:x=>x[a]*x[b],t:v=>`${nm(a)}と${nm(b)}をかけると${v}`},{f:x=>x[a]-x[b],t:v=>v===0?`${nm(a)}と${nm(b)}は同じ数字`:v>0?`${nm(a)}は、${nm(b)}より${v}大きい`:`${nm(a)}は、${nm(b)}より${-v}小さい`}])];
      const cs=shuf(all).slice(0,N).map(c=>({...c,v:c.f(d)})),K=cs.slice(0,4),cnt=c=>{let n=0;const x=[0,0,0,0];for(x[0]=1;x[0]<10;x[0]++)for(x[1]=1;x[1]<10;x[1]++)for(x[2]=1;x[2]<10;x[2]++)for(x[3]=1;x[3]<10;x[3]++)if(c.every(q=>q.f(x)===q.v))n++;return n};
      if(cnt(K)!==1||K.some((_,i)=>cnt(K.filter((_,j)=>j!==i))<3))continue;return{ans:d.join(''),info:shuf(cs).map(c=>({clue:c.t(c.v)}))}}
    for(;;){const d=[1+rint(9),1+rint(9),1+rint(9)],cs=shuf(CL).slice(0,3).map(f=>{const[fn,tx]=f();return{fn,v:fn(d),t:tx(fn(d))}});const cnt=c=>{let n=0;for(let a=1;a<10;a++)for(let b=1;b<10;b++)for(let e=1;e<10;e++)if(c.every(x=>x.fn([a,b,e])===x.v))n++;return n};
    if(cnt(cs)!==1||cnt(cs.slice(0,2))<3||cnt(cs.slice(1))<3||cnt([cs[0],cs[2]])<3)continue;return{ans:d.join(''),info:cs.map(c=>({clue:c.t}))}}},
  same(N){if(N>3)for(;;){const x=rint(12),S=[...Array(N)].map(()=>shuf([x,...shuf([...Array(12).keys()].filter(i=>i!==x)).slice(0,4)]));if([...Array(12).keys()].filter(i=>S.every(s=>s.includes(i))).length===1)return{ans:x,sel:{},info:S.map(s=>({cards:s}))}}const g=shuf([...Array(12).keys()]),x=g[0],p=[g[1],g[2],g[3]],u=g.slice(4);const S=[0,1,2].map(i=>shuf([x,p[i],p[(i+1)%3],u[i*2],u[i*2+1]]));return{ans:x,sel:{},info:S.map(s=>({cards:s}))}}
};
const RN={sym:'文字の金庫',wire:'線を切る箱',maze:'見えない壁',code:'数字の鍵',same:'そろいの印'};
GAMES.escape={
  init(solo,duo,c,K){const G={...base3('escape',solo,duo),c,phase:'play',max:c.rooms,limit:c.limit,miss:0,log:''};const hs=shuf(G.all.filter(human));const kinds=K||pickKinds(KINDS.filter(k=>c[k]),c.rooms);
    G.rooms=kinds.map((k,i)=>{const R=ROOMG[k](G.all.length),inp=(hs.length?hs:G.all)[i%(hs.length||3)];return{k,...R,roles:[inp,...shuf(G.all.filter(p=>p!==inp))]}});G.end=Date.now()+G.limit*1000;return G},
  pen(G,t){const s=G.c.pen;G.miss++;G.end-=s*1000;G.log={t:t+(s?`　残り時間が${s}秒へった`:''),id:Math.random()}},
  clear(G){const rm=G.rooms[G.round-1],n=RN[rm.k];if(!this.every(rm)&&!(PZ[rm.k]?.live&&!rm.in))coS(G,rm.roles[0],'ky');G.solved=(G.solved||0)+1;G.log={t:`「${n}」を突破！`,id:Math.random()};if(G.round>=G.max){const l=Math.max(0,Math.ceil((G.end-Date.now())/1000));G.left=l;G.phase='over';G.over={win:'coop',ok:true,why:`残り${Math.floor(l/60)}分${l%60}秒で脱出した。まちがいは${G.miss}回`,rep:{star:l>=G.limit*.35&&G.miss<2?3:l>=G.limit*.15||!G.miss?2:1,m:[l*100-G.miss,`残り${Math.floor(l/60)}分${l%60}秒`],aw:coAw(G,[['鍵あけ名人','ky',n=>`答えを${n}回通した`]])}}}else G.round++},
  act(G,p,a){if(G.phase!=='play'||a.r!==G.round)return false;const r=G.rooms[G.round-1];
    if(r.k==='same'){if(a.k!=='sel'||!r.info[r.roles.indexOf(p)]?.cards.includes(a.v))return false;r.sel[p]=a.v;if(G.all.every(x=>r.sel[x]!=null)){if(G.all.every(x=>r.sel[x]===r.ans))this.clear(G);else{r.sel={};this.pen(G,'印がそろっていない！')}}return true}
    if(PZ[r.k]?.all){const i=r.roles.indexOf(p);if(a.k!=='sel'||i<0||!r.cards[i].includes(a.v))return false;r.sel=r.sel||{};r.sel[p]=a.v;if(G.all.every(x=>r.sel[x]!=null)){const v=r.roles.map(x=>r.sel[x]),ok=PZ[r.k].ok?PZ[r.k].ok(r,v):r.k==='sum'?v.reduce((a,b)=>a+b,0)===r.ans:v.every((x,j)=>x===r.sol[j]);if(ok)this.clear(G);else{r.sel={};this.pen(G,PZ[r.k].msg?PZ[r.k].msg(r,v):r.k==='sum'?`合計は${v.reduce((a,b)=>a+b,0)}だった！`:'掟をやぶった人がいる！')}}return true}
    if(PZ[r.k]?.live){const q=PZ[r.k],i=a.k==='ans'?0:a.i,s=r.roles[i];if(!s||!(s===p||isBot(s)))return false;if(a.k==='ans'?!r.in:a.k!=='lv'||!this.ctl(r,i).some(b=>b[0]===a.v)||q.strict&&a.s!=null&&a.s!==r.st.s)return false;
      const o=q.mv(r,i,a.v);if(!o)return false;if(o.clear)this.clear(G);else if(o.pen)this.pen(G,o.pen);else if(o.log)G.log={t:o.log,id:Math.random()};return true}
    if(p!==r.roles[0])return false;
    if(r.in){if(a.k!=='ans')return false;if(pzOk(r,a.v))this.clear(G);else this.pen(G,'ちがうみたいだ！');return true}
    if(r.k==='maze'){if(a.k!=='mv')return false;const x=r.pos%6,y=(r.pos/6)|0,d={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[a.v];if(!d)return false;const u=x+d[0],v=y+d[1];if(u<0||v<0||u>5||v>5)return false;const t=v*6+u;if(!r.adj[r.pos].includes(t))this.pen(G,'見えない壁にぶつかった！');else{r.pos=t;if(t===r.goal)this.clear(G)}return true}
    if(r.k==='wire'){if(a.k!=='cut')return false;if(a.v===r.ans)this.clear(G);else this.pen(G,'ちがう線だった！');return true}
    if(a.k!=='code')return false;if(String(a.v)===r.ans)this.clear(G);else this.pen(G,'番号がちがう！');return true},
  time(G,now){if(G.phase==='play'&&now>=G.end){G.phase='over';G.left=0;G.over={win:'coop',ok:false,why:`時間切れ。${G.round-1}部屋まで突破した`};return true}return false},
  ctl:(r,i)=>r.ctl&&!PZ[r.k].ctl?r.ctl[i]||[]:PZ[r.k].ctl?.(r,i)||[],
  inf(r,i){if(PZ[r.k]?.live)return i<0?undefined:{b:PZ[r.k].see(r,i),ctl:this.ctl(r,i),i};const x=r.info[i];return x&&PZ[r.k]?.all?{...x,cards:r.cards[i],names:r.names,rule:r.rule?.[i]}:x},
  view(G,p){const r=G.rooms[G.round-1],i=r.roles.indexOf(p),v={g:'escape',all:G.all,phase:G.phase,round:G.round,max:G.max,left:G.over?G.left*1000:Math.max(0,G.end-Date.now()),miss:G.miss,log:G.log,k:r.k,input:i===0,holder:r.roles[0],info:this.inf(r,i),
      cpu:r.roles.map((x,j)=>[x,this.inf(r,j)]).filter(([x])=>p==='god'||isBot(x)&&x!==p&&human(p)),n:String(r.ans).length};
    if(r.k==='maze'&&(i===0||G.over||p==='god'||isBot(r.roles[0]))){v.pos=r.pos;v.goal=r.goal}v.roles=r.roles;if(PZ[r.k]?.live){v.live=r.in?2:1;v.step=PZ[r.k].strict?r.st.s:null}if(r.in&&(i===0||p==='god'))v.in=r.in;if(this.every(r)){v.every=1;v.sel=r.sel?.[p];v.done=Object.fromEntries(G.all.map(x=>[x,r.sel?.[x]!=null]))}return v},
  every:r=>r.k==='same'||!!PZ[r.k]?.all,
  waiting(G){if(G.phase!=='play')return[];const r=G.rooms[G.round-1];if(PZ[r.k]?.live&&(!r.in||!human(r.roles[0])))return G.all.some(human)?[]:[r.roles[0]];return this.every(r)?G.all.filter(x=>r.sel?.[x]==null):[r.roles[0]]},
  bot(G,p){const r=G.rooms[G.round-1],q={r:G.round};if(r.k==='same')return{...q,k:'sel',v:r.ans};if(PZ[r.k]?.live){const[i,v]=PZ[r.k].bot(r);return r.in?{...q,k:'ans',v}:{...q,k:'lv',i,v}}if(r.sol)return{...q,k:'sel',v:r.sol[r.roles.indexOf(p)]};if(r.in)return{...q,k:'ans',v:String(r.ans)};if(r.k==='maze'){const d=bfs(r.adj,r.goal),n=r.adj[r.pos].find(x=>d[x]<d[r.pos]);return{...q,k:'mv',v:n===r.pos+1?'r':n===r.pos-1?'l':n>r.pos?'d':'u'}}return r.k==='wire'?{...q,k:'cut',v:r.ans}:{...q,k:'code',v:r.ans}}
};

/* ---------- 7. ニセ辞書 ---------- */
// ニセの意味：同じジャンルの、別の言葉の「本当の意味」を借りる（似すぎているものは使わない）
const bgs=t=>{t=t.replace(/[、。「」・]/g,'');const s=new Set;for(let i=0;i<t.length-1;i++)s.add(t.slice(i,i+2));return s};
const alike=(a,b)=>{const x=bgs(a),y=bgs(b);let n=0;for(const k of x)if(y.has(k))n++;return n/(x.size+y.size-n||1)};
function popFake(G,obj){const w=WORDS[G.w],now=[...Object.values(G.def),...G.used],l=shuf([...WORDS.keys()].filter(i=>WORDS[i][2]===w[2]&&!G.ws.includes(i))),ok=i=>alike(WORDS[i][1],w[1])<.2&&now.every(t=>alike(WORDS[i][1],t)<.45),i=l.find(i=>!G.fk.includes(i)&&ok(i))??l.find(ok);
  if(i==null){const t=pick(FAKES.filter(t=>!now.includes(t)));G.used.push(t);return obj?{t}:t}G.fk.push(i);G.used.push(WORDS[i][1]);return obj?{t:WORDS[i][1],of:WORDS[i][0]}:WORDS[i][1]}
// 選んだジャンルの中から、最近出ていない言葉を選ぶ
function freshIn(key,pool,n){let u=USED[key]||(typeof disk!=='undefined'&&disk('u_'+key))||[],c=shuf(pool.filter(i=>!u.includes(i)));if(c.length<n){u=u.filter(i=>!pool.includes(i));c=[...c,...shuf(pool.filter(i=>!c.includes(i)))]}const r=c.slice(0,n);u=[...u,...r];USED[key]=u;if(typeof disk!=='undefined')disk('u_'+key,u);return r}
GAMES.dict={
  init(solo,duo,c){const G={...base3('dict',solo,duo),c,max:c.rounds,ws:freshIn('dic',[...WORDS.keys()].filter(i=>c['g_'+WORDS[i][2]]),c.rounds),fk:[]};this.set(G);return G},
  set(G){Object.assign(G,{phase:'write',w:G.ws[G.round-1],def:{},used:[],opts:null,ch:{},lk:{},gain:null})},
  act(G,p,a){if(!G.all.includes(p))return false;
    if(G.phase==='write'&&a.k==='def'){const t=String(a.v||'').replace(/\s+/g,' ').trim().replace(/[。．.]+$/,'').slice(0,40);if(t.length<2)return false;G.def[p]=t;
      if(G.all.every(x=>G.def[x])){G.opts=shuf([...G.all.map(x=>({t:G.def[x],by:x})),{t:WORDS[G.w][1],by:'real'},...Array.from({length:G.c.decoy},()=>({...popFake(G,1),by:'game'}))]);G.phase='pick'}return true}
    if(G.phase==='pick'&&a.k==='pick'){const o=G.opts[a.i];if(!o||o.by===p)return false;G.ch[p]=a.i;
      if(G.all.every(x=>G.ch[x]!=null)){const g=G.gain=Object.fromEntries(G.all.map(x=>[x,0]));for(const x of G.all){const b=G.opts[G.ch[x]].by;if(b==='real'){g[x]+=G.c.hit;coS(G,x,'re')}else if(b!=='game'){g[b]+=G.c.fool;coS(G,b,'fo')}}for(const x of G.all)G.pts[x]+=g[x];G.phase='show'}return true}
    if(G.phase==='show'&&a.k==='like'){const o=G.opts[a.i];if(!o||o.by===p||o.by==='real'||o.by==='game')return false;G.lk[p]=G.lk[p]===a.i?null:a.i;return true}
    if(G.phase==='show'&&a.k==='next'&&a.r===G.round){for(const x of G.all)if(G.lk[x]!=null)coS(G,G.opts[G.lk[x]].by,'lk');if(G.round>=G.max)rankOver(G,`${G.max}つの言葉が終わった`);else{G.round++;this.set(G)}return true}return false},
  view(G,p){const v={g:'dict',all:G.all,pts:G.pts,phase:G.phase,round:G.round,max:G.max,word:WORDS[G.w][0],genre:G.c.hint||G.phase==='show'||G.over?DG[WORDS[G.w][2]]:'',my:G.phase==='write'?G.def[p]:G.ch[p],done:Object.fromEntries(G.all.map(x=>[x,G.phase==='write'?!!G.def[x]:G.ch[x]!=null]))};
    if(G.opts){const end=G.phase==='show'||G.over||p==='god';v.opts=G.opts.map(o=>end?o:{t:o.t,mine:o.by===p});if(end){v.ch=G.ch;v.gain=G.gain;v.lk=G.lk}if(G.phase==='show'||G.over){v.note=WORDS[G.w][3];v.dia=WORDS[G.w][2]==='hogen'}}return v},
  waiting(G){return G.phase==='write'?G.all.filter(x=>!G.def[x]):G.phase==='pick'?G.all.filter(x=>G.ch[x]==null):[]},
  bot(G,p){if(G.phase==='write')return{k:'def',v:popFake(G)};return{k:'pick',i:pick([...G.opts.keys()].filter(i=>G.opts[i].by!==p))}}
};

/* ---------- 8. ふたりで一枚 ---------- */
const drPts=(n,m)=>n<=Math.max(1,Math.floor(m*.3))?5:n<=Math.floor(m*.5)?4:n<=Math.floor(m*.72)?3:2;
GAMES.draw={
  need:2,
  init(solo,duo,c){const G={...base3('draw',solo,duo),c,max:c.rounds,total:0,ds:freshIn('drw',[...DRAWS.keys()].filter(i=>c.lv==='all'||(i<DRAWN[0]?'easy':i<DRAWN[1]?'mid':'hard')===c.lv),c.rounds*(1+c.swap)),hist:[]};G.hs=shuf(G.all.filter(human));this.set(G);return G},
  set(G){const h=G.hs,n=h.length,i=G.round-1,flip=Math.floor(i/n)%2;let o;if(n<G.all.length)o=G.all.filter(x=>x!==h[i%n]);else o=[h[(i+1)%n],h[(i+2)%n]];if(flip)o.reverse();Object.assign(G,{phase:'draw',gu:G.all.filter(x=>!o.includes(x)),pair:o,word:DRAWS[G.ds[(G.round-1)*(1+G.c.swap)]],swap:G.c.swap,st:[],res:null})},
  who:G=>G.pair[G.st.length%2],
  act(G,p,a){
    if(G.phase==='show'){if(a.k==='next'&&a.r===G.round&&human(p)){if(G.round>=G.max){G.phase='over';const t=G.total;G.over={win:'coop',ok:t>=G.max*2.5,score:t,why:`${G.max}枚で${t}点（${G.max*5}点満点）。${t>=G.max*4?'息ぴったり':t>=G.max*2.5?'なかなかの名コンビ':'芸術は難しい'}`}}else{G.round++;this.set(G)}return true}return false}
    if(G.phase!=='draw'||a.r!==G.round)return false;
    if(a.k==='st'&&p===this.who(G)&&G.st.length<G.c.max&&a.n===G.st.length){const q=(Array.isArray(a.p)?a.p:[]).slice(0,1200).map(v=>Math.max(0,Math.min(300,Math.round(+v)||0)));if(q.length<2||q.length%2)return false;G.st.push(q);return true}
    if(a.k==='swap'&&G.pair.includes(p)&&G.swap&&!G.st.length){G.swap--;G.word=DRAWS[G.ds[(G.round-1)*(1+G.c.swap)+G.c.swap-G.swap]];return true}
    if(a.k==='ok'&&G.pair.includes(p)&&G.st.length){const n=drPts(G.st.length,G.c.max),by=G.gu.includes(a.by)?a.by:G.gu.length===1?G.gu[0]:null;if(!by)return false;G.total+=n;G.res={ok:1,n,by};G.phase='show';coS(G,by,'hit');for(const x of G.pair)coS(G,x,'art',n);G.hist.push({w:G.word,n,by,st:G.st,pair:G.pair});return true}
    if(a.k==='give'){G.res={ok:0,n:0};G.phase='show';G.hist.push({w:G.word,n:0,st:G.st,pair:G.pair});return true}
    return false},
  view(G,p){return{g:'draw',all:G.all,phase:G.phase,round:G.round,max:G.max,total:G.total,gu:G.gu,pair:G.pair,who:G.phase==='draw'&&G.st.length<G.c.max?this.who(G):null,st:G.st,res:G.res,swap:G.swap&&!G.st.length,word:!G.gu.includes(p)||G.phase!=='draw'?G.word:null,hist:G.over?G.hist:[]}},
  waiting(G){return G.phase==='draw'&&G.st.length<G.c.max?[this.who(G)]:[]},
  bot(G,p){let x=60+rint(180),y=60+rint(180),a=Math.random()*6.3;const q=[x,y],n=6+rint(12),t=(Math.random()-.5)*.9;for(let i=0;i<n;i++){a+=t;x+=Math.cos(a)*14;y+=Math.sin(a)*14;q.push(x,y)}return{k:'st',r:G.round,n:G.st.length,p:q}}
};

/* ---------- 9. かぶったら負け ---------- */
const BR=[ // [名前,説明,有効な数字,勝者の選び方]
 ['大きい者勝ち','一番大きい数字が得点',()=>1,l=>Math.max(...l)],['小さい者勝ち','一番小さい数字が得点',()=>1,l=>Math.min(...l)],['奇数の夜','奇数だけ有効。一番大きい奇数が得点',n=>n%2===1,l=>Math.max(...l)],['偶数の夜','偶数だけ有効。一番大きい偶数が得点',n=>n%2===0,l=>Math.max(...l)],
 ['5以下の庭','5以下だけ有効。その中で一番大きい数字が得点',n=>n<=5,l=>Math.max(...l)],['6以上の塔','6以上だけ有効。その中で一番小さい数字が得点',n=>n>=6,l=>Math.min(...l)],['まんなか','かぶらなかった数字のうち、真ん中が得点。3つ以上残らないと全員0点（偶数個なら大きいほう）',()=>1,l=>l.length>2?[...l].sort((a,b)=>a-b)[l.length>>1]:null],['ばくだん','一番大きい数字が減点！　かぶれば助かる',()=>1,l=>Math.max(...l)],
 ['二番手の夜','かぶらなかった数字のうち、二番目に大きい数字が得点。1つしか残らなければ全員0点',()=>1,l=>l.length>1?[...l].sort((a,b)=>b-a)[1]:null],['ラッキー7','7に一番近い数字が得点。同じ近さなら大きいほう',()=>1,l=>[...l].sort((a,b)=>Math.abs(a-7)-Math.abs(b-7)||b-a)[0]],['平均ねらい','かぶらなかった数字の平均に、一番近い数字が得点。同じ近さなら大きいほう',()=>1,l=>{const m=l.reduce((a,b)=>a+b,0)/l.length;return[...l].sort((a,b)=>Math.abs(a-m)-Math.abs(b-m)||b-a)[0]}]];
GAMES.bid={
  init(solo,duo,c){const G={...base3('bid',solo,duo),c,max:c.rounds,hand:{},hist:[]};G.all.forEach(p=>G.hand[p]=[1,2,3,4,5,6,7,8,9,10]);
    G.dbl=Object.fromEntries(G.all.map(p=>[p,c.dbl]));const pool=c.sp?[0,1,1,2,3,4,5,6,8,9,10]:[0,0,0,0,0,0,0,0],n=c.rounds-1,rs=[0,...shuf(c.bomb?[7,...shuf(pool).slice(0,n-1)]:[...shuf([0,...pool]).slice(0,n)])];const pz=shuf([1,1,2,2,2,2,3,3,3]);G.rs=rs.map((r,i)=>({r,n:i===n?4:i?pz[i-1]:2}));this.set(G);return G},
  set(G){G.phase='pick';G.bet={};G.db={};G.res=null},
  act(G,p,a){if(!G.all.includes(p))return false;
    if(G.phase==='pick'&&a.k==='bet'&&a.r===G.round&&G.hand[p].includes(a.v)){G.bet[p]=a.v;G.db[p]=a.d&&G.dbl[p]?1:0;
      if(G.all.every(x=>G.bet[x])){const c=G.rs[G.round-1],R=BR[c.r],v=G.all.map(x=>G.bet[x]),uniq=v.filter(x=>v.filter(y=>y===x).length===1),ok=uniq.filter(R[2]),w=ok.length?R[3](ok):null,who=w==null?null:G.all.find(x=>G.bet[x]===w),d=(c.r===7?-c.n:c.n)*(who&&G.db[who]?2:1);
        if(who){G.pts[who]+=d;coS(G,who,d>0?'wi':'bm');if(G.db[who]&&d>0)coS(G,who,'db')}for(const x of G.all){if(G.db[x])G.dbl[x]--;if(v.filter(y=>y===G.bet[x]).length>1)coS(G,x,'kb')}if(!G.c.reuse)for(const x of G.all)G.hand[x]=G.hand[x].filter(n=>n!==G.bet[x]);G.res={who,d,db:G.db};G.hist.push({bet:{...G.bet},who,d,r:c.r});G.phase='show'}return true}
    if(G.phase==='show'&&a.k==='next'&&a.r===G.round){if(G.round>=G.max)rankOver(G,`${G.max}回の勝負が終わった`);else{G.round++;this.set(G)}return true}return false},
  view(G,p){return{g:'bid',all:G.all,pts:G.pts,phase:G.phase,round:G.round,max:G.max,rs:G.rs.slice(0,G.round+(G.c.next?1:0)),hand:G.c.left||G.over||p==='god'?G.hand:{[p]:G.hand[p]},dbl:G.dbl,db:G.phase==='pick'&&p!=='god'?{[p]:G.db[p]}:G.db,bet:G.phase==='pick'&&p!=='god'?{[p]:G.bet[p]}:G.bet,done:Object.fromEntries(G.all.map(x=>[x,!!G.bet[x]])),res:G.res}},
  waiting(G){return G.phase==='pick'?G.all.filter(x=>!G.bet[x]):[]},
  bot(G,p){const c=G.rs[G.round-1],h=G.hand[p],R=BR[c.r];const s=h.map(n=>{let v=Math.random()*3.2;const ok=R[2](n);if([0,2,3,4].includes(c.r))v+=ok?n*.35*(c.n/2):(c.r===0?0:1.6-n*.12);else if(c.r===1)v+=(10-n)*.35*(c.n/2);else if(c.r===5)v+=ok?(10-n)*.45:1.2-n*.05;else if(c.r===6)v+=3-Math.abs(n-5.5)*.5;else if(c.r===8)v+=n>9?1:n*.3;else if(c.r===9)v+=3-Math.abs(n-7)*.6;else if(c.r===10)v+=3-Math.abs(n-5.5)*.5;else v+=(10-n)*.4;return[n,v]});return{k:'bet',r:G.round,v:s.sort((a,b)=>b[1]-a[1])[0][0],d:G.dbl[p]&&c.r!==7&&c.n>2&&Math.random()<.5?1:0}}
};

GAMES.odd.aw=[['だまし王','fo',n=>`${n}人をだました`],['名探偵','hit',n=>`${n}回見抜いた`]];
GAMES.dict.aw=[['名作賞','lk',n=>`いいね${n}個`],['だましの天才','fo',n=>`${n}人をだました`],['生き字引','re',n=>`${n}回正解`]];
GAMES.draw.aw=[['ひらめき王','hit',n=>`${n}枚当てた`],['画伯','art',n=>`描いた絵で${n}点`]];
GAMES.bid.aw=[['一騎当千','wi',n=>`${n}回得点`],['倍がけ名人','db',n=>`2倍を${n}回成功`],['かぶり王','kb',n=>`${n}回かぶった`],['爆弾処理班','bm',n=>`${n}回爆発`]];
