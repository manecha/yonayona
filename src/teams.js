/* ===== 三分割脱出：チーム対抗 ===== 1チームごとに、いつもの三分割脱出をそのまま1つずつ持つ */
const TN=[['赤チーム','#E23D28'],['青チーム','#5B8CFF'],['黄チーム','#FFCB2E'],['緑チーム','#2FA36B']];
const TGM={escape:[6,3,0],crowd:[8,1,2]},teamK=(g,cfg)=>TGM[g]?+(cfg?.[g]?.team??TGM[g][2]):0; // [1チームの最大, CPUで足す人数, 標準のチーム数]
const maxP=(g,cfg)=>{const k=teamK(g,cfg);return k&&g==='escape'?Math.min(16,k*6):MAXP[g]};
// だれがどのチームか。決まっていない人は人数の少ないチームへ、3人に足りないチームにはCPU
function teamsOf(r){const g=r.sel,k=teamK(g,r.cfg);if(!k)return null;const[mx,pad]=TGM[g],T=[...Array(k)].map(()=>[]),late=[];
  for(const p of r.players.filter(p=>!p.w).map(p=>p.id).slice(0,maxP(g,r.cfg))){const t=r.team?.[p];if(t!=null&&t<k&&T[t].length<mx)T[t].push(p);else late.push(p)}
  for(const p of late)T.reduce((a,b)=>b.length<a.length?b:a).push(p);
  let c=0;for(const t of T)while(t.length<pad)t.push('cpu'+(++c));return T}
{const E=GAMES.escape,I=E.init,A=E.act,TI=E.time,VW=E.view,WA=E.waiting,B=E.bot,sub=(G,p)=>G.teams.find(t=>t.all.includes(p)),done=s=>s.over?.ok?s.max:s.round-1;
E.init=function(solo,duo,c,T){if(!T)return I.call(this,solo,duo,c);
  const G={...base3('escape',solo,duo),c,phase:'play',max:c.rooms},K=pickKinds(KINDS.filter(k=>c[k]),c.rooms);G.teams=T.map(t=>I.call(this,t[0],t.slice(1),c,K));const a=G.teams[0];
  if(c.copy)for(const s of G.teams.slice(1))if(s.all.length===a.all.length)s.rooms=s.rooms.map((r,i)=>({...JSON.parse(JSON.stringify(a.rooms[i])),roles:r.roles}));
  for(const s of G.teams)s.end=a.end;return G};
E.judge=function(G){if(G.over)return;const w=G.teams.findIndex(s=>s.over?.ok);if(w<0&&!G.teams.every(s=>s.over))return;let top=[w];const now=Date.now();
  if(w<0){const sc=s=>done(s)*1000-s.miss,m=Math.max(...G.teams.map(sc));top=[...G.teams.keys()].filter(i=>sc(G.teams[i])===m)}
  for(const s of G.teams)if(!s.over){s.left=Math.max(0,Math.ceil((s.end-now)/1000));s.phase='over';s.over={ok:false,stop:1}}
  const n=top.map(i=>TN[i][0]).join('と');G.phase='over';G.over={win:'all',teams:top,top:top.flatMap(i=>G.teams[i].all),why:w>=0?`${n}が、${G.teams[w].over.why}`:`全チームが時間切れ。${n}が${done(G.teams[top[0]])}部屋を突破していた${top.length>1?'':G.teams.some((s,i)=>!top.includes(i)&&done(s)===done(G.teams[top[0]]))?'。同じ部屋数なので、まちがいの少なさで決まった':''}`}};
E.act=function(G,p,a){if(!G.teams)return A.call(this,G,p,a);const s=sub(G,p);if(!s||G.over)return false;const ok=A.call(this,s,p,a);if(ok)this.judge(G);return ok};
E.time=function(G,now){if(!G.teams)return TI.call(this,G,now);let ch=false;for(const s of G.teams)if(TI.call(this,s,now))ch=true;if(ch)this.judge(G);return ch};
E.view=function(G,p){if(!G.teams)return VW.call(this,G,p);const m=/^god(\d?)$/.exec(p),s=m?G.teams[+m[1]||0]:sub(G,p)||G.teams[0];
  return{...VW.call(this,s,m?'god':p),out:!!s.over&&!G.over,tv:{me:G.teams.indexOf(s),list:G.teams.map(t=>({all:t.all,d:done(t),miss:t.miss,ok:!!t.over?.ok,out:!!t.over&&!t.over.ok&&!t.over.stop,left:t.over?t.left:null}))}}};
E.waiting=function(G){return G.teams?G.over?[]:G.teams.flatMap(s=>WA.call(this,s)):WA.call(this,G)};
E.bot=function(G,p){return B.call(this,G.teams?sub(G,p):G,p)}}
