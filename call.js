/* ---------- inside Discord, part 2: playing with your call ----------
   Everybody who has the game open in the same call hears each other on one private channel, made from Discord's id for this call.
   A match or party that is waiting for players shows up for the others with a Join button, so nobody has to send a link. */
if(DISCORD){
 const C={u:code(),aes:null,relays:[],hear:new Map(),last:"",sent:0,drawn:""};
 const ok=k=>typeof k=="string"&&/^[a-z2-9]{16}$/.test(k);
 /* what I offer: a match with an empty seat, or the party I run */
 const mine=()=>({u:C.u,n:myName(),f:ME.f,lk:myLook(),
  m:net&&!net.role&&!net.log.length&&!net.rnd&&!net.bot&&!net.fr?{key:net.key,mode:net.mode,pro:net.pro?1:0}:null,
  p:pty&&pty.in&&pty.S&&pHost(pty)?{key:pty.key,k:pty.S.list.filter(u=>!isAI(u)).length}:null});
 const say=(bye)=>{if(!C.aes)return;const o=mine();C.last=JSON.stringify([o.m,o.p,o.n,o.f]);C.sent=now();if(bye)Object.assign(o,{bye:1,m:null,p:null});post(C,"c",o)};
 const others=()=>[...C.hear.values()],parties=()=>others().filter(x=>x.p).sort((a,b)=>b.p.k-a.p.k||(a.p.key<b.p.key?-1:1));
 async function hearCall(p){
  let o;try{o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:p.slice(0,12)},C.aes,p.slice(12))))}catch{return}
  if(!o||!ok(o.u)||o.u===C.u)return;const fresh=!C.hear.has(o.u);
  if(o.bye)C.hear.delete(o.u);
  else if(fresh&&C.hear.size>=100)return;
  else C.hear.set(o.u,{at:now(),n:tidy(o.n,12)||"Player",f:cl(o.f|0,0,CH.length-1),lk:cleanLook(o.lk),m:o.m&&ok(o.m.key)?{key:o.m.key,mode:carOf(o.m.mode)?.versus?o.m.mode:"",pro:!!o.m.pro}:null,p:o.p&&ok(o.p.key)?{key:o.p.key,k:cl(o.p.k|0,1,PMAX)}:null});
  if(fresh&&!o.bye)say();draw();
 }
 const sit=key=>{audio();if(net)leaveNet();history.replaceState(null,"","#play-"+key);openLink()};
 const board=key=>{audio();if(net)leaveNet();history.replaceState(null,"","#party-"+key);openParty()};
 const party=()=>{const P=parties()[0];P?board(P.p.key):(audio(),brief("party",partyPage,home))};
 /* the list on the menu and on the waiting page */
 function draw(force){
  const d=$("dcall");if(!d){C.drawn="";return}
  const L=others(),seen=new Set,rows=[];
  for(const x of parties())if(!seen.has(x.p.key)){seen.add(x.p.key);rows.push([x,`${x.n}'s party, ${x.p.k} inside`,()=>board(x.p.key)])}
  for(const x of L)if(x.m)rows.push([x,`${x.n} wants to play ${x.m.mode?carOf(x.m.mode).name:x.m.pro?"Pro mode":"No Such Thing"}`,()=>sit(x.m.key)]);
  const top=!C.relays.some(r=>r.ok)?"Connecting to your call...":L.length?`${L.length} other${L.length==1?"":"s"} from your call ${L.length==1?"is":"are"} here.`:"Nobody else from your call is here yet.";
  const k=top+JSON.stringify(rows.map(r=>[r[1],r[0].f,r[0].lk]));if(!force&&k===C.drawn)return;C.drawn=k;
  d.replaceChildren(el("p","note",top),...rows.slice(0,4).map(([x,t,go])=>{const b=el("button","","",face_(x.f,"",x.lk),el("span","",t),el("b","","Join"));b.onclick=go;return b}));fit();
 }
 const slot=()=>{const d=el("div");d.id="dcall";d.setAttribute("aria-live","polite");return d};
 css(`#dcall{display:grid;gap:8px;margin-top:10px}#dcall p{margin:0}
#dcall button{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 8px;border-radius:14px;background:#fff;color:var(--ink);text-align:left}
#dcall button span{flex:1}#dcall button b{flex:none;padding:9px 16px;border-radius:10px;background:var(--teal);color:#fff}#dcall canvas{flex:none;width:40px;height:40px;border-radius:50%}`);

 /* --- the game's own pages, with the parts about links changed --- */
 const home1=home,invite1=invite,lobby1=lobby;
 home=function(all){
  home1(all);if(all===true)return;
  buttons([[["No Such Thing","Tell stories, catch lies, 1v1"],"go full globe_ story_",nstPage],[["Secret Country","Find it on the globe, 1v1"],"go full world globe_",globePage],[["Meet people","Find new friends, then play"],"go full meet_ globe_",ONLINE?()=>{audio();meetPage()}:SITE],[["Party","3 to 8 people"],"go half fun",party],[["Pro mode","Your own stories"],"go half pro",proPage],[["More games","Alone, strangers and more"],"full",()=>home(true)]],12);menuIcons();codeRow();waitRow();
  $("body").append(slot());draw(true);
 };
 invite=function(mode){invite1(mode);if(!frOf(frFor)){$("body").querySelector("h2").textContent="Play someone in your call";$("a1").firstChild.textContent="Start"}};
 lobby=function(){
  lobby1();const f=frOf(net.fr),url=SITE+location.hash,i=$("url");i.value=url;
  if(!f){$("body").querySelector("h2").textContent="Waiting for a player";i.before(el("p","note","People in your call see a Join button in the game. A friend outside Discord can use this link."))}
  buttons([["Cancel","",home],["Copy link","",b=>copy(url,b,i)],["Invite","go",b=>ask(b,url,i)]]);
  if(!f)$("say").after(slot());const W=$("body").querySelector("details");if(W)W.open=false;draw(true);fit();
 };
 const copy=(url,b,i)=>(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>b.firstChild.textContent="Copied",()=>{if(!i){i=$("url")||el("input","f");Object.assign(i,{id:"url",readOnly:true,value:url});i.setAttribute("aria-label","Invite link");$("body").append(i);fit()}i.focus();i.select();b.firstChild.textContent="Select and copy"});
 /* Discord's invite window doesn't open in a private message, so the link is copied there */
 const ask=(b,url,i)=>DISCORD.invite().catch(()=>copy(url,b,i));
 pInvite=b=>ask(b,SITE+location.hash);

 (async()=>{
  C.aes=await aesOf("nst call key "+DISCORD.call);const topic="nosuchthing/"+hex((await digest("nst call 1 "+DISCORD.call)).slice(0,12));
  C.relays=RELAYS.map(x=>relay(x,"nsd"+C.u.slice(0,8),topic,(t,p)=>{if(p.length)hearCall(p)},()=>{if(C.relays.some(r=>r.ok))say();draw()}));
  setInterval(()=>{const n=now();for(const[u,x]of C.hear)if(n-x.at>14000)C.hear.delete(u);const o=mine();if(n-C.sent>4500||JSON.stringify([o.m,o.p,o.n,o.f])!==C.last)say();draw()},500);
 })();
 addEventListener("pagehide",()=>say(true));document.addEventListener("visibilitychange",()=>{if(!document.hidden){C.relays.forEach(r=>r.wake());say()}});
}
