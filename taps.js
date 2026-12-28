/* ---------- No Such Thing with a stranger ----------
   Strangers never type to each other. So in this match every story comes from the game, and the question and the answer are picked from a list.
   tapOk() checks the same thing on everything that arrives: words that are not from the game are thrown away. */
const ASKS=["Where's it from?","What's odd about it?","Who told you about it?"];
const tapOnly=N=>!!(N&&N.rnd&&N.log[0]&&!N.log[0].mode);
const TAPS=new Map([...FAKE.map(x=>[tidy(x[0],30),{it:x,lie:true}]),...REAL.map(x=>[tidy(x[0],30),{it:x,lie:false}])]);
const sources=()=>CH.map(c=>tidy(c.src,140));
/* the detail that fits this question: 2 is the place, 3 is the strange thing */
const tapPart=q=>q===ASKS[0]?2:q===ASKS[1]?3:0;
function tapOk(L){
 if(L[0].pro)return false;let x=null,q="";
 for(let i=1;i<L.length;i++){const e=L[i],ph=(i-1)%6;if(e.k!==["claim","ask","answer","call","reveal","ok"][ph])return false;
  if(ph==0){x=TAPS.get(e.n);if(!x||x.it[1]!==e.c)return false}
  if(ph==1){q=e.q;if(!ASKS.includes(q))return false}
  if(ph==2&&e.a!=="..."){const p=tapPart(q);if(!(p?[...REAL,...FAKE].some(y=>y[1]===x.it[1]&&tidy(y[p],140)===e.a):sources().includes(e.a)))return false}
  if(ph==4&&(e.lie!==x.lie||e.mine||e.fact!==(x.lie?"":tidy(x.it[4],140))))return false;
  if(ph==5&&e.d)return false}
 return true;
}
/* three answers to choose from. One fits the story, the others belong to other stories of the same kind. R: a random number maker */
function tapAnswers(it,q,own,R=random){
 const p=tapPart(q),fit=p?tidy(it[p],140):tidy(own,140),L=p?[...REAL,...FAKE].filter(x=>x[1]===it[1]).map(x=>tidy(x[p],140)):sources(),o=[fit];
 for(let k=0;k<200&&o.length<3;k++){const a=L[floor(R()*L.length)];if(a&&!o.includes(a))o.push(a)}
 return o;
}

/* --- your turn to tell --- */
function tapCard(go,it){
 it=it||deal();const n=duel.P[1].n;
 view(["p","","A true story. Only you should read this",{id:"who"}],["h2","",The(it)+it[0]],["p","",it[1][0].toUpperCase()+it[1].slice(1)+". "+it[2]+" "+it[3],{style:"margin-top:6px"}],["p","note",`Tell the truth or a lie. Try to fool ${n}.`]);
 const lie=()=>{const f=fresh(FAKE,"nst-f",1)[0];
  view(["p","","This story is a lie",{id:"who"}],["h2","",The(f)+f[0]],["p","",f[1][0].toUpperCase()+f[1].slice(1)+". "+f[2]+" "+f[3],{style:"margin-top:6px"}],["p","note",`You get 3 points if ${n} believes it.`]);
  buttons([["Back","",()=>tapCard(go,it)],["Another lie","",lie],["Tell this lie","fake wide",()=>go({lie:true,item:f,note:f[2]+" "+f[3]})]],2)};
 buttons([[["Tell this true story","2 points if they don't believe you"],"real",()=>go({lie:false,item:it,note:it[2]+" "+it[3]})],[["Tell a lie","3 points if they believe you"],"fake",lie]],2);
}
/* you answer by choosing a line. The other player sees how long you took */
function tapAnswer(s,q,send){
 mood="listen";$("say").className="tight";$("body").append(el("p","note","Your story: "+s.note));const at=t;let oath=false;
 const go=a=>{if(!timer)return;timer=null;send(a,round(t-at),0,oath)},L=shuf(tapAnswers(s.item,q,CH[duel.P[0].f].src)).map(a=>[a,"wide tapa",()=>go(a)]);clock(60,()=>go("..."));
 if(!duel.P[0].swore)L.push([["Swear on it","Doubles this turn. Once."],"wide oath",b=>{oath=!oath;b.setAttribute("aria-pressed",oath)}]);
 buttons(L,1);
}

/* --- an AI stranger --- */
/* Its story comes from the key of the match and the number of the move, so it is still the same after a reload. It looks at your secret only after you have opened it */
function tapBotStory(N,i){const R=seeded(["tap ai",N.key,N.g,i].join()),lie=R()<.5,used=N.log.slice(0,i).map(e=>e.n),L=(lie?FAKE:REAL).filter(x=>!used.includes(tidy(x[0],30)));return{lie,item:R.pick(L),salt:Array.from({length:16},()=>"abcdefghijkmnpqrstuvwxyz23456789"[R.int(32)]).join("")}}
async function tapBot(B){
 const N=B.N,L=N.log,i=L.length,ph=(i-1)%6,tells=teller(N,i)===1;if(!duel||duel.car||duel.mode!="net"||tells!==[true,false,true,false,true,false][ph])return;
 /* the end of a turn runs by itself. For the rest it waits until your screen is ready for its move */
 if(ph<4&&(N.at!==i||N.busy))return;const k=N.g+"."+i;
 if(B.tap?.k!==k)B.tap={k,at:now()+(ph==4?900:ph==5?100:(ph==1?2.500:3.5+random()*5)*B.a.slow*1000)};if(now()<B.tap.at)return;
 const send=e=>{if(net===N&&N.log===L&&L.length===i)take(N,"1",{...aiFacts(B),log:[...L,e]})},j=i-ph;
 if(ph==0){const s=tapBotStory(N,i);return send({k:"claim",n:s.item[0],c:s.item[1],h:await seal(s.salt,s.lie,s.item[0])})}
 if(ph==1)return send({k:"ask",q:pick(ASKS)});
 if(ph==2){const s=tapBotStory(N,j),o=tapAnswers(s.item,L[i-1].q,CH[B.a.f].src),swore=L.some((e,x)=>e.oath&&teller(N,x)===1);return send({k:"answer",a:random()<.8?o[0]:pick(o),oath:!swore&&random()<.15,s:round((now()-B.tap.at)/1000)+3+floor(random()*6),e:0})}
 if(ph==3){const c=L[j],x=TAPS.get(c.n),p=tapPart(L[j+1].q),odd=p&&tidy(x.it[p],140)!==L[j+2].a;return send({k:"call",real:random()<(x.lie?.48-.28*B.a.s:.52+.28*B.a.s)-(odd?.12:0)})}
 if(ph==4){const s=tapBotStory(N,j);return send({k:"reveal",lie:s.lie,mine:false,salt:s.salt,fact:s.lie?"":s.item[4]})}
 send({k:"ok",d:false});
}
css("#acts .tapa{font-size:16px;line-height:1.25;text-align:left;padding:9px 14px}");
