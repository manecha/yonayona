/* ===== 帽子 =====
   表紙のキャラクターの座標で描く（顔の中心 0,-16 半径26、頭のてっぺん y=-42）。どれも自作の絵 */
const HATS=[['なし',''],
 ['シルクハット','<path d="M-20-34l-3-36q23-7 46 0l-3 36z" fill="#2A2F4A"/><path d="M-21-46q21 6 42 0l-1 10q-20 6-40 0z" fill="#D3232F" stroke-width="2.500"/><path d="M-37-35q37 12 74 0-8 10-37 10t-37-10z" fill="#2A2F4A"/>'],
 ['麦わら','<path d="M-22-34q2-27 22-27t22 27z" fill="#F2CC66"/><path d="M-22-41q22 7 44 0l1 8q-23 7-46 0z" fill="#D3232F" stroke-width="2.500"/><path d="M-40-33q40 13 80 0-6 12-40 12t-40-12z" fill="#F2CC66"/>'],
 ['ニット帽','<path d="M-27-30q0-31 27-31t27 31z" fill="#2FA36B"/><path d="M-12-57l-2 24M0-61v28M12-57l2 24" fill="none" stroke="#1B7248" stroke-width="3"/><path d="M-29-34q29-7 58 0v9q-29-7-58 0z" fill="#fff"/><circle cy="-65" r="8" fill="#fff"/>'],
 ['キャップ','<path d="M-26-29q0-30 26-30t26 30z" fill="#1D5BD8"/><path d="M4-33q26-3 38 5-10 7-38 3z" fill="#12419E"/><circle cx="-2" cy="-45" r="6" fill="#fff" stroke-width="2.500"/><circle cy="-60" r="3" fill="#12419E" stroke-width="2.500"/>'],
 ['コック帽','<path d="M-20-32v-16q-14-4-10-17t17-9q6-9 15-7t10 9q12-3 15 8t-7 16v16z" fill="#fff"/><path d="M-20-39q20 6 40 0v9q-20 6-40 0z" fill="#DDE6F2" stroke-width="3"/>'],
 ['王冠','<path d="M-24-31l-4-27 15 13 13-22 13 22 15-13-4 27q-24 7-48 0z" fill="#FFCB2E"/><circle cy="-42" r="4.500" fill="#D3232F" stroke-width="2"/><circle cx="-28" cy="-60" r="3.500" fill="#fff" stroke-width="2"/><circle cx="28" cy="-60" r="3.500" fill="#fff" stroke-width="2"/><circle cy="-69" r="3.500" fill="#fff" stroke-width="2"/>'],
 ['パーティー','<path d="M-19-34L2-78 20-34q-19 7-39 0z" fill="#FF8FBF"/><g stroke="none"><circle cx="-4" cy="-44" r="3.500" fill="#fff"/><circle cx="8" cy="-42" r="3.500" fill="#FFE05C"/><circle cx="2" cy="-57" r="3.500" fill="#5AC8FA"/></g><circle cx="2" cy="-77" r="6" fill="#FFE05C" stroke-width="3"/>'],
 ['魔女','<path d="M-20-34q8-20 12-40 14-6 24 2l-8 6q4 16 14 32z" fill="#5A2E91"/><path d="M-20-41q20 7 40 0l3 8q-23 7-46 0z" fill="#FFCB2E" stroke-width="2.500"/><path d="M-41-33q41 14 82 0-8 11-41 11t-41-11z" fill="#5A2E91"/>'],
 ['海ぞく','<path d="M-38-30q4-18 14-20 4-15 24-15t24 15q10 2 14 20-38-12-76 0z" fill="#2A2F4A"/><path d="M-9-53l18 14M9-53l-18 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cy="-49" r="5" fill="#fff" stroke="none"/>'],
 ['ベレー帽','<path d="M-29-33q-8-22 16-25 34-5 45 13 3 9-6 13-28-7-55-1z" fill="#C2307A"/><path d="M4-58l3-8" stroke-width="5" stroke-linecap="round"/>'],
 ['カウボーイ','<path d="M-20-35q-1-29 11-26 9 6 18 0 12-3 11 26z" fill="#A8703A"/><path d="M-20-42q20 7 40 0v8q-20 7-40 0z" fill="#5B3218" stroke-width="2.500"/><path d="M-42-44q6 14 42 14t42-14q-2 24-42 24t-42-24z" fill="#A8703A"/>'],
 ['ヘルメット','<path d="M-27-29q0-31 27-31t27 31z" fill="#FFCB2E"/><path d="M-6-60h12l2 30H-8z" fill="#FFE27A" stroke-width="3"/><path d="M-32-31q32-7 64 0v7q-32-6-64 0z" fill="#FFCB2E"/>'],
 ['サンタ','<path d="M-25-32q2-28 26-30 24-1 33 24-10-8-14-6l6 12z" fill="#D3232F"/><circle cx="34" cy="-36" r="7" fill="#fff" stroke-width="3"/><path d="M-29-36q29-8 58 0 4 9-1 11-28-7-56 0-5-3-1-11z" fill="#fff"/>'],
 ['ねこ耳','<path d="M-27-24l-1-30 20 13zM27-24l1-30-20 13z" fill="#3F474E"/><path d="M-23-33l-1-13 9 6zM23-33l1-13-9 6z" fill="#FF8FBF" stroke="none"/><path d="M-25-26q25-26 50 0" fill="none" stroke-width="5"/>'],
 ['うさ耳','<path d="M-16-36q-12-36-3-42 12-1 11 38zM16-36q12-36 3-42-12-1-11 38z" fill="#fff"/><path d="M-14-46q-5-22-2-25 4 3 4 26zM14-46q5-22 2-25-4 3-4 26z" fill="#FFB3CF" stroke="none"/><path d="M-25-26q25-26 50 0" fill="none" stroke-width="5"/>'],
 ['くま耳','<circle cx="-21" cy="-40" r="11" fill="#8B5A2B"/><circle cx="21" cy="-40" r="11" fill="#8B5A2B"/><circle cx="-21" cy="-40" r="5" fill="#F2C9A0" stroke="none"/><circle cx="21" cy="-40" r="5" fill="#F2C9A0" stroke="none"/><path d="M-25-26q25-26 50 0" fill="none" stroke-width="5"/>'],
 ['リボン','<path d="M0-46l-25-14q-4 14 0 27zM0-46l25-14q4 14 0 27z" fill="#FF5C8A"/><circle cy="-46" r="7" fill="#FF8FBF"/>'],
 ['花','<g fill="#fff"><circle cx="14" cy="-60" r="7"/><circle cx="24" cy="-52" r="7"/><circle cx="20" cy="-40" r="7"/><circle cx="8" cy="-40" r="7"/><circle cx="4" cy="-52" r="7"/></g><circle cx="14" cy="-49" r="7.500" fill="#FFCB2E"/>'],
 ['天使の輪','<path d="M-22-54l3 14M22-54l-3 14" stroke="#C9D4E8" stroke-width="3"/><ellipse cy="-59" rx="25" ry="8" fill="none" stroke-width="12"/><ellipse cy="-59" rx="25" ry="8" fill="none" stroke="#FFE27A" stroke-width="6"/>'],
 ['ヘッドホン','<path d="M-28-16q-2-34 28-34t28 34" fill="none" stroke-width="12"/><path d="M-28-16q-2-34 28-34t28 34" fill="none" stroke="#F4F6FF" stroke-width="5"/><rect x="-37" y="-27" width="14" height="23" rx="6" fill="#E23D28"/><rect x="23" y="-27" width="14" height="23" rx="6" fill="#E23D28"/>'],
 ['ちょんまげ','<path d="M-26-27q3-17 26-17t26 17q-7-8-14-9-12-3-24 0-7 1-14 9z" fill="#2A2F4A"/><path d="M-6-41q-4-16 4-22 14 2 14 9-2 5-9 4l1 9z" fill="#2A2F4A"/><path d="M-5-45h10" stroke="#fff" stroke-width="4"/>'],
 ['ひよこ','<ellipse cy="-52" rx="18" ry="15" fill="#FFE05C"/><circle cx="4" cy="-66" r="11" fill="#FFE05C"/><circle cx="8" cy="-68" r="2" fill="#141B45" stroke="none"/><path d="M14-66l9 3-9 4z" fill="#EF7D0D" stroke-width="2.500"/><path d="M-12-52q7 8 14 0" fill="none" stroke-width="3"/>'],
 ['おにぎり','<path d="M-2-78q5-3 10 3l15 28q4 11-7 12h-34q-11-1-7-12l15-28q3-3 8-3z" fill="#fff"/><path d="M-10-51h22v16h-22z" fill="#22332B" stroke-width="3"/>'],
 ['カエル','<path d="M-28-28q0-30 28-30t28 30q-28-9-56 0z" fill="#50B948"/><circle cx="-15" cy="-59" r="10" fill="#50B948"/><circle cx="15" cy="-59" r="10" fill="#50B948"/><g stroke="none"><circle cx="-15" cy="-60" r="5.500" fill="#fff"/><circle cx="15" cy="-60" r="5.500" fill="#fff"/><circle cx="-14" cy="-60" r="3" fill="#141B45"/><circle cx="14" cy="-60" r="3" fill="#141B45"/></g><path d="M-10-45q10 6 20 0" stroke-width="3"/>']
];
const HCROWN=6;
const hatG=h=>h>0&&HATS[h]?`<g stroke="#141B45" stroke-width="4" stroke-linejoin="round" fill="none">${HATS[h][1]}</g>`:'';
const hatOf=id=>V?.players.find(p=>p.id===id)?.hat|0;
// だれかが帽子をかぶっている部屋では、全員のアイコンの高さをそろえる
const picoP=(id,s=26,h=hatOf(id))=>pico(colOf(id),s,h,!!V?.players.some(p=>p.hat));
let myHat=null;const getHat=()=>{if(myHat==null){const h=disk('hat');myHat=h>0&&h<HATS.length?h:0}return myHat};
function setHat(pid,h){const p=R?.players.find(p=>p.id===pid);if(!p||!(h>=0&&h<HATS.length))return;p.hat=h;push()}
const hatGrid=(sel,col)=>`<div class="sw18 hats" role="group" aria-label="自分の帽子">${HATS.map(([n],i)=>`<button type="button" data-hat="${i}" class="${sel===i?'on':''}" aria-pressed="${sel===i}" aria-label="${n}">${pico(col,36,i,1)}<small>${n}</small></button>`).join('')}</div>`;
// 色と帽子をえらぶ場所（ホームと、部屋の中の両方で使う）
let lkTab='col';
const lookUI=(c,h,used={})=>`<div class="look"><div class="lkme">${pico(COLS[c][1],84,h,1)}</div><div><div class="seg lkt">${[['col','色'],['hat','帽子']].map(([k,t])=>`<button type="button" data-lk="${k}" class="${lkTab===k?'on':''}" aria-pressed="${lkTab===k}">${t}</button>`).join('')}</div><p class="sub">${COLS[c][0]}　${h?HATS[h][0]:'帽子なし'}</p></div></div>${lkTab==='hat'?hatGrid(h,COLS[c][1]):swatch(c,used)}`;
const lookArgs=()=>{if(!V)return[getCol(),getHat()];const p=V.players.find(p=>p.id===me.pid),used={};V.players.forEach(p=>{if(p.id!==me.pid&&p.col!=null)used[p.col]=p.name});return[p?.col??getCol(),p?.hat|0,used]};
const drawLook=()=>{const e=$('lookd')||$('mycol');if(e)e.innerHTML=lookUI(...lookArgs())};
function colDlg(){$('dlg').innerHTML=`<h2>自分のキャラクター</h2><div id="lookd"></div><button class="go" style="margin-top:14px" onclick="this.closest('dialog').close()">これで決まり</button>`;drawLook();$('dlg').showModal()}
/* 動くゲームの中で、帽子をかぶせる。hx,hy は顔の中心、k は大きさ */
const HSPR={};function drawHat(c,h,hx,hy,k,sq=1){if(!(h>0)||!HATS[h])return;let s=HSPR[h];if(!s){s=HSPR[h]={};const im=new Image;im.onload=()=>{const q=document.createElement('canvas');q.width=q.height=220;q.getContext('2d').drawImage(im,0,0,220,220);s.c=q};im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-44 -84 88 88" width="220" height="220">${hatG(h)}</svg>`)}
  if(!s.c)return;c.save();c.translate(hx,hy-14*k);c.scale(k,k*sq);c.drawImage(s.c,-44,-54,88,88);c.restore()}
