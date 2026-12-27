/* ---------- meet people ---------- */
/* A page where people who want new friends can see each other's cards. A card has a character, a flag, a game and up to three answers.
   Every answer is one of ours, picked from a list, so a card can never hold a phone number, a real name or anything rude.
   You are on show only while this page is open. If you like somebody's answer, they see it, and if they say yes too, you play a game.
   After the game both can tap Add as a friend (friends.js). Only then do they see each other's names, and can chat.
   It uses the public channel of lobby.js: k "c" is a card, "w" is a like, "y" is a yes. They carry throwaway ids, and the match key is never sent */
const ABOUT=[
 {id:"lie",q:"My worst lie ever",a:["I will be there in five minutes","My phone was on silent","I have already eaten","I am not angry","I read the whole book","I did not see your message"]},
 {id:"food",q:"I can eat this every day",a:["Biryani","Pizza","Instant noodles","Momos","Dosa","Ice cream","Food made at home"]},
 {id:"talk",q:"Talk to me about",a:["Cricket","Football","Movies","Video games","Anime","Books","Space","Food"]},
 {id:"good",q:"I am very good at",a:["Telling lies","Catching liars","Making people laugh","Being late","Remembering songs","Losing games"]},
 {id:"train",q:"On a long train ride, I",a:["Take the window seat","Sleep the whole way","Eat everyone's snacks","Talk to strangers","Listen to music","Finish a book"]},
 {id:"song",q:"I listen to",a:["Bollywood songs","Punjabi songs","K-pop","Hip hop","Rock","Old songs","Anime songs"]},
 {id:"sun",q:"My perfect Sunday",a:["Sleep until noon","Play cricket","Watch a long movie","Cook something new","Go out with friends","Do nothing at all"]},
 {id:"two",q:"At 2 in the morning, I am",a:["Fast asleep","Watching one more episode","Eating again","Playing games","Studying for a test","Thinking about life"]},
 {id:"pals",q:"I like people who",a:["Send funny videos","Share their food","Laugh loudly","Listen well","Love animals","Are not angry when they lose"]}];
const ABMAX=3,aboutOf=id=>ABOUT.find(x=>x.id===id);
/* never trust the shape of what arrives: [[question, answer number], ...] */
const cleanAb=L=>{const r=[];for(const x of Array.isArray(L)?L.slice(0,ABMAX):[]){const A=Array.isArray(x)&&typeof x[0]=="string"&&aboutOf(x[0]);if(A&&Number.isInteger(x[1])&&A.a[x[1]]&&!r.some(y=>y[0]===x[0]))r.push([x[0],x[1]])}return r};
const myAb=()=>cleanAb(ME.ab),abSame=([q,a])=>myAb().some(x=>x[0]===q&&x[1]===a),abText=([q,a])=>aboutOf(q).a[a];
const mtGame=m=>m=="any"?"any game":carOf(m)?.name||"any game",myGame=()=>ME.gm=="any"||carOf(ME.gm)?.versus?ME.gm:"any";
/* cards: everybody on the page now. L: this visit to the page, or null when it is closed */
const mtCards=new Map,mtNo=new Map;let MT=null,mtDone=null;
css(`#mt{display:grid;gap:8px;margin-top:4px}#mt h2{display:flex;align-items:center;gap:9px;margin:0}#mt p{margin:0}
.ab{display:flex;align-items:center;gap:10px;background:#fff;color:var(--ink);border-radius:14px;padding:8px 8px 9px 13px;min-height:58px}.ab>span{flex:1}.ab small{display:block;font-size:14px;font-weight:600;color:#6d2f60}.ab b{display:block;font-size:18.5px;line-height:1.15}.ab em{flex:none;font-style:normal;font-size:13.5px;font-weight:700;background:var(--mint);border-radius:9px;padding:3px 8px 4px}
.ab button{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--tomato);color:#fff}.ab button:active{transform:scale(.92)}.ab svg{width:23px;height:23px}
.abq{background:#fff;border-radius:16px;padding:11px 13px 13px}.abq h4{margin:0 0 8px;font:700 17px/1.2 Barlow,sans-serif}.abq div{display:flex;flex-wrap:wrap;gap:7px}.abq button{min-height:44px;padding:4px 13px;border-radius:22px;background:var(--paper2);color:var(--ink);font-size:15.5px;box-shadow:inset 0 0 0 2px #35123a26}.abq button[aria-pressed=true]{background:var(--teal);color:#fff;box-shadow:none}
.mtdone{position:sticky;bottom:-24px;padding:8px 0 calc(10px + env(safe-area-inset-bottom,0px));margin-bottom:-24px;background:var(--paper);display:grid;gap:6px;z-index:2}.mtline{display:flex;align-items:center;gap:10px;font-weight:700}
.starters{display:grid;gap:7px;justify-items:start}.starters button{text-align:left}
#acts .go.meet{background:#d6336c}@media(hover:hover){#acts .go.meet:hover{background:#e64980}}`);
const HEART='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21S3 15 3 8.700C3 5.600 5.300 3.500 8 3.500c1.700 0 3.200.9 4 2.300.8-1.400 2.300-2.300 4-2.300 2.700 0 5 2.100 5 5.200C21 15 12 21 12 21z"/></svg>';
/* one answer. like: what the heart does, if there is one */
function abRow(x,like){
 const r=el("div","ab","",el("span","","",el("small","",aboutOf(x[0]).q),el("b","",abText(x))));if(abSame(x))r.append(el("em","","You too!"));
 if(like){const b=el("button");b.innerHTML=HEART;b.setAttribute("aria-label",`I like this answer: ${abText(x)}`);b.onclick=()=>like(x);r.append(b)}return r;
}

/* --- my card --- */
function meEdit(after){
 let L=myAb();const done=()=>{ME.ab=L;ME.gm=myGame();saveMe();if(net)beat(net);after&&after()};
 const S=sheet("About you"),n=el("p","note"),B=el("button","big","Done"),gm=el("div","abq","",el("h4","","The game I like to play")),gr=el("div");
 const say=()=>{n.textContent=L.length?`${L.length} of ${ABMAX} answers chosen.`:`Choose 1 to ${ABMAX} answers.`;B.disabled=!L.length};
 S.append(el("p","","Choose answers for your card. Other players see them on Meet people and after an online game. Strangers do not see your real name."),
  el("div","mtline","",el("span","","Your flag"),flagB(()=>{done();meEdit(after)})));
 for(const Q of ABOUT){const d=el("div");for(const[i,a]of Q.a.entries()){const b=el("button","",a);b.dataset.i=i;b.onclick=()=>{const k=L.findIndex(x=>x[0]===Q.id);
    if(k>=0&&L[k][1]===i)L.splice(k,1);else if(k>=0)L[k]=[Q.id,i];else if(L.length<ABMAX)L.push([Q.id,i]);else{n.textContent=`You can choose ${ABMAX}. Tap one of your answers to remove it.`;tone(200,.12,.1);return}
    tone(620,.05,.1);mark();say()};d.append(b)}
  const mark=()=>{const x=L.find(x=>x[0]===Q.id);for(const b of d.children)b.setAttribute("aria-pressed",!!x&&x[1]===+b.dataset.i)};mark();S.append(el("div","abq","",el("h4","",Q.q),d))}
 for(const c of[{id:"any",name:"Any game"},...CARS.filter(c=>c.versus)]){const b=el("button","",c.name);b.dataset.i=c.id;b.onclick=()=>{ME.gm=c.id;tone(620,.05,.1);mg()};gr.append(b)}
 const mg=()=>{for(const b of gr.children)b.setAttribute("aria-pressed",b.dataset.i===myGame())};mg();gm.append(gr);S.append(gm);
 B.onclick=()=>{tone(660,.08,.1);done();S.close()};S.append(el("div","mtdone","",n,B));say();
}
/* somebody else's answers, from the end screen or a friend's chat */
function aboutPage(n,p){sheet("About "+n,flag(p.fl)).append(...cleanAb(p.ab).map(x=>abRow(x)),el("p","note","Players choose these answers from a list."))}

/* --- the page --- */
const mtOn=()=>!!MT&&!!$("mt");
function meetPage(note){
 blindTo=0;if(net)leaveNet();unqueue();lobbyOn();
 if(!myAb().length){
  MT=null;who=CH[ME.f];meOn=true;mood="idle";view(["h2","","Meet people"],["p","","Find new friends on the train.",{style:"margin-top:6px"}]);
  $("body").append(el("ol","steps","",el("li","","Choose a few answers about you. They go on your card."),el("li","","See the cards of people who are here now. Tap the heart on an answer you like."),el("li","","If they say yes, you play a game together. After it, you can become friends and chat.")),el("p","note","This is for making friends. Nobody sees your real name unless you both say yes to being friends."));
  buttons([["Back","",()=>home(true)],["Make my card","go",()=>{audio();meEdit(()=>meetPage())}]]);return fit();
 }
 MT={sent:0,on:"",seen:new Set,out:null,in:[],key:"",note:note||""};const d=el("div");d.id="mt";view();$("body").append(d);mtShout(1);mtDraw();
}
/* tells the others that my card is here */
function mtShout(hi){const L=lob;if(!L||!mtOn())return;MT.sent=now();tell_(L,{k:"c",f:L.id,c:ME.f,lk:myLook(),fl:flOk(ME.fl),ab:myAb(),m:myGame(),...(hi?{hi:1}:{})})}
function mtTick(){
 const n=now();for(const[i,x]of mtCards)if(n-x.at>22000)mtCards.delete(i);for(const[i,a]of mtNo)if(n-a>6e5)mtNo.delete(i);
 const s=$("meetN");if(s){const m=mtCards.size?`${mtCards.size} here now`:"Make new friends";if(s.textContent!==m)s.textContent=m}
 if(!MT)return;if(!mtOn()){const L=lob;if(L){if(MT.out)mtLike(L,true);tell_(L,{k:"c",f:L.id,off:1})}MT=null;return}
 if(!lob)return;if(n-MT.sent>7000||MT.id!==lob.id&&isUp()){const hi=MT.id!==lob.id;MT.id=lob.id;mtShout(hi)}
 const O=MT.out;if(O){if(n-O.at>45000||!mtCards.has(O.to)){mtLike(lob,true);mtNo.set(O.to,n);MT.out=null;MT.note="They did not answer. Try another person."}else if(n-O.sent>3000)mtLike(lob)}
 MT.in=MT.in.filter(x=>n-x.at<10000&&mtCards.has(x.f));mtDraw();
}
setInterval(mtTick,1000);
const mtLike=(L,off)=>{const O=MT.out;if(!O.pk)return;O.sent=now();tell_(L,{k:"w",f:L.id,to:O.to,pk:O.pk,i:O.i,m:O.m,...(off?{off:1}:{})})};
const mtKeys=async()=>{const keys=await crypto.subtle.generateKey(EC,false,["deriveBits"]);return{keys,pk:b64(new Uint8Array(await crypto.subtle.exportKey("raw",keys.publicKey)))}};
/* the heart: asks them to play. Their favourite game, or mine if they like any */
async function mtHeart(to,x){
 const c=mtCards.get(to);if(!mtOn()||!c||MT.out||!lob)return;audio();const g=c.m!="any"?c.m:myGame(),O=MT.out={to,i:x[0],m:g!="any"?g:pick(CARS.filter(c=>c.versus)).id,at:now(),sent:0,pk:""};MT.note="";
 [620,780].forEach((f,i)=>tone(f,.1,.12,"triangle",i*.07));emo={k:"love",at:t};mtDraw();
 try{Object.assign(O,await mtKeys())}catch{if(MT){MT.out=null;MT.note="This browser can't do it."}return mtOn()&&mtDraw()}
 if(mtOn()&&MT.out===O&&lob)mtLike(lob);
}
/* yes to somebody who likes my answer */
async function mtYes(x){
 const L=lob;if(!mtOn()||!L||MT.busy)return;MT.busy=true;let K;try{K=await mtKeys()}catch{MT.busy=false;return}
 if(!mtOn()||lob!==L)return;if(MT.out&&MT.out.to!==x.f)mtLike(L,true);const m={k:"y",f:L.id,to:x.f,pk:K.pk,m:x.m};mtDone={to:x.f,m};tell_(L,m);mtGo(L,K.keys,x.f,x.pk,x.m,1);
}
function mtGo(L,keys,mate,pk,m,role){MT=null;tell_(L,{k:"c",f:L.id,off:1});meetUp(L,{keys,want:m,live:true,meet:true},mate,pk,m,role)}
/* called by lobHear for the three kinds of note that belong to this page */
function mtHear(L,o){
 const n=now(),key=typeof o.pk=="string"&&o.pk.length<120?o.pk:"";
 if(o.k=="c"){
  if(o.off)mtCards.delete(o.f);
  else{const ab=cleanAb(o.ab);if(!ab.length||mtCards.size>300&&!mtCards.has(o.f))return;mtCards.set(o.f,{at:n,c:cl(o.c|0,0,CH.length-1),lk:cleanLook(o.lk),fl:flOk(o.fl),ab,m:carOf(o.m)?.versus?o.m:"any"});
   if(o.hi&&mtOn()&&n-MT.sent>1500)setTimeout(()=>mtShout(),random()*1200)}
  return mtDraw();
 }
 if(o.to!==L.id||!key||!carOf(o.m)?.versus)return;
 if(o.k=="y"){const O=MT?.out;if(mtOn()&&O&&O.to===o.f&&O.m===o.m)mtGo(L,O.keys,o.f,key,O.m,0);return}
 /* my yes may have been lost on the way */
 if(mtDone?.to===o.f&&!mtOn()){if(!o.off)tell_(L,mtDone.m);return}
 if(!mtOn()||mtNo.has(o.f)||!mtCards.has(o.f))return;const was=MT.in.find(x=>x.f===o.f);
 if(o.off){MT.in=MT.in.filter(x=>x!==was);return mtDraw()}
 const A=myAb().find(x=>x[0]===o.i);if(!A)return;
 if(was)return void Object.assign(was,{at:n,pk:key,m:o.m});if(MT.in.length>=20)return;
 const x={f:o.f,pk:key,m:o.m,i:A,at:n};
 /* both liked each other at the same moment: that is two yeses, and the smaller id answers */
 if(MT.out?.to===o.f){if(L.id<o.f)mtYes(x);return}
 MT.in.push(x);[659,784,988].forEach((f,i)=>tone(f,.13,.13,"triangle",i*.09));if(document.hidden)document.title="Somebody likes your answer! No Such Thing";mtDraw();
}
const mtSee=(id,x)=>{if(MT.on===id)return;MT.on=id;who=worn(CH[x.c],x.lk);meOn=false;cur.y=40;mood="wait"};
function mtNext(){MT.seen.add(MT.on);MT.on="";MT.note="";mtDraw()}
/* draws again only when something on it has changed */
function mtDraw(){
 if(!mtOn())return;const D=$("mt"),I=MT.in[0],O=MT.out;let id=I?I.f:O?O.to:MT.on;
 if(!mtCards.has(id)){const L=[...mtCards.keys()].filter(i=>!mtNo.has(i));if(L.length&&L.every(i=>MT.seen.has(i)))MT.seen.clear();id=L.find(i=>!MT.seen.has(i)&&i!==MT.last)||L.find(i=>!MT.seen.has(i))||L[0]||""}
 const x=mtCards.get(id),up=isUp(),n=mtCards.size,key=JSON.stringify([id,x&&[x.c,x.lk,x.fl,x.ab,x.m],!!I,O&&O.to,n,up,MT.note,myAb()]);if(MT.key===key)return;MT.key=key;D.replaceChildren();
 const me=["My card","",()=>meEdit(()=>{if(mtOn()){mtShout();MT.key="";mtDraw()}})],back=["Back","",()=>home(true)];
 if(MT.note)D.append(el("p","note",MT.note));
 if(!x){
  if(MT.on!=="-"){MT.on="-";who=CH[ME.f];meOn=true;mood="idle"}
  D.append(el("h2","","Meet people"),el("p","",up?"Nobody else is on this page right now. Keep it open, and you will see a card when somebody comes.":"Connecting..."),el("p","note","Tell a friend to open this page too, or play a stranger while you wait."));
  buttons([back,me,["Play a stranger","go",()=>{audio();strangers()}]]);return fit();
 }
 mtSee(id,x);MT.last=id;const nm=shortName(x.c),h=el("h2","","",el("span","",nm),flag(x.fl));
 if(I){
  D.append(h,el("p","",`${nm} likes your answer "${abText(I.i)}" and wants to play ${mtGame(I.m)} with you.`),...x.ab.map(a=>abRow(a)));
  buttons([["Not now","",()=>{mtNo.set(I.f,now());MT.in.shift();MT.on="";mtDraw()}],["Play","go",()=>{audio();mtYes(I)}]]);$("live").textContent=nm+" likes your answer and wants to play.";
 }else if(O){
  D.append(h,el("p","",`You liked "${abText(x.ab.find(a=>a[0]===O.i)||x.ab[0])}". Waiting for ${nm} to say yes to ${mtGame(O.m)}...`),...x.ab.map(a=>abRow(a)));
  buttons([["Cancel","go",()=>{if(lob)mtLike(lob,true);MT.out=null;mtDraw()}]]);
 }else{
  D.append(h,el("p","note",`Likes to play ${mtGame(x.m)}. Tap a heart to ask ${nm} to play.`),...x.ab.map(a=>abRow(a,y=>mtHeart(id,y))));
  buttons([back,me,[["Next",n>1?`${n} people here`:"Nobody else yet"],"go",mtNext]]);$("a2").disabled=n<2;
 }
 fit();
}
/* things to say first in a new friend's chat, made from their answers */
function starters(x,send){
 const L=cleanAb(x.ab);if(!L.length)return"";const d=el("div","starters","",el("p","sys_","Start with one of these:"));
 for(const a of L){const m=(abSame(a)?`We both said "${abText(a)}"! `:`Your card says "${aboutOf(a[0]).q}: ${abText(a)}". `)+"Tell me more.",b=el("button","",m);b.onclick=()=>send(m);d.append(b)}return d;
}
