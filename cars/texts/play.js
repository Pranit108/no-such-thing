/* ---------- He Said "K": what does this text really mean? ---------- */
/* Seven texts, Hindi and English, four meanings each. Both players choose at the same time, in secret. The text is written while three dots move, and the clock starts when it can be read.
   Online it works like Crowd Brain: each text is three moves, the host locks an answer (c, a hash), the guest answers (p), the host opens theirs (o) */
{(()=>{
const{PTS,FAST,LONG,SECS,OLD,NOTE}=Texts,NONE=-1,DOTS=1.3,ID='#game[data-car="texts"] ';
css([`.qn{font-size:15px;line-height:1.25;opacity:.9}`,`.bar{margin-top:12px}`,`#acts .tile{font-size:16px;line-height:1.15;min-height:58px}`,
 `.tx{margin:8px 0 0;padding:9px 15px 10px;background:#fff;border-radius:20px 20px 20px 5px;box-shadow:0 2px 0 #0002;width:fit-content;max-width:94%;min-height:44px;font-size:20px;line-height:1.2;font-weight:700;overflow-wrap:anywhere}`,`.tx small{display:block;font-size:14px;font-weight:600;opacity:.75;margin-top:3px}`,`.tx.sm{font-size:16px;padding:6px 13px 7px;min-height:0}`,
 `.tx i{display:inline-block;width:9px;height:9px;margin:10px 5px 2px 0;border-radius:50%;background:var(--ink);animation:txd 1s infinite}`,`.tx i:nth-child(2){animation-delay:.15s}`,`.tx i:nth-child(3){animation-delay:.3s}`,
 `.mn{list-style:none;margin:9px 0 0;padding:0;display:grid;gap:5px}`,`.mn li{display:flex;align-items:center;gap:8px;min-height:36px;padding:4px 10px;border-radius:11px;background:var(--paper2);font-size:16px;line-height:1.15}`,`.mn li>span{flex:1}`,`.mn li.ok{background:#17694a;color:#fff;font-weight:700}`,`.mn em{flex:none;font-style:normal;font-weight:700;font-size:14px;border-radius:8px;padding:2px 8px;color:#fff;background:var(--teal);max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,`.mn em.r{background:var(--tomato)}`,`.mn .ok em{background:#fff;color:#17694a}`,
 `.cs{display:flex;align-items:center;gap:7px;background:#2a1147e6;border-radius:24px;padding:4px 12px 4px 4px;font:400 20px/1 "Bowlby One",Impact,sans-serif;color:#fff}`,`.cs.r{flex-direction:row-reverse;padding:4px 4px 4px 12px}`,`.cs canvas{width:36px;height:36px;border-radius:50%}`,`.cm{font:700 14px/1.15 Barlow,sans-serif;color:#fff;background:#2a1147e6;border-radius:12px;padding:8px 10px;white-space:nowrap}`].map(x=>ID+x).join("\n")+"\n@keyframes txd{0%,60%,to{transform:none}30%{transform:translateY(-6px)}}@media(prefers-reduced-motion:reduce){"+ID+".tx i{animation:none}}");

/* S: qs the texts, i the one on screen, stage "dots" "ask" "wait" "show" "end", picks[i]=[mine,theirs] with each [meaning number or NONE, milliseconds], L the online link. Meaning 0 is the right one */
let S=null,A=null;
/* how long a player has. If the other phone still runs an older version, both get the old, shorter time */
const secs=()=>S.L&&!S.L.calm?OLD:SECS;
const live=()=>S&&car?.id=="texts"&&!S.L?.N.left;
/* four Hindi texts and three English ones, in turn. g is the game number, so a rematch gets new ones */
const deal=(R,g=0)=>{const h=R.shuf(Texts.HI),e=R.shuf(Texts.EN),nh=Math.ceil(LONG/2),ne=LONG-nh;return Array.from({length:LONG},(_,k)=>k%2?e[(g*ne+(k-1)/2)%e.length]:h[(g*nh+k/2)%h.length])};
const cast_=(f,g)=>{const mk=(c,L)=>actor(L?worn(c,L):c,{mood:"idle",rest:"idle"});A=[mk(CH[f],myLook()),mk(CH[g],S.L?peerLook():null)]};
const mood_=(a,b=a)=>{A[0].mood=a;A[1].mood=b};
/* points for one text. Both right: the faster player gets extra. The last text counts double */
function marks(i){const p=S.picks[i],x=i==LONG-1?2:1,v=p.map(([k])=>k==0?PTS:0);if(v[0]&&v[1]&&p[0][1]!=p[1][1])v[p[0][1]<p[1][1]?0:1]+=FAST;return v.map(n=>n*x)}
const total=n=>{const s=[0,0];for(let i=0;i<n;i++)marks(i).forEach((v,k)=>s[k]+=v);return s};
function bar_(n){const s=total(n),mk=(k,r)=>el("div","cs"+r,"",mug(A[k].ch,k?"#ff8fa0":"#8ff0cb",{},72),el("span","",String(s[k])));topbar(mk(0,""),el("div","cm",S.stage=="end"?"Final":S.i==LONG-1?"Last one, double":`${S.i+1} of ${LONG}`),mk(1," r"))}
const bubble=(q,k="")=>{const b=el("div","tx"+k,q.x);if(q.en)b.append(el("small","",`In English: "${q.en}"`));return b};
/* the top of the panel: who wrote, what happened before, and the text */
const top_=(q,b)=>{view(["h2","",q.from],["p","qn",q.was,{style:"margin-top:3px"}]);$("body").append(b)};

function ask(){
 if(S.i>=LONG)return end();const q=S.qs[S.i],i=S.i;S.stage="dots";S.pts=null;bar_(i);mood_("idle");
 const d=el("div","tx","",el("i"),el("i"),el("i"));d.setAttribute("aria-label","Typing");top_(q,d);buttons([]);fit();
 later(DOTS,()=>{
  if(!live()||S.i!==i||S.stage!="dots")return;S.stage="ask";S.at=t;mood_("think");tone(880,.07,.12,"triangle");tone(1175,.12,.12,"triangle",.08);
  top_(q,bubble(q));clock(secs(),()=>choose(NONE));
  /* the same mixed-up order on both phones */
  buttons(seeded("means"+q.x).shuf([0,1,2,3]).map(k=>[q.a[k],"tile",()=>choose(k)]),2);$("live").textContent=`${q.from}. ${q.was} The text: ${q.x} ${q.en}. What does it really mean?`;
 });
}
function choose(k){
 if(!live()||S.stage!="ask")return;timer=null;const ms=min(secs()*1000,round((t-S.at)*1000)),q=S.qs[S.i];S.stage="wait";S.mine=[k,ms];A[0].mood="wait";
 top_(q,bubble(q));$("body").append(el("p","",k==NONE?"Time's up. You gave no answer.":`You chose: ${q.a[k]}.`,));$("body").lastChild.style.marginTop="9px";
 $("body").append(el("p","note",S.n+" is choosing..."));fit();
 if(S.L)lock(k,ms);
 else{const b=S.bot(S.i),left=b[1]/1000-(t-S.at);later(max(.5,left),()=>{S.picks[S.i]=[S.mine,b];show()})}
}
function show(){
 const i=S.i,q=S.qs[i],[a,b]=S.picks[i],v=marks(i),n=S.n,both=!a[0]&&!b[0];S.stage="show";S.at=t;S.pts=v;timer=null;bar_(i+1);
 v[0]==v[1]?mood_(v[0]?"glad":"caught"):v[0]>v[1]?mood_("won","hurt"):mood_("hurt","won");
 const h=both?a[1]==b[1]?"Both right, same time!":a[1]<b[1]?"Both right. You were faster!":`Both right. ${n} was faster!`:!a[0]?"You got it!":!b[0]?`${n} got it!`:"You both got it wrong!";
 view(["h2","",h]);$("body").append(bubble(q," sm"));
 /* the right meaning, then whatever the players chose instead */
 $("body").append(el("ol","mn","",...[0,1,2,3].filter(k=>!k||k==a[0]||k==b[0]).map(k=>{const l=el("li",k?"":"ok","",el("span","",q.a[k]));if(k==a[0])l.append(el("em","","You"));if(k==b[0])l.append(el("em","r",n));return l})));
 $("body").append(el("p","qn",q.why));$("body").lastChild.style.marginTop="8px";if(!i)$("body").append(el("p","note",NOTE));
 $("live").textContent=`${h} It means: ${q.a[0]}. ${q.why} You get ${v[0]}, ${n} gets ${v[1]}.`;
 v[0]>=v[1]&&v[0]?[523,784].forEach((f,k)=>tone(f,.16,.12,"triangle",k*.1)):tone(196,.3,.12,"triangle");if(v[0]>v[1])burst({x:-X_(),y:-H*.55,n:16,shape:"star"});
 let gone=false;const go=()=>{if(gone||!live())return;gone=true;S.i++;ask();if(S.L)sync()};buttons([[i==LONG-1?"See who won":"Next text","go",go]]);if(S.L)later(i?13:16,go);
}
function end(){
 S.stage="end";S.pts=null;const[a,b]=total(LONG),n=S.n,head=a>b?"You read people best!":a<b?`${n} reads people best!`:"It's a draw!",text=`You ${a}, ${n} ${b}.`;S.i=LONG-1;bar_(LONG);a==b?mood_("glad"):a>b?mood_("won","caught"):mood_("caught","won");
 const extra=[el("p","note",NOTE)];
 if(S.L){S.L.finish(a,b);return finaleNet({head,text,extra})}
 finale({head,text,score:a,win:a>b,medal:a>b?a>=90?3:a>=60?2:1:0,extra,share:"They wrote \"K\". Do you know what it really means?"});
}

/* --- online --- */
const pick_=k=>Number.isInteger(k)&&k>=NONE&&k<4?k:NONE,ms_=m=>cl(m|0,0,SECS*1000);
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
 const s=S={L,n:L.names[1],i:0,stage:"load",picks:[],at:t,theirs:-1,qs:deal(seeded("texts"+L.seed.slice(0,6)),L.g-1)};cast_(...L.faces);bar_(0);
 /* after a reload, carry on from the first text that isn't finished */
 const M=L.moves,done=min(LONG,floor(M.length/3));for(let i=0;i<done;i++)s.picks[i]=await read_(M,i);if(S!==s||!live())return;s.i=done;
 const x=L.secret;if(x&&x.q===done&&done<LONG){s.stage="wait";s.at=t;bar_(done);s.mine=[x.k,x.ms];top_(s.qs[done],bubble(s.qs[done]));$("body").append(el("p","note",s.n+" is choosing..."));fit();return sync()}
 ask();
}

/* --- against the computer: right about three times in five --- */
function start(r){
 r.safe=true;const f=ME.f,R=r.R,g=R.pick([0,1,2,3,4,5].filter(k=>k!==f)),qs=deal(R),B=qs.map(()=>[R()<.6?0:R.int(1,3),round(5000+R()*8000)]);
 S={L:null,n:CH[g].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0],i:0,stage:"dots",picks:[],at:t,qs,bot:i=>B[i]};cast_(f,g);r.safe=false;ask();
}

/* --- the picture: a night full of messages, two people at a table with their phones --- */
const SKY=[["K",-.72,.3,30],["hmm",.6,.24,24],["ok.",.1,.4,26],["fine",-.3,.17,24],["theek hai",.78,.5,20],["seen",-.86,.6,20],["accha",.28,.66,20],["lol",-.12,.62,20]];
function chatB(g,s,x,y,z,c,ink,left){g.font=`700 ${z}px Barlow,sans-serif`;const w=g.measureText(s).width+z*1.3,h=z*1.8;fill(g,c,g=>{rr(g,x-w/2,y-h/2,w,h,h*.42)});fill(g,c,g=>{const X=left?x-w/2+h*.3:x+w/2-h*.3,d=left?-1:1;g.moveTo(X-h*.25,y+h*.3);g.lineTo(X+d*h*.42,y+h*.66);g.lineTo(X+h*.25,y+h*.3)});g.save();g.fillStyle=ink;g.textAlign="center";g.textBaseline="middle";g.fillText(s,x,y+1);g.restore()}
function set(g){
 fill(g,lg(g,0,-H,0,60,"#3c1a78","#c2387e"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+400));
 g.save();g.globalAlpha=.3;SKY.forEach(([s,x,y,z],i)=>chatB(g,s,x*HW,-H+y*H+90+(calm?0:sin(t*.7+i*1.9)*7),z,i%2?"#ffd0e6":"#b9a2ff","#2a1147",i%2));g.restore();
}
const X_=()=>min(HW*.48,190);
function phone_(g,x,lit){g.save();g.translate(x,-34);g.rotate(-.06);if(lit){g.save();g.globalCompositeOperation="lighter";glow(g,"rgba(190,220,255,.5)",0,-20,60);g.restore()}fill(g,"#1a0b2e",g=>rr(g,-17,-50,34,58,7));fill(g,lit?"#d8ecff":"#5a4680",g=>rr(g,-13,-45,26,46,3));if(lit){fill(g,"#c2387e",g=>rr(g,-10,-39,16,8,4));fill(g,"#6d4fd0",g=>rr(g,-4,-27,14,8,4))}g.restore()}
function players(g,dt,P,sc,lit=[1,1]){
 const x=X_();P.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,-26,sc)});
 fill(g,"#2a1147",g=>g.rect(-HW-20,-34,HW*2+40,2000));fill(g,"#5b2f9c",g=>g.rect(-HW-20,-36,HW*2+40,9));
 P.forEach((_,k)=>phone_(g,(k?1:-1)*(x-min(72,x*.62)),lit[k]));
}
function frame_(g,dt){
 if(!S||!A)return;const x=X_(),seen=S.L&&S.theirs===S.i,ready=k=>k?S.L&&seen&&(S.stage=="ask"||S.stage=="wait"):S.stage=="wait";set(g);players(g,dt,A,min(.95,H/360),[S.stage!="dots",S.stage!="dots"]);
 [0,1].forEach(k=>{const X=k?x:-x,r=ready(k);let s=r?"READY":"";if(S.stage=="show"&&S.pts)s="+"+S.pts[k];if(s)word(g,s,X,-26,r?24:36,"#fff",{line:"#2a1147",sx:S.stage=="show"&&!calm?1+.5*exp(-(t-S.at)*6):1})});bits(g,dt);
}
let pa=null;
carriage({id:"texts",ready:[LONG+" texts",SECS,OLD],no:8,name:'He Said "K"',genre:"Text quiz for two",line:"You see a text message, in Hindi or English. Choose what it really means, faster than the other player.",
 theme:{paper:"#fde6f1",paper2:"#fff7fb",ink:"#2a1147",hot:"#b3246c",cool:"#5a3bb8",good:"#8ff0cb"},
 poster(g,dt){pa=pa||[actor(CH[9],{mood:"glad"}),actor(CH[6],{mood:"think"})];set(g);players(g,dt,pa,min(.95,H/360));chatB(g,"K",0,-H*.52+(calm?0:sin(t*2)*5),64,"#fff","#2a1147",true)},
 frame:frame_,start,end(){S=null},
 versus:{dare:'They wrote "K". What does it really mean? Play me at He Said "K":',rounds:false,clean:clean_,start(L){startNet_(L).catch(e=>console.error(e))},sync,signal(d){if(S&&d&&Number.isInteger(d.q))S.theirs=d.q}}
});
Texts.peek=()=>S;
})()}
/* its own menu, under More games */
function textsPage(){
 home();$("line").classList.remove("on");swap(9);const c=carOf("texts");$("game").dataset.car="texts";
 view(["h2","",c.name],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Play a friend","Send one link"],"go half hot",ONLINE?()=>{audio();invite("texts")}:SITE],[["1v1","vs computer"],"go half",()=>{audio();brief("texts",()=>enterCar(c),textsPage)}],["Back","full",()=>home(true)]],12);
}
