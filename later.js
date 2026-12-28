/* ---------- Unfinished Business: matches that wait ---------- */
/* No Such Thing and Pro mode with a friend don't need both players at the same time. Leaving puts the match on a list in this browser (nst-wait),
   and the relays hold the newest moves until the other player comes back. This file keeps the list, and listens for moves while you do something else.
   Matches with strangers, AI players and the other games still need both people there */
const WMAX=12,WNEW=7*864e5,WOLD=60*864e5;
const WKEEP=["key","role","u","n","f","rounds","g","log","secret","join","sent","talk","got","mode","pro","topic","had","fr","fq","saw"];
/* can this match be left and carried on later? */
const canWait=N=>!!N&&!N.bot&&!N.rnd&&!N.gone&&!N.over&&(N.log.length?!N.log[0].mode:!N.mode&&(!N.role||N.join));
const waitAll=()=>{const L=store("nst-wait");return(Array.isArray(L)?L:[]).filter(w=>w&&typeof w=="object"&&okTok(w.key)&&Array.isArray(w.log)&&now()-w.at<(w.log.length?WOLD:WNEW))};
const waitPut=L=>store("nst-wait",L.sort((a,b)=>b.at-a.at).slice(0,WMAX));
const waitDrop=key=>{const L=waitAll();if(L.some(w=>w.key===key))waitPut(L.filter(w=>w.key!==key))};
/* called whenever a running match is saved */
function waitKeep(N){
 if(!canWait(N)){if(N.over||N.gone)waitDrop(N.key);return}
 const L=waitAll(),i=L.findIndex(w=>w.key===N.key),o=i<0?{}:L.splice(i,1)[0],w={at:o.at||now()};for(const k of WKEEP)w[k]=N[k];
 if(o.len!==N.log.length)w.at=now();w.len=N.log.length;if(N.peer)w.p={n:N.peer.n,f:N.peer.f};waitPut([...L,w]);
}
/* the score, whose move it is, and if it has ended. Counts the same way as tally() and more() */
function waitState(w){
 const L=w.log,S=L[0],mine=w.role,s={pts:[0,0],turn:0,end:false,me:false,n:S?.p[1-mine].n||w.p?.n||"Your friend",f:S?S.p[1-mine].f:w.p?.f};
 if(w.bye){s.end=s.me=true;s.say=s.n+" ended this game";return s}
 if(!S){s.open=true;s.me=!mine&&!!w.came;s.say=mine?`Waiting for ${s.n} to start`:w.came?s.n+" is here. Start the game":"Nobody has opened your link yet";return s}
 let rounds=S.rounds,extra=false,i=1;
 for(;;i+=6){
  if(s.turn>=rounds*2){if(s.pts[0]!==s.pts[1]||extra){s.end=true;break}extra=true;rounds++}
  if(L.length<i+6)break;const[,,a,l,v,o]=L.slice(i,i+6),T=teller(w,i),ok=l.real!==v.lie;if(!o.d)s.pts[ok?1-T:T]+=(ok?2:v.lie?3:2)*(a.oath?2:1);s.turn++;
 }
 s.round=extra?"decider":`round ${floor(s.turn/2)+1} of ${S.rounds}`;const sc=`${s.pts[mine]} to ${s.pts[1-mine]}`;
 if(s.end){s.me=true;s.say=`It's over. See who won`;return s}
 const ph=(L.length-1)%6,T=teller(w,L.length)===mine;s.me=ph==0||ph==2?T:ph==4?T:!T;
 s.say=(s.me?ph==0?"Your turn to tell a story":ph==1?"Hear the story and ask a question":ph==2?"Answer the question":ph==3?"Real or a lie? Decide":"Your turn":`Waiting for ${s.n}`)+`. ${sc}, ${s.round}`;return s;
}
/* opens one of them again */
function waitOpen(key){
 audio();const w=waitAll().find(w=>w.key===key);if(!w)return waitPage();if(net)leaveNet();
 store("nst-room2",w);history.replaceState(null,"","#play-"+key);openLink();
}
/* tells the other player, in whatever chat the two of them use. The game can't send a notification by itself */
const waitTell=(b,key,n)=>shareIt(b,`${n}, it's your turn in No Such Thing. Our game is waiting for you:`,SITE+"#play-"+key);

/* --- on the main menu, and the list --- */
function waitRow(){
 if(!ONLINE)return;waitWatch();$("waitB")?.remove();const L=waitAll();if(!L.length)return;
 const S=L.map(waitState),m=S.filter(s=>s.me),noted=S[L.findIndex(w=>w.un)],b=el("button","go wide wait_"+(m.length?" on":""),"Unfinished Business",el("small","",m.length>1?`Your turn in ${m.length} games`:m.length?m[0].say.endsWith("ended this game")?m[0].say:m[0].say.startsWith("Your turn")||m[0].end||m[0].open?`${m[0].n}: ${m[0].say}`:`Your turn with ${m[0].n}`:noted?`${noted.n} left you a note`:L.length>1?`${L.length} games are waiting for your friends`:S[0].say));
 b.id="waitB";b.onclick=()=>{tone(520,.06,.1);waitPage()};if(m.length)b.append(el("i","",String(m.length)));$("acts").prepend(b);fit();
}
function waitPage(){
 home();$("line").classList.remove("on");const L=waitAll();$("game").dataset.wait=1;
 view(["h2","","Unfinished Business"],["p","",L.length?"Play your turn at any time. Your friend can play later.":"No games are waiting. Start a No Such Thing game with a friend, and you can both play at any time.",{style:"margin-top:6px"}]);
 const D=el("div","waits");$("body").append(D);
 for(const[w,s]of L.map(w=>[w,waitState(w)]).sort((a,b)=>b[1].me-a[1].me)){
  const b=el("button","opp"+(s.me?" me_":""),"",face_(s.f==null?w.f:s.f),el("span","",s.open&&!w.came&&!w.role?"New game":s.n,el("small","",s.say),...(w.un?[el("small","wnote",`Note: ${w.nt}`)]:[])));b.onclick=()=>waitOpen(w.key);
  const x=el("button","wx","×");x.setAttribute("aria-label",`End the game with ${s.n}`);
  /* the first tap asks, the second one ends it */
  x.onclick=()=>{if(!x.classList.contains("sure")){x.classList.add("sure");x.textContent="End it?";return}waitEnd(w.key);waitPage()};D.append(el("div","wrow","",b,x))}
 buttons([["Back","",()=>home()],["New game","go",()=>{audio();pro=false;invite()}]]);fit();
}

/* --- listening while another page is open --- */
let wnet=null;
function waitWatch(){
 const L=waitAll().filter(w=>w.key!==net?.key),id=L.map(w=>w.key).sort().join();if(wnet?.id===id)return;
 if(wnet){const old=wnet;wnet=null;setTimeout(()=>old.relays.forEach(r=>r.stop()),900)}if(!id)return;
 const W=wnet={id,relays:[],by:new Map,said:new Map};
 Promise.all(L.map(async w=>{const t="nosuchthing/"+hex((await digest("nst room 2 "+w.key)).slice(0,12));W.by.set(t,{key:w.key,role:w.role,t,aes:await crypto.subtle.importKey("raw",await digest("nst key "+w.key),"AES-GCM",false,["encrypt","decrypt"])})})).then(()=>{
  if(wnet!==W)return;W.relays=RELAYS.map(x=>relay(x,"nsw"+code().slice(0,8),[...W.by.keys()],(t,p,top)=>waitHear(W,W.by.get(top),t,p),()=>{}))});
}
/* the note this phone leaves in the match. more: what is different from usual */
async function waitSay(W,k,w,more){
 const o={u:w.u,r:w.role,n:w.n,f:w.f,g:w.g,len:w.log.length,join:w.join,rounds:w.rounds,id:ME.id,fl:flOk(ME.fl),lk:myLook(),mode:"",pro:w.pro?1:0,tp:w.topic,sl:1,fv:1,as:1,log:w.log,sent:w.sent,...more};
 try{const p=await seal_(k.aes,o);for(const r of W.relays)r.send("",p,true,k.t+"/"+w.role)}catch{}
}
async function waitHear(W,k,t,p){
 if(!k||!p.length||t[0]!=="01"[1-k.role]&&t!=="h"+(1-k.role))return;let o;try{o=await open_(k.aes,p)}catch{return}
 if(wnet!==W||net?.key===k.key||!o||o.r===k.role)return;const L=waitAll(),w=L.find(w=>w.key===k.key);if(!w||o.u===w.u)return;
 const S=w.log[0],guest=w.role?null:S?.u;if(guest&&guest!==o.u)return;const was=waitState(w);
 if(!w.role&&!S&&!o.join)return;
 /* notes the other player left. The match itself picks them up when it is opened */
 const S_=Array.isArray(o.sent)?o.sent.slice(-30).filter(x=>(+x?.i||0)>(w.got||0)&&tidy(x?.m,120)):[],note=S_.length>(w.un|0);if(note){w.un=S_.length;w.nt=tidy(S_.at(-1).m,120);waitPut(L)}
 if(Array.isArray(o.log)&&o.log.length&&(o.g>w.g||(o.g|0)===w.g&&(o.log.length>w.log.length||waitFirst(w,o)))){
  const l=o.log.slice(0,600).map(clean);if(l[0].k!="start"||l[0].mode||w.role&&l[0].u!==w.u)return;
  if(o.g>w.g||!w.log.length||waitFirst(w,o)){w.secret=null;w.saw=0}w.log=l;w.len=l.length;w.g=o.g|0;w.at=now();
 }else if((o.len|0)<w.log.length&&!o.bye){if(now()-(W.said.get(k.key)||0)>5000){W.said.set(k.key,now());waitSay(W,k,w)}return}
 else if(!w.role&&!S)w.came=1;
 if(!w.log.length||!w.p)w.p={n:tidy(o.n,12)||"Your friend",f:cl(o.f|0,0,CH.length-1)};
 if(o.bye&&!waitState(w).end)w.bye=1;
 waitPut(L);const s=waitState(w);if(s.me&&(!was.me||s.say!==was.say)){
  if(document.hidden)document.title="Your move! No Such Thing";else if(!cine&&!tutOn&&!$("sheet").open){toast(w.bye?s.say+".":s.end||s.open?`${s.n}: ${s.say}.`:`${s.n} has played. It's your turn.`,5);tone(740,.1,.1)}}
 else if(note&&!document.hidden&&!cine&&!tutOn&&!$("sheet").open){toast(`${s.n} left you a note.`,5);tone(740,.1,.1)}
 if($("waitB")||$("acts").querySelector(".story_"))waitRow();else if($("body").querySelector(".waits")&&!$("body").querySelector(".sure"))waitPage();
}
/* both pages may have started the match at the same moment. Then the guest's start counts, on both */
const waitFirst=(N,o)=>!N.role&&(o.g|0)===N.g&&N.log.length>0&&o.log.length===N.log.length&&!!o.log[0]?.ft&&!N.log[0].ft;
/* ends it for both */
function waitEnd(key){const w=waitAll().find(w=>w.key===key),W=wnet,k=W&&[...W.by.values()].find(k=>k.key===key);if(w&&k&&!waitState(w).end)waitSay(W,k,w,{bye:1});waitDrop(key)}

/* --- in the match --- */
/* the guest has joined, but the player who sent the link is not there: start without them, and let the guest tell the first story */
function waitStart(N){
 const P=N.peer;if(!N.role||!N.join||N.log.length||!P||!P.as||P.bye||P.mode||P.len||N.rnd||N.bot||now()-P.at<9000||now()-(N.since||now())<7000)return false;
 N.pro=P.pro;N.log=[clean({k:"start",mode:"",pro:P.pro,ft:1,sl:P.sl?1:0,tp:P.tp,u:N.u,rounds:P.rounds,p:[{n:P.n,f:P.f,id:P.id},{n:N.n,f:N.f,id:ME.id}]})];keep(N);share(N);arrived(N);return true;
}
/* The answer carries the truth in a closed box. It is opened by the game right after the other player decides, so nobody has to wait for the storyteller to come back */
const waitBox=x=>b64(enc.encode(JSON.stringify({lie:!!x.lie,mine:!!x.mine,salt:x.salt,fact:x.lie?"":x.item[4]})));
function waitUnbox(e){try{const o=e?.x?JSON.parse(dec.decode(un64(e.x))):null;return o&&typeof o=="object"?{k:"reveal",lie:o.lie,mine:o.mine,salt:o.salt,fact:o.fact}:null}catch{return null}}
/* under a waiting screen: go and do something else, or tell the other player */
function waitButtons(N){
 if(!canWait(N)||!N.log.length)return;const n=duel.P[1].n,a=$("acts"),mk=(t,s,f)=>{const b=el("button","idle_",t,el("small","",s));b.onclick=()=>{tone(520,.06,.1);f(b)};return b};
 a.style.gridTemplateColumns="";a.style.setProperty("--n",2);a.replaceChildren(mk("Play later","Your game is saved",()=>home()),mk("Tell "+n,"Send a message",b=>waitTell(b,N.key,n)));fit();
}
css(`.wrow .opp .wnote{color:var(--ink);background:#fff3c4;border-radius:8px;padding:3px 8px 4px;margin-top:5px;width:fit-content;max-width:100%;overflow-wrap:anywhere}#top #coinB{flex:none}#top[data-m=""] #meB{flex:0 1 auto;min-width:44px}@media(max-width:400px){#top[data-m=""] #meB{padding:4px}#top[data-m=""] #meB span{display:none}}@media(max-width:350px){#top[data-m=""]{gap:5px}#coinB{padding:0 5px 0 8px;gap:4px;font-size:14px!important}#coinB .coin{display:none}#coinB span{padding:0 9px}}
#acts .wait_{position:relative;background:#6d2f60!important;min-height:58px}#acts .wait_.on{background:#ffc94d!important;color:var(--ink)}#acts .wait_ i{position:absolute;right:14px;top:50%;translate:0 -50%;min-width:28px;height:28px;padding:0 6px;border-radius:14px;background:var(--tomato);color:#fff;font:700 16px/28px Barlow,sans-serif}
.waits{display:grid;gap:8px;margin-top:12px}.wrow{display:flex;gap:6px;align-items:stretch}.wrow .opp{flex:1;color:var(--ink);font-weight:700;font-size:18px;line-height:1.2}.wrow .opp small{display:block;line-height:1.25;margin-top:2px}.wrow .me_{box-shadow:inset 0 0 0 3px #ffc94d,inset 0 0 0 5px var(--ink)}
.wx{flex:none;min-width:44px;border-radius:14px;font-size:22px;color:#6d2f60}.wx.sure{background:var(--tomato);color:#fff;font-size:15px;padding:0 10px}`);
