/* ===== つぎはぎロード =====  夜の工事現場。1人1つ部品を足してコースを作り、いっせいに走る。
   当たり判定は自分の端末で行い、部品の動きは「走り出してからの秒数」だけで決まるので、全員の画面で同じになる。
   位置の単位はマス。x は体のまん中、y は足元（下向きが正） */
const RB={w:.3,h:.84,V:6.2,J:13.2,G:34};
// 部品：c=使うマス（向き0のとき） t=種類 b土台 w罠 s仕掛け rt=向きの数
const RP={
 plank:{n:'足場板',d:'乗れる長い板',c:[[0,0],[1,0],[2,0]],t:'b',rt:2,w:9},
 long:{n:'鉄骨',d:'とても長い足場',c:[[0,0],[1,0],[2,0],[3,0],[4,0]],t:'b',rt:2,w:6},
 block:{n:'コンクリート',d:'大きな四角い足場',c:[[0,0],[1,0],[0,1],[1,1]],t:'b',rt:1,w:5},
 small:{n:'レンガ',d:'小さい足場',c:[[0,0]],t:'b',rt:1,w:4},
 stair:{n:'かぎ形ブロック',d:'段になった足場',c:[[0,0],[0,1],[1,1]],t:'b',rt:4,w:5},
 pass:{n:'あみ板',d:'下から通りぬけて乗れる',c:[[0,0],[1,0],[2,0]],t:'b',rt:1,w:6},
 mov:{n:'動く足場',d:'4マスを行ったり来たり',c:[[0,0],[1,0]],t:'b',rt:2,w:6},
 crumb:{n:'くずれ板',d:'乗ると少しで落ちる',c:[[0,0],[1,0],[2,0]],t:'b',rt:1,w:5},
 spring:{n:'ばね台',d:'向いているほうへ、はね飛ばす',c:[[0,0]],t:'s',rt:4,w:6},
 ice:{n:'氷の板',d:'すべる',c:[[0,0],[1,0],[2,0]],t:'b',rt:2,w:4},
 belt:{n:'動く床',d:'矢印のほうへ運ぶ',c:[[0,0],[1,0],[2,0]],t:'b',rt:2,w:5,fl:1},
 glue:{n:'ねば土',d:'遅くなり、あまり飛べない',c:[[0,0],[1,0],[2,0]],t:'b',rt:1,w:4},
 fan:{n:'大扇風機',d:'向いているほうへ5マス、風を送る',c:[[0,0]],t:'s',rt:4,w:5},
 warp:{n:'ワープの輪',d:'入ると、もう1つの輪から出る',c:[[0,0],[5,0]],t:'s',rt:2,w:4},
 mag:{n:'引っぱり石',d:'近づいた人を引きよせる',c:[[0,0]],t:'s',rt:1,w:3},
 coin:{n:'金の歯車',d:'取ってゴールすると＋1点',c:[[0,0]],t:'s',rt:1,w:5},
 spike:{n:'くぎ板',d:'さわるとアウト',c:[[0,0]],t:'w',rt:1,w:7},
 blade:{n:'まわる角材',d:'2本の角材が、ぐるぐる回る',c:[[0,0]],t:'w',rt:2,w:7,fl:1},
 pend:{n:'ゆれる鉄球',d:'下に3マスのところで、左右にゆれる',c:[[0,0]],t:'w',rt:1,w:6},
 shot:{n:'ロケット花火',d:'向いているほうへ、くり返し飛ばす',c:[[0,0]],t:'w',rt:4,w:7},
 laser:{n:'光線',d:'ついたり消えたりする。6マス届く',c:[[0,0]],t:'w',rt:4,w:6},
 steam:{n:'湯気の管',d:'ときどき3マス、熱い湯気をふく',c:[[0,0]],t:'w',rt:4,w:6},
 press:{n:'くい打ち機',d:'下へ3マス、おもりを落とす',c:[[0,0],[1,0]],t:'w',rt:1,w:6},
 bat:{n:'コウモリ',d:'まわりを、だ円に飛び回る',c:[[0,0]],t:'w',rt:1,w:5},
 drop:{n:'落ちる看板',d:'下を通ると落ちてくる',c:[[0,0],[1,0]],t:'w',rt:1,w:5},
 bomb:{n:'とりこわし',d:'3×3マスにかかっている部品を消す',c:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],t:'x',rt:1,w:6}};
const RPK=Object.keys(RP);
const rCells=(k,r)=>{let c=RP[k].c;if(!RP[k].fl)for(let i=0;i<(r||0)%4;i++)c=c.map(([x,y])=>[-y,x]);const a=Math.min(...c.map(q=>q[0])),b=Math.min(...c.map(q=>q[1]));return c.map(([x,y])=>[x-a,y-b])};
const RD=[[0,-1],[1,0],[0,1],[-1,0]]; // 向き 0上 1右 2下 3左
/* ステージ：r=[x,y,幅,高さ] の足場。s=入口の足元 g=ゴールの足元 */
const RST=[
 {n:'空き地',w:34,h:16,s:[2.5,11],g:[31.5,11],r:[[0,11,8,5],[12,11,4,5],[20,10,3,6],[27,11,7,5]]},
 {n:'ビルの谷間',w:34,h:18,s:[2.5,10],g:[31.5,8],r:[[0,10,6,8],[10,11,3,7],[17,10,2,8],[22,9,2,9],[28,8,6,10]]},
 {n:'たて坑',w:20,h:26,s:[3,24],g:[16.5,5],r:[[0,0,1,26],[19,0,1,26],[0,24,20,2],[6,22,3,1],[11,20,3,1],[5,18,3,1],[1,16,2,1],[6,14,4,1],[13,12,3,1],[17,10,2,1],[11,8,2,1],[6,7,3,1],[11,6,2,1],[14,5,5,1]]},
 {n:'地下の水路',w:36,h:14,s:[2.5,10],g:[33.5,10],r:[[0,0,36,3],[0,10,7,4],[11,9,3,5],[11,3,3,1],[18,10,4,4],[25,3,2,4],[25,11,3,3],[31,10,5,4]]},
 {n:'坂の上の団地',w:32,h:20,s:[2.5,17],g:[29.5,9],r:[[0,17,6,3],[9,15,3,5],[15,13,3,7],[21,11,3,9],[27,9,5,11]]},
 {n:'くだり坂',w:36,h:20,s:[2.5,5],g:[33.5,16],r:[[0,5,6,15],[10,9,3,11],[17,7,2,3],[17,13,4,7],[25,12,3,8],[31,16,5,4]]}];
const rIn=(L,x,y)=>L.r.some(q=>x>=q[0]&&x<q[0]+q[2]&&y>=q[1]&&y<q[1]+q[3]);
const rZone=(L,x,y)=>[L.s,L.g].some(([a,b])=>x+1>a-1.6&&x<a+1.6&&y+1>b-3&&y<b);
// 置けるか。理由を返す（空なら置ける）
function rCan(L,pc,k,x,y,r){const cs=rCells(k,r).map(([a,b])=>[a+x,b+y]);if(cs.some(([a,b])=>a<0||b<0||a>=L.w||b>=L.h))return'外に出ている';
  if(k==='bomb')return pc.some(q=>rCells(q.k,q.r).some(([a,b])=>cs.some(([c,d])=>c===a+q.x&&d===b+q.y)))?'':'消す部品がない';
  if(cs.some(([a,b])=>rIn(L,a,b)))return'足場と重なっている';if(cs.some(([a,b])=>rZone(L,a,b)))return'入口とゴールの前には置けない';
  if(pc.some(q=>rCells(q.k,q.r).some(([a,b])=>cs.some(([c,d])=>c===a+q.x&&d===b+q.y))))return'ほかの部品と重なっている';return''}
const RSOL={plank:1,long:1,block:1,small:1,stair:1,crumb:1,ice:1,belt:1,glue:1,spring:1,fan:1,mag:1,shot:1,laser:1,steam:1,blade:1,pend:1,pass:1};
const rMov=(q,t)=>{const a=2*(1-Math.cos(t*6.2832/4.6));return q.r%2?[q.x,q.y+a]:[q.x+a,q.y]};
// 走る前に、動かないものをまとめておく
function rBuild(L,pc){const B={L,pc,ss:L.r.map(([x,y,w,h])=>({x,y,w,h})),mv:[],hz:[],fx:[]},cell={};
  for(const q of pc){const cs=rCells(q.k,q.r);if(RSOL[q.k]){for(const[a,b]of cs)cell[(a+q.x)+'_'+(b+q.y)]=1;
      // 横につながったマスは1つの板にまとめる
      const rows={};for(const[a,b]of cs)(rows[b]=rows[b]||[]).push(a);const vert=cs.length>2&&cs.every(c=>c[0]===cs[0][0]);
      if(vert)B.ss.push({x:q.x,y:q.y,w:1,h:cs.length,k:q.k,id:q.id,q});else for(const b in rows)B.ss.push({x:q.x+Math.min(...rows[b]),y:q.y+ +b,w:rows[b].length,h:1,k:q.k,id:q.id,q})}
    if(q.k==='mov')B.mv.push(q);if(RP[q.k].t==='w')B.hz.push(q);if(['fan','mag','warp','coin'].includes(q.k))B.fx.push(q)}
  const free=(x,y)=>!rIn(L,x,y)&&!cell[x+'_'+y];
  for(const q of[...B.hz,...B.fx])if(['shot','laser','steam','fan'].includes(q.k)){const[a,b]=RD[q.r%4],m={shot:18,laser:6,steam:3,fan:5}[q.k];let n=0;while(n<m&&free(q.x+a*(n+1),q.y+b*(n+1))&&q.x+a*(n+1)>=-3&&q.x+a*(n+1)<L.w+3)n++;q.len=n}
  return B}
const rCr=(loc,id,t)=>{const a=loc.cr[id];return a!=null&&t-a>.5&&t-a<3.5}; // くずれ板が消えているあいだ
const rPh=q=>(q.id*.37)%1;
const rLas=(q,t)=>((t+rPh(q)*2.8)%2.8)<1.3,rStm=(q,t)=>{const a=(t+rPh(q)*2.7)%2.7;return a<.9?1:a>2.2?.3:0};
const rBld=(q,t)=>(t*1.9+rPh(q)*3)*(q.r%2?-1:1),rPnd=(q,t)=>{const a=Math.sin(t*2.25+rPh(q)*6)*1.05;return[q.x+.5+Math.sin(a)*3,q.y+.5+Math.cos(a)*3]};
const rShots=(q,t)=>{const o=[],T=2.3,v=7;for(let d=((t+rPh(q)*T)%T)*v;d<q.len;d+=T*v)if(d/v<=t+.01)o.push([q.x+.5+RD[q.r%4][0]*(d+.5),q.y+.5+RD[q.r%4][1]*(d+.5)]);return o};
const rPrs=(q,t)=>{const a=(t+rPh(q)*2.8)%2.8;return a<1.5?[0,0]:a<1.72?[(a-1.5)/.22*3,1]:a<2.05?[3,1]:[3*(1-(a-2.05)/.75),0]};
const rBat=(q,t)=>{const a=t*2.3+rPh(q)*6;return[q.x+.5+Math.cos(a)*2.3,q.y+.5+Math.sin(a*2)*.9]};
const rDrp=(loc,q,t)=>{const a=loc.dr[q.id];if(a==null)return 0;const d=t-a-.28;return d<0?0:d*d*17};
const rSeg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,q=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-dx*q,py-ay-dy*q)};
// 罠に当たったら、その部品を返す
function rHit(B,o,t,loc){const x=o.x,y=o.y-RB.h/2,box=(a,b,w,h)=>o.x+RB.w-.06>a&&o.x-RB.w+.06<a+w&&o.y-.04>b&&o.y-RB.h+.06<b+h;if(rZone(B.L,o.x-.5,o.y-.6))return null;
  for(const q of B.hz){if(Math.abs(q.x-x)>20)continue;let h=0;switch(q.k){
    case'spike':h=box(q.x+.12,q.y+.12,.76,.76);break;
    case'blade':{const a=rBld(q,t),c=Math.cos(a)*2.15,s=Math.sin(a)*2.15;h=rSeg(x,y,q.x+.5-c,q.y+.5-s,q.x+.5+c,q.y+.5+s)<.44;break}
    case'pend':{const[a,b]=rPnd(q,t);h=Math.hypot(a-x,b-y)<.82;break}
    case'shot':h=rShots(q,t).some(([a,b])=>Math.hypot(a-x,b-y)<.52);break;
    case'laser':if(rLas(q,t)&&q.len){const[a,b]=RD[q.r%4];h=a?box(a>0?q.x+1:q.x-q.len,q.y+.4,q.len,.2):box(q.x+.4,b>0?q.y+1:q.y-q.len,.2,q.len)}break;
    case'steam':if(rStm(q,t)===1&&q.len){const[a,b]=RD[q.r%4];h=a?box(a>0?q.x+1:q.x-q.len,q.y+.18,q.len,.64):box(q.x+.18,b>0?q.y+1:q.y-q.len,.64,q.len)}break;
    case'press':{const[d,l]=rPrs(q,t);h=l&&box(q.x+.08,q.y+d+.2,1.84,.8);break}
    case'bat':{const[a,b]=rBat(q,t);h=Math.hypot(a-x,b-y)<.6;break}
    case'drop':{const d=rDrp(loc,q,t);if(loc.dr[q.id]==null){if(o.x>q.x-.5&&o.x<q.x+2.5&&o.y>q.y+1&&o.y<q.y+9)loc.dr[q.id]=t}else if(t-loc.dr[q.id]>4)delete loc.dr[q.id];h=d>0&&d<22&&box(q.x+.08,q.y+d+.1,1.84,.8);break}}
    if(h)return q}return null}
const rNew=L=>({x:L.s[0],y:L.s[1],vx:0,vy:0,g:1,f:1,w:0,co:.1,jb:0,wl:0,wc:0});
const rLoc=()=>({cr:{},dr:{},co:{}});
// 1こま進める。inp={x,j,h}（j=押した瞬間 h=押している）。返り値は{by}で終わり、{goal}でゴール
function rStep(B,o,inp,t,dt,loc){const L=B.L,ov=(a,m=0)=>o.x+RB.w>a.x+1e-4&&o.x-RB.w<a.x+a.w-1e-4&&o.y>a.y+m&&o.y-RB.h<a.y+a.h-1e-4;
  const mv=B.mv.map(q=>{const[x,y]=rMov(q,t),[x0,y0]=rMov(q,t-dt);return{x,y,w:2,h:.7,k:'mov',id:q.id,dx:x-x0,dy:y-y0}}),S=[...B.ss.filter(a=>!(a.k==='crumb'&&rCr(loc,a.id,t))),...mv].filter(a=>Math.abs(a.x+a.w/2-o.x)<a.w/2+3&&Math.abs(a.y+a.h/2-o.y)<a.h/2+3);
  if(o.on){const m=mv.find(a=>a.id===o.on);if(m){o.x+=m.dx;o.y+=m.dy}}
  const gk=o.g?o.gk:'',x=inp.x,V=RB.V*(gk==='glue'?.45:1);o.wl=Math.max(0,o.wl-dt);let ac=o.g?gk==='ice'?8:62:o.wl>0?4:40;let ax=0,ay=0;
  for(const q of B.fx){if(q.k==='fan'&&q.len){const[a,b]=RD[q.r%4],dx=o.x-q.x-.5,dy=o.y-RB.h/2-q.y-.5,al=dx*a+dy*b,cr=Math.abs(dx*b)+Math.abs(dy*a);if(al>.3&&al<q.len+.7&&cr<.95){if(b<0)ay-=o.vy>-7?62:20;else if(b>0)ay+=26;else ax+=a*24}}
    if(q.k==='mag'){const dx=q.x+.5-o.x,dy=q.y+.5-o.y+RB.h/2,d=Math.hypot(dx,dy);if(d<4&&d>.5){const f=30*(1-d/4.4);ax+=dx/d*f;ay+=dy/d*f*.9}}}
  const tv=x*V;o.vx+=Math.max(-ac*dt,Math.min(ac*dt,tv-o.vx))+ax*dt;o.vy=Math.min(16,o.vy+(RB.G+ay)*dt);if(!inp.h&&o.vy<-5&&!o.sp)o.vy+=RB.G*.95*dt;if(o.vy>0)o.sp=0;
  o.jb=inp.j?.13:Math.max(0,o.jb-dt);o.co=o.g?.09:Math.max(0,o.co-dt);
  if(o.w&&!o.g&&o.vy>3.2&&x===o.w)o.vy=3.2;
  o.wc=o.w?.1:Math.max(0,o.wc-dt);if(o.w)o.wd=o.w;
  o.ev='';if(o.jb>0&&o.co>0){o.vy=-RB.J*(gk==='glue'?.72:1);o.g=0;o.on=null;o.jb=o.co=0;o.ev='jump'}else if(o.jb>0&&o.wc>0&&L.wk!==0){o.vy=-11.6;o.vx=-o.wd*6.6;o.wl=.17;o.wc=0;o.w=0;o.jb=0;o.f=-o.wd;o.ev='kick'}
  // 横
  o.x+=(o.vx+(gk==='belt'?o.bd*2.7:0))*dt;let wall=0;for(const a of S){if(a.k==='pass'||a.k==='mov'&&o.on===a.id)continue;if(ov(a,.02)&&o.y-.02>a.y+.001){const lf=o.x<a.x+a.w/2;if(o.y-a.y<.3&&o.vy>-3&&a.k!=='spring'&&a.k!=='mov'&&!S.some(z=>z!==a&&z.k!=='pass'&&o.x+(lf?.25:-.25)+RB.w>z.x&&o.x+(lf?.25:-.25)-RB.w<z.x+z.w&&a.y>z.y&&a.y-RB.h<z.y+z.h)){o.y=a.y-.001;o.vy=0;continue}if(a.k==='spring'&&(lf&&a.q.r===3||!lf&&a.q.r===1)){o.x=lf?a.x-RB.w:a.x+a.w+RB.w;o.vx=lf?-15:15;o.vy=-6.5;o.wl=.32;o.g=0;o.on=null;o.ev='boing';o.sid=a.id;continue}o.x=lf?a.x-RB.w:a.x+a.w+RB.w;if(lf?o.vx>0:o.vx<0)o.vx=0;wall=lf?1:-1}}
  if(!wall&&!o.g)for(const a of S)if(a.k!=='pass'&&a.k!=='mov'&&o.y-.1>a.y&&o.y-RB.h+.1<a.y+a.h){if(Math.abs(o.x+RB.w-a.x)<.05)wall=1;if(Math.abs(o.x-RB.w-a.x-a.w)<.05)wall=-1}
  if(o.x<RB.w){o.x=RB.w;o.vx=0}if(o.x>L.w-RB.w){o.x=L.w-RB.w;o.vx=0}
  // たて
  const y0=o.y;o.y+=o.vy*dt;o.g=0;o.on=null;let top=null;for(const a of S)if(ov(a)){if(o.vy>=0&&y0<=a.y+.12+(a.dy?Math.abs(a.dy)+.05:0)){if(!top||a.y<top.y)top=a}else if(a.k!=='pass'&&o.vy<0&&y0-RB.h>=a.y+a.h-.12){o.y=a.y+a.h+RB.h;if(a.k==='spring'&&a.q.r===2){o.vy=15;o.ev='boing';o.sid=a.id}else o.vy=0}}
  if(top){o.y=top.y;if(top.k==='spring'&&top.q.r===0){o.vy=-19.5;o.sp=1;o.ev='boing';o.sid=top.id}else{o.vy=0;o.g=1;o.gk=top.k||'';if(top.k==='mov')o.on=top.id;if(top.k==='belt')o.bd=top.q.r%2?-1:1;if(top.k==='crumb'&&!(t-loc.cr[top.id]<3.5))loc.cr[top.id]=t}}
  o.w=o.g?0:wall;
  for(const q of B.fx){if(q.k==='warp'){const c=rCells('warp',q.r);for(let i=0;i<2;i++)if(!(t-(o.wt||-9)<.7)&&Math.hypot(q.x+c[i][0]+.5-o.x,q.y+c[i][1]+.5-o.y+RB.h/2)<.6){const z=c[1-i];o.x=q.x+z[0]+.5;o.y=q.y+z[1]+.5+RB.h/2;o.wt=t;o.on=null;o.g=0;o.ev='warp';break}}
    if(q.k==='coin'&&!loc.co[q.id]&&Math.hypot(q.x+.5-o.x,q.y+.5-o.y+RB.h/2)<.75){loc.co[q.id]=1;o.ev='coin'}}
  if(o.y>L.h+1.5)return{by:null};const h=rHit(B,o,t,loc);if(h)return{by:h.id};
  if(Math.abs(o.x-L.g[0])<1.1&&o.y>L.g[1]-2.2&&o.y<L.g[1]+.3)return{goal:1};return null}

GAMES.road={...coCommon,coop:0,rtq:true,nb:1,
  init(solo,duo,c){const G=coNew('road',solo,duo,c);G.st=c.st==='rand'?rint(RST.length):+c.st;Object.assign(G,{rn:0,pc:[],pid:0,P:{},hist:[],count:0});G.pts=Object.fromEntries(G.all.map(p=>[p,0]));this.put(G);return G},
  card(G,t){const l=RPK.filter(k=>RP[k].t!=='x'?!t||(t==='b'?RP[k].t==='b'||k==='spring':t==='w'?RP[k].t==='w':1):!t&&G.pc.length>3);let n=Math.random()*l.reduce((a,k)=>a+RP[k].w,0);for(const k of l)if((n-=RP[k].w)<=0)return k;return l[0]},
  put(G){G.rn++;G.phase='put';G.hand={};G.done=[];G.left=G.c.pt;for(const p of G.all){const h=[];const base=G.c.kind==='trap'?['w','w']:G.c.kind==='road'?['b','b']:['b','w'];while(h.length<G.c.hand){const k=this.card(G,base[h.length]);if(!h.includes(k))h.push(k)}G.hand[p]=shuf(h)}G.dirty=1},
  run(G){G.phase='run';G.count=3.4;G.t=0;G.fn={};G.boo={};for(const p of G.all)G.P[p]={x:RST[G.st].s[0],y:RST[G.st].s[1],f:1,g:1,s:0};G.dirty=1},
  act(G,p,a){if(G.over||!G.all.includes(p))return false;
    if(a.k==='pos'){const o=G.P[p];if(G.phase!=='run'||a.rn!==G.rn||!Number.isFinite(a.x)||!Number.isFinite(a.y))return 2;o.x=a.x;o.y=a.y;o.f=a.f<0?-1:1;o.g=a.g?1:0;o.s=a.s|0;return 2}
    if(a.rn!==G.rn)return false;
    if(G.phase==='put'){if(G.done.includes(p))return false;const L=RST[G.st];if(a.k==='skip'){G.done.push(p);coEv(G,{k:'skip',p});return true}if(a.k!=='set')return false;const k=G.hand[p][a.i],x=a.x|0,y=a.y|0,r=(a.r|0)%4;if(!k||rCan(L,G.pc,k,x,y,r)){coEv(G,{k:'no',p});return 2}
      if(k==='bomb'){const cs=rCells(k,0),d=G.pc.filter(q=>rCells(q.k,q.r).some(([c,e])=>cs.some(([f,h])=>f+x===c+q.x&&h+y===e+q.y)));G.pc=G.pc.filter(q=>!d.includes(q));coS(G,p,'bo',d.length);coEv(G,{k:'bomb',p,x,y,n:d.length})}else{G.pc.push({id:++G.pid,k,x,y,r,o:p,n:G.rn});coEv(G,{k:'set',p,x,y,pk:k})}
      G.done.push(p);return true}
    if(G.phase==='run'){if(a.k==='puff'){if(!G.c.boo||G.fn[p]?.d!==1||G.t-(G.boo[p]??-9)<4)return false;G.boo[p]=G.t;coS(G,p,'pu');coEv(G,{k:'puff',p,x:r2(+a.x||0),y:r2(+a.y||0),d:a.d<0?-1:1});return 2}
      if(G.count>0||G.fn[p])return false;const t=Math.max(0,Math.min(G.t+.3,+a.t||G.t));
      if(a.k==='fin'){const co=(Array.isArray(a.co)?a.co:[]).filter(i=>G.pc.some(q=>q.id===i&&q.k==='coin'));G.fn[p]={d:0,t,co:[...new Set(co)].length};coEv(G,{k:'fin',p});return true}
      if(a.k==='die'){const q=G.pc.find(q=>q.id===a.by);G.fn[p]={d:1,t,by:q?.id||null,o:q?.o||null,k:q?.k||null};G.P[p].s=1;if(q&&q.o!==p)coS(G,q.o,'ki');coS(G,p,'de');coEv(G,{k:'die',p,by:q?.o||null,pk:q?.k||null,x:r2(+a.x||0),y:r2(+a.y||0)});return true}}
    return false},
  score(G){const A=G.all,F=A.filter(p=>G.fn[p]&&!G.fn[p].d).sort((a,b)=>G.fn[a].t-G.fn[b].t),n=A.filter(p=>!G.off.includes(p)).length,easy=G.c.easy&&F.length>=2&&F.length>=n,g={};for(const p of A)g[p]=[];
    const D=G.c.dbl&&G.rn===G.c.rounds?2:1,add=(p,t,v)=>{g[p].push([t,v*D]);G.pts[p]+=v*D};
    F.forEach((p,i)=>{add(p,easy?'全員ゴール':'ゴール',easy?1:3);coS(G,p,'go');if(!i&&A.length>1){add(p,'一番乗り',1);coS(G,p,'fs')}if(F.length===1&&n>2)add(p,'1人だけゴール',2);if(G.fn[p].co){add(p,`金の歯車${G.fn[p].co>1?'×'+G.fn[p].co:''}`,G.fn[p].co);coS(G,p,'co',G.fn[p].co)}});
    if(G.c.trap)for(const p of A){const k=A.filter(q=>q!==p&&G.fn[q]?.d===1&&G.fn[q].o===p).length;if(k)add(p,`部品で${k}人をアウトに`,k)}
    // だれも着けなかったら、一番じゃまだった部品を1つ片づける
    G.gone=null;if(!F.length&&G.c.fix){const m={};for(const p of A){const b=G.fn[p]?.by;if(b)m[b]=(m[b]||0)+1}const id=Object.keys(m).sort((a,b)=>m[b]-m[a])[0],q=G.pc.find(q=>q.id===+id);if(q){G.pc=G.pc.filter(z=>z!==q);G.gone={k:q.k,o:q.o}}}
    G.gain=g;G.easy=easy?1:0;G.phase='res';G.left=5.5+Math.min(4,A.length*.5);G.dirty=1},
  tick(G,dt){if(G.over)return;const L=G.all.filter(p=>!G.off.includes(p));
    if(G.phase==='put'){G.left-=dt;if(G.left<=0||L.every(p=>G.done.includes(p))){if(!G.w8){G.w8=.9;return}G.w8-=dt;if(G.w8<=0){G.w8=0;this.run(G)}}return}
    if(G.phase==='run'){if(G.count>0){G.count-=dt;return}G.t+=dt;if(G.t>G.c.tm)for(const p of G.all)if(!G.fn[p]){G.fn[p]={d:2,t:G.t};G.dirty=1}if(L.every(p=>G.fn[p])){if(!G.w8){G.w8=1.3;return}G.w8-=dt;if(G.w8<=0){G.w8=0;for(const p of G.all)G.fn[p]=G.fn[p]||{d:2,t:G.t};this.score(G)}}return}
    if(G.phase==='res'){G.left-=dt;if(G.left<=0){if(G.rn>=G.c.rounds){rankOver(G,`${G.c.rounds}回走り終えた`);G.dirty=1}else this.put(G)}}},
  frame(G){return{c:r2(Math.max(0,G.count)),t:r2(G.t||0),rn:G.rn,ph:G.phase,lf:Math.ceil(Math.max(0,G.phase==='run'?G.c.tm-G.t:G.left)),pl:G.phase==='run'?G.all.filter(p=>!G.off.includes(p)).map(p=>{const o=G.P[p],f=G.fn[p];return[p,r2(o.x),r2(o.y),o.f,f?f.d?f.d===1?2:3:1:0,o.g]}):[],ev:coEvs(G)}},
  view(G,p){return{g:'road',all:G.all,pts:G.pts,phase:G.phase,rn:G.rn,max:G.c.rounds,st:G.st,pc:G.pc,hand:G.phase==='put'&&!G.done.includes(p)?G.hand[p]||null:null,done:G.done,fn:G.phase==='put'?null:G.fn,gain:G.phase==='res'||G.over?G.gain:null,easy:G.easy,gone:G.gone}}
};
GAMES.road.aw=[['現場かんとく','ki',n=>`部品で${n}回アウトにした`],['一番乗り王','fs',n=>`${n}回一番乗りした`],['ゴールの達人','go',n=>`${n}回ゴールした`],['歯車コレクター','co',n=>`金の歯車を${n}個持ち帰った`],['夜のおばけ','pu',n=>`${n}回、息をふきかけた`],['ころび名人','de',n=>`${n}回アウトになった`]];
