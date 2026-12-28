/* ===== 各ゲームの画面 ===== */
const UI={};
const set=(id,t)=>{const e=$(id);if(e&&e.textContent!==t)e.textContent=t};
const head=(s,t)=>{set('st',V?.watch&&V.watch.as!=='god'&&!V.g.over?`${nm(my())}の画面：${s}`:s);set('ti',t)};
const init1=id=>isBot(id)?id.slice(-1):esc([...nm(id)][0]||'？');
// 動く駒：作り直さずに位置だけ変える
function toks(layer,list){const L=$(layer);if(!L)return;const keep=new Set;for(const t of list){keep.add('tk-'+t.k);let e=$('tk-'+t.k);if(!e){e=document.createElementNS('http://www.w3.org/2000/svg','g');e.id='tk-'+t.k;e.setAttribute('class','tok');L.appendChild(e)}e.style.transform=`translate(${t.x}px,${t.y}px)`;e.style.pointerEvents='none';if(e._h!==t.h){e._h=t.h;e.innerHTML=t.h}}
  for(const e of [...L.children])if(!keep.has(e.id))e.remove()}
const man=(c,label,r=20)=>`<circle r="${r}" fill="${c}" stroke="#fff" stroke-width="3"/><text text-anchor="middle" y="${r*.36}" font-size="${r*1.05}" fill="#101935">${label}</text>`;
// 前と変わったときだけ1回よぶ（最初の1回はよばない）
const once=(k,v,f)=>{k='_'+k;const o=ui[k];if(o!==v){ui[k]=v;if(o!==undefined)f(v,o)}};
// 盤の上のキャラクター
const fig=(id,r,o={})=>`<svg x="${-r*1.05}" y="${-r*2.12}" width="${r*2.1}" height="${r*3.23}" viewBox="-41 -84 82 126">${pawn(0,0,.98,colOf(id),o.eye||0)}${clG(cloOf(id))}${o.hat&&o.hat!=='t'?'':hatG(hatOf(id))}${o.hat==='g'?'<path d="M-25-27q25-26 50 0z" fill="#1D3A8C" stroke="#101935" stroke-width="4" stroke-linejoin="round"/><path d="M-29-26h58" stroke="#101935" stroke-width="7" stroke-linecap="round"/><circle cy="-35" r="4.500" fill="#FFCB2E"/>':o.hat==='t'?'<path d="M-25-24h50v13c-7 8-19 7-25-1-6 8-18 9-25 1z" fill="#101935"/><circle cx="-9" cy="-16" r="4" fill="#fff"/><circle cx="9" cy="-16" r="4" fill="#fff"/>':o.hat==='e'?'<path d="M-24-26a24 22 0 0 1 48 0z" fill="#E8B04A" stroke="#101935" stroke-width="4"/><path d="M-31-25h62" stroke="#101935" stroke-width="6" stroke-linecap="round"/><circle cy="-36" r="5" fill="#fff" stroke="#101935" stroke-width="2.500"/>':''}</svg>${o.n===0?'':`<text text-anchor="middle" y="${r*1.5}" font-size="${r*.62}" fill="#fff" stroke="#101935" stroke-width="${r*.17}" paint-order="stroke" stroke-linejoin="round">${esc([...nm(id)].slice(0,5).join(''))}</text>`}`;
const DOG='<g stroke="#101935" stroke-width="3" stroke-linejoin="round"><path d="M-17-12l-7 15 10 2zM17-12l7 15-10 2z" fill="#7A4E22"/><ellipse rx="17" ry="15" fill="#C98A4B"/><ellipse cy="6" rx="9" ry="7" fill="#F6E3C8"/></g><circle cx="-6" cy="-4" r="2.500" fill="#101935"/><circle cx="6" cy="-4" r="2.500" fill="#101935"/><ellipse cy="3" rx="3.500" ry="2.600" fill="#101935"/>';
const MUM=z=>`<g stroke="#5A4B33" stroke-width="4" stroke-linejoin="round"><path d="M-26 40V6c0-20 10-32 26-32S26-14 26 6v34z" fill="#EFE3C4"/><path d="M-26 12l52 8M-26 26l52-6M-18-14l38 8M-24 0l50 4" fill="none" stroke-width="3"/></g>${z?'<path d="M-13-6q5 5 10 0M3-6q5 5 10 0" fill="none" stroke="#5A4B33" stroke-width="4" stroke-linecap="round"/><text x="30" y="-20" font-size="30" fill="#1D5BD8">z</text>':'<circle cx="-8" cy="-6" r="6" fill="#E23D28"/><circle cx="8" cy="-6" r="6" fill="#E23D28"/>'}`;
const mask=`<circle r="20" fill="#FF6B55" stroke="#fff" stroke-width="3"/><path d="M-16-6h32v7c0 5-10 6-16 0-6 6-16 5-16 0z" fill="#101935"/><circle cx="-7" cy="-1" r="2.600" fill="#fff"/><circle cx="7" cy="-1" r="2.600" fill="#fff"/>`;

/* ---------- 怪盗 ---------- */
UI.thief={
  mount(){$('board').style.setProperty('--ar',.8);$('board').innerHTML='<svg viewBox="0 0 400 500"><g id="tb"></g><g id="tl"></g><g id="tt"></g></svg>';ui={path:[],steal:true,fake:null,mode:'',key:'',rp:0}},
  xy:r=>[r%4*100+50,Math.floor(r/4)*100+50],
  draw(g,role){
    const xy=this.xy,key=g.phase+g.turn;if(ui.key!==key){ui.key=key;ui.path=[];ui.steal=true;ui.fake=null;ui.mode='';if(g.over&&!ui.tm){ui.rp=0;ui.tm=1;this.play()}}
    const solo=role==='solo',mine=!V.watch&&(solo?g.phase==='thief'||g.phase==='place':g.phase==='guards'&&!g.plan),at=solo?g.t:g.gd[my()]?.r;
    const gr=Object.values(g.gd).map(x=>x.r);let can=[],can2=[];
    if(mine&&!ui.mode){if(g.phase==='place')can=g.exits;else if(at!=null){const p=thPaths(solo?g.at:g.ag,at,solo?gr:[]),two=solo?g.c.run:g.c.gs===2;can=[at,...p.filter(x=>x.length===1).map(x=>x[0])];if(two)can2=[...new Set(p.filter(x=>x.length===2).map(x=>x[1]))].filter(r=>!can.includes(r))}}
    const last=g.log.filter(l=>l.noises).slice(-1)[0],noise=!g.over&&last?last.noises:[];
    const lt=g.log.filter(l=>l.torch&&l.turn===g.turn-(g.phase==='thief'?1:0)),lit=ui.mode==='torch'?lineRooms(g.adj,at):g.over?[]:lt.flatMap(l=>l.rooms);
    let h='<g stroke="#40539A" stroke-width="2" fill="#253577">';
    g.adj.forEach((a,i)=>{const[x,y]=xy(i);h+=`<rect x="${x-44}" y="${y-44}" width="88" height="88" rx="3"/>`});h+='</g><g fill="#4D66BF">';
    g.adj.forEach((a,i)=>a.forEach(j=>{if(j<i)return;const[x,y]=xy(i);h+=j===i+1?`<rect x="${x+42}" y="${y-13}" width="16" height="26"/>`:`<rect x="${x-13}" y="${y+42}" width="26" height="16"/>`}));h+='</g>';
    g.adj.forEach((a,i)=>{const[x,y]=xy(i);if(lit.includes(i))h+=`<rect x="${x-42}" y="${y-42}" width="84" height="84" rx="3" fill="#A07C12" fill-opacity="${ui.mode==='torch'?.75:1}"/>`;const c=can.includes(i),c2=can2.includes(i),sel=ui.path.at(-1)===i||g.plan?.at(-1)===i;
      if(c||c2||sel)h+=`<rect x="${x-41}" y="${y-41}" width="82" height="82" rx="3" fill="${sel?'#FFCB2E':'#fff'}" fill-opacity="${sel?.3:c?.13:.04}" stroke="${sel||c?'#FFCB2E':'#8FA3E6'}" stroke-width="2.500" ${c2&&!sel?'stroke-dasharray="5 6"':''}/>`;
      h+=`<text x="${x-38}" y="${y-26}" font-size="15" fill="#EEF2FF">${g.names[i]}</text>`;
      if(g.exits.includes(i))h+=`<g transform="translate(${x+22} ${y+32})"><rect x="-19" y="-11" width="38" height="20" rx="3" fill="#2FA36B"/><text text-anchor="middle" y="4.500" font-size="13" fill="#fff">出口</text>${g.c.warp==='no'?'':'<g fill="none" stroke="#C9A2FF" stroke-width="3"><circle cx="9" cy="-26" r="9"/><circle cx="9" cy="-26" r="3.500"/></g>'}</g>`;
      const t=g.tre.find(t=>t.r===i);if(t)h+=t.taken?`<path d="M${x-36} ${y+22}h24l-12 18z" fill="none" stroke="#8FA3E6" stroke-width="2" stroke-dasharray="3 3"/>`:t.big?`<g transform="translate(${x-22} ${y+18}) scale(.85)"><path d="M-20 1l10-14H10L20 1 0 21z" fill="#FF8FBF" stroke="#fff" stroke-width="2.500"/><path d="M-20 1h40M-7 1L0 20 7 1 0-12z" fill="none" stroke="#fff" stroke-width="1.500"/><text x="14" y="20" font-size="15" fill="#fff" stroke="#101935" stroke-width="4" paint-order="stroke">×2</text></g>`:`<path d="M${x-37} ${y+25}l7-9h12l7 9-13 15z" fill="#FFCB2E" stroke="#A87900" stroke-width="1.500"/>`;
      if(noise.includes(i))h+=`<circle cx="${x+20}" cy="${y+2}" r="14" fill="none" stroke="#FF6B55" stroke-width="3" class="rip"/><text x="${x+20}" y="${y+7}" text-anchor="middle" font-size="13" fill="#FF9F90">足音</text>`;
      if(ui.fake===i)h+=`<text x="${x+20}" y="${y+7}" text-anchor="middle" font-size="13" fill="#FFCB2E">にせ音</text>`;
      if(ui.mode&&ui.mode!=='torch'&&ui.mode!=='quant'||c||c2)h+=`<rect class="tap" data-a="room" data-r="${i}" x="${x-50}" y="${y-50}" width="100" height="100" fill="transparent"/>`});
    put('tb',h);
    const from=at,pt=[from,...(ui.path.length?ui.path:g.plan||[])];let l='';const segs=(q,col,ex)=>q.slice(1).map((b,k)=>{const a=q[k];if(a===b)return'';const jump=!g.adj[a].includes(b);return`<path d="M${xy(a).join(' ')}L${xy(b).join(' ')}" fill="none" stroke="${jump?'#C9A2FF':col}" stroke-width="${jump?4:5}" stroke-linecap="round" ${jump?'stroke-dasharray="3 11"':ex}/>`}).join('');if(pt.length>1&&from!=null)l=segs(pt,'#FFCB2E','stroke-dasharray="2 10"');
    // 再生
    let tpos=g.t,gpos=Object.fromEntries(Object.entries(g.gd).map(([k,v])=>[k,v.r]));
    if(g.over&&g.hist){const n=Math.min(ui.rp,g.hist.length),H=g.hist.slice(0,n);const pts=[g.hist[0].from];H.forEach(x=>pts.push(...x.t));tpos=pts.at(-1);
      l=segs(pts,'#FF6B55','opacity=".85"');
      for(const k in gpos){const q=g.hist.slice(0,n).filter(x=>x.g[k]).pop();gpos[k]=q?q.g[k].at(-1):g.hist.find(x=>x.g[k])?.g[k][0]??gpos[k]}}
    put('tl',l);
    const T=Object.entries(gpos).map(([k,r])=>{const[x,y]=xy(r),m=Object.keys(gpos).filter(z=>gpos[z]===r),i=m.indexOf(k);return{k,x:x+(m.length>1?(i-(m.length-1)/2)*(m.length>2?22:32):0),y:y+4+(m.length>2&&i%2?9:0),h:fig(k,19,{hat:'g'})}});if(g.dog!=null){const[x,y]=xy(g.dog);T.push({k:'dog',x:x+24,y:y-14,h:DOG})}
    if(tpos!=null&&(solo||g.over)){const[x,y]=xy(tpos);const on=Object.values(gpos).includes(tpos);T.push({k:'th',x:x+(on?14:0),y:y+(on?18:4),h:fig(g.solo,19,{hat:'t'})})}
    const L0=g.log.filter(l=>l.noises).at(-1);once('lg',g.log.length?g.log.at(-1).turn+'/'+g.log.length+JSON.stringify(g.log.at(-1)).length:'',()=>{const l=g.log.at(-1);if(!l)return;if(l.cam||l.torch)sfx('ding');else if(l.bark!=null){sfx('alarm');toast(`ワンワン！　番犬が${g.names[l.bark]}でほえた`)}else if(l.big!=null||l.theft!=null){sfx('coin');toast(`${g.names[l.big??l.theft]}の${l.big!=null?'大物の':''}宝が盗まれた！`)}else sfx(l.quant?'boing':l.noises.length?'tick':'card')});once('ov',!!g.over,()=>sfx(g.over?.win===(solo?'solo':'duo')||V.watch?'win':'lose'));
    const spot=!solo&&!g.over&&g.phase==='guards'&&[...(g.res||[]),...(g.cpuNear?.res||[])].find(q=>q.torch&&q.hit&&q.turn===g.turn);if(spot){const[x,y]=xy(spot.at);T.push({k:'sp',x,y:y+4,h:fig(g.solo,19,{hat:'t'})})}
    toks('tt',T);if(solo&&last?.quant&&ui.qt!==last.turn&&g.phase==='guards'){ui.qt=last.turn;toast(`量子化！　${g.names[g.t]}に飛んだ`)}
    const tl=`${Math.min(g.turn,g.max)}/${g.max}ターン　宝 ${g.loot}/${g.need}`;let p=whoHTML(g);
    const log=()=>`<ul class="log">${[...g.log].reverse().map(x=>`<li><span>${x.turn}ターン</span><span>${x.cam?`${esc(nm(x.cam))}がカメラを使った`:x.torch?`${esc(nm(x.torch))}が「${g.names[x.r]}」で懐中電灯をつけた`:x.quant?[x.theft!=null?`<b>${g.names[x.theft]}の宝が盗まれていた！</b>`:'','<b>怪盗が量子化した！</b>'].filter(Boolean).join('　'):[x.big!=null?`<b>${g.names[x.big]}の大物の宝が盗まれた！</b>`:'',x.bark!=null?`<b>番犬が${g.names[x.bark]}でほえた！</b>`:'',x.theft!=null&&x.theft!==x.big?`<b>${g.names[x.theft]}の宝が盗まれていた！</b>`:'',x.noises.length?x.noises.map(r=>`「${g.names[r]}」で足音`).join('、'):'足音なし'].filter(Boolean).join('　')}</span></li>`).join('')}</ul>`;
    if(g.over){head('怪盗の足取りを再生中',tl);p+=resultHTML(g,`<button data-a="replay">もう一度再生する</button>`)}
    else if(solo){
      if(g.phase==='place'){head('どの出口からしのびこむ？',tl);p+=`<p class="clue">緑の「出口」の部屋を押してください。警備員にはどこから入ったか見えません。</p>`+(ui.path.length?`<button class="go" data-a="ok">${g.names[ui.path[0]]}から入る</button>`:'')}
      else if(g.phase==='thief'){const end=ui.path.at(-1)??g.t,run=ui.path.length===2,tr=g.tre.find(t=>t.r===end&&!t.taken);
        const qm=ui.mode==='quant';head(qm?'量子化する？':ui.mode==='fake'?'どの部屋で、にせの足音を鳴らす？':'動く部屋を選ぶ',tl);
        const esc_=g.loot+(tr&&ui.steal?1:0)>=g.need&&g.exits.includes(end);
        p+=`<p class="clue ${run||qm?'hot':''}">${qm?'警備員のいない部屋のどれかへ、ランダムに飛ぶ。どこに出るかは分からない。このターンは盗めず、使ったことは知られる。':ui.path.length?`${g.names[end]}へ${run?`走る（「${g.names[g.t]}」の足音が知られる）`:'静かに動く'}`:'その場でじっとする（気配を出さない）'}${esc_&&!qm?'　そのまま脱出！':''}</p>${!qm&&g.dog!=null&&[...ui.path,end].includes(g.dog)?'<p class="clue hot">番犬がいる！　通ると、ほえられて部屋がバレる</p>':''}${!qm&&tr?.big&&ui.steal?'<p class="clue">大物の宝：2個分になるが、盗むとすぐにバレる</p>':''}
        <div class="row">${tr&&!qm?`<button data-a="steal" class="${ui.steal?'on2':''}">${ui.steal?'宝を盗む：する':'宝を盗む：しない'}</button>`:''}<button data-a="fake" class="${ui.fake!=null||ui.mode==='fake'?'on2':''}" ${g.fake&&!qm?'':'disabled'}>にせの足音（あと${g.fake}回）</button>${g.c.quant?`<button data-a="quant" ${g.quant?'':'disabled'}>${qm?'やめて歩く':`量子化（あと${g.quant}回）`}</button>`:''}</div><button class="go" data-a="ok">${qm?'量子化して飛ぶ':'これで決定'}</button>
        <p class="sub">${g.loot>=g.need?'宝がそろいました。出口へ！':`あと${g.need-g.loot}つ盗んで出口へ。`}${g.c.delay?'盗みがバレるのは次のターンです。':'盗むとすぐにバレます。'}</p>`}
      else{head('警備員が相談中',tl);p+=(lit.includes(g.t)?'<p class="clue hot">懐中電灯に照らされている！</p>':'')+`<p class="clue">${waitText(g)}。声をよく聞いて、裏をかきましょう。</p>`}p+=log()}
    else if(role==='duo'){
      const has=g.log.some(x=>x.noises);
      if(g.phase==='guards'&&g.c.hear)p+=`<p class="clue ${g.near?'hot':''}">${g.near?`気配あり！　${g.c.hear===2?'2部屋以内':'となりの部屋'}に怪盗がいる`:`気配なし（動いた怪盗は、${g.c.hear===2?'2部屋以内':'となり'}にはいない）`}</p>`+(g.cpuNear?`<p class="clue ${g.cpuNear.near?'hot':''}">${esc(nm(Object.keys(g.gd).find(k=>k!==my())))}：「${g.cpuNear.near?'気配があります！':'気配はありません'}」</p>`:'');
      for(const[c,by]of[...(g.res||[]).map(c=>[c,'']),...(g.cpuNear?.res||[]).map(c=>[c,'相棒の'])])if(c.turn>=g.turn-1)p+=c.torch?`<p class="clue ${c.hit?'hot':''}">${by}懐中電灯（${c.turn}ターン）：${c.hit?`${g.names[c.at]}に怪盗がいた！`:'照らした部屋に怪盗はいない'}</p>`:`<p class="clue ${c.hit?'hot':''}">${by}カメラ（${c.turn}ターン・${g.names[c.r]}）：その部屋かとなりに${c.hit?'怪盗がいた！':'怪盗はいない'}</p>`;
      if(g.phase==='guards'&&!g.plan){const tm=ui.mode==='torch',tc=g.gd[my()].torch;head(tm?'この光で照らす？':ui.mode==='cam'?'カメラで見る部屋を選ぶ':'動く部屋を選ぶ',tl);const c=g.gd[my()].cam;
        p+=tm?'<p class="clue">黄色い部屋を照らします。怪盗がいれば、あなたの画面にだけ場所が出ます。照らした部屋は怪盗にも見えます。</p><button class="go" data-a="torchgo">照らす</button><button data-a="torch">やめる</button>':`<button class="go" data-a="ok">${ui.path.length?`${g.names[ui.path.at(-1)]}へ動く`:'この部屋で見張る'}</button><div class="row">${g.c.torch?`<button data-a="torch" ${tc?'':'disabled'}>懐中電灯（あと${tc}回）</button>`:''}${g.c.cam?`<button data-a="cam" class="${ui.mode?'on2':''}" ${c?'':'disabled'}>カメラ（あと${c}回）</button>`:''}</div>`}
      else if(g.phase==='guards'){head(waitText(g),tl);p+=`<button data-a="undo">選び直す</button>`}
      else{head('怪盗が動いています',tl);p+=`<p class="clue">${has?'次の手がかりを待ちましょう。':'怪盗がどこかの出口からしのびこみます。'}</p>`}p+=log()}
    put('panel',p);
  },
  play(){clearInterval(ui.iv);ui.rp=0;const u=ui;u.iv=setInterval(()=>{if(ui!==u||!V?.g?.over){clearInterval(u.iv);return}ui.rp++;if(ui.rp>V.g.hist.length){clearInterval(u.iv);head('ゲーム終了',$('ti').textContent);return}redraw()},750)},
  tap(a,d,g){const solo=g.solo===my();
    if(a==='replay')return this.play();
    if(a==='room'){const r=+d.r;
      if(ui.mode==='fake'){ui.fake=r;ui.mode='';return redraw()}
      if(ui.mode==='cam'){ui.mode='';return act({k:'cam',r})}
      if(g.phase==='place'){ui.path=[r];return redraw()}
      const A=solo?g.at:g.ag,cur=solo?g.t:g.gd[my()].r,gr=Object.values(g.gd).map(x=>x.r);
      if(r===cur)ui.path=[];else if(ui.path.length===1&&(solo?g.c.run:g.c.gs===2)&&A[ui.path[0]].includes(r)&&!A[cur].includes(r))ui.path=[ui.path[0],r];
      else if(A[cur].includes(r))ui.path=[r];else{const p=(solo?g.c.run:g.c.gs===2)&&thPaths(A,cur,solo?gr:[]).find(p=>p.length===2&&p[1]===r);if(p)ui.path=p}
      ui.steal=true;return redraw()}
    if(a==='steal'){ui.steal=!ui.steal;return redraw()}
    if(a==='fake'){if(ui.fake!=null){ui.fake=null}else ui.mode=ui.mode==='fake'?'':'fake';return redraw()}
    if(a==='cam'){ui.mode=ui.mode?'':'cam';return redraw()}
    if(a==='torch'){ui.mode=ui.mode==='torch'?'':'torch';return redraw()}if(a==='torchgo'){ui.mode='';return act({k:'torch'})}
    if(a==='quant'){ui.mode=ui.mode==='quant'?'':'quant';ui.path=[];ui.fake=null;return redraw()}
    if(a==='undo')return act({k:'undo'});
    if(a==='ok'&&ui.mode==='quant')return act({k:'quant'});
    if(a==='ok'){if(g.phase==='place'){if(ui.path.length)act({k:'start',r:ui.path[0]})}else act({k:'move',path:ui.path,steal:ui.steal,...(ui.fake!=null?{fake:ui.fake}:{})})}
  }
};

/* ---------- 迷宮 ---------- */
const spike=(x,y,c='#FF7058')=>`<path d="M${x-32} ${y+24}l12-44 12 44zM${x-12} ${y+24}l12-48 12 48zM${x+8} ${y+24}l12-44 12 44z" fill="${c}" stroke="#4A120A" stroke-width="2" stroke-linejoin="round"/>`;
const heart=(on)=>`<svg viewBox="0 0 24 22" width="24" height="22" style="vertical-align:-3px"><path d="M12 21C-6 9 3-2 12 5c9-7 18 4 0 16z" fill="${on?'#FF7058':'none'}" stroke="${on?'#FF7058':'#AEBFB0'}" stroke-width="2"/></svg>`;
const swapI=(x,y,c='#A06BFF')=>`<g transform="translate(${x} ${y})"><circle r="31" fill="${c}" stroke="#2B1458" stroke-width="3"/><path d="M-17-8h30l-9-9M17 9h-30l9 9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const chestI=(x,y)=>`<g transform="translate(${x} ${y})" stroke="#4A2A0A" stroke-width="4" stroke-linejoin="round"><path d="M-30-4c0-22 60-22 60 0v28h-60z" fill="#B5702A"/><path d="M-30 0h60" fill="none"/><path d="M0 18C-13 8-8-4 0 2c8-6 13 6 0 16z" fill="#FF7058" stroke-width="2.500"/></g>`;
const rockI=(x,y)=>`<path d="M${x-20} ${y+14}l-6-18 14-18 22 0 16 16-6 20z" fill="#8E9AA8" stroke="#2A333D" stroke-width="4" stroke-linejoin="round"/>`;
UI.maze={
  mount(){$('board').style.setProperty('--ar',.857);$('board').innerHTML='<svg viewBox="0 0 600 700"><g id="mb"></g><g id="mt"></g><g id="mf" style="pointer-events:none"></g><g id="mh"></g></svg>';ui={set:[],sw:[],kind:'t',from:null,key:'',ev:V.g.ev?.turn||0}},
  xy:i=>[i%6*100+50,Math.floor(i/6)*100+50],
  draw(g,role){
    const xy=this.xy,solo=role==='solo',key=g.phase+g.turn;if(ui.key!==key){ui.key=key;ui.from=null;ui.mode=''}
    const G={walls:g.walls,exit:g.exit,keys:g.keys,start:g.start,duo:g.duo,ch:g.ch};
    let h='',hit='';const no=solo&&g.phase==='setup'?mzNoTrap(G):null,open=g.phase==='play';
    const traps=solo&&g.phase==='setup'&&!V.watch?ui.set:g.traps||[],sws=solo&&g.phase==='setup'&&!V.watch?ui.sw:g.sw||[],P=Object.values(g.pos);
    const bad=mzBad({...g,traps,sw:sws});
    for(let i=0;i<42;i++){const[x,y]=xy(i),w=g.walls.includes(i),blind=g.blind?.includes(i);
      h+=w?`<rect x="${x-47}" y="${y-47}" width="94" height="94" rx="6" fill="#16231F"/><path d="M${x-47} ${y-14}h94M${x-47} ${y+18}h94M${x-12} ${y-47}v33M${x+16} ${y-14}v32M${x-20} ${y+18}v29" stroke="#2C423A" stroke-width="4"/>`:`<rect x="${x-47}" y="${y-47}" width="94" height="94" rx="6" fill="${g.darkNow&&!g.over?(solo?'#8C93A8':'#3A4250'):blind&&!g.over?'#7F9385':'#DCE6CC'}"/>`;
      if(i===g.exit)h+=`<path d="M${x-28} ${y+40}v-46a28 28 0 0 1 56 0v46z" fill="${g.keys.every(k=>k.got)?'#FFCB2E':'#5B6D62'}" stroke="#16231F" stroke-width="4"/><text x="${x}" y="${y+22}" text-anchor="middle" font-size="24" fill="#16231F">出口</text>`;
      if(no&&no.has(i)&&!w&&i!==g.exit&&!g.keys.some(k=>k.r===i)&&!g.ch.some(k=>k.r===i))h+=`<path d="M${x-14} ${y-14}l28 28m0-28-28 28" stroke="#9AAA98" stroke-width="6" stroke-linecap="round"/>`}
    for(const k of g.keys){if(k.got)continue;const[x,y]=xy(k.r);h+=`<g transform="translate(${x-20} ${y})" fill="none" stroke="#B07A00" stroke-width="9"><circle r="13"/><path d="M13 0h42M44 0v14M55 0v14"/></g><g transform="translate(${x-20} ${y})" fill="none" stroke="#FFCB2E" stroke-width="5"><circle r="13"/><path d="M13 0h42M44 0v14M55 0v14"/></g>`}
    g.ch.forEach(k=>{if(!k.got)h+=chestI(...xy(k.r))});
    [...traps,...sws].forEach(t=>{const[x,y]=xy(t);if(ui.from===t||g.plan?.from===t)h+=`<rect x="${x-46}" y="${y-46}" width="92" height="92" rx="6" fill="#FFCB2E" fill-opacity=".6"/>`;h+=sws.includes(t)?swapI(x,y):spike(x,y)});
    const tapR=(i,a,vis)=>{const[x,y]=xy(i);hit+=`<rect class="tap" data-a="${a}" data-r="${i}" x="${x-46}" y="${y-46}" width="92" height="92" rx="6" fill="${vis?'#FFCB2E':'#fff'}" fill-opacity="${vis?.18:0}" ${vis?'stroke="#FFCB2E" stroke-width="7"':''}/>`};
    if(!V.watch&&solo&&g.phase==='setup')for(let i=0;i<42;i++)if(!no.has(i))tapR(i,'put',false);
    if(solo&&open&&g.c.shift){[...g.traps,...g.sw].forEach(t=>tapR(t,'pick',false));if(ui.from!=null)orth(ui.from).filter(t=>!bad.includes(t)).forEach(t=>tapR(t,'to',true));
      if(g.plan?.from!=null&&ui.from==null){const[a,b]=xy(g.plan.from),[c,d]=xy(g.plan.to);h+=`<path d="M${a} ${b}L${c} ${d}" stroke="#E23D28" stroke-width="10" stroke-dasharray="4 14" stroke-linecap="round"/><circle cx="${c}" cy="${d}" r="16" fill="none" stroke="#E23D28" stroke-width="8"/>`}}
    if(role==='duo'&&open){const p=g.pos[my()],st=ui.mode==='stone';[...(st?[]:[p]),...orth(p).filter(t=>!g.walls.includes(t))].forEach(t=>tapR(t,st?'throw':'step',true));if(g.plan?.stone!=null)h+=rockI(...xy(g.plan.stone));else if(g.plan){const[x,y]=xy(g.plan.to);h+=`<rect x="${x-46}" y="${y-46}" width="92" height="92" rx="6" fill="#6FA3FF" fill-opacity=".75"/>`}}
    put('mb',h);put('mh',hit);
    toks('mt',g.duo.map(p=>{const[x,y]=xy(g.pos[p]),m=g.duo.filter(q=>g.pos[q]===g.pos[p]),i=m.indexOf(p);return{k:p,x:x+(m.length>1?(i-(m.length-1)/2)*(m.length>2?28:44):0),y:y+(m.length>2&&i%2?14:0),h:(p===my()?'<ellipse cy="34" rx="34" ry="11" fill="#FFCB2E" stroke="#101935" stroke-width="3"/>':'')+fig(p,30,{hat:'e'})}}).concat((g.mum||[]).map((m,i)=>{const[x,y]=xy(m.r);return{k:'mm'+i,x,y,h:MUM(m.z>0)}})));once('ov',!!g.over,()=>sfx(g.over?.win===(solo?'solo':'duo')||V.watch?'win':'lose'));
    if(g.ev&&g.ev.turn>ui.ev){const E=g.ev;ui.ev=E.turn;const fx=[...(E.mum||[]).map(o=>[o.r,'#E23D28',`<g transform="translate(${xy(o.r).join(' ')})">${MUM(0)}</g>`]),...E.hits.map(o=>[o.r,'#FF7058',spike(...xy(o.r),'#fff')]),...(E.swap?[[E.swap.r,'#A06BFF',swapI(...xy(E.swap.r))]]:[]),...E.stones.map(o=>[o.r,o.hit?'#FFCB2E':'#8E9AA8',rockI(...xy(o.r))])];
      if(fx.length){put('mf','');put('mf',fx.map(([r,c,i])=>{const[x,y]=xy(r);return`<g class="fl"><circle cx="${x}" cy="${y}" r="46" fill="${c}"/>${i}</g>`}).join(''))}
      sfx(E.hits.length||E.mum?.length?'hit':E.keys.length?'coin':E.chest.length?'up':E.swap?'boing':E.stones.length?'cut':'tick');const T=ui.news=[...(E.mum||[]).map(o=>`${nm(o.p)}がミイラにだきつかれた！　体力−1`),...(E.mt!=null?['ミイラが罠にかかった！　しばらく動けない']:[]),...E.stones.map(o=>`${nm(o.p)}の石が${o.hit?'罠をこわした！':'空ぶり'}`),...E.hits.map(o=>`${nm(o.p)}が${o.trick?'動いてきた罠':'罠'}にかかった！`),...(E.swap?[`${nm(E.swap.p)}と${nm(E.swap.w)}の場所が入れ替わった！`]:[]),...E.chest.map(x=>`${nm(x)}が宝箱で体力を回復！`),...(E.keys.length?[`${E.keys.map(nm).join('と')}が鍵を手に入れた！`]:[]),...(g.darkNow?['停電だ！']:[])];if(T.length)toast(T.join('\n'))}
    const tl=`${Math.min(g.turn,g.max)}/${g.max}ターン　鍵 ${g.keys.filter(k=>k.got).length}/${g.keys.length}`;
    let p=whoHTML(g)+`<p aria-label="体力 ${g.hearts}">体力 ${[...Array(g.hmax)].map((_,i)=>heart(i<g.hearts)).join(' ')}</p>`;
    if(ui.news?.length&&!g.over)p+=`<p class="sub">前のターン：${ui.news.filter(t=>t!=='停電だ！').map(esc).join('　')||'何も起きなかった'}</p>`;
    const darkB=g.c.dark&&solo?(g.darkNow?'<p class="clue hot">停電中！　探検隊には罠が見えていません</p>':g.darkNext?'<p class="clue">次のターンに停電します</p>':'')+(g.darkNext?'':`<button data-a="dark" ${g.dark&&g.turn<g.max?'':'disabled'}>次のターンを停電にする（あと${g.dark}回）</button>`):'';
    if(g.over){head('ゲーム終了',tl);p+=resultHTML(g)}
    else if(solo){
      if(g.phase==='setup'){const nl=g.nt-ui.set.length+g.ns-ui.sw.length;head(nl?`罠をあと${nl}個置く`:'準備できました',tl);p+=`<p class="clue">マスを押して罠を置きます。もう一度押すと消えます。×の場所には置けません。</p>${g.ns?`<div class="row"><button data-a="kind" data-k="t" class="${ui.kind==='t'?'on2':''}">ふつうの罠 ${ui.set.length}/${g.nt}</button><button data-a="kind" data-k="s" class="${ui.kind==='s'?'on2':''}">入れ替わりの罠 ${ui.sw.length}/${g.ns}</button></div>${ui.kind==='s'?'<p class="sub">踏むと、仲間と場所が入れ替わります。体力はへりません。探検隊に近道として使われることも。</p>':''}`:''}<div class="row"><button data-a="auto">おまかせで置く</button><button data-a="clear">全部消す</button></div><button class="go" data-a="ready" ${nl?'disabled':''}>この配置で始める</button>`}
      else if(!g.c.shift){head('探検隊の動きを見守る',tl);p+='<p class="clue">この設定では、罠は動かせません。引っかかるのを待ちましょう。</p>'+darkB}
      else{head(g.plan?(g.wait.length?'探検隊を待っています':''):'罠を1つ動かせます',tl);p+=`<p class="clue">${ui.from!=null?'黄色いわくのマスを押すと、そこへ動かします。':g.plan?(g.plan.from!=null?'動かす罠を決めました。全員が決めるまで変えられます。':'今回は動かしません。全員が決めるまで変えられます。'):'探検隊の会話を聞いて、動かす罠を押してください。罠が先に動きます。'}</p><button data-a="skip">今回は動かさない</button>${darkB}`}}
    else if(role==='duo'){
      if(g.phase==='setup'){head('罠師が罠を仕掛けています',tl);p+=`<p class="clue">鍵を${g.keys.length}つ拾って、全員で出口へ。今のうちにルートを相談しましょう。</p>`}
      else{const os=g.duo.filter(x=>x!==my()),o=os.find(isBot)||os[0];head(ui.mode==='stone'?'石を投げるマスを選ぶ':g.plan?waitText(g):'進む場所を選ぶ',tl);p+=`${g.mum?.some(m=>m.z<1)?g.turn%2?'<p class="sub">ミイラは次のターンに1歩動く。</p>':'<p class="clue hot">このターン、ミイラが一番近い人へ1歩動く！</p>':''}${g.darkNow?'<p class="clue hot">停電！　このターンは、罠も個数も見えません。前のターンの記憶が頼りです。</p>':''}${g.count==null?'':`<p class="clue ${g.count?'hot':''}">あなたの周り8マスに罠が${g.count}個</p>`}<p>${g.darkNow?'':isBot(o)?`${esc(nm(o))}が、あなたの周りの罠も教えてくれています。`:`明るい所は${os.map(x=>esc(nm(x))).join('・')}さんの周りです。見えている罠を声で教えてあげてください。`}</p>${g.c.stone?`<button data-a="stone" class="${ui.mode==='stone'?'on2':''}" ${g.stone[my()]?'':'disabled'}>${ui.mode==='stone'?'やめて歩く':`石を投げて罠をこわす（あと${g.stone[my()]}回）`}</button>`:''}${ui.mode==='stone'?'<p class="sub">このターンは動かず、となりのマスに投げます。罠が先に動くので、読み合いです。</p>':g.plan?'<p class="sub">全員が決めるまで変えられます。</p>':''}`}}
    put('panel',p);
  },
  tap(a,d,g){const r=+d.r;
    if(a==='kind'){ui.kind=d.k;return redraw()}
    if(a==='put'){if(ui.set.includes(r))ui.set=ui.set.filter(x=>x!==r);else if(ui.sw.includes(r))ui.sw=ui.sw.filter(x=>x!==r);else if(ui.kind==='t'&&ui.set.length<g.nt)ui.set=[...ui.set,r];else if(ui.kind==='s'&&ui.sw.length<g.ns)ui.sw=[...ui.sw,r];
      if(ui.kind==='t'&&ui.set.length===g.nt&&ui.sw.length<g.ns)ui.kind='s';else if(ui.kind==='s'&&ui.sw.length===g.ns&&ui.set.length<g.nt)ui.kind='t';return redraw()}
    if(a==='auto'){const no=mzNoTrap(g),q=shuf([...Array(42).keys()].filter(i=>!no.has(i)));ui.set=q.slice(0,g.nt);ui.sw=q.slice(g.nt,g.nt+g.ns);return redraw()}
    if(a==='clear'){ui.set=[];ui.sw=[];ui.kind='t';return redraw()}
    if(a==='ready')return act({k:'setup',traps:ui.set,sw:ui.sw});
    if(a==='dark')return act({k:'dark'});
    if(a==='stone'){ui.mode=ui.mode==='stone'?'':'stone';return redraw()}
    if(a==='throw'){ui.mode='';return act({k:'stone',to:r})}
    if(a==='pick'){ui.from=ui.from===r?null:r;return redraw()}
    if(a==='to'){const f=ui.from;ui.from=null;return act({k:'shift',from:f,to:r})}
    if(a==='skip'){ui.from=null;return act({k:'skip'})}
    if(a==='step')return act({k:'step',to:r})}
};

/* ---------- ブロック ---------- */
const ICEC='#7FD3F2',BC=['','#1D5BD8','#12907B','#7B45C9','#C2407F','#55750F','','','','#8794B4'];
const pieceSVG=(i,c)=>{const p=PC[i],n=Math.max(p.h,p.l,3);return`<svg viewBox="0 0 ${n*20} ${n*20}" aria-hidden="true"><g transform="translate(${(n-p.l)*10} ${(n-p.h)*10})">${p.c.map(([y,x])=>`<rect x="${x*20+1}" y="${y*20+1}" width="18" height="18" rx="3" fill="${c}"/>`).join('')}</g></svg>`};
UI.block={
  mount(){$('board').style.setProperty('--ar',1);$('board').innerHTML='<svg viewBox="-36 -36 836 836" style="touch-action:none" id="bs"><g id="bb"></g><g id="bg"></g><g id="bf"></g></svg>';ui={g:null,sel:null,key:'',ev:V.g.ev?.id,bm:0,tm:0};
    const s=$('bs');let down=false;const at=e=>{const g=V?.g;if(V?.watch||!g||g.g!=='block'||g.phase!=='put'||g.who!==my()||g.over)return;const b=s.getBoundingClientRect(),k=836/b.width,x=(e.clientX-b.left)*k-36,y=(e.clientY-b.top)*k-36-(e.pointerType==='touch'?90:0),bm=ui.bm,p=bm?{h:3,l:3}:PC[g.cur];
        const r=Math.max(0,Math.min(8-p.h,Math.round(y/100-p.h/2))),c=Math.max(0,Math.min(8-p.l,Math.round(x/100-p.l/2)));if(ui.g?.[0]!==r||ui.g?.[1]!==c){ui.g=[r,c];redraw();clearTimeout(ui.pt);ui.pt=setTimeout(()=>{if(ui.g)act({k:'pv',r,c,b:bm})},120)}};
    s.onpointerdown=e=>{down=true;try{s.setPointerCapture(e.pointerId)}catch{}at(e)};s.onpointermove=e=>{if(down||e.pointerType==='mouse')at(e)};s.onpointerup=e=>{const w=down;down=false;if(w&&!V.watch&&e.pointerType==='mouse'&&ui.g&&(ui.bm||canPut(V.g.B,V.g.cur,...ui.g)))this.tap(ui.bm?'boom':'put',{},V.g)};s.onpointercancel=()=>down=false},
  draw(g,role){
    const key=g.phase+g.turn+g.cur;if(ui.key!==key){ui.key=key;ui.g=null;ui.sel=null;ui.bm=0;ui.tm=0;ui.ic=0;clearTimeout(ui.pt)}
    const solo=role==='solo',mine=!V.watch&&role==='duo'&&g.who===my()&&g.phase==='put',ci=1+g.duo.indexOf(g.who);
    const tmAt=i=>{const t=g.tm.filter(t=>t.cells.includes(i)&&g.B[i]);return t.length?Math.min(...t.map(t=>t.n)):0};
    let h='<rect x="-6" y="-6" width="812" height="812" rx="10" fill="#B9C7E2"/>';
    for(let i=0;i<64;i++){const x=i%8*100,y=(i>>3)*100;h+=`<rect x="${x+3}" y="${y+3}" width="94" height="94" rx="9" fill="${tmAt(i)?'#F07B1A':g.B[i]===20?ICEC:g.B[i]?BC[g.B[i]]:'#F6F9FF'}"/>`;if(g.B[i]===20)h+=`<path d="M${x+20} ${y+70}l50-50M${x+45} ${y+80}l35-35M${x+18} ${y+42}l22-22" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".85"/>`;if(tmAt(i))h+=`<text x="${x+50}" y="${y+68}" text-anchor="middle" font-size="52" fill="#fff">${tmAt(i)}</text>`;else if(g.B[i])h+=`<rect x="${x+14}" y="${y+12}" width="72" height="12" rx="6" fill="#fff" opacity=".28"/>`}
    for(let i=0;i<8;i++)h+=`<text x="${i*100+50}" y="-13" text-anchor="middle" font-size="24" fill="#53607F">${'ABCDEFGH'[i]}</text><text x="-22" y="${i*100+59}" text-anchor="middle" font-size="24" fill="#53607F">${i+1}</text>`;
    put('bb',h);
    const pv=mine?ui.g:g.pv,bm=mine?ui.bm:g.pv?.[2];let gh='';const ok=pv&&g.cur!=null&&!bm&&canPut(g.B,g.cur,pv[0],pv[1]);
    if(pv&&bm&&!g.over)gh=`<rect x="${pv[1]*100+4}" y="${pv[0]*100+4}" width="292" height="292" rx="12" fill="#E23D28" fill-opacity=".35" stroke="#E23D28" stroke-width="8" stroke-dasharray="22 14"/>`;
    else if(pv&&g.cur!=null&&!g.over){gh=PC[g.cur].c.map(([y,x])=>`<rect x="${(pv[1]+x)*100+5}" y="${(pv[0]+y)*100+5}" width="90" height="90" rx="9" fill="${ok?BC[ci]:'#E23D28'}" fill-opacity=".5" stroke="${ok?BC[ci]:'#E23D28'}" stroke-width="6"/>`).join('');
      if(ok){const o=putB(g.B,g.cur,pv[0],pv[1]);gh+=o.rows.map(r=>`<rect x="0" y="${r*100}" width="800" height="100" rx="9" fill="none" stroke="#FFCB2E" stroke-width="10"/>`).join('')+o.cols.map(c=>`<rect x="${c*100}" y="0" width="100" height="800" rx="9" fill="none" stroke="#FFCB2E" stroke-width="10"/>`).join('')}}
    put('bg',gh);
    if(g.ev&&g.ev.id!==ui.ev){const E=g.ev;ui.ev=E.id;const box=(k,c)=>`<rect class="fl" x="${(k&7)*100}" y="${(k>>3)*100}" width="100" height="100" rx="9" fill="${c}"/>`;
      if(E.spin){const b=$('bb');b.classList.remove('spin');void b.getBoundingClientRect();b.classList.add('spin')}
      if(E.bomb||E.boom?.length||E.n){put('bf','');put('bf',(E.bomb||[]).map(k=>box(k,'#E23D28')).join('')+(E.boom||[]).map(k=>box(k,'#F07B1A')).join('')+g.ev.rows.map(r=>`<rect class="fl" x="0" y="${r*100}" width="800" height="100" rx="9" fill="#FFCB2E"/>`).join('')+g.ev.cols.map(c=>`<rect class="fl" x="${c*100}" y="0" width="100" height="800" rx="9" fill="#FFCB2E"/>`).join(''))}
      sfx(E.bomb||E.boom?.length?'pop':E.n?E.cb||E.n>1?'clear':'ok':E.spin?'boing':E.pass?'other':'block');const T=[E.spin&&'盤面がまわった！',E.bomb&&'爆弾で吹き飛ばした！',E.n&&`${E.n}列消えた！`,E.cb&&`${E.cb}れんぞく！　おまけで＋1列`,E.got&&'同時消しで爆弾をゲット！',E.def&&'時限ブロックを解除！',E.boom?.length&&'時限ブロックが爆発！　がれきが落ちてきた',E.pass&&`${nm(E.pass)}が「いらない」と断った`].filter(Boolean);if(T.length)toast(T.join('\n'))}
    const tl=`${g.turn}手目　消した列 ${g.lines}/${g.goal}`;once('ov',!!g.over,()=>sfx(g.over?.win===(solo?'solo':'duo')||V.watch?'win':'lose'));once('gv',g.phase+g.turn,()=>g.phase==='put'&&sfx('card'));let p=whoHTML(g);
    let passes_='';const passes=`<p class="sub">${g.duo.map(x=>`${esc(nm(x))}：いらない${g.pass[x]}・回転${g.turnp[x]}`).join('　')}　職人の爆弾${g.bombs}個${g.combo&&g.c.cmb?`<br><b>${g.combo}れんぞく中！　次も消せばおまけ＋1列</b>`:''}${g.tm.length?`<br><b>時限ブロック：あと${Math.min(...g.tm.map(t=>t.n))}手で爆発</b>`:''}</p>`;
    if(g.over){head('ゲーム終了',tl);p+=(g.cur!=null&&g.over.win==='solo'?`<div class="row"><div style="width:84px">${pieceSVG(g.cur,'#E23D28')}</div><p>とどめのブロック</p></div>`:'')+resultHTML(g)}
    else if(solo){
      if(g.phase==='give'){head(`${nm(g.who)}に渡すブロックを選ぶ`,tl);p+=`<div class="hand">${g.hand.map((k,i)=>{const n=spots(g.B,k).length;return`<button data-a="sel" data-i="${i}" class="${ui.sel===i?'on':''}">${pieceSVG(k,'#E23D28')}置ける所 ${n}</button>`}).join('')}</div><button class="go" data-a="give" ${ui.sel==null?'disabled':''}>${ui.tm?'時限つきで渡す':ui.ic?'こおらせて渡す':'これを渡す'}</button><div class="row">${g.c.timer?`<button data-a="tm" class="${ui.tm?'on2':''}" ${g.timer?'':'disabled'}>時限をつける（あと${g.timer}回）</button>`:''}${g.c.ice?`<button data-a="ic" class="${ui.ic?'on2':''}" ${g.ice?'':'disabled'}>こおらせる（あと${g.ice}回）</button>`:''}${g.c.spin?`<button data-a="spin" ${g.spin?'':'disabled'}>盤面を右へまわす（あと${g.spin}回）</button>`:''}</div>${ui.tm?`<p class="sub">置いてから${g.c.fuse}手以内に1マスも消されないと爆発し、がれきが6個落ちます。</p>`:''}${ui.ic?'<p class="sub">氷のマスは、列をそろえても1回目はとけるだけ。2回目でやっと消えます。</p>':''}`}
      else{head(waitText(g),tl);p+=`<p class="clue">次の作戦を聞いておきましょう。何が欲しいか、しゃべっているかもしれません。</p><div class="hand">${g.hand.map(k=>`<button disabled>${pieceSVG(k,'#E23D28')}</button>`).join('')}</div>`}p+=passes}
    else{
      if(g.c.open)passes_=`<p class="sub">いじわる役の手持ち</p><div class="hand">${g.hand.map(k=>`<button disabled>${pieceSVG(k,'#E23D28')}</button>`).join('')}</div>`;
      if(g.phase==='give'){head('いじわる役が選んでいます',tl);p+=`<p class="clue">次に置くのは${g.who===my()?'あなた':esc(nm(g.who))+'さん'}です。</p>`}
      else{head(mine?'あなたが置く番':waitText(g),tl);const no=!spots(g.B,g.cur).length;if(g.curI)p+='<p class="clue hot">氷ブロック！　列をそろえても、1回目はとけるだけで残る</p>';if(g.curT)p+=`<p class="clue hot">時限つき！　置いてから${g.c.fuse}手以内に、1マスでも消さないと爆発する</p>`;p+=`<div class="row" style="flex-wrap:nowrap"><div style="width:96px;flex:none">${pieceSVG(g.cur,BC[ci])}</div><p>${mine?(ui.bm?'<b>3×3マスを消す場所を選んでください。</b>':no?'<b>このままでは置けません。回す・爆弾・「いらない」で切り抜けてください。</b>':matchMedia('(pointer:coarse)').matches?'盤を指でなぞって、置く場所を決めてください。':'置きたい場所をクリックしてください。'):`${esc(nm(g.who))}さんがどこに置くか考えています。一緒に相談しましょう。`}</p></div>`;
        if(mine){const tl_=g.turnp[my()];p+=ui.bm?`<button class="go" data-a="boom" ${pv?'':'disabled'}>ここを爆破する</button><button data-a="bm">やめる</button>`:`<button class="go" data-a="put" ${ok?'':'disabled'}>${pv&&!ok?'ここには置けません':'ここに置く'}</button><div class="row">${g.c.turn?`<button data-a="turn" class="${g.rotOn?'on2':''}" ${tl_||g.rotOn?'':'disabled'}>${g.rotOn?'もう一度まわす':`まわす（あと${tl_}回）`}</button>`:''}${g.bombs||g.c.bomb||g.c.dbl?`<button data-a="bm" ${g.bombs?'':'disabled'}>爆弾（${g.bombs}個）</button>`:''}<button data-a="pass" ${g.pass[my()]?'':'disabled'}>いらない（あと${g.pass[my()]}回）</button></div>${g.rotOn?'<p class="sub">このブロックは、置くまで何度でも回せます。</p>':''}`}}
      p+=passes_+passes}
    put('panel',p);
  },
  tap(a,d,g){if(a==='sel'){ui.sel=+d.i;return redraw()}if(a==='give'&&ui.sel!=null){const i=ui.sel;const t=ui.tm;ui.sel=null;const f=ui.ic;ui.tm=ui.ic=0;return act({k:'give',i,t,f})}
    if(a==='ic'){ui.ic=ui.ic?0:1;ui.tm=0;return redraw()}
    if(a==='tm'){ui.tm=ui.tm?0:1;ui.ic=0;return redraw()}if(a==='spin')return act({k:'spin'});if(a==='turn'){clearTimeout(ui.pt);return act({k:'turn'})}if(a==='bm'){ui.bm=ui.bm?0:1;ui.g=null;return redraw()}if(a==='boom'&&ui.g){clearTimeout(ui.pt);const q=ui.g;ui.bm=0;ui.g=null;return act({k:'bomb',r:q[0],c:q[1]})}
    if(a==='put'&&ui.g){clearTimeout(ui.pt);return act({k:'put',r:ui.g[0],c:ui.g[1]})}if(a==='pass')return act({k:'pass'})}
};

/* ---------- 鬼ごっこ ---------- */
let F=null; // 最新の状態
function onFrame(m){if(!V?.g||m.gid!==V.gid)return;if(GAMES[V.g.g].coop||GAMES[V.g.g].rtq)return coFrame(m);if(V.g.g!=='tag')return;if(F&&F.gid===m.gid&&m.n<F.n&&F.n-m.n<5000)return;const now=performance.now();
  const f=m.f;F={gid:m.gid,n:m.n,at:now,...f};const u=ui;if(!u.o)return;
  const seen=new Set;for(const[id,x,y,cage,res,st]of f.pl){seen.add(id);const o=u.o[id]||(u.o[id]={x,y});if(Math.hypot(o.x-x,o.y-y)>3){o.x=x;o.y=y}Object.assign(o,{tx:x,ty:y,cage,res,st,vis:1,at:now})}
  for(const id in u.o)if(!seen.has(id))u.o[id].vis=0;
  if(!f.me)u.st={cage:0,res:0,stun:0,cd:0,flash:0,inv:0};else{const[x,y,cage,res,stun,cd,flash,inv]=f.me;if(cage||stun>0||!u.p||f.c>0||Math.hypot(u.p.x-x,u.p.y-y)>4){u.p={x,y}}Object.assign(u.st,{cage,res,stun,cd,flash,inv});if(V.watch)u.w={x,y}}
  for(const e of f.ev)if(!u.seen.has(e.id)){u.seen.add(e.id);u.fx.push({...e,t0:now});sfx({caught:'hit',rescue:'up',done:'clear',howl:'alarm',flash:'pop',noise:'tick',item:'ok'}[e.k]);if(e.k==='item'&&e.p===my())toast({run:'ダッシュぐつ！　足が速くなった',hide:'すがた消し！　鬼から見えない',lamp:'明るいランプ！　遠くまで見える'}[e.it]);if({done:1,caught:1,item:1,rescue:1}[e.k]&&e.x!=null)burst(u,e.x,e.y,e.k==='caught'?'#FF5A43':CONF,14,{v:4,r:.11});if(e.k==='caught')toast(e.p===my()?'捕まった！　仲間の助けを待とう':`${nm(e.p)}が捕まった！`);if(e.k==='rescue')toast(`${nm(e.p)}が助け出された！`);if(e.k==='done')toast('装置が1つ動いた！');if(e.k==='howl'&&V.g.solo===my())toast(e.hit.length?'近くに気配がある！':'近くには誰もいない');if(e.k==='flash')toast(e.hit?'閃光！　鬼の動きが止まった':'閃光は当たらなかった')}}
UI.tag={
  mount(){$('board').innerHTML='<div class="arena"><canvas id="cv"></canvas><button class="skill" id="sk"></button></div>';
    const g=V.g,solo=g.solo===my(),m=[...g.m].map(Number),p0=g.P[my()]||{x:11,y:11};
    ui={m,p:{x:p0.x,y:p0.y},o:{},st:{cage:0,res:0,stun:0,cd:6,flash:1,inv:0},fx:[],seen:new Set,key:new Set,joy:null,last:performance.now(),snd:0,tile:0};
    if(F?.gid!==V.gid)F=null;const u=ui,cv=$('cv');
    cv.onpointerdown=e=>{e.preventDefault();u.joy={id:e.pointerId,x0:e.offsetX,y0:e.offsetY,x:e.offsetX,y:e.offsetY};try{cv.setPointerCapture(e.pointerId)}catch{}};
    cv.onpointermove=e=>{const j=u.joy;if(j&&j.id===e.pointerId){j.x=e.offsetX;j.y=e.offsetY;const dx=j.x-j.x0,dy=j.y-j.y0,L=Math.hypot(dx,dy);if(L>56){j.x0=j.x-dx/L*56;j.y0=j.y-dy/L*56}}};
    cv.onpointerup=cv.onpointercancel=e=>{if(u.joy?.id===e.pointerId)u.joy=null};
    $('sk').onpointerdown=e=>{e.preventDefault();this.skill()};
    const loop=()=>{if(ui!==u||!V?.g)return;try{this.frame(u)}catch(e){console.error(e)}requestAnimationFrame(loop)};requestAnimationFrame(loop)},
  skill(){const g=V.g;if(V.watch||g.over||!F||F.c>0)return;const solo=g.solo===my();if(solo?ui.st.cd<=0:ui.st.flash&&!ui.st.cage){act({k:solo?'howl':'flash'});if(solo)ui.st.cd=1}},
  draw(g,role){once('ov',!!g.over,()=>sfx(g.over?.win===(role==='solo'?'solo':'duo')||V.watch?'win':'lose'));
    if(g.over){head('ゲーム終了','');put('panel',whoHTML(g)+resultHTML(g));$('sk').classList.add('hide');$('app').querySelector('.play').classList.remove('tag');return}
    head(role==='solo'?'全員捕まえろ':`装置を${g.mach.length}つ動かせ`,'');put('panel',whoHTML(g))},
  paint(u,s){const N=TG.N,mk=(fl,fl2,wa,top)=>{const c=document.createElement('canvas');c.width=c.height=N*s;const x=c.getContext('2d');for(let i=0;i<N*N;i++){const a=i%N,b=Math.floor(i/N);x.fillStyle=u.m[i]?wa:(a+b)%2?fl:fl2;x.fillRect(a*s,b*s,s,s);if(u.m[i]&&!u.m[i+N]){x.fillStyle=top;x.fillRect(a*s,b*s+s*.72,s,s*.28)}}return c};
    u.dim=mk('#120D22','#130E24','#221A3E','#1A1430');u.lit=mk('#5D4A94','#665299','#A88BE8','#7A5FC0');u.tile=s},
  frame(u){
    const g=V.g,cv=$('cv');if(!cv)return;const now=performance.now(),dt=Math.min(.05,(now-u.last)/1000);u.last=now;const solo=g.solo===my(),run=!g.over&&F&&F.c<=0,god=V.watch?.as==='god',full=g.over||god;
    // 移動
    let vx=0,vy=0;const k=u.key;if(k.has('l'))vx--;if(k.has('r'))vx++;if(k.has('u'))vy--;if(k.has('d'))vy++;
    if(u.joy){const dx=u.joy.x-u.joy.x0,dy=u.joy.y-u.joy.y0;if(Math.hypot(dx,dy)>9){vx=dx;vy=dy}}
    const L=Math.hypot(vx,vy);if(u.w){const q=1-Math.exp(-dt*14);u.p.x+=(u.w.x-u.p.x)*q;u.p.y+=(u.w.y-u.p.y)*q}
    if(run&&!V.watch&&L&&!u.st.cage&&!(u.st.stun>0)){const v=solo?g.oni:TG.RUN*(F.bk?.[0]==='run'?1.35:1);tgMove(u.m,u.p,vx/L*v,vy/L*v,dt)}
    if(run&&!V.watch){const direct=R||dcOpen(hostDc),gap=direct?45:120;if(now-u.snd>gap){u.snd=now;if(R)GAMES.tag.act(R.G,my(),{k:'pos',x:u.p.x,y:u.p.y});else{const m={t:'rp',pid:me.pid,x:+u.p.x.toFixed(2),y:+u.p.y.toFixed(2)};if(!dcSend(hostDc,m))send('h',m)}}}
    // 描画
    const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    const c=cv.getContext('2d');const s=full?Math.floor(Math.min(cv.width,cv.height)/TG.N):Math.round(Math.max(Math.min(cv.width/10.5,cv.height/10.5),20));if(u.tile!==s)this.paint(u,s);
    const px=full?TG.N/2:u.p.x,py=full?TG.N/2:u.p.y,ox=cv.width/2-px*s,oy=cv.height/2-py*s;c.setTransform(1,0,0,1,0,0);c.fillStyle='#07050f';c.fillRect(0,0,cv.width,cv.height);c.translate(ox,oy);
    const rad=solo?g.c.seeO:g.c.seeR*(F?.bk?.[0]==='lamp'?1.7:1);
    if(full)c.drawImage(u.lit,0,0);else{c.drawImage(u.dim,0,0);
      c.save();c.beginPath();for(let i=0;i<=200;i++){const a=i/200*Math.PI*2,cx=Math.cos(a),cy=Math.sin(a);let d=0;while(d<rad&&!wallAt(u.m,u.p.x+cx*d,u.p.y+cy*d))d+=.08;if(d<rad){d-=.08;while(!wallAt(u.m,u.p.x+cx*d,u.p.y+cy*d))d+=.008}d=Math.min(rad,d+.4);c.lineTo((u.p.x+cx*d)*s,(u.p.y+cy*d)*s)}c.clip();c.drawImage(u.lit,0,0);
      const gr=c.createRadialGradient(u.p.x*s,u.p.y*s,s*rad*.35,u.p.x*s,u.p.y*s,s*rad);gr.addColorStop(0,'rgba(13,10,24,0)');gr.addColorStop(1,'rgba(13,10,24,.92)');c.fillStyle=gr;c.fillRect((u.p.x-rad-1)*s,(u.p.y-rad-1)*s,(rad+1)*2*s,(rad+1)*2*s);c.restore()}
    // 足あと（鬼だけ）とアイテム
    for(const[x,y,a,o]of F?.ft||[]){c.save();c.translate(x*s,y*s);c.rotate(a);c.globalAlpha=Math.max(.12,.75*(1-o/5));c.fillStyle='#FF9F90';for(const e of[-1,1]){c.beginPath();c.ellipse(e*s*.09,e*s*.12,s*.12,s*.065,0,0,7);c.fill()}c.restore()}
    for(const[x,y,k]of F?.it||[]){const X=x*s,Y=y*s+Math.sin(now/260)*s*.06;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(X,Y,s*.46,0,7);c.fill();c.lineWidth=s*.05;c.strokeStyle='#101935';if(k==='run'){c.fillStyle='#FF7A3D';c.beginPath();c.moveTo(X-s*.22,Y-s*.22);c.lineTo(X+s*.02,Y-s*.22);c.lineTo(X+s*.05,Y);c.quadraticCurveTo(X+s*.32,Y,X+s*.3,Y+s*.2);c.lineTo(X-s*.22,Y+s*.2);c.closePath();c.fill();c.stroke()}else if(k==='hide'){c.fillStyle='#B98BFF';c.beginPath();c.moveTo(X,Y-s*.28);c.quadraticCurveTo(X+s*.3,Y,X+s*.24,Y+s*.26);c.lineTo(X+s*.08,Y+s*.14);c.lineTo(X,Y+s*.26);c.lineTo(X-s*.08,Y+s*.14);c.lineTo(X-s*.24,Y+s*.26);c.quadraticCurveTo(X-s*.3,Y,X,Y-s*.28);c.fill();c.stroke()}else{c.fillStyle='#FFE27A';c.beginPath();c.arc(X,Y-s*.04,s*.2,0,7);c.fill();c.stroke();c.fillStyle='#8797A7';c.fillRect(X-s*.1,Y+s*.14,s*.2,s*.12)}}
    // 装置
    const mp=F?.mp||g.mach.map(k=>k.p);g.mach.forEach((k,i)=>{const X=k.x*s,Y=k.y*s,p=mp[i];c.fillStyle=p>=1?'#3BE08F':'#FFCB2E';c.beginPath();c.roundRect(X-s*.32,Y-s*.32,s*.64,s*.64,s*.12);c.fill();c.fillStyle='#101935';c.beginPath();c.moveTo(X+s*.06,Y-s*.24);c.lineTo(X-s*.16,Y+s*.05);c.lineTo(X,Y+s*.05);c.lineTo(X-s*.06,Y+s*.24);c.lineTo(X+s*.16,Y-s*.05);c.lineTo(X,Y-s*.05);c.fill();
      if(p>0&&p<1&&(!solo||full)){c.strokeStyle='#fff';c.lineWidth=s*.12;c.beginPath();c.arc(X,Y,s*.62,-Math.PI/2,-Math.PI/2+p*Math.PI*2);c.stroke()}});
    // 人
    const body=(x,y,oni,label,o,col,hat,clo)=>{const X=x*s,Y=y*s,r=s*.36;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(X,Y+r*1.05,r*1.05,r*.35,0,0,7);c.fill();o.wk=(o.wk||0)+Math.hypot(x-(o.px??x),y-(o.py??y))*7;o.px=x;o.py=y;c.globalAlpha=o.hid?.45:o.inv>0&&Math.floor(now/120)%2?.4:1;c.fillStyle=oni?'#FF5A43':col;if(oni){c.beginPath();c.moveTo(X-r*.9,Y-r*.4);c.lineTo(X-r*.75,Y-r*1.6);c.lineTo(X-r*.1,Y-r*.8);c.moveTo(X+r*.9,Y-r*.4);c.lineTo(X+r*.75,Y-r*1.6);c.lineTo(X+r*.1,Y-r*.8);c.fill()}
      const bob=Math.abs(Math.sin(o.wk))*r*.16,B=Y-bob;c.lineWidth=s*.05;c.strokeStyle=oni?'#101935':'#fff';for(const e of[-1,1]){c.beginPath();c.ellipse(X+e*r*.42,Y+r*.98-Math.max(0,Math.sin(o.wk+(e>0?0:3.14)))*r*.25,r*.3,r*.2,0,0,7);c.fill()}c.beginPath();c.moveTo(X-r*.95,B+r*.95);c.quadraticCurveTo(X-r*.95,B+r*.1,X-r*.4,B);c.lineTo(X+r*.4,B);c.quadraticCurveTo(X+r*.95,B+r*.1,X+r*.95,B+r*.95);c.closePath();c.fill();if(!oni&&clo){c.save();c.clip();drawClo(c,clo,X,B-r*.42,r*.72/26,34);c.restore()}c.stroke();c.beginPath();c.arc(X,B-r*.35,r*.72,0,7);c.fill();c.stroke();c.fillStyle=oni?'#101935':eyeC(col);for(const e of[-1,1]){c.beginPath();c.arc(X+e*r*.27,B-r*.42,r*.13,0,7);c.fill()}if(!oni)drawHat(c,hat,X,B-r*.35,r*.72/26);
      if(o.st||o.stun>0){c.fillStyle='#fff';c.font=`700 ${s*.4}px sans-serif`;c.textAlign='center';c.fillText('×_×',X,Y-r*1.7)}
      if(o.cage){c.strokeStyle='#fff';c.lineWidth=s*.07;c.strokeRect(X-s*.48,Y-s*.48,s*.96,s*.96);for(const e of[-.24,0,.24]){c.beginPath();c.moveTo(X+e*s,Y-s*.48);c.lineTo(X+e*s,Y+s*.48);c.stroke()}if(o.res>0){c.strokeStyle='#3BE08F';c.lineWidth=s*.13;c.beginPath();c.arc(X,Y,s*.8,-Math.PI/2,-Math.PI/2+o.res*Math.PI*2);c.stroke()}}
      if(label){c.fillStyle='#fff';c.font=`700 ${Math.max(11*dpr,s*.32)}px sans-serif`;c.textAlign='center';c.fillText(label,X,Y+s*.92)}c.globalAlpha=1};
    if(g.over)for(const id in g.P)body(g.P[id].x,g.P[id].y,id===g.solo,nm(id),g.P[id],colOf(id),hatOf(id),cloOf(id));
    else{for(const id in u.o){const o=u.o[id];if(!o.vis||now-o.at>900)continue;const q=1-Math.exp(-dt*16);o.x+=(o.tx-o.x)*q;o.y+=(o.ty-o.y)*q;body(o.x,o.y,id===g.solo,nm(id),o,colOf(id),hatOf(id),cloOf(id))}if(!god){u.st.hid=F?.bk?.[0]==='hide';body(u.p.x,u.p.y,solo,null,u.st,colOf(my()),hatOf(my()),cloOf(my()))}}drawPt(c,u,dt,x=>x*s,y=>y*s,s);
    // 音や光
    const arrow=(x,y,col,t)=>{const dx=x*s+ox-cv.width/2,dy=y*s+oy-cv.height/2,mx=cv.width/2-24*dpr,my=cv.height/2-34*dpr;if(Math.abs(dx)<mx&&Math.abs(dy)<my)return;const q=Math.min(mx/Math.abs(dx||1),my/Math.abs(dy||1));c.save();c.setTransform(1,0,0,1,cv.width/2+dx*q,cv.height/2+dy*q);c.fillStyle=col;if(t){c.font=`700 ${12*dpr}px sans-serif`;c.textAlign='center';c.fillText(t,0,-14*dpr)}c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(12*dpr,0);c.lineTo(-7*dpr,-9*dpr);c.lineTo(-7*dpr,9*dpr);c.fill();c.restore()};
    u.fx=u.fx.filter(e=>now-e.t0<2200);for(const e of u.fx){const t=(now-e.t0)/2200;const ring=(x,y,col,R0)=>{c.strokeStyle=col;c.globalAlpha=1-t;c.lineWidth=s*.12;c.beginPath();c.arc(x*s,y*s,s*R0*(.2+t),0,7);c.stroke();c.globalAlpha=1};
      if(e.k==='noise'){ring(e.x,e.y,'#FFCB2E',2.5);arrow(e.x,e.y,'#FFCB2E','音')}
      if(e.k==='howl'){ring(e.x,e.y,'#FF5A43',solo?TG.HOWL_R:4);if(!solo)arrow(e.x,e.y,'#FF5A43','遠吠え');(e.hit||[]).forEach(h=>{ring(h.x,h.y,'#fff',1.4);arrow(h.x,h.y,'#fff','気配')})}
      if(e.k==='done'){ring(e.x,e.y,'#3BE08F',3);arrow(e.x,e.y,'#3BE08F','完了')}
      if(e.k==='flash'&&t<.3){c.save();c.setTransform(1,0,0,1,0,0);if(Math.hypot(e.x-u.p.x,e.y-u.p.y)<6){c.fillStyle=`rgba(255,255,255,${.85*(1-t/.3)})`;c.fillRect(0,0,cv.width,cv.height)}c.restore()}}
    if(!full){if(!solo)g.mach.forEach((k,i)=>{if(mp[i]<1)arrow(k.x,k.y,'rgba(255,203,46,.55)')});for(const id in u.o)if(!solo&&id!==g.solo&&u.o[id].cage&&u.o[id].vis)arrow(u.o[id].x,u.o[id].y,'#6FA3FF','助けて')}
    c.setTransform(1,0,0,1,0,0);
    if(F&&!solo&&F.hb>.35&&run&&!u.st.cage){const a=(F.hb-.35)*(.55+.45*Math.sin(now/(210-F.hb*110)));const v=c.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.62);v.addColorStop(0,'rgba(226,61,40,0)');v.addColorStop(1,`rgba(226,61,40,${Math.max(0,a)})`);c.fillStyle=v;c.fillRect(0,0,cv.width,cv.height)}
    if(u.joy){c.scale(dpr,dpr);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.arc(u.joy.x0,u.joy.y0,56,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(u.joy.x,u.joy.y,22,0,7);c.fill();c.setTransform(1,0,0,1,0,0)}
    if(F&&F.c>0&&!g.over){c.textAlign='center';c.fillStyle='#fff';c.font=`${64*dpr}px Dela,sans-serif`;c.fillText(Math.ceil(F.c),cv.width/2,cv.height/2-60*dpr);c.font=`700 ${17*dpr}px sans-serif`;c.fillText(V.watch?'観戦中':solo?'あなたは鬼。全員捕まえろ':'鬼から逃げて、装置を動かせ',cv.width/2,cv.height/2+76*dpr)}
    if(!g.over&&F){const t=Math.max(0,Math.ceil(F.tm));head(god?'全体を見ています':u.st.cage?'助けを待っています':u.st.stun>0?'目がくらんで動けない':solo?'全員捕まえろ':`装置を${g.mach.length}つ動かせ`,`${F.bk?`${{run:'ダッシュ',hide:'すがた消し',lamp:'ランプ'}[F.bk[0]]} ${Math.ceil(F.bk[1])}秒　`:''}残り ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}　装置 ${mp.filter(p=>p>=1).length}/${mp.length}`);
      const b=$('sk');if(V.watch||(solo?!g.c.howl:!g.c.flash)){b.classList.add('hide');return}const tx=solo?(u.st.cd>0?`遠吠え\nあと${Math.ceil(u.st.cd)}秒`:'遠吠え'):u.st.flash?(g.c.flash>1?`閃光\nあと${u.st.flash}回`:'閃光'):'閃光\n使用済み';if(b.innerText!==tx)b.innerText=tx;b.disabled=solo?u.st.cd>0:!u.st.flash||!!u.st.cage}
  }
};
const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d'};
addEventListener('keydown',e=>{if(!V?.g||!GAMES[V.g.g].rt||V.watch||V.g.over||$('dlg').open||!ui.key||e.target.matches?.('input,textarea'))return;if(KM[e.code]){e.preventDefault();const k=KM[e.code];if(ui.rl?.has(k)){if(e.repeat)return;ui.rl.delete(k)}ui.key.add?.(k)}else if(e.code==='Space'){e.preventDefault();if(!e.repeat)UI[V.g.g].skill?.()}else if(e.code==='KeyF'&&!e.repeat)UI[V.g.g].hold?.(1)});
addEventListener('keyup',e=>{if(e.code==='KeyF'||e.code==='Space')UI[V?.g?.g]?.hold?.(0);if(KM[e.code]&&ui.key?.delete){ui.key.delete(KM[e.code]);ui.rl?.delete(KM[e.code])}});const relAll=()=>{ui.key?.clear?.();if(ui.inp)ui.inp={};if(ui.kj)ui.kj=0};addEventListener('blur',relAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)relAll()});
