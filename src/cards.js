/* ===== トランプ =====
   札は 0〜51（13枚ずつ ♠♥♦♣）、52・53 はジョーカー */
const crk=c=>c>51?0:c%13+1,csu=c=>c>51?4:Math.floor(c/13),RKT=['JOKER','A','2','3','4','5','6','7','8','9','10','J','Q','K'],SUT=['♠','♥','♦','♣','★'];
const ctx_=c=>c>51?'ジョーカー':SUT[csu(c)]+RKT[crk(c)];
const CARDG=['last','fugo','baba','shichi','doubt','shinkei','page','poker','bj','speed'];
const deck_=(j=0)=>shuf([...Array(52+j).keys()]);
const cBase=(g,solo,duo,c)=>({...base3(g,solo,duo),c,max:c.rounds||1,h:{},log:[],lid:0,fin:[],cur:null,dly:0});
// できごと（t の {人} は画面で名前になる）
const cSay=(G,t,k='card',o={})=>{G.log.push({id:++G.lid,t,k,...o});if(G.log.length>14)G.log.shift()};
const cDeal=(G,d,n)=>{G.all.forEach(p=>G.h[p]=[]);let i=rint(G.all.length);while(d.length&&(n==null||G.all.some(p=>G.h[p].length<n))){const p=G.all[i++%G.all.length];if(n==null||G.h[p].length<n)G.h[p].push(d.pop())}return d};
const cNext=(G,p,ok)=>{const n=G.all.length;let i=G.all.indexOf(p);for(let k=0;k<n;k++){i=(i+1)%n;if(ok(G.all[i]))return G.all[i]}return null};
const cSort={rk:(a,b)=>(a>51?99:crk(a))-(b>51?99:crk(b))||a-b,su:(a,b)=>a-b,fu:(a,b)=>fgR(a)-fgR(b)||a-b};
const cView=(G,p,o={})=>({g:G.g,all:G.all,pts:G.pts,phase:G.phase,round:G.round,max:G.max,cur:G.cur,n:Object.fromEntries(G.all.map(x=>[x,(G.h[x]||[]).length])),hand:G.h[p]||null,hs:p==='god'||G.over||G.open?G.h:null,log:G.log.slice(-9),fin:G.fin,gain:G.gain,...o});
// 1回戦の順位から得点をつけ、次の回か終わりへ
function cRank(G,order,why){const n=order.length;G.gain={};order.forEach((p,i)=>{G.gain[p]=n-1-i;G.pts[p]+=n-1-i});G.fin=order;G.phase='show';G.cur=null;G.why=why;cSay(G,`{${order[0]}}が1位！`,'win')}
const cNextR=(G,a,set)=>{if(G.phase!=='show'||a.k!=='next'||a.r!==G.round)return false;if(G.round>=G.max)rankOver(G,G.max>1?`${G.max}回戦が終わった`:G.why||'勝負あり');else{G.round++;G.gain=null;set()}return true};
const cCommon={cards:true,waiting(G){return G.phase==='play'&&G.cur?[G.cur]:[]}};
const FILL=(d,min=2)=>N('fill','CPUを足して、最低この人数にする',d,min,6,1,'人');

/* ---------- 大富豪 ---------- */
const fgR=c=>c>51?13:(crk(c)+10)%13; // 3が0、2が12、ジョーカーが13
function fgParse(cs,run){const n=cs.length;if(!n)return null;const j=cs.filter(c=>c>51).length,r=cs.filter(c=>c<52).sort((a,b)=>fgR(a)-fgR(b));if(!r.length)return n===1?{t:'set',n:1,r:13,s:[4]}:{t:'set',n,r:13,s:[4]};
  if(r.every(c=>fgR(c)===fgR(r[0]))&&n<=4+j)return{t:'set',n,r:fgR(r[0]),s:r.map(csu).sort(),j};
  if(run&&n>2&&r.every(c=>csu(c)===csu(r[0]))){const lo=fgR(r[0]),hi=fgR(r.at(-1));if(new Set(r.map(fgR)).size===r.length&&hi-lo<n)return{t:'run',n,r:Math.min(lo,13-n),s:[csu(r[0])],j}}return null}
GAMES.fugo={...cCommon,
  init(solo,duo,c){const G=cBase('fugo',solo,duo,c);G.rk=null;this.deal(G);return G},
  deal(G){cDeal(G,deck_(G.c.jk));for(const p of G.all)G.h[p].sort(cSort.fu);G.f=null;G.pass=[];G.rev=0;G.back=0;G.lock=null;G.fin=[];G.bad=[];G.pile=0;G.phase='play';
    if(G.rk){const n=G.all.length,k=G.rk,sw=[[k[n-1],k[0],n>2?2:1],...(n>3?[[k[n-2],k[1],1]]:[])];G.sw=sw.map(([a,b,m])=>{const best=[...G.h[a]].sort((x,y)=>fgR(y)-fgR(x)).slice(0,m);G.h[a]=G.h[a].filter(x=>!best.includes(x));G.h[b]=[...G.h[b],...best].sort(cSort.fu);return{lo:a,hi:b,m,got:best,done:0}});G.phase='swap';G.cur=null;cSay(G,`{${k[0]}}たちが、いらない札を選んでいる`,'deal')}
    else{G.cur=G.all.find(p=>G.h[p].includes(28))||G.all[0];cSay(G,`{${G.cur}}から（♦3を持っている人）`,'deal')}},
  act2:(G,p)=>!G.fin.includes(p)&&!G.bad.includes(p),
  ok(G,q){if(!q)return'その組み合わせは出せない';const f=G.f;if(!f)return'';if(q.t!==f.t||q.n!==f.n)return`${f.t==='run'?'階段':'同じ数字'}${f.n}枚で出す`;
    const rv=!!G.rev!==!!G.back;if(f.n===1&&f.r===13)return G.c.sp3&&q.r===0&&q.s[0]===0?'':'ジョーカーには勝てない';if(q.r===13)return'';
    if(G.lock&&!(q.s.filter(s=>!G.lock.includes(s)).length===0))return`${G.lock.map(s=>SUT[s]).join('')}でしばり中`;return(rv?q.r<f.r:q.r>f.r)?'':rv?'もっと弱い札で出す（革命中）':'もっと強い札で出す'},
  clear(G,p){G.f=null;G.pass=[];G.back=0;G.lock=null;G.cur=this.act2(G,p)?p:cNext(G,p,x=>this.act2(G,x))},
  end(G){const left=G.all.filter(p=>this.act2(G,p));if(left.length>1)return false;const o=[...G.fin,...left,...[...G.bad].reverse()];G.rk=o;coS(G,o[0],'top');cRank(G,o,`{${o[0]}}が大富豪`);G.why='勝負あり';return true},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));
    if(G.phase==='swap'){const s=G.sw.find(s=>s.hi===p&&!s.done),v=a.v||[];if(a.k!=='give'||!s||v.length!==s.m||new Set(v).size!==v.length||!v.every(c=>G.h[p].includes(c)))return false;G.h[p]=G.h[p].filter(c=>!v.includes(c));G.h[s.lo]=[...G.h[s.lo],...v].sort(cSort.fu);s.gave=v;s.done=1;if(G.sw.every(s=>s.done)){G.phase='play';G.cur=G.rk.at(-1);cSay(G,`{${G.cur}}から始まる`,'deal')}return true}
    if(G.phase!=='play'||G.cur!==p)return false;
    if(a.k==='pass'){if(!G.f)return false;G.pass.push(p);cSay(G,`{${p}}：パス`,'pass',{p});return this.go(G,p)}
    if(a.k!=='play')return false;const v=[...new Set(a.v||[])];if(!v.length||!v.every(c=>G.h[p].includes(c)))return false;const q=fgParse(v,G.c.run);if(this.ok(G,q))return false;
    G.h[p]=G.h[p].filter(c=>!v.includes(c));const f=G.f,sp=f&&f.n===1&&f.r===13&&q.r===0;if(G.c.lock&&f&&!G.lock&&!q.j&&!f.j&&q.r<13&&JSON.stringify(q.s)===JSON.stringify(f.s)){G.lock=[...q.s];cSay(G,`${q.s.map(s=>SUT[s]).join('')}しばり！`,'up')}
    G.pile+=q.n;G.f={...q,c:v.sort(cSort.fu),by:p};cSay(G,`{${p}}：${v.map(ctx_).join(' ')}`,'card',{p,c:v});
    if(G.c.rev&&(q.t==='set'&&q.n>3||q.t==='run'&&q.n>4)){G.rev=G.rev?0:1;cSay(G,G.rev?'革命！　強さがさかさま':'革命返し！','boom');coS(G,p,'rv')}
    if(G.c.jb&&q.t==='set'&&q.r===8){G.back=1;cSay(G,'11バック！　流れるまで強さが逆','up')}
    const cut=G.c.cut&&v.some(c=>crk(c)===8)||sp;
    if(!G.h[p].length){const bad=G.c.ban&&v.some(c=>c>51||crk(c)===(G.rev?3:2)||crk(c)===8);if(bad){G.bad.push(p);coS(G,p,'fo');cSay(G,`{${p}}は反則あがり…`,'bad')}else{G.fin.push(p);cSay(G,`{${p}}が${G.fin.length}位であがり！`,'win')}
      if(G.c.fall&&G.rk&&!bad&&G.fin.length===1&&G.rk[0]!==p&&this.act2(G,G.rk[0])&&G.all.length>2){G.bad.unshift(G.rk[0]);G.h[G.rk[0]]=[];cSay(G,`{${G.rk[0]}}は都落ち！`,'bad')}
      if(this.end(G))return true}
    if(cut){cSay(G,sp?'スペ3返し！':'8切り！','cut');this.clear(G,p);return true}
    return this.go(G,p)},
  go(G,p){const alive=G.all.filter(x=>this.act2(G,x)&&!G.pass.includes(x)),by=G.f.by;if(!alive.filter(x=>x!==by).length){cSay(G,'場が流れた','pass');this.clear(G,by);return true}G.cur=cNext(G,p,x=>this.act2(G,x)&&!G.pass.includes(x));if(G.cur===by){this.clear(G,by)}return true},
  // 出せる組み合わせを全部
  moves(G,h){const o=[],j=h.filter(c=>c>51),by={};h.filter(c=>c<52).forEach(c=>(by[fgR(c)]=by[fgR(c)]||[]).push(c));for(const r in by){const l=by[r];for(let n=1;n<=l.length;n++){o.push(l.slice(0,n));if(n<l.length)o.push(l.slice(-n));if(G.lock&&n===1)l.forEach(c=>o.push([c]))}if(j.length)o.push([...l,j[0]])}if(j.length)o.push([j[0]]);
    if(G.c.run)for(let s=0;s<4;s++){const q=h.filter(c=>c<52&&csu(c)===s).sort((a,b)=>fgR(a)-fgR(b));for(let i=0;i<q.length;i++)for(let k=i+2;k<q.length;k++)if(fgR(q[k])-fgR(q[i])===k-i)o.push(q.slice(i,k+1))}return o.filter(v=>!this.ok(G,fgParse(v,G.c.run)))},
  waiting(G){return G.phase==='swap'?G.sw.filter(s=>!s.done).map(s=>s.hi):cCommon.waiting(G)},
  bot(G,p){if(G.phase==='swap'){const s=G.sw.find(s=>s.hi===p);return{k:'give',v:[...G.h[p]].sort((a,b)=>fgR(a)-fgR(b)).slice(0,s.m)}}
    const h=G.h[p],rv=!!G.rev!==!!G.back,m=this.moves(G,h);if(!m.length)return{k:'pass'};const sc=v=>{const q=fgParse(v,1),st=q.r===13?15:rv?12-q.r:q.r,br=h.filter(c=>c<52&&fgR(c)===q.r&&!v.includes(c)).length;return st*1.1+(q.t==='set'?br*2.2:1)-v.length*(G.f?0:1.8)+(v.some(c=>crk(c)===8)?2.500:0)+(v.length>3&&G.c.rev?(h.filter(c=>fgR(c)>8).length>h.length*.4?6:-2):0)+Math.random()*1.2};
    const b=m.sort((x,y)=>sc(x)-sc(y))[0],q=fgParse(b,1),st=q.r===13?14:rv?12-q.r:q.r;if(G.f&&h.length>5&&st>10&&Math.random()<.55)return{k:'pass'};return{k:'play',v:b}},
  view(G,p){const s=G.phase==='swap'?G.sw.find(s=>s.hi===p&&!s.done):null,mine=G.sw?.find(s=>s.hi===p||s.lo===p);return cView(G,p,{f:G.f,pass:G.pass,rev:G.rev,back:G.back,lock:G.lock,rk:G.rk,bad:G.bad,pile:G.pile,give:s?s.m:0,got:mine&&G.f==null&&G.pile===0?(mine.hi===p?mine.got:mine.gave):null})}
};

/* ---------- ババ抜き ---------- */
GAMES.baba={...cCommon,
  init(solo,duo,c){const G=cBase('baba',solo,duo,c);this.deal(G);return G},
  deal(G){let d=deck_(G.c.type==='baba'?1:0);if(G.c.type==='jiji')G.out=d.pop();cDeal(G,d);G.fin=[];G.pv=null;G.phase='play';for(const p of G.all){this.pair(G,p,1);G.h[p]=shuf(G.h[p])}for(const p of G.all)if(!G.h[p].length)G.fin.push(p);const l=G.all.filter(p=>G.h[p].length).sort((a,b)=>G.h[b].length-G.h[a].length);G.cur=l[0];this.tgt(G);cSay(G,`{${G.cur}}から。ペアは自動で捨てました`,'deal')},
  pair(G,p,all){const h=G.h[p],by={};for(const c of h)if(c<52)(by[crk(c)]=by[crk(c)]||[]).push(c);const out=[];for(const r in by)while(by[r].length>1)out.push(by[r].pop(),by[r].pop());G.h[p]=h.filter(c=>!out.includes(c));return out},
  tgt(G){G.tg=cNext(G,G.cur,x=>x!==G.cur&&G.h[x].length);G.pv=null;G.upc=isBot(G.tg)&&G.h[G.tg].length>1&&Math.random()<.4?pick(G.h[G.tg]):null},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));if(G.phase!=='play')return false;
    if(a.k==='shuf'&&G.h[p]?.length>1){G.h[p]=shuf(G.h[p]);if(p===G.tg)G.pv=null;return true}
    if(a.k==='up'){if(p!==G.tg||!G.h[p].includes(a.c))return false;G.upc=G.upc===a.c?null:a.c;return true}
    if(p!==G.cur)return false;const t=G.tg;if(a.k==='pv'){G.pv=a.i;return true}if(a.k!=='draw'||!(a.i>=0&&a.i<G.h[t].length))return false;
    const c=G.h[t].splice(a.i,1)[0];G.h[p].push(c);const o=this.pair(G,p);G.dr={id:G.lid+1,p,t,c,o};coS(G,p,o.length?'pa':'mi');if(c>51)coS(G,p,'jo');cSay(G,`{${p}}が{${t}}から1枚引いた${o.length?`。${RKT[crk(c)]}がそろった！`:''}`,o.length?'pair':'card',{p});
    for(const x of[t,p])if(!G.h[x].length&&!G.fin.includes(x)){G.fin.push(x);cSay(G,`{${x}}が${G.fin.length}位であがり！`,'win')}
    if(!o.length)G.h[p]=shuf(G.h[p]);const l=G.all.filter(x=>G.h[x].length);if(l.length<2){G.ls=l[0];const o=[...G.fin,...l];cRank(G,o,'');cSay(G,`{${l[0]}}が${G.c.type==='baba'?'ババ':`ジジ（${RKT[crk(G.h[l[0]][0])]}）`}を持っていた…`,'bad');return true}
    G.cur=cNext(G,p,x=>G.h[x].length);this.tgt(G);return true},
  bot(G,p){const h=G.h[G.tg],u=h.indexOf(G.upc);return{k:'draw',i:u>=0&&Math.random()<.35?u:rint(h.length)}},
  view(G,p){return cView(G,p,{tg:G.tg,pv:G.pv,upi:G.tg&&G.upc!=null?G.h[G.tg].indexOf(G.upc):-1,ls:G.ls,dr:G.dr?{...G.dr,c:p===G.dr.p||p===G.dr.t||p==='god'||G.dr.o.length?G.dr.c:null}:null,...(G.phase==='show'?{hs:G.h}:{})})}
};

/* ---------- 七並べ ---------- */
GAMES.shichi={...cCommon,
  init(solo,duo,c){const G=cBase('shichi',solo,duo,c);this.deal(G);return G},
  deal(G){cDeal(G,deck_());G.tb=[6,19,32,45];const f=G.all.find(p=>G.h[p].includes(32));for(const p of G.all)G.h[p]=G.h[p].filter(c=>crk(c)!==7).sort(cSort.su);G.ps=Object.fromEntries(G.all.map(p=>[p,G.c.pass]));G.fin=[];G.bad=[];G.phase='play';G.cur=f;cSay(G,`7を並べた。{${f}}から（♦7を持っていた人）`,'deal')},
  can(G,c){const r=crk(c);if(G.tb.includes(c))return false;return r<7?G.tb.includes(c+1):r>7&&G.tb.includes(c-1)||(G.c.tun&&(r===13&&G.tb.includes(c-12)&&this.full(G,csu(c),1)||r===1&&G.tb.includes(c+12)&&this.full(G,csu(c),0)))},
  full:(G,s,lo)=>[0,1,2,3,4,5].every(i=>G.tb.includes(s*13+(lo?i:12-i))),
  live:(G,p)=>!G.fin.includes(p)&&!G.bad.includes(p),
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));if(G.phase!=='play'||G.cur!==p)return false;
    if(a.k==='pass'){if(G.ps[p]<=0){G.bad.push(p);G.tb.push(...G.h[p]);cSay(G,`{${p}}はパスを使い切って脱落。札を全部並べた`,'bad',{p});G.h[p]=[]}else{G.ps[p]--;coS(G,p,'pa');cSay(G,`{${p}}：パス（あと${G.ps[p]}回）`,'pass',{p})}}
    else if(a.k==='play'){if(!G.h[p].includes(a.c)||!this.can(G,a.c))return false;G.h[p]=G.h[p].filter(c=>c!==a.c);G.tb.push(a.c);cSay(G,`{${p}}：${ctx_(a.c)}`,'card',{p,c:[a.c]});if(!G.h[p].length){G.fin.push(p);cSay(G,`{${p}}が${G.fin.length}位であがり！`,'win')}}else return false;
    const l=G.all.filter(x=>this.live(G,x));if(l.length<2){cRank(G,[...G.fin,...l,...[...G.bad].reverse()],'');return true}G.cur=cNext(G,p,x=>this.live(G,x));return true},
  bot(G,p){const m=G.h[p].filter(c=>this.can(G,c));if(!m.length)return{k:'pass'};const sc=c=>{const r=crk(c),d=r<7?-1:1;let s=0;for(let x=c+d;csu(x)===csu(c)&&x>=0&&x<52&&(r<7?crk(x)<r:crk(x)>r);x+=d)s+=G.h[p].includes(x)?2:-1;return s+(r===1||r===13?3:0)+Math.random()};const b=m.sort((x,y)=>sc(y)-sc(x))[0];if(G.ps[p]>1&&sc(b)<-3&&Math.random()<.35)return{k:'pass'};return{k:'play',c:b}},
  view(G,p){return cView(G,p,{tb:G.tb,ps:G.ps,bad:G.bad,can:G.cur===p&&G.phase==='play'?G.h[p].filter(c=>this.can(G,c)):[]})}
};

/* ---------- ダウト ---------- */
GAMES.doubt={...cCommon,
  init(solo,duo,c){const G=cBase('doubt',solo,duo,c);this.deal(G);return G},
  deal(G){cDeal(G,deck_());for(const p of G.all)G.h[p].sort(cSort.rk);G.pile=[];G.last=null;G.want=1;G.res=null;G.fin=[];G.phase='play';G.cur=G.all.find(p=>G.h[p].includes(0));cSay(G,`{${G.cur}}がAから始める`,'deal')},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));
    if(G.phase==='play'){if(G.cur!==p||a.k!=='play')return false;const v=[...new Set(a.v||[])];if(!v.length||v.length>4||!v.every(c=>G.h[p].includes(c)))return false;G.h[p]=G.h[p].filter(c=>!v.includes(c));G.pile.push(...v);G.last={p,v,r:G.want};G.res=null;G.ok={};G.phase='call';G.cur=null;G.end=Date.now()+G.c.wait*1000;cSay(G,`{${p}}：「${RKT[G.want]}」を${v.length}枚`,'card',{p});return true}
    if(G.phase!=='call'||p===G.last.p||!G.all.includes(p))return false;
    if(a.k==='ok'){G.ok[p]=1;if(G.all.every(x=>x===G.last.p||G.ok[x]))this.pass(G);return true}
    if(a.k!=='doubt')return false;const l=G.last,lie=l.v.some(c=>crk(c)!==l.r),to=lie?l.p:p;G.res={by:p,p:l.p,v:l.v,lie,to,n:G.pile.length,r:l.r};coS(G,p,lie?'hit':'mis');if(lie)coS(G,l.p,'ca');G.h[to]=[...G.h[to],...G.pile].sort(cSort.rk);G.pile=[];cSay(G,`{${p}}「ダウト！」　${lie?`うそだった。{${l.p}}が${G.res.n}枚引き取る`:`本当だった。{${p}}が${G.res.n}枚引き取る`}`,lie?'boom':'bad',{p});this.go(G);return true},
  pass(G){if(G.last.v.some(c=>crk(c)!==G.last.r))coS(G,G.last.p,'li');this.go(G)},
  go(G){const p=G.last.p;if(!G.h[p].length){const o=[...G.all].sort((a,b)=>G.h[a].length-G.h[b].length);cRank(G,o,'');G.why='手札をなくした人が出た';return}G.want=G.want%13+1;G.phase='play';G.cur=cNext(G,p,()=>1)},
  time(G,now){if(G.phase!=='call'||now<G.end)return false;this.pass(G);return true},
  waiting(G){return G.phase==='call'?G.all.filter(p=>p!==G.last.p&&!G.ok[p]):cCommon.waiting(G)},
  bot(G,p){const h=G.h[p];if(G.phase==='call'){const l=G.last,m=h.filter(c=>crk(c)===l.r).length,left=G.h[l.p].length;if(m+l.v.length>4)return{k:'doubt'};const q=(l.v.length-1)*.09+m*.05+(left===0?.75:left<3?.25:0)+.03;return{k:Math.random()<q?'doubt':'ok'}}
    const m=h.filter(c=>crk(c)===G.want);if(m.length)return{k:'play',v:Math.random()<.12&&h.length>m.length?[...m,pick(h.filter(c=>!m.includes(c)))].slice(0,4):m};const far=[...h].sort((a,b)=>((crk(b)-G.want+13)%13)-((crk(a)-G.want+13)%13));return{k:'play',v:far.slice(0,Math.random()<.25?2:1)}},
  view(G,p){return cView(G,p,{want:G.want,pile:G.pile.length,last:G.last?{p:G.last.p,n:G.last.v.length,r:G.last.r,v:p==='god'?G.last.v:null}:null,res:G.res,ok:G.ok,left:G.phase==='call'?Math.max(0,G.end-Date.now()):0,wait:G.c.wait*1000,...(G.phase==='show'?{hs:G.h}:{})})}
};

/* ---------- 神経衰弱 ---------- */
GAMES.shinkei={...cCommon,
  init(solo,duo,c){const G=cBase('shinkei',solo,duo,c);this.deal(G);G.cur=pick(G.all);return G},
  deal(G){const rs=shuf([...Array(26).keys()]).slice(0,G.c.pairs).flatMap(i=>{const r=i%13,s=i<13?[0,3]:[1,2];return[s[0]*13+r,s[1]*13+r]});G.t=shuf(rs).map(c=>({c,by:null}));G.op=[];G.mem={};G.pr=Object.fromEntries(G.all.map(p=>[p,0]));G.sd=1+rint(1e9);G.phase='play';G.cur=G.cur||pick(G.all);G.h={};cSay(G,`{${G.cur}}から。2枚めくって、同じ数字ならもらえる`,'deal')},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));if(G.phase!=='play'||G.cur!==p||a.k!=='flip'||G.op.length>1)return false;const x=G.t[a.i];if(!x||x.by||G.op.includes(a.i))return false;G.op.push(a.i);for(const b of G.all)if(isBot(b)&&Math.random()<G.c.lv)(G.mem[b]=G.mem[b]||{})[a.i]=1;cSay(G,`{${p}}：${ctx_(x.c)}`,'flip',{p});
    if(G.op.length===2){const[i,j]=G.op;if(crk(G.t[i].c)===crk(G.t[j].c)){G.t[i].by=G.t[j].by=p;G.pr[p]++;coS(G,p,'pa');G.st=(G.st||0)+1;cSay(G,`{${p}}が${RKT[crk(x.c)]}をそろえた！${G.st>1?`　${G.st}れんぞく`:''}`,'pair',{p});G.op=[];if(G.t.every(t=>t.by)){const o=[...G.all].sort((a,b)=>G.pr[b]-G.pr[a]);cRank(G,o,'');const v=G.gain;for(const q of G.all){G.pts[q]+=G.pr[q]-v[q];v[q]=G.pr[q]}G.why='全部めくった'}}else{G.st=0;G.until=Date.now()+G.c.show*1000}}return true},
  time(G,now){if(G.phase!=='play'||G.op.length<2||now<G.until)return false;G.op=[];G.cur=cNext(G,G.cur,()=>1);return true},
  waiting(G){return G.op.length>1?[]:cCommon.waiting(G)},
  bot(G,p){const m=G.mem[p]||{},o=G.t.map((t,i)=>i).filter(i=>!G.t[i].by&&!G.op.includes(i)),kn=o.filter(i=>m[i]);if(G.op.length){const r=crk(G.t[G.op[0]].c),i=kn.find(i=>crk(G.t[i].c)===r);return{k:'flip',i:i??pick(o.filter(i=>!m[i]).length?o.filter(i=>!m[i]):o)}}
    for(const i of kn)if(kn.some(j=>j!==i&&crk(G.t[j].c)===crk(G.t[i].c)))return{k:'flip',i};const u=o.filter(i=>!m[i]);return{k:'flip',i:pick(u.length?u:o)}},
  view(G,p){return cView(G,p,{t:G.t.map((t,i)=>({by:t.by,c:t.by||G.op.includes(i)||G.over||p==='god'?t.c:null,o:G.op.includes(i)?1:0})),pr:G.pr,sd:G.sd,n:null,hand:null})}
};

/* ---------- ページワン ---------- */
GAMES.page={...cCommon,
  init(solo,duo,c){const G=cBase('page',solo,duo,c);this.deal(G);G.cur=pick(G.all);return G},
  deal(G){G.d=cDeal(G,deck_(G.c.jk),Math.min(G.c.hand,Math.floor(40/G.all.length)));for(const p of G.all)G.h[p].sort(cSort.su);G.p=[];do{const t=G.d.pop();G.p=[...G.p,t];if(crk(t)&&![1,2,8,11].includes(crk(t))&&t<52)break}while(1);if(G.p.length>1){G.d=shuf([...G.d,...G.p.slice(0,-1)]);G.p=G.p.slice(-1)}G.suit=null;G.dir=1;G.add=0;G.one=null;G.fin=[];G.drew=0;G.phase='play';G.cur=G.cur||pick(G.all);cSay(G,`{${G.cur}}から。同じマークか同じ数字を出す`,'deal')},
  can(G,c){const t=G.p.at(-1);if(G.add)return crk(c)===2||c>51;if(c>51||crk(c)===8)return true;return csu(c)===(G.suit??csu(t))||crk(c)===crk(t)&&t<52},
  take(G,p,n){const o=[];for(let i=0;i<n;i++){if(!G.d.length){const t=G.p.pop();G.d=shuf(G.p);G.p=[t];if(!G.d.length)break}o.push(G.d.pop())}G.h[p]=[...G.h[p],...o].sort(cSort.su);return o.length},
  step(G,n=1){for(let i=0;i<n;i++){const l=G.all,k=l.indexOf(G.cur);G.cur=l[(k+G.dir+l.length)%l.length]}G.drew=0;if(G.one?.p===G.cur)G.one=null},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));if(G.phase!=='play'||!G.h[p])return false;
    if(a.k==='one'){if(G.one?.p!==p)return false;G.one=null;cSay(G,`{${p}}「ページワン！」`,'up',{p});return true}
    if(a.k==='catch'){if(!G.one||G.one.p===p)return false;const t=G.one.p;G.one=null;this.take(G,t,2);coS(G,p,'cat');cSay(G,`{${p}}「言ってない！」　{${t}}は2枚引く`,'bad',{p});return true}
    if(G.cur!==p)return false;
    if(a.k==='draw'){if(G.add){const n=G.add;G.add=0;this.take(G,p,n);cSay(G,`{${p}}が${n}枚引いた…`,'bad',{p});this.step(G)}else if(G.drew){cSay(G,`{${p}}：出せない`,'pass',{p});this.step(G)}else{this.take(G,p,1);G.drew=1;cSay(G,`{${p}}が1枚引いた`,'card',{p});if(!G.h[p].some(c=>this.can(G,c))){this.step(G)}}return true}
    if(a.k!=='play'||!G.h[p].includes(a.c)||!this.can(G,a.c))return false;const c=a.c,r=crk(c);if((r===8||c>51)&&!(a.s>=0&&a.s<4))return false;
    G.h[p]=G.h[p].filter(x=>x!==c);G.p.push(c);if(G.p.length>30&&G.d.length<8){G.d=shuf([...G.d,...G.p.slice(0,-6)]);G.p=G.p.slice(-6)}G.suit=r===8||c>51?a.s:null;cSay(G,`{${p}}：${ctx_(c)}${G.suit!=null?`　→　${SUT[G.suit]}`:''}`,'card',{p,c:[c]});if(G.one?.p===p)G.one=null;
    if(!G.h[p].length){cRank(G,[...G.all].sort((x,y)=>G.h[x].length-G.h[y].length),'');G.why='手札をなくした人が出た';return true}
    if(G.h[p].length===1)G.one={p,at:Date.now()};
    let s=1;if(r===2){G.add+=2;coS(G,p,'atk');cSay(G,`次の人は${G.add}枚！`,'boom')}else if(c>51){G.add+=4;coS(G,p,'atk',2);cSay(G,`ジョーカー！　次の人は${G.add}枚`,'boom')}else if(r===11){s=2;cSay(G,'J：1人とばし','cut')}else if(r===1&&G.all.length>2){G.dir=-G.dir;cSay(G,'A：逆回り','cut')}else if(r===1)s=2;
    this.step(G,s);return true},
  time(G,now){if(G.phase!=='play'||!G.one)return false;const o=G.one;if(isBot(o.p)){if(now-o.at<900||o.sk&&now-o.at<4500)return false;if(!o.sk&&Math.random()<.2){o.sk=1;return false}return this.act(G,o.p,{k:'one'})}const b=G.all.find(x=>isBot(x));if(b&&now-o.at>5200)return this.act(G,b,{k:'catch'});return false},
  bot(G,p){const m=G.h[p].filter(c=>this.can(G,c));if(!m.length)return{k:'draw'};const cnt=[0,1,2,3].map(s=>G.h[p].filter(c=>c<52&&csu(c)===s).length),sc=c=>(c>51?6:crk(c)===8?4:[2,11,1].includes(crk(c))?-1:0)-(c<52?cnt[csu(c)]*.4:0)+Math.random();const c=m.sort((a,b)=>sc(a)-sc(b))[0];return{k:'play',c,s:cnt.indexOf(Math.max(...cnt))}},
  view(G,p){return cView(G,p,{top:G.p.slice(-4),suit:G.suit,dir:G.dir,add:G.add,dk:G.d.length,one:G.one?.p||null,drew:G.drew,can:G.cur===p&&G.phase==='play'?G.h[p].filter(c=>this.can(G,c)):[],...(G.phase==='show'?{hs:G.h}:{})})}
};

/* ---------- ポーカー（5枚・交換1回） ---------- */
const PKN=['ハイカード','ワンペア','ツーペア','スリーカード','ストレート','フラッシュ','フルハウス','フォーカード','ストレートフラッシュ'];
function pkEval(h){const r=h.map(c=>(crk(c)+11)%13+2).sort((a,b)=>b-a),by={};r.forEach(x=>by[x]=(by[x]||0)+1);const g=Object.entries(by).map(([x,n])=>[n,+x]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]),fl=h.every(c=>csu(c)===csu(h[0]));let st=new Set(r).size===5&&r[0]-r[4]===4?r[0]:r.join()==='14,5,4,3,2'?5:0;
  const k=st&&fl?8:g[0][0]===4?7:g[0][0]===3&&g[1][0]===2?6:fl?5:st?4:g[0][0]===3?3:g[0][0]===2&&g[1][0]===2?2:g[0][0]===2?1:0;return{k,n:k===8&&st===14?'ロイヤルストレートフラッシュ':PKN[k],s:[k,...(st?[st]:g.map(x=>x[1]))]}}
const pkCmp=(a,b)=>{for(let i=0;i<6;i++){const d=(a.s[i]||0)-(b.s[i]||0);if(d)return d}return 0};
GAMES.poker={...cCommon,
  init(solo,duo,c){const G=cBase('poker',solo,duo,c);for(const p of G.all)G.pts[p]=c.chip;G.dl=rint(G.all.length);this.deal(G);return G},
  deal(G){G.in=G.all.filter(p=>G.pts[p]>0);G.d=deck_();G.dis=[];for(const p of G.all)G.h[p]=G.in.includes(p)?G.d.splice(0,5).sort(cSort.rk):[];G.put=Object.fromEntries(G.all.map(p=>[p,0]));G.fold=[];G.ch={};G.res=null;G.open=0;const an=Math.min(G.c.ante,...G.in.map(p=>G.pts[p]));for(const p of G.in)this.pay(G,p,an);G.st=1;G.nc=0;G.phase='play';G.dl=(G.dl+1)%G.all.length;cSay(G,`参加料${an}枚ずつ。${G.round}回戦`,'coin');this.bet(G)},
  pay(G,p,n){n=Math.min(n,G.pts[p]);G.pts[p]-=n;G.put[p]+=n;return n},
  live(G){return G.in.filter(p=>!G.fold.includes(p))},
  bet(G){G.acted=[];G.rs=0;G.lv=Math.max(...Object.values(G.put));const l=this.live(G).filter(p=>G.pts[p]>0);if(l.length<2&&l.every(p=>G.put[p]>=G.lv)){this.next(G);return}G.cur=cNext(G,G.all[G.dl],p=>l.includes(p))},
  next(G){G.cur=null;if(this.live(G).length<2)return this.show(G);if(G.nc<G.c.chg){G.nc++;G.st++;G.ch={};G.phase='draw';cSay(G,`いらない札を交換しよう${G.c.chg>1?`（${G.nc}/${G.c.chg}回目）`:''}`,'deal')}else this.show(G)},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>{if(G.all.filter(p=>G.pts[p]>0).length<2){G.max=G.round;rankOver(G,'チップが1人に集まった')}else this.deal(G)});
    if(G.phase==='draw'){if(a.k!=='chg'||G.ch[p]!=null||!this.live(G).includes(p))return false;const v=[...new Set(a.v||[])].filter(c=>G.h[p].includes(c));if(G.d.length<v.length){G.d.push(...shuf(G.dis));G.dis=[]}G.h[p]=[...G.h[p].filter(c=>!v.includes(c)),...G.d.splice(0,v.length)].sort(cSort.rk);G.dis.push(...v);G.ch[p]=v.length;cSay(G,`{${p}}：${v.length?`${v.length}枚交換`:'交換しない'}`,'card',{p});if(this.live(G).every(x=>G.ch[x]!=null)){G.phase='play';G.st++;this.bet(G)}return true}
    if(G.phase!=='play'||G.cur!==p)return false;const need=G.lv-G.put[p];
    if(a.k==='fold'){G.fold.push(p);cSay(G,`{${p}}：降りる`,'pass',{p})}
    else if(a.k==='call'){const n=this.pay(G,p,need);cSay(G,`{${p}}：${need?`${n}枚で受ける${G.pts[p]?'':'（全部！）'}`:'様子を見る'}`,need?'coin':'pass',{p})}
    else if(a.k==='raise'){if(G.rs>=4||G.pts[p]<=need)return false;const up=G.c.step*(a.m===2?2:1);this.pay(G,p,need+up);G.lv=Math.max(G.lv,G.put[p]);G.rs++;G.acted=[];coS(G,p,'ra');cSay(G,`{${p}}：${need?'さらに上げる':'賭ける'}（合計${G.put[p]}枚）`,'coin',{p})}else return false;
    G.acted.push(p);if(this.live(G).length<2){this.show(G);return true}const l=this.live(G).filter(x=>G.pts[x]>0&&(!G.acted.includes(x)||G.put[x]<G.lv));if(!l.length)this.next(G);else G.cur=cNext(G,p,x=>l.includes(x));return true},
  show(G){const l=this.live(G),ev=Object.fromEntries(l.map(p=>[p,pkEval(G.h[p])])),win=Object.fromEntries(G.all.map(p=>[p,0]));let put={...G.put};
    // 出したチップの少ない順に山を分ける
    while(Object.values(put).some(v=>v>0)){const m=Math.min(...Object.values(put).filter(v=>v>0)),who=G.all.filter(p=>put[p]>0),pot=m*who.length;who.forEach(p=>put[p]-=m);const e=l.filter(p=>who.includes(p)),c=e.length?e:l;let b=c.filter(p=>c.every(q=>pkCmp(ev[p],ev[q])>=0));b.forEach((p,i)=>win[p]+=Math.floor(pot/b.length)+(i<pot%b.length?1:0))}
    G.gain={};for(const p of G.all){G.pts[p]+=win[p];G.gain[p]=win[p]-G.put[p]}const w=l.filter(p=>l.every(q=>pkCmp(ev[p],ev[q])>=0)),alone=l.length<2;G.res={w,ev:alone?{}:Object.fromEntries(l.map(p=>[p,ev[p].n])),alone,pot:Object.values(G.put).reduce((a,b)=>a+b,0)};for(const p of w){coS(G,p,'wi');if(alone&&ev[p].k===0)coS(G,p,'bl')}G.fin=w;G.phase='show';G.cur=null;cSay(G,alone?`{${w[0]}}以外は全員降りた`:`${w.map(p=>`{${p}}`).join('と')}の勝ち！（${ev[w[0]].n}）`,'win')},
  waiting(G){return G.phase==='draw'?this.live(G).filter(p=>G.ch[p]==null):cCommon.waiting(G)},
  bot(G,p){const h=G.h[p],e=pkEval(h),cnt={};h.forEach(c=>cnt[crk(c)]=(cnt[crk(c)]||0)+1);
    if(G.phase==='draw'){if(e.k>3)return{k:'chg',v:e.k===7?h.filter(c=>cnt[crk(c)]===1).slice(0,0):[]};const su=[0,1,2,3].find(s=>h.filter(c=>csu(c)===s).length===4);if(e.k<2&&su!=null)return{k:'chg',v:h.filter(c=>csu(c)!==su)};let v=h.filter(c=>cnt[crk(c)]===1);if(e.k===0)v=[...h].sort((a,b)=>((crk(b)+11)%13)-((crk(a)+11)%13)).slice(2);return{k:'chg',v}}
    const need=G.lv-G.put[p],pow=e.k+(e.s[1]||0)/15,bl=Math.random();if(pow>2.600+G.rs*.7&&bl<.75||bl<.07)return G.rs<3&&G.pts[p]>need?{k:'raise',m:pow>4?2:1}:{k:'call'};if(!need)return{k:'call'};if(pow+Math.random()*1.3>.7+need/G.c.step*.45)return{k:'call'};return{k:'fold'}},
  view(G,p){const sh=G.phase==='show'||G.over,l=this.live(G);return cView(G,p,{put:G.put,pot:Object.values(G.put).reduce((a,b)=>a+b,0),lv:G.lv,need:G.put[p]!=null?Math.min(G.lv-G.put[p],G.pts[p]):0,can:G.rs<4,step:G.c.step,fold:G.fold,ch:G.ch,st:G.st,nc:G.nc,in:G.in,res:G.res,rank:G.h[p]?.length===5?pkEval(G.h[p]).n:null,hs:p==='god'||sh&&!G.res?.alone?Object.fromEntries(G.all.map(x=>[x,p==='god'||l.includes(x)?G.h[x]:[]])):null})}
};

/* ---------- ブラックジャック ---------- */
const bjV=h=>{let s=0,a=0;for(const c of h){const r=crk(c);s+=r===1?11:Math.min(10,r);if(r===1)a++}while(s>21&&a){s-=10;a--}return s};
GAMES.bj={...cCommon,
  init(solo,duo,c){const G=cBase('bj',solo,duo,c);for(const p of G.all)G.pts[p]=c.chip;G.d=[];this.deal(G);return G},
  deal(G){G.phase='bet';G.bt={};G.dn={};G.h={};G.dh=[];G.res=null;G.cur=null;if(G.d.length<G.all.length*6+12)G.d=shuf([...Array(104).keys()].map(i=>i%52));cSay(G,`${G.round}回戦。賭ける枚数を決めよう`,'deal')},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>{if(G.all.every(p=>G.pts[p]<=0)){G.max=G.round;rankOver(G,'全員のチップがなくなった')}else this.deal(G)});if(!G.all.includes(p))return false;
    if(G.phase==='bet'){if(a.k!=='bet'||G.bt[p]!=null||!(a.v>=0))return false;G.bt[p]=Math.min(Math.max(G.pts[p]>0?5:0,a.v|0),50,G.pts[p]);cSay(G,`{${p}}：${G.bt[p]}枚`,'coin',{p});if(G.all.every(x=>G.bt[x]!=null)){for(const x of G.all){G.h[x]=G.bt[x]?[G.d.pop(),G.d.pop()]:[];if(!G.bt[x]||bjV(G.h[x])===21)G.dn[x]=1}G.dh=[G.d.pop(),G.d.pop()];G.phase='hit';this.chk(G)}return true}
    if(G.phase!=='hit'||G.dn[p])return false;const h=G.h[p];
    if(a.k==='hit'||a.k==='dbl'){if(a.k==='dbl'){if(h.length!==2||G.pts[p]<G.bt[p]*2)return false;G.bt[p]*=2}h.push(G.d.pop());const v=bjV(h);cSay(G,`{${p}}：${a.k==='dbl'?'倍賭け！　':''}${ctx_(h.at(-1))}（${v}）${v>21?'　バースト！':''}`,v>21?'bad':'card',{p});if(v>=21||a.k==='dbl')G.dn[p]=1}
    else if(a.k==='stay'){G.dn[p]=1;cSay(G,`{${p}}：${bjV(h)}で止める`,'pass',{p})}else return false;this.chk(G);return true},
  chk(G){if(G.all.every(p=>G.dn[p])){G.phase='deal';G.until=Date.now()+1100;cSay(G,'親の番','deal')}},
  time(G,now){if(G.phase!=='deal'||now<G.until)return false;G.until=now+1000;const need=G.all.some(p=>G.bt[p]&&bjV(G.h[p])<=21&&!(G.h[p].length===2&&bjV(G.h[p])===21));if(!G.op){G.op=1;cSay(G,`親の伏せ札は${ctx_(G.dh[1])}（${bjV(G.dh)}）`,'flip');return true}
    if(need&&bjV(G.dh)<17){G.dh.push(G.d.pop());cSay(G,`親：${ctx_(G.dh.at(-1))}（${bjV(G.dh)}）${bjV(G.dh)>21?'　親がバースト！':''}`,bjV(G.dh)>21?'boom':'card');return true}
    G.op=0;const d=bjV(G.dh),dbj=d===21&&G.dh.length===2;G.gain={};G.res={};for(const p of G.all){const b=G.bt[p],v=bjV(G.h[p]),bj=v===21&&G.h[p].length===2;let g=0,t='見学';if(b){if(v>21)g=-b,t='バースト';else if(bj&&!dbj)g=Math.ceil(b*1.5),t='ブラックジャック！';else if(dbj&&!bj)g=-b,t='負け';else if(d>21||v>d)g=b,t='勝ち';else if(v<d)g=-b,t='負け';else t='引き分け'}G.gain[p]=g;G.pts[p]+=g;G.res[p]=t;if(g>0)coS(G,p,'wi');if(bj)coS(G,p,'bj')}G.phase='show';G.fin=G.all.filter(p=>G.gain[p]>0);cSay(G,G.fin.length?`${G.fin.map(p=>`{${p}}`).join('・')}が勝った！`:'親の総取り…',G.fin.length?'win':'bad');return true},
  waiting(G){return G.phase==='bet'?G.all.filter(p=>G.bt[p]==null):G.phase==='hit'?G.all.filter(p=>!G.dn[p]):[]},
  bot(G,p){if(G.phase==='bet')return{k:'bet',v:pick([5,10,10,20,30])};const v=bjV(G.h[p]),d=Math.min(10,crk(G.dh[0])||11);if(G.h[p].length===2&&(v===10||v===11)&&d<10&&G.pts[p]>=G.bt[p]*2)return{k:'dbl'};return{k:v<12||v<17&&(d>6||d===1)?'hit':'stay'}},
  view(G,p){const op=G.op||G.phase==='show'||p==='god'||G.over;return cView(G,p,{hs:G.h,bt:G.bt,dn:G.dn,dh:G.dh.map((c,i)=>i===1&&!op?null:c),dv:G.dh.length?op?bjV(G.dh):bjV([G.dh[0]]):0,val:Object.fromEntries(G.all.map(x=>[x,G.h[x]?bjV(G.h[x]):0])),res:G.res})}
};

/* ---------- スピード ---------- */
GAMES.speed={...cCommon,
  init(solo,duo,c){const G=cBase('speed',solo,duo.slice(0,1),c);G.w=Object.fromEntries(G.all.map(p=>[p,0]));this.deal(G);return G},
  deal(G){const s=shuf([[0,3],[1,2]]);G.d={};G.all.forEach((p,i)=>{const l=shuf(s[i].flatMap(x=>range13.map(r=>x*13+r)));G.h[p]=l.splice(0,4);G.d[p]=l});G.c2=[null,null];G.phase='ready';G.until=Date.now()+3200;G.cnt=0;cSay(G,'せーの…','deal')},
  ok:(a,b)=>{const d=Math.abs(crk(a)-crk(b));return d===1||d===12},
  can(G,p){return G.h[p].some(c=>c!=null&&G.c2.some(t=>t!=null&&this.ok(c,t)))},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));if(G.phase!=='play'||a.k!=='play'||!G.h[p])return false;const c=G.h[p][a.i],j=a.j;if(c==null||!(j===0||j===1)||!this.ok(c,G.c2[j]))return false;G.c2[j]=c;G.cnt++;G.mv={id:G.lid+1,p,i:a.i,j,c};G.h[p][a.i]=G.d[p].length?G.d[p].pop():null;cSay(G,`{${p}}：${ctx_(c)}`,'card',{p,c:[c]});
    if(G.h[p].every(x=>x==null)){G.w[p]++;const o=[p,G.all.find(x=>x!==p)];G.fin=o;G.gain={[p]:1,[o[1]]:0};G.pts[p]++;G.phase='show';cSay(G,`{${p}}が出しきった！`,'win');return true}this.st(G);return true},
  st(G){if(!G.all.some(p=>this.can(G,p))){G.phase='stuck';G.until=Date.now()+1900;cSay(G,'どちらも出せない。せーの…','deal')}},
  time(G,now){if(G.phase!=='ready'&&G.phase!=='stuck'||now<G.until)return false;G.all.forEach((p,i)=>{if(G.d[p].length)G.c2[i]=G.d[p].pop();else{const k=G.h[p].findIndex(c=>c!=null);if(k>=0&&G.all.every(q=>!G.d[q].length)){G.c2[i]=G.h[p][k];G.h[p][k]=null}}});G.phase='play';cSay(G,'スピード！','boom');for(const p of G.all)if(G.h[p].every(x=>x==null)){G.w[p]++;const o=[p,G.all.find(x=>x!==p)];G.fin=o;G.gain={[p]:1,[o[1]]:0};G.pts[p]++;G.phase='show';cSay(G,`{${p}}が出しきった！`,'win');return true}this.st(G);return true},
  waiting(G){return G.phase==='play'?G.all.filter(p=>this.can(G,p)):[]},
  bot(G,p){for(const j of shuf([0,1]))for(const i of shuf([0,1,2,3]))if(G.h[p][i]!=null&&G.c2[j]!=null&&this.ok(G.h[p][i],G.c2[j]))return{k:'play',i,j};return null},
  view(G,p){return cView(G,p,{hs:G.h,c2:G.c2,dk:Object.fromEntries(G.all.map(x=>[x,G.d[x].length])),mv:G.mv,n:Object.fromEntries(G.all.map(x=>[x,G.d[x].length+G.h[x].filter(c=>c!=null).length])),left:Math.max(0,(G.until||0)-Date.now())})}
};
const range13=[...Array(13).keys()];

Object.assign(GAMES.fugo,{aw:[['革命家','rv',n=>`${n}回`],['大富豪','top',n=>`${n}回`],['反則王','fo',n=>`${n}回`]]});
GAMES.baba.aw=[['ペア名人','pa',n=>`${n}組そろえた`],['ババを引いた回数','jo',n=>`${n}回`]];
GAMES.shichi.aw=[['パス魔','pa',n=>`${n}回パス`]];
GAMES.doubt.aw=[['名探偵','hit',n=>`うそを${n}回見抜いた`],['ポーカーフェイス','li',n=>`うそが${n}回通った`],['早とちり','mis',n=>`${n}回まちがえた`]];
GAMES.shinkei.aw=[['記憶の達人','pa',n=>`${n}組`]];
GAMES.page.aw=[['いじわる大賞','atk',n=>`${n}回引かせた`],['地獄耳','cat',n=>`言い忘れを${n}回見つけた`]];
GAMES.poker.aw=[['大勝負師','ra',n=>`${n}回上げた`],['はったり名人','bl',n=>`役なしで${n}回勝った`],['勝ち頭','wi',n=>`${n}回勝った`]];
GAMES.bj.aw=[['21の申し子','bj',n=>`ブラックジャック${n}回`],['勝ち頭','wi',n=>`${n}回勝った`]];
