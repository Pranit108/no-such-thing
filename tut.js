/* ---------- the first round ---------- */
/* a practice round with Nana Pell: catch her lie, then try to fool her. About 35 seconds. It plays once on each phone, instead of the first instruction card.
   The clue it teaches depends on the game: only strangers and computer rivals have a reflection to look at. Friends give themselves away by how long they take */
const NANA=3;let tutOn=null;
const tutDue=()=>!store("nst-tut");
/* somebody who has never played anything here gets a shorter menu */
const newHere=()=>tutDue()&&!recall("nst-r").length&&!recall("nst-f").length&&!store("nst-3l")&&!Object.keys(BOOK_()).length;
const TUT_END={
 solo:["In a solo ride, five strangers tell you stories. You just catch the lies.","Start the ride"],
 ai:["Now play a full match. The computer tells the first story.","Play now"],
 phone:["Now play with your friend. Pass the phone when it is the other person's turn.","Play now"],
 net:["Now play with your friend. Ask a good question, and see how long they take to answer.","Play now"],
 party:["In a party, one person tells the story. Everyone else votes: real, or a lie?","Go to the party"]
};
/* stops the practice round without starting anything */
function tutOff(){if(!tutOn)return;tutOn=null;hintAt=null;tok++;typing=null;talk=0;$("skipT")?.remove();$("stamp").className="";lie=false;nerve="calm";habit="";setTun(false);if($("top").dataset.m=="tut")$("top").dataset.m=""}
/* id: the game that comes next, or "" from the How to play button. go() starts that game */
function tut(id,go){
 tutOff();audio();tok++;todo.length=0;typing=null;timer=null;emo=null;const T_={id};tutOn=T_;
 const win=id=="solo"||id=="ai"||!id,out=()=>{if(tutOn!==T_)return;tutOff();store("nst-tut",1);mood="idle";go()};
 const step=(s,f)=>later(s,()=>tutOn===T_&&f()),note=x=>$("body").append(el("p","note",x)),win_=()=>[523,659,784].forEach((f,i)=>tone(f,.16,.13,"triangle",i*.07)),bad=()=>[330,262,196].forEach((f,i)=>tone(f,.2,.13,"triangle",i*.1));
 const stamp=(x,ok)=>{const e=$("stamp");e.textContent=x;e.className="on "+(ok?"y":"n")},tell=(h,p,extra)=>{view(["h2","",h],["p","",p,{style:"margin-top:8px;font-size:18px"}]);if(extra)note(extra);$("live").textContent=[h,p,extra||""].join(" ")};
 const S=el("button","","Skip");S.id="skipT";S.onclick=out;$("game").append(S);
 $("top").dataset.m="tut";$("line").classList.remove("on");$("stamp").className="";$("tools").hidden=true;notes(false);blindTo=0;darkTo=0;setTun(false);swap(NANA);lie=false;habit="";nerve="calm";sign_("grin");
 const N="Nana Pell";
 tell("Some stories are true. Some are lies.","Can you tell which is which? Try one round with Nana.");buttons([["Let's try","go",story]]);

 function story(){speak(N,"In old Lucknow there is a festival called *Takiya Dangal*. Two whole streets have a pillow fight!",()=>{
  note("Ask her a question. Her answer can give you a clue.");buttons([["Is that really true?","go",win?mirror:slow]])})}
 /* the clue in the window */
 function mirror(){
  $("acts").innerHTML="";$("body").innerHTML="";mood="think";lie=true;let done=false;
  const on=()=>{if(done)return;done=true;hintAt=null;setTun(false);if(typing)typing.at=-999;step(.35,()=>guess("Did you see her in the window? She was grinning."))};
  step(.3,()=>{setTun(true);hintAt=t});step(.5,()=>speak(N,"Of course, love. Would I lie to you?",()=>buttons([["I saw it","go",on]])));step(7.5,on)
 }
 /* the clue in the answer */
 function slow(){
  $("acts").innerHTML="";mood="think";nerve="sweaty";view(["p","",N,{id:"who"}],["p","tight",id=="phone"?"Umm...":"Nana is typing...",{id:"say"}]);
  step(1.8,()=>speak(N,"Umm... yes! My cousin won it. No, wait, my uncle!",()=>step(.3,()=>guess(id=="phone"?"Clue: she had to think, and she changed her answer.":"Clue: she took 41 seconds and changed her answer 3 times."))))
 }
 function guess(clue){
  mood="wait";view(["h2","","Is Nana telling the truth?"],["p","","Two streets in old Lucknow have a pillow fight festival.",{style:"margin-top:6px;font-size:18px"}]);note(clue);$("live").textContent="Is Nana telling the truth? "+clue;
  buttons([["It's real","real",()=>caught(false)],["It's a lie","fake",()=>caught(true)]]);
 }
 function caught(ok){
  $("acts").innerHTML="";mood="think";step(.6,()=>{lie=false;nerve="calm";mood=ok?"caught":"won";stamp("No such thing",ok);ok?win_():bad();
   tell(ok?"Correct! You get 2 points":"She fooled you!",ok?"There is no such festival. Nana made it up.":"There is no such festival. Nana made it up, so she gets 3 points.",win?"Her reflection was grinning. That is a clue that someone may be lying.":"Slow answers and changed answers are clues that someone may be lying.");
   buttons([["Now my turn","go",mine]])})
 }
 function mine(){
  $("stamp").className="";mood="listen";view(["p","","Your turn. Try to fool Nana!",{id:"who"}],["h2","","Hingot"],["p","","This is a true story. In Gautampura, people throw burning fruit shells at each other after Diwali.",{style:"margin-top:6px"}]);note("You can tell her this story, or tell her a lie.");
  buttons([["Tell the truth","real",()=>told(false)],["Tell a lie","fake",()=>told(true)]]);
 }
 function told(l){
  $("acts").innerHTML="";mood="judge";const x=l?"In Bikaner, camels wear wool socks in summer.":"In Gautampura, people throw burning fruit shells at each other.";view(["p","","You say",{id:"who"}],["p","",x,{id:"say"}]);$("live").textContent="You say: "+x;
  step(2.4,()=>speak(N,l?"Camels in socks? How sweet. I believe you!":"Burning fruit? No, love. That is a lie.",()=>step(.7,()=>{
   mood=l?"glad":"hurt";stamp(l?"No such thing":"It's real",true);win_();const E=TUT_END[id];
   tell(l?"You fooled her! You get 3 points":"She was wrong! You get 2 points",l?"You made it up, and Nana believed you.":"Your story was true, but Nana did not believe you.",E?E[0]:"That is the whole game. Catch their lies, and hide yours.");
   buttons(E?[[E[1],"go",out]]:[["Play alone","",()=>{tutOff();store("nst-tut",1);soloPage()}],["Play a friend","go",()=>{tutOff();store("nst-tut",1);ONLINE?invite():home()}]]);
  })));
 }
}
const sign_=x=>{tell=x};

/* ---------- "Look at the window!" ---------- */
/* a sign over the window, drawn in the picture so it always points at the right place: from above, or from below when there is no room. Real games show it in the first two tunnels */
let hintAt=null;
const hintDue=()=>(store("nst-win")|0)<2;
function windowHint(secs){if(!hintDue())return;store("nst-win",(store("nst-win")|0)+1);later(.45,()=>{hintAt=t});later(secs,()=>{hintAt=null})}
function hintFrame(g){
 if(hintAt==null)return;const a=cl((t-hintAt)/.2),x=cl(WX+WW/2+10,-HW+118,HW-118),low=H<470,y=(low?-112:WY-22)+(calm?0:sin(t*7)*4),W=212,d=low?-1:1;
 g.save();g.globalAlpha=a;g.translate(x,y);
 fill(g,"#160820",g=>{rr(g,-W/2-4,-25,W+8,48,18);g.moveTo(-18,20*d);g.lineTo(18,20*d);g.lineTo(0,46*d)});fill(g,"#ffc94d",g=>{rr(g,-W/2,-21,W,40,14);g.moveTo(-12,17*d);g.lineTo(12,17*d);g.lineTo(0,38*d)});
 g.fillStyle="#35123a";g.font='700 20px "Inter",system-ui,sans-serif';g.textAlign="center";g.textBaseline="middle";g.fillText("Look at the window!",0,0);g.restore();
}
/* the line above the two answers */
const guessQ=()=>{if(!$("isit")){const p=el("p","","Is this true?");p.id="isit";$("body").append(p)}};
