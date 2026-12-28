/* ---------- More games: every game, sorted by who you play with ----------
   One tab for each answer to "Who are you playing with?". A row is [icon, colour, name, one short line, what it does, badge].
   A new game needs a line in SAYS and an icon and colour in TILES. Games with versus then show up under Friend and Stranger by themselves. */
const TABS=[["solo","Alone"],["friend","Friend"],["group","Group"],["stranger","Stranger"]];
const TABTXT={solo:"Play now. You don't need anyone else.",friend:"Pick a game, then send your friend one link.",group:"For 3 to 8 friends. Each person plays on their own phone.",stranger:"Play with someone new who is online now."};
/* one short line for each game: alone, and with another person where that is different. The list keeps this order: Secret Country, then easiest first */
const SAYS={globe:["Find the secret country on a globe"],crowd:["Guess what most people would say"],texts:["What does the text really mean?"],rare:["Give an answer few people think of"],race:["Tap links to reach the target page"],saloon:["Hide your dice and lie about them"],
 cabaret:["Copy the faces in time with the music","Sing faces for each other to copy"],supper:["A murder mystery. Who is guilty?"],sleeper:["A scary game. Is it still the same person?"],dates:["Five short dates. Who are they really?"]};
const TILES={nst:["say","#d3294c"],pro:["pen","#1f63c4"],party:["trio","#c94d10"],liars:["mask","#8a5a00"],meet:["heart","#d6336c"],any:["mix","#6b2fa8"],crowd:["trio","#1b7f4b"],rare:["gem","#0f6a78"],texts:["text","#8a2f8f"],race:["link","#10243e"],globe:["globe","#0b4f8a"],saloon:["die","#8c3a1f"],cabaret:["note","#a3246b"],supper:["find","#6d2130"],sleeper:["moon","#0d5a58"],dates:["heart","#c2306a"],train:["train","#35123a"]};
const ICONS={bag:"M5 8h14l1 12H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500",say:"M4 5h16v11H11l-4 4v-4H4zM10 8.600c.6-1.300 3.800-1.100 3.600.7-.1 1.200-1.700 1.200-1.700 2.300M11.900 13.500v.1",pen:"M5 19l1-4L16 5l3 3L9 18zM14 7l3 3",trio:"M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.500 19c0-7 11-7 11 0M4.500 12.500a2 2 0 1 1 1.500-3.300M2.500 17c0-1.500.6-2.500 1.700-3M19.500 12.500a2 2 0 1 0-1.500-3.300M21.500 17c0-1.500-.6-2.500-1.700-3",mask:"M3 8c3-2 6-1 9 0 3-1 6-2 9 0 0 6-2 9-5 9-2 0-3-2-4-2s-2 2-4 2c-3 0-5-3-5-9zM7 11h2.500M14.500 11H17",mix:"M3 7h4l9 10h5M3 17h4l2.500-2.800M13.500 9.800L16 7h5M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500",gem:"M7 5h10l4 5-9 10L3 10zM3 10h18M9 10l3 10 3-10",text:"M4 5h16v11H11l-4 4v-4H4zM8 10.500v.1M12 10.500v.1M16 10.500v.1",link:"M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",die:"M5 5h14v14H5zM9 9v.1M15 9v.1M12 12v.1M9 15v.1M15 15v.1",note:"M9 17V6l10-2v11M9 17a2.500 2.500 0 1 1-2.500-2.500A2.500 2.500 0 0 1 9 17zM19 15a2.500 2.500 0 1 1-2.500-2.500A2.500 2.500 0 0 1 19 15z",find:"M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20",moon:"M19 14.500A8 8 0 1 1 10 4a6.500 6.500 0 0 0 9 10.500z",heart:"M12 20S4 15 4 9.500C4 5 10 4 12 8c2-4 8-3 8 1.500C20 15 12 20 12 20z",train:"M6 4h12v12H6zM6 10h12M9 13.200v.1M15 13.200v.1M8 16l-2 4M16 16l2 4"};
function icon(k){const s=document.createElementNS("http://www.w3.org/2000/svg","svg"),p=document.createElementNS("http://www.w3.org/2000/svg","path");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");p.setAttribute("d",ICONS[k]);s.append(p);return s}

/* fromMenu: a game was opened from this list, so Back and the X lead here again */
let tabAt="solo",fromMenu=false;const scrolls={};
/* where Back leads from a page that sets up a game */
const upMenu=()=>fromMenu?home(true):home();

function menuRows(tab){
 const order=Object.keys(SAYS),at=c=>order.includes(c.id)?order.indexOf(c.id):99,V=CARS.filter(c=>c.versus).sort((a,b)=>at(a)-at(b)),X=CARS.filter(c=>!c.versus&&!c.classic),says=(c,two)=>SAYS[c.id]?.[two]||SAYS[c.id]?.[0]||c.genre;
 const row=(k,name,line,f,badge)=>({k,name,line,f,badge}),online=f=>ONLINE?f:SITE;
 const alone=c=>row(c.id,c.name,says(c,0),c.id=="rare"?()=>rarePage():()=>{$("game").dataset.car=c.id;if(c.id=="race")Race.load().catch(()=>{});brief(c.id,()=>enterCar(c),()=>home(true))});
 const nst=(line,id,f,p)=>row(p?"pro":"nst",p?"Pro mode":"No Such Thing",line,()=>{pro=!!p;brief(id,f,()=>home(true))});
 if(tab=="friend")return[["On two phones"],
  row("nst","No Such Thing","Tell stories. Catch each other's lies",online(()=>invite()),"Start here"),
  row("pro","Pro mode","You type your own stories",online(()=>{pro=true;brief("proNet",()=>invite(),()=>home(true))})),
  ...V.map(c=>row(c.id,c.name,says(c,1),online(()=>invite(c.id)))),
  ["On one phone"],nst("Pass the phone and tell stories","phone",()=>pickPlayer(0)),nst("Pass the phone, type your stories","proPhone",()=>pickPlayer(0),true)];
 if(tab=="group")return[
  row("party","Party","One tells a story, the others vote",online(()=>brief("party",partyPage,()=>home(true)))),
  row("pro","Pro mode party","You type your own stories",online(()=>{pro=true;brief("proParty",partyPage,()=>home(true))}))];
 if(tab=="stranger")return[row("meet","Meet people","Make a card, find new friends, then play",online(()=>meetPage()),mtCards.size?`${mtCards.size} here now`:null),row("any","Any game","The fastest way to find someone",online(()=>strangers())),row("nst","No Such Thing","Tell stories. Catch each other's lies",online(()=>strangers("nst"))),...V.map(c=>row(c.id,c.name,says(c,1),online(()=>strangers(c.id))))];
 const quiz=V.filter(c=>c.id!="rare"&&c.id!="cabaret");
 return[["Start here"],nst("Five strangers. Catch the lies","solo",soloPage),
  ["New every day"],row("liars","Three Liars","Six people. Find the three who lie",daily,[dailyLine(),!liarsDay().done]),{...alone(carOf("rare")),badge:[Rare.dayLine(),!Rare.dayDone()]},
  ["Against the computer"],nst("Tell stories and catch lies","ai",pickRival),...quiz.map(alone),
  ["Only for one player"],...[carOf("cabaret"),...X].map(alone),
  row("train","Walk the train","See all the games, one carriage at a time",()=>carriages())];
}
/* the page itself */
function moreGames(){
 fromMenu=true;
 view(["h2","","Who are you playing with?"]);const B=$("body"),T_=el("div","mtabs"),L=el("div","glist");T_.setAttribute("role","tablist");T_.setAttribute("aria-label","Who are you playing with?");
 for(const[id,n]of TABS){const b=el("button","",n);b.setAttribute("role","tab");b.setAttribute("aria-selected",id===tabAt);b.onclick=()=>{if(id===tabAt)return;tone(560,.06,.1);scrolls[tabAt]=0;tabAt=id;moreGames();$("body").querySelector('.mtabs [aria-selected="true"]')?.focus({preventScroll:true})};T_.append(b)}
 L.append(el("p","note",TABTXT[tabAt]));if(tabAt=="stranger"&&ONLINE)L.append(Object.assign(el("p","note"),{id:"crowd2"}));
 for(const r of menuRows(tabAt)){
  if(Array.isArray(r)){L.append(el("h3","",r[0]));continue}
  const[ic,col]=TILES[r.k]||["say","#35123a"],url=typeof r.f=="string",b=el(url?"a":"button","grow_"),i=el("i","","",icon(ic)),s=el("span","","",el("b","",r.name),el("small","",r.line));i.style.background=col;b.append(i,s);
  if(r.badge){const[t,now_]=[].concat(r.badge);s.firstChild.after(el("em",now_===false?"off":"",t))}
  if(url)b.href=r.f;else b.onclick=()=>{tone(520,.06,.1);audio();scrolls[tabAt]=$("panel").scrollTop;r.f()};L.append(b);
 }
 B.append(T_,L);buttons([["Back","",()=>home()]]);if(tabAt=="stranger")crowd();fit();$("panel").scrollTop=scrolls[tabAt]||0;
}

/* a drop-down for choosing a game, with one line that says what the game is */
function gamePick(L,id,go){
 const s=el("select","f"),d=el("div","gpick","",s,el("p","note"));s.setAttribute("aria-label","Which game");
 for(const c of L){const o=el("option","",c.name);o.value=c.id;s.append(o)}s.value=id;
 const say=()=>d.lastChild.textContent=(s.value?s.value=="any"?"The fastest way to find someone":s.value=="nst"?"Tell stories. Catch each other's lies":SAYS[s.value]?.[1]||SAYS[s.value]?.[0]||carOf(s.value).genre:"Tell stories. Catch each other's lies")+".";say();
 s.onchange=()=>{tone(560,.06,.1);say();go(s.value);fit()};return d;
}
/* topic and rounds, folded away. The line says what is chosen now */
function moreOptions(...rows){
 const d=el("details","opts"),s=el("summary"),say=()=>s.textContent=`${rows.length>1?"Topic: "+(topicOf(set0.topic)?.n||"Mix")+", ":""}${set0.rounds} rounds. Change`;
 d.append(s,...rows);say();d.addEventListener("click",()=>setTimeout(say));d.ontoggle=()=>{fit();if(d.open)$("panel").scrollTop=9999};return d;
}

/* the big buttons on the main menu look the same: a picture on the left, the name, and one short line */
const menuIcons=()=>{for(const b of $("acts").querySelectorAll(".globe_"))b.prepend(icon(b.classList.contains("story_")?"say":b.classList.contains("meet_")?"heart":"globe"))};
/* No Such Thing, opened from the main menu */
function nstPage(){
 home();$("line").classList.remove("on");swap(0);mood="talk";const go=(id,f)=>()=>{audio();pro=false;brief(id,f,nstPage)};
 view(["h2","","No Such Thing"],["p","","Someone tells you a strange story. Is it real, or a lie? Then it is your turn to fool them.",{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Play a friend","Now, or a turn at a time"],"go hot",ONLINE?()=>{audio();pro=false;invite()}:SITE],[["Play a stranger","Whoever is on"],"go world",ONLINE?()=>{audio();pro=false;strangers("nst")}:SITE],[["Play now","vs computer"],"go",go("ai",pickRival)],[["1v1","one phone"],"go",go("phone",()=>pickPlayer(0))],["Back","wide",()=>home()]],2);
}
/* Secret Country has its own page, opened from the main menu, with the globe turning behind it */
function globePage(){
 home();$("line").classList.remove("on");const c=carOf("globe");$("game").dataset.car="globe";scene=stage((g,dt)=>c.poster(g,dt));
 view(["h2","","Secret Country"],["p","",c.line,{style:"margin-top:6px;font-size:18px"}]);
 buttons([[["Play a friend","Send one link"],"go wide hot",ONLINE?()=>{audio();invite("globe")}:SITE],[["Play now","vs computer"],"go",()=>{audio();brief("globe",()=>enterCar(c),globePage)}],[["Play a stranger","Whoever is on"],"go world",ONLINE?()=>{audio();strangers("globe")}:SITE],["Back","wide",()=>home()]],2);
}
css(`#acts .go.world.globe_{background:#0b4f8a!important;color:#fff}@media(hover:hover){#acts .go.world.globe_:hover{background:#1263a8!important}}#acts .go.meet_.globe_{background:#8e2f9e!important}@media(hover:hover){#acts .go.meet_.globe_:hover{background:#a23fb3!important}}#acts .globe_{position:relative;min-height:62px;font-size:21px!important}#acts .globe_ svg{position:absolute;left:16px;top:50%;width:36px;height:36px;margin-top:-18px;fill:none;stroke:#8ff0cb;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}#acts .story_ svg{stroke:#ffd98a}#acts .meet_ svg{stroke:#ffd6e6}@media(max-height:820px){#acts .globe_{min-height:49px;padding-block:4px;font-size:20px!important}#acts .globe_ small{margin-top:1px}}@media(max-height:700px){#acts .globe_{min-height:46px;font-size:18px!important}#acts .globe_ svg{width:30px;height:30px;margin-top:-15px}}`);
