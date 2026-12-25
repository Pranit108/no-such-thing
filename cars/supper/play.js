/* The Last Course: the game itself.
   Extra fields on S for the artist: baronUp (he's still sitting), toast (he's speaking), flash.{what,no}, cat, police, spot (who the lamp is on while accusing), wet, case, title:{at,a,b}, wrong:{at}. */
(()=>{
const D=Supper,N_=D.NAMES,sfx=(k,...a)=>{try{D.sfx?.[k]?.(...a)}catch(e){console.error(e)}};
const SHORT={countess:"Countess",butler:"Butler",chef:"Chef",doctor:"Voss",singer:"Pearl",novelist:"Quince",champion:"Rook",boxer:"Tig"};
const ABBR={table:"Table",galley:"Galley",corridor:"Corr.",lounge:"Lounge",vestibule:"Vest."};
let R,night,K,S,said,total,tally,bag,G={},faces={};
const P='#game[data-car="supper"] ';
css(`${P}#panel{padding:20px 10px calc(10px + env(safe-area-inset-bottom,0px));gap:8px}
${P}#body{display:flex;flex-direction:column;gap:7px;flex:1;min-height:0}
${P}.talk{padding:0 6px;flex:1 0 5.25em;font-size:17px;line-height:1.25;overflow-wrap:break-word}
${P}.talk .w{font-size:15px;color:#5d4a3c;font-weight:700}
${P}.talk .hid{opacity:0}
${P}.talk b{font-weight:700;background:linear-gradient(#0000 60%,#f2c66d 0)}
${P}.talk.pen{font:400 20px/1.15 "Patrick Hand","Comic Sans MS",cursive;color:#15407a}
${P}.talk.pen b{background:linear-gradient(#0000 70%,#f2c66d 0)}
${P}.nb{display:grid;grid-template-columns:48px repeat(var(--c),minmax(0,1fr));gap:3px;padding:4px;background:#d9c49b;border-radius:10px}
${P}.nb>*{border-radius:6px;min-width:0}
${P}.nb .hd{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:46px;padding:0;font-size:12px;line-height:14px;font-weight:700;overflow:hidden}
${P}.nb .hd i{width:31px;height:31px;border-radius:50%;background-size:cover;display:block}
${P}.nb .hd.on{background:#fff6df}
${P}.nb .rw{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;font-size:13px;line-height:1.1;font-weight:700;padding-left:1px}
${P}.nb .rw small{font-size:12px;color:#1d6152}
${P}.nb .cell{position:relative;height:46px;padding:0;background:#fffaf0;font-size:13px;line-height:1;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;transition:transform .12s}
${P}.nb .cell.q{color:#8a7350;font-size:19px;box-shadow:inset 0 0 0 1.5px #c9b283}
${P}.nb .cell.q:hover{background:#fff}
${P}.nb .cell:active{transform:scale(.94)}
${P}.nb .cell.fl{color:#fff}
${P}.nb .cell.fl u{display:flex;justify-content:center;text-decoration:none;height:18px;font-size:12px;align-items:center;font-weight:600}
${P}.nb .cell.fl u i{width:19px;height:19px;border-radius:50%;background-size:cover;box-shadow:0 0 0 1.5px #fffaf0;margin:0 -2px;flex:none}
${P}.nb .cell.new{animation:inkin .5s cubic-bezier(.3,1.7,.5,1) both}
@keyframes inkin{from{transform:scale(1.5) rotate(-5deg);opacity:0}}
${P}.nb .cell.try{box-shadow:inset 0 0 0 3px #9c1f3a;color:#9c1f3a;animation:tryme 1.1s infinite alternate}
@keyframes tryme{to{background:#ffdf9a}}
${P}.nb .cell.pair{box-shadow:0 0 0 2px #fffaf0,0 0 0 4px #1c2f2a55}
${P}.nb .cell.sel{box-shadow:0 0 0 2px #fffaf0,0 0 0 5px #9c1f3a;z-index:1}
${P}.nb .cell.bad::after,${P}.nb .cell.sure::after{position:absolute;right:-4px;top:-8px;min-width:17px;height:17px;border-radius:9px;font:700 13px/17px Barlow,sans-serif;text-align:center}
${P}.nb .cell.bad::after{content:"!";background:#9c1f3a;color:#fff;box-shadow:0 0 0 1.5px #fff}
${P}.nb .cell.sure::after{content:"\\2713";background:#f2c66d;color:#1c2f2a;box-shadow:0 0 0 1.5px #fff}
${P}.nb .cell.cat::before{content:"";position:absolute;inset:-9px 0 0;z-index:2;background:var(--cat) center bottom/100% auto no-repeat}
${P}.nb .shake{animation:nope .4s}
@keyframes nope{25%{transform:translateX(-5px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}}
${P}.nb.off .cell.q{opacity:.55}
${P}#acts{gap:7px;min-height:48px}
${P}.talk.big{font-size:23px;line-height:1.3;padding:12px 10px 0}
${P}.talk.big.pen{font-size:27px;line-height:1.2}
${P}.talk b:has(.hid){background:none}
${P}#acts button{min-height:48px;font-size:16px;padding:6px}
${P}#acts .fake{font-size:18px}
${P}.chip_{background:#1c2f2ae6;border-radius:22px;padding:0 13px;min-height:40px;display:flex;align-items:center;gap:7px;font-size:15px;white-space:nowrap;color:#fbf1dc}
${P}.chip_ b{font:400 19px/1 "Bowlby One",Impact,sans-serif;color:#fff}
${P}.chip_.bump{animation:nope .4s}
${P}.who6{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:8px 6px;padding:2px 4px}
${P}.who6 button{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:14px;line-height:1.1;padding:5px 0;border-radius:12px;min-height:84px}
${P}.who6 button i{width:58px;height:58px;border-radius:50%;background-size:cover;box-shadow:0 0 0 2px #1c2f2a}
${P}.who6 button[aria-pressed=true]{background:#9c1f3a;color:#fff}
${P}.bill{list-style:none;margin:0;padding:0 6px;font-size:16px;line-height:1.55}
${P}.bill li{display:flex;justify-content:space-between;gap:10px;border-bottom:1.5px dotted #b99f6d}
${P}.bill b{font-variant-numeric:tabular-nums}
${P}#body h2{padding:0 6px}
@media(max-height:660px){${P}.talk{font-size:16px;flex-basis:4.95em}${P}.talk.pen{font-size:18px}${P}.nb .cell{height:44px}${P}.nb .hd{height:44px}${P}#panel{gap:6px;padding-top:16px}${P}#acts button{min-height:44px}}
@media(min-width:600px){${P}.nb .cell{font-size:15px}${P}.nb .hd{font-size:14px}${P}.nb .rw{font-size:15px}${P}.nb{grid-template-columns:64px repeat(var(--c),minmax(0,1fr))}}`);
const CAT="url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><path d="M8 58Q4 34 17 28L15 10l10 8h10l10-8-2 18q13 6 9 30z" fill="#2b2431"/><path d="M52 56q10-12 1-22" stroke="#2b2431" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="25" rx="3.500" ry="4.500" fill="#f2c66d"/><ellipse cx="36" cy="25" rx="3.500" ry="4.500" fill="#f2c66d"/><path d="M24 22v6M36 22v6" stroke="#2b2431" stroke-width="1.600"/><path d="M28 31h4l-2 2.500z" fill="#ff93b8"/></svg>')+"\")";

/* ---------- little helpers ---------- */
const face=k=>{if(!faces[k]){const c=D.cast?.[k];faces[k]=c?`url(${mug({...c,top:0},N_[k]?N_[k][2]:"#e8c9a0",{},88).toDataURL()})`:"none"}return faces[k]};
const pic=k=>{const i=el("i");i.style.backgroundImage=face(k);return i};
const man=k=>S.suspects.find(x=>x.key===k).actor,at=k=>S.suspects.findIndex(x=>x.key===k),nm=k=>N_[k][1],Nm=k=>nm(k).replace(/^t/,"T"),crs=c=>D.COURSES[c];
const fillin=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]??m);
const loud=(k,m,secs=1.600)=>man(k).emote(m,secs);
const others=(f,not=[])=>S.suspects.forEach(x=>{if(!not.includes(x.key)&&!x.gone)f(x.actor,x.key)});
const line_=(id,l)=>{const m=bag[id]=bag[id]||[];if(!m.length)m.push(...R2.shuf(l.map((_,i)=>i)));return l[m.pop()]};
let R2;/* a second stream of chance for jokes, so the number of taps never changes the case */
/* types into the talking part of the ticket and leaves the notebook alone. a: who speaks, or null for the notebook */
let busy=false,afterTalk=null;
function talkTo(a,txt,done){
 flush();const p=G.talk;if(!p||!p.isConnected){return done&&done()}p.className="talk"+(a?"":" pen")+(G.nb?"":" big");p.replaceChildren();
 if(a){p.append(el("span","w",a.ch.n+" "),el("br"))}
 const spans=[];txt.split(/(\*[^*]+\*)/).forEach(s=>{if(!s)return;const b=s[0]=="*",e=el(b?"b":"span");p.append(e);for(const ch of b?s.slice(1,-1):s){const q=el("span","hid",ch);e.append(q);spans.push(q)}});
 $("live").textContent=(a?a.ch.n+": ":"")+txt.replace(/\*/g,"");
 if(!a){spans.forEach(s=>s.className="");speaker=null;talk=0;sfx("note");done&&later(.05,done);return}
 speaker=a;a.mood="talk";typing={spans,i:0,at:t,done:()=>{done&&done()}};
}
/* finishes whatever is being said, now */
const flush=()=>{for(let i=0;i<3&&typing;i++){typing.at=-999;type()}};
/* a run of lines. each: {a:key or "baron" or null, s:text, f:when it starts, hold}. Goes on by itself, or sooner on Next */
function beats(list,done){
 let i=-1,gone=false,mine=0;const next=()=>{if(gone)return;flush();const id=++mine;if(++i>=list.length){gone=true;$("acts").innerHTML="";return done()}
  const b=list[i];b.f&&b.f();const a=b.a==="baron"?S.baron:b.a?man(b.a):null;S.focus=b.a&&b.a!=="baron"?at(b.a):b.focus??-1;
  const go=()=>later(b.hold??1.500+b.s.length*.034,()=>id===mine&&next());
  if(b.s)talkTo(a,b.s,go);else later(b.hold||1,()=>id===mine&&next());
  if(b.lock){$("acts").innerHTML="";later(b.lock,()=>id===mine&&acts([["Next","go",next]]))}else acts([["Next","go",next]])};
 next();
}
const acts=(l,n)=>{const k=l.map(x=>x[1]+x[0]).join();if(acts.k===k&&$("acts").children.length===l.length){l.forEach((x,i)=>$("a"+i).onclick=()=>{tone(520,.06,.1);x[2]($("a"+i))});return}buttons(l,n);acts.k=k};
/* an empty ticket with only the talking part */
const plain=(...more)=>{const B=$("body");B.replaceChildren(G.talk=el("div","talk"),...more);G.nb=null;$("acts").innerHTML="";fit()};

/* ---------- the notebook ---------- */
function drawBook(){
 const n=K.keys.length,b=G.nb=el("div","nb");b.style.setProperty("--c",n);b.append(el("span"));G.cell=[{},{},{}];G.hd={};G.rw=[];
 for(const k of K.keys){const h=G.hd[k]=el("button","hd","",pic(k),el("span","",SHORT[k]));h.setAttribute("aria-label","Say hello to "+nm(k));h.onclick=()=>hello(k);b.append(h)}
 for(let c=0;c<3;c++){b.append(G.rw[c]=el("span","rw","",el("span","",crs(c))));for(const k of K.keys){const e=G.cell[c][k]=el("button","cell q","?");e.onclick=()=>tap(c,k);b.append(e)}}
 $("body").replaceChildren(G.talk=el("div","talk pen"),b);$("acts").innerHTML="";acts.k="";for(let c=0;c<3;c++)for(const k of K.keys)paintCell(c,k);fit();
}
function tale(c,k){const x=said[c][k];return `${Nm(k)}, *${crs(c)}*: ${D.PLACE[x.at].at}, ${x.with.length?"with "+x.with.map(nm).join(" and "):"alone"}.`}
function paintCell(c,k,fresh){
 const e=G.cell[c][k],x=said[c][k],m=K.mark[c+k]||{};
 if(!x){e.className="cell q"+(G.hint&&G.hint.c===c&&G.hint.k===k?" try":"");e.textContent="?";e.setAttribute("aria-label",`Ask ${nm(k)} about the ${crs(c)}`);return}
 e.className="cell fl"+(fresh?" new":"")+(G.sel.some(s=>s.c===c&&s.k===k)?" sel":G.sel.length===1&&G.sel[0].c===c?" pair":"")+(m.bad?" bad":"")+(m.sure?" sure":"")+(K.cat&&K.cat.c===c&&K.cat.k===k?" cat":"");e.style.setProperty("--cat",CAT);
 e.style.background=D.PLACE[x.at].hue;e.replaceChildren(el("span","",K.keys.length>4&&w<600?ABBR[x.at]:D.PLACE[x.at].n),el("u","",null,...(x.with.length?x.with.map(k=>pic(k)):["alone"])));
 e.setAttribute("aria-label",tale(c,k).replace(/\*/g,"")+(m.bad?" Part of a clash.":"")+(m.sure?" Certain.":""));e.setAttribute("aria-pressed",G.sel.some(s=>s.c===c&&s.k===k));
}
const paintAll=()=>{for(let c=0;c<3;c++)for(const k of K.keys)paintCell(c,k)};
function bar(){
 topbar(G.c1=el("span","chip_","",`Case ${K.no+1} of 3`),G.c2=el("span","chip_","",el("b","",String(max(0,K.left))),K.left==1?"question":"questions"));
}
const idle=()=>{busy=false;S.phase="table";rest();menu()};
const rest=()=>others((a,k)=>{a.mood=a.rest="wait";a.look=null});
function menu(){
 if(busy||!G.nb)return;G.nb.classList.toggle("off",K.left<=0);
 const two=G.sel.length===2;acts([[two?"That doesn't add up!":G.sel.length?"Now tap another one":"Tap two that don't match",two?"fake":"",two?shout:()=>pen(G.sel.length?`Now choose another answer about the *${crs(G.sel[0].c)}*.`:"Tap two answers in the same row that *cannot both be true*.")],["Accuse","go",accuse]],2);
 $("acts").style.gridTemplateColumns="minmax(0,2.300fr) minmax(0,1fr)";
}
const pen=s=>talkTo(null,s);
function hello(k){if(busy)return flush();S.focus=at(k);sfx("pick");const b=K.back.includes(k);talkTo(man(k),line_((b?"bk":"hi")+k,b?D.BACK[k]:D.HELLO[k]));man(k).emote(b?"supper_sulk":"supper_alibi",.5)}

function tap(c,k){
 if(typing)flush();if(busy)return;
 if(K.cat&&K.cat.c===c&&K.cat.k===k){K.cat=null;S.cat=null;sfx("cat");paintCell(c,k);return pen("The cat moves to somebody's lap. It was *not* sorry.")}
 if(!said[c][k])return ask(c,k);
 sfx("pick");const i=G.sel.findIndex(s=>s.c===c&&s.k===k);if(i>=0)G.sel.splice(i,1);else{if(G.sel.length&&G.sel[0].c!==c)G.sel=[];if(G.sel.length>1)G.sel.shift();G.sel.push({c,k})}
 S.focus=at(k);man(k).look=[0,0];paintAll();menu();
 if(G.sel.length===2)pen(tale(c,G.sel[0].k)+" "+tale(c,G.sel[1].k));else if(G.sel.length)talkTo(man(k),K.lines_[c+k]||tale(c,k));else pen("Crossed out. Neatly.");
}
/* one question. Everybody else listens, and their faces are worth watching */
function ask(c,k){
 if(K.left<=0){sfx("wrong");$("a1")?.classList.add("shake");return pen("No questions left. The police are on the step. *Point at somebody.*")}
 busy=true;G.sel=[];G.hint=null;K.left--;K.asked++;said[c][k]=K.claims[c][k];K.lines_[c+k]=K.lines[c][k];paintAll();G.cell[c][k].classList.add("sel");$("acts").innerHTML="";acts.k="";bar();
 S.phase="ask";S.focus=at(k);D.focusKey=k;sfx("pick");others(a=>{a.mood=a.rest="listen"},[k]);const a=man(k),x=K.claims[c][k];others((o,j)=>{const d=at(k)-at(j);o.look=[cl(d*.6,-1,1),0]},[k]);
 later(.28,()=>talkTo(a,K.lines[c][k],()=>{
  paintCell(c,k,1);sfx("note");G.cell[c][k].classList.remove("sel");react(c,k,x);later(.55,()=>after_(c,k));
 }));
}
function react(c,k,x){
 /* the people named look up. Somebody who knows it isn't so can't always hide it: early in the night they are bad at it */
 others((o,j)=>{
  const wrong=clash_(k,x,j,K.truth[c][j]),tell=[.95,.65,.45][K.no];o.look=null;
  if(wrong&&random()<tell)o.emote(j==="boxer"?"gasp"in EMO?"gasp":"supper_gasp":"supper_side",1.700);
  else if(x.with.includes(j))o.emote("supper_alibi",1.100);
  else if(random()<.16)o.emote(pick(["supper_side","supper_innocent","supper_snort"]),1.300);
 },[k]);if(K.keys.includes("novelist")&&k!=="novelist"&&random()<.35)loud("novelist","supper_note",1.500);
}
const clash_=(k,x,j,y)=>D.clash(k,x,j,y);
/* what happens between questions: the tunnel, the surprises, and in the first case a little help */
function after_(c,k){
 S.focus=-1;D.focusKey=null;D.heat=cl(1-K.left/8);
 if(!K.dark&&K.asked>=K.darkAt&&K.window.some(q=>!said[q.c][q.k]))return dark();
 const w=K.wild.find(q=>!q.done&&K.asked>=q.on);if(w){w.done=true;if(WILD[w.id](w)!==false)return}
 idle();teach(c,k);
}
const fresh_=()=>D.pairs(said,K.keys).filter(p=>!K.shouted[p.c+p.a+p.b]&&!K.shouted[p.c+p.b+p.a]);
function teach(c,k){
 const x=said[c][k],P_=fresh_(),T_=D.TEACH;
 if(K.no===0){
  if(P_.length&&!K.hits){G.hint=null;return later(.9,()=>{if(!busy&&!typing&&!G.sel.length){pen(fillin(T_.clash,{c:crs(P_[0].c)}));G.cell[P_[0].c][P_[0].a].classList.add("pair");G.cell[P_[0].c][P_[0].b].classList.add("pair")}})}
  hint();const s=x.at==="galley"?T_.galley:K.asked===1?T_.one:K.asked===2?T_.row:!x.with.length&&!K.told?(K.told=1,T_.alone):"";if(s)later(1.700,()=>!busy&&!typing&&!G.sel.length&&pen(fillin(s,{c:crs(c),n:Nm(k)})));
 }else if(P_.length&&K.left<3)later(1.500,()=>!busy&&!typing&&!G.sel.length&&pen(`Something in the *${crs(P_[0].c)}* row doesn't add up.`));
 else if(!K.left)later(1.500,()=>!busy&&!typing&&pen(D.TEACH.done));
}
function hint(){if(K.no||K.asked>5||K.left<1)return G.hint=null;const q=D.nextAsk(said,K.keys,[K.course,(K.course+1)%3,(K.course+2)%3]);G.hint=q;if(q)paintCell(q.c,q.k)}

/* ---------- THAT DOESN'T ADD UP ---------- */
function shout(){
 const[p,q]=G.sel,c=p.c;if(busy)return;busy=true;flush();$("acts").innerHTML="";acts.k="";
 const id=c+p.k+q.k,again=K.shouted[id]||K.shouted[c+q.k+p.k];
 if(again){G.sel=[];paintAll();idle();return pen("You've shouted about those two already. They heard.")}
 if(!clash_(p.k,said[c][p.k],q.k,said[c][q.k])){
  K.wrong++;K.left--;S.wrong={at:t};sfx("wrong");jar(5);bar();G.c2.classList.add("bump");[p,q].forEach(s=>G.cell[c][s.k].classList.add("shake"));others(a=>a.emote("supper_stare",1.700));G.sel=[];
  const who_=R2.pick(K.keys);later(1.300,()=>{loud(who_,"supper_side",.6);S.focus=at(who_);talkTo(man(who_),line_("wr"+who_,D.WRONG[who_]),()=>{paintAll();toast(`One question and ${-D.POINTS.wrong} points gone`,2.400);idle()})});return}
 K.shouted[id]=1;G.sel=[];S.phase="clash";S.clash={at:t,a:at(p.k),b:at(q.k),pa:D.PLACE[said[c][p.k].at].n,pb:D.PLACE[said[c][q.k].at].n};S.focus=-1;sfx("clash");jar(14);others(a=>a.emote("supper_gasp",2.200),[p.k,q.k]);
 const A1=man(p.k),B1=man(q.k),side=at(p.k)<at(q.k)?1:-1;A1.look=[side,0];B1.look=[-side,0];A1.emote("supper_gasp",1);B1.emote("supper_gasp",1);
 $("live").textContent="That doesn't add up! You're right.";G.talk.replaceChildren();
 const sec=K.secret&&c===K.secret.c&&(p.k===K.secret.k||q.k===K.secret.k),big=c===K.course,twice=big&&K.caught;K.mark[c+p.k]={...K.mark[c+p.k],bad:1};K.mark[c+q.k]={...K.mark[c+q.k],bad:1};
 const worth=K.pts[c]?D.POINTS.again:D.POINTS.clash;K.pts[c]?K.again++:(K.pts[c]=1,K.hits++);if(big)K.caught=1;
 later(1,()=>{A1.mood=A1.rest=B1.mood=B1.rest="supper_point"});
 later(calm?1.600:2.500,()=>{S.clash=null;S.phase="ask";paintAll();toast(`Good ear. ${worth} points`,1.900);
  const base=[p.k,q.k];
  if(sec){const s=K.secret.k,o=base.find(k=>k!==s),y=D.SECRET[s][K.secret.i];
   return beats([{a:o,s:R2.pick(D.BOTH)+" "+line_("cl"+o,D.CLASH[o])},{a:s,s:y[1],f(){man(s).mood=man(s).rest="supper_sulk";man(o).mood=man(o).rest="listen";man(o).look=null;others(a=>a.emote("supper_stare",2),[s])}},{a:R2.pick(K.keys.filter(k=>k!==s)),s:R2.pick(D.TUT),f(){sfx("giggle");others(a=>a.emote("supper_snort",3),[s])}}],()=>{
    said[c][s]=K.truth[c][s];K.lines_[c+s]=y[1];K.owned=1;for(const k of K.keys)if(K.mark[c+k]?.bad)K.mark[c+k]={};K.mark[c+s]={sure:1};paintAll();idle();S.focus=-1;pen(`${Nm(s)} was only being silly. The page is *corrected*. Somebody else is the real liar.`)})}
  if(twice){const l=K.culprit;return beats([{a:l,s:line_("ck"+l,D.CRACK[l]),f(){loud(l,"supper_crack",5);man(l).look=null;others(a=>a.emote("supper_side",3),[l])}}],()=>{idle();S.focus=-1;pen(`Two people say ${nm(l)} wasn't there. *That's no accident.*`)})}
  beats([{a:base[0],s:line_("cl"+base[0],D.CLASH[base[0]])},{a:base[1],s:R2.pick(D.BOTH)+" "+line_("cl"+base[1],D.CLASH[base[1]])}],()=>{
   busy=true;S.phase="ask";S.focus=-1;pen(K.secret&&!K.owned?"Nobody owned up to anything silly. *This is the big one.* Lean on one of them.":"One of these two is lying. *Press one of them* and see whom they name.");
   acts([...base.map(k=>["Lean on "+nm(k),"",()=>lean(c,k,base)])],2)});
 });
}
/* costs nothing. Honest or not, they name somebody who ought to know */
function lean(c,k,base){
 $("acts").innerHTML="";acts.k="";const x=said[c][k],l=k===K.culprit&&c===K.course,o=base.find(j=>j!==k),w=x.with.filter(j=>j!==o&&!said[c][j])[0]||x.with.filter(j=>j!==o)[0]||x.with[0];S.focus=at(k);man(o).mood=man(o).rest="listen";man(k).look=null;
 const s=l&&K.no===0?line_("ck"+k,D.CRACK[k]):w?fillin(line_("ln"+k,D.LEAN[k]),{w:nm(w)}):D.LEANALONE[k][0];
 if(l&&K.no===0){loud(k,"supper_crack",5);sfx("cork")}else{man(k).mood=man(k).rest="supper_alibi"}
 talkTo(man(k),s,()=>later(l&&K.no===0?1.700:1.100,()=>{idle();S.focus=-1;
  if(K.no===0){const third=K.keys.find(j=>!base.includes(j)&&!said[c][j]&&base.some(b=>said[c][b].with.includes(j)))||K.keys.find(j=>!base.includes(j)&&!said[c][j]);G.hint=third&&K.left>0?{c,k:third}:null;paintAll();pen(l?"That was *not* a normal answer. Ask someone else who should know, or choose the guilty person.":D.TEACH.after)}
  else if(w&&!said[c][w]&&K.left>0){G.hint={c,k:w};paintAll();G.hint=null}}));
}

/* ---------- the tunnel: one true thing in the window ---------- */
function dark(){
 const q=K.window.find(q=>!said[q.c][q.k]);K.dark=true;busy=true;S.phase="dark";S.dark={at:t,key:q.k,c:q.c};S.focus=-1;sfx("lights",false);setTun(true);pen("The lights go out. *Watch the window.*");$("acts").innerHTML="";acts.k="";
 later(3.300,()=>{S.dark=null;S.phase="table";setTun(false);sfx("lights",true);others(a=>a.emote("supper_innocent",1.800));
  const L=R2.shuf([q.k,...R2.shuf(K.keys.filter(k=>k!==q.k)).slice(0,2)]);pen(`At the *${crs(q.c)}*, somebody passed that window. Whose shape was it?`);
  acts(L.map(k=>[SHORT[k],"",()=>{acts.k="";
   if(k===q.k){said[q.c][q.k]=K.truth[q.c][q.k];K.mark[q.c+q.k]={sure:1};K.lines_[q.c+q.k]="";paintCell(q.c,q.k,1);loud(k,"supper_gasp",1.500);S.focus=at(k);[74,79,86].forEach((n,i)=>tone(440*2**((n-69)/12),.2,.09,"triangle",i*.08));idle();pen("Yes. "+tale(q.c,q.k)+" *Windows don't lie.*")}
   else{sfx("wrong");loud(k,"supper_sulk",1.600);S.focus=at(k);idle();pen(`${Nm(k)} is a completely different shape. Whoever it was, *they're gone*.`)}hint()}]),3)});
}
/* a true square for nothing */
const gift=()=>{const q=K.window.find(q=>!said[q.c][q.k]);if(!q)return null;said[q.c][q.k]=K.truth[q.c][q.k];K.mark[q.c+q.k]={sure:1};K.lines_[q.c+q.k]="";return q};
const WILD={
 faint(w){busy=true;const d=man("doctor");S.focus=at("doctor");d.emote("supper_faint",60);sfx("faint");jar(4);$("acts").innerHTML="";acts.k="";others(a=>a.emote("supper_gasp",1.500),["doctor"]);
  const h=R2.pick(K.keys.filter(k=>k!=="doctor"));later(1.500,()=>{talkTo(null,fillin(R2.pick(D.FAINT),{w:Nm(h)}));acts([["Prop up the doctor","go",()=>{acts.k="";$("acts").innerHTML="";sfx("cork");d.emote("supper_prop",4);talkTo(d,R2.pick(D.REVIVE),()=>later(.8,()=>{const q=gift();paintAll();if(q){paintCell(q.c,q.k,1);pen("The doctor saw it from the floor. "+tale(q.c,q.k)+" *Certain.*")}idle();S.focus=-1}))}]])})},
 turn(w){busy=true;const c=crs(R2.int(3));S.focus=at(w.k);const L=R2.shuf(D.EXCUSE).slice(0,3);if(!L.some(x=>/25/.test(x[1])))L[0]=R2.pick(D.EXCUSE.filter(x=>/25/.test(x[1])));others(a=>a.look=[0,0]);man(w.k).mood=man(w.k).rest="supper_side";
  $("acts").innerHTML="";acts.k="";talkTo(man(w.k),fillin(D.TURN[w.k],{c}),()=>acts(L.map(x=>[x[0],"",()=>{acts.k="";if(/25/.test(x[1])){K.extra+=25;[72,79].forEach((n,i)=>tone(440*2**((n-69)/12),.16,.09,"triangle",i*.09))}others(a=>a.emote(/25/.test(x[1])?"love"in EMO&&random()<.3?"love":"supper_snort":"supper_stare",1.800));idle();S.focus=-1;pen(x[1])}]),3))},
 wire(w){sfx("wire");const d=w.more?1:-1;if(d<0&&K.left<2)return false;busy=true;S.focus=-1;K.left+=d;bar();G.c2.classList.add("bump");pen("*Telegram.* "+R2.pick(w.more?D.WIRE.more:D.WIRE.less).replace(/STOP$/,"").toLowerCase().replace(/^./,x=>x.toUpperCase()).replace(/ stop /g,". ").replace(/\. (.)/g,(m,a)=>". "+a.toUpperCase()).trim()+".");toast(d>0?"One more question":"One question fewer",2.400);acts([["Stop","go",()=>{acts.k="";idle();pen("Back to the notebook.")}]])},
 cat(w){const L=[];for(let c=0;c<3;c++)for(const k of K.keys)if(said[c][k])L.push({c,k});if(!L.length)return false;K.cat=R2.pick(L);S.cat={at:t};sfx("cat");paintAll();idle();pen(R2.pick(D.CAT).replace("{c}",crs(K.cat.c))+" *Tap it off.*")},
 talk(w){sfx("snore");S.focus=-1;S.sleeptalk={at:t};busy=true;pen(D.SLEEPTALK[crs(w.c)]);K.zzz=w.c;G.rw[w.c].append(el("small","","clean"));others(a=>{a.look=[0,1]});acts([["He's never wrong asleep","go",()=>{acts.k="";idle();pen(`So nothing happened at the *${crs(w.c)}*. Not to the bowl, anyway.`)}]])},
};

/* ---------- pointing the finger ---------- */
function accuse(){
 if(busy)return;flush();busy=true;S.phase="table";S.focus=-1;let who_=null,c_=null;sfx("page");D.tunes&&musicSwap(D.tunes.accuse);S.phase="accuse";S.spot=null;
 const back=()=>{musicSwap(D.music);S.phase="table";S.spot=null;S.focus=-1;drawBook();for(let c=0;c<3;c++)if(K.zzz===c)G.rw[c].append(el("small","","clean"));idle();pen("Take your time. *He isn't going anywhere.*")};
 const row=el("div","who6");row.style.setProperty("--c",K.keys.length>4?3:4);const bs=K.keys.map(k=>{const b=el("button","","",pic(k),el("span","",Nm(k).replace(/^The (.)/,(m,c)=>c.toUpperCase())));b.setAttribute("aria-pressed","false");b.onclick=()=>{who_=k;sfx("pick");bs.forEach(x=>x.setAttribute("aria-pressed",x===b));S.spot=S.focus=at(k);loud(k,pick(["supper_innocent","supper_gasp","supper_side"]),1.500);step2()};row.append(b);return b});
 view(["h2","","Who did it?"]);$("body").append(row);$("live").textContent="Who did it?";acts.k="";
 const step2=()=>{acts([["Back","",back],...[0,1,2].map(c=>[crs(c),"fake",()=>{c_=c;verdict(who_,c)}])],4);$("body").querySelector("h2").textContent=`${Nm(who_)}. At which course?`};
 const joke=()=>{busy=true;sfx("snore");$("body").querySelector("h2").textContent=D.BARONACCUSED};
 acts([["Back to the notebook","",back],["The Baron!","",joke]],2);fit();
}
function verdict(k,c){
 const right=k===K.culprit,exact=right&&c===K.course,cu=K.culprit,quin=K.keys.includes("novelist")&&k!=="novelist",h=R2.pick(K.keys.filter(j=>j!==k));acts.k="";plain();S.phase="accuse";S.focus=-1;S.spot=null;S.verdict={at:t,k:at(k)};others(a=>{a.mood=a.rest="supper_stare"});
 const L=[{a:quin?"novelist":null,s:quin?"'"+R2.pick(D.GATHER)+"'":R2.pick(D.GATHER)},{a:h,s:D.HECKLE[h][0]}];
 if(R2.chance(.4))L.push({a:null,s:R2.pick(D.SNORE),f(){sfx("snore")},hold:2.600});
 L.push({a:quin?"novelist":null,s:fillin(R2.pick(quin?D.NARR:D.POINT),{n:nm(k),c:crs(c)}),f(){sfx("accuse");S.spot=at(k);S.focus=at(k);others(a=>a.emote("supper_gasp",2.400),[k])},hold:2.200});
 beats(L,()=>{S.focus=at(k);
  if(right){S.culprit=at(k);sfx("win");jar(7);loud(k,"supper_crack",2.200);burst({x:0,y:-300,n:40,w:300,c:["#e0b252","#fbf1dc","#9c1f3a"],shape:"paper",v:120,g:160,life:2.200});
   beats([{a:k,s:line_("gu"+k,D.GUILTY[k])}],()=>flashback(exact,k,c))}
  else{sfx("lose");loud(k,"hurt"in EMO?"hurt":"weep"in EMO?"weep":"supper_weep",2.500);beats([{a:k,s:line_("in"+k,D.INNOCENT[k])},{a:cu,s:D.AWAY[cu][0],f(){loud(cu,"supper_innocent",3)}},{a:null,s:fillin(R2.pick(D.FALSEEND),{n:Nm(k),k:nm(cu),s:K.station}).replace(/^the/,"The"),f(){sfx("cuffs");S.suspects[at(k)].gone=true}}],()=>flashback(false,k,c))}
 });
}
/* a silent film of what really happened */
function flashback(exact,k,c){
 const cu=K.culprit,set=(step,o={})=>()=>{S.phase="flash";S.flash={at:t,step,key:cu,course:K.course,what:K.deed[0],why:K.deed[1],...o};sfx(["page","step","pour","page"][step]);if(step===1)loud(cu,"supper_side",3.500);if(step===2)loud(cu,"supper_alibi",5)};S.focus=-1;D.focusKey=cu;
 beats([{a:null,s:`Meanwhile, during the *${crs(K.course)}*...`,f:set(0),hold:2},{a:null,s:`${Nm(cu)} slipped into the galley. *Alone.*`,f:set(1),hold:2.800},{a:null,s:`Into the bowl went ${K.deed[0]}.`,f:set(2)},{a:null,s:K.deed[1],f:set(3)}],()=>{S.flash=null;D.focusKey=null;wake(exact,k,c)});
}
function wake(exact,k,c){
 S.phase="reveal";S.baronUp=true;S.wet=true;if(D.cast)D.cast.baron.wet=1;S.baron.mood=S.baron.rest="supper_wake";S.baron.sup_=null;sfx("splash");others(a=>{a.mood=a.rest="supper_stare"});musicSwap(D.music);
 beats([{a:null,s:"The Baron sits up.",hold:1.700},{a:"baron",s:K.wake,f(){S.baron.rest="glad"}}],()=>bill(exact,k,c));
}
function bill(exact,k,c){
 const right=k===K.culprit,o={who:right,course:exact,clashes:K.hits,again:K.again,spare:K.left,wrong:K.wrong,extra:K.extra},pts=D.score(o),q=D.POINTS;total+=pts;tally.push({right,exact,pts});if(!right)jailed.push(k);
 const rows=[[right?"Right person":"Wrong person",right?q.who:0]];if(right)rows.push([exact?"Right course":`Wrong course (it was the ${crs(K.course)})`,exact?q.course:0]);if(K.hits||K.again)rows.push([`Clashes caught, ${K.hits+K.again}`,K.hits*q.clash+K.again*q.again]);if(right&&K.left>0)rows.push([`Questions to spare, ${K.left}`,K.left*q.spare]);if(K.wrong)rows.push([`Shouted at nothing, ${K.wrong}`,K.wrong*q.wrong]);if(K.extra)rows.push(["Honesty",K.extra]);
 S.focus=-1;acts.k="";sfx("cork");const u=el("ul","bill","",...rows.map(([a,b])=>el("li","",null,el("span","",a),el("b","",String(b)))));
 view(["h2","",right?exact?"Case closed":"Right person, wrong plate":`It was ${nm(K.culprit)}`],["p","note",right?fillin(R2.pick(D.EPILOGUE),{n:Nm(k),s:K.station}):`${Nm(k)} will be back by the next course.`,{style:"margin:0;padding:0 6px"}]);$("body").append(u);
 topbar(el("span","chip_","",`Case ${K.no+1} of 3`),el("span","chip_","",el("b","",total.toLocaleString()),"points"));
 buttons([[["He wants seconds","He wants thirds","Get off the train"][K.no],"go",()=>K.no<2?doorsTo(()=>open(K.no+1)):end()]]);
}
const doorsTo=f=>{sfx("page");S.phase="title";S.title=null;S.iris={at:t,out:1};$("acts").innerHTML="";later(calm?.05:.6,f)};
function end(){
 const n=tally.filter(x=>x.right).length,e=tally.filter(x=>x.exact).length,m=D.STAMPS.filter(x=>total>=x).length;S.phase="reveal";run.over=true;
 const head=n===3?e===3?"Three for three":"Nobody got away":n===2?"One walked free":n===1?"A lucky finger":"You arrested the furniture",text=["The police have asked you to stop helping.","One real culprit, two very confused guests.","Two villains caught. The third one sent a postcard.","Every villain caught. The Baron is asking about breakfast."][n];
 finale({head,text,score:total,medal:m,win:n>1,share:"The Last Course "+tally.map(x=>x.exact?"🎯":x.right?"👉":"🥣").join("")});
}

/* ---------- a case begins ---------- */
let jailed=[];
function open(i){
 K=night.cases[i];Object.assign(K,{left:K.asks,asked:0,shouted:{},mark:{},lines_:{},pts:{},hits:0,again:0,wrong:0,extra:0,cat:null,back:jailed.filter(k=>K.keys.includes(k))});said=[{},{},{}];G.sel=[];G.hint=null;D.focusKey=null;D.heat=0;
 const mk=k=>actor(D.cast?.[k]||CH[D.KEYS.indexOf(k)%6]);if(D.cast)D.cast.baron.wet=i>0?1:0;
 S={phase:"title",case:i,suspects:K.keys.map(key=>({key,actor:mk(key),gone:false})),focus:-1,clash:null,dark:null,course:0,culprit:-1,baron:mk("baron"),baronUp:true,flash:null,title:{at:t,a:D.TITLES[i][0],b:D.TITLES[i][1]},wet:i>0};D.S=S;
 bar();plain();sfx("page");
 G.talk.className="talk pen big";G.talk.textContent=D.TITLES[i][1];$("live").textContent=D.TITLES[i].join(". ");
 const skip=()=>{if(started)return;started=true;flush();S.title=null;S.baronUp=false;S.phase="table";play()};let started=false;
 later(calm?1.200:2.100,()=>{if(started)return;S.title=null;S.phase="table";const L=K.splash.map((s,j)=>({a:K.voices[j%K.voices.length],s,hold:1.150+s.length*.02}));
  L[0].f=()=>{others(a=>a.emote("supper_gasp",1.600))};
  acts.k="";const line=K.toast;talkTo(S.baron,line,()=>{S.baronUp=false;S.splash={at:t};sfx("splash");jar(9);others(a=>a.emote("supper_gasp",1.500));
   later(1,()=>{if(started)return;beats([...L,{a:K.found,s:line_("fo"+K.found,D.FOUND[K.found])},...(K.back.length?[{a:K.back[0],s:line_("bk"+K.back[0],D.BACK[K.back[0]])}]:[])],()=>{if(!started){started=true;play()}})})});
  acts([["Skip the screaming","",skip]])});
}
function play(){
 tokGuard();S.focus=-1;S.phase="table";drawBook();idle();hint();
 pen(K.no===0?D.TEACH.start:K.no===1?"The rules are the same, but now there are five guests. The guilty one was *alone in the galley* and is lying about it. I will not help you this time.":"Now there are six guests, and *two* are lying. One is guilty. The other is only *embarrassed*, and will tell the truth when caught.");
}
/* a skipped opening must not come back later */
const tokGuard=()=>{typing=null;talk=0;todo.length=0;speaker=null};

/* a stand-in picture until the real one is there */
function simple(g,dt,S){
 fill(g,"#16463c",g=>g.rect(-HW-5,-H-5,HW*2+10,H+80));const n=S.suspects.length,gap=min(130,(HW*2-50)/n);
 S.suspects.forEach((x,i)=>{if(!x.gone)x.actor.draw(g,(i-(n-1)/2)*gap,-110,.5+(i===S.focus?.08:0))});fill(g,"#fbf1dc",g=>g.rect(-HW-5,-118,HW*2+10,190));
 if(S.baronUp)S.baron.draw(g,0,-10,.6);if(S.dark)fill(g,"#0a0812",g=>g.rect(-HW-5,-H-5,HW*2+10,H+80));if(S.clash)word(g,"THAT DOESN'T ADD UP",0,-H/2,26);
}
const draw_=(g,dt,S)=>{D.scene?D.scene(g,dt,S):simple(g,dt,S)};

carriage({id:"supper",no:1,name:"The Last Course",genre:"Murder mystery",line:"Everyone tells the truth except the guilty person. Find two answers that cannot both be true.",
 theme:{paper:"#fbf1dc",paper2:"#fffaf0",ink:"#1c2f2a",hot:"#9c1f3a",cool:"#1d6152",good:"#e0b252"},panel:.5,panelMax:.66,
 poster:(g,dt)=>D.poster?D.poster(g,dt):fill(g,"#16463c",g=>g.rect(-HW,-H,HW*2,H+60)),
 start(run){R=run.R;R2=seeded("supper-jokes:"+run.seed);bag={};total=0;tally=[];jailed=[];night=D.makeNight(R,D);open(0)},
 frame(g,dt){if(!S)return;for(const x of S.suspects)x.actor.step(dt);S.baron.step(dt);draw_(g,dt,S);bits(g,dt)},
 end(){S=null;D.S=null;D.focusKey=null;D.heat=0;G={sel:[]};setTun(false);if(D.cast)D.cast.baron.wet=0},
 music:(C,d)=>D.music(C,d)});
/* for the automatic player */
D.peek=()=>({open,K,S,said,busy,total,tally,get typing(){return typing}});
})();
