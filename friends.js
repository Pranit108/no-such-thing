/* ---------- friends ---------- */
/* Two players who both say yes, during a game or after it, become friends. There are no accounts: every browser has its own pair of keys (ECDH).
   Two friends work out one shared key that is never sent, so nobody else can read what they send or pretend to be one of them.
   Everyone has an inbox on the same public relays as the matches. A friend leaves one note there, always the newest one:
   name, character, whether they are on, and the messages the other side has not confirmed yet. The relay holds it while the other is away */
const FBOX="nosuchthing/f1/",FMAX=50,FHOLD=30,FAWAY=75000;
const F0={me:null,list:[],asked:[],reqs:[],block:[],no:[],seq:0};
const frLoad=()=>{const o=store("nst-friends"),F=Object.assign({},F0,o&&typeof o=="object"&&!Array.isArray(o)?o:{});for(const k of["list","asked","reqs","block","no"])F[k]=(Array.isArray(F[k])?F[k]:[]).filter(x=>x&&typeof x=="object");F.seq=+F.seq||0;return F};
let F=frLoad(),fnet=null,frFor=null,frPage=null;
const frSave=()=>store("nst-friends",F),frOf=k=>F.list.find(x=>x.k===k),frSeen=new Map,frKeys=new Map,frLost=new Map,frShown=new Set;
const okKey=k=>typeof k=="string"&&/^[A-Za-z0-9+/]{87}=$/.test(k),okTok=s=>typeof s=="string"&&/^[a-z2-9]{16}$/.test(s);
const frStamp=()=>F.seq=max(now(),F.seq+1);
const myName=()=>tidy(ME.n,12)||shortName(ME.f);
const frUp=k=>{const s=frSeen.get(k);return!!s&&s.on>0&&now()-s.at<FAWAY&&!!fnet},frCount=()=>F.reqs.length+F.list.reduce((n,x)=>n+(x.un|0),0);
/* a game is running, so nothing here may end it. While a friend link waits for its player there is no game yet */
const frPlaying=()=>!!cine||pIn()||!!(net&&!net.over&&(net.log.length||net.rnd||net.join))||!!(duel&&!duel.over)||!!(run&&!run.over)||!!ride&&ride.res.length<5;
/* a game with nobody else in it stops while the friends page is open. These three run by the real clock, so they can't */
const frHold=()=>!!frPage&&$("sheet").open&&frPlaying()&&!net&&!pIn()&&!["cabaret","race","rare","globe"].includes(car?.id);
/* a moment when a pop-up would not spoil a game */
const frFree=()=>!cine&&!tutOn&&!pIn()&&!(net&&!net.over)&&!(duel&&!duel.over)&&!(run&&!run.over)&&!ride;

/* --- keys --- */
const EC={name:"ECDH",namedCurve:"P-256"},aesOf=async s=>crypto.subtle.importKey("raw",await digest(s),"AES-GCM",false,["encrypt","decrypt"]);
async function frMe(){
 if(F.me)return F.me;const p=await crypto.subtle.generateKey(EC,true,["deriveBits"]),k=b64(new Uint8Array(await crypto.subtle.exportKey("raw",p.publicKey))),j=await crypto.subtle.exportKey("jwk",p.privateKey);
 /* another tab may have been quicker */
 const o=frLoad();if(o.me)F=o;if(!F.me){F.me={k,j};frSave()}return F.me;
}
const boxOf=async k=>FBOX+hex((await digest("nst inbox "+k)).slice(0,12));
/* what two friends share: the lock, the name of the note each one leaves, and where the other one's inbox is */
function frKey(k){
 if(!frKeys.has(k)){const p=(async()=>{const me=await frMe(),mine=await crypto.subtle.importKey("jwk",me.j,EC,false,["deriveBits"]),pub=await crypto.subtle.importKey("raw",un64(k),EC,false,[]);
  const s=hex(new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:pub},mine,256))),slot=async to=>hex((await digest("nst note "+s+to)).slice(0,10));
  return{aes:await aesOf("nst friend "+s),out:await slot(k),in:await slot(me.k),box:await boxOf(k)}})();frKeys.set(k,p);p.catch(()=>frKeys.delete(k))}
 return frKeys.get(k);
}
const seal_=async(aes,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},aes,enc.encode(JSON.stringify(o)))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);return m};
const open_=async(aes,p)=>JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:p.slice(0,12)},aes,p.slice(12))));

/* --- being on --- */
async function frOn(){
 if(!ONLINE||fnet||!F.me||!F.list.length&&!F.asked.length)return;
 const L=fnet={relays:[],tick:0,hi:0},box=await boxOf(F.me.k);if(fnet!==L)return;
 L.relays=RELAYS.map(x=>{const r=relay(x,"nsf"+code().slice(0,8),box,(t,p)=>frHear(L,t,p),()=>{if(r&&r.ok){L.hi=now();for(const x of F.list)frSend(x.k,{hi:1})}frDraw()});return r});
 L.tick=setInterval(()=>{const all=now()-L.hi>120000;if(all)L.hi=now();for(const x of F.list)if(all||frUp(x.k))frSend(x.k,all?{hi:1}:{});frDraw();frAsk()},20000);
}
function frOff(){const L=fnet;if(!L)return;for(const x of F.list)if(frUp(x.k))frSend(x.k,{on:0});fnet=null;clearInterval(L.tick);frSeen.clear();setTimeout(()=>L.relays.forEach(r=>r.stop()),500)}
/* the match or party on this phone that still has a seat for a friend, and the friends I have invited to it. chosen: picked before the link was made */
const frRoom=()=>net&&!net.role&&!net.log.length&&!net.rnd&&!net.bot?{key:net.key,mode:net.mode,pro:net.pro?1:0}:pty&&pty.in&&pty.S&&pty.S.list.filter(u=>!isAI(u)).length<PMAX?{key:pty.key,pro:pty.S.pro?1:0,party:1}:null;
let frGuests={key:"",who:new Set};const frChosen=new Set;
const frInv=k=>{const R=frRoom();return R&&frGuests.key===R.key&&frGuests.who.has(k)?R:null};
function frCall(k){const R=frRoom();if(!R||!frOf(k))return;if(frGuests.key!==R.key)frGuests={key:R.key,who:new Set};frGuests.who.add(k);frSend(k);frDraw()}
/* the link has just been made: invites everybody who was chosen for it */
function frOpen(){const L=[...frChosen];frChosen.clear();L.forEach(frCall)}
/* the seat is taken, or the match or party is closed: takes the invites back */
function frClose(){if(!frGuests.key||frRoom()?.key===frGuests.key)return;const L=[...frGuests.who];frGuests={key:"",who:new Set};L.forEach(k=>frSend(k));frDraw()}
/* friends in the same party see that they are both there. The note holds a fingerprint of the party, which nobody can join with */
const frParty=async()=>{const P=pty;if(!P||!P.in)return"";return P.fp??=hex((await digest("nst here "+P.key)).slice(0,8))};
const frHere=k=>!!(pty&&pty.in&&pty.fp&&frUp(k)&&frSeen.get(k).rm===pty.fp);let frAt=null;
/* leaves my newest note for a friend. hold: the relay keeps it until the next one */
async function frSend(k,more={},hold){
 const L=fnet,x=frOf(k);if(!L||!x)return;const rm=await frParty();
 const o={a:frStamp(),n:myName(),f:ME.f,id:ME.id,lk:myLook(),fl:flOk(ME.fl),ab:myAb(),on:net||duel||pIn()?2:1,rm,out:x.out||[],got:x.in||0,...(R=>({inv:R&&!R.party?R:null,pin:R&&R.party?R:null}))(frInv(k)),...more};frSave();
 try{const K=await frKey(k),p=await seal_(K.aes,o);for(const r of L.relays){r.send("",p,false,K.box+"/h/"+K.out);if(hold)r.send("",p,true,K.box+"/s/"+K.out)}}catch{}
}
async function frHear(L,t,p){
 if(fnet!==L||!p.length||p.length>20000)return;const[kind,slot]=t.split("/");
 if(kind=="r")return frYes(slot,p);if(kind!="h"&&kind!="s")return;
 for(const x of F.list){let K;try{K=await frKey(x.k)}catch{continue}if(K.in!==slot)continue;let o;try{o=await open_(K.aes,p)}catch{return}if(fnet===L)frNote(x.k,o,kind=="h");return}
 /* a note from somebody whose yes has not arrived yet */
 if(F.asked.length&&frLost.size<40)frLost.set(slot,p);
}
function frNote(k,o,live){
 const x=frOf(k);if(!x||!o||!(+o.a>(x.at||0))||+o.a>now()+864e5*2)return;x.at=+o.a;
 if(o.gone){F.list=F.list.filter(y=>y!==x);frSeen.delete(k);frSave();if(frPage===k)frList();return frDraw()}
 const was=frUp(k),n=tidy(o.n,12);if(n)x.n=n;x.f=cl(o.f|0,0,CH.length-1);x.lk=cleanLook(o.lk);x.fl=flOk(o.fl);x.ab=cleanAb(o.ab);x.id=tidy(o.id,16);
 const left=(x.out||[]).length;x.out=(x.out||[]).filter(m=>m.i>(+o.got||0));let fresh=0;
 if(Array.isArray(o.out))for(const m of o.out.slice(-FHOLD)){const i=+m?.i||0,s=tidy(m?.m,200);if(i<=(x.in||0)||!s)continue;x.in=i;x.talk=[...(x.talk||[]),{m:s,at:min(i,now())}].slice(-100);fresh++}
 if(live){const q=o.pin||o.inv,v=q&&okTok(q.key)?{key:q.key,mode:!o.pin&&carOf(q.mode)?.versus?q.mode:"",pro:!!q.pro,party:!!o.pin}:null;frSeen.set(k,{at:now(),on:cl(o.on|0,0,2),inv:v,rm:tidy(o.rm,16)})}
 if(fresh){const open=frPage===k&&$("sheet").open&&!document.hidden;if(!open){x.un=(x.un|0)+fresh;if(document.hidden)document.title="New message! No Such Thing";if(!cine&&!tutOn&&!$("sheet").open){toast(x.n+" sent you a message.",4);tone(700,.07,.1);tone(930,.07,.1,"triangle",.08)}}else tone(700,.05,.08)}
 frSave();if(fresh)frSend(k,{},true);else if(live&&(o.hi||!was&&o.on))frSend(k);
 if(frPage===k&&(fresh||left!==x.out.length))frTalk(x);frDraw();frAsk();
}

/* --- asking, saying yes, saying no --- */
/* the people in this match or party who are not friends yet. can: their game is new enough to get a request */
function frMates(){
 const L=[],N=net,P=pty;
 if(N&&N.peer&&!N.bot)L.push({id:N.peer.id,n:N.peer.n,f:N.peer.f,lk:N.peer.lk,can:!!N.peer.fv,sent:!!N.fq,ask:()=>frAskFor(N)});
 else if(P&&P.in&&P.S)for(const u of P.S.list){const h=P.hear[u],p=P.S.pl[u];if(u!==P.u&&!isAI(u)&&h&&!h.bye&&p)L.push({id:h.id,n:p.n,f:p.f,lk:p.lk,can:!!h.fk,sent:!!P.fq?.[u],ask:()=>frAskIn(P,u)})}
 return L.filter(m=>m.can&&!F.list.some(x=>x.id===m.id));
}
/* a new request, with a one-time word that the answer is locked with. Or a yes, if they have asked me already */
async function frNew(p,still){
 if(F.list.length>=FMAX)return toast(`You have ${FMAX} friends. Remove one first.`,4);
 const me=await frMe();if(!still())return;const r=F.reqs.find(r=>r.id===p.id);if(r)return frAccept(r);
 const q={k:me.k,tk:code(),a:frStamp()};F.asked=[...F.asked.filter(x=>now()-x.at<2592e6),{tk:q.tk,n:p.n,f:p.f,id:p.id,at:now()}].slice(-30);F.block=F.block.filter(b=>b.id!==p.id);frSave();frOn();return q;
}
/* in a match the request goes through the match itself */
async function frAskFor(N){const q=await frNew(N.peer,()=>net===N&&N.peer&&!N.fq);if(!q)return;N.fq=q;keep(N);beat(N);share(N);frRow();frDraw()}
/* everybody in a party can read what is sent there, so a request is locked for one player, with a key each phone makes for this party */
async function frAskIn(P,u){
 const h=P.hear[u],s=P.S?.pl[u];if(!h||!s)return;const q=await frNew({n:s.n,f:s.f,id:h.id},()=>pty===P&&!P.fq?.[u]);if(!q)return;
 (P.fq??={})[u]=q;frDraw();await frLock(P,u);pBeat(P);
}
async function frPtyKey(P){const p=await crypto.subtle.generateKey(EC,false,["deriveBits"]);P.fkS=p.privateKey;P.fk=b64(new Uint8Array(await crypto.subtle.exportKey("raw",p.publicKey)));if(pty===P)pBeat(P)}
const frPtyAes=async(P,k)=>aesOf("nst party ask "+hex(new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:await crypto.subtle.importKey("raw",un64(k),EC,false,[])},P.fkS,256))));
async function frLock(P,u){
 const q=P.fq?.[u],k=P.hear[u]?.fk;if(!q||!k||!P.fkS||P.fqS?.[u]?.to===k)return;
 try{const s=b64(await seal_(await frPtyAes(P,k),q));(P.fqS??={})[u]={to:k,s}}catch{}
}
/* the locked requests that go out with everything else I say in the party */
const frOut=P=>{const o={};for(const u in P.fqS||{})if(P.S?.pl[u]&&!F.list.some(x=>x.id===P.hear[u]?.id))o[u]=P.fqS[u].s;return o};
/* called for everything another player sends in a party */
async function frPtyHear(P,u,o){
 const h=P.hear[u];frLock(P,u);const s=o.q&&typeof o.q=="object"&&Object.hasOwn(o.q,P.u)?o.q[P.u]:null;
 if(typeof s!="string"||s.length>900||!h.fk||!P.fkS||!P.in)return;const id=h.fk+s;P.fqGot??=new Set;if(P.fqGot.has(id))return;P.fqGot.add(id);
 let q;try{q=await open_(await frPtyAes(P,h.fk),un64(s))}catch{return}
 const p=P.S?.pl[u];if(pty===P&&!isAI(u))frGot(q,{n:p?.n||h.n||"Player",f:p?p.f:h.f,id:h.id},!!P.fq?.[u]);
}
/* called for everything the other page in a match sends */
function frPeer(N,o){
 const q=o.fq;N.peer.fv=!!o.fv;if(N.peer.fv!==N.fv_){N.fv_=N.peer.fv;frRow()}
 if(q&&N.fqSeen!==q.tk){N.fqSeen=q.tk;frGot(q,N.peer,!!N.fq)}
}
/* a request from p. asked: I have asked them too, so that is a yes */
function frGot(q,p,asked){
 if(!q||!okKey(q.k)||!okTok(q.tk)||q.k===F.me?.k||F.no.some(x=>x.tk===q.tk))return;
 if(F.block.some(b=>b.k===q.k||b.id===p.id)||frOf(q.k))return;
 const r={k:q.k,tk:q.tk,a:+q.a||0,n:p.n,f:p.f,id:p.id,at:now()};
 if(asked)return frAccept(r);F.reqs=[...F.reqs.filter(x=>x.k!==q.k),r].slice(-30);frSave();frDraw();frRow();frAsk();
}
function frAdd(k,n,f,id,a){
 if(!frOf(k)&&F.list.length<FMAX)F.list.push({k,n:tidy(n,12)||"Friend",f:cl(f|0,0,CH.length-1),id:tidy(id,16),at:+a||0,in:0,out:[],talk:[],un:0,since:now()});
 F.reqs=F.reqs.filter(r=>r.k!==k);F.block=F.block.filter(b=>b.k!==k&&b.id!==id);frSave();
 frKey(k).then(K=>{const p=frLost.get(K.in);frLost.delete(K.in);if(p)open_(K.aes,p).then(o=>o.gone||frNote(k,o,false)).catch(()=>{});frSend(k,{hi:1},true)}).catch(()=>{});
}
async function frAccept(r){
 if(F.list.length>=FMAX)return toast(`You have ${FMAX} friends. Remove one first.`,4);
 const me=await frMe();try{await frKey(r.k)}catch{F.reqs=F.reqs.filter(x=>x.k!==r.k);frSave();return frDraw()}
 frAdd(r.k,r.n,r.f,r.id,r.a);await frOn();
 const L=fnet,slot=hex((await digest("nst yes "+r.tk)).slice(0,10)),p=await seal_(await aesOf("nst ask "+r.tk),{k:me.k,n:myName(),f:ME.f,id:ME.id,a:F.seq-1}),to=await boxOf(r.k)+"/r/"+slot;
 /* the relays may still be connecting when this is the first friend */
 const put=(i=0)=>{if(fnet!==L)return;let left=false;for(const x of L.relays)if(!x.yes_?.has(to)){if(x.ok){x.send("",p,true,to);(x.yes_??=new Set).add(to)}else left=true}if(left&&i<40)setTimeout(put,500,i+1)};if(L)put();
 toast(`You and ${r.n} are friends now.`,4);[659,784,988].forEach((f,i)=>tone(f,.12,.1,"triangle",i*.08));frCard();frDraw();frRow();
}
/* the answer to a request of mine */
async function frYes(slot,p){
 for(const q of[...F.asked]){if(hex((await digest("nst yes "+q.tk)).slice(0,10))!==slot)continue;
  let o;try{o=await open_(await aesOf("nst ask "+q.tk),p)}catch{return}if(!okKey(o.k)||o.k===F.me.k||!F.asked.some(x=>x.tk===q.tk))return;
  F.asked=F.asked.filter(x=>x.tk!==q.tk);const had=!!frOf(o.k);frAdd(o.k,o.n,o.f,o.id,o.a);
  if(!had&&frOf(o.k)){const m=`${frOf(o.k).n} said yes. You are friends now.`;if(!cine&&!$("sheet").open)toast(m,5);$("live").textContent=m;[659,784,988].forEach((f,i)=>tone(f,.12,.1,"triangle",i*.08))}
  frDraw();return frRow()}
}
/* they are not told */
function frNo(r,block){F.reqs=F.reqs.filter(x=>x.k!==r.k);F.no=[...F.no,{tk:r.tk}].slice(-40);if(block)frBan(r);frSave();frCard();frDraw();frRow()}
const frBan=x=>F.block=[...F.block.filter(b=>b.k!==x.k),{k:x.k,id:x.id,n:x.n,f:x.f}].slice(-200);
async function frDrop(k,block){
 const x=frOf(k);if(!x)return;await frSend(k,{gone:1,out:[],inv:null,pin:null,on:0},true);F.list=F.list.filter(y=>y.k!==k);if(block)frBan(x);frSeen.delete(k);frSave();frList();frDraw();frRow();
}

/* --- on the end screen --- */
function frRow(){
 const N=net,B=$("body");let d=$("frow");if(!N||!N.over||!N.peer||!duel||duel.mode!="net"||!B.querySelector("#rm,.look"))return d?.remove();
 const P=N.peer,n=duel.P[1].n,x=F.list.find(x=>x.id===P.id),r=F.reqs.find(r=>r.id===P.id);if(!d){d=el("div");d.id="frow"}
 const key=x?"f"+x.n:r?"r":(N.fq?"a":P.fv?"n":"")+(P.ab?.length?"+":"");if(d.dataset.k!==key||!d.isConnected){d.dataset.k=key;d.replaceChildren();
  const b=(t,c,f,off)=>{const q=el("button",c,t);q.disabled=!!off;q.onclick=()=>{tone(520,.06,.1);f()};d.append(q)};
  if(x)b(`Message ${x.n}`,"",()=>frChat(x.k));
  else if(r){d.append(el("span","",n+" wants to be your friend"));b("Accept","yes",()=>frAccept(r));b("Decline","",()=>frNo(r))}
  else if(N.fq)b("Friend request sent","",()=>{},true);
  else if(P.fv)b(`Add ${n} as a friend`,"yes",()=>frAskFor(N));
  if(P.ab?.length)b(`About ${plain_({n,f:P.f}).n}`,"",()=>aboutPage(plain_({n,f:P.f}).n,P));
  if(key){const a=B.querySelector(".look")||$("rm");a.before(d)}else d.remove();fit()}
}

/* --- the small card at the top: a request or an invite --- */
function frCard(){$("fcard").hidden=true;$("fcard").dataset.k=""}
const frTold=new Set;
function frAsk(){
 frClose();frDraw();
 /* in a game a request is only a short line at the top. The button keeps its number until it is answered */
 if(!frFree()&&!cine&&!tutOn&&!$("sheet").open){const r=F.reqs.find(r=>!frTold.has(r.tk)&&now()-r.at<6e5);if(r){frTold.add(r.tk);const m=`${r.n} wants to be your friend. Tap the friends button to answer.`;toast(m,5);$("live").textContent=m;tone(660,.1,.08)}}
const at=pIn()&&pty.in?pty.key:"";if(at!==frAt){if(frAt!==null)for(const x of F.list)if(frUp(x.k))frSend(x.k);frAt=at;frParty().then(frDraw)}
 const C=$("fcard");let on=null;
 for(const x of F.list){const v=frUp(x.k)&&!frHere(x.k)&&frSeen.get(x.k).inv;if(v&&!frShown.has(v.key)){on={k:v.key,x,t:`${x.n} invites you to ${frWhat(v)}.`,yes:["Join",()=>frJoin(x.k)],no:["Not now",()=>frShown.add(v.key)]};break}}
 if(!on){const r=F.reqs.find(r=>!frShown.has(r.tk)&&!(net&&net.over&&net.peer?.id===r.id));if(r)on={k:r.tk,x:r,t:`${r.n} wants to be your friend.`,yes:["Accept",()=>{frShown.add(r.tk);frAccept(r)}],no:["Decline",()=>{frShown.add(r.tk);frNo(r)}]}}
 if(!on||!frFree()||$("sheet").open||$("book").open)return frCard();if(C.dataset.k===on.k)return;C.dataset.k=on.k;
 const b=([t,f],c)=>{const q=el("button",c,t);q.onclick=()=>{audio();tone(520,.06,.1);frCard();f();frAsk()};return q};
 C.replaceChildren(face_(on.x.f,"",on.x.lk),el("p","",on.t),b(on.no,""),b(on.yes,"yes"));C.hidden=false;tone(660,.1,.1);tone(880,.14,.1,"triangle",.1);
}
function frJoin(k){const v=frSeen.get(k)?.inv;if(!v||!frUp(k)){toast("This invite has ended.",4);return}frShown.add(v.key);if($("sheet").open)$("sheet").close();home();if(v.party){history.replaceState(null,"","#party-"+v.key);openParty()}else{history.replaceState(null,"","#play-"+v.key);visit(v.key)}}
const frWhat=v=>v.party?`${v.pro?"a Pro mode":"a"} party`:"play "+gameName(gameOf(v.mode,v.pro));
/* into the match or party that is open here, or else into a new match */
function frInvite(k){if(frRoom())return frCall(k);if($("sheet").open)$("sheet").close();audio();home();frFor=k;invite()}

/* --- the friends page --- */
const frState=x=>{const v=frUp(x.k)&&frSeen.get(x.k);return!v?"Offline":frHere(x.k)?"In your party":v.inv?"Invites you to "+frWhat(v.inv):v.on==2?"Online, in a game":"Online"};
function frButton(){const b=$("friB"),n=frCount(),mt=frMates(),add=mt.find(m=>!m.sent),u=F.list.filter(x=>frUp(x.k)).length,d=b.querySelector("i"),l=b.querySelector("b");d.hidden=!n&&!add;d.className=n?"":"add";d.textContent=n>9?"9+":n||"+";l.hidden=!u;l.textContent=u;$("game").classList.toggle("hasfr",!!(F.list.length||F.reqs.length||mt.length));b.setAttribute("aria-label",`Friends. ${u} online${n?`, ${n} new`:""}${add?". You can add "+add.n:""}`)}
/* the row of friends on the pages where a link is made (before) and shown (after). before: a tap chooses them, and the invite goes out with the link */
function frStrip(before){const d=el("div");d.id="frpick";d.dataset.b=before?1:"";setTimeout(frPick);return d}
function frPick(){
 const d=$("frpick");if(!d)return;const before=!!d.dataset.b,on=k=>before?frChosen.has(k):!!frInv(k),up=F.list.filter(x=>frUp(x.k)),L=up.filter(x=>!frHere(x.k)).sort((a,b)=>a.n.localeCompare(b.n)),key=JSON.stringify([F.list.length,up.length,L.map(x=>[x.k,x.n,x.f,x.lk,on(x.k)])]);
 if(d.dataset.k===key)return;d.dataset.k=key;const was=d.querySelector(".frgo")?.scrollLeft||0;d.replaceChildren();d.hidden=!F.list.length||!!up.length&&!L.length;if(d.hidden)return;
 d.append(el("span","",L.length?"Invite your friends":"Your friends are offline now. You can send them the link."));
 if(L.length){const r=el("div","frgo");for(const x of L){const y=on(x.k),b=el("button","","",face_(x.f,"",x.lk),el("span","",x.n),el("b","",y?before?"Chosen":"Invited":"Invite"));b.setAttribute("aria-pressed",y);b.disabled=y&&!before;
   b.onclick=()=>{tone(620,.06,.1);if(before){y?frChosen.delete(x.k):frChosen.add(x.k);frPick()}else frCall(x.k)};r.append(b)}d.append(r);r.scrollLeft=was}
 fit();
}
/* the Invite to play button in a chat */
function frPlayB(k){const b=$("frplay");if(!b)return;const y=!!frInv(k);b.textContent=y?"Invited":pIn()?"Invite to party":"Invite to play";b.disabled=y||!frUp(k)||frHere(k)||frPlaying()&&!frRoom()}
function frDraw(){frPick();frButton();if($("sheet").open&&frPage==="list"&&$("frlist"))frFill();else if(frPage&&frPage!=="list"&&$("frst")){const x=frOf(frPage);if(x){$("frst").textContent=frState(x);frPlayB(frPage)}}}
/* --- during a game: the page opens lower, so the score stays in sight, and one line says what the game is doing --- */
let frTurn=false,frBusy=false;
function frGame(){
 const S=$("sheet"),on=frBusy=frPlaying();clearInterval(frGame.id);frTurn=false;$("toast").hidden=true;S.classList.toggle("ingame",on);if(!on)return;
 const b=el("button","","",el("b"),el("span"));b.id="frgame";b.onclick=()=>S.close();S.querySelector("header").after(b);frNow(true);frGame.id=setInterval(frNow,250);
}
function frNow(first){
 const b=$("frgame");if(!b||!$("sheet").open)return clearInterval(frGame.id);
 if(!frPlaying()){clearInterval(frGame.id);b.remove();frBusy=false;$("sheet").classList.remove("ingame");return frDraw()}
 const hold=frHold();let need,s=null,m="";
 if(pIn()){need=!!pty.S&&pNeeds();s=need?max(0,Math.ceil((pty.dl-now())/1000)):null;m=$("body").querySelector("h2")?.textContent||""}
 else if(cine)need=!!$("cine").querySelector("button");
 else if($("pg"))need=true;
 else{const g=gameNow();need=g.need;s=g.s;m=(g.w?g.w+": ":"")+g.m}
 const txt=hold?"Game paused":need?"Your turn"+(s!=null?" "+s:""):"Game running",x=b.children;
 if(x[0].textContent!==txt)x[0].textContent=txt;if(x[1].textContent!==m)x[1].textContent=m;
 b.className=need&&!hold?"turn"+(s!=null&&s<=10?" hot":""):"";b.setAttribute("aria-label",txt+". Back to the game");
 if(need&&!frTurn&&first!==true&&!hold){tone(880,.1,.1);tone(1175,.14,.1,"triangle",.1);$("live").textContent="It's your turn in the game."}frTurn=need;
}
function frList(){frPage="list";sheet("Friends").append(el("div","fr_","",Object.assign(el("div"),{id:"frlist"})));frGame();frFill()}
function frFill(){
 const D=$("frlist"),L=[...F.list].sort((a,b)=>frUp(b.k)-frUp(a.k)||(b.un|0)-(a.un|0)||a.n.localeCompare(b.n)),play=frPlaying(),room=frRoom(),mt=frMates().filter(m=>!F.reqs.some(r=>r.id===m.id)),key=JSON.stringify([play,mt.map(m=>[m.id,m.n,m.f,m.lk,m.sent]),room?.key,[...frGuests.who],F.reqs.map(r=>r.k),F.block.map(b=>b.k),L.map(x=>[x.k,x.n,x.f,x.lk,x.fl,x.un,frState(x)])]);if(D.dataset.k===key)return;D.dataset.k=key;D.replaceChildren();
 const btn=(t,c,f,l)=>{const b=el("button",c,t);if(l)b.setAttribute("aria-label",l);b.onclick=()=>{tone(520,.06,.1);f()};return b};
 if(F.reqs.length){D.append(el("h3","","Friend requests"));for(const r of F.reqs)D.append(el("div","frq","",face_(r.f),el("span","",r.n),btn("Accept","yes",()=>frAccept(r)),btn("Decline","",()=>frNo(r)),btn("Block","",()=>frNo(r,true))))}
 if(mt.length){D.append(el("h3","","Playing with you now"));for(const m of mt){const b=btn(m.sent?"Request sent":"Add friend",m.sent?"":"yes",()=>{b.disabled=true;m.ask()},m.sent?"":`Add ${m.n} as a friend`);b.disabled=m.sent;D.append(el("div","frq","",face_(m.f,"",m.lk),el("span","",m.n),b))}}
 if(L.length){D.append(el("h3","",`Your friends (${L.length})`));
  for(const x of L){const up=frUp(x.k),v=up&&frSeen.get(x.k).inv,b=btn(null,"frm",()=>frChat(x.k),`${x.n}, ${frState(x)}. Open chat`);b.append(face_(x.f,up?"on":"",x.lk),el("span","","",el("b","",x.n+" ",flag(x.fl)),el("small",up?"on":"",frState(x))));if(x.un)b.append(el("i","",x.un>9?"9+":x.un));
   D.append(el("div","frq","",b,v&&!play?btn("Join","yes",()=>frJoin(x.k)):frInv(x.k)?btn("Invited","",()=>frChat(x.k)):up&&(room||!play)&&!frHere(x.k)?btn("Invite","yes",()=>frInvite(x.k),"Invite "+x.n):btn("Chat","",()=>frChat(x.k),"Chat with "+x.n)))}}
 else D.append(el("p","lead","You have no friends here yet."),el("ol","steps","",el("li","","Play an online match or a party."),el("li","","During the game, tap the friends button, then Add friend."),el("li","","When they accept, you can chat and invite each other to games.")));
 if(play&&!room&&L.length)D.append(el("p","note","You can invite or join a friend when your game ends."));
 D.append(el("p","note","Friends can see your name and when you are online. Your friends are saved in this browser. To take them to a new phone, use the code on your player card."));
 if(F.block.length){const d=el("details","move","",el("summary","",`Blocked (${F.block.length})`));for(const b of F.block)d.append(el("div","frq","",face_(b.f|0),el("span","",b.n),btn("Unblock","",()=>{F.block=F.block.filter(x=>x.k!==b.k);frSave();frFill()})));D.append(d)}
}
function frChat(k){
 const x=frOf(k);if(!x)return frList();frPage=k;x.un=0;frSave();frButton();
 const S=sheet(x.n),st=Object.assign(el("small","",frState(x)),{id:"frst"}),back=el("button","frback","Back");back.onclick=()=>frList();S.querySelector("header").prepend(back);S.querySelector("h2").append(" ",flag(x.fl),st);
 const play=el("button","yes","Invite to play"),more=el("button","","Remove or block"),f=el("form","frsay"),i=el("input","f"),go=el("button","yes"),M=Object.assign(el("div"),{id:"frmsgs"});
 play.id="frplay";play.onclick=()=>frInvite(k);more.onclick=()=>{
  const b=(t,g)=>{const q=el("button","",t);q.onclick=g;return q},bar=S.querySelector(".frbar");
  bar.replaceChildren(b("Cancel",()=>frChat(k)),b("Remove",()=>frDrop(k)),b("Block",()=>frDrop(k,true)));M.replaceChildren(el("p","sys_",`Remove: ${x.n} is no longer your friend, and this chat is deleted here. Block: ${x.n} also can't send you friend requests.`))};
 Object.assign(i,{maxLength:200,placeholder:"Write a message",autocomplete:"off",enterKeyHint:"send"});i.setAttribute("aria-label","Message to "+x.n);M.setAttribute("aria-live","polite");
 go.setAttribute("aria-label","Send");if(cleanAb(x.ab).length){const b=el("button","","About");b.onclick=()=>aboutPage(x.n,x);setTimeout(()=>play.after(b))}go.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4l18 8-18 8 3-8z"/></svg>';f.append(i,go);f.onsubmit=e=>{e.preventDefault();const y=frOf(k),m=tidy(i.value,200);if(!m||!y)return;
  if((y.out||[]).length>=FHOLD){const p=el("p","sys_",`${y.n} has ${FHOLD} messages waiting. You can send more when they have seen them.`);M.append(p);M.scrollTop=M.scrollHeight;return}
  i.value="";tone(700,.05,.08);const at=max(now(),((y.talk||[]).at(-1)?.i||0)+1);y.out=[...(y.out||[]),{i:at,m}];y.talk=[...(y.talk||[]),{me:1,m,i:at,at:now()}].slice(-100);frSave();frSend(k,{},true);frTalk(y)};
 S.append(el("div","fr_ frchat","",el("div","frbar","",play,more),M,f));frPlayB(k);frGame();frTalk(x);
}
function frTalk(x){
 const M=$("frmsgs");if(!M)return;M.replaceChildren();const L=x.talk||[];
 M.append(el("p","sys_",`Only you and ${x.n} can read this chat. Do not send phone numbers, addresses or passwords.`));
 if(!L.length)M.append(starters(x,m=>{const i=document.querySelector(".frsay input");i.value=m;i.form.requestSubmit()}));
 let was="";for(const m of L){const d=day(m.at);if(d!==was){was=d;M.append(el("p","sys_",d))}M.append(el("p",m.me?"me":"",m.m))}
 const last=L.at(-1);if(last?.me)M.append(el("p","sys_ me",(x.out||[]).some(o=>o.i===last.i)?frUp(x.k)?"Sending...":`${x.n} will get this when they open the game.`:"Delivered"));
 M.scrollTop=M.scrollHeight;
}
/* friends move to a new phone with the player card, without the chats */
const frPack=()=>F.me&&(F.list.length||F.asked.length)?{me:F.me,seq:F.seq,block:F.block,list:F.list.map(({talk,un,...x})=>x)}:null;
async function frUnpack(o){
 if(!o||!okKey(o.me?.k)||!o.me.j||!Array.isArray(o.list)||F.list.length)return;
 try{await crypto.subtle.importKey("jwk",o.me.j,EC,false,["deriveBits"])}catch{return}
 frOff();frKeys.clear();F={...F0,me:{k:o.me.k,j:o.me.j},seq:+o.seq||0,block:(Array.isArray(o.block)?o.block:[]).filter(b=>b&&okKey(b.k)).slice(0,200),reqs:F.reqs,
  list:o.list.filter(x=>x&&okKey(x.k)).slice(0,FMAX).map(x=>({k:x.k,n:tidy(x.n,12)||"Friend",f:cl(x.f|0,0,CH.length-1),id:tidy(x.id,16),lk:cleanLook(x.lk),at:+x.at||0,in:+x.in||0,out:Array.isArray(x.out)?x.out.slice(0,FHOLD):[],talk:[],un:0,since:+x.since||0}))};frSave();frOn();frDraw();
}
/* in a game, one tap opens the chat that has something new */
$("friB").onclick=()=>{tone(520,.06,.1);const u=F.list.filter(x=>x.un);frPlaying()&&u.length==1&&!F.reqs.length?frChat(u[0].k):frList()};
$("sheet").addEventListener("close",()=>{frPage=null;clearInterval(frGame.id);$("sheet").classList.remove("ingame");frAsk()});$("sheet").addEventListener("click",e=>{if(frPage&&e.target===$("sheet")&&frBusy&&e.clientY<$("sheet").getBoundingClientRect().top)$("sheet").close()});
addEventListener("storage",e=>{if(e.key=="nst-friends"){F=frLoad();frOn();frDraw();const x=frOf(frPage);if(x)frTalk(x)}});
addEventListener("pagehide",frOff);addEventListener("pageshow",e=>{if(e.persisted)frOn()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){fnet?.relays.forEach(r=>r.wake());const x=frOf(frPage);if(x&&x.un){x.un=0;frSave();frDraw()}}});
