/* ---------- how to play, for somebody who opens a link ---------- */
/* Three pictures in ten seconds, with no reading beyond a line or two. It plays when a guest taps Join, before the match starts, and a tap skips it.
   A picture is {h, p, b, at}: the big line, the small line, b() makes what is on the stage, at is a list of [second, what happens then] */
const JOIN_=(()=>{
const LEN=[3.4,3.5,3.3];
/* a scene that starts again from the first picture does so in silence */
let quiet=false;const tone_=(...a)=>{if(!quiet)tone(...a)};
const face=(f,lk)=>{const c=document.createElement("canvas");c.width=c.height=108;portrait(c,f,{},"",.9,lk||null);return c};
const ask=x=>el("div","jq",x),tiles=(L,k="")=>el("div","jt "+k,"",...L.map(x=>el("div","",x))),row=(...k)=>el("div","jr","",...k),said=x=>el("div","jb",x),pts=(x,k="")=>el("b","jp "+k,x);
const stack=(...k)=>el("div","js","",...k),find=(s,x)=>[...$("jstage").querySelectorAll(s)].find(e=>e.textContent.startsWith(x));
const tap=(s,x)=>()=>{const e=find(s,x);if(e){e.classList.add("tap");tone_(620,.07,.13,"triangle")}};
const good=()=>[523,659,784].forEach((f,i)=>tone_(f,.14,.1,"triangle",i*.07)),bad=()=>tone_(180,.25,.12,"triangle");
const put=(s,x,ok=true)=>()=>{const e=$("jstage").querySelector(s);if(e){e.append(typeof x=="function"?x():x);ok?good():bad()}};
/* letters appear one by one, as if somebody types */
const type_=(s,x,from)=>[...x].map((_,i)=>[from+i*.075,()=>{const e=$("jstage").querySelector(s);if(e){e.textContent=x.slice(0,i+1);tone_(900+i%3*60,.02,.05,"square")}}]);
const chip=(x,c)=>{const e=el("span","jc",x);e.style.background=c;return e};
const duo=(C,a,b)=>row(el("div","jw","",face(C.me.f,C.me.lk),el("small","","You"),a),el("div","jw","",face(C.you.f,C.you.lk),el("small","",C.you.n),b));
const TALE="In Lucknow, two streets have a pillow fight every year!";
const tale=pro=>[
 {h:"Hear a story.",p:"It is strange. It may be true, or it may be a lie.",b:C=>row(face(C.you.f,C.you.lk),said(TALE))},
 {h:"Real, or a lie?",p:pro?"Ask one question. Talk in the chat for up to 1 minute. Then decide.":"Ask one question. Then decide.",b:C=>stack(row(face(C.you.f,C.you.lk),said("My uncle told me. He won it two times!")),tiles(["It's real","It's a lie"],"two rl")),at:[[1.3,tap(".jt div","It's a lie")],[2,put(".js",()=>pts("Correct! +2"))]]},
 {h:"Then fool them.",p:(pro?"Type your own story, true or a lie.":"You get a true story. Tell it, or make up a lie.")+" If they believe your lie, you get 3 points.",b:C=>stack(row(face(C.me.f,C.me.lk),said("In Bikaner, camels wear wool socks!")),tiles(["Tell the truth","Tell a lie"],"two rl")),at:[[1,tap(".jt div","Tell a lie")],[1.8,put(".js",()=>pts("They believed you! +3"))]]}];
const crowd_=pro=>[
 {h:"One person tells a story.",p:pro?"They type it themselves. It may be true, or a lie.":"It may be true, or it may be a lie.",b:C=>row(face(C.you.f,C.you.lk),said(TALE))},
 {h:"Everyone else votes.",p:"Ask questions in the chat. Then you all vote. A correct vote gets 2 points.",b:C=>stack(row(...[0,3,4].map(f=>{const w=el("div","jw","",face(f));return w})),tiles(["It's real","It's a lie"],"two rl")),at:[[1.2,tap(".jt div","It's a lie")],[2,put(".js",()=>pts("Correct! +2"))]]},
 {h:"Then it is your turn.",p:"Fool your friends. You get 2 points for each person who is wrong.",b:C=>stack(row(face(C.me.f,C.me.lk),said("In Bikaner, camels wear wool socks!"))),at:[[1.1,put(".js",()=>pts("2 friends were wrong! +4"))]]}];
const dice=(L,k="")=>el("div","jd "+k,"",...L.map(x=>el("i","",x)));
/* a small page with one link in it, for Next Station */
const jpage=(h,[a,b,c])=>{const p=el("p","",a);p.append(el("u","",b),c);return el("div","jpg_","",el("b","",h),p)},lnk=()=>{const e=$("jstage").querySelector("u");if(e){e.classList.add("tap");tone_(620,.07,.13,"triangle")}};
const SKY="Name something you see in the sky.",SIT="Name something you can sit on.";
const J={
 crowd_net:[
  {h:"Guess what most people say.",p:"You both see one easy question and six answers.",b:()=>stack(ask(SKY),tiles(["Bird","Sun","Aeroplane","Moon","Star","Cloud"],"pop"))},
  {h:"Tap the top answer.",p:"You have 20 seconds. The most common answer gets 10 points.",b:()=>stack(ask(SKY),tiles(["Bird","Sun","Aeroplane","Moon","Star","Cloud"])),at:[[.9,tap(".jt div","Sun")],[1.8,()=>{for(const[x,n]of[["Sun",10],["Moon",7],["Star",5],["Cloud",3],["Bird",2],["Aeroplane",1]])find(".jt div",x)?.append(el("b","","+"+n));good()}]]},
  {h:"Same answer? Be faster!",p:"The faster player gets 1 extra point. There are seven questions.",b:C=>duo(C,said("Sun"),said("Sun")),at:[[1.1,put(".jw",()=>pts("+11"))],[1.5,put(".jw:last-child",()=>pts("+10","lo"))]]}],
 rare_net:[
  {h:"Give a correct answer.",p:"Type one answer in 45 seconds. An answer that everyone knows gets only 10 points.",b:()=>stack(ask(SIT),el("div","ji")),at:[...type_(".ji","Chair",.7),[1.7,put(".js",()=>chip("Common, 10","#c9d3da"))]]},
  {h:"A rare answer wins.",p:"Think of one that few people would say. It can get 25, 50 or 100 points.",b:()=>stack(ask(SIT),el("div","ji")),at:[...type_(".ji","A camel",.5),[1.9,put(".js",()=>chip("Super rare, 100","#ffc94d"))]]},
  {h:"Same answer? No points!",p:"If you both type the same answer, nobody gets points. There are five questions.",b:C=>duo(C,said("Chair"),said("Chair")),at:[[1.2,put(".jw",()=>pts("0","lo"),false)],[1.3,put(".jw:last-child",()=>pts("0","lo"),false)]]}],
 texts_net:[
  {h:"Read the text.",p:"See who sent it, and what happened before. Some texts are in Hindi, with English below.",b:()=>stack(ask("You are going out with your friends again. Your partner writes:"),said("Haan theek hai, tum jao"))},
  {h:"What does it mean?",p:"Tap what they really mean. You have 20 seconds. A right answer gets 10 points.",b:()=>stack(said("Haan theek hai, tum jao"),tiles(["Have a great time","Please don't go"],"two")),at:[[1.2,tap(".jt div","Please don't go")],[2,put(".js",()=>pts("Right! +10"))]]},
  {h:"Both right? Be faster!",p:"The faster player gets 5 extra points. There are seven texts.",b:C=>duo(C,said("Don't go"),said("Don't go")),at:[[1.1,put(".jw",()=>pts("+15"))],[1.5,put(".jw:last-child",()=>pts("+10","lo"))]]}],
 race_net:[
  {h:"Go to the target page.",p:"You start on one page. Tap the blue links to open new pages.",b:()=>{Race.load().catch(()=>{});return stack(chip("Go to: Moon","#ffd24a"),jpage("Himalayas",["The highest mountains on ","Earth","."]))},at:[[1.5,lnk]]},
  {h:"Cold, warm or hot?",p:"Three dots mean hot: the target is 1 link away. You have 3 minutes.",b:()=>stack(chip("Go to: Moon","#ffd24a"),jpage("Earth",["Our planet. Its only natural satellite is the ","Moon","."])),at:[[.7,put(".js",()=>chip("● ● ●  Hot","#ffb3a6"))],[2,lnk]]},
  {h:"Get there first!",p:"There are five races. In two of them, you can use tricks to slow the other player down.",b:C=>duo(C,said("Moon"),said("Fog!")),at:[[1.1,put(".jw",()=>pts("You win!"))]]}],
 globe_net:[
  {h:"Find the secret country.",p:"You both look for the same one. Type any country to guess it.",b:()=>stack(el("div","ji")),at:[...type_(".ji","Japan",.6),[1.5,put(".js",()=>chip("Japan: 5,000 km away","#fbc85f"))]]},
  {h:"Darker red is closer.",p:"Pale means far. Dark red means close. Use it to choose your next guess.",b:()=>stack(chip("Japan: 5,000 km","#fbc85f")),at:[[.7,put(".js",()=>chip("Thailand: 1,500 km","#ec6530"))],[1.4,put(".js",()=>{const e=chip("India: 0 km","#7c081c");e.style.color="#fff";return e})],[2.1,put(".js",()=>pts("Very close!"))]]},
  {h:"Be the first to find it!",p:"You have 2 minutes. If nobody finds it, the closer guess wins. There are five rounds.",b:C=>duo(C,said("Nepal!"),said("Bhutan?")),at:[[1.1,put(".jw",()=>pts("You win!"))]]}],
 saloon_net:[
  {h:"Hide your dice.",p:"You each have five dice. You can see only your own.",b:C=>duo(C,dice(["4","2","4","★","6"]),dice(["?","?","?","?","?"],"hid"))},
  {h:"Say a number.",p:"How many dice on the table show a 4? Each time, go higher. A ★ counts as any number.",b:C=>duo(C,el("div"),el("div")),at:[[.6,put(".jw",()=>said("Three 4s"))],[1.6,put(".jw:last-child",()=>said("Five 4s!"))]]},
  {h:"Are they lying?",p:"Tap Liar. All dice are shown, and the one who was wrong loses a die.",b:C=>stack(row(face(C.you.f,C.you.lk),said("Five 4s!")),tiles(["Liar!"],"one rl")),at:[[1.1,tap(".jt div","Liar!")],[1.9,put(".js",()=>pts("They were lying!"))]]}],
 cabaret_net:[
  {h:"Copy the faces.",p:"The other player taps some faces. Then you answer, in time with the music.",b:()=>stack(tiles(["Laugh","Cry","Love","Rage"],"two pop"))},
  {h:"White light: the same.",p:"They tap Laugh, then Love. You tap Laugh, then Love.",b:()=>stack(el("div","jl"),tiles(["Laugh","Cry","Love","Rage"],"two")),at:[[1,tap(".jt div","Laugh")],[1.8,tap(".jt div","Love")]]},
  {h:"Red light: the opposite.",p:"Laugh becomes Cry. Love becomes Rage.",b:()=>stack(el("div","jl red"),tiles(["Laugh","Cry","Love","Rage"],"two")),at:[[1,tap(".jt div","Cry")],[1.8,tap(".jt div","Rage")]]}],
 net:tale(false),proNet:tale(true),party:crowd_(false),proParty:crowd_(true)};
/* The same pictures, slower, for the fifteen seconds before a new mode starts. _go is one player, _vs is two. Alone in Rare Find there is no other player to match, so the last picture is a different one */
const slow=L=>L.map(x=>({...x,d:5,at:(x.at||[]).map(([s,f])=>[s*1.4,f])}));
for(const m of["crowd","rare","texts","race","globe"])J[m+"_vs"]=J[m+"_go"]=slow(J[m+"_net"]);
J.rare_go=[...J.rare_vs.slice(0,2),...slow([{h:"Wrong answer? Try again.",p:"You can try until the time ends. There are five questions.",b:()=>stack(ask(SIT),el("div","ji")),at:[...type_(".ji","Moon",.4),[1.1,put(".js",()=>chip("Not on our list","#ffb3a6"),false)],[1.9,()=>{$("jstage").querySelector(".jc")?.remove()}],...type_(".ji","Swing",2),[2.8,put(".js",()=>chip("Good, 25","#4fb3ff"))]]}])];
/* the lines are read out one after the other for a screen reader, because a picture changes on its own */
/* cutOff runs instead of done when something else ends the scene early.
   o.ready: the scene has an I'm ready button and only that ends it. Until then it goes round again. o.menu is what its Menu button does */
function play(id,o,done,cutOff){
 const L=J[id];if(!L)return done(0);if(cine)cine.end(true);if($("dlg").open)$("dlg").close();
 const G=$("game"),D=$("cine"),big=el("h1"),sub=el("p"),stage=el("div");stage.id="jstage";
 const C={...o,at:t,shot:-1,did:0,car:G.dataset.car};
 C.end=quick=>{if(cine!==C)return;quiet=false;cine=null;removeEventListener("keydown",key,true);G.classList.remove("cine");D.classList.remove("join","rdy");D.hidden=true;D.onclick=null;D.replaceChildren();scene=null;if(C.car)G.dataset.car=C.car;size();quick?cutOff?.(t-C.at):done(t-C.at)};
 const leave=()=>{C.end(true);(o.menu||home)()},go_=el("div","jgo"),B_=(x,c,f)=>{const b=el("button",c,x);b.onclick=e=>{e.stopPropagation();audio();f()};return b};
 if(o.ready)go_.append(el("p","jnote"),B_("Menu","",leave),B_("I'm ready","go",()=>C.end()));
 const key=e=>{if(o.ready&&(e.key=="Tab"||e.target.closest?.(".jgo")&&e.key!="Escape"))return;if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();e.stopPropagation();o.ready&&e.key=="Escape"?leave():C.end()}};addEventListener("keydown",key,true);
 cine=C;delete G.dataset.car;const dots=el("div","jdots","",...(L.length>1?L.map(()=>el("i")):[]));
 D.replaceChildren(stage,el("div","words","",big,sub),dots,o.ready?go_:el("span","skip","Tap to skip"));D.classList.add("join");D.removeAttribute("data-shot");D.hidden=false;D.onclick=o.ready?null:()=>C.end();D.classList.toggle("rdy",!!o.ready);G.classList.add("cine");
 scene={frame:g=>{
  let s=t-C.at,k=0;while(k<L.length&&s>=(L[k].d||LEN[k]))s-=L[k].d||LEN[k],k++;
  back(g);if(k>=L.length){if(!o.ready)return C.end();C.round=(C.round||0)+1;quiet=true;C.at=t;C.shot=-1;return}
  if(k!==C.shot){C.shot=k;C.did=0;const x=L[k];stage.replaceChildren(x.b(C));say2({big,sub},x.h,x.p);[...dots.children].forEach((d,i)=>d.className=i<k?"was":i==k?"now":"");quiet||hiss(.35,.08,900,.7,"bandpass",0,300)}
  const A_=L[k].at||[];while(C.did<A_.length&&s>=A_[C.did][0])A_[C.did++][1]();
 }};size();
}
/* a quiet purple night behind the pictures, so nothing fights with them */
function back(g){
 fill(g,lg(g,0,-H,0,60,"#3a1550","#160820"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+400));
 g.save();g.globalAlpha=.07;for(let i=0;i<12;i++){const a=i*T/12+(calm?0:t*.06);fill(g,"#ffc94d",g=>{g.moveTo(0,-H*.6);g.lineTo(cos(a)*1400,-H*.6+sin(a)*1400);g.lineTo(cos(a+.26)*1400,-H*.6+sin(a+.26)*1400)})}g.restore();
}
return{play,has:id=>!!J[id]}})();
