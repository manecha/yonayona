/* ===== 人狼（通常と、一夜だけの人狼） ===== */
// 役：[名前, 陣営 v村 w狼 f狐 t坊主, 数えるときに狼か, できることの一言]
const JR={
 wolf:['人狼','w','夜に1人を襲う。仲間の人狼が分かり、夜は文字で相談できる。'],
 vil:['村人','v','特別な力はない。話し合いで人狼をさがす。'],
 seer:['占い師','v','夜に1人を選び、人狼かどうかを知る。'],
 med:['霊媒師','v','追放された人が人狼だったかどうか、夜に分かる。'],
 guard:['狩人','v','夜に1人を選び、人狼の襲撃から守る。自分は守れない。'],
 bread:['パン屋','v','生きているあいだ、毎朝みんなにパンが届く。'],
 pair:['双子','v','もう1人の双子がだれか分かる。夜は文字で相談できる。'],
 mad:['狂人','w','人狼の味方をする人間。占われても「人狼ではない」と出る。'],
 fox:['妖狐','f','最後まで生き残れば、ひとり勝ち。襲われても死なないが、占われると死ぬ。'],
 swap:['すりかえ屋','v','夜に1人を選び、自分の役と交換する。交換した相手は気づかない。'],
 teru:['てるてる坊主','t','自分が追放されたら、ひとり勝ち。']};
const JR1={wolf:'仲間の人狼が分かる。この遊び方では、だれも襲わない。',seer:'夜に、だれか1人の札を見る。または、余りの札を2枚見る。'}; // 一夜だけのときの説明
const JSIDE={v:'村人チーム',w:'人狼チーム',f:'妖狐',t:'てるてる坊主',n:'だれでもない'};
const JFULL=['wolf','seer','guard','med','mad','bread','pair','fox','vil'],JONE=['wolf','seer','swap','mad','teru','vil'];
const jMode=(c,n)=>c.type==='one'||n<4?'one':c.type==='full'?'full':n<6?'one':'full';
// 人数と設定から、役の内訳を決める。必ず1人は村人（一夜のときは余りの札も入れて数える）
function jComp(c,n){const one=jMode(c,n)==='one',T=one?n+2:n,o={},on=(k,auto)=>c[k]==='auto'?auto:c[k];
  o.wolf=c.wolf||(one?(n<7?2:n<11?3:4):(n<7?1:n<13?2:3));o.wolf=Math.min(o.wolf,one?Math.max(1,T-3):Math.max(1,Math.ceil(n/2)-1));
  const L=one?[['seer',1],['swap',1],['teru',n>=5],['mad',n>=6]]:[['seer',1],['guard',n>=6],['mad',n>=5&&n!==7],['med',n>=8],['bread',n>=9],['pair',n>=11],["fox",n>=14]];
  let left=T-o.wolf;for(const[k,a]of L){const w=k==='pair'?2:1;if(on(k,a?1:0)&&left-w>=1){o[k]=w;left-=w}}o.vil=left;return o}
const jWolfN=G=>G.all.filter(p=>G.alive[p]&&G.role[p]==='wolf').length;
GAMES.jin={
  init(solo,duo,c){const all=[solo,...duo],n=all.length,mode=jMode(c,n),comp=jComp(c,n),deck=shuf(Object.entries(comp).flatMap(([k,m])=>Array(m).fill(k)));
    const G={g:'jin',solo,duo,all,c,mode,comp,role:{},alive:{},day:1,phase:'role',round:1,st:0,end:0,ok:{},pick:{},vote:{},info:{},co:{},log:[],dead:[],chat:{wolf:[],pair:[],dead:[]},last:{},cid:0,b:{},pt:{},hist:[],over:null};
    all.forEach((p,i)=>{G.role[p]=deck[i];G.alive[p]=1;G.info[p]=[]});if(mode==='one'){G.rest=deck.slice(n);G.r0={...G.role}}return G},
  hum:G=>G.all.filter(p=>!isBot(p)&&!(G.off||[]).includes(p)),
  mates:(G,p)=>{const r=(G.r0||G.role)[p];return r==='wolf'||r==='pair'?G.all.filter(q=>q!==p&&(G.r0||G.role)[q]===r):[]},
  live:G=>G.all.filter(p=>G.alive[p]),
  say(G,t,k){G.log.unshift({t,k,d:G.day,i:++G.cid});G.log.length=Math.min(G.log.length,60)},
  go(G,ph,sec,now){G.phase=ph;G.round++;G.st=now;G.end=now+sec*1000;G.ok={};if(ph==='night')G.pick={};if(ph==='vote')G.vote={};if(ph==='day'){G.pt={};G.xt=2}G.b={}},
  /* ---------- 進行 ---------- */
  done(G,now){const L=this.live(G),el=now-G.st,h=this.hum(G),hl=h.filter(p=>G.alive[p]);
    if(G.phase==='role')return h.every(p=>G.ok[p])&&el>2000;
    if(G.phase==='day')return hl.length?hl.filter(p=>G.ok[p]).length>hl.length/2:el>9000;
    if(G.phase==='vote')return L.every(p=>G.vote[p]||(G.off||[]).includes(p));
    if(G.phase==='night'){const ws=L.filter(p=>G.role[p]==='wolf');return el>(hl.length?9000:4000)&&L.every(p=>G.pick[p]!=null||(G.off||[]).includes(p))&&(G.mode==='one'||new Set(ws.map(p=>G.pick[p]).filter(Boolean)).size<2)}
    return h.every(p=>G.ok[p])&&el>1500},
  time(G,now){if(G.over)return false;if(!G.end){G.st=now;G.end=now+45000;return true}let ch=false;
    for(const p of G.all)if(isBot(p)&&this.brain(G,p,now))ch=true;
    if(this.done(G,now)||now>=G.end){this.next(G,now);ch=true}return ch},
  next(G,now){const c=G.c;
    if(G.phase==='role'){if(G.mode==='one'){this.go(G,'night',c.night,now);return}
      const s=G.all.find(p=>G.role[p]==='seer');if(s&&c.first==='rand'){const w=pick(G.all.filter(p=>p!==s&&G.role[p]!=='wolf'&&G.role[p]!=='fox'));if(w)G.info[s].push({k:'seer',p:w,w:0,d:0})}
      this.say(G,'村に人狼がまぎれこんだ。話し合いで見つけ出そう','start');return this.go(G,'day',c.talk,now)}
    if(G.phase==='day'){G.run=null;return this.go(G,'vote',60,now)}
    if(G.phase==='vote')return this.count(G,now);
    if(G.phase==='exec'){if(G.mode==='one')return this.oneEnd(G,G.hung);if(this.check(G))return;return this.go(G,'night',c.night,now)}
    if(G.phase==='night')return G.mode==='one'?this.oneNight(G,now):this.dawn(G,now);
    if(G.phase==='morn'){if(this.check(G))return;return this.go(G,'day',c.talk,now)}},
  kill(G,p,how){G.alive[p]=0;G.dead.push({p,d:G.day,how})},
  count(G,now){const n={};for(const p of G.all)if(G.alive[p]&&G.vote[p]&&G.vote[p]!=='none')n[G.vote[p]]=(n[G.vote[p]]||0)+1;const m=Math.max(0,...Object.values(n)),t=G.all.filter(p=>n[p]===m&&m>0);
    for(const p of G.all)if(G.vote[p]&&G.role[p]!=='wolf'&&G.role[p]!=='mad'&&G.role[G.vote[p]]==='wolf')coS(G,p,'vw');
    G.tal={n,v:G.c.open?{...G.vote}:null,run:!!G.run};G.hist.push({k:'vote',d:G.day,v:{...G.vote},run:!!G.run,x:t.length===1||G.mode==='one'&&m>1?t:[]});const rv=5+Math.min(9,Object.keys(G.vote).length*.45);
    if(G.mode==='one'){G.hung=m>1?t:[];G.ex={p:G.hung[0]||null,l:G.hung,r:null};return this.go(G,'exec',rv+5,now)}
    if(t.length>1&&!G.run){this.say(G,`同じ票数だったので、${t.map(p=>`{${p}}`).join('と')}の決選投票`,'run');this.go(G,'vote',45,now);G.run=t;return}
    const x=t.length===1?t[0]:null;G.ex={p:x,r:x?G.role[x]:null};if(x){this.kill(G,x,'vote');this.say(G,`投票で{${x}}が追放された`,'exec');for(const p of G.all)if(G.role[p]==='med'&&G.alive[p])G.info[p].push({k:'med',p:x,w:G.role[x]==='wolf'?1:0,d:G.day})}else this.say(G,'票が割れて、だれも追放されなかった','none');
    this.go(G,'exec',rv+7,now)},
  dawn(G,now){const L=this.live(G),W=L.filter(p=>G.role[p]==='wolf'),n={};for(const p of W)if(G.pick[p])n[G.pick[p]]=(n[G.pick[p]]||0)+1;const m=Math.max(0,...Object.values(n)),t=pick(Object.keys(n).filter(p=>n[p]===m));
    const g=L.find(p=>G.role[p]==='guard'),gd=g&&G.pick[g],out=[];if(g)G.last[g]=gd;
    if(t&&G.role[t]!=='fox'){if(gd===t)coS(G,g,'gd');else{out.push(t);for(const p of W)if(G.pick[p]===t)coS(G,p,'bi')}}
    const s=L.find(p=>G.role[p]==='seer'),st=s&&G.pick[s];if(st&&G.role[st]==='fox'&&!out.includes(st)){out.push(st);coS(G,s,'sw')}
    G.hist.push({k:'night',d:G.day,w:t||null,gd:g?[g,gd||null]:null,s:s?[s,st||null,st?+(G.role[st]==='wolf'):0]:null,out:[...out]});G.day++;shuf(out).forEach(p=>this.kill(G,p,'night'));G.mo={out:shuf(out),bread:!G.comp.bread?null:G.all.some(p=>G.role[p]==='bread'&&G.alive[p])?1:0};
    this.say(G,out.length?`${G.day}日目の朝、${out.map(p=>`{${p}}`).join('と')}がいなくなっていた`:`${G.day}日目の朝。だれもいなくならなかった`,out.length?'dead':'safe');this.go(G,'morn',12,now)},
  check(G){const L=this.live(G),w=L.filter(p=>G.role[p]==='wolf').length,h=L.filter(p=>G.role[p]!=='wolf'&&G.role[p]!=='fox').length,f=L.some(p=>G.role[p]==='fox');if(w&&w<h)return false;
    const sd=f?'f':w?'w':'v';this.fin(G,sd,(w?'人狼の数が、人間の数に追いついた':'人狼をすべて追い出した')+(f?'。しかし、妖狐が生き残っていた':''));return true},
  fin(G,sd,why){G.phase='over';G.round++;const top=sd==='n'?[]:G.all.filter(p=>JR[G.role[p]][1]===sd&&(sd!=='f'||G.alive[p])&&(G.mode==='full'||sd!=='t'||G.hung.includes(p)));G.over={win:'all',top,side:sd,why}},
  /* ---------- 一夜だけの人狼 ---------- */
  oneNight(G,now){const s=G.all.find(p=>G.role[p]==='swap'&&G.pick[p]&&G.pick[p]!=='no');
    for(const p of G.all){if(G.role[p]==='seer'&&!G.info[p].length&&G.pick[p]==null)G.info[p].push({k:'late'})}
    const sr=G.all.find(p=>G.role[p]==='seer');G.hist.push({k:'one',s:sr?[sr,G.pick[sr]||null]:null,sw:s?[s,G.pick[s]]:null});if(s){const q=G.pick[s];[G.role[s],G.role[q]]=[G.role[q],G.role[s]];G.sw=[s,q]}
    this.say(G,'たった一度の夜が明けた。話し合って、1人を追放しよう','start');this.go(G,'day',G.c.talk,now)},
  oneEnd(G,ex){G.hung=ex;const w=G.all.filter(p=>G.role[p]==='wolf'),mad=G.all.some(p=>G.role[p]==='mad'),nm=ex.map(p=>`{${p}}`).join('と');
    if(ex.some(p=>G.role[p]==='teru'))return this.fin(G,'t','てるてる坊主を追放してしまった');
    if(w.length)return ex.some(p=>G.role[p]==='wolf')?this.fin(G,'v','人狼を追放した'):this.fin(G,'w',ex.length?'人狼ではない人を追放してしまった':'人狼がいるのに、だれも追放しなかった');
    if(!ex.length)return this.fin(G,'v','人狼はいなかった。だれも追放せず、平和な村だと見抜いた');
    if(mad&&!ex.every(p=>G.role[p]==='mad'))return this.fin(G,'w','人狼はいなかったのに、狂人にだまされて人を追放してしまった');
    if(mad)return this.fin(G,'v','人狼はおらず、まぎれていた狂人を追放した');
    this.fin(G,'n','人狼はいなかったのに、だれかを追放してしまった')},
  /* ---------- 操作 ---------- */
  can(G,p,v){return v!==p&&G.alive[v]},
  act(G,p,a){if(G.over||!G.all.includes(p))return false;const r=(G.mode==='one'?G.r0:G.role)[p],al=G.alive[p];
    if(a.r!=null&&a.r!==G.round)return false;
    if(a.k==='ok'){if(!['role','day','exec','morn'].includes(G.phase)||G.phase==='day'&&!al)return false;if(G.ok[p]&&G.phase==='day')delete G.ok[p];else G.ok[p]=1;return true}
    if(a.k==='say'){const t=String(a.t||'').slice(0,60).trim(),ch=!al?'dead':r==='wolf'?'wolf':r==='pair'?'pair':'';if(!t||!ch||ch!=='dead'&&(G.phase!=='night'||!this.mates(G,p).length))return false;G.chat[ch].push({p,t,i:++G.cid});G.chat[ch]=G.chat[ch].slice(-40);return true}
    if(!al)return false;
    if(a.k==='pt'&&G.phase==='day'){if(!this.can(G,p,a.v))return false;if(G.pt[p]===a.v)delete G.pt[p];else G.pt[p]=a.v;return true}
    if(a.k==='ext'&&G.phase==='day'&&G.xt>0){G.xt--;G.end+=60000;for(const q in G.ok)delete G.ok[q];this.say(G,`{${p}}が話し合いを1分のばした`,'co');return true}
    if(a.k==='vote'&&G.phase==='vote'){if(!(this.can(G,p,a.v)&&(!G.run||G.run.includes(a.v))))return false;G.vote[p]=a.v;return true}
    if(a.k==='pick'&&G.phase==='night'){
      if(r==='seer'){if(G.pick[p]!=null)return false;if(G.mode==='one'&&a.v==='mid'){G.pick[p]='mid';G.info[p].push({k:'mid',r:shuf(G.rest.map((x,i)=>i)).slice(0,2).map(i=>G.rest[i])});return true}if(!this.can(G,p,a.v))return false;G.pick[p]=a.v;const w=G.role[a.v]==='wolf'?1:0;if(w)coS(G,p,'sw');G.info[p].push(G.mode==='one'?{k:'see',p:a.v,r:G.r0[a.v]}:{k:'seer',p:a.v,w,d:G.day});return true}
      if(r==='swap'){if(G.pick[p]!=null)return false;if(a.v==='no'){G.pick[p]='no';return true}if(!this.can(G,p,a.v))return false;G.pick[p]=a.v;G.info[p].push({k:'swap',p:a.v,r:G.r0[a.v]});return true}
      if(!this.can(G,p,a.v))return false;if(r==='wolf'&&G.mode==='full'&&G.role[a.v]==='wolf')return false;if(r==='guard'&&!G.c.gg&&G.last[p]===a.v)return false;G.pick[p]=a.v;return true}
    // 名乗り：うそでもよい
    if(['day','vote'].includes(G.phase)){
      if(a.k==='co'){if(a.v===null){if(!G.co[p])return false;delete G.co[p];this.say(G,`{${p}}が名乗りを取り消した`,'co')}else{if(!G.comp[a.v]||G.co[p]?.r===a.v)return false;G.co[p]={r:a.v,l:[]};this.say(G,`{${p}}「私は${JR[a.v][0]}です」`,'co')}return true}
      if(a.k==='res'){const q=G.co[p];if(!q||!['seer','med'].includes(q.r)||a.v===p||!G.all.includes(a.v))return false;q.l=q.l.filter(x=>x.p!==a.v);q.l.push({p:a.v,w:a.w?1:0});this.say(G,`{${p}}「{${a.v}}は${a.w?'人狼だった':'人狼ではなかった'}」`,'co');return true}}
    return false},
  waiting(G){if(G.over)return[];const L=this.live(G);return G.phase==='role'?G.all.filter(p=>!G.ok[p]):G.phase==='vote'?L.filter(p=>!G.vote[p]):G.phase==='night'?L.filter(p=>G.pick[p]==null):[]},
  bot(){return null},
  /* ---------- CPU ---------- */
  sus(G,p){const r=(G.r0||G.role)[p],m=this.mates(G,p),o={},ss=G.all.filter(q=>G.co[q]?.r==='seer');for(const q of this.live(G))if(q!==p)o[q]=Math.random()*1.6;const add=(q,v)=>{if(o[q]!=null)o[q]+=v};
    for(const s of ss){if(s===p)continue;for(const x of G.co[s].l)add(x.p,x.w?ss.length>1?1.8:3.2:-1);if(r==='seer')add(s,6);else if(ss.length>1)add(s,.6)}
    for(const i of G.info[p]||[]){if(i.k==='seer')add(i.p,i.w?20:-8);if(i.k==='see')add(i.p,i.r==='wolf'?20:-6);if(i.k==='swap')add(i.p,i.r==='wolf'?-3:-1);if(i.k==='mid'&&i.r.includes('teru'))for(const q in o)o[q]+=0}
    if(r==='wolf'||r==='pair')for(const q of m)add(q,-15);if(r==='teru')add(pick(Object.keys(o)),1);return o},
  brain(G,p,now){const el=now-G.st,b=G.b[p]=G.b[p]||{t:1500+Math.random()*5000},r=(G.mode==='one'?G.r0:G.role)[p];if(G.phase==='role'&&!G.ok[p]){G.ok[p]=1;return false}if(el<b.t||!G.alive[p])return false;
    if(G.phase==='day'&&b.co&&!b.pt&&el>b.t+5000){b.pt=1;const s=this.sus(G,p),q=Object.keys(s).sort((x,y)=>s[y]-s[x])[0];return!!q&&s[q]>1&&this.act(G,p,{k:'pt',v:q})}
    if(G.phase==='day'&&!b.co){b.co=1;const mine=G.co[p],ss=G.all.filter(q=>G.co[q]?.r==='seer').length;
      if(r==='seer'){if(!mine&&(G.day>1||G.mode==='one'||Math.random()<.5))this.act(G,p,{k:'co',v:'seer'});if(G.co[p]?.r==='seer')for(const i of G.info[p]){const w=i.k==='seer'?i.w:i.k==='see'?+(i.r==='wolf'):null;if(w!=null&&!G.co[p].l.some(x=>x.p===i.p))this.act(G,p,{k:'res',v:i.p,w})}return true}
      if(r==='med'&&G.info[p].length){if(!mine)this.act(G,p,{k:'co',v:'med'});const i=G.info[p].at(-1);if(G.co[p]?.r==='med'&&!G.co[p].l.some(x=>x.p===i.p))this.act(G,p,{k:'res',v:i.p,w:i.w});return true}
      if((r==='mad'||r==='wolf')&&G.comp.seer){if(!mine&&ss<2&&Math.random()<(r==='mad'?.6:.22)/(G.mode==='one'?1.6:1))this.act(G,p,{k:'co',v:'seer'});if(G.co[p]?.r==='seer'){const m=this.mates(G,p),c=this.live(G).filter(q=>q!==p&&!G.co[p].l.some(x=>x.p===q));if(c.length){const q=pick(c),w=!m.includes(q)&&Math.random()<.4?1:0;this.act(G,p,{k:'res',v:q,w})}return true}}
      return false}
    if(G.phase==='vote'&&!G.vote[p]){const s=this.sus(G,p),c=(G.run||this.live(G)).filter(q=>q!==p&&G.alive[q]);const v=c.sort((x,y)=>(s[y]||0)-(s[x]||0))[0];return!!v&&this.act(G,p,{k:'vote',v})}
    if(G.phase==='night'&&(G.pick[p]==null||r==='wolf')){const c=this.live(G).filter(q=>q!==p);let v;
      if(r==='wolf'&&G.mode==='full'){const m=this.mates(G,p).filter(q=>G.alive[q]),h=m.find(q=>!isBot(q)&&G.pick[q])||m.find(q=>G.pick[q]&&m.concat(p).indexOf(q)<m.length&&G.all.indexOf(q)<G.all.indexOf(p));if(h)v=G.pick[h];else if(G.pick[p]!=null)return false;else{const w=q=>(G.co[q]?.r==='seer'?1.5:G.co[q]?.r==='med'?1:0)+Math.random()*1.4;v=c.filter(q=>G.role[q]!=='wolf').sort((x,y)=>w(y)-w(x))[0]}if(v===G.pick[p])return false}
      else if(r==='seer'){const k=G.info[p].map(i=>i.p);v=pick(c.filter(q=>!k.includes(q)))||pick(c)}
      else if(r==='swap')v=Math.random()<.75?pick(c):'no';
      else if(r==='guard'){const s=c.filter(q=>G.co[q]?.r==='seer'&&(G.c.gg||G.last[p]!==q));v=s.length&&Math.random()<.7?pick(s):pick(c.filter(q=>G.c.gg||G.last[p]!==q))}
      else{const s=this.sus(G,p);v=c.sort((x,y)=>(s[y]||0)-(s[x]||0))[0]}
      return v!=null&&this.act(G,p,{k:'pick',v})}
    return false},
  view(G,p){const god=p==='god',al=!!G.alive[p],see=god||!al||!!G.over,one=G.mode==='one',R0=one&&!G.over?G.r0:G.role,r=god?null:R0[p];
    return{g:'jin',mode:G.mode,all:G.all,phase:G.phase,round:G.round,day:G.day,left:Math.max(0,G.end-Date.now()),el:Math.max(0,Date.now()-G.st),alive:G.alive,comp:G.comp,dead:G.dead.map(d=>({...d,r:see||G.c.rev?G.role[d.p]:undefined})),co:G.co,log:G.log.slice(0,24),
      role:r,mates:god?[]:this.mates(G,p),info:god?[]:G.info[p],pick:god?null:G.pick[p],wp:r==='wolf'&&!one?Object.fromEntries(this.mates(G,p).map(q=>[q,G.pick[q]])):god?G.pick:null,vote:god?null:G.vote[p],votes:god&&G.phase==='vote'?G.vote:null,
      ok:G.ok,run:G.run,ex:G.ex&&G.phase==='exec'?{p:G.ex.p,l:G.ex.l,r:see||G.c.rev?G.ex.r:undefined}:null,pt:G.phase==='day'?G.pt:null,xt:G.xt||0,hist:G.over?G.hist:null,tal:G.phase==='exec'||G.phase==='vote'&&G.run||G.over?G.tal:null,mo:G.phase==='morn'?G.mo:null,
      roles:see?R0:null,r0:G.over&&one?G.r0:null,mid:G.over||god?G.rest:null,sw:G.over?G.sw:null,hung:G.over||G.phase==='exec'?G.hung:null,last:r==='guard'&&!G.c.gg?G.last[p]:null,
      chat:god||G.over?G.chat:{...(r==='wolf'&&!one&&this.mates(G,p).length?{wolf:G.chat.wolf}:{}),...(r==='pair'&&this.mates(G,p).length?{pair:G.chat.pair}:{}),...(!al?{dead:G.chat.dead,wolf:G.chat.wolf}:{})}}}
};
GAMES.jin.aw=[['名探偵','vw',n=>`人狼に${n}回投票した`],['守り神','gd',n=>`襲撃を${n}回ふせいだ`],['千里眼','sw',n=>`正体を${n}回見抜いた`],['夜の狩人','bi',n=>`${n}人を襲った`]];
