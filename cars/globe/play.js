/* ---------- Secret Country: find one country on the globe ---------- */
/* Five rounds, two minutes each. Both players look for the same country. Every guess is coloured by how close it is, and the first to find the country wins the round.
   If nobody finds it, the player with the closest guess wins.
   Online every round is two moves, first the host's and then the guest's: the countries they guessed and when they found it (r).
   Each phone times its own round. While it runs, a passing signal says how many guesses a player has made, how close they are and when they found it. A player loses when their own clock passes the other's time, so a slow connection doesn't cost anyone a round */
{(()=>{
const{ROUNDS,SECS,HINT}=Globe,ID='#game[data-car="globe"] ',ALL=SECS*1000,FAR=99999;
css([`#c{touch-action:none;cursor:grab}`,`.go1{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:8px}`,`.go1 .f{margin:0;height:50px}`,`.go1 button{background:var(--tomato);color:#fff;border-radius:12px;padding:0 20px;font-size:18px}`,
 `.riv{font-size:15px;font-weight:700;line-height:1.2}`,`.bar{margin-top:7px}`,`.say_{font-size:16px;line-height:1.25;min-height:20px;margin-top:7px!important}`,`.say_ b{font-weight:700}`,
 `.chips{display:flex;flex-wrap:nowrap;gap:6px;overflow-x:auto;scrollbar-width:none;margin-top:8px;min-height:44px}`,`.chips::-webkit-scrollbar{display:none}`,`.chips button,.chips span{flex:none;display:flex;align-items:center;min-height:44px;border-radius:12px;padding:0 13px;font-size:16px;font-weight:700;background:#fff;color:#10243e;box-shadow:inset 0 0 0 2px #10243e44;white-space:nowrap}`,`.chips.sm{min-height:0;margin-top:4px}`,`.chips.sm span{min-height:30px;padding:0 10px;font-size:14px}`,`.who1{margin-top:9px;font-size:15px;font-weight:700;line-height:1.2}`,
 `.std{width:100%;margin-top:10px;border-collapse:collapse;font-size:15px;line-height:1.2}`,`.std th,.std td{padding:6px 8px;text-align:left;border-bottom:2px solid #10243e22}`,`.std th{font-size:14px}`,`.std td.w{font-weight:700;color:var(--teal)}`,
 `.cs{display:flex;align-items:center;gap:7px;background:#071a30e6;border-radius:24px;padding:4px 12px 4px 4px;font:400 20px/1 "Bowlby One",Impact,sans-serif;color:#fff}`,`.cs.r{flex-direction:row-reverse;padding:4px 4px 4px 12px}`,`.cs canvas{width:36px;height:36px;border-radius:50%}`,`.cm{font:700 14px/1.15 Barlow,sans-serif;color:#fff;background:#071a30e6;border-radius:12px;padding:8px 10px;white-space:nowrap}`,`.cm time{display:block;text-align:center;font:400 17px/1.1 "Bowlby One",Impact,sans-serif;font-variant-numeric:tabular-nums}`,`.cm time.low{color:#ff9d8f}`].map(x=>ID+x).join("\n"));
css(`#zoom{position:absolute;z-index:1;right:10px;bottom:calc(var(--ph,280px) + 2px);display:grid;gap:6px}#zoom button{width:44px;height:44px;border-radius:50%;background:#071a30d9;color:#fff;font:700 25px/1 Barlow,sans-serif;box-shadow:inset 0 0 0 2px #ffffff40}#game.side #zoom{right:calc(var(--pw) + 10px);bottom:10px}#game:has(#zoom) #emoB,#game:has(#zoom) #tray{display:none}
#acts .go.world{background:#0b4f8a;color:#fff;font-size:18px}@media(hover:hover){#acts .go.world:hover{background:#1263a8}}`);

/* S: L the online link or null, i the round, stage "ready" "count" "run" "wait" "show" "end", to[i] the secret country, res[i] how it went for [me, them], won[i] 0 me, 1 them, -1 nobody.
   While a round runs: t0 when it began, w my guesses, bot the computer's guesses. on: the country the globe talks about now */
let S=null,A=null,watch=0,saw=null,zoom=null;
const live=()=>S&&car?.id=="globe"&&!S.L?.N.left,nm=id=>Globe.of(id).n,el_=()=>now()-S.t0,to_=()=>S.to[S.i];
const mood_=(a,b=a)=>{A[0].mood=a;A[1].mood=b},wins=()=>[0,1].map(k=>S.won.filter(x=>x===k).length);
const some=(n,x)=>`${n} ${x}${n==1?"":"es"}`,secs_=ms=>{const s=max(1,round(ms/1000));return`${s} second${s==1?"":"s"}`},far_=km=>km?km.toLocaleString("en-IN")+" km":"0 km";
/* pale is far, dark red is near, green is the secret country itself */
const RAMP=[[0,124,8,28],[400,190,28,40],[1200,232,85,47],[2500,245,143,60],[4500,251,194,90],[7500,253,229,154],[12000,255,248,226]];
function heat(km){let i=1;while(i<RAMP.length-1&&km>RAMP[i][0])i++;const a=RAMP[i-1],b=RAMP[i],k=cl((km-a[0])/(b[0]-a[0]));return`rgb(${[1,2,3].map(j=>round(mix(a[j],b[j],k)))})`}
const GREEN="#1fa65a",hue=(id,to)=>id===to?GREEN:heat(Globe.km(id,to)),inkOn=(id,to)=>id!==to&&Globe.km(id,to)>1500?"#2a1408":"#fff";
const chip=(id,to,tag="span",txt=nm(id))=>{const e=el(tag,"",txt);e.style.cssText=`background:${hue(id,to)};color:${inkOn(id,to)}`;return e};
function bar_(){const s=wins(),m=(k,r)=>el("div","cs"+r,"",mug(A[k].ch,k?"#ffc94d":"#8ff0cb",{},72),el("span","",String(s[k])));topbar(m(0,""),el("div","cm",S.stage=="end"?"Final":`Round ${S.i+1} of ${ROUNDS}`),m(1," r"))}
const shut=()=>{clearInterval(watch);zoom?.remove();zoom=null};

const blank_=(L,n,R)=>({L,n,i:0,stage:"load",to:Globe.deal(R),R,res:[],won:[],left:0,at:t,w:[],on:"",told:0});
function start(r){
 const f=ME.f,g=r.R.pick([0,1,2,3,4,5].filter(k=>k!==f));look0();
 A=[actor(worn(CH[f],myLook()),{mood:"idle",rest:"idle"}),actor(CH[g],{mood:"idle",rest:"idle"})];
 S=blank_(null,CH[g].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0],r.R);step(0);
}
function step(i){if(i>=ROUNDS)return end();S.i=i;ready()}
/* what the other phone last told about this round */
const th=()=>saw&&saw.k===S.i?saw:{};
function tell(){if(!S.L)return;const d={g:S.L.g,k:S.i};if(S.stage!="ready")Object.assign(d,{n:S.w.length,h:Globe.best(S.w,to_()),...(S.mine?.ms?{ms:S.mine.ms}:{})});S.told=now();S.L.signal(d)}

/* --- a round --- */
function ready(){
 shut();S.stage="ready";S.at=t;Object.assign(S,{w:[],on:"",mine:null,note:""});if(!S.L)S.bot=Globe.bot(to_(),S.R);bar_();mood_("idle");V.goal=null;V.spin=true;V.z=1;
 view(["p","",`Round ${S.i+1} of ${ROUNDS}`],["h2","","Find the secret country"],["p","",S.i?"It is a new country now. Be faster!":"Type any country. The darker the red, the closer you are.",{style:"margin-top:6px"}]);$("live").textContent=`Round ${S.i+1}. Find the secret country.`;
 if(!S.L&&!S.i)return buttons([["Start","go wide",count]]);
 /* it starts by itself. Online it waits for both players, but not for ever: a late player's own clock starts when they come */
 $("acts").innerHTML="";const p=el("p","note");$("body").append(p);fit();tell();
 watch=setInterval(()=>{if(!live()||S.stage!="ready")return clearInterval(watch);const s=t-S.at,here=!S.L||th().k===S.i,x=here?"Get ready...":`Waiting for ${S.n}...`;if(p.textContent!==x)p.textContent=x;if(S.L&&now()-S.told>3000)tell();if(here&&s>(S.L?3.5:1.6)||s>25)count()},250);
}
function count(){
 if(!live()||S.stage!="ready")return;audio();clearInterval(watch);S.stage="count";S.at=t;S.n3=0;$("acts").innerHTML="";const from=now();
 watch=setInterval(()=>{if(!live()||S.stage!="count")return clearInterval(watch);const n=3-floor((now()-from)/700);if(n<1)return go();if(n!==S.n3){S.n3=n;S.at=t;tone(520,.12,.13,"triangle")}},50);
}
const save_=()=>{if(S.L)S.L.secret={k:S.i,t0:S.t0,w:S.w}};
function go(){S.stage="run";S.t0=now();save_();tell();tone(880,.35,.1,"triangle",.05);tone(1108,.35,.1,"triangle",.05);run_()}
const Q=s=>$("body").querySelector(s);
function run_(){
 clearInterval(watch);V.spin=false;mood_("think");
 topbar(...[...$("chud").children].map((e,k)=>k==1?el("div","cm",`Round ${S.i+1} of ${ROUNDS}`,el("time")):e));
 const i=el("input","f"),b=el("button","","Guess");Object.assign(i,{id:"gin",maxLength:40,placeholder:"Type a country",autocomplete:"off",autocapitalize:"words",spellcheck:false,enterKeyHint:"send"});i.setAttribute("aria-label","Your guess");i.setAttribute("autocorrect","off");
 view(["p","riv",""]);const say_=el("p","say_",S.w.length?"":"Drag the globe to look around.");say_.setAttribute("aria-live","polite");$("body").append(el("div","go1","",i,b),el("div","chips"),say_);
 const send=()=>{if(!live()||S.stage!="run")return;if(!i.value.trim())return i.focus();const id=Globe.find(i.value);if(id)return guess(id);tell_(`"${tidy(i.value,24)}" is not in our list. Check the spelling.`);tone(196,.14,.1);i.focus()};
 i.onkeydown=e=>{if(e.key=="Enter"){e.preventDefault();send()}};i.oninput=row_;b.onclick=send;/* the keyboard stays open */b.onpointerdown=e=>e.preventDefault();
 zoom=el("div");zoom.id="zoom";for(const[x,n,k]of[["+","Closer",1.6],["−","Farther",1/1.6]]){const q=el("button","",x);q.setAttribute("aria-label",n);q.onpointerdown=e=>e.preventDefault();q.onclick=()=>{V.z=cl(V.z*k,1,8);V.gz=null};zoom.append(q)}$("game").append(zoom);
 row_();if(S.w.length)about_(S.w.at(-1));watch=setInterval(tick_,200);tick_();fit();if(!matchMedia("(pointer:coarse)").matches)i.focus();
}
const tell_=(...k)=>Q(".say_")?.replaceChildren(...k);
/* while you type: countries that fit. Otherwise: your guesses, the closest first */
function row_(){
 const R=Q(".chips"),x=Q("#gin");if(!R)return;const L=x.value.trim()?Globe.like(x.value):null;R.scrollLeft=0;
 if(L)R.replaceChildren(...L.map(id=>{const b=el("button","",nm(id));b.onpointerdown=e=>e.pointerType=="mouse"&&e.preventDefault();b.onclick=()=>guess(id);return b}));
 else R.replaceChildren(...[...S.w].sort((a,b)=>Globe.km(a,to_())-Globe.km(b,to_())).map(id=>{const b=chip(id,to_(),"button",`${nm(id)} ${far_(Globe.km(id,to_()))}`);b.onclick=()=>{about_(id);fly(id)};return b}));
}
function about_(id){S.on=id;const km=Globe.km(id,to_()),j=S.w.indexOf(id),was=Globe.best(S.w.slice(0,j),to_());tell_(el("b","",nm(id)+": "),km?`about ${far_(km)} away.`:"it touches the secret country!",j&&km?km<was?" Your closest so far!":" Not your closest.":"")}
/* the time after which it is too late: when the other player found it, or two minutes */
const botIn=()=>{const x=S.bot.at(-1);return x&&x[0]===to_()?x[1]:0},last_=()=>min(ALL,(S.L?th().ms:botIn())||ALL);
function guess(id){
 if(!live()||S.stage!="run")return;const ms=el_(),i=Q("#gin");if(ms>=last_())return finish(0);
 i.value="";if(S.w.includes(id)){row_();about_(id);fly(id);tell_(`You already guessed ${nm(id)}.`);return}
 S.w.push(id);if(id===to_())return finish(max(1,round(ms)));
 const km=Globe.km(id,to_());row_();about_(id);fly(id);save_();tell();tone(km<400?880:km<1500?660:km<4000?520:330,.14,.12,"triangle");if(!km)tone(1100,.16,.1,"triangle",.12);
}
function tick_(){
 if(!live()||S.stage!="run")return clearInterval(watch);const ms=el_(),left=max(0,Math.ceil((ALL-ms)/1000));
 /* the phone may have been asleep: a find before the end counts first */
 if(ms>=last_())return finish(0);
 const T_=$("chud").querySelector("time"),x=`${floor(left/60)}:${String(left%60).padStart(2,"0")}`;if(T_&&T_.textContent!==x){T_.textContent=x;T_.className=left<=15?"low":"";if(left<=5)tone(700,.06,.1)}
 const o=S.L?th():null,B=o?null:S.bot.filter(x=>x[1]<=ms).map(x=>x[0]),n=o?o.n||0:B.length,h=o?o.h??FAR:Globe.best(B,to_()),hint=ms>=HINT*1000?`Hint: it starts with ${nm(to_())[0]}. `:"";
 const r=hint+(o&&o.n==null?`${S.n} is starting...`:`${S.n}: ${some(n,"guess")}${n?`, closest ${far_(h)}`:""}`),R=Q(".riv");if(R&&R.textContent!==r){R.textContent=r;if(hint&&!S.hinted){S.hinted=1;tone(740,.16,.1,"triangle");fit()}}
 if(S.L&&now()-S.told>4000)tell();
}
/* my round is over. ms: when I found it, or 0 */
function finish(ms){
 S.mine={a:"r",ms,w:S.w.slice(0,60)};S.stage="wait";S.hinted=0;document.activeElement?.blur?.();shut();
 if(!S.L){const b=botIn(),B=S.bot.filter(x=>x[1]<=(ms||last_()));S.res[S.i]=[S.mine,{ms:!ms&&b&&b<=el_()?b:0,w:B.map(x=>x[0]).filter(x=>!ms||x!==to_())}];return show()}
 S.L.secret={k:S.i,d:S.mine};waiting_(ms?`You found it: ${nm(to_())}!`:th().ms?`${S.n} found it!`:"Time's up.");tell();sync();
}
function waiting_(h){view(["h2","",h],["p","note",`Waiting for ${S.n}...`]);$("acts").innerHTML="";fit();mood_("wait");clearInterval(watch);watch=setInterval(()=>{if(!live()||S.stage!="wait")return clearInterval(watch);if(now()-S.told>3000)tell()},500)}
/* who won: the one who found it first, or else the one with the closer guess */
function judge(i){const[a,b]=S.res[i],d=x=>x.ms?-1:Globe.best(x.w,S.to[i]),A_=d(a),B=d(b);return S.won[i]=a.ms&&b.ms?a.ms<b.ms?0:b.ms<a.ms?1:-1:A_<B?0:B<A_?1:-1}
function show(){
 shut();const i=S.i,to=to_(),[a,b]=S.res[i],w=judge(i),n=S.n;S.stage="show";S.at=t;S.on=to;S.w=[...a.w];if(a.ms)S.left+=round((ALL-a.ms)/1000);bar_();w<0?mood_("glad"):w?mood_("hurt","won"):mood_("won","hurt");fly(to);
 const h=a.ms||b.ms?w<0?"You both found it together!":w?`${n} found it first!`:"You found it first!":w<0?"Time's up. Nobody wins.":w?`Time's up. ${n} was closer.`:"Time's up. You were closer!",c=Globe.of(to),p=c.cap===c.n?"":` The capital is ${c.cap}.`;
 const P=el("p","","The secret country was ",el("b","",c.n),".",p);P.style.marginTop="4px";view(["h2","",h]);$("body").append(P);$("live").textContent=`${h} ${P.textContent}`;
 const row=(who,r)=>{const L=el("div","chips sm","",...(r.w.length?r.w.map(id=>chip(id,to)):[el("span","","No guesses")]));$("body").append(el("div","who1",`${who}: ${some(r.w.length,"guess")}${r.ms?", "+secs_(r.ms):r.w.length?", closest "+far_(Globe.best(r.w,to)):""}`),L);L.scrollLeft=9999};row("You",a);row(n,b);
 w==0?[523,659,784].forEach((f,k)=>tone(f,.2,.13,"triangle",k*.1)):tone(196,.3,.12,"triangle");if(w==0)burst({x:0,y:-H*.5,n:26,shape:"star"});
 let gone=false;const next=()=>{if(gone||!live()||S.stage!="show"||S.i!==i)return;gone=true;step(i+1);if(S.L)sync()};buttons([[i==ROUNDS-1?"See who won":"Next round","go again_",next]]);$("panel").scrollTop=0;if(S.L)later(14,next);
}
function end(){
 shut();S.stage="end";S.i=ROUNDS-1;S.at=t;S.w=[];S.on="";V.goal=null;V.spin=true;V.gz=1;bar_();const[a,b]=wins(),n=S.n;a==b?mood_("glad"):a>b?mood_("won","caught"):mood_("caught","won");
 const T=el("table","std"),row=(h,...c)=>{const r=el("tr");r.append(...c.map(([x,w])=>el(h,w?"w":"",x)));T.append(r)},how=(i,k)=>{const r=S.res[i][k];return[r.ms?`${round(r.ms/1000)} s, ${some(r.w.length,"guess")}`:S.won[i]===k?"Closer":"Not found",S.won[i]===k]};
 row("th",["Country"],["You"],[n]);for(let i=0;i<ROUNDS;i++)row("td",[nm(S.to[i])],how(i,0),how(i,1));
 const head=a>b?"You know the world!":a<b?`${n} wins the match!`:"It's a draw!",text=`You ${a}, ${n} ${b}.`,extra=[T];
 if(S.L){S.L.finish(a,b);return finaleNet({head,text,extra})}
 finale({head,text,extra,score:a*100+S.left,win:a>b,medal:a>b?a>3?3:a==3?2:1:0,share:"Find the secret country on the globe. Can you beat me?"});
}

/* --- online --- */
const num=(x,m)=>cl(x|0,0,m),clean_=d=>!d||typeof d!="object"||d.a!="r"?null:{a:"r",ms:num(d.ms,ALL),w:Array.isArray(d.w)?[...new Set(d.w.slice(0,60).filter(Globe.has))]:[]};
/* a result as this phone believes it: nobody has found it who did not name it */
const sound=(d,i)=>{const in_=d.w.at(-1)===S.to[i]&&d.ms>0;return{ms:in_?d.ms:0,w:in_?d.w:d.w.filter(x=>x!==S.to[i])}};
function read_(M,i){const[a,b]=M.slice(i*2,i*2+2).map(m=>m.d),r=S.L.role;S.res[i]=[sound(r?b:a,i),sound(r?a:b,i)];judge(i)}
function sync(){
 if(!live()||!S.L||S.stage=="load")return;const L=S.L,M=L.moves,n=M.length,k=n>>1,x=L.secret;
 if(x&&x.d&&x.k===k&&k<ROUNDS&&n%2===L.role)return L.send(x.d);
 if(S.stage=="wait"&&k>S.i){read_(M,S.i);show()}
}
function startNet_(L){
 saw=null;look0();A=[actor(worn(CH[L.faces[0]],myLook()),{mood:"idle",rest:"idle"}),actor(worn(CH[L.faces[1]],peerLook()),{mood:"idle",rest:"idle"})];S=blank_(L,L.names[1],seeded("globe"+L.seed));
 /* after a reload, carry on where this phone was. The clock of a running round never stopped */
 const M=L.moves,done=min(ROUNDS,M.length>>1),x=L.secret;for(let k=0;k<done;k++)read_(M,k);S.stage="next";
 if(!x||x.k!==done||done>=ROUNDS)return step(done);
 S.i=done;bar_();if(x.d){S.stage="wait";S.mine=x.d;S.w=x.d.w||[];waiting_("Welcome back");return tell()}
 Object.assign(S,{stage:"run",t0:x.t0,w:(x.w||[]).filter(Globe.has),mine:null});run_();if(S.w.length)fly(S.w.at(-1));
}
function heard(d){if(!S?.L||!d||d.g!==S.L.g||!Number.isInteger(d.k))return;saw={k:d.k,n:d.n==null?null:num(d.n,999),h:d.h==null?FAR:num(d.h,FAR),ms:num(d.ms,ALL)}}

/* --- the globe --- */
/* V: where we look (lon and lat in radians), z how close. goal and gz: where it is flying to. pic: the last picture of the globe, kept until something changes */
const V={lon:1.300,lat:.3,z:1,goal:null,gz:null,spin:true,pic:null,key:""};
function look0(){Object.assign(V,{lon:1.300,lat:.3,z:1,goal:null,gz:null,spin:true})}
const lonlat=m=>[Math.atan2(m[1],m[0]),Math.asin(cl(m[2],-1,1))];
function fly(id){const c=Globe.of(id);V.goal=lonlat(c.mid);V.gz=cl(.34/max(.03,c.wide),1,2.4)}
/* the middle and size of the globe, below the bar at the top and above the ticket */
const place=()=>{const top=(side?56:64)/u,h=H-top-14;return{x:0,y:-h/2-14,r:max(40,min(HW-10,h/2-4))}};
function move_(dt){
 if(V.spin&&!V.goal&&!calm)V.lon+=dt*.16;const k=calm?1:1-exp(-dt*5);
 if(V.goal){let d=V.goal[0]-V.lon;d-=TAU_*round(d/TAU_);V.lon+=d*k;V.lat+=(V.goal[1]-V.lat)*k;if(abs(d)+abs(V.goal[1]-V.lat)<.002)V.goal=null}
 if(V.gz){V.z+=(V.gz-V.z)*k;if(abs(V.gz-V.z)<.01){V.z=V.gz;V.gz=null}}
}
const TAU_=PI*2,SEA="#15507f",LAND="#5d8f86",GREY="#48707a";
/* draws every country that can be seen. col(id) is its colour or "" */
function paint(g,x0,y0,r,lon,lat,col){
 const W=Globe.world(),cl_=cos(lon),sl=sin(lon),cf=cos(lat),sf=sin(lat),lim=max(.3,1.200/r);
 fill(g,lg(g,x0-r,y0-r,x0+r*.6,y0+r,"#2a78b0",SEA,"#0d355c"),g=>g.arc(x0,y0,r,0,T));
 const one=(c,color)=>{
  const far=Math.acos(cl(c.mid[0]*cf*cl_+c.mid[1]*cf*sl+c.mid[2]*sf,-1,1));if(far>PI/2+c.reach)return;g.beginPath();
  for(const{o}of c.R){let seen=false,lx=1e9,ly=1e9;const P=[];
   for(let i=0;i<o.length;i+=3){const x=o[i],y=o[i+1],z=o[i+2],d=x*cl_+y*sl;let X=y*cl_-x*sl,Y=z*cf-d*sf;const Z=d*cf+z*sf;
    /* a point behind the edge is moved to the edge, so the shape closes along it */
    if(Z<0){const q=Math.hypot(X,Y)||1;X/=q;Y/=q}else seen=true;X=x0+X*r;Y=y0-Y*r;if(abs(X-lx)+abs(Y-ly)<lim)continue;P.push(X,Y);lx=X;ly=Y}
   if(seen&&P.length>5){g.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)g.lineTo(P[i],P[i+1]);g.closePath()}}
  g.fillStyle=color;g.fill("evenodd");g.stroke()};
 g.save();g.beginPath();g.arc(x0,y0,r,0,T);g.clip();g.lineJoin="round";g.lineWidth=max(.5,min(1.300,r/190));g.strokeStyle="#0b2a45";
 for(const c of W.grey)one(c,GREY);const hot=[];for(const id of W.ids){const k=col?.(id);k?hot.push([id,k]):one(W.by[id],LAND)}
 for(const[id,k]of hot)one(W.by[id],k);
 /* very small countries get a ring, so that they can be seen */
 for(const[id,k]of hot){const c=W.by[id];if(c.wide*r>7)continue;const m=c.mid,d=m[0]*cl_+m[1]*sl;if(d*cf+m[2]*sf<.05)continue;const X=x0+(m[1]*cl_-m[0]*sl)*r,Y=y0-(m[2]*cf-d*sf)*r;dot(g,k,X,Y,4.500);line(g,"#fff",2,g=>g.arc(X,Y,8,0,T));g.lineWidth=1;g.strokeStyle="#0b2a45"}
 g.restore();line(g,"#bfe3ff55",3,g=>g.arc(x0,y0,r,0,T));
}
const night=layer(g=>{fill(g,lg(g,0,-H,0,40,"#050d20","#0f2a4d"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+400));for(let i=0;i<70;i++)dot(g,i%5?"#ffffff66":"#ffe9a8aa",((i*97)%101/50.500-1)*HW,-H+((i*53)%103)/103*(H+20),i%5?1:1.700)});
/* a label on the globe */
function tag_(g,id,q){const c=Globe.of(id),m=c.mid,d=m[0]*cos(V.lon)+m[1]*sin(V.lon);if(d*cos(V.lat)+m[2]*sin(V.lat)<.2)return;const r=q.r*V.z,X=q.x+(m[1]*cos(V.lon)-m[0]*sin(V.lon))*r,Y=q.y-(m[2]*cos(V.lat)-d*sin(V.lat))*r;if(abs(X)<HW&&Y>-H&&Y<0)word(g,c.n,X,Y-(c.wide*r>7?-5:14),16,"#fff",{line:"#071a30"})}
function ball(g,q,col,key){
 const k=[V.lon.toFixed(4),V.lat.toFixed(4),V.z.toFixed(3),cv.width,cv.height,q.r.toFixed(1),q.y.toFixed(1),key].join();
 if(!V.pic){V.pic=document.createElement("canvas")}const c=V.pic;
 if(V.key!==k){V.key=k;if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}const p=c.getContext("2d");p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,c.width,c.height);p.setTransform(dpr*u,0,0,dpr*u,cx*dpr,by*dpr);paint(p,q.x,q.y,q.r*V.z,V.lon,V.lat,col)}
 g.drawImage(c,-cx/u,-by/u,w/u,h/u);
}
function frame_(g,dt){
 if(!S||!A)return;move_(dt);night(g);const q=place(),to=S.to[S.i],G=S.w,open=S.stage=="show";
 ball(g,q,id=>open&&id===to?GREEN:G.includes(id)&&S.stage!="ready"?hue(id,to):"",S.stage+S.i+G.join());
 if(S.on&&(open||S.stage=="run"))tag_(g,S.on,q);
 if(S.stage=="ready"||S.stage=="count"||S.stage=="end"){const x=min(HW*.62,230),sc=min(.62,H/520);A.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,2,sc)})}
 if(S.stage=="count"&&S.n3)word(g,String(S.n3),0,q.y+30,96,"#ffc94d",{line:"#071a30",sx:calm?1:1+.4*exp(-(t-S.at)*7)});bits(g,dt);
}
/* one finger turns the globe, two fingers or the wheel bring it closer, a tap on a country you guessed tells you about it */
const P_=new Map;let pinch=0,moved=0;const free=()=>S&&car?.id=="globe"&&(S.stage=="run"||S.stage=="show"||S.stage=="wait");
const gap_=()=>{const[a,b]=[...P_.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
cv.addEventListener("pointerdown",e=>{if(!free())return;P_.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P_.size==1)moved=0;if(P_.size==2){pinch=gap_()/V.z;moved=99}V.goal=null;V.gz=null});
addEventListener("pointermove",e=>{
 const p=P_.get(e.pointerId);if(!p)return;if(!free())return P_.clear();const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(P_.size==2){V.z=cl(gap_()/max(1,pinch),1,8);return}moved+=abs(dx)+abs(dy);if(moved<5)return;const k=1/(place().r*V.z*u);V.lon-=dx*k/max(.35,cos(V.lat));V.lat=cl(V.lat+dy*k,-1.450,1.450)});
const up_=e=>{if(!P_.delete(e.pointerId)||e.type!="pointerup"||moved>=8||S?.stage!="run")return;const id=under(e);if(!id)return;if(S.w.includes(id)){about_(id);tone(560,.06,.1)}else tell_("Type its name to guess it.")};
addEventListener("pointerup",up_);addEventListener("pointercancel",up_);
cv.addEventListener("wheel",e=>{if(!free())return;e.preventDefault();V.gz=null;V.z=cl(V.z*exp(-e.deltaY*.0015),1,8)},{passive:false});
/* the country under a finger, or "" */
function under(e){
 const b=cv.getBoundingClientRect(),q=place(),r=q.r*V.z,X=((e.clientX-b.left-cx)/u-q.x)/r,Y=-((e.clientY-b.top-by)/u-q.y)/r,n=X*X+Y*Y;if(n>1)return"";
 const Z=Math.sqrt(1-n),d=Z*cos(V.lat)-Y*sin(V.lat),lat=Math.asin(cl(Y*cos(V.lat)+Z*sin(V.lat),-1,1))*180/PI,lon=(Math.atan2(X,d)+V.lon)*180/PI,x=lon-360*round(lon/360);
 for(const id of Globe.world().ids){let in_=false;for(const{P}of Globe.of(id).R)for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>lat!=P[j][1]>lat&&x<(P[j][0]-P[i][0])*(lat-P[i][1])/(P[j][1]-P[i][1])+P[i][0])in_=!in_;if(in_)return id}return"";
}
let pa=null;
carriage({id:"globe",ready:[ROUNDS+" rounds",SECS,SECS],no:10,name:"Secret Country",genre:"A race on the globe",line:"Find the secret country on the globe. Each guess shows how close you are. Be the first to find it.",
 theme:{paper:"#eef6fb",paper2:"#ffffff",ink:"#10243e",hot:"#c22a35",cool:"#0b5f8a",good:"#8ff0cb"},
 poster(g,dt){pa=pa||[actor(CH[4],{mood:"think"}),actor(CH[10],{mood:"glad"})];night(g);if(!S){V.z=1;V.goal=null;V.spin=true;move_(dt);const q=place(),C={ind:0,chn:900,pak:0,irn:700,sau:2100,rus:1500,egy:3400,fra:5200,bra:9000,idn:2600,usa:8000,aus:5000};ball(g,q,id=>id in C?heat(C[id]):"","poster")}const x=min(HW*.62,230);pa.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,2,min(.62,H/520))})},
 music:RIDE_TUNE,frame:frame_,start,end(){shut();P_.clear();S=null},
 versus:{dare:"We both look for the same secret country on the globe. Play me at Secret Country:",rounds:false,clean:clean_,start:startNet_,sync,signal:heard}});
Globe.peek=()=>S;
})()}
/* its own menu, under More games */
function globePage(){
 home();$("line").classList.remove("on");swap(10);const c=carOf("globe");$("game").dataset.car="globe";
 view(["h2","","Secret Country"],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Play a friend","Send one link"],"go half hot",ONLINE?()=>{audio();invite("globe")}:SITE],[["1v1","vs computer"],"go half",()=>{audio();brief("globe",()=>enterCar(c),globePage)}],["Back","full",()=>home(true)]],12);
}
