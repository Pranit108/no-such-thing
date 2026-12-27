/* ---------- strangers on the train ---------- */
/* Counts who has the game open, and pairs people who want to play someone new. There is no server: every page
   says "I'm here" on one shared channel, and two waiting pages agree on a private room between themselves.
   The channel is public, so it carries only throwaway ids. The room's key is worked out by both sides (ECDH) and never sent. */
const LOBBY="nosuchthing/lobby1",QUICK=["Nice one","Liar!","Lucky","Hurry up","Good game","Again?"];
let lob=null,skipped=new Map();
const shortName=f=>CH[f].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0];
/* what a stranger is called: their character and a bit of their pass number */
const anon=p=>shortName(p.f|0)+" "+(String(p.id||"").replace(/[^a-z0-9]/g,"").slice(0,4).toUpperCase()||"XXXX");
const b64=a=>btoa(String.fromCharCode(...a)),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const tell_=(L,o)=>{const p=enc.encode(JSON.stringify(o));for(const r of L.relays)r.send(o.k,p)};

function lobbyOn(){
 if(!ONLINE||lob||document.hidden)return;
 const L=lob={id:code(),seen:new Map(),line:new Map(),relays:[],q:null,done:null,last:0};
 L.relays=RELAYS.map(x=>relay(x,"nsl"+L.id.slice(0,8),LOBBY,(_,p)=>lobHear(L,p),()=>{if(L.relays.some(r=>r.ok)){L.last=now();tell_(L,{k:"p",f:L.id,hi:1})}crowd()}));
 L.tick=setInterval(()=>lobTick(L),1000);
}
function lobbyOff(){const L=lob;if(!L)return;lob=null;clearInterval(L.tick);tell_(L,{k:"b",f:L.id});setTimeout(()=>L.relays.forEach(r=>r.stop()),400)}
const isUp=()=>!!lob&&lob.relays.some(r=>r.ok);
function lobTick(L){
 const n=now();for(const[i,a]of L.seen)if(n-a>50000)L.seen.delete(i);for(const[i,w]of L.line)if(n-w.at>8000)L.line.delete(i);for(const[i,a]of skipped)if(n-a>90000)skipped.delete(i);
 if(n-L.last>20000){L.last=n;tell_(L,{k:"p",f:L.id})}
 /* nobody turned up in the private room: back in the queue */
 if(net&&net.rnd&&!net.log.length&&n-net.born>13000){const w=net.wants,m=net.meet;if(net.mate)skipped.set(net.mate,n);leaveNet();m?meetPage("The connection did not work. Try again."):queueUp(w)}
 if(L.q&&!net&&!L.q.pend&&aiLeft(L,L.q)===0)aiJoin(L,L.q);
 const q=L.q;if(q&&q.pk){
  if(n-q.sent>3000){q.sent=n;tell_(L,{k:"q",f:L.id,m:q.want,s:q.since})}
  if(q.pend&&n-q.pend.at>4500){skipped.set(q.pend.to,n-60000);q.pend=null}
  if(!q.pend){const c=[...L.line].filter(([i,w])=>i>L.id&&!skipped.has(i)&&agree(q.want,w.m)).sort((a,b)=>a[1].s-b[1].s)[0];
   if(c){const m=agree(q.want,c[1].m);q.pend={to:c[0],at:n,m};tell_(L,{k:"o",f:L.id,to:c[0],pk:q.pk,m})}}
 }
 crowd();
}
/* which game two people both want */
const agree=(a,b)=>a=="any"&&b=="any"?pick(CARS.filter(c=>c.versus)).id:a=="any"?b:b=="any"||a==b?a:"";
function lobHear(L,p){
 if(lob!==L||p.length>420)return;let o;try{o=JSON.parse(dec.decode(p))}catch{return}
 const ok=s=>typeof s=="string"&&/^[a-z2-9]{16}$/.test(s),n=now();if(!o||!ok(o.f)||o.f===L.id)return;
 if(o.k=="b"){L.seen.delete(o.f);L.line.delete(o.f);mtCards.delete(o.f);return crowd()}
 if(L.seen.size<2000||L.seen.has(o.f))L.seen.set(o.f,n);
 /* somebody new asked who is here. In a crowd only some of us answer */
 if(o.k=="p"&&o.hi&&n-L.last>2500&&random()<30/max(30,L.seen.size))setTimeout(()=>{if(lob===L){L.last=now();tell_(L,{k:"p",f:L.id})}},random()*1500);
 const M=o.m=="any"||carOf(o.m)?.versus?o.m:"";
 if(o.k=="q"&&M&&L.line.size<500)L.line.set(o.f,{at:n,m:M,s:+o.s||n});
 if(o.k=="c"||o.k=="w"||o.k=="y")return mtHear(L,o);
 const q=L.q,pk=typeof o.pk=="string"&&o.pk.length<120?o.pk:"";
 if(o.k=="o"&&o.to===L.id&&pk&&M){
  if(L.done&&L.done.to===o.f)return tell_(L,L.done);
  if(q&&q.pk&&!q.pend&&agree(q.want,M)){const m={k:"a",f:L.id,to:o.f,pk:q.pk,m:M};L.done=m;tell_(L,m);meetUp(L,q,o.f,pk,M,1)}
 }
 if(o.k=="a"&&o.to===L.id&&pk&&q&&q.pend&&q.pend.to===o.f)meetUp(L,q,o.f,pk,q.pend.m,0);
 crowd();
}
async function meetUp(L,q,mate,pk,mode,role){
 L.q=null;L.line.delete(mate);let key;
 try{const pub=await crypto.subtle.importKey("raw",un64(pk),{name:"ECDH",namedCurve:"P-256"},false,[]),bits=await crypto.subtle.deriveBits({name:"ECDH",public:pub},q.keys.privateKey,256);
  key=[...await digest("nst pair "+hex(new Uint8Array(bits))+mode)].slice(0,16).map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join("")}catch{return q.meet?meetPage("The connection did not work. Try again."):queueUp(q.want)}
 if(lob!==L||net||!q.live)return;q.live=false;history.replaceState(null,"","#play-"+key);
 view(["h2","","Found someone"],["p","","",{id:"say",style:"margin-top:8px"}]);tone(660,.12,.12);tone(880,.16,.12,"triangle",.12);emo={k:"shock",at:t};
 connect({key,role,u:code(),n:anon(ME),f:ME.f,rounds:3,mode,rnd:true,join:!!role,born:now(),wants:q.want,mate,meet:!!q.meet});
}

/* --- screens --- */
function strangers(want="any"){
 blindTo=0;if(net)leaveNet();lobbyOn();mood="wait";const L=CARS.filter(c=>c.versus),opts=[{id:"any",name:"Any game"},...L];
 view(["h2","","Play a stranger"],["p","","You cannot see names or type messages. You can send faces and ready-made lines, and talk with voice if you both say yes.",{style:"margin-top:6px"}]);
 const d=el("div","pickgame");d.setAttribute("role","radiogroup");d.setAttribute("aria-label","Which game");const mark=()=>[...d.children].forEach((b,i)=>b.setAttribute("aria-checked",opts[i].id===want));
 for(const c of opts){const b=el("button","",c.name);b.setAttribute("role","radio");b.onclick=()=>{want=c.id;tone(560,.06,.1);mark()};d.append(b)}mark();
 const row=faces(()=>ME.f,null,i=>{ME.f=i;saveMe();swap(i);meOn=true;meButton()});$("body").append(d,flagB(),row,Object.assign(el("p","note"),{id:"crowd2"}));{const p=orig("small_");p.append(el("i","","friends only"));$("body").append(p)}$("body").append(aiSwitch());swap(ME.f);meOn=true;
 buttons([["Back","",home],["Find someone","go",()=>{audio();brief(want=="any"?"any":want+"_net",()=>queueUp(want),()=>strangers(want))}]]);crowd();fit();
}
async function queueUp(want){
 lobbyOn();const L=lob;if(!L)return home();const q=L.q={want,since:now(),sent:0,pk:"",keys:null,pend:null,live:true};L.done=null;who=CH[ME.f];meOn=true;mood="idle";
 view(["h2","","Looking for someone"],["p","","",{id:"say",style:"margin-top:8px"}],["p","note","",{id:"crowd2"}]);$("body").append(aiSwitch());
 buttons([["Stop","",home],["Send a friend a link","go",()=>{const m=want=="any"?"":want;home();invite(m)}]]);crowd();fit();
 try{q.keys=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},false,["deriveBits"]);q.pk=b64(new Uint8Array(await crypto.subtle.exportKey("raw",q.keys.publicKey)))}catch{if(L.q===q){L.q=null;const s=$("say");if(s)s.textContent="This browser can't do it. Try sending a friend a link."}}
}
function unqueue(){if(lob&&lob.q){lob.q.live=false;lob.q=null;}}
/* keeps every number on screen true */
function crowd(){
 const n=lob?lob.seen.size:0,up=isUp(),a=$("crowd"),b=$("crowd2"),q=lob&&lob.q,there=!up?"Checking who's on...":n?`${n} other${n==1?"":"s"} on the train`:"Nobody else on right now";
 if(a&&a.textContent!==there)a.textContent=there;
 if(b){const w=q?[...lob.line].filter(([i,w])=>agree(q.want,w.m)).length:0,m=up?there+(q&&w?`, ${w} waiting too`:"")+".":there;if(b.textContent!==m)b.textContent=m}
 if(q&&$("say")){const s=floor((now()-q.since)/1000),a=aiLeft(lob,q),m=a!=null?`Waiting ${s} s. If nobody comes, an AI player joins in ${a} s.`:!up&&s>15?"Can't connect on this network. Try mobile data or a different Wi-Fi.":s<25?`Waiting ${s} s`:`Waiting ${s} s. Quiet night. A friend with a link is faster.`;if($("say").textContent!==m){const was=$("say").offsetHeight;$("say").textContent=m;if($("say").offsetHeight!==was)fit()}}
}
/* ready-made lines sit under the faces when you play a stranger */
function quickLines(T){for(const m of QUICK){const b=el("button","line_",m);b.onclick=()=>{shut();if(net&&t-lastEmo>.8){lastEmo=t;sendLine(m);toast("You: "+m,1.600)}};T.append(b)}}
addEventListener("pagehide",()=>lobbyOff());document.addEventListener("visibilitychange",()=>{if(document.hidden){if(!net&&!(lob&&lob.q))lobbyOff()}else{lobbyOn();lob?.relays.forEach(r=>r.wake())}});
