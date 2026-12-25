/* NOT THEM, the flow. The whole night is planned by RULES.plan before the first tunnel; this file only plays it.
   S (see data.js and MODES.md) is what the picture reads. One addition: S.black 0..1, the dark in the middle of a tunnel. */
{(()=>{ /* a room of its own: functions declared in a bare block would leak out and replace the engine's */
const R_=()=>Sleeper.RULES,sfx=(k,...a)=>{try{return Sleeper.sfx?.[k]?.(...a)}catch(e){console.error("sleeper sound",k,e)}};
const HOW="Look at the person. Go through the tunnel. Then look again.";
let S={},G=null,P=null,scr=0,pick_=null,mut=null,words=[],late=[],tongue="normal",H_=null,X_=null,asked=false,lastSay="Still them",heldAt=0,goal={light:1,black:0},medal_=0,dawned=false,enc=-1;
const KEY="nst-sleeper",mem=()=>{const m=store(KEY),o=m&&typeof m=="object"&&!Array.isArray(m)?m:{};return{gentle:typeof o.gentle=="boolean"?o.gentle:calm,found:o.found&&typeof o.found=="object"&&!Array.isArray(o.found)?o.found:{}}};
const NAME=i=>CH[i].n,twistAt=id=>R_().byId(id);
/* a step in the story: anything still waiting from the one before is dropped */
const step=f=>{scr++;$("acts").replaceChildren();f()};
const wait=(s,f)=>{const k=scr;later(s,()=>{if(k===scr)f()})};
/* | is a silence: letters nobody can see */
const HUSH="\uFEFF",pace=s=>s.replace(/ ?\| ?/g," "+HUSH.repeat(26));
const plain=s=>s.replace(/[*|]/g,"").replace(/\s+/g," ").trim();
function line(a,txt,done){const k=scr;say(a,pace(txt),()=>{if(k===scr)done&&done()});$("live").textContent=a.ch.n+": "+plain(txt)}
/* the voice that belongs to nobody */
function tell(head,txt,done){line({ch:{n:head,pitch:100,voice(){}},talk:0,mood:"",rest:""},txt,done)}
const fact=(who,st,f)=>Sleeper.WHO[who].st[st].f[f];
const put=(s,w)=>{const o=s.replaceAll("{}",w);return o[0].toUpperCase()+o.slice(1)};
const mark=w=>"*"+w+"*";

/* ---------- people ---------- */
function person_(who,mood="sleeper_study",v="normal"){
 const a=actor(Sleeper.voiced?Sleeper.voiced(CH[who],v):CH[who],{mood,rest:mood});tongue=v;return a}
function seat(who,mood,v){S.actor=who==null?null:person_(who,mood,v);S.ch=who==null?null:CH[who];S.second=null;S.wild=null;S.twist=null;S.reveal=false}
const feel=(m,a=S.actor)=>{if(a){a.mood=a.rest=m}};
/* small words that hang next to the mouth while you make up your mind */
function mutterOn(list,o={}){mut={list,o,i:0,next:t+.5}}
function mutterStep(){
 const a=S.actor;if(!mut||!a||typing||t<mut.next)return;const o=mut.o,w=o.same?mut.list[0]:mut.list[mut.i++%mut.list.length];
 const d=cl(Sleeper.mutter&&!o.silent?Sleeper.mutter(CH[S.who]||a.ch,tongue,.4)||.8:.8,.6,1.300);mut.talk=[t,t+d];mut.next=t+d+1.100;if(!o.silent)words.push({w,at:t,x:random()*16-8});
}
/* does the mouth move right now? The wrong ones answer differently */
function lips(){
 const a=S.actor;if(!a)return;const id=S.twist?.id,q=typing&&typing.spans[min(typing.i,typing.spans.length-1)];
 let k=0;if(typing&&speaker===a)k=q&&q.textContent==HUSH?0:1;else if(!typing&&mut?.talk&&t>=mut.talk[0]&&t<mut.talk[1])k=1;
 late.push([t,k]);while(late.length>2&&late[1][0]<t-.65)late.shift();
 if(id=="voice_only")k=0;if(id=="mouth_late")k=late[0][0]<=t-.6?late[0][1]:0;a.talk=k;
}

/* ---------- the bar at the top ---------- */
function bar(){
 const c=el("span","sl-c","",...[0,1,2].map(i=>el("i",i<G.candles?"":"out")));c.setAttribute("role","img");c.setAttribute("aria-label",`${G.candles} of 3 candles lit`);
 topbar(el("b","sl-h",enc>=0?"After":Sleeper.HOURS[min(6,S.hour)].h),c,el("b","sl-p",G.score.toLocaleString()));
}

/* ---------- before the ride ---------- */
function title(){
 step(()=>{const m=mem();run.safe=true;S={phase:"title"};G=null;words=[];mut=null;topbar();Sleeper.gentle=m.gentle;Sleeper.hour=0;
  const n=Object.keys(m.found).filter(twistAt).length,seg=el("div","sl-seg");seg.setAttribute("role","radiogroup");seg.setAttribute("aria-label","How frightening");
  const L=[["Creepy","Lights fail. Things come closer.",false],["Gentle","No sudden sounds or jumps.",true]].map(([a,b,v])=>{const x=el("button","",a,el("small","",b));x.setAttribute("role","radio");x.setAttribute("aria-checked",m.gentle===v);x.onclick=()=>{m.gentle=Sleeper.gentle=v;store(KEY,m);L.forEach(([y,w])=>y.setAttribute("aria-checked",w===v));v?sfx("lamp",true):sfx("knock",2)};return[x,v]});
  seg.append(...L.map(x=>x[0]));
  view(["h2","","Is that still them?"],["p","",HOW+" Stay awake until six.",{style:"margin-top:5px"}]);$("body").append(seg);
  buttons([["Its notebook"+(n?` (${n})`:""),"",()=>book(title)],["Sit down","go",()=>{audio();begin()}]],2)});
}
/* everything that has ever fooled you or failed to */
function book(back){
 step(()=>{const f=mem().found,L=Sleeper.TWISTS.filter(w=>f[w.id]);view(["h2","","Its notebook"],["p","note",L.length?`Found so far: ${L.length} of ${Sleeper.TWISTS.length}. The handwriting is getting better.`:"Empty. Catch it doing something wrong and it writes it down here."]);
  if(L.length)$("body").append(el("ul","sl-notes","",...L.map(w=>el("li","",Sleeper.FOUND[w.id][1]))));buttons([["Close it","go",back]])});
}
function begin(){
 run.safe=false;P=R_().plan(run.R,{drawn:Sleeper.drawn});G=R_().begin();const g=mem().gentle;Sleeper.gentle=g;enc=-1;dawned=false;medal_=0;lastSay="Still them";
 let you=ME.f|0;S={phase:"sit",hour:0,candles:3,near:0,gentle:g,you,light:0,clock:0,actor:null,black:1};goal={light:0,black:1};hour(0);
}
const youFor=who=>who===(ME.f|0)?(who+3)%6:ME.f|0;

/* ---------- one hour ---------- */
function hour(h){
 step(()=>{H_=P.hours[h];G.hour=h;S.hour=h;Sleeper.hour=h;S.clock=h*60;S.near=R_().near(G.candles,h);S.twist=null;S.reveal=false;mut=null;asked=false;goal={light:0,black:1};bar();view(["p","sl-dark"," "]);buttons([]);sfx("clock",h>=2);sfx("strike",h==0?3:h==1?3:min(h-1,4));
  if(h==4&&!S.gentle)sfx("steps",6);
  wait(.8,()=>tell(Sleeper.HOURS[h].h,Sleeper.HOURS[h].say,()=>wait(1,H_.wild=="conductor"?conductor:sit)))});
}
function sit(){
 step(()=>{const{who,story,h,look}=H_;S.phase="sit";S.you=youFor(who);S.who=who;seat(who);goal={light:1,black:0};
  const go=()=>{const wild=H_.wild,W={two,empty,notunnel,you,kind};W[wild]?W[wild]():round(0)};
  wait(.7,()=>line(S.actor,Sleeper.WHO[who].st[story].say,()=>{const k=scr;const go1=()=>{if(k===scr)step(go)};
   if(h==0)$("body").append(el("p","note","Remember their face, the room and what they said."));buttons([["I've had a good look","go",go1]]);clock(look+1.500,go1)}))});
}
/* black glass, noise, then light. at: called in the dark. then: when the light is back */
function tunnel(secs,at,then,o={}){
 timer=null;S.phase="tunnel";S.reveal=false;mut=null;speaker=null;goal={light:0,black:0};setTun(true);sfx("tunnel",true);view(["p","sl-dark"," "]);buttons([]);
 const txt=o.say??"";if(!S.gentle&&S.hour>=2&&random()<.45){wait(.5,()=>{S.scare={at:t,kind:"near"};sfx("near",S.near)})}
 wait(.75,()=>{goal.black=1;if(txt){$("body").firstChild.textContent=txt;$("live").textContent=txt}});
 wait(max(1.500,secs*.7),()=>{at();S.scare=null});
 wait(secs,()=>{setTun(false);sfx("tunnel",false);S.phase="back";goal={light:o.dark?.0:1,black:0};if(!o.dark)sfx("lamp",true);wait(S.hour>2?.9:.55,then)});
}

/* ---------- an ordinary return ---------- */
function words_(X){
 const c=Sleeper.WHO[H_.who],id=X.twist,f=fact(H_.who,H_.story,X.fact),hurt=G.doubted.includes(H_.who);
 const open=hurt?c.cold[X.open%2]:c.open[X.open],back=put(f.back,mark(f.t));
 if(id=="silent")return". . . . . . . . .";
 if(id=="stuck")return`${open} | ${open} | ${open}`;
 if(id=="echo")return`"${lastSay}." | *${lastSay}.*`;
 if(id=="we")return c.we;if(id=="never_met")return c.met;
 if(id=="wrong_name")return open+" "+put(c.name,mark(Sleeper.WHO[X.name].nm));
 if(id=="fact_swap")return open+" "+put(f.back,mark(f.x));
 if(id=="stolen"){const z=fact(X.from.who,X.from.story,X.from.fact);return put(z.back,mark(z.t))}
 /* now and then the real one says their name too, so that a name alone proves nothing */
 if(X.mm%6==0&&!hurt)return open+" "+put(c.name,mark(c.nm));
 return open+" "+back;
}
function round(i){
 step(()=>{const X=X_=H_.rounds[i],c=Sleeper.WHO[H_.who];
  tunnel(X.tunnel,()=>{seat(H_.who,G.doubted.includes(H_.who)?"sleeper_cold":"sleeper_study",(Sleeper.voiceFor||{})[X.twist]||"normal");if(X.twist)S.twist={id:X.twist,k:1};sfx("twist",X.twist)},()=>{
   const id=X.twist,txt=X.line=words_(X);S.ask=true;
   line(S.actor,txt,()=>{S.phase="judge";
    mutterOn(id=="echo"?[lastSay.toLowerCase()]:id=="we"?["we","us","we"]:id=="stuck"?[c.mm[X.mm%5]]:c.mm.map((_,j)=>c.mm[(j+X.mm)%5]),{same:id=="stuck"||id=="echo",silent:id=="silent"});
    choose(X.time,X.line,v=>settle(v,i))})},{say:Sleeper.DARK[X.dark]})});
}
/* the decision. The clock stops while they answer your question */
function choose(secs,txt,done){
 const k=scr;let left=1,over=false;const end=v=>{if(over||k!==scr)return;over=true;left=timer?cl(1-(t-timer.at)/timer.secs):left;timer=null;lastSay=v=="not"?"Not them":"Still them";S.ask=false;done({v,left})};
 const f=fact(H_.who,H_.story,1-X_.fact);
 const ticket=ans=>{const L=[["p","",CH[H_.who].n,{id:"who"}]];if(!ans)L.push(["p","tight","",{id:"say"}]);else L.push(["p","note","",{id:"say0"}],["p","sl-q",`You: ${f.q}`],["p","tight","",{id:"say"}]);view(...L);rich(ans?$("say0"):$("say"),txt);if(ans)rich($("say"),ans);
  buttons([["Still them","real",()=>end("same")],[[asked?"Asked":"Ask",asked?"":"once an hour"],"sl-ask",ask],["Not them","fake",()=>end("not")]],3);$("acts").style.gridTemplateColumns="minmax(0,5fr) minmax(0,3.4fr) minmax(0,5fr)";$("a1").disabled=asked;
  clock(secs,()=>end("same"));timer.at-=(1-left)*secs;fit()};
 const ask=()=>{if(asked||over)return;left=cl(1-(t-timer.at)/timer.secs);timer=null;asked=true;const id=X_.twist,m=mut;mut=null;
  const a=id=="silent"?". . . . .":id=="stuck"?txt.split(" | ")[0]:id=="echo"?`"${f.q}" | *${f.q}*`:put(f.ans,mark(X_.slip?f.x:f.t));
  view(["p","sl-q",`You: ${f.q}`]);buttons([]);wait(.7,()=>line(S.actor,a,()=>{mut=m;if(m)m.next=t+.8;ticket(a)}))};
 ticket(null);
}
/* *stars* without the typing */
function rich(p,s){p.textContent="";plain_(s).split(/(\*[^*]+\*)/).forEach(x=>{if(x)p.append(x[0]=="*"?el("b","",x.slice(1,-1)):x)})}
const plain_=s=>s.replace(/ ?\| ?/g," ");
const pts=r=>{const L=[`+${r.base}`];if(r.speed)L.push(`${r.speed} for speed`);if(r.extra)L.push(`${r.extra} for ${G.streak} in a row`);return L.join(", ")};
function loseCandle(){S.candles=G.candles;S.near=R_().near(G.candles,S.hour);sfx("candle");bar();if(G.candles==1)sfx("heart",62);if(!S.gentle)wait(1.200,()=>{S.scare={at:t,kind:"near"};sfx("near",S.near)})}

function settle({v,left},i){
 const X=X_,id=X.twist,truth=id?"not":"same",r=R_().answer(G,{truth,choice:v,left,h:enc>=0?2:S.hour,who:H_.who,id});
 step(()=>{mut=null;sfx("twist",null);S.candles=G.candles;const c=Sleeper.WHO[H_.who],a=S.actor,on=()=>next(i,!!id);
  if(r.ok&&!id){S.phase="right";feel("sleeper_relief");sfx("right",G.streak);bar();line(a,c.glad[X.react],()=>{note(pts(r));more(on)});return}
  if(r.ok){S.phase="right";feel("sleeper_found");sfx("right",G.streak);bar();found(id);const w=twistAt(id),q=Sleeper.FOUND[id][0];
   wait(.7,()=>quip(a,q,()=>{note(w.say+" "+pts(r));more(on)}));return}
  S.phase="wrong";
  if(!id){/* somebody real. Nothing happens for a moment, and that is the worst part */
   feel("sleeper_doubted");view(["p","sl-dark"," "]);buttons([]);sfx("still",3);wait(1.900,()=>{sfx("hurt",CH[H_.who]);loseCandle();line(a,c.hurt[X.react],()=>{note("Nothing was different. It was really them.");more(on,"Say sorry")})});return}
  feel("sleeper_fooled");sfx("wrong");loseCandle();wait(.5,()=>quip(a,Sleeper.FOOLED[X.quip],()=>more(()=>reveal(i),"What did I miss?"))) });
}
const quip=(a,q,done)=>q[0]==">"?tell(a.ch.n,q.slice(1),done):line(a,q,done);
const note=s=>{const p=el("p","note",s);$("body").append(p);$("live").textContent+=" "+s;fit()};
const more=(f,label="Go on")=>{const k=scr;buttons([[label,"go",()=>{if(k===scr)f()}]])};
function found(id){const m=mem();if(!m.found[id]){m.found[id]=1;store(KEY,m)}}
/* before and after, side by side */
function reveal(i){
 step(()=>{const X=X_,id=X.twist,w=twistAt(id);sfx("reveal");found(id);const drawn=w.where!="voice"&&w.where!="fact";feel("sleeper_study");if(drawn){S.reveal=true;S.spot=w.spot}
  view(["p","","What was different",{id:"who"}],["p","sl-say",w.say]);if(!drawn)$("body").append(pairOf(id,X));$("live").textContent=w.say;more(()=>{S.reveal=false;next(i,true)})});
}
function pairOf(id,X){
 const f=fact(H_.who,H_.story,X.fact);let[a,b]=Sleeper.VS[id]||(id=="fact_swap"?[f.t,f.x]:id=="wrong_name"?[NAME(H_.who),Sleeper.WHO[X.name].nm]:["Their own story",`${NAME(X.from.who)}'s story`]);return vs(a,b)}
const vs=(a,b)=>el("div","sl-vs","",el("div","",el("small","","Before"),el("p","",a)),el("div","",el("small","","After"),el("p","",b)));

/* what the real one says when they come back and you've been talking to something else */
const BACK=[["washing my hands","The door opens. {} comes back in."],["","The lamp blinks. {} is in the seat, and looks the way {} should."],["","{} steps in from the corridor and doesn't ask who you were talking to."],["","Under the coats, {} wakes up. \"Did I miss anything?\""]];
function next(i,copy){
 if(G.candles<=0)return lost();if(enc>=0)return again();
 const j=i+1;if(j<H_.rounds.length){if(!copy)return round(j);
  return step(()=>{goal={light:0,black:1};sfx("creak");wait(.7,()=>{seat(H_.who,G.doubted.includes(H_.who)?"sleeper_cold":"sleeper_study");goal={light:1,black:0};S.phase="sit";const n=NAME(H_.who).replace(/^The /,"the "),s=BACK[X_.mm%4][1].replaceAll("{}",n);
   tell(Sleeper.HOURS[S.hour].h,s[0].toUpperCase()+s.slice(1),()=>{const k=scr,g=()=>{if(k===scr)round(j)};buttons([["Next tunnel","go",g]]);clock(4.500,g)})})})}
 if(H_.wild=="dark"&&!H_.did){H_.did=true;return dark()}
 endHour();
}
function endHour(){if(G.candles<=0)return lost();const h=S.hour+1;h>6?dawn():hour(h)}
/* a strange hour ends with a line, a small note and the next hour */
const close_=(a,txt,small,then=endHour)=>quip(a,txt,()=>{if(small)note(small);more(then)});
const strangeAnswer=(truth,choice,left,id=null)=>{const r=R_().answer(G,{truth,choice,left,h:S.hour,who:H_.who,id});S.candles=G.candles;if(r.ok){S.phase="right";sfx("right",G.streak);bar()}else{S.phase="wrong";sfx("wrong");loseCandle()}return r};
/* choices with a clock. list: [label,class,value]; a silence counts as the value `none` */
function options(list,secs,none,done,cols){
 const k=scr;let over=false;const end=v=>{if(over||k!==scr)return;over=true;const left=timer?cl(1-(t-timer.at)/timer.secs):0;timer=null;done(v,left)};
 buttons(list.map(([l,c,v])=>[l,c,()=>end(v)]),cols||list.length);clock(secs,()=>end(none));fit();
}

/* ---------- the strange hours ---------- */
function two(){
 const w=H_.w,f=fact(H_.who,H_.story,w.fact),c=Sleeper.WHO[H_.who];
 tunnel(w.tunnel,()=>{seat(H_.who);S.wild="two";S.second=person_(H_.who)},()=>{
  const L=S.actor,R=S.second,li=k=>put(f.back,mark(k===w.side?f.t:f.x));
  tell(Sleeper.HOURS[S.hour].h,"Two of them come back.",()=>wait(.8,()=>line(L,li(0),()=>wait(.7,()=>line(R,li(1),()=>{S.phase="judge";
   view(["p","","One of these is them.",{id:"who"}],["p","sl-two","",{id:"l0"}],["p","sl-two","",{id:"l1"}]);rich($("l0"),"Left: "+li(0));rich($("l1"),"Right: "+li(1));
   options([["The left one","real",0],["The right one","real",1]],w.time,-1,(v,left)=>step(()=>{const r=strangeAnswer(w.side,v,left),copy=w.side?L:R,real=w.side?R:L;feel(r.ok?"sleeper_relief":"sleeper_doubted",real);feel(r.ok?"sleeper_found":"sleeper_fooled",copy);
    r.ok?close_(copy,"Well, one of us had to be.",`${f.t}. The other one got it wrong. ${pts(r)}`):close_(copy,"Don't feel bad. | I wasn't sure either.",`It was ${f.t}, so the real one was on the ${w.side?"right":"left"}.`)}))})))))
 },{say:"Someone says \"after you\"."});
}
function empty(){
 const w=H_.w,n=NAME(H_.who),L=[["Wait","",0],["Look under the seat","",1],["Drink the tea","",2]];
 tunnel(w.tunnel,()=>{seat(null);S.wild="empty";sfx("vanish")},()=>{sfx("still",5);
  wait(1.800,()=>tell(Sleeper.HOURS[S.hour].h,"Nobody comes back. | The seat is warm. The tea is still steaming.",()=>{S.phase="judge";options(w.order.map(i=>L[i]),w.time,0,v=>step(()=>{
   const b=(v==0?2:1)*50*(S.hour+1),r=R_().bonus(G,b);bar();view(["p","sl-dark"," "]);buttons([]);sfx("still",3);const T=["You wait. | The clock does four minutes in one.","There's nobody under the seat. | There's a note. It says: *not here either*.","It's cold. | It was steaming a second ago."][v];
   wait(1.500,()=>tell(Sleeper.HOURS[S.hour].h,T,()=>wait(1.200,()=>{seat(H_.who);feel("sleeper_study");sfx("creak");S.phase="right";close_(S.actor,["I was washing my hands.","What are you doing down there?","That was my tea."][v],`${n} was only down the corridor. ${pts(r)}`)})))}),1)}))},{say:"You hear the door. Then you hear it again."});
}
function notunnel(){
 const w=H_.w,k=()=>{S.phase="judge";mutterOn(Sleeper.WHO[H_.who].mm);X_={fact:w.fact,slip:false,twist:null};choose(w.time,"There's *always* a tunnel here.",({v,left})=>step(()=>{mut=null;const r=R_().answer(G,{truth:"same",choice:v,left,h:S.hour,who:H_.who});const c=Sleeper.WHO[H_.who];
  if(r.ok){S.phase="right";feel("sleeper_relief");sfx("right",G.streak);bar();S.candles=G.candles;return close_(S.actor,c.glad[w.react],"No tunnel, no trick. "+pts(r))}
  S.phase="wrong";feel("sleeper_doubted");view(["p","sl-dark"," "]);buttons([]);sfx("still",3);wait(1.900,()=>{sfx("hurt",CH[H_.who]);loseCandle();close_(S.actor,c.hurt[w.react],"There wasn't even a tunnel. They never left the seat.")})}))};
 S.phase="sit";timer=null;view(["p","sl-dark"," "]);buttons([]);sfx("still",5);
 wait(2.600,()=>tell(Sleeper.HOURS[S.hour].h,"The tunnel doesn't come.",()=>wait(2,()=>line(S.actor,"There's *always* a tunnel here.",k))));
}
function you(){
 const w=H_.w,c=Sleeper.WHO[H_.who],f=fact(H_.who,H_.story,w.fact);
 tunnel(w.tunnel,()=>{seat(H_.who,"sleeper_suspect");S.wild="you"},()=>line(S.actor,c.sus,()=>{S.phase="judge";const O=[f.t,f.x,f.z];$("say").classList.add("tight");note(f.q);
  options(w.order.map(i=>[O[i][0].toUpperCase()+O[i].slice(1),"",i]),w.time,-1,(v,left)=>step(()=>{const r=strangeAnswer(0,v,left);if(r.ok){feel("sleeper_relief");close_(S.actor,"Good. | You'd be surprised how many get that wrong.",`Still you, then. ${pts(r)}`)}
   else{feel("sleeper_cold");close_(S.actor,"No. | That's not what I said. | Who *are* you?",`It was ${f.t}. For a moment you weren't sure either.`)}}),1)}),{say:"In the glass, you blink. A bit late."});
}
function kind(){
 const w=H_.w,c=Sleeper.WHO[H_.who],n=ME.n?tidy(ME.n,12):"",nm=s=>{const o=n?s.replaceAll("{n}",n):s.replace(/, \{n\}/g,"").replace(/\{n\}\. /g,"");return o};
 tunnel(w.tunnel,()=>{seat(H_.who,"sleeper_kind","sung");S.wild="kind"},()=>line(S.actor,nm(c.kind[0]),()=>{S.phase="judge";$("say").classList.add("tight");note("It isn't them. It's nicer than them.");
  options([["Let them stay","real","stay"],["Not them","fake","not"]],w.time,"stay",(v,left)=>step(()=>{
   if(v=="not"){const r=strangeAnswer("not","not",left);feel("sleeper_doubted");sfx("hurt",CH[H_.who]);lastSay="Not them";return close_(S.actor,c.kind[1],"You were right. "+pts(r))}
   const had=G.candles,r=R_().keep(G,S.hour);lastSay="Still them";S.candles=G.candles;S.near=R_().near(G.candles,S.hour);sfx("candle",true);if(G.candles>1)sfx("heart",0);bar();S.phase="right";close_(S.actor,"Thank you. | I'll be gone before it's light.",r.lit?"It lights one of your candles again.":`All your candles are lit already. +${r.pts}`)}))}),{say:"Somebody tucks the blanket round your feet."});
}
function conductor(){
 step(()=>{const w=H_.w,C=Sleeper.cast.conductor;S.phase="sit";S.you=youFor(H_.who);S.who=null;sfx("knock",3);
  tell(Sleeper.HOURS[S.hour].h,"Three knocks.",()=>wait(1.300,()=>{seat(null);S.wild="conductor";S.ch=C;S.actor=actor(C,{mood:"sleeper_tired",rest:"sleeper_tired"});if(w.twist){S.twist={id:w.twist,k:1}}goal={light:1,black:0};S.phase="back";
   wait(.8,()=>line(S.actor,"Tickets, please. | Don't get up. Nobody ever gets up.",()=>{S.phase="judge";
    options([["Show my ticket","real","same"],["Not the conductor","fake","not"]],w.time,"same",(v,left)=>step(()=>{const truth=w.twist?"not":"same",r=strangeAnswer(truth,v,left,w.twist);const on=()=>{S.who=H_.who;sit()},T=w.twist&&twistAt(w.twist);
     if(r.ok&&!T){sfx("punch");return close_(S.actor,"Thank you. | You're the first real one tonight.",pts(r),on)}
     if(r.ok){found(w.twist);feel("sleeper_found");return close_(S.actor,"The hat usually does it.",T.say+" "+pts(r),on)}
     if(!T){feel("sleeper_doubted");return close_(S.actor,"Nineteen years. | Nineteen years, and I still get that.","It was only the conductor. He's just tired.",r.dead?lost:on)}
     feel("sleeper_fooled");found(w.twist);close_(S.actor,"Lovely ticket. | I'll keep it.",T.say,r.dead?lost:on)}))}))}))});
}
/* the lamp doesn't come back on. All you have is what they say */
function dark(){
 step(()=>{const w=H_.w,f=fact(H_.who,H_.story,w.fact),bad=!!w.side,txt=put(f.back,mark(bad?f.x:f.t));
  tunnel(w.tunnel,()=>{seat(H_.who,"sleeper_study")},()=>{sfx("lamp",false);S.phase="judge";goal={light:0,black:.55};
   tell(Sleeper.HOURS[S.hour].h,"The lamp stays off. | You only have the voice.",()=>wait(.8,()=>line(S.actor,txt,()=>{$("say").classList.add("tight");mutterOn(Sleeper.WHO[H_.who].mm);
    options([["Still them","real","same"],["Not them","fake","not"]],w.time,"same",(v,left)=>step(()=>{mut=null;lastSay=v=="not"?"Not them":"Still them";const r=strangeAnswer(bad?"not":"same",v,left);goal={light:1,black:0};sfx("lamp",true);const c=Sleeper.WHO[H_.who];
     if(r.ok&&!bad){feel("sleeper_relief");return close_(S.actor,c.glad[w.react],pts(r))}
     if(r.ok){feel("sleeper_found");return close_(S.actor,"I do much better when nobody can see me. | Usually.",`It was ${f.t}, not ${f.x}. ${pts(r)}`)}
     if(!bad){feel("sleeper_doubted");sfx("hurt",CH[H_.who]);return close_(S.actor,c.hurt[w.react],"They had it right. It was really them.")}
     feel("sleeper_fooled");quip(S.actor,Sleeper.FOOLED[w.quip],()=>{$("body").append(vs(f.t,f.x));more(endHour)})}))})))},{dark:true,say:"The lamp makes a small sound and gives up."})});
}

/* ---------- dawn ---------- */
const notesOf=()=>[...new Set([...G.found,...G.fooled])].map(id=>Sleeper.FOUND[id]?.[1]).filter(Boolean);
function dawn(){
 const E=P.ending,blank=()=>{view(["p","sl-dark"," "]);buttons([])};
 const light=()=>{dawned=true;medal_=R_().medal(6,true,G.candles);timer=null;mut=null;sfx("clock",false);sfx("heart",0);seat(null);Object.assign(S,{ch:null,phase:"dawn",dawn:0,clock:420,near:0,hour:6,who:null});goal={light:1,black:0,dawn:1};
  topbar(el("b","sl-h","06:00"),el("b","sl-p",G.score.toLocaleString()));blank();sfx("dawn");wait(1.500,()=>tell("06:00","Six o'clock. | It was only ever a train.",()=>wait(1.400,stroller)))};
 const stroller=()=>{S.walk=E.walk;line({ch:CH[E.walk],talk:0,mood:"",rest:""},Sleeper.WHO[E.walk].walk,()=>{note("They all slept. Every one of them. All night.");more(()=>step(who_))})};
 const who_=()=>{blank();wait(1.300,()=>tell("06:01","So who was sitting there?",()=>wait(1.600,it_)))};
 const it_=()=>{const it=Sleeper.cast.it;S.walk=-1;S.ch=it;S.actor=actor(it,{mood:"sleeper_shy",rest:"sleeper_shy"});S.wear=6;S.phase="end";sfx("hum",true);shed();
  wait(2,()=>line(S.actor,G.doubted.length?"Sorry. | I did all of them. | Even the ones you were rude to.":"Sorry. | I did all of them. | You were very polite about it.",()=>more(()=>step(book_))))};
 const book_=()=>{const N=notesOf();line(S.actor,N.length?"I wrote down everything you noticed.":"You never noticed anything. | It was lovely.",()=>{$("say").classList.add("tight");if(N.length)$("body").append(el("ul","sl-notes","",...N.slice(0,6).map(x=>el("li","",x))));
  buttons([["Say goodbye","",farewell],[["Let it practise","Play on until your candles go"],"go",()=>{enc=0;S.clock=425;again(true)}]],2)})};
 step(light);
}
/* it gives everything back, one thing at a time */
function shed(){const k=run;let n=6;const f=()=>{if(car&&run===k&&S.wear!=null&&enc<0){S.wear=--n;sfx("page");if(n>0)later(2.900,f)}};later(5.500,f)}
function farewell(){
 step(()=>{S.wear=min(S.wear??0,6);const dry=P.ending.dry;if(!dry)return line(S.actor,G.kept?"You let me stay, once. | I wrote that down too.":"Same time tomorrow?",()=>more(finish,"Goodnight"));
  const C=Sleeper.cast.conductor;sfx("knock",2);wait(1.200,()=>{line({ch:C,talk:0,mood:"",rest:""},"Everything all right in there? | This carriage has been empty since eleven.",()=>more(finish,"Show my ticket"))})});
}
/* it wants to practise */
function again(first){
 step(()=>{if(G.candles<=0)return finish();const M=P.M,i=enc++;S.wear=null;goal={light:0,black:1,dawn:0};asked=false;S.reveal=false;S.twist=null;bar();if(first)musicSwap(car.music);
  H_=R_().encore(run.R,M,i,{drawn:Sleeper.drawn});S.hour=6;S.near=R_().near(G.candles,3);
  wait(1,()=>{first?tell("After six","It pulls the blind down and runs out. | It's going to do its best one.",()=>wait(.6,sit)):sit()})});
}

/* ---------- the end ---------- */
function lost(){
 if(enc>=0)return finish();
 step(()=>{timer=null;mut=null;medal_=R_().medal(S.hour,false,0);sfx("clock",false);sfx("heart",0);S.reveal=false;S.twist=null;goal={light:0,black:1};sfx("still",3);view(["p","sl-dark"," "]);buttons([]);
  wait(2.200,()=>tell(Sleeper.HOURS[S.hour].h,"The last candle goes out. | You only close your eyes for a second.",()=>wait(1.500,()=>{const me=ME.f|0;S.lost=true;S.phase="end";S.who=null;S.wild=null;S.second=null;S.ch=CH[me];S.actor=actor({...(Sleeper.voiced?Sleeper.voiced(CH[me],"sung"):CH[me]),n:"You"},{mood:"sleeper_lost",rest:"sleeper_lost"});S.you=(me+2)%6;goal={light:1,black:0};if(Sleeper.tunes?.dark)musicSwap(Sleeper.tunes.dark);
   wait(2.600,()=>line(S.actor,"There. | I've been practising you all night.",()=>more(finish,"Oh")))})))});
}
function finish(){
 step(()=>{timer=null;mut=null;sfx("heart",0);sfx("clock",false);const N=notesOf(),d=G.doubted.length,extra=[];S.phase="end";
  const people=[...new Set(G.doubted)].map(i=>NAME(i).replace(/^The /,"the "));
  if(people.length)extra.push(el("p","note",`You didn't believe ${people.length>1?people.slice(0,-1).join(", ")+" or "+people.at(-1):people[0]}. It was really them.`));
  if(N.length)extra.push(el("p","note",`In its notebook now: ${N.slice(0,4).join(". ")}.`));
  const c=G.candles,h=Sleeper.HOURS[min(6,G.hour)].name;
  finale({head:dawned?(medal_==3?"You didn't blink":"You stayed awake"):"You fell asleep",text:enc>=0?`You saw the morning, then it practised ${enc} more ${enc==1?"face":"faces"} on you.`:dawned?`Six in the morning with ${c} ${c==1?"candle":"candles"} left.`:`You made it to ${h}. Somebody else is going home as you.`,score:G.score,medal:medal_,win:dawned,share:"Not Them: "+(dawned?"dawn":"asleep by "+Sleeper.HOURS[min(6,G.hour)].h)+" "+G.log.map(x=>x==1?"\u{1F56F}\uFE0F":x==2?"\u{1F49B}":"\u{1F311}").join(""),extra})});
}

/* ---------- each frame ---------- */
function frame_(g,dt){
 if(S.phase=="title"||!S.phase){Sleeper.poster(g,dt);return}
 const ez=(k,to,v)=>{const x=S[k]??0;S[k]=abs(to-x)<.004?to:x+(to-x)*(1-exp(-dt*v))};
 ez("light",goal.light,goal.light>(S.light||0)?6:9);ez("black",goal.black,goal.black>S.black?9:7);if(goal.dawn!=null)ez("dawn",goal.dawn,1.100);if(S.clock!=null&&S.phase!="end")S.clock+=dt*.7;
 mutterStep();lips();for(const k of["actor","second"])if(S[k]&&(k=="actor"||speaker!==S[k]||S[k].step))S[k].step(dt);
 Sleeper.scene(g,dt,S);
 if(S.black>.01){g.fillStyle=`rgba(2,8,13,${S.black*.97})`;g.fillRect(-HW-20,-H-20,HW*2+40,H+120)}
 words=words.filter(w=>t-w.at<1.900);const p=Sleeper.headAt||[-64,-196];
 for(const w of words){const f=(t-w.at)/1.900;g.globalAlpha=min(1,f*8,(1-f)*3);word(g,w.w,max(-HW+42,p[0]-84)+w.x*.5,p[1]+62-(calm?0:f*22),20,"#fff4dc",{font:'"Patrick Hand","Comic Sans MS",cursive',line:"#04141d",w:5})}g.globalAlpha=1;
}

css(`#game[data-car="sleeper"] #say{font-size:19px;min-height:3.9em}#game[data-car="sleeper"] #say.tight,#game[data-car="sleeper"] .sl-say{min-height:0}#game[data-car="sleeper"] #say b{background:linear-gradient(#0000 62%,#e8b56a 0)}
#game[data-car="sleeper"] .sl-h{font:400 18px/1 "Bowlby One",Impact,sans-serif;color:#ffe3ad;background:#04141dcc;border-radius:16px;padding:9px 12px}#game[data-car="sleeper"] .sl-p{font:400 16px/1 "Bowlby One",Impact,sans-serif;color:#dff0e6;background:#04141dcc;border-radius:16px;padding:10px 12px;min-width:56px;text-align:center}
#game[data-car="sleeper"] .sl-c{display:flex;gap:7px;background:#04141dcc;border-radius:16px;padding:6px 11px;height:35px;align-items:end}#game[data-car="sleeper"] .sl-c i{position:relative;width:7px;height:13px;background:#efe3c4;border-radius:2px}#game[data-car="sleeper"] .sl-c i::before{content:"";position:absolute;left:0;top:-10px;width:7px;height:9px;border-radius:50% 50% 50% 50%/70% 70% 30% 30%;background:#ffb74d}#game[data-car="sleeper"] .sl-c i.out{height:7px;background:#6b7d7c}#game[data-car="sleeper"] .sl-c i.out::before{display:none}
#game[data-car="sleeper"] .sl-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#game[data-car="sleeper"] .sl-seg button{min-height:58px;padding:7px 8px;border-radius:12px;background:var(--paper2);box-shadow:inset 0 0 0 2px var(--ink)}#game[data-car="sleeper"] .sl-seg small{display:block;font-weight:600;font-size:14px;line-height:1.15;margin-top:3px}#game[data-car="sleeper"] .sl-seg [aria-checked=true]{background:var(--ink);color:#fff}#game[data-car="sleeper"] .sl-seg [aria-checked=true]::first-letter{text-decoration:underline}
#game[data-car="sleeper"] .sl-dark{font-size:19px;font-style:italic;min-height:1.4em}#game[data-car="sleeper"] .sl-say{font-size:19px;line-height:1.3}#game[data-car="sleeper"] .sl-two{font-size:17px;line-height:1.25;margin-top:5px!important}#game[data-car="sleeper"] .sl-q{font-size:16px;margin:3px 0!important;color:var(--teal)}
#game[data-car="sleeper"] .sl-vs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px}#game[data-car="sleeper"] .sl-vs>div{border-radius:10px;background:var(--paper2);padding:7px 10px;box-shadow:inset 0 0 0 2px var(--teal);font-size:16px;line-height:1.2}#game[data-car="sleeper"] .sl-vs>div+div{box-shadow:inset 0 0 0 2px var(--tomato)}#game[data-car="sleeper"] .sl-vs small{font-size:14px;opacity:.8}
#game[data-car="sleeper"] .sl-notes{margin:7px 0 0;padding:0;list-style:none;columns:2;column-gap:14px;max-height:210px;overflow-y:auto;font:400 18px/1.25 "Patrick Hand","Comic Sans MS",cursive}#game[data-car="sleeper"] .sl-notes li{break-inside:avoid;padding:2px 0;border-bottom:1.5px solid #0b223033}
#game[data-car="sleeper"] .bar{background:#a9bdb0}#game[data-car="sleeper"] #acts .sl-ask{font-size:16px;padding-inline:3px;min-height:60px}`);
carriage({id:"sleeper",no:2,name:"Not Them",genre:"Horror",line:"After every tunnel, someone is sitting in front of you. Most of the time, it is the same person.",theme:{paper:"#dfe7d6",paper2:"#eef2e2",ink:"#0b2230",hot:"#a8321f",cool:"#0d5a58",good:"#9fdcc0"},panel:.42,
 poster(g,dt){Sleeper.poster(g,dt)},
 start(){document.fonts?.load('20px "Patrick Hand"').catch(()=>{});title()},
 frame:frame_,
 end(){scr++;mut=null;words=[];timer=null;setTun(false);Sleeper.hour=0;S={phase:"title"};G=null;Sleeper.hush?.(.3)},
 music:Sleeper.music});
Sleeper.peek=()=>({S,G,P,X:X_,H:H_,asked,enc,dawned,lastSay});
})()}
