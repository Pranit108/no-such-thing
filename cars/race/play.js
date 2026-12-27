/* ---------- Next Station: race from page to page by the links ---------- */
/* Five races, three minutes each. The first to open the target page wins. If time ends, the player who is closer wins.
   Race 1 is a plain race. In races 2 and 4 each player has three tricks to slow the other down. In races 3 and 5 one player chooses the start and the other chooses the target.
   A match is a list of steps (Race.PLAN): races, and a toss where the pages are chosen. Online every step is two moves, first the host's and then the guest's: what they chose (t), or how their race went (r).
   Each phone times its own race. While it runs, a passing signal says how far a player is, when they arrived and which tricks they used. A player loses when their own clock passes the other's time, so a slow connection doesn't cost anyone a race */
{(()=>{
const{LONG,SECS,PLAN}=Race,ID='#game[data-car="race"] ',ALL=SECS*1000;
/* id: [name, what it does to the other player, how many ms it costs the computer, how long it lasts] */
const TRICKS={fog:["Fog","The page is hard to read",5000,5000],flip:["Upside down","The page turns over",7000,7000],back:["Send back","They go back one page",9000,2500]};
css([`.pair_{display:flex;align-items:center;gap:10px;margin-top:8px;font:400 21px/1.15 "Bowlby One",Impact,sans-serif}`,`.pair_ span{flex:1;background:var(--ink);color:#fff;border-radius:12px;padding:12px 10px;text-align:center;overflow-wrap:anywhere}`,`.pair_ span+span{background:var(--tomato)}`,`.pair_ svg{flex:none;width:26px;height:26px}`,
 `.way{list-style:none;margin:3px 0 0;padding:0;display:flex;flex-wrap:wrap;row-gap:3px;font-size:15px;line-height:1.2}`,`.way li{display:flex;align-items:center}`,`.way li+li::before{content:"";width:12px;height:4px;background:var(--c)}`,`.way b{border:3px solid var(--c);border-radius:11px;padding:2px 8px 3px;background:#fff;color:#1b2430;font-weight:700}`,`.way li.end b{background:var(--c);color:#fff}`,`.lane{margin-top:9px}`,`.lane small{font-size:14px;font-weight:700}`,
 `.std{width:100%;margin-top:10px;border-collapse:collapse;font-size:15px;line-height:1.2}`,`.std th,.std td{padding:6px 8px;text-align:left;border-bottom:2px solid #10243e22}`,`.std th{font-size:14px}`,`.std td.w{font-weight:700;color:var(--teal)}`,
 `.cs{display:flex;align-items:center;gap:7px;background:#10243ee6;border-radius:24px;padding:4px 12px 4px 4px;font:400 20px/1 "Bowlby One",Impact,sans-serif;color:#fff}`,`.cs.r{flex-direction:row-reverse;padding:4px 4px 4px 12px}`,`.cs canvas{width:36px;height:36px;border-radius:50%}`,`.cm{font:700 14px/1.15 Barlow,sans-serif;color:#fff;background:#10243ee6;border-radius:12px;padding:8px 10px;white-space:nowrap}`].map(x=>ID+x).join("\n"));
/* the laptop lies over the picture and the ticket, under the bar at the top */
css(`#pg{position:absolute;z-index:2;inset:0;background:linear-gradient(#10243e,#2b3f66);color:#1b2430;display:flex;flex-direction:column;padding-top:calc(58px + env(safe-area-inset-top,0px))}#pg>*{width:100%;max-width:640px;margin-inline:auto}#pg button{font-family:inherit}
#pg header{flex:none;color:#fff;padding:0 14px 8px;display:grid;grid-template-columns:1fr auto;gap:3px 12px;align-items:center;font-size:15px;line-height:1.2}#pg .to b{display:block;font:400 21px/1.1 "Bowlby One",Impact,sans-serif;color:#ffd24a;overflow-wrap:anywhere}#pg time{font:400 21px/1 "Bowlby One",Impact,sans-serif;font-variant-numeric:tabular-nums;display:block;text-align:right}#pg time.low{color:#ff8fa0}
#pg .heat{display:flex;align-items:center;justify-content:flex-end;gap:5px;font-weight:700;margin-top:5px}#pg .heat i{width:13px;height:13px;border-radius:50%;background:#ffffff33}#pg .heat[data-h="3"] i:nth-child(-n+1){background:#7cc7ff}#pg .heat[data-h="2"] i:nth-child(-n+2){background:#ffc94d}#pg .heat[data-h="1"] i{background:#ff6b57}#pg .heat span{margin-left:2px}#pg .riv{grid-column:1/-1;color:#d5def0}#pg .riv.in{color:#ffb3bf;font-weight:700}
#pg .mid{flex:1;min-height:0;display:flex}#pg aside{display:none}#pg .lap{flex:1;min-width:0;display:flex;flex-direction:column}#pg .scr{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#fff;border:7px solid #171c26;border-radius:16px 16px 0 0;margin:0 8px}
#pg .tabs{flex:none;display:flex;align-items:center;gap:4px;background:#e4e8ef;padding:4px 8px 4px 4px;border-bottom:1px solid #c3cad6}#pg .tabs button{flex:none;width:44px;height:44px;border-radius:12px;background:none;color:#1b2430;display:grid;place-items:center}#pg .tabs button:active{background:#cfd6e2}#pg .tabs button:disabled{opacity:.28}#pg .tabs svg{width:24px;height:24px}#pg .url{flex:1;min-width:0;background:#fff;border-radius:18px;padding:7px 13px;font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pg .clk{flex:none;font-size:14px;font-weight:700;margin-left:4px}
#pg article{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;background:#fff;padding:14px 16px 22px;font-size:18px;font-weight:500;line-height:1.8}#pg h1{font:400 30px/1.15 Georgia,"Noto Serif","Times New Roman",serif;margin:0 0 11px;padding-bottom:6px;border-bottom:1px solid #a2a9b1;overflow-wrap:anywhere}#pg article p{margin:0 0 12px}
#pg .ln{display:inline;font:600 18px/1.25 Barlow,system-ui,sans-serif;color:#1a55c4;background:none;border-radius:4px;padding:4px 1px;text-align:left}#pg .ln:active{background:#cfe0ff}#pg .ln:focus-visible{outline:3px solid #1a55c4}@media(hover:hover){#pg .ln:hover{text-decoration:underline}}
#pg .src{font-size:13.5px;line-height:1.4;color:#56606c;border-top:1px solid #a2a9b1;padding-top:10px;margin-top:16px}#pg .src a{color:#1a55c4;display:inline-block;padding:3px 0}
#pg .base{flex:none;position:relative;background:linear-gradient(#cdd3dd,#9aa3b2);min-height:16px;border-radius:3px 3px 0 0;padding:0 10px calc(5px + env(safe-area-inset-bottom,0px))}#pg .base::before{content:"";display:block;width:84px;height:7px;margin:0 auto;background:#858e9d;border-radius:0 0 8px 8px}
#pg .tr{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:5px 0 3px}#pg .tr p{grid-column:1/-1;margin:0;font-size:14px;font-weight:700;line-height:1.2;text-align:center;color:#10243e}#pg .tr button{min-height:46px;border-radius:10px;background:#10243e;color:#ffd24a;font:700 15px/1.1 Barlow,system-ui,sans-serif;padding:4px 6px}#pg .tr button:disabled{background:#6f7a8c;color:#e4e8ef}
#pg .hitn{position:absolute;left:10px;right:10px;top:62px;margin:auto;width:fit-content;max-width:calc(100% - 20px);background:#d3294c;color:#fff;border-radius:14px;padding:9px 15px;font-size:16px;font-weight:700;line-height:1.2;text-align:center}
#pg[data-fx=fog] article{filter:blur(6px)}#pg[data-fx=flip] article{transform:rotate(180deg)}#pg .cnt{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;text-align:center;font-size:18px;line-height:1.25}#pg .cnt b{display:block;font:400 25px/1.15 Georgia,"Noto Serif","Times New Roman",serif;overflow-wrap:anywhere}#pg .cnt em{font:400 84px/1 "Bowlby One",Impact,sans-serif;color:#d3294c}
#game.side #pg{padding-top:0}#game.side #pg header{padding:8px 16px 6px calc(100% - var(--pw) + 8px)}#game.side #pg>*{max-width:none}#game.side #pg .riv{grid-column:1/-1}
/* on a big screen the way so far stands beside the laptop */
@media(min-width:1180px) and (min-height:600px){#pg aside{display:block;position:absolute;left:calc(50% - 590px);width:250px;top:130px;bottom:20px;overflow-y:auto;color:#fff}#pg aside .way{flex-direction:column;align-items:flex-start;row-gap:0}#pg aside .way li{flex-direction:column;align-items:flex-start}#pg aside .way li+li::before{width:4px;height:9px;margin-left:16px}}
#game:has(#pg) #emoB,#game:has(#pg) #tray{display:none}
#acts .go.rail{background:#10243e;color:#ffd24a;font-size:18px}@media(hover:hover){#acts .go.rail:hover{background:#1c3a61}}`);

/* S: L the online link or null, k the step, i the race, stage "load" "toss" "ready" "count" "run" "wait" "show" "end", pairs[i] start and target, res[i] how it went for [me, them], won[i] 0 me, 1 them, -1 nobody.
   While a race runs: t0 when it began, way every page I was on, back and fwd what the arrows return to, n_ links tapped, used my tricks, got how many of their tricks have hit me, bot the computer's journey */
let S=null,A=null,pg=null,watch=0,saw=null;
const live=()=>S&&car?.id=="race"&&!S.L?.N.left,ti=id=>Race.P[id][0],el_=()=>now()-S.t0;
const mood_=(a,b=a)=>{A[0].mood=a;A[1].mood=b};
const wins=()=>[0,1].map(k=>S.won.filter(x=>x===k).length);
const chaos=()=>Race.KIND[S.i]=="tricks";
/* what I choose in race i: 0 the start, 1 the target. It changes from one such race to the next */
const mine_=(i=S.i)=>((S.L?S.L.role+S.L.g:S.first)+(i==LONG-1))%2;
function bar_(){const s=wins(),m=(k,r)=>el("div","cs"+r,"",mug(A[k].ch,k?"#ff8fa0":"#8ff0cb",{},72),el("span","",String(s[k])));topbar(m(0,""),el("div","cm",S.stage=="end"?"Final":`Race ${S.i+1} of ${LONG}`),m(1," r"))}
const shut=()=>{clearInterval(watch);pg?.remove();pg=null;$("panel").inert=false};
const time_=ms=>{const s=round(ms/1000);return`${s} second${s==1?"":"s"}`},links_=n=>`${n} link${n==1?"":"s"}`;

/* gets the pages, then deals the match from R. Both phones have the same R, so they deal the same */
function begin(s,R,then){
 S=s;bar_();
 const get=()=>{view(["h2","","Loading the pages..."],["p","","This takes a few seconds the first time.",{style:"margin-top:8px"}]);fit();
  Race.load().then(()=>{if(S!==s||!live())return;const used=new Set;s.pairs=Race.deal(R,used);s.pools=Race.KIND.map(k=>k=="choose"?Race.toss(R,used):null);s.R=R;then()},
   ()=>{if(S!==s||!live())return;view(["h2","","The pages did not load"],["p","","Check your internet, then try again.",{style:"margin-top:8px"}]);buttons([["Menu","",home],["Try again","go",get]])})};
 get();
}
const blank_=(L,n)=>({L,n,k:0,i:0,stage:"load",pairs:[],res:[],won:[],left:0,at:t});
function start(r){
 const f=ME.f,g=r.R.pick([0,1,2,3,4,5].filter(k=>k!==f));
 A=[actor(worn(CH[f],myLook()),{mood:"idle",rest:"idle"}),actor(CH[g],{mood:"idle",rest:"idle"})];
 const s=blank_(null,CH[g].n.replace(/^(Professor|Madame|Captain|The Great) /,"").split(" ")[0]);s.first=r.R.int(2);begin(s,r.R,()=>step(0));
}
function step(k){S.k=k;if(k>=PLAN.length)return end();S.i=Race.of(k);PLAN[k]=="t"?toss():ready()}
/* what the other phone last told about this step */
const th=()=>saw&&saw.k===S.k?saw:{};
function tell(){if(!S.L)return;const d={g:S.L.g,k:S.k};if(S.stage!="ready")Object.assign(d,{n:S.n_,h:Race.heat(S.here,S.pairs[S.i][1]),x:S.used,...(S.mine?.ms?{ms:S.mine.ms}:{})});S.told=now();S.L.signal(d)}

/* --- races 3 and 5: one player chooses the start, the other the target --- */
function toss(){
 const w=mine_(),L=S.pools[S.i][w];S.stage="toss";S.at=t;bar_();mood_("think");
 view(["p","",`${S.i==LONG-1?"Last race!":`Race ${S.i+1}.`} You two choose the pages.`],["h2","",w?"Choose the target page":"Choose the start page"],["p","note",`${S.n} chooses the ${w?"start":"target"}.`]);clock(15,()=>chose(S.R.int(4)));
 buttons(L.map((id,k)=>[ti(id),"tile",()=>chose(k)]),2);$("live").textContent=w?"Choose the target page.":"Choose the start page.";
}
function chose(k){
 if(!live()||S.stage!="toss")return;timer=null;S.stage="wait";S.mine={a:"t",k};view(["h2","",`You chose ${ti(S.pools[S.i][mine_()][k])}`],["p","note",`${S.n} is choosing...`]);$("acts").innerHTML="";fit();
 if(S.L){S.L.secret={k:S.k,d:S.mine};sync()}else later(1.4,()=>{if(live()&&S.stage=="wait")made(k,S.R.int(4))});
}
const made=(a,b)=>{const w=mine_();const P=S.pools[S.i];S.pairs[S.i]=[P[0][w?b:a],P[1][w?a:b]];step(S.k+1)};

/* --- a race --- */
function ready(){
 const[a,b]=S.pairs[S.i],w=mine_();S.stage="ready";S.at=t;S.mine=null;Object.assign(S,{way:[a],back:[],fwd:[],here:a,n_:0,used:[],got:0,fx:null});bar_();mood_("idle");
 if(!S.L){S.bot=Race.bot(a,b,S.R);S.btr=chaos()?Race.tricks(S.R):[]}
 const P=el("div","pair_","",el("span","",ti(a)));P.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-label="to"><path d="M3 12h17M13 5l7 7-7 7"/></svg>');P.append(el("span","",ti(b)));
 view(["p","",S.i==0?"Go from the first page to the second. Use only the links.":chaos()?`Tricks race! You can use three tricks to slow ${S.n} down. ${S.n} has them too.`:`You chose the ${w?"target":"start"}. ${S.n} chose the ${w?"start":"target"}.`]);$("body").append(P);if(Race.HINT[b])$("body").append(el("p","note",`${ti(b)}: ${Race.HINT[b]}`));
 $("live").textContent=`Race ${S.i+1}. Start at ${ti(a)}. Go to ${ti(b)}.`;
 if(!S.L)return buttons([["Start the race","go wide",count]]);
 /* online it starts by itself, once both players have had time to read it. A player who doesn't come is not waited for: their own clock starts when they do */
 $("acts").innerHTML="";const p=el("p","note");$("body").append(p);fit();tell();clearInterval(watch);
 watch=setInterval(()=>{if(!live()||S.stage!="ready")return clearInterval(watch);const s=t-S.at,here=th().k===S.k,x=here?"Get ready...":`Waiting for ${S.n}...`;if(p.textContent!==x)p.textContent=x;if(now()-S.told>3000)tell();if(here&&s>4.5||s>25)count()},250);
}
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7"/></svg>';
/* the laptop, with the target and the time above it */
function laptop(){
 shut();pg=el("section");pg.id="pg";pg.setAttribute("aria-label","The race");const B=(n,f)=>{const b=el("button");b.innerHTML=ARROW;b.setAttribute("aria-label",n);b.disabled=true;b.onclick=f;return b},b=B("Back",()=>arrow(S.back,S.fwd)),f=B("Forward",()=>arrow(S.fwd,S.back));f.firstChild.style.transform="scaleX(-1)";
 const base=el("div","base");if(chaos()){const r=el("div","tr","",el("p","",`Slow ${S.n} down. Use each trick once.`));for(const k in TRICKS){const x=el("button","",TRICKS[k][0]);x.dataset.k=k;x.disabled=true;x.title=TRICKS[k][1];x.onclick=()=>trick(k);r.append(x)}base.append(r)}
 pg.append(el("header","","",el("div","to","",el("span","","Go to"),el("b","",ti(S.pairs[S.i][1]))),el("div","","",el("time","","3:00"),el("div","heat","",el("i"),el("i"),el("i"),el("span"))),el("div","riv")),
  el("div","mid","",el("aside"),el("div","lap","",el("div","scr","",el("div","tabs","",b,f,el("div","url"),el("div","clk")),el("article")),base)));
 pg.querySelector("article").tabIndex=-1;$("game").append(pg);$("panel").inert=true;
}
const Q=s=>pg.querySelector(s);
function count(){
 if(!live()||S.stage!="ready")return;audio();S.stage="count";laptop();const[a,b]=S.pairs[S.i],c=el("div","cnt","",el("div","","Start at",el("b","",ti(a))),el("em"),el("div","","Go to",el("b","",ti(b))));Q("article").hidden=true;Q(".scr").append(c);Q(".url").textContent="Get ready";
 const from=now();let was=0;watch=setInterval(()=>{if(!live()||S.stage!="count")return shut();const n=3-floor((now()-from)/800);if(n<1)return go();if(n!==was){was=n;c.querySelector("em").textContent=n;tone(520,.12,.13,"triangle")}},50);
}
const save_=()=>{if(S.L)S.L.secret={k:S.k,t0:S.t0,way:S.way.slice(-200),back:S.back.slice(-60),fwd:S.fwd.slice(-60),n:S.n_,used:S.used,got:S.got}};
function go(){
 S.stage="run";S.t0=now();save_();tell();hiss(.5,.12,900,.8,"bandpass",0,2600);tone(880,.35,.1,"triangle",.05);tone(1108,.35,.1,"triangle",.05);run_();
}
function run_(){clearInterval(watch);Q(".cnt")?.remove();Q("article").hidden=false;watch=setInterval(tick_,200);page();tick_()}
/* text with links, from our own files. It goes in as text, never as markup */
function fill_(p,s){s.split(/(\[\[[^\]]+\]\])/).forEach(x=>{const m=x.match(/^\[\[([^|]+)\|(.+)\]\]$/);if(!m)return p.append(x);const b=el("button","ln",m[2]);b.onclick=()=>{if(live()&&S.stage=="run"){S.back.push(S.here);S.fwd=[];S.n_++;open_(m[1])}};p.append(b)})}
function page(){
 const id=S.here,[name,wiki,text]=Race.P[id],h=Race.heat(id,S.pairs[S.i][1]),B=Q("article");
 B.replaceChildren(el("h1","",name),...text.split("\n").map(x=>{const p=el("p");fill_(p,x);return p}));
 const a=el("a","",`"${name}" on Wikipedia`),l=el("a","","CC BY-SA 4.0");a.href="https://en.wikipedia.org/wiki/"+encodeURIComponent(wiki.replace(/ /g,"_"));l.href="https://creativecommons.org/licenses/by-sa/4.0/";for(const x of[a,l]){x.target="_blank";x.rel="noopener"}
 const s=el("p","src");s.append("Text from ",a,", changed by us, with some paragraphs of our own. Licence: ",l,". We are not connected with Wikipedia.");B.append(s);B.scrollTop=0;B.focus({preventScroll:true});
 const H=Q(".heat");H.dataset.h=h;H.querySelector("span").textContent=["","Hot","Warm","Cold"][h];Q(".url").textContent=name;Q(".clk").textContent=links_(S.n_);
 const[b,f]=pg.querySelectorAll(".tabs button");b.disabled=!S.back.length;f.disabled=!S.fwd.length;Q("aside").replaceChildren(lane("Your way",S.way,"#ffd24a",""));Q("aside").scrollTop=9999;
 $("live").textContent=`${name}. ${Race.LEVEL[h]}.`;
}
function arrow(from,to){if(live()&&S.stage=="run"&&from.length){tone(330,.08,.1);to.push(S.here);open_(from.pop())}}
/* the time after which it is too late: when the other player arrived, or three minutes */
const last_=()=>min(ALL,S.L?th().ms||ALL:botIn()||ALL);
const botIn=()=>{const x=S.bot.at(-1);return x[0]===S.pairs[S.i][1]?x[1]:0};
function open_(id){
 const ms=el_();if(ms>=last_())return finish(0);S.here=id;S.way.push(id);
 if(id===S.pairs[S.i][1])return finish(max(1,ms));hiss(.12,.07,1200,.7,"bandpass",0,2400);tone(620,.06,.09);page();save_();tell();
}
function trick(k){
 if(!live()||S.stage!="run"||!chaos()||S.used.includes(k))return;S.used.push(k);tone(700,.1,.12,"square");Q(`[data-k=${k}]`).disabled=true;Q(".tr p").textContent=`You used ${TRICKS[k][0]} on ${S.n}!`;
 if(S.L){save_();tell()}else S.bot=Race.delay(S.bot,el_(),TRICKS[k][2]);
}
/* one of their tricks lands on me. With no page to go back to, it is fog instead */
function hit(k){
 if(k=="back"&&!S.back.length)k="fog";const q=TRICKS[k];tone(160,.3,.16,"sawtooth");S.fx={till:now()+q[3]};pg.dataset.fx=k;Q(".hitn")?.remove();Q(".scr").append(el("div","hitn",k=="back"?`${S.n} sent you back one page!`:`${S.n} used ${q[0]}!`));$("live").textContent=`${S.n} used ${q[0]}.`;
 if(k=="back"){S.fwd.push(S.here);S.here=S.back.pop();S.way.push(S.here);page();tell()}save_();
}
const bot_=()=>S.bot.filter(x=>x[1]<=el_());
function tick_(){
 if(!live()||S.stage!="run")return shut();const ms=el_(),left=max(0,Math.ceil((ALL-ms)/1000)),T_=Q("time"),x=`${floor(left/60)}:${String(left%60).padStart(2,"0")}`;
 /* the phone may have been asleep: an arrival before the end counts first */
 if(ms>=last_())return finish(0);
 if(T_.textContent!==x){T_.textContent=x;T_.className=left<=15?"low":"";if(left<=5)tone(700,.06,.1)}
 const o=S.L?th():null,B=o?null:bot_(),n=o?o.n||0:B.length-1,h=o?o.h||3:Race.heat(B.at(-1)[0],S.pairs[S.i][1]),r=o&&o.n==null?`${S.n} is starting...`:`${S.n}: ${links_(n)}, ${["","hot","warm","cold"][h]}`,R=Q(".riv");if(R.textContent!==r){R.textContent=r;R.classList.toggle("in",h==1)}
 if(chaos()){const L=o?o.x||[]:S.btr.filter(x=>x[0]<=ms).map(x=>x[1]);if(S.got<L.length&&!S.fx)hit(L[S.got++]);for(const b of pg.querySelectorAll(".tr button"))b.disabled=S.used.includes(b.dataset.k)||b.dataset.k=="back"&&!n}
 if(S.fx&&now()>S.fx.till){S.fx=null;delete pg.dataset.fx;Q(".hitn")?.remove()}
 if(S.L&&now()-S.told>4000)tell();
}
/* my race is over. ms: when I arrived, or 0 */
function finish(ms){
 S.mine={a:"r",ms:round(ms),n:S.n_,w:short_(S.way)};S.stage="wait";shut();
 if(!S.L){const B=S.bot.filter(x=>x[1]<=(ms||last_())),b=botIn();S.res[S.i]=[S.mine,{ms:!ms&&b&&b<=el_()?b:0,n:B.length-1,w:B.map(x=>x[0])}];return show()}
 S.L.secret={k:S.k,d:S.mine};view(["h2","",ms?`You reached ${ti(S.pairs[S.i][1])}!`:th().ms?`${S.n} is there!`:"Time's up."],["p","note",`Waiting for ${S.n}...`]);$("acts").innerHTML="";fit();mood_("wait");
 tell();watch=setInterval(()=>{if(!live()||S.stage!="wait")return clearInterval(watch);if(now()-S.told>3000)tell()},500);sync();
}
/* a very long way keeps its beginning and its end */
const short_=w=>w.length>50?[...w.slice(0,20),...w.slice(-30)]:w;
/* who won: the one who arrived first, or else the one who is closer */
function judge(i){const[a,b]=S.res[i],F=Race.far(S.pairs[i][1]),d=x=>x.ms?0:F[x.w.at(-1)]??99;S.won[i]=a.ms&&b.ms?a.ms<b.ms?0:b.ms<a.ms?1:-1:d(a)<d(b)?0:d(b)<d(a)?1:-1;return[d(a),d(b)]}
function show(){
 clearInterval(watch);const i=S.i,to=S.pairs[i][1],[a,b]=S.res[i],[da]=judge(i),w=S.won[i],n=S.n;S.stage="show";S.at=t;if(a.ms)S.left+=round((ALL-a.ms)/1000);bar_();w<0?mood_("glad"):w?mood_("hurt","won"):mood_("won","hurt");
 const h=a.ms||b.ms?w<0?"You arrived together!":w?`${n} arrived first!`:"You arrived first!":w<0?"Time's up. Nobody wins.":w?`Time's up. ${n} was closer.`:"Time's up. You were closer!";
 const p=a.ms?`You reached ${ti(to)} in ${time_(a.ms)}.`:da<99?`You were ${links_(da)} away from ${ti(to)}.`:"";
 view(["h2","",h],["p","",p,{style:"margin-top:4px"}]);$("live").textContent=h+" "+p;const sum=(x,r)=>`${x}: ${links_(r.n)}${r.ms?", "+time_(r.ms):""}`;
 $("body").append(lane(sum("You",a),a.w,"#0d7672",to),lane(sum(n,b),b.w,"#d3294c",to),lane("One of the shortest ways",Race.best(...S.pairs[i],seeded("way"+S.pairs[i])),"#a86a00",to));
 w==0?[523,659,784].forEach((f,k)=>tone(f,.2,.13,"triangle",k*.1)):tone(196,.3,.12,"triangle");if(w==0)burst({x:-HW*.46,y:-H*.55,n:18,shape:"star"});
 const k=S.k;let gone=false;const next=()=>{if(gone||!live()||S.stage!="show"||S.k!==k)return;gone=true;step(k+1);if(S.L)sync()};buttons([[i==LONG-1?"See who won":"Next race","go again_",next]]);$("panel").scrollTop=0;if(S.L)later(20,next);
}
/* one train line on the map */
function lane(n,L,c,to){const d=el("div","lane","",el("small","",n)),o=el("ol","way");d.style.setProperty("--c",c);const K=L.length>9?[...L.slice(0,4),null,...L.slice(-4)]:L;o.append(...K.map(x=>el("li",x===to?"end":"","",el("b","",x?ti(x):`${L.length-8} more`))));d.append(o);return d}
function end(){
 S.stage="end";S.i=LONG-1;S.at=t;bar_();const[a,b]=wins(),n=S.n;a==b?mood_("glad"):a>b?mood_("won","caught"):mood_("caught","won");
 const T=el("table","std"),row=(h,...c)=>{const r=el("tr");r.append(...c.map(([x,w])=>el(h,w?"w":"",x)));T.append(r)},how=(i,k)=>{const r=S.res[i][k];return[r.ms?`${round(r.ms/1000)} s, ${links_(r.n)}`:S.won[i]===k?"Closer":"Not there",S.won[i]===k]};
 row("th",["Race"],["You"],[n]);for(let i=0;i<LONG;i++)row("td",["To "+ti(S.pairs[i][1])],how(i,0),how(i,1));
 const head=a>b?"You know the way!":a<b?`${n} wins the match!`:"It's a draw!",text=`You ${a}, ${n} ${b}.`,extra=[T];
 if(S.L){S.L.finish(a,b);return finaleNet({head,text,extra})}
 finale({head,text,extra,score:a*100+S.left,win:a>b,medal:a>b?a>3?3:a==3?2:1:0,share:"Race from page to page by the links. Can you beat me?"});
}

/* --- online --- */
const ids=(w,n)=>Array.isArray(w)?w.slice(0,n).filter(x=>typeof x=="string"&&/^[a-z0-9]{1,40}$/.test(x)):[],num=(x,m)=>cl(x|0,0,m);
const clean_=d=>!d||typeof d!="object"?null:d.a=="t"?{a:"t",k:num(d.k,3)}:d.a=="r"?{a:"r",ms:num(d.ms,ALL),n:num(d.n,999),w:ids(d.w,50)}:null;
/* a result as this phone believes it: only real pages, and nobody has arrived who is not at the target */
const sound=(d,i)=>{const w=(d.w||[]).filter(x=>Object.hasOwn(Race.P,x)),W=w.length?w:[S.pairs[i][0]];return{ms:W.at(-1)===S.pairs[i][1]?d.ms||0:0,n:d.n||0,w:W}};
/* reads step k from the moves, once both players have made theirs */
function read_(M,k){
 const[a,b]=M.slice(k*2,k*2+2).map(m=>m.d),L=S.L,me=L.role?b:a,you=L.role?a:b;
 if(PLAN[k]=="t"){const i=Race.of(k),w=mine_(i),P=S.pools[i];S.pairs[i]=[P[0][(w?you:me).k||0],P[1][(w?me:you).k||0]]}else{const i=Race.of(k);S.res[i]=[sound(me,i),sound(you,i)];judge(i)}
}
function sync(){
 if(!live()||!S.L||S.stage=="load")return;const L=S.L,M=L.moves,n=M.length,k=n>>1,x=L.secret;
 if(x&&x.d&&x.k===k&&n%2===L.role)return L.send(x.d);
 if(S.stage=="wait"&&k>S.k){read_(M,S.k);PLAN[S.k]=="t"?step(S.k+1):show()}
}
function startNet_(L){
 saw=null;A=[actor(worn(CH[L.faces[0]],myLook()),{mood:"idle",rest:"idle"}),actor(worn(CH[L.faces[1]],peerLook()),{mood:"idle",rest:"idle"})];
 begin(blank_(L,L.names[1]),seeded("race"+L.seed),()=>{
  /* after a reload, carry on where this phone was. The clock of a running race never stopped */
  const M=L.moves,done=min(PLAN.length,M.length>>1),x=L.secret;for(let k=0;k<done;k++)read_(M,k);S.stage="next";
  if(!x||x.k!==done||done>=PLAN.length)return step(done),sync();
  S.k=done;S.i=Race.of(done);
  if(x.d){S.stage="wait";S.mine=x.d;S.way=x.d.w||[""];S.here=S.way.at(-1);S.n_=x.d.n||0;S.used=[];bar_();view(["h2","","Welcome back"],["p","note",`Waiting for ${S.n}...`]);fit();if(x.d.a=="r"){tell();watch=setInterval(()=>{if(!live()||S.stage!="wait")return clearInterval(watch);if(now()-S.told>3000)tell()},500)}return sync()}
  Object.assign(S,{stage:"run",t0:x.t0,way:x.way,back:x.back,fwd:x.fwd,here:x.way.at(-1),n_:x.n,used:x.used,got:x.got,fx:null,mine:null,told:0});bar_();laptop();run_();
 });
}
function heard(d){
 if(!S?.L||!d||d.g!==S.L.g||!Number.isInteger(d.k))return;saw={k:d.k,n:d.n==null?null:num(d.n,999),h:cl(d.h|0,0,3),ms:num(d.ms,ALL),x:(Array.isArray(d.x)?d.x:[]).filter((x,i,L)=>Object.hasOwn(TRICKS,x)&&L.indexOf(x)===i)};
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
carriage({id:"race",ready:[LONG+" races",SECS,SECS],no:9,name:"Next Station",genre:"A race by links",line:"You start on one page and race to another. Tap the links in the text to get there first.",
 theme:{paper:"#fff3cf",paper2:"#fffaf0",ink:"#10243e",hot:"#d3294c",cool:"#0d7672",good:"#8ff0cb"},
 poster(g,dt){pa=pa||[actor(CH[7],{mood:"think"}),actor(CH[9],{mood:"glad"})];set(g);const x=min(HW*.48,190);pa.forEach((a,k)=>{a.step(dt);a.draw(g,k?x:-x,-6,min(.9,H/380))});fill(g,"#6d7686",g=>g.rect(-HW-20,-8,HW*2+40,2000));sign(g,"Next Station")},
 music:RIDE_TUNE,frame:frame_,start,end(){shut();S=null},key:e=>!!pg,
 versus:{dare:"Race me from one page to another, using only the links. Play me at Next Station:",rounds:false,clean:clean_,start:startNet_,sync,signal:heard}});
Race.peek=()=>S;
})()}
/* its own menu, under More games */
function racePage(){
 home();$("line").classList.remove("on");swap(7);const c=carOf("race");$("game").dataset.car="race";Race.load().catch(()=>{});
 view(["h2","","Next Station"],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Play a friend","Send one link"],"go half hot",ONLINE?()=>{audio();invite("race")}:SITE],[["1v1","vs computer"],"go half",()=>{audio();brief("race",()=>enterCar(c),racePage)}],["Back","full",()=>home(true)]],12);
}
