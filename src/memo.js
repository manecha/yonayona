// 三分割脱出のメモ帳（自分の画面だけ。部屋が変わると白紙）
let M=tab('memo')||{k:'',t:'',s:[]};
const MEMO={
  save(){tab('memo',M)},
  mount(){
    const open=disk('memoOpen')??matchMedia('(min-width:900px)').matches,mode=disk('memoMode')||'draw',e=document.createElement('section');e.id='memo';e.setAttribute('aria-label','メモ帳');
    e.innerHTML=`<button class="mopen" data-m="open">メモを書く<i></i></button><div class="msheet"><div class="mtop"><div class="seg"><button data-m="draw">手書き<i></i></button><button data-m="text">文字<i></i></button></div><button data-m="close">とじる</button></div>
    <svg id="msv" viewBox="0 0 360 180" role="img" aria-label="手書きメモ"><text id="mhint" x="180" y="84" text-anchor="middle" font-size="13" fill="#53607F"><tspan x="180">指やマウスで書ける。見えるのは自分だけ</tspan><tspan x="180" dy="20">次の部屋に進むと白紙になる</tspan></text><g id="mg" fill="none" stroke="#101935" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></g><polyline id="ml" fill="none" stroke="#101935" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <textarea id="mtx" maxlength="1000" autocomplete="off" spellcheck="false" aria-label="文字のメモ" placeholder="見えるのは自分だけ。次の部屋に進むと白紙になる"></textarea>
    <div class="mbot"><button data-m="undo">1つ戻す</button><button data-m="clear">全部消す</button></div></div>`;
    document.querySelector('.play').append(e);this.open=open;this.mode=mode;this.old=null;this.p=null;
    e.onclick=v=>{const b=v.target.closest('[data-m]');if(!b||b.disabled)return;const a=b.dataset.m;
      if(a==='open'||a==='close'){this.open=a==='open';disk('memoOpen',this.open)}
      else if(a==='draw'||a==='text'){this.mode=a;this.old=null;disk('memoMode',a)}
      else if(a==='clear'){if(this.mode==='draw'){this.old=M.s;M.s=[]}else{this.old=M.t;M.t='';$('mtx').value=''}}
      else if(a==='undo'){if(this.old){if(this.mode==='draw')M.s=this.old;else $('mtx').value=M.t=this.old;this.old=null}else if(this.mode==='draw')M.s=M.s.slice(0,-1)}
      this.save();this.paint()};
    $('mtx').oninput=()=>{M.t=$('mtx').value;this.old=null;this.save();this.marks()};
    const s=$('msv'),at=v=>{const b=s.getBoundingClientRect();return[(v.clientX-b.left)/b.width*360,(v.clientY-b.top)/b.height*180].map((x,i)=>+Math.max(0,Math.min(i?180:360,x)).toFixed(1))};
    const live=()=>$('ml')?.setAttribute('points',this.p?this.p.join(' '):'');
    s.onpointerdown=v=>{if(this.p||v.button>0)return;v.preventDefault();$('mtx').blur();try{s.setPointerCapture(v.pointerId)}catch{}this.id=v.pointerId;this.p=at(v);live()};
    s.onpointermove=v=>{if(!this.p||v.pointerId!==this.id)return;for(const w of v.getCoalescedEvents?.().length?v.getCoalescedEvents():[v]){const[x,y]=at(w),n=this.p.length;if(Math.hypot(x-this.p[n-2],y-this.p[n-1])>=1.2)this.p.push(x,y)}live()};
    s.onpointerup=v=>{if(!this.p||v.pointerId!==this.id)return;const p=this.p;this.p=null;if(p.length<4)p.push(p[0]+.2,p[1]);M.s=[...M.s,p];this.old=null;live();this.save();this.paint()};
    s.onpointercancel=()=>{this.p=null;live()};
    this.sync(V.g)},
  sync(g){const e=$('memo');if(!e)return;const k=`${V.room}:${V.gid}:${g.round}`;
    if(M.k!==k){M={k,t:'',s:[]};this.p=null;this.old=null;$('ml').setAttribute('points','');this.save();this.first=0}
    e.classList.toggle('hide',!!g.over||!!g.out);if(this.k!==k||!this.first||$('mtx').value!==M.t){this.k=k;this.first=1;$('mtx').value=M.t;this.paint()}
    document.querySelector('.play').classList.toggle('mpad',this.open&&!g.over&&!g.out)},
  marks(){const e=$('memo');if(!e)return;const d=!!M.s.length,t=!!M.t.trim();e.querySelector('[data-m=draw] i').hidden=!d;e.querySelector('[data-m=text] i').hidden=!t;e.querySelector('[data-m=open] i').hidden=!d&&!t;
    const now=this.mode==='draw'?d:!!M.t;e.querySelector('[data-m=clear]').disabled=!now;const u=e.querySelector('[data-m=undo]');u.textContent=this.old?'元に戻す':'1つ戻す';u.classList.toggle('hide',this.mode==='text'&&!this.old);u.disabled=!this.old&&!now},
  paint(){const e=$('memo');if(!e)return;e.classList.toggle('open',this.open);document.querySelector('.play').classList.toggle('mpad',this.open);
    for(const m of['draw','text']){const b=e.querySelector(`[data-m=${m}]`);b.classList.toggle('on',this.mode===m);b.setAttribute('aria-pressed',this.mode===m)}
    $('msv').classList.toggle('hide',this.mode!=='draw');$('mtx').classList.toggle('hide',this.mode!=='text');$('mhint').classList.toggle('hide',!!M.s.length);
    $('mg').innerHTML=M.s.map(p=>`<polyline points="${p.join(' ')}"/>`).join('');this.marks()}
};
{const m=UI.escape.mount,d=UI.escape.draw;UI.escape.mount=function(){m.call(this);if(!V.watch)MEMO.mount()};UI.escape.draw=function(g,role){d.call(this,g,role);MEMO.sync(g)}}
