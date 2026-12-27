/* ===== メンバーの管理（部屋主だけ）：キックと、部屋主の交代 ===== */
const banned=(pid,name)=>(R?.ban||[]).some(b=>b.pid===pid||name!=null&&b.name===name);
const sayKick=pid=>[0,900,2600].forEach(t=>setTimeout(()=>{if(R&&banned(pid))send('p/'+pid,{t:'kick'})},t));
function kick(pid){const p=R?.players.find(x=>x.id===pid);if(!p||pid===R.host)return;R.ban=[...(R.ban||[]).filter(b=>b.pid!==pid),{pid,name:p.name}].slice(-20);sayKick(pid);
  if(R.G&&inGame(R.G,pid)&&!R.G.over){p.k=1;p.at=0;p.w=0}else R.players=R.players.filter(x=>x!==p);
  if(!seatsOf(R).includes(R.solo))R.solo=seatsOf(R)[0];toast(`${p.name}さんを部屋から外しました`);push();preCheck()}
function unban(pid){if(!R)return;R.ban=(R.ban||[]).filter(b=>b.pid!==pid);push(false)}
/* 交代：部屋の情報をまるごと相手に送り、受け取りの返事が来たら、自分は参加者としてつなぎ直す */
let giving=null,gaveId='',taken=null;
function giveHost(pid){if(!R||R.G||giving)return;R.pre=null;const id=rnd(8),{G,pre,ban,...o}=R;giving={id,pid,n:0};gaveId=id;const say=()=>send('p/'+pid,{t:'hostgive',id,from:me.pid,R:{...o,ban:ban||[]}});say();toast(`${nm(pid)}さんに部屋主をゆずっています…`);
  giving.t=setInterval(()=>{if(!giving)return;if(++giving.n>9){clearInterval(giving.t);giving=null;toast('ゆずれませんでした。相手の通信を確かめて、もう一度試してください');push()}else say()},1000)}
function gaveHost(){if(giving)clearInterval(giving.t);giving=null;const{room,name,pid}=me;for(const k in dcs){try{dcs[k].pc?.close()}catch{}delete dcs[k]}clearInterval(rtT);rtT=null;clearTimeout(botT);disk('host',null);$('dlg').open&&$('dlg').close();joinRoom(room,name,pid)}
function takeHost(m){if(R||!m.R||m.R.room!==me.room||taken?.id===m.id)return;taken={id:m.id,from:m.from,n:0};try{hostDc?.close();rtcOffer.pc?.close()}catch{}hostDc=null;outbox=[];const now=Date.now();
  R={...m.R,G:null,pre:null,host:me.pid,v:(m.R.v||0)+50};for(const p of R.players)p.at=now;R.acks=R.acks||{};R.cfg=R.cfg||{};me={...me,host:true};V=null;$('dlg').open&&$('dlg').close();hostRun();toast('あなたが部屋主になりました')}
// 前の部屋主がつなぎ直すまで、受け取ったことを知らせつづける
setInterval(()=>{if(!taken||!R)return;if(taken.done||++taken.n>60){taken=null;return}send('h',{t:'hostok',id:taken.id,pid:me.pid})},700);
function hostSeen(v,old){if(R||!old||old.host===v.host)return;try{hostDc?.close()}catch{}hostDc=null;rtcTry=0;rtcOffer(me.pid,onGuest);const p=v.players.find(p=>p.id===v.host);if(p&&p.id!==me.pid)toast(`部屋主が${p.name}さんに代わりました`)}
const memList=()=>{const l=V.players.filter(p=>p.id!==me.pid),b=R.ban||[];return`${l.length?l.map(p=>`<div class="mem">${picoP(p.id,32)}<span><b>${esc(p.name)}</b><small>${p.k?'外しました':p.on?p.w?'観戦':'参加中':'通信待ち'}</small></span>${R.G||p.k?'':`<button data-mb="give" data-p="${p.id}" ${p.on?'':'disabled'}>部屋主にする</button>`}${p.k?'':`<button data-mb="kick" data-p="${p.id}" class="red">キック</button>`}</div>`).join(''):'<p class="sub">まだほかの人がいません。</p>'}${R.G?'<p class="sub">部屋主の交代は、ゲームを選ぶ画面でできます。</p>':''}${b.length?`<h3>入れなくした人</h3>${b.map(x=>`<div class="mem"><span><b>${esc(x.name)}</b></span><button data-mb="unban" data-p="${x.pid}">また入れるようにする</button></div>`).join('')}`:''}`};
function memDraw(){const e=$('memd');if(e&&R)e.innerHTML=memList()}
function memDlg(){if(!R)return;$('dlg').innerHTML=`<h2>メンバーの管理</h2><div id="memd"></div><button class="go" style="margin-top:14px" data-mb="x">とじる</button>`;memDraw();if(!$('dlg').open)$('dlg').showModal()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-mb]');if(!t||!R)return;const k=t.dataset.mb,p=t.dataset.p;if(k==='x')return $('dlg').close();if(k==='open')return memDlg();if(k==='unban'){unban(p);return memDraw()}
  const n=esc(nm(p));$('dlg').innerHTML=k==='kick'?`<p style="font-weight:700">${n}さんを部屋から外しますか？</p><p class="sub" style="margin-top:6px">同じ名前では入れなくなります。あとから取り消せます。</p><div class="row" style="margin-top:16px"><button data-mb="open">やめる</button><button data-mb="kick2" data-p="${p}" class="red">外す</button></div>`:k==='give'?`<p style="font-weight:700">${n}さんに部屋主をゆずりますか？</p><p class="sub" style="margin-top:6px">ゲームを選ぶ、始める、設定を変えるのは、${n}さんになります。</p><div class="row" style="margin-top:16px"><button data-mb="open">やめる</button><button data-mb="give2" data-p="${p}" class="on2">ゆずる</button></div>`:$('dlg').innerHTML;
  if(k==='kick2'){kick(p);memDlg()}if(k==='give2'){$('dlg').close();giveHost(p)}});
