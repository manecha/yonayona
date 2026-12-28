/* ===== ルドー =====  昔からある、さいころのすごろく。盤は人数に合わせて4〜8本腕になる
   腕の長さ R は人数が多いほど短く、1周はいつも50マス前後。1本の腕は 2R+1 マス：0〜R-1 外へ、R 先端、R+1〜2R 中へ。R+2 番目が自分の出発マス。
   コマの位置 -1=家 0〜T-2=外周（自分の出発マスから数える） T-1〜T+R-3=自分の通路 T+R-2=ゴール（T=1周のマス数） */
const lgR=N=>({4:6,5:5,6:4})[N]||3,lgA=G=>2*lgR(G.N)+1,lgT=G=>lgA(G)*G.N,lgE=G=>lgT(G)+lgR(G.N)-2,lgAbs=(G,p,q)=>(G.arm[p]*lgA(G)+lgR(G.N)+2+q)%lgT(G),lgOut=(G,q)=>q>=0&&q<=lgT(G)-2;
const lgPc=(c,n)=>c.pc||(n<5?4:n<7?3:2);
const lgFx=(R,k)=>k===2*R?'again':k===R-1?'hole':k===2*R-1&&R>3?'wind':''; // 仕掛けマス
GAMES.ludo={cards:true,
  waiting(G){if(G.phase==='roll')return[G.cur];if(G.phase==='move'&&!(G.c.auto&&this.uni(G).length<2))return[G.cur];return[]},
  init(solo,duo,c){const n=duo.length+1;c={...c,pc:lgPc(c,n)};c.pre=Math.min(c.pre,c.pc);const G=cBase('ludo',solo,duo,c);G.N=Math.max(4,n);G.max=1;G.arm={};G.pos={};G.all.forEach((p,i)=>{G.arm[p]=n===2?i*2:i;G.pos[p]=[...Array(c.pc)].map((_,k)=>k<c.pre?0:-1)});G.evs=[];G.eid=0;G.t0=Date.now();G.turn=0;this.set(G,pick(G.all));cSay(G,`{${G.cur}}から始まる`,'deal');return G},
  ev(G,k,o){G.evs.push({id:++G.eid,k,...o});if(G.evs.length>8)G.evs.shift()},
  set(G,p){G.cur=p;G.phase='roll';G.d=0;G.six=0;G.mv=[];G.at=Date.now();G.turn++;G.try_=G.c.tri&&this.stuck(G,p)?3:1},
  stuck(G,p){const E=lgE(G);return G.pos[p].every(q=>q<0||q===E)},
  safe(G,a){const R=lgR(G.N),k=a%(2*R+1);const s=G.c.safe;return k===R+2?s==='std'||s==='start':k===(R>>1)&&(s==='std'||s==='star')},
  at_(G,a){const o=[];for(const p of G.all)G.pos[p].forEach((q,i)=>{if(lgOut(G,q)&&lgAbs(G,p,q)===a)o.push([p,i])});return o},
  wall(G,p,a){if(!G.c.blk)return false;const n={};for(const[q]of this.at_(G,a))if(q!==p)n[q]=(n[q]||0)+1;return Object.values(n).some(v=>v>1)},
  moves(G,p,d){const E=lgE(G),o=[];G.pos[p].forEach((q,i)=>{let path;if(q===E)return;if(q<0){if(!(d===6||G.c.out==='16'&&d===1||G.c.out==='any'))return;path=[0]}else{path=[];let z=q,s=1;for(let k=0;k<d;k++){if(z===E){if(G.c.ex==='exact')return;if(G.c.ex==='over')break;s=-1}z+=s;path.push(z)}}
      if(path.some(z=>lgOut(G,z)&&this.wall(G,p,lgAbs(G,p,z))))return;let to=path.at(-1),j=null,fx='';
      if(G.c.trap&&lgOut(G,to)){fx=lgFx(lgR(G.N),lgAbs(G,p,to)%lgA(G));if(fx==='wind')j=to+4;if(fx==='hole')j=to-4;if(j!=null&&(this.wall(G,p,lgAbs(G,p,j))))j=null;if(j!=null)to=j}
      let cap=[];const hit=z=>{if(lgOut(G,z)){const a=lgAbs(G,p,z);if(!this.safe(G,a))for(const[x,k]of this.at_(G,a))if(x!==p&&!cap.some(c=>c[0]===x&&c[1]===k))cap.push([x,k])}};hit(to);
      o.push({i,from:q,to,path,j,fx,cap,goal:to===E?1:0,sf:lgOut(G,to)&&this.safe(G,lgAbs(G,p,to))?1:0})});return o},
  // 同じマスにいるコマは、どれを動かしても同じ
  uni:G=>G.mv.filter((m,k)=>G.mv.findIndex(x=>x.from===m.from)===k),
  roll(G,d){const p=G.cur;G.d=d;G.at=Date.now();if(d===6){G.six++;coS(G,p,'six')}else G.six=0;this.ev(G,'roll',{p,d});
    if(G.six===3&&G.c.three){cSay(G,`{${p}}：6が3回つづいた！　番が終わる`,'bad',{p});G.mv=[];G.why_='6が3回つづいた';G.phase='none';G.try_=0;return}
    G.mv=this.moves(G,p,d);G.try_--;if(G.mv.length)G.phase='move';else{G.phase='none';G.why_=G.try_>0?`あと${G.try_}回振れる`:d===6?'6だが、動かせるコマがない':'動かせるコマがない';if(d===6&&!G.try_)G.try_=1}},
  go(G,p){const l=G.all;let k=l.indexOf(p);for(let i=0;i<l.length;i++){k=(k+1)%l.length;if(!G.fin.includes(l[k]))break}this.set(G,l[k])},
  sum:(G,p)=>G.pos[p].reduce((a,q)=>a+q+1,0),
  end(G,why){const r=[...G.fin,...G.all.filter(p=>!G.fin.includes(p)).sort((a,b)=>this.sum(G,b)-this.sum(G,a))];r.forEach((p,i)=>G.pts[p]=r.length-1-i);G.fin=r;G.cur=null;G.mv=[];rankOver(G,why)},
  move(G,m){const p=G.cur,E=lgE(G);G.pos[p][m.i]=m.to;for(const[x,k]of m.cap){G.pos[x][k]=-1;coS(G,p,'cap');coS(G,x,'hit');const kb=G.kb=G.kb||{};(kb[p]=kb[p]||{})[x]=(kb[p][x]||0)+1}
    this.ev(G,'mv',{p,i:m.i,from:m.from,path:m.path,j:m.j,cap:m.cap,goal:m.goal,fx:m.fx});
    const w=[...new Set(m.cap.map(c=>c[0]))];cSay(G,m.cap.length?`{${p}}が${w.map(x=>`{${x}}`).join('と')}のコマを家に帰した！`:m.goal?`{${p}}のコマがゴール！`:m.from<0?`{${p}}：家から出た`:`{${p}}：${m.path.length}マス${m.fx==='wind'&&m.j!=null?'＋風で4マス':m.fx==='hole'&&m.j!=null?'、穴に落ちて4マスもどる':''}`,m.cap.length?'boom':m.goal?'up':'card',{p});
    if(G.pos[p].every(q=>q===E)){G.fin.push(p);cSay(G,`{${p}}が${G.fin.length}位であがり！`,'win');const l=G.all.filter(x=>!G.fin.includes(x));if(G.c.end==='first'||l.length<2)return this.end(G,G.c.end==='first'?'全部のコマをゴールさせた':'全員の順位が決まった');return this.go(G,p)}
    const ag=G.d===6?'6が出たので':m.cap.length&&G.c.cb?'コマを帰したので':m.goal&&G.c.gb?'ゴールしたので':m.fx==='again'?'もう1回のマスなので':'';
    if(ag){const s=G.d===6?G.six:0;G.phase='roll';G.mv=[];G.d=0;G.at=Date.now();G.six=s;G.try_=1;G.ag=ag;if(ag[0]!=='6')cSay(G,`${ag}、もう1回`,'pass')}else{G.ag='';this.go(G,p)}},
  act(G,p,a){if(G.cur!==p)return false;if(a.k==='roll'&&G.phase==='roll'){this.roll(G,1+rint(6));return true}if(a.k==='mv'&&G.phase==='move'){const m=G.mv.find(m=>m.i===a.i);if(!m)return false;this.move(G,m);return true}return false},
  time(G,now){if(G.over)return false;if(G.c.lim&&now-G.t0>G.c.lim*6e4){this.end(G,'時間になった');return true}
    if(G.phase==='none'){if(now-G.at<1500)return false;if(G.try_>0){G.phase='roll';G.d=0;G.at=now;return true}G.ag='';this.go(G,G.cur);return true}
    if(G.phase==='move'&&G.c.auto&&this.uni(G).length<2){if(now-G.at<900)return false;this.move(G,G.mv[0]);return true}
    if(G.c.tl&&now-G.at>G.c.tl*1000)return this.act(G,G.cur,this.bot(G,G.cur));return false},
  risk(G,p,q){if(!lgOut(G,q))return 0;const a=lgAbs(G,p,q),T=lgT(G);if(this.safe(G,a))return 0;let r=0;for(const x of G.all)if(x!==p)for(const z of G.pos[x]){if(z<0){if(a===lgAbs(G,x,0))r+=1;continue}if(!lgOut(G,z))continue;const d=(a-lgAbs(G,x,z)+T)%T;if(d>0&&d<7&&z+d<=T-2)r+=1}return r},
  bot(G,p){if(G.phase==='roll')return{k:'roll'};const T=lgT(G),v=m=>{let s=m.to*.02;if(m.goal)s+=5;for(const[x,k]of m.cap)s+=4+G.pos[x][k]*.08;if(m.from<0)s+=3.5;if(m.sf)s+=1.6;if(m.to>T-2&&m.from<=T-2)s+=3;s+=this.risk(G,p,m.from)*(1+m.from*.05)*.7-this.risk(G,p,m.to)*(1+m.to*.05)*.7;if(m.fx==='again')s+=1.5;return s+Math.random()*.4};return{k:'mv',i:[...G.mv].sort((a,b)=>v(b)-v(a))[0].i}},
  view(G,p){return{g:'ludo',all:G.all,pts:G.pts,phase:G.phase,round:1,max:1,cur:G.cur,N:G.N,arm:G.arm,pos:G.pos,d:G.d,mv:G.phase==='move'?this.uni(G):[],evs:G.evs,log:G.log.slice(-9),fin:G.fin,ag:G.ag||'',kb:G.kb||{},why:G.why_,try_:G.try_,left:G.c.lim?Math.max(0,G.t0+G.c.lim*6e4-Date.now()):null}}
};
GAMES.ludo.aw=[['追い返し王','cap',n=>`${n}キル（相手を家に帰した）`],['ふりだし名人','hit',n=>`${n}デス（家に帰された）`],['6の達人','six',n=>`6を${n}回出した`]];
