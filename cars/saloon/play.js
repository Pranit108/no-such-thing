/* ---------- Dead Man's Dice: the flow ----------
NOTES FOR THE ARTIST AND THE COMPOSER. S is the state from MODES.md with these additions (nothing renamed):
 S.net        true against a friend online: on a phone the right 165 px just above the ticket are covered by the Game and Chat tabs, so keep my dice left of the middle
 S.wild       {id,at,...} or null, a wild card is on for this hand: "noon" (two dice at stake) "dry" (ones don't count) "robbers" "eyes" (lights out, only eyes visible the whole hand)
              "piano" (S.wild.hush=true while the piano player has stopped) "tumble" (S.wild.at: it rolls across; {by:whose die, k:which one}) "peek" (they lean over to look under my cup while S.wild.go) "tunnel"
 S.me.hot     face 2..6 I'm about to claim, or 0: light up my dice that count towards it (that face, and ones unless S.dry)
 S.me.actor   my own character (online and solo), for the split-screen stare. S.me.lost / S.rival.lost  clock time when that side last lost a die, S.me.won / S.rival.won when it won one back
 S.rival.up   [index,face] a die of theirs that everyone can see (tumbleweed, apology), S.me.up the same for mine
 S.rival.shake / S.me.shake  true while the cup is being rattled
 S.count      {i,total,hits,need,face,list:[{by:0|1,k:index,v:face,hit}]}: dice list[0..i-1] are face up, the rest still wait
 S.stare      {at,secs,twitch,mine,tell,k}: mine=true I'm being stared at. Everything the eyes do is already in S.rival.actor.e (lids, brows, pupils, sweat), so draw the close-up from that.
              tell is "grin flutter brow sweat blink slide pinch none", k is how strongly it shows right now 0..1 (sweat drops, creases, dust)
 S.star       {x,y,fx,fy,on} in picture units while I must hold still: I draw the star and the ring myself, on top of your scene
 S.trophies   keys of what I've won so far, in order: "tooth" "horse" "pie" "hat" "mirror" (a shelf behind the bar?)
 S.dead       true once the ride is over
Optional extras I call if they exist: Saloon.cast.reflection may be a function (ch)=>character made from the player's own face; Saloon.dress(ch) puts a western hat on one of the six regulars (friend online);
 Saloon.trophy(g,key,x,y,size) draws a prize; moods "saloon_think" "saloon_shake" "saloon_caught" "saloon_gloat" "saloon_beaten" and emotes "saloon_spit" "saloon_squint" are used when defined in MOODS / EMO.
 More sfx I call when present: sfx.wild(id) sfx.piano(on) sfx.tick(i) sfx.star() sfx.boot(). tunes.standoff plays from the call until the last die.
*/
{(()=>{ /* a function, so that nothing in here leaks out to the other carriages */
const Q=Saloon.Rules,{RUNGS,TELLS,TALK,WILD,HEADS,FACE,FACES,WORDS,claimText,cap}=Saloon,snd=(k,...a)=>{try{return Saloon.sfx?.[k]?.(...a)}catch(e){console.error(e)}};
const ID='#game[data-car="saloon"] ';
css([`.q{font-size:19px;line-height:1.25;font-weight:600}`,`.n2{font-size:15px;line-height:1.3;opacity:.92}`,
 `.fr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:auto}`,`.fr button{height:48px;border-radius:12px;background:var(--paper2);box-shadow:inset 0 0 0 2px #3a152055;display:grid;place-items:center}`,`.fr button[aria-pressed=true]{background:#ffbe3d;box-shadow:inset 0 0 0 3px var(--ink)}`,`.fr button:disabled{opacity:.3}`,`.fr svg{width:34px;height:34px}`,
 `#body{display:flex;flex-direction:column;gap:7px;flex:1}`,`#acts .liar{background:var(--tomato);color:#fff;box-shadow:none}`,`#acts .deadon{background:var(--teal);color:#fff;box-shadow:none}`,`#acts .liar:hover,#acts .deadon:hover{filter:brightness(1.12)}`,`#acts .pm{font-size:28px;line-height:1}`,
 `.chp{display:flex;align-items:center;gap:6px;background:#210c15e6;border-radius:24px;padding:3px 10px 3px 3px;box-shadow:inset 0 0 0 2px #ffffff26;font:400 19px/1 "Bowlby One",Impact,sans-serif;color:#fbeacb}`,`.chp.r{flex-direction:row-reverse;padding:3px 3px 3px 10px}`,`.chp.on{box-shadow:inset 0 0 0 3px #ffbe3d}`,`.chp canvas{width:36px;height:36px;border-radius:50%}`,`.chp svg{width:17px;height:17px}`,
 `.mid{font:700 13px/1.15 Barlow,sans-serif;white-space:nowrap;text-align:center;color:#fbeacb;background:#210c15e6;border-radius:12px;padding:6px 9px}`,`.mid b{display:block;font:400 15px/1.1 "Bowlby One",Impact,sans-serif}`,
 `.gr{display:flex;align-items:flex-end;gap:3px;height:30px}`,`.gr i{flex:1;max-width:20px;background:var(--tomato);border-radius:2px;min-height:3px}`,`.how{display:grid;gap:8px;margin:0;padding:0;list-style:none;font-size:16px;line-height:1.3}`,`.how b{color:#8c2b1b}`].map(x=>ID+x).join("\n")+`\n#game[data-car="saloon"] #c{touch-action:none}\n#game[data-car="saloon"]:not(.side) #ctabs{justify-content:flex-end;padding-right:10px;gap:4px}\n@media(max-width:599px){#game[data-car="saloon"] #ctabs button{min-width:74px;padding-inline:9px;font-size:15px}#game[data-car="saloon"] #ctabs svg{display:none}}`);
const DIEPATH=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
const dieSvg=f=>{const N="http://www.w3.org/2000/svg",s=document.createElementNS(N,"svg");s.setAttribute("viewBox","0 0 34 34");s.setAttribute("aria-hidden","true");const r=document.createElementNS(N,"rect");for(const[k,v]of Object.entries({x:2,y:2,width:30,height:30,rx:7,fill:"#fbeacb",stroke:"#210c15","stroke-width":2.5}))r.setAttribute(k,v);s.append(r);for(const[a,b]of DIEPATH[f]){const c=document.createElementNS(N,"circle");c.setAttribute("cx",17+a*8);c.setAttribute("cy",17+b*8);c.setAttribute("r",3.2);c.setAttribute("fill","#210c15");s.append(c)}return s};

let S=null,G=null,game=0,rung=0,score=0,deads=0,habit=null,bluff=false,looked=null,usedW=[],handsAll=0,quote="",ui=0,NS=null,chips=null,drills=0;
const memo=()=>{const m=store("nst-saloon");return m&&typeof m=="object"&&!Array.isArray(m)?m:{}},remember=o=>store("nst-saloon",{...memo(),...o});
const me=()=>NS?NS.role:0,you=()=>1-me(),them=()=>NS?null:RUNGS[rung],nm=()=>NS?NS.name:RUNGS[rung].s;
/* waits on the game clock. Nothing runs on after the friend has walked out */
const soon=(s,f)=>{const g=game;later(s,()=>{if(g===game&&S&&!(NS&&NS.link.N.left))f()})};
const fmt=x=>{const r=NS?{he:nm(),him:nm(),his:nm()+"'s"}:RUNGS[rung];return x.replace(/\{He\}/g,cap(r.he)).replace(/\{he\}/g,r.he).replace(/\{him\}/g,r.him).replace(/\{His\}/g,cap(r.his)).replace(/\{his\}/g,r.his)};
const line_=(k,c)=>fmt(pick(TALK[RUNGS[rung].key][k])).replace("{c}",c?cap(claimText(c.n,c.f))+".":"");
const tellLive=x=>$("live").textContent=x;
const rest=m=>{const a=S.rival.actor;a.rest=m;if(a.mood!="talk")a.mood=m};
/* a line shown at once, mouth moving, without clearing the ticket */
const quip=(txt,what)=>{const a=S.rival.actor;if(!NS)Saloon.react?.(RUNGS[rung].key,what||"hm");a.talk=1;soon(min(1.6,.3+txt.length*.03),()=>a.talk=0)};

/* ---------- setting the table ---------- */
function setTable(ch,key,name){
 const mine=Saloon.disguise?Saloon.disguise(CH[NS?NS.link.faces[0]:ME.f]||CH[0]):CH[ME.f]||CH[0];
 S={phase:"title",at:t,rung,net:!!NS,called:null,claim:null,stare:null,count:null,wild:null,star:null,cuts:[],trophies:S&&!NS?S.trophies:[],prize:null,dead:false,dry:false,
  rival:{key,name,actor:actor(ch,{mood:"saloon_sit",rest:"saloon_sit"}),dice:0,cup:0,to:0,show:null,up:null},me:{dice:5,cup:0,to:0,show:null,up:null,hot:0,peek:true,actor:actor(mine,{mood:"saloon_duel",rest:"saloon_duel"})}};
}
function hud_(){
 if(!chips||chips.g!==game||chips.k!==S.rival.key){const mk=(a,r)=>{const b=el("b","","0"),d=el("div","chp"+r,"",mug(a.ch,r?"#c9481f":"#2aa79b",{},72),b,dieSvg(5));return[d,b]};const[a,x]=mk(S.me.actor,""),[b,y]=mk(S.rival.actor," r"),m=el("div","mid");chips={g:game,k:S.rival.key,a,x,b,y,m};topbar(a,m,b)}
 /* the score at the top must not give away what is under the cups */
 const early=S.phase=="standoff"||S.phase=="lift"||!G,n0=early?S.me.dice:G.n[me()],n1=early?S.rival.dice:G.n[you()],c=chips;c.x.textContent=n0;c.y.textContent=n1;c.a.setAttribute("aria-label",`You have ${n0} dice`);c.b.setAttribute("aria-label",`${nm()} has ${n1} dice`);c.a.setAttribute("role","img");c.b.setAttribute("role","img");
 const on=S.phase=="mine"?0:S.phase=="theirs"?1:-1;c.a.classList.toggle("on",on===0);c.b.classList.toggle("on",on===1);c.m.replaceChildren(...(NS?["Hand",el("b","",String(max(1,G?.hand||1)))]:[`${rung+1} of 5`,el("b","",score.toLocaleString())]));
}
const heat=()=>{Saloon.heat=min(4,(NS?2:[1,1,2,3,3][rung])+(G&&min(...G.n)<=1?1:0))};
const band=()=>{const T=Saloon.tunes||{};heat();musicSwap((S.wild?.id=="piano"&&T.piano)||(NS?null:T[RUNGS[rung].key])||Saloon.music||null)};
const live_=()=>S&&car?.id=="saloon";

/* ---------- the ticket for my turn ---------- */
function mineView(send){
 S.phase="mine";S.at=t;hud_();const n=++ui,total=G.n[0]+G.n[1],prev=G.claim,own=S.me.show||[],free=Q.canRaise(prev,total),noted=[],theirsN=G.n[you()],up=S.rival.up,M=memo();
 let sel=null;if(free){if(!prev){let best=2;for(let f=2;f<=6;f++)if(Q.tally(own,f,true)>=Q.tally(own,best,true))best=f;sel={n:max(1,Q.tally(own,best,true)),f:best}}else sel=prev.f<6?{n:prev.n,f:prev.f+1}:{n:prev.n+1,f:2}}
 const parts=[["p","q",quote||(prev?`${nm()} says ${claimText(prev.n,prev.f)}.`:"You start.")]];
 let note="";
 if(!prev)note=(M.hands||0)<2?"How many of one face are on the whole table, yours and theirs? Stars are ones. They're wild and count as anything.":S.dry?"Ones count for nothing this hand.":"Say how many of one face are on the whole table.";
 else{const have=Q.tally(own,prev.f,S.dry)+(up&&Q.hits(up[1],prev.f,S.dry)?1:0),need=prev.n-have,left=theirsN-(up?1:0),fs=FACES[prev.f];const saw=have?claimText(have,prev.f):"no "+fs;note=need<=0?`You can see ${saw} already. It's true.`:need>left?`You can see ${saw}. It can't be true.`:`You can see ${saw}. ${have?"So "+nm()+" needs":nm()+" needs"} ${need===left?left>1?"all "+WORDS[left]:"one, from one die":WORDS[need]+" out of "+WORDS[left]}.`}
 if(looked)note=looked;
 parts.push(["p","n2",note]);const[q0]=view(...parts);if(NS&&NS.graph&&NS.graph.hand===G.hand&&NS.graph.c===G.bids.length&&G.stared[me()])$("body").append(graph(NS.graph.w));
 const go=(d)=>{if(n!==ui||!live_()||S.phase!="mine")return;ui++;looked=null;S.me.hot=0;quote="";send(d)};
 const row=el("div","fr"),fb={};let say_,minus,plus;
 const show=()=>{if(!free)return;S.me.hot=sel.f;for(let f=2;f<=6;f++){const ok=Q.least(f,prev)<=total;fb[f].disabled=!ok;fb[f].setAttribute("aria-pressed",String(f===sel.f))}say_.firstChild.textContent=`Say ${claimText(sel.n,sel.f)}`;minus.disabled=sel.n<=Q.least(sel.f,prev);plus.disabled=sel.n>=total;noted.length=0};
 const face=f=>{if(!free||Q.least(f,prev)>total)return;sel={f,n:cl(sel.n,Q.least(f,prev),total)};snd("pip");show()},num=d=>{if(!free)return;const k=cl(sel.n+d,Q.least(sel.f,prev),total);if(k!==sel.n){sel.n=k;snd("pip");show()}};
 for(let f=2;f<=6;f++){const b=fb[f]=el("button","","",dieSvg(f));b.setAttribute("aria-label",cap(FACES[f]));b.onclick=()=>face(f);row.append(b)}
 if(free)$("body").append(row);
 const L=[];if(free)L.push(["\u2212","pm",()=>num(-1)],["Say","go",()=>go({a:"bid",...sel})],["+","pm",()=>num(1)]);
 const st=S.stake>1?"Two dice at stake":"";
 if(prev){L.push([["Liar!",st||"It's too many"],"liar",()=>go({a:"liar"})],[["Dead on","Exactly right"],"deadon",()=>go({a:"dead"})]);L.push([["Stare",G.stared[me()]?"You did that":"Find the tell"],"",()=>go({a:"stare"})])}
 buttons(L,12);const A=$("acts").children;let i=0;if(free){A[0].style.gridColumn="span 2";A[1].style.gridColumn="span 8";A[2].style.gridColumn="span 2";minus=A[0];say_=A[1];plus=A[2];minus.setAttribute("aria-label","Fewer");plus.setAttribute("aria-label","More");i=3}
 if(prev){for(let k=0;k<3;k++)A[i+k].style.gridColumn="span 4";if(G.stared[me()])A[i+2].disabled=true}
 show();fit();mineView.keys={face,num,say:()=>free&&go({a:"bid",...sel}),liar:()=>prev&&go({a:"liar"}),dead:()=>prev&&go({a:"dead"}),stare:()=>prev&&!G.stared[me()]&&go({a:"stare"})};
 tellLive(`${q0.textContent} ${note} Your dice: ${own.map(v=>FACE[v]).join(", ")}.`);
 if(!NS)soon(15,()=>{if(n===ui&&S.phase=="mine"){const x=line_("slow");q0.textContent=x;quip(x)}});
}
const graph=w=>{const d=el("div","gr","",...[...w].map(c=>{const i=el("i");i.style.height=3+c*3+"px";return i}));d.setAttribute("role","img");d.setAttribute("aria-label","How much they wobbled: "+[...w].join(" "));return d};
const steady=w=>[...w].reduce((s,c)=>s+ +c,0)/max(1,w.length)/9;

/* ---------- looking at them ---------- */
const TL={grin:1.1,flutter:.95,brow:.95,sweat:1.6,blink:.34,slide:.85,pinch:1,none:1};
const swell=(k,q,T1)=>{if(q<0||q>T1)return 0;if(k=="flutter")return abs(sin(q*17));if(k=="blink")return sin(q/T1*PI);return min(1,q*7,(T1-q)*6)};
function look(tell,at,done){
 S.phase="stare";S.at=t;S.stare={at:t,secs:3.4,mine:false,tell,k:0,show:at,twitch:0,rung:false};for(const a of[S.rival.actor,S.me.actor]){a.stare=true;a.mood="saloon_duel"}snd("stare",true);hud_();
 view(["p","q",pick(["Watch the eyes.","Nobody move.","Look closer."])],["p","n2",memo().stared?"One twitch. That's all you get.":`Everybody has a tell when they lie. Find ${nm()}'s.`]);
 soon(3.5,()=>{lookOff();remember({stared:1});done()});if(tell!="none")soon(at,()=>tellLive(TELLS[tell][0]+"."));else soon(3,()=>tellLive(TELLS.none[1]));
}
function lookOff(){snd("stare",false);S.stare=null;S.star=null;for(const a of[S.rival.actor,S.me.actor]){a.stare=false;a.mood=a.rest}}

/* ---------- being looked at: keep a finger on the star ---------- */
const STEP=.25,HOLD=12,FR=54;
function starTest(done,liveW){
 S.phase="stare";S.at=t;S.stare={at:t,secs:3,mine:true,tell:"none",k:0,twitch:0};const X0=S.net&&HW<300?-HW*.45:0;S.star={x:X0,y:-H*.3,x0:X0,y0:-H*.3,fx:0,fy:-H*.3+FR,on:false,go:null,w:"",worst:0,p:random()*T,done,liveW,asked:t};for(const a of[S.rival.actor,S.me.actor]){a.stare=true;a.mood="saloon_duel"}snd("stare",true);hud_();
 view(["p","q",`${nm()} is staring at you.`],["p","n2","Keep your finger on the star for three seconds and follow it. If your finger shakes, your eyes will show it."]);buttons([[["Look away","It looks guilty"],"",()=>{if(S.star)starEnd("9".repeat(HOLD))}]]);tellLive(`${nm()} is staring at you. Hold your finger on the star, or press space.`);
}
function starEnd(w){const q=S.star;if(!q)return;const f=q.done;lookOff();$("acts").innerHTML="";f(w)}
function starRun(){
 const q=S.star;if(!q)return;if(q.go==null){q.y=q.y0;if(q.on&&Math.hypot(q.fx-q.x,q.fy-q.y)<FR+14||t-q.asked>9){q.go=t;q.next=t+STEP}else return}
 const s=t-q.go,k=min(1,s*2);const wd=S.net&&HW<300?34:62;q.x=q.x0+k*(sin(s*1.3+q.p)*wd+sin(s*2.9)*16-sin(q.p)*wd*max(0,1-s));q.y=q.y0+k*(cos(s*1.7+q.p)*24-cos(q.p)*24*max(0,1-s));
 const d=q.on?Math.hypot(q.fx-q.x,q.fy-q.y):99,v=cl((d-11)/(FR-11));q.worst=max(q.worst,v);S.stare.twitch=mix(S.stare.twitch,v,.3);
 if(t>=q.next){q.next+=STEP;const c=round(q.worst*9);if(c>3)snd("twitch");q.w+=c;q.worst=0;q.liveW?.(q.w);if(q.w.length>=HOLD)starEnd(q.w)}
}
function starDraw(g){
 const q=S.star;if(!q)return;const s=q.go==null?0:min(1,(t-q.go)/(STEP*HOLD)),b=q.go==null&&!calm?1+sin(t*5)*.06:1;g.save();g.translate(q.x,q.y);dot(g,"rgba(12,5,16,.45)",0,0,FR);line(g,"#fbeacb",3,g=>g.arc(0,0,FR*b,0,T));if(s)line(g,"#ffbe3d",8,g=>g.arc(0,0,FR,-PI/2,-PI/2+T*s));
 fill(g,"#c97a1e",g=>{for(let i=0;i<10;i++){const r=(i%2?15:34),a=-PI/2+i*PI/5;g[i?"lineTo":"moveTo"](cos(a)*r+1.5,sin(a)*r+3)}});fill(g,"#ffbe3d",g=>{for(let i=0;i<10;i++){const r=(i%2?14:32),a=-PI/2+i*PI/5;g[i?"lineTo":"moveTo"](cos(a)*r,sin(a)*r)}});g.restore();
 if(q.on)line(g,"#fbeacb",4,g=>{g.moveTo(q.fx+11,q.fy);g.arc(q.fx,q.fy,11,0,T)});if(q.go==null)word(g,"HOLD HERE",q.x,q.y-FR-14,20,"#ffbe3d",{line:"#210c15"});
}
const at_u=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-cx)/u,(e.clientY-r.top-by)/u]};
const touch=(e,on)=>{const q=live_()&&S.star;if(!q)return;const[x,y]=at_u(e);q.fx=x;q.fy=y;if(on!=null)q.on=on;else if(e.pointerType=="mouse")q.on=true};
cv.addEventListener("pointerdown",e=>{if(live_()&&S.star){touch(e,true);e.preventDefault()}});addEventListener("pointermove",e=>touch(e));for(const k of["pointerup","pointercancel"])addEventListener(k,e=>{if(live_()&&S.star&&e.pointerType!="mouse")S.star.on=false});

/* ---------- somebody calls ---------- */
const UP={tess:["saloon_yeehaw","laugh"],doc:["saloon_tip","hm"],ma:["saloon_sugar","laugh"],undertaker:["saloon_cold","hm"],reflection:["saloon_grin","laugh"]},DOWN={tess:["saloon_lip","grr"],doc:["saloon_snooze","sigh"],ma:["saloon_disgust","grr"],undertaker:["saloon_gulp","sigh"],reflection:["saloon_poker","gasp"]};
function standoff(by,how,line,then){
 const final=min(...G.n)<=(G.stake||1),full=drills===0||final,g=game,n=++ui;drills++;S.phase="standoff";S.at=t;S.called=how;S.me.hot=0;hud_();Saloon.tunes?.standoff&&musicSwap(Saloon.tunes.standoff);
 if(how=="dead")snd("dead");else snd("call");$("stamp").className="";jar(6);const a=by?0:1,T0=t+.9;S.cuts=[{who:by,at:T0,secs:full?.95:.75,sweat:0},...(full?[{who:a?1:0,at:T0+.95,secs:.95,sweat:.6}]:[])];S.fly=full;
 if(by){if(line)say(S.rival.actor,line);else view(["p","q",how=="dead"?`${nm()} calls it dead on.`:`${nm()} calls you a liar.`])}else view(["p","q",how=="dead"?"Dead on, you say.":`You call ${nm()} a liar.`],["p","n2",how=="dead"?"Exactly that many, or it costs you.":`If there are ${claimText(G.claim.n,G.claim.f)} or more, it costs you.`]);
 for(const x of[S.rival.actor,S.me.actor]){x.stare=true;if(x.mood!="talk")x.mood="saloon_duel";x.rest="saloon_duel"}
 if(full){soon(1,()=>snd("fly",1.7));soon(1.6,()=>snd("creak"));soon(2.4,()=>snd("bell",1))}
 let gone=false;const on=()=>{if(gone||g!==game||!S||S.phase!="standoff"||NS&&NS.link.N.left)return;gone=true;S.cuts=[];S.fly=false;snd("fly",0);for(const x of[S.rival.actor,S.me.actor]){x.stare=false;x.rest="saloon_sit"}then()};
 soon(full?3:1.85,on);
}
/* the cups come up one die at a time. ev: the reveal from the rules */
function lift(ev,then){
 const f=ev.claim.f,A=[],a=me(),dice=[ev.dice[a]||[],ev.dice[1-a]||[]],k=ev.claim.by===a?0:1;for(const who of[1-k,k])dice[who].forEach((v,i)=>A.push({by:who,k:i,v,hit:Q.hits(v,f,ev.dry)}));
 /* the last one that counts is kept for the end of its row */
 S.phase="lift";S.at=t;S.count={i:0,total:A.length,hits:0,need:ev.claim.n,face:f,list:A};S.rival.to=1;S.rival.show=null;S.rival.dice=dice[1].length||S.rival.dice;S.me.show=dice[0].length?dice[0]:S.me.show;S.me.dice=S.me.show?S.me.show.length:S.me.dice;S.me.to=1;hud_();
 const[h1]=view(["h2","",`${cap(FACES[f])}: 0`],["p","n2",`${ev.claim.by===a?"You":nm()} said ${WORDS[ev.claim.n]}.`]);let i=0;const end=()=>{soon(.75,()=>then())};
 const next=()=>{if(i>=A.length)return end();const d=A[i++],C=S.count;d.at=t;C.i=i;C.at=1;if(d.hit)C.hits++;snd("lift",i-1,d.hit,A.length);if(d.hit){h1.textContent=`${cap(FACES[f])}: ${C.hits}`;jar(3);const[x,y]=d.by?Saloon.theirsAt?Saloon.theirsAt(d.k,A.filter(z=>z.by).length,NS):[0,-96]:Saloon.mineAt?Saloon.mineAt(d.k,S.me.dice,1,NS):[0,-40];burst({x,y,n:7,v:120,c:["#ffbe3d","#fbeacb","#e8502f"],shape:"star",size:5,life:.6})}soon(i>=A.length-1?.62:d.hit?.42:.24,next)};
 soon(.5,next);
}
function result(ev,next,label="Next hand"){
 const a=me(),mineC=ev.by===a,iLose=ev.loser===a&&!ev.winBack,theyLose=ev.loser!==a&&!ev.winBack,c=ev.claim,N=nm();S.phase="result";S.at=t;ui++;
 let H1=ev.cheat>=0?["That doesn't add up"]:ev.how=="dead"?mineC?ev.right?HEADS.deadRight:HEADS.deadWrong:ev.right?HEADS.hisDead:HEADS.hisDeadWrong:mineC?ev.right?HEADS.liarRight:HEADS.liarWrong:ev.right?HEADS.gotMe:HEADS.gotHim;
 const dz=ev.lost>1?WORDS[ev.lost]+" dice":"a die",who=ev.loser===a?"You lose ":N+" loses ",t0=ev.cheat>=0?`${ev.cheat===a?"Your":N+"'s"} dice don't match what was locked in.`:`${ev.count?cap(claimText(ev.count,c.f)):"No "+FACES[c.f]} on the table. ${c.by===a?"You":N} said ${WORDS[c.n]}.`;
 const t1=ev.winBack?`${ev.by===a?"You win":N+" wins"} ${ev.winBack>1?"two dice":"a die"} back.`:ev.how=="dead"&&ev.exact&&!ev.winBack&&ev.cheat<0?`${ev.by===a?"Your":N+"'s"} cup is full, so nothing to win back.`:who+dz+".";
 const good=ev.winBack?mineC:ev.how=="dead"&&ev.exact?mineC:theyLose,A=S.rival.actor;rest(good?"saloon_beat":"saloon_proud");
 if(ev.winBack)S[mineC?"me":"rival"].won=t;else if(ev.lost)S[iLose?"me":"rival"].lost=t;if(ev.how=="dead"&&ev.exact)snd("dead",true);else if(ev.how=="dead"&&mineC)snd("dead",false);else snd(good?"win":"lose");if(good)snd("coin");
 if(!NS){const k=RUNGS[rung].key,[e,r]=(good?DOWN:UP)[k];soon(.12,()=>A.emote(e,2.4));soon(.5,()=>Saloon.react?.(k,r))}else soon(.12,()=>A.emote(good?pick(["saloon_disgust","saloon_gulp","shock"]):pick(["saloon_yeehaw","saloon_tip","smug"]),2.4));
 view(["h2","",fmt(pick(H1))],["p","q",`${t0} ${t1}`]);
 if(!NS){const seen=S.seenTell,g=RUNGS[rung],lied=c.by!==a&&bluff;let x="";if(seen&&c.by!==a&&seen!="none")x=lied&&seen===g.tell?`${fmt(TELLS[seen][1])} That was the lie.`:!lied?`${fmt(TELLS[seen][1])} ${cap(g.he)} wasn't lying, though.`:"";$("body").append(el("p","n2",x||`${g.s}: ${line_(good?"down":"up").replace(/\*/g,"")}`));quip("..........................",good?"sigh":"laugh")}
 let gone=false;const go=()=>{if(gone||!live_())return;gone=true;S.count=null;next()};buttons([[label,"go",go]]);band();hud_();tellLive($("body").textContent);return go;
}

/* ================= alone, up the ladder ================= */
function title(){
 run.safe=true;S=null;setTable(Saloon.cast?Saloon.cast.tess:CH[0],"tess","Tess");S.phase="title";topbar();
 view(["h2","","Dead Man's Dice"],["p","q","Each player has five dice hidden under a cup. Everyone lies about their dice. Watch their face to catch the lie."],["p","n2",run.beat?`Beat ${run.beat.n}: ${run.beat.score.toLocaleString()} points. Same dice, same outlaws.`:"You will play five outlaws. Each one gives a small sign when they lie."]);buttons([["The rules","",rules],["Sit down","go",()=>meet(0)]]);
}
function rules(){
 view(["h2","","The rules"]);const L=(b,x)=>{const l=el("li");l.append(el("b","",b),x);return l};$("body").append(el("ul","how","",L("Claim. ","Say how many dice on the whole table show one number. Each claim must be higher: say more dice, or the same count of a bigger number."),L("Ones are special. ","A 1 (the star) counts as any number."),L("Liar! ","Tap this if their claim is too high. If you are right, they lose a die. If you are wrong, you lose one."),L("Dead on. ","Tap this if their claim is exactly right. If it is, you win back a die. If not, you lose one."),L("Stare. ","Once in each round. If their face twitches, they may be lying.")));buttons([["Sit down","go",()=>meet(0)]]);
}
function meet(k){
 run.safe=false;rung=k;const g=RUNGS[k],T=S?S.trophies:[];deads=0;habit={claims:0,lies:0};drills=0;G=Q.fresh({n:[5,g.dice],open:k%2,stake:g.stake||1});setTable(Saloon.cast?Saloon.cast[g.key]:CH[g.stand<0?ME.f:g.stand],g.key,g.s);S.trophies=T;S.rung=k;S.phase="meet";S.enter=t;S.rival.dice=g.dice;G.hand=0;band();hud_();snd("doors");snd("boots",4);
 view(["p","n2",g.tag],["h2","",g.n]);
 soon(calm?.3:1.5,()=>{S.enter=null;say(S.rival.actor,line_("greet"),()=>{$("body").append(el("p","n2","Word is: "+g.rumour+(g.stake>1?" Every hand is worth two dice.":g.dice<5?` ${cap(g.he)} only has ${WORDS[g.dice]} dice.`:"")));buttons([["Roll the dice","go",hand]])})});
}
const WILDS=["noon","dry","robbers","eyes","piano","tumble","peek","tunnel"];
const dieSeed=x=>Q.rng(`${run.seed} ${rung} ${G.hand} ${x}`);
function hand(){
 ui++;looked=null;quote="";S.seenTell=null;bluff=false;handsAll++;remember({hands:(memo().hands||0)+1});const R=Q.rng(`${run.seed} w ${rung} ${G.hand+1}`);let w=null;
 if(G.hand>0&&R.chance(.36)){if(usedW.length>=WILDS.length)usedW=[];const L=WILDS.filter(x=>!usedW.includes(x)&&(x!="robbers"||min(...G.n)>2)&&(x!="noon"||G.base<2)&&(x!="peek"||G.n[1]>1)&&(x!="tumble"||G.n[1]>1));if(L.length){w=R.pick(L);usedW.push(w)}}
 G=Q.deal(G,Q.roll(5,Q.rng(`${run.seed} a ${rung} ${G.hand}`)),Q.roll(5,Q.rng(`${run.seed} b ${rung} ${G.hand}`)),w).G;
 table(w);shakeUp(()=>{if(w&&WILD[w].x&&w!="tunnel")wildCard(w,turn);else turn()});
}
/* clears the table for a new hand */
function table(w){Object.assign(S,{phase:"roll",at:t,claim:null,count:null,called:null,wild:null,dry:G.dry,stake:G.stake,prize:null,cuts:[]});const M=S.me,R=S.rival;M.up=R.up=null;M.hot=0;M.lost=R.lost=M.won=R.won=0;R.show=null;R.to=M.to=0;M.show=null;S.fired=false;S.wildNext=w;hud_();rest("saloon_sit");heat()}
function shakeUp(then){
 const M=S.me,R=S.rival;M.dice=G.n[me()];R.dice=G.n[you()];M.shake=R.shake=true;M.cup=min(M.cup,.3);snd("shake");view(["p","q",pick(["Shake them.","Dice in. Cups down.","Rattle, rattle."])]);
 soon(calm?.4:1.05,()=>{M.shake=R.shake=false;snd("slam");jar(5);if(!NS)M.show=G.dice[0];soon(.18,()=>{M.to=1;soon(.45,then)})});
}
function wildCard(id,then){
 S.wild={id,at:t,hush:false};if(id=="robbers"){S.me.dice=G.n[me()];S.rival.dice=G.n[you()]}hud_();snd("wild",id);if(id=="piano")band();S.rival.actor.emote(id=="robbers"?"saloon_poker":id=="noon"?"saloon_cold":"shock",1.6);const n=++ui;tellLive(WILD[id].t+". "+WILD[id].x);
 view(["h2","",WILD[id].t],["p","q",WILD[id].x]);let gone=false;const go=()=>{if(gone||n!==ui)return;gone=true;then()};buttons([[id=="robbers"?"Hand it over":"Carry on","go",go]]);if(NS)soon(4,go);
}
function turn(){
 if(!live_()||G.phase!="bid")return;const w=S.wildNext;
 if(!S.fired&&G.bids.length>=1&&(w=="tumble"||w=="peek"||w=="tunnel")&&(w!="peek"||G.turn===1)){S.fired=true;return({tumble,peek,tunnel})[w]()}
 G.turn===0?mineView(act_):theirs();
}
const P=(b,own,other,seen)=>Q.chance(b,own,other,G.dry,seen||[]);
/* the piano player can see everybody's dice */
const plays=(p)=>{const W=S.wild;if(!W||W.id!="piano")return false;const was=W.hush;W.hush=p<.34;if(W.hush){snd("oops");tellLive("The piano stops.")}else if(was)band();return W.hush};
function act_(d){
 const s=Q.step(G,0,d);if(s.G===G)return mineView(act_);G=s.G;
 if(d.a=="bid"){S.claim={n:d.n,f:d.f,by:0};snd("raise",G.bids.length);S.heard=plays(P(d,G.dice[0],G.n[1]));S.phase="theirs";S.seenTell=null;hud_();view(["p","q",`You say ${claimText(d.n,d.f)}.`],["p","n2",S.wild?.hush?"The piano stops. That didn't help you.":""]);soon(S.wild?.hush?1.5:.55,turn);return}
 if(d.a=="stare"){const R=dieSeed("stare"+G.bids.length),tell=Q.tellFor(RUNGS[rung],bluff,R,RUNGS.slice(0,rung).map(x=>x.tell));S.seenTell=tell;quote="";look(tell,.9+R()*1.3,()=>{const l=line_("stare");quote=l;looked=G.claim?`${nm()} said ${claimText(G.claim.n,G.claim.f)}. Did anything move?`:null;mineView(act_);quip(l)});return}
 const ev=s.ev.find(x=>x.e=="reveal");standoff(0,d.a,"",()=>lift(ev,()=>result(ev,after_,G.phase=="over"?"See what happens":"Next hand")));learn(ev);
}
/* the last outlaw remembers how often you make things up */
function learn(ev){const b=G.bids.filter(x=>x.by===0);for(const x of b){habit.claims++;if(Q.chance(x,ev.dice[0],ev.dice[1].length,ev.dry)<.5)habit.lies++}if(ev.how=="dead"&&ev.by===0&&ev.exact)deads++}
function theirs(){
 $("acts").innerHTML="";const g=RUNGS[rung],R=dieSeed("think"+G.bids.length);S.phase="theirs";S.at=t;hud_();rest("saloon_mull");if(!$("body").textContent.trim())view(["p","q",g.s+" is thinking."]);
 const seen=S.me.up?[S.me.up[1]]:[],o={own:G.dice[1],other:G.n[0],claim:G.claim,bids:G.bids,me:1,dry:G.dry,seen,style:g.style,R,habit};
 soon(g.pace*(calm?.6:.75+random()*.5),()=>{
  if(rung>0&&G.claim&&!G.stared[1]&&Q.curious({...o,R},rung>1?.5:.35)){const s=Q.step(G,1,{a:"stare"});G=s.G;return starTest(w=>{const k=steady(w);view(["p","q",k<.22?pick(["Not a flicker.","Steady as a fence post."]):k<.45?"Something twitched. Maybe the train.":"Your eyelid did a little dance."]);S.phase="theirs";soon(1.1,()=>decide({...o,wobble:k}))})}
  decide(S.heard?{...o,wobble:.65}:o)});
}
function decide(o){
 const d=Q.think(o),g=RUNGS[rung],prev=G.claim,s=Q.step(G,1,d);S.heard=false;rest("saloon_sit");
 if(s.G===G){/* cannot happen, but never leave the table hanging */const f=Q.step(G,1,{a:"liar"});if(f.G===G)return turn();G=f.G;return calls(f.ev,"liar")}
 G=s.G;if(d.a!="bid")return calls(s.ev,d.a);
 bluff=d.bluff;S.claim={n:d.n,f:d.f,by:1};snd("raise",G.bids.length);const big=prev?d.n-prev.n>1:d.n>=Math.ceil((G.n[0]+G.n[1])/2)+1;S.seenTell=null;const l=line_(big?"big":prev?"raise":"open",d);say(S.rival.actor,l,()=>{if(plays(P(d,G.dice[1],G.n[0])))soon(.9,()=>{quote=l;looked="The piano stops. Somebody's lying badly.";turn()});else{quote=l;turn()}});
}
function calls(ev,how){const r=ev.find(x=>x.e=="reveal");learn(r);standoff(1,how,line_(how=="dead"?"dead":"liar"),()=>lift(r,()=>result(r,after_,G.phase=="over"?"See what happens":"Next hand")))}
function after_(){if(G.phase!="over")return hand();G.win===0?beaten():thrown()}

/* --- the wild cards that burst in halfway --- */
function tumble(){
 const R=dieSeed("weed"),by=R()<.6?1:0,k=R.int(G.n[by]),v=G.dice[by][k];S.wild={id:"tumble",at:t,by,k};S.phase="roll";hud_();snd("wild","tumble");view(["h2","",WILD.tumble.t],["p","q","It doesn't stop to apologise."]);
 soon(1.35,()=>{if(by){S.rival.up=[k,v];S.rival.upAt=t;S.rival.actor.emote("shock",1.6)}else S.me.up=[k,v];snd("slam");tellLive(`It knocks over ${by?nm()+"'s":"your"} die: a ${FACE[v]}.`);$("body").lastChild.textContent=by?`It knocks one of ${nm()}'s dice into the open: a ${FACE[v]}.`:`It knocks over your cup. ${nm()} has seen your ${FACE[v]}.`;looked=null;buttons([["Carry on","go",()=>{ui++;turn()}]])});
}
function peek(){
 const R=dieSeed("peek"),k=R.int(G.n[0]),j=R.int(G.n[1]);S.wild={id:"peek",at:t,go:true};S.phase="roll";hud_();S.rival.actor.emote("saloon_peek",2.7);snd("wild","peek");let over=false;const n=++ui;
 view(["h2","",fmt("What's {he} doing?")],["p","q",fmt("{He}'s leaning over. Towards your cup.")]);
 const end=ok=>{if(over||n!==ui)return;over=true;S.wild.go=false;if(ok){S.rival.up=[j,G.dice[1][j]];S.rival.upAt=t;S.rival.actor.emote("saloon_poker",2);snd("slam")}else S.me.up=[k,G.dice[0][k]];
  view(["h2","",ok?"Caught":"Too slow"],["p","q",ok?fmt(`{He} turns over a ${FACE[G.dice[1][j]]} to say sorry.`):fmt(`{He} saw your ${FACE[G.dice[0][k]]}. {He}'s whistling now.`)]);buttons([["Carry on","go",()=>{ui++;turn()}]]);tellLive($("body").textContent)};
 buttons([["Hey!","fake",()=>end(true)]]);tellLive($("body").textContent);soon(2.8,()=>end(false));
}
function tunnel(){
 S.wild={id:"tunnel",at:t};S.phase="roll";hud_();setTun(true);snd("wild","tunnel");jar(9);const R=dieSeed("tunnel");view(["h2","","Tunnel"],["p","q","Everything on the table jumped."]);S.me.to=0;
 soon(.8,()=>{G=Q.redeal(G,Q.roll(5,R),Q.roll(5,R));S.me.show=G.dice[0];const c=G.claim;bluff=c&&c.by===1?P(c,G.dice[1],G.n[0])<.5:false;S.seenTell=null;S.me.up=S.rival.up=null});
 soon(1.5,()=>{setTun(false);S.me.to=1;snd("slam");$("body").lastChild.textContent="New dice for everybody. The last claim still stands.";buttons([["Carry on","go",()=>{ui++;turn()}]])});
}

/* --- the end of an outlaw, or of you --- */
function beaten(){
 const g=RUNGS[rung],left=G.n[0],p=Q.winPoints(rung,left,deads);score+=p;S.phase="won";S.at=t;S.count=null;S.me.show=null;S.wild=null;S.prize={key:g.prize[0],at:t};rest("saloon_beat");S.rival.actor.emote(DOWN[g.key][0],2.4);try{S.rival.actor.ch.beaten=true}catch{}snd("prize",g.prize[0]);hud_();burst({x:-44,y:-90,n:26,v:220,c:["#ffbe3d","#fbeacb","#2aa79b","#c9481f"],shape:"star",life:1.2});
 const last=rung===4;view(["h2","",g.prize[1]],["p","q",`${g.prize[2]} ${g.s}: \u201c${line_("beaten").replace(/\*/g,"")}\u201d`],["p","n2",`${(rung+1)*200} for the win, ${left*100} for your dice${deads?`, ${deads*150} for dead on`:""}. ${score.toLocaleString()} points.`]);tellLive($("body").textContent);
 buttons([[last?"Get off a legend":["Next outlaw",RUNGS[rung+1].n],"go",()=>{if(!S||S.phase!="won"||!S.prize)return;S.trophies=[...S.trophies,g.prize[0]];S.prize=null;last?end_(true):doors(()=>{if(live_())meet(rung+1)})}]]);
}
function thrown(){
 const g=RUNGS[rung];/* 25 for sitting down and 25 for each die you took from whoever beat you, so nobody leaves with nothing */const took=max(0,g.dice-G.n[1]);S.solace=25+took*25;score+=deads*150+S.solace;S.phase="lost";S.dead=true;S.count=null;S.wild=null;rest("saloon_proud");S.rival.actor.emote(UP[g.key][0],2.4);snd("whip");hud_();say(S.rival.actor,line_("beats"),()=>soon(.9,()=>end_(false)));
}
function end_(win){
 const n=S.trophies.length,E={tooth:"🦷",horse:"🐴",pie:"🥧",hat:"🎩",mirror:"🪞"},M=Q.medal(n),g=RUNGS[rung];S.dead=true;
 finale({head:win?"The last hat standing":n?"Off the train, richer":"Off the train",text:win?"Five outlaws, no dice, one tooth between them. The train tips its hat.":n?`${g.s} took your last die. You kept ${n===1?"one trophy":WORDS[n]+" trophies"}.`:`${g.s} took your last die. ${fmt("{He}'s keeping your seat warm.")}`,score,medal:M,win,extra:S.solace?[el("p","n2",`Includes ${S.solace} for making ${g.s} work for it.`)]:[],share:RUNGS.map((r,i)=>i<n?E[r.prize[0]]:i===n&&!win?"🎲":"▪️").join("")});
}

/* ================= against a friend ================= */
/* Both phones run the same reducer over the same list. Only the player whose turn it is sends: claims and stares by hand, locks, salts and reveals by themselves. */
const val=(r,hand,s)=>`${r} ${hand} ${s}`;
function netStart(link){
 game++;chips=null;G=null;quote="";looked=null;drills=0;rung=2;const o=Q.start(Q.fresh({net:true,seed:link.seed,open:(link.g-1)%2}));NS={link,role:link.role,name:link.names[1],G:o.G,done:0,past:[],frames:[{ev:o.ev,G:o.G}],busy:false,pulling:false,again:false,first:true,auto:-1,shown:-1,graph:null,watch:null,ended:false};
 /* on a phone the notepad starts folded away: notes show up as a number on its button */if(HW<300)notes(false);S=null;const f=CH[link.faces[1]]||CH[0];setTable(Saloon.disguise?Saloon.disguise(f):f,"p"+link.faces[1],link.names[1]);S.rung=(link.g+1)%4;S.phase="roll";G=o.G;S.me.dice=S.rival.dice=5;hud_();view(["p","q","Shuffling chairs."]);band();
}
async function pull(){
 const N=NS;if(!N)return;if(N.pulling){N.again=true;return}N.pulling=true;
 do{N.again=false;const mv=N.link.moves;
  /* the list only ever grows. If it was swapped for another, start over quietly */
  if(N.past.some((x,i)=>!mv[i]||JSON.stringify(mv[i])!==x)){const l=N.link;netStart(l);NS.pulling=false;return pull()}
  while(N.done<mv.length){const m=mv[N.done];let good=true;if(m.d.s&&N.G.lock[m.r]){try{good=await N.link.check(N.G.lock[m.r],m.d.k,val(m.r,N.G.hand,m.d.s))}catch{good=false}}if(NS!==N)return;
   const s=Q.step(N.G,m.r,m.d,good);N.G=s.G;N.past.push(JSON.stringify(m));N.done++;for(const e of s.ev)if(e.e=="held")N.graph={hand:N.G.hand,c:N.G.bids.length,w:e.w,by:e.by};if(s.ev.length)N.frames.push({ev:s.ev,G:s.G})}
 }while(N.again);N.pulling=false;
 if(N.G.phase=="over"&&!N.ended){N.ended=true;N.link.finish(N.G.n[N.role],N.G.n[1-N.role])}
 await robot(N);if(NS!==N||N.pulling)return;
 if(N.first){N.first=false;if(N.done>0){N.frames=[];catchUp()}}pump();
}
/* the moves nobody has to think about. Sent once each, and only when it's my turn */
async function robot(N){
 const g=N.G,r=N.role;if(g.turn!==r||N.auto===N.done||!["lock","lock2","salt","show"].includes(g.phase)||N.link.N.left)return;N.auto=N.done;const at=N.done;
 if(g.phase=="salt")return N.link.send({a:"salt",p:code()});
 if(g.phase=="show"){const x=N.link.secret,ok=x&&x.hand===g.hand&&x.g===N.link.g;return N.link.send({a:"show",s:ok?x.s:code(),k:ok?x.k:code()})}
 const s=code(),c=await N.link.commit(val(r,g.hand,s));if(NS!==N||N.done!==at||N.G.turn!==r)return;N.link.secret={hand:g.hand,g:N.link.g,s,k:c.salt};N.link.send(g.phase=="lock2"?{a:"lock",h:c.h,p:code()}:{a:"lock",h:c.h});
}
const myDice=g=>{const x=NS.link.secret,p=g.nonce[1-NS.role];return x&&x.hand===g.hand&&x.g===NS.link.g&&p?Q.netDice(x.s,p,g.hand,g.n[NS.role]):null};
/* after a reload: straight to how things stand */
function catchUp(){
 G=NS.G;table(null);const M=S.me,R=S.rival;M.dice=G.n[me()];R.dice=G.n[you()];S.claim=G.claim?{...G.claim,by:G.claim.by===me()?0:1}:null;if(G.wild)S.wild={id:G.wild,at:t-9};if(["bid","hold","show"].includes(G.phase)){M.show=myDice(G);M.to=M.cup=M.show?1:0}else S.me.shake=S.rival.shake=true;if(G.call)S.called=G.call.how;
 looked=G.stared[me()]&&NS.graph&&NS.graph.c===G.bids.length&&NS.graph.hand===G.hand?wobbleText(NS.graph.w):null;hud_();
}
const wobbleText=w=>{const k=steady(w);return k<.12?`${nm()} never moved.`:k<.3?`A few twitches from ${nm()}.`:k<.6?`${nm()} was wobbling.`:`${nm()} shook like a wet dog.`};
function pump(){
 const N=NS;if(!N||N.busy||!live_()||N.link.N.left)return;const f=N.frames[0];if(!f)return settle();N.busy=true;N.frames.shift();const L=[...f.ev];
 const next=()=>{if(NS!==N)return;const e=L.shift();if(!e){N.busy=false;return pump()}G=e.e=="reveal"&&f.G.hand!==e.hand?{...f.G,claim:e.claim,n:shown(f.G,L)}:f.G;netEvent(e,next)};next();
}
/* a reveal and the next hand arrive together: undo what robbers took so the count reads right */
const shown=(g,L)=>g.n.map(x=>L.some(e=>e.wild=="robbers")?x+1:x);
function netEvent(e,next){
 const by=e.by===me()?0:1;
 switch(e.e){
  case"hand":table(e.wild);S.me.shake=S.rival.shake=true;snd("shake");S.me.dice=G.n[me()];S.rival.dice=G.n[you()];S.me.cup=0;view(["p","q",e.wild?"Something's coming.":"Shake them."],["p","n2",`${e.open===me()?"You start":nm()+" starts"} this hand.`]);NS.wildNow=e.wild;return soon(calm?.4:1,next);
  case"dealt":{S.me.shake=S.rival.shake=false;S.me.show=myDice(G);snd("slam");jar(5);S.me.to=1;const w=NS.wildNow;NS.wildNow=null;return soon(.55,()=>w?wildCard(w,next):next())}
  case"bid":S.claim={n:e.n,f:e.f,by};snd("raise",G.bids.length);S.phase="theirs";hud_();looked=null;if(by){const l=`${cap(claimText(e.n,e.f))}.`;return say(S.rival.actor,l,()=>{quote=`${nm()}: ${l}`;next()})}view(["p","q",`You say ${claimText(e.n,e.f)}.`]);return soon(.4,next);
  case"stare":if(!by)watch();return next();
  case"held":if(by&&NS.watch){NS.watch.w=e.w;NS.watch.final=()=>{lookOff();S.phase="mine";looked=wobbleText(e.w);next()};return}if(by)looked=wobbleText(e.w);return next();
  case"call":return standoff(by,e.how,"",next);
  case"reveal":return lift(e,()=>{const go=result(e,next,G.phase=="over"?"See who won":"Next hand");soon(9,go)});
  case"over":return next();
 }
 next();
}
/* they have to hold still, and I watch it happen */
function watch(){S.phase="stare";S.at=t;S.stare={at:t,secs:3,mine:false,tell:"lid",k:0,sweat:0,twitch:0};for(const a of[S.rival.actor,S.me.actor]){a.stare=true;a.mood="saloon_duel"}snd("stare",true);NS.watch={w:NS.early&&NS.early.h===NS.G.hand&&NS.early.c===NS.G.bids.length?NS.early.w:"",at:null,i:-1,final:null};hud_();view(["p","q",`You stare at ${nm()}.`],["p","n2",`${nm()} has to hold still. Every wobble is a twitch.`])}
function watchRun(dt){
 const W=NS&&NS.watch;if(!W||!S.stare||S.stare.mine)return;if(W.at==null){if(W.w)W.at=t;else return}const i=floor((t-W.at)/STEP);
 if(i>=W.w.length){if(W.final){const f=W.final;NS.watch=null;return f()}W.at+=dt;return}
 const v=+W.w[i]/9;if(i!==W.i){W.i=i;if(v>.3){snd("twitch");tellLive("A twitch.")}}const q=S.stare;q.tell=v>.7?"sweat":v>.42?"brow":"lid";q.k=mix(q.k,v<.12?0:.3+v*.7,.35);q.sweat=max(q.sweat*.995,v>.5?v:0);if(v>.75&&!calm)S.rival.actor.look=[sin(t*21)*.5,0];else S.rival.actor.look=null;
}
/* nothing left to show: whose move is it? */
function settle(){
 const N=NS;if(N.shown===N.done&&S.phase!="roll"&&N.kept===S.phase)return;N.shown=N.done;G=N.G;const mineT=G.turn===N.role;
 if(G.phase=="over"){N.kept=S.phase;return netEnd()}
 if(G.phase=="bid"){S.me.dice=G.n[me()];if(!S.me.show)S.me.show=myDice(G);if(mineT)mineView(d=>{S.phase="theirs";$("acts").innerHTML="";if(d.a=="liar"||d.a=="dead"){const x=N.link.secret,ok=x&&x.hand===N.G.hand&&x.g===N.link.g;d={a:d.a,s:ok?x.s:code(),k:ok?x.k:code()}}/* a call opens my own cup too */N.link.send(d)});else{S.phase="theirs";S.at=t;hud_();rest("saloon_mull");view(["p","q",G.claim?`You said ${claimText(G.claim.n,G.claim.f)}.`:`${nm()} starts.`],["p","n2",`${nm()} is thinking.`])}}
 else if(G.phase=="hold"){if(mineT){if(!S.star){const h=G.hand,c=G.bids.length;starTest(w=>{S.phase="theirs";view(["p","q","That's enough."],["p","n2",`${nm()} is deciding what your eyes said.`]);if(NS===N&&N.G.phase=="hold"&&N.G.turn===N.role)N.link.send({a:"held",w})},w=>N.link.signal({h,c,w}))}}else if(!N.watch)watch()}
 else if(G.phase=="show")view(["p","q","Cups up."],["p","n2",`Waiting for ${nm()}'s cup.`]);
 else view(["p","q","Shake them."],["p","n2",`Waiting for ${nm()}.`]);
 N.kept=S.phase;
}
function netEnd(){
 const N=NS,a=G.n[me()],b=G.n[you()],w=a>b;S.phase=w?"won":"lost";S.dead=true;S.count=null;S.wild=null;S.claim=null;S.me.show=null;rest(w?"saloon_beat":"saloon_proud");S.rival.actor.emote(w?"saloon_disgust":"saloon_yeehaw",2.6);snd(w?"win":"whip");hud_();
 finaleNet({head:w?"Last cup standing":`${nm()} cleans you out`,text:w?`${nm()} is out of dice, and out of excuses. You kept ${a===1?"one die":WORDS[a]+" dice"}.`:`Not a die left. ${nm()} kept ${b===1?"one":WORDS[b]}.`});
}

/* ---------- on the train ---------- */
carriage({id:"saloon",no:3,name:"Dead Man's Dice",genre:"Western",line:"Hide your dice and lie about them. Watch the other player's face to catch their lies.",theme:{paper:"#fbe3bd",paper2:"#fff3dc",ink:"#3a1520",hot:"#b3321c",cool:"#14666a",good:"#2aa79b"},
 get panel(){return h<700?.47:.43},panelMax:.62,music:Saloon.music,
 poster(g,dt){Saloon.poster?Saloon.poster(g,dt):fill(g,"#7d1c25",g=>g.rect(-HW,-H,HW*2,H+60))},
 start(){game++;NS=null;chips=null;S=null;G=null;score=0;usedW=[];handsAll=0;drills=0;rung=0;for(const k of["tess","doc","ma","undertaker"])if(Saloon.cast?.[k])Saloon.cast[k].beaten=false;for(let i=0;i<6;i++)if(Saloon.disguise)Saloon.disguise(CH[i],{stranger:true}).beaten=false;title()},
 frame(g,dt){
  if(!S)return;const R=S.rival,M=S.me,q=S.stare;
  for(const a of[R,M]){a.cup+=(a.to-a.cup)*(1-exp(-dt*(calm?30:8)));if(a.to===0&&a.cup<.01)a.cup=0}
  if(q&&!q.mine&&!NS){const T1=TL[q.tell]||1,x=t-q.at-q.show;q.k=q.tell=="none"?0:swell(q.tell,x,T1);if(x>0&&!q.rung&&q.tell!="none"){q.rung=true;snd("twitch")}}
  starRun();if(NS)watchRun(dt);R.actor.step(dt);M.actor.step(dt);
  if(Saloon.scene)Saloon.scene(g,dt,S);else{fill(g,"#7d1c25",g=>g.rect(-HW,-H,HW*2,H+60));R.actor.draw(g,0,-100,.8)}
  starDraw(g);bits(g,dt);
 },
 end(){game++;S=null;G=null;NS=null;chips=null;ui++;if(tunTo)setTun(false);try{Saloon.quiet?.()}catch{}},
 emote(k){if(S){S.rival.actor.emote(k)}},
 key(e){
  const q=S&&S.star;if(q){const m={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,-9],ArrowDown:[0,9]}[e.key];if(e.key==" "||e.key=="Enter"&&!e.target.closest?.("button")){if(!q.on){q.on=true;q.fx=q.x;q.fy=q.y}e.preventDefault();return true}if(m){q.fx+=m[0];q.fy+=m[1];e.preventDefault();return true}return false}
  if(!S||S.phase!="mine"||!mineView.keys||e.repeat&&!/Arrow/.test(e.key))return false;const K=mineView.keys;if(/^[2-6]$/.test(e.key)){K.face(+e.key);return true}if(e.key=="ArrowUp"||e.key=="ArrowRight"){K.num(1);return true}if(e.key=="ArrowDown"||e.key=="ArrowLeft"){K.num(-1);return true}const f={l:"liar",d:"dead",s:"stare"}[e.key];if(f&&!e.ctrlKey&&!e.metaKey){K[f]();return true}return /^[1789]$/.test(e.key);
 },
 versus:{dare:"I've got five dice and an honest face. Play me at Dead Man's Dice:",rounds:false,clean:Q.clean,start:netStart,sync(){pull().catch(e=>console.error(e))},
  signal(d){if(!NS||!d||typeof d!="object"||typeof d.w!="string"||!/^[0-9]{1,24}$/.test(d.w))return;const g=NS.G,W=NS.watch;NS.early={h:d.h,c:d.c,w:d.w};if(W&&!W.final&&d.h===g.hand&&d.c===g.bids.length&&d.w.length>W.w.length)W.w=d.w}}
});
/* for tests: how things stand, nothing that changes the game */
Saloon.peekState=()=>({S,G,NS,rung,score,bluff});
})()}
