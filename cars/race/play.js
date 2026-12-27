/* ---------- Next Station: race from page to page by the links ---------- */
/* Three races against the computer, two minutes each. The first to open the target page wins. If time ends, the player who is closer wins */
{(()=>{
const{LONG,SECS}=Race,ID='#game[data-car="race"] ';
css([`.pair_{display:flex;align-items:center;gap:10px;margin-top:8px;font:400 21px/1.15 "Bowlby One",Impact,sans-serif}`,`.pair_ span{flex:1;background:var(--ink);color:#fff;border-radius:12px;padding:12px 10px;text-align:center;overflow-wrap:anywhere}`,`.pair_ span+span{background:var(--tomato)}`,`.pair_ svg{flex:none;width:26px;height:26px}`,
 `.way{list-style:none;margin:3px 0 0;padding:0;display:flex;flex-wrap:wrap;row-gap:3px;font-size:15px;line-height:1.2}`,`.way li{display:flex;align-items:center}`,`.way li+li::before{content:"";width:12px;height:4px;background:var(--c)}`,`.way b{border:3px solid var(--c);border-radius:11px;padding:2px 8px 3px;background:#fff;font-weight:700}`,`.way li.end b{background:var(--c);color:#fff}`,`.lane{margin-top:9px}`,`.lane small{font-size:14px;font-weight:700}`,
 `.cs{display:flex;align-items:center;gap:7px;background:#10243ee6;border-radius:24px;padding:4px 12px 4px 4px;font:400 20px/1 "Bowlby One",Impact,sans-serif;color:#fff}`,`.cs.r{flex-direction:row-reverse;padding:4px 4px 4px 12px}`,`.cs canvas{width:36px;height:36px;border-radius:50%}`,`.cm{font:700 14px/1.15 Barlow,sans-serif;color:#fff;background:#10243ee6;border-radius:12px;padding:8px 10px;white-space:nowrap}`].map(x=>ID+x).join("\n"));
/* the page itself lies over the picture and the ticket, under the bar at the top */
css(`#pg{position:absolute;z-index:2;inset:0;background:#10243e;color:#1b2430;display:flex;flex-direction:column;padding-top:calc(60px + env(safe-area-inset-top,0px))}#pg>*{width:100%;max-width:620px;margin-inline:auto}
#pg header{flex:none;color:#fff;padding:0 12px 9px;display:grid;gap:7px}#pg .to{display:flex;align-items:baseline;gap:8px;font-size:15px}#pg .to b{flex:1;font:400 20px/1.1 "Bowlby One",Impact,sans-serif;color:#ffd24a;overflow-wrap:anywhere}#pg .to time{font:400 20px/1 "Bowlby One",Impact,sans-serif;font-variant-numeric:tabular-nums}#pg .to time.low{color:#ff8fa0}
#pg .st{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px}#pg .heat{display:flex;align-items:center;gap:6px;font-weight:700}#pg .heat i{width:13px;height:13px;border-radius:50%;background:#ffffff33}
#pg .heat[data-h="3"] i:nth-child(-n+1){background:#7cc7ff}#pg .heat[data-h="2"] i:nth-child(-n+2){background:#ffc94d}#pg .heat[data-h="1"] i{background:#ff6b57}#pg .heat span{margin-left:2px}
#pg article{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;background:#fffdf6;padding:16px 18px 22px;border-radius:16px 16px 0 0;font-size:18px;font-weight:500;line-height:1.75}#pg h1{font:400 27px/1.1 "Bowlby One",Impact,sans-serif;margin:0 0 10px;padding-bottom:9px;border-bottom:5px solid #ffd24a;overflow-wrap:anywhere}#pg article p{margin:0 0 12px}
#pg .ln{display:inline;font:700 18px/1.3 Barlow,system-ui,sans-serif;color:#0b4fa8;background:#dcebff;border-radius:8px;padding:5px 8px;text-align:left;-webkit-box-decoration-break:clone;box-decoration-break:clone}#pg .ln.hit{background:#ffd24a;color:#1b2430}#pg .ln:active{background:#0b4fa8;color:#fff}#pg .ln:focus-visible{outline:3px solid #0b4fa8}
#pg .src{font-size:13.5px;line-height:1.4;color:#56606c;border-top:2px solid #e6e1d2;padding-top:10px;margin-top:16px}#pg .src a{color:#0b4fa8;display:inline-block;padding:3px 0}
#pg footer{flex:none;background:#fffdf6;padding:8px 14px calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -3px 10px #10243e22;display:flex;align-items:center;gap:12px;font-size:15px;line-height:1.2}#pg footer button{flex:none;min-height:48px;padding:0 20px;border-radius:12px;background:#10243e;color:#fff}#pg footer button:disabled{opacity:.35}#pg footer span{flex:1}
#game.side #pg{padding-top:0}#game.side #pg header{padding:8px 16px 7px calc(100% - var(--pw) + 8px)}#game.side #pg>*{max-width:none}#game.side #pg article{padding-inline:max(18px,calc(50% - 330px))}#acts .go.rail{background:#10243e;color:#ffd24a;font-size:18px}@media(hover:hover){#acts .go.rail:hover{background:#1c3a61}}`);

/* S: pairs the three races, i the one on screen, stage "load" "ready" "run" "show" "end", way: pages opened by me, back: pages the Back button can return to, bot: the computer's journey, till: when time is up, won[i]: 0 me, 1 them, -1 nobody */
let S=null,A=null,pg=null,watch=0;
const live=()=>S&&car?.id=="race",ti=id=>Race.P[id][0];
const mood_=(a,b=a)=>{A[0].mood=a;A[1].mood=b};
const wins=()=>[0,1].map(k=>S.won.filter(x=>x===k).length);
function bar_(){const s=wins(),m=(k,r)=>el("div","cs"+r,"",mug(A[k].ch,k?"#ff8fa0":"#8ff0cb",{},72),el("span","",String(s[k])));topbar(m(0,""),el("div","cm",S.stage=="end"?"Final":`Race ${S.i+1} of ${LONG}`),m(1," r"))}
const shut=()=>{clearInterval(watch);pg?.remove();pg=null;$("panel").inert=false};

function start(r){
 const f=ME.f,g=r.R.pick([0,1,2,3,4,5].filter(k=>k!==f)),s=S={i:0,stage:"load",won:[],left:0,at:t,n:CH[g].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0]};
 A=[actor(worn(CH[f],myLook()),{mood:"idle",rest:"idle"}),actor(CH[g],{mood:"idle",rest:"idle"})];bar_();
 const get=()=>{view(["h2","","Loading the pages..."],["p","","This takes a few seconds the first time.",{style:"margin-top:8px"}]);fit();
  Race.load().then(()=>{if(S!==s||!live())return;s.pairs=Race.deal(r.R);s.bots=s.pairs.map(([a,b])=>Race.bot(a,b,r.R));s.ways=s.pairs.map(([a,b])=>Race.best(a,b,r.R));ready()},
   ()=>{if(S!==s||!live())return;view(["h2","","The pages did not load"],["p","","Check your internet, then try again.",{style:"margin-top:8px"}]);buttons([["Menu","",home],["Try again","go",get]])})};
 get();
}
function ready(){
 const[a,b]=S.pairs[S.i];S.stage="ready";S.at=t;bar_();mood_("idle");
 const P=el("div","pair_","",el("span","",ti(a)));P.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-label="to"><path d="M3 12h17M13 5l7 7-7 7"/></svg>');P.append(el("span","",ti(b)));
 view(["p","",S.i==0?"Go from the first page to the second. Use only the links.":S.i==LONG-1?"Last race!":"Next race. This one may take longer."]);$("body").append(P);if(Race.HINT[b])$("body").append(el("p","note",`${ti(b)}: ${Race.HINT[b]}`));
 $("live").textContent=`Race ${S.i+1}. Start at ${ti(a)}. Go to ${ti(b)}.`;buttons([["Start the race","go wide",run_]]);
}
function run_(){
 if(!live()||S.stage!="ready")return;audio();const[a]=S.pairs[S.i];S.stage="run";S.way=[a];S.back=[];S.here=a;S.t0=now();S.till=S.t0+SECS*1000;
 hiss(.5,.12,900,.8,"bandpass",0,2600);tone(880,.35,.1,"triangle",.05);tone(1108,.35,.1,"triangle",.05);
 const to=ti(S.pairs[S.i][1]);shut();pg=el("section");pg.id="pg";pg.setAttribute("aria-label","The race");
 pg.append(el("header","","",el("div","to","",el("span","","Go to"),el("b","",to),el("time")),el("div","st","",el("div","heat","",el("i"),el("i"),el("i"),el("span")),el("div","riv"))),el("article"),el("footer","","",el("button","","Back"),el("span")));
 pg.querySelector("article").tabIndex=-1;pg.querySelector("footer button").onclick=()=>{if(S.back.length){tone(330,.08,.1);open_(S.back.pop(),true)}};
 $("game").append(pg);$("panel").inert=true;watch=setInterval(tick_,250);page();tick_();
}
/* text with links, from our own files. It goes in as text, never as markup */
function fill_(p,s){const to=S.pairs[S.i][1];s.split(/(\[\[[^\]]+\]\])/).forEach(x=>{const m=x.match(/^\[\[([^|]+)\|(.+)\]\]$/);if(!m)return p.append(x);const b=el("button","ln"+(m[1]===to?" hit":""),m[2]);b.onclick=()=>{if(live()&&S.stage=="run"){S.back.push(S.here);open_(m[1])}};p.append(b)})}
function page(){
 const id=S.here,[name,wiki,text]=Race.P[id],to=S.pairs[S.i][1],B=pg.querySelector("article"),h=Race.heat(id,to);
 B.replaceChildren(el("h1","",name),...text.split("\n").map(x=>{const p=el("p");fill_(p,x);return p}));
 const a=el("a","",`"${name}" on Wikipedia`),l=el("a","","CC BY-SA 4.0");a.href="https://en.wikipedia.org/wiki/"+encodeURIComponent(wiki.replace(/ /g,"_"));l.href="https://creativecommons.org/licenses/by-sa/4.0/";for(const x of[a,l]){x.target="_blank";x.rel="noopener"}
 const s=el("p","src");s.append("Text from ",a,", shortened and changed by us. Licence: ",l,". We are not connected with Wikipedia.");B.append(s);B.scrollTop=0;B.focus({preventScroll:true});
 const H=pg.querySelector(".heat");H.dataset.h=h;H.querySelector("span").textContent=["","Hot! 1 link away","Warm","Cold"][h];
 pg.querySelector("footer button").disabled=!S.back.length;const n=S.way.length-1;pg.querySelector("footer span").textContent=n?`You have opened ${n} page${n>1?"s":""}.`:"Tap a blue link to open the next page.";
 $("live").textContent=`${name}. ${Race.LEVEL[h]}.`;
}
function open_(id){
 if(!live()||S.stage!="run")return;if(now()>=S.till)return done(null);S.here=id;S.way.push(id);
 if(id===S.pairs[S.i][1])return done(0);hiss(.12,.07,1200,.7,"bandpass",0,2400);tone(620,.06,.09);page();
}
const bot_=()=>{const ms=now()-S.t0;return S.bots[S.i].filter(x=>x[1]<=ms)};
function tick_(){
 if(!live()||S.stage!="run")return shut();const L=S.bots[S.i],B=bot_(),left=max(0,Math.ceil((S.till-now())/1000)),T_=pg.querySelector("time"),x=`${floor(left/60)}:${String(left%60).padStart(2,"0")}`;
 /* the phone may have been asleep: the computer's arrival comes first if it was before the end */
 if(B.at(-1)[0]===S.pairs[S.i][1]&&B.length==L.length)return done(1);if(!left)return done(null);
 if(T_.textContent!==x){T_.textContent=x;T_.className=left<=15?"low":"";if(left<=5)tone(700,.06,.1)}
 const n=B.length-1,r=`${S.n}: ${n} page${n==1?"":"s"}`,R=pg.querySelector(".riv");if(R.textContent!==r)R.textContent=r;
}
/* who: 0 I arrived, 1 they arrived, null time is up */
function done(who){
 const i=S.i,to=S.pairs[i][1],F=Race.far(to),B=bot_(),a=F[S.here]??99,b=F[B.at(-1)[0]]??99,left=max(0,round((S.till-now())/1000));S.stage="show";S.at=t;S.seen=B.map(x=>x[0]);shut();
 const w=who??(a<b?0:b<a?1:-1);S.won[i]=w;if(who===0)S.left+=left;bar_();w<0?mood_("glad"):w?mood_("hurt","won"):mood_("won","hurt");
 const far=k=>k==1?"1 link":k+" links",h=who===0?"You arrived first!":who===1?`${S.n} arrived first!`:w<0?"Time's up. Nobody wins.":w?`Time's up. ${S.n} was closer.`:"Time's up. You were closer!";
 const p=who===0?`You reached ${ti(to)} in ${SECS-left} second${SECS-left==1?"":"s"}.`:a<99?`You were ${far(a)} away from ${ti(to)}.`:"";
 view(["h2","",h],["p","",p,{style:"margin-top:4px"}]);$("live").textContent=h+" "+p;
 $("body").append(lane("You",S.way,"#0d7672",to),lane(S.n,S.seen,"#d3294c",to),lane("One of the shortest ways",S.ways[i],"#a86a00",to));
 w==0?[523,659,784].forEach((f,k)=>tone(f,.2,.13,"triangle",k*.1)):tone(196,.3,.12,"triangle");if(w==0)burst({x:-HW*.46,y:-H*.55,n:18,shape:"star"});
 buttons([[i==LONG-1?"See who won":"Next race","go again_",()=>{if(!live()||S.stage!="show")return;if(++S.i<LONG)return ready();S.i=LONG-1;end()}]]);$("panel").scrollTop=0;
}
/* one train line on the map. A long journey keeps its beginning and its end */
function lane(n,L,c,to){const d=el("div","lane","",el("small","",n)),o=el("ol","way");d.style.setProperty("--c",c);const K=L.length>9?[...L.slice(0,4),null,...L.slice(-4)]:L;o.append(...K.map(x=>el("li",x===to?"end":"","",el("b","",x?ti(x):`${L.length-8} more`))));d.append(o);return d}
function end(){
 S.stage="end";S.at=t;bar_();const[a,b]=wins(),n=S.n;a==b?mood_("glad"):a>b?mood_("won","caught"):mood_("caught","won");
 finale({head:a>b?"You know the way!":a<b?`${n} wins the match!`:"It's a draw!",text:`You ${a}, ${n} ${b}.`,score:a*100+S.left,win:a>b,medal:a>b?a==3?3:a==2?2:1:0,share:"Race from page to page. Same three races. Can you beat me?"});
}

/* --- the picture: a station at night, with the train waiting --- */
function set(g){
 fill(g,lg(g,0,-H,0,20,"#0d1b3a","#3a4f8a"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+60));
 for(let i=0;i<26;i++){const X=((i*97)%100/50-1)*HW,Y=-H+((i*53)%100)/100*H*.45;dot(g,i%4||calm?"#ffffff88":`rgba(255,255,255,${.4+.4*sin(t*2+i)})`,X,Y,i%5?1.300:2.200)}
 const y=-H*.52,W=HW*2+40;fill(g,"#c23a3f",g=>rr(g,-HW-20,y,W,H*.52-20,10));fill(g,"#f3d9a0",g=>g.rect(-HW-20,y+H*.3,W,9));for(let x=-HW+14;x<HW;x+=74)fill(g,"#ffe9a8",g=>rr(g,x,y+16,54,H*.2,8));
 fill(g,"#6d7686",g=>g.rect(-HW-20,-40,W,2000));fill(g,"#ffd24a",g=>g.rect(-HW-20,-40,W,7));
}
function sign(g,s){const z=min(24,HW*2/(s.length*.95+4)),W=min(HW*1.700,s.length*z*.8+44),y=-H*.8;for(const k of[-1,1])fill(g,"#2b3346",g=>g.rect(k*W*.4-3,-H-20,6,H*.2+24));fill(g,"#ffd24a",g=>rr(g,-W/2,y,W,40,8));line(g,"#10243e",3,g=>rr(g,-W/2+4,y+4,W-8,32,6));word(g,s,0,y+20,z,"#10243e",{w:0,base:"middle"})}
function frame_(g,dt){
 if(!S||!A||pg)return;set(g);const x=min(HW*.48,190),sc=min(.9,H/380);A.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,-6,sc)});fill(g,"#6d7686",g=>g.rect(-HW-20,-8,HW*2+40,2000));
 sign(g,S.stage=="ready"||S.stage=="show"?ti(S.pairs[S.i][1]):"Next Station");bits(g,dt);
}
let pa=null;
carriage({id:"race",no:9,name:"Next Station",genre:"A race by links",line:"You start on one page and race to another. Tap the links in the text to get there first.",
 theme:{paper:"#fff3cf",paper2:"#fffaf0",ink:"#10243e",hot:"#d3294c",cool:"#0d7672",good:"#8ff0cb"},
 poster(g,dt){pa=pa||[actor(CH[7],{mood:"think"}),actor(CH[9],{mood:"glad"})];set(g);const x=min(HW*.48,190);pa.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,-6,min(.9,H/380))});fill(g,"#6d7686",g=>g.rect(-HW-20,-8,HW*2+40,2000));sign(g,"Next Station")},
 music:RIDE_TUNE,frame:frame_,start,end(){shut();S=null},key:e=>!!pg});
Race.peek=()=>S;
})()}
/* its own menu, under More games */
function racePage(){
 home();$("line").classList.remove("on");swap(7);const c=carOf("race");$("game").dataset.car="race";Race.load().catch(()=>{});
 view(["h2","","Next Station"],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["1v1","vs computer"],"go wide",()=>{audio();brief("race",()=>enterCar(c),racePage)}],["Back","full",()=>home(true)]],12);
}
