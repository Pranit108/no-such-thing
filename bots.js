/* ---------- AI players: they join the queue when no real person comes, and the host can add them to a party ---------- */
/* Everything here runs in this browser: no AI service, no cost, nothing sent to the relays.
   An AI stranger is the other end of a normal online match. It sends the same facts and moves a second phone would send, through take() in net.js.
   They must never pass for a person: the name always ends with (AI), and they are not counted in "on the train".
   They play fair too: they never look at your answer, your dice or your secret before you have opened them. */
const AIWAIT=12;
/* f: character, lk: hat and glasses, s: how good they are from 0 to 1, slow: how long they take (1 is normal), em: the emotes they like, chat: how often they answer you */
const AIS=[
 {id:"riya",n:"Riya",f:10,lk:["beret",""],s:.5,slow:1,em:["laugh","love","shock"],chat:.9},
 {id:"arjun",n:"Arjun",f:7,lk:["cap",""],s:.35,slow:.7,em:["laugh","tongue","smug"],chat:.9},
 {id:"meera",n:"Meera",f:3,lk:["","hearts"],s:.65,slow:1.3,em:["love","laugh","sleep"],chat:.7},
 {id:"dev",n:"Dev",f:9,lk:["","shades"],s:.6,slow:.9,em:["smug","tongue","laugh"],chat:.6},
 {id:"sana",n:"Sana",f:8,lk:["","mono"],s:.8,slow:1.1,em:["smug","sleep","shock"],chat:.5},
 {id:"leo",n:"Leo",f:11,lk:["party",""],s:.25,slow:.8,em:["tongue","laugh","cry"],chat:1},
 {id:"nisha",n:"Nisha",f:6,lk:["crown",""],s:.7,slow:.8,em:["angry","smug","laugh"],chat:.8},
 {id:"omar",n:"Omar",f:2,lk:["chef",""],s:.45,slow:1.4,em:["shock","laugh","love"],chat:.6}];
const aiOf=id=>AIS.find(a=>a.id===id)||null,aiName=a=>a.n+" (AI)";
let aiLast="";
/* the switch: real people only */
const aiOn=()=>!set0.noai;
function aiSwitch(){const l=el("label","sw"),c=el("input");c.type="checkbox";c.id="noai";c.checked=!aiOn();c.onchange=()=>{set0.noai=c.checked;store("nst-set",set0);tone(560,.06,.1);crowd()};l.append(c,el("span","","Real people only, no AI players",el("small","",`If off, an AI player joins after ${AIWAIT} seconds`)));return l}
/* seconds until one joins, or null when none will. A real person who is waiting gets some more time to connect first */
function aiLeft(L,q){
 if(!aiOn())return null;const n=now(),real=q.pend||[...L.line].some(([i,w])=>!skipped.has(i)&&agree(q.want,w.m));
 return max(0,Math.ceil(AIWAIT+(real?10:0)-(n-q.since)/1000));
}
function aiJoin(L,q){
 const a=pick(AIS.filter(a=>a.f!==ME.f&&a.id!==aiLast)),key=code(),mode=q.want=="any"?pick(CARS.filter(c=>c.versus)).id:q.want;aiLast=a.id;L.q=null;q.live=false;history.replaceState(null,"","#play-"+key);
 view(["h2","","An AI player is joining"],["p","",`${aiName(a)} will play with you. It is a computer player, not a real person.`,{id:"say",style:"margin-top:8px"}]);$("acts").innerHTML="";fit();tone(660,.12,.12);tone(880,.16,.12,"triangle",.12);emo={k:"shock",at:t};
 connect({key,role:0,u:code(),n:anon(ME),f:ME.f,rounds:3,mode,rnd:true,join:false,born:now(),wants:q.want,bot:a.id});
}

/* --- the other end of the match --- */
/* stands in for the relays, so the game thinks the line is fine */
const aiLine=()=>({ok:true,send(){},wake(){},stop(){}});
function aiStart(N){
 const a=aiOf(N.bot),B={a,N,em:{i:0,k:""},sent:[],plan:null,sig:null,at:now(),g:0,rd:0,want:0,nx:"",seenEm:N.em.i,seenSent:N.sent.length,over:0,beat:0,busy:false};
 const tick=setInterval(()=>{if(net!==N)return clearInterval(tick);aiTick(B).catch(e=>console.error(e))},250);
}
const aiFacts=B=>({u:"ai-"+B.a.id,r:1,n:aiName(B.a),f:B.a.f,g:B.N.g,len:B.N.log.length,ty:0,want:B.want,rounds:3,join:true,em:B.em,id:"ai-"+B.a.id,mode:B.N.mode,lk:B.a.lk,sl:1,rd:B.rd,nx:B.nx,sig:B.sig,sent:B.sent});
const aiSay=B=>{B.beat=now();take(B.N,"h1",aiFacts(B))};
const aiMove=(B,d)=>{const N=B.N;take(N,"1",{...aiFacts(B),log:[...N.log,{k:"x",r:1,d:JSON.stringify(d)}]})};
async function aiTick(B){
 const N=B.N,n=now();if(B.busy)return;
 if(!N.log.length){if(n-B.at>1800)aiSay(B);return}
 if(B.g!==N.g){Object.assign(B,{g:N.g,plan:null,rd:0,sig:null,want:N.g,nx:"",over:0,at:n});return aiSay(B)}
 aiReact(B,n);
 if(!B.rd&&n-B.at>4000){B.rd=N.log.length>1?2:1;aiSay(B)}
 if(n-B.beat>4000)aiSay(B);
 if(N.over){
  if(!B.over){B.over=n;const[p,q]=duel.P,k=q.pts>p.pts?pick(["laugh","smug","tongue"]):q.pts<p.pts?pick(["cry","shock","angry"]):"love";setTimeout(()=>{if(net===N&&N.over){aiEmote(B,k);if(random()<.6)aiLine_(B,"Good game")}},1800)}
  /* happy to play again, or to change the game. The player has to ask first */
  const w=myWish(N);if(!w)B.asked=0;else if(theirWish(N)!==w){B.asked=B.asked||n;if(n-B.asked>1400){B.want=N.g+1;B.nx=w;B.asked=0;aiSay(B)}}
  return;
 }
 if(!car||!link||link.N!==N||!AIPLAY[car.id])return;
 B.busy=true;try{await AIPLAY[car.id](B,link)}finally{B.busy=false}
}
/* --- faces and ready-made lines --- */
const AIBACK={"Nice one":["Lucky","Nice one"],"Liar!":["Liar!","Lucky"],"Lucky":["Nice one","Hurry up"],"Hurry up":["Lucky","Hurry up"],"Good game":["Good game","Again?"],"Again?":["Good game"]};
const aiEmote=(B,k)=>{B.em={i:max(now(),B.em.i+1),k};aiSay(B)};
const aiLine_=(B,m)=>{B.sent=[...B.sent,{i:max(now(),(B.sent.at(-1)?.i||0)+1),m}].slice(-10);aiSay(B)};
function aiReact(B,n){
 const N=B.N,soon_=f=>setTimeout(()=>{if(net===N)f()},900+random()*1400);
 if(N.em.i>B.seenEm){B.seenEm=N.em.i;const k=N.em.k;if(random()<B.a.chat)soon_(()=>aiEmote(B,pick(random()<.5&&BACK[k]||B.a.em)))}
 const m=N.sent.at(-1);if(m&&m.i>(B.lastSent||0)){const old=!B.lastSent&&n-m.i>5000;B.lastSent=m.i;if(!old&&random()<B.a.chat)soon_(()=>aiLine_(B,pick(AIBACK[m.m]||["Lucky"])))}
}

/* --- how they play each game --- */
/* waits this many seconds before a move. what: a name for the move, so that the wait starts once */
function aiWait(B,what,secs){const n=now(),k=B.g+":"+what;if(B.plan?.k!==k)B.plan={k,at:n+secs*1000};return n>=B.plan.at}
/* the three quizzes: the player who made the match locks an answer first, then the guest sends one. choose(q,R) gives [answer, seconds] */
function aiQuiz(B,L,S,choose,move){
 if(!S||!S.L||S.L!==L||S.stage!="ask"&&S.stage!="wait")return;
 const i=S.i,k=B.g+":"+i;if(B.quiz?.k!==k){const R=seeded("ai"+B.a.id+L.seed+k),[x,secs]=choose(S.qs[i],R);B.quiz={k,x,ms:round(min(secs*B.a.slow,18)*1000),at:now()}}
 const q=B.quiz;if(now()-q.at<q.ms)return;
 if(B.sig?.q!==k){B.sig={q:k,i:max(now(),(B.sig?.i||0)+1),d:JSON.stringify({q:i})};aiSay(B)}
 if(L.moves.length===i*3+1)aiMove(B,move(q.x,q.ms));
}
const AIPLAY={
 crowd(B,L){const s=B.a.s;aiQuiz(B,L,Crowd.peek(),(q,R)=>{const top=.2+.35*s,p=[top,.26,.17,.12,.08];let x=R(),k=0;while(k<5&&(x-=p[k])>0)k++;return[k,3.5+R()*7]},(k,ms)=>({a:"p",k,ms}))},
 texts(B,L){const s=B.a.s;aiQuiz(B,L,Texts.peek(),(q,R)=>[R()<.35+.45*s?0:R.int(1,3),4.5+R()*7],(k,ms)=>({a:"p",k,ms}))},
 rare(B,L){const s=B.a.s;aiQuiz(B,L,Rare.peek(),(q,R)=>{
  if(R()<.12-.1*s)return[-1,17];const l=Rare.book(q).list,x=R(),r=x<.42-.32*s?0:x<.8-.3*s?1:x<.97-.12*s?2:3,of=l.map((a,i)=>i).filter(i=>l[i].r===r);return[of.length?R.pick(of):0,7+R()*9]},k=>({a:"p",k}))},

 /* Next Station: it reads and taps like a person, and its clock starts when the player's does. It gets no look at the player's page */
 race(B,L){
  const S=Race.peek();if(!S||S.L!==L||S.k==null||S.stage=="load")return;const k=S.k,s=B.a.s,key=B.g+":"+k,n=L.moves.length;
  if(B.race?.key!==key)B.race={key,R:seeded(["ai",L.N.key,key].join()),x:[],seen:0};const Q=B.race,end=n===k*2+1&&L.moves[n-1].d;
  const tell=d=>{d=JSON.stringify({g:L.g,k,...d});if(B.sig?.d!==d){B.sig={i:max(now(),(B.sig?.i||0)+1),d};aiSay(B)}};
  if(Race.PLAN[k]=="t"){if(end&&aiWait(B,"toss"+k,2))aiMove(B,{a:"t",k:Q.R.int(4)});return}
  if(S.stage=="ready"){if(aiWait(B,"ready"+k,2))tell({});return}
  if(S.stage!="run"&&S.stage!="wait"||!S.t0)return;
  const to=S.pairs[S.i][1],ms=now()-S.t0;if(!Q.L){Q.L=Race.bot(S.pairs[S.i][0],to,Q.R,.26+.32*s,B.a.slow);Q.T=Race.KIND[S.i]=="tricks"?Race.tricks(Q.R):[]}
  /* the player's tricks, in the order they came */
  const his=S.used||[];while(Q.seen<his.length)Q.L=Race.delay(Q.L,ms,{fog:5000,flip:7000,back:9000}[his[Q.seen++]]);
  const cut=min(ms,end?.ms||Race.SECS*1000),W=Q.L.filter(x=>x[1]<=cut),last=W.at(-1),in_=last[0]===to?last[1]:0;
  if(!in_)while(Q.T.length&&Q.T[0][0]<=ms)Q.x.push(Q.T.shift()[1]);
  tell({n:W.length-1,h:Race.heat(last[0],to),x:Q.x,...(in_?{ms:in_}:{})});
  if(end&&(in_||end.ms||ms>=Race.SECS*1000))aiMove(B,{a:"r",ms:in_,n:W.length-1,w:W.map(x=>x[0])});
 },

 /* Secret Country: it guesses like a person, and knows only how far away its own guesses were */
 globe(B,L){
  const S=Globe.peek();if(!S||S.L!==L||S.stage=="load")return;const k=S.i,s=B.a.s,key=B.g+":"+k,n=L.moves.length;
  if(B.globe?.key!==key)B.globe={key,R:seeded(["ai",L.N.key,key].join())};const Q=B.globe,end=n===k*2+1&&L.moves[n-1].d,to=S.to[k];
  const tell=d=>{d=JSON.stringify({g:L.g,k,...d});if(B.sig?.d!==d){B.sig={i:max(now(),(B.sig?.i||0)+1),d};aiSay(B)}};
  if(S.stage=="ready"){if(aiWait(B,"ready"+k,1.5))tell({});return}
  if(S.stage!="run"&&S.stage!="wait"||!S.t0)return;
  const ms=now()-S.t0;Q.L=Q.L||Globe.bot(to,Q.R,s,B.a.slow);const W=Q.L.filter(x=>x[1]<=min(ms,end?.ms||Globe.SECS*1000)),w=W.map(x=>x[0]),in_=w.at(-1)===to?W.at(-1)[1]:0;
  tell({n:w.length,h:Globe.best(w,to),...(in_?{ms:in_}:{})});
  if(end&&(in_||end.ms||ms>=Globe.SECS*1000))aiMove(B,{a:"r",ms:in_,w});
 },

 /* Dead Man's Dice: the same rules as the player's phone, and it knows only its own dice */
 async saloon(B,L){
  const Q=Saloon.Rules,M=L.moves,at=M.length;if(B.dice?.at===at&&B.dice.g===B.g&&!B.dice.go)return;
  let G=Q.start(Q.fresh({net:true,seed:L.seed,open:(L.g-1)%2})).G,w="";
  for(const m of M){let ok=true;if(m.d.s&&G.lock[m.r])ok=await L.check(G.lock[m.r],m.d.k,`${m.r} ${G.hand} ${m.d.s}`);G=Q.step(G,m.r,m.d,ok).G;if(m.d.a=="held"&&!m.r)w=m.d.w}
  if(net!==B.N||L.moves.length!==at)return;B.dice={at,g:B.g,go:false};if(G.turn!==1)return;B.dice.go=true;
  const word_=x=>{const R=seeded(["ai",L.N.key,L.g,G.hand,x].join());return Array.from({length:16},()=>"abcdefghijkmnpqrstuvwxyz23456789"[R.int(32)]).join("")},s=word_("dice"),k=word_("lock");
  const lock=async()=>hex(await digest(k+"|"+JSON.stringify(`1 ${G.hand} ${s}`))).slice(0,32),send=d=>{B.dice.go=false;if(net===B.N&&L.moves.length===at)aiMove(B,d)};
  if(G.phase=="lock"||G.phase=="lock2"){if(!aiWait(B,at,.5))return;const h=await lock();return send(G.phase=="lock"?{a:"lock",h}:{a:"lock",h,p:word_("salt")})}
  if(G.phase=="salt")return aiWait(B,at,.5)&&send({a:"salt",p:word_("salt")});
  if(G.phase=="show")return aiWait(B,at,.8)&&send({a:"show",s,k});
  const own=Q.netDice(s,G.nonce[0],G.hand,G.n[1]),a=B.a.s,mine=G.bids.filter(b=>b.by===1).at(-1);
  /* being stared at: a lie makes the hand shake more, and a good player hides it better */
  if(G.phase=="hold"){if(!aiWait(B,at,3.6))return;const lie=mine&&Q.chance(mine,own,G.n[0],G.dry)<.5,v=lie?5.5-3*a:1.6;return send({a:"held",w:Array.from({length:12},()=>cl(round(v+(random()-.5)*4),0,9)).join("")})}
  if(G.phase!="bid"||!aiWait(B,at,(2.8+random()*3)*B.a.slow))return;
  const o={own,other:G.n[0],claim:G.claim,bids:G.bids,me:1,dry:G.dry,R:random,style:{q:.32,call:1,dead:.7,wild:.16-.13*a,lie:.25+.25*a,jump:.2,fuzz:.4-.3*a,deep:a}};
  if(G.claim&&!G.stared[1]&&Q.curious(o,.25))return send({a:"stare"});
  if(G.stared[1]&&w)o.wobble=[...w].reduce((x,c)=>x+ +c,0)/w.length/9;
  const d=Q.think(o);send(d.a=="bid"?{a:"bid",n:d.n,f:d.f}:{a:d.a,s,k});
 },

 /* Face the Music */
 cabaret(B,L){
  const X=Cabaret.rules,M=L.moves,G=X.match(M,L.g);if(G.over||G.who!==1)return;const a=B.a.s,first=!M.length;
  if(!aiWait(B,M.length,(first?5:8)+random()*3))return;
  if(G.need=="p"){const n=X.phrase(seeded(["ai",L.N.key,L.g,M.length].join()),8,a>.55?1:0).slice(0,8);return aiMove(B,{k:"p",n:n.map(x=>[round(x.b*2),x.f]),l:pick(X.LIGHT.filter(l=>!G.used[1].includes(l)))})}
  const T_=G.turns[G.turn],s=Cabaret.songs[seeded("cabaret:"+L.seed).int(5)],q=round(60000/s.bpm),hard=T_.light=="white"?0:.1,t_=[];
  for(const x of X.answer(T_.notes,T_.light)){if(random()<.16-.14*a+hard*(1-a)/2)continue;const f=random()<.02+hard*(1.2-a)?(x.f+1+floor(random()*3))%4:x.f,off=(random()+random()-1)*(.2-.12*a);t_.push([round((X.swung(x.b,s.off)+off*1000/q)*1000),f])}
  t_.sort((x,y)=>x[0]-y[0]);aiMove(B,{k:"a",q,w:round(s.off*100),t:t_});
 }
};

/* ---------- AI players in a party ---------- */
/* The phone of the host plays for them. They sit in the party like everybody else, with an id that starts with "ai-", which no real person can have.
   What they decide comes from the key of the party and the number of the turn, so if the host leaves, the next host can go on with the same story.
   Other phones hear about their typing and their faces through the same relays as for a person. */
const isAI=u=>String(u).startsWith("ai-"),aiIn=u=>aiOf(String(u).slice(3))||AIS[0];
const botR=(P,u,what)=>seeded(["party ai",P.key,u,P.S.g,P.S.T,what].join());
function pBotAdd(S){
 if(S.list.length>=PMAX)return false;const free=AIS.filter(a=>!S.pl["ai-"+a.id]),used=S.list.map(u=>S.pl[u].f);if(!free.length)return false;
 const L=free.filter(a=>!used.includes(a.f)),a=pick(L.length?L:free),u="ai-"+a.id,f=used.includes(a.f)?[...CH.keys()].find(i=>!used.includes(i))??a.f:a.f;
 S.pl[u]={n:aiName(a),f,lk:cleanLook(a.lk),pts:0,fool:0,hit:0,gull:0,told:0,away:false,best:null};S.list.push(u);return true;
}
function pBotDrop(S){const u=S.list.filter(isAI).at(-1);if(!u)return false;S.list=S.list.filter(x=>x!==u);delete S.pl[u];return true}
/* the row in the lobby, only for the host */
function pBotRow(){
 const d=el("div","row","",el("span","","AI players")),s=el("div","seg step"),b=(x,name,f)=>{const e=el("button","",x);e.setAttribute("aria-label",name);e.onclick=()=>{const P=pty;if(P?.S?.ph=="lobby"&&f(P.S)){tone(620,.05,.08);pPub(P)}};return e};
 const n=el("b","","0");n.id="botn";n.setAttribute("aria-live","polite");s.append(b("−","Remove an AI player",pBotDrop),n,b("+","Add an AI player",pBotAdd));s.id="botrow";
 d.append(s,el("i","small",pty.S.pro?"They ask and vote, but tell no stories":"Played by the computer"));return d;
}
function pBotPaint(S){const s=$("botrow");if(!s)return;const n=S.list.filter(isAI).length;$("botn").textContent=n;s.firstChild.disabled=!n;s.lastChild.disabled=S.list.length>=PMAX}
/* a story for this turn. The lists are mixed once for each party and used in order, so a story does not come back */
function botStory(P,u){
 const S=P.S,R=botR(P,u,"story"),lie=R()<.5,L=inTopic(lie?FAKE:REAL,S.tp),item=seeded(["party ai",P.key,S.tp,lie].join()).shuf(L)[S.T%L.length];
 return{lie,item,salt:Array.from({length:16},()=>"abcdefghijkmnpqrstuvwxyz23456789"[R.int(32)]).join("")};
}
/* the answer. It uses only the two details that every story has, true or not, so the words never give the truth away */
function botAnswer(q,it,f){
 if(/\b(who|told|sure|know|source|heard)\b/i.test(q))return CH[f].src;
 if(/\b(where|from|country|place|city)\b/i.test(q))return it[2];
 return(/\b(odd|strange|special|unusual)\b/i.test(q)?"":"I'm not sure about that. I only know this: ")+it[3];
}
/* the vote. They never look at the secret. They may have read about the story, and they notice slow and changed answers, like a person does */
function botVote(P,u){
 const S=P.S,R=botR(P,u,"vote"),s=aiIn(u).s,n=S.c.n.toLowerCase(),is=L=>L.some(x=>x[0].toLowerCase()===n);
 let p=S.pro||S.c.c===OWN?.5:is(REAL)?.52+.28*s:is(FAKE)?.48-.28*s:.42;
 if(S.a.s>35)p-=.12;if(S.a.e>1)p-=.1;if(S.a.a.length<5)p-=.12;return R()<p?1:0;
}
/* true once this many seconds have gone by since the first time it was asked about this move */
function botWait(P,u,what,secs){const k=[P.S.g,P.S.T,what].join("."),b=P.botPlan[u];if(b?.k!==k)P.botPlan[u]={k,at:now()+secs*1000};return now()>=P.botPlan[u].at}
function botDo(P,u,x){const S=P.S,k=S.g+"."+S.T;P.bots[u]=P.bots[u]?.k===k?{...P.bots[u],...x}:{k,...x}}
/* tells the other phones that it is typing, or making a face */
function botShow(P,u,ty,em){
 const S=P.S,p=S.pl[u],h=P.hear[u]||{};if(!em&&!!h.ty===!!ty)return;const e=em?{i:max(now(),(h.em?.i||0)+1),k:em}:h.em||{i:0,k:""};
 P.hear[u]={at:now(),n:p.n,f:p.f,lk:p.lk,in:true,ty:!!ty,act:null,bye:false,em:e};if(em)pEmo(P,u,em);
 if(P.aes)post(P,"p/"+u,{u,n:p.n,f:p.f,lk:p.lk,in:true,ty:ty?1:0,em:e});
}
/* called by the host before every step of the game */
function pBots(P){
 const S=P.S;if(S.ph=="lobby"||S.ph=="end")return;const k=S.g+"."+S.T;
 for(const u of S.order){
  if(!isAI(u)||!S.pl[u])continue;const a=aiIn(u),did=x=>P.bots[u]?.k===k?P.bots[u][x]:undefined,R=botR(P,u,S.ph),tells=S.teller===u;
  if(S.ph=="intro"){if(!did("seen"))botDo(P,u,{seen:1})}
  else if(S.ph=="tell"&&tells){
   if(!did("tell")&&botWait(P,u,"tell",3+R()*4)&&P.botSeal!==k){P.botSeal=k;const s=botStory(P,u);seal(s.salt,s.lie,s.item[0]).then(h=>{if(pty===P&&P.S.g+"."+P.S.T===k&&P.S.ph=="tell"){botDo(P,u,{tell:{n:s.item[0],c:s.item[1],h}});if(pHost(P))pDrive(P)}})}
  }
  else if(S.ph=="ask"&&S.asker===u){
   if(!did("ask")&&botWait(P,u,"ask",(4+R()*4)*a.slow)){const q=R.pick(asks([S.c.n,S.c.c],()=>{}))[0];botDo(P,u,{ask:q=="Who told you?"?"Who told you about it?":q})}
  }
  else if(S.ph=="ans"&&tells){
   if(did("ans"))continue;
   /* a lie often takes a little longer, so there is something to notice. The time shown to the voters is the time it really took */
   const s=botStory(P,u),secs=max(4,round((6+R()*8+(s.lie?R()*7:0))*a.slow)),e=R()<(s.lie?.45:.25)?R.int(1,s.lie?3:2):0;
   if(botWait(P,u,"ans",secs)){botDo(P,u,{ans:{a:botAnswer(S.q.q,s.item,S.pl[u].f),s:secs,e}});botShow(P,u,false)}
   else if(P.botPlan[u].at-now()<secs*700)botShow(P,u,true);
  }
  else if(S.ph=="vote"&&!tells){if(did("vote")===undefined&&(S.voted.includes(u)||botWait(P,u,"vote",(3+R()*6)*a.slow)))botDo(P,u,{vote:botVote(P,u)})}
  else if(S.ph=="open"&&tells){if(!did("open")){const s=botStory(P,u);botDo(P,u,{open:{lie:s.lie,mine:false,salt:s.salt,fact:s.lie?"":s.item[4]||""}})}}
  else if(S.ph=="show"&&!did("next")){
   /* the votes turn over one by one on the screen. Then it may make a face, and it is ready for the next story */
   const V=S.voted.length*.42;if(!botWait(P,u,"next",V+2.5+R()*2))continue;botDo(P,u,{next:1});
   if(R()<.45)botShow(P,u,false,S.gain?.[u]?R.pick(["laugh","smug","love"]):R.pick(["shock","cry","angry"]));
  }
 }
}
