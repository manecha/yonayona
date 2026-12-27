/* ===== 停電の館：動くもの（炎、湯気、ほたる、時計、稲光）と、仕事の場所の小物 ===== */
// 仕事の小物：1マス48ピクセルで、(x,y) が仕事の場所
const YPROP={
 water(c,x,y){rr(c,x-14,y-30,26,22,5,'#4C9BE8','#101935',3);c.strokeStyle='#101935';c.lineWidth=4;c.beginPath();c.moveTo(x+12,y-22);c.lineTo(x+26,y-32);c.stroke();c.beginPath();c.arc(x-16,y-20,8,1.4,4.9);c.stroke()},
 piano(c,x,y){rr(c,x-20,y-14,40,14,7,'#8E2F42','#101935',3);c.fillStyle='#101935';c.fillRect(x-15,y,4,8);c.fillRect(x+11,y,4,8)},
 books(c,x,y){[['#E23D28',34,0],['#1D5BD8',28,9],['#FFCB2E',32,18]].forEach(([f,w,h])=>rr(c,x-w/2,y-10-h,w,10,2,f,'#101935',2.5))},
 scope(c,x,y){rr(c,x-24,y-26,48,22,2,'#1B2A66','#D9B36A',3);for(const[a,b]of[[-14,-18],[-4,-11],[7,-19],[16,-12]])circ(c,x+a,y+b,2.2,'#FFE27A')},
 plates(c,x,y){for(let i=0;i<4;i++){c.beginPath();c.ellipse(x,y-6-i*6,19,6,0,0,7);c.fillStyle=i%2?'#A9D5E8':'#fff';c.fill();c.strokeStyle='#101935';c.lineWidth=2.5;c.stroke()}},
 clock(c,x,y){rr(c,x-16,y-74,32,78,4,'#6B3B22','#101935',3);circ(c,x,y-56,11,'#F7EFD8','#D9B36A',3);rr(c,x-9,y-38,18,34,2,'#2E1A10','#D9B36A',2)},
 safe(c,x,y){rr(c,x-20,y-40,40,38,4,'#5B607E','#101935',3.5);circ(c,x,y-21,9,'#C7CFE2','#101935',2.5);c.strokeStyle='#101935';c.lineWidth=3;c.beginPath();c.moveTo(x,y-21);c.lineTo(x+6,y-27);c.stroke()},
 wash(c,x,y){rr(c,x-24,y-28,48,26,5,'#D5DCEB','#101935',3);rr(c,x-17,y-22,34,15,4,'#58B7D8','#101935',2);c.strokeStyle='#8797A7';c.lineWidth=5;c.beginPath();c.moveTo(x,y-28);c.lineTo(x,y-40);c.lineTo(x+10,y-40);c.lineTo(x+10,y-33);c.stroke()},
 wine(c,x,y){[-14,0,14].forEach((d,i)=>{rr(c,x+d-5,y-26,10,24,3,['#7A1F3A','#2E5C3A','#3B3570'][i],'#101935',2.5);c.fillStyle='#101935';c.fillRect(x+d-2,y-36,4,10)})},
 press(c,x,y){c.fillStyle='#8797A7';c.fillRect(x-4,y-22,8,22);circ(c,x,y-32,16,'#fff','#101935',3.5);c.strokeStyle='#3BC98A';c.lineWidth=5;c.beginPath();c.arc(x,y-32,11,3.6,5.8);c.stroke();c.strokeStyle='#E23D28';c.lineWidth=3;c.beginPath();c.moveTo(x,y-32);c.lineTo(x+7,y-39);c.stroke()},
 bed(c,x,y){rr(c,x-22,y-22,44,18,8,'#fff','#101935',3);c.strokeStyle='#A9B4D0';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y-17);c.lineTo(x-8,y-9);c.stroke()},
 candle(c,x,y){c.strokeStyle='#D9B36A';c.lineWidth=5;c.beginPath();c.moveTo(x-16,y-26);c.quadraticCurveTo(x-16,y-14,x,y-14);c.quadraticCurveTo(x+16,y-14,x+16,y-26);c.moveTo(x,y-30);c.lineTo(x,y);c.stroke();[-16,0,16].forEach(d=>rr(c,x+d-4,y-42,8,15,2,'#F7EFD8','#101935',2))},
 polish(c,x,y){rr(c,x-16,y-10,32,10,2,'#6B3B22','#101935',2.5);circ(c,x,y-26,15,'#FFCB2E','#101935',3);circ(c,x,y-26,8,null,'#C98A00',2.5)},
 mail(c,x,y){rr(c,x-24,y-12,48,12,2,'#8A5230','#101935',2.5);[[-12,'#E23D28'],[3,'#2FA36B']].forEach(([d,f])=>{rr(c,x+d-8,y-26,24,16,2,'#fff','#101935',2);circ(c,x+d+4,y-18,3,f)})},
 boxes(c,x,y){rr(c,x-24,y-24,26,24,2,'#C98240','#101935',3);rr(c,x+4,y-18,20,18,2,'#B5702A','#101935',3);rr(c,x-14,y-42,20,18,2,'#D99A5A','#101935',3);c.strokeStyle='#101935';c.lineWidth=2;c.beginPath();c.moveTo(x-11,y-24);c.lineTo(x-11,y);c.stroke()}};
// 床と壁の上に重ねる、部屋ごとの飾り（ぶつからない）
function yDeco(c,s){const rug=(x,y,w,h,a,b)=>{rr(c,x*s,y*s,w*s,h*s,10,a,b,5);rr(c,x*s+9,y*s+9,w*s-18,h*s-18,6,null,b,2)};
  rug(40.6,15.6,6,5.4,'#7A2E3A','#D9B36A');rug(41,29.2,6,4.6,'#4B3A86','#D9C8FF');rug(28.4,8.2,4.4,1.6,'#5A2E22','#D9B36A');rug(3.6,15.8,6.8,5.4,'#7A3322','#FFCB2E');rug(16.4,3.6,5.6,4.4,'#6E2F55','#FF8FBF');
  // かべの下の影と、部屋のすみの暗さ
  for(let y=0;y<YH;y++)for(let x=0;x<YW;x++){if(YM[y*YW+x]===1)continue;const w=(a,b)=>YM[(y+b)*YW+x+a]===1;if(w(0,-1)){const g=c.createLinearGradient(0,y*s,0,(y+.6)*s);g.addColorStop(0,'rgba(8,6,28,.5)');g.addColorStop(1,'rgba(8,6,28,0)');c.fillStyle=g;c.fillRect(x*s,y*s,s,s*.6)}for(const d of[-1,1])if(w(d,0)){const x0=d<0?x*s:(x+1)*s,g=c.createLinearGradient(x0,0,x0-d*s*.35,0);g.addColorStop(0,'rgba(8,6,28,.34)');g.addColorStop(1,'rgba(8,6,28,0)');c.fillStyle=g;c.fillRect(d<0?x*s:(x+.65)*s,y*s,s*.35,s)}}
  // 出入り口の敷居
  YDR.forEach(l=>l.forEach(i=>{const x=i%YW,y=Math.floor(i/YW);c.fillStyle='rgba(217,179,106,.55)';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(yRoom(x+a,y+b)>=0)c.fillRect(x*s+(a>0?s-5:0),y*s+(b>0?s-5:0),a?5:s,b?5:s)}))}
function yLive(c,u,X,Y,s,now,W,H){const t=now/1000,see=(x,y,r=2)=>{const a=X(x),b=Y(y);return a>-r*s&&a<W+r*s&&b>-r*s&&b<H+r*s},gl=(x,y,r,col,a)=>{const g=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*s);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,170,60,0)');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(X(x),Y(y),r*s,0,7);c.fill();c.globalAlpha=1},fl=(x,y,k)=>{const w=Math.sin(t*9+x*5)*.05,h=(.24+Math.sin(t*13+x)*.03)*k*s,a=X(x+w*.4),b=Y(y);c.fillStyle='#FF9A2E';c.beginPath();c.moveTo(a,b-h);c.quadraticCurveTo(a+h*.5,b-h*.2,a,b);c.quadraticCurveTo(a-h*.5,b-h*.2,a,b-h);c.fill();c.fillStyle='#FFF0A8';c.beginPath();c.arc(a,b-h*.25,h*.16,0,7);c.fill()},dark=F?.sb?.[0]==='dark',boil=F?.sb?.[0]==='boil';
  // 大広間の燭台：仕事を終えた人の分だけ、火がともる
  if(see(18.6,18.5)){const n=Math.min(3,F?.cn||0);if(n){gl(18.6,17.7,2.6,'rgba(255,190,90,.6)',.5+Math.sin(t*7)*.05);[0,-.33,.33].slice(0,n).forEach(d=>fl(18.6+d,17.62,1.1))}}
  // 暖炉がわりの柱時計のふり子、ピアノの音符
  if(see(32,18.5)){const a=Math.sin(t*2.6)*.35;c.strokeStyle='#D9B36A';c.lineWidth=Math.max(1.5,s*.05);c.beginPath();c.moveTo(X(32),Y(17.75));c.lineTo(X(32)+Math.sin(a)*s*.45,Y(17.75)+Math.cos(a)*s*.45);c.stroke();circ(c,X(32)+Math.sin(a)*s*.45,Y(17.75)+Math.cos(a)*s*.45,s*.1,'#FFCB2E','#101935',1.5)}
  // ボイラーの火と湯気
  if(see(32,31.5)){gl(32,32.2,boil?3.2:1.8,boil?'rgba(255,80,40,.8)':'rgba(255,150,50,.6)',.5+Math.sin(t*(boil?16:6))*.12);fl(31.8,32.5,boil?2:1.2);fl(32.2,32.5,boil?1.7:1);const n=boil?7:3;for(let i=0;i<n;i++){const q=(t*(boil?.9:.4)+i/n)%1;c.globalAlpha=(1-q)*.4;circ(c,X(31.4+i%3*.6+Math.sin(q*5+i)*.2),Y(30-q*2.2),s*(.12+q*.32),'#fff')}c.globalAlpha=1}
  if(see(35.5,29))for(let i=0;i<2;i++){const q=(t*.5+i/2)%1;c.globalAlpha=(1-q)*.3;circ(c,X(35.8+q*.3),Y(28.6-q),s*(.08+q*.16),'#fff')}c.globalAlpha=1;
  // 台所のなべ
  if(see(6,30.5))for(let i=0;i<3;i++){const q=(t*.45+i/3)%1;c.globalAlpha=(1-q)*.45;circ(c,X(5.9+Math.sin(q*4+i)*.15),Y(30.7-q*1.5),s*(.1+q*.25),'#fff')}c.globalAlpha=1;
  // 温室のほたる、天文室の星くず、ワイン蔵のほこり
  if(see(7,6,6))for(let i=0;i<9;i++){const x=7+Math.sin(t*.35+i*2.1)*4.3,y=6+Math.sin(t*.47+i*1.3)*3.3,a=.5+.5*Math.sin(t*2.2+i*1.7);gl(x,y,.35,'rgba(200,255,120,.9)',a);circ(c,X(x),Y(y),s*.045,'#EFFFB0')}
  if(see(44,6,6))for(let i=0;i<10;i++){const a=.5+.5*Math.sin(t*1.7+i*2.4);c.globalAlpha=a;circ(c,X(40.6+(i*2.71)%7),Y(2.4+(i*1.93)%7),s*.05,'#fff')}c.globalAlpha=1;
  if(see(25,18.5,6)&&!dark)gl(25,18.5,5.2,'rgba(255,210,120,.35)',.55+Math.sin(t*3)*.04);
  // 稲光：窓の外が光って、少しおくれて雷が鳴る
  u.ltn=u.ltn??t+9+Math.random()*12;if(t>u.ltn){u.lt0=t;u.ltn=t+16+Math.random()*22;if(V.g.phase==='walk'&&!V.g.over)setTimeout(()=>sfx('thunder'),500+Math.random()*700)}
  const e=t-(u.lt0||-9);u.ltk=e<.55?Math.max(0,(e<.12?1:e<.2?.2:1-(e-.2)/.35)):0;if(u.ltk){c.fillStyle=`rgba(190,215,255,${u.ltk*.4})`;c.fillRect(0,0,W,H)}}
