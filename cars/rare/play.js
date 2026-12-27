/* ---------- Rare Find: name something right that few people would think of ---------- */
/* Five questions, 45 seconds each, one answer that counts. The rarer it is, the more points.
   Three ways in: the daily five (the same for everyone), 1v1 online, and practice.
   Online, each question is three moves, so that nobody can copy: the host locks an answer (c, a hash), the guest answers (p), the host opens theirs (o) */
{(()=>{
const{LONG,SECS,OLD,PTS,TIER,COL,NOTE}=Rare,NONE=-1,ID='#game[data-car="rare"] ';
css([`.qn{font-size:15px;opacity:.85}`,`.bar{margin-top:10px}`,`.f{margin-top:10px}`,`.nope{color:var(--tomato);font-weight:700}`,`.tier{display:inline-block;border-radius:9px;padding:3px 11px;font-size:16px;font-weight:700;color:#14232e}`,
 `.pairs{display:grid;gap:6px;margin-top:9px}`,`.pairs div{display:flex;align-items:center;gap:9px;background:var(--paper2);border-radius:12px;padding:7px 10px;font-size:17px;line-height:1.15}`,`.pairs b{flex:1;overflow-wrap:anywhere}`,`.pairs small{flex:none;width:62px;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,`.pairs .tier{flex:none;font-size:14px;padding:2px 8px}`,
 `.cs{display:flex;align-items:center;gap:7px;background:#0b2530e6;border-radius:24px;padding:4px 12px 4px 4px;font:400 20px/1 "Bowlby One",Impact,sans-serif;color:#fff}`,`.cs.r{flex-direction:row-reverse;padding:4px 4px 4px 12px}`,`.cs canvas{width:36px;height:36px;border-radius:50%}`,`.cm{font:700 14px/1.15 Barlow,sans-serif;color:#fff;background:#0b2530e6;border-radius:12px;padding:8px 10px;white-space:nowrap}`].map(x=>ID+x).join("\n"));
css(`#sheet .rfq{background:var(--paper2);border-radius:14px;padding:10px 12px;display:grid;gap:4px;font-size:15.5px;line-height:1.28}#sheet .rfq b{font-size:18px;overflow-wrap:anywhere}#sheet .rfq div{display:flex;align-items:center;gap:8px;justify-content:space-between}#sheet .rfq .tier{flex:none;border-radius:9px;padding:2px 9px;font-size:14px;font-weight:700;color:#14232e}#sheet .rfq p{font-size:15px}#acts .go.find{background:#0f6a78;color:#fff;font-size:18px}@media(hover:hover){#acts .go.find:hover{background:#147f8f}}`);

/* S: kind "day" "solo" "net", qs the questions, i the one on screen, stage "ask" "wait" "show" "end", picks[i]=[mine,theirs] with answer numbers or NONE, till: when the time is up, L the online link */
let S=null,A=null,bar=null,watch=0;
/* how long a player has. If the other phone still runs an older version, both get the old, shorter time */
const secs=()=>S.L&&!S.L.calm?OLD:SECS;
const live=()=>S&&car?.id=="rare"&&!S.L?.N.left;
const name_=(q,i)=>i<0?"No answer":Rare.book(q).list[i].n,tier_=(q,i)=>i<0?-1:Rare.book(q).list[i].r;
const chip=r=>{const e=el("span","tier",r<0?"0 points":`${TIER[r]}, ${PTS[r]}`);e.style.background=r<0?"#d9cdb8":COL[r];return e};
const mk=(c,L)=>actor(L?worn(c,L):c,{mood:"idle",rest:"idle"});
const mood_=(a,b)=>{A[0].mood=a;if(A[1])A[1].mood=b||a};
/* points for one question. Online, the same answer from both players is worth nothing */
function marks(i){const p=S.picks[i],q=S.qs[i];return p.length>1&&p[0]==p[1]?[0,0]:p.map(k=>Rare.score(q,k))}
const total=n=>{const s=[0,0];for(let i=0;i<n;i++)marks(i).forEach((v,k)=>s[k]+=v);return s};
function top_(n){const s=total(n),m=(k,r)=>el("div","cs"+r,"",mug(A[k].ch,k?"#ffc94d":"#8ff0cb",{},72),el("span","",String(s[k])));topbar(m(0,""),el("div","cm",S.stage=="end"?"Final":`${S.i+1} of ${LONG}`),...(A[1]?[m(1," r")]:[]))}
/* the time runs on the real clock, so leaving the page doesn't stop it */
const tock=()=>{if(live()&&S.stage=="ask"&&now()>S.till)choose(NONE)};
function setup(o){clearInterval(watch);S=Object.assign({i:0,stage:"load",picks:[],at:t,pts:null},o);watch=setInterval(tock,400)}

function ask(at){
 if(S.i>=LONG)return end();const q=S.qs[S.i];S.stage="ask";S.at=t;S.pts=null;S.till=(at||now())+secs()*1000;top_(S.i);mood_("think");
 if(now()>S.till)return choose(NONE);
 view(["p","qn","Rarer answers get more points."],["h2","",q.q]);bar=el("i");const i=el("input","f"),note=el("p","note","One answer only. Think before you send it.");note.setAttribute("aria-live","polite");
 Object.assign(i,{id:"rfa",maxLength:50,placeholder:"Type your answer",autocomplete:"off",autocapitalize:"words",spellcheck:false,enterKeyHint:"send"});i.setAttribute("aria-label","Your answer");$("body").append(el("div","bar","",bar),i,note);
 const send=()=>{if(!live()||S.stage!="ask")return;if(!i.value.trim())return i.focus();const k=Rare.find(q,i.value);if(k>=0)return choose(k);note.className="note nope";note.textContent=`"${tidy(i.value,24)}" is not on our list. Try another one.`;tone(196,.14,.1);i.select();i.focus()};
 i.onkeydown=e=>{if(e.key=="Enter"){e.preventDefault();send()}};i.oninput=()=>{if(note.className!="note"){note.className="note";note.textContent="One answer only. Think before you send it."}};
 buttons([["Skip","",()=>choose(NONE)],["Send","go",send]]);$("acts").style.gridTemplateColumns="minmax(0,1fr) minmax(0,2fr)";
 /* the keyboard stays open when Send is tapped */
 $("a1").onpointerdown=e=>e.preventDefault();$("live").textContent=q.q;i.focus();fit();
}
function choose(k){
 if(!live()||S.stage!="ask")return;S.stage="wait";S.mine=k;bar=null;document.activeElement?.blur?.();
 if(S.L){waiting_();lock(k);return}
 S.picks[S.i]=[k];if(S.kind=="day"){const D=S.D;D.ans[S.i]=k;D.at=0;saveDay(D)}show();
}
function waiting_(){const q=S.qs[S.i],k=S.mine;A[0].mood="wait";view(["p","qn",q.q],["h2","",k<0?"You gave no answer":"Your answer: "+name_(q,k)],["p","note",S.n+" is still thinking..."]);fit()}
const could=(q,k)=>{const L=Rare.better(q,k);return L.length?el("p","",tier_(q,k)>2?"Also super rare: ":"Rarer answers: ",el("b","",L.join(", ")+".")):""};
function show(){
 const i=S.i,q=S.qs[i],p=S.picks[i],v=marks(i),[a,b]=p,n=S.n,ra=tier_(q,a),rb=A[1]?tier_(q,b):-1,same=p.length>1&&a==b&&a>=0;S.stage="show";S.at=t;S.pts=v;S.tiers=same?[-1,-1]:[ra,rb];top_(i+1);
 let h;
 if(!A[1]){h=ra<0?"No answer this time":["You found a common one","A good find!","A rare find!","A super rare find!"][ra];mood_(["hurt","glad","glad","won","won"][ra+1])}
 else{h=same?"Same answer! No points for either of you.":v[0]>v[1]?"You found the rarer one!":v[0]<v[1]?`${n} found the rarer one!`:v[0]?"Equally rare!":"No points for anyone.";same?mood_("caught"):v[0]==v[1]?mood_("glad"):v[0]>v[1]?mood_("won","hurt"):mood_("hurt","won")}
 view(["p","qn",q.q],["h2","",h,{style:"margin-top:3px"}]);const P=el("div","pairs","",...p.map((k,j)=>el("div","","",A[1]?el("small","",j?n:"You"):"",el("b","",name_(q,k)),chip(same?-1:tier_(q,k)))));$("body").append(P);
 const c=could(q,A[1]&&rb>ra?b:a);if(c){c.style.marginTop="9px";$("body").append(c)}if(!i)$("body").append(el("p","note",NOTE));
 $("live").textContent=`${h} You: ${name_(q,a)}, ${v[0]} points.${A[1]?` ${n}: ${name_(q,b)}, ${v[1]} points.`:""}`;
 const r=S.tiers[0];r<0?tone(196,.3,.12,"triangle"):[523,659,784,1046].slice(0,r+1).forEach((f,k)=>tone(f,.2,.13,"triangle",k*.1));
 const s=S,go=()=>{if(S!==s||!live()||s.stage!="show"||s.i!==i)return;s.i++;if(s.kind=="day"&&s.i<LONG){s.D.at=now();saveDay(s.D)}if(s.L&&s.i<LONG)s.L.secret={q:s.i,at:now()};ask();if(s.L)sync()};
 buttons([[i==LONG-1?A[1]?"See who won":"See my score":"Next question","go",go]]);if(S.L)later(i?14:17,go);
}
function end(){
 S.stage="end";S.pts=null;S.tiers=null;S.i=LONG-1;clearInterval(watch);const[a,b]=total(LONG),n=S.n;
 if(S.kind=="day")return dayEnd(S.D);top_(LONG);
 if(S.L){const head=a>b?"You win!":a<b?`${n} wins!`:"It's a draw!";a==b?mood_("glad"):a>b?mood_("won","caught"):mood_("caught","won");S.L.finish(a,b);return finaleNet({head,text:`You ${a}, ${n} ${b}.`,extra:[el("p","note",NOTE)]})}
 mood_(a>=200?"won":"glad");const medal=a>=350?3:a>=225?2:a>=125?1:0;finale({head:rank_(a),text:`${a} out of 500 points.`,score:a,win:a>=225,medal,extra:[el("p","note",NOTE)],share:"Same five questions. Can you find rarer answers?"});
}
const rank_=a=>a>=400?"You found real treasure!":a>=250?"You find rare things!":a>=125?"A good search!":a?"A start!":"Nothing found this time";

/* --- today's five, the same for everyone --- */
/* {n: day on the table, ans: answer numbers so far, at: when the question on screen was opened, done, last, streak, best, plays, top} */
const saveDay=D=>store("nst-rf",D);
function dayOf(){let D=store("nst-rf");if(!D||typeof D!="object"||!Array.isArray(D.ans))D={n:0,ans:[],at:0,done:0,last:0,streak:0,best:0,plays:0,top:0};if(D.n!==today())Object.assign(D,{n:today(),ans:[],at:0,done:0,pay:0});return D}
Rare.dayLine=()=>{const D=dayOf();return D.done?dayScore(D)+" points today":D.ans.length||D.at?"Finish today's 5":"5 new questions"};
Rare.dayDone=()=>!!dayOf().done;
const dayScore=D=>Rare.day(D.n).reduce((s,q,i)=>s+Rare.score(q,D.ans[i]??NONE),0);
Rare.daily=()=>{audio();const D=dayOf();if(D.done)return daySheet(D);brief("rare_day",()=>enterCar(carOf("rare"),{seed:"today"}),rarePage)};
function startDay(){
 const D=dayOf(),qs=Rare.day(D.n);setup({kind:"day",D,qs});A=[mk(CH[ME.f],myLook())];if(D.done)return dayEnd(D);
 D.ans.forEach((k,i)=>S.picks[i]=[k]);S.i=D.ans.length;if(S.i>=LONG)return end();
 /* after a reload the clock is still running */
 if(!D.at){D.at=now();saveDay(D)}ask(D.at);
}
function dayEnd(D){
 let first=false;if(!D.done){first=true;const s=dayScore(D);D.streak=D.last===D.n-1?D.streak+1:1;D.last=D.n;D.done=1;D.best=max(D.best,D.streak);D.plays++;D.top=max(D.top,s);D.pay=pay(10+round(s/20),1);saveDay(D)}
 rarePage();daySheet(D,first);
}
const SQ=["⬜","🟦","🟪","🟨"];
function daySheet(D,first){
 const qs=Rare.day(D.n),s=dayScore(D),T_=sheet("Rare Find",el("span","dayno","Day "+D.n));
 T_.append(el("h1","",rank_(s)),el("p","mid_",`${s} out of 500 points.${D.streak>1?` ${D.streak} days in a row.`:""}`));if(D.pay)T_.append(el("p","payrow","",el("span","","For playing today"),el("b","","",coin(),"+"+D.pay)));
 const b=el("button","big","");b.append(el("span","","Share, no spoilers"));b.onclick=()=>shareIt(b,`Rare Find, day ${D.n}: ${s}/500\n${qs.map((q,i)=>SQ[tier_(q,D.ans[i]??NONE)]||"⬛").join("")}`,SITE+"#rare",T_);T_.append(b);
 qs.forEach((q,i)=>{const k=D.ans[i]??NONE;T_.append(el("div","rfq","",el("span","",q.q),el("div","","",el("b","",name_(q,k)),chip(tier_(q,k))),could(q,k)))});
 T_.append(el("p","note",NOTE),el("p","mid_",`Played ${D.plays} ${D.plays==1?"day":"days"}, best score ${D.top}, best streak ${D.best}.`),el("p","mid_","New questions come at midnight."));if(first&&s>=250&&!calm)confetti(T_);
}

/* --- online --- */
const num_=(q,k)=>Number.isInteger(k)&&k>=0&&q&&k<Rare.book(q).list.length?k:NONE;
const clean_=d=>!d||typeof d!="object"?null:d.a=="c"?{a:"c",h:tidy(d.h,32)}:d.a=="p"?{a:"p",k:cl(d.k|0,NONE,999)}:d.a=="o"?{a:"o",k:cl(d.k|0,NONE,999),s:tidy(d.s,16)}:null;
/* my answer stays on this phone until it is my turn to send it, so a reload can't lose or change it */
async function lock(k){const L=S.L,q=S.i,c=await L.commit([q,k]);if(!live()||S.L!==L)return;L.secret={q,k,...c};L.signal({q});sync()}
function sync(){
 if(!live()||!S.L)return;const L=S.L,M=L.moves,x=L.secret,n=M.length,q=floor(n/3),part=n%3;
 if(x&&x.q===q&&x.h&&q<LONG){
  if(!L.role&&part==0)return L.send({a:"c",h:x.h});
  if(L.role&&part==1)return L.send({a:"p",k:x.k});
  if(!L.role&&part==2)return L.send({a:"o",k:x.k,s:x.salt});
 }
 if(S.stage=="wait"&&q>S.i)open_(M).catch(e=>console.error(e));
}
async function read_(M,i){const L=S.L,q=S.qs[i],[c,p,o]=M.slice(i*3,i*3+3).map(m=>m.d),fair=await L.check(c.h,o.s,[i,o.k]),host=fair?num_(q,o.k):NONE,guest=num_(q,p.k);return L.role?[guest,host]:[host,guest]}
async function open_(M){const s=S,i=s.i;if(s.busy)return;s.busy=true;try{const r=await read_(M,i);if(S!==s||!live()||s.i!==i||s.stage!="wait")return;s.picks[i]=r;show()}finally{s.busy=false}}
async function startNet_(L){
 setup({kind:"net",L,n:L.names[1],theirs:-1,qs:Rare.deal(L.seed.slice(0,6),L.g-1)});const s=S;A=[mk(CH[L.faces[0]],myLook()),mk(CH[L.faces[1]],peerLook())];top_(0);
 /* after a reload, carry on from the first question that isn't finished */
 const M=L.moves,done=min(LONG,floor(M.length/3));for(let i=0;i<done;i++)s.picks[i]=await read_(M,i);if(S!==s||!live())return;s.i=done;
 const x=L.secret;if(x&&x.q===done&&x.h&&done<LONG){s.stage="wait";s.mine=x.k;top_(done);waiting_();return sync()}
 const at=x&&x.q===done&&x.at||now();if(done<LONG)L.secret={q:done,at};ask(at);
}
function start(r){
 if(r.seed=="today")return startDay();
 setup({kind:"solo",qs:Rare.deal(r.seed)});A=[mk(CH[ME.f],myLook())];ask();
}

/* --- the picture: the lost property room, with a case that opens on what you found --- */
const room=layer(g=>{
 fill(g,lg(g,0,-H,0,40,"#0e3c49","#14596a"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+400));
 const R=seeded("room"),B=["#b5533c","#d08a3e","#3f7d6e","#7a5a9e","#a8743f","#c2577a","#4b6fa8"];
 for(let y=-96,row=0;y>-H+40;y-=96,row++){
  let x=-HW-10;while(x<HW+10){const c=R.pick(B),k=R.int(4),W=R.int(40,66),h_=R.int(32,56);
   if(k<2){fill(g,c,g=>rr(g,x,y-h_,W,h_,7));fill(g,"#0003",g=>g.rect(x,y-h_*.55,W,3));line(g,c,4,g=>g.arc(x+W/2,y-h_,8,PI,0));for(const q of[.22,.78])fill(g,"#f2d9a0aa",g=>g.rect(x+W*q-3,y-h_,6,h_))}
   else if(k==2){fill(g,c,g=>{g.moveTo(x+4,y);g.lineTo(x+10,y-h_*.5);g.quadraticCurveTo(x+W/2,y-h_*1.250,x+W-10,y-h_*.5);g.lineTo(x+W-4,y)});fill(g,"#0003",g=>g.rect(x+7,y-14,W-14,6))}
   else{line(g,c,7,g=>{g.moveTo(x+16,y-4);g.lineTo(x+30,y-66)});line(g,"#e8c98a",4,g=>g.arc(x+36,y-66,6,PI,.4));dot(g,"#e8c98a",x+W-10,y-12,12);dot(g,"#0e3c49",x+W-10,y-12,7)}
   x+=W+R.int(8,20)}
  fill(g,"#5d3a26",g=>g.rect(-HW-20,y,HW*2+40,10));fill(g,"#0003",g=>g.rect(-HW-20,y+10,HW*2+40,9));
 }
 fill(g,"#08222bb0",g=>g.rect(-HW-20,-H-20,HW*2+40,H+400));
});
function lamp(g){const x=calm?0:sin(t*.8)*8;line(g,"#04151b",4,g=>{g.moveTo(0,-H-20);g.lineTo(x,-H+58)});g.save();g.globalCompositeOperation="lighter";glow(g,"rgba(255,206,120,.4)",x,-H+92,min(H*.8,320));g.restore();fill(g,"#d9a441",g=>{g.moveTo(x-34,-H+84);g.quadraticCurveTo(x-26,-H+54,x,-H+54);g.quadraticCurveTo(x+26,-H+54,x+34,-H+84)});dot(g,"#fff3cf",x,-H+86,11,7)}
function gem(g,r,x,y,z){const c=COL[r];if(r==0){dot(g,"#7f8c95",x,y,z*.8,z*.58);dot(g,c,x-2,y-3,z*.68,z*.44);return}
 fill(g,c,g=>{g.moveTo(x-z,y-z*.25);g.lineTo(x-z*.55,y-z*.8);g.lineTo(x+z*.55,y-z*.8);g.lineTo(x+z,y-z*.25);g.lineTo(x,y+z)});fill(g,"#ffffff66",g=>{g.moveTo(x-z,y-z*.25);g.lineTo(x-z*.55,y-z*.8);g.lineTo(x-z*.2,y-z*.25);g.moveTo(x-z*.2,y-z*.25);g.lineTo(x+z*.3,y-z*.25);g.lineTo(x,y+z)});line(g,"#ffffff88",2,g=>{g.moveTo(x-z,y-z*.25);g.lineTo(x+z,y-z*.25)})}
/* a case on the counter. o: how far open 0-1, r: what is inside, -1 for nothing */
function box(g,x,y,s,o,r){
 g.save();g.translate(x,y);g.scale(s,s);const lid=34*o;fill(g,"#6d3522",g=>rr(g,-50,-46-lid,100,20+lid*.5,8));fill(g,"#2a1410",g=>g.rect(-46,-38-lid*.35,92,14+lid*.35));
 if(o>.1&&r>=0){const c=COL[r],Y=-44-58*o;if(r){g.save();g.globalAlpha=o*(r/3);g.globalCompositeOperation="lighter";glow(g,`rgba(${parseInt(c.slice(1,3),16)},${parseInt(c.slice(3,5),16)},${parseInt(c.slice(5),16)},.75)`,0,Y,40+r*26);g.restore()}gem(g,r,0,Y+(calm?0:sin(t*3)*3),(14+r*4)*o)}
 fill(g,"#a4552f",g=>rr(g,-50,-34,100,38,8));fill(g,"#c9753f",g=>rr(g,-50,-34,100,9,5));for(const q of[-30,24])fill(g,"#e8c98a",g=>g.rect(q,-34,7,38));fill(g,"#e8c98a",g=>rr(g,-9,-30,18,12,3));g.restore();
}
function counter(g){fill(g,"#7b4528",g=>g.rect(-HW-20,-30,HW*2+40,2000));fill(g,"#a9683c",g=>g.rect(-HW-20,-34,HW*2+40,12));fill(g,"#0002",g=>g.rect(-HW-20,-22,HW*2+40,5))}
let boomed=null;
function frame_(g,dt){
 if(!S||!A)return;if(bar){const k=cl((S.till-now())/(secs()*1000));bar.style.transform=`scaleX(${k})`}
 room(g);lamp(g);const two=A.length>1,x=two?min(HW*.5,190):min(HW*.4,150),sc=min(.95,H/360),shown=S.stage=="show"&&S.tiers,o=shown?calm?1:cl((t-S.at)*3.5):0;
 A.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,-26,sc)});counter(g);
 A.forEach((a,k)=>{const X=two?(k?x-min(74,x*.62):-x+min(74,x*.62)):x*.75,s=two?min(.62,HW/300):min(1.15,H/330),r=shown?S.tiers[k]:-1;box(g,X,-24,s,o,r);
  const ready=two&&(S.stage=="wait"&&!k||k&&S.theirs===S.i&&(S.stage=="ask"||S.stage=="wait"));if(ready)word(g,"READY",k?x:-x,-50,20,"#fff",{line:"#0b2530"});
  if(shown&&S.pts)word(g,"+"+S.pts[k],X,two?-24-140*s:-H*.72,two?26:42,S.pts[k]?COL[max(0,r)]:"#fff",{line:"#0b2530",sx:calm?1:1+.5*exp(-(t-S.at)*6)});
  if(shown&&!k&&boomed!==S.pts){boomed=S.pts;if(r>1)burst({x:X,y:-110*s,n:r>2?34:16,shape:r>2?"star":"dot",c:[COL[r],"#fff"]})}});bits(g,dt);
}
let pa=null;
carriage({id:"rare",ready:[LONG+" questions",SECS,OLD],no:7,name:"Rare Find",genre:"Quiz of rare answers",line:"Give a correct answer that few people would think of. The rarer it is, the more points you get.",
 theme:{paper:"#fdf0d3",paper2:"#fffaf0",ink:"#0f2c38",hot:"#bf4322",cool:"#0f6a78",good:"#8ff0cb"},
 poster(g,dt){pa=pa||actor(CH[8],{mood:"glad"});pa.step(dt);room(g);lamp(g);pa.draw(g,-min(HW*.4,150),-26,min(.95,H/360));counter(g);box(g,min(HW*.36,130),-24,min(1.15,H/330),1,3)},
 left:()=>S&&S.stage=="ask"?(S.till-now())/1000:null,
 frame:frame_,start,end(){clearInterval(watch);S=null;bar=null},
 intro(r){const D=r.seed=="today"&&dayOf();return!D||!D.done&&!D.at&&!D.ans.length},
 versus:{dare:"We get the same questions. The rarest correct answer wins. Play me at Rare Find:",rounds:false,clean:clean_,start(L){startNet_(L).catch(e=>console.error(e))},sync,signal(d){if(S&&d&&Number.isInteger(d.q))S.theirs=d.q}}
});
Rare.peek=()=>S;
})()}
/* its own menu, under More games */
function rarePage(){
 home();fromMenu=true;$("line").classList.remove("on");swap(8);const c=carOf("rare"),D=Rare.dayDone();$("game").dataset.car="rare";
 view(["h2","","Rare Find"],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Today's five",Rare.dayLine()],"go full gold"+(D?"":" today_"),Rare.daily],[["Play a friend","1v1, send one link"],"go half hot",ONLINE?()=>{audio();invite("rare")}:SITE],[["Practice","5 random questions"],"go half",()=>{audio();brief("rare",()=>enterCar(c),rarePage)}],["Back","full",()=>home(true)]],12);
}
