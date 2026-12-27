/* ===== 三分割脱出：謎をどんどん足す場所 =====
   それぞれ N人分の情報 info[0..N-1] を返す。info[0] が答えを入れる人。
   情報の部品：['p',文] ['hot',強調] ['ul',[文]] ['kv',[[左,右]]] ['svg',種類,データ] */
const deal=(l,m)=>{const o=[...Array(m)].map(()=>[]);l.forEach((x,i)=>o[i%m].push(x));return o};
const mkp=(ans,inp,info)=>({ans,in:inp,info:info.map(b=>({b}))});
const NUM=(n,ph)=>({t:'num',n:n||0,ph}),TXT=ph=>({t:'text',ph}),OPS=list=>({t:'opts',list});
const range=n=>[...Array(n).keys()],rnum=(a,b)=>a+rint(b-a+1);
const permsOf=n=>{if(n<2)return[[0]];const o=[];for(const p of permsOf(n-1))for(let i=0;i<n;i++)o.push([...p.slice(0,i),n-1,...p.slice(i)]);return o};
const PERM={};
// 並び順の手がかりを、答えが1つに決まるまで集める
function permPuz(K,min,say){const all=PERM[K]=PERM[K]||permsOf(K).map(p=>{const q=[];p.forEach((x,i)=>q[x]=i);return q}); // q[もの]=位置
  const q=pick(all),F=[];for(let a=0;a<K;a++){for(let b=0;b<K;b++)if(a!==b){if(q[a]+1===q[b])F.push([x=>x[a]+1===x[b],say.next(a,b)]);else if(q[a]<q[b])F.push([x=>x[a]<x[b],say.before(a,b)]);if(a<b&&Math.abs(q[a]-q[b])===2)F.push([x=>Math.abs(x[a]-x[b])===2,say.gap(a,b)])}
    const e=q[a]===0||q[a]===K-1;F.push([x=>(x[a]===0||x[a]===K-1)===e,e?say.edge(a):say.inner(a)]);F.push([x=>x[a]%2===q[a]%2,q[a]%2?say.even(a):say.odd(a)])}
  let left=all,use=[];const S=shuf(F);for(const f of S){const l=left.filter(f[0]);if(l.length<left.length){left=l;use.push(f)}if(left.length===1)break}
  for(const f of [...use])if(use.length>min&&all.filter(x=>use.every(g=>g===f||g[0](x))).length===1)use=use.filter(g=>g!==f);
  for(const f of S)if(use.length<min&&!use.includes(f))use.push(f);
  return{q,texts:shuf(use.map(f=>f[1]))}}
const hm=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`,t4=t=>String(Math.floor(t/60)).padStart(2,'0')+String(t%60).padStart(2,'0');
const FONT35=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001010010','111101111101111','111101111001111'];
const KW4=['ひまわり','あさがお','にわとり','くつした','てぶくろ','かみなり','ともだち','えんぴつ','おにぎり','ふくろう','たけのこ','のりまき','はなたば','かまきり','いなずま','ろうそく','すいとう','ほしぞら','みずうみ','やまびこ','あまやどり','かたつむり','はりねずみ','ゆきだるま','あまのがわ','こいのぼり','さつまいも','しゃぼんだま'].filter(w=>w.length<=5&&new Set(w).size===w.length);
const HIRA='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわがぎぐげござじずぜぞだでどばびぶべぼ';
const ELW=['Ba Co N','Po Li Ce','Ni Ce','Co In','P Ho Ne','S No W','Cu Te','Ba Na Na','Li O N','Be Er','C He C K','Ba C K','C H I Na','H O U Se','Mo U Se','V I Ru S','Po W Er','K Ni Fe','Ne O N'].map(w=>w.split(' '));
const ELN={H:1,He:2,Li:3,Be:4,B:5,C:6,N:7,O:8,F:9,Ne:10,Na:11,Mg:12,Al:13,Si:14,P:15,S:16,Cl:17,Ar:18,K:19,Ca:20,V:23,Fe:26,Co:27,Ni:28,Cu:29,Zn:30,Se:34,Br:35,Mo:42,Ru:44,Ag:47,In:49,Sn:50,Te:52,I:53,Ba:56,Ce:58,Ho:67,Er:68,W:74,Pt:78,Au:79,Pb:82,Po:84,U:92,No:102};
const PROV=[['猿も木から','落ちる'],['石の上にも','三年'],['花より','団子'],['豚に','真珠'],['猫に','小判'],['馬の耳に','念仏'],['鬼に','金棒'],['河童の','川流れ'],['棚から','ぼたもち'],['灯台','下暗し'],['二階から','目薬'],['のれんに','腕押し'],['泣きっ面に','蜂'],['井の中の','蛙'],['七転び','八起き'],['塵も積もれば','山となる'],['能ある鷹は','爪を隠す'],['笑う門には','福来る'],['早起きは','三文の徳'],['雨降って','地固まる'],['急がば','回れ'],['帯に短し','たすきに長し'],['立つ鳥','跡を濁さず'],['転ばぬ先の','杖']];
const KJ2={明:'日月',林:'木木',休:'亻木',好:'女子',鳴:'口鳥',岩:'山石',男:'田力',時:'日寺',詩:'言寺',持:'扌寺',話:'言舌',銅:'金同',思:'田心',音:'立日',体:'亻本',鮮:'魚羊',洋:'氵羊',晴:'日青',清:'氵青',鉄:'金失',畑:'火田',秋:'禾火',炎:'火火',名:'夕口'};
const KJ3={森:['木木木','もり'],品:['口口口','しな'],晶:['日日日','しょう'],語:['言五口','ご'],湖:['氵古月','みずうみ'],想:['木目心','そう'],箱:['竹木目','はこ'],霜:['雨木目','しも'],働:['亻重力','はたらく'],詩:['言土寸','し'],時:['日土寸','とき'],努:['女又力','つとめる'],怒:['女又心','いかる'],倍:['亻立口','ばい'],暗:['日立日','くらい']};
const SYM=['★','◆','●','▲','■','♣'],FRU=['りんご','みかん','ぶどう','メロン','もも','いちご'],WD=['日','月','火','水','木','金','土'];
const NMS=['アリス','ベン','クロエ','ダン','エマ','フィン'];
const sayN=(n)=>({next:(a,b)=>`${n[a]}は、${n[b]}のすぐ左どなり`,before:(a,b)=>`${n[a]}は、${n[b]}より左`,gap:(a,b)=>`${n[a]}と${n[b]}のあいだに、ちょうど1人いる`,edge:a=>`${n[a]}は、いちばん端`,inner:a=>`${n[a]}は、端ではない`,even:a=>`${n[a]}は、左から偶数番目`,odd:a=>`${n[a]}は、左から奇数番目`});
const PZ={
 clock:{n:'こわれた時計',f(N){const m=N-1,s=rnum(0,143)*5,k=Math.max(1,m-2),of=range(k).map(()=>pick([-1,1])*rnum(1,8)*5);const real=((s-of.reduce((a,b)=>a+b,0))%720+720)%720,H=Math.floor(real/60)||12,ft=of.map((o,i)=>`時計は${i?'さらに':''}${Math.abs(o)}分${o>0?'進んで':'おくれて'}いる`);
   const base=[['p','「本当の時刻」を4けたで入れる。7時35分なら 0735。時は1〜12。']];
   return mkp(String(H).padStart(2,'0')+String(real%60).padStart(2,'0'),NUM(4),[m===2?[...base,['hot',ft[0]]]:base,[['p','時計の短い針だけが残っている。'],['svg','clock',{h:s/60}]],[['p','時計の長い針だけが残っている。'],['svg','clock',{m:s%60}]],...(m>2?ft.map(t=>[['hot',t]]):[])])}},
 days:{n:'約束の日',f(N){const m=N-1;for(;;){const w=rint(7),x=rint(7),k=rnum(1,4),of=range(Math.max(1,m-2)).map(()=>pick([-1,1])*rnum(1,5));let d=1+(x-w+7)%7+7*(k-1);d+=of.reduce((a,b)=>a+b,0);if(d<1||d>28)continue;const c=[`今月の1日は${WD[w]}曜日`,`まず、第${k}${WD[x]}曜日を見る`,...of.map((o,i)=>`${i?'さらに':'そこから'}${Math.abs(o)}日${o<0?'前':'後'}`)];
   return mkp(String(d),NUM(0,'日にちの数字'),[[['p','約束の日は、今月の何日？　数字だけ入れる。']],...deal(c,m).map(l=>[['ul',l]])])}}},
 price:{n:'くだもの屋の値段',f(N){const m=N-1;for(;;){const[a,b]=shuf(FRU),x=rnum(3,20)*10,y=rnum(3,20)*10,E=range(m).map(()=>[rnum(1,3),rnum(1,3)]);if(E[0][0]*E[1][1]===E[0][1]*E[1][0])continue;const p=rnum(1,4),q=rnum(1,4);if(E.some(e=>e[0]===p&&e[1]===q))continue;
   return mkp(String(p*x+q*y),NUM(0,'円'),[[['hot',`${a}${p}個と${b}${q}個で、合計何円？`]],...E.map(e=>[['p','レシートが1枚ある。'],['hot',`${a}${e[0]}個と${b}${e[1]}個で、${e[0]*x+e[1]*y}円`]])])}}},
 kana:{n:'ひらがな暗号',f(N){const m=N-1,w=pick(KW4),L=[...w],ex=shuf([...HIRA].filter(c=>!L.includes(c))).slice(0,Math.max(5,m*3-L.length)),pl=[...L,...ex],ci=shuf([...HIRA]).slice(0,pl.length);
   return mkp(w,TXT('ひらがな'),[[['p','暗号を元の言葉にもどす。'],['big',L.map((_,i)=>ci[i]).join(' ')]],...deal(shuf(pl.map((c,i)=>[ci[i],c])),m).map(l=>[['p','暗号表の切れはし（暗号 → 本当の文字）。'],['kv',l.sort((a,b)=>a[0]<b[0]?-1:1)]])])}},
 beep:{n:'なぞの信号',f(N){const m=N-1,pat=shuf(range(32).map(i=>[...i.toString(2).padStart(5,'0')].slice(rint(2)).map(c=>c==='1'?'━':'●').join(' ')).filter((x,i,a)=>a.indexOf(x)===i)).slice(0,10),ds=shuf(range(10)),q=shuf(range(10)).slice(0,4);
   return mkp(q.map(i=>ds[i]).join(''),NUM(4),[[['p','4つの信号が流れている。数字に直して順に入れる。'],['ul',q.map((i,k)=>`${k+1}つ目　${pat[i]}`)]],...deal(range(10),m).map(l=>[['p','信号の表の切れはし。'],['kv',l.map(i=>[pat[i],String(ds[i])])]])])}},
 chain:{n:'伝言リレー',f(N){const m=N-1,K=5,W=[['ねこ','いぬ','さる','とり','うし'],['赤','青','緑','白','黒'],['カレー','すし','そば','パン','なべ'],['バス','船','電車','車','そり']],S=shuf(W).slice(0,m-1).map(x=>shuf(x)),g=shuf(range(12)).slice(0,K),nu=shuf(range(90)).slice(0,K).map(x=>x+10),st=[g,...S,nu],q=shuf(range(K)).slice(0,2);
   const inf=range(m).map(i=>{const o=shuf(range(K)),l=o.map(k=>[st[i][k],String(st[i+1][k])]);return[['p',i===0?'印から言葉へ。':i===m-1?'言葉から数字へ。':'言葉から言葉へ。'],i===0?['gkv',l]:['kv',l]]});
   return mkp(q.map(k=>nu[k]).join(''),NUM(4),[[['p','2つの印を、仲間の表で順番に言いかえて、最後に出た数字を並べて4けたで入れる。'],['gly',q.map(k=>g[k])]],...inf])}},
 seat:{n:'ならび順の写真',f(N){const m=N-1,n=shuf(NMS).slice(0,5),r=permPuz(5,m,sayN(n)),k=rint(5);
   return mkp(r.q.indexOf(k),OPS(n),[[['p',`横1列に並んだ5人（${n.join('・')}）。`],['hot',`左から${k+1}番目にいるのはだれ？`]],...deal(r.texts,m).map(l=>[['p','5人の並び順の手がかり。'],['ul',l]])])}},
 liar:{n:'うそつきは1人',f(N){const m=N-1,K=Math.max(4,m);for(;;){const n=NMS.slice(0,K),c=rint(K),S=range(K).map(i=>{const o=shuf(range(K).filter(x=>x!==i)),t=rint(4);return t===0?[x=>x===o[0],`犯人は${n[o[0]]}だ`]:t===1?[x=>x!==o[0],`${n[o[0]]}は犯人じゃない`]:t===2?[x=>x!==i,'わたしはやっていない']:[x=>x===o[0]||x===o[1],`犯人は${n[o[0]]}か${n[o[1]]}だ`]});
   const good=range(K).filter(x=>S.filter(s=>!s[0](x)).length===1);if(good.length!==1||new Set(S.map(s=>s[1])).size<K-1)continue;
   return mkp(good[0],OPS(n),[[['p',`${n.join('・')}の中に、犯人が1人いる。`],['hot','うそをついているのは、全員の中でちょうど1人だけ。犯人は？']],...deal(shuf(range(K)),m).map(l=>[['p','聞きこみのメモ。'],['ul',l.map(i=>`${n[i]}「${S[i][1]}」`)]])])}}},
 map:{n:'宝の地図',f(N){const m=N-1,k=Math.max(4,m);for(;;){const s=[rint(7),rint(7)];let[x,y]=s;const st=[];for(let i=0;i<k;i++){const d=rint(4),l=rnum(1,4),[a,b,t]=[[0,-1,'北（上）'],[1,0,'東（右）'],[0,1,'南（下）'],[-1,0,'西（左）']][d];if(x+a*l<0||x+a*l>6||y+b*l<0||y+b*l>6)break;x+=a*l;y+=b*l;st.push(`${i+1}番目：${t}へ${l}マス`)}if(st.length<k||x===s[0]&&y===s[1])continue;
   return mkp(y*7+x,{t:'cell',w:7,h:7,mark:s[1]*7+s[0]},[[['p','青い旗から出発して、最後にたどり着くマスを選ぶ。']],...deal(st,m).map(l=>[['p','道順のメモ（一部だけ）。番号順に進む。'],['ul',l]])])}}},
 arrow:{n:'矢印の床',f(N){const m=N-1;for(;;){const A=range(25).map(()=>rint(4)),s=rint(25);let c=s,n=0,g=0;while(n++<20){const x=c%5,y=(c/5)|0,d=A[c],u=x+[0,1,0,-1][d],v=y+[-1,0,1,0][d];if(u<0||v<0||u>4||v>4){g=d===0?x+1:d===1?6+y:d===2?11+x:16+y;break}c=v*5+u}if(!g||n<6)continue;
   const P=deal(shuf(range(25)),m);return mkp(String(g),NUM(0,'門の番号'),[[['p','青い丸から出発。乗ったマスの矢印の向きに1マスずつ進む。どの門から外に出る？'],['svg','floor',{s,gate:1}]],...P.map(l=>[['p','矢印の一部だけが見える。'],['svg','floor',{a:l.map(i=>[i,A[i]])}]])])}}},
 seq:{n:'とぎれた数列',f(N){const L=N*2,t=rint(5),a=rnum(1,9),d=rnum(2,7),v=[a];for(let i=1;i<=L;i++){const p=v[i-1];v.push(t===0?p+d:t===1?(i===1?a+d:v[i-1]+v[i-2]):t===2?p+i:t===3?(i%2?p+d+3:p-d+1):(L<=8?p*2:p+d))}
   return mkp(String(v[L]),NUM(0,`${L+1}番目の数`),range(N).map(j=>[...(j?[]:[['hot',`ある決まりで並んだ数。${L+1}番目の数は？`]]),['p','見えている数。'],['kv',range(L).filter(i=>i%N===j).map(i=>[`${i+1}番目`,String(v[i])])]]))}},
 dots:{n:'かさね絵',f(N){const d=[rnum(1,9),rint(10)],on=[];d.forEach((x,k)=>[...FONT35[x]].forEach((c,i)=>c==='1'&&on.push(((i/3)|0)*7+k*4+i%3)));
   const P=deal(shuf(on),N);return mkp(d.join(''),NUM(2),P.map((l,j)=>[['p',(j?'':'全員の絵を重ねると、2けたの数字が見える。')+'黒いマスの場所を「3段目のB」のように伝え合う。'],['svg','dots',{w:7,h:5,on:l}]]))}},
 miss:{n:'なくなった品',f(N){const m=N-1,C=shuf(['赤い','青い','白い','黒い']).slice(0,3),O=shuf(['かぎ','かさ','かばん','かがみ','帽子','時計']).slice(0,4),all=shuf(C.flatMap(c=>O.map(o=>c+o))),x=rint(12),rest=shuf(range(12).filter(i=>i!==x)),P=deal(rest,m).map(l=>shuf([...new Set([...l,...shuf(rest).slice(0,2)])]));
   return mkp(x,OPS(all),[[['hot','だれの箱にも入っていない品が、1つだけある。どれ？']],...P.map(l=>[['p','あなたの箱の中身。'],['ul',l.map(i=>all[i])]])])}},
 calc:{n:'記号の計算',f(N){const m=N-1,s=shuf(SYM),v=s.map(()=>rnum(2,9)),[a,b,c,d]=s,V=x=>v[s.indexOf(x)],T=pick([[`（${a}＋${b}）×${c}`,(V(a)+V(b))*V(c)],[`${a}×${b}＋${c}`,V(a)*V(b)+V(c)],[`${a}×${b}＋${c}×${d}`,V(a)*V(b)+V(c)*V(d)],[`${a}×${b}＋${c}＋${d}`,V(a)*V(b)+V(c)+V(d)]]);
   return mkp(String(T[1]),NUM(0,'計算の答え'),[[['p','記号を数字に直して計算する。'],['big',T[0]]],...deal(shuf(s),m).map(l=>[['p','記号の表の切れはし。'],['kv',l.map(x=>[x,String(V(x))])]])])}},
 dice:{n:'サイコロの裏',f(N){const m=N-1,K=Math.max(4,m),v=range(K).map(()=>rnum(1,6)),rev=rint(2),a=v.map(x=>7-x);if(rev)a.reverse();
   return mkp(a.join(''),NUM(K),[[['p','仲間に見えているサイコロの、「裏側の目」を並べて入れる。表と裏の目を足すと、必ず7になる。'],['hot',rev?'右はしのサイコロから順に入れる':'左はしのサイコロから順に入れる']],...deal(range(K),m).map(l=>[['p',`${K}個並んだサイコロのうち、見えるのはこれだけ。`],['svg','dice',l.map(i=>[`左から${i+1}`,v[i]])]])])}},
 order:{n:'ボタンの順番',f(N){const m=N-1,K=5,n=COL.map(c=>c[0]),r=permPuz(K,m,{next:(a,b)=>`${n[a]}のすぐ次に${n[b]}を押す`,before:(a,b)=>`${n[a]}は、${n[b]}より先に押す`,gap:(a,b)=>`${n[a]}と${n[b]}のあいだに、ちょうど1つ押す`,edge:a=>`${n[a]}は、最初か最後に押す`,inner:a=>`${n[a]}は、最初でも最後でもない`,even:a=>`${n[a]}は、偶数番目に押す`,odd:a=>`${n[a]}は、奇数番目に押す`});
   const s=[];r.q.forEach((p,i)=>s[p]=i);return mkp(s.join(),{t:'seq',list:n,col:1,n:K},[[['p','5つのボタンを、正しい順番で1回ずつ押す。']],...deal(r.texts,m).map(l=>[['p','押す順番の手がかり。'],['ul',l]])])}},
 kanji:{n:'漢字の部品',f(N){const m=N-1,T=m===2?Object.entries(KJ2).map(([k,p])=>[k,[...p]]):Object.entries(KJ3).map(([k,p])=>[k,[...p[0]],p[1]]),q=pick(T),near=T.filter(t=>t!==q&&t[1].some(x=>q[1].includes(x))),op=shuf([q,...shuf(near).slice(0,5),...shuf(T.filter(t=>t!==q&&!near.includes(t)))].slice(0,8)),h=shuf(q[1]).map(x=>[['p','漢字の部品が1つ見える。'],['big',x]]);
   if(m>3)h.push([['p','その漢字の読み方が書いてある。'],['big',q[2]]]);if(m>4)h.push([['p','漢字の部品の数が書いてある。'],['big','3つ']]);
   return mkp(op.indexOf(q),OPS(op.map(t=>t[0])),[[['hot','仲間の部品を全部組み合わせると、どの漢字になる？']],...h])}},
 grille:{n:'文字の穴あき板',f(N){const m=N-1,w=pick(KW4.filter(x=>x.length>=Math.min(m,5))),L=[...w],pos=shuf(range(25)).slice(0,L.length),G=range(25).map(()=>pick([...HIRA]));L.forEach((c,i)=>G[pos[i]]=c);const t=L.map((_,i)=>`${i+1}文字目：上から${((pos[i]/5)|0)+1}段目、左から${pos[i]%5+1}番目`);
   return mkp(w,TXT('ひらがな'),[[['p','文字の板から、正しい文字だけを拾って言葉を作る。'],['svg','kana',{w:5,g:G}]],...deal(shuf(t),m).map(l=>[['p','穴の場所のメモ。'],['ul',l]])])}},
 relay:{n:'計算リレー',f(N){const m=N-1,k=Math.max(4,m);for(;;){const s=rnum(3,20);let v=s;const st=[];for(let i=0;i<k;i++){const o=rint(5),a=rnum(2,15);let n,t;if(o===0){n=v+a;t=`${a}を足す`}else if(o===1){n=v-a;t=`${a}を引く`}else if(o===2){n=v*2;t='2倍にする'}else if(o===3){n=v*3;t='3倍にする'}else{if(v%2)break;n=v/2;t='半分にする'}if(n<1||n>150)break;v=n;st.push(`${i+1}番目：${t}`)}if(st.length<k||new Set(st.map(x=>x.slice(4))).size<3)continue;
   return mkp(String(v),NUM(0,'最後の数'),[[['p','この数から始めて、仲間のメモの番号順に計算する。'],['big',String(s)]],...deal(st,m).map(l=>[['ul',l]])])}}},
 rank:{n:'何番目の数？',f(N){const v=shuf(range(90)).slice(0,N*3).map(x=>x+10),s=[...v].sort((a,b)=>a-b),k=rnum(3,Math.min(9,v.length-2)),big=rint(2);
   return mkp(String(big?s[s.length-k]:s[k-1]),NUM(2),range(N).map(j=>[...(j?[]:[['hot',`全員の数字を集めて、${big?'大きい':'小さい'}ほうから${k}番目の数は？`]]),['p','あなたの数字。'],['big',v.slice(j*3,j*3+3).join('　')]]))}},
 logic:{n:'ぬりえロジック',f(N){const m=N-1,cl=a=>{const o=[];let n=0;for(const x of [...a,0]){if(x)n++;else if(n){o.push(n);n=0}}return o.join('・')||'0'},R4=range(16).map(i=>[8,4,2,1].map(b=>i&b?1:0)),RC=R4.map(cl);
   for(;;){const g=range(4).map(()=>pick(R4)),rc=g.map(cl),cc=range(4).map(x=>cl(g.map(r=>r[x])));let n=0;const c=rc.map(k=>R4.filter((_,i)=>RC[i]===k));for(const a of c[0])for(const b of c[1])for(const d of c[2])for(const e of c[3])if(range(4).every(x=>cl([a[x],b[x],d[x],e[x]])===cc[x]))n++;const on=g.flat().filter(Boolean).length;if(n!==1||on<6||on>12)continue;
    const a=rc.map((t,i)=>`${i+1}段目：${t}`),b=cc.map((t,i)=>`${'ABCD'[i]}列：${t}`),P=m===2?shuf([a,b]):deal(shuf([...a,...b]),m).map(l=>l.sort());
    return mkp(g.flat().join(''),{t:'paint',w:4,h:4},[[['p','マスを正しくぬる。押すとぬれて、もう一度押すと消える。']],...P.map(l=>[['p','数字は、続けてぬるマスの数。「2・1」は、2マスぬって、1マス以上あけて、1マスぬる。'],['ul',l]])])}}},
 lamp:{n:'ランプとスイッチ',f(N){const m=N-1,K=5,L=5;for(;;){const M=range(K).map(()=>range(L).map(()=>Math.random()<.45?1:0)),st=range(L).map(()=>rint(2)),ok=[];if(M.some(r=>!r.some(Boolean)))continue;for(let b=0;b<32;b++)if(range(L).every(l=>range(K).reduce((v,k)=>v^(b>>k&1&&M[k][l]),st[l])===1))ok.push(range(K).map(k=>b>>k&1).join(''));if(!ok.length||ok.length>2||ok.some(x=>[...x].filter(c=>c==='1').length<2))continue;
   return{...mkp(ok[0],{t:'tog',list:range(K).map(k=>'ABCDE'[k])},[[['p','5つのランプを全部つける。入れるスイッチを選ぶ。'],['svg','lamp',st]],...deal(range(K),m).map(l=>[['p','配線図の一部。スイッチを入れると、ついているランプは消え、消えているランプはつく。'],['ul',l.map(k=>`スイッチ${'ABCDE'[k]}：ランプ${range(L).filter(i=>M[k][i]).map(i=>i+1).join('・')}`)]])]),oks:ok}}}},
 face:{n:'にがお絵さがし',f(N){const m=N-1,T=[['帽子をかぶっている','帽子はかぶっていない'],['めがねをかけている','めがねはかけていない'],['ひげがある','ひげはない'],['笑っている','笑っていない'],['髪は黄色','髪は黒']],A=shuf(range(32)).slice(0,12),q=rint(12),c=T.map((t,i)=>t[A[q]>>i&1?0:1]);
   return mkp(q,{t:'opts',face:1,list:A},[[['hot','目撃された人物は、この中のだれ？']],...deal(shuf(c),m).map(l=>[['p','目撃者の話。'],['ul',l]])])}},
 elem:{n:'元素の暗号',f(N){const m=N-1,w=pick(ELW),u=[...new Set(w)],ex=shuf(Object.keys(ELN).filter(e=>!u.includes(e))).slice(0,Math.max(5,m*3-u.length));
   return mkp(w.join('').toUpperCase(),TXT('アルファベット'),[[['p','原子番号が並んでいる。元素記号に直してつなげると、英語の単語になる。'],['big',w.map(e=>ELN[e]).join(' - ')]],...deal(shuf([...u,...ex]),m).map(l=>[['p','周期表の切れはし（番号 → 記号）。'],['kv',l.sort((a,b)=>ELN[a]-ELN[b]).map(e=>[String(ELN[e]),e])]])])}},
 old:{n:'古代の数字',f(N){const m=N-1,s=shuf(SYM).slice(0,5),v=shuf([1,3,5,10,20,50,100]).slice(0,5),c=s.map(()=>rint(4));if(c.filter(Boolean).length<3)return this.f(N);const t=shuf(s.flatMap((x,i)=>Array(c[i]).fill(x)));
   return mkp(String(c.reduce((a,n,i)=>a+n*v[i],0)),NUM(0,'合計'),[[['p','石板の印を数に直して、全部足す。'],['big',t.join(' ')]],...deal(shuf(range(5)),m).map(l=>[['p','印の意味。'],['kv',l.map(i=>[s[i],String(v[i])])]])])}},
 cards:{n:'手札の合計',f(N){const m=N-1,D=shuf(range(36)).slice(0,m*4).map(i=>['♠♥♦♣'[i%4],2+((i/4)|0)]),red=c=>'♥♦'.includes(c[0]),Q=pick([['赤いカード（♥♦）の数字を全部足すと？',l=>l.filter(red).reduce((a,c)=>a+c[1],0)],['黒いカード（♠♣）の数字を全部足すと？',l=>l.filter(c=>!red(c)).reduce((a,c)=>a+c[1],0)],['偶数のカードは、全部で何枚？',l=>l.filter(c=>c[1]%2===0).length],['5以下のカードの数字を全部足すと？',l=>l.filter(c=>c[1]<=5).reduce((a,c)=>a+c[1],0)],['一番大きい数字と、一番小さい数字を足すと？',l=>Math.max(...l.map(c=>c[1]))+Math.min(...l.map(c=>c[1]))]]);
   return mkp(String(Q[1](D)),NUM(0,'答えの数'),[[['p','仲間全員の手札を合わせて考える。'],['hot',Q[0]]],...deal(D,m).map(l=>[['p','あなたの手札。'],['svg','cards',l]])])}},
 train:{n:'乗りかえ案内',f(N){const m=N-1,S='ABCDEF';let t=rnum(8,10)*60+rnum(0,11)*5+1;const T0=t,inf=[];for(let i=0;i<m;i++){const du=rnum(8,25),l=[];let d=t-rnum(12,22);while(l.length<5){l.push(d);d+=rnum(7,14)}if(l.includes(t)||!l.some(x=>x>t))return this.f(N);const g=l.find(x=>x>t);inf.push([['p',`${S[i]}駅から${S[i+1]}駅への時刻表。`],['ul',l.map(x=>`${hm(x)} 発　→　${hm(x+du)} 着`)]]);t=g+du}
   return mkp(t4(t),NUM(4),[[['p',`${hm(T0)}に${S[0]}駅に着いた。一番早く${S[m]}駅に着くのは何時何分？　4けたで入れる（9:05なら 0905）。乗りかえは、すぐできる。`]],...inf])}},
 count:{n:'数えろ！',f(N){const sh=shuf(SYM).slice(0,4),q=rint(4),P=range(N).map(()=>range(16).map(()=>rint(4)));
   return mkp(String(P.flat().filter(x=>x===q).length),NUM(0,'全部で何個'),P.map((l,j)=>[...(j?[]:[['hot',`全員の絵にある「${sh[q]}」は、合わせて何個？`]]),['svg','scat',{s:l.map(i=>sh[i]),r:range(16).map(()=>[rint(17)-8,rint(17)-8,rint(60)-30])}]]))}},
 prov:{n:'ことわざの片割れ',f(N){const m=N-1,K=Math.max(6,m*2+1),L=shuf(PROV).slice(0,K),x=rint(K);
   return mkp(x,OPS(L.map(p=>p[0]+'…')),[[['hot','続きがどこにもないことわざは、どれ？']],...deal(shuf(range(K).filter(i=>i!==x)),m).map(l=>[['p','ことわざの後半が見える。'],['ul',l.map(i=>'…'+L[i][1])]])])}},
 score:{n:'楽譜の鍵盤',f(N){const m=N-1,n=['ド','レ','ミ','ファ','ソ','ラ','シ'],w=['五線の下の、短い線の上','一番下の線のすぐ下','下から1本目の線の上','下から1つ目のすき間','下から2本目の線の上','下から2つ目のすき間','下から3本目の線の上'],q=range(4).map(()=>rint(7));
   return mkp(q.join(),{t:'seq',list:n,n:4,rep:1},[[['p','楽譜のとおりに、鍵盤を4回押す。']],[['p','楽譜が見える。'],['svg','staff',q]],...deal(range(7),m-1).map(l=>[['p','音符の場所と、音の名前。'],['ul',l.map(i=>`${w[i]}：${n[i]}`)]])])}},
 sum:{n:'合計をそろえろ',all:1,f(N){for(;;){const C=range(N).map(()=>shuf(range(12)).slice(0,4).map(x=>x+1)),s=C.map(c=>pick(c)),T=s.reduce((a,b)=>a+b,0);let n=0;const go=(i,t)=>{if(i===N){if(t===T)n++;return}for(const x of C[i])go(i+1,t+x)};go(0,0);if(n>N*2)continue;
   return{...mkp(T,{t:'sel'},C.map((c,j)=>[['hot',j===0?`全員が1枚ずつ出して、合計をぴったり${T}にする。`:'全員が1枚ずつ出して、合計をぴったりにする。目標の数は、仲間の1人だけが知っている。'],['p','出せるカードはこの4枚だけ。何を持っているか伝え合う。']])),cards:C,sol:s}}}},
 rps:{n:'じゃんけんの掟',all:1,f(N){const H=['グー','チョキ','パー'],s=[rint(3)],o=shuf(range(N)),R=[];R[o[0]]=`あなたは、必ず${H[s[0]]}を出す`;for(let i=1;i<N;i++){const t=rint(3);s.push((s[i-1]+[0,1,2][t])%3);R[o[i]]=[i,o[i-1],t]}
   const sol=[];o.forEach((p,i)=>sol[p]=s[i]);return{...mkp(0,{t:'sel'},range(N).map(j=>[['p','全員が、自分の掟を守れる手を1つずつ選ぶ。だれかの手が決まれば、次の人の手も決まる。']])),rule:R,cards:range(N).map(()=>[0,1,2]),names:H,sol}}}
};
const regPZ=l=>{for(const k in l){KINDS.push(k);RN[k]=PZ[k].n;ROOMG[k]=N=>({N,...PZ[k].f(N),k});OPT.escape.push(B(k,'謎：'+PZ[k].n,1))}};regPZ(PZ);
const kataHira=s=>s.replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
// 答え合わせ
function pzOk(r,v){v=String(v??'').normalize('NFKC');if(PZ[r.k]?.chk)return PZ[r.k].chk(r,v);if(r.in.t==='cp')return v===r.ans;if(r.in.t==='num')return r.in.n?v===r.ans:/^\d+$/.test(v)&&String(+v)===r.ans;if(r.in.t==='text')return kataHira(v).toUpperCase()===kataHira(String(r.ans)).toUpperCase();if(r.oks)return r.oks.includes(v);return v===String(r.ans)}
// 最近出ていない種類から選ぶ
function pickKinds(on,n){let m=USED.esc||(typeof disk!=='undefined'&&disk('u_esc'))||{},t=Math.max(0,...Object.values(m)),o=[];while(o.length<n){const s=shuf(on).sort((a,b)=>(m[a]||0)-(m[b]||0));let k=s[0];if(k===o.at(-1)&&s[1])k=s[1];o.push(k);m[k]=++t}USED.esc=m;if(typeof disk!=='undefined')disk('u_esc',m);return shuf(o).reduce((a,k)=>{a.push(k);return a},[])}
