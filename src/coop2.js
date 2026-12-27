/* ---------- 13. みんなで1本道 ----------
   マスの大きさ1。y は下向きで、地面の上面が y=PG。自分の体は自分の端末で動かし、しかけは部屋主が動かす */
const PG=9,PH=13,PP={W:.62,H:.86,G:34,J:13.2,V:5.3,ROPE:4.4};
// マス：'#'壁 '^'とげ 'c'くずれる足場 '1'〜'9'特定の1人にだけ見える足場（床の番号）
function pathStage(st,n,c){const T=Array.from({length:PH},()=>[]),L={sg:[],btn:[],door:[],box:[],lift:[],mov:[],las:[],op:[],sign:[],spr:[],sca:[],key:[],lock:[],mod:{}};let x=0;
  const put=(X,Y,ch)=>{T[Y][X]=ch},gr=(k,top=PG)=>{for(let i=0;i<k;i++,x++)for(let y=top;y<PH;y++)put(x,y,'#')},pit=k=>{x+=k},rn=(a,b)=>a+rint(b-a+1);
  const S={
    gap(){for(let i=0,k=rn(2,3);i<k;i++){pit(rn(2,3));gr(rn(2,3));if(Math.random()<.5&&st>1){put(x-1,PG-1,'^');gr(2)}}},
    wall(){const h=n===1?2:n>=3&&st>2&&Math.random()<.6?4:3,a=x+3;gr(4);const b=x;gr(6,PG-h);if(n>1){L.btn.push({x:b+2.5,y:PG-h,id:L.op.length+100,latch:1,s:L.sg.length-1});L.op.push({x:b-2,y:PG-(h-2),w:2,need:h-1,s:L.sg.length-1});L.sign.push({x:a-1.5,y:PG-4.6,t:'肩車で登れ'})}gr(3)},
    door(){const id=L.door.length;gr(2);L.btn.push({x:x+.5,y:PG,id,s:L.sg.length-1,hold:n===1?4:.35});gr(4);L.door.push({x,s:L.sg.length-1});gr(3);L.btn.push({x:x+.5,y:PG,id,s:L.sg.length-1,hold:n===1?4:.35});gr(3);if(n>1)L.sign.push({x:x-9.5,y:PG-4,t:'押している間だけ開く'})},
    lift(){gr(3);const w=n<4?3:n<7?4:5;L.lift.push({x,w,y0:PG,y1:PG-5,need:n,s:L.sg.length-1});for(let i=0;i<w;i++,x++)for(let y=PG+1;y<PH;y++)put(x,y,'#');gr(5,PG-5);gr(3)},
    box(){const need=Math.min(n,3);gr(3);L.box.push({x:x+1,w:2,max:x+8,need,s:L.sg.length-1});gr(9);gr(5,PG-4);gr(3)},
    hid(){const who=rint(n),k=rn(4,5);gr(2);L.sign.push({x:x-1.5,y:PG-4,t:'?',who});let y=PG;for(let i=0;i<k;i++){pit(i?rn(1,2):2);y=cl(y+rn(-1,1),PG-2,PG);const w=rn(1,2);for(let j=0;j<w;j++)put(x+j,y,String(who+1));x+=w}pit(y<PG-1?1:2);gr(3)},
    crumb(){gr(2);const k=rn(7,10);for(let i=0;i<k;i++){if(i%4!==3)put(x+i,PG,'c')}x+=k;gr(3)},
    mover(){gr(3);const d=rn(8,10),w=r2(Math.min(4.4,1.9+n*.35));L.mov.push({x0:x+.3,x1:x+d-w-.3,y:PG,w,T:7.5});pit(d);gr(4)},
    // ばね：高く飛ぶ
    spring(){gr(3);L.spr.push({x:x+.5,y:PG});gr(2);if(Math.random()<.5){gr(5,PG-5);gr(2)}else{x--;for(let y=PG;y<PH;y++)T[y][x]=undefined;pit(5);L.spr.push({x:x+.5,y:PG});gr(1);pit(5);gr(3)}},
    // 赤と青が入れ替わる床
    blink(){gr(2);const k=rn(4,6);for(let i=0;i<k;i++){for(let j=0;j<2;j++)put(x+j,PG,i%2?'b':'r');x+=2;if(i%2&&Math.random()<.4)x++}gr(3)},
    // 天びん：左に乗ると右が上がる
    scale(){gr(4);const a=x;L.sca.push({a:a+.2,b:a+5.2,w:2.6,s:L.sg.length-1});L.sign.push({x:a+1.5,y:PG-4,t:'1人が右、残りは左に乗れ'});gr(8);const b=x;gr(6,PG-4);L.btn.push({x:b+2.5,y:PG-4,id:L.op.length+100,latch:1,s:L.sg.length-1});L.op.push({x:b-2.6,y:PG-2,w:2,need:2,s:L.sg.length-1});gr(3)},
    // 高い所の鍵を取って、扉まで運ぶ
    key(){gr(4);const h=n===1?2:3;for(let j=0;j<2;j++)put(x+j,PG-h,'#');L.key.push({x:x+1,y:PG-h,s:L.sg.length-1});if(n>1)L.sign.push({x:x+1,y:PG-h-2.2,t:'肩車で鍵を取れ'});gr(7);L.lock.push({x,s:L.sg.length-1});gr(3)},
    laser(){gr(2);for(let i=0;i<3;i++){L.las.push({x:x+1,ph:i*.9+rnd01(),T:2.6});gr(3)}gr(2)}};
  const calm=['gap','crumb','laser','spring','blink','mover'],team=n>1?['wall','door','lift','box','hid','scale','key']:['door','box','hid','key','lift'];
  if(c.mod){if(st%4===3&&n>1)L.mod.rope=1;if(st%4===0)L.mod.chase=1}
  if(L.mod.rope)team.splice(team.indexOf('door'),1); // ひもが届かないので扉は出さない
  const need=Math.min(6,2+Math.ceil(st/2)),l=[];let bag=[];while(l.length<need){if(L.mod.chase){l.push(pick(['gap','crumb','laser','spring'].filter(k=>k!==l.at(-1))));continue}if(!bag.length)bag=shuf([...new Set(team)]);l.push(l.length%2===0&&st<3&&!l.length?pick(calm):Math.random()<.68?bag.pop():pick(calm.filter(k=>k!==l.at(-1))))}
  gr(8);for(const k of l){L.sg.push({k,x});if(L.sg.length>1)L.sg.at(-1).x=x;S[k]();L.sg.at(-1).e=x;gr(1)}L.goal=x+4;gr(9);
  for(let y=0;y<PH;y++){put(0,y,'#');put(x-1,y,'#')}
  L.w=x;L.t=T.map(r=>{let s='';for(let i=0;i<x;i++)s+=r[i]||'.';return s});return L}
const rnd01=()=>r2(Math.random());
const pRope=(G)=>G.lv.mod.rope;
GAMES.path={...coCommon,
  init(solo,duo,c){const G=coNew('path',solo,duo,c);Object.assign(G,{st:0,fall:0,best:0,rest:0,rs:0});G.P={};this.stage(G);return G},
  stage(G){G.st++;G.lv=pathStage(G.st,G.all.length,G.c);G.cp=-1;G.seen={};this.reset(G);G.dirty=1},
  spawn(G,i){const x=G.cp<0?2.2:G.lv.sg[G.cp].x-1.2;return[r2(x+i*.7-(G.cp<0?0:Math.min(G.all.length-1,5)*.35)),PG]},
  reset(G){const L=G.lv,k=G.cp;G.bx=L.box.map(b=>b.s<k&&G.bx?b.max:b.x);G.ly=L.lift.map(l=>l.y0);G.lw=L.lift.map(l=>[0,Math.min(l.need,G.all.length)]);G.bt=L.btn.map((b,i)=>b.latch&&b.s<k&&G.bt?.[i]?1:0);G.cr={};G.sb=L.sca.map(()=>PG);G.sn2=L.sca.map(()=>[0,1]);G.kh=L.key.map(()=>null);G.lk=L.lock.map((b,i)=>b.s<k&&G.lk?.[i]?1:0);G.ch=(k<0?-4:L.sg[k].x-2)-9;G.rs++;G.all.forEach((p,i)=>{const[x,y]=this.spawn(G,i);G.P[p]={x,y,s:0,f:1,g:1,in:0}})},
  die(G,p,k){G.fall++;coS(G,p,'fa');coEv(G,{k:'fall',p,h:k});this.reset(G)},
  act(G,p,a){const o=G.P[p];if(!o||G.over)return false;if(a.k==='pos'){if(a.rs!==G.rs||G.rest>0||!Number.isFinite(a.x)||!Number.isFinite(a.y))return 2;o.x=a.x;o.y=a.y;o.s=a.s|0;o.f=a.f<0?-1:1;o.g=a.g?1:0;if(a.j){coS(G,p,'ju',a.j)}return 2}
    if(a.k==='redo'){if(G.rest>0||G.count>0||a.rs!==G.rs)return false;coEv(G,{k:'redo',p});this.reset(G);return 2}
    if(a.k==='fall'&&a.rs===G.rs&&G.rest<=0&&G.count<=0){this.die(G,p,a.h);return 2}return false},
  tick(G,dt){if(G.over)return;if(G.count>0){G.count-=dt;return}if(G.rest>0){G.rest-=dt;if(G.rest<=0){if(G.st>=G.c.st)return coEnd(G,true,`${G.c.st}ステージを${mmss(G.t)}で突破した。やり直しは${G.fall}回`);this.stage(G)}return}
    G.t+=dt;const L=G.lv,ps=on1(G).map(p=>G.P[p]),n=ps.length;
    // ボタンと扉
    L.btn.forEach((b,i)=>{const on=ps.some(o=>o.g&&Math.abs(o.x-b.x)<.75&&Math.abs(o.y-b.y)<.3||b.latch&&o.x>b.x+.6&&o.x<b.x+5);if(b.latch){if((on||n<L.op[b.id-100].need)&&!G.bt[i]&&(on||ps.some(o=>o.x>b.x-6))){G.bt[i]=1;const q=on1(G).find(p=>G.P[p].g&&Math.abs(G.P[p].x-b.x)<.9);if(q)coS(G,q,'bu');coEv(G,{k:'step'})}}else G.bt[i]=on?(n===1?4:b.hold):Math.max(0,G.bt[i]-dt)});
    // 箱
    L.box.forEach((b,i)=>{if(G.bx[i]>=b.max)return;const k=ps.filter(o=>o.s===1&&o.x<G.bx[i]&&o.y>PG-2&&G.bx[i]-o.x<.55+b.w/2+Math.min(n,8)*.62).length,need=Math.min(b.need,n);G['pn'+i]=k;if(k>=need){G.bx[i]=Math.min(b.max,G.bx[i]+1.9*dt)}});
    // リフト
    L.lift.forEach((l,i)=>{const k=ps.filter(o=>o.x>l.x-.1&&o.x<l.x+l.w+.1&&o.y<G.ly[i]+.35&&o.y>G.ly[i]-5).length,need=Math.max(1,Math.min(l.need,ps.filter(o=>o.x<l.x+l.w+.2||o.x<l.x+l.w+5&&o.y<l.y1+.1).length));G.lw[i]=[k,need];if(k>=need)G.ly[i]=Math.max(l.y1,G.ly[i]-1.7*dt);else if(!k)G.ly[i]=Math.min(l.y0,G.ly[i]+2.5*dt)});
    // 天びん：左の皿の人数で右の皿が上がる
    L.sca.forEach((q,i)=>{const k=ps.filter(o=>o.x>q.a-.2&&o.x<q.a+q.w+.2&&o.y>PG-.3).length+ps.filter(o=>o.x>q.a-.2&&o.x<q.a+q.w+.2&&o.y<=PG-.3&&o.y>PG-4&&o.g).length,need=Math.max(1,Math.floor(n/2)),y=PG-3*Math.min(1,k/need);G.sn2[i]=[k,need];G.sb[i]+=cl(y-G.sb[i],-2.6*dt,2.6*dt)});
    // 鍵と錠
    L.key.forEach((q,i)=>{const L1=L.lock[i];if(G.lk[i])return;if(G.kh[i]&&G.off.includes(G.kh[i]))G.kh[i]=null;if(!G.kh[i]){const p=on1(G).find(p=>n===1?Math.abs(G.P[p].x-q.x)<.9:Math.hypot(G.P[p].x-q.x,G.P[p].y-q.y)<.9);if(p){G.kh[i]=p;coS(G,p,'ke');coEv(G,{k:'key',p})}}else if(Math.abs(G.P[G.kh[i]].x-L1.x-.5)<1.5&&G.P[G.kh[i]].y>PG-3){G.lk[i]=1;coEv(G,{k:'lock',p:G.kh[i]})}});
    // くずれる足場・見えない足場
    for(const o of ps)if(o.g){const X=Math.floor(o.x),Y=Math.round(o.y);for(const q of[Math.floor(o.x-.25),X,Math.floor(o.x+.25)]){const ch=L.t[Y]?.[q];if(ch==='c'&&!(q in G.cr))G.cr[q]=0;if(ch>='1'&&ch<='9')G.seen[q+'_'+Y]=1}}
    for(const k in G.cr){G.cr[k]+=dt;if(G.cr[k]>3.4)delete G.cr[k]}
    // 追いかけてくる闇
    if(L.mod.chase){G.ch+=dt*(1.55+G.st*.06);const last=Math.min(...ps.map(o=>o.x));if(last-G.ch>11)G.ch=last-11;if(ps.some(o=>o.x<G.ch)){const p=on1(G).find(p=>G.P[p].x<G.ch);return this.die(G,p,'闇')}}
    // 中間地点とゴール
    const mn=Math.min(...ps.map(o=>o.x));L.sg.forEach((s,i)=>{if(i>G.cp&&mn>s.x-.6&&ps.every(o=>o.y>PG-1.5)){G.cp=i;if(i)coEv(G,{k:'cp'})}});
    if(ps.every(o=>Math.abs(o.x-L.goal)<1.9&&o.g)){G.rest=2.6;coEv(G,{k:'goal'})}},
  frame(G,p){return{c:r2(G.count),t:r2(G.t),st:G.st,fall:G.fall,rs:G.rs,rest:r2(Math.max(0,G.rest)),sp:Object.fromEntries(G.all.map((q,i)=>[q,this.spawn(G,i)])),bx:G.bx.map(r2),ly:G.ly.map(r2),lw:G.lw,pn:G.lv.box.map((b,i)=>[G['pn'+i]||0,Math.min(b.need,on1(G).length)]),ln:on1(G).length,bt:G.bt.map(v=>v>0?1:0),cr:Object.fromEntries(Object.entries(G.cr).map(([k,v])=>[k,r2(v)])),sn:Object.keys(G.seen),sb:G.sb.map(r2),sq:G.sn2,kh:G.kh.map(p=>p?G.all.indexOf(p):-1),lk:G.lk,ch:G.lv.mod.chase?r2(G.ch):null,cp:G.cp,pl:G.all.filter(q=>!G.off.includes(q)).map(q=>{const o=G.P[q];return[q,r2(o.x),r2(o.y),o.f,o.s,o.g]}),ev:coEvs(G)}},
  rep(G,ok){const k=G.fall/G.c.st;return{star:k<=1?3:k<=3?2:1,aw:coAw(G,[['鍵の番人','ke',n=>`鍵を${n}回取った`],['先頭の勇者','bu',n=>`足場のボタンを${n}回押した`],['はね回り賞','ju',n=>`${n}回ジャンプした`],['おっちょこちょい','fa',n=>`${n}回やり直しの原因になった`]]),m:[-Math.round(G.t),mmss(G.t)]}},
  view(G,p){return{g:'path',all:G.all,phase:G.phase,st:G.st,lv:G.lv}}
};
/* 体の動き。lv:ステージ s:しかけの状態{bx,ly,bt,cr,t} o:自分{x,y,vx,vy,g} inp:{x,j} oth:ほかの人[[x,y]...] */
const pMov=(m,t)=>{const k=(1-Math.cos(t/m.T*Math.PI*2))/2;return m.x0+(m.x1-m.x0)*k};
const pBl=(ch,t)=>(Math.floor(t/1.8)%2===0)===(ch==='r');
const pLas=(l,t)=>((t/l.T+l.ph)%1)<.5;
function pSolid(lv,s,X,Y){if(X<0||X>=lv.w)return true;if(Y<0||Y>=PH)return false;const c=lv.t[Y][X];if(c==='#')return true;for(let i=0;i<lv.door.length;i++)if(lv.door[i].x===X&&Y<PG&&!lv.btn.some((b,j)=>b.id===i&&s.bt[j]))return true;const K=lv.lock||[];for(let i=0;i<K.length;i++)if(K[i].x===X&&Y<PG&&!s.lk?.[i])return true;return false}
function pStep(lv,s,o,inp,dt,oth=[],rope=null){const W=PP.W/2,H=PP.H;
  // 乗っているものと一緒に動く
  const tops=[];lv.mov.forEach((m,i)=>{const a=pMov(m,s.t);tops.push({id:'m'+i,x0:a,x1:a+m.w,y:m.y})});lv.lift.forEach((l,i)=>tops.push({id:'l'+i,x0:l.x,x1:l.x+l.w,y:s.ly[i]}));lv.op.forEach((p,i)=>{const j=lv.btn.findIndex(b=>b.id===100+i);if(s.bt[j])tops.push({id:'o'+i,x0:p.x,x1:p.x+p.w,y:p.y})});(lv.sca||[]).forEach((q,i)=>tops.push({id:'s'+i,x0:q.a,x1:q.a+q.w,y:PG},{id:'t'+i,x0:q.b,x1:q.b+q.w,y:s.sb?.[i]??PG}));oth.forEach(([x,y,id])=>tops.push({id:'p'+id,x0:x-W-.08,x1:x+W+.08,y:y-H,man:1}));lv.box.forEach((b,i)=>tops.push({id:'b'+i,x0:s.bx[i]-b.w/2,x1:s.bx[i]+b.w/2,y:PG-b.w,box:1}));
  for(let x=Math.floor(o.x-2);x<=o.x+2;x++)for(let y=0;y<PH;y++){const c=lv.t[y]?.[x];if(c==='c'&&!(s.cr[x]>.5)||c>='1'&&c<='9'||(c==='r'||c==='b')&&pBl(c,s.t))tops.push({id:c+x,x0:x,x1:x+1,y})}
  let on=o.on&&tops.find(t=>t.id===o.on);if(on&&o.px!=null&&on.id===o.on){const d=on.x0-o.px;if(Math.abs(d)<.6)o.x+=d;if(o.g&&Math.abs(on.y-o.y)<.6)o.y=on.y}
  // 横
  const tv=inp.x*PP.V,ac=o.g?60:38;o.vx+=cl(tv-o.vx,-ac*dt,ac*dt);let nx=o.x+o.vx*dt;o.push=0;
  if(rope)for(const r of rope){const d=nx-r;if(d>PP.ROPE&&nx>o.x)nx=Math.max(o.x-4*dt,r+PP.ROPE);if(d<-PP.ROPE&&nx<o.x)nx=Math.min(o.x+4*dt,r-PP.ROPE)}
  const hitX=(x,y)=>{for(const yy of[y-.06,y-H/2,y-H+.04])for(const xx of[x-W,x+W])if(pSolid(lv,s,Math.floor(xx),Math.floor(yy)))return true;return false};
  const boxHit=(x,y)=>lv.box.findIndex((b,i)=>x+W>s.bx[i]-b.w/2&&x-W<s.bx[i]+b.w/2&&y>PG-b.w+.12&&y-H<PG);
  if(hitX(nx,o.y)){if(!hitX(o.x,o.y)){o.vx=0}else{o.x=nx}}else{const b=boxHit(nx,o.y),b0=boxHit(o.x,o.y);if(b>=0&&(b0<0||Math.abs(nx-s.bx[b])<Math.abs(o.x-s.bx[b]))){o.vx=0;if(nx<s.bx[b])o.x=Math.min(o.x,s.bx[b]-lv.box[b].w/2-W-.005)}else o.x=nx}
  if(inp.x>0){const q=boxHit(o.x+.12,o.y)>=0||oth.some(([x,y])=>x>o.x&&x-o.x<PP.W+.25&&Math.abs(y-o.y)<.3);if(q)o.push=1}
  // 縦
  if(o.g)o.co=.09;else o.co=Math.max(0,(o.co||0)-dt);if(inp.j)o.jb=.12;else o.jb=Math.max(0,(o.jb||0)-dt);
  if(o.jb>0&&o.co>0){o.vy=-PP.J;o.g=0;o.co=0;o.jb=0;o.on=null;on=null;o.sp=0;o.jn=(o.jn||0)+1}
  o.vy=Math.min(15,o.vy+PP.G*dt);if(!inp.h&&o.vy<-5&&!o.sp)o.vy+=PP.G*.9*dt;let ny=o.y+o.vy*dt;const was=o.y;o.g=0;let nOn=null;
  if(o.vy>=0){let best=null;for(const t of tops)if(o.x+W>t.x0+.02&&o.x-W<t.x1-.02&&was<=t.y+.2&&ny>=t.y-.001&&(best==null||t.y<best.y))best=t;
    let gy=null;for(let Y=Math.floor(was+.001);Y<=Math.floor(ny+.001);Y++){if(pSolid(lv,s,Math.floor(o.x-W+.02),Y)||pSolid(lv,s,Math.floor(o.x+W-.02),Y)){if(Y>=was-.25){gy=Y;break}}}
    if(best&&(gy==null||best.y<=gy)){ny=best.y;o.vy=0;o.g=1;nOn=best}else if(gy!=null){ny=gy;o.vy=0;o.g=1}}
  else{const Y=Math.floor(ny-H);if(pSolid(lv,s,Math.floor(o.x-W+.04),Y)||pSolid(lv,s,Math.floor(o.x+W-.04),Y)){ny=Math.max(ny,Y+1+H);o.vy=0}}
  if(o.g)for(const q of lv.spr||[])if(Math.abs(o.x-q.x)<.55&&Math.abs(ny-q.y)<.1){o.vy=-20;o.g=0;o.sp=1;o.co=0;o.bo=1;nOn=null}
  o.y=ny;o.on=nOn?.id||null;o.px=nOn?nOn.x0:null;
  // 当たると最初から
  if(o.y>PH+1)return'穴';for(const xx of[o.x-W*.6,o.x+W*.6])if(lv.t[Math.floor(o.y-.15)]?.[Math.floor(xx)]==='^')return'とげ';
  for(const l of lv.las)if(pLas(l,s.t)&&Math.abs(o.x-(l.x+.5))<W+.08&&o.y>PG-6)return'光線';return null}
