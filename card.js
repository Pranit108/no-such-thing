/* ---------- your player card and past games ---------- */
/* Everything here stays in this browser. The card's id is sent to whoever you play, so their game can recognise you next time. */
const ME=set0.me=Object.assign({id:code(),n:"",f:floor(random()*CH.length),at:now()},set0.me,store("nst-me"));
let games=store("nst-games")||[];if(!Array.isArray(games))games=[];
const saveMe=()=>store("nst-me",ME);saveMe();
const el=(tag,cls,txt,...k)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;e.append(...k);return e};
const face_=(f,cls="",L=null)=>{const c=el("canvas",cls);c.width=c.height=108;portrait(c,f,{},"",.9,L);return c};
const day=x=>new Date(x).toLocaleDateString(undefined,{day:"numeric",month:"short",year:new Date(x).getFullYear()==new Date().getFullYear()?undefined:"numeric"});
const against=id=>games.filter(g=>g.o.id===id);
const tale=L=>L.reduce((s,g)=>{s[g.a>g.b?"w":g.a<g.b?"l":"d"]++;return s},{w:0,l:0,d:0});
const lead=(id,n)=>{const{w,l}=tale(against(id));return w>l?`You lead ${w} to ${l}.`:l>w?`${n} leads ${l} to ${w}.`:`It's level at ${w} all.`};
const times=n=>n==1?"once":n==2?"twice":n+" times";
const oppId=()=>duel.mode=="ai"?"rival-"+duel.rival:duel.P[1].id||"name-"+duel.P[1].n.toLowerCase();

/* writes a finished match down, once, even if the page is reloaded on the last screen */
function record(){
 const D=duel;if(D.mode=="human"||D.car&&!D.P.length||games.some(g=>g.id===D.id))return;
 games.push({...(D.car?{m:D.car}:{}),id:D.id,at:now(),o:{id:oppId(),n:D.mode=="ai"?CH[D.rival].n:D.P[1].n,f:D.P[1].f,...(D.mode=="net"&&mateFlag()?{fl:mateFlag()}:{})},a:D.P[0].pts,b:D.P[1].pts,t:D.log.map(x=>[x.w,x.x,x.lie?1:0,x.ok?1:0,x.d?0:x.n,x.d?1:0])});
 games=games.slice(-150);store("nst-games",games);D.paid=pay(matchPay(D));
}
/* a line at the start of a match against someone you know */
function welcomeBack(){
 if(duel.mode=="human")return;const L=against(oppId()),n=duel.P[1].n;if(!L.length||L.some(g=>g.id===duel.id))return;
 toast(`Game ${L.length+1} against ${n}. ${lead(oppId(),n)}`,5);
}
let toastT=0;
function toast(m,secs){const b=$("toast");b.textContent=m;b.hidden=false;b.className="";void b.offsetWidth;b.className="in";toastT=t+secs}
function cardFrame(){if(!$("toast").hidden&&t>toastT)$("toast").hidden=true}
/* under the final score */
function aftermath(){
 if(duel.mode=="human")return;const id=oppId(),L=against(id),n=duel.P[1].n;
 if(duel.paid){$("body").append(paid(duel.paid,"for the match"));duel.paid=0}
 const b=el("button","look",L.length>1?`${lead(id,n)} See all ${L.length} games`:"See this game");b.onclick=()=>openBook(id);$("body").append(b);
 if(duel.mode=="net"&&ONLINE){const q=el("button","look","Challenge someone else"),m=duel.car||"";r=net&&net.rnd;if(r)q.textContent="Play someone else";q.onclick=()=>{const w=net?.wants||"any";home();r?queueUp(w):invite(m)};$("body").append(q)}
}

/* --- numbers for the card --- */
function sums(){
 const s={lies:0,sold:0,calls:0,right:0};for(const g of games)for(const[w,,lie,ok]of g.t)if(w==0){if(lie){s.lies++;if(!ok)s.sold++}}else{s.calls++;if(ok)s.right++}
 return s;
}
function rank(){const s=sums(),L=s.lies?s.sold/s.lies:0,R=s.calls?s.right/s.calls:0;return games.length<3?"New passenger":L>=.6&&R>=.6?"Trust nobody, especially this one":L>=.6?"Silver tongue":R>=.65?"Human lie detector":L<.3&&s.lies>3?"Terrible liar":"Regular passenger"}

/* --- the book --- */
function openBook(id){render(id);const B=$("book");if(!B.open)B.showModal();B.scrollTop=0}
function render(id){
 const B=$("book");B.innerHTML="";const x=el("button","x");x.setAttribute("aria-label","Close");x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';x.onclick=()=>B.close();
 if(id){const L=against(id).slice().reverse(),o=L[0]?.o;if(o)return person_(B,x,id,L,o)}
 B.append(el("header","","",el("h2","","Your player card"),x));
 const s=sums(),T0=tale(games),nm=el("input");Object.assign(nm,{id:"cardN",maxLength:12,value:ME.n,placeholder:"Your name",autocomplete:"off"});nm.setAttribute("aria-label","Your name");
 nm.oninput=()=>{ME.n=tidy(nm.value,12);saveMe();meButton()};
 const pic=el("div","pic","",face_(ME.f,"",myLook()));
 const stat=(v,l)=>el("div","","",el("b","",v),el("span","",l));
 B.append(el("section","pass","",el("div","who_","",pic,el("div","","",nm,el("span","",rank()),el("span","dim",`Night train pass ${ME.id.slice(0,4).toUpperCase()}, since ${day(ME.at)}`))),
  el("div","stats","",stat(games.length,"played"),stat(T0.w,"won"),stat(s.lies?`${s.sold}/${s.lies}`:"0","lies believed"),stat(s.calls?round(s.right/s.calls*100)+"%":"-","right calls"))));
 const row=faces(()=>ME.f,null,i=>{ME.f=i;saveMe();pic.replaceChildren(face_(i,"",myLook()));meButton();if(!duel&&!ride&&!net){swap(i);meOn=true}});B.append(row);
 if(ONLINE){const b=el("button","flB","About you");b.onclick=()=>meEdit();B.append(el("div","mtline","",flagB(),b))}
 if(CARS.length)B.append(el("h3","","Carriage stamps"),stamps());
 {const D=liarsDay(),K=Object.keys(D.stars).filter(k=>/^\d{4}-\d\d$/.test(k)&&D.stars[k]).sort().reverse();if(K.length)B.append(el("h3","","Postcards"),el("div","cards_","",...K.map(k=>postcard(k,D))))}
 B.append(el("h3","","Who you've played"));
 const ids=[...new Set(games.map(g=>g.o.id).reverse())];
 if(!ids.length)B.append(el("p","","Nobody yet. Finish a 1v1 and it shows up here, with every story you told each other."));
 for(const i of ids){const L=against(i),o=L.at(-1).o,r=tale(L),b=el("button","opp","",face_(o.f),el("span","","",el("b","",o.n+" ",flag(o.fl)),el("small","",`Played ${times(L.length)}, last on ${day(L.at(-1).at)}`)),el("strong",r.w>r.l?"up":r.w<r.l?"down":"",`${r.w}-${r.l}`));b.setAttribute("aria-label",`${o.n}, ${r.w} won, ${r.l} lost`);b.onclick=()=>openBook(i);B.append(b)}
 const D0=el("details","move","",el("summary","","Move your card to another phone")),note=el("p","","Your card lives in this browser only. Copy this code, send it to yourself, then paste it in the game on the other phone. It's also your backup. Your friends come with it, so don't show this code to anyone."),cp=el("button","go","Copy my code"),inp=el("input","f"),rs=el("button","","Restore from code");
 Object.assign(inp,{placeholder:"Paste a code here",autocomplete:"off",id:"cardC"});inp.setAttribute("aria-label","Card code");
 cp.onclick=async()=>{const c=await pack();(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>cp.textContent="Copied",()=>{inp.value=c;inp.select();cp.textContent="Copy it from the box below"})};
 rs.onclick=async()=>{const ok=await unpack(inp.value);if(ok)openBook();else{note.textContent="That code doesn't look right. Copy the whole thing and try again."}};
 D0.append(note,cp,inp,rs);B.append(D0);
 if(Object.keys(quiet_()).length){const b=el("button","look","Show the instruction cards again");b.onclick=()=>{store("nst-how",{});b.replaceWith(el("p","","They're back. You'll see one before every game."))};B.append(b)}
 B.append(news());
}
function person_(B,x,id,L,o){
 const back=el("button","back","Back");back.onclick=()=>openBook();const r=tale(L);
 B.append(el("header","","",back,x),el("section","pass duo","",el("div","","",face_(ME.f),el("b","",r.w),el("span","","You")),el("i","","vs"),el("div","","",face_(o.f),el("b","",r.l),el("span","",o.n))));
 B.append(el("p","",`Played ${times(L.length)}. ${lead(id,o.n)}${r.d?` ${r.d} ended level.`:""}`));
 L.forEach((g,i)=>{const d=el("details","game","",el("summary","","",el("strong",g.a>g.b?"up":g.a<g.b?"down":"",g.a>g.b?"Won":g.a<g.b?"Lost":"Level"),el("b","",`${g.a} to ${g.b}`),el("small","",(g.m?(carOf(g.m)?.name||"Another carriage"):"No Such Thing")+", "+day(g.at))));d.open=i==0&&!g.m;
  const ol=el("ol");for(const[w,n,lie,ok,p,dis]of g.t){const T1=w?o.n:"You",C=w?"you":o.n,big=C=="you"?"You":C;
   ol.append(el("li","",`${T1} ${lie?"made up":"told the truth about"} ${n}. ${big} ${dis?"disputed it, so nobody scored":ok?lie?"caught it":"believed it":lie?"believed it":"doubted it"}.`,el("em",(ok?!w:w)?"down":"up",dis?"0":`+${p} ${(ok?w:!w)?"you":o.n}`)))}
  if(g.m)ol.append(el("li","",`Played in ${carOf(g.m)?.name||"another carriage"}.`));d.append(ol);B.append(d)});
}

/* --- carrying the card to another phone --- */
const pipe=async(b,S)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer());
async function pack(){let b=enc.encode(JSON.stringify({me:ME,games,cars:BOOK_(),bank,liars:store("nst-3l"),fr:frPack()})),z=0;if(self.CompressionStream)try{b=await pipe(b,new CompressionStream("deflate-raw"));z=1}catch{}let s="";for(const x of b)s+=String.fromCharCode(x);return"nst"+z+"."+btoa(s)}
async function unpack(c){
 try{const m=c.trim().match(/^nst([01])\.(\S+)$/);let b=Uint8Array.from(atob(m[2]),x=>x.charCodeAt(0));if(m[1]=="1")b=await pipe(b,new DecompressionStream("deflate-raw"));const o=JSON.parse(dec.decode(b));if(!/^[a-z2-9]{16}$/.test(o.me.id)||!Array.isArray(o.games))return false;
  Object.assign(ME,{id:o.me.id,n:tidy(o.me.n,12),f:cl(o.me.f|0,0,CH.length-1),at:+o.me.at||now()});
  if(o.cars&&typeof o.cars=="object"){const B=BOOK_();for(const c of CARS){const x=o.cars[c.id],y=B[c.id];if(x)B[c.id]={best:max(x.best|0,y?.best||0),plays:max(x.plays|0,y?.plays||0),medal:cl(max(x.medal|0,y?.medal||0),0,3),at:+x.at||0}}store("nst-cars",B)}
  if(o.bank&&typeof o.bank=="object"){const b=o.bank,own=(Array.isArray(b.own)?b.own:[]).filter(x=>typeof x=="string"&&x.length<30);Object.assign(bank,{c:max(bank.c,floor(+b.c||0)),own:[...new Set([...bank.own,...own])].slice(0,99),save:max(bank.save,cl(b.save|0,0,2)),bet:bank.bet||(b.bet&&typeof b.bet=="object"?{k:cl(b.bet.k|0,0,6)}:null)});for(const k of["hat","eyes","view","stamp"])if(!bank[k]&&typeof b[k]=="string")bank[k]=b[k];saveBank();coinButton();pinView();stampStyle()}
  if(o.liars&&Array.isArray(o.liars.tries)){const a=liarsDay(),b=o.liars;if((b.last|0)>a.last||(b.last|0)==a.last&&(b.streak|0)>a.streak){const S={...a.stars};for(const k in b.stars||{})S[k]=max(S[k]|0,b.stars[k]|0);store("nst-3l",{...a,...(b.n===a.n?{tries:b.tries.slice(0,4),done:b.done?1:0,win:b.win?1:0}:{}),last:b.last|0,streak:b.streak|0,best:max(a.best|0,b.best|0),plays:max(a.plays|0,b.plays|0),wins:max(a.wins|0,b.wins|0),stars:S})}}
  const L=o.games.filter(g=>g&&g.o&&Array.isArray(g.t)).map(g=>({...(carOf(g.m)?{m:g.m}:{}),id:tidy(g.id,20),at:+g.at||0,o:{id:tidy(g.o.id,40),n:tidy(g.o.n,20)||"Someone",f:cl(g.o.f|0,0,CH.length-1)},a:g.a|0,b:g.b|0,t:g.t.slice(0,20).map(x=>[x[0]?1:0,tidy(x[1],30),x[2]?1:0,x[3]?1:0,x[4]|0,x[5]?1:0])}));
  games=[...L,...games.filter(g=>!L.some(q=>q.id===g.id))].sort((a,b)=>a.at-b.at).slice(-150);store("nst-games",games);saveMe();meButton();await frUnpack(o.fr);return true}catch{return false}
}
function meButton(){const b=$("meB");b.replaceChildren(face_(ME.f,"",myLook()),el("span","",ME.n||"Your card"));b.setAttribute("aria-label","Your player card and past games")}
$("meB").onclick=()=>openBook();$("book").addEventListener("click",e=>{if(e.target===$("book"))$("book").close()});
