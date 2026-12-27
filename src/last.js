/* ===== ラスイチ！ =====  4つの色と数字のカード。札の絵と名前は自作
   札は番号。LT[番号%116] = {s:色0〜3（4は色なし） r:0〜9 数字 10とばす 11逆回り 12=2枚 13色がえ 14=色がえ＋4枚 15いれかえ 16みんな1枚 17同じ色ぜんぶ} */
const LSN=['ちょうちん','月','葉','星'],LSC=['赤','紫','緑','黄'];
const LT=(()=>{const l=[];for(let s=0;s<4;s++){l.push({s,r:0});for(let r=1;r<13;r++)l.push({s,r},{s,r})}for(let i=0;i<4;i++)l.push({s:4,r:13},{s:4,r:14});for(let i=0;i<2;i++)l.push({s:4,r:15},{s:4,r:16});for(let s=0;s<4;s++)l.push({s,r:17});return l})();
const lt=c=>LT[c%116],LRN=['とばす','逆回り','2枚','色がえ','色がえ＋4枚','いれかえ','みんな1枚','同じ色ぜんぶ'];
const ltN=c=>{const t=lt(c);return(t.s<4?LSC[t.s]+'の':'')+(t.r<10?t.r:LRN[t.r-10])};
const LCM=['stk','dr','end','jump','seven','multi','ex','sp'];
const lSort=(a,b)=>lt(a).s-lt(b).s||lt(a).r-lt(b).r||a-b;
GAMES.last={...cCommon,
  init(solo,duo,c){const G=cBase('last',solo,duo,c);this.deal(G);return G},
  deck(G){const o=[];for(let k=0;k<(G.all.length>8?2:1);k++)for(let i=0;i<116;i++)if(i<108||G.c.ex)o.push(k*116+i);return shuf(o)},
  deal(G){G.d=cDeal(G,this.deck(G),G.c.hand);for(const p of G.all)G.h[p].sort(lSort);const i=G.d.findIndex(c=>lt(c).r<10);G.p=G.d.splice(i,1);G.suit=lt(G.p[0]).s;G.dir=1;G.add=0;G.ak=0;G.one=null;G.fin=[];G.drew=0;G.phase='play';G.la=Date.now();G.cur=pick(G.all);cSay(G,`{${G.cur}}から。同じ色か、同じ数字を出す`,'deal')},
  live(G){return G.all.filter(p=>!G.fin.includes(p))},
  can(G,c,p){const t=lt(c),u=lt(G.p.at(-1));if(p&&!G.c.sp&&G.h[p].length===1&&t.r>9)return false;if(G.add)return G.c.stk==='off'?false:G.c.stk==='same'?t.r===G.ak:t.r===12||t.r===14;if(t.s===4)return true;return t.s===G.suit||t.r===u.r},
  same(a,b){const t=lt(a),u=lt(b);return t.s<4&&t.s===u.s&&t.r===u.r},
  take(G,p,n){const o=[];for(let i=0;i<n;i++){if(!G.d.length){const t=G.p.pop();G.d=shuf(G.p);G.p=[t];if(!G.d.length)break}o.push(G.d.pop())}G.h[p]=[...G.h[p],...o].sort(lSort);if(G.one?.p===p&&G.h[p].length>1)G.one=null;return o.length},
  step(G,n=1){const l=G.all;let k=l.indexOf(G.cur);for(let i=0;i<n;i++){do k=(k+G.dir+l.length)%l.length;while(G.fin.includes(l[k]))}G.cur=l[k];G.drew=0;if(G.one?.p===G.cur)G.one=null},
  act(G,p,a){if(a.k==='next')return cNextR(G,a,()=>this.deal(G));if(G.phase!=='play'||!G.h[p]||G.fin.includes(p))return false;
    if(a.k==='one'){if(G.one?.p!==p)return false;G.one=null;cSay(G,`{${p}}「ラスイチ！」`,'up',{p});return true}
    if(a.k==='catch'){if(!G.one||G.one.p===p)return false;const t=G.one.p;G.one=null;this.take(G,t,2);coS(G,p,'cat');cSay(G,`{${p}}「言ってない！」　{${t}}は2枚引く`,'bad',{p});return true}
    if(a.k==='play'){const cs=[...new Set(a.cs||[])];if(!cs.length||cs.some(c=>!G.h[p].includes(c)))return false;const c=cs[0],t=lt(c);
      if(cs.length>1&&(!G.c.multi||cs.some(x=>lt(x).r!==t.r||lt(x).r>9)))return false;
      if(G.cur!==p){if(!G.c.jump||G.add||G.drew||cs.length>1||a.top!==G.p.at(-1)||!this.same(c,G.p.at(-1))||!this.can(G,c,p))return false;G.cur=p;G.drew=0;coS(G,p,'jp');cSay(G,`{${p}}が割りこんだ！`,'up',{p})}
      else if(!this.can(G,c,p))return false;
      if(t.s===4&&!(a.s>=0&&a.s<4))return false;const oth=this.live(G).filter(x=>x!==p),swap=t.r===15||t.r===7&&G.c.seven;if(swap&&G.h[p].length>cs.length&&!oth.includes(a.t))return false;
      G.h[p]=G.h[p].filter(x=>!cs.includes(x));G.p.push(...cs);if(G.p.length>60&&G.d.length<20){G.d=shuf([...G.d,...G.p.slice(0,-6)]);G.p=G.p.slice(-6)}G.la=Date.now();const top=lt(G.p.at(-1));G.suit=t.s===4?a.s:top.s;
      cSay(G,`{${p}}：${cs.map(ltN).join('・')}${t.s===4?`　→　${LSC[a.s]}`:''}`,'card',{p});if(G.one?.p===p)G.one=null;
      if(t.r===17){const x=G.h[p].filter(q=>lt(q).s===t.s);if(x.length){G.h[p]=G.h[p].filter(q=>!x.includes(q));G.p.splice(-1,0,...x);cSay(G,`${LSC[t.s]}の札を、まとめて${x.length}枚捨てた！`,'boom')}}
      let s=1,out=false;if(!G.h[p].length){out=true;G.fin.push(p);cSay(G,`{${p}}があがった！`,'win');const l=this.live(G);if(G.c.end==='first'||l.length<2){const r=[...G.fin,...l.sort((x,y)=>G.h[x].length-G.h[y].length)];cRank(G,r,'');G.why=G.c.end==='first'?'手札をなくした人が出た':'全員の順位が決まった';return true}}
      if(t.r===12||t.r===14){G.add+=t.r===12?2:4;G.ak=t.r;coS(G,p,'atk');cSay(G,`次の人は${G.add}枚！`,'boom')}
      else if(t.r===10){s=2;cSay(G,'とばす！','cut')}
      else if(t.r===11){if(this.live(G).length>2-(out?1:0)&&oth.length>1){G.dir=-G.dir;cSay(G,'逆回り！','cut')}else s=2}
      else if(t.r===16){oth.forEach(x=>this.take(G,x,1));coS(G,p,'atk');cSay(G,'ほかの全員が1枚引いた','boom')}
      else if(swap&&!out){const h=G.h[p];G.h[p]=G.h[a.t];G.h[a.t]=h;cSay(G,`{${p}}と{${a.t}}の手札が入れかわった！`,'boom')}
      else if(t.r===0&&G.c.seven&&!out){const l=this.live(G),h=l.map(x=>G.h[x]);l.forEach((x,i)=>G.h[l[(i+G.dir+l.length)%l.length]]=h[i]);cSay(G,'全員の手札が、となりへ回った！','boom')}
      if(!out&&G.h[p].length===1&&!swap&&!(t.r===0&&G.c.seven))G.one={p,at:Date.now()};
      this.step(G,s);return true}
    if(G.cur!==p)return false;
    if(a.k==='draw'){if(G.add){const n=G.add;G.add=0;G.ak=0;this.take(G,p,n);cSay(G,`{${p}}が${n}枚引いた…`,'bad',{p});this.step(G)}else if(G.drew){cSay(G,`{${p}}：出さない`,'pass',{p});this.step(G)}
      else{let n=0;do{if(!this.take(G,p,1))break;n++}while(G.c.dr==='till'&&n<25&&!G.h[p].some(c=>this.can(G,c,p)));G.drew=1;cSay(G,`{${p}}が${n}枚引いた`,'card',{p});if(!G.h[p].some(c=>this.can(G,c,p)))this.step(G)}return true}
    return false},
  time(G,now){if(G.phase!=='play')return false;if(G.one){const o=G.one;if(isBot(o.p)){if(!(now-o.at<900||o.sk&&now-o.at<4500)){if(!o.sk&&Math.random()<.2)o.sk=1;else return this.act(G,o.p,{k:'one'})}}else{const b=this.live(G).find(x=>isBot(x)&&x!==o.p);if(b&&now-o.at>5200)return this.act(G,b,{k:'catch'})}}
    if(G.c.jump&&!G.add&&!G.drew&&now-G.la>900&&G.jc!==G.la){G.jc=G.la;const top=G.p.at(-1);for(const p of this.live(G))if(isBot(p)&&p!==G.cur&&Math.random()<.55){const c=G.h[p].find(c=>this.same(c,top)&&this.can(G,c,p));if(c!=null){const a=this.pickT(G,p);return this.act(G,p,{k:'play',cs:[c],top,...a})}}}return false},
  pickT(G,p){const h=G.h[p],n=[0,1,2,3].map(s=>h.filter(c=>lt(c).s===s).length);return{s:n.indexOf(Math.max(...n)),t:this.live(G).filter(x=>x!==p).sort((a,b)=>G.h[a].length-G.h[b].length)[0]}},
  bot(G,p){const m=G.h[p].filter(c=>this.can(G,c,p));if(!m.length)return{k:'draw'};const k=this.pickT(G,p),h=G.h[p],nx=()=>{const s=G.cur;this.step(G);const q=G.cur;G.cur=s;return G.h[q].length};const dr=G.drew,on=G.one,dan=nx()<=2;G.drew=dr;G.one=on;
    const sc=c=>{const t=lt(c);let v=t.s<4?-h.filter(x=>lt(x).s===t.s).length*.5:5;if(t.r>9&&t.r<13)v+=dan?-6:1;if(t.r===14||t.r===16)v+=dan?-9:2;if(t.r===15||t.r===7&&G.c.seven)v+=G.h[k.t].length<h.length-1?-6:6;if(t.r===17)v-=h.filter(x=>lt(x).s===t.s).length;return v+Math.random()};
    const c=m.sort((a,b)=>sc(a)-sc(b))[0],t=lt(c);const cs=G.c.multi&&t.r<10?[c,...h.filter(x=>x!==c&&lt(x).r===t.r)]:[c];return{k:'play',cs,...k}},
  view(G,p){const on=G.phase==='play'&&G.h[p]&&!G.fin.includes(p);return cView(G,p,{top:G.p.slice(-4),suit:G.suit,dir:G.dir,add:G.add,dk:G.d.length,one:G.one?.p||null,drew:G.drew,can:on&&G.cur===p?G.h[p].filter(c=>this.can(G,c,p)):[],jmp:on&&G.cur!==p&&G.c.jump&&!G.add&&!G.drew?G.h[p].filter(c=>this.same(c,G.p.at(-1))&&this.can(G,c,p)):[],...(G.phase==='show'?{hs:G.h}:{})})}
};
GAMES.last.aw=[['いじわる大賞','atk',n=>`${n}回引かせた`],['地獄耳','cat',n=>`言い忘れを${n}回見つけた`],['割りこみ王','jp',n=>`${n}回割りこんだ`]];
