/* ===== みんなで協力するゲームの画面 ===== */
const CCOL=['#FFCB2E','#5B97FF','#3BC98A','#FF6B55','#B98BFF','#FF9D3B','#FF8FBF','#5FD3E6'];
const ccol=p=>CCOL[V.g.all.indexOf(p)]||'#C9D2EA';
const coWho=g=>`<div class="who">${g.all.map(p=>`<span><i class="pd" style="background:${ccol(p)};color:#101935">${init1(p)}</i> ${esc(nm(p))}${p===me.pid?'（あなた）':''}</span>`).join('')}</div>`;
const coRes=(g,ok,ng)=>`<div class="res"><h3>${g.over.ok?ok:ng}</h3><p>${esc(g.over.why)}。</p>${againHTML()}</div>`+coWho(g);
const clock=t=>{t=Math.max(0,Math.ceil(t));return`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};
function coFrame(m){const old=F&&F.gid===m.gid?F:null;if(old&&m.n<old.n&&old.n-m.n<5000)return;const f=m.f,u=ui,now=performance.now();F={...f,gid:m.gid,n:m.n,at:now,vx:0,vy:0};
  if(old&&f.x!=null&&m.n>old.n){const q=1000/(m.n-old.n);F.vx=(f.x-old.x)*q;F.vy=(f.y-old.y)*q}
  if(f.pl){u.o=u.o||{};const keep=new Set;for(const q of f.pl){keep.add(q[0]);const o=u.o[q[0]];if(!o||Math.hypot(q[1]-o.x,q[2]-o.y)>4)u.o[q[0]]={x:q[1],y:q[2],tx:q[1],ty:q[2],q};else{o.tx=q[1];o.ty=q[2];o.q=q}}for(const k in u.o)if(!keep.has(k))delete u.o[k]}
  const ev=f.ev||[];if(u.eid==null)u.eid=Math.max(0,...ev.map(e=>e.id));for(const e of ev)if(e.id>u.eid){u.eid=e.id;try{UI[V.g.g].ev?.(e,u)}catch(x){console.error(x)}}}
// 画面いっぱいの絵と、指・キーの操作（座標は画面のピクセル）
function coMount(self,btns=''){$('board').innerHTML=`<div class="arena" id="ar"><canvas id="cv"></canvas>${btns}</div>`;
  ui={key:new Set,joy:null,last:performance.now(),snd:0,fx:[],o:{},eid:null,p:null,mouse:null};if(F?.gid!==V.gid)F=null;const u=ui,cv=$('cv');
  cv.onpointerdown=e=>{e.preventDefault();if(e.pointerType==='mouse'&&self.mouse?.(u))return;u.joy={id:e.pointerId,x0:e.offsetX,y0:e.offsetY,x:e.offsetX,y:e.offsetY};try{cv.setPointerCapture(e.pointerId)}catch{}};
  cv.onpointermove=e=>{if(e.pointerType==='mouse')u.mouse={x:e.offsetX,y:e.offsetY};const j=u.joy;if(j&&j.id===e.pointerId){j.x=e.offsetX;j.y=e.offsetY;const dx=j.x-j.x0,dy=j.y-j.y0,L=Math.hypot(dx,dy);if(L>50){j.x0=j.x-dx/L*50;j.y0=j.y-dy/L*50}}};
  cv.onpointerup=cv.onpointercancel=e=>{if(u.joy?.id===e.pointerId)u.joy=null};cv.onpointerleave=e=>{if(e.pointerType==='mouse')u.mouse=null};
  $('board').querySelectorAll('[data-h]').forEach(b=>{const k=b.dataset.h;b.onpointerdown=e=>{e.preventDefault();if(b.disabled)return;try{b.setPointerCapture(e.pointerId)}catch{}self.press?.(k,1,u)};b.onpointerup=b.onpointercancel=()=>self.press?.(k,0,u);b.oncontextmenu=e=>e.preventDefault()});
  const loop=()=>{if(ui!==u||!V?.g)return;try{self.frame(u)}catch(e){if(!u.err)console.error(e);u.err=1}requestAnimationFrame(loop)};requestAnimationFrame(loop);return u}
const coVec=u=>{let x=0,y=0;const k=u.key;if(k.has('l'))x--;if(k.has('r'))x++;if(k.has('u'))y--;if(k.has('d'))y++;if(u.joy){const dx=u.joy.x-u.joy.x0,dy=u.joy.y-u.joy.y0;if(Math.hypot(dx,dy)>8){x=dx;y=dy}}const L=Math.hypot(x,y);return L?{x:x/L,y:y/L,L:1}:{x:0,y:0,L:0}};
let rpN=0;const coSend=(u,o,now=performance.now())=>{if(V.watch||V.g.over||now-u.snd<(R||dcOpen(hostDc)?45:120))return;u.snd=now;if(R){if(R.G)GAMES[V.g.g].act(R.G,my(),{...o,k:'pos'});return}rpN=Math.max(rpN+1,Date.now());const m={t:'rp',pid:me.pid,gid:V.gid,q:rpN,...o};if(!dcSend(hostDc,m))send('h',m)};
function coCv(){const cv=$('cv');if(!cv)return null;const W=cv.clientWidth,H=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!W)return null;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return{c,W,H,d}}
const coDt=u=>{const n=performance.now(),dt=Math.min(.06,(n-u.last)/1000);u.last=n;return dt};
const lerpO=(u,dt)=>{const q=1-Math.exp(-dt*15);for(const k in u.o){const o=u.o[k];o.x+=(o.tx-o.x)*q;o.y+=(o.ty-o.y)*q}};
const T=(c,t,x,y,px,col='#fff',al='center',out)=>{c.font=`700 ${px}px "Hiragino Sans","Noto Sans JP",sans-serif`;c.textAlign=al;if(out){c.strokeStyle=out;c.lineWidth=Math.max(3,px*.26);c.lineJoin='round';c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)};
const circ=(c,x,y,r,f,s,w)=>{c.beginPath();c.arc(x,y,Math.max(.01,r),0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const rr=(c,x,y,w,h,r,f,s,lw)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw;c.stroke()}};
function coOver(c,u,W,H,t2){if(u.joy){circ(c,u.joy.x0,u.joy.y0,50,null,'rgba(255,255,255,.55)',3);circ(c,u.joy.x,u.joy.y,20,'rgba(255,255,255,.65)')}
  if(!V.g.over&&F?.c>0){c.fillStyle='rgba(10,8,30,.45)';c.fillRect(0,0,W,H);c.font='64px Dela,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(Math.ceil(F.c),W/2,H*.42);T(c,V.watch?'観戦中':t2,W/2,H*.42+40,17,'#fff','center','#101935')}
  if(!F&&!V.g.over)T(c,'つないでいます…',W/2,H/2,16,'#fff','center','#101935')}
const SPR={};function spr(c,k,svg,x,y,w,d=1){const px=Math.max(8,Math.round(w*d)),key=k+'@'+px;let s=SPR[key];if(!s){s=SPR[key]={};const im=new Image;im.onload=()=>{const q=document.createElement('canvas');q.width=q.height=px;q.getContext('2d').drawImage(im,0,0,px,px);s.c=q};im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${px}" height="${px}">${svg}</svg>`)}if(s.c)c.drawImage(s.c,x-w/2,y-w/2,w,w)}
// 駒の形の人（表紙と同じ）
function coPawn(c,x,y,h,col,fx=0,o={}){const k=h/100;c.save();c.translate(x,y);if(o.a)c.globalAlpha=o.a;c.scale(k,k);c.beginPath();c.moveTo(-32,0);c.lineTo(-32,-34);c.bezierCurveTo(-32,-52,-20,-58,-14,-62);c.arc(0,-76,24,Math.PI*.8,Math.PI*.2);c.bezierCurveTo(20,-58,32,-52,32,-34);c.lineTo(32,0);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#101935';c.lineWidth=6;c.lineJoin='round';c.stroke();if(!o.back){circ(c,-8+fx*8,-78,4.6,'#101935');circ(c,8+fx*8,-78,4.6,'#101935')}c.restore()}
const isMe=p=>p===my()&&V.watch?.as!=='god';
const meMark=(c,x,y,r=6)=>{c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y-r);c.lineTo(x,y+r*.5);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#101935';c.lineWidth=2;c.stroke()};
const mini=()=>{$('ar')?.classList.add('mini');$('board').querySelectorAll('.skill,.cobtn,.ords,.howto').forEach(b=>b.remove())};

/* ---------- 叫べ！操縦室 ---------- */
const hzT={fog:'窓がくもった！',broke:'装置がこわれた！',gar:'文字化けが起きた！'};
UI.yell={
  mount(){wide();ui={eid:null,key:''};if(F?.gid!==V.gid)F=null;const u=ui;
    $('board').innerHTML=`<div class="ywin" id="yw"><svg viewBox="0 0 400 90" preserveAspectRatio="xMidYMid slice"><rect width="400" height="90" fill="#0A1230"/><g class="yst" fill="#fff">${[...Array(34)].map((_,i)=>`<circle cx="${(i*67)%800}" cy="${(i*37)%86+2}" r="${i%3?1.1:2}"/>`).join('')}</g><g transform="translate(372 44)"><circle r="17" fill="#3BC98A"/><path d="M-26 6q26 12 52-12" fill="none" stroke="#FFCB2E" stroke-width="4"/></g><g id="ysh"><g class="ybob"><path d="M-30 6l-16 6 6-12-6-12 16 6z" fill="#FFCB2E"/><path d="M-32-13h38c18 0 28 8 32 13-4 5-14 13-32 13h-38c8-8 8-18 0-26z" fill="#E23D28" stroke="#fff" stroke-width="3"/><circle cx="12" cy="0" r="6.500" fill="#BFE9FF" stroke="#fff" stroke-width="2.500"/><path d="M-22-13l-8-10h16l8 10zM-22 13l-8 10h16l8-10z" fill="#B3261E" stroke="#fff" stroke-width="3"/></g></g></svg></div><div class="yhp"><i id="yhp"></i><span id="yht"></span></div><div id="yin"></div><div class="ycs" id="ycs"></div>`;
    const loop=()=>{if(ui!==u||!V?.g)return;try{this.frame(u)}catch(e){if(!u.err)console.error(e);u.err=1}requestAnimationFrame(loop)};requestAnimationFrame(loop)},
  draw(g){if(g.over){$('yin')?.remove();$('ycs')?.remove();head(g.over.ok?'到着！':'墜落…','');put('panel',coRes(g,'目的の星に到着！','船がこわれた…'));return}
    if(!V.watch||V.watch.as!=='god')this.panel(g);put('panel',coWho(g)+(V.watch?'':'<p class="sub">上の指示は、たいてい仲間の装置のもの。どんどん声に出そう。</p>'))},
  panel(g){const u=ui,k=g.st+':'+my();if(u.key===k||!g.pan)return;u.key=k;const dis=V.watch?'disabled style="opacity:1"':'';
    $('ycs').innerHTML=g.pan.map((x,i)=>`<div class="yc ${x.t}" id="yc${i}"><b>${esc(x.n)}</b>${x.t==='btn'?`<button class="ypush" data-a="c" data-i="${i}" data-v="0" aria-label="${esc(x.n)}を押す" ${dis}>押す</button>`:x.t==='sw'?`<div class="yseg">${['切','入'].map((t,v)=>`<button data-a="c" data-i="${i}" data-v="${v}" ${dis}>${t}</button>`).join('')}</div>`:x.t==='dial'?`<div class="yseg">${range2(x.m+1).map(v=>`<button data-a="c" data-i="${i}" data-v="${v}" ${dis}>${v}</button>`).join('')}</div>`:`<div class="yseg">${x.w.map((t,v)=>`<button data-a="c" data-i="${i}" data-v="${v}" ${dis}>${t}</button>`).join('')}</div>`}<button class="yfix" data-a="fx" data-i="${i}" ${dis}></button></div>`).join('')+`<div class="yfog" id="yfog"><b>くもって見えない！</b><span>指でこすって、ふき取れ</span></div>`;
    const f=$('yfog');let L=0,px=null;f.onpointerdown=e=>{e.preventDefault();px=[e.clientX,e.clientY];L=0;try{f.setPointerCapture(e.pointerId)}catch{}};f.onpointermove=e=>{if(!px)return;L+=Math.hypot(e.clientX-px[0],e.clientY-px[1]);px=[e.clientX,e.clientY];if(L>70){L=0;act({k:'w'})}};f.onpointerup=f.onpointercancel=()=>px=null},
  garble:t=>t.replace(/「([^」]+)」/,(m,s)=>'「'+[...s].map((ch,i)=>(s.length+i*3+s.charCodeAt(0))%5<2?'▓':ch).join('')+'」'),
  frame(u){const g=V.g;if(g.over||!F)return;const el=(performance.now()-F.at)/1000,same=F.st===g.st,go=F.c<=0&&F.rest<=0;
    head(F.c>0?'まもなく発進':F.rest>0?`${F.st}区間目を突破！`:`${F.st}／${g.c.st}区間`,`あと${Math.max(0,F.need-F.got)}回成功で次へ`);
    const X=22+300*Math.min(1,((F.st-1)+F.got/F.need)/g.c.st)+20;if(u.X!==X){u.X=X;$('ysh').style.transform=`translate(${X}px,46px)`}
    $('yhp').style.width=F.hp+'%';$('yhp').className=F.hp<35?'low':'';set('yht',`船の体力 ${F.hp}`);
    const bar=(l,m)=>`<i style="width:${Math.max(0,Math.min(100,Math.round((l-el)/m*50)*2))}%" class="${l<m*.33?'low':''}"></i>`;
    let h='';if(F.c>0)h=`<p class="ycmd"><b class="ybig">${Math.ceil(F.c)}</b><span>${V.watch?'観戦中':'指示が出たら、大声で読み上げろ'}</span></p>`;else if(F.rest>0)h=`<p class="ycmd"><b>体力が少し回復した</b><span>次の区間は、装置が全部変わる</span></p>`;
    else if(F.tks)h=F.tks.map(([p,t,l,m])=>`<p class="ycmd s"><small>${esc(nm(p))}</small><b>${esc(t||'…')}</b></p>`).join('');
    else if(F.tk)h=`<p class="ycmd ${F.gar?'gar':''}"><b>${esc(F.gar?this.garble(F.tk[0]):F.tk[0])}</b></p><div class="ybar">${bar(F.tk[1],F.tk[2])}</div>${F.gar?'<p class="sub" style="text-align:center">文字化け中。読めるところだけ叫べ</p>':''}`;else h='<p class="ycmd"><b>指示を待っています</b></p>';
    if(F.hz)h+=`<div class="ybr"><b>大きな揺れが来る！　全員つかまれ</b><button data-a="br" ${F.hz[3]||V.watch?'disabled':''}>${F.hz[3]?`つかまった（あと${F.hz[4]}人）`:'つかまる！'}</button><div class="ybar">${bar(F.hz[1],F.hz[2])}</div></div>`;
    put('yin',h);
    if(F.ct&&same&&g.pan)F.ct.forEach(([v,br],i)=>{const e=$('yc'+i);if(!e)return;if(g.pan[i].t!=='btn')e.querySelectorAll('.yseg button').forEach((b,j)=>b.classList.toggle('on',j===(u.lo?.[i]&&performance.now()-u.lo[i].at<700?u.lo[i].v:v)));e.classList.toggle('br',br>0);if(br>0){const f=e.querySelector('.yfix'),t=`こわれた！　連打で直す（あと${br}）`;if(f.textContent!==t)f.textContent=t}});
    $('ycs').classList.toggle('off',!go||!same);$('ycs').classList.toggle('fog',F.fog>0);const f=$('yfog');if(f)f.style.opacity=.55+.45*Math.min(1,F.fog/8)},
  ev(e,u){if(e.k==='ok'&&(e.p===my()||e.by===my()))toast(e.p===e.by?'成功！':e.p===my()?`${nm(e.by)}がやってくれた！`:`${nm(e.p)}の指示を成功させた！`);if(e.k==='miss'||e.k==='crash'){const w=$('yw');w.classList.remove('hit');void w.offsetWidth;w.classList.add('hit');toast(e.k==='crash'?'揺れでたたきつけられた！':'間に合わなかった！')}if(e.k==='safe')toast('全員ふんばった！');if(e.k==='hz'&&hzT[e.h])toast(hzT[e.h])},
  skill(){if(F?.hz)act({k:'br'})},
  tap(a,d){if(a==='br')return act({k:'br'});if(a==='fx')return act({k:'fx',i:+d.i});if(a==='c'){(ui.lo=ui.lo||{})[d.i]={v:+d.v,at:performance.now()};act({k:'c',i:+d.i,v:+d.v})}}
};

/* ---------- 真夜中の屋台 ---------- */
const OL='stroke="#3A1A12" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"';
const FI={
  m0:`<rect x="7" y="9" width="26" height="22" rx="9" fill="#FFE59A" ${OL}/><path d="M12 14h16M11 19h18M12 24h16" fill="none" stroke="#D9A93A" stroke-width="2"/><path d="M20 9v22" stroke="#E23D28" stroke-width="4"/>`,
  m1:`<path d="M6 25c0-12 28-12 28 0 0 9-28 9-28 0z" fill="#FFF0B8" ${OL}/><path d="M10 24c4-7 9 4 13-2s6 0 7 2M12 28c5-4 11 3 16-1" fill="none" stroke="#D9A93A" stroke-width="2.200"/><path d="M14 13c-2-3 2-4 0-7M24 13c-2-3 2-4 0-7" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>`,
  n0:`<path d="M9 33 23 17l4 3-14 15z" fill="#fff" ${OL}/><path d="M23 17c0-8 5-12 10-13-2 6-3 11-6 16zM25 18c4-3 8-4 11-3-2 4-5 5-9 5z" fill="#3FA85A" ${OL}/>`,
  n1:`<g fill="#7FD07A" ${OL}><circle cx="13" cy="24" r="6"/><circle cx="26" cy="26" r="6"/><circle cx="20" cy="14" r="6"/></g><g fill="#F2FFE9"><circle cx="13" cy="24" r="2.400"/><circle cx="26" cy="26" r="2.400"/><circle cx="20" cy="14" r="2.400"/></g>`,
  k0:`<path d="M7 22c0-10 10-15 19-11 9 3 9 13 3 17-7 5-22 5-22-6z" fill="#E8596B" ${OL}/><path d="M13 22c2-5 7-7 12-5" fill="none" stroke="#FFD5D5" stroke-width="3.500" stroke-linecap="round"/><circle cx="26" cy="22" r="3" fill="#fff" ${OL}/>`,
  k1:`<g fill="#F0808D" ${OL}><rect x="5" y="22" width="24" height="9" rx="4"/><rect x="9" y="14" width="24" height="9" rx="4"/><rect x="6" y="6" width="24" height="9" rx="4"/></g><path d="M10 26h12M14 18h12M11 10h12" stroke="#FFDCDC" stroke-width="2"/>`,
  k2:`<g fill="#9A4B22" ${OL}><rect x="5" y="22" width="24" height="9" rx="4"/><rect x="9" y="14" width="24" height="9" rx="4"/><rect x="6" y="6" width="24" height="9" rx="4"/></g><path d="M11 24v5M17 24v5M16 16v5M23 16v5M12 8v5M19 8v5" stroke="#5B2810" stroke-width="2.200"/>`,
  d0:`<path d="M27 11c4 5 0 12-6 17-4 4-10 7-13 6 0-4 2-10 6-14 5-6 9-12 13-9z" fill="#fff" ${OL}/><path d="M26 12c-3-4-2-7 0-9 2 2 3 4 3 6 2-2 5-3 8-2-1 3-5 6-9 6z" fill="#3FA85A" ${OL}/>`,
  d1:`<g fill="#fff" ${OL}><ellipse cx="15" cy="25" rx="10" ry="7"/><ellipse cx="25" cy="15" rx="10" ry="7"/></g><g fill="none" stroke="#CFE3C8" stroke-width="2"><ellipse cx="15" cy="25" rx="5" ry="3"/><ellipse cx="25" cy="15" rx="5" ry="3"/></g>`,
  d2:`<g fill="#D9964A" ${OL}><ellipse cx="15" cy="25" rx="10" ry="7"/><ellipse cx="25" cy="15" rx="10" ry="7"/></g><g fill="none" stroke="#F6D29B" stroke-width="2"><ellipse cx="15" cy="25" rx="5" ry="3"/><ellipse cx="25" cy="15" rx="5" ry="3"/></g>`,
  e0:`<path d="M20 5c8 0 12 12 12 18s-5 11-12 11S8 29 8 23 12 5 20 5z" fill="#FFF3DF" ${OL}/><path d="M14 14c1-3 3-4 5-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  e1:`<ellipse cx="20" cy="21" rx="14" ry="12" fill="#fff" ${OL}/><circle cx="21" cy="21" r="6.500" fill="#FFA62B" ${OL}/>`,
  g0:`<path d="M6 21h28c0 9-6 14-14 14S6 30 6 21z" fill="#2B5FC7" ${OL}/><path d="M6 21c0-6 4-6 6-9 3-4 7-3 9-3 3 0 6 1 7 4 4 1 6 4 6 8z" fill="#fff" ${OL}/>`,
  t0:`<path d="M6 15 20 8l14 7-14 7z" fill="#fff" ${OL}/><path d="M6 15v11l14 7V22zM34 15v11l-14 7V22z" fill="#EDE6D6" ${OL}/>`,
  xx:`<path d="M9 28c-4-8 2-10 4-14 3-6 9-5 12-1 5 0 8 7 5 12 2 7-18 9-21 3z" fill="#2B2422" ${OL}/><path d="M16 11c-3-3 2-4 0-8M26 12c-3-3 2-4 0-8" fill="none" stroke="#8E8580" stroke-width="2.500" stroke-linecap="round"/>`,
  pl:`<ellipse cx="20" cy="22" rx="17" ry="13" fill="#fff" stroke="#3A5BB8" stroke-width="2.500"/><ellipse cx="20" cy="22" rx="11" ry="8" fill="#E9F0FF"/>`};
const fin=k=>yFin(k);const FIi=(k,w=26)=>`<svg viewBox="0 0 40 40" width="${w}" height="${w}">${FI[k]}</svg>`;
const DO={P:'煮る',B:'切る',G:'焼く'};
const howto=()=>`<div class="hw"><h3>下ごしらえ</h3><ul>${Object.entries(YI).map(([k,[n,s]])=>`<li>${FIi(k+'0')}<span>${n}</span><b>${s?[...s].map(q=>k==='m'||k==='e'?'ゆでる':DO[q]).join('→'):'そのまま'}</b></li>`).join('')}</ul><h3>作り方（全部を1つの皿に）</h3><ul>${YR.map(r=>`<li class="r"><span>${r[0]}</span><i>${[...r[1]].map(k=>FIi(fin(k))).join('')}</i></li>`).join('')}</ul><p class="sub">ゆでる・煮るは鍋、焼くは鉄板、切るはまな板。</p></div>`;
UI.yatai={
  mount(){coMount(this,`<div class="ords" id="ords"></div><button class="cobtn how" data-a="how">作り方</button><button class="skill b2" data-h="b">切る</button><button class="skill" data-h="a">持つ</button><div class="howto hide" id="hw"><div id="hwb"></div><button data-a="how">とじる</button></div>`);$('hwb').innerHTML=howto();const o=V.g.P[my()];if(o)ui.p={x:o.x,y:o.y,fx:0,fy:1,f:1};ui.v={x:0,y:0}},
  draw(g){if(g.over){mini();head('閉店！','');put('panel',coRes(g,'今夜は大もうけ！','目標に届かず…'));return}put('panel',coWho(g)+howto())},
  press(k,on,u){if(V.watch||V.g.over||!F||F.c>0)return;if(k==='a'&&on)this.skill();if(k==='b')u.b=on},
  skill(){const u=ui;if(V.watch||V.g.over||!F||F.c>0||u.aim==null)return;act({k:'a',c:u.aim})},
  hold(on){ui.b=on},
  tap(a){if(a==='how')$('hw').classList.toggle('hide')},
  ev(e,u){const at=i=>({x:i%9+.5,y:Math.floor(i/9)+.3}),fx=(o,t,c)=>u.fx.push({...o,t,c,t0:performance.now()});
    if(e.k==='sold')fx(at(e.i),`＋${e.n}円`,'#FFE05C');if(e.k==='cut')fx(at(e.i),'切れた','#fff');if(e.k==='ding')fx(at(e.i),'できた！','#9BF0B8');if(e.k==='burnt'){fx(at(e.i),'こげた！','#FF9F90');toast('こげた！　ゴミ箱へ')}if(e.k==='wrong')fx(at(e.i),'その注文はない','#FF9F90');if(e.k==='no'&&e.p===my())toast(V.g.map[e.i]==='P'?'これは鍋に入れられない':'これは鉄板にのせられない');
    if(e.k==='left')toast('お客さんが帰ってしまった（−30円）');if(e.k==='chef')toast(e.p===my()?'あなたが店番！　注文を読み上げて':`店番が${nm(e.p)}に交代`);if(e.k==='steal')toast('猫に取られた！');if(e.k==='shoo')toast('猫を追い払った！');if(e.k==='open')toast('真ん中に通り道ができた');if(e.k==='hz')toast({dark:'停電だ！',rain:'雨で床がすべる！',rush:'注文がいっぺんに来た！',cat:'猫が材料をねらっている！　近づいて追い払え',move:'材料の置き場所が入れ替わった！'}[e.h])},
  item(c,it,x,y,s,d){if(!it)return;if(it[0]!=='='){spr(c,it,FI[it],x,y,s*.72,d);return}spr(c,'pl',FI.pl,x,y+s*.04,s*.94,d);const l=[...it.slice(1)],n=l.length;l.forEach((k,i)=>{const a=n===1?[0,0]:n===2?[i?.18:-.18,0]:n===3?[[-.18,.08],[.18,.08],[0,-.14]][i]:[[-.18,-.1],[.18,-.1],[-.18,.14],[.18,.14]][i];spr(c,k+'f',FI[fin(k)],x+a[0]*s,y+a[1]*s,s*(n===1?.6:.42),d)})},
  bg(u,s,d,map){const k=map+s+d;if(u.bk===k)return u.bg;u.bk=k;const cv=u.bg=document.createElement('canvas');cv.width=9*s*d;cv.height=10*s*d;const c=cv.getContext('2d');c.scale(d,d);
    for(let i=0;i<90;i++){const x=i%9*s,y=Math.floor(i/9)*s,q=map[i];c.fillStyle=Math.floor(i/9)%2?'#D8A163':'#D29A5B';c.fillRect(x,y,s+1,s+1);c.fillStyle='rgba(120,70,30,.28)';c.fillRect(x,y+s-1,s,1.5);if(i%2===Math.floor(i/9)%2)c.fillRect(x,y,1.5,s)}
    for(let i=0;i<90;i++){const x=i%9*s,y=Math.floor(i/9)*s,q=map[i];if(q==='.')continue;c.fillStyle='#5C2E1C';c.fillRect(x,y,s,s);const front=map[i+9]==='.';rr(c,x+1,y+1,s-2,front?s*.8:s-2,s*.1,YI[q]?'#8F5530':q==='S'?'#B3261E':q==='P'||q==='G'?'#39405C':q==='W'?'#5F7FA8':q==='T'?'#4A5A4A':'#A8653A');
      const X=x+s/2,Y=y+s*.44;if(q==='B'){rr(c,x+s*.14,y+s*.16,s*.72,s*.52,s*.08,'#F2D9A6','#6B4423',1.5);rr(c,x+s*.66,y+s*.2,s*.1,s*.42,2,'#C9D2DE','#39405C',1)}
      if(q==='P'){circ(c,X,Y,s*.37,'#1B2036','#8C98BC',2.5);circ(c,X,Y,s*.28,'#E8D3A0')}if(q==='G'){rr(c,x+s*.1,y+s*.12,s*.8,s*.62,s*.06,'#14161F','#8C98BC',2.5)}
      if(q==='W'){rr(c,x+s*.12,y+s*.14,s*.76,s*.58,s*.1,'#BFE3F5','#2F4B70',2);rr(c,X-s*.05,y+s*.02,s*.1,s*.3,2,'#DDE6F2','#2F4B70',1.5)}
      if(q==='S'){c.fillStyle='#FFE9C4';c.fillRect(x+2,y+s*.18,s-4,s*.36);c.fillStyle='#FFCB2E';c.fillRect(x+2,y+s*.54,s-4,s*.1)}
      if(q==='T'){circ(c,X,Y,s*.32,'#222B24','#93A894',3)}
      if(YI[q]){rr(c,x+s*.08,y+s*.08,s*.84,s*.68,s*.08,'#5B3218');rr(c,x+s*.13,y+s*.13,s*.74,s*.58,s*.06,'#F4E2BE')}}return cv},
  frame(u){const g=V.g,q=coCv();if(!q)return;const{c,W,H,d}=q,dt=coDt(u),now=performance.now(),run=!g.over&&F&&F.c<=0;lerpO(u,dt);
    const top=g.over?6:88,bot=g.over?6:matchMedia('(any-pointer:coarse)').matches?104:34,s=Math.floor(Math.min(W/9,(H-top-bot)/10)),ox=Math.round((W-9*s)/2),oy=top+Math.round(Math.max(0,(H-top-bot-10*s)/2));
    if(u.p&&!V.watch&&!g.over){const v=coVec(u),k=F?.rn?2.6:18,e=1-Math.exp(-dt*k),sp=4.1;u.v.x+=((run?v.x:0)*sp-u.v.x)*e;u.v.y+=((run?v.y:0)*sp-u.v.y)*e;if(v.L){u.p.fx=v.x;u.p.fy=v.y;if(Math.abs(v.x)>.3)u.p.f=v.x<0?-1:1}if(run&&Math.hypot(u.v.x,u.v.y)>.05)yWalk(g.map,u.p,Math.abs(u.v.x)<.03?0:u.v.x,Math.abs(u.v.y)<.03?0:u.v.y,dt);u.aim=yAim(g.map,u.p);if(run)coSend(u,{x:r2(u.p.x),y:r2(u.p.y),f:u.p.f,b:u.b?1:0,c:u.aim??-1})}
    c.fillStyle='#1A0D16';c.fillRect(0,0,W,H);c.fillStyle='#2B1420';c.fillRect(0,oy-10,W,10*s+20);c.drawImage(this.bg(u,s,d,g.map),ox,oy,9*s,10*s);
    if(!F){coOver(c,u,W,H,'');return}
    const el=(now-F.at)/1000,my_=u.p&&F.pl.find(z=>z[0]===my()),hold=my_?.[3];
    for(let i=0;i<90;i++){const k=g.map[i],X=ox+(i%9+.5)*s,Y=oy+(Math.floor(i/9)+.44)*s,it=F.it[i];if(YI[k])spr(c,k+'0',FI[k+'0'],X,Y,s*.62,d);if(it){if(k==='P'&&it!=='xx'){circ(c,X,Y,s*.28,'#E8D3A0')}this.item(c,it,X,Y-(it[0]==='='?s*.03:0),s,d)}
      if(k==='S'&&!it)T(c,'出す',X,Y+s*.06,Math.max(11,s*.3),'#B3261E');if(k==='T')T(c,'ゴミ',X,Y+s*.1,Math.max(10,s*.26),'#DDE8DC');if(k==='D'||k==='W'){const n=k==='D'?F.cl:F.sk,bx=X+s*(i%9===8?.2:.3);for(let j=0;j<Math.min(4,n);j++)spr(c,'pl',FI.pl,X-s*.04,Y+s*.1-j*s*.09,s*(k==='D'?.76:.5),d);circ(c,bx,Y-s*.26,s*.21,n?(k==='D'?'#2F8F5B':'#E23D28'):'#6D7488','#fff',1.5);T(c,n,bx,Y-s*.17,Math.max(11,s*.27))}
      const p=F.pr[i];if(p!=null&&(it||k==='W')){const hot=(k==='P'||k==='G')&&it&&yNeed(it)!==k;const w=s*.8;rr(c,X-w/2,Y-s*.5,w,s*.15,3,'#101935');rr(c,X-w/2+1,Y-s*.5+1,Math.max(2,(w-2)*p),s*.15-2,2,hot?(p>.5&&Math.floor(now/140)%2?'#fff':'#FF5A43'):'#7BE59B');if(hot&&p>.35)T(c,'！',X+s*.32,Y-s*.05,s*.42,'#FF5A43','center','#fff')}}
    if(u.p&&u.aim!=null&&run&&!V.watch){const X=ox+u.aim%9*s,Y=oy+Math.floor(u.aim/9)*s;rr(c,X+1.5,Y+1.5,s-3,s-3,s*.12,'rgba(255,255,255,.18)','#fff',3)}
    // 人（奥から順に）
    const L=Object.entries(u.o).map(([p,o])=>isMe(p)&&u.p?{p,x:u.p.x,y:u.p.y,f:u.p.f,h:o.q[3],b:u.b}:{p,x:o.x,y:o.y,h:o.q[3],b:o.q[4],f:o.q[5]});if(F.cat){u.cat=u.cat||{x:F.cat[0],y:F.cat[1]};const e=1-Math.exp(-dt*14);u.cat.x+=(F.cat[0]-u.cat.x)*e;u.cat.y+=(F.cat[1]-u.cat.y)*e;L.push({cat:1,x:u.cat.x,y:u.cat.y})}else u.cat=null;
    for(const o of L.sort((a,b)=>a.y-b.y)){const X=ox+o.x*s,Y=oy+(o.y+.36)*s;if(o.cat){c.save();c.translate(X,Y);c.scale(F.cat[3]*s/40,s/40);c.fillStyle='#F4F0EA';c.strokeStyle='#101935';c.lineWidth=2.5;c.lineJoin='round';c.beginPath();c.moveTo(-20,-18);c.quadraticCurveTo(-26,-34,-18,-36);c.moveTo(-18,0);c.lineTo(-18,-14);c.quadraticCurveTo(-14,-22,4,-20);c.lineTo(6,-30);c.lineTo(11,-25);c.lineTo(17,-25);c.lineTo(21,-30);c.lineTo(23,-14);c.quadraticCurveTo(20,-9,14,-9);c.lineTo(13,0);c.closePath();c.fill();c.stroke();circ(c,12,-18,1.8,'#101935');circ(c,19,-18,1.8,'#101935');c.restore();if(F.cat[2])this.item(c,F.cat[2],X,Y-s*.9,s*.8,d);continue}
      c.fillStyle='rgba(40,15,10,.3)';c.beginPath();c.ellipse(X,Y,s*.32,s*.12,0,0,7);c.fill();const wob=o.b?Math.sin(now/45)*1.5:0;coPawn(c,X+wob,Y,s*1.05,ccol(o.p),o.f*.7);if(F.chef===o.p){c.fillStyle='#fff';c.fillRect(X-s*.23,Y-s*.99,s*.46,s*.1);c.fillStyle='#E23D28';c.fillRect(X-s*.04,Y-s*.99,s*.08,s*.1)}if(o.h)this.item(c,o.h,X,Y-s*.32,s*.86,d);if(isMe(o.p))meMark(c,X,Y-s*1.18,5);else T(c,nm(o.p),X,Y-s*1.13,Math.max(10,s*.24),'#fff','center','#3A1A12')}
    if(F.rn){c.strokeStyle='rgba(190,220,255,.55)';c.lineWidth=1.5;c.beginPath();for(let i=0;i<46;i++){const x=(i*97+now*.12)%W,y=(i*53+now*.7)%H;c.moveTo(x,y);c.lineTo(x-4,y+15)}c.stroke()}
    if(F.dk&&!g.over&&V.watch?.as!=='god'){const o=u.p&&!V.watch?u.p:u.o[my()]||{x:4.5,y:5},X=ox+o.x*s,Y=oy+o.y*s,gr=c.createRadialGradient(X,Y,s*1,X,Y,s*2.7);gr.addColorStop(0,'rgba(12,6,18,0)');gr.addColorStop(1,'rgba(12,6,18,.95)');c.fillStyle=gr;c.fillRect(0,oy-10,W,H)}
    u.fx=u.fx.filter(e=>now-e.t0<1300);for(const e of u.fx){const t=(now-e.t0)/1300;c.globalAlpha=1-t*t;T(c,e.t,cl(ox+e.x*s,e.t.length*8,W-e.t.length*8),oy+(e.y-t*.7)*s,15,e.c,'center','#3A1A12');c.globalAlpha=1}
    coOver(c,u,W,H,F.chef===my()?'最初の店番はあなた。注文を読み上げて':'注文は店番に聞いて、手分けして作ろう');
    if(g.over)return;
    head(`売り上げ ${F.pay}／${g.want}円`,`残り ${clock(F.tm)}`);
    put('ords',F.ord?(F.chef?`<p class="ot">${!V.watch&&F.chef===my()?'店番はあなた。声で伝えて':`店番は${esc(nm(F.chef))}`}（あと${Math.ceil(F.ch)}秒）</p>`:'')+`<div>${F.ord.map(o=>`<div class="ord"><b>${YR[o[1]][0]}</b><span>${[...YR[o[1]][1]].map(k=>FIi(fin(k),20)).join('')}</span><u><i id="oi${o[0]}"></i></u></div>`).join('')||'<p class="ot">お客さんを待っています</p>'}</div>`:`<p class="ot big">店番は<b>${esc(nm(F.chef))}</b><br>注文が${F.no}件。声で聞こう</p>`);
    for(const o of F.ord||[]){const e=$('oi'+o[0]);if(e){e.style.width=Math.max(0,o[2]*100)+'%';e.className=o[2]<.3?'low':''}}
    const a=document.querySelector('[data-h=a]'),b=document.querySelector('[data-h=b]');if(!a)return;if(V.watch){a.classList.add('hide');b.classList.add('hide');return}const k=u.aim!=null?g.map[u.aim]:'',ta=!hold?(YI[k]?'取る':k==='D'?'皿を取る':'持つ'):k==='S'?'出す':k==='T'?'捨てる':k==='P'||k==='G'?(F.it[u.aim]?'盛る':'入れる'):'置く',tb=k==='W'?'洗う':'切る',cb=k==='W'?F.sk>0:k==='B'&&yNeed(F.it[u.aim])==='B';if(a.textContent!==ta)a.textContent=ta;if(b.textContent!==tb)b.textContent=tb;b.classList.toggle('dimb',!cb);b.classList.toggle('call',!!cb);if(bot===34&&F.c<=0)T(c,`スペース：${ta}　　Fを押し続ける：${tb}`,W/2,H-10,14,cb?'#9BF0B8':'#FFF1E2')}
};

/* ---------- ボロ船クルー ---------- */
const PLC=[['#C2407F','#E88BB6'],['#2E8C7F','#7FD6C6'],['#7A56C9','#B9A0F0'],['#B5702A','#EDB877']];
const SIC={gun:(c,k)=>{c.fillRect(-7*k,-3*k,14*k,6*k);circ(c,-5*k,0,5*k,c.fillStyle)},pilot:(c,k)=>{c.lineWidth=2.6*k;c.beginPath();c.arc(0,0,6*k,0,7);c.moveTo(-6*k,0);c.lineTo(6*k,0);c.moveTo(0,0);c.lineTo(0,6*k);c.stroke()},shield:(c,k)=>{c.beginPath();c.moveTo(0,-8*k);c.lineTo(7*k,-5*k);c.quadraticCurveTo(7*k,5*k,0,8*k);c.quadraticCurveTo(-7*k,5*k,-7*k,-5*k);c.closePath();c.fill()},radar:(c,k)=>{c.beginPath();c.ellipse(0,0,8*k,5*k,0,0,7);c.fill();circ(c,0,0,2.6*k,'#FFCB2E')}};
UI.ship={
  mount(){coMount(this,`<button class="skill b2 hide" data-h="r">直す</button><button class="skill" data-h="a">すわる</button>`);const o=V.g.P[my()];if(o)ui.p={x:o.x,y:o.y};ui.w={x:0,y:0};ui.e={}},
  draw(g){if(g.over){mini();head('航海終了','');put('panel',coRes(g,'全員ぶじに帰った！','船がこわれた…'));return}put('panel',coWho(g)+`<p class="sub">席：大砲4つ、操縦、盾、見張り。星の方角が見えるのは見張りだけ。</p>`)},
  mouse(u){return F?.me!=null},
  press(k,on,u){if(V.watch||V.g.over||!F||F.c>0)return;if(k==='a'&&on)this.sit(u);if(k==='r')u.r=on},
  near(u){let b=null,d=1.05;if(!u.p||!F)return null;SSEAT.forEach((s,i)=>{const L=Math.hypot(s.x-u.p.x,s.y-u.p.y);if(L<d&&F.seat[i]<0){d=L;b=i}});return b},
  hole(u){return u.p&&F?.me==null&&F?.hole.some(h=>Math.hypot(h[0]-u.p.x,h[1]-u.p.y)<1.2)},
  sit(u){if(F.me!=null)act({k:'a'});else{const s=this.near(u);if(s!=null)act({k:'a',s})}},
  skill(){const u=ui;if(V.watch||V.g.over||!F||F.c>0)return;if(F.me==null&&this.near(u)==null&&this.hole(u))u.r=1;else this.sit(u)},
  hold(on){ui.r=on},
  ev(e,u){const f=(o)=>u.fx.push({t0:performance.now(),...o});if(e.k==='pop')f({k:'pop',x:e.x,y:e.y});if(e.k==='block')f({k:'blk',x:e.x,y:e.y});if(e.k==='hit'){u.sh=performance.now();if(e.h==='leak')toast('穴から空気がもれて、体力が減った！');else if(e.h==='pla')toast('星にぶつかった！')}if(e.k==='star')toast('星をゲット！');if(e.k==='boss')toast('親玉が出た！　全員で倒せ');if(e.k==='fix')toast('穴をふさいだ！')},
  frame(u){const g=V.g,q=coCv();if(!q)return;const{c,W,H}=q,dt=coDt(u),now=performance.now(),run=!g.over&&F&&F.c<=0;lerpO(u,dt);c.fillStyle='#0B1238';c.fillRect(0,0,W,H);if(!F){coOver(c,u,W,H,'');return}
    const el=Math.min(.2,(now-F.at)/1000),e1=1-Math.exp(-dt*12),far=Math.hypot(F.x-u.w.x,F.y-u.w.y)>6;u.w.x+=(F.x+F.vx*el-u.w.x)*(far?1:e1);u.w.y+=(F.y+F.vy*el-u.w.y)*(far?1:e1);
    const s=Math.min(W/14.6,H/17),shk=now-(u.sh||0)<350?Math.sin(now/18)*4:0,cx=W/2+shk,cy=H*(g.over?.5:.46);const X=x=>cx+x*s,Y=y=>cy+y*s;
    // 自分の動き
    if(!V.watch&&u.p&&!g.over){const v=coVec(u);if(F.me!=null){const st=SSEAT[F.me];u.p.x=st.x;u.p.y=st.y;let ax=v.x,ay=v.y;if(!v.L&&u.mouse&&(st.k==='gun'||st.k==='shield')){const mx=st.k==='gun'?st.x*1.5:0,my1=st.k==='gun'?st.y*1.5:0,dx=(u.mouse.x-cx)/s-mx,dy=(u.mouse.y-cy)/s-my1,L=Math.hypot(dx,dy);if(L>.3){ax=dx/L;ay=dy/L}}if(run)coSend(u,{ax:r2(ax),ay:r2(ay),r:0})}else{if(run&&v.L)sWalk(u.p,v.x*3.4,v.y*3.4,dt);if(run)coSend(u,{x:r2(u.p.x),y:r2(u.p.y),r:u.r&&this.hole(u)?1:0})}}
    // 背景の星
    c.fillStyle='#8FA3E6';for(let i=0;i<70;i++){const z=.25+(i%4)*.18,x=((i*137.5-u.w.x*s*z)%(W+20)+W+20)%(W+20)-10,y=((i*91.7-u.w.y*s*z)%(H+20)+H+20)%(H+20)-10,r=.8+z*1.4;c.fillRect(x,y,r,r)}
    for(const p of g.pla){const x=X(p[0]-u.w.x),y=Y(p[1]-u.w.y),r=p[2]*s;if(x<-r*2||x>W+r*2||y<-r*2||y>H+r*2)continue;const[a,b]=PLC[p[3]];circ(c,x,y,r,a);c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();circ(c,x-r*.3,y-r*.35,r*.95,b);circ(c,x-r*.5,y-r*.1,r*.18,a);circ(c,x+r*.1,y-r*.5,r*.13,a);circ(c,x-r*.05,y+r*.25,r*.22,a);c.restore();if(p[3]%2){c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=3;c.beginPath();c.ellipse(x,y,r*1.45,r*.35,-.35,0.35,2.8);c.stroke()}}
    const star=(x,y,r,col='#FFCB2E')=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R0=i%2?r*.48:r;c.lineTo(x+Math.cos(a)*R0,y+Math.sin(a)*R0)}c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()};
    for(const p of F.star)star(X(p[1]),Y(p[2]),s*(.85+Math.sin(now/200)*.1));
    // 敵
    const keep=new Set;for(const[id,x,y,k,hp]of F.en){keep.add(id);const o=u.e[id]=u.e[id]||{x,y};o.x+=(x-o.x)*e1;o.y+=(y-o.y)*e1;const px=X(o.x),py=Y(o.y),r=SE[k].r*s;
      if(px<-r||px>W+r||py<-r||py>H+r){if(Math.hypot(x,y)<12.5){const m=11,ax=cl(px,m,W-m),ay=cl(py,m,H-m),a=Math.atan2(py-ay,px-ax);c.save();c.translate(ax,ay);c.rotate(a);c.fillStyle='#FF6B55';c.beginPath();c.moveTo(9,0);c.lineTo(-6,-8);c.lineTo(-6,8);c.fill();c.restore()}continue}
      if(k==='rock'){c.save();c.translate(px,py);c.rotate(now/900+id);c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,R0=r*(i%2?.86:1.08);c.lineTo(Math.cos(a)*R0,Math.sin(a)*R0)}c.closePath();c.fillStyle='#8C8FA8';c.fill();c.strokeStyle='#3C3F58';c.lineWidth=3;c.stroke();circ(c,-r*.3,-r*.2,r*.22,'#6D7090');circ(c,r*.3,r*.3,r*.16,'#6D7090');c.restore()}
      else if(k==='bat'){const w=Math.sin(now/90+id)*r*.5;c.fillStyle='#B05CE0';c.strokeStyle='#2E1048';c.lineWidth=2.5;for(const z of[-1,1]){c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+z*r*1.3,py-r*1.1-w,px+z*r*2,py-w);c.quadraticCurveTo(px+z*r*1.2,py+r*.3,px,py+r*.4);c.fill();c.stroke()}circ(c,px,py,r*.75,'#D79BF5','#2E1048',2.5);circ(c,px-r*.25,py-r*.1,r*.15,'#101935');circ(c,px+r*.25,py-r*.1,r*.15,'#101935')}
      else if(k==='gun'){c.fillStyle='#3FA88A';c.strokeStyle='#0D2E28';c.lineWidth=2.5;c.beginPath();c.ellipse(px,py+r*.2,r*1.4,r*.55,0,0,7);c.fill();c.stroke();circ(c,px,py-r*.15,r*.75,'#A6F0D4','#0D2E28',2.5);const a=Math.atan2(-o.y,-o.x);circ(c,px+Math.cos(a)*r*.3,py-r*.15+Math.sin(a)*r*.3,r*.26,'#101935')}
      else{c.strokeStyle='#4A0D12';c.lineWidth=4;c.fillStyle='#C9302C';for(let i=0;i<7;i++){const a=i*.9+Math.sin(now/300+i)*.15;c.beginPath();c.moveTo(px+Math.cos(a-.2)*r*.8,py+Math.sin(a-.2)*r*.8);c.quadraticCurveTo(px+Math.cos(a)*r*1.7,py+Math.sin(a)*r*1.7,px+Math.cos(a+.25)*r*1.35,py+Math.sin(a+.25)*r*1.35);c.lineTo(px+Math.cos(a+.2)*r*.8,py+Math.sin(a+.2)*r*.8);c.fill();c.stroke()}circ(c,px,py,r,'#E8503F','#4A0D12',4);circ(c,px,py-r*.1,r*.52,'#fff','#4A0D12',3);const a=Math.atan2(-o.y,-o.x);circ(c,px+Math.cos(a)*r*.24,py-r*.1+Math.sin(a)*r*.24,r*.24,'#101935');c.beginPath();c.moveTo(px-r*.75,py-r*.72);c.lineTo(px,py-r*.45);c.lineTo(px+r*.75,py-r*.72);c.stroke();rr(c,px-r,py-r*1.75,r*2,8,4,'#101935');rr(c,px-r+1,py-r*1.75+1,Math.max(2,(r*2-2)*hp),6,3,'#FF6B55')}}
    for(const k in u.e)if(!keep.has(+k))delete u.e[k];
    for(const b of F.bl){const x=X(b[0]+(b[2]-F.vx)*el),y=Y(b[1]+(b[3]-F.vy)*el),L=Math.hypot(b[2],b[3])||1;c.strokeStyle='#FFE680';c.lineWidth=s*.24;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-b[2]/L*s*.5,y-b[3]/L*s*.5);c.stroke()}
    for(const b of F.eb)circ(c,X(b[1]+(b[3]-F.vx)*el),Y(b[2]+(b[4]-F.vy)*el),s*.26,'#FF5A43','#FFD9D2',2.5);
    // 船
    const spd=Math.hypot(F.vx,F.vy);if(spd>.6){const a=Math.atan2(-F.vy,-F.vx);c.fillStyle='#FFCB2E';c.beginPath();c.moveTo(X(Math.cos(a-.22)*3.9),Y(Math.sin(a-.22)*3.9));c.lineTo(X(Math.cos(a)*(4.5+Math.min(1.2,spd*.3)+Math.sin(now/40)*.15)),Y(Math.sin(a)*(4.5+Math.min(1.2,spd*.3)+Math.sin(now/40)*.15)));c.lineTo(X(Math.cos(a+.22)*3.9),Y(Math.sin(a+.22)*3.9));c.fill()}
    SSEAT.forEach((st,i)=>{if(st.k!=='gun')return;const a=F.aim[i],bx=X(Math.cos(st.a)*3.7),by=Y(Math.sin(st.a)*3.7);c.save();c.translate(bx,by);c.rotate(a);rr(c,0,-s*.26,s*1.05,s*.52,3,'#5E6C94','#101935',2.5);rr(c,s*.8,-s*.34,s*.3,s*.68,3,'#8C98BC','#101935',2.5);c.restore();circ(c,bx,by,s*.45,'#3B476E','#101935',2.5)});
    circ(c,cx,cy,s*3.95,'#F08A24','#101935',3);c.save();c.beginPath();c.arc(cx,cy,s*3.93,0,7);c.clip();c.fillStyle='#B35A12';c.fillRect(X(1.9),Y(-3.7),s*1,s*.9);c.fillRect(X(-3.9),Y(.7),s*.8,s*1.1);c.fillStyle='#FFD39B';c.fillRect(X(-2.6),Y(3),s*1.3,s*.8);c.restore();
    circ(c,cx,cy,s*3.35,'#FFE9C9','#101935',2.5);c.strokeStyle='rgba(160,110,60,.35)';c.lineWidth=1.5;c.beginPath();for(let i=-3;i<=3;i++){const k=Math.sqrt(3.3*3.3-i*i);c.moveTo(X(-k),Y(i));c.lineTo(X(k),Y(i))}c.stroke();
    circ(c,cx,cy,s*.85,'#E23D28','#101935',2.5);circ(c,cx,cy,s*(.42+Math.sin(now/260)*.06),'#FFCB2E');
    const nr=run&&!V.watch&&F.me==null?this.near(u):null;SSEAT.forEach((st,i)=>{const x=X(st.x),y=Y(st.y),occ=F.seat[i];circ(c,x,y,s*.62,occ>=0?CCOL[occ]:'#fff',nr===i?'#E23D28':'#101935',nr===i?4:2);c.save();c.translate(x,y);c.fillStyle=c.strokeStyle='#101935';if(occ<0)st.k==='gun'&&c.rotate(st.a);SIC[st.k](c,s/24);c.restore()});
    for(const h of F.hole){const x=X(h[0]),y=Y(h[1]);c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,R0=s*(i%2?.3:.52);c.lineTo(x+Math.cos(a)*R0,y+Math.sin(a)*R0)}c.closePath();c.fillStyle='#0B1238';c.fill();c.strokeStyle='#FF5A43';c.lineWidth=2.5;c.stroke();if(h[2]>0){c.strokeStyle='#2FA36B';c.lineWidth=5;c.beginPath();c.arc(x,y,s*.68,-Math.PI/2,-Math.PI/2+h[2]*Math.PI*2);c.stroke()}}
    for(const p in u.o){const o=u.o[p],m=isMe(p)&&u.p,x=X(m?u.p.x:o.x),y=Y(m?u.p.y:o.y)+s*.42,fixg=(m?u.r&&this.hole(u):o.q[4])?Math.sin(now/40)*2:0;coPawn(c,x+fixg,y,s*1.15,ccol(p),0);if(m)meMark(c,x,y-s*1.32,5)}
    for(const p in u.o)if(!isMe(p)){const o=u.o[p];T(c,nm(p),X(o.x),Y(o.y)+s*.42+11,Math.max(10,s*.42),'#fff','center','#101935')}
    {const on=F.seat[3]>=0;c.strokeStyle=on?'#7FE3FF':'rgba(127,227,255,.22)';c.lineWidth=on?s*.34:s*.14;c.lineCap='round';c.beginPath();c.arc(cx,cy,s*4.65,F.sh-.95,F.sh+.95);c.stroke();if(on){c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}}
    u.fx=u.fx.filter(e=>now-e.t0<500);for(const e of u.fx){const t=(now-e.t0)/500;c.globalAlpha=1-t;circ(c,X(e.x),Y(e.y),s*(.4+t*1.3),null,e.k==='blk'?'#7FE3FF':'#FFCB2E',4);c.globalAlpha=1}
    if(F.rd&&!g.over){const arr=(x,y,col,t)=>{const dx=x*s,dy=y*s,mx=W/2-30,my1=Math.min(cy-26,H-cy-30),qk=Math.min(mx/Math.abs(dx||.01),my1/Math.abs(dy||.01));if(qk>=1)return;const px=cx+dx*qk,py=cy+dy*qk,a=Math.atan2(dy,dx);if(t){star(px,py,10);T(c,t,px,dy>0?py-15:py+24,12,'#FFCB2E','center','#0B1238')}c.save();c.translate(px,py);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(22,0);c.lineTo(13,-6);c.lineTo(13,6);c.fill();c.restore()};F.rd.s.map(p=>[...p,Math.hypot(...p)]).sort((a,b)=>a[2]-b[2]).slice(0,2).forEach(p=>arr(p[0],p[1],'#FFCB2E',Math.round(p[2])+''));F.rd.e.forEach(p=>arr(p[0],p[1],'#FF6B55'))}
    coOver(c,u,W,H,'席にすわって、船を動かそう');if(g.over)return;
    const seat=F.me!=null?SSEAT[F.me]:null;head(seat?{gun:'大砲：向けた方向へ撃つ',pilot:'操縦：動かした方向へ進む',shield:'盾：向けた方向を守る',radar:'見張り：星の方角を声で伝えろ'}[seat.k]:V.watch?(V.watch.as==='god'?'全体を見ています':'船の中を移動中'):nr!=null?SSEAT[nr].n+'にすわれる':this.hole(u)?'穴がある。直せ！':'空いている席へ走れ',`体力 ${F.hp}／${g.c.hp}　星 ${F.got}／${g.ns}`);
    const a=document.querySelector('[data-h=a]'),b=document.querySelector('[data-h=r]');if(!a)return;if(V.watch){a.classList.add('hide');b.classList.add('hide');return}const ta=seat?'立つ':nr!=null?`すわる\n${SSEAT[nr].n.replace(/（.*/,'')}`:'すわる';if(a.innerText!==ta)a.innerText=ta;a.classList.toggle('dimb',!seat&&nr==null);const hl=this.hole(u);b.classList.toggle('hide',!hl);if(!hl&&!u.key.size)u.r=0}
};

/* ---------- みんなで1本道 ---------- */
UI.path={
  mount(){coMount(this,`<div class="pbtns"><button data-h="l" aria-label="左">◀</button><button data-h="r" aria-label="右">▶</button><button data-h="j" class="pj">ジャンプ</button></div><button class="cobtn redo" data-a="redo">中間地点からやり直す</button>`);ui.rs=-1;ui.inp={};ui.t=0;ui.cam=null;ui.acc=0},
  mouse:()=>true,
  tap(a){if(a==='redo'&&F)act({k:'redo',rs:F.rs})},
  draw(g){if(g.over){mini();head('ゴール！','');put('panel',coRes(g,'全ステージ突破！','ここまで'));return}put('panel',coWho(g))},
  press(k,on,u){if(k==='j'){if(on)u.jp=1;u.inp.j=on}else u.inp[k]=on},
  skill(){ui.jp=1;ui.kj=1},hold(on){if(!on)ui.kj=0},
  ev(e,u){if(e.k==='fall'){toast(e.h==='闇'?`${nm(e.p)}が闇にのまれた！　やり直し`:`${nm(e.p)}が${e.h}で${e.h==='穴'?'落ちた':'やられた'}！　やり直し`);u.sh=performance.now()}if(e.k==='redo')toast(`${nm(e.p)}がやり直しを押した`);if(e.k==='cp')toast('中間地点！');if(e.k==='goal')toast('全員ゴール！');if(e.k==='step')toast('足場が出た！')},
  frame(u){const g=V.g,q=coCv();if(!q)return;const{c,W,H}=q,dt=coDt(u),now=performance.now(),L=g.lv;lerpO(u,dt);
    const SKY='#F3B98A';c.fillStyle=SKY;c.fillRect(0,0,W,H);if(!F||F.st!==g.st){T(c,F?'次のステージへ…':'つないでいます…',W/2,H/2,18,'#3A2B59');return}
    const el=Math.min(.25,(now-F.at)/1000),run=!g.over&&F.c<=0&&F.rest<=0,tt=F.t+(run?el:0);if(Math.abs(u.t-tt)>.6)u.t=tt;else u.t+=(run?dt:0)+(tt-u.t)*.06;
    const sm=(k,l)=>{u[k]=u[k]?.length===l.length?u[k].map((v,i)=>Math.abs(v-l[i])>2?l[i]:v+(l[i]-v)*(1-Math.exp(-dt*14))):[...l]};sm('bx',F.bx);sm('ly',F.ly);const S={bx:u.bx,ly:u.ly,bt:F.bt,cr:Object.fromEntries(Object.entries(F.cr).map(([k,v])=>[k,v+el])),t:u.t};
    if(u.rs!==F.rs){u.rs=F.rs;u.dead=0;const sp=F.sp[my()];if(sp&&!V.watch)u.p={x:sp[0],y:sp[1],vx:0,vy:0,g:1,f:1};for(const k in u.o){const a=F.sp[k];if(a){u.o[k].x=u.o[k].tx=a[0];u.o[k].y=u.o[k].ty=a[1]}}}
    const ids=F.pl.map(z=>z[0]),mi=ids.indexOf(my());
    if(u.p&&!V.watch&&!g.over){const o=u.p,k=u.key,x=(u.inp.r||k.has('r')?1:0)-(u.inp.l||k.has('l')?1:0),h=u.inp.j||u.kj||k.has('u');if(k.has('u')&&!u.ku)u.jp=1;u.ku=k.has('u');
      if(run&&!u.dead){u.acc+=dt;const oth=ids.filter(p=>p!==my()&&u.o[p]).map(p=>[u.o[p].x,u.o[p].y,p]),rope=L.mod.rope&&mi>=0?[ids[mi-1],ids[mi+1]].filter(p=>p&&u.o[p]).map(p=>u.o[p].x):null;while(u.acc>=1/60){u.acc-=1/60;const r=pStep(L,S,o,{x,j:u.jp,h},1/60,oth,rope);u.jp=0;if(x)o.f=x;if(r){u.dead=1;act({k:'fall',h:r,rs:F.rs});break}}coSend(u,{x:r2(o.x),y:r2(o.y),s:o.push?1:0,f:o.f,g:o.g?1:0,rs:F.rs})}else{u.acc=0;u.jp=0}}
    // 表示の範囲
    const bot=g.over?0:matchMedia('(any-pointer:coarse)').matches?112:0,s=Math.min(W/(g.over?16:10.6),(H-bot-34)/12.2),vw=W/s,god=!u.p||V.watch;let fx;if(god){const l=V.watch&&V.watch.as!=='god'&&u.o[my()]?[u.o[my()].x]:ids.map(p=>u.o[p]?.x??0);fx=l.reduce((a,b)=>a+b,0)/(l.length||1)}else fx=u.p.x;
    const cm=cl(fx-vw*.45,0,Math.max(0,L.w-vw));u.cam=u.cam==null||Math.abs(cm-u.cam)>9?cm:u.cam+(cm-u.cam)*(1-Math.exp(-dt*7));const ox=-u.cam*s+(now-(u.sh||0)<300?Math.sin(now/16)*4:0),oy=H-bot-PH*s+s*.6,X=x=>ox+x*s,Y=y=>oy+y*s;
    circ(c,W*.72,H*.24,46,'#FFE0A8');c.fillStyle='#E79A72';for(let i=-1;i<Math.ceil(W/190)+1;i++){const x=i*190-((u.cam*s*.25)%190);c.beginPath();c.moveTo(x-30,Y(PG)+40);c.lineTo(x+110,Y(PG-3-Math.abs((i+Math.floor(u.cam*s*.25/190))*37%5)*.6));c.lineTo(x+220,Y(PG)+40);c.fill()}
    const x0=Math.max(0,Math.floor(u.cam)-1),x1=Math.min(L.w,Math.ceil(u.cam+vw)+1),all=V.watch?.as==='god'||g.over,mine=g.all.indexOf(my()),sn=new Set(F.sn),off=g.all.map(p=>!ids.includes(p));
    for(let y=0;y<PH;y++)for(let x=x0;x<x1;x++){const ch=L.t[y][x];if(ch==='.'||ch==null)continue;const a=X(x),b=Y(y);if(ch==='#'){if(x===0||x===L.w-1){if(y<PG)continue}const up=y===0||L.t[y-1][x]!=='#';c.fillStyle='#3A2B59';c.fillRect(a,b,s+.8,s+.8+(y===PH-1?H:0));if(up){c.fillStyle='#8B6BD1';c.fillRect(a,b,s+.8,s*.2)}else if((x*7+y*13)%11===0){c.fillStyle='#4B3A70';c.fillRect(a+s*.25,b+s*.3,s*.4,s*.22)}}
      else if(ch==='^'){c.fillStyle='#E23D28';c.beginPath();for(let i=0;i<3;i++){c.moveTo(a+s*i/3,b+s);c.lineTo(a+s*(i+.5)/3,b+s*.35);c.lineTo(a+s*(i+1)/3,b+s)}c.fill()}
      else if(ch==='c'){const k=S.cr[x];if(k>.5)continue;const w=k>0?Math.sin(now/22)*2:0;rr(c,a+1.5+w,b,s-3,s*.34,4,k>0?'#E23D28':'#B5702A','#3A2B59',2)}
      else{const w=+ch-1,vis=all||w===mine,s2=sn.has(x+'_'+y)||off[w];if(!vis&&!s2)continue;rr(c,a+1,b,s-2,s*.32,4,s2?CCOL[w]:'rgba(255,255,255,.75)',vis?CCOL[w]:'#3A2B59',3)}}
    L.op.forEach((p,i)=>{const j=L.btn.findIndex(b=>b.id===100+i);if(F.bt[j])rr(c,X(p.x)+1,Y(p.y),p.w*s-2,s*.3,4,'#2FA36B','#3A2B59',2)});
    L.btn.forEach((b,i)=>{const on=F.bt[i],a=X(b.x),h=on?.1:.24;rr(c,a-s*.5,Y(b.y)-s*h,s,s*h,3,on?'#2FA36B':'#E23D28','#3A2B59',2)});
    L.door.forEach((q1,i)=>{const op=L.btn.some((b,j)=>b.id===i&&F.bt[j]);u.dr=u.dr||[];u.dr[i]=(u.dr[i]??1)+((op?0:1)-(u.dr[i]??1))*(1-Math.exp(-dt*14));const h=6.5*u.dr[i];if(h>.1){rr(c,X(q1.x)+2,Y(PG-6.5),s-4,h*s,3,'#1D5BD8','#101935',2.5);c.fillStyle='#FFCB2E';for(let k=1;k<h;k+=1.6)c.fillRect(X(q1.x)+s*.35,Y(PG-6.5+k-.4),s*.3,s*.25)}rr(c,X(q1.x)-2,Y(PG-7),s+4,s*.55,3,'#3A2B59')});
    L.lift.forEach((l,i)=>{const[k,n]=F.lw[i];c.fillStyle='rgba(58,43,89,.35)';c.fillRect(X(l.x+l.w/2)-3,Y(l.y1),6,(PG-l.y1)*s);rr(c,X(l.x)+1,Y(u.ly[i]),l.w*s-2,s*.34,4,k>=n?'#2FA36B':'#FFCB2E','#3A2B59',2.5);T(c,`${k}/${n}人`,X(l.x+l.w/2),Y(u.ly[i])+s*.95,Math.max(12,s*.42),'#fff','center','#3A2B59')});
    L.mov.forEach(m=>{const a=pMov(m,u.t);rr(c,X(a),Y(m.y),m.w*s,s*.34,4,'#5FD3E6','#3A2B59',2.5)});
    L.box.forEach((b,i)=>{const a=X(u.bx[i]-b.w/2),y=Y(PG-b.w),w=b.w*s,[k,n]=F.pn[i];rr(c,a+1,y+1,w-2,w-1,6,'#D9964A','#5B2E12',3);c.strokeStyle='#5B2E12';c.lineWidth=3;c.beginPath();c.moveTo(a+8,y+8);c.lineTo(a+w-8,y+w-8);c.moveTo(a+w-8,y+8);c.lineTo(a+8,y+w-8);c.stroke();if(u.bx[i]<b.max-.05)T(c,`${k}/${n}人`,a+w/2,y+w/2+6,Math.max(13,s*.5),k>=n?'#fff':'#FFE9C4','center','#5B2E12')});
    L.las.forEach(l=>{const a=X(l.x+.5),on=pLas(l,u.t),ph=(u.t/l.T+l.ph)%1;rr(c,a-s*.32,Y(PG-6.6),s*.64,s*.6,4,'#3A2B59');circ(c,a,Y(PG-6.05),s*.16,on||ph>.82?'#FF5A43':'#7D6AA6');if(on){c.fillStyle='rgba(255,90,67,.35)';c.fillRect(a-s*.2,Y(PG-6),s*.4,6*s);c.fillStyle='#FF5A43';c.fillRect(a-s*.07,Y(PG-6),s*.14,6*s)}});
    L.sg.forEach((z,i)=>{if(!i)return;const a=X(z.x-1.2);c.fillStyle='#3A2B59';c.fillRect(a-2,Y(PG-1.7),4,1.7*s);c.fillStyle=i<=F.cp?'#2FA36B':'#fff';c.beginPath();c.moveTo(a+2,Y(PG-1.7));c.lineTo(a+s*.75,Y(PG-1.4));c.lineTo(a+2,Y(PG-1.1));c.fill()});
    L.sign.forEach(z=>{const t=z.who==null?z.t:off[z.who]?'':z.who===mine&&!all?'見える足場はあなただけ。案内して':`足場は${nm(g.all[z.who])}に聞け`;if(!t)return;const px=Math.max(11,s*.36);c.font=`700 ${px}px sans-serif`;const w=c.measureText(t).width+16,a=X(z.x);rr(c,a-w/2,Y(z.y)-px,w,px*1.8,5,'#fff','#3A2B59',2);T(c,t,a,Y(z.y)+px*.28,px,'#3A2B59')});
    {const a=X(L.goal);rr(c,a-2*s,Y(PG-3.1),4*s,3.1*s,[s*.6,s*.6,0,0],'rgba(255,203,46,.45)','#3A2B59',3);T(c,'ゴール',a,Y(PG-3.3),Math.max(15,s*.6),'#3A2B59','center','#fff');const n=F.pl.filter(z=>Math.abs(z[1]-L.goal)<1.9).length;if(n&&n<F.ln)T(c,`${n}/${F.ln}人`,a,Y(PG-2.2),Math.max(13,s*.45),'#fff','center','#3A2B59')}
    // 人とひも
    const pos=p=>isMe(p)&&u.p?u.p:u.o[p];if(L.mod.rope)for(let i=1;i<ids.length;i++){const a=pos(ids[i-1]),b=pos(ids[i]);if(!a||!b)continue;const d0=Math.abs(a.x-b.x),sag=Math.max(0,PP.ROPE-d0)*.22;c.strokeStyle=d0>PP.ROPE*.92?'#E23D28':'#fff';c.lineWidth=4;c.beginPath();c.moveTo(X(a.x),Y(a.y-.35));c.quadraticCurveTo(X((a.x+b.x)/2),Y((a.y+b.y)/2-.35+sag),X(b.x),Y(b.y-.35));c.stroke()}
    for(const p of [...ids.filter(p=>!isMe(p)),...ids.filter(isMe)]){const o=pos(p),z=u.o[p];if(!o||!z)continue;const f=isMe(p)&&u.p?u.p.f:z.q[3],w=PP.W*s,h=PP.H*s,a=X(o.x),b=Y(o.y);rr(c,a-w/2,b-h,w,h-1,[w*.45,w*.45,4,4],ccol(p),'#101935',2.5);circ(c,a+f*w*.2-w*.13,b-h*.62,Math.max(1.6,s*.055),'#101935');circ(c,a+f*w*.2+w*.13,b-h*.62,Math.max(1.6,s*.055),'#101935');if(isMe(p)){meMark(c,a,b-h-7,5);if(u.dead)T(c,'×',a,b-h-12,20,'#E23D28','center','#fff')}else T(c,nm(p),a,b-h-5,Math.max(10,s*.3),'#fff','center','#3A2B59')}
    if(F.ch!=null){const a=X(F.ch);if(a>-20){c.fillStyle='#14091F';c.fillRect(0,0,Math.max(0,a-14),H);c.beginPath();c.moveTo(0,0);for(let y=0;y<=H;y+=24)c.lineTo(a+Math.sin(y/26+now/220)*9,y);c.lineTo(0,H);c.fill();T(c,'● ●',Math.max(22,a-26),Y(PG-3),18,'#FF5A43')}else if(run)T(c,`闇まで${Math.max(0,Math.round((u.p?.x??fx)-F.ch))}`,10,26,14,'#fff','left','#14091F')}
    if(F.rest>0)T(c,`ステージ${F.st} クリア！`,W/2,H*.3,26,'#fff','center','#3A2B59');
    coOver(c,u,W,H,L.mod.rope?'ひもでつながっている。離れるな':'全員でゴールへ');if(g.over)return;head(`ステージ ${F.st}／${g.c.st}${L.mod.rope?'　ひも':L.mod.chase?'　追いかけっこ':''}`,`やり直し ${F.fall}回　${clock(F.t)}`)}
};
