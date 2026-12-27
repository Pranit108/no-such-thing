/* ---------- voice chat ---------- */
/* Players hear each other through WebRTC: the sound goes straight from phone to phone, encrypted, and never through a server of ours.
   The two phones find each other with short notes (the offer and the answer) on the same locked channel as the match or party.
   Nobody is heard until they turn their own microphone on, and two players only connect when both have done it.
   In a party every pair has its own line, so 8 people make 7 lines on each phone. Speech is small, about 28 kbit/s for a line.
   Discord does not allow WebRTC, and people there are in a call already, so there is no button inside Discord */
const VOICE=ONLINE&&!DISCORD&&!!(self.RTCPeerConnection&&navigator.mediaDevices?.getUserMedia);
/* these only tell a phone its own address on the internet, so the two can find each other. No sound goes through them */
const ICE=self.__ice||[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]}];
const VTRIES=3;
let voc=null,voBusy=false,voMem={id:"",no:false,shut:new Set,told:new Set};

/* the match or party I am in, and the people in it. rnd: a stranger */
function voRoom(){
 if(!VOICE)return null;
 if(pIn()&&pty.S.pl[pty.u]){const P=pty;return{id:P.key,u:P.u,party:true,L:P.S.list.filter(u=>u!==P.u&&!isAI(u)&&P.hear[u]).map(u=>({u,n:pName(P.S,u),...P.hear[u].vo,off:P.hear[u].bye})),beat:()=>pBeat(P),send:o=>post(P,"v/"+P.u,o)}}
 const N=net;if(!N||N.bot||!N.log.length||!N.peer||!N.peer.vo?.ok)return null;
 return{id:N.key,u:N.u,rnd:!!N.rnd,L:[{u:N.peer.u,n:N.peer.n,...N.peer.vo,off:N.peer.bye}],beat:()=>beat(N),send:o=>post(N,"v"+N.role,o)};
}
/* what everybody in the room is told: on is a new word each time I turn my voice on, no is the word of an ask I turned down */
const voFacts=id=>({ok:VOICE?1:0,on:voc&&voc.id===id?voc.sid:"",m:voc?.muted?1:0,no:voMem.id===id?voMem.said||"":"",a:now()});
/* the relays can deliver an old note after a new one, so the newest one counts */
const voRead=(o,was)=>!o||typeof o!="object"||was&&!(+o.a>was.a)?was||null:{ok:!!o.ok,on:tidy(o.on,16),m:!!o.m,no:tidy(o.no,16),a:+o.a||0};

/* --- on and off --- */
async function voStart(){
 const R=voRoom();if(!R||voc||voBusy)return;voBusy=true;voCard();let mic;
 try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
 catch(e){voBusy=false;return toast(e?.name=="NotAllowedError"?"The microphone is blocked. Allow it for this site in your browser settings.":e?.name=="NotFoundError"?"No microphone found on this device.":"The microphone did not start. Another app may be using it.",5)}
 voBusy=false;const Q=voRoom();if(!Q||Q.id!==R.id||voc){mic.getTracks().forEach(x=>x.stop());return}
 voMem.no=false;voMem.said="";voc={id:R.id,sid:code(),mic,muted:false,links:new Map,at:now()};mic.getAudioTracks()[0].onended=()=>{if(voc?.mic===mic){voStop();toast("The microphone stopped.",4)}};
 tone(660,.08,.1);tone(990,.1,.1,"triangle",.07);voDuck();Q.beat();voTick();
}
/* me: I tapped Stop myself */
function voStop(me){
 const V=voc;if(!V)return;voc=null;for(const l of V.links.values())voDrop(l);V.mic.getTracks().forEach(x=>{x.onended=null;x.stop()});
 const R=voRoom();if(R&&R.id===V.id){R.beat();/* somebody who has left a stranger's voice is not asked again in this match */if(R.rnd&&me)voMem.no=true}voDuck();voMark(new Set);voCard();voDraw();
}
function voMute(){if(!voc)return;voc.muted=!voc.muted;voc.mic.getAudioTracks().forEach(x=>x.enabled=!voc.muted);tone(voc.muted?440:660,.07,.1);voRoom()?.beat();voPanel();voDraw()}
/* the music goes down while people talk */
function voDuck(){if(voG&&A)voG.gain.setTargetAtTime(voc?.4:1,A.currentTime,.2)}

/* --- the lines --- */
function voDrop(l){l.gone=true;try{l.pc?.close()}catch{}if(l.aud){l.aud.pause();l.aud.srcObject=null}}
/* the side with the lower id calls, so two phones never call each other at once */
function voTick(){
 const R=voRoom();if(voMem.id!==(R?.id||""))voMem={id:R?.id||"",no:false,said:"",shut:new Set,told:new Set};
 const V=voc;if(V&&(!R||R.id!==V.id)){voStop();return}
 if(R&&V){
  for(const[u,l]of V.links){const o=R.L.find(x=>x.u===u);if(!o||o.off||o.on!==l.on){voDrop(l);V.links.delete(u)}}
  for(const o of R.L){
   if(!o.on||o.off)continue;let l=V.links.get(o.u);if(!l){l={u:o.u,on:o.on,call:R.u<o.u,n:0,tries:0,at:now()};V.links.set(o.u,l);if(l.call)voCall(V,l)}
   const s=l.pc?.connectionState;if(s=="connected"){l.tries=0;l.ok=true;l.bad=false;l.at=now();if(l.aud?.paused)l.aud.play().catch(()=>{});continue}
   const late=now()-l.at;
   if(!l.call){l.ok=false;if(late>55000)l.bad=true;continue}
   if(s=="failed"&&!l.bad||late>15000&&!l.bad){l.ok=false;if(l.tries>=VTRIES)l.bad=true;else voCall(V,l)}
   else if(l.offer&&!l.got&&now()-l.sent>2500){l.sent=now();R.send(l.offer)}
  }
  /* they said no */
  const no=R.L.find(o=>o.no===V.sid);if(no&&!R.party){voStop();toast(no.n+" does not want to talk now.",4)}
 }
 if(R&&!V)voAsked(R);voPanel();voDraw();
}
function voPeer(V,l){
 try{l.pc?.close()}catch{}const pc=l.pc=new RTCPeerConnection({iceServers:ICE});l.at=now();l.got=false;
 for(const x of V.mic.getAudioTracks())pc.addTrack(x,V.mic);
 pc.ontrack=e=>{if(l.gone||l.pc!==pc)return;const a=l.aud||(l.aud=new Audio);a.autoplay=true;a.playsInline=true;a.srcObject=e.streams[0]||new MediaStream([e.track]);a.play().catch(()=>{})};
 pc.onconnectionstatechange=()=>{if(l.gone||l.pc!==pc)return;if(pc.connectionState=="connected"){tone(880,.07,.08);const s=pc.getSenders()[0],p=s?.getParameters();if(p?.encodings?.[0]){p.encodings[0].maxBitrate=28000;s.setParameters(p).catch(()=>{})}}voTick()};
 return pc;
}
/* waits until the phone knows its own addresses, so one note is enough */
const voGather=pc=>new Promise(ok=>{if(pc.iceGatheringState=="complete")return ok();const f=setTimeout(ok,2000);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState=="complete"){clearTimeout(f);ok()}})});
async function voCall(V,l){
 l.tries++;l.offer=null;const n=l.n=max(now(),l.n+1),pc=voPeer(V,l);
 try{await pc.setLocalDescription(await pc.createOffer());await voGather(pc)}catch{return}
 if(l.gone||l.pc!==pc)return;l.offer={u:voRoom()?.u,to:l.u,a:V.sid,b:l.on,n,k:"o",s:pc.localDescription.sdp};l.sent=now();voRoom()?.send(l.offer);
}
/* a note from another phone. Only somebody whose voice is on, and only while mine is on too */
async function voHear(id,o){
 const V=voc,R=voRoom();if(!V||!R||R.id!==id||V.id!==id||!o||o.to!==R.u||o.b!==V.sid||typeof o.s!="string"||o.s.length>20000||!Number.isFinite(o.n))return;
 const p=R.L.find(x=>x.u===o.u);if(!p||p.on!==o.a||p.off)return;let l=V.links.get(p.u);if(l&&l.on!==o.a){voDrop(l);V.links.delete(p.u);l=null}
 try{
  if(o.k=="a"){if(l?.call&&o.n===l.n&&l.pc?.signalingState=="have-local-offer"){l.got=true;await l.pc.setRemoteDescription({type:"answer",sdp:o.s})}return}
  if(o.k!="o"||R.u<p.u)return;if(!l){l={u:p.u,on:o.a,call:false,n:0,tries:0,at:now()};V.links.set(p.u,l)}
  if(o.n<l.n)return;if(o.n===l.n){if(l.answer)R.send(l.answer);return}
  l.n=o.n;l.answer=null;l.bad=false;const pc=voPeer(V,l);await pc.setRemoteDescription({type:"offer",sdp:o.s});await pc.setLocalDescription(await pc.createAnswer());await voGather(pc);
  if(l.gone||l.pc!==pc)return;l.answer={u:R.u,to:p.u,a:V.sid,b:o.a,n:o.n,k:"a",s:pc.localDescription.sdp};R.send(l.answer);
 }catch{}
}

/* --- who is talking: a ring around their face, and their character moves its mouth --- */
function voListen(){
 const V=voc,on=new Set;if(V)for(const l of V.links.values()){if(!l.ok)continue;const r=l.pc.getReceivers()[0],s=r?.getSynchronizationSources?.()[0];if(s&&s.audioLevel>.012&&s.timestamp!==l.ts)l.loud=now();l.ts=s?.timestamp;if(now()-(l.loud||0)<350)on.add(l.u)}
 voMark(on);
}
function voMark(on){
 const P=pIn()?pty:null;if(on.size&&(!P||P.S&&pTurn(P.S)&&on.has(P.S.teller)))chat_=max(chat_,t+.2);
 $("h1").classList.toggle("spk",!P&&on.size>0);$("vocB").classList.toggle("spk",on.size>0);$("gcv").classList.toggle("spk",on.size>0);
 if(P)for(const u in seatEls)seatEls[u].classList.toggle("spk",on.has(u));
}

/* --- the button and the small card --- */
function voDraw(){
 const R=voRoom(),V=voc,on=R?R.L.filter(o=>o.on&&!o.off).length:0,ask=!!R&&!V&&on>0&&!voMem.no,k=!V?"off":V.muted?"mute":[...V.links.values()].some(l=>l.ok)?"on":"wait";
 $("game").classList.toggle("hasvo",!!R&&!R.party);$("gcv").hidden=!R||!R.party;
 for(const b of[$("vocB"),$("gcv")]){b.dataset.v=k;b.classList.toggle("ask",ask);const i=b.querySelector("i");i.hidden=!(R&&R.party&&on);i.textContent=on;b.setAttribute("aria-label",!V?"Turn on voice chat"+(ask?`. ${on==1?"1 person is":on+" people are"} talking`:""):"Voice chat is on"+(V.muted?", you are muted":"")+". Open voice settings")}
 if(!R&&!$("vcard").hidden)voCard();
}
const VRISK="A stranger will hear your real voice. Do not say your full name, phone number or address. Your phones connect directly, so a skilled person could find your internet address. You can stop at any time.";
/* kind: ask (they want to talk), sure (before I talk to a stranger), set (my own settings). Nothing: closes it */
function voCard(kind,txt="",small="",...bs){
 const C=$("vcard");C.dataset.k=kind||"";C.hidden=!kind;if(!kind)return C.replaceChildren();
 C.replaceChildren(el("p","",txt),...(small?[el("p","sm_",small)]:[]),el("div","","",...bs.map(([m,c,f])=>{const b=el("button",c,m);b.onclick=()=>{audio();tone(520,.06,.1);f()};return b})));
}
function voAsked(R){
 const L=R.L.filter(o=>o.on&&!o.off),C=$("vcard");
 if(R.party){for(const o of L)if(!voMem.told.has(o.on)){voMem.told.add(o.on);pLine(pty,{m:o.n+" turned on voice. Tap the microphone to talk.",sys:"in"},true)}return}
 const o=L[0];if(C.dataset.k=="ask"&&(!o||C.dataset.on!==o.on))return voCard();
 if(!o||voMem.no||voMem.shut.has(o.on)||cine||tutOn||!C.hidden||$("dlg").open||$("sheet").open)return;
 const shut=()=>{voMem.shut.add(o.on);voMem.said=o.on;if(R.rnd)voMem.no=true;voCard();R.beat();voDraw()};
 voCard("ask",`${o.n} wants to talk with voice chat.`,R.rnd?VRISK:"",[R.rnd?"No":"Not now","",shut],["Talk","yes",voStart]);C.dataset.on=o.on;tone(660,.1,.1);tone(880,.14,.1,"triangle",.1);$("live").textContent=o.n+" wants to talk with voice chat.";
}
/* one line that always says who can hear whom */
function voSay(R){
 const V=voc,G=x=>andList(x.map(o=>o.n)),of=o=>V.links.get(o.u),L=R.L.filter(o=>!o.off),on=L.filter(o=>o.on),ok=on.filter(o=>of(o)?.ok),bad=on.filter(o=>of(o)?.bad),go=on.filter(o=>!of(o)?.ok&&!of(o)?.bad),mu=ok.filter(o=>o.m),m=[];
 if(!on.length)return R.party?"Nobody else has turned on voice yet.":`Waiting for ${L[0]?.n||"the other player"} to turn on voice.`;
 if(ok.length)m.push(`You are talking with ${G(ok)}.`);if(mu.length)m.push(`${G(mu)} ${mu.length>1?"are":"is"} muted.`);if(go.length)m.push(`Connecting to ${G(go)}...`);
 if(bad.length)m.push(`Voice can't connect to ${G(bad)}. Try a different Wi-Fi or mobile data.`);if(V.muted)m.push("You are muted.");return m.join(" ");
}
function voPanel(open){
 const C=$("vcard"),R=voRoom(),V=voc;if(!open&&C.dataset.k!="set")return;if(!R||!V)return voCard();const m=voSay(R),k=m+V.muted;if(C.dataset.k=="set"&&C.dataset.s===k)return;C.dataset.s=k;
 const bad=[...V.links.values()].some(l=>l.bad);voCard("set",m,"",["Close","",()=>voCard()],...(bad?[["Try again","",voAgain]]:[]),[V.muted?"Unmute me":"Mute me","",voMute],["Stop voice","no_",()=>voStop(true)]);
}
/* a new word makes both sides start from the beginning */
function voAgain(){const V=voc,R=voRoom();if(!V||!R)return;for(const l of V.links.values())voDrop(l);V.links.clear();V.sid=code();R.beat();voTick()}
function voTap(){
 audio();const R=voRoom();if(!R)return;if(voc)return $("vcard").dataset.k=="set"?voCard():voPanel(true);
 if(R.rnd&&$("vcard").dataset.k!="ask")return $("vcard").hidden?voCard("sure","Talk with this stranger?",VRISK,["Cancel","",()=>voCard()],["Talk","yes",voStart]):voCard();
 voStart();
}
$("vocB").onclick=$("gcv").onclick=voTap;cv.addEventListener("pointerdown",()=>{if(["set","sure"].includes($("vcard").dataset.k))voCard()});
if(VOICE){setInterval(voTick,1000);setInterval(voListen,120)}
