/* ---------- Crowd Brain: guess the most common answer ---------- */
/* Seven quick questions, six answers each. Both players choose at the same time, in secret.
   Online, each question is three moves, so that nobody can copy: the host locks an answer (c, a hash), the guest answers (p), the host opens theirs (o) */
{(()=>{
const{PTS,LONG,SECS,OLD,NOTE}=Crowd,NONE=-1,ID='#game[data-car="crowd"] ';
css([`.qn{font-size:15px;opacity:.85}`,`.bar{margin-top:12px}`,`#acts .tile{font-size:17px;min-height:54px}`,`#acts .tile.mine_{background:var(--ink);color:#fff}`,
 `.cbr{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px}`,`.cbr li{display:flex;align-items:center;gap:9px;min-height:32px;padding:2px 10px 2px 4px;border-radius:10px;background:var(--paper2);font-size:16px;line-height:1.15}`,`.cbr li.on{box-shadow:inset 0 0 0 2px var(--ink)}`,`.cbr li>b{flex:none;width:26px;height:26px;border-radius:8px;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:14px}`,`.cbr li>span{flex:1}`,`.cbr em{font-style:normal;font-weight:700;font-size:14px;border-radius:8px;padding:2px 8px;color:#fff;background:var(--teal);max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,`.cbr em.r{background:var(--tomato)}`,`.cbr i{font-style:normal;font-weight:700;font-size:14px;min-width:20px;text-align:right}`,
 `.cs{display:flex;align-items:center;gap:7px;background:#141a45e6;border-radius:24px;padding:4px 12px 4px 4px;font:400 20px/1 "Bowlby One",Impact,sans-serif;color:#fff}`,`.cs.r{flex-direction:row-reverse;padding:4px 4px 4px 12px}`,`.cs canvas{width:36px;height:36px;border-radius:50%}`,`.cm{font:700 14px/1.15 Barlow,sans-serif;color:#fff;background:#141a45e6;border-radius:12px;padding:8px 10px;white-space:nowrap}`].map(x=>ID+x).join("\n"));

/* S: qs the questions, i the one on screen, stage "ask" "wait" "show" "end", picks[i]=[mine,theirs] with each [answer number or NONE, milliseconds], L the online link */
let S=null,A=null;
/* how long a player has. If the other phone still runs an older version, both get the old, shorter time */
const secs=()=>S.L&&!S.L.calm?OLD:SECS;
const live=()=>S&&car?.id=="crowd"&&!S.L?.N.left;
const deal=(R,from=0)=>{const n=Crowd.Q.length,L=R.shuf([...Array(n).keys()]);return Array.from({length:LONG},(_,k)=>Crowd.Q[L[(from+k)%n]])};
const cast_=(f,g)=>{const mk=(c,L)=>actor(L?worn(c,L):c,{mood:"idle",rest:"idle"});A=[mk(CH[f],myLook()),mk(CH[g],S.L?peerLook():null)]};
const mood_=(a,b=a)=>{A[0].mood=a;A[1].mood=b};
/* points for one question. The same answer: 1 extra for the faster player. The last question counts double */
function marks(i){const p=S.picks[i],x=i==LONG-1?2:1,v=p.map(([k])=>k==NONE?0:PTS[k]);if(p[0][0]==p[1][0]&&p[0][0]!=NONE&&p[0][1]!=p[1][1])v[p[0][1]<p[1][1]?0:1]++;return v.map(n=>n*x)}
const total=n=>{const s=[0,0];for(let i=0;i<n;i++)marks(i).forEach((v,k)=>s[k]+=v);return s};
function bar_(n){const s=total(n),mk=(k,r)=>el("div","cs"+r,"",mug(A[k].ch,k?"#ff8fa0":"#8ff0cb",{},72),el("span","",String(s[k])));topbar(mk(0,""),el("div","cm",S.stage=="end"?"Final":S.i==LONG-1?"Last one":`${S.i+1} of ${LONG}`),mk(1," r"))}

function ask(){
 if(S.i>=LONG)return end();const q=S.qs[S.i],i=S.i;S.stage="ask";S.at=t;S.pts=null;bar_(i);mood_("think");
 view(["p","qn",i==LONG-1?"Last question. Double points!":"What will most people say?"],["h2","",q.q]);clock(secs(),()=>choose(NONE));
 /* the same mixed-up order on both phones */
 const order=seeded("tiles"+q.q).shuf([0,1,2,3,4,5]);buttons(order.map(k=>[q.a[k],"tile",()=>choose(k)]),2);$("live").textContent=q.q;
}
function choose(k){
 if(!live()||S.stage!="ask")return;timer=null;const ms=min(secs()*1000,round((t-S.at)*1000));S.stage="wait";S.mine=[k,ms];A[0].mood="wait";
 view(["p","qn","What will most people say?"],["h2","",S.qs[S.i].q],["p","",k==NONE?"Time's up. You gave no answer.":"You chose: "+S.qs[S.i].a[k]+".",{style:"margin-top:8px"}]);
 if(S.L){$("body").append(el("p","note",S.L.names[1]+" is choosing...",));fit();lock(k,ms)}
 else{const b=S.bot(S.i),left=b[1]/1000-(t-S.at);$("body").append(el("p","note",S.n+" is choosing..."));fit();later(max(.5,left),()=>{S.picks[S.i]=[S.mine,b];show()})}
}
function show(){
 const i=S.i,q=S.qs[i],[a,b]=S.picks[i],v=marks(i),n=S.n,same=a[0]==b[0]&&a[0]!=NONE;S.stage="show";S.at=t;S.pts=v;timer=null;bar_(i+1);
 v[0]==v[1]?mood_("glad"):v[0]>v[1]?mood_("won","hurt"):mood_("hurt","won");
 const h=same?a[1]==b[1]?"Same answer, same time!":a[1]<b[1]?"Same answer. You were faster!":`Same answer. ${n} was faster!`:v[0]>v[1]?a[0]==0?"You got the top answer!":"You are closer!":v[0]<v[1]?b[0]==0?`${n} got the top answer!`:`${n} is closer!`:"No points for anyone.";
 view(["h2","",h],["p","qn",q.q,{style:"margin-top:4px"}]);const x=i==LONG-1?2:1;
 $("body").append(el("ol","cbr","",...q.a.map((s,k)=>{const l=el("li",k==a[0]||k==b[0]?"on":"","",el("b","",String(k+1)),el("span","",s));if(k==a[0])l.append(el("em","","You"));if(k==b[0])l.append(el("em","r",n));l.append(el("i","","+"+PTS[k]*x));return l})));
 if(!i)$("body").append(el("p","note",NOTE));$("live").textContent=`${h} The top answer is ${q.a[0]}. You get ${v[0]}, ${n} gets ${v[1]}.`;
 v[0]>=v[1]?[523,784].forEach((f,k)=>tone(f,.16,.12,"triangle",k*.1)):tone(196,.3,.12,"triangle");if(v[0]>v[1])burst({x:-HW*.46,y:-H*.55,n:16,shape:"star"});
 let gone=false;const go=()=>{if(gone||!live())return;gone=true;S.i++;ask();if(S.L)sync()};buttons([[i==LONG-1?"See who won":"Next question","go",go]]);if(S.L)later(i?12:15,go);
}
function end(){
 S.stage="end";S.pts=null;const[a,b]=total(LONG),n=S.n,head=a>b?"You know the crowd!":a<b?`${n} knows the crowd!`:"It's a draw!",text=`You ${a}, ${n} ${b}.`;S.i=LONG-1;bar_(LONG);a==b?mood_("glad"):a>b?mood_("won","caught"):mood_("caught","won");
 const extra=[el("p","note",NOTE)];
 if(S.L){S.L.finish(a,b);return finaleNet({head,text,extra})}
 finale({head,text,score:a,win:a>b,medal:a>b?a>=60?3:a>=45?2:1:0,extra,share:"Can you guess what most people would say?"});
}

/* --- online --- */
const pick_=k=>Number.isInteger(k)&&k>=NONE&&k<6?k:NONE,ms_=m=>cl(m|0,0,SECS*1000);
const clean_=d=>!d||typeof d!="object"?null:d.a=="c"?{a:"c",h:tidy(d.h,32)}:d.a=="p"?{a:"p",k:pick_(d.k),ms:ms_(d.ms)}:d.a=="o"?{a:"o",k:pick_(d.k),ms:ms_(d.ms),s:tidy(d.s,16)}:null;
/* my answer stays on this phone until it is my turn to send it, so a reload can't lose or change it */
async function lock(k,ms){const L=S.L,q=S.i,c=await L.commit([k,ms]);if(!live()||S.L!==L)return;L.secret={q,k,ms,...c};L.signal({q});sync()}
function sync(){
 if(!live()||!S.L)return;const L=S.L,M=L.moves,x=L.secret,n=M.length,q=floor(n/3),part=n%3;
 if(x&&x.q===q){
  if(!L.role&&part==0)return L.send({a:"c",h:x.h});
  if(L.role&&part==1)return L.send({a:"p",k:x.k,ms:x.ms});
  if(!L.role&&part==2)return L.send({a:"o",k:x.k,ms:x.ms,s:x.salt});
 }
 if(S.stage=="wait"&&q>S.i)open_(M).catch(e=>console.error(e));
}
async function read_(M,i){const L=S.L,[c,p,o]=M.slice(i*3,i*3+3).map(m=>m.d),fair=await L.check(c.h,o.s,[o.k,o.ms]),host=fair?[o.k,o.ms]:[NONE,0],guest=[p.k,p.ms];return L.role?[guest,host]:[host,guest]}
async function open_(M){const s=S,i=s.i;if(s.busy)return;s.busy=true;const r=await read_(M,i);s.busy=false;if(S!==s||!live()||s.i!==i||s.stage!="wait")return;s.picks[i]=r;show()}
async function startNet_(L){
 const s=S={L,n:L.names[1],i:0,stage:"load",picks:[],at:t,theirs:-1,qs:deal(seeded("crowd"+L.seed.slice(0,6)),(L.g-1)*LONG)};cast_(...L.faces);bar_(0);
 /* after a reload, carry on from the first question that isn't finished */
 const M=L.moves,done=min(LONG,floor(M.length/3));for(let i=0;i<done;i++)s.picks[i]=await read_(M,i);if(S!==s||!live())return;s.i=done;
 const x=L.secret;if(x&&x.q===done&&done<LONG){s.stage="ask";s.at=t;bar_(done);s.stage="wait";s.mine=[x.k,x.ms];view(["h2","",s.qs[done].q],["p","note",s.n+" is choosing..."]);fit();return sync()}
 ask();
}

/* --- against the computer --- */
function start(r){
 r.safe=true;const f=ME.f,R=r.R,g=R.pick([0,1,2,3,4,5].filter(k=>k!==f)),qs=deal(R),B=qs.map(()=>{const x=R();return[[.34,.58,.74,.86,.94,1].findIndex(p=>x<p),round(4000+R()*7500)]});
 S={L:null,n:CH[g].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0],i:0,stage:"ask",picks:[],at:t,qs,bot:i=>B[i]};cast_(f,g);r.safe=false;ask();
}

/* --- the picture: a quiz stage with two players --- */
function set(g){
 fill(g,lg(g,0,-H,0,60,"#2b3aa8","#6b2fa8"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+400));
 g.save();g.globalAlpha=.16;for(let i=0;i<14;i++){const a=i*T/14+(calm?0:t*.05);fill(g,"#ffe14a",g=>{g.moveTo(0,-H*.45);g.lineTo(cos(a)*900,-H*.45+sin(a)*900);g.lineTo(cos(a+.22)*900,-H*.45+sin(a+.22)*900)})}g.restore();
 const n=max(6,round(HW/26));for(let i=0;i<=n;i++)dot(g,(i+floor(t*2))%2?"#ffe14a":"#ff8fa0",-HW+i*HW*2/n,-H+64,5);
}
const X_=()=>min(HW*.48,190);
function players(g,dt,P,sc){
 const x=X_();P.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,-26,sc)});
 fill(g,"#141a45",g=>g.rect(-HW-20,-34,HW*2+40,2000));P.forEach((_,k)=>{const X=k?x:-x;fill(g,k?"#d3294c":"#0d7672",g=>rr(g,X-78,-62,156,60,14));line(g,"#ffe14a",4,g=>rr(g,X-78,-62,156,60,14))});
}
function frame_(g,dt){
 if(!S||!A)return;set(g);players(g,dt,A,min(.95,H/360));const x=X_();
 [0,1].forEach(k=>{const X=k?x:-x,ready=S.stage=="wait"?!k||S.L&&S.theirs===S.i:S.stage=="ask"&&k&&S.L&&S.theirs===S.i;let s=ready?"READY":"";if(S.stage=="show"&&S.pts)s="+"+S.pts[k];if(s)word(g,s,X,-26,s=="READY"?24:36,"#fff",{line:"#141a45",sx:S.stage=="show"&&!calm?1+.5*exp(-(t-S.at)*6):1})});bits(g,dt);
}
let pa=null;
carriage({id:"crowd",ready:[LONG+" questions",SECS,OLD],no:6,name:"Crowd Brain",genre:"Quick quiz for two",line:"Easy questions. Guess the answer most people would say. You don't need to know anything.",
 theme:{paper:"#fff0c2",paper2:"#fffaf0",ink:"#1d2350",hot:"#d3294c",cool:"#0d7672",good:"#8ff0cb"},
 poster(g,dt){pa=pa||[actor(CH[7],{mood:"think"}),actor(CH[10],{mood:"glad"})];set(g);players(g,dt,pa,min(.95,H/360));word(g,"?",0,-H*.5,90,"#ffe14a",{line:"#141a45",r:calm?0:sin(t*2)*.12})},
 frame:frame_,music:Crowd.music,start,end(){S=null},
 versus:{dare:"Easy questions, no knowledge needed. Can you guess what most people say? Play me at Crowd Brain:",rounds:false,clean:clean_,start(L){startNet_(L).catch(e=>console.error(e))},sync,signal(d){if(S&&d&&Number.isInteger(d.q))S.theirs=d.q}}
});
Crowd.peek=()=>S;
})()}
/* its own menu, under More games */
function crowdPage(){
 home();$("line").classList.remove("on");swap(7);const c=carOf("crowd"),go=(id,f)=>()=>{audio();brief(id,f,crowdPage)};$("game").dataset.car="crowd";
 view(["h2","","Crowd Brain"],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Play a friend","Send one link"],"go half hot",ONLINE?()=>{audio();invite("crowd")}:SITE],[["1v1","vs computer"],"go half",go("crowd",()=>enterCar(c))],["Back","full",()=>home(true)]],12);
}
