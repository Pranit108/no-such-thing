/* ---------- the first round ---------- */
/* a practice round with Nana Pell: catch her lie, then try to fool her. About a minute at most. It never starts by itself, only from How to play on the menu.
   It shows only the core of the game: hear a story, ask one question, decide, then tell your own. No clues or tricks */
const NANA=3;let tutOn=null;
/* stops the practice round without starting anything */
function tutOff(){if(!tutOn)return;tutOn=null;musicSwap(null);tok++;typing=null;talk=0;$("skipT")?.remove();$("stamp").className="";lie=false;nerve="calm";habit="";setTun(false);if($("top").dataset.m=="tut")$("top").dataset.m=""}
/* leave() is where Skip leads */
function tut(leave){
 tutOff();audio();tok++;todo.length=0;typing=null;timer=null;emo=null;const T_={};tutOn=T_;musicSwap(RIDE_TUNE);
 const out=()=>{if(tutOn!==T_)return;tutOff();mood="idle";leave()};
 const step=(s,f)=>later(s,()=>tutOn===T_&&f()),note=x=>$("body").append(el("p","note",x)),win_=()=>[523,659,784].forEach((f,i)=>tone(f,.16,.13,"triangle",i*.07)),bad=()=>[330,262,196].forEach((f,i)=>tone(f,.2,.13,"triangle",i*.1));
 const stamp=(x,ok)=>{const e=$("stamp");e.textContent=x;e.className="on "+(ok?"y":"n")},tell=(h,p,extra)=>{view(["h2","",h],["p","",p,{style:"margin-top:8px;font-size:18px"}]);if(extra)note(extra);$("live").textContent=[h,p,extra||""].join(" ")};
 const S=el("button","","Skip");S.id="skipT";S.onclick=out;$("game").append(S);
 $("top").dataset.m="tut";$("line").classList.remove("on");$("stamp").className="";$("tools").hidden=true;notes(false);tabs(false);blindTo=0;darkTo=0;setTun(false);swap(NANA);lie=false;habit="";nerve="calm";sign_("grin");
 const N="Nana Pell";
 tell("Some stories are true. Some are lies.","Can you tell which is which? Try one round with Nana.");buttons([["Let's try","go",story]]);

 function story(){speak(N,"In old Lucknow there is a festival called *Takiya Dangal*. Two whole streets have a pillow fight!",()=>{
  note("Ask her one question. Then decide if it is real.");
  buttons([["Who told you?","",()=>wait("Who told you?","My uncle, love. He won it two times!")],["Have you seen it?","",()=>wait("Have you seen it?","Yes, every summer. I hit my sister with a pillow!")]])})}
 function wait(q,a){
  $("acts").innerHTML="";mood="think";view(["p","",N,{id:"who"}],["p","tight","Hmm...",{id:"say"}]);note("You asked: "+q);
  step(1.2,()=>speak(N,a,()=>{buttons([["Next","go",()=>guess()]])}))
 }
 function guess(){
  mood="wait";view(["h2","","Is Nana telling the truth?"],["p","","Two streets in old Lucknow have a pillow fight festival.",{style:"margin-top:6px;font-size:18px"}]);$("live").textContent="Is Nana telling the truth?";
  buttons([["It's real","real",()=>caught(false)],["It's a lie","fake",()=>caught(true)]]);
 }
 function caught(ok){
  $("acts").innerHTML="";mood="think";step(.6,()=>{lie=false;nerve="calm";mood=ok?"caught":"won";stamp("No such thing",ok);ok?win_():bad();
   tell(ok?"Correct! You get 2 points":"She fooled you!",ok?"There is no such festival. Nana made it up.":"There is no such festival. Nana made it up, so she gets 3 points.");
   buttons([["Now my turn","go",mine]])})
 }
 function mine(){
  $("stamp").className="";mood="listen";view(["p","","Your turn. Try to fool Nana!",{id:"who"}],["h2","","Hingot"],["p","","This is a true story. In Gautampura, people throw burning fruit shells at each other after Diwali.",{style:"margin-top:6px"}]);note("You can tell her this story, or tell her a lie.");
  buttons([["Tell the truth","real",()=>told(false)],["Tell a lie","fake",()=>told(true)]]);
 }
 /* she asks one question too */
 function told(l){
  $("acts").innerHTML="";mood="think";const go=()=>judge_(l);
  step(.4,()=>speak(N,l?"Camels in wool socks, in summer? Who told you?":"Burning fruit shells? Who told you?",()=>{note("In a real match, you type your own answer.");buttons([["My uncle saw it","",go],["It was in the news","",go]])}))
 }
 function judge_(l){
  $("acts").innerHTML="";mood="judge";const x=l?"In Bikaner, camels wear wool socks in summer.":"In Gautampura, people throw burning fruit shells at each other.";view(["p","","You say",{id:"who"}],["p","",x,{id:"say"}]);$("live").textContent="You say: "+x;
  step(1.8,()=>speak(N,l?"Camels in socks? How sweet. I believe you!":"Burning fruit? No, love. That is a lie.",()=>step(.7,()=>{
   mood=l?"glad":"hurt";stamp(l?"No such thing":"It's real",true);win_();
   tell(l?"You fooled her! You get 3 points":"She was wrong! You get 2 points",l?"You made it up, and Nana believed you.":"Your story was true, but Nana did not believe you.","That is the whole game. Catch their lies, and hide yours.");
   buttons([["Play the computer","",()=>{tutOff();pickRival()}],["Play a friend","go",()=>{tutOff();ONLINE?invite():home()}]]);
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
