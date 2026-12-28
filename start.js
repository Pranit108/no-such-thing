/* ---------- start ---------- */
addEventListener("pointerdown",()=>audio(),{once:true});for(const e of["touchend","pointerup","click"])addEventListener(e,wake_,{passive:true});
/* when a phone keyboard opens, the game shrinks to the part you can still see */
{const v=self.visualViewport,G=$("game");if(v&&matchMedia("(pointer:coarse)").matches){const f=()=>{const a=document.activeElement,k=v.scale<1.050&&!!a&&/INPUT|TEXTAREA/.test(a.tagName)&&a.type!="checkbox"&&(innerHeight-v.height>120||v.height<430&&screen.height-v.height>330);if(k===typing_&&!k)return;typing_=k;const up=k&&innerHeight-v.height>120,pk=pKeys(up,v.height);G.style.height=pk!=null?pk+"px":up?v.height-(pIn()&&!wideChat()?56:0)+"px":"";$("gc").style.height=pk!=null?max(0,v.height-pk)+"px":k&&pIn()&&wideChat()?v.height+"px":"";document.body.style.setProperty("--vh",v.height+"px");if(k){scrollTo(0,0);setTimeout(()=>a.scrollIntoView({block:"nearest"}),60)}size()};v.addEventListener("resize",f);addEventListener("focusout",()=>setTimeout(f,120))}}
$("panel").addEventListener("click",e=>{if(!e.target.closest("button,input,label"))hurry()});
$("mute").onclick=()=>{audio();setLevel((level+2)%3)};setLevel(level,true);
$("quit").onclick=()=>{const h=$("dlg").querySelector("h2"),p=$("dlg").querySelector("p");h.textContent=pIn()?"Leave the party?":"Leave the match?";const w=canWait(net);if(w)h.textContent="Leave for now?";p.textContent=pIn()?"The others carry on without you. The same link brings you back.":w?"Your game is saved in Unfinished Business, on the main menu. You can carry on at any time.":"The score will be lost.";if(pIn())return $("dlg").showModal();duel&&!duel.over&&!(net&&net.over)||run&&!run.over&&!run.safe?$("dlg").showModal():car?outOfCar():home()};$("stay").onclick=()=>$("dlg").close();$("leave").onclick=()=>{$("dlg").close();car&&!net?outOfCar():home()};
document.addEventListener("visibilitychange",()=>{if(A)document.hidden?A.suspend():A.resume()});
addEventListener("keydown",e=>{if(cine||!$("notes").hidden||e.target.matches("input")||$("dlg").open||$("book").open||$("sheet").open||e.target.matches("textarea"))return;if(car&&car.key&&car.key(e))return;const b=$("a"+(+e.key-1));if(b&&!e.repeat)b.click()});
if(self.MOVED)unpack(self.MOVED).then(ok=>{if(ok)store("nst-moved",1)});stampStyle();meButton();coinButton();if(!openParty()&&!openLink()&&!openRide())home();setTimeout(lobbyOn,900);setTimeout(visited,1500);frButton();frOn();setInterval(frAsk,1500);addEventListener("hashchange",()=>{if(/^#(ride-|daily|rare$)/.test(location.hash))location.reload()});Object.assign(cur,{px:.7});
const ro=new ResizeObserver(()=>{size();frame(0)});ro.observe($("game"));size();document.fonts?.ready.then(fit);
let last=0;let slow_=0,seen_=0;const phone=matchMedia("(pointer:coarse)").matches;
const tick=n=>{const gap=n-last,dt=min(gap/1000||0,.05);last=n;frHold()?frame(0):(type(),count(),frame(dt));chatFrame();cardFrame();pFrame();
 /* a phone that can't keep up gets a slightly softer picture instead of a jerky one */
 if(phone&&gap<200&&sharp>1.250){seen_++;if(gap>24)slow_++;if(seen_>150){if(slow_>75){sharp=sharp>1.600?1.500:1.250;size()}seen_=slow_=0}}
 requestAnimationFrame(tick)};
function count(){if(!timer)return;const f=1-(t-timer.at)/timer.secs;timer.el.style.transform=`scaleX(${cl(f)})`;if(f<=0){const x=timer;if(x.gone)return;x.gone=true;x.f()}}
self.claude?.use?.("sample").then(x=>{sample=x||null;if($("bio"))pickRival()}).catch(()=>{});
/* a new version of the page puts a running match back at the start of its turn */
self.claude?.hot?.snapshot?.(()=>({duel:duel&&!duel.over&&duel.mode!="net"?undo:null}));
const resume=d=>{if(d&&d.duel){try{duel=JSON.parse(d.duel);enter()}catch{home()}}};
self.claude?.hot?.ready?self.claude.hot.ready(resume):resume(self.claude?.hot?.data);
self.nst={step:(s,d=1/30)=>{for(let q=0;q<s;q+=d){type();count();frame(d);chatFrame();cardFrame();pFrame()}},look:(i,m,o={})=>{who=CH[i];mood=m;if(o.lie!=null)lie=o.lie;if(o.tell)tell=o.tell;if(o.nerve)nerve=o.nerve;tunTo=o.tun||0;darkTo=0},get ride(){return ride},get duel(){return duel},get net(){return net},perform,place(i){PLACE=PLACES[i];came=dist-150*STAY*.45;changeAt=t+999;blindTo=0},swapNow(){changeAt=t},get games(){return games},decks:{REAL,FAKE},use(f){sample=f},get run(){return run},get car(){return car},get link(){return link},go(id,seed){enterCar(carOf(id),{seed})},carriages,home};
if(location.hash!="#hold")requestAnimationFrame(tick);
