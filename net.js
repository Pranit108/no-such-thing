/* ---------- online: one link, two phones ---------- */
/* The two pages talk through free public message relays. Everything they send is encrypted with a key made
   from the part of the link after the #, which browsers never send to any server. */
const ONLINE=!self.claude&&"WebSocket"in self&&!!(self.crypto&&crypto.subtle);
const RELAYS=self.__relays||["wss://broker.emqx.io:8084/mqtt","wss://mqtt.eclipseprojects.io:443/mqtt","wss://broker.hivemq.com:8884/mqtt"];
const enc=new TextEncoder,dec=new TextDecoder,now=()=>Date.now();
const digest=async s=>new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(s)));
const hex=a=>[...a].map(x=>x.toString(16).padStart(2,"0")).join("");
const code=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join("");
const tidy=(s,n)=>String(s??"").replace(/[\u0000-\u001f*]/g," ").trim().slice(0,n);
let net=null;

/* the smallest useful MQTT 3.1.1 client: connect, subscribe, publish, ping, reconnect.
   topic can be a list of names with the same length: hear() gets the right one as its last word.
   url can be a list: if the first address fails, the next one is tried. After a drop it starts from the first again */
function relay(url,id,topic,hear,change){
 const U=[].concat(url),T_=[].concat(topic);let turn=0,ws,ok=false,dead=false,buf=new Uint8Array(0),slow,again,gap=800,heard=0;
 const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
 const pkt=(h,b)=>{const n=[];let l=b.length;do{const d=l%128;l=floor(l/128);n.push(l?d|128:d)}while(l);const p=new Uint8Array(1+n.length+b.length);p[0]=h;p.set(n,1);p.set(b,1+n.length);return p};
 const flip=v=>{if(ok!==v){ok=v;change()}};
 function open(){
  if(dead)return;clearTimeout(again);buf=new Uint8Array(0);
  const s=ws=new WebSocket(U[turn%U.length],"mqtt");s.binaryType="arraybuffer";slow=setTimeout(()=>s.close(),turn<U.length-1?5000:10000);
  s.onopen=()=>s.send(pkt(16,[...str("MQTT"),4,2,0,40,...str(id+floor(random()*1e6))]));
  s.onmessage=e=>{
   heard=now();const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;
   while(buf.length>1){
    let i=1,m=1,l=0,d=128;while(d&128&&i<buf.length){d=buf[i++];l+=(d&127)*m;m*=128}
    if(d&128||buf.length<i+l)break;
    const k=buf[0]>>4,b=buf.slice(i,i+l);buf=buf.slice(i+l);
    if(k==2&&b[1]==0)s.send(pkt(130,[0,1,...T_.flatMap(x=>[...str(x+"/#"),0])]));
    if(k==9){clearTimeout(slow);gap=800;flip(true)}
    if(k==3){const n=b[0]<<8|b[1];const w=dec.decode(b.subarray(2,2+n)),l=T_[0].length;hear(w.slice(l+1),b.slice(2+n),w.slice(0,l))}
   }};
  s.onclose=()=>{if(s!==ws)return;clearTimeout(slow);turn=ok?0:turn+1;flip(false);if(!dead)again=setTimeout(open,gap=min(gap*1.700,12000))};
 }
 open();const ping=setInterval(()=>{if(ok)ws.send(pkt(192,[]))},15000);
 return{get ok(){return ok},
  send(t,p,keep,to){if(!ok)return;const a=str(to||topic+"/"+t),q=new Uint8Array(a.length+p.length);q.set(a);q.set(p,a.length);ws.send(pkt(keep?49:48,q))},
  wake(){if(ok){const at=now();ws.send(pkt(192,[]));setTimeout(()=>{if(heard<at)ws.close()},4000)}else if(ws.readyState==3){gap=800;open()}},
  stop(){dead=true;clearInterval(ping);clearTimeout(again);ws.close()}};
}

/* role 0 made the link, role 1 opened it. Both keep the same list of moves; the longer list wins */
async function connect(o){
 const N=net={born:now(),g:1,log:[],secret:null,join:false,sent:[],talk:[],got:0,em:{i:0,k:""},emSeen:null,...o,seen:0,busy:false,at:-1,ty:0,want:0,peer:null,host:"",over:false,relays:[],sig:null,sigSeen:0};N.mode=o.mode||"";
 N.aes=await crypto.subtle.importKey("raw",await digest("nst key "+N.key),"AES-GCM",false,["encrypt","decrypt"]);
 const topic="nosuchthing/"+hex((await digest("nst room 2 "+N.key)).slice(0,12));if(net!==N)return;
 if(N.bot){N.relays=[aiLine()];N.tick=setInterval(lull,4000);keep(N);return aiStart(N)}
 N.relays=RELAYS.map(x=>relay(x,"nst"+N.u.slice(0,8),topic,(t,p)=>hear(N,t,p),()=>{if(N.relays.some(r=>r.ok)){share(N);beat(N)}lull()}));
 N.tick=setInterval(()=>{beat(N);lull()},4000);keep(N);
}
const facts=N=>({u:N.u,r:N.role,n:N.n,f:N.f,g:N.g,len:N.log.length,ty:N.ty,want:N.want,rounds:N.rounds,join:N.join,em:N.em,id:ME.id,fl:flOk(ME.fl),ab:myAb(),mode:N.mode,pro:N.pro?1:0,tp:N.topic,sig:N.sig,lk:myLook(),hs:N.hs?1:0,hw:N.hw?1:0,tk:N.tk?max(0,round((N.tk-now())/1000)):0,sl:1,rd:N.rd||0,fv:1,as:1,fq:N.fq,vo:voFacts(N.key),nx:N.want>N.g?N.nx||"":""});
async function post(N,t,o,hold){if(N.bot)return;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},N.aes,enc.encode(JSON.stringify(o)))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);for(const r of N.relays)r.send(t,m,hold)}
const beat=N=>post(N,"h"+N.role,facts(N));
const share=N=>post(N,""+N.role,{...facts(N),log:N.log,sent:N.sent},true);
const keep=N=>{waitKeep(N);store("nst-room2",{key:N.key,role:N.role,u:N.u,n:N.n,f:N.f,rounds:N.rounds,g:N.g,log:N.log,secret:N.secret,join:N.join,sent:N.sent,talk:N.talk,got:N.got,mode:N.mode,pro:N.pro,topic:N.topic,rnd:N.rnd,bot:N.bot,had:N.had,fr:N.fr,fq:N.fq,saw:N.saw})};
/* never trust the shape of what arrives */
const clean=e=>{const k=e&&e.k,f=x=>cl(x|0,0,CH.length-1);return k=="x"?{k,r:e.r?1:0,d:String(e.d||"").slice(0,2400)}:k=="start"?{k,mode:carOf(e.mode)?.versus?e.mode:"",pro:!!e.pro,sl:e.sl?1:0,nw:e.nw?1:0,ft:e.ft?1:0,tp:topicOf(e.tp)?.id||"",u:tidy(e.u,16),rounds:[3,5,7].includes(e.rounds)?e.rounds:3,p:[0,1].map(i=>({n:tidy(e.p?.[i]?.n,12)||"Player",f:f(e.p?.[i]?.f),id:tidy(e.p?.[i]?.id,16)}))}
 :k=="claim"?{k,n:tidy(e.n,e.c===OWN?OWNMAX:30)||"Nameless Thing",c:kindFrom(e.c),h:tidy(e.h,32)}:k=="ask"?{k,q:tidy(e.q,90)||"Really?"}
 :k=="answer"?{k,a:tidy(e.a,140),oath:!!e.oath,s:cl(e.s|0,0,999),e:cl(e.e|0,0,99),...(e.x?{x:tidy(e.x,1200)}:{})}:k=="call"?{k,real:!!e.real}:k=="ok"?{k,d:!!e.d}:{k:"reveal",lie:!!e.lie,mine:!!e.mine,salt:tidy(e.salt,16),fact:tidy(e.fact,140)}};
async function hear(N,t,p){
 if(!p.length)return;let o;try{o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:p.slice(0,12)},N.aes,p.slice(12))))}catch{return}
 if(t[0]=="v")return net===N?voHear(N.key,o):0;take(N,t,o);
}
/* one message from the other page, or from an AI stranger (bots.js) */
function take(N,t,o){
 if(net!==N||!o||o.u===N.u||o.r===N.role)return;
 if(N.role){if(N.host&&N.host!==o.u)return;N.host=o.u}else if(N.log[0]&&N.log[0].u!==o.u){if(o.join&&t[0]=="h")share(N);return}
 const fresh=!N.peer,fl_=N.peer?.fl,P=N.peer=Object.assign(N.peer||{at:0},{u:o.u,n:N.bot?aiName(aiOf(N.bot)):N.rnd?anon({f:cl(o.f|0,0,CH.length-1),id:o.id}):tidy(o.n,12)||"Your friend",f:cl(o.f|0,0,CH.length-1),ty:o.ty,want:o.want|0,rounds:o.rounds,lk:cleanLook(o.lk),fl:flOk(o.fl),ab:cleanAb(o.ab),id:tidy(o.id,16),tp:topicOf(o.tp)?.id||"",pro:!!o.pro,hs:!!o.hs,hw:!!o.hw,tk:cl(o.tk|0,0,60),sl:!!o.sl,rd:o.rd|0,g:o.g|0,len:o.len|0,as:!!o.as,cg:typeof o.nx=="string",nx:tidy(o.nx,12),vo:voRead(o.vo,N.peer?.vo),mode:carOf(o.mode)?.versus?o.mode:""});if(N.role)N.mode=P.mode;if(P.fl!==fl_)flagsNow();frPeer(N,o);
 if(t[0]=="h"){P.at=now();P.bye=!!o.bye}else if(o.bye)P.bye=true;
 hostWatch(N);
 if(!N.role&&!N.log.length&&o.join&&!P.bye&&!(o.len>0)){P.at=now();N.log=[clean({k:"start",mode:N.mode,pro:N.pro,sl:o.sl?1:0,tp:N.topic,u:o.u,rounds:N.rounds,p:[{n:N.n,f:N.f,id:ME.id},{n:P.n,f:P.f,id:P.id}]})];keep(N);share(N);arrived(N);return}
 if(Array.isArray(o.log)&&(o.g>N.g||o.g===N.g&&(o.log.length>N.log.length||waitFirst(N,o)))){
  /* a stranger can only send words that are in the game */
  const L_=o.log.slice(0,600).map(clean);if(!L_.length||N.rnd&&!L_[0].mode&&!tapOk(L_))return;
  const begin=o.g>N.g||!N.log.length||waitFirst(N,o);P.at=now();N.log=L_;if(N.rnd&&!N.bot&&N.log[0]?.p)for(const p of N.log[0].p)p.n=anon(p);N.g=o.g|0;
  if(N.log[0].u!==N.u&&N.role){const n=P.n;leaveNet(true);return tooLate(n)}
  if(begin){N.secret=null;N.rd=0;N.saw=0}keep(N);if(document.hidden)document.title="Your move! No Such Thing";
  if(begin)arrived(N);else{tone(740,.1,.1);moved(N)}
 }else if(o.g<N.g||o.g===N.g&&(o.len|0)<N.log.length){if(now()-(N.told||0)>1200){N.told=now();share(N)}}
 if(net===N)hearChat(N,o,t[0]=="h");if(net===N&&t[0]=="h"&&o.sig&&link&&car){const i=+o.sig.i||0;if(i>N.sigSeen){const old=!N.sigSeen&&now()-i>9000;N.sigSeen=i;if(!old)try{car.versus.signal?.(JSON.parse(String(o.sig.d).slice(0,600)),link)}catch{}}}rematch(N);if(fresh)greet(N);lull();
}
function move(N,e){if(e.k=="answer"&&canWait(N)&&N.secret)e.x=waitBox(N.secret);N.log.push(clean(e));N.ty=0;keep(N);share(N);moved(N)}
/* a turn is six moves: claim, ask, answer, call, reveal, ok */
/* the player who made the link starts, or the guest if the match began without the other one (ft) */
const teller=(N,i)=>(floor((i-1)/6)+N.g-1+(N.log[0]?.ft||0))%2;
const own_=(c,v)=>!v.lie&&(v.mine||!REAL.some(x=>x[0]===c.n));
/* may the caller of the turn that move i belongs to still dispute it? */
function disputable(N,i){const j=i-(i-1)%6,[c,,,l,v]=N.log.slice(j,j+5);if(!v||l.real||!own_(c,v))return false;for(let q=j-6;q>0;q-=6)if(N.log[q+5]?.d&&teller(N,q)===teller(N,j))return false;return true}
/* the teller's phone reveals the truth by itself once the call is in */
function moved(N){if(N.log[0]?.mode){if(link&&link.N===N&&car)car.versus.sync(link);return}const i=N.log.length,x=N.secret;const ph=(i-1)%6,mine=teller(N,i)===N.role;if(i>1&&ph==4&&mine&&x)return move(N,{k:"reveal",lie:x.lie,mine:!!x.mine,salt:x.salt,fact:x.lie?"":x.item[4]});if(i>1&&ph==4&&!mine){const r=waitUnbox(N.log[i-2]);if(r)return move(N,r)}if(i>1&&ph==5&&!mine&&!disputable(N,i))return move(N,{k:"ok"});pump()}
function leaveNet(quiet){
 const N=net;if(!N)return;const wait=canWait(N);if(voc?.id===N.key)voStop();if(codeOut?.key===N.key)codeGone();net=null;frClose();clearInterval(N.tick);if(!quiet&&N.aes){
  /* a match that can wait is only put away. One that has ended leaves its last moves behind, so the other player can still see how it went */
  if(wait){keep(N);share(N)}else{const o={...facts(N),bye:1};post(N,"h"+N.role,o);post(N,""+N.role,N.log.length&&!N.log[0].mode&&!N.rnd?{...o,log:N.log,sent:N.sent}:o,true)}}
 setTimeout(()=>N.relays.forEach(r=>r.stop()),700);try{localStorage.removeItem("nst-room2")}catch{}history.replaceState(null,"",location.pathname);
}

/* --- the lobby --- */
const nick=()=>tidy($("name")?$("name").value:ME.n,12)||CH[set0.me.f].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0];
function meRow(){const i=document.createElement("input");Object.assign(i,{id:"name",className:"f",maxLength:12,placeholder:"Your name",value:set0.me.n,autocomplete:"off"});i.setAttribute("aria-label","Your name");i.oninput=()=>{ME.n=tidy(i.value,12);saveMe()};
 const p=document.createElement("p");p.className="note";p.id="as";const row=faces(()=>set0.me.f,null,x=>{asMe(x);emo={k:pick(["laugh","smug","love"]),at:t}});row.id="mine";return[el("div","mename","",i,flagB()),p,row]}
/* the big character is always the one you picked, so you can see your choice */
function asMe(x){ME.f=x;saveMe();swap(x);const p=$("as");if(p){p.textContent="Choose your character: ";const b=document.createElement("b");b.textContent=CH[x].n;p.append(b)}const m=$("mine");if(m){m.mark();const b=m.children[x];if(b&&m.scrollWidth>m.clientWidth)m.scrollLeft=b.offsetLeft-m.offsetLeft-m.clientWidth/2+b.offsetWidth/2}meOn=true}
/* which game to send: the stories, or any carriage two people can play */
function gameRow(mode){
 return[gamePick([{id:"",name:"No Such Thing"},...CARS.filter(c=>c.versus)],mode,id=>{const G=$("game");id?G.dataset.car=id:delete G.dataset.car;invite(id)})];
}
function invite(mode=""){
 unqueue();
 const M=carOf(mode);if(M)$("game").dataset.car=mode;blindTo=0;view(["h2","",frOf(frFor)?"Play with "+frOf(frFor).n:"Play a friend online"]);if(pro)$("body").prepend(orig());$("body").append(...(pro?[]:gameRow(mode)),...(frOf(frFor)?[]:[frStrip(true)]),...meRow());if(!M||M.versus.rounds!==false)$("body").append(moreOptions(...(M||pro?[]:[topicRow()]),roundsRow()));asMe(set0.me.f);
 buttons([["Back","",fromMenu?upMenu:M?home:pro?proPage:home],[frOf(frFor)?"Invite "+frOf(frFor).n:byCode?"Get my code":"Get my link","go",()=>{store("nst-set",set0);const key=code();history.replaceState(null,"","#play-"+key);connect({key,role:0,u:code(),n:nick(),f:set0.me.f,rounds:set0.rounds,mode,pro:pro&&!M,topic:M||pro?"":set0.topic,fr:frOf(frFor)?.k||""});if(net.fr)frChosen.add(net.fr);frOpen();lobby()}]]);
}
function lobby(){
 const url=location.href,M=carOf(net.mode),say=M?.versus.dare||"Can you tell when I'm lying? Play me at No Such Thing:";who=CH[net.f];meOn=true;mood="wait";blindTo=0;
 view(["h2","",frOf(net.fr)?`Invite sent to ${frOf(net.fr).n}`:byCode?"Send this code to your friend":"Send this link or code to your friend"],...(frOf(net.fr)?[["p","note","They can join from the game. You can also send them this link."]]:[]),["input","f",null,{readOnly:true,value:url,id:"url"}],["p","note tight","Connecting...",{id:"say"}]);const i=$("url");if(!frOf(net.fr)){i[byCode?"before":"after"](codeCard(net.key));$("say").before(frStrip())}i.setAttribute("aria-label","Invite link");i.onclick=()=>i.select();
 const copy=b=>(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>b.textContent="Copied",()=>{i.focus();i.select();b.textContent="Select and copy"});
 const stop=()=>{net.gone=true;waitDrop(net.key);home()};
 buttons(navigator.share?[["Cancel","",stop],["Copy link","",copy],["Send link","go",()=>navigator.share({title:"No Such Thing",text:say,url}).catch(()=>{})]]:[["Cancel","",stop],["Copy link","go",copy]]);const W=el("details","how_","",el("summary","","How it works"),steps(net.mode?net.mode+"_net":net.pro?"proNet":"net"));W.open=innerHeight>640;W.ontoggle=()=>fit();$("body").append(W);lull();fit();
}
function visit(key){connect({key,role:1,u:code(),n:"",f:0,rounds:3});visitPage()}
function visitPage(){
 blindTo=0;
 view(["h2","","You've been challenged",{id:"by"}],["p","","Take turns to tell stories, true or false. Catch your friend's lies, and don't let them catch yours.",{id:"vsT",style:"margin-top:6px"}]);$("body").append(...meRow());asMe(set0.me.f);
 buttons([["Join the match","go",()=>{audio();store("nst-set",set0);const N=net;N.n=nick();N.f=set0.me.f;const go=()=>{if(net!==N)return;N.join=true;keep(N);share(N);beat(N);joining(N)};if(!N.peer)return go();N.hs=1;beat(N);
  JOIN_.play(N.mode?N.mode+"_net":N.peer.pro?"proNet":"net",{me:{n:N.n,f:N.f,lk:myLook()},you:{n:N.peer.n,f:N.peer.f,lk:N.peer.lk}},secs=>{N.hs=0;N.hw=secs>6?1:0;go()})}]]);if(net&&net.peer)greet(net);
}
const joining=N=>{if(!N.log.length){view(["h2","","You're in"],["p","","",{id:"say",style:"margin-top:8px"}]);$("acts").innerHTML="";N.since=now();lull()}};
function greet(N){if($("by")&&N.peer){const h=$("by"),c=document.createElement("canvas");c.width=c.height=108;portrait(c,N.peer.f,{},"",.9,N.peer.lk);h.replaceChildren(c,el("span","",N.peer.n+" challenges you ",flag(N.peer.fl)));const L=against(N.peer.id);const M=carOf(N.peer.mode);if(M){$("vsT").textContent=`${M.name}. ${M.line}`;$("game").dataset.car=M.id}else if(!$("body").querySelector(".orig"))$("body").prepend(orig("",N.peer.pro));if(L.length&&!M)$("vsT").textContent=`You've played ${times(L.length)}. ${lead(N.peer.id,N.peer.n)}`;const T=!M&&(N.peer.pro?{n:"you type your own stories"}:topicOf(N.peer.tp));$("tpT")?.remove();if(T)$("vsT").after(el("p","tpT",N.peer.pro?"Pro mode: ":"Topic: ",el("b","",T.n)));if(T)$("vsT").nextSibling.id="tpT";if(set0.me.f===N.peer.f)asMe((N.peer.f+1)%CH.length);fit()}}
function tooLate(n){if(cine)cine.end(true);tutOff();view(["h2","","This match is taken"],["p","",n+" is already playing someone. If that was you, open the link in the browser you used before.",{style:"margin-top:8px"}]);buttons([["Menu","",home],["Make my own","go",()=>{audio();invite()}]])}
function arrived(N){[523,659,784].forEach((f,i)=>tone(f,.16,.13,"triangle",i*.09));const S=N.log[0],m=S.p[N.role],y=S.p[1-N.role];
 played(S.mode||(N.bot?"ai":S.pro?"pro":N.rnd?"stranger":"friend"),{host:!N.role===!S.ft||!!N.bot,friends:!N.bot});
 /* a guest who has just watched how to play is spared the long scene, and so is the host, so they start together */
 if(N.g>1&&(duel?.car||"")!==S.mode)clearTable();
 arrive_(N,S,m,y,N.g>1||!!(N.hw||N.peer?.hw))}
function arrive_(N,S,m,y,short){cut({me:{n:m.n,f:m.f,lk:myLook()},you:{n:y.n,f:y.f,lk:peerLook()},mode:S.mode,topic:S.tp,pro:S.pro,short,next:S.nw?gameName(gameOf(S.mode,S.pro)):""},()=>{
 if(net===N)explain(N,()=>{if(net===N)startNet(N)})})}
/* the player who sent the link sees the pictures while the guest watches them, so they are ready at about the same time */
function hostWatch(N){if(N.role||N.log.length||N.sw||cine||!N.peer?.hs||!$("url")||$("dlg").open||!JOIN_.has(N.mode+"_vs"))return;const was=scene,seen=s=>N.sw=s>7?2:0;N.sw=1;JOIN_.play(N.mode+"_net",{me:{n:"You",f:N.f,lk:myLook()},you:{n:N.peer.n,f:N.peer.f,lk:N.peer.lk}},s=>{seen(s);if(!N.sw)N.sw=1;scene=was;lull()},seen)}

/* --- the match --- */
/* A new mode waits until both players have tapped I'm ready. rd: 1 ready, 2 playing.
   A player on an older version has no such button, so only this one counts. After 25 seconds the player who is ready can start without the other */
function readyNet(N){
 const c=carOf(N.log[0].mode),L=N.log[0];if(N.g>1&&!L.nw||N.rd==2||N.log.length>1||!JOIN_.has(c.id+"_vs"))return false;
 leaveCar();$("game").dataset.car=c.id;N.wait={c,key:""};N.rd=0;
 const me=()=>{if(net!==N||!N.wait)return;N.rd=1;N.wait.at=now();N.wait.key="";beat(N);ready_(N)},p=L.p[1-N.role];
 /* the scene carries the button, unless this player has just watched the same pictures: then it is a plain page */
 N.g<2&&(N.hw||N.sw==2)?readyPage(c,L.sl,me):JOIN_.play(c.id+"_vs",{ready:true,me:{n:"You",f:L.p[N.role].f,lk:myLook()},you:{...plain_({n:p.n,f:p.f}),lk:peerLook()}},me);
 ready_(N);return true;
}
/* keeps that page up to date, and starts the match when it can */
function ready_(N){
 const W=N.wait,P=N.peer,rd=P&&P.g===N.g?P.rd:0,n=N.log[0].p[1-N.role].n,name=plain_({n,f:N.log[0].p[1-N.role].f}).n;
 const shut=()=>{if(cine)cine.end(true)},go=()=>{N.wait=null;shut();N.rd=2;beat(N);startCarNet(N)};
 if(P?.bye){if(W.key!="bye"){W.key="bye";shut();view(["h2","",name+" left the match"],["p","","Send a new link to play again.",{style:"margin-top:8px"}]);buttons([["Menu","go",home]]);fit()}return}
 if(N.log.length>1||rd==2||N.rd&&P&&(rd||!P.sl))return go();
 const away=!P||now()-P.at>14000,late=now()-W.at>25000,key=N.rd?`w${away}${late}`:"r"+rd;if(key===W.key)return;W.key=key;
 if(N.rd){view(["h2","","You are ready!"],["p","",away?`${name} is away. Waiting for them to come back.`:`Waiting for ${name} to tap I'm ready.`,{style:"margin-top:8px"}]);buttons([["Menu","",home],...(late?[["Start now","go",go]]:[])]);fit()}
 else if(rd&&cine){const q=$("cine").querySelector(".jnote");if(q)q.textContent=name+" is ready and is waiting for you.";tone(740,.1,.1)}
 else if(rd){$("body").querySelector(".note")?.remove();$("body").append(el("p","note",name+" is ready and is waiting for you."));tone(740,.1,.1);fit()}
}
function startNet(N){
 if(N.log[0].mode)return readyNet(N)||startCarNet(N);
 const S=N.log[0],o=S.p[1-N.role];if($("dlg").open)$("dlg").close();tok++;typing=null;talk=0;
 duel={mode:"net",pro:!!S.pro,topic:S.tp||"",id:N.key.slice(0,8)+"."+N.g,log:[],rounds:S.rounds,turn:0,extra:false,rival:o.f,P:[{n:"You",f:S.p[N.role].f},{n:o.n,f:o.f,id:o.id}]};for(const p of duel.P)blank(p);
 Object.assign(N,{seen:1,busy:true,at:-1,want:0,over:false});
 /* after a reload, count the finished turns without replaying them. A turn that ended while this player was away is shown */
 while(N.log.length>=N.seen+6&&!(N.saw<N.seen+6)&&more(duel)){const[c,,a,l,v,o]=N.log.slice(N.seen,N.seen+6);duel.tell=teller(N,N.seen)===N.role?0:1;const r=tally(duel,{lie:v.lie,oath:a.oath,item:[c.n]},l.real);if(o.d){r.b.dis=true;duel.log.at(-1).d=1}else r.win.pts+=r.n;duel.turn++;N.seen+=6}
 enter();
}
function pump(){
 const N=net,D=duel;if(!N||!D||D.mode!="net"||D.car||N.busy)return;const i=N.seen,ph=(i-1)%6;
 if(ph==0&&N.at!==i){N.at=-1;wipe();if(!more(D)){N.over=true;N.at=i;keep(N);return result()}D.tell=teller(N,i)===N.role?0:1;hud(D.tell);who=CH[D.rival];mood="wait"}
 if(i<N.log.length){N.seen++;N.busy=true;return present(N,N.log[i],ph,()=>{N.busy=false;N.saw=N.seen;if(canWait(N))waitKeep(N);pump()})}
 if(N.at===i)return;N.at=i;const me=ph==0||ph==2?!D.tell:ph>3?false:!!D.tell;
 if(!me)return waiting(N,ph);
 if(ph==0)(tapOnly(N)?tapCard:card)(async s=>{const salt=code();N.secret={lie:s.lie,mine:s.mine,salt,item:s.item,note:s.note};$("acts").innerHTML="";move(N,{k:"claim",n:s.item[0],c:s.item[1],h:await seal(salt,s.lie,s.item[0])})});
 if(ph==1){const ask=q=>move(N,{k:"ask",q});if(tapOnly(N))buttons(ASKS.map(q=>[q,"",()=>ask(q)]),3);else buttons([...asks(N.s.item,ask),["Ask your own question","wide",()=>own(N.s,ask)]],3)}
 if(ph==2&&tapOnly(N))tapAnswer(N.secret,N.log[i-1].q,(a,s,e,oath)=>move(N,{k:"answer",a,s,e,oath}));
 else if(ph==2)answerForm(N.secret,(a,s,e,oath)=>move(N,{k:"answer",a:a||"...",s,e,oath}),v=>{if(N.ty!==v){N.ty=v;beat(N)}});
 if(ph==3){const say=real=>()=>{timer=null;N.tk=0;move(N,{k:"call",real})};talkTime(N);guessQ();buttons([["It's real","real",say(true)],["It's a lie","fake",say(false)]])}
}
/* Pro mode: after the answer, two friends who are both here get up to a minute to talk about it in the chat. The one who decides can do so at any time.
   This phone keeps the time and tells the other one how much is left (tk). Nobody waits for a player who is away */
const TALK_S=60,canTalk=N=>!!duel?.pro&&!N.rnd&&!N.bot&&!!N.peer&&!N.peer.bye&&now()-N.peer.at<14000;
function talkTime(N){
 N.tk=0;if(!canTalk(N))return;const n=duel.P[1].n;N.tk=now()+TALK_S*1000;beat(N);talkButton(`Talk about it with ${n} in the chat`);
 clock(TALK_S,()=>{timer=null;N.tk=0;beat(N);openGame();const q=$("isit");if(q)q.textContent="Time is up. Is this true?";tone(880,.1,.1);tone(660,.16,.1,"triangle",.1)});
}
/* the storyteller's side of that minute */
function talkWait(N,s){
 const k=N.peer.tk;if(!k||s.dataset.tk||!N.log[N.log.length-1]||N.log[N.log.length-1].k!="answer")return;s.dataset.tk=1;const n=duel.P[1].n;N.lull=n+" is deciding";
 talkButton("Defend your story in the chat");clock(k,()=>{timer=null});fit();tone(740,.1,.1);
}
const seal=async(salt,lie,n)=>hex(await digest(salt+"|"+!!lie+"|"+tidy(n,30))).slice(0,32);
function present(N,e,ph,go){
 const D=duel,o=D.P[1],R=RIVAL[D.rival];
 if(ph==0){if(!D.tell)return go();N.s={item:[e.n,e.c,"","",""]};return speak(o.n,claim(who,N.s.item),go)}
 if(ph==1){if(D.tell)return go();const it=N.secret.item;return speak(o.n,own1(it)?`${who.hm} ${e.q}`:`${who.hm} ${The(it)}*${it[0]}*? ${e.q}`,go)}
 if(ph==2){if(!D.tell)return go();nerve=e.e>2||e.s>40?"sweaty":"calm";
  return speak(o.n,e.a,()=>{$("say").className="tight";const p=document.createElement("p");p.className="note";p.textContent=o.n+" took "+e.s+(e.s==1?" second":" seconds")+(e.e?" and rewrote it "+(e.e==1?"once":e.e==2?"twice":e.e+" times"):"")+"."+(e.oath?" They swear it's true, so this turn counts double.":"");$("body").append(p);$("live").textContent=e.a+" "+p.textContent;go()})}
 if(ph==3){if(D.tell)return go();mood="judge";return speak(o.n,pick(e.real?R.yes:R.no),()=>later(.6,go))}
 if(ph==5){if(!e.d)return go();const[w,n,b]=D.last,c=N.log[N.seen-6];return dispute(D.P[w],n,D.P[b],[c.n,c.c],go)}
 const[c,,a,l]=N.log.slice(N.seen-5,N.seen-1);
 seal(e.salt,e.lie,c.n).then(h=>{if(net!==N)return;const swapped=h!==c.h;settle({lie:swapped?!l.real:e.lie,oath:a.oath,mine:own_(c,e),item:[c.n,c.c,"","",e.fact]},l.real,go)});
}
function waiting(N,ph){
 const n=duel.P[1].n;N.lull=[n+" is picking a story",n+" is thinking of a question",n+" is working on an answer",n+" is making up their mind","The truth is on its way",n+" is checking it"][ph];mood=ph==3?"judge":ph==0?"idle":"listen";
 view(["p","",n,{id:"who"}],["p","tight",N.lull+"...",{id:"say"}],["p","note",ph==1||ph==3?"Your story: "+(own1(N.secret.item)?N.secret.item[0]:The(N.secret.item)+N.secret.item[0]+"."):ph==2?"You asked: "+N.log[N.log.length-1].q:""]);waitButtons(N);fit();lull();
}
const D_car=()=>!!(duel&&duel.car);
/* keeps every waiting screen honest about whether the other person is there */
function lull(){
 const N=net,s=$("say");if(!N||tutOn)return;if(N.wait)return ready_(N);const P=N.peer||{at:0,n:duel?duel.P[1].n:"your friend"},up=N.relays.some(r=>r.ok),n=P.n,dead="Can't connect on this network. Try mobile data or a different Wi-Fi.",away=now()-P.at>14000;
 if(up)N.lost=0;else N.lost=N.lost||now();const off=t=>!up&&now()-N.lost>15000?dead:t;
 $("h1").style.opacity=duel&&(away||P.bye)?.5:1;
 if(!duel){if($("url")&&s)s.textContent=up?away?canWait(N)?"Waiting for them to open it. You can close the game. It is saved in Unfinished Business.":"Waiting for them to open it. You can leave this page and come back.":(against(P.id).at(-1)?.o.n||"Your friend")+" "+(P.hs?"is watching how to play. It takes 10 seconds.":"has opened the link! Waiting for them to join."):off("Connecting..."),fit();
  else if(N.join&&s){if(waitStart(N))return;s.textContent=!up?off("Connecting..."):away&&now()-(N.since||0)>5000?"Waiting for "+n+" to come back to the game. They may still be in the chat where they sent the link.":"Starting..."}return}
 if(D_car()&&!N.over){const b=$("netst"),m=P.bye?n+" left.":!up?off("Reconnecting..."):away?n+" is away. It carries on when they're back.":"";b.textContent=m;b.hidden=!m;if(P.bye&&!N.left){N.left=true;view(["h2","",n+" left the match"],["p","","That's the end of this one.",{style:"margin-top:8px"}]);buttons([["Menu","go",home]])}return}
 if(D_car())$("netst").hidden=true;
 if(N.over)return endScreen(N);
 if(N.at!==N.seen||N.busy||!s||!N.lull||$("a0")&&!P.bye)return;
 if(P.bye){if(!$("a0")){N.gone=true;keep(N);s.textContent=n+" left the match.";buttons([["Menu","go",home]])}return}
 talkWait(N,s);if(away&&canWait(N)&&!s.dataset.nt){s.dataset.nt=1;talkButton(`Leave a note for ${n}`);fit()}s.textContent=!up?off("Reconnecting..."):away?n+(canWait(N)?" is away. They can play their turn later.":" is away. The match carries on when they're back."):P.ty?n+" is typing...":N.lull+"...";
}
/* both have to ask for the same game; the page that made the link deals the new match */
function rematch(N){if(!N.role&&N.over&&N.want>N.g&&myWish(N)===theirWish(N)){N.log=[dealNext(N,myWish(N))];N.g++;N.secret=null;N.rd=0;N.saw=0;keep(N);share(N);arrived(N)}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){document.title="No Such Thing";if(net){net.relays.forEach(r=>r.wake());beat(net)}}});
function openLink(){
 const m=ONLINE&&location.hash.match(/^#play-([a-z2-9]{16})$/);if(!m)return false;
 unread=0;let o=store("nst-room2");if(o?.key!==m[1])o=waitAll().find(w=>w.key===m[1])||o;if(o?.bot&&!aiOf(o.bot))delete o.bot;if(!o||o.key!==m[1]){visit(m[1]);return true}
 connect(o);if(o.log.length)startNet(net);else if(o.role)joining(net);else lobby();return true;
}
if(ONLINE)addEventListener("hashchange",()=>location.reload());
