/* ===== 通信：無料の公開中継サーバーへ同時に送り、重複は捨てる。中身は部屋コードで暗号化 ===== */
const BROKERS=window.__BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>AB[b%32]).join('');
const enc=new TextEncoder,dec=new TextDecoder;
let clients=[],key,topic,seen=new Set;
const netUp=()=>clients.some(c=>c.connected);
function connect(room,sub,onmsg,onup){
  clients.forEach(c=>c.end(true));seen=new Set;
  const h=nacl.hash(enc.encode('onevstwo1:'+room));key=h.slice(0,32);
  topic='onevstwo1/'+[...h.slice(32,48)].map(b=>b.toString(16).padStart(2,'0')).join('')+'/';
  clients=BROKERS.map(u=>{
    const c=mqtt.connect(u,{clientId:'ov_'+rnd(14),reconnectPeriod:3000,connectTimeout:9000,keepalive:30,queueQoSZero:false});
    c.on('connect',()=>c.subscribe(topic+sub,()=>onup&&onup()));c.on('error',()=>{});
    c.on('message',(t,buf)=>{const b=new Uint8Array(buf);if(b.length<41)return;const id=b.slice(0,24).join();if(seen.has(id))return;seen.add(id);if(seen.size>4000)seen=new Set([...seen].slice(-2000));
      const o=nacl.secretbox.open(b.slice(24),b.slice(0,24),key);if(!o)return;let m;try{m=JSON.parse(dec.decode(o))}catch{return}onmsg(m)});
    return c});
}
function send(to,msg){if(!clients.length)return;const n=nacl.randomBytes(24),b=nacl.secretbox(enc.encode(JSON.stringify(msg)),n,key),out=new Uint8Array(24+b.length);out.set(n);out.set(b,24);
  for(const c of clients)if(c.connected)c.publish(topic+to,mqtt.Buffer?mqtt.Buffer.from(out):out)}
/* 端末どうしの直接通信（鬼ごっこ用）。つながらなければ上の中継を使う */
const ICE={iceServers:window.__BROKERS?[]:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
const dcs={};let hostDc=null;
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}}});
const dcOpen=d=>d&&d.readyState==='open';
const dcSend=(d,m)=>{if(!dcOpen(d))return false;try{d.send(JSON.stringify(m));return true}catch{return false}};
async function rtcOffer(pid,onmsg){try{
  if(rtcOffer.pc)rtcOffer.pc.close();const pc=rtcOffer.pc=new RTCPeerConnection(ICE),d=pc.createDataChannel('g',{ordered:false,maxRetransmits:0});
  d.onopen=()=>{hostDc=d};d.onclose=()=>{if(hostDc===d)hostDc=null};d.onmessage=e=>onmsg(JSON.parse(e.data));
  await pc.setLocalDescription(await pc.createOffer());await gathered(pc);send('h',{t:'rtc',pid,sdp:pc.localDescription.toJSON?pc.localDescription.toJSON():pc.localDescription})}catch{}}
async function rtcAnswer(pid,sdp,onmsg){try{
  if(dcs[pid]?.pc)dcs[pid].pc.close();const pc=new RTCPeerConnection(ICE);dcs[pid]={pc,d:null};
  pc.ondatachannel=e=>{const d=e.channel;dcs[pid].d=d;d.onmessage=e=>onmsg({...JSON.parse(e.data),pid})};
  await pc.setRemoteDescription(sdp);await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);send('p/'+pid,{t:'rtc',sdp:pc.localDescription.toJSON?pc.localDescription.toJSON():pc.localDescription})}catch{}}
