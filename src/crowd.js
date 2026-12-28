/* ===== まぎれんぼ =====  手配書の人を、大群の中から相手チームより先に見つける
   会場は横100×縦CWH。だれがどこにいるかは seed と時間だけで決まるので、全員の画面で同じになる（通信するのは条件と、指の場所だけ） */
const CWH=115,CWA=['c','h','o','f'],CWAN={c:'色',h:'帽子',o:'服',f:'顔'};
const CWF=['ふつう','ねむい','ウインク','おこる','にっこり','びっくり','めがね','ひげ','べろ','サングラス','なみだ','マスク'];
const CWC=[0,1,2,3,4,5,6,7,8,9,10,11]; // 見分けのつく色だけ使う
// 群衆の動き [名前, 説明, 人数の倍率]
const CWM={mob:['ぎゅうぎゅう','すきまなく並んでいる',1],wave:['満員電車','全員がゆれ動く',1],flow:['すれちがい','列ごとに左右へ流れる',1],fall:['エスカレーター','列ごとに上下へ流れる',1],ball:['うようよ','好き勝手に歩き回る',.85],ring:['ぐるぐる','輪になって回る',.72],swap:['席がえ','ときどき全員が場所を入れかわる',.95],pass:['通りすぎ','半分以上は画面の外。通るのを待つ',1.25],dash:['ダッシュ','いっせいに走って、急に止まる',.8],eight:['8の字','全員が8の字を描いて動く',.75],pulse:['おしくらまんじゅう','中央に集まって、また広がる',.7],cross:['交差点','上下左右から人が流れこむ',.9]};
// しかけ [名前, 説明, 人数の倍率, 種類]
const CWX={dark:['くらやみ','明かりは、チーム全員の指とマウスのまわりだけ',.62,'v'],blink:['点滅','会場の明かりが、ついたり消えたりする',.85,'v'],cloud:['くも','大きな雲が上を流れて、人をかくす',.92,'v'],pop:['もぐら','全員が、出たり引っこんだりする',.82,'v'],
 gray:['白黒','会場に色がない。色では見分けられない',1,'b'],spin:['くるくる','全員が回っている',.85,'b'],turn:['ふりむき','背中を向けている間は、顔が見えない',.85,'b'],twin:['そっくり軍団','ほかの全員が同じ見た目。ちがうのは顔だけ',1.1,'b'],
 torn:['やぶれた手配書','特徴が1つ、読めなくなっている',1,'p'],mem:['消える手配書','少したつと手配書が見えなくなる',.95,'p'],split:['ばらばら手配書','特徴が、チームの1人ずつに分けて配られる。声で伝え合う',.9,'p'],trio:['3人組','3人とも見つけるまで終わらない',.95,'x']};
const CWJ={dark:['停電','相手の会場を6秒まっくらにする',6],rush:['大あわて','相手の群衆を6秒、大急ぎで動かす',6],flip:['さかさま','相手の会場を7秒さかさまにする',7],cloud:['くも','相手の会場を7秒くもだらけにする',7],steal:['手配書どろぼう','相手の手配書を9秒かくす',9]};
const CWL=[{n:[45,95],s:[.25,.7],m:[0,1],v:.7},{n:[80,150],s:[.6,1],m:[1,2],v:.95},{n:[115,190],s:[.85,1],m:[1,3],v:1.15},{n:[170,250],s:[1,1],m:[2,3],v:1.35}];
// 顔が1つだけちがう会場では、よく似た顔どうしを使う
const CWFN=[[10,2],[4],[0,8],[10],[1,8],[6],[5,9],[11],[0,2],[6],[0,3],[7]];
const cwPick=(r,l)=>l[Math.floor(r()*l.length)],cwShuf=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cwKey=(l,S)=>CWA.map(a=>a===S.torn||a==='c'&&S.x.includes('gray')?'':l[a]).join();
const cwDif=S=>CWA.filter(a=>a!==S.torn&&!(a==='c'&&S.x.includes('gray')));
const cwVal=(r,a)=>a==='c'?cwPick(r,CWC):a==='h'?1+Math.floor(r()*(HATS.length-1)):a==='o'?1+Math.floor(r()*(CLO.length-1)):Math.floor(r()*CWF.length);
const cwMod=(a,n)=>((a%n)+n)%n,cwTri=(v,a,b)=>{const w=b-a,q=cwMod(v-a,2*w);return a+(q<w?q:2*w-q)};
/* 会場を作る。ti はチームの番号、f は人数の倍率（ハンデ） */
const CWB={};
function cwBoard(S,ti,f=1){const key=[S.seed,ti,f].join();if(CWB[key])return CWB[key];const ks=Object.keys(CWB);if(ks.length>8)delete CWB[ks[0]];
  const r0=mRng(S.seed),r=mRng(S.seed+(ti+1)*7919),n0=Math.max(24,Math.round(S.n*f)),dif=cwDif(S),bad=new Set(S.tg.map(l=>cwKey(l,S))),twin=S.x.includes('twin');
  // ならぶ種類の会場は、すきまができない人数にそろえる
  const CL=m=>{const a=Math.sqrt(11500/(m*.92)),c=Math.max(3,Math.round(100/(.8*a)));return[c,Math.ceil(m/c)]},[c0_,r0_]=CL(n0),n=['mob','wave','swap'].includes(S.m)?c0_*r0_:n0;
  const L=S.tg.map(l=>({...l})),near=[],mid=[];
  for(const T of S.tg){const alt=a=>{const o=[];let g=0;while(o.length<3&&g++<60){const v=cwVal(r0,a);if(v!==T[a]&&!o.includes(v))o.push(v)}return o},A=Object.fromEntries(CWA.map(a=>[a,alt(a)])),fix=l=>{if(S.torn)l[S.torn]=cwPick(r0,[T[S.torn],...A[S.torn]]);return l},add=(t,l)=>{if(!bad.has(cwKey(l,S)))t.push(l)};
    if(twin){if(S.torn!=='f')A.f=cwShuf(r0,CWFN[T.f]);const a=S.torn!=='f'?'f':cwPick(r0,dif);add(near,{...T,[a]:A[a][0]});continue}
    for(const a of dif)for(const v of A[a])add(near,fix({...T,[a]:v}));
    for(let i=0;i<9;i++){const[a,b,c]=cwShuf(r0,dif);const l={...T,[a]:cwPick(r0,A[a]),[b]:cwPick(r0,A[b])};if(c&&r0()<.5)l[c]=cwPick(r0,A[c]);add(mid,fix(l))}}
  const k0=S.tg.length,off=L.length;L.push(...near,...mid);const P=[];for(let i=0;i<n;i++)P.push({i,l:i<k0?i:off+(!mid.length||r()<S.sim?Math.floor(r()*near.length):near.length+Math.floor(r()*mid.length)),a:r()*6.283,b:r()*6.283,u:r(),v:r(),w:r(),d:r()<.5?1:-1});
  // 大きさと並び
  const B={S,n,P,L,k0,m:S.m,sp:S.sp*(S.x.includes('dark')?.72:1),seed:S.seed+ti*31};
  const area=S.m==='ring'||S.m==='pulse'?7900:11500*(S.m==='pass'?2.1:1),a=Math.sqrt(area/(n*.92));B.s=Math.max(7.6,Math.min(15,a));const s=B.s;
  let cw=100,cols=c0_,rows=r0_;
  const cells=[];const gy=i=>s*.95+(CWH-s*1.5)*(rows<2?.5:i/(rows-1)),gx=(i,j)=>s*.42+(i+.5+(j%2?.24:-.24))*(cw-s*.84)/cols;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)cells.push([gx(i,j),gy(j),j,i]);B.cells=cells;
  const jt=.11*a;
  if(S.m==='mob'||S.m==='wave'){const o=cwShuf(r,cells);P.forEach((p,i)=>{p.x=o[i][0]+(p.u-.5)*2*jt;p.y=o[i][1]+(p.v-.5)*2*jt})}
  else if(S.m==='swap')B.pm={};
  else if(S.m==='flow'||S.m==='pass'){const W=S.m==='pass'?215:100+s*1.6,R=Math.max(3,Math.round((CWH-s*.4)/(1.12*Math.max(a,s*.8)))),pr=Math.ceil(n/R),d=Array.from({length:R},(_,j)=>({v:(S.m==='pass'?22+r()*13:9+r()*13)*(S.m==='pass'?(S.seed%2?1:-1):j%2?1:-1)}));B.W=W;const o=cwShuf(r,[...Array(pr*R).keys()]);P.forEach((p,i)=>{const j=o[i]%R,q=Math.floor(o[i]/R);p.x=(q+.5+(p.u-.5)*.3)*W/pr;p.y=s*.95+(CWH-s*1.5)*j/(R-1)+(p.v-.5)*jt;p.q=d[j].v})}
  else if(S.m==='fall'){const H=CWH+s*1.8,C=Math.max(4,Math.round(100/(.82*Math.max(a,s*.85)))),pr=Math.ceil(n/C),d=Array.from({length:C},(_,j)=>(9+r()*12)*(j%2?1:-1));B.H=H;const o=cwShuf(r,[...Array(pr*C).keys()]);P.forEach((p,i)=>{const j=o[i]%C,q=Math.floor(o[i]/C);p.x=(j+.5)*100/C+(p.u-.5)*jt;p.y=(q+.5+(p.v-.5)*.25)*H/pr;p.q=d[j]})}
  else if(S.m==='cross'){B.W=100+s*2;B.H=CWH+s*2;P.forEach((p,i)=>{p.g=i<k0?Math.floor(p.w*4):i%4;p.x=p.u*B.W;p.y=p.v*B.H;p.q=11+p.w*11})}
  else if(S.m==='ring'){const sl=[],J=Math.max(3,Math.round(46/(1.02*Math.max(a,s*.82))));for(let j=0;j<J;j++){const R=46*(j+.55)/(J-.45),m=Math.max(3,Math.round(6.283*R));sl.push([R,m,(j%2?1:-1)*(.16+.2*r()+.9/(R*.12+3)*.3)])}const tot=sl.reduce((q,x)=>q+x[1],0);let c=[];sl.forEach(([R,m,w])=>{const k=Math.max(2,Math.ceil(n*m/tot));for(let i=0;i<k;i++)c.push([R,6.283*(i/k),w])});c=cwShuf(r,c);P.forEach((p,i)=>{const q=c[i%c.length];p.R=q[0];p.a=q[1];p.q=q[2]})}
  else if(S.m==='pulse')P.forEach(p=>{p.R=6+44*Math.sqrt(p.u)});
  else if(S.m==='eight')P.forEach(p=>{p.x=22+p.u*56;p.y=30+p.v*60;p.q=.55+p.w*.55;p.R=14+p.u*8});
  else P.forEach(p=>{p.x=p.u*100;p.y=p.v*CWH;const an=p.a,v=(S.m==='dash'?30:9)+p.w*(S.m==='dash'?18:12);p.vx=Math.cos(an)*v;p.vy=Math.sin(an)*v}); // うようよ・ダッシュ
  // 時間がたつと帰る順番
  const lv=cwShuf(r,P.slice(k0).map(p=>p.i));lv.forEach((i,j)=>P[i].z=j/lv.length);
  return CWB[key]=B}
const cwPm=(B,k)=>{if(!B.pm[k]){for(const q in B.pm)if(q<k-2)delete B.pm[q];B.pm[k]=cwShuf(mRng(B.seed+k*977),[...B.cells.keys()])}return B.pm[k]};
// 妨害「大あわて」の分だけ、群衆の時計を進める
const cwTe=(t,fx)=>{let e=t;for(const q of fx||[])if(q.k==='rush')e+=1.9*Math.max(0,Math.min(t,q.at+q.d)-q.at);return e};
const cwOn=(fx,k,t)=>(fx||[]).some(q=>q.k===k&&t>=q.at&&t<q.at+q.d);
// i番の人の場所。o に x,y,回転r,横のつぶれ w,出ている割合 v を書く
function cwPos(B,p,t,o,q=0){const s=B.s,T=t*B.sp;let x=p.x,y=p.y;o.r=0;o.w=1;o.v=1;
  switch(B.m){
    case'mob':y-=Math.abs(Math.sin(t*2.2+p.a))*s*.05;break;
    case'wave':x+=Math.sin(T*1.5+y*.07)*7+Math.sin(T*2.3+p.a)*1.4;y+=Math.sin(T*1.1+x*.05)*4;break;
    case'flow':case'pass':x=cwMod(x+p.q*T,B.W)-s*.8-(B.m==='pass'?(B.W-100)/2-s*.8:0);y-=Math.abs(Math.sin(t*5+p.a))*s*.07;break;
    case'fall':y=cwMod(y+p.q*T,B.H)-s*.6;break;
    case'cross':if(p.g<2){x=cwMod(x+(p.g?1:-1)*p.q*T,B.W)-s;y=p.v*(CWH-s)+s*.7}else{y=cwMod(y+(p.g===2?1:-1)*p.q*T,B.H)-s*.5;x=p.u*(100-s)+s*.5}break;
    case'ring':{const a=p.a+p.q*T*1.5;x=50+Math.cos(a)*p.R;y=CWH/2+2+Math.sin(a)*p.R*1.1;break}
    case'pulse':{const q=.5+.5*Math.cos(T*.95),R=p.R*(.3+.7*q),a=p.a+p.d*T*.28;x=50+Math.cos(a)*R;y=CWH/2+2+Math.sin(a)*R*1.12;break}
    case'eight':{const a=T*p.q*p.d+p.a;x+=Math.sin(a)*p.R*1.1;y+=Math.sin(a*2+p.b*.2)*p.R*.75;break}
    case'swap':{const D=3.3/Math.max(.8,B.sp),k=Math.floor(T/B.sp/D),q=Math.max(0,((t/D)-k-.72)/.28),e=q*q*(3-2*q),A=B.cells[cwPm(B,k)[p.i%B.cells.length]],C=B.cells[cwPm(B,k+1)[p.i%B.cells.length]];x=A[0]+(C[0]-A[0])*e;y=A[1]+(C[1]-A[1])*e-Math.sin(q*3.14)*s*.3;break}
    case'dash':{const c=2.5,q=(Math.floor(t/c)*1.05+Math.min(t%c,1.05))*B.sp;x=cwTri(x+p.vx*q,s*.45,100-s*.45);y=cwTri(y+p.vy*q,s*.8,CWH-s*.5);break}
    default:x=cwTri(x+p.vx*T,s*.45,100-s*.45);y=cwTri(y+p.vy*T,s*.8,CWH-s*.5)}
  if(q&&(B.m==='mob'||B.m==='swap'||B.m==='wave')){x+=Math.sin(t*6+p.a)*6;y+=Math.cos(t*5+p.b)*5}
  const X=B.S.x;if(X.includes('spin'))o.r=p.b+t*p.d*(1.1+p.w*1.3)*Math.min(1.2,B.sp);if(X.includes('turn'))o.w=Math.cos(t*(1.3+p.w*.7)+p.b);
  if(X.includes('pop')){const c=3.4,q=cwMod(t+p.b/6.283*c,c);o.v=q<.2?q/.2:q<1.75?1:q<1.95?1-(q-1.75)/.2:0}
  o.x=x;o.y=y;return o}
// 帰った人（0=いる 1=もういない）
const cwGone=(p,t,S)=>p.z==null||!S.lv0||p.z>.8?0:Math.max(0,Math.min(1,(t-S.lv0-p.z/.8*(S.lv1-S.lv0))/.5));

const cwNew=()=>({cu:{},lock:{},fx:{}});
GAMES.crowd={rt:true,rtq:true,nb:1,waiting(){return[]},bot(){return null},
  init(solo,duo,c,T){const co=!T,G={...base3('crowd',solo,duo),c,co:co?1:0,max:co?99:c.rounds,round:0,phase:'show',t:0,pt:0,log:[],lid:0,bag:{},sc:{},hist:[]};G.tm=co?[G.all]:T;if(!co)G.teams=T.map(all=>({all}));G.sp_=G.tm.map(()=>0);G.jm=G.tm.map(()=>!co&&c.jam?[pick(Object.keys(CWJ))]:[]);if(co){G.left=c.co0;G.got=0}this.nx(G);return G},
  say(G,t,k='card',o={}){G.log.push({id:++G.lid,t,k,...o});if(G.log.length>14)G.log.shift()},
  bagp(G,k,l){let b=G.bag[k]||[];b=b.filter(x=>l.includes(x));if(!b.length)b=shuf(l);const v=b.shift();G.bag[k]=b;return v},
  nx(G){G.round++;const c=G.c,D=CWL[c.lv],p=G.co?Math.min(1,G.got/10):G.max<2?1:(G.round-1)/(G.max-1),last=!G.co&&G.round===G.max&&G.max>1,L=(a,b)=>a+(b-a)*p;
    const m=this.bagp(G,'m',Object.keys(CWM));let k=Math.round(L(...D.m)+(Math.random()-.5)*.6);if(last&&c.lv>1)k=Math.max(k,3)+(c.lv>2?1:0);k=Math.max(0,Math.min(4,k));
    const gs=shuf(['v','b','p',Math.random()<.45?'x':'v2']).filter(g=>g!=='v2').slice(0,k),x=gs.map(g=>this.bagp(G,g,Object.keys(CWX).filter(q=>CWX[q][3]===g)));
    if(x.includes('pop')&&x.includes('turn'))x[x.indexOf('turn')]=pick(['gray','spin','twin']);
    const f=x.reduce((a,q)=>a*CWX[q][2],CWM[m][2]),n=Math.round(Math.min(L(...D.n)*(last?1.12:1)*f,m==='pass'?260:225));
    const S={seed:1+rint(1e9),m,x,n:Math.max(30,n),sim:L(...D.s),sp:D.v*(.85+.15*p),torn:x.includes('torn')?pick(x.includes('gray')?['h','o','f']:x.includes('twin')?['c','h','o']:CWA):'',big:last&&c.last?2:1};
    const fr=c.fr&&!x.includes('torn')&&Math.random()<.35&&typeof R!=='undefined'&&R?pick(R.players.filter(q=>q.hat||q.clo)):null;
    const one=()=>({c:pick(CWC),h:1+rint(HATS.length-1),o:1+rint(CLO.length-1),f:rint(CWF.length)});S.tg=[fr?{c:fr.col,h:fr.hat|0,o:fr.clo|0,f:0}:one()];if(fr)S.fr=fr.id;
    if(x.includes('trio'))for(let g=0;S.tg.length<3&&g<50;g++){const l=one();if(!S.tg.some(q=>CWA.some(a=>q[a]===l[a])))S.tg.push(l)}
    const lim=G.co?60:c.lim;S.lv0=c.lv0?lim*.36:0;S.lv1=lim*.9;
    G.S=S;G.fnd=G.tm.map(()=>[]);G.fby=G.tm.map(()=>[]);G.lock={};G.nm_={};G.fx=G.tm.map(()=>[]);G.res=null;G.phase='show';G.pt=0;G.t=0;G.show=5+x.length*.9;
    const mx=Math.max(...G.tm.map(t=>t.length));G.hf=G.tm.map(t=>G.co||!c.hc?1:Math.round((.55+.45*t.length/mx)*100)/100);
    // CPUだけのチームが見つける時間
    G.bt=G.tm.map(t=>t.every(isBot)?Math.max(5,S.n/9*(1+.2*x.length)*S.tg.length**.6*c.cpu*(.45+Math.random()*1.3)):null);
    this.sum_=null},
  frame(G,p){const ti=G.tm.findIndex(t=>t.includes(p)),o={t:r2(G.phase==='show'?G.pt:G.t),ph:G.phase,r:G.round,cu:[]};if(G.co)o.left=r2(G.left);for(const q in G.cu)if(q!==p&&(ti<0||G.tm[ti].includes(q))&&G.t-G.cu[q].at<4)o.cu.push([q,G.cu[q].x,G.cu[q].y,G.cu[q].d]);return o},
  tick(G,dt){G.cu=G.cu||{};if(G.over)return;G.pt+=dt;
    if(G.phase==='show'){if(G.pt>=G.show){G.phase='play';G.t=0;G.pt=0;G.cu={};G.dirty=1}return}
    if(G.phase==='res'){if(G.pt>=(G.res.ti<0?6.5:5.5)){if(G.end_)this.fin(G);else if(!G.co&&G.round>=G.max)this.fin(G);else this.nx(G);G.dirty=1}return}
    G.t+=dt;if(G.co){G.left-=dt;if(G.left<=0){G.left=0;G.end_=1;this.done(G,-1,null)}return}
    G.bt.forEach((b,i)=>{if(b!=null&&G.t>=b&&G.phase==='play'){for(let j=0;j<G.S.tg.length;j++)if(!G.fnd[i].includes(j))G.fnd[i].push(j);this.done(G,i,G.tm[i][0])}});
    if(G.phase==='play'&&G.bt.some(b=>b!=null))G.bt.forEach((b,i)=>{if(b!=null&&G.jm[i].length&&G.t>7&&Math.random()<dt*.05)this.jam(G,i,G.tm[i][0],0)});
    if(G.phase==='play'&&G.t>=G.c.lim)this.done(G,-1,null)},
  done(G,ti,p){if(G.phase!=='play')return;G.phase='res';G.pt=0;const t=r2(G.t);G.res={ti,p,t,big:G.S.big};G.hist.push({ti,p,t,m:G.S.m,x:G.S.x,n:G.S.n});
    if(ti>=0){coS(G,p,'find');if(G.co){G.got++;const add=Math.max(8,G.c.coa-Math.floor(G.got/2));G.left+=add;G.res.add=add;this.say(G,`{${p}}が見つけた！　＋${add}秒`,'win')}
      else{G.sp_[ti]+=G.S.big;this.say(G,`{${p}}が${t.toFixed(1)}秒で見つけた！`,'win',{ti});if(G.c.jam)G.jm.forEach((l,i)=>{if(i!==ti&&l.length<3)l.push(pick(Object.keys(CWJ).filter(k=>!l.includes(k))))})}}
    else this.say(G,G.co?'時間切れ':'時間切れ。どのチームも見つけられなかった','bad');G.dirty=1},
  jam(G,ti,p,i){const k=G.jm[ti]?.[i];if(!k||G.phase!=='play')return false;G.jm[ti].splice(i,1);G.fx.forEach((l,j)=>{if(j!==ti)l.push({k,at:r2(G.t),d:CWJ[k][2]})});coS(G,p,'jam');this.say(G,`{${p}}が「${CWJ[k][0]}」を送った！`,'boom',{ti,j:k});G.dirty=1;return true},
  act(G,p,a){const ti=G.tm.findIndex(t=>t.includes(p));if(ti<0)return false;G.cu=G.cu||{};
    if(a.k==='pos'){if(Number.isFinite(a.x)&&Number.isFinite(a.y))G.cu[p]={x:r2(a.x),y:r2(a.y),d:a.d?1:0,at:G.t};return false}
    if(a.r!==G.round||G.phase!=='play')return false;
    if(a.k==='jm')return this.jam(G,ti,p,a.i|0);
    if(a.k==='hit'){if((G.lock[p]||0)>G.t+.15)return false;const i=a.i|0;if(i<0||i>=300)return false;
      if(i<G.S.tg.length){if(G.fnd[ti].includes(i))return false;G.fnd[ti].push(i);G.fby[ti].push(p);if(G.fnd[ti].length===G.S.tg.length)this.done(G,ti,p);else{coS(G,p,'find');this.say(G,`{${p}}が1人見つけた！　あと${G.S.tg.length-G.fnd[ti].length}人`,'up',{ti})}return true}
      const n=G.nm_[p]=(G.nm_[p]||0)+1;G.lock[p]=r2(G.t+Math.min(9,G.c.pen+(n-1)*1.5));coS(G,p,'miss');if(G.co)G.left=Math.max(.5,G.left-G.c.pen);this.say(G,`{${p}}がおてつき！`,'miss',{ti,p});return true}
    return false},
  fin(G){if(G.co){const n=G.got,rec=[n,`${n}人`];G.over={win:'all',ok:n>=5,why:`${n}人を見つけたところで時間切れになった`,rep:null};G.phase='over';G.score_=n;G.over.rep={star:n>=12?3:n>=7?2:n>=3?1:0,m:rec,aw:coAw(G,GAMES.crowd.awl)};return}
    const m=Math.max(...G.sp_),top=G.sp_.map((v,i)=>v===m?i:-1).filter(i=>i>=0);G.phase='over';G.over={win:'all',teams:top,top:top.flatMap(i=>G.tm[i]),why:`${G.max}問で${m}点を取った`};G.over.rep={aw:coAw(G,GAMES.crowd.awl)}},
  view(G,p){let ti=G.tm.findIndex(t=>t.includes(p));const m=/^god(\d)/.exec(p);if(ti<0)ti=m?+m[1]||0:0;if(ti>=G.tm.length)ti=0;const S=G.S;
    return{g:'crowd',all:G.all,pts:G.pts,round:G.round,max:G.max,phase:G.phase,co:G.co,S,ti,hf:G.hf[ti],fnd:G.fnd[ti],fx:G.fx[ti],lock:G.lock,res:G.res,show:G.show,jm:G.jm[ti],left:G.co?G.left:null,got:G.got||0,log:G.log.slice(-6),tm:G.tm,hist:G.over?G.hist:null,tv:G.co?null:{me:ti,list:G.tm.map((all,i)=>({all,d:G.sp_[i],f:G.fnd[i].length,j:G.jm[i].length}))}}}
};
GAMES.crowd.awl=[['名探偵','find',n=>`${n}人を見つけた`],['おてつき王','miss',n=>`${n}回まちがえた`],['じゃまの達人','jam',n=>`妨害を${n}回送った`]];
