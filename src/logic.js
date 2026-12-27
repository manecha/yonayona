/* ===== ルール部分（画面とは独立） ===== */
const rint=n=>Math.floor(Math.random()*n), pick=a=>a[rint(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const other=(G,p)=>G.duo.find(x=>x!==p),others=(G,p)=>G.duo.filter(x=>x!==p);
const isBot=p=>String(p).startsWith('cpu');
const GAMES={};

/* ---------- 1. 怪盗と警備員 ---------- */
const TH={W:4,H:5,TURNS:18,NEED:3,TRE:6,GS:1,FAKE:2};
const ROOMS=['エジプト','鏡の間','時計','温室','図書室','甲冑','人形','絵画','大広間','水槽','化石','楽器','厨房','中庭','倉庫','星座','仮面','茶室','剥製','宝飾'];
function bfs(adj,s){const d=Array(adj.length).fill(99);d[s]=0;const q=[s];for(let i=0;i<q.length;i++)for(const n of adj[q[i]])if(d[n]===99){d[n]=d[q[i]]+1;q.push(n)}return d}
const dcache=new Map;
function dists(adj){const k=JSON.stringify(adj);if(!dcache.has(k)){if(dcache.size>50)dcache.clear();dcache.set(k,adj.map((_,i)=>bfs(adj,i)))}return dcache.get(k)}
function thPaths(adj,from,ban){const out=[[]],seen={};for(const a of adj[from]){if(ban.includes(a))continue;out.push([a]);for(const b of adj[a])if(b!==from&&!ban.includes(b))out.push([a,b])}return out}
// r から上下左右に、通路が続くかぎりまっすぐ見える部屋（自分の部屋も含む）
const lineRooms=(adj,r)=>{const o=[r];for(const d of[-4,1,4,-1]){let c=r;while(adj[c].includes(c+d)){c+=d;o.push(c)}}return o};
const lineLen=(adj,r,d)=>{let c=r,n=1;while(adj[c].includes(c+d)){c+=d;n++}return n};
GAMES.thief={
  init(solo,duo,c){
    const N=TH.W*TH.H;let adj,exits,tre,g0,tries=0;const need=c.need,nt=c.tre;
    for(;;){
      let E=[];for(let i=0;i<N;i++){if(i%TH.W<TH.W-1)E.push([i,i+1]);if(i+TH.W<N)E.push([i,i+TH.W])}
      adj=[...Array(N)].map(()=>[]);E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a)});
      // まっすぐ4部屋以上つながる所がなくなるまで壁を入れる（行き止まりは3つまで）
      let extra=rint(3);const maxEnd=pick([0,1,2,2,3]);for(const [a,b] of shuf(E)){const long=lineRooms(adj,a).filter(x=>b-a===1?Math.floor(x/4)===Math.floor(a/4):x%4===a%4).length>=4;if(!long&&extra<=0)continue;const ends=adj.filter(x=>x.length<2).length+(adj[a].length===2)+(adj[b].length===2);if(ends>maxEnd||adj[a].length<2||adj[b].length<2)continue;
        const t=adj.map(x=>[...x]);t[a]=t[a].filter(x=>x!==b);t[b]=t[b].filter(x=>x!==a);if(bfs(t,0).some(x=>x===99))continue;adj=t;if(!long)extra--}
      if(adj.some((_,i)=>lineLen(adj,i,1)>=4||lineLen(adj,i,4)>=4))continue;
      const D=dists(adj);g0=[9,10,9,10].slice(0,duo.length);
      const border=[...Array(N).keys()].filter(i=>i%4===0||i%4===3||i<4||i>=16);
      exits=[];for(const i of shuf(border))if(exits.length<3&&adj[i].length>1&&g0.every(g=>D[g][i]>=2)&&exits.every(e=>D[e][i]>=4))exits.push(i);
      if(exits.length<3)continue;
      tre=[];for(const i of shuf([...Array(N).keys()]))if(tre.length<nt&&!exits.includes(i)&&!g0.includes(i)&&tre.every(e=>D[e][i]>=(++tries>4000?1:2)))tre.push(i);
      if(tre.length<nt)continue;break;
    }
    const names=shuf(ROOMS),warp=adj.map((a,i)=>exits.includes(i)?[...new Set([...a,...exits.filter(e=>e!==i)])]:a),at=c.warp==='no'?adj:warp,ag=c.warp==='all'?warp:adj; // at:怪盗の道 ag:警備員の道
    return {g:'thief',solo,duo,phase:'place',turn:1,c,max:c.turns,need,adj,at,ag,names,exits,tre:tre.map((r,i)=>({r,taken:0,big:c.big&&i===nt-1?1:0})),t:null,loot:0,dog:c.dog?pick([...Array(N).keys()].filter(r=>!exits.includes(r)&&!g0.includes(r))):null,fake:c.fake,quant:c.quant,pend:null,
      gd:Object.fromEntries(duo.map((p,i)=>[p,{r:g0[i],cam:c.cam,torch:c.torch,plan:null,near:false,res:[]}])),log:[],hist:[],bel:null,over:null};
  },
  act(G,p,a){
    const g=G.duo.map(x=>G.gd[x].r),D=dists(G.ag);
    if(p===G.solo){
      if(G.phase==='place'&&a.k==='start'&&G.exits.includes(a.r)){G.t=a.r;G.entry=a.r;G.bel=[...G.exits];G.phase='thief';return true}
      const qu=a.k==='quant';if(G.phase!=='thief'||a.k!=='move'&&!qu||qu&&!G.quant)return false;
      let c=G.t;const path=qu?[pick([...G.adj.keys()].filter(r=>r!==G.t&&!g.includes(r)))]:(a.path||[]).slice(0,G.c.run?2:1);
      if(qu){G.quant--;c=path[0]}else for(const r of path){if(!G.at[c].includes(r)||g.includes(r))return false;c=r}
      const noises=[];if(path.length===2)noises.push(G.t);
      if(a.fake!=null&&G.fake&&a.fake>=0&&a.fake<20){G.fake--;noises.push(a.fake)}
      const from=G.t;G.t=c;let theft=null;
      const tr=G.tre.find(x=>x.r===c&&!x.taken);if(tr&&!qu&&a.steal!==false){tr.taken=1;G.loot+=tr.big?2:1;theft=c;coS(G,p,'st',tr.big?2:1)}const big=theft!=null&&tr.big;
      const known=G.c.delay?G.pend:theft;G.pend=G.c.delay&&!big?theft:null;const bark=G.dog!=null&&(qu?c===G.dog:path.includes(G.dog)||c===G.dog)?G.dog:null; // 盗難に気づくのは1ターン後（設定で変わる）
      G.belPrev=noises.length?null:[...G.bel];thBelief(G,noises,G.c.delay?known:null);if((!G.c.delay||big)&&theft!=null)G.bel=[theft];if(qu){G.belPrev=null;G.bel=[...G.adj.keys()].filter(r=>!g.includes(r))}
      if(bark!=null){coS(G,p,'bk');if(bark===c){G.belPrev=null;G.bel=[c]}}
      G.log.push({turn:G.turn,noises:shuf(noises),theft:known??null,...(big?{big:c}:{}),...(bark!=null?{bark}:{}),...(qu?{quant:1}:{})});
      G.hist.push({turn:G.turn,from,t:[...path],theft,fake:a.fake??null,g:{},...(qu?{quant:1}:{})});
      if(G.loot>=G.need&&G.exits.includes(c)){G.over={win:'solo',why:`${G.names[c]}の出口から、宝${G.loot}個を持って逃げ切った`};G.phase='over';return true}
      for(const x of G.duo){const q=G.gd[x];q.near=G.c.hear>0&&path.length>0&&D[q.r][G.t]<=G.c.hear;q.plan=null}
      if(G.c.hear){const known=G.duo.filter(x=>isBot(x)||G.duo.every(isBot));for(const x of known){const q=G.gd[x];if(!q.near&&!path.length)continue;const f=G.bel.filter(r=>(D[q.r][r]<=G.c.hear)===q.near||!q.near&&G.belPrev?.includes(r));if(f.length)G.bel=f}}
      G.phase='guards';return true;
    }
    if(G.phase!=='guards'||!G.gd[p])return false;
    const q=G.gd[p];
    if(a.k==='cam'){if(!q.cam||!(a.r>=0&&a.r<20))return false;q.cam--;const hit=D[a.r][G.t]<=1;q.res.push({turn:G.turn,r:a.r,hit});
      if(isBot(p)||others(G,p).some(isBot)){const f=G.bel.filter(r=>(D[a.r][r]<=1)===hit);if(f.length)G.bel=f}
      G.log.push({turn:G.turn,cam:p});return true}
    if(a.k==='torch'){if(!q.torch)return false;q.torch--;const rooms=lineRooms(G.adj,q.r),hit=rooms.includes(G.t);q.res.push({turn:G.turn,torch:1,r:q.r,rooms,hit,at:hit?G.t:null});
      if(isBot(p)||others(G,p).some(isBot)){const f=hit?[G.t]:G.bel.filter(r=>!rooms.includes(r));if(f.length)G.bel=f}
      G.log.push({turn:G.turn,torch:p,r:q.r,rooms});return true}
    if(a.k==='undo'){q.plan=null;return true}
    if(a.k!=='move')return false;
    let c=q.r;const path=(a.path||[]).slice(0,G.c.gs);for(const r of path){if(!G.ag[c].includes(r))return false;c=r}
    q.plan=path;
    if(G.duo.every(x=>G.gd[x].plan)){
      let by=null;const swept=[];
      for(const x of G.duo){const z=G.gd[x];swept.push(z.r,...z.plan);G.hist[G.hist.length-1].g[x]=[z.r,...z.plan];if(z.plan.includes(G.t))by=by||x;if(z.plan.length)z.r=z.plan[z.plan.length-1];z.plan=null}
      G.bel=G.bel.filter(r=>!swept.includes(r));
      if(G.dog!=null&&!by&&Math.random()<.75)G.dog=pick(G.adj[G.dog].filter(r=>!G.exits.includes(r)&&r!==G.t).concat(G.dog));
      if(by){coS(G,by,'by');G.over={win:'duo',by,why:`${G.names[G.t]}で怪盗を捕まえた`};G.phase='over';return true}
      G.turn++;
      if(G.turn>G.max){G.over={win:'duo',why:'夜が明けた。怪盗は逃げ切れなかった'};G.phase='over';return true}
      G.phase='thief';
    }
    return true;
  },
  view(G,p){
    const end=!!G.over,solo=p===G.solo,v={g:G.g,phase:G.phase,turn:G.turn,max:G.max,need:G.need,adj:G.adj,at:G.at,ag:G.ag,names:G.names,exits:G.exits,dog:G.dog,tre:G.tre.map(x=>({r:x.r,big:x.big,taken:x.taken&&(solo||end||x.r!==G.pend)?1:0})),loot:G.loot-(solo||end||G.pend==null?0:1),log:G.log.slice(-14),
      gd:Object.fromEntries(G.duo.map(x=>[x,{r:G.gd[x].r,cam:G.gd[x].cam,torch:G.gd[x].torch,done:!!G.gd[x].plan}]))};
    if(solo||end){v.t=G.t;v.fake=G.fake;v.quant=G.quant}
    if(G.gd[p]){const q=G.gd[p];v.near=q.near;v.res=q.res;v.plan=q.plan;const o=others(G,p).find(isBot);if(o)v.cpuNear={near:G.gd[o].near,res:G.gd[o].res}}
    if(end)v.hist=G.hist;
    return v;
  },
  waiting(G){return G.phase==='place'||G.phase==='thief'?[G.solo]:G.phase==='guards'?G.duo.filter(x=>!G.gd[x].plan):[]},
  bot(G,p){
    const D=dists(G.ag),DT=dists(G.at),gr=G.duo.map(x=>G.gd[x].r);
    if(p===G.solo){
      if(G.phase==='place')return{k:'start',r:pick(G.exits)};
      const left=G.tre.filter(x=>!x.taken).map(x=>x.r),goals=G.loot>=G.need?G.exits:left;
      let best=null,bs=-1e9;
      let rk=0;for(const path of thPaths(G.at,G.t,gr)){if(path.length>1&&!G.c.run)continue;
        const e=path.length?path[path.length-1]:G.t;const isT=left.includes(e);
        for(const steal of isT?[true,false]:[false]){
          const win=G.loot>=G.need&&G.exits.includes(e);
          let b=path.length===2?[G.t]:G.bel;let nb=new Set;
          for(const r of (path.length===2?[G.t]:b)){for(const x of thPaths(G.at,r,gr))if(x.length<=(path.length===2?2:1))nb.add(x.length?x[x.length-1]:r)}
          const md=Math.min(...gr.map(g=>D[g][e]));let size=(path.length?[...nb].filter(r=>gr.every((g)=>(D[g][r]<=1)===(D[g][e]<=1))).length:nb.size)||1;
          const risk=md>G.c.gs?0:Math.min(1,(gr.filter(g=>D[g][e]<=G.c.gs).length*(G.c.gs===1?1.2:2.4))/size);
          const nl=left.filter(r=>!(steal&&r===e)),g2=(G.loot+(steal?1:0)>=G.need)?G.exits:nl;
          const prog=Math.min(...g2.map(r=>DT[e][r]+(Math.min(...gr.map(g=>D[g][r]))<=1?2:0)));
          const s=(win?100:0)+(steal?left.length&&G.tre.find(t=>t.r===e).big?md>2?9:4:5:0)-(G.dog!=null&&path.length&&(path.includes(G.dog)||e===G.dog)&&!win?md<=3?14:7:0)-prog*(1+G.turn/14)-risk*16-(path.length===2?.6:0)-(md<=1?1.5:0)+Math.random()*.7;
          if(s>bs){bs=s;rk=risk;best={k:'move',path,steal}}
        }
      }
      if(G.quant&&rk>=.45)return{k:'quant'};
      if(G.fake&&best.steal&&Math.random()<.4||G.fake&&best.path.length===2&&Math.random()<.4)best.fake=pick([...Array(20).keys()].filter(r=>D[r][G.t]>=3));
      return best;
    }
    const q=G.gd[p];
    if(q.cam&&G.turn>4&&G.bel.length>=5&&G.bel.length<=12&&Math.random()<.5){let r=0,b=99;for(let i=0;i<20;i++){const n=Math.abs(G.bel.filter(x=>D[i][x]<=1).length-G.bel.length/2);if(n<b){b=n;r=i}}return{k:'cam',r}}
    if(q.torch&&G.turn>1){const L=lineRooms(G.adj,q.r).filter(r=>r!==q.r&&G.bel.includes(r)).length;if(L&&L/G.bel.length>=.28)return{k:'torch'}}
    const oqs=others(G,p).map(x=>G.gd[x]),cov=others(G,p).filter(x=>isBot(x)&&G.gd[x].plan).flatMap(x=>[G.gd[x].r,...G.gd[x].plan]),oes=oqs.map(q=>q.plan?(q.plan[q.plan.length-1]??q.r):q.r);
    const goal=G.loot>=G.need?G.exits:G.tre.filter(x=>!x.taken).map(x=>x.r);
    const w=r=>1+1.2/(1+Math.min(...goal.map(g=>D[g][r])));
    const B=G.bel.filter(r=>!cov.includes(r));let best=[],bs=-1e9;
    for(const path of thPaths(G.ag,q.r,[])){if(path.length>G.c.gs)continue;const e=path.length?path[path.length-1]:q.r;
      let s=0;for(const r of B)if(path.includes(r))s+=w(r);s=s/(B.length||1)*14;
      s-=B.reduce((n,r)=>n+D[e][r]*w(r),0)/(B.length||1);s-=.5*goal.reduce((n,r)=>n+Math.min(D[e][r],...oes.map(o=>D[o][r])),0)/goal.length;if(oes.includes(e))s-=1.5;s+=Math.random()*.4;
      if(s>bs){bs=s;best=path}}
    return{k:'move',path:best};
  }
};
function thBelief(G,noises,theft){
  const gr=G.duo.map(x=>G.gd[x].r);if(theft!=null)G.bel=[theft];
  const nb=new Set,run=noises.filter(r=>G.bel.includes(r));
  for(const r of run)for(const x of thPaths(G.at,r,gr))if(x.length===2)nb.add(x[1]);
  if(!noises.length||G.fakeSeen!==1&&noises.length===1||!run.length)for(const r of G.bel)for(const x of thPaths(G.at,r,gr))if(x.length<2)nb.add(x.length?x[0]:r);
  if(nb.size)G.bel=[...nb];
}

/* ---------- 2. 罠師の迷宮 ---------- */
const MZ={W:6,H:7,TRAPS:6,HEARTS:5,TURNS:18,WALLS:5};
const mxy=i=>[i%MZ.W,Math.floor(i/MZ.W)];
const orth=i=>{const[x,y]=mxy(i),o=[];if(y>0)o.push(i-MZ.W);if(x<MZ.W-1)o.push(i+1);if(y<MZ.H-1)o.push(i+MZ.W);if(x>0)o.push(i-1);return o};
const cheb=(a,b)=>{const[x,y]=mxy(a),[u,v]=mxy(b);return Math.max(Math.abs(x-u),Math.abs(y-v))};
const mzAdj=G=>[...Array(MZ.W*MZ.H).keys()].map(i=>G.walls.includes(i)?[]:orth(i).filter(j=>!G.walls.includes(j)));
function mzNoTrap(G){const s=new Set([...G.walls,G.exit,...G.keys.map(k=>k.r),...(G.ch||[]).map(k=>k.r),...(G.mum||[]).map(m=>m.h)]);for(const p of G.duo){s.add(G.start[p]);orth(G.start[p]).forEach(x=>s.add(x))}return s}
const mzBad=G=>[...G.walls,G.exit,...G.keys.filter(k=>!k.got).map(k=>k.r),...(G.ch||[]).filter(k=>!k.got).map(k=>k.r),...G.traps,...G.sw,...Object.values(G.pos),...(G.mum||[]).map(m=>m.r)];
GAMES.maze={
  init(solo,duo,c){
    const N=MZ.W*MZ.H,W=MZ.W;let G;const nt=c.traps,hearts=c.hearts;
    for(;;){
      const start=Object.fromEntries(duo.map((p,i)=>[p,N-W+({2:[0,5],3:[0,5,2],4:[0,5,2,3]})[duo.length][i]])),exit=2+rint(2);
      const keys=[{r:(2+rint(3))*W+rint(2),got:0},{r:(2+rint(3))*W+W-1-rint(2),got:0}];
      if(c.keys<2)keys.splice(rint(2),1);const free=shuf([...Array(N).keys()].filter(i=>i>=W&&i<N-W&&!keys.some(k=>k.r===i)));
      G={g:'maze',solo,duo,phase:'setup',turn:1,c,max:c.turns,hearts,hmax:hearts,walls:free.slice(0,c.walls),exit,keys,start,pos:{...start},ch:free.slice(c.walls,c.walls+c.chest).map(r=>({r,got:0})),mum:free.slice(c.walls+c.chest).filter(r=>r<4*W).slice(0,c.mum).map(r=>({r,h:r,z:1})),traps:[],sw:[],ns:c.sw,dark:c.dark,darkAt:0,stone:Object.fromEntries(duo.map(p=>[p,c.stone])),plan:{},ev:null,over:null,nt,hist:[]};
      G.nt=Math.max(1,Math.min(nt,N-mzNoTrap(G).size-c.sw-3));const a=mzAdj(G),d=bfs(a,N-W);if([...Array(N).keys()].some(i=>!G.walls.includes(i)&&(d[i]===99||a[i].length<2&&i!==exit)))continue;break;
    }
    return G;
  },
  act(G,p,a){
    if(p===G.solo&&G.phase==='setup'&&a.k==='setup'){
      const no=mzNoTrap(G),t=[...new Set(a.traps||[])],w=[...new Set(a.sw||[])];if(t.length!==G.nt||w.length!==G.ns||[...t,...w].some(x=>no.has(x)||!(x>=0&&x<MZ.W*MZ.H))||t.some(x=>w.includes(x)))return false;
      G.traps=t;G.sw=w;G.phase='play';if(!G.c.shift)G.plan[G.solo]={};return true}
    if(G.phase!=='play')return false;
    if(p===G.solo&&a.k==='dark'){if(!G.dark||G.darkAt>G.turn||G.turn>=G.max)return false;G.dark--;G.darkAt=G.turn+1;return true} // 停電は次のターンに起きる
    if(p===G.solo&&!G.c.shift)return false;
    if(p===G.solo){
      if(a.k==='shift'){const bad=mzBad(G);
        if(![...G.traps,...G.sw].includes(a.from)||!orth(a.from).includes(a.to)||bad.includes(a.to))return false;G.plan[p]={from:a.from,to:a.to}}
      else if(a.k==='skip')G.plan[p]={};else return false;
    }else if(G.pos[p]!=null&&a.k==='step'){if(a.to!==G.pos[p]&&(!orth(G.pos[p]).includes(a.to)||G.walls.includes(a.to)))return false;G.plan[p]={to:a.to}}
    else if(G.pos[p]!=null&&a.k==='stone'){if(!G.stone[p]||!orth(G.pos[p]).includes(a.to)||G.walls.includes(a.to))return false;G.plan[p]={stone:a.to}}
    else return false;
    if([G.solo,...G.duo].every(x=>G.plan[x])){
      const m=G.plan[G.solo],ev={turn:G.turn,hits:[],keys:[],stones:[],chest:[],swap:null,moved:m.from!=null?m:null},mv=t=>t===m.from?m.to:t;
      if(m.from!=null){G.traps=G.traps.map(mv);G.sw=G.sw.map(mv)}
      for(const x of G.duo){const t=G.plan[x].stone;if(t==null)continue;G.stone[x]--;const mm=G.mum.find(m=>m.r===t&&m.z<3),hit=G.traps.includes(t)||G.sw.includes(t)||!!mm;if(mm){mm.z=4;ev.mz=1}if(hit)coS(G,x,'so');G.traps=G.traps.filter(q=>q!==t);G.sw=G.sw.filter(q=>q!==t);ev.stones.push({p:x,r:t,hit})}
      const go=G.duo.filter(x=>G.plan[x].to!=null&&G.plan[x].to!==G.pos[x]);for(const x of go)G.pos[x]=G.plan[x].to;
      for(const x of go){const to=G.pos[x];
        if(G.traps.includes(to)){G.hearts--;coS(G,x,'hi');ev.hits.push({p:x,r:to,trick:m.to===to})}
        if(G.sw.includes(to))ev.swap={p:x,r:to,w:pick(others(G,x))};
        const k=G.keys.find(k=>k.r===to&&!k.got);if(k){k.got=1;coS(G,x,'ky');ev.keys.push(x)}
        const h=G.ch.find(k=>k.r===to&&!k.got);if(h){h.got=1;G.hearts++;G.hmax=Math.max(G.hmax,G.hearts);ev.chest.push(x)}}
      const on=go.map(x=>G.pos[x]);G.traps=G.traps.filter(t=>!on.includes(t));G.sw=G.sw.filter(t=>!on.includes(t));
      if(ev.swap){const a=ev.swap.p,b=ev.swap.w;[G.pos[a],G.pos[b]]=[G.pos[b],G.pos[a]]}
      // ミイラ：2ターンに1歩、一番近い人へ。さわられると体力がへり、棺にもどって眠る
      ev.mum=[];if(G.mum.length){const A=mzAdj(G),bite=m=>{const x=G.duo.find(x=>G.pos[x]===m.r&&(G.pos[x]!==G.exit||!G.keys.every(k=>k.got)));if(!x||m.z>0)return false;G.hearts--;coS(G,x,'mu');ev.mum.push({p:x,r:m.r});m.r=m.h;m.z=3;return true};
        for(const m of G.mum){if(bite(m))continue;if(m.z>0){m.z--;continue}if(G.turn%2)continue;const D=bfs(A,m.r),t=[...G.duo].filter(x=>D[G.pos[x]]<99).sort((a,b)=>D[G.pos[a]]-D[G.pos[b]])[0];if(!t)continue;const T=bfs(A,G.pos[t]),n=A[m.r].filter(c=>c!==G.exit&&!G.mum.some(q=>q!==m&&q.r===c)).sort((a,b)=>T[a]-T[b])[0];if(n==null)continue;m.r=n;if(G.traps.includes(n)){G.traps=G.traps.filter(q=>q!==n);m.z=4;ev.mt=n}else bite(m)}}
      G.plan=G.c.shift?{}:{[G.solo]:{}};G.ev=ev;G.turn++;
      if(G.hearts<=0)G.over={win:'solo',why:'探検隊の体力が尽きた'};
      else if(G.keys.every(k=>k.got)&&G.duo.every(x=>G.pos[x]===G.exit))G.over={win:'duo',why:`鍵を集めて、${G.turn-1}ターンで脱出した`};
      else if(G.turn>G.max)G.over={win:'solo',why:'ターン切れ。迷宮の扉が閉じた'};
      if(G.over)G.phase='over';
    }
    return true;
  },
  view(G,p){
    const v={g:G.g,phase:G.phase,turn:G.turn,max:G.max,hearts:G.hearts,hmax:G.hmax,walls:G.walls,exit:G.exit,keys:G.keys,pos:G.pos,start:G.start,ch:G.ch,mum:G.mum,nt:G.nt,ns:G.ns,stone:G.stone,ev:G.ev,done:Object.fromEntries([G.solo,...G.duo].map(x=>[x,!!G.plan[x]])),plan:G.plan[p]||null};
    const dk=G.phase==='play'&&G.darkAt===G.turn;v.darkNow=dk?1:0;if(p===G.solo||G.over){v.traps=G.traps;v.sw=G.sw;v.dark=G.dark;v.darkNext=G.darkAt>G.turn?1:0}
    else{const os=others(G,p),me=G.pos[p],near=t=>os.some(o=>cheb(t,G.pos[o])<=1),see=t=>!dk&&(os.some(isBot)?near(t)||cheb(t,me)<=1:near(t)&&cheb(t,me)>1);v.ev=G.ev&&{...G.ev,moved:null};
      v.traps=G.phase==='play'?G.traps.filter(see):[];v.sw=G.phase==='play'?G.sw.filter(see):[];
      v.blind=[...Array(MZ.W*MZ.H).keys()].filter(t=>!see(t));
      v.count=G.c.count&&!dk?[...G.traps,...G.sw].filter(t=>cheb(t,me)<=1).length:null}
    return v;
  },
  waiting(G){return G.phase==='setup'?[G.solo]:G.phase==='play'?[G.solo,...G.duo].filter(x=>!G.plan[x]):[]},
  steps(G,x){ // 目的地に近づく一歩の候補
    const a=mzAdj(G),left=G.keys.filter(k=>!k.got).map(k=>k.r);let goal=G.exit;
    if(left.length&&G.duo.length>2){const pool=[...G.duo];for(const k of left){const d=bfs(a,k);pool.sort((p,q)=>d[G.pos[p]]-d[G.pos[q]]);if(pool.shift()===x)goal=k}}
    else if(left.length){const o=other(G,x),d=bfs(a,G.pos[x]),e=bfs(a,G.pos[o]);
      if(left.length===2){const c1=d[left[0]]+e[left[1]],c2=d[left[1]]+e[left[0]];goal=c1<c2||c1===c2&&G.duo[0]===x?left[0]:left[1]}
      else goal=d[left[0]]<=e[left[0]]?left[0]:G.exit}
    const dg=bfs(a,goal),me=G.pos[x];return{goal,list:a[me].map(to=>({to,d:dg[to]-dg[me]})),stay:dg[me]===0};
  },
  bot(G,p){
    if(p===G.solo){
      if(G.phase==='setup'){const no=mzNoTrap(G),a=mzAdj(G);let c=[...Array(MZ.W*MZ.H).keys()].filter(i=>!no.has(i));
        const hot=i=>Math.min(...[G.exit,...G.keys.map(k=>k.r)].map(r=>cheb(i,r)));
        const o=c.map(i=>[i,hot(i)+Math.random()*2.2]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);return{k:'setup',traps:o.slice(0,G.nt),sw:o.slice(G.nt,G.nt+G.ns)}}
      if(G.dark&&G.darkAt<=G.turn&&G.turn>2&&G.turn<G.max&&Math.random()<.16)return{k:'dark'};
      const cand=[];const bad=mzBad(G);
      const pr={};for(const x of G.duo){const s=this.steps(G,x);if(s.stay)continue;const good=s.list.filter(o=>o.d<0),op=good.filter(o=>!G.traps.includes(o.to));
        const list=op.length?op:s.list.filter(o=>!G.traps.includes(o.to));list.forEach(o=>pr[o.to]=(pr[o.to]||0)+.85/list.length);good.filter(o=>G.traps.includes(o.to)).forEach(o=>pr[o.to]=(pr[o.to]||0)+.15)}
      cand.push([{k:'skip'},.15]);
      for(const f of G.traps)for(const t of orth(f))if(!bad.includes(t))cand.push([{k:'shift',from:f,to:t},(pr[t]||0)-(pr[f]||0)+Math.random()*.25]);
      return cand.sort((a,b)=>b[1]-a[1])[0][0];
    }
    const s=this.steps(G,p),me=G.pos[p];if(s.stay)return{k:'step',to:me};
    const dk=G.darkAt===G.turn,sure=s.list.filter(o=>o.d<0);if(!dk&&G.stone[p]&&sure.length&&sure.every(o=>G.traps.includes(o.to))&&Math.random()<.6)return{k:'stone',to:pick(sure).to};
    const sc=s.list.map(o=>[o.to,-o.d*1.1+(!dk&&G.traps.includes(o.to)?-2.6:0)-(!dk&&G.sw.includes(o.to)?.9:0)+(G.ch.some(k=>!k.got&&k.r===o.to)?1.2:0)-(orth(o.to).some(t=>G.traps.includes(t))?.55:0)-(G.mum.some(m=>m.z<2&&(m.r===o.to||orth(m.r).includes(o.to)&&!(G.turn%2)))?2.4:0)+Math.random()*1.3]);
    {const mm=G.mum.find(m=>m.z<1&&orth(me).includes(m.r));if(mm&&G.stone[p]&&Math.random()<.5)return{k:'stone',to:mm.r}}sc.push([me,-1.2-(G.mum.some(m=>m.z<1&&orth(m.r).includes(me)&&!(G.turn%2))?2.4:0)]);return{k:'step',to:sc.sort((a,b)=>b[1]-a[1])[0][0]};
  }
};

/* ---------- 3. いじわるブロック ---------- */
const BL={N:8,GOAL:8,HAND:3,PRE:4};
const PC=[ // [形, 出やすさ]
 ['#',1],['##',3],['#/#',3],['###',3],['#/#/#',3],['####',3],['#/#/#/#',3],['#####',2],['#/#/#/#/#',2],['##/##',4],['###/###/###',2],['###/###',2],['##/##/##',2],
 ['#./##',2],['.#/##',2],['##/#.',2],['##/.#',2],['#./#./##',2],['.#/.#/##',2],['###/#..',2],['###/..#',2],['.##/##.',2],['##./.##',2],['.#./###',2],['###/.#.',2],['#../#../###',2],['###/..#/..#',2],['.#./###/.#.',2],['#./.#',1]
].map(([s,w],i)=>{const rows=s.split('/'),c=[];rows.forEach((r,y)=>[...r].forEach((ch,x)=>ch==='#'&&c.push([y,x])));return{i,w,c,h:rows.length,l:rows[0].length}});
// 回したときの形も登録しておく（配られるのは上の一覧だけ）
const pkey=c=>c.map(x=>x.join()).sort().join('|'),PROT=[];
for(let i=0;i<PC.length;i++){const p=PC[i],c=p.c.map(([y,x])=>[x,p.h-1-y]),k=pkey(c);let j=PC.findIndex(q=>pkey(q.c)===k);if(j<0){j=PC.length;PC.push({i:j,w:0,c,h:p.l,l:p.h})}PROT[i]=j}
const rotsOf=i=>{const o=[i];let k=PROT[i];while(k!==i){o.push(k);k=PROT[k]}return o};
const spin1=k=>(k&7)*8+7-(k>>3),spinB=B=>{const o=Array(64).fill(0);B.forEach((v,k)=>o[spin1(k)]=v);return o}; // 盤を右へ90度
const PBAG=PC.flatMap(p=>Array(p.w).fill(p.i));
const canPut=(B,i,r,c)=>{const p=PC[i];return r>=0&&c>=0&&r+p.h<=8&&c+p.l<=8&&p.c.every(([y,x])=>!B[(r+y)*8+c+x])};
const spots=(B,i)=>{const o=[];for(let r=0;r<=8-PC[i].h;r++)for(let c=0;c<=8-PC[i].l;c++)if(canPut(B,i,r,c))o.push([r,c]);return o};
function putB(B,i,r,c,v=1){B=[...B];PC[i].c.forEach(([y,x])=>B[(r+y)*8+c+x]=v);const rows=[],cols=[];
  for(let k=0;k<8;k++){if([0,1,2,3,4,5,6,7].every(x=>B[k*8+x]))rows.push(k);if([0,1,2,3,4,5,6,7].every(y=>B[y*8+k]))cols.push(k)}
  const B0=[...B],z=k=>B[k]=B0[k]===20?9:0;rows.forEach(k=>{for(let x=0;x<8;x++)z(k*8+x)});cols.forEach(k=>{for(let y=0;y<8;y++)z(y*8+k)});return{B,rows,cols,n:rows.length+cols.length}}
function evalB(B){let s=0;for(let i=0;i<64;i++){const y=i>>3,x=i&7;if(B[i])s-=1;else{let n=0;for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]]){const u=y+a,v=x+b;if(u<0||v<0||u>7||v>7||B[u*8+v])n++}s-=n>=4?4:n===3?1.5:0}
    if(y<7&&!!B[i]!==!!B[i+8])s-=.45;if(x<7&&!!B[i]!==!!B[i+1])s-=.45}
  for(const i of [10,7,8,11,12])s+=Math.min(3,spots(B,i).length)*.9-(spots(B,i).length?0:4);return s}
const bestPut=(B,i)=>{let b=null,bs=-1e9;for(const[r,c]of spots(B,i)){const o=putB(B,i,r,c),s=evalB(o.B)+o.n*7+Math.random()*.5;if(s>bs){bs=s;b=[r,c]}}return[b,bs]};
GAMES.block={
  init(solo,duo,c){const each=n=>Object.fromEntries(duo.map(p=>[p,n]));const G={g:'block',solo,duo,phase:'give',turn:1,B:Array(64).fill(0),lines:0,c,goal:c.goal,hand:[],cur:null,curT:0,who:0,pass:each(c.pass),turnp:each(c.turn),rotOn:0,bombs:c.bomb,spin:c.spin,timer:c.timer,ice:c.ice,combo:0,curI:0,tm:[],pv:null,ev:null,eid:0,over:null};
    for(const i of shuf([...Array(64).keys()]).slice(0,c.pre))G.B[i]=9; // 最初から少し埋まっている
    while(G.hand.length<c.hand)G.hand.push(this.draw(G));return G},
  draw(G){let k;do k=pick(PBAG);while(G.hand.includes(k));return k},
  event(G,o){G.ev={n:0,rows:[],cols:[],...o,id:++G.eid}},
  // 今のブロックを置く手段が残っているか
  can(G,w){return spots(G.B,G.cur).length||G.pass[w]||G.bombs||((G.turnp[w]||G.rotOn)&&rotsOf(G.cur).some(i=>spots(G.B,i).length))},
  check(G){if(G.phase==='put'&&!this.can(G,G.duo[G.who])){G.over={win:'solo',why:'渡されたブロックを置ける場所がなくなった'};G.phase='over'}},
  defuse(G,cells){const n=G.tm.length;G.tm=G.tm.filter(t=>!t.cells.some(k=>cells.includes(k)));return n-G.tm.length},
  act(G,p,a){
    if(p===G.solo){if(G.phase!=='give')return false;
      if(a.k==='spin'){if(!G.spin)return false;G.spin--;G.B=spinB(G.B);G.tm=G.tm.map(t=>({...t,cells:t.cells.map(spin1)}));this.event(G,{spin:1});return true}
      if(a.k!=='give'||!(a.i>=0&&a.i<G.hand.length)||a.t&&!G.timer||a.f&&!G.ice||a.t&&a.f)return false;
      G.cur=G.hand.splice(a.i,1)[0];G.curT=a.t?1:0;if(a.t)G.timer--;G.curI=a.f?1:0;if(a.f){G.ice--;coS(G,p,'ic')}G.pv=null;G.rotOn=0;G.phase='put';this.check(G);return true}
    if(G.phase!=='put'||G.duo[G.who]!==p)return false;
    if(a.k==='pv'){G.pv=a.r==null?null:[a.r,a.c,a.b?1:0];return true}
    if(a.k==='turn'){if(!G.rotOn){if(!G.turnp[p])return false;G.turnp[p]--;G.rotOn=1}G.cur=PROT[G.cur];G.pv=null;return true}
    if(a.k==='bomb'){if(!G.bombs||!(a.r>=0&&a.c>=0&&a.r<=5&&a.c<=5))return false;const cells=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++)cells.push((a.r+y)*8+a.c+x);
      const gone=cells.filter(k=>G.B[k]);if(!gone.length)return false;G.bombs--;coS(G,p,'bo');G.B=G.B.map((v,k)=>cells.includes(k)?0:v);G.pv=null;this.event(G,{bomb:cells,def:this.defuse(G,gone)});this.check(G);return true}
    if(a.k==='pass'){if(!G.pass[p])return false;G.pass[p]--;coS(G,p,'ps');this.event(G,{pass:p});G.cur=null;G.curT=0;G.curI=0;G.pv=null;while(G.hand.length<Math.min(2,G.c.hand))G.hand.push(this.draw(G));G.phase='give';return true}
    if(a.k!=='put'||!canPut(G.B,G.cur,a.r,a.c))return false;
    const o=putB(G.B,G.cur,a.r,a.c,G.curI?20:G.who+1),mine=PC[G.cur].c.map(([y,x])=>(a.r+y)*8+a.c+x),cl=[...Array(64).keys()].filter(k=>o.rows.includes(k>>3)||o.cols.includes(k&7));
    G.B=o.B;G.combo=o.n?G.combo+1:0;const cb=G.c.cmb&&G.combo>1?1:0;G.lines+=o.n+cb;if(o.n)coS(G,p,'ln',o.n+cb);let def=this.defuse(G,cl),got=0,boom=[];
    if(o.n>=2&&G.c.dbl){G.bombs++;got=1}
    for(const t of G.tm)t.n--;
    if(G.curT){if(mine.some(k=>cl.includes(k)))def++;else G.tm.push({cells:mine,n:G.c.fuse})}
    if(G.lines<G.goal)for(const t of G.tm.filter(t=>t.n<=0)){ // 爆発：あちこちにがれきが落ちる
      let q=6;for(const k of shuf([...Array(64).keys()].filter(k=>!G.B[k]))){if(!q)break;const B=[...G.B];B[k]=9;const y=k>>3,x=k&7;if([0,1,2,3,4,5,6,7].every(i=>B[y*8+i])||[0,1,2,3,4,5,6,7].every(i=>B[i*8+x]))continue;G.B=B;boom.push(k);q--}}
    G.tm=G.tm.filter(t=>t.n>0);
    this.event(G,{p,rows:o.rows,cols:o.cols,n:o.n,def,got,boom,cb:cb?G.combo:0});G.cur=null;G.curT=0;G.curI=0;G.pv=null;G.rotOn=0;G.turn++;G.who=(G.who+1)%G.duo.length;
    if(G.lines>=G.goal){G.over={win:'duo',why:`${G.lines}列そろえた`};G.phase='over';return true}
    while(G.hand.length<G.c.hand)G.hand.push(this.draw(G));G.phase='give';return true},
  view(G,p){const v={g:G.g,phase:G.phase,turn:G.turn,B:G.B,lines:G.lines,goal:G.goal,cur:G.cur,curT:G.curT,curI:G.curI,ice:G.ice,combo:G.combo,who:G.duo[G.who],pass:G.pass,turnp:G.turnp,rotOn:G.rotOn,bombs:G.bombs,spin:G.spin,timer:G.timer,tm:G.tm,pv:G.pv,ev:G.ev};if(p===G.solo||G.over||G.c.open)v.hand=G.hand;return v},
  waiting(G){return G.phase==='give'?[G.solo]:G.phase==='put'?[G.duo[G.who]]:[]},
  best(G,B,i,tm){let b=null,bs=-1e9;for(const[r,c]of spots(B,i)){const o=putB(B,i,r,c);let s=evalB(o.B)+o.n*7+(o.n>1&&G.c.dbl?5:0)+Math.random()*.5;if(o.n)for(const t of tm)if(t.cells.some(k=>o.rows.includes(k>>3)||o.cols.includes(k&7)))s+=12/t.n;if(s>bs){bs=s;b=[r,c]}}return[b,bs]},
  bot(G,p){
    if(p===G.solo){const w=G.duo[G.who],free=(G.turnp[w]?1:0);const worst=B=>{let b=0,bs=1e9;G.hand.forEach((h,i)=>{const s=spots(B,h).length?this.best(G,B,h,[])[1]:(G.pass[w]||G.bombs||free?-60:-1000);if(s<bs){bs=s;b=i}});return[b,bs]};
      const[b,s]=worst(G.B);if(G.spin){const t=worst(spinB(G.B))[1];if(t<s-9||t<-500&&s>-500)return{k:'spin'}}return{k:'give',i:b,...(G.timer&&!G.tm.length&&Math.random()<.4?{t:1}:G.ice&&G.turn>2&&Math.random()<.4?{f:1}:{})}}
    const base=evalB(G.B),[b,s]=this.best(G,G.B,G.cur,G.tm);
    if(G.turnp[p]||G.rotOn){let bi=G.cur,q=s;for(const i of rotsOf(G.cur).slice(1)){const t=this.best(G,G.B,i,G.tm)[1];if(t>q+(G.rotOn?.6:b?9:0)){q=t;bi=i}}if(bi!==G.cur)return{k:'turn'}}
    if(G.bombs&&(!b||s<base-14||G.tm.some(t=>t.n<=1))){let m=null,q=-1e9;for(let r=0;r<6;r++)for(let c=0;c<6;c++){const cs=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++)cs.push((r+y)*8+c+x);if(!cs.some(k=>G.B[k]))continue;const B=G.B.map((v,k)=>cs.includes(k)?0:v),t=evalB(B)+(spots(B,G.cur).length?0:-50)+(G.tm.some(t=>t.cells.some(k=>cs.includes(k)))?10:0);if(t>q){q=t;m=[r,c]}}if(m)return{k:'bomb',r:m[0],c:m[1]}}
    if(!b||G.pass[p]&&s<base-13)return G.pass[p]?{k:'pass'}:null;return{k:'put',r:b[0],c:b[1]}}
};

/* ---------- 4. 暗闇鬼ごっこ ---------- */
const TG={N:22,TIME:180,WORK:8,MACH:4,ONI:3.8,RUN:3.7,SEE_R:5.6,SEE_O:4.5,R:.32,TOUCH:.72,RESCUE:2.5,HOWL_CD:16,HOWL_R:9,FLASH_R:4.5,STUN:2.6};
const wallAt=(m,x,y)=>x<0||y<0||x>=TG.N||y>=TG.N||m[Math.floor(y)*TG.N+Math.floor(x)]===1;
function tgMap(){
  const N=TG.N,m=Array(N*N).fill(0);for(let i=0;i<N;i++)m[i]=m[(N-1)*N+i]=m[i*N]=m[i*N+N-1]=1;
  const S=['##./##./...','###/.../...','#../#../#..','###/#../#..','##./.../.##','#.#/.../#.#','##./##./...','.#./###/.#.','###/..#/...'];
  for(let cy=0;cy<4;cy++)for(let cx=0;cx<4;cx++){const s=pick(S).split('/');const ox=3+cx*5-(cx>1?1:0),oy=3+cy*5-(cy>1?1:0);
    s.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#'&&ox+x<N-2&&oy+y<N-2)m[(oy+y)*N+ox+x]=1}))}
  for(let y=9;y<=12;y++)for(let x=9;x<=12;x++)m[y*N+x]=0;
  return m}
const tnb=(m,i)=>{const N=TG.N,o=[];for(const d of[1,-1,N,-N])if(!m[i+d])o.push(i+d);return o};
function tbfs(m,s){const d=new Int16Array(m.length).fill(999);d[s]=0;const q=[s];for(let i=0;i<q.length;i++)for(const n of tnb(m,q[i]))if(d[n]===999){d[n]=d[q[i]]+1;q.push(n)}return d}
const tid=(x,y)=>Math.floor(y)*TG.N+Math.floor(x);
function los(m,a,b){const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/.12);for(let i=1;i<n;i++)if(wallAt(m,a.x+dx*i/n,a.y+dy*i/n))return false;return true}
const r1=v=>Math.round(v*10)/10,dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function tgMove(m,o,vx,vy,dt){ // 壁に沿ってすべる移動
  const r=TG.R,hit=(x,y)=>wallAt(m,x-r,y-r)||wallAt(m,x+r,y-r)||wallAt(m,x-r,y+r)||wallAt(m,x+r,y+r);
  const n=Math.max(1,Math.ceil(Math.hypot(vx,vy)*dt/.1));
  for(let i=0;i<n;i++){const ax=vx*dt/n,ay=vy*dt/n;let mx=false,my=false;
    if(!hit(o.x+ax,o.y)){o.x+=ax;mx=true}if(!hit(o.x,o.y+ay)){o.y+=ay;my=true}
    const sp=Math.hypot(ax,ay); // 角に引っかかったら通路側へ寄せる
    if(!mx&&Math.abs(ax)>Math.abs(ay)*1.5)for(const s of[1,-1])if(!hit(o.x+ax,o.y+s*.45)&&!hit(o.x,o.y+s*sp*.7)){o.y+=s*sp*.7;break}
    if(!my&&Math.abs(ay)>Math.abs(ax)*1.5)for(const s of[1,-1])if(!hit(o.x+s*.45,o.y+ay)&&!hit(o.x+s*sp*.7,o.y)){o.x+=s*sp*.7;break}}
}
GAMES.tag={
  rt:true,
  init(solo,duo,c){
    const N=TG.N;let m,mach,tries=0;
    for(;;){m=tgMap();const d=tbfs(m,tid(11,11));if([...m.keys()].some(i=>!m[i]&&d[i]===999))continue;
      const cs=shuf([...m.keys()].filter(i=>!m[i]&&d[i]>7)),md=(c.mach<=4?8:c.mach<=6?6:4.5)-(++tries)*.02;mach=[];
      for(const i of cs){const x=i%N+.5,y=Math.floor(i/N)+.5;if(mach.length<c.mach&&mach.every(q=>dst(q,{x,y})>md)&&dst({x:2,y:20},{x,y})>5&&dst({x:20,y:20},{x,y})>5)mach.push({x,y,p:0})}
      if(mach.length===c.mach)break}
    const P={[solo]:{x:11,y:11},...Object.fromEntries(duo.map((p,i)=>[p,{x:[1.5,N-1.5,1.5,N-1.5,11.5][i],y:[N-1.5,N-1.5,1.5,1.5,N-1.5][i]}]))};
    for(const k in P)Object.assign(P[k],{cage:0,inv:0,bk:null,bt:0,flash:c.flash,cd:6,stun:0,res:0,touch:0});
    return{g:'tag',solo,duo,phase:'play',c,oni:c.oni,m,mach,P,time:c.time,count:4,it:[],itT:3,ft:[],ftT:0,evs:[],eid:0,over:null}
  },
  ev(G,o){G.evs.push({id:++G.eid,at:G.time,...o});if(G.evs.length>12)G.evs.shift()},
  act(G,p,a){
    const o=G.P[p];if(!o||G.over)return false;
    if(a.k==='pos'){if(!o.cage&&o.stun<=0&&G.count<=0&&!wallAt(G.m,a.x,a.y)){o.x=a.x;o.y=a.y}return true}
    if(G.count>0)return false;
    if(a.k==='howl'&&G.c.howl&&p===G.solo&&o.cd<=0){o.cd=G.c.howl;const hit=G.duo.filter(x=>dst(G.P[x],o)<=TG.HOWL_R).map(x=>({x:G.P[x].x,y:G.P[x].y}));this.ev(G,{k:'howl',x:o.x,y:o.y,hit});return true}
    if(a.k==='flash'&&p!==G.solo&&o.flash&&!o.cage){o.flash--;const s=G.P[G.solo],hit=dst(s,o)<=TG.FLASH_R&&los(G.m,o,s);if(hit){s.stun=TG.STUN}this.ev(G,{k:'flash',x:o.x,y:o.y,hit});return true}
    return false;
  },
  tick(G,dt){
    if(G.over)return;if(G.count>0){G.count-=dt;return}
    G.time-=dt;const s=G.P[G.solo];s.cd=Math.max(0,s.cd-dt);s.stun=Math.max(0,s.stun-dt);
    for(const p of [G.solo,...G.duo])if(isBot(p))this.brain(G,p,dt);
    // 落ちているアイテム（逃げる人だけが拾える）と、鬼にだけ見える足あと
    if(G.c.item){G.itT-=dt;if(G.itT<=0){G.itT=9;if(G.it.length<G.c.item){const f=[...G.m.keys()].filter(i=>!G.m[i]),q=pick(f.filter(i=>[G.solo,...G.duo].every(p=>dst(G.P[p],{x:i%TG.N+.5,y:Math.floor(i/TG.N)+.5})>4)&&G.it.every(t=>dst(t,{x:i%TG.N,y:Math.floor(i/TG.N)})>5))||f);if(q!=null)G.it.push({x:q%TG.N+.5,y:Math.floor(q/TG.N)+.5,k:pick(['run','hide','lamp'])})}}
      for(const p of G.duo){const o=G.P[p];if(o.bt>0&&(o.bt-=dt)<=0)o.bk=null;if(o.cage)continue;const t=G.it.find(t=>dst(t,o)<.75);if(t){G.it=G.it.filter(x=>x!==t);o.bk=t.k;o.bt={run:7,hide:6,lamp:10}[t.k];coS(G,p,'it');this.ev(G,{k:'item',p,it:t.k,x:t.x,y:t.y})}}}
    if(G.c.foot){G.ftT-=dt;if(G.ftT<=0){G.ftT=.45;for(const p of G.duo){const o=G.P[p];if(o.cage||o.lx!=null&&Math.hypot(o.lx-o.x,o.ly-o.y)<.3)continue;G.ft.push({x:r1(o.x),y:r1(o.y),at:G.time,a:o.lx==null?0:r1(Math.atan2(o.y-o.ly,o.x-o.lx))});o.lx=o.x;o.ly=o.y}G.ft=G.ft.filter(f=>f.at-G.time<5)}}
    for(const p of G.duo){const o=G.P[p];o.inv=Math.max(0,o.inv-dt);
      if(!o.cage&&!o.inv&&s.stun<=0&&dst(o,s)<TG.TOUCH&&los(G.m,o,s)){o.touch+=dt;if(o.touch>=.12){o.cage=1;o.res=0;o.touch=0;coS(G,G.solo,'ca');this.ev(G,{k:'caught',p,x:o.x,y:o.y})}}else o.touch=0;
      if(o.cage){if(others(G,p).some(x=>!G.P[x].cage&&dst(o,G.P[x])<1.3)){o.res+=dt;if(o.res>=G.c.rescue){o.cage=0;o.inv=2;o.res=0;for(const x of others(G,p))if(!G.P[x].cage&&dst(o,G.P[x])<1.3)coS(G,x,'rs');this.ev(G,{k:'rescue',p})}}else o.res=Math.max(0,o.res-dt*.5)}}
    for(let i=0;i<G.mach.length;i++){const k=G.mach[i];if(k.p>=1)continue;const n=G.duo.filter(p=>!G.P[p].cage&&dst(G.P[p],k)<1.1).length;
      if(n){for(const p of G.duo)if(!G.P[p].cage&&dst(G.P[p],k)<1.1)coS(G,p,'ma',dt);k.p=Math.min(1,k.p+dt/G.c.work*[0,1,1.6,2.1,2.5,2.8][n]);k.ping=(k.ping??1.5)-dt;if(k.ping<=0){k.ping=3;this.ev(G,{k:'noise',x:k.x,y:k.y})}
        if(k.p>=1)this.ev(G,{k:'done',x:k.x,y:k.y,i})}}
    if(G.duo.every(p=>G.P[p].cage))G.over={win:'solo',why:`残り${Math.ceil(G.time)}秒で全員捕まえた`};
    else if(G.mach.every(k=>k.p>=1))G.over={win:'duo',why:`残り${Math.ceil(G.time)}秒で装置を全部動かした`};
    else if(G.time<=0)G.over={win:'solo',why:'時間切れ。装置を動かしきれなかった'};
    if(G.over)G.phase='over';
  },
  sees(G,a,b){const A=G.P[a],B=G.P[b],r=a===G.solo?G.c.seeO:G.c.seeR*(A.bk==='lamp'?1.7:1);if(a===G.solo&&B.bk==='hide'&&dst(A,B)>1.3)return false;return dst(A,B)<=r+.4&&los(G.m,A,B)},
  frame(G,p){if(p==='god')return{tm:+G.time.toFixed(2),c:+G.count.toFixed(2),me:null,hb:0,it:G.it.map(t=>[r1(t.x),r1(t.y),t.k]),ft:G.ft.map(f=>[f.x,f.y,f.a,r1(f.at-G.time)]),mp:G.mach.map(k=>+k.p.toFixed(3)),pl:[G.solo,...G.duo].map(x=>[x,+G.P[x].x.toFixed(2),+G.P[x].y.toFixed(2),G.P[x].cage,+(G.P[x].res/G.c.rescue).toFixed(2),G.P[x].stun>0?1:0]),ev:G.evs.filter(e=>e.at-G.time<1.5)};const o=G.P[p];return{tm:+G.time.toFixed(2),c:+G.count.toFixed(2),
    pl:[G.solo,...G.duo].filter(x=>x!==p&&(this.sees(G,p,x)||p!==G.solo&&x!==G.solo&&G.P[x].cage)).map(x=>[x,+G.P[x].x.toFixed(2),+G.P[x].y.toFixed(2),G.P[x].cage,+(G.P[x].res/G.c.rescue).toFixed(2),G.P[x].stun>0?1:0]),
    it:p===G.solo?[]:G.it.filter(t=>dst(t,o)<=G.c.seeR*(o.bk==='lamp'?1.7:1)+.4&&los(G.m,o,t)).map(t=>[t.x,t.y,t.k]),ft:p===G.solo?G.ft.filter(f=>dst(f,o)<=G.c.seeO&&los(G.m,o,f)).slice(-16).map(f=>[f.x,f.y,f.a,r1(f.at-G.time)]):[],bk:o.bk?[o.bk,r1(o.bt)]:null,mp:G.mach.map(k=>+k.p.toFixed(3)),me:[+o.x.toFixed(2),+o.y.toFixed(2),o.cage,+(o.res/G.c.rescue).toFixed(2),+o.stun.toFixed(2),+o.cd.toFixed(1),o.flash,+o.inv.toFixed(1)],
    cg:G.duo.map(x=>G.P[x].cage),hb:p===G.solo?0:+Math.max(0,1-dst(o,G.P[G.solo])/9).toFixed(2),
    ev:G.evs.filter(e=>e.at-G.time<1.5&&(p===G.solo?e.k!=='item':e.k!=='noise')).map(e=>e.k==='howl'&&p!==G.solo?{...e,hit:undefined}:e)}},
  view(G,p){return{g:G.g,phase:G.phase,oni:G.oni,m:G.m.join(''),mach:G.mach.map(k=>({x:k.x,y:k.y,p:k.p})),P:G.over||p==='god'?Object.fromEntries(Object.entries(G.P).map(([k,o])=>[k,{x:o.x,y:o.y,cage:o.cage}])):{[p]:{x:G.P[p].x,y:G.P[p].y,cage:G.P[p].cage}}}},
  waiting(){return[]},bot(){return null},
  brain(G,p,dt){
    const o=G.P[p],m=G.m,s=G.P[G.solo];if(o.cage||o.stun>0)return;
    o.think=(o.think??Math.random()*.2)-dt;
    if(o.think<=0){o.think=.2;const here=tid(o.x,o.y);
      if(p===G.solo){
        const vis=G.duo.filter(x=>!G.P[x].cage&&!G.P[x].inv&&this.sees(G,p,x)).sort((a,b)=>dst(G.P[a],o)-dst(G.P[b],o))[0];
        if(vis){o.tgt=tid(G.P[vis].x,G.P[vis].y);o.lock=1}
        else{const e=[...G.evs].reverse().find(e=>e.at-G.time<.5&&(e.k==='noise'&&Math.hypot(e.x-o.x,e.y-o.y)<11||e.k==='done'||e.k==='howl'&&e.hit.length));
          if(e){const h=e.k==='howl'?e.hit[0]:e;o.tgt=tid(h.x,h.y)}
          if(o.tgt==null||here===o.tgt){o.lock=0;const k=pick(G.mach.filter(k=>k.p<1));o.tgt=tid(k.x,k.y);}
          if(o.cd<=0&&Math.random()<.1)this.act(G,p,{k:'howl'})}
      }else{
        const see=this.sees(G,p,G.solo),q=others(G,p).map(x=>G.P[x]).sort((a,b)=>(b.cage-a.cage)||dst(a,o)-dst(b,o))[0];if(see)o.scare=1.6;else o.scare=Math.max(0,(o.scare||0)-.2);
        if(o.scare>0){const ds=tbfs(m,tid(s.x,s.y)),me=tbfs(m,here);let b=here,bs=-1e9;for(let i=0;i<m.length;i++)if(me[i]<=8){const v=Math.min(ds[i],16)-me[i]*.55-(ds[i]<=me[i]?20:0);if(v>bs){bs=v;b=i}}o.tgt=b;
          if(o.flash&&see&&dst(o,s)<2&&s.stun<=0)this.act(G,p,{k:'flash'})}
        else if(q.cage&&dst(q,s)>4)o.tgt=tid(q.x,q.y);
        else{const me=tbfs(m,here),oq=!q.cage?tbfs(m,tid(q.x,q.y)):null;const k=G.mach.filter(k=>k.p<1).sort((a,b)=>me[tid(a.x,a.y)]-(oq?oq[tid(a.x,a.y)]*.5:0)-me[tid(b.x,b.y)]+(oq?oq[tid(b.x,b.y)]*.5:0))[0];if(k)o.tgt=tid(k.x,k.y)}
      }
      const d=tbfs(m,o.tgt);let nx=here;for(const n of tnb(m,here))if(d[n]<d[nx])nx=n;o.nx=nx}
    if(o.nx==null)return;const tx=o.nx%TG.N+.5,ty=Math.floor(o.nx/TG.N)+.5,L=Math.hypot(tx-o.x,ty-o.y);if(L<.08){o.think=0;return}
    const sp=(p===G.solo?G.oni:TG.RUN*(o.bk==='run'?1.35:1))*.93;const v=Math.min(sp,L/dt);tgMove(m,o,(tx-o.x)/L*v,(ty-o.y)/L*v,dt);
  }
};
GAMES.thief.aw=[['大泥棒','st',n=>`宝を${n}個分盗んだ`],['お手柄','by',()=>'怪盗を捕まえた'],['犬に好かれた','bk',n=>`${n}回ほえられた`]];
GAMES.maze.aw=[['鍵の番人','ky',n=>`鍵を${n}本拾った`],['名投手','so',n=>`石を${n}回当てた`],['ミイラの親友','mu',n=>`${n}回だきつかれた`],['罠の味見係','hi',n=>`${n}回かかった`]];
GAMES.block.aw=[['列消し職人','ln',n=>`${n}列消した`],['爆弾魔','bo',n=>`${n}回使った`],['断り上手','ps',n=>`${n}回断った`]];
GAMES.tag.aw=[['救出王','rs',n=>`${n}回助けた`],['装置職人','ma',n=>`装置に${Math.round(n)}秒さわった`],['狩人','ca',n=>`${n}回捕まえた`],['拾いもの上手','it',n=>`アイテム${n}個`]];
if(typeof module!=='undefined')module.exports={GAMES,TH,MZ,BL,TG,PC};
