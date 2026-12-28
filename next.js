/* ---------- play a different game after a match ---------- */
/* Every end screen has a Change game button. A game is named by one word here: "nst" is No Such Thing, "pro" is Pro mode, "solo" is the solo ride, and the rest are carriage ids.
   Online, both players have to want the same game. Each phone sends its wish (want and nx in net.js), and the page that made the link deals the match */
const gameOf=(mode,pro)=>mode||(pro?"pro":"nst");
const gameName=w=>({nst:"No Such Thing",pro:"Pro mode",solo:"Solo ride"})[w]||carOf(w)?.name||"";
const gameLine=w=>({nst:"Take turns to tell a story, true or false. Catch the other player's lies.",pro:"You type your own stories, true or false. The game gives you no true stories.",solo:"Meet five strangers. Some of them are lying."})[w]||carOf(w)?.line||"";

/* the list of games. ids: what to show, yes: the label of the main button, go(id): what it does. Back puts the end screen back as it was */
function pickNext(ids,yes,go){
 const B=$("body"),A_=$("acts"),was=[[...B.childNodes],[...A_.childNodes],A_.style.cssText];let on="";
 const back=()=>{B.replaceChildren(...was[0]);A_.replaceChildren(...was[1]);A_.style.cssText=was[2];lull();fit()};
 view(["h2","","Change game"]);const d=el("div","pickgame"),p=el("p","","Choose the game you want to play next.");p.style.marginTop="10px";d.setAttribute("role","radiogroup");d.setAttribute("aria-label","Next game");
 for(const w of ids){const b=el("button","",gameName(w));b.setAttribute("role","radio");b.setAttribute("aria-checked",false);b.onclick=()=>{on=w;tone(560,.06,.1);[...d.children].forEach(x=>x.setAttribute("aria-checked",x===b));p.textContent=gameLine(w);$("a1").disabled=false;fit()};d.append(b)}
 B.append(d,p);if(net){const r=el("p","note");r.id="rm";B.append(r)}
 buttons([["Back","",back],[yes,"go",()=>go(on,back)]]);A_.style.gridTemplateColumns="minmax(0,1fr) minmax(0,2fr)";$("a1").disabled=true;if(ids.length<2)d.firstChild.click();lull();fit();
}

/* --- alone, or two people on one phone --- */
/* was: the game that has just ended. two: two people share this phone, so only the games they can both play */
function changeGame(was,two){
 const L=two?["nst","pro"]:["nst","solo",...CARS.filter(c=>!c.classic).map(c=>c.id)];
 pickNext(L.filter(w=>w!==was),"Play",w=>{
  audio();home();const c=carOf(w);
  if(two){pro=w=="pro";return brief(pro?"proPhone":"phone",()=>startDuel("human"),home)}
  if(c){$("game").dataset.car=c.id;return brief(c.id,()=>doors(()=>enterCar(c)),home)}
  w=="solo"?brief("solo",soloPage,home):brief("ai",()=>startDuel("ai"),home);
 });
}

/* --- online --- */
/* can these two play it? Strangers never type to each other, so they get the carriages, and No Such Thing without typing (taps.js) */
const canPlay=(N,w)=>w=="nst"?true:w=="pro"?!N.rnd:!!carOf(w)?.versus;
const nowOn=N=>gameOf(N.log[0]?.mode,N.log[0]?.pro);
/* what each player has asked for, or "" */
const myWish=N=>N.want>N.g?N.nx||nowOn(N):"";
const theirWish=N=>{const P=N.peer;if(!P||!(P.want>N.g))return"";const w=P.nx||nowOn(N);return canPlay(N,w)?w:""};
/* asks for a game. Without a name it says yes to what the other player wants, or asks for the same game again */
function askNext(N,w){if(!N||net!==N||!N.over)return;N.nx=w||theirWish(N)||nowOn(N);N.want=N.g+1;beat(N);rematch(N);lull()}
function changeNet(N){
 if(net!==N||!N.peer)return;const n=duel.P[1].n;
 if(!N.peer.cg)return toast(`${n} has an older version of the game. Ask them to refresh the page, then try again.`,6);
 pickNext(["nst","pro",...CARS.filter(c=>c.versus).map(c=>c.id)].filter(w=>canPlay(N,w)&&w!==nowOn(N)),"Ask "+n,(w,back)=>{back();askNext(N,w)});
}
/* the first move of the next match, dealt by the page that made the link. nw: these two have not played this game yet, so it is explained first */
function dealNext(N,w){
 const S=N.log[0],was=nowOn(N),c=carOf(w);if(w===was)return{...S,nw:0};
 N.had=[...new Set([...(N.had||[]),was])];N.mode=c?w:"";N.pro=w=="pro";
 return clean({...S,mode:N.mode,pro:N.pro,tp:w=="nst"?N.topic:"",sl:N.peer.sl?1:0,nw:!N.had.includes(w)});
}
/* keeps the end screen true: who wants what, and what the main button says */
function endScreen(N){
 const P=N.peer,n=duel.P[1].n,b=$("acts").querySelector(".again_"),c=$("acts").querySelector(".change_"),r=$("rm"),a=myWish(N),o=theirWish(N),was=nowOn(N),same=w=>w===was;
 frRow();if(!r)return;const k=N.g+o;if(o&&N.told_!==k&&!P.bye){tone(740,.1,.1);toast(same(o)?n+" wants a rematch.":`${n} wants to play ${gameName(o)}.`,5)}N.told_=k;
 const mine=a&&(same(a)?"You asked for a rematch.":`You asked to play ${gameName(a)}.`),his=o&&(same(o)?n+" wants a rematch.":`${n} wants to play ${gameName(o)}.`);
 r.textContent=P?.bye?n+" has left.":mine&&his?`${mine} ${his}`:mine?`${mine} Waiting for ${n}.`:his;
 /* above the small links, where it is seen even if the ticket has to scroll */
 const k_=$("body").querySelector(".look");if(b&&k_&&k_.previousSibling!==r)k_.before(r);if(r.textContent!==N.rm_){N.rm_=r.textContent;fit()}
 if(!b)return;b.textContent=o&&o!==a?same(o)?"Rematch":"Play "+gameName(o):a?"Asked":"Rematch";b.disabled=!!P?.bye||!!a&&(!o||o===a);if(c)c.disabled=!!P?.bye;
}
/* a different game needs a clean table: nothing of the last one may still be running */
function clearTable(){leaveCar();wipe();todo.length=0;typing=null;talk=0;emo=null;darkTo=0;blindTo=0}
/* a game that is new to these two starts with its how-to-play pictures. The newer modes have their own, with the I'm ready button */
function explain(N,go){
 const S=N.log[0],m=S.p[N.role],y=S.p[1-N.role],id=S.mode?S.mode+"_net":S.pro?"proNet":"net";
 if(!S.nw||tapOnly(N)||JOIN_.has(S.mode+"_vs"))return go();
 JOIN_.play(id,{me:{n:m.n,f:m.f,lk:myLook()},you:{...plain_({n:y.n,f:y.f}),lk:peerLook()}},go);
}
