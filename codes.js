/* ---------- join codes: six letters and numbers instead of a link ----------
   Every invite link has a code that belongs to it, worked out from the secret part of the link, so everyone in a party sees the same one.
   While a match or a party is open, its host leaves a locked note on the relays. Only somebody who has the code can find and open it.
   The note says which game it is and holds the secret part of the link, so a code opens exactly what the link opens.
   Finding the note is slow on purpose (PBKDF2), so that nobody can try all the codes. */
const CSET="ABCDEFGHJKMNPQRSTUVWXYZ23456789",CLEN=6,CAGE=12*36e5;
let byCode=false,codeOut=null;
const codeOf=async key=>[...(await digest("nst code 1 "+key)).slice(0,CLEN)].map(x=>CSET[x%CSET.length]).join("");
/* where the note for a code lies, and the key that opens it */
async function codeSpot(c){
 const k=await crypto.subtle.importKey("raw",enc.encode(c),"PBKDF2",false,["deriveBits"]),b=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode("nst code spot 1"),iterations:200000},k,352));
 return{topic:"nosuchthing/"+hex(b.slice(0,12)),aes:await crypto.subtle.importKey("raw",b.slice(12),"AES-GCM",false,["encrypt","decrypt"])};
}

/* --- the host's side --- */
/* the match or party on this phone that a code should open now */
const codeRoom=()=>net&&net.aes&&!net.role&&!net.log.length&&!net.rnd&&!net.bot&&!net.fr?{k:"play",key:net.key,relays:net.relays}:pty&&pty.in&&pty.S&&pHost(pty)?{k:"party",key:pty.key,relays:pty.relays}:null;
async function codeBeat(){
 const R=codeRoom(),O=codeOut;
 if(O&&O.k=="play"&&(!R||R.key!==O.key)){codeGone();if(!R)return}
 if(!R)return;
 if(codeOut?.key!==R.key){const o=codeOut={...R,spot:null};o.spot=await codeSpot(await codeOf(R.key));if(codeOut!==o||codeRoom()?.key!==o.key){if(codeOut===o)codeOut=null;return}}
 const o=codeOut;if(!o.spot)return;o.relays=R.relays;
 const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},o.spot.aes,enc.encode(JSON.stringify({k:o.k,key:o.key,at:now()})))),m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);
 if(codeOut===o&&codeRoom()?.key===o.key)for(const r of o.relays)r.send("",m,true,o.spot.topic+"/k");
}
/* takes the note away: the seat is taken, or the match or party is over */
function codeGone(){const o=codeOut;codeOut=null;if(o?.spot)for(const r of o.relays)r.send("",new Uint8Array(0),true,o.spot.topic+"/k")}
if(ONLINE)setInterval(()=>codeBeat().catch(()=>{}),2500);

/* the code on the waiting page, with a button to copy it */
function codeCard(key){
 const d=el("div","codecard"),b=el("b","","......"),c=el("button","","Copy code");c.disabled=true;d.append(el("span","","Code"),b,c);
 codeOf(key).then(x=>{b.textContent=x;b.setAttribute("aria-label",[...x].join(" "));c.disabled=false;
  c.onclick=()=>(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>{c.textContent="Copied";setTimeout(()=>c.textContent="Copy code",2500)},()=>{getSelection().selectAllChildren(b);c.textContent="Select and copy"})});
 return d;
}

/* --- the box on the menu --- */
function codeBox(){
 const f=el("form","codebox"),i=el("input","f"),go=el("button","cgo","Join"),mk=el("button","cmk","Make a code"),say=el("p","note");
 Object.assign(i,{id:"jcode",placeholder:"Enter code",autocomplete:"off",spellcheck:false,enterKeyHint:"go"});i.setAttribute("autocapitalize","characters");i.setAttribute("aria-label","Enter a code to join a game");
 say.id="jsay";say.setAttribute("role","status");say.hidden=true;mk.type="button";mk.onclick=()=>{audio();codePage()};
 const tell=m=>{say.textContent=m;say.hidden=!m;fit()};
 i.oninput=()=>{const l=i.value.match(/#(play|party)-([a-z2-9]{16})/);if(l)return codeGo(l[1],l[2]);i.value=i.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,CLEN);if(!say.hidden)tell("")};
 f.onsubmit=e=>{
  e.preventDefault();audio();if(go.disabled)return;const c=i.value;
  if(c.length<CLEN){tell(`A code has ${CLEN} letters and numbers.`);return i.focus()}
  go.disabled=i.readOnly=true;tell("Looking for the game...");
  codeFind(c,()=>i.isConnected).then(o=>{
   if(!i.isConnected)return;if(o.key)return codeGo(o.k,o.key);
   go.disabled=i.readOnly=false;tell(o.off?"Can't connect on this network. Try mobile data or a different Wi-Fi.":"No open game has this code. Check it, and ask your friend to keep the game open.");
  });
 };
 f.append(i,go,mk);return[f,say];
}
/* the box goes under the big buttons */
function codeRow(){if(!ONLINE)return;$("acts").append(el("div","coderow","",...codeBox()));fit()}
/* looks for the note on every relay. Answers {k,key}, or {off} when there is no connection, or {} when nothing is there */
async function codeFind(c,still){
 const s=await codeSpot(c);
 return new Promise(done=>{
  let L=[],since=0,over=false;const born=now(),end=o=>{if(over)return;over=true;clearInterval(T);L.forEach(r=>r.stop());done(o)};
  const T=setInterval(()=>{if(!still())return end({});if(!since&&L.some(r=>r.ok))since=now();if(since&&now()-since>6000)end({});else if(!since&&now()-born>16000)end({off:true})},200);
  L=RELAYS.map(x=>relay(x,"nsc"+code().slice(0,8),s.topic,async(t,p)=>{
   if(t!="k"||!p.length)return;
   try{const o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:p.slice(0,12)},s.aes,p.slice(12))));if((o.k=="play"||o.k=="party")&&/^[a-z2-9]{16}$/.test(o.key)&&now()-o.at<CAGE)end({k:o.k,key:o.key})}catch{}
  },()=>{}));
 });
}
/* from here on it is the same as opening the link */
function codeGo(k,key){history.replaceState(null,"",location.pathname+`#${k}-`+key);k=="party"?openParty():openLink()}
/* what should the new code open? */
function codePage(){
 view(["h2","","Make a code"],["p","","Your friends type this code on the main menu to join you. What do you want to play?",{style:"margin-top:6px"}]);
 const go=f=>()=>{audio();byCode=true;f()};
 buttons([[["1v1","You and one friend"],"go half hot",go(()=>invite())],[["Party","3 to 8 friends"],"go half fun",go(()=>brief("party",partyPage,home))],["Back","full",home]],12);fit();
}
