/* ===== 3人ゲームの画面 ===== */
const pcol=(g,p)=>colOf(p);
const dot=(g,p)=>isBot(p)?`<i class="pd" style="background:${colOf(p)};color:#101935">${init1(p)}</i>`:`<i class="pd pw" title="${esc(nm(p))}">${pico(colOf(p),26)}</i>`;
const ptsHTML=(g,done)=>`<div class="pts">${g.all.map(p=>`<div class="${done&&g.done?.[p]?'ok':''}">${dot(g,p)}<span>${esc(nm(p))}</span>${g.pts?`<b>${g.pts[p]}点</b>`:''}${done?`<small>${g.done?.[p]?'決定':'考え中'}</small>`:''}</div>`).join('')}</div>`;
const nextBtn=(g,last)=>V.watch?'':`<button class="go" data-a="next">${last?'結果を見る':'次へ'}</button>`;
const againHTML=()=>R?`<button class="go" data-do="again">もう1回</button><button data-do="tolobby">ゲームを選び直す</button>`:`<p class="clue">${esc(nm(V.host))}さんが次を選んでいます</p>`;
const awHTML=g=>g.over.rep?.aw?.length?`<h4>みんなの活躍</h4><ul class="aw">${g.over.rep.aw.map(([t,p,x])=>`<li>${isBot(p)?dot(g,p):pico(colOf(p),34)}<span><b>${t}</b>　${esc(nm(p))}<br><small>${x}</small></span></li>`).join('')}</ul>`:'';
const resAll=g=>`<div class="res"><h3>${g.over.top.map(p=>esc(nm(p))).join('と')}の勝ち</h3><p>${esc(g.over.why)}。</p><table>${[...g.all].sort((a,b)=>g.pts[b]-g.pts[a]).map(p=>`<tr><td>${dot(g,p)} ${esc(nm(p))}</td><td>${g.pts[p]}${['poker','bj'].includes(g.g)?'枚':'点'}</td></tr>`).join('')}</table>${awHTML(g)}${againHTML()}</div>`;
const gainTx=(g,p)=>g.gain?.[p]?`<b class="gain">＋${g.gain[p]}</b>`:'';
// 入力中の文字を消さないよう、入力欄は内容が変わったときだけ作り直す
const dbOn=g=>ui.db===g.round&&g.dbl[my()]>0;
const wide=()=>$('board').style.maxWidth='620px';

UI.odd={
  mount(){wide()},
  draw(g){once('ph',g.over?'over':g.phase+g.round,v=>sfx(g.over?'win':g.phase==='show'?(g.odd&&g.all.some(p=>p!==g.odd&&g.vote[p]===g.odd)?'clear':'pop'):g.phase==='vote'?'up':'deal'));
    let h='';const god=V.watch?.as==='god',play=!V.watch;
    if(g.over)h='';
    else if(g.phase==='ans'){
      h=god?`<div class="q"><small>みんなの質問</small>${esc(g.main)}</div>${g.odd?`<div class="q alt"><small>${esc(nm(g.odd))}だけの質問</small>${esc(g.other)}</div>`:'<p class="clue">今回は全員同じ質問です。</p>'}`
        :`<div class="q"><small>${V.watch?esc(nm(my()))+'に':'あなたに'}届いた質問</small>${esc(g.mine)}</div>`;
      if(g.my!=null)h+=`<p class="clue">${V.watch?'':'あなたの'}答え：${esc(g.my)}${esc(g.unit)}</p>`;
      else if(play)h+=`<form class="join ans" data-f="ans"><div class="unit"><input id="av" ${g.t==='n'?'inputmode="decimal" maxlength="9" placeholder="数字だけ"':'maxlength="20" placeholder="ひとことで"'} autocomplete="off" aria-label="答え"><span>${esc(g.unit)}</span></div><button class="on2">答える</button></form><p class="sub">質問は、まだ声に出して読まないでください。</p>`}
    else{
      const show=g.phase==='show',mineOdd=g.mine!==g.main,hid=!g.main;
      h=hid?`<div class="q"><small>${V.watch?esc(nm(my()))+'に':'あなたに'}届いた質問</small>${esc(g.mine)}</div>${play?'<p class="sub">自分の質問が、みんなと違うかもしれません。質問は読み上げずに話し合いましょう。</p>':''}`:`<div class="q"><small>みんなの質問</small>${esc(g.main)}</div>`;
      if(!show&&!god&&!hid)h+=mineOdd?`<div class="q alt"><small>${V.watch?esc(nm(my())):'あなた'}にだけ届いた、違う質問</small>${esc(g.mine)}</div>${play?'<p class="clue hot">バレないように、話を合わせてごまかしましょう。</p>':''}`:`<p class="sub">${V.watch?'':'あなたに'}届いた質問も、これと同じでした。</p>`;
      if(god||show)h+=g.odd?`<div class="q alt"><small>${esc(nm(g.odd))}だけの質問</small>${esc(g.other)}</div>`:'<p class="clue hot">今回は、全員同じ質問でした！</p>';
      h+=`<div class="answers">${g.all.map(p=>`<div class="${show&&g.odd===p?'hit':''}">${dot(g,p)}<span>${esc(nm(p))}</span><strong>${esc(g.ans[p])}${esc(g.unit)}</strong></div>`).join('')}</div>`;
      if(!show&&play)h+=`<h3 style="margin-top:16px">質問が違ったのは？</h3><div class="votes">${g.all.filter(p=>p!==my()).map(p=>`<button data-a="vote" data-v="${esc(p)}" class="${g.my===p?'on2':''}">${esc(nm(p))}</button>`).join('')}${g.c.same==='no'?'':`<button data-a="vote" data-v="none" class="${g.my==='none'?'on2':''}">全員同じ</button>`}</div>`;
      if(show)h+=`<ul class="votesres">${g.all.map(p=>`<li>${dot(g,p)}<span>${esc(nm(p))}の投票：${g.vote[p]==='none'?'全員同じ':esc(nm(g.vote[p]))}</span>${gainTx(g,p)}</li>`).join('')}</ul>${nextBtn(g,g.round>=g.max)}`}
    put('board',h);
    head(g.over?'ゲーム終了':g.phase==='ans'?(g.my!=null&&!V.watch?waitText(V.g):'質問に答える'):g.phase==='vote'?'話し合って、投票する':g.odd?`違う質問だったのは${nm(g.odd)}！`:'全員同じ質問だった！',`${g.round}/${g.max}問`);
    put('panel',g.over?resAll(g):ptsHTML(g,g.phase!=='show')+(g.phase==='vote'?'<p class="sub">違う質問だった人も投票します（点には入りません）。「なんでその答え？」と聞いてみましょう。</p>':''))},
  tap(a,d,g){if(a==='ans'){const v=$('av').value;const n=v.normalize('NFKC').replace(/[,\s]/g,'');if(!n)return toast('答えを入れてください');if(g.t==='n'&&!/^\d+(\.\d+)?$/.test(n))return toast('数字だけで答えてください');return act({k:'ans',v})}
    if(a==='vote')act({k:'vote',v:d.v});if(a==='next')act({k:'next',r:g.round})}
};

/* 文字：形×飾りの12種類。口で説明しにくいくらい似せてある */
const glyph=(i,s=64)=>{const b=(i/4)|0,k=i%4;const B=['<circle cx="32" cy="36" r="15"/>','<path d="M32 20 49 50H15z"/>','<path d="M42 22a17 17 0 1 0 0 28 20 20 0 0 1 0-28z"/>'][b];
  const D=['<path d="M24 15l-4-9M32 14V4M40 15l4-9"/>','<path d="M44 48c8 2 12-4 8-9s-9 1-5 4"/>',b===2?'<circle cx="46" cy="30" r="3" fill="currentColor"/><circle cx="46" cy="42" r="3" fill="currentColor"/>':'<circle cx="26" cy="40" r="3" fill="currentColor"/><circle cx="38" cy="40" r="3" fill="currentColor"/>','<path d="M6 38h52"/>'][k];
  return`<svg viewBox="0 0 64 64" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${B}${D}</svg>`};
UI.escape={
  mount(){wide();const u=ui;u.lg=V.g.log?.id;const t=setInterval(()=>{if(ui!==u||!V?.g){clearInterval(t);return}this.clock()},250)},
  clock(){const g=V.g;if(ui.vw!==g){ui.vw=g;ui.e=performance.now()+g.left}const l=g.over?g.left:Math.max(0,ui.e-performance.now()),s=Math.ceil(l/1000);set('ti',`残り ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}　まちがい ${g.miss}回`);$('ti').classList.toggle('late',!g.over&&s<60)},
  part(g,x,own){ // 1人分の情報
    if(!x)return'';if(x.b)return this.blocks(g,x.b)+(x.cards?this.every(g,x,own):'');let h='';
    if(x.door)h+=`<p>扉に、この4文字が書かれている。</p><div class="glyphs door">${x.door.map(i=>glyph(i,72)).join('')}</div>`;
    if(x.tab)h+=`<p>文字と数字の対応表（一部だけ）。</p><div class="glyphs tab">${x.tab.map(([i,n])=>`<div>${glyph(i,56)}<b>${n}</b></div>`).join('')}</div>`;
    if(x.rule)h+=`<p class="clue hot">入れる順番：${x.rule}</p>`;
    if(x.wires)h+=`<p>箱から線が${x.wires.length}本出ている。どれか1本だけ切る。</p><div class="wires">${x.wires.map((c,i)=>`<button ${own&&g.input?`data-a="wire" data-i="${i}"`:'disabled'} class="${own&&ui.sel===i?'on':''}"><span>上から${i+1}本目</span><i style="background:${COL[c][1]}"></i><span>${COL[c][0]}</span></button>`).join('')}</div>`;
    if(x.rules)h+=`<p>線を切るルール（一部だけ）。<b>番号の小さい順に確かめて、最初に当てはまったものに従う。</b></p><ol class="wrules">${x.rules.map(([n,t])=>`<li><b>${n}</b><span>${t}</span></li>`).join('')}</ol>`;
    if(x.clue)h+=`<p>鍵は1〜9の数字が${g.n}つ。同じ数字が入ることもある。</p><p class="clue hot">手がかり：${x.clue}</p>`;
    if(x.cards)h+=`<p>全員が持っている印が、1つだけある。それを選ぶ。</p><div class="glyphs cards">${x.cards.map(i=>`<button ${own&&!V.watch?`data-a="sel" data-i="${i}"`:'disabled'} class="${own&&g.sel===i?'on2':''}">${glyph(i,64)}</button>`).join('')}</div>`;
    return h},
  maze(g,v,h,pos){let s='<svg viewBox="-34 -34 640 640" class="mz"><rect width="600" height="600" fill="#F6EFE9"/>';
    for(let i=0;i<=6;i++)s+=`<path d="M${i*100} 0V600M0 ${i*100}H600" stroke="#CDBDB2" stroke-width="3"/>`;for(let i=0;i<6;i++)s+=`<text x="${i*100+50}" y="-10" text-anchor="middle" font-size="26" fill="currentColor">${'ABCDEF'[i]}</text><text x="-18" y="${i*100+60}" text-anchor="middle" font-size="26" fill="currentColor">${i+1}</text>`;
    for(const i of v||[])s+=`<path d="M${(i%6+1)*100} ${((i/6)|0)*100}v100" stroke="#C2410C" stroke-width="14" stroke-linecap="round"/>`;for(const i of h||[])s+=`<path d="M${i%6*100} ${(((i/6)|0)+1)*100}h100" stroke="#C2410C" stroke-width="14" stroke-linecap="round"/>`;
    if(pos){const c=i=>[i%6*100+50,((i/6)|0)*100+50],[a,b]=c(g.goal),[x,y]=c(g.pos);s+=`<path d="M${a-22} ${b+34}v-66l48 18-48 20" fill="#FFCB2E" stroke="#101935" stroke-width="6" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="30" fill="#1D5BD8" stroke="#101935" stroke-width="6"/>`}
    return s+'</svg>'},
  draw(g){
    this.clock();once('es',g.over?(g.over.ok?'o':'x'):g.round,v=>sfx(v==='o'?'win':v==='x'?'lose':'clear'));once('em',g.miss,()=>sfx('bad'));if(ui.rd!==g.round){ui.rd=g.round;ui.sel=null;ui.v=[]}if(g.log&&g.log.id!==ui.lg){ui.lg=g.log.id;toast(g.log.t)}
    const play=!V.watch;let h=`<div class="steps">${[...Array(g.max).keys()].map(i=>i+1).map(i=>`<i class="${i<g.round||g.over?.ok?'ok':i===g.round?'now':''}"></i>`).join('')}</div>`;
    if(g.over)h+=`<div class="res"><h3>${g.over.ok?'脱出成功！':'閉じこめられた…'}</h3><p>${esc(g.over.why)}。</p>${g.tv?'':repHTML(g)}${againHTML()}</div>`;
    else{
      if(g.k==='maze'){
        const b=g.cpu.map(c=>c[1]),v=[...(g.info?.v||[]),...b.flatMap(x=>x.v||[])],hh=[...(g.info?.h||[]),...b.flatMap(x=>x.h||[])],pos=g.pos!=null;
        h+=`<p>${g.input&&play?'青い丸を旗まで動かす。壁はあなたには見えない。仲間に「今B3」のように伝えて、道を聞く。':g.info?.mix?'あなたには<b>壁の一部</b>だけが見える。':g.info?.v?'あなたには<b>左右をさえぎる壁</b>だけが見える。':g.info?.h?'あなたには<b>上下をさえぎる壁</b>だけが見える。':'青い丸を旗まで動かす部屋。'}</p>`+this.maze(g,v,hh,pos);
        if(g.input&&play)h+=`<div class="pad">${[['u','上'],['l','左'],['r','右'],['d','下']].map(([k,t])=>`<button data-a="mv" data-v="${k}" class="pad-${k}">${t}</button>`).join('')}</div>`;
        else h+=`<p class="clue">動かすのは${esc(nm(g.holder))}さん。${pos?'':'今の場所と旗の場所を聞きましょう。'}</p>`}
      else{
        h+=this.part(g,g.info,true);
        if(g.input&&play&&(g.k==='sym'||g.k==='code'))h+=`<form class="join ans" data-f="code"><input id="cv2" inputmode="numeric" maxlength="${g.n}" autocomplete="off" placeholder="${g.n}けたの数字" aria-label="番号"><button class="on2">開ける</button></form>`;
        if(g.input&&play&&g.k==='wire')h+=`<button class="go" data-a="cut" ${ui.sel==null?'disabled':''}>${ui.sel==null?'切る線を選ぶ':`上から${ui.sel+1}本目を切る`}</button>`;
        if(play&&(g.input&&g.in&&!g.every||g.live&&(!g.in||g.input)))h+=`<div class="pzin">${this.input(g)}</div>`;
        for(const[p,x]of g.cpu)if(g.k!=='same'||V.watch)h+=`<div class="cpu"><h3>${esc(nm(p))}が見ているもの</h3>${this.part(g,x,false)}</div>`}}
    put('board',h);
    head(g.over?'ゲーム終了':`${g.round}部屋目：${RN[g.k]}`,$('ti').textContent);
    put('panel',g.over||g.k==='maze'&&!(g.input&&play)?'':g.every?ptsHTML(g,true)+'<p class="sub">全員が選ぶと判定します。それまでは選び直せます。</p>':`<p class="clue ${g.input&&play?'hot':''}">${g.input&&play?'答えを入れるのは、あなたです':`答えを入れるのは${esc(nm(g.holder))}さん。見えているものを声で伝えましょう`}</p>`)},
  tap(a,d,g){const r=g.round;if(a.startsWith('pz'))return this.pick(a,d,g);if(a==='wire'){ui.sel=+d.i;return redraw()}if(a==='cut'&&ui.sel!=null)return act({k:'cut',r,v:ui.sel});if(a==='sel')return act({k:'sel',r,v:+d.i});if(a==='mv')return act({k:'mv',r,v:d.v});
    if(a==='code'){const v=$('cv2').value.normalize('NFKC').replace(/\D/g,'');if(v.length!==g.n)return toast(`${g.n}けたで入れてください`);act({k:'code',r,v})}}
};
addEventListener('keydown',e=>{const g=V?.g;if(g?.g==='escape'&&g.k==='maze'&&g.input&&!V.watch&&!g.over&&!$('dlg').open&&e.code.startsWith('Arrow')&&!e.target.matches?.('input,textarea')&&!e.repeat){e.preventDefault();act({k:'mv',r:g.round,v:KM[e.code]})}});

UI.dict={
  mount(){wide()},
  draw(g){
    const play=!V.watch;let h='';once('ph',g.over?'over':g.phase+g.round,()=>sfx(g.over?'win':g.phase==='show'?'clear':g.phase==='pick'?'up':'deal'));
    if(!g.over){h=`<div class="q word"><small>${g.genre?`ジャンル：${esc(g.genre)}`:'この言葉の意味は？'}</small>${esc(g.word)}${g.note?`<small class="note">${g.dia?'使われる地域':'漢字'}：${esc(g.note)}</small>`:''}</div>`;
      if(g.phase==='write'){
        if(V.watch?.as==='god')h+='<p class="clue">全員が、ニセの意味を考えています。</p>';
        else if(g.my)h+=`<p class="clue">${V.watch?'':'あなたの'}ニセの意味：${esc(g.my)}</p>`;
        else if(play)h+=`<form class="ans" data-f="def"><label for="dv" style="margin-top:12px">それらしいニセの意味を書く</label><input id="dv" maxlength="40" autocomplete="off" placeholder="例：雨の日にだけ開く小さな窓"><button class="go" style="margin-top:10px">これでだます</button></form><p class="sub" style="margin-top:8px">「〜のこと」「〜するようす」のように、辞書っぽく書くとバレにくくなります。</p>`}
      else{const show=g.phase==='show';h+=`<div class="opts">${g.opts.map((o,i)=>{const w=g.ch?g.all.filter(p=>g.ch[p]===i):[];
          const by=o.by==='real'?'本当の意味':o.by==='game'?(o.of?`これは「${o.of}」の意味`:'ゲームが用意したニセ'):o.by?`${nm(o.by)}が書いたニセ`:'';
          return`<button ${show||o.mine||!play?'disabled':`data-a="pick" data-i="${i}"`} class="${!show&&g.my===i?'on2':''} ${o.by==='real'?'real':''}"><span>${esc(o.t)}</span>${o.by?`<small>${esc(by)}</small>`:o.mine?'<small>あなたが書いたもの</small>':''}${w.length?`<em>${w.map(p=>dot(g,p)).join('')}</em>`:''}</button>${show&&o.by&&!['real','game'].includes(o.by)?`<div class="lkr">${o.by!==my()&&play?`<button data-a="like" data-i="${i}" class="${g.lk[my()]===i?'on2':''}" aria-pressed="${g.lk[my()]===i}">いいね！</button>`:''}<span>${(l=>l.length?`いいね ${l.map(p=>dot(g,p)).join('')}`:'')(g.all.filter(p=>g.lk[p]===i))}</span></div>`:''}`}).join('')}</div>${show&&play?'<p class="sub">気に入ったニセの意味に、1つだけ「いいね」を送れます（点には入りません）。</p>':''}`;
        if(show)h+=nextBtn(g,g.round>=g.max)}}
    put('board',h);
    const right=g.phase==='show'?g.all.filter(p=>g.opts[g.ch[p]].by==='real'):[];
    head(g.over?'ゲーム終了':g.phase==='write'?(g.my&&play?waitText(V.g):'ニセの意味を考える'):g.phase==='pick'?(g.my!=null&&play?waitText(V.g):'本当の意味を選ぶ'):right.length?`正解は${right.map(nm).join('と')}！`:'全員だまされた！',`${g.round}/${g.max}語`);
    put('panel',g.over?resAll(g):ptsHTML(g,g.phase!=='show')+(g.phase==='show'?`<p class="who">${g.all.filter(p=>g.gain[p]).map(p=>`${esc(nm(p))} ${gainTx(g,p)}`).join('　')||'今回は全員0点'}</p>`:''))},
  tap(a,d,g){if(a==='def'){const v=$('dv').value.trim();if(v.length<2)return toast('2文字以上で書いてください');act({k:'def',v})}if(a==='pick')act({k:'pick',i:+d.i});if(a==='like')act({k:'like',i:+d.i});if(a==='next')act({k:'next',r:g.round})}
};

// 線の点を間引く（形はほぼそのまま）
function thin(p){const P=[];for(let i=0;i<p.length;i+=2)P.push([p[i],p[i+1]]);const rec=(a,b)=>{let m=0,k=-1;const[x,y]=P[a],[u,v]=P[b],L=Math.hypot(u-x,v-y);for(let i=a+1;i<b;i++){const[s,t]=P[i],d=L?Math.abs((u-x)*(y-t)-(x-s)*(v-y))/L:Math.hypot(s-x,t-y);if(d>m){m=d;k=i}}return m>.9?[...rec(a,k),...rec(k,b).slice(1)]:[P[a],P[b]]};return rec(0,P.length-1).flat()}
UI.draw={
  mount(){wide();$('board').innerHTML='<div id="dw"></div><svg id="ds" viewBox="0 0 300 300" class="paper"><g id="dg"></g><polyline id="dl" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><div id="dk"></div>';
    const u=ui,s=$('ds');u.p=null;u.sent=-1;
    const at=e=>{const b=s.getBoundingClientRect();return[(e.clientX-b.left)/b.width*300,(e.clientY-b.top)/b.height*300].map(v=>Math.max(0,Math.min(300,v)))};
    const can=()=>{const g=V?.g;return g?.g==='draw'&&!V.watch&&!g.over&&g.who===me.pid&&u.sent!==g.round*100+g.st.length};
    s.onpointerdown=e=>{if(!can()||u.p)return;e.preventDefault();try{s.setPointerCapture(e.pointerId)}catch{}u.id=e.pointerId;u.p=[...at(e)];u.len=0;$('dl').setAttribute('stroke',lineC(pcol(V.g,me.pid)));this.live()};
    s.onpointermove=e=>{if(!u.p||e.pointerId!==u.id||u.len>=V.g.c.ink)return;const[x,y]=at(e),n=u.p.length,d=Math.hypot(x-u.p[n-2],y-u.p[n-1]);if(d<3)return;u.len+=d;u.p.push(x,y);this.live()};
    s.onpointerup=e=>{if(!u.p||e.pointerId!==u.id)return;const g=V.g,p=u.p;u.p=null;if(!can()){this.live();return}if(p.length<4)p.push(p[0]+.5,p[1]+.5);u.sent=g.round*100+g.st.length;act({k:'st',r:g.round,n:g.st.length,p:thin(p).map(v=>Math.round(v))})};
    s.onpointercancel=()=>{u.p=null;this.live()}},
  live(){const u=ui;$('dl').setAttribute('points',u.p?u.p.map(v=>v.toFixed(1)).join(' '):'');const b=$('ink');if(b)b.style.width=`${100-Math.min(100,(u.p?u.len:0)/V.g.c.ink*100)}%`},
  draw(g){once('ph',g.over?'over':g.phase+g.round,()=>sfx(g.over?'win':g.phase==='show'?(g.res.ok?'clear':'lose'):'deal'));once('st',g.st.length,v=>v&&sfx('cut'));
    const gus=g.gu.map(x=>esc(nm(x))).join('・'),role=g.gu.includes(my())?'g':g.pair?.includes(my())?'d':'',mine=!V.watch&&g.who===me.pid,show=g.phase==='show',play=!V.watch;
    $('board').classList.toggle('hide',!!g.over);
    if(ui.ks!==g.round*100+g.st.length+(show?50:0)){ui.ks=g.round*100+g.st.length+(show?50:0);if(!ui.p)this.live()}
    put('dw',show?`<div class="q"><small>${g.res.ok?`${g.gu.length>1?`${esc(nm(g.res.by))}が`:''}${g.st.length}画で正解！　＋${g.res.n}点`:'残念、0点'}</small>${esc(g.word)}</div>`:g.word?`<div class="q"><small>お題${play?`（描く人だけの秘密）`:''}</small>${esc(g.word)}</div>`:`<div class="q"><small>${gus}さんが当てる番</small>何の絵か、声で答えよう</div>`);
    put('dg',g.st.map((s,i)=>`<polyline points="${s.join(' ')}" fill="none" stroke="${lineC(pcol(g,g.pair[i%2]))}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join(''));
    put('dk',show?nextBtn(g,g.round>=g.max):mine?'<div class="ink"><i id="ink"></i></div><p class="sub">指やマウスで1本だけ線を引く。離すと次の人の番。バーは、あと引ける長さ。</p>':'');
    const n=g.st.length;
    head(g.over?'ゲーム終了':show?(g.res.ok?'正解！':'正解は…'):mine?'あなたが1画描く番':g.who?`${nm(g.who)}が描いています`:'もう描けません。答えは？',`${g.round}/${g.max}枚　合計${g.total}点`);
    let p='';if(g.over)p=`<div class="res"><h3>${g.over.score}点</h3><p>${esc(g.over.why)}。</p><table>${g.hist.map(x=>`<tr><td>${esc(x.w)}</td><td>${x.by&&g.gu.length>1?`${esc(nm(x.by))}　`:''}${x.n}点</td></tr>`).join('')}</table>${awHTML(g)}<h4>みんなの作品</h4><div class="gal">${g.hist.map(x=>`<figure><svg viewBox="0 0 300 300">${x.st.map((s,i)=>`<polyline points="${s.join(' ')}" fill="none" stroke="${lineC(pcol(g,x.pair[i%2]))}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg><figcaption>${esc(x.w)}<small>${x.pair.map(p=>esc(nm(p))).join('・')}</small></figcaption></figure>`).join('')}</div>${againHTML()}</div>`;
    else if(!show){p=`<p class="who"><span>描く人：${g.pair.map(x=>dot(g,x)+' '+esc(nm(x))).join('　')}</span><span>当てる人：${gus}</span></p><p>${n}/${g.c.max}画　<span class="sub">今当たれば${drPts(Math.max(1,n),g.c.max)}点</span></p>`;
      if(play&&role==='d')p+=`${!n?'':g.gu.length>1?`<p><b>当てた人を押す</b></p><div class="votes">${g.gu.map(x=>`<button class="on2" data-a="ok" data-v="${esc(x)}">${esc(nm(x))}が正解</button>`).join('')}</div>`:'<button class="go" data-a="ok">正解！（当ててもらえた）</button>'}${g.swap?'<button data-a="swap">お題を変える（あと${g.swap}回）</button>':''}<p class="sub">描く人どうしの相談は禁止です。</p>`;
      if(play&&role==='g')p+='<p class="clue">分かったら、いつでも声で答えてください。</p>';
      if(play&&n>=4)p+='<button data-a="give">あきらめて答えを見る</button>'}
    put('panel',p)},
  tap(a,d,g){const r=g.round;if(a==='give')return ask('この絵をあきらめますか？（0点になります）','あきらめる',()=>act({k:'give',r}));if(a==='ok')return act({k:a,r,by:d.v});if(['swap','next'].includes(a))act({k:a,r})}
};

UI.bid={
  mount(){wide()},
  draw(g){
    once('ph',g.over?'over':g.phase+g.round,()=>sfx(g.over?'win':g.phase==='show'?(g.res.who?g.res.d>0?'coin':'hit':'bad'):'deal'));const play=!V.watch,c=g.rs[g.round-1],nx=g.rs[g.round],show=g.phase==='show',B=BR[c.r],mh=g.hand[my()];let h='';
    if(!g.over){h=`<div class="rulec ${c.r===7?'bomb':''}"><div><b>${B[0]}</b><p>${B[1]}</p></div><strong>${c.r===7?'−':'＋'}${c.n}</strong></div>${nx?`<p class="sub">次の回：${BR[nx.r][0]}（${nx.r===7?'−':'＋'}${nx.n}点）</p>`:g.round>=g.max?'<p class="sub">これが最後の回です。</p>':''}`;
      if(show||V.watch?.as==='god'){const v=g.all.map(p=>g.bet[p]);h+=`<div class="bets">${g.all.map(p=>{const x=g.bet[p],dup=x&&v.filter(y=>y===x).length>1;return`<div class="${show&&g.res.who===p?'win':show&&dup?'dup':''}"><span class="card" style="color:${lineC(pcol(g,p))}">${x||'？'}</span><small>${esc(nm(p))}${(show||V.watch?.as==='god')&&g.db[p]?'<br><b class="gain">2倍</b>':''}${show&&dup?'<br>かぶり':show&&g.res.who===p?`<br>${g.res.d>0?'＋':'−'}${Math.abs(g.res.d)}点`:''}</small></div>`}).join('')}</div>`;if(show)h+=nextBtn(g,g.round>=g.max)}
      else if(mh)h+=`<div class="hand10">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button ${play&&mh.includes(n)?`data-a="bet" data-v="${n}"`:'disabled'} class="${mh.includes(n)?'':'used'} ${g.bet[my()]===n?'on2':''}">${n}</button>`).join('')}</div>${play&&g.c.dbl?`<button data-a="dbl" class="${dbOn(g)?'on2':''}" aria-pressed="${!!dbOn(g)}" ${g.dbl[my()]?'':'disabled'}>2倍チャンス${dbOn(g)?'を使う！':'を使わない'}（あと${g.dbl[my()]}回）</button>`:''}`}
    put('board',h);
    head(g.over?'ゲーム終了':show?(g.res.who?(g.res.d>0?`${nm(g.res.who)}が${g.res.d}点獲得`:`${nm(g.res.who)}に爆弾！`):'だれも得点なし'):g.bet[my()]&&play?waitText(V.g):'出す数字を選ぶ',`${g.round}/${g.max}回`);
    put('panel',g.over?resAll(g):ptsHTML(g,!show)+(g.c.reuse?'':`<div class="left"><h3>残っている数字</h3>${g.all.filter(p=>g.hand[p]).map(p=>`<div>${dot(g,p)}<span>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<i class="${g.hand[p].includes(n)?'':'no'}">${n}</i>`).join('')}</span></div>`).join('')}</div>`)+(show||V.watch?'':'<p class="sub">全員が決めるまで、選び直せます。</p>'))},
  tap(a,d,g){if(a==='bet')act({k:'bet',r:g.round,v:+d.v,d:dbOn(g)?1:0});if(a==='dbl'){ui.db=dbOn(g)?0:g.round;if(g.bet[my()])act({k:'bet',r:g.round,v:g.bet[my()],d:ui.db?1:0});else redraw()}if(a==='next')act({k:'next',r:g.round})}
};
