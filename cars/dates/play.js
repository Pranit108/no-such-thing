/* BLIND DATE EXPRESS: the flow. S is the state from MODES.md with these additions (nothing renamed):
   S.date {disguise,secret,actor,heart,...}  S.heart shown heart 0..100   S.live {id,at,noted} the clue that can be written down now
   S.noticed {id,at}  S.stared {at}  S.sound {id,at,word}  S.guest S.guestActor S.stay (the violinist, for good)  S.arriveAt S.leaveAt S.bellAt
   S.reveal {at,k,right}  S.match {at}  S.chosen the date you get off with  S.hour 0..4 how late it is */
(()=>{
const D=Dates,sf=n=>(...a)=>D.sfx&&D.sfx[n]&&D.sfx[n](...a),fx_=new Proxy({},{get:(_,n)=>sf(n)});
const S=D.S={phase:"off"};let P=null,R=null,cur_=null,st=null,slot=0,total=0,res=[],barEl=null,noteEl=null,tk=0;
const ICON=["♥","?","!"],KIND=["Sweet","Curious","Cheeky"];
const book=()=>{const b=store("nst-dates");return b&&typeof b=="object"&&!Array.isArray(b)&&b.met&&typeof b.met=="object"?b:{met:{}}};
const nm=k=>k=="person"?"Just a person":D.SECRETS[k].name,low=k=>{const n=nm(k);return n[0].toLowerCase()+n.slice(1)};
const icon=(k,z=54)=>{const c=D.icon?D.icon(k,z):document.createElement("canvas");c.setAttribute("aria-hidden","true");return c};
const swap=m=>{try{musicSwap(m||D.music||null)}catch(e){console.error(e)}};
/* everything that waits is tied to this one visit, so nothing old can wake up in a new ride */
const wait=(s,f)=>{const k=tk;later(s,()=>{if(k===tk&&S.phase!="off")f()})};
const mk=(ch,o)=>actor(ch,o);

function bar(){
 const h=el("div","dh");h.setAttribute("role","img");barEl=h;h.append(el("i"));
 const b=el("button","dn");b.type="button";b.onclick=()=>notice();noteEl=b;topbar(el("span","ds",`${S.stop+1}/5`),h,b);paintBar();
}
function paintBar(){if(!barEl||!st)return;barEl.firstChild.style.width=st.heart+"%";barEl.classList.toggle("full",st.heart>=D.FULL);barEl.setAttribute("aria-label",`Heart ${Math.round(st.heart)} of 100`);noteEl.textContent="Notice "+st.notes.length;noteEl.setAttribute("aria-label",`Something was odd. ${st.notes.length} notes so far`)}
function heart_(up){if(!up)return;paintBar();D.heart=st.heart;fx_.heart(up>0);if(up>0)burst({x:0,y:-250,n:3+floor(up/4),shape:"heart",c:["#ff5b7f","#ff8fa3","#ffd27a"],v:120,up:60,g:-20,size:8,life:1.2,w:150})}

/* ---------- noticing ---------- */
function show(id){
 const c=D.CLUES[id];st.shown.push(id);S.live={id,at:t,noted:false};
 if(c.kind=="glitch"){S.glitch={id,at:t};wait(2.5,()=>{if(S.glitch&&S.glitch.id==id)S.glitch=null})}
 if(c.kind=="sound"){S.sound={id,at:t,word:c.word};fx_.clue(id);wait(2.3,()=>{if(S.sound&&S.sound.id==id)S.sound=null})}
 if(c.kind!="line")$("live").textContent=c.note+". Press Notice to write it down.";
}
function notice(auto){
 if(!st||!/talk|reply|clue/.test(S.phase))return;const L=S.live;
 if(L&&!L.noted){L.noted=true;st.notes.push(L.id);S.noticed={id:L.id,at:t,text:D.CLUES[L.id].note};fx_.stamp();$("live").textContent="Noted: "+D.CLUES[L.id].note;paintBar();return true}
 if(auto||L||S.phase!="reply"||S.staredOn===slot)return;
 S.staredOn=slot;S.stared={at:t};const d=D.stare(st);fx_.kettle();S.date.actor.emote("dates_awkward",1.8);heart_(d);$("live").textContent="Nothing odd there. They caught you staring.";
}

/* who is standing at the table. The violinist comes back whenever nobody else is there, for ever */
function visit(g){g=g||(S.stay?"violin":null);if(g===S.guest)return;S.guest=g;S.guestAt=t;S.guestActor=g?mk(D.guests&&D.guests[g]||CH[5],{rest:"wait"}):null}
/* ---------- the ride ---------- */
function title(){
 S.phase="title";run.safe=true;const n=Object.keys(book().met).length;topbar(el("span","ds","Blind Date Express"));
 view(["p","","Five dates before dark",{id:"who"}],["h2","","Everyone here is hiding something"],["p","","Talk nicely to them. If something strange happens, tap the person to note it down. When the bell rings, say who they really are.",{style:"margin-top:6px;font-size:17px"}],["p","note",n?`Field guide: ${n} of 11 met.`:"Your field guide is empty."]);
 buttons([["Field guide","",guide],["Take a seat","go",()=>{run.safe=false;arrive(0)}]]);
}
function guide(){
 const m=book().met;view(["h2","","Field guide"]);const g=el("div","dg");
 for(const k of[...Object.keys(D.SECRETS),"person"]){const f=el("div",m[k]?"":"no");f.append(icon(m[k]?k:"unknown",56),el("span","",m[k]?nm(k):"Not met"));g.append(f)}
 $("body").append(g);buttons([["Back","go",title]]);fit();
}
function arrive(i){
 const d=P.dates[i];cur_=d;st=D.fresh(d);slot=-1;const base=D.cast[d.disguise]||CH[i];
 Object.assign(S,{phase:"arrive",stop:i,hour:i,date:{...d,actor:mk(base,{rest:"wait"})},heart:0,glitch:null,sound:null,live:null,noticed:null,stared:null,reveal:null,match:null,arriveAt:t,leaveAt:0,bellAt:0,truth:null,guessed:null,temper:d.temper,ex:d.ex,staredOn:-1});visit();
 D.heart=st.heart;bar();swap();fx_.arrive(d.disguise);const who=D.DISGUISES[d.disguise];
 view(["p","",d.ex?D.STOPS[i]+". It's your ex.":D.STOPS[i],{id:"who"}],["h2","",who.name],["p","",(d.ex?"You know them as ":"")+who.job[0][d.ex?"toString":"toUpperCase"]()+who.job.slice(1)+", who "+d.see,{style:"margin-top:6px;font-size:18px"}],["p","note",D.TEMPER[d.temper].name+". "+D.HINT[d.temper]]);
 $("live").textContent=$("body").textContent;if(d.ex)wait(.5,()=>S.date.actor.emote("dates_gasp",1.6));
 buttons([["Sit down","go",()=>exchange(0)]]);
}
/* a line nobody says out loud */
function narr(txt,done){speaker=null;talk=0;typing=null;view(["p","",txt,{id:"say",className:"narr"}]);$("live").textContent=txt;wait(calm?.2:.7,done)}
function exchange(i){
 slot=i;const sl=cur_.slots[i],a=S.date.actor;Object.assign(S,{phase:"talk",glitch:null,sound:null,live:null});a.rest="wait";
 const g=sl.type=="waiter"||sl.type=="violin"?sl.type:null;
 if(g){visit(g);fx_.guest(g);a.emote("dates_awkward",2.2);if(g=="violin")S.stay=true}else visit();
 const ready=()=>{const c=sl.clue;let gap=.1;if(c&&sl.type!="line"){wait(.12,()=>show(c));gap=1.35}wait(gap,()=>choices(sl.e,k=>answer(sl,k)))};
 if(sl.type=="line")S.live={id:sl.clue,at:t,noted:false},st.shown.push(sl.clue);
 if(sl.type=="silence"){fx_.silence(2);a.mood="dates_normal";a.rest="dates_normal";narr(sl.e[0],ready)}
 else if(sl.type=="violin")narr(sl.e[0],ready);else if(g)say(S.guestActor,sl.e[0],ready);else say(a,sl.e[0],ready);
}
/* the three answers, each with its sign: a heart, a question mark, an exclamation mark */
function choices(e,f){
 S.phase="reply";const go=k=>()=>{if(S.phase=="reply"){f(k)}};
 buttons([[e[1],"rep",go(0)],[e[3],"rep",go(1)],[e[5],"rep",go(2)]],1);
 [...$("acts").children].forEach((b,k)=>{const s=el("span","k k"+k,ICON[k]);s.setAttribute("role","img");s.setAttribute("aria-label",KIND[k]);b.prepend(s)});fit();
}
const FACE={melt:["dates_melt","harp"],nervous:["dates_normal","kettle"],awkward:["dates_awkward",null],laugh:["laugh","harp"],hurt:["dates_pout","scratch"]};
function answer(sl,k){
 const d=cur_,a=S.date.actor,o=D.reply(d,st,slot,k),you=sl.e[1+k*2];if(k==1&&S.live&&!S.live.noted)notice(true);
 S.phase="clue";S.glitch=null;S.live=null;const[f,s]=FACE[o.mood];a.emote(f,2.6);if(s)fx_[s]();fx_.react(d.disguise,{melt:"aww",nervous:"hmm",awkward:"hmm",laugh:"laugh",hurt:"huff"}[o.mood]);heart_(o.up);
 const then=()=>{if(o.extra)show(o.extra);wait(o.extra?.5:.05,()=>{buttons([[slot<5?"Go on":"There goes the bell","go",slot<5?()=>exchange(slot+1):bell]]);S.phase="clue"})};
 if(/silence|violin|waiter/.test(sl.type))narr(o.text,then);else say(a,o.text,then);
 $("body").prepend(el("p","note you","You: "+you));fit();
}
function bell(){
 Object.assign(S,{phase:"bell",bellAt:t,glitch:null,sound:null,live:null});visit();fx_.bell();S.date.actor.emote("dates_gasp",1.4);
 view(["h2","","Ding ding"],["p","","Time to say what you really think."]);
 wait(1.3,()=>{if(!cur_.you)return ask();const e=D.YOU[cur_.disguise];S.phase="talk";say(S.date.actor,e[0],()=>choices(e,k=>{S.phase="talk";S.date.actor.emote("laugh",1.8);const w=st.heart;st.heart=min(100,w+10);heart_(st.heart-w);say(S.date.actor,e[2+k*2],()=>buttons([["Now it's my turn","go",ask]]))}))});
}
function ask(){
 const d=cur_;S.phase="guess";swap(D.tunes&&D.tunes.guess);S.date.actor.mood=S.date.actor.rest="dates_hopeful";
 const L=st.notes.map(id=>D.CLUES[id].note);view(["h2","","What are you, really?"],["p","notes",L.length?"":"You didn't write anything down. Maybe there was nothing to see."]);const p=$("body").lastChild;L.forEach(x=>p.append(el("span","chip",x)));
 $("live").textContent="What are you, really? Your notes: "+(L.join(". ")||"none");
 buttons([...d.options.map(k=>[nm(k),"opt",()=>guess(k)]),...(L.length?[[S.peek?"Look at the guide again":"See the guide, costs 40 points","wide",peek]]:[])],2);
}
/* which suspect is known for what */
function peek(){
 S.peek=true;const d=cur_;view(["h2","","Field guide"]);const T_=el("table","dt"),h=el("tr","",null,el("td","z0"));for(const k of d.options){const c=el("th");c.append(icon(k,44));c.setAttribute("aria-label",nm(k));c.title=nm(k);h.append(c)}T_.append(h);
 for(const id of st.notes){const r=el("tr","",null,el("th","l",D.CLUES[id].note));for(const k of d.options){const y=D.CLUES[id].who.includes(k),c=el("td",y?"y":"",y?"✓":"·");c.setAttribute("aria-label",nm(k)+(y?": yes":": no"));r.append(c)}T_.append(r)}
 $("body").append(T_);buttons(d.options.map(k=>[nm(k),"opt",()=>guess(k)]),2);fit();
}
function guess(k){
 if(S.phase!="guess")return;const d=cur_,a=S.date.actor,o=D.score(d,st,k);if(S.peek)o.total-=40;S.peek=false;total+=o.total;S.guessed=k;S.phase="reveal";res.push({...o,secret:d.secret,disguise:d.disguise,ex:d.ex});
 swap(D.tunes&&D.tunes.reveal);a.mood=a.rest="dates_normal";view(["h2","",nm(k)+"?"]);$("live").textContent="You say: "+nm(k);
 wait(1.25,()=>{fx_.reveal(d.secret,o.right);if(!o.right)return wrong(k,o);
  S.truth=d.secret;S.reveal={at:t,k:0,right:true};a.emo=null;a.mood=a.rest="dates_sparkle";if(D.voices&&D.voices[d.secret])a.ch={...a.ch,voice:D.voices[d.secret]};
  const b=book();b.met[d.secret]=(b.met[d.secret]||0)+1;store("nst-dates",b);view(["h2","",nm(d.secret)]);
  wait(2.9,()=>{a.rest="glad";say(a,D.TRUTH[d.secret][d.disguise],()=>buttons([["Go on","go",()=>after_(o)]]));$("body").prepend(el("h2","tr",nm(d.secret)));fit()})});
}
const sums=o=>`${o.guess?"Guess 300. ":""}Notes ${o.notes}. Heart ${o.heart}.${o.extra?" Match 150.":""}`;
const missed=()=>{const m=[...new Set(st.shown)].filter(id=>!st.notes.includes(id));return m.length?" You missed: "+D.CLUES[m[0]].note[0].toLowerCase()+D.CLUES[m[0]].note.slice(1)+".":""};
function onward(o){$("body").append(el("p","note",sums(o)+missed()));if(cur_.ex&&o.right){const q=el("p","note you","You: "+D.EXTRUTH[cur_.secret]);$("body").prepend(q)}buttons([[S.stop<4?"Next stop":"Last stop","go",()=>{if(S.stop<4)doors(()=>arrive(S.stop+1));else doors(choose)}]]);S.phase="after"}
function after_(o){
 const a=S.date.actor;
 if(o.match){S.match={at:t};S.phase="after";fx_.match();swap(D.tunes&&D.tunes.match);a.emote("dates_heartfull",4);burst({x:0,y:-200,n:26,shape:"heart",c:["#ff5b7f","#ff8fa3","#ffd27a","#fff1dc"],v:260,up:80,g:90,size:10,life:2});say(a,D.NUMBER[cur_.secret],()=>onward(o))}
 else{S.phase="after";a.rest="wait";say(a,D.ALMOST[cur_.disguise],()=>onward(o))}
}
function wrong(k,o){
 const a=S.date.actor,d=cur_;a.emote("dates_gasp",1);jar(5);a.rest="hurt";
 wait(.9,()=>{a.emote("dates_pout",3);say(a,D.WRONG[k][d.wrong],()=>buttons([["Oh dear","go",()=>{S.leaveAt=t;S.phase="after";swap();view(["p","","It was",{id:"who"}],["h2","",low(d.secret)],["p","",D.EXIT[d.secret],{style:"margin-top:6px;font-size:18px"}]);$("live").textContent=$("body").textContent;onward(o)}]]))});
}
function choose(){
 Object.assign(S,{phase:"choose",date:null,reveal:null,match:null,glitch:null,sound:null,res,at:t});visit();cur_=null;st=null;barEl=null;topbar(el("span","ds",`${total.toLocaleString()} points`));swap(D.tunes&&D.tunes.last);
 view(["h2","","The last stop"],["p","","You can get off with one of them. Who would you like to see again?",{style:"margin-top:4px;font-size:17px"}]);
 buttons([...res.map((r,i)=>[[D.DISGUISES[r.disguise].name,r.match?"Gave you their number":r.right?low(r.secret):"Still cross with you"],"opt",()=>finish(i)]),["Nobody, thanks","opt",()=>finish(-1)]],2);
}
function finish(i){
 if(S.phase!="choose")return;S.phase="end";S.at=t;const r=res[i],m=res.filter(x=>x.match).length,E=r?D.END[r.secret][r.match?0:1]:D.ALONE[S.stay?1:(total+res.length)%2*2];S.chosen=r||null;if(r){const ac=mk(D.cast[r.disguise],{mood:r.match?"dates_heartfull":"glad",rest:"glad"});S.date={disguise:r.disguise,secret:r.secret,actor:ac};S.arriveAt=S.leaveAt=S.bellAt=0;if(r.right){S.truth=r.secret;S.reveal={at:t-9,k:1,right:true}}}fx_.ending(r&&r.match?"sweet":r?"odd":"alone");
 const row=el("div","dr");row.setAttribute("role","img");row.setAttribute("aria-label",`${res.filter(x=>x.right).length} of 5 guessed, ${m} matches`);for(const x of res){const c=el("div",x.right?"":"no");c.append(icon(x.secret,46),el("b","",x.match?"♥":x.right?"✓":"×"));row.append(c)}
 const extra=[row];if(S.stay)extra.push(el("p","note",D.VIOLINBYE));
 finale({head:E[0],text:E[1],score:total,medal:D.medal(total),win:m>0,share:res.map(x=>x.match?"💘":x.right?"💛":"💔").join("")+` ${res.filter(x=>x.right).length}/5 unmasked`,extra});
}

css(`
#game[data-car="dates"] .ds{font-weight:700;font-size:16px;color:#fff1dc;white-space:nowrap}
#game[data-car="dates"] .dh{flex:1;min-width:50px;max-width:130px;height:16px;border-radius:9px;background:#2a0f2eb0;box-shadow:inset 0 0 0 2px #fff1dc88;overflow:hidden}
#game[data-car="dates"] .dh i{display:block;height:100%;border-radius:9px;background:#ff5b7f;transition:width .35s}
#game[data-car="dates"] .dh.full i{background:repeating-linear-gradient(115deg,#ff5b7f 0 8px,#ffd27a 8px 13px)}
#game[data-car="dates"] .dn{min-width:44px;height:44px;padding:0 13px;border-radius:22px;background:#fff1dc;color:#4a1636;font-size:15px;white-space:nowrap;pointer-events:auto}
#game[data-car="dates"] #chud{gap:9px;align-items:center}
#game[data-car="dates"] #acts .rep{display:flex;align-items:center;gap:10px;text-align:left;min-height:46px;font-size:16px;padding:5px 12px 5px 7px}
#game[data-car="dates"] .k{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:#fff;font-size:16px}
#game[data-car="dates"] .k1{border-radius:8px}#game[data-car="dates"] .k2{border-radius:50% 50% 50% 6px}
#game[data-car="dates"] #acts .opt{min-height:50px;font-size:16px;padding:5px 8px}
#game[data-car="dates"] #acts:has(.rep){gap:7px}
#game[data-car="dates"] .narr{font-style:italic}
#game[data-car="dates"] #body .you{margin:0 0 4px!important}#game[data-car="dates"] .tr{font-size:21px}
#game[data-car="dates"] .notes{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}
#game[data-car="dates"] .chip{background:var(--paper2);border-radius:8px;padding:4px 8px;font-size:15px;font-weight:600;line-height:1.15}
#game[data-car="dates"] .dg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px;font-size:15px;line-height:1.1;text-align:center}
#game[data-car="dates"] .dg canvas,#game[data-car="dates"] .dt canvas{display:block;margin:0 auto 3px}#game[data-car="dates"] .dg .no{opacity:.6}
#game[data-car="dates"] .dt{width:100%;border-collapse:collapse;font-size:15px;line-height:1.1;margin-top:4px}
#game[data-car="dates"] .dt .l{text-align:left;font-weight:600;padding:4px 4px 4px 0}#game[data-car="dates"] .dt td{text-align:center;width:48px;border-top:1px solid #4a163633}#game[data-car="dates"] .dt .z0{width:auto}#game[data-car="dates"] .dt th:not(.l){width:48px}#game[data-car="dates"] .dt .y{font-weight:800;font-size:20px}
#game[data-car="dates"] .dr{display:flex;gap:8px;margin-top:8px}#game[data-car="dates"] .dr div{position:relative}#game[data-car="dates"] .dr .no canvas{opacity:.45}
#game[data-car="dates"] .dr b{position:absolute;right:-4px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:var(--ink);color:#fff;font-size:13px;display:grid;place-items:center}
`);
const ME_=carriage({id:"dates",no:5,name:"Blind Date Express",genre:"Romantic comedy",line:"You go on five short dates. Look for clues, and guess who each person really is.",
 theme:{paper:"#fff3e2",paper2:"#ffdfc9",ink:"#4a1636",hot:"#b8324c",cool:"#17686f",good:"#9fe0c8"},panel:.44,panelMax:.74,
 poster(g,dt){if(D.poster)D.poster(g,dt);else fill(g,"#e8734a",g=>g.rect(-HW,-H,HW*2,H+60))},
 start(r){tk++;for(const k in S)delete S[k];Object.assign(S,{phase:"title",stop:0,hour:0,heart:0,date:null,guest:null});R=r.R;P=D.plan(R);total=0;res=[];cur_=null;st=null;barEl=null;title()},
 frame(g,dt){
  if(S.date){S.date.actor.step(dt);S.heart+=((st?st.heart:S.chosen?100:0)-S.heart)*(1-exp(-dt*5))}if(S.guest&&!S.guestActor)S.guestActor=mk(D.guests&&D.guests[S.guest]||CH[5],{});if(S.guest)S.guestActor.step(dt);
  if(S.reveal)S.reveal.k=cl((t-S.reveal.at)/2.8);
  if(D.scene)D.scene(g,dt,S);else{fill(g,"#e8734a",g=>g.rect(-HW-20,-H-20,HW*2+40,H+90));if(S.date)S.date.actor.draw(g,0,-20,.9)}
  bits(g,dt)},
 end(){tk++;S.phase="off";S.date=null;D.heart=0;fx_.hush()},
 key(e){if(/^[nN]$/.test(e.key)){notice();return true}if(/^[1-6]$/.test(e.key)){const b=$("a"+(e.key-1));if(b&&/reply|guess|choose/.test(S.phase)){b.click();return true}}return false},
 music:(C,dest)=>D.music(C,dest)});
cv.addEventListener("pointerdown",()=>{if(car===ME_)notice()});
D._test={get st(){return st},get date(){return cur_},get total(){return total},jump:(d,s,slotN=0)=>{const q=P.dates[0];Object.assign(q,{disguise:d,secret:s});arrive(0)}};
})();
