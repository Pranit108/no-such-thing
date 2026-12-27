/* ---------- the group chat of a party ---------- */
/* The chat is a part of the game: everyone asks there, and the storyteller answers. On a phone it always stands below the game, on a wide screen beside it.
   A phone on its side has no room, so there it opens with a button and new lines float over the picture.
   Every message has an id (who:when) so that people can react to it. The story and the result have an id that is the same on every phone. */
const RX=["\u{1F602}","\u{1F9E2}","\u{1F631}","\u{1F44D}"],RXN=["Laugh","That's a lie","Shocked","Nice"];
const wideChat=()=>innerWidth>=900&&innerHeight>=500,dockChat=()=>innerHeight>=500;
function pLine(P,x,fresh_){
 if(!x.sys){const p=P.S?.pl[x.u];if(p){x.n=p.n;x.f=p.f}}if(!x.flash){P.chat.push({...x,i:now()});P.chat=P.chat.slice(-120)}
 const log=$("gclog"),end=log.scrollHeight-log.scrollTop-log.clientHeight<60||x.u===P.u;if(!x.flash)log.append(pRow(x));while(log.children.length>120)log.firstChild.remove();if(end)log.scrollTop=log.scrollHeight;
 if(!fresh_)return;
 if(!x.sys){
  grp.bub[x.u]={m:x.m,at:t};pBub(P,x);
  if(x.u!==P.u){const c=CH[x.f||0];tone(c.pitch*1.5,.07,.09);tone(c.pitch*1.9,.07,.09,"triangle",.08);$("live").textContent=x.n+": "+x.m;if(!document.body.classList.contains("gco")&&!dockChat()){P.unread++;pDot()}}
  if(P.S&&pTurn(P.S)&&P.S.teller===x.u)chat_=t+min(2.4,.5+x.m.length*.04);
  if(pHost(P)&&!isAI(x.u))pBotHear(P,x);
 }
 if(x.quiet||$("game").classList.contains("group"))return;const f=$("feed"),r=pRow(x);r.classList.add("in");f.append(r);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>{r.classList.add("bye");setTimeout(()=>r.remove(),400)},x.sys?4200:8000);
}
function pRow(x){
 const p=x.sys?el("p","sys "+x.sys,x.m):el("p","","",face_(x.f||0),el("b","",x.n||"Someone"),el("span","",x.m));if(!x.sys){p.style.setProperty("--c",HUES[x.f||0]);if(x.u===pty?.S?.teller&&pTurn(pty.S))p.classList.add("tl")}
 if(x.id){p.dataset.id=x.id;p.tabIndex=0;p.setAttribute("role","button");pRxDraw(p)}return p;
}
function pChatDraw(){const L=$("gclog");L.replaceChildren(...(pty.chat.length?pty.chat:[{m:"Say hello! Everyone in the party sees this chat. Tap a message to react.",sys:"i"}]).map(pRow));L.scrollTop=L.scrollHeight;pty.unread=0;pDot()}
function pDot(){const d=$("gcn"),n=pty?.unread|0;d.hidden=!n;d.textContent=n>9?"9+":n}
function pToggle(on){const b=document.body.classList;b.toggle("gco",on);$("gcb").setAttribute("aria-expanded",on);if(on&&pty){pty.unread=0;pDot();$("gclog").scrollTop=1e6}}

/* --- bubbles --- */
/* the storyteller speaks from the big picture, everybody else from their face at the top */
let bubZ=5;
function pBub(P,x){
 const S=P.S;if(!S||!pTurn(S))return;
 if(x.u===S.teller){const b=$("tbub");b.textContent=x.m.length>90?x.m.slice(0,88).trim()+"\u2026":x.m;b.className="";void b.offsetWidth;b.className="on";clearTimeout(b.k);b.k=setTimeout(()=>b.className="",2600+x.m.length*45);return}
 const e=seatEls[x.u],b=e?.children[4],box=$("seats");if(!b)return;b.textContent=x.m.length>70?x.m.slice(0,68).trim()+"\u2026":x.m;b.className="";void b.offsetWidth;b.className="on";e.style.zIndex=++bubZ;
 const W=b.offsetWidth,mid=e.offsetLeft+e.offsetWidth/2,L=cl(mid-W/2,4,max(4,box.clientWidth-W-4));for(const u in seatEls){const o=seatEls[u].children[4];if(o!==b&&o?.className){const A=o.getBoundingClientRect(),l=box.getBoundingClientRect().left+L;if(A.left<l+W+4&&A.right>l-4)o.className=""}}b.style.left=L-e.offsetLeft+"px";b.style.setProperty("--ax",cl(mid-L,14,W-14)+"px");clearTimeout(b.k);b.k=setTimeout(()=>b.className="",2400+b.textContent.length*45);
}

/* --- reactions --- */
/* P.rx: message id -> {player: which one}. My own newest ones go out with every sign of life, so a lost message does no harm */
function pRxDraw(p){
 const m=pty?.rx[p.dataset.id];p.querySelector("em")?.remove();if(!m)return;const n=RX.map(()=>0);for(const u in m)if(m[u]>=0)n[m[u]]++;if(!n.some(x=>x))return;
 const e=el("em");n.forEach((c,i)=>{if(c){const s=el("i",m[pty.u]===i?"me":"",RX[i]+(c>1?" "+c:""));e.append(s)}});p.append(e);
}
function pRxSet(P,u,id,k){
 const m=P.rx[id]=P.rx[id]||{};if(m[u]===k)return false;m[u]=k;const K=Object.keys(P.rx);if(K.length>90)delete P.rx[K[0]];
 const L=$("gclog"),end=L.scrollHeight-L.scrollTop-L.clientHeight<60;for(const p of L.querySelectorAll("[data-id]"))if(p.dataset.id===id)pRxDraw(p);if(end)L.scrollTop=L.scrollHeight;return true;
}
function pRxHear(P,u,r){
 if(!Array.isArray(r)||!P.in)return;for(const x of r.slice(-14)){const id=tidy(x?.d,40),k=cl(x?.k|0,-1,RX.length-1);if(id&&/^[\w:.-]+$/.test(id)&&pRxSet(P,u,id,k)&&k>=0&&id.startsWith(P.u+":"))tone(1180,.06,.08,"triangle")}
}
function pReact(id,k){
 const P=pty;if(!P?.in)return;if(P.rx[id]?.[P.u]===k)k=-1;pRxSet(P,P.u,id,k);P.myRx=[...P.myRx.filter(x=>x.d!==id),{d:id,k}].slice(-14);if(k>=0)tone(980,.06,.09,"triangle");pKeep(P);pBeat(P);
}
function pPick(p){
 const was=$("rxp"),same=was?.parentNode===p;was?.remove();if(same||!p)return;const d=el("div");d.id="rxp";
 RX.forEach((x,i)=>{const b=el("button","",x);b.type="button";b.setAttribute("aria-label",RXN[i]);b.setAttribute("aria-pressed",pty.rx[p.dataset.id]?.[pty.u]===i);b.onclick=e=>{e.stopPropagation();d.remove();pReact(p.dataset.id,i)};d.append(b)});p.append(d);d.scrollIntoView({block:"nearest"});
}
$("gclog").onclick=e=>{if(!e.target.closest("#rxp"))pPick(e.target.closest("[data-id]"))};
$("gclog").onkeydown=e=>{if((e.key=="Enter"||e.key==" ")&&e.target.dataset.id){e.preventDefault();pPick(e.target)}};

/* --- one-tap lines --- */
/* The storyteller gets the same lines for a true story and for a lie, so they give nothing away */
const PQUICK={
 lobby:["Hello! \u{1F44B}","Let's go!","Who is the best liar here?","I'm ready","Wait for me!"],
 tell:["Hurry up! \u{1F602}","This will be a lie","I trust nobody","Make it a good one"],
 ask:["Who told you?","Proof?","Liar! \u{1F925}","No way \u{1F602}","Where was this?","I believe you","Tell me more","Are you sure?"],
 askMe:["I swear it's true!","Trust me \u{1F607}","Why would I lie?","Ask me anything","I'm not joking","You will be sorry \u{1F602}"],
 vote:["It's a lie!","It's real, trust me","I'm so confused","Hurry up! \u{1F602}","I know this one"],
 voteMe:["Believe me! \u{1F64F}","Think carefully \u{1F608}","I said what I said","Hurry up! \u{1F602}"],
 show:["I knew it! \u{1F60E}","What?! \u{1F631}","You got me \u{1F602}","Nice one \u{1F44F}","Never trusting you again"],
 end:["Good game! \u{1F44F}","One more!","That was luck \u{1F602}","I want a rematch"]};
function pQuick(P,S,ph){
 const me=S.teller===P.u,k=ph=="intro"?"lobby":ph=="void"?"show":ph=="ans"?"ask":ph,L=PQUICK[me&&PQUICK[k+"Me"]?k+"Me":k]||[];document.body.dataset.ph=ph=="ans"?"ask":me&&ph=="tell"?"busy":ph;
 $("gcq").replaceChildren(...L.map(m=>{const b=el("button","",m);b.type="button";b.onclick=()=>pSay(m);return b}));$("gcq").scrollLeft=0;
 $("gci").placeholder=k=="ask"?me?"Answer them here...":"Ask a question...":"Message everyone";const L_=$("gclog");requestAnimationFrame(()=>L_.scrollTop=L_.scrollHeight);
}
function pSay(m){
 const P=pty;m=tidy(m,140);if(!m||!P||!P.in||t-(P.saidAt??-9)<.35)return false;P.saidAt=t;audio();tone(700,.05,.08);const i=max(now(),(P.out.at(-1)?.i||0)+1);P.out.push({i,m});P.out=P.out.slice(-20);P.ty=0;
 pLine(P,{u:P.u,m,id:P.u+":"+i,n:P.n,f:P.f},true);pKeep(P);pBeat(P);return true;
}
$("gcf").onsubmit=e=>{e.preventDefault();const i=$("gci");if(pSay(i.value))i.value=""};
$("gci").oninput=()=>{const P=pty,v=$("gci").value.trim()?1:0;if(P?.in&&P.ty!==v){P.ty=v;pBeat(P)}};
$("gci").onblur=()=>{const P=pty;if(P?.in&&P.ty){P.ty=0;pBeat(P)}};
/* where the keyboard is open: chat only shows the faces and the chat, any other box gets the whole screen */
function pKeys(k,H){
 const c=document.body.classList,on=k&&pIn()&&dockChat()&&!wideChat(),mine=on&&document.activeElement===$("gci");c.toggle("kchat",mine);c.toggle("kown",on&&!mine);if(!on)return null;
 requestAnimationFrame(()=>$("gclog").scrollTop=1e6);return mine?132:H;
}

/* --- faces --- */
function pTray(){
 const T0=$("ptray");if(!T0.hidden){T0.hidden=true;return}const P=pty,p=P.S?.pl[P.u];T0.replaceChildren(...[...EMOS,...MORE_EMOS.filter(x=>has("emo-"+x[0]))].map(([k,n])=>{const b=el("button"),c=el("canvas");c.width=c.height=108;portrait(c,p?.f??ME.f,{},k,.9,myLook());b.append(c);b.setAttribute("aria-label",n);b.onclick=()=>{T0.hidden=true;if(t-(P.le||-9)<1)return;P.le=t;P.em={i:now(),k};pEmo(P,P.u,k);pBeat(P)};return b}));T0.hidden=false;
}
$("gcb").onclick=()=>pToggle(!document.body.classList.contains("gco"));$("gce").onclick=pTray;cv.addEventListener("pointerdown",()=>{$("ptray").hidden=true;pToggle(false)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){document.title="No Such Thing";if(pty){pty.relays.forEach(r=>r.wake());pBeat(pty)}}});
