/* ---------- Face the Music: the flow ----------
 One timeline for everything: pos() is how many seconds the song has been running, read from the audio clock when it runs and from the game clock t
 when it doesn't. The band is made to follow it (align), notes are judged against it on pointerdown.
 Parts: clock, ticket (sign, lane, pads), an act, the show, the tap-along, online. S is the state the picture reads (see data.js and art.js) */
{(()=>{
const X=Cabaret.rules,{ACTS,LIGHTS,FACES,WILD}=Cabaret,sfx=(k,...a)=>{if(level)Cabaret.sfx[k]?.(...a)},ID="#game[data-car=\"cabaret\"] ";
const SING=["cabaret_laugh","cabaret_cry","cabaret_love","cabaret_rage","cabaret_sneeze"];
let S=null,G=null,TL=null,PAD=null,LANE=null,SIGN=null,BAR=null,O=null,CAL=null;

/* ================= the clock ================= */
let Z=0,src="t",P0=0,held=false;
const heard=()=>!!(A&&A.state=="running"&&level);
/* seconds since bar 0 */
function pos(){
 if(held)return P0;const on=A&&A.state=="running",k=on?"a":"t";
 if(k!==src){src=k;Z=(on?Cabaret.now():t)-P0;if(on)align()}
 return P0=(on?Cabaret.now():t)-Z;
}
/* starts the timeline so that position 0 comes in `secs` seconds */
function zero(secs){src=A&&A.state=="running"?"a":"t";Z=(src=="a"?Cabaret.now():t)+secs;P0=-secs;align()}
/* tells the engine's band which bar comes next and when */
function align(){if(!TL||!TL.band||!A||!mus)return;let i=0;while(TL.start(i)<P0+.04)i++;musBar=i;musAt=Z+TL.start(i)}
/* the band slipped (a slow phone, a sleeping tab): pull it back */
function follow(){if(src!="a"||!TL||!TL.band||!mus||mus.cab!==TL.cab)return;const w=Z+TL.start(musBar);if(abs(w-musAt)>.002){if(w>A.currentTime)musAt=w;else align()}}
const audioAt=p=>src=="a"?p+Z:0;
const book_=()=>{const b=store("nst-cabaret");return b&&typeof b=="object"&&!Array.isArray(b)?b:{}};
/* how late a tap arrives on this phone: measured in the tap-along, otherwise what the browser admits */
const lagOf=()=>{const b=book_(),k=heard()?b.ear:b.eye;return Number.isFinite(k)?cl(k,-.12,.35):heard()?Cabaret.lag():0};
let LAG=0;
const tapPos=e=>{const p=pos();return(src=="a"&&e?.timeStamp&&!held?Cabaret.at(e)-Z:p)-LAG};

/* spb: seconds per beat. from bar `fast` everything is a tenth quicker */
function timeline(act,o={}){
 const s=Cabaret.songs[act],spb=60/s.bpm,K=o.fast??1e9,keys=[];
 const T_={act,s,off:s.off,cab:s.key,band:true,spb:i=>i>=K?spb/1.100:spb,len:i=>4*T_.spb(i),start:i=>i<=K?i*4*spb:K*4*spb+(i-K)*4*spb/1.100,
  beat(p){const k=K*4*spb;return p<k?p/spb:K*4+(p-k)/(spb/1.100)},at:(bar,b)=>T_.start(bar)+X.swung(b,s.off)*T_.spb(bar),
  map:o.map,kind:o.kind,key:i=>i<0?0:keys[i]??(keys[i]=o.key?o.key(i):0)};
 return T_;
}
const playBand=T_=>{TL=T_;Cabaret.energy(0);Cabaret.perform(T_.act,{map:T_.map,kind:T_.kind,len:T_.len,key:T_.key})};
/* which written bar to play for each bar of our plan: a one-bar round borrows a one-bar round of the song, and so on */
function mapOf(song,plan){
 const cut=p=>{const r=[];let i=0;while(i<p.length){const k=p[i];let n=0,m=0;while(p[i+n]===k)n++;if(k=="C")while(p[i+n+m]=="A"&&m<n)m++;r.push({k:k+n,i,n:n+m});i+=n+m}return r},own=cut(song.plan),used={},M=[];
 for(const q of cut(plan)){const L=own.filter(x=>x.k===q.k),u=used[q.k]=(used[q.k]??-1)+1,z=L.length?L[u%L.length]:own.find(x=>x.n>=q.n);for(let j=0;j<q.n;j++)M.push(z.i+j)}
 return M;
}

/* ================= the ticket ================= */
css(`${ID}#panel{gap:9px;padding:18px 14px calc(12px + env(safe-area-inset-bottom,0px))}
${ID}#body:has(.sign){display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}${ID}#panel:has(.sign) #acts:empty{display:none}
${ID}.sign{flex:none;display:flex;align-items:center;gap:9px;height:38px;padding:0 12px 0 5px;border-radius:19px;background:var(--bg);color:var(--fg);box-shadow:0 0 0 2px #2b1157;overflow:hidden;white-space:nowrap}
${ID}.sign canvas{flex:none;width:28px;height:28px}${ID}.sign b{font:400 20px/1 "Bowlby One",Impact,sans-serif}${ID}.sign span{flex:1;font-size:16px;overflow:hidden;text-overflow:ellipsis}${ID}.sign em{flex:none;font:700 15px/1 Barlow,sans-serif;opacity:.95}
${ID}.sign.pop{animation:cabpop .28s cubic-bezier(.3,1.8,.5,1)}@keyframes cabpop{from{transform:scale(1.07) rotate(-1deg)}}
${ID}.lane{flex:none;display:block;width:100%;height:72px;border-radius:14px}
${ID}.pads{flex:1;min-height:92px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;touch-action:none;user-select:none;-webkit-user-select:none}
${ID}.pads button{padding:0;border-radius:18px;overflow:hidden;position:relative;touch-action:none;box-shadow:0 0 0 2px #2b1157;min-height:92px}${ID}.pads canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
${ID}.pads button.dn{transform:translateY(3px) scale(.97)}${ID}.pads i{position:absolute;right:7px;top:5px;font:700 13px/1 Barlow,sans-serif;color:#fff;opacity:.75;font-style:normal;display:none}@media(hover:hover){${ID}.pads i{display:block}}
${ID}.clapo{position:relative;width:104px;height:26px;border-radius:13px;background:#0d0620;overflow:hidden;box-shadow:inset 0 0 0 2px #ffffff40}${ID}.clapo i{position:absolute;inset:0;transform-origin:left;background:linear-gradient(90deg,#ff5a3c,#ffc52e 45%,#7ff0b8);transform:scaleX(.5)}${ID}.clapo::after{content:"";position:absolute;left:46%;top:0;bottom:0;width:2px;background:#fff9}
${ID}.clapo.low{animation:cablow .4s infinite alternate}@keyframes cablow{to{box-shadow:inset 0 0 0 3px #ff5a3c}}
${ID}.pts{font:400 21px/1 "Bowlby One",Impact,sans-serif;color:#fff;min-width:66px;text-align:right}${ID}.mul{font:400 17px/26px "Bowlby One",Impact,sans-serif;color:#2b0f3a;background:#ffc52e;border-radius:9px;padding:0 7px;min-width:34px;text-align:center}
${ID}.vs{font:700 15px/1.1 Barlow,sans-serif;text-align:center;max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}${ID}.vs b{display:block;font:400 21px/1.1 "Bowlby One",Impact,sans-serif;color:#fff}
${ID}.lights{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}${ID}.lights button{min-height:52px;border-radius:14px;padding:5px 10px;background:var(--bg);color:var(--fg);box-shadow:0 0 0 2px #2b1157;display:grid;grid-template-columns:30px 1fr;align-items:center;gap:8px;text-align:left}${ID}.lights canvas{width:30px;height:30px}${ID}.lights small{display:block;font:600 15px/1.1 Barlow,sans-serif}${ID}.lights button:disabled{opacity:.32}
${ID}#body .look{display:block}${ID}.vs+.vs{margin-left:14px}
${ID}.stars5{display:flex;gap:6px;margin-top:8px}${ID}.stars5 canvas{width:34px;height:34px}
${ID}.rules{display:grid;grid-template-columns:30px 1fr;gap:5px 10px;align-items:center;margin-top:8px;font-size:16px;line-height:1.2}${ID}.rules canvas{width:28px;height:28px}
${ID}#acts .go{background:var(--tomato)}
@media(max-height:680px){${ID}.lane{height:62px}${ID}.sign{height:34px}${ID}#panel{padding-top:15px}${ID}#body:has(.sign){gap:7px}}`);

/* the signs of the lights are shapes as well as colours: circle, crossed arrows, arrow to the left, ear, all of them */
function lightMark(c,k){
 const g=c.getContext("2d"),q=c.width/40;g.setTransform(q,0,0,q,c.width/2,c.height/2);g.clearRect(-20,-20,40,40);markOf(g,k);
}
function markOf(g,k){
 const bg={white:"#fff6e0",red:"#c8102e",gold:"#ffc52e",black:"#12091c",all:"#5a2bd6"}[k]||"#fff",ln=k=="white"||k=="gold"?"#2b0f3a":"#fff";dot(g,ln,0,0,19);dot(g,bg,0,0,16.500);
 if(k=="white")line(g,ln,4,g=>{g.moveTo(-7,-4);g.lineTo(7,-4);g.moveTo(-7,5);g.lineTo(7,5)});
 if(k=="red")line(g,ln,3.600,g=>{g.moveTo(-9,-7);g.lineTo(8,7);g.moveTo(8,0);g.lineTo(8,7);g.lineTo(1,7);g.moveTo(-9,7);g.lineTo(8,-7);g.moveTo(1,-7);g.lineTo(8,-7);g.lineTo(8,0)});
 if(k=="gold")line(g,ln,4.500,g=>{g.moveTo(10,0);g.lineTo(-9,0);g.moveTo(-2,-8);g.lineTo(-10,0);g.lineTo(-2,8)});
 if(k=="black")line(g,ln,3.400,g=>{g.moveTo(-6,0);g.bezierCurveTo(-8,-13,9,-13,8,-2);g.bezierCurveTo(8,4,2,4,1,9);g.bezierCurveTo(-1,13,-6,11,-6,8);g.moveTo(-2,-1);g.bezierCurveTo(-1,-7,5,-5,3,0)});
 if(k=="all")for(let i=0;i<4;i++)fill(g,["#fff6e0","#ff5a3c","#ffc52e","#12091c"][i],g=>{g.moveTo(0,0);g.arc(0,0,13,i*PI/2+.1,(i+1)*PI/2-.1)});
}
Cabaret.lightMark=markOf;
const cv_=(w,h=w)=>{const c=document.createElement("canvas");c.width=w;c.height=h;c.setAttribute("aria-hidden","true");return c};
const starPic=on=>{const c=cv_(68),g=c.getContext("2d");g.scale(1,1);g.translate(34,36);const p=(q)=>g=>{for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,r=(j%2?.46:1)*q;g[j?"lineTo":"moveTo"](cos(a)*r,sin(a)*r)}g.closePath()};fill(g,on?"#a35a00":"#b79bd8",p(32));fill(g,on?"#ffc52e":"#efdcff",p(25));if(on)fill(g,"#fff3b0",g=>g.ellipse(-6,-6,5,3,-.6,0,T));return c};

/* sign, lane and pads. Stays on screen while music plays */
function desk(){
 if(PAD&&PAD.box.isConnected)return;const B=$("body");B.innerHTML="";$("acts").innerHTML="";typing=null;
 const ic=cv_(56),h=el("b"),s=el("span"),w=el("em"),d=el("div","sign","",ic,h,s,w);SIGN={d,ic,h,s,w,k:""};
 const lc=el("canvas","lane");lc.setAttribute("aria-hidden","true");LANE={c:lc,W:0};
 const box=el("div","pads");box.setAttribute("role","group");box.setAttribute("aria-label","Faces");
 PAD={box,b:[],c:[],dn:[0,0,0,0],lit:[0,0,0,0],dim:false,key:""};
 for(let i=0;i<4;i++){const c=el("canvas"),b=el("button","","",c,el("i","",FACES[i].key));b.setAttribute("aria-label",FACES[i].name);b.type="button";
  b.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();audio();press(i,e)});b.addEventListener("click",e=>{if(e.detail===0)press(i,null)});b.addEventListener("contextmenu",e=>e.preventDefault());box.append(b);PAD.b.push(b);PAD.c.push(c)}
 B.append(d,lc,box);fit();sizeDesk();
}
function sizeDesk(){if(!PAD)return;const q=min(2,self.devicePixelRatio||1),r=LANE.c.getBoundingClientRect();LANE.c.width=max(1,round(r.width*q));LANE.c.height=max(1,round(r.height*q));LANE.q=q;LANE.W=r.width;LANE.H=r.height;PAD.c.forEach(c=>{const z=c.parentNode.getBoundingClientRect();c.width=max(1,round(z.width*q));c.height=max(1,round(z.height*q))});PAD.w=innerWidth+"x"+innerHeight+"x"+ph;PAD.key="";for(let i=0;i<4;i++)drawPad(i)}
const drawPad=i=>{Cabaret.pad(PAD.c[i],i,!!PAD.dn[i],{label:true,lit:PAD.lit[i],dim:PAD.dim&&!PAD.dn[i]});PAD.b[i].classList.toggle("dn",!!PAD.dn[i])};
function press(i,e){
 if(!PAD||!car||car.id!="cabaret")return;PAD.dn[i]=t+.13;drawPad(i);const p=tapPos(e);
 if(CAL)return calTap(p);if(O&&O.tap)return O.tap(p,i);if(G)return actTap(p,i);
}
/* o: {k:light, head, sub, who} */
function sign(k,head,sub,who=""){
 if(!SIGN)return;const L=LIGHTS[k]||LIGHTS.white,id=k+head+sub;SIGN.w.textContent=who;if(SIGN.k===id)return;SIGN.k=id;SIGN.d.style.setProperty("--bg",L.c);SIGN.d.style.setProperty("--fg",L.ink);lightMark(SIGN.ic,k);SIGN.h.textContent=head??L.head;SIGN.s.textContent=sub??L.sub;SIGN.d.classList.remove("pop");void SIGN.d.offsetWidth;SIGN.d.classList.add("pop");
 $("live").textContent=(head??L.head)+". "+(sub??L.sub);
}

/* ---- the lane: the phrase as a row of faces, and a needle that runs over it ----
 V: {L beats, off, notes:[{b,f,show:0|1|2 (hidden, face, question mark),hit,got,want}], needle: beat or null, back:[a,z] or null, light, lights, words} */
let V=null;
function drawLane(){
 const c=LANE.c,g=c.getContext("2d"),W=LANE.W,H_=LANE.H;if(!W)return;g.setTransform(LANE.q,0,0,LANE.q,0,0);g.globalAlpha=1;y0=H_/2,k=V?V.light:"white",dark=k=="black";
 box(g,"#0f0724",0,0,W,H_);const L=V?V.L:4,m=min(30,W/L*.55),x=b=>m+b/L*(W-m-10),P=max(0,S.pulse||0);
 if(V){const col={white:"#fff6e01c",red:"#ff2a4a40",gold:"#ffc52e30",black:"#0000",all:"#fff0"}[k];if(k=="all")for(let j=0;j<L/2;j++){box(g,j%2?"#ff2a4a45":"#fff6e026",x(j*2)-W/L*.5,0,W/L*2,H_)}else box(g,col,0,0,W,H_)}
 for(let b=0;b<L;b++){const X=x(b);box(g,b%4?"#ffffff24":"#ffffff50",X-1,b%4?14:6,2,H_-(b%4?28:12))}
 box(g,"#ffffff2a",0,y0-1.500,W,3);
 if(!V)return;const sw=b=>X.swung(b,V.off),r=min(H_*.27,W/L*.42*(V.tight?.95:1.250)),near=V.notes.map((n,i)=>L>4&&V.tight&&[V.notes[i-1],V.notes[i+1]].some(q=>q&&abs(q.b-n.b)<1));
 V.notes.forEach((n,i)=>{const X_=x(sw(n.b)),y=y0+(near[i]?(i%2?1:-1)*H_*.17:0);if(!n.show){if(n.ghost)dot(g,"#ffffff5c",X_,y,5.500);return}
  const age=t-(n.at_||0),pop=calm?1:age<.22?1+.55*(1-age/.22):1,R=r*pop;
  if(n.hit){const co={perfect:"#7ff0b8",good:"#8fdcff",late:"#ffc52e",miss:"#ff5a3c"}[n.hit];dot(g,co,X_,y,R+5);dot(g,"#0f0724",X_,y,R+1.500)}
  if(V.words&&n.f<4&&n.show==1&&!n.hit)word(g,FACES[n.f].say,X_,y+6,min(17,r*.95),FACES[n.f].c,{w:4});
  else if(n.show==2&&!n.hit){dot(g,"#3a2468",X_,y,R*.94);line(g,"#b79bff",2.500,g=>g.arc(X_,y,R*.94,0,T));word(g,"?",X_,y+R*.42,R*1.200,"#fff",{w:0})}
  else if(n.f==4){dot(g,FACES[4].d,X_,y,R);dot(g,FACES[4].c,X_,y,R*.84);word(g,"CHOO",X_,y+5,R*.62,"#fff",{w:4})}
  else if(n.f==5&&n.got==null){dot(g,"#fff",X_,y,R*.9);dot(g,"#6b4a86",X_,y,R*.72);word(g,"?",X_,y+R*.38,R*1.100,"#ffc52e",{w:0})}
  else Cabaret.art.token(g,n.hit&&n.got!=null&&n.got<4?n.got:min(3,n.f),X_,y,R*.92,0,n.on&&t-n.on<.18?1:0);
  if(n.hit=="miss")line(g,"#ff5a3c",5,g=>{g.moveTo(X_-R*.7,y-R*.7);g.lineTo(X_+R*.7,y+R*.7);g.moveTo(X_+R*.7,y-R*.7);g.lineTo(X_-R*.7,y+R*.7)});
  if(n.want!=null&&!n.hit&&n.want<4){const Y=H_-12;dot(g,"#0f0724",X_,Y,12);Cabaret.art.token(g,n.want,X_,Y,10)}
 });
 if(V.needle!=null){let b=V.needle;if(V.back){const raw=ungroove(b,V.off);b=sw(V.back[0]+V.back[1]-raw)}const X_=x(cl(b,-1,L));fill(g,V.mine?"#7ff0b8":"#ff7fb2",g=>rr(g,X_-2.500,3,5,H_-6,2.500));fill(g,V.mine?"#7ff0b8":"#ff7fb2",g=>{const d=V.back?-1:1;g.moveTo(X_-7,2);g.lineTo(X_+7,2);g.lineTo(X_,11+P*3)})}
}
const ungroove=(b,s)=>{const i=floor(b),f=b-i;return i+(f<s?f/s*.5:.5+(f-s)/(1-s)*.5)};

/* the top bar */
function meters(){const i=el("i"),m=el("div","clapo","",i),p=el("div","pts","0"),u_=el("div","mul","x1");m.setAttribute("role","img");m.setAttribute("aria-label","Applause");topbar(m,u_,p);BAR={m,i,p,u:u_,v:0,k:""}}
function drawMeters(dt){if(!BAR||!G||!G.H)return;const H_=G.H;BAR.v+=(H_.score-BAR.v)*(1-exp(-dt*12));const a=round(H_.applause),s=round(H_.score-BAR.v<1?H_.score:BAR.v),x=X.times(H_.combo),k=a+"|"+s+"|"+x;if(k===BAR.k)return;BAR.k=k;BAR.i.style.transform=`scaleX(${a/100})`;BAR.m.classList.toggle("low",a<20);BAR.p.textContent=s.toLocaleString();BAR.u.textContent="x"+x}

/* ================= state for the picture ================= */
const mk=(ch,o)=>(Cabaret.star||actor)(ch,o);
function state(stage){
 S=Cabaret.S={stage,act:0,phase:"title",light:"white",lead:-1,beat:0,bar:0,notes:[],applause:50,combo:0,crowd:.3,band:0,pulse:0,spb:.5,key:0,wild:"",hit:null,hook:null,heckle:null,confetti:0,dark:0,lights:null,solo:false,captions:false,
  me:{actor:mk(CH[ME.f]||CH[0])},rival:{key:ACTS[0].key,actor:mk(Cabaret.cast?.[ACTS[0].key]||CH[ACTS[0].ch])}};
}
function star(act){const a=ACTS[act],c=Cabaret.cast?.[a.key]||CH[a.ch];S.act=act;if(S.rival.key!==a.key||S.rival.actor.ch!==c){S.rival={key:a.key,actor:mk(c),in:t}}Cabaret.singers?.(S.me.actor.ch,S.rival.actor.ch)}
const face=(who,f,secs)=>{const a=who?S.rival.actor:S.me.actor;a.emote(EMO[SING[f]]?SING[f]:FACES[min(f,3)].emo,secs)};
const doEmo=(a,k,secs,alt)=>{if(EMO["cabaret_"+k])a.emote("cabaret_"+k,secs);else if(alt)a.emote(alt,secs)};
const mood=(a,k,alt)=>{a.mood=MOODS["cabaret_"+k]?"cabaret_"+k:alt||"wait"};
function sing(who,f,bar,b,secs,at,o){const m=TL.map(max(0,bar+floor(b/4)))??0,n=Cabaret.sung(TL.act,m,((b%4)+4)%4)[f>3?0:f]+TL.key(max(0,bar));if(heard()&&Cabaret.voice)Cabaret.voice(f>4?0:f,who,at||(A?A.currentTime:0),secs,n,o)}
const gapOf=(N,i,off)=>i+1<N.length?X.swung(N[i+1].b,off)-X.swung(N[i].b,off):1.200;

/* ================= an act ================= */
function actStart(act){
 const P=G.show[act],s=Cabaret.songs[act],M=mapOf(s,ACTS[act].plan),k=P.rounds.find(r=>r.wild=="fast"),last=P.rounds[P.rounds.length-1];
 run.safe=false;star(act);desk();LAG=lagOf();
 G.key=0;G.act=act;G.P=P;G.ri=-1;G.r=null;G.T=null;G.ci=0;G.bar=-9;G.live=true;G.H.combo=0;G.a0={sum:G.H.sum,n:G.H.n,miss:G.H.count.miss,stray:G.H.count.stray};G.quip=0;G.void=false;
 playBand(timeline(act,{fast:k?k.bar:undefined,map:i=>M[i]??-1,kind:i=>ACTS[act].plan[i]||"-",key:i=>{if(i>=last.bar&&!G.key){G.key=G.H.applause>=86?(act==4?2:1):-1}return i>=last.bar&&G.key>0?G.key:0}}));
 zero(.9);V=null;Object.assign(S,{phase:"count",light:"white",lead:1,applause:G.H.applause,notes:[],wild:"",confetti:0,hook:null,cardAt:t,dark:0});
 mood(S.rival.actor,"showoff");mood(S.me.actor,"listen");Cabaret.murmur?.(.15);sfx("applause",.6);sign("white",ACTS[act].name,Cabaret.songs[act].title,`Act ${act+1}`);
}
/* a new bar of the song */
function onBar(i){
 const P=G.P,b=P.bars[i];if(!b)return;const r=P.rounds[b.round];S.bar=i;
 if(b.phase=="call"&&G.ri!==b.round)roundStart(b.round);
 if(b.phase=="intro"||b.phase=="count"){S.phase="count";S.lead=1}
 if(b.phase=="break"&&S.phase!="break"){S.phase="break";S.lead=1;V=null;setLight("white");mood(S.rival.actor,"showoff");mood(S.me.actor,"cheer");const good=G.H.count.miss-G.a0.miss<=2,L=ACTS[G.act][good?"yes":"no"];sign("white",ACTS[G.act].name.split(" ").pop(),L[floor(random()*L.length)]);sfx(good?"cheer":"boo");PAD.dim=false;PAD.key=""}
 if(b.phase=="out"&&S.phase!="out"){S.phase="out";S.lead=-1;V=null;setLight("white");const L=ACTS[G.act],good=S.applause>=68;sign("white",good?"Big finish":"And that's that",L[good?"yes":"no"][floor(random()*4)]);S.rival.actor.mood="wait";doEmo(S.me.actor,"cheer",3,"laugh");doEmo(S.rival.actor,"cheer",3,"laugh");sfx(good?"cheer":"applause")}
 void r;
}
function setLight(k,loud){if(S.light===k)return;S.light=k;S.lightAt=t;if(loud!==false)sfx("light",k);S.lights=null}
function roundStart(i){
 const r=G.P.rounds[i];G.ri=i;G.r=r;G.T=null;G.ci=0;G.turned=false;G.void=false;G.judged=0;G.bad=0;S.phase="call";S.lead=1;S.wild=r.wild;S.solo=r.wild=="solo";S.heckle=null;
 setLight(r.from);if(r.light=="all")S.lights=r.lights;V={L:r.L,off:TL.off,light:r.from,notes:r.notes.map(n=>({...n,show:0,hit:null})),needle:0,mine:false,back:null,tight:r.notes.some((n,j)=>j&&n.b-r.notes[j-1].b<1)};S.notes=V.notes;
 mood(S.rival.actor,"showoff");mood(S.me.actor,"listen");tell(r,"Listen");
 if(r.wild=="steal"){doEmo(S.rival.actor,"steal",1.400,"smug");sfx("steal")}if(r.wild=="fast")S.shout={at:t,text:"Faster"};if(r.wild=="solo")S.shout={at:t,text:"Take it"};
 if(TL.key(r.bar)){S.confetti=t;S.key=TL.key(r.bar);sfx("confetti");S.shout={at:t,text:"Key change"}}else S.key=0;
}
const subOf=k=>k=="black"&&!heard()?"Read the sounds":LIGHTS[k].sub;
const tell=(r,who)=>{const w=r.wild&&WILD[r.wild],k=S.light;sign(k,w?w.head:LIGHTS[k].head,w?(r.wild=="sneeze"||r.wild=="solo"||k=="white"?w.sub:subOf(k)):subOf(k),who)};
/* the answer begins: the faces I owe, in seconds */
function answerOpen(r){
 G.T=r.want.map((n,j)=>({...n,at:TL.at(r.ans,n.b),hit:null,j}));S.phase="answer";S.lead=0;mood(S.rival.actor,"listen");mood(S.me.actor,"showoff");
 V.mine=true;V.light=S.light;if(r.light=="gold"){const N=r.notes;V.back=[N[0].b,N[N.length-1].b]}
 V.words=r.light=="black"&&!heard();V.notes.forEach((n,j)=>{n.show=r.light=="black"&&!V.words?0:r.mask[j]?2:1;n.ghost=true;if(r.guide){const w=G.T.find(q=>q.src===j);n.want=w.f}});
 tell(r,"You");if(r.wild=="heckler"){const k=G.P.heckle;S.heckle={at:t,text:Cabaret.HECKLE[k][0],face:k};sfx("heckle")}
}
function booked(q,hit,p,err){
 const H_=G.H,soft=G.r&&G.r.guide,b0=X.band(H_.combo),pts=X.book(H_,hit,soft);S.hit={at:t,hit,face:q?q.f:0,err,pts};S.applause=H_.applause;S.combo=H_.combo;const b1=X.band(H_.combo);
 if(b1!==b0||S.band!==b1){S.band=b1;Cabaret.energy(b1/4);if(b1>b0)sfx("combo",b1)}
 if(q){const n=V&&V.notes[q.src];if(n){n.show=1;n.hit=hit;n.got=q.got??null;n.at_=t;n.want=null}G.judged++;if(hit=="miss")G.bad++;
  if(G.judged===G.T.length)roundDone()}
 if(hit=="miss"||hit=="stray"){if(hit=="miss"){sfx("miss");jar(4)}else sfx("stray")}
 if(H_.applause<=0&&G.live)hooked();
}
function roundDone(){const n=G.T.filter(q=>q.hit=="perfect").length;if(!G.bad&&n===G.T.length&&n>2){S.shout={at:t,text:"Flawless"};sfx("ooh");doEmo(S.rival.actor,"panic",1,"shock")}else if(!G.bad)doEmo(S.rival.actor,"cheer",.9,"smug");else if(G.bad>=G.T.length/2){doEmo(S.rival.actor,"bored",1.200,"smug");sfx(G.bad==G.T.length?"boo":"aww")}if(G.r.wild=="heckler"&&!G.bad)S.heckle={at:t,text:"SORRY",face:1};S.dark=S.dark}
function hooked(){
 S.hook={at:t,who:0};sfx("hook");doEmo(S.me.actor,"panic",2,"shock");G.hooks++;if(G.T)for(const q of G.T)if(!q.hit)q.hit="miss";G.void=true;
 if(G.hooks==1){G.H.applause=38;G.H.combo=0;S.applause=38;S.band=0;Cabaret.energy(0);sign("red","The hook",Cabaret.HOOKED[floor(random()*2)])}
 else{G.live=false;G.out=G.act;sfx("boo");sign("red","The hook","That's your show");later(2.400,showEnd)}
}
function actTap(p,i){
 if(!G.live||!G.r&&S.phase!="count")return;const r=G.r,T_=G.T;
 if(T_&&!G.void&&S.phase=="answer"){
  X.passed(T_,p).forEach(j=>booked(T_[j],"miss"));if(!G.live)return;
  const h=X.tap(T_,p,i),q=h.i<0?null:T_[h.i],nb=q?q.b:0,spb=TL.spb(r.ans),f=q&&q.f==4?4:i;
  if(q&&q.f==4){face(0,4,.8);sfx("sneeze",0)}else{face(0,i,.42);sing(0,i,r.ans,q?nb:max(0,(p-TL.start(r.ans))/spb),(q?min(1,gapOf(r.want,h.i,TL.off)):.5)*spb*.86,0,{sour:h.hit=="miss"||h.hit=="late"})}
  void f;if(!q&&T_.every(z=>z.hit))return;/* a flourish after the last note is free */
  if(q)q.got=i;booked(q,h.hit,p,h.err);return;
 }
 if(S.phase=="break"||S.phase=="count"||S.phase=="out"){face(0,i,.4);const b=max(0,TL.beat(p));sing(0,i,floor(b/4),b%4,TL.spb(0)*.6,0,{v:.7});return}
 sfx("pad",i);
}
function actTick(){
 const p=pos();follow();const b=TL.beat(p),i=floor(b/4),spb=TL.spb(max(0,i));S.beat=b;S.spb=spb;S.pulse=b<0?0:1-(b%1);
 if(!G.live){return}
 if(b>=0&&i!==G.bar){G.bar=i;if(i>=G.P.bars.length){G.live=false;return actEnd()}onBar(i)}
 /* four sticks before the first phrase */
 while(G.tick<4&&p>TL.start(1)+G.tick*spb-.12){sfx("tick",audioAt(TL.start(1)+G.tick*spb),G.tick);G.tick++}
 const r=G.r;if(!r||S.phase=="break"||S.phase=="out")return;
 if(S.phase=="call"){
  const o=TL.start(r.bar);V.needle=(p-o)/spb;
  if(r.turn&&!G.turned&&p>=o+r.L/2*spb){G.turned=true;setLight(r.light);V.light=r.light;S.shout={at:t,text:LIGHTS[r.light].head};tell(r,"Listen");doEmo(S.me.actor,"panic",.7,"shock")}
  while(G.ci<r.notes.length&&p>=TL.at(r.bar,r.notes[G.ci].b)-.13){const n=r.notes[G.ci],at=TL.at(r.bar,n.b),d=min(1.100,gapOf(r.notes,G.ci,TL.off))*spb*.9;if(n.f==4)sfx("sneeze",audioAt(at));else if(n.f<4)sing(1,n.f,r.bar,n.b,d,audioAt(at));else sfx("clap",audioAt(at));G.ci++}
  V.notes.forEach((n,j)=>{if(!n.sung&&p>=TL.at(r.bar,n.b)-.02){n.sung=true;n.at_=n.on=t;n.ghost=true;n.show=r.light=="black"&&heard()?0:1;if(r.light=="black"&&!heard())V.words=true;const d=min(.9,gapOf(r.notes,j,TL.off)*spb*.95);if(n.f<5)face(1,n.f,n.f==4?1:max(.3,d));else doEmo(S.rival.actor,"showoff",.5,"smug");S.sang={at:t,face:n.f,by:1}}});
  if(p>=TL.start(r.ans)-.26)answerOpen(r);
 }
 if(S.phase=="answer"&&G.T){V.needle=(p-LAG-TL.start(r.ans))/spb;if(!G.void)X.passed(G.T,p-LAG).forEach(j=>{G.T[j].got=null;if(G.live)booked(G.T[j],"miss")});
  /* in a lesson the next pad glows */
  const nx=r.guide&&G.T.find(q=>!q.hit);for(let k=0;k<4;k++){const v=nx&&nx.f===k&&nx.at-p<.7?.9:0;if(PAD.lit[k]!==v){PAD.lit[k]=v;drawPad(k)}}}
 else if(PAD.lit.some(x=>x)){PAD.lit=[0,0,0,0];for(let k=0;k<4;k++)drawPad(k)}
}
const actAvg=()=>{const n=G.H.n-G.a0.n;return n?(G.H.sum-G.a0.sum)/n:0};
function actEnd(){
 const a=G.act,L=ACTS[a],v=actAvg(),got=v>=46;G.stars.push(got?1:0);G.avgs.push(v);V=null;S.phase=got?"won":"lost";S.lead=1;S.band=0;Cabaret.rest();TL=null;Cabaret.murmur?.(.5);
 doEmo(S.rival.actor,"bow",2,"smug");if(got){S.starAt=t;sfx("star")}
 say(S.rival.actor,got?L.bye[0]:L.no[3],()=>{
  const m=G.H.count.miss-G.a0.miss;$("body").append(el("p","note",`Applause ${round(v)} out of 100. ${m?m+(m==1?" face":" faces")+" missed":"Not one face missed"}.`),stars());
  buttons([[a<4?["Next act",ACTS[a+1].style]:"Take a bow","go wide",a<4?()=>hello(a+1):showEnd]]);fit()});
}
const stars=()=>{const d=el("div","stars5");d.setAttribute("role","img");d.setAttribute("aria-label",G.stars.filter(x=>x).length+" stars of 5");for(let i=0;i<5;i++)d.append(starPic(G.stars[i]));return d};

/* ================= the show ================= */
function title(){
 run.safe=true;G=null;O=null;CAL=null;TL=null;V=null;PAD=null;state("solo");S.phase="title";star(0);S.lead=1;mood(S.rival.actor,"showoff");mood(S.me.actor,"listen");topbar();
 const D=el("div","rules"),row=(k,x)=>{const c=cv_(60);lightMark(c,k);D.append(c,el("span","",x))};row("white","White light: tap the same faces, in time with the music.");row("red","Red light: tap the opposite. Laugh becomes Cry. Love becomes Rage.");
 view(["h2","","Five acts. Five stars. One hook."]);$("body").append(D);const b=book_(),k=Number.isFinite(b.ear)||Number.isFinite(b.eye);
 buttons([[["Tap along",k?"Set, do it again":"Match your phone"],"",calib],[["On stage","About five minutes"],"go",()=>showStart()]],2);fit();
}
function showStart(){
 audio();topbar();G={H:X.newHouse(),show:X.show(run.R,ACTS.map(a=>a.plan),[true,true,true,true,true]),stars:[],avgs:[],hooks:0,out:-1,live:false,tick:0};meters();sfx("curtain");S.curtainAt=t;hello(0);
}
function hello(a){
 const L=ACTS[a];star(a);S.phase="title";S.lead=1;S.light="white";S.hook=null;PAD=null;G.tick=0;mood(S.me.actor,"listen");Cabaret.murmur?.(.35);S.cardAt=t;
 say(S.rival.actor,L.hello[0],()=>buttons([["Skip talking","",()=>actStart(a)],["Go on","go",()=>say(S.rival.actor,L.hello[1],()=>buttons([["Music","go wide",()=>actStart(a)]]))]],2));
}
function showEnd(){
 Cabaret.rest();TL=null;Cabaret.murmur?.(.4);const H_=G.H,out=G.out>=0,avg=X.average(H_),m=X.medal(avg,out),n=G.stars.filter(x=>x).length;S.phase=m?"won":"lost";S.lead=0;V=null;PAD=null;S.hook=null;S.light="white";
 if(m){doEmo(S.me.actor,"bow",2,"laugh");S.me.actor.mood="glad";S.confetti=t;sfx("cheer")}else S.me.actor.mood="hurt";
 const c=H_.count,sh=ACTS.map((_,i)=>i<G.avgs.length?(G.avgs[i]>=90?"🌟":G.avgs[i]>=68?"⭐":G.avgs[i]>=46?"🎵":"🍅"):i===G.out?"🪝":"▫️").join("");
 finale({head:out?"Hooked in act "+(G.out+1):["The house has left","They clapped politely","They want an encore","Standing on their chairs"][m],text:out?ACTS[G.out].lose:`${["The coat check liked it.","Even the ice bucket nodded.","Somebody threw a real rose.","The roof needs repairs."][m]} ${n} of 5 stars, best run ${H_.best}.`,score:H_.score,medal:m,win:m>0,share:sh,
  extra:[stars(),el("p","note",`Perfect ${c.perfect}, good ${c.good}, late ${c.late}, missed ${c.miss}.`)]});
}

/* ================= tap along ================= */
const CSPB=.6;
function calib(){
 audio();S.phase="calib";S.cal=true;S.lead=0;CAL={errs:[],i:0,n:12,done:false};desk();PAD.dim=false;TL={band:true,cab:"quiet",act:0,start:i=>i*4*CSPB,len:()=>4*CSPB};
 musicSwap((C,d)=>({cab:"quiet",lp:C.createBiquadFilter(),len:4*CSPB,bar(){},stop(){}}));zero(.8);V={L:4,off:.5,light:"white",notes:[],needle:0,mine:true};sign("white","Tap along","Any face, on every click");
}
function calTick(){
 const p=pos(),b=p/CSPB;S.beat=b;S.spb=CSPB;S.pulse=b<0?0:1-(b%1);V.needle=b<0?0:b%4;V.notes=[0,1,2,3].map(k=>({b:k,f:k,show:1,hit:null,on:floor(b)%4==k&&b%1<.3?t:0}));
 while(CAL.i<CAL.n&&p>CAL.i*CSPB-.12){sfx("tick",audioAt(CAL.i*CSPB),CAL.i%4);CAL.i++}
 if(b>=0&&floor(b)!==CAL.last){CAL.last=floor(b);if(CAL.last<4)sign("white","Tap along","Listen to four first",String(4-CAL.last));else if(CAL.last<CAL.n)sign("white","Tap along","Any face, on every click",String(CAL.n-CAL.last))}
 if(p>CAL.n*CSPB+.2&&!CAL.done){CAL.done=true;calDone()}
}
function calTap(p){if(CAL.done)return;const raw=p+LAG,k=round(raw/CSPB),e=raw-k*CSPB;sfx("pad",0);if(k>=3&&k<CAL.n)CAL.errs.push(e)}
function calDone(){
 const m=X.median(CAL.errs),dev=X.median(CAL.errs.map(x=>abs(x-m))),ear=heard(),ok=CAL.errs.length>=5&&dev<.055&&m>-.12&&m<.3;CAL=null;TL=null;V=null;PAD=null;S.cal=false;S.phase="title";Cabaret.rest();LAG=0;
 if(ok)store("nst-cabaret",{...book_(),[ear?"ear":"eye"]:round(m*1000)/1000});const ms=round(abs(m)*1000);
 view(["h2","",ok?ms<15?"Dead on":`${ms} ms ${m>0?"late":"early"}`:"That was jazz"],["p","",ok?ms<15?"Nothing to fix. Your phone and your thumb agree.":"Fixed. The band now waits for you, not the other way round.":"Too wobbly to measure. Tap once on every click, all the way.",{style:"margin-top:8px"}]);
 buttons([[ok?"Again":"Back","",ok?calib:title],[ok?"Done":"Try again","go",ok?title:calib]],2);fit();
}

/* ================= against a friend ================= */
/* O: {link, act, M: match so far, shown: moves already played out, busy, tap(p,face)} */
const other=()=>link.names[1];
function netStart(l){
 state("net");G=null;CAL=null;V=null;PAD=null;const act=run.R.int(5);O={act,shown:-1,busy:false,tap:null,step:null,s:Cabaret.songs[act]};S.act=act;S.net=true;
 S.me.actor=mk(CH[l.faces[0]]||CH[0]);S.rival={key:"friend",actor:mk(CH[l.faces[1]]||CH[1]),in:t};Cabaret.singers?.(S.me.actor.ch,S.rival.actor.ch);S.phase="title";mood(S.me.actor,"listen");mood(S.rival.actor,"listen");
 const c=O.s.plan.indexOf("CCAA");playBand(timeline(act,{map:i=>i<2?i:c+i%4,kind:i=>i<2?"I":"CCAA"[i%4]}));zero(.8);Cabaret.energy(.25);S.band=1;scoreBar([0,0]);
}
const scoreBar=s=>{const f=(n,v)=>el("div","vs",n,el("b","",v.toLocaleString()));topbar(f("You",s[link.role]),f(other(),s[1-link.role]))};
function netSync(l){
 if(!O||!link)return;const M=O.M=X.match(l.moves,l.g);if(O.busy)return;netNext(M);
}
function netNext(M=O.M){
 if(!O||!link||link.N.left)return;const me=link.role,fresh=O.shown<0,n=M.events.length;S.lead=-1;O.tap=null;O.step=null;V=null;S.light="white";S.phase="title";
 /* their answer to my phrase just came in: watch it */
 const lastDone=M.need=="p"||M.over?M.turns[M.turns.length-1]:null;
 if(!fresh&&n>O.shown&&lastDone&&lastDone.by===me){O.shown=n;return netReplay(lastDone)}
 O.shown=n;scoreBar(M.score);if(M.over)return netOver(M);
 const left=ceil_((X.TURNS-M.turns.length+(M.need=="a"?1:0))/2);
 if(M.need=="p"){
  if(M.who===me){view(["h2","","Your phrase"],["p","",`Tap three to eight faces in time with the music. Then choose the light for ${other()}'s answer.`,{style:"margin-top:6px"}],["p","note",`${left} ${left==1?"phrase":"phrases"} left each.`]);buttons([["Count me in","go wide",compose]]);PAD=null;fit()}
  else netWait(`${other()} is making a phrase`,M.turns.length?"Stretch your face. You'll need all of it.":"They sing first, then you answer. White light: copy. Red light: opposite faces. Gold light: last face first. No light: listen and copy.");
 }else{
  const T_=M.turns[M.turn];
  if(M.who===me){const L=LIGHTS[T_.light];view(["h2","",`${L.n}`],["p","",T_.light=="red"?`${other()} sings, and you tap the opposite faces. Laugh becomes Cry, Love becomes Rage.`:T_.light=="gold"?`${other()} sings, and you answer in reverse. Tap the last face first.`:T_.light=="black"?`The lights go out. Listen to ${other()}, then tap the same faces.`:`Tap the same faces as ${other()}, in time with the music.`,{style:"margin-top:6px"}],["p","note","You will hear it only once."]);S.light=T_.light;S.lightAt=t;sfx("light",T_.light);buttons([["I'm ready","go wide",()=>netAnswer(T_)]]);PAD=null;fit()}
  else netWait(`${other()} is answering you`,`Under a ${LIGHTS[T_.light].n.toLowerCase().replace("every light","rainbow")}. Every face they miss is ${X.GIFT} points for you.`);
 }
}
const ceil_=Math.ceil;
function netWait(h,x){view(["h2","",h],["p","",x,{style:"margin-top:6px"}]);$("acts").innerHTML="";PAD=null;mood(S.rival.actor,"showoff");mood(S.me.actor,"listen");S.lead=1;fit()}
/* the next even bar with a whole bar of counting before it */
const nextBar=()=>{let s=2;const p=pos();while(TL.start(s-1)<p+.16)s+=2;return s};
function countIn(s,then){let k=0;return p=>{const o=TL.start(s-1),spb=TL.spb(0);while(k<4&&p>o+k*spb-.12){sfx("tick",audioAt(o+k*spb),k);k++}const n=floor((p-o)/spb);sign(S.light,n<0?"Ready":String(4-min(3,n)),n<0?"Wait for the sticks":"",'');then&&then(p,spb)}}
function compose(){
 audio();LAG=lagOf();O.busy=true;desk();S.phase="count";S.lead=0;S.light="white";mood(S.me.actor,"showoff");mood(S.rival.actor,"listen");const s=nextBar(),N=[];let cnt=countIn(s),rec=false;
 V={L:8,off:TL.off,light:"white",notes:[],needle:0,mine:true,tight:true};S.notes=V.notes;
 O.tap=(p,i)=>{const b=ungroove(max(0,(p-TL.start(s))/TL.spb(s)),TL.off),h=p<TL.start(s)-.2?-1:p<TL.start(s)?0:X.snap(b);face(0,i,.42);sing(0,i,s,h<0?0:h/2,TL.spb(s)*.6,0);if(h<0||N.length>=8||N.some(n=>n[0]===h))return;N.push([h,i]);N.sort((x,y)=>x[0]-y[0]);V.notes=N.map(([a,f])=>({b:a/2,f,show:1,hit:null,on:a===h?t:0,at_:a===h?t:0}));S.notes=V.notes};
 O.step=p=>{const o=TL.start(s);if(p<o-.05)return cnt(p);if(!rec){rec=true;S.phase="call"}sign("white","Your phrase",N.length<3?`${3-N.length} more at least`:N.length>7?"Full":`${8-N.length} left`,"You");V.needle=(p-o)/TL.spb(s);if(p>=TL.start(s+2)){O.step=null;O.tap=null;chooseLight(N)}};
}
function chooseLight(N){
 S.phase="title";V=null;PAD=null;
 if(N.length<3){view(["h2","","Too shy"],["p","","Please tap at least three faces.",{style:"margin-top:6px"}]);buttons([["Again","go wide",compose]]);return fit()}
 const used=O.M.used[link.role],D=el("div","lights");view(["h2","",`${N.length} faces. Which light?`]);
 for(const k of X.LIGHT){const L=LIGHTS[k],c=cv_(60);lightMark(c,k);const b=el("button","","",c,el("span","",L.n,el("small","",used.includes(k)?"Used":L.head)));b.style.setProperty("--bg",L.c);b.style.setProperty("--fg",L.ink);b.disabled=used.includes(k);b.onclick=()=>{if(!O.busy)return;S.light=k;sfx("light",k);O.busy=false;link.send({k:"p",n:N,l:k})};D.append(b)}
 $("body").append(D);buttons([["Play it again, differently","wide",compose]]);fit();
}
function netAnswer(T_){
 audio();LAG=lagOf();O.busy=true;desk();S.phase="count";S.lead=1;S.light=T_.light;mood(S.rival.actor,"showoff");mood(S.me.actor,"listen");
 const s=nextBar(),spb=TL.spb(s),N=T_.notes,W=X.answer(N,T_.light),Q=W.map(n=>({...n,at:X.swung(n.b,TL.off)*spb,hit:null})),taps=[],o=TL.start(s),oa=TL.start(s+2),cnt=countIn(s),L=LIGHTS[T_.light];let ci=0,open=false,bad=0;const dark=T_.light=="black";
 V={L:8,off:TL.off,light:T_.light,notes:N.map(n=>({...n,show:0,hit:null})),needle:0,mine:false,tight:true};S.notes=V.notes;S.combo=0;
 const mark=(q,hit)=>{const n=V.notes[q.src];n.show=1;n.hit=hit;n.got=q.got??null;n.at_=t;S.hit={at:t,hit,face:q.f};if(hit=="miss"){bad++;S.combo=0;sfx("miss")}else S.combo++;S.band=min(4,1+X.band(S.combo));Cabaret.energy(S.band/4)};
 O.tap=(p,i)=>{if(!open)return sfx("pad",i);const x=p-oa;if(x<-.25||taps.length>=40)return;const ms=round(x/spb*1000);taps.push([max(ms,taps.length?taps[taps.length-1][0]:-600),i]);X.passed(Q,x).forEach(j=>mark(Q[j],"miss"));const h=X.tap(Q,x,i);face(0,i,.42);sing(0,i,s+2,h.i<0?max(0,x/spb):Q[h.i].b,spb*.6,0,{sour:h.hit=="miss"});if(h.i<0){sfx("stray");S.hit={at:t,hit:"stray",face:i}}else{Q[h.i].got=i;mark(Q[h.i],h.hit)}};
 O.step=p=>{
  if(p<o-.13&&ci==0)return cnt(p);
  while(ci<N.length&&p>=o+X.swung(N[ci].b,TL.off)*spb-.13){const n=N[ci];sing(1,n.f,s,n.b,min(1.100,gapOf(N,ci,TL.off))*spb*.9,audioAt(o+X.swung(n.b,TL.off)*spb));ci++}
  if(!open){S.phase="call";sign(T_.light,L.head,subOf(T_.light),"Listen");V.needle=max(0,(p-o)/spb);V.notes.forEach((n,j)=>{if(!n.sung&&p>=o+X.swung(n.b,TL.off)*spb-.02){n.sung=true;n.at_=n.on=t;n.ghost=true;n.show=dark&&heard()?0:1;V.words=dark&&!heard();face(1,n.f,max(.3,min(.9,gapOf(N,j,TL.off)*spb*.95)));S.sang={at:t,face:n.f,by:1}}});
   if(p>=oa-.26){open=true;S.phase="answer";S.lead=0;V.mine=true;V.needle=(p-LAG-oa)/spb;if(T_.light=="gold")V.back=[N[0].b,N[N.length-1].b];sign(T_.light,L.head,subOf(T_.light),"You");mood(S.rival.actor,"listen");mood(S.me.actor,"showoff")}}
  else{V.needle=(p-LAG-oa)/spb;X.passed(Q,p-LAG-oa).forEach(j=>mark(Q[j],"miss"));if(p>=TL.start(s+4)-.05){O.step=null;O.tap=null;const r={k:"a",q:round(spb*1000),w:round(TL.off*100),t:taps},m=X.mark(N,T_.light,r);O.shown++;S.phase=bad?"lost":"won";
    doEmo(S.rival.actor,bad>N.length/2?"cheer":bad?"showoff":"panic",1.600,"smug");sfx(bad?"aww":"cheer");V=null;PAD=null;
    view(["h2","",m.full?"Every face":bad>=N.length?"Not that one":`${N.length-m.miss} of ${N.length} faces`],["p","",`${m.pts} points for you.${m.gift?` ${m.gift} for ${other()}.`:` Nothing for ${other()}.`}`,{style:"margin-top:6px;font-size:18px"}]);
    link.send(r);scoreBar(O.M.score);buttons([[O.M.over?"See who won":"Go on","go wide",()=>{O.busy=false;O.shown=O.M.events.length;netNext()}]]);fit()}}
 };
}
/* their answer, played back with their timing */
function netReplay(T_){
 O.busy=true;desk();const s=nextBar(),spb=TL.spb(s),o=TL.start(s),L=LIGHTS[T_.light],R=T_.res,taps=T_.taps,N=T_.notes,D=R.T.slice();let i=0;S.light=T_.light;S.phase="answer";S.lead=1;mood(S.rival.actor,"showoff");mood(S.me.actor,"listen");
 V={L:8,off:TL.off,light:T_.light,notes:N.map(n=>({...n,show:1,hit:null})),needle:0,mine:false,tight:true,back:T_.light=="gold"?[N[0].b,N[N.length-1].b]:null};S.notes=V.notes;
 O.step=p=>{const b=(p-o)/spb;sign(T_.light,other(),b<0?"Here comes the answer":"",b<0?"":"Live");V.needle=max(0,b);
  while(i<taps.length&&b>=taps[i][0]/1000){const f=taps[i][1];face(1,f,.42);sing(1,f,s,max(0,taps[i][0]/1000),spb*.6,0);i++}
  for(const q of D)if(!q.show_&&b>=X.swung(q.b,T_.w/100)+(q.hit=="miss"?.35:.02)){q.show_=1;const n=V.notes[q.src];n.hit=q.hit;n.got=q.got??null;n.at_=t;S.hit={at:t,hit:q.hit,face:q.f,by:1};if(q.hit=="miss"){sfx("miss");doEmo(S.me.actor,"cheer",.6,"laugh")}}
  if(b>=8){O.step=null;V=null;PAD=null;S.phase="title";scoreBar(O.M.score);sfx(R.miss?"cheer":"ooh");view(["h2","",R.full?`${other()} got every face`:`${other()} missed ${R.miss}`],["p","",`${R.pts} points for them.${R.gift?` ${R.gift} for you.`:" Nothing for you."}`,{style:"margin-top:6px;font-size:18px"}]);buttons([[O.M.over?"See who won":"Go on","go wide",()=>{O.busy=false;O.shown=O.M.events.length;netNext()}]]);fit()}};
}
function netOver(M){
 const a=M.score[link.role],b=M.score[1-link.role];O.busy=true;scoreBar(M.score);link.finish(a,b);S.phase=a>=b?"won":"lost";S.lead=a>=b?0:1;const w=a>=b?S.me.actor:S.rival.actor,l=a>=b?S.rival.actor:S.me.actor;w.mood="won";l.mood="hurt";doEmo(w,"bow",2,"laugh");S.confetti=t;sfx("cheer");PAD=null;
 const n=k=>M.turns.filter(x=>x.by===1-k).reduce((s,x)=>s+x.res.T.filter(q=>q.hit!="miss").length,0);
 finaleNet({head:a>b?"The house is yours":a<b?`${other()} owns the stage`:"A perfect duet",text:`${a.toLocaleString()} to ${b.toLocaleString()}. You landed ${n(link.role)} faces, ${other()} landed ${n(1-link.role)}.`});
}

/* ================= every frame ================= */
function frameAll(g,dt){
 if(!S)state("solo");
 /* the "leave?" question holds the song */
 if(!O){const q=!!$("dlg").open;if(q!==held){if(q)pos();held=q;if(A){q?A.suspend():A.resume()}if(!q&&!A)Z=t-P0;if(!q&&A)src="?"}}
 if(!held){
  if(CAL)calTick();else if(G&&TL)actTick();else if(O&&TL){if(link&&link.N.left){O.step=O.tap=null;V=null;PAD=null}const p=pos();follow();const b=TL.beat(p);S.beat=b;S.spb=TL.spb(0);S.pulse=b<0?0:1-(b%1);O.step&&O.step(p)}
  else{const b=t*112/60;S.beat=b;S.spb=60/112;S.pulse=1-(b%1)}
 }
 S.captions=!heard();if(G&&G.H){S.applause=G.H.applause;S.combo=G.H.combo}S.crowd=cl(S.applause/100);const dk=S.light=="black"&&(S.phase=="call"||S.phase=="answer")?1:0;S.dark+=(dk-S.dark)*(1-exp(-dt*9));
 S.panel=PAD;Cabaret.direct?.(S);S.me.actor.step(dt);S.rival.actor.step(dt);
 if(Cabaret.scene)Cabaret.scene(g,dt,S);else{box(g,"#1a0f45",-HW,-H,HW*2,H+60);S.rival.actor.draw(g,-HW*.48,-10,.72);S.me.actor.draw(g,HW*.48,-10,.72);bits(g,dt)}
 drawMeters(dt);
 if(PAD&&PAD.box.isConnected){if(PAD.w!==innerWidth+"x"+innerHeight+"x"+ph)sizeDesk();for(let i=0;i<4;i++)if(PAD.dn[i]&&t>PAD.dn[i]){PAD.dn[i]=0;drawPad(i)}drawLane()}else if(PAD)PAD=null;
}
const KEYS={d:0,f:1,j:2,k:3,1:0,2:1,3:2,4:3};
carriage({id:"cabaret",no:4,name:"Face the Music",genre:"Musical",line:"The other singer shows you some faces. Copy them in time with the music. When the light is red, tap the opposite faces.",panel:.43,
 theme:{paper:"#efdcff",paper2:"#fbf3ff",ink:"#2b1157",hot:"#c91566",cool:"#2f49c8",good:"#7ff0b8"},
 poster(g,dt){if(Cabaret.poster)Cabaret.poster(g,dt);else box(g,"#1a0f45",-HW,-H,HW*2,H+60)},
 music:(C,d)=>Cabaret.music(C,d),start(){held=false;P0=0;src="?";title()},frame:frameAll,
 end(){if(held&&A)A.resume();held=false;Cabaret.hush?.();S=G=O=CAL=TL=V=PAD=null},
 key(e){if(e.ctrlKey||e.metaKey||e.altKey||!PAD||!PAD.box.isConnected)return false;const i=KEYS[e.key.toLowerCase?.()];if(i===undefined)return false;if(!e.repeat){audio();press(i,e)}return true},
 emote(k){if(S)S.rival.actor.emote(k)},
 versus:{dare:"I sing a row of faces, you sing it back. Unless the light is red. Face the Music:",rounds:false,clean:X.clean,start:netStart,sync:netSync}});
/* for the test scripts */
Cabaret.peek=()=>({S,G,O,V,TL,CAL,press,pos:()=>P0,src,LAG,Z});
})()}
