/* ---------- party: 3 to 8 friends, one link, one compartment ---------- */
/* Everyone hears everyone through the same relays as a 1v1 match. One phone, the host, keeps the order of play and sends out
   the state S. The others send what they do: a story, a question, an answer, a vote. If the host goes quiet, the next person takes over. */
const PMAX=8,PMIN=3,LESSON=[2.8,8,13.4,19.2],PSECS={intro:6,tell:75,ask:40,ans:60,vote:25,open:9,show:15,void:5};
const PH=["lobby","intro","tell","ask","ans","vote","open","show","void","end"];
const HUES=["#ffb35c","#e2b8ff","#ff9d7a","#e8c9a0","#9be0b4","#f8dd8e","#8fd0ff","#ffa45e","#d9b8ff","#7fb0ff","#7fe8cd","#b9c5ff"];
let pty=null;
const pIn=()=>!!(pty&&pty.in&&pty.S),pHost=P=>!!P.S&&P.S.host===P.u;
const andList=L=>L.length<2?L[0]||"":L.slice(0,-1).join(", ")+" and "+L.at(-1);
const pName=(S,u)=>S.pl[u]?.n||"Someone";
const freshState=(P,tp,R,own)=>({pro:!!own,ep:1,v:0,by:P.u,host:P.u,g:0,T:0,r:0,R,i:0,ph:"lobby",tp,order:[],list:[],teller:"",asker:"",pl:{},c:null,q:null,a:null,voted:[],votes:null,o:null,gain:null,rdy:[],why:"",left:0});
/* never trust the shape of what arrives */
function cleanState(o){
 if(!o||!PH.includes(o.ph)||!o.pl)return null;const id=x=>tidy(x,16),ids=L=>(Array.isArray(L)?L:[]).slice(0,PMAX).map(id),n=x=>cl(x|0,-999,99999),pl={};
 for(const u of ids(o.list)){const p=o.pl[u];if(p)pl[u]={n:tidy(p.n,14)||"Player",f:cl(p.f|0,0,CH.length-1),lk:cleanLook(p.lk),fl:flOk(p.fl),pts:n(p.pts),fool:n(p.fool),hit:n(p.hit),gull:n(p.gull),told:n(p.told),away:!!p.away,best:p.best?{n:tidy(p.best.n,60),k:n(p.best.k)}:null}}
 const map=(m,f)=>{if(!m||typeof m!="object")return null;const r={};for(const u in pl)if(u in m)r[u]=f(m[u]);return r};
 return{pro:!!o.pro,ep:n(o.ep),v:o.v|0,by:id(o.by),host:id(o.host),g:n(o.g),T:n(o.T),r:n(o.r),R:cl(o.R|0,1,3),i:n(o.i),ph:o.ph,tp:topicOf(o.tp)?.id||"",order:ids(o.order).filter(u=>pl[u]),list:ids(o.list).filter(u=>pl[u]),teller:id(o.teller),asker:id(o.asker),pl,
  c:o.c?{n:tidy(o.c.n,o.c.c===OWN?OWNMAX:30)||"Nameless Thing",c:kindFrom(o.c.c),h:tidy(o.c.h,32)}:null,q:o.q?{u:id(o.q.u),q:tidy(o.q.q,90)||"Really?"}:null,a:o.a?{a:tidy(o.a.a,140),s:cl(o.a.s|0,0,999),e:cl(o.a.e|0,0,99)}:null,
  voted:ids(o.voted),votes:map(o.votes,x=>x?1:0),o:o.o?{lie:!!o.o.lie,mine:!!o.o.mine,fact:tidy(o.o.fact,140)}:null,gain:map(o.gain,n),rdy:ids(o.rdy),why:tidy(o.why,120),left:cl(+o.left||0,0,99e3)};
}

/* one browser can hold two people in two tabs, so a seat belongs to the tab that has its lock */
async function pFree(u){
 if(!navigator.locks)return true;for(let i=0;i<3;i++){const ok=await new Promise(res=>navigator.locks.request("nst-"+u,{ifAvailable:true},l=>{res(!!l);return l?new Promise(()=>{}):0}).catch(()=>res(true)));if(ok)return true;await new Promise(r=>setTimeout(r,300))}return false;
}

/* --- the connection --- */
async function pConnect(o){
 const P=pty={S:null,old:null,in:false,hear:{},got:{},chat:[],out:[],act:null,secret:null,deal:null,em:{i:0,k:""},emo:{},ty:0,relays:[],dl:0,at:"",sAt:now(),born:now(),n_:0,paid:0,unread:0,votes:{},bots:{},botPlan:{},...o};
 P.aes=await crypto.subtle.importKey("raw",await digest("nst key "+P.key),"AES-GCM",false,["encrypt","decrypt"]);
 const topic="nosuchthing/"+hex((await digest("nst party 1 "+P.key)).slice(0,12));if(pty!==P)return;
 P.relays=RELAYS.map(x=>relay(x,"nsp"+P.u.slice(0,8),topic,(t,p)=>pHear(P,t,p),()=>{if(P.relays.some(r=>r.ok)){pBeat(P);if(pHost(P))pSend(P)}pLull()}));
 P.tick=setInterval(()=>pTick(P),500);
}
const pMe=(P,bye)=>({u:P.u,n:P.n,f:P.f,lk:myLook(),fl:flOk(ME.fl),in:P.in,ty:P.ty,em:P.em,vo:voFacts(P.key),a:P.act,c:P.out.slice(-14).filter(x=>now()-x.i<12e4),bye:bye?1:0});
const pBeat=(P,bye)=>{if(P.aes)post(P,"p/"+P.u,pMe(P,bye))};
const pSend=P=>{const S=P.S;S.by=P.u;S.left=max(0,P.dl-now());P.sAt=now();if(P.aes)post(P,"s",S,true)};
const pStore=(v,x)=>{try{if(v===undefined)return(x=sessionStorage.getItem("nst-party"))?JSON.parse(x):store("nst-party");sessionStorage.setItem("nst-party",JSON.stringify(v))}catch{}return store("nst-party",v)};
const pKeep=P=>pStore({key:P.key,u:P.u,n:P.n,f:P.f,in:P.in,act:P.act,secret:P.secret,deal:P.deal,dealt:P.dealt,cutG:P.cutG,out:P.out.slice(-14),chat:P.chat.slice(-60),got:P.got,paid:P.paid,S:P.S});
/* people, not AI players. Only a person can run the party or keep it open */
const pOther=(P,ms)=>P.S.list.some(u=>u!==P.u&&!isAI(u)&&pAlive(P,u,ms));
/* someone we have not heard yet gets a few seconds, for example right after a reload */
const pAlive=(P,u,ms=15000)=>u===P.u||isAI(u)||(P.hear[u]?!P.hear[u].bye&&now()-P.hear[u].at<ms:now()-P.born<9000);
async function pHear(P,t,p){
 if(!p.length)return;let o;try{o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:p.slice(0,12)},P.aes,p.slice(12))))}catch{return}
 if(pty!==P||!o)return;
 if(t=="s"){if(o.by===P.u&&P.S)return;const S=cleanState(o);if(S)pAdopt(P,S);return}
 if(t[0]=="v")return voHear(P.key,o);
 if(t[0]!="p"||typeof o.u!="string"||o.u===P.u||isAI(o.u)&&(pHost(P)||!P.S?.pl[o.u]))return;const u=tidy(o.u,16),old=P.hear[u],a=o.a&&typeof o.a=="object"?o.a:null;
 P.hear[u]={at:now(),n:tidy(o.n,12),f:cl(o.f|0,0,CH.length-1),lk:cleanLook(o.lk),fl:flOk(o.fl),in:!!o.in,ty:!!o.ty,act:a,bye:!!o.bye,vo:voRead(o.vo,old?.vo)};
 const k=o.em&&typeof o.em.k=="string"?o.em.k:"",i=+o.em?.i||0;if((old||isAI(u))&&i>(P.got["e"+u]||0)&&k)pEmo(P,u,k);if(i)P.got["e"+u]=i;
 if(Array.isArray(o.c)&&P.in)for(const x of o.c.slice(-14)){const i=+x?.i||0,m=tidy(x?.m,140);if(!m||i<=(P.got[u]||0))continue;P.got[u]=i;pLine(P,{u,m,n:P.S?.pl[u]?.n||tidy(o.n,12),f:P.S?.pl[u]?.f??cl(o.f|0,0,CH.length-1)},now()-i<20000||!!old)}
 if(pHost(P))pDrive(P);if(old?.ty!==P.hear[u].ty)pLull();
}
/* a newer state wins. After a change of host the higher number wins, so two hosts never fight for long */
function pAdopt(P,S){
 const o=P.S;if(o){if(S.ep<o.ep||S.ep===o.ep&&S.host!==o.host&&S.host>o.host){if(pHost(P))pSend(P);return}
  if(S.ep===o.ep&&S.host===o.host&&S.v<=o.v){P.sAt=now();P.dl=now()+S.left;return}}
 P.S=S;P.sAt=now();P.dl=now()+S.left;pChanged(P);
}
function pTick(P){
 if(pty!==P)return;if(P.n_++%6==0){pBeat(P);if(pHost(P)&&P.in)pSend(P)}
 const S=P.S;if(!S||!P.in)return pLull();
 if(pHost(P))pDrive(P);
 else{
  const quiet=now()-P.sAt,gone=P.hear[S.host]?.bye||quiet>12000;
  if(gone){const up=S.list.filter(u=>u!==S.host&&!isAI(u)&&pAlive(P,u,9000));if(up[0]===P.u)pTake(P);else if(!up.length&&quiet>12000)pTake(P,true)}
 }
 pAuto(P);pLull();
}
/* the host is gone: carry on from here. A new arrival in an empty old party starts it again */
function pTake(P,clear){
 const S=P.S,was=S.host;S.ep++;S.host=P.u;P.votes={};
 if(clear||!S.pl[P.u]){const n=freshState(P,S.tp,S.R,S.pro);n.ep=S.ep;n.g=S.g;n.T=S.T+1;P.S=n}
 else{if(S.pl[was])S.pl[was].away=true;if(S.ph=="open"){S.ph="vote"}if(S.ph=="vote")S.voted=[]}
 P.dl=now()+pSecs(P.S)*1000;pDrive(P);pPub(P);
}

/* --- the host runs the game --- */
const pPub=P=>{P.S.v++;pSend(P);pChanged(P)};
/* the first game of a party opens with the how-to-play scene. After that everyone knows, and gets the short one */
const pFirst=S=>S.g===1;
/* typing a whole story takes longer than picking one */
const pSecs=S=>S.ph=="tell"&&S.pro?120:S.ph=="intro"&&pFirst(S)?LESSON[3]+3:PSECS[S.ph]||0;
const pGo=(P,ph)=>{P.S.ph=ph;P.dl=now()+pSecs(P.S)*1000};
const pDone=(P,u)=>{const a=u===P.u?P.act:isAI(u)?P.bots[u]:P.hear[u]?.act,S=P.S;return a&&a.k===S.g+"."+S.T?a:null};
const pVoters=S=>S.order.filter(u=>u!==S.teller);
function pSeat(P,u,h){
 const S=P.S,used=S.list.filter(x=>x!==u).map(x=>S.pl[x].f);let f=h.f;if(used.includes(f))f=[...CH.keys()].find(i=>!used.includes(i))??f;
 let n=tidy(h.n,12)||shortName(f),k=2;const names=S.list.filter(x=>x!==u).map(x=>S.pl[x].n);const base=n;while(names.includes(n))n=base+" "+k++;
 return{n,f};
}
function pDrive(P){
 const S=P.S,q=now(),before=JSON.stringify(S);if(!S||!P.in)return;pBots(P);
 for(const[u,h]of[[P.u,{...pMe(P),in:true}],...Object.entries(P.hear)]){
  if(!h.in||h.bye||isAI(u))continue;if(!S.pl[u]){if(!pAlive(P,u))continue;/* in the lobby an AI player gives its seat to a person */if(S.list.length>=PMAX&&!(S.ph=="lobby"&&pBotDrop(S)))continue;S.pl[u]={...pSeat(P,u,h),lk:cleanLook(h.lk),pts:0,fool:0,hit:0,gull:0,told:0,away:false,best:null};S.list.push(u)}
  const p=S.pl[u];p.lk=cleanLook(h.lk);p.fl=flOk(h.fl);
 }
 for(const u of[...S.list]){if(u===P.u)continue;const gone=!pAlive(P,u,S.ph=="lobby"?45000:15000);if(S.ph=="lobby"&&gone){S.list=S.list.filter(x=>x!==u);delete S.pl[u]}else if(S.pl[u])S.pl[u].away=gone}
 const away=u=>!S.pl[u]||S.pl[u].away,late=q>P.dl+3500,A=u=>pDone(P,u);let a;
 if(S.ph=="intro"&&(q>P.dl||S.order.every(u=>away(u)||A(u)?.seen)))pGo(P,"tell");
 else if(S.ph=="tell"){if((a=A(S.teller))?.tell){S.c={n:tidy(a.tell.n,a.tell.c===OWN?OWNMAX:30)||"Nameless Thing",c:kindFrom(a.tell.c),h:tidy(a.tell.h,32)};pGo(P,"ask")}else if(late||away(S.teller))pVoid(P,pName(S,S.teller)+(away(S.teller)?" is away, so we skip this turn.":" ran out of time."))}
 else if(S.ph=="ask"){if((a=A(S.asker))?.ask){S.q={u:S.asker,q:tidy(a.ask,90)||"Really?"};pGo(P,"ans")}else if(late||away(S.asker)){S.q={u:"",q:S.pro?"When was this?":"Where's it from?"};pGo(P,"ans")}}
 else if(S.ph=="ans"){if((a=A(S.teller))?.ans){S.a={a:tidy(a.ans.a,140),s:cl(a.ans.s|0,0,999),e:cl(a.ans.e|0,0,99)};S.voted=[];P.votes={};pGo(P,"vote")}else if(away(S.teller))pVoid(P,pName(S,S.teller)+" left before answering.");else if(late){S.a={a:"",s:60,e:0};S.voted=[];P.votes={};pGo(P,"vote")}}
 else if(S.ph=="vote"){
  for(const u of pVoters(S)){const v=A(u)?.vote;if((v===0||v===1)&&!(u in P.votes)){P.votes[u]=v;if(!S.voted.includes(u))S.voted.push(u)}}
  const left=pVoters(S).filter(u=>!S.voted.includes(u)&&!away(u));if(S.voted.length&&!left.length||q>P.dl+1500)S.voted.length?pGo(P,"open"):pVoid(P,"Nobody voted, so no points.");
 }
 else if(S.ph=="open"){if((a=A(S.teller))?.open){if(!P.busy){P.busy=true;const k=S.g+"."+S.T,x=a.open;seal(tidy(x.salt,16),!!x.lie,S.c.n).then(h=>{P.busy=false;if(pty===P&&pHost(P)&&P.S.ph=="open"&&P.S.g+"."+P.S.T===k){pScore(P,x,h!==P.S.c.h);pPub(P)}})}}else if(late||away(S.teller))pVoid(P,pName(S,S.teller)+" left with the truth. No points.")}
 else if(S.ph=="show"){for(const u of S.order)if(A(u)?.next&&!S.rdy.includes(u))S.rdy.push(u);if(q>P.dl||S.order.every(u=>away(u)||S.rdy.includes(u)))pNext(P)}
 else if(S.ph=="void"&&q>P.dl)pNext(P);
 if(JSON.stringify(P.S)!==before)pPub(P);
}
function pVoid(P,why){P.S.why=why;pGo(P,"void")}
/* 2 for a right guess, 2 for each person fooled, 3 more for fooling everybody. A changed story scores nothing for the teller */
function pScore(P,x,swapped){
 const S=P.S,lie=!!x.lie,g=S.gain={};let f=0;S.votes={...P.votes};S.o={lie,mine:!!x.mine,fact:tidy(x.fact,140)};
 for(const u of S.voted){const p=S.pl[u];if(!p)continue;const ok=swapped||(S.votes[u]===1)!==lie;if(ok){g[u]=2;p.hit++}else{g[u]=0;f++;if(lie)p.gull++}p.pts+=g[u]}
 const w=S.pl[S.teller],all=f>1&&f===S.voted.length;g[S.teller]=2*f+(all?3:0);if(w){w.told++;w.pts+=g[S.teller];if(lie){w.fool+=f;if(f>(w.best?.k||0))w.best={n:clip(S.c.n),k:f}}}
 S.rdy=[];pGo(P,"show");P.dl+=S.voted.length*450;
}
function pNext(P){
 const S=P.S,up=u=>S.pl[u]&&!S.pl[u].away,tells=u=>up(u)&&!(S.pro&&isAI(u));S.T++;S.i++;Object.assign(S,{c:null,q:null,a:null,voted:[],votes:null,o:null,gain:null,rdy:[],why:""});
 for(let k=0;k<40;k++){
  if(S.i>=S.order.length){if(++S.r>S.R)return pGo(P,"end");S.order=[...S.order,...S.list.filter(u=>!S.order.includes(u))];S.i=0}
  if(tells(S.order[S.i]))break;S.i++;
 }
 const alive=S.order.filter(up);if(alive.length<2||!tells(S.order[S.i]))return pGo(P,"end");
 S.teller=S.order[S.i];const c=alive.filter(u=>u!==S.teller);S.asker=c[(S.i+S.r)%c.length];pGo(P,"tell");
}
function pStart(){
 const P=pty,S=P.S,L=S.list.filter(u=>pAlive(P,u));if(!pHost(P)||L.length<PMIN)return;
 for(const u of S.list)Object.assign(S.pl[u],{pts:0,fool:0,hit:0,gull:0,told:0,best:null});
 S.g++;S.r=1;S.order=shuf(L);S.i=-1;pNext(P);pGo(P,"intro");pPub(P);
}

/* --- what this phone does --- */
function pAct(x){const P=pty,S=P.S,k=S.g+"."+S.T;P.act=P.act?.k===k?{...P.act,...x}:{k,...x};P.ty=0;pKeep(P);pBeat(P);if(pHost(P))pDrive(P)}
/* is the party waiting for me? */
const pNeeds=()=>{const P=pty,S=P.S;return S.ph=="tell"||S.ph=="ans"?S.teller===P.u:S.ph=="ask"?S.asker===P.u:S.ph=="vote"&&S.teller!==P.u&&S.order.includes(P.u)&&pMine("vote")===undefined};
const pMine=k=>{const P=pty,S=P.S;return P.act?.k===S.g+"."+S.T?P.act[k]:undefined};
async function pTell(s){const P=pty,S=P.S,k=S.g+"."+S.T,salt=code();P.secret={k,lie:s.lie,mine:!!s.mine,salt,item:s.item,note:s.note};const h=await seal(salt,s.lie,s.item[0]);if(pty!==P||P.S.g+"."+P.S.T!==k)return;pAct({tell:{n:s.item[0],c:s.item[1],h}});P.at="";pRender()}
/* when the clock runs out, do the obvious thing. The truth is opened by itself once the votes are in */
function pAuto(P){
 const S=P.S,me=P.u,out=now()>P.dl,sec=P.secret?.k===S.g+"."+S.T?P.secret:null;
 if(S.ph=="open"&&S.teller===me&&sec&&!pMine("open"))pAct({open:{lie:sec.lie,mine:sec.mine,salt:sec.salt,fact:sec.lie?"":sec.item[4]||""}});
 if(!out)return;
 if(S.ph=="tell"&&S.teller===me&&!pMine("tell")&&P.deal&&!S.pro&&!P.telling){P.telling=true;pTell({lie:false,item:P.deal,note:P.deal[2]+" "+P.deal[3]}).then(()=>P.telling=false);toast("Out of time, so you told the true one.",3)}
 if(S.ph=="tell"&&S.teller===me&&S.pro&&!pMine("tell"))$("own")?.send?.();
 if(S.ph=="ask"&&S.asker===me&&!pMine("ask"))pAct({ask:S.pro?"When was this?":"Where's it from?"});
 if(S.ph=="ans"&&S.teller===me&&!pMine("ans")){const i=$("ans");pAct({ans:{a:i?.value.trim()||"...",s:PSECS.ans,e:P.edits|0}})}
}

/* --- getting in --- */
function partyPage(){
 view(["h2","","Throw a party"],["p","","3 to 8 players, each on their own phone. One tells a story, everyone else votes. If you are too few, you can add AI players.",{style:"margin-top:6px"}]);$("body").append(frStrip(true),...meRow());asMe(set0.me.f);
 if(pro)$("body").prepend(orig());
 buttons([["Back","",fromMenu?upMenu:pro?proPage:home],["Make the party","go",()=>{audio();store("nst-set",set0);const key=code(),n=nick();history.replaceState(null,"","#party-"+key);const u=code();pFree(u);const S=freshState({u},!pro&&topicOf(set0.topic)?set0.topic:"",cl(set0.pr||2,1,3),pro);pConnect({key,u,n,f:ME.f,in:true,S});pEnter();pDrive(pty);frOpen()}]]);
}
/* the page behind an invite link */
function pDoor(){
 /* before the first game there is no scene here, because the game itself opens with one for everybody */
 const P=pty,S=P.S;blindTo=0;
 view(["h2","","You're invited",{id:"pd"}],["p","","Opening the party...",{id:"pd2",style:"margin-top:6px"}]);$("body").append(...meRow());asMe(set0.me.f);
 buttons([["Join the party","go",()=>{audio();const S=P.S,h=S?.pl[S.host];const in_=()=>{if(pty!==P)return;store("nst-set",set0);P.n=nick();P.f=ME.f;P.in=true;P.born=now();pKeep(P);pBeat(P);pEnter();pRender()};h&&S.g?JOIN_.play(S.pro?"proParty":"party",{me:{n:nick(),f:ME.f,lk:myLook()},you:{n:h.n,f:h.f,lk:h.lk}},in_):in_()}]]);pDoorNews();
}
function pDoorNews(){
 const S=pty.S;if(!S||!$("pd"))return;const L=S.list.filter(u=>!S.pl[u].away),full=S.list.filter(u=>S.ph!="lobby"||!isAI(u)).length>=PMAX&&!S.pl[pty.u];
 $("pd").textContent=pName(S,S.host)+"'s party";$("pd2").textContent=full?"This party is full. Eight is the most.":(L.length?andList(L.map(u=>S.pl[u].n))+(L.length>1?" are":" is")+" on the train. ":"")+(S.pro?"Pro mode: you type your own stories. ":topicOf(S.tp)?"Topic: "+topicOf(S.tp).n+". ":"")+(S.ph=="lobby"||S.ph=="end"?"":"They've started, so you'll join in the next round.");
 const used=S.list.map(u=>S.pl[u].f),m=$("mine");if(m){[...m.children].forEach((b,i)=>b.disabled=used.includes(i));if(used.includes(ME.f))asMe([...CH.keys()].find(i=>!used.includes(i))??ME.f)}
 const b=$("a0");if(b)b.disabled=full;fit();
}
/* puts the party furniture around the game: seats, clock and group chat */
function pEnter(){
 document.body.classList.add("party");$("top").dataset.m="party";$("game").classList.add("pty");duel=null;ride=null;meOn=false;notes(false);tabs(false);$("tools").hidden=true;pChatDraw();pKeep(pty);size();
}
function leaveParty(){
 const P=pty;if(!P)return;if(voc?.id===P.key)voStop();pty=null;frClose();clearInterval(P.tick);pBeat(P,true);if(P.S&&!pOther(P))for(const r of P.relays)r.send("s",new Uint8Array(0),true);
 if(codeOut?.key===P.key){if(P.S&&!pOther(P))codeGone();else codeOut=null}
 setTimeout(()=>P.relays.forEach(r=>r.stop()),700);pStore({key:P.key,u:P.u,n:P.n,f:P.f,in:false,paid:P.paid});if(location.hash.startsWith("#party-"))history.replaceState(null,"",location.pathname);
 document.body.classList.remove("party","gco");$("game").classList.remove("pty","group","reveal");$("seats").replaceChildren();$("feed").replaceChildren();$("ptray").hidden=true;scene=null;if(cine)cine.end(true);size();
}
function openParty(){
 const m=ONLINE&&location.hash.match(/^#party-([a-z2-9]{16})$/);if(!m)return false;const key=m[1],o=pStore(),mine=o&&o.key===key&&/^[a-z2-9]{16}$/.test(o.u);home_();
 const go=ok=>{
  if(ok&&mine&&o.in){const S=o.S&&cleanState(o.S);pConnect({key,u:o.u,n:o.n,f:cl(o.f|0,0,CH.length-1),in:true,act:o.act,secret:o.secret,deal:o.deal,dealt:o.dealt,cutG:o.cutG,out:o.out||[],chat:o.chat||[],got:o.got||{},paid:o.paid|0,S});if(S)pty.dl=now()+S.left;pEnter();return pRender()}
  const u=ok&&mine?o.u:code();if(!(ok&&mine))pFree(u);pConnect({key,u,n:"",f:0,paid:ok&&mine?o.paid|0:0});pDoor();
 };mine?pFree(o.u).then(go):go(false);return true;
}
const home_=()=>{home();history.replaceState(null,"",location.pathname+location.hash)};

/* --- the screens --- */
function pChanged(P){
 const o=P.old,S=P.S;P.old=JSON.parse(JSON.stringify(S));if(!P.in){pDoorNews();return}pDiff(P,o,S);pKeep(P);pRender();
}
/* turns changes into lines in the chat */
function pDiff(P,o,S){
 const say=(m,c="",flash=0)=>pLine(P,{m,sys:c||"i",flash},true);if(!o)return;
 for(const u of S.list){if(!o.pl[u]){if(u!==P.u){say(S.pl[u].n+" got on the train","in");[523,784].forEach((f,i)=>tone(f,.12,.1,"triangle",i*.08))}}else if(S.pl[u].away!==o.pl[u].away&&u!==P.u)say(S.pl[u].n+(S.pl[u].away?" is away":" is back"),S.pl[u].away?"out":"in")}
 for(const u of o.list)if(!S.pl[u])say(o.pl[u].n+" got off","out");
 if(S.host!==o.host&&S.pl[S.host])say((S.host===P.u?"You run":S.pl[S.host].n+" runs")+" the party now");
 if(S.T===o.T&&S.ph=="vote")for(const u of S.voted)if(!o.voted.includes(u)){say((u===P.u?"You have":pName(S,u)+" has")+" voted","ok",1);tone(880,.06,.07)}
 if(S.ph=="tell"&&(o.ph!="tell"||o.T!==S.T)){if(S.r!==o.r||o.ph=="intro")say("Round "+S.r+" of "+S.R);say(S.teller===P.u?"It's your story":pName(S,S.teller)+" tells the next one")}
 if(S.ph=="show"&&o.ph!="show")P.shown=""
}
const pTurn=S=>["tell","ask","ans","vote","open","show"].includes(S.ph);
function pRender(){
 const P=pty;if(!P||!P.in||cine)return;const S=P.S;
 if(!S||!S.pl[P.u]){if(P.at!="wait"){P.at="wait";scene=null;view(["h2","",S&&S.list.length>=PMAX?"This party is full":"Finding your seat..."],["p","","",{id:"say",style:"margin-top:8px"}]);buttons([["Menu","",home]])}pLull();pSeats();return}
 const ph=S.ph=="open"?"vote":S.ph,k=S.g+"."+S.T+"."+ph+(ph=="lobby"?pHost(P):"");
 if(k!==P.at){P.at=k;tok++;typing=null;talk=0;timer=null;emo=null;$("stamp").className="";$("ptray").hidden=true;if($("dlg").open&&ph=="end")$("dlg").close();pBuild(P,S,ph)}
 pSeats();pLull();
}
const pScreens={
 lobby(P,S){
  pGroup("lobby");mood="wait";if(!S.g)pVoice.load();const h=pHost(P);
  view(["h2","",h?"Your party":pName(S,S.host)+"'s party"],["p","note tight","",{id:"say",style:"min-height:0"}]);$("say").before(codeCard(P.key),frStrip());
  if(h)$("body").append(pBotRow(),...(S.pro?[]:[topicRow()]),pRounds());
  $("body").querySelectorAll(".chips button").forEach(b=>b.addEventListener("click",()=>{S.tp=set0.topic;store("nst-set",set0);pPub(P)}));
  buttons([[["Invite friends","Send the link"],h?"":"go",pInvite],...(h?[[["Start",""],"go",()=>{audio();pStart()}]]:[])]);
 },
 intro(P,S){view(["h2","","All aboard"],["p","",P.cutG===S.g&&pFirst(S)?"The others are still watching how to play. One moment.":"Getting everyone to their seats...",{style:"margin-top:6px"}]);$("acts").innerHTML="";pGroup("lobby");if(P.cutG===S.g)return fit();P.cutG=S.g;played("party",{host:pHost(P),friends:true});pCut(()=>{P.at="";pAct({seen:1});pRender()},pFirst(S))},
 tell(P,S){
  if(S.teller===P.u){
   if(P.act?.k===S.g+"."+S.T&&P.act.tell)return pHold("Getting everyone's attention...");
   if(!S.pro&&(P.dealt!==S.g+"."+S.T||!P.deal)){P.deal=deal();P.dealt=S.g+"."+S.T;pKeep(P)}
   mood="listen";[660,880].forEach((f,i)=>tone(f,.14,.12,"triangle",i*.1));if(document.hidden)document.title="Your turn! No Such Thing";
   card(s=>{$("acts").innerHTML="";pTell(s)},P.deal);
  }else{mood="think";const n=pName(S,S.teller);view(["p","",n,{id:"who"}],["p","tight","",{id:"say"}],["p","note",pick(["It could be true. It could be nonsense.","Watch how long they take to answer.","Real things have silly names too.","The confident ones are the worst."])]);$("acts").innerHTML="";fit()}
 },
 ask(P,S){
  const n=pName(S,S.teller),it=[S.c.n,S.c.c,"","",""];
  if(S.teller===P.u){mood="wait";return pStory(P,S)}
  speak(n,claim(who,it),()=>{if(S.asker!==P.u||pMine("ask"))return pNote("");pNote("It is your turn to ask a question. Ask a good one.");tone(988,.14,.1);
   const ask=q=>{$("acts").innerHTML="";pAct({ask:q});pNote("")};buttons([...asks(it,ask),["Ask your own question","wide",()=>own({item:it},ask)]],3)});
 },
 ans(P,S){
  const a=S.q.u&&S.pl[S.q.u];mood="listen";
  const top=()=>{view(["p","",a?(S.q.u===P.u?"You asked":a.n+" asks"):"Everyone wants to know",{id:"who"}],["p","tight",S.q.q,{id:"say"}])};
  if(S.teller!==P.u){top();pNote("");$("acts").innerHTML="";return fit()}
  top();const s=P.secret||{},i=el("input","f"),at=t;let len=0,back=false;P.edits=0;Object.assign(i,{id:"ans",maxLength:140,placeholder:"Your answer",autocomplete:"off"});i.setAttribute("aria-label","Your answer");
  $("body").append(el("p","note",s.note?(s.lie?"Your lie: ":"What you know: ")+s.note:s.lie?"Make it up, and sound sure.":"You know this story. Just tell the truth."),i);
  i.oninput=()=>{const l=i.value.length;if(l<len&&!back){back=true;P.edits++}else if(l>len)back=false;len=l;const v=l?1:0;if(P.ty!==v){P.ty=v;pBeat(P)}};
  const go=()=>{if(!i.value.trim())return i.focus();$("acts").innerHTML="";i.disabled=true;pAct({ans:{a:i.value.trim(),s:max(1,round(t-at)),e:P.edits}})};i.onkeydown=e=>{if(e.key=="Enter")go()};
  buttons([["Answer","go",go]]);tone(988,.14,.1);i.focus();
 },
 vote(P,S){
  const n=pName(S,S.teller),x=S.a,mine=S.teller===P.u;nerve=x.e>2||x.s>35?"sweaty":"calm";
  const info=n+" took "+x.s+(x.s==1?" second":" seconds")+(x.e?" and rewrote it "+(x.e==1?"once":x.e==2?"twice":x.e+" times"):"")+".";
  if(mine){view(["p","","Your answer",{id:"who"}],["p","tight",x.a||"...",{id:"say"}]);pNote("");$("acts").innerHTML="";return fit()}
  speak(n,x.a||"...",()=>{$("say").className="tight";$("body").append(el("p","note",info));pNote("");
   if(pMine("vote")===undefined&&S.order.includes(P.u)){guessQ();buttons([["It's real","real",()=>pVote(1)],["It's a lie","fake",()=>pVote(0)]])}pLull()});
 },
 show(P,S){
  const n=pName(S,S.teller),it=[S.c.n,S.c.c,"","",S.o.fact],lie=S.o.lie,V=S.voted.filter(u=>S.pl[u]),f=V.filter(u=>!S.gain[u]).length,me=P.u;
  mood="think";view(["h2","","The votes are in"]);const G=el("div","votes"+(V.length==5||V.length==6?" three":""));$("body").append(G);$("acts").innerHTML="";
  const chips=V.map(u=>{const c=el("div","vt","",face_(S.pl[u].f,"",S.pl[u].lk),el("span","",S.pl[u].n),el("b","","?"));G.append(c);return c});fit();
  V.forEach((u,i)=>later(.5+i*.42,()=>{const v=S.votes[u];chips[i].classList.add("on",v?"vr":"vn");chips[i].querySelector("b").textContent=v?"Real":"Lie";tone(v?620:440,.08,.11,"triangle")}));
  later(.95+V.length*.42,()=>{
   habit="";mood=lie?(f>V.length/2?"won":"caught"):f?"hurt":"glad";const good=me===S.teller?f>0:S.gain[me]===undefined?!lie:S.gain[me]>0,st=$("stamp");st.textContent=lie?"No such thing":"It's real";st.className="on "+(good?"y":"n");(good?[523,659,784]:[330,262,196]).forEach((f,i)=>tone(f,.18,.13,"triangle",i*.08));
   const all=f===V.length&&f>1,nm=subj(it),you=S.gain[me]|0;
   $("body").querySelector("h2").textContent=lie?(all?(me===S.teller?"You fooled everyone!":n+" fooled everyone!"):f?`${n} fooled ${f===1?andList(V.filter(u=>!S.gain[u]).map(u=>u===me?"you":S.pl[u].n)):f+" people"}`:"Nobody fell for it"):f?"That was true":"Everyone believed it";
   V.forEach((u,i)=>{chips[i].classList.add(S.gain[u]?"ok":"no");if(S.gain[u])chips[i].append(el("em","","+"+S.gain[u]))});
   $("body").append(el("p","res_",(lie?nm+" was made up. ":S.o.mine?n+" says it's real"+(it[4]?': "'+it[4].replace(/[.]$/,"")+'". ':". "):it[4]+" ")+(S.gain[S.teller]?(me===S.teller?"You get ":n+" gets ")+S.gain[S.teller]+" points.":"")));
   if(!lie&&!own1(it))lookUp(it);const lie_=lie?"made it up":"told the truth";pLine(P,{m:`${n} ${lie_}. ${f?f+" "+(f==1?"person":"people")+" got it wrong":"Everyone got it right"}`,sys:lie?"out":"ok",quiet:1},true);
   $("live").textContent=$("body").innerText;P.shown=S.g+"."+S.T;pSeats();
   buttons([["Next","go",()=>{pAct({next:1});pLull()}]]);pLull();
  });
 },
 void(P,S){pGroup("void");view(["h2","","Moving on"],["p","",S.why,{style:"margin-top:8px"}]);$("acts").innerHTML="";fit()},
 end(P,S){
  const L=[...S.list].filter(u=>S.pl[u].told||S.pl[u].hit||S.pl[u].pts).sort((a,b)=>S.pl[b].pts-S.pl[a].pts),R=L.length?L:S.list,top=S.pl[R[0]].pts,W=R.filter(u=>S.pl[u].pts===top),won=W.includes(P.u);
  pGroup("end",R);[523,659,784,1047].forEach((f,i)=>tone(f,.2,.13,"triangle",i*.11));
  view(["h2","",W.length>1?andList([...(won?["You"]:[]),...W.filter(u=>u!==P.u).map(u=>S.pl[u].n)])+" share it":won?"You win!":S.pl[W[0]].n+" wins!"]);const B=$("body"),ol=el("ol","rank");
  R.forEach(u=>{const p=S.pl[u],li=el("li",(u===P.u?"me ":"")+(W.includes(u)?"win":""),"",face_(p.f,"",p.lk),flag(p.fl),el("span","",p.n),el("b","",String(p.pts)));li.dataset.r=1+R.filter(x=>S.pl[x].pts>p.pts).length;ol.append(li)});B.append(ol);
  const best=(k,m=1)=>{const x=max(...R.map(u=>S.pl[u][k]));return x>=m?R.filter(u=>S.pl[u][k]===x).slice(0,2).map(u=>S.pl[u].n):null},A=el("div","awards"),add=(t,who_,why)=>{if(who_)A.append(el("p","","",el("b","",t),el("span","",andList(who_)+". "+why)))};
  const bl=R.map(u=>S.pl[u]).filter(p=>p.best).sort((a,b)=>b.best.k-a.best.k)[0];
  add("Best liar",best("fool"),bl?`"${bl.best.n}" fooled ${bl.best.k}.`:"");add("Lie detector",best("hit",2),"Most right guesses.");add("Believes anything",best("gull"),"Fell for the most lies.");if(A.children.length)B.append(A);
  if(P.paid!==S.g&&S.order.includes(P.u)){P.paid=S.g;P.got_=pay(10+(won?15:0)+3*min(10,S.pl[P.u].fool));pKeep(P)}if(P.got_)B.append(paid(P.got_,won?"for the win":"for playing"));
  /* back to the lobby with everybody, for the same game or the other one */
  const again=o=>{Object.assign(S,{ph:"lobby",T:S.T+1},o);pPub(P)};
  const txt="🚂 No Such Thing, party mode"+(S.pro?" (pro)":"")+"\n"+R.slice(0,8).map((u,i)=>(["🥇","🥈","🥉"][i]||"▫️")+" "+S.pl[u].n+" "+S.pl[u].pts).join("\n")+(bl?`\nBest lie: "${bl.best.n}"`:"");
  buttons([["Share","",b=>shareIt(b,txt,SITE)],...(pHost(P)?[[["Change game",S.pro?"To Original mode":"To Pro mode"],"",()=>again({pro:!S.pro})],["Play again","go wide",()=>again()]]:[["Leave","",home]])],2);
 }
};
const pBuild=(P,S,ph)=>{musicSwap(ph=="lobby"?null:RIDE_TUNE);$("game").classList.toggle("group",!pTurn(S));$("game").classList.toggle("reveal",ph=="show");if(pTurn(S)){scene=null;who=CH[S.pl[S.teller]?.f||0];P.lk=S.pl[S.teller]?.lk;nerve="calm";blindTo=0;darkTo=0;speaker=null}pScreens[ph](P,S)};
const pHold=x=>{view(["p","","",{id:"who"}],["p","tight",x,{id:"say"}]);$("acts").innerHTML="";fit()};
/* the teller's own view while the others wonder */
function pStory(P,S){const s=P.secret||{item:[S.c.n,S.c.c],lie:0};view(["p","",s.lie?"Your lie":"Your true story",{id:"who"}],own1(s.item)?["p","",s.item[0],{id:"say",className:"tight"}]:["h2","",The(s.item)+s.item[0]],["p","",s.note||"",{style:"margin-top:6px"}]);pNote("");$("acts").innerHTML="";fit()}
function pNote(x){let p=$("pst");if(!p){p=el("p","note");p.id="pst";$("body").append(p)}if(x)p.textContent=x;p.dataset.x=x;pLull()}
function pVote(v){$("acts").innerHTML="";tone(v?620:440,.1,.12);pAct({vote:v});pNote("");pLull();fit()}
function pRounds(){
 const d=el("div","row","",el("span","","Rounds")),s=el("div","seg");s.setAttribute("role","radiogroup");s.setAttribute("aria-label","Rounds");const P=pty,draw=()=>[...s.children].forEach(b=>b.setAttribute("aria-checked",+b.textContent===P.S.R));
 for(const n of[1,2,3]){const b=el("button","",String(n));b.setAttribute("role","radio");b.onclick=()=>{P.S.R=n;set0.pr=n;store("nst-set",set0);pPub(P);draw()};s.append(b)}draw();d.append(s,el("i","small","Everyone tells once a round"));return d;
}
function pInvite(b){
 const url=location.href,L=b.firstChild,txt="Can you tell when we're lying? Join my No Such Thing party:";
 if(navigator.share&&matchMedia("(pointer:coarse)").matches)return navigator.share({title:"No Such Thing",text:txt,url}).catch(()=>{});
 (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{L.textContent="Link copied";setTimeout(()=>L.textContent="Invite friends",2500)},()=>{let i=$("url");if(!i){i=el("input","f");i.id="url";i.readOnly=true;i.setAttribute("aria-label","Invite link");$("body").append(i);fit()}i.value=url;i.focus();i.select()});
}
/* the small print that changes while you wait */
function pLull(){
 const P=pty;if(!P)return;const S=P.S,up=P.relays.some(r=>r.ok);if(up)P.lost=0;else P.lost=P.lost||now();const off=!up&&now()-P.lost>4000,dead=!up&&now()-P.lost>15000;
 const net_=$("pnet"),m=dead?"Can't connect. Try mobile data or a different Wi-Fi.":off?"Reconnecting...":"";net_.textContent=m;net_.hidden=!m||!P.in;
 if(!P.in){if($("pd2")&&!S)$("pd2").textContent=dead?m:now()-P.born>9000?"Waiting for someone to open the party. The person who made it may be away.":"Opening the party...";return}
 const s=$("say"),st=$("pst"),me=P.u;$("pround").textContent=!S?"":pTurn(S)||S.ph=="void"?`Round ${min(S.r,S.R)} of ${S.R}`:S.ph=="end"?"The end":"Party";$("ptopic").textContent=S?.pro?"Pro mode":S&&topicOf(S.tp)?topicOf(S.tp).n:S?"Mix":"";
 if(!S||!S.pl[me]){if(s)s.textContent=dead?m:now()-P.born>12000?"Nobody has answered yet. The host may be away.":"One moment.";return}
 const typing_=S.teller===me?0:P.hear[S.teller]?.ty,n=pName(S,S.teller),V=pVoters(S).filter(u=>!S.pl[u]?.away),left=V.filter(u=>!S.voted.includes(u));
 if(S.ph=="lobby"&&s){const L=S.list.length,h=pHost(P),b=$("acts").querySelector("button:nth-child(2)");s.textContent=L<PMIN?`${L} of 8 here. You need at least 3.${h?" Invite friends or add AI players.":""}`:`${L} of 8 here. ${h?"Start when everyone's in.":pName(S,S.host)+" starts the game."}`+(h?"":` ${S.pro?"Pro mode":"Topic: "+(topicOf(S.tp)?.n||"a mix")}. Rounds: ${S.R}.`);
  if(h&&b){b.disabled=L<PMIN;const sm=b.querySelector("small");if(sm)sm.textContent=L<PMIN?`Waiting for ${PMIN-L} more`:`${L} players`;else if(!sm)b.append(el("small","",L<PMIN?`Waiting for ${PMIN-L} more`:`${L} players`))}}
 pBotPaint(S);
 if(S.ph=="tell"&&S.teller!==me&&s)s.textContent=n+" is picking a story...";
 if(S.ph=="ask"&&st&&!st.dataset.x)st.textContent=S.asker===me?"":(S.asker===me?"You are":pName(S,S.asker)+" is")+" thinking of a question...";
 if(S.ph=="ans"&&st)st.textContent=typing_?n+" is typing...":n+" is working on an answer...";
 if((S.ph=="vote"||S.ph=="open")&&st){const v=pMine("vote"),q=S.ph=="open"||!left.length?"The truth is on its way...":left.length==1?"Waiting for "+(left[0]===me?"you":pName(S,left[0]))+"...":`${S.voted.length} of ${V.length} have voted.`;
  st.textContent=S.teller===me?q:v===undefined?(S.order.includes(me)?(typing?"":"What do you say?"):"You're in from the next round. "+q):(v?"You said it's real. ":"You said no such thing. ")+q}
 if(S.ph=="show"){const b=$("a0");if(b&&b.className.includes("go")&&P.shown===S.g+"."+S.T){const w=S.order.filter(u=>!S.pl[u]?.away).length,d=pMine("next");b.disabled=!!d;b.replaceChildren(d?"Waiting for the others":"Next",el("small","",`${S.rdy.length} of ${w} ready`))}}
}

/* --- the seats along the top --- */
const seatEls={};
function pSeats(){
 const P=pty,S=P?.S,box=$("seats");if(!S||!P.in)return;const L=S.list,hide=S.ph=="show"&&P.shown!==S.g+"."+S.T;
 for(const u in seatEls)if(!L.includes(u)){seatEls[u].remove();delete seatEls[u]}
 L.forEach((u,i)=>{const p=S.pl[u];let e=seatEls[u];if(!e||!e.isConnected){e=seatEls[u]=el("div","seat","",el("canvas"),el("b"),el("span"),el("i"));e.firstChild.width=e.firstChild.height=108}
  if(box.children[i]!==e)box.insertBefore(e,box.children[i]||null);
  const k=p.f+"|"+(p.lk||[]).join();if(e.k!==k){e.k=k;portrait(e.firstChild,p.f,{},"",.9,p.lk)}
  if(e.fl!==(p.fl||"")){e.fl=p.fl||"";e.querySelector(".fl")?.remove();e.append(flag(e.fl))}
  const on=pTurn(S)&&S.teller===u,ask=(S.ph=="ask"||S.ph=="ans")&&S.asker===u,ok=(S.ph=="vote"||S.ph=="open")&&S.voted.includes(u)||S.ph=="show"&&S.rdy.includes(u);
  e.className="seat"+(on?" tell":"")+(ask?" ask":"")+(ok?" ok":"")+(p.away?" away":"")+(u===P.u?" me":"");e.children[2].textContent=u===P.u?"You":p.n;e.children[3].textContent=on?"":ok?"✓":ask?"?":"";
  const v=S.ph=="lobby"?"":hide?String(p.pts-(S.gain?.[u]|0)):String(p.pts);if(e.children[1].textContent!==v){const was=e.children[1].textContent;e.children[1].textContent=v;if(was!==""&&v!==""&&+v>+was){e.children[1].className="";void e.offsetWidth;e.children[1].className="up"}}
  e.children[1].hidden=v==="";
 });
 box.style.setProperty("--n",max(L.length,5));box.className=L.length>6?"many":"";
}
function pEmo(P,u,k){if(!EMO[k]||!Object.hasOwn(TUNE,k))return;P.emo[u]={k,at:t};tune(k,P.S?.pl[u]?.f);const a=grp.map?.[u];if(a)a.emote(k);if(P.S&&pTurn(P.S)&&P.S.teller===u&&!scene)emo={k,at:t};const e=seatEls[u];if(e){e.firstChild.className="";void e.offsetWidth;e.firstChild.className="boing"}}
/* called on every frame: the clock, and the small portraits that are pulling a face */
function pFrame(){
 const P=pty;if(!P||!P.in||!P.S)return;const S=P.S,T_=pSecs(S),b=$("ptime").firstChild,on=["tell","ask","ans","vote"].includes(S.ph);$("ptime").hidden=!on;
 if(on){const l=max(0,P.dl-now())/1000,mine=pNeeds();b.style.transform=`scaleX(${cl(l/T_)})`;$("ptime").className=mine?l<10?"hot":"my":"";if(mine&&l<6&&l>0&&floor(l)!==P.beep){P.beep=floor(l);tone(740,.05,.07)}}
 for(const u in P.emo){const x=P.emo[u],e=seatEls[u],p=S.pl[u],a=t-x.at;if(!e||!p){delete P.emo[u];continue}if(a>EMO_T){delete P.emo[u];e.firstChild.className="";portrait(e.firstChild,p.f,{},"",.9,p.lk)}else portrait(e.firstChild,p.f,{},x.k,a,p.lk)}
}

/* --- everyone in one compartment --- */
const grp={mode:"",map:{},rank:null,bub:{}};
function pGroup(mode,rank){grp.mode=mode;grp.rank=rank||null;grp.at=t;scene={frame:groupFrame}}
function groupFrame(g,dt){
 const S=pty?.S;if(!S){scene=null;return}
 for(const u in grp.map)if(!S.pl[u])delete grp.map[u];
 const R=grp.rank;for(const u of S.list){const p=S.pl[u],lk=R&&p.pts===S.pl[R[0]].pts?["crown",p.lk?.[1]||""]:p.lk,k=p.f+"|"+(lk||[]).join();let a=grp.map[u];if(!a||a.k!==k){a=grp.map[u]=actor(worn(CH[p.f],lk),{mood:"wait",y:60});a.k=k;a.in=t}
  a.mood=R?(p.pts===S.pl[R[0]].pts?"won":R.length>2&&u===R.at(-1)?"hurt":"glad"):p.away?"idle":"wait";if(R)a.rest=a.mood;a.talk=grp.bub[u]&&t-grp.bub[u].at<min(2,.5+grp.bub[u].m.length*.04)?1:0;a.step(dt)}
 cabin(g,{e:{},table(){},draw(g){g.translate(64,-2);groupDraw(g,S)}});
 if(R&&!calm)for(let i=0;i<40;i++){const z=hash(i+3),q=(t*.22*(1+z)+hash(i))%1;g.save();g.translate((hash(i+40)*2-1)*HW+sin(t*2+i)*14,-H-10+q*(H+40));g.rotate(t*3*(z-.5)+i);fill(g,["#ffc94d","#ff5674","#8ff0cb","#cda6ee","#fff"][i%5],g=>g.rect(-4,-7,8,14));g.restore()}
}
function groupDraw(g,S){
 let L=S.list.filter(u=>grp.map[u]);const R=grp.rank;if(R){const o=R.filter(u=>grp.map[u]);L=[];o.forEach((u,i)=>i%2?L.push(u):L.unshift(u))}
 const n=L.length;if(!n)return;const nf=n<5?n:n==5?3:n==6?3:4;let F=L.slice(0,nf),B=L.slice(nf);if(R){const o=R.filter(u=>grp.map[u]),f=o.slice(0,nf);F=[];f.forEach((u,i)=>i%2?F.push(u):F.unshift(u));B=o.slice(nf)}
 const span=HW*2-16,want=n==1?.95:n==2?.9:n==3?.78:n==4?.66:.62,s=min(want,span/(nf+(B.length===nf?.4:0))/(nf>1?132:150),(H-(cine?150:64))/(B.length?470:330)),gap=min(span/(nf+(B.length===nf?.5:0)),178*s);
 const at=(L,i)=>(i-(L.length-1)/2+(B.length&&B.length===F.length?(L===B?.25:-.25):0))*gap;
 const put=(L,y,k)=>L.forEach((u,i)=>{const a=grp.map[u],p=S.pl[u],x=at(L,i),z=s*k*(R&&p.pts===S.pl[R[0]].pts?1.1:1);g.save();g.translate(x,y);g.globalAlpha=p.away?.45:1;g.scale(z,z);const j=1-cl((t-a.in)/.35);g.translate(0,j*j*160);person(g,a.ch,a.e,t);if(a.emo){g.translate(a.e.x+a.e.hx,a.e.y+a.e.hy);fx(g,a.ch,a.emo.k,t-a.emo.at)}g.restore()});
 put(B,-118*s,.97);put(F,0,1);
 const tag=(L,y,k)=>L.forEach((u,i)=>{const p=S.pl[u],x=at(L,i);g.font="700 13px Barlow,sans-serif";const m=u===pty.u?"You":p.n,W=min(gap-4,g.measureText(m).width+16);fill(g,u===pty.u?"#d3294c":"#2a0f2ee0",g=>rr(g,x-W/2,y-10,W,20,10));g.fillStyle="#fff";g.textAlign="center";g.textBaseline="middle";g.fillText(m,x,y+1,W-10);flagDraw(g,p.fl,x,y-20,24)});
 if(!cine){tag(B,-118*s-116*s,1);tag(F,-40,1)}
 const talk_=(L,y)=>L.forEach((u,i)=>{const b=grp.bub[u];if(!b||t-b.at>4)return;const q=cl((t-b.at)/.18)*cl((4-t+b.at)/.3),x=at(L,i),m=b.m.length>24?b.m.slice(0,23)+"…":b.m;g.font="700 14px Barlow,sans-serif";const W=g.measureText(m).width+22,X=cl(x,-HW+W/2+6,HW-W/2-6),Y=y-300*s-(i%2)*30;g.save();g.globalAlpha=q;fill(g,"#fff",g=>{rr(g,X-W/2,Y-15,W,29,13);g.moveTo(x-7,Y+13);g.lineTo(x+1,Y+24);g.lineTo(x+8,Y+13)});g.fillStyle="#35123a";g.textAlign="center";g.textBaseline="middle";g.fillText(m,X,Y);g.restore()});
 talk_(B,-118*s);talk_(F,8);g.textAlign="start";g.textBaseline="alphabetic";
}
/* the voice in the how-to-play scene: one short file for each shot. It is fetched in the lobby. If it does not come, the scene plays without it */
const pVoice={raw:[],buf:[],now:null,
 load(){for(let i=0;i<LESSON.length;i++)this.raw[i]||=fetch(`voice/party-${i}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>{this.raw[i]=null})},
 async ready(){if(!A)return;const C=A;this.load();await Promise.all(this.raw.map(async(p,i)=>{if(this.buf[i])return;try{const b=await p;if(b)this.buf[i]=await C.decodeAudioData(b.slice(0))}catch{}}))},
 /* the music gets quieter under the voice */
 duck(on){if(A&&musG)musG.gain.setTargetAtTime(level==2?(on?.22:.85):0,A.currentTime,.15)},
 say(i){if(!A||!this.buf[i])return;this.stop();const s=A.createBufferSource(),g=A.createGain();s.buffer=this.buf[i];g.gain.value=1.4;s.connect(g).connect(out);s.start(A.currentTime+.15);this.now=s},
 stop(){try{this.now?.stop()}catch{}this.now=null}};
/* the opening scene: the train goes by, and there you all are. lesson: the longer one that shows how to play */
function pCut(done,lesson){
 if(cine)cine.end(true);const S=pty.S,G=$("game"),D=$("cine"),big=el("h1"),sub=el("p"),h=S.pl[S.host]||S.pl[S.list[0]],C={o:{},at:t,shot:-1,big,sub,said:-1,you:actor(worn(CH[h.f],h.lk),{mood:"listen"})},t0=calm?1.5:0;
 C.end=quick=>{if(cine!==C)return;cine=null;if(lesson){pVoice.stop();pVoice.duck(false)}removeEventListener("keydown",key,true);G.classList.remove("cine");D.hidden=true;D.onclick=null;scene=null;size();if(!quick&&pty)done()};
 const key=e=>{if(e.target.matches?.("input"))return;if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();e.stopPropagation();C.end()}};addEventListener("keydown",key,true);
 cine=C;if(lesson){pVoice.ready();pVoice.duck(true)}D.replaceChildren(el("div","words","",big,sub),el("span","skip","Tap to skip"));D.hidden=false;D.onclick=()=>C.end();G.classList.add("cine");grp.mode="cut";grp.rank=null;grp.at=t;
 scene={frame(g,dt){if(pty?.S?.ph!="intro")return C.end();if(lesson)return pLesson(C,g,dt,t-C.at);const a=t-C.at+t0,k=a<1.5?0:1;
  if(k!==C.shot){C.shot=k;D.dataset.shot=k?2:0;if(!k){say2(C,"The night train.","The last "+S.list.length+" seats.");hiss(1.5,.12,300,.6,"bandpass",0,900)}else{jarK=calm?0:8;say2(C,"Trust nobody.",(S.pro?"Pro mode. ":topicOf(S.tp)?"Topic: "+topicOf(S.tp).n+". ":"")+`${S.list.length} passengers, and someone is about to lie.`);[196,294,392].forEach((f,i)=>tone(f,.4,.15,"triangle",i*.04));sweep(700,90,.35,.12,"sawtooth")}}
  if(a>4.6)return C.end();fill(g,"#160820",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.save();if(jarK>.2){g.translate((random()-.5)*jarK*2,(random()-.5)*jarK*2);jarK*=exp(-dt*9)}
  if(!k)passing(C,g,dt,a/1.5,a);else{const lift=h_()?60:cl((H-400)*.5+70,0,330),z=1+.05*(a-1.5);g.save();g.translate(0,-lift-150);g.scale(z,z);g.translate(0,150);groupFrame(g,dt);g.restore();floor_(g,lift)}g.restore()}};size();
}
const h_=()=>h<500;
/* how to play, acted by the people in this party. One tells a story, one asks, all vote, and then the truth comes out.
   At most five are on stage: the host tells, the last voter is the one who is fooled */
function pLesson(C,g,dt,a){
 const S=pty.S,k=LESSON.findIndex(x=>a<x);if(k<0)return C.end();const s=k?a-LESSON[k-1]:a;
 if(!C.cast){const me=pty.u,tl=S.pl[S.host]?S.host:S.list[0],V=S.list.filter(u=>u!==tl&&!S.pl[u].away).sort((x,y)=>(y===me)-(x===me)).slice(0,4),m=V.length>>1;
  C.cast=[...V.slice(0,m),tl,...V.slice(m)].map(u=>({u,n:u===me?"You":S.pl[u].n,tl:u===tl,v:V.indexOf(u),fool:u===V.at(-1),a:actor(worn(CH[S.pl[u].f],S.pl[u].lk),{mood:"listen",y:60})}))}
 if(k!==C.shot){C.shot=k;$("cine").dataset.shot=k?2:0;
  if(k==0){say2(C,"How to play","");hiss(1.5,.12,300,.6,"bandpass",0,900)}
  if(k==1)say2(C,"One tells a story","");
  if(k==2)say2(C,"Everyone votes","");
  if(k==3)say2(C,"Fool your friends!","");
  if(k)[196,294,392].forEach((f,i)=>tone(f,.25,.1,"triangle",i*.04))}
 /* a voice that loads late may still join, but never in the middle of a shot */
 if(C.said!==k&&s<.8&&pVoice.buf[k]){C.said=k;pVoice.say(k)}
 all_(g,"#160820");g.save();
 if(!k)passing(C,g,dt,s/LESSON[0],s);
 else{
  const L=C.cast,n=L.length,low=h_(),lift=low?60:cl((H-400)*.5+110,40,345),gap=min((HW*2-16)/n,170),z=min(n<4?.78:.66,gap/(n>3?122:132),low?(H-150)/330:max(.4,(H-lift-190)/300)),mid=(n-1)/2,tx=(L.findIndex(p=>p.tl)-mid)*gap;
  const near=calm?0:k==1?cl(s/.9):k==2?1-cl(s/.8):0,e=near*near*(3-2*near),zoom=1+.28*e;
  if(jarK>.2){g.translate((random()-.5)*jarK*2,(random()-.5)*jarK*2);jarK*=exp(-dt*9)}
  const out=k==3&&s>.45;if(out&&!C.out){C.out=1;jarK=calm?0:8;hiss(.12,.3,500,.8);tone(150,.25,.25,"square")}
  L.forEach(p=>{p.a.look=p.tl?[0,0]:[Math.sign(tx-(L.indexOf(p)-mid)*gap),0];p.a.mood=out?(p.tl?"won":p.fool?"caught":"glad"):p.tl?(k==1?"talk":"wait"):k==2&&s>2.5?"think":"listen";p.a.talk=p.tl&&k==1&&s>1&&s<4||k==2&&p.v===0&&s<1.8?1:0;p.a.step(dt)});
  const X=i=>(i-mid)*gap,top=-300*z;
  g.save();g.translate(0,-lift);g.translate(0,-170);g.scale(zoom,zoom);g.translate(-tx*e,170);
  cabin(g,{e:{},table(){},draw(g){g.translate(64,-2);L.forEach((p,i)=>{g.save();g.translate(X(i),0);g.scale(z,z);person(g,p.a.ch,p.a.e,t);g.restore()})}});
  g.restore();floor_(g,lift);
  /* what is said and shown above the heads, drawn flat so that the camera never cuts it */
  g.save();g.translate(0,-lift);g.textAlign="center";g.textBaseline="middle";
  const pop=q=>{const x=cl(q/.2);return x<=0?0:x+sin(x*PI)*.25},bub=(x,y,m,q)=>{if(q<=0)return;g.font="700 17px Barlow,sans-serif";const R=[""],W=min(HW*2-40,270);for(const w of m.split(" ")){const y=(R.at(-1)+" "+w).trim();g.measureText(y).width>W-28&&R.at(-1)?R.push(w):R[R.length-1]=y}
    const w=max(...R.map(r=>g.measureText(r).width))+28,h=R.length*21+18,cx=cl(x,-HW+w/2+8,HW-w/2-8);g.save();g.translate(x,y);g.scale(pop(q),pop(q));g.translate(-x,-y);fill(g,"#fff",g=>{rr(g,cx-w/2,y-12-h,w,h,15);g.moveTo(x-9,y-13);g.lineTo(x+1,y);g.lineTo(x+10,y-13)});g.fillStyle="#35123a";R.forEach((r,i)=>g.fillText(r,cx,y-12-h+20+i*21));g.restore()};
  const tag=(x,y,m,c,q,ink="#fff")=>{if(q<=0)return;g.save();g.translate(x,y);g.scale(pop(q),pop(q));g.font="700 17px Barlow,sans-serif";const w=max(46,g.measureText(m).width+20);fill(g,c,g=>rr(g,-w/2,-15,w,30,10));g.fillStyle=ink;g.fillText(m,0,1);g.restore()};
  if(k==1)bub(0,top*zoom+30,"My town has a pillow fight every year!",s-.9);
  L.forEach((p,i)=>{const x=X(i);
   if(k==2&&p.v===0&&s<2.4)bub(x,top,"Who told you that?",s-.5);
   if(p.v>=0){const q=k==3?9:s-2.7-p.v*.4;if(k>1){if(q>0&&!p.b){p.b=1;tone(p.fool?620:440,.08,.11,"triangle")}tag(x,top,p.fool?"Real":"Lie",p.fool?"#0d7672":"#d3294c",q)}}
   const pt=p.tl||!p.fool;if(k==3&&pt){const q=s-1.4-(p.tl?2.3:0);if(q>0&&!C["p"+p.tl]){C["p"+p.tl]=1;[523,659,784].forEach((f,i)=>tone(f*(p.tl?1.25:1),.14,.1,"triangle",i*.07))}tag(x,top-(p.tl?0:36),"+2","#8ff0cb",q,"#14232e")}
   g.font="700 13px Barlow,sans-serif";if(k>1&&!low){const w=min(gap-4,g.measureText(p.n).width+16);fill(g,p.n=="You"?"#d3294c":"#2a0f2ee0",g=>rr(g,x-w/2,-62,w,20,10));g.fillStyle="#fff";g.fillText(p.n,x,-51,w-10)}});
  if(out){const q=cl((s-.45)/.18);g.save();low?g.translate(-HW*.68,lift-H*.62):g.translate(0,top-104);g.rotate(-.1);g.scale(2-q,2-q);g.globalAlpha=q;g.font='400 27px "Bowlby One",Impact,sans-serif';const w=g.measureText("It was a lie!").width+36;fill(g,"#2a0f2ee8",g=>rr(g,-w/2,-27,w,54,13));line(g,"#ff7f95",5,g=>rr(g,-w/2,-27,w,54,13));g.fillStyle="#ff7f95";g.fillText("It was a lie!",0,2);g.restore()}
  g.restore();if(k==3)all_(g,"#160820",(s-5.5)/.3);
 }
 g.restore();
}

/* --- the group chat --- */
function pLine(P,x,fresh_){
 if(!x.sys){const p=P.S?.pl[x.u];if(p){x.n=p.n;x.f=p.f}}if(!x.flash){P.chat.push({...x,i:now()});P.chat=P.chat.slice(-120)}const log=$("gclog"),end=log.scrollHeight-log.scrollTop-log.clientHeight<60;if(!x.flash)log.append(pRow(x));while(log.children.length>120)log.firstChild.remove();if(end)log.scrollTop=log.scrollHeight;
 if(!fresh_)return;
 if(!x.sys){grp.bub[x.u]={m:x.m,at:t};if(x.u!==P.u){const c=CH[x.f||0];tone(c.pitch*1.5,.07,.09);tone(c.pitch*1.9,.07,.09,"triangle",.08);$("live").textContent=x.n+": "+x.m;if(P.S&&pTurn(P.S)&&P.S.teller===x.u)chat_=t+min(1.8,.5+x.m.length*.03);if(!document.body.classList.contains("gco")&&!wideChat()){P.unread++;pDot()}}}
 if(x.quiet||$("game").classList.contains("group"))return;const f=$("feed"),r=pRow(x);r.classList.add("in");f.append(r);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>{r.classList.add("bye");setTimeout(()=>r.remove(),400)},x.sys?4200:8000);
}
const wideChat=()=>innerWidth>=900&&innerHeight>=500;
function pRow(x){if(x.sys)return el("p","sys "+x.sys,x.m);const p=el("p","","",face_(x.f||0),el("b","",x.n||"Someone"),el("span","",x.m));p.style.setProperty("--c",HUES[x.f||0]);return p}
function pChatDraw(){const L=$("gclog");L.replaceChildren(...(pty.chat.length?pty.chat:[{m:"Say hello. Everyone in the party sees this chat.",sys:"i"}]).map(pRow));L.scrollTop=L.scrollHeight;pty.unread=0;pDot()}
function pDot(){const d=$("gcn"),n=pty?.unread|0;d.hidden=!n;d.textContent=n>9?"9+":n}
function pToggle(on){const b=document.body.classList;b.toggle("gco",on);$("gcb").setAttribute("aria-expanded",on);if(on&&pty){pty.unread=0;pDot();$("gclog").scrollTop=1e6}}
function pTray(){
 const T0=$("ptray");if(!T0.hidden){T0.hidden=true;return}const P=pty,p=P.S?.pl[P.u];T0.replaceChildren(...[...EMOS,...MORE_EMOS.filter(x=>has("emo-"+x[0]))].map(([k,n])=>{const b=el("button"),c=el("canvas");c.width=c.height=108;portrait(c,p?.f??ME.f,{},k,.9,myLook());b.append(c);b.setAttribute("aria-label",n);b.onclick=()=>{T0.hidden=true;if(t-(P.le||-9)<1)return;P.le=t;P.em={i:now(),k};pEmo(P,P.u,k);pBeat(P)};return b}));T0.hidden=false;
}
$("gcf").onsubmit=e=>{e.preventDefault();const P=pty,i=$("gci"),m=tidy(i.value,140);if(!m||!P||!P.in)return;audio();i.value="";tone(700,.05,.08);P.out.push({i:max(now(),(P.out.at(-1)?.i||0)+1),m});P.out=P.out.slice(-20);pLine(P,{u:P.u,m,n:P.n,f:P.f},true);pKeep(P);pBeat(P)};
$("gcb").onclick=()=>pToggle(!document.body.classList.contains("gco"));$("gce").onclick=pTray;cv.addEventListener("pointerdown",()=>{$("ptray").hidden=true;pToggle(false)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){document.title="No Such Thing";if(pty){pty.relays.forEach(r=>r.wake());pBeat(pty)}}});
