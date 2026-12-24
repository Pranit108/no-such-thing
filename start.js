/* ---------- start ---------- */
addEventListener("pointerdown",()=>audio(),{once:true});
$("panel").addEventListener("click",e=>{if(!e.target.closest("button,input,label"))hurry()});
$("mute").onclick=()=>{snd=!snd;$("mute").setAttribute("aria-pressed",snd);if(out)out.gain.value=snd?.55:0};
$("quit").onclick=()=>duel&&!duel.over&&!(net&&net.over)?$("dlg").showModal():home();$("stay").onclick=()=>$("dlg").close();$("leave").onclick=()=>{$("dlg").close();home()};
document.addEventListener("visibilitychange",()=>{if(A)document.hidden?A.suspend():A.resume()});
addEventListener("keydown",e=>{if(e.target.matches("input")||$("dlg").open)return;const b=$("a"+(+e.key-1));if(b&&!e.repeat)b.click()});
if(!openLink())home();Object.assign(cur,{px:.7});
const ro=new ResizeObserver(()=>{size();frame(0)});ro.observe($("game"));size();document.fonts?.ready.then(fit);
let last=0;const tick=n=>{const dt=min((n-last)/1000||0,.05);last=n;type();count();frame(dt);chatFrame();requestAnimationFrame(tick)};
function count(){if(!timer)return;const f=1-(t-timer.at)/timer.secs;timer.el.style.transform=`scaleX(${cl(f)})`;if(f<=0){const x=timer;if(x.gone)return;x.gone=true;x.f()}}
self.claude?.use?.("sample").then(x=>{sample=x||null;if($("bio"))pickRival()}).catch(()=>{});
/* a new version of the page puts a running match back at the start of its turn */
self.claude?.hot?.snapshot?.(()=>({duel:duel&&!duel.over&&duel.mode!="net"?undo:null}));
const resume=d=>{if(d&&d.duel){try{duel=JSON.parse(d.duel);enter()}catch{home()}}};
self.claude?.hot?.ready?self.claude.hot.ready(resume):resume(self.claude?.hot?.data);
self.nst={step:(s,d=1/30)=>{for(let q=0;q<s;q+=d){type();count();frame(d);chatFrame()}},look:(i,m,o={})=>{who=CH[i];mood=m;if(o.lie!=null)lie=o.lie;if(o.tell)tell=o.tell;if(o.nerve)nerve=o.nerve;tunTo=o.tun||0;darkTo=0},get ride(){return ride},get duel(){return duel},get net(){return net},perform,decks:{REAL,FAKE},use(f){sample=f}};
if(location.hash!="#hold")requestAnimationFrame(tick);
