/* ===== 小物 ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mem=(w,k,v)=>{try{const s=window[w];if(v===undefined)return JSON.parse(s.getItem('ov:'+k));v===null?s.removeItem('ov:'+k):s.setItem('ov:'+k,JSON.stringify(v))}catch{return null}};
const tab=(k,v)=>mem('sessionStorage',k,v),disk=(k,v)=>mem('localStorage',k,v);
const HTMLS={};const put=(id,h)=>{const e=$(id);if(e&&(HTMLS[id]!==h||!e.hasChildNodes())){HTMLS[id]=h;e.innerHTML=h}};
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.add('hide'),1500+700*String(t).split('\n').length)}

const jp=n=>n>=60?`${Math.floor(n/60)}分${n%60?n%60+'秒':''}`:n+'秒';
const INFO={
 jin:{n:'人狼',kind:'だまし合い　3〜15人',time:'5〜30分',goal:c=>'村人は、まぎれこんだ人狼を話し合いで見つけて追放する。人狼は、正体をかくして村人をへらす。'},
 yakata:{n:'停電の館',kind:'だまし合い　4〜15人',time:'10分くらい',goal:c=>'住人は、仕事を全部終わらせるか、まぎれこんだ影を全員追放する。影は、気づかれないように住人の明かりを消す。'},
 mini:{n:'ミニゲーム大会',kind:'10秒勝負　2〜15人',time:'5分くらい',goal:c=>`10秒ほどの勝負が${c.rounds}種目。順位の点を集めて、合計が一番多い人の勝ち。`},
 thief:{n:'怪盗と警備員',solo:'怪盗',duo:'警備員',time:'10分くらい',
  goal:c=>[`姿を見せずに宝を${c.need}個分集め、出口から逃げる。`,`怪盗のいる部屋に入って捕まえる。または、${c.turns}ターン守りきる。`]},
 maze:{n:'罠師の迷宮',solo:'罠師',duo:'探検隊',time:'5〜10分',
  goal:c=>[`罠にかけて、探検隊の体力をゼロにする。または、${c.turns}ターン守りきる。`,`鍵を${c.keys}つ集めて、全員が出口に着く。`]},
 block:{n:'いじわるブロック',solo:'いじわる役',duo:'ブロック職人',time:'5分くらい',
  goal:c=>['いやなブロックを渡して、置けなくする。',`協力してブロックを置き、縦か横の列をそろえて${c.goal}列消す。`]},
 tag:{n:'暗闇鬼ごっこ',solo:'鬼',duo:'逃げる人',time:'数分',
  goal:c=>[`全員を捕まえる。または、${jp(c.time)}たつまで装置を守りきる。`,`${jp(c.time)}以内に、${c.mach}つの装置を全部動かす。`]},
 odd:{n:'ひとりだけ違う質問',kind:'対戦　3〜8人',time:'10分くらい',goal:c=>'答えを見せ合って、質問が違った1人を当てる。'},
 escape:{n:'三分割脱出',kind:'協力・チーム対抗',time:'5〜10分',goal:c=>c.team?`${c.team}チームに分かれて競争。先に${c.rooms}つの部屋を突破したチームの勝ち。`:`${jp(c.limit)}以内に、${c.rooms}つの部屋を突破する。`},
 dict:{n:'ニセ辞書',kind:'対戦　3〜8人',time:'10分くらい',goal:c=>'知らない言葉の、本当の意味を当てる。ニセの意味でだます。'},
 draw:{n:'ふたりで一枚',kind:'協力　3〜8人',time:'10分くらい',goal:c=>'2人が交代で1画ずつ描いて、ほかの人に当ててもらう。'},
 fugo:{n:'大富豪',kind:'トランプ　3〜8人',time:'1回5分くらい',goal:c=>'前の人より強い札を出して、最初に手札をなくす。'},
 baba:{n:'ババ抜き',kind:'トランプ　2〜8人',time:'5分くらい',goal:c=>c.type==='baba'?'最後にジョーカーを持っていた人の負け。':'1枚だけ抜いてあるので、どこかに相手のいない札（ジジ）がある。最後に持っていた人の負け。'},
 shichi:{n:'七並べ',kind:'トランプ　3〜8人',time:'5分くらい',goal:c=>'7から順番に札を並べて、最初に手札をなくす。'},
 doubt:{n:'ダウト',kind:'トランプ　3〜8人',time:'10分くらい',goal:c=>'うそをつきながら札を出して、最初に手札をなくす。'},
 shinkei:{n:'神経衰弱',kind:'トランプ　2〜8人',time:'5〜10分',goal:c=>'裏向きの札を2枚めくって、同じ数字を多く集める。'},
 page:{n:'ページワン',kind:'トランプ　2〜8人',time:'5分くらい',goal:c=>'同じマークか同じ数字の札を出して、最初に手札をなくす。'},
 poker:{n:'ポーカー',kind:'トランプ　2〜7人',time:'10分くらい',goal:c=>'チップを賭けて、5枚の役の強さで勝負する。相手を降ろしても勝ち。'},
 bj:{n:'ブラックジャック',kind:'トランプ　1〜7人',time:'5分くらい',goal:c=>'21をこえないように、親より21に近づける。'},
 speed:{n:'スピード',kind:'トランプ　2人',time:'1回1分くらい',goal:c=>'順番なしの早い者勝ち。先に札を出しきる。'},
 yell:{n:'叫べ！操縦室',kind:'協力　1〜8人',time:'5分くらい',goal:c=>`指示を叫び合って、おんぼろ宇宙船で${c.st}区間を飛びきる。`},
 yatai:{n:'真夜中の屋台',kind:'協力　1〜6人',time:`3〜4分`,goal:c=>`${jp(c.time)}の営業時間で、目標の売り上げに届かせる。`},
 ship:{n:'ボロ船クルー',kind:'協力　1〜6人',time:'3〜6分',goal:c=>`1せきの船にみんなで乗りこみ、${c.star}個の星を集めて帰る。`},
 path:{n:'みんなで1本道',kind:'協力　1〜8人',time:'5〜10分',goal:c=>`力を合わせて、全員で${c.st}ステージのゴールに着く。`},
 bid:{n:'かぶったら負け',kind:'対戦　3〜6人',time:'5分くらい',goal:c=>'同時に数字を出し、かぶらずに勝って得点を集める。'}
};
const ORDER=['thief','maze','block','tag'],ORDER4=[...CARDG],ORDER2=['crowd','yakata','jin','mini','road','ludo','dict','odd','bid'],ORDER3=['escape','yell','yatai','ship','path','draw'],GROUPS=[['みんなで協力',ORDER3],['全員で対戦',ORDER2],['カード・トランプ',ORDER4],['1人 対 みんな',ORDER]];
const ART={
 thief:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#1B2A66"/><path d="M118-10 40 160h130V-10z" fill="#FFCB2E" opacity=".9"/><g fill="#101935"><circle cx="112" cy="50" r="17"/><path d="M84 112c0-28 12-42 28-42s28 14 28 42z"/><rect x="88" y="33" width="48" height="6" rx="3"/><rect x="97" y="18" width="30" height="18" rx="4"/></g><rect x="98" y="45" width="28" height="9" rx="4.500" fill="#E23D28"/><path d="M0 98h170v52H0z" fill="#1B2A66" opacity=".88"/></svg>`,
 maze:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#2F6B4F"/><g fill="#D6E3C4"><path d="M12 12h42v38H12zM60 12h42v38H60zM108 12h50v38h-50zM12 56h42v38H12zM108 56h50v38h-50z"/></g><path d="M60 56h42v38H60z" fill="#173B2B"/><path d="m64 92 8-28 8 28zM80 92l8-28 8 28z" fill="#E23D28"/><circle cx="33" cy="74" r="12" fill="#1D5BD8"/><circle cx="132" cy="31" r="12" fill="#1D5BD8"/><path d="M0 98h170v52H0z" fill="#2F6B4F" opacity=".9"/></svg>`,
 block:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#C98A00"/><g stroke="#C98A00" stroke-width="3"><path d="M8 68h26v26H8zM34 68h26v26H34zM34 42h26v26H34zM112 68h26v26h-26zM138 68h26v26h-26zM138 42h26v26h-26z" fill="#1D5BD8"/><path d="M60 68h26v26H60zM86 68h26v26H86z" fill="#fff"/><path d="M72 6h26v26H72zM98 6h26v26H98zM98 32h26v26H98z" fill="#E23D28"/></g><path d="M0 98h170v52H0z" fill="#C98A00" opacity=".9"/></svg>`,
 tag:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#120C26"/><circle cx="85" cy="56" r="54" fill="#4A2A8C"/><circle cx="85" cy="56" r="36" fill="#7B50D6"/><path d="M61 82c-4-34 6-48 24-48s28 14 24 48z" fill="#E23D28"/><path d="m66 42-6-20 15 13zM104 42l6-20-15 13z" fill="#E23D28"/><circle cx="77" cy="56" r="5" fill="#FFCB2E"/><circle cx="94" cy="56" r="5" fill="#FFCB2E"/><path d="M0 98h170v52H0z" fill="#120C26" opacity=".9"/></svg>`,
 odd:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#B23A6B"/><g fill="#fff"><path d="M10 14h44v32H34l-10 11V46H10zM64 14h44v32H88L78 57V46H64z"/></g><path d="M118 14h44v32h-20l-10 11V46h-14z" fill="#FFCB2E"/><g fill="#101935" font-size="24" font-weight="700" text-anchor="middle"><text x="32" y="39">？</text><text x="86" y="39">？</text><text x="140" y="39">！</text></g><path d="M0 92h170v58H0z" fill="#B23A6B"/></svg>`,
 escape:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#8A3B12"/><path d="M52 96V16h66v80z" fill="#FFCB2E"/><path d="M74 13v86M97 13v86" stroke="#8A3B12" stroke-width="7"/><circle cx="108" cy="58" r="4" fill="#101935"/><path d="M0 96h170v54H0z" fill="#8A3B12"/></svg>`,
 dict:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#5B3FA8"/><path d="M85 24C66 10 40 12 20 18v66c20-6 46-6 65 6 19-12 45-12 65-6V18c-20-6-46-8-65 6z" fill="#fff"/><path d="M85 24v66" stroke="#5B3FA8" stroke-width="4"/><path d="M32 34h40M32 48h40M32 62h26" stroke="#B9AEE0" stroke-width="5"/><path d="M98 34h40M98 48h40M98 62h40" stroke="#E23D28" stroke-width="5"/><path d="M0 96h170v54H0z" fill="#5B3FA8"/></svg>`,
 draw:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#1583A8"/><rect x="30" y="10" width="110" height="80" fill="#fff"/><path d="M50 76c2-34 18-46 36-46" fill="none" stroke="#E23D28" stroke-width="7" stroke-linecap="round"/><path d="M86 30c22 0 34 18 36 46M66 62c12 12 28 10 38 0" fill="none" stroke="#1D5BD8" stroke-width="7" stroke-linecap="round"/><path d="M0 96h170v54H0z" fill="#1583A8"/></svg>`,
 yell:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#0F6A73"/><rect x="10" y="12" width="150" height="26" rx="5" fill="#FFCB2E"/><path d="M20 25h70M98 25h34" stroke="#101935" stroke-width="6"/><circle cx="36" cy="68" r="20" fill="#E23D28" stroke="#fff" stroke-width="5"/><rect x="70" y="48" width="30" height="40" rx="5" fill="#fff"/><path d="M85 82V56" stroke="#101935" stroke-width="9"/><circle cx="85" cy="56" r="9" fill="#E23D28"/><circle cx="132" cy="68" r="20" fill="#fff"/><path d="m132 68 11-12" stroke="#101935" stroke-width="7"/><path d="M0 98h170v52H0z" fill="#0F6A73"/></svg>`,
 yatai:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#4A1526"/><path d="M14 14h142v12H14z" fill="#8F5530"/><g fill="#E23D28"><path d="M18 26h32v30H18zM54 26h30v30H54zM88 26h30v30H88zM122 26h30v30h-30z"/></g><g fill="#fff"><circle cx="34" cy="40" r="7"/><circle cx="69" cy="40" r="7"/><circle cx="103" cy="40" r="7"/><circle cx="137" cy="40" r="7"/></g><path d="M50 70h70c0 18-12 28-35 28S50 88 50 70z" fill="#FFCB2E"/><path d="M52 70c4-12 18-10 24-6 8-6 34-6 42 6z" fill="#FFF0B8"/><path d="M112 74l28-22M118 78l28-20" stroke="#fff" stroke-width="4"/><path d="M0 98h170v52H0z" fill="#4A1526"/></svg>`,
 ship:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#16236B"/><circle cx="85" cy="54" r="42" fill="#F08A24"/><circle cx="85" cy="54" r="33" fill="#FFE9C9"/><circle cx="85" cy="54" r="9" fill="#E23D28"/><path d="M124 45h26v18h-26zM20 45h26v18H20zM76 2h18v14H76z" fill="#8C98BC"/><circle cx="66" cy="40" r="9" fill="#5B97FF" stroke="#101935" stroke-width="3"/><circle cx="104" cy="42" r="9" fill="#3BC98A" stroke="#101935" stroke-width="3"/><circle cx="82" cy="76" r="9" fill="#FF8FBF" stroke="#101935" stroke-width="3"/><path d="m148 10 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFCB2E"/><path d="M0 98h170v52H0z" fill="#16236B" opacity=".92"/></svg>`,
 path:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#E8894F"/><circle cx="126" cy="36" r="24" fill="#FFE0A8"/><path d="M0 92h108V60h62v90H0z" fill="#3A2B59"/><path d="M0 92h108v7H0zM108 60h62v7h-62z" fill="#8B6BD1"/><g stroke="#101935" stroke-width="3"><path d="M66 92V78c0-14 24-14 24 0v14z" fill="#5B97FF"/><path d="M66 66V52c0-14 24-14 24 0v14z" fill="#3BC98A" transform="translate(0 2)"/><path d="M66 40V26c0-14 24-14 24 0v14z" fill="#FFCB2E" transform="translate(0 4)"/><path d="M22 92V78c0-14 24-14 24 0v14z" fill="#FF8FBF"/></g><path d="M0 99h170v51H0z" fill="#3A2B59"/></svg>`,
 bid:`<svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice"><rect width="170" height="150" fill="#0F6B4A"/><g font-size="34" font-weight="700" text-anchor="middle"><g transform="rotate(-10 40 54)"><rect x="18" y="20" width="44" height="62" rx="5" fill="#9DB8AC"/><text x="40" y="63" fill="#0F6B4A">8</text></g><g transform="rotate(10 130 54)"><rect x="108" y="20" width="44" height="62" rx="5" fill="#9DB8AC"/><text x="130" y="63" fill="#0F6B4A">8</text></g><rect x="62" y="12" width="46" height="66" rx="5" fill="#FFCB2E"/><text x="85" y="57" fill="#101935">7</text></g><path d="M0 96h170v54H0z" fill="#0F6B4A"/></svg>`};
const rot=r=>r.cfg?._?.rot||'turn';
const isCo=g=>!!(GAMES[g].coop||GAMES[g].nb),fillMin=g=>OPT[g].find(o=>o.k==='fill')?.min,minP=g=>isCo(g)?1:g==='speed'?2:fillMin(g)??3;
const numP=g=>g==='crowd'?`1〜${MAXP[g]}人`:teamK(g,V?.cfg)?`${teamK(g,V.cfg)}〜${maxP(g,V.cfg)}人`:`${minP(g)}〜${MAXP[g]}人${g==='escape'?'（チーム対抗は16人まで）':''}`;
const cntNow=g=>V?.g?.g===g?1+V.g.duo.length:V?Math.max(minP(g),Math.min(maxP(g,V.cfg),V.players.filter(p=>!p.w).length)):3;
const cfgNow=g=>V?.g?.g===g?V.g.c:scaleCfg(g,cfgOf(g,V?.cfg?.[g]),cntNow(g));
const TIER='tier/',tierCard=()=>`<a class="poster" href="${TIER}" target="_blank" rel="noopener"><svg viewBox="0 0 170 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="170" height="150" fill="#2340D8"/><rect x="0" y="58" width="34.5" height="92" fill="#FF6B70"/><g transform="translate(17 54)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#FF6B70" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-5.5 -15v.1M5.5 -15v.1" stroke-width="5"/><path d="M-5 -8q5 5 10 0"/></g></g><rect x="34" y="64" width="34.5" height="86" fill="#FFAC59"/><g transform="translate(51 60)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#FFAC59" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-5.5 -15v.1M5.5 -15v.1" stroke-width="5"/><path d="M-4 -7q4 3 8 0"/></g></g><rect x="68" y="70" width="34.5" height="80" fill="#FFE05C"/><g transform="translate(85 66)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#FFE05C" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-9 -15h6M3 -15h6M-3 -7h6"/></g></g><rect x="102" y="76" width="34.5" height="74" fill="#8FDD75"/><g transform="translate(119 72)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#8FDD75" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-5.5 -15v.1M5.5 -15v.1" stroke-width="5"/><path d="M-6 -6q3 -4 6 0t6 0"/></g></g><rect x="136" y="82" width="34.5" height="68" fill="#74C6F5"/><g transform="translate(153 78)"><path d="M-12 0V-13Q-12 -25 0 -25T12 -13V0Q12 3 8 3H-8Q-12 3 -12 0Z" fill="#74C6F5" stroke="#101935" stroke-width="3"/><g transform="scale(.84)" fill="none" stroke="#101935" stroke-width="2.8" stroke-linecap="round"><path d="M-9 -18l5 5M-4 -18l-5 5M4 -18l5 5M9 -18l-5 5M-2 -6h4"/></g></g><path d="M0 87h170v63H0z" fill="#101935"/></svg><span><b>このTier、なんの表？</b><br><small>2〜12人　別ページで開く</small></span></a>`;
const poster=(g,tag,attr='')=>`<${tag} class="poster" ${attr}>${ART[g]}<span class="${CARDG.includes(g)?'cd':''}"><b>${INFO[g].n}</b><br><small>${INFO[g].kind||`${INFO[g].solo} 対 ${INFO[g].duo}`}</small></span></${tag}>`;
const goalOf=(g,c)=>{const o=INFO[g].goal(c);return Array.isArray(o)?o:[o]};

/* ===== 部屋 ===== */
let me=null,R=null,V=null; // me:自分 R:部屋の全情報（部屋主だけ） V:自分に見える情報
let lastHost=0,lastUp=0,botT=null,rtT=null,outbox=[],aid=Date.now(),rtcTry=0;
const nm=id=>{const p=V?.players.find(p=>p.id===id);return p?p.name:isBot(id)?`CPU${id.slice(3)}号`:'？'};
const my=()=>V?.watch?V.watch.as:me.pid; // 観戦中は、見ている相手の視点
const seatsOf=r=>{if(teamK(r.sel,r.cfg))return teamsOf(r).flat();const h=[...r.players.filter(p=>!p.w).map(p=>p.id)];const n=isCo(r.sel)?0:r.sel==='speed'?2:fillMin(r.sel)?cfgOf(r.sel,r.cfg?.[r.sel]).fill:3;while(h.length<n)h.push('cpu'+(h.filter(isBot).length+1));return h.slice(0,MAXP[r.sel])}; // 3人に足りない分はCPU、多すぎる分は観戦
const nextSolo=(r,g)=>{const s=seatsOf(r);if(rot(r)==='same'&&s.includes(g.solo))return g.solo;if(rot(r)==='rand')return pick(s);return s[(s.indexOf(g.solo)+1)%s.length]}; // 席の順に交代
const live=p=>p.id===R.host||Date.now()-p.at<13000;

function hostNew(name){const pid=rnd(8),room=rnd(6);R={v:1,room,host:pid,players:[{id:pid,name,at:Date.now(),col:getCol(),hat:getHat(),clo:getClo()}],sel:'escape',solo:pid,cfg:disk('cfg')||{},G:null,gid:0,score:{},acks:{}};me={pid,name,room,host:true};hostRun()}
function hostRun(){tab('me',me);connect(me.room,'h',onHost,()=>push(false));try{history.replaceState(null,'','#'+me.room)}catch{}screen='';push()}
const inGame=(G,p)=>G.solo===p||G.duo.includes(p);
function watchOf(pid){const G=R.G;if(!G||inGame(G,pid))return null;const e=R.players.find(p=>p.id===pid)?.eye;if(G.teams){const eye=e&&(inGame(G,e)||/^god\d$/.test(e)&&G.teams[+e[3]])?e:'god0';return{eye,as:eye.startsWith('god')?'god':eye}}const eye=e&&inGame(G,e)?e:'god';return{eye,as:eye==='god'&&!G.all&&!GAMES[G.g].rt?G.solo:eye}}
// 途中から来た人は観戦にして、席が空いていれば次の試合から参加
function seatAuto(){R.players=R.players.filter(p=>!p.k);for(const p of R.players){if(!p.w&&!live(p)){p.w=1;p.auto=1}else if(p.w&&p.auto&&live(p)){p.w=0;p.auto=0}}if(!seatsOf(R).includes(R.solo))R.solo=seatsOf(R)[0]}
function sit(p){if(R.G)return;if(p.w){p.w=0;p.auto=0}else{p.w=1;p.auto=0;R.players=[...R.players.filter(q=>q!==p),p]}if(!seatsOf(R).includes(R.solo))R.solo=seatsOf(R)[0];push()}
function viewOf(pid){const G=R.G,w=watchOf(pid);return{v:R.v,gid:R.gid,room:R.room,host:R.host,players:R.players.map(p=>({id:p.id,name:p.name,col:p.col,hat:p.hat|0,clo:p.clo|0,on:live(p),w:p.w?1:0,...(p.k?{k:1}:{})})),watch:w,team:R.team||{},pre:R.pre&&!G?R.pre:null,sel:R.sel,solo:R.solo,cfg:R.cfg||{},score:R.score,ack:R.acks[pid]||0,
  g:G?{...GAMES[G.g].view(G,w?G.teams?w.eye:w.as:pid),c:G.c,solo:G.solo,duo:G.duo,over:G.over,wait:GAMES[G.g].waiting(G)}:null}}
function push(bump=true){if(!R||giving)return;if(bump)R.v++;if(!R.G&&teamK(R.sel,R.cfg)){R.team=R.team||{};teamsOf(R).forEach((t,i)=>t.forEach(p=>{if(!isBot(p))R.team[p]=i}))}
  disk('host',R);for(const p of R.players)if(p.id!==R.host)send('p/'+p.id,{t:'view',view:viewOf(p.id)});
  setView(viewOf(R.host));bots();rtLoop()}
function onHost(m){
  if(!m||!R)return;if(m.t==='hostok'){if(m.id===gaveId)gaveHost();return}if(taken&&m.pid===taken.from)taken.done=1;if(giving)return;if(banned(m.pid,m.t==='join'?m.name:null)){send('p/'+m.pid,{t:'kick'});return}
  const now=Date.now();let p=R.players.find(p=>p.id===m.pid);
  if(m.t==='join'){
    if(!p){const old=R.players.find(q=>q.id!==R.host&&q.name===m.name&&now-q.at>9000);
      if(old){old.at=now;send('p/'+m.pid,{t:'as',pid:old.id});return}
      R.players=R.players.filter(q=>!q.w||live(q)||q.id===R.host);      if(R.players.length>=20){send('p/'+m.pid,{t:'full'});return}
      let name=String(m.name||'ゲスト').slice(0,10);while(R.players.some(q=>q.name===name))name+='2';
      const w=R.G?1:0;R.players.push({id:m.pid,name,at:now,w,auto:w,col:freeCol(m.col,m.pid),hat:m.hat>0&&m.hat<HATS.length?m.hat|0:0,clo:m.clo>0&&m.clo<CLO.length?m.clo|0:0});if(!seatsOf(R).includes(R.solo))R.solo=R.host;push()}
    else{p.at=now;send('p/'+p.id,{t:'view',view:viewOf(p.id)})}
    return}
  if(!p)return;const was=live(p);p.at=now;if(!was)push();
  if(m.t==='act')doAct(m.pid,m.id,m.a);
  else if(m.t==='rp'){if(rtOn()&&(m.gid==null||m.gid===R.gid)&&inGame(R.G,m.pid)&&!(m.q<=rpq[m.pid])){if(m.q)rpq[m.pid]=m.q;GAMES[R.G.g].act(R.G,m.pid,{...m,k:'pos'})}}
  else if(m.t==='rtc')rtcAnswer(m.pid,m.sdp,onHost);
  else if(m.t==='ok'){if(R.pre&&m.id===R.pre.id)preOk(m.pid)}
  else if(m.t==='eye'){p.eye=m.eye;push()}
  else if(m.t==='sit')sit(p);
  else if(m.t==='team')moveTeam(p.id);
  else if(m.t==='col'){if(m.h!=null)setHat(p.id,m.h);else if(m.o!=null)setClo(p.id,m.o);else setCol(p.id,m.c)}
  else if(m.t==='bye'&&(!R.G||!inGame(R.G,p.id))){R.players=R.players.filter(q=>q!==p);if(!seatsOf(R).includes(R.solo))R.solo=R.host;push()}
}
// 同時に動くゲームは順番が入れ替わって届くことがあるので、番号の大小ではなく「受け取った番号の一覧」で重複を見分ける
function doAct(pid,id,a){if(rtOn()&&a.gid===R.gid){const g=got[pid]=got[pid]||[];if(g.includes(id))return;g.push(id);if(g.length>60)g.splice(0,30);R.acks[pid]=Math.max(R.acks[pid]||0,id-60);return apply(pid,a)}
  if(id<=(R.acks[pid]||0)){send('p/'+pid,{t:'view',view:viewOf(pid)});return}R.acks[pid]=id;
  if(a.gid!==R.gid||!R.G){push();return}apply(pid,a)}
function apply(pid,a){const G=R.G;if(G.over)return;let ok=false;try{ok=GAMES[G.g].act(G,pid,a)}catch(e){console.error(e)}if(isCo(G.g)||GAMES[G.g].rtq?ok===true||G.dirty:ok||pid!==R.host){G.dirty=0;push()}finish()}
// チーム替え：次のチームへ動かす／くじ引き
function moveTeam(pid){if(!R||R.G||!teamK(R.sel,R.cfg))return;const T=teamsOf(R),k=T.length,c=T.findIndex(t=>t.includes(pid));if(c<0)return;for(let i=1;i<k;i++){const t=(c+i)%k;if(T[t].filter(p=>!isBot(p)).length<TGM[R.sel][0]){R.team[pid]=t;return push()}}}
const shufTeams=()=>{const k=teamK(R.sel,R.cfg),o=shuf([...Array(k).keys()]);R.team={};shuf(R.players.filter(p=>!p.w).slice(0,maxP(R.sel,R.cfg))).forEach((p,i)=>R.team[p.id]=o[i%k])};
function finish(){const G=R.G;if(!G?.over||G.done)return;G.done=1;if(GAMES[G.g].aw)G.over.rep={aw:coAw({all:G.all||[G.solo,...G.duo],sc:G.sc},GAMES[G.g].aw)};if(G.all){if(G.over.top)for(const p of G.all){const s=R.score[p]=R.score[p]||{s:0,d:0,n:0};s.m=(s.m||0)+1;if(G.over.top.includes(p))s.w=(s.w||0)+1}push();return}for(const p of [G.solo,...G.duo]){const s=R.score[p]=R.score[p]||{s:0,d:0,n:0};s.n++;if(G.over.win==='solo'&&p===G.solo)s.s++;if(G.over.win==='duo'&&p!==G.solo)s.d++}push()}
function act(a){if(!V?.g||V.watch)return;a={...a,gid:V.gid};if(R)return apply(me.pid,a);const m={t:'act',pid:me.pid,id:++aid,a};if(a.k!=='pv')outbox.push({m,at:Date.now(),n:0,rt:!!GAMES[V.g.g].rt});dcSend(hostDc,m);send('h',m)}
function start(){if(!R||giving)return;R.pre=null;if(chkStart())return;R.G=null;if(window.__FAST)return begin();R.pre={id:rnd(6),ok:[]};push()}
function chkStart(){seatAuto();if((GAMES[R.sel].need||0)>seatsOf(R).filter(x=>!isBot(x)).length){R.G=null;push();return true}const T=teamK(R.sel,R.cfg)?teamsOf(R):null;if(T&&T[R.sel==='crowd'?'every':'some'](t=>t.every(isBot))){R.G=null;push();return true}}
function begin(){if(!R)return;R.pre=null;if(chkStart())return;const T=teamK(R.sel,R.cfg)?teamsOf(R):null;const s=seatsOf(R),solo=s.includes(R.solo)?R.solo:s[0];R.gid++;
  if(R.players.some(p=>!p.w&&!s.includes(p.id)))R.players=[...R.players.filter(p=>!s.includes(p.id)),...R.players.filter(p=>s.includes(p.id))]; // あふれた人を次の試合で優先
  R.G=GAMES[R.sel].init(solo,s.filter(x=>x!==solo),scaleCfg(R.sel,cfgOf(R.sel,R.cfg?.[R.sel]),s.length),T);push()}
let botK='';
function bots(){const G=R?.G,stop=()=>{clearTimeout(botT);botK=''};if(!G||G.over||GAMES[G.g].rt)return stop();const off=x=>{const q=R.players.find(p=>p.id===x);return!isBot(x)&&(!q||!live(q))},kd=x=>!isBot(x)&&R.players.some(p=>p.id===x&&p.k),wait=(k,f,ms)=>{k=R.gid+':'+k;if(k===botK)return;clearTimeout(botT);botK=k;botT=setTimeout(()=>{botK='';if(R?.G===G&&!G.over)f()},ms)};
  // 人間が考えているあいだは、先にCPUの分を決めておく
  if(G.all&&G.phase==='show'&&G.all.every(x=>isBot(x)||GAMES[G.g].cards&&off(x)))return wait('show'+G.round,()=>apply(G.all[0],{k:'next',r:G.round,gid:R.gid}),4500);
  const wl=GAMES[G.g].waiting(G),p=wl.find(isBot)||wl.find(kd)||GAMES[G.g].cards&&wl.find(off);if(!p)return stop();const s=G.teams?.find(t=>t.all.includes(p))||G;
  wait([p,s.round,G.phase].join(),()=>{const a=GAMES[G.g].bot(G,p);if(a){a.gid=R.gid;apply(p,a)}},({block:G.rotOn?500:1300,escape:s.rooms?.[s.round-1]?.k==='maze'?900:G.teams?4000:8000,draw:2500,odd:2200,dict:2500,bid:1200,fugo:1300,baba:1500,shichi:1000,doubt:G.phase==='call'?1300:1500,shinkei:1100,page:1200,last:1200,ludo:1500,poker:1300,bj:800,speed:G.c.lv*(.7+Math.random()*.6)})[G.g]*(isBot(p)?1:3)||900)}
setInterval(()=>{const G=R?.G;if(G&&!G.over&&GAMES[G.g].time)G.off=[G.solo,...G.duo].filter(p=>!isBot(p)&&!R.players.some(q=>q.id===p&&live(q)));if(G&&!G.over&&GAMES[G.g].time?.(G,Date.now())){push();finish()}},500);
/* 同時に動くゲームの進行（部屋主の端末） */
let rtLast=0,rtMq=0,got={};const rpq={};
const rtOn=()=>!!R?.G&&!!GAMES[R.G.g].rt&&!R.G.over;
function rtLoop(){const on=rtOn();if(on===!!rtT)return;if(!on){clearInterval(rtT);rtT=null;return}
  got={};rtLast=performance.now();rtT=setInterval(()=>{if(!rtOn())return;const G=R.G,X=GAMES[G.g],now=performance.now(),dt=Math.min(.25,(now-rtLast)/1000);rtLast=now;
    if(X.coop||X.rtq)G.off=G.all.filter(p=>{const q=R.players.find(x=>x.id===p);return!q||!live(q)});
    // 画面を裏に回したなどで間があいたら、小さく刻んで進める
    for(let d=dt;d>0&&!G.over;d-=.05)X.tick(G,Math.min(d,.05));if(G.dirty){G.dirty=0;push()}const slow=now-rtMq>Math.max(110,R.players.length*20);if(slow)rtMq=now;
    for(const p of R.players){if(p.id===R.host||!live(p))continue;const m={t:'f',gid:R.gid,n:now,f:X.frame(G,watchOf(p.id)?.as||p.id),a:got[p.id]?.slice(-24)};if(!dcSend(dcs[p.id]?.d,m)&&slow)send('p/'+p.id,m)}
    onFrame({gid:R.gid,n:now,f:X.frame(G,watchOf(R.host)?.as||R.host)});if(G.over){push();finish()}},50)}
/* 参加者側 */
function joinRoom(room,name,pid){me={pid:pid||rnd(8),name,room,host:false};R=null;V=null;outbox=[];tab('me',me);connect(room,'p/'+me.pid,onGuest,()=>send('h',{t:'join',pid:me.pid,name,col:getCol(),hat:getHat(),clo:getClo()}));lastHost=Date.now();screen='';render()}
function onGuest(m){if(!m)return;lastHost=Date.now();
  if(m.t==='view'){const first=!V;if(V&&m.view.v<V.v&&m.view.gid<=V.gid&&Date.now()-lastUp<15000)return;lastUp=Date.now();outbox=outbox.filter(o=>o.m.id>m.view.ack);setView(m.view);if(first)rtcOffer(me.pid,onGuest)}
  else if(m.t==='f'){if(m.a?.length)outbox=outbox.filter(o=>!m.a.includes(o.m.id));onFrame(m)}else if(m.t==='rtc')rtcOffer.pc?.setRemoteDescription(m.sdp).catch(()=>{});
  else if(m.t==='as'){joinRoom(me.room,me.name,m.pid)}
  else if(m.t==='hostgive')takeHost(m);
  else if(m.t==='kick'){leave('部屋主が、あなたをこの部屋から外しました。')}
  else if(m.t==='full'){leave('この部屋は満員です。')}}
function setView(v){const old=V;V=v;hostSeen(v,old);render();if($('dlg').open&&$('memd'))memDraw();if($('dlg').open&&$('lookd'))drawLook()}
setInterval(()=>{if(!me)return;const now=Date.now();
  if(R){if(now-(R.beat||0)>3500){R.beat=now;push(false)}}
  else{if(!V)send('h',{t:'join',pid:me.pid,name:me.name,col:getCol(),hat:getHat(),clo:getClo()});else send('h',{t:'hb',pid:me.pid});
    if(V&&!dcOpen(hostDc)&&++rtcTry%5===0&&rtcTry<30)rtcOffer(me.pid,onGuest)}
  netMsg()},3000);
setInterval(()=>{const now=Date.now();for(const o of outbox)if(now-o.at>(o.rt?350:1000)){o.at=now;if(++o.n>12)outbox=outbox.filter(x=>x!==o);else send('h',o.m)}},400);
function netMsg(){const up=netUp(),alone=R&&R.players.length<2;let t='';if(me){if(!up&&!(alone&&V?.g))t='ネットにつなぎ直しています…';else if(!R&&V&&Date.now()-lastHost>12000)t=`${nm(V.host)}さん（部屋主）からの応答がありません。画面を開いているか確認してください`}
  $('net').textContent=t;$('net').classList.toggle('hide',!t)}
function leave(msg){if(me&&!me.host)send('h',{t:'bye',pid:me.pid});if(me?.host)disk('host',null);clearTimeout(botT);clearInterval(rtT);rtT=null;const c=clients;setTimeout(()=>c.forEach(x=>x.end(true)),300);clients=[];me=R=V=null;tab('me',null);try{history.replaceState(null,'',location.pathname)}catch{}screen='';render();$('homemsg').textContent=msg||''}

/* ===== 画面 ===== */
let screen='',lock=null;
function render(){
  const s=!me?'home':!V?'wait':V.g?'g'+V.gid+(V.watch?.eye||''):V.pre?'pre'+V.pre.id:'lobby';
  if(s!==screen){screen=s;for(const k in HTMLS)delete HTMLS[k];document.body.className=V?.g?'g-'+V.g.g+(V.watch?' watch':''):'';window.scrollTo(0,0);
    if(s==='home')mountHome();else if(s==='wait')$('app').innerHTML=`<div class="wrap"><h1>部屋 ${esc(me.room)}</h1><p style="margin-top:12px">部屋をさがしています。部屋主の画面が開いているか確認してください。</p><button class="txt" data-do="leave">もどる</button></div>`;
    else if(s==='lobby')$('app').innerHTML='<div class="wrap" id="lob"></div>';else if(V.pre&&!V.g){$('app').innerHTML='<div class="wrap" id="pre"></div>';if($('dlg').open)$('dlg').close();sfx('other')}else mountGame()}
  if(s==='lobby')lobby();else if(V?.pre&&!V.g)preScreen();else if(V?.g)drawGame();netMsg();
}
const pawn=(x,y,s,c,eye,look)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 120V60c0-34 10-46 22-56a26 26 0 1 1 28 0c12 10 22 22 22 56v60z" fill="${c}" stroke="#141B45" stroke-width="5"/>${look==='z'?`<path d="M${-14+eye} -16q5 5 10 0M${4+eye} -16q5 5 10 0" fill="none" stroke="#101935" stroke-width="3.500" stroke-linecap="round"/>`:`<circle cx="${-8+eye}" cy="-17" r="4.200" fill="${eyeC(c)}"/><circle cx="${8+eye}" cy="-17" r="4.200" fill="${eyeC(c)}"/>`}${look==='h'?`<path d="M-26 -14a26 28 0 0 1 52 0" fill="none" stroke="#F4F6FF" stroke-width="5"/><rect x="-32" y="-22" width="11" height="19" rx="5" fill="#F4F6FF"/><rect x="21" y="-22" width="11" height="19" rx="5" fill="#F4F6FF"/><path d="M-27 -3q2 13 16 13" fill="none" stroke="#F4F6FF" stroke-width="3.500" stroke-linecap="round"/>`:''}</g>`;
// 表紙：夜ふけに集まった15人
const CROWD=[[62,128,.86,'#7B50D6',5],[142,116,.86,'#F08A24',-3,'h'],[226,122,.86,'#2FA36B',4],[318,130,.86,'#E8799F',-6],[20,168,.96,'#FFCB2E',7,'h'],[104,160,.96,'#4C82F7',4],[184,158,.96,'#F4F6FF',-2,'z'],[270,162,.96,'#E23D28',-4,'h'],[362,170,.96,'#58B7D8',-7],[-14,214,1.06,'#2FA36B',9],[64,210,1.06,'#E23D28',6],[146,206,1.06,'#E8799F',2,'h'],[232,206,1.06,'#FFCB2E',-3],[314,210,1.06,'#7B50D6',-5,'h'],[398,216,1.06,'#F08A24',-8,'z']];
function mountHome(){
  $('app').innerHTML=`<div class="hero"><svg viewBox="-30 0 444 250" preserveAspectRatio="xMidYMax meet"><circle cx="352" cy="50" r="33" fill="#FFCB2E"/><circle cx="338" cy="42" r="28" fill="#141B45"/>${[[40,36],[96,58],[176,30],[250,52],[286,20],[4,72],[404,92]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?1.8:2.6}" fill="#F4F6FF"/>`).join('')}${CROWD.map(c=>pawn(...c)).join('')}</svg></div>
  <div class="wrap home"><h1>よなよな遊戯室</h1><p>通話しながら遊ぶゲームとトランプが${GROUPS.reduce((n,x)=>n+x[1].length,1)}種類。1部屋で8人まで（人狼・停電の館・ミニゲーム大会・ラスイチは15人、三分割脱出のチーム対抗は16人まで）遊べて、ほかの人は観戦できます。部屋はいくつでも作れます。</p>
  <label for="name">名前</label><input id="name" maxlength="10" autocomplete="nickname" placeholder="例：たろう">
  <p class="lb">自分のキャラクター</p><div id="mycol"></div>
  <div style="margin-top:14px"><button class="go" data-do="create">部屋をつくる</button></div>
  <label for="code">友達の部屋に入る</label><form class="join" id="joinf"><input id="code" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="6文字のコード"><button>入る</button></form>
  <p class="msg" id="homemsg" role="alert"></p>
  ${GROUPS.map(([t,l])=>`<section><h2>${t}</h2><div class="posters">${l.map(g=>poster(g,'button',`data-rule="${g}"`)).join('')}${l===ORDER2?tierCard():''}</div></section>`).join('')}<section><p class="sub" style="margin-top:8px">押すと、くわしい遊び方が読めます。人が足りないときはCPUが入るか、いる人だけで遊べるので、1人でも試せます。</p></section></div>`;
  drawLook();$('name').value=disk('name')||'';const h=location.hash.slice(1).toUpperCase();if(/^[A-Z0-9]{6}$/.test(h)){$('code').value=h;$('homemsg').textContent='名前を入れて「入る」を押してください。'}
  $('joinf').onsubmit=e=>{e.preventDefault();const n=getName(),c=$('code').value.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!n)return;if(c.length!==6){$('homemsg').textContent='部屋のコードは6文字です。';return}joinRoom(c,n)};
}
function getName(){const n=$('name').value.trim().slice(0,10);if(!n){$('homemsg').textContent='先に名前を入れてください。';$('name').focus();return''}disk('name',n);return n}
const scoreTable=()=>{const e=Object.entries(V.score).filter(([k])=>V.players.some(p=>p.id===k)||k.startsWith('cpu'));if(!e.length)return'';return`<table>${e.map(([k,s])=>`<tr><td>${esc(nm(k))}</td><td>${[s.n?`1人対みんな ${s.n}戦${s.s+s.d}勝`:'',s.m?`全員戦 ${s.m}回中1位${s.w||0}回`:''].filter(Boolean).join('　')}</td></tr>`).join('')}</table>`};
let optOpen=false;
const saveCfg=()=>{disk('cfg',R.cfg);push()};
function setOpt(k,v){if(k==='rot'){R.cfg._={rot:v};return saveCfg()}const g=R.sel,o=OPT[g].find(o=>o.k===k);if(!o)return;const val=o.t==='n'?+v:o.list[+v][0],c=cfgOf(g,{...cfgOf(g,R.cfg[g]),[k]:val},k);
  const ks=chipKeys(g),b=cfgOf(g,R.cfg[g]);if(ks.includes(k)&&!val&&!ks.some(x=>x!==k&&b[x]))return toast(g==='dict'?'ジャンルは1つ以上えらんでください':'謎は1種類以上えらんでください');
  R.cfg[g]=Object.fromEntries(changed(g,c).map(o=>[o.k,c[o.k]]));saveCfg()}
const chipKeys=g=>g==='escape'?KINDS:g==='dict'?DGK:[],isKind=(g,o)=>chipKeys(g).includes(o.k);
const changedText=(g,c)=>{const l=changed(g,c),k=l.some(o=>isKind(g,o));return[...l.filter(o=>!isKind(g,o)).map(o=>`${o.label}：${optText(o,c[o.k])}`),...(k?[`${g==='dict'?'ジャンル':'謎'}：${chipKeys(g).filter(x=>c[x]).length}/${chipKeys(g).length}種類`]:[])].join('、')};
function optHTML(g,host){
  const c=cfgOf(g,V.cfg[g]),P=PRE[g],ch=changed(g,c),dis=host?'':'disabled style="opacity:1"',keep=g==='escape'?{team:c.team,copy:c.copy}:g==='crowd'?{team:c.team}:{},same=x=>JSON.stringify(cfgOf(g,{...x,...keep}))===JSON.stringify(c);
  const seg=(k,list,v)=>`<div class="seg s${list.length}">${list.map(([x,t],i)=>`<button data-opt="${k}" data-v="${k==='rot'?x:i}" class="${v===x?'on':''}" ${dis}>${t}</button>`).join('')}</div>`;
  const row=o=>{const v=c[o.k],mod=v!==o.def;return`<div class="opt ${o.t}"><div>${o.label}${mod?`<small>標準は${optText(o,o.def)}</small>`:''}</div>${o.t==='n'?`<div class="stp"><button data-opt="${o.k}" data-v="${v-o.step}" aria-label="${o.label}を減らす" ${!host||v<=o.min?'disabled':''}>−</button><b class="${mod?'mod':''}">${optText(o,v)}</b><button data-opt="${o.k}" data-v="${v+o.step}" aria-label="${o.label}を増やす" ${!host||v>=o.max?'disabled':''}>＋</button></div>`:seg(o.k,o.list,v)}</div>`};
  return`<section><h2>ルール設定</h2>${P?`<p class="sub" style="margin-top:4px">${P[0]}</p><div class="seg ${P[1].length===4?'pr4':''}">${P[1].map(([t,x],i)=>`<button data-pre="${i}" class="${same(x)?'on':''}" ${dis}>${t}</button>`).join('')}</div>`:''}
  <p style="margin:8px 0">${ch.length?`<b>変更中</b>　${changedText(g,c)}`:'<span class="sub">すべて標準のルールです。</span>'}</p>
  ${(()=>{const n=cntNow(g),sc=scaleCfg(g,c,n),d=OPT[g].filter(o=>sc[o.k]!==c[o.k]);return d.length?`<p class="clue" style="margin-bottom:8px">${n}人なので自動調整：${d.map(o=>`${o.label} ${optText(o,sc[o.k])}`).join('、')}</p>`:''})()}
  <button data-do="opts" style="width:100%" aria-expanded="${optOpen}">${optOpen?'設定をとじる':host?'細かく決める':'設定を全部見る'}</button>
  ${optOpen?`<div class="optsp">${INFO[g].kind?'':`<div class="opt c"><div>${ROT.label}</div>${seg('rot',ROT.list,rot(V))}</div>`}${OPT[g].filter(o=>!isKind(g,o)&&o.k!=='team'&&(o.k!=='copy'||c.team)).map(row).join('')}${g==='escape'?`<div class="opt c"><div>出す謎<small>${KINDS.filter(k=>c[k]).length}/${KINDS.length}種類を使用中${host?'。押すと入れたり外したりできる':''}</small></div>${host?'<div class="row"><button data-do="kall">全部入れる</button><button data-do="knone">1つだけにする</button></div>':''}</div>${[['ふつうの謎',k=>!PZ[k]?.live&&!PZ[k]?.all&&k!=='maze'&&k!=='same'],['全員のボタンで動かす謎',k=>PZ[k]?.live||k==='maze'],['全員が同時に選ぶ謎',k=>PZ[k]?.all||k==='same']].map(([t,f])=>`<p class="sub">${t}</p><div class="kchips">${KINDS.filter(f).map(k=>`<button data-opt="${k}" data-v="${c[k]?1:0}" class="${c[k]?'on':''}" aria-pressed="${!!c[k]}" ${dis}>${RN[k]}</button>`).join('')}</div>`).join('')}`:''}${g==='dict'?`<div class="opt c"><div>出すジャンル<small>${DGK.filter(k=>c[k]).length}/${DGK.length}種類、${WORDS.filter(w=>c['g_'+w[2]]).length}語${host?'。押すと入れたり外したりできる':''}</small></div></div><div class="kchips">${DGK.map(k=>`<button data-opt="${k}" data-v="${c[k]?1:0}" class="${c[k]?'on':''}" aria-pressed="${!!c[k]}" ${dis}>${DG[k.slice(2)]}</button>`).join('')}</div>`:''}${host?`<button data-pre="" ${ch.length?'':'disabled'}>このゲームを標準にもどす</button>`:''}</div>`:''}</section>`}
let gtab=null,gtSel='';const gtNow=()=>{if(gtSel!==V.sel){gtSel=V.sel;gtab=GROUPS.findIndex(x=>x[1].includes(V.sel))}return gtab};
function lobby(){
  const host=!!R,ids=seatsOf(V),I=INFO[V.sel],solo=ids.includes(V.solo)?V.solo:ids[0],wl=V.players.filter(p=>p.w),mw=wl.some(p=>p.id===me.pid),hc=V.players.filter(p=>!p.w).length,over=V.players.filter(p=>!p.w&&!ids.includes(p.id)),tk=teamK(V.sel,V.cfg),few=tk?teamsOf(V)[V.sel==='crowd'?'every':'some'](t=>t.every(isBot)):(GAMES[V.sel].need||0)>V.players.filter(p=>!p.w).length;
  put('lob',`<div class="row" style="justify-content:space-between"><div><p class="sub">部屋コード</p><p class="d code">${esc(V.room)}</p></div><button data-do="share" style="flex:0 1 auto">招待リンクを送る</button></div>
  <section style="margin-top:14px">${TGM[V.sel]?`<h2>遊び方</h2><div class="seg tmode">${OPT[V.sel][0].list.map(([x,t],i)=>`<button data-opt="team" data-v="${i}" class="${tk===x?'on':''}" ${host?'':'disabled style="opacity:1"'}>${t}</button>`).join('')}</div>`:''}<h2 ${TGM[V.sel]?'style="margin-top:14px"':''}>${tk?'チーム分け':'メンバー'}</h2><p class="sub">${tk?`${host?'名前を押すと、となりのチームに移ります。':'自分の名前を押すと、となりのチームに移れます。'}${V.sel==='crowd'?'人がいないチームはCPUになるので、全員が同じチームでCPUと戦うこともできます。':'3人に足りないチームにはCPUが入ります。通話はチームごとに分かれるのがおすすめです。'}`:isCo(V.sel)?'1人からでも遊べます。CPUは入りません。':I.kind?`${fillMin(V.sel)?'足りない席にはCPUが入ります。人数はルール設定で変えられます。':'足りない席にはCPUが入ります。'}`:host?'押した人が「1人側」になります。3人に足りない席にはCPUが入ります。':'赤い人が「1人側」です。'}</p>
  ${tk?teamLobby(host):`<div class="seats">${ids.map(id=>{const p=V.players.find(p=>p.id===id);return`<button class="seat ${id===me.pid?'mine':''} ${id===solo&&!I.kind?'solo':''} ${p&&!p.on?'off':''}" data-solo="${id}" ${host?'':'disabled style="opacity:1"'}>${isBot(id)?'':picoP(id,36)}<span>${esc(nm(id))}</span><small>${I.kind?(isBot(id)?'空席':'参加'):id===solo?I.solo:I.duo}${id===me.pid?'<br>（あなた）':''}${p&&!p.on?'<br>通信待ち':''}</small></button>`}).join('')}</div>`}${wl.length?`<p style="margin-top:8px"><b>観戦</b>　${wl.map(p=>esc(p.name)+(p.id===me.pid?'（あなた）':'')).join('、')}</p>`:''}<div class="row" style="margin-top:8px"><button data-do="mycol">色・帽子・服を変える</button><button data-do="sit">${mw?'席にすわる':'観戦にまわる'}</button></div>${host&&(V.players.length>1||R.ban?.length)?'<button data-mb="open" style="margin-top:8px;width:100%">メンバーの管理（キック・部屋主の交代）</button>':''}${over.length?`<p class="clue" style="margin-top:8px">「${I.n}」は最大${maxP(V.sel,V.cfg)}人です。${over.map(p=>esc(p.name)).join('・')}さんは今回は観戦で、次の試合は優先して入れます。</p>`:''}</section>
  <section><h2>ゲームを選ぶ</h2><div class="seg gtab">${GROUPS.map(([t,l],i)=>`<button data-gt="${i}" class="${gtNow()===i?'on':''}">${['協力','全員で対戦','カード','1人対みんな'][i]}</button>`).join('')}</div></section>${GROUPS.map(([t,l],i)=>`<section class="${gtNow()===i?'':'hide'}" style="margin-top:0"><div class="posters">${l.map(g=>poster(g,'button',`data-sel="${g}" ${host?'':'disabled style="opacity:1"'}`).replace('class="poster"',`class="poster ${V.sel===g?'sel':''}"`)).join('')}${l===ORDER2?tierCard():''}</div></section>`).join('')}
  <section class="gsec"><h2>「${I.n}」の遊び方</h2><p class="sub">${numP(V.sel)}　${I.time}</p>${guideShort(V.sel)}<button class="gmore" data-rule="${V.sel}">くわしい説明を読む</button></section>
  ${optHTML(V.sel,host)}
  <div class="startbar">${host?`<button class="go" data-do="start" ${few?'disabled':''}>${few?tk?'どのチームにも1人は必要です':'このゲームは人間が2人以上必要です':`「${I.n}」をはじめる`}</button>`:`<p class="clue">${esc(nm(V.host))}さんが始めるのを待っています</p>`}</div>
  ${Object.keys(V.score).length?`<section class="res"><h2>これまでの結果</h2>${scoreTable()}</section>`:''}
  <button class="txt" data-do="leave" style="margin-top:20px">部屋を出る</button>`);
}
let ui={};
const watchBar=()=>`<div class="wbar"><b>観戦中</b><div class="seg">${[...(V.g.tv?V.g.tv.list.map((_,i)=>['god'+i,TN[i][0]]):[['god','全部見える']]),...(V.g.tv?V.g.tv.list.flatMap(t=>t.all).filter(x=>!isBot(x)):[V.g.solo,...V.g.duo]).map(x=>[x,nm(x)])].map(([k,t])=>`<button data-eye="${k}" class="${V.watch.eye===k?'on':''}">${esc(t)}</button>`).join('')}</div><p class="sub">通話でのネタバレに注意。</p></div>`;
function mountGame(){ui={};const g=V.g.g;$('app').innerHTML=`<header class="top"><h2>${INFO[g].n}</h2><span class="sub" id="nw"></span>${sndBtn()}<button data-rule="${g}">ルール</button><button data-do="quit">${R?'やめる':'出る'}</button></header>${V.watch?watchBar():''}<main class="play ${g}"><div class="status"><b id="st"></b><span id="ti"></span></div><div id="board"></div><div id="panel"></div></main>`;
  UI[g].mount?.();try{navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{})}catch{}}
function drawGame(){const g=V.g,role=g.solo===my()?'solo':g.duo.includes(my())?'duo':'';const nw=V.players.filter(p=>p.w).length;set('nw',nw?`観戦${nw}人`:'');UI[g.g].draw(g,role)}
const redraw=()=>V?.g&&drawGame();
const whoHTML=g=>`<div class="who"><span class="r1">${INFO[g.g].solo}：${esc(nm(g.solo))}</span><span class="r2">${INFO[g.g].duo}：${g.duo.map(x=>esc(nm(x))).join('・')}</span></div>`;
const waitText=g=>{const w=g.wait.filter(x=>x!==me.pid);return w.length?w.map(x=>esc(nm(x))).join('・')+'さんを待っています':'処理中…'};
function resultHTML(g,extra=''){const win=!V.watch&&g.over.win===(g.solo===me.pid?'solo':'duo'),nx=nextSolo(V,g);
  return`<div class="res"><h3 class="${g.over.win==='solo'?'r1':'r2'}">${g.over.win==='solo'?INFO[g.g].solo:INFO[g.g].duo}の勝ち</h3><p>${esc(g.over.why)}。${win?'おめでとうございます！':''}</p>${extra}${awHTML(g)}${scoreTable()}${R?`<button class="go" data-do="again">${rot(V)==='turn'?'交代して':''}もう1戦（${rot(V)==='rand'?`次の${INFO[g.g].solo}はランダム`:`次の${INFO[g.g].solo}：${esc(nm(nx))}`}）</button><button data-do="tolobby">ゲームを選び直す</button>`:`<p class="clue">${esc(nm(V.host))}さんが次を選んでいます</p>`}</div>`}

// 押しているあいだに画面が描き直されても、同じボタンを押したことにする
let pdA=null;document.addEventListener('pointerdown',e=>{const t=e.target.closest?.('[data-a]');pdA=t&&!t.disabled?{a:t.dataset.a,v:t.dataset.v,w:t.dataset.w,x:e.clientX,y:e.clientY,at:performance.now()}:null},true);
document.addEventListener('pointerup',e=>{const p=pdA;if(!p||performance.now()-p.at>900||Math.hypot(e.clientX-p.x,e.clientY-p.y)>14)return;setTimeout(()=>{if(pdA!==p)return;pdA=null;const q=document.elementFromPoint(p.x,p.y)?.closest('[data-a]');if(q&&!q.disabled&&q.dataset.a===p.a&&q.dataset.v===p.v&&q.dataset.w===p.w)q.click()},60)},true);
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-do],[data-gt],[data-hat],[data-clo],[data-lk],[data-gj],[data-gx],[data-rule],[data-sel],[data-col],[data-solo],[data-team],[data-opt],[data-pre],[data-eye],[data-a]');if(!t)return;pdA=null;if(t.disabled)return;const d=t.dataset;
  if(d.rule)return openGuide(d.rule);if(d.gj!==undefined){$('gs'+d.gj)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});return}if(d.gx!==undefined){$('dlg').close();return}
  if(d.gt){gtab=+d.gt;return render()}
  if(d.eye){if(R){R.players.find(p=>p.id===me.pid).eye=d.eye;push()}else send('h',{t:'eye',pid:me.pid,eye:d.eye});return}
  if(d.a!==undefined){if(V?.watch&&d.a!=='replay')return;UI[V?.g?.g]?.tap?.(d.a,d,V.g);return}
  if(d.col!==undefined){const c=+d.col;myCol=c;disk('col',c);if(!me)drawLook();else if(R)setCol(me.pid,c);else send('h',{t:'col',pid:me.pid,c});return}
  if(d.hat!==undefined){const h=+d.hat;myHat=h;disk('hat',h);if(!me)drawLook();else if(R)setHat(me.pid,h);else send('h',{t:'col',pid:me.pid,h});return}
  if(d.clo!==undefined){const h=+d.clo;myClo=h;disk('clo',h);if(!me)drawLook();else if(R)setClo(me.pid,h);else send('h',{t:'col',pid:me.pid,o:h});return}
  if(d.lk){lkTab=d.lk;return drawLook()}
  if(d.team){if(R)moveTeam(d.team);else send('h',{t:'team',pid:me.pid});return}
  if(R&&!R.G&&!R.pre){if(d.sel){R.sel=d.sel;return push()}if(d.solo){R.solo=d.solo;return push()}if(d.pre!==undefined){const k0=R.sel==='escape'&&R.cfg.escape,t0=R.sel==='crowd'?R.cfg.crowd?.team:null;R.cfg[R.sel]=d.pre===''?{}:{...PRE[R.sel][1][+d.pre][1]};if(k0?.team)R.cfg.escape={...R.cfg.escape,team:k0.team,...(k0.copy?{copy:1}:{})};if(t0!=null)R.cfg.crowd={...R.cfg.crowd,team:t0};return saveCfg()}if(d.opt)return setOpt(d.opt,d.v)}
  if(d.do==='create'){const n=getName();if(n)hostNew(n)}
  else if(d.do==='leave')leave();
  else if(d.do==='mycol')colDlg();
  else if(d.do==='snd'){disk('snd',SND.on()?0:1);t.outerHTML=sndBtn();sfx('ok')}
  else if(d.do==='start')start();
  else if(d.do==='ok'&&V?.pre)meOk();
  else if(d.do==='prego'&&R?.pre)begin();
  else if(d.do==='preback'&&R?.pre){R.pre=null;push()}
  else if(d.do==='opts'){optOpen=!optOpen;render()}
  else if((d.do==='kall'||d.do==='knone')&&R&&!R.G){const c={...R.cfg.escape};KINDS.forEach((k,i)=>{if(d.do==='kall'||i===0)delete c[k];else c[k]=0});R.cfg.escape=c;saveCfg()}
  else if(d.do==='sit'){if(R)sit(R.players.find(p=>p.id===me.pid));else send('h',{t:'sit',pid:me.pid})}
  else if(d.do==='tshuf'&&R&&!R.G){shufTeams();push()}
  else if(d.do==='reteam'&&R){shufTeams();start()}
  else if(d.do==='again'&&R){const g=R.G;if(!g.all)R.solo=nextSolo(R,g);start()}
  else if(d.do==='tolobby'&&R){const g=R.G;if(!g.all)R.solo=nextSolo(R,g);R.G=null;seatAuto();push()}
  else if(d.do==='quit'){ask(R?'このゲームをやめて、部屋にもどりますか？（全員の画面がもどります）':'部屋を出ますか？',R?'やめる':'出る',()=>{if(R){R.G=null;seatAuto();push()}else leave()});if(R&&V.players.length>1)$('dlg').insertAdjacentHTML('beforeend','<button data-mb="open" style="margin-top:10px;width:100%">メンバーの管理（キック）</button>')}
  else if(d.do==='share'){const u=location.origin+location.pathname+'#'+V.room,tx=location.protocol==='file:'?`部屋コード：${V.room}`:u;
    const cp=()=>navigator.clipboard?.writeText(tx).then(()=>toast('コピーしました'),()=>toast(tx))??toast(tx);
    if(navigator.share&&matchMedia('(pointer:coarse)').matches&&location.protocol!=='file:')navigator.share({title:'よなよな遊戯室',text:`部屋コード：${V.room}`,url:u}).catch(()=>{});else cp()}
});
document.addEventListener('submit',e=>{const f=e.target.dataset?.f;if(!f)return;e.preventDefault();if(V?.g&&!V.watch)UI[V.g.g].tap(f,{},V.g)});
function ask(q,yes,f){$('dlg').innerHTML=`<p style="font-weight:700">${q}</p><div class="row" style="margin-top:16px"><button id="no">つづける</button><button id="yes" class="on2">${yes}</button></div>`;$('dlg').showModal();$('no').onclick=()=>$('dlg').close();$('yes').onclick=()=>{$('dlg').close();f()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!me)return;if(R)push(false);else send('h',{t:'join',pid:me.pid,name:me.name,col:getCol(),hat:getHat(),clo:getClo()});if(V?.g)try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}});
function boot(){const m=tab('me');const h=disk('host');
  if(m?.host&&h?.room===m.room){me=m;R=h;R.cfg=R.cfg||{};for(const p of R.players)if(p.col==null)p.col=freeCol(-1,p.id);if(R.G&&(!R.G.c||R.G.g==='thief'&&!R.G.at||R.G.g==='maze'&&!R.G.sw||R.G.g==='block'&&!R.G.tm||R.G.g==='path'&&!R.G.ml))R.G=null;R.acks=R.acks||{};if(rtOn())R.G.count=3;hostRun()}
  else if(m&&!m.host)joinRoom(m.room,m.name,m.pid);else render()}
