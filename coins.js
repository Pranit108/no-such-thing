/* ---------- coins, the luggage shop and postcards ---------- */
/* Coins buy looks, never help. They live in this browser, like the player card. */
const BANK0={c:0,own:[],hat:"",eyes:"",view:"",stamp:"",save:0,bet:null,day:0,got:0};
const DAYCAP=300;
let bank=(()=>{const b=store("nst-coins");return Object.assign({},BANK0,b&&typeof b=="object"&&!Array.isArray(b)?b:{})})();
if(!Array.isArray(bank.own))bank.own=[];bank.c=max(0,floor(+bank.c||0));bank.save=cl(bank.save|0,0,2);
const saveBank=()=>store("nst-coins",bank),has=id=>bank.own.includes(id);
/* n coins in. Games together pay at most 300 a day; the daily puzzle comes on top */
function pay(n,extra){
 const d=today();if(bank.day!==d){bank.day=d;bank.got=0}
 n=round(n);if(!extra){n=min(n,max(0,DAYCAP-bank.got));bank.got+=max(0,n)}
 if(n<=0)return 0;bank.c+=n;saveBank();coinButton();return n;
}
const coin=()=>el("i","coin");
const paid=(n,why)=>{const p=el("p","paid","",coin(),el("b","","+"+n),el("span","",why));if(n)[988,1319].forEach((f,i)=>tone(f,.12,.07,"triangle",.25+i*.09));return p};
/* what a finished match is worth */
function matchPay(D){const won=D.P[0].pts>D.P[1].pts;if(D.mode=="net")return 15+(won?10:0)+5*D.log.filter(x=>x.w==0&&x.lie&&!x.ok&&!x.d).length;return 5+(won?{Easy:3,Medium:6,Hard:10}[RIVAL[D.rival].lv]:0)}

/* --- things to wear. Hats are drawn on a brim at 0,0, glasses around the eyes --- */
const TAU=T;
function toad(g,t){/* the Mountain Chicken, who is a real frog */
 const E=(c,x,y,a,b,r=0)=>dot(g,c,x,y,a,b,r),D="#8f4a2f",L="#b5653c",B="#f3dcae",K="#5f2c22";g.save();g.translate(0,2);g.scale(.235,.235);
 E(D,-190,-62,112,76,.35);E(L,190,-62,112,76,-.35);E(D,0,-165,186,165);g.save();g.beginPath();g.ellipse(0,-165,186,165,0,0,TAU);g.clip();box(g,L,10,-360,220,380);g.restore();E(B,0,-105,124,100);
 for(const[x,y,r]of[[-128,-190,20],[-148,-140,14],[140,-205,18],[152,-150,13]])E(K,x,y,r,r*.8);
 for(const m of[-1,1])line(g,m<0?D:L,42,g=>{g.moveTo(m*118,-130);g.quadraticCurveTo(m*150,-60,m*108,-12)});
 E(D,0,-290,180,112);g.save();g.beginPath();g.ellipse(0,-290,180,112,0,0,TAU);g.clip();box(g,L,10,-420,220,260);E(B,0,-206,166,60);g.restore();
 const b=t%3.4>3.25?.1:1;for(const m of[-1,1]){E(m<0?D:L,m*98,-372,58,56);E("#ffe9a8",m*98,-376,43,43*b);if(b>.5){E("#2a0f2e",m*98+sin(t*.7)*9,-374,23,29);E("#fff",m*98+7,-388,8,8)}}
 line(g,K,11,g=>{g.moveTo(-140,-256);g.quadraticCurveTo(0,-206,140,-256)});E("#fbeccb",0,-192,66+max(0,sin(t*5))*12,24+max(0,sin(t*5))*12);g.restore();
}
const LOOKS={
 cap:{n:"Flat cap",p:150,s:"hat",d(g){fill(g,"#0d7672",g=>{g.moveTo(-54,2);g.bezierCurveTo(-60,-46,50,-54,56,0)});fill(g,"#0a5a58",g=>{g.moveTo(-54,2);g.bezierCurveTo(-58,-34,-30,-42,-14,-40);g.bezierCurveTo(-30,-26,-32,-12,-30,2)});fill(g,"#14938d",g=>g.ellipse(26,2,48,9,0,0,TAU));dot(g,"#ffc94d",0,-38,6)}},
 beret:{n:"Beret",p:150,s:"hat",d(g){g.save();g.rotate(-.13);fill(g,"#d3294c",g=>g.ellipse(4,-16,66,24,0,0,TAU));fill(g,"#a02047",g=>g.ellipse(-22,-14,40,20,0,0,TAU));fill(g,"#7d1638",g=>rr(g,-46,-4,92,10,5));line(g,"#7d1638",6,g=>{g.moveTo(6,-38);g.lineTo(12,-50)});g.restore()}},
 party:{n:"Party hat",p:200,s:"hat",d(g,t){fill(g,"#8b5fd6",g=>{g.moveTo(-34,2);g.lineTo(3,-80);g.lineTo(38,2);g.quadraticCurveTo(2,14,-34,2)});fill(g,"#6b43b3",g=>{g.moveTo(-34,2);g.lineTo(3,-80);g.lineTo(-8,8)});for(const[x,y]of[[-10,-14],[14,-26],[2,-50],[20,-4]])dot(g,"#ffc94d",x,y,5);for(let i=0;i<9;i++){const a=i/9*TAU+t;line(g,i%2?"#8ff0cb":"#ff8fa6",4,g=>{g.moveTo(3,-80);g.lineTo(3+cos(a)*11,-80+sin(a)*11)})}}},
 chef:{n:"Chef's hat",p:250,s:"hat",d(g){for(const[x,y,r]of[[-32,-50,25],[0,-66,29],[33,-50,25]])dot(g,x<0?"#dccfe4":"#fff",x,y,r);fill(g,"#fff",g=>g.rect(-42,-46,84,42));fill(g,"#dccfe4",g=>g.rect(-42,-46,24,42));for(const x of[-14,8,28])line(g,"#c9b8d4",3,g=>{g.moveTo(x,-42);g.lineTo(x,-14)});fill(g,"#fff",g=>rr(g,-46,-12,92,17,6));fill(g,"#e9ddef",g=>rr(g,-46,-12,28,17,6))}},
 crown:{n:"Paper crown",p:300,s:"hat",d(g){const p=g=>{g.moveTo(-46,4);g.lineTo(-54,-46);g.lineTo(-26,-24);g.lineTo(0,-58);g.lineTo(26,-24);g.lineTo(54,-46);g.lineTo(46,4);g.quadraticCurveTo(0,14,-46,4)};fill(g,"#ffc94d",p);g.save();g.beginPath();p(g);g.clip();fill(g,"#e09a2a",g=>g.rect(-60,-70,34,90));g.restore();for(const x of[-27,0,27])dot(g,x?"#4fd0c4":"#d3294c",x,-6,6,7)}},
 cone:{n:"Traffic cone",p:350,s:"hat",d(g){fill(g,"#ff7a3d",g=>{g.moveTo(-32,-4);g.lineTo(-9,-96);g.lineTo(9,-96);g.lineTo(32,-4)});fill(g,"#d9541f",g=>{g.moveTo(-32,-4);g.lineTo(-9,-96);g.lineTo(-2,-96);g.lineTo(-10,-4)});fill(g,"#fff",g=>{g.moveTo(-25,-32);g.lineTo(-19,-56);g.lineTo(19,-56);g.lineTo(25,-32)});fill(g,"#d9c3dc",g=>{g.moveTo(-25,-32);g.lineTo(-19,-56);g.lineTo(-6,-56);g.lineTo(-10,-32)});fill(g,"#ff7a3d",g=>rr(g,-54,-7,108,13,5));fill(g,"#d9541f",g=>rr(g,-54,-7,36,13,5))}},
 cond:{n:"Conductor",p:400,s:"hat",d(g){fill(g,"#35123a",g=>{g.moveTo(-52,-4);g.lineTo(-62,-48);g.quadraticCurveTo(0,-68,62,-48);g.lineTo(52,-4)});fill(g,"#4b2455",g=>{g.moveTo(14,-4);g.lineTo(20,-59);g.quadraticCurveTo(44,-56,62,-48);g.lineTo(52,-4)});fill(g,"#d3294c",g=>g.rect(-53,-17,106,14));fill(g,"#160920",g=>g.ellipse(0,-1,58,10,0,0,PI));dot(g,"#ffc94d",0,-32,11);dot(g,"#e09a2a",0,-32,6)}},
 halo:{n:"Halo",p:500,s:"hat",d(g,t){g.save();g.translate(0,-44+sin(t*2)*4);g.globalAlpha*=.35;line(g,"#fff2c4",22,g=>g.ellipse(0,0,44,12,0,0,TAU));g.globalAlpha/=.35;line(g,"#ffc94d",9,g=>g.ellipse(0,0,44,12,0,0,TAU));line(g,"#fff6d8",3,g=>g.ellipse(0,-1,44,12,0,3.4,5.6));g.restore()}},
 pot:{n:"Teapot",p:450,s:"hat",d(g,t){line(g,"#4fd0c4",9,g=>g.arc(42,-32,17,-1.4,1.7));fill(g,"#4fd0c4",g=>{g.moveTo(-34,-34);g.quadraticCurveTo(-56,-34,-62,-60);g.lineTo(-52,-62);g.quadraticCurveTo(-44,-46,-28,-50)});dot(g,"#4fd0c4",0,-32,42,34);g.save();g.beginPath();g.ellipse(0,-32,42,34,0,0,TAU);g.clip();fill(g,"#24857f",g=>g.ellipse(-34,-26,30,46,0,0,TAU));g.restore();fill(g,"#fff3ea",g=>g.ellipse(6,-30,16,13,0,0,TAU));dot(g,"#ff7f95",6,-30,7);fill(g,"#24857f",g=>g.ellipse(0,-62,22,6,0,0,TAU));dot(g,"#ffc94d",0,-70,7);for(const p of[0,.5]){const f=(t*.5+p)%1;g.save();g.globalAlpha*=.6*sin(f*PI);line(g,"#fff",5,g=>{g.moveTo(-59,-66-f*22);g.quadraticCurveTo(-66+sin(t*3+p*6)*5,-76-f*22,-59,-88-f*22)});g.restore()}}},
 frog:{n:"Mountain Chicken",p:600,s:"hat",d:toad},
 shades:{n:"Sunglasses",p:150,s:"eyes",d(g){fill(g,"#160820",g=>{rr(g,-45,-29,40,28,11);rr(g,5,-29,40,28,11)});line(g,"#160820",5,g=>{g.moveTo(-8,-22);g.quadraticCurveTo(0,-27,8,-22)});for(const x of[-34,16])line(g,"#ffffff66",5,g=>{g.moveTo(x+7,-24);g.lineTo(x,-8)})}},
 patch:{n:"Eyepatch",p:200,s:"eyes",d(g){line(g,"#24102b",5,g=>{g.moveTo(-54,-40);g.lineTo(52,-4)});fill(g,"#24102b",g=>{g.moveTo(4,-29);g.lineTo(41,-20);g.quadraticCurveTo(40,8,21,9);g.quadraticCurveTo(3,4,4,-29)});dot(g,"#4b2455",26,-14,5,8,-.4)}},
 hearts:{n:"Heart glasses",p:250,s:"eyes",d(g){for(const s of[-1,1]){heart(g,"#d3294c",s*24,-15,22);heart(g,"#ff7f95",s*24,-15,16);line(g,"#ffffffaa",4,g=>{g.moveTo(s*24-9,-22);g.lineTo(s*24-13,-15)})}line(g,"#d3294c",5,g=>{g.moveTo(-7,-20);g.quadraticCurveTo(0,-25,7,-20)})}},
 mono:{n:"Monocle",p:250,s:"eyes",d(g,t){line(g,"#ffc94d",5,g=>g.arc(21,-14,20,0,TAU));g.save();g.globalAlpha*=.22;dot(g,"#fff",21,-14,18);g.restore();line(g,"#ffffffcc",3,g=>g.arc(21,-14,13,-2.4,-1.5));line(g,"#ffc94d",2.5,g=>{g.moveTo(39,-5);g.quadraticCurveTo(54+sin(t*2)*3,34,42,84)})}}
};
/* where a hat sits on each of the six, and how big it is. Three of them already wear something, so it goes on top */
const BRIM=[[0,-47,1],[5,-126,.72],[0,-98,.78],[1,-56,.98],[4,-60,1],[0,-146,.76],[0,-56,1.02],[0,-56,1.04],[0,-58,1],[0,-88,1.06],[0,-58,1.02],[0,-66,1.02]];
const cleanLook=L=>[0,1].map(i=>{const x=Array.isArray(L)&&typeof L[i]=="string"?L[i]:"";return LOOKS[x]?.s==["hat","eyes"][i]?x:""});
const myLook=()=>cleanLook([bank.hat,bank.eyes]),wearing=L=>!!L&&!!(L[0]||L[1]);
/* the same character with something on */
const wardrobe=new Map;
function worn(c,L){
 if(!wearing(L)||c.lk)return c;const i=CH.indexOf(c);if(i<0)return c;const k=i+"|"+L.join();let o=wardrobe.get(k);
 if(!o){o=Object.create(c);o.lk=(g,t)=>{if(L[1])LOOKS[L[1]].d(g,t);if(L[0]){const[x,y,s]=BRIM[i];g.save();g.translate(x,y);g.scale(s,s);LOOKS[L[0]].d(g,t);g.restore()}};o.up=L[0]?1:0;wardrobe.set(k,o)}return o;
}
/* who is on screen, dressed: your friend in what they own, you in what you own */
let meOn=false;
const peerLook=()=>net?.peer?.lk||null;
const lookOf=i=>!duel||duel.mode=="human"?null:i?duel.mode=="net"?peerLook():null:myLook();
function dress(c){if(pIn())return pTurn(pty.S)?worn(c,pty.lk):c;if(duel)return duel.mode=="net"&&c===CH[duel.rival]?worn(c,peerLook()):c;return ride||!meOn?c:worn(c,myLook())}

/* --- extra faces --- */
Object.assign(EMO,{
 wink:t=>({ol:0,or:1.150,c:.95,mw:25,sk:-.8,bl:-.4,bR:1.200,px:0,tilt:.12+sin(t*4)*.03}),
 dizzy:t=>({px:cos(t*7),py:sin(t*7),pup:.7,c:-.2,o:.3,mw:15,tilt:sin(t*3)*.16,hx:sin(t*3)*7,lid:.1,ol:1.150,or:1.150}),
 rich:t=>({c:1,o:.45,mw:27,ol:1.250,or:1.250,pup:1.250,bl:1,bR:1,hy:abs(sin(t*8))*-6,tilt:sin(t*4)*.05}),
 zip:t=>({o:0,c:0,mw:15,bl:.6,bR:.6,px:sin(t*2.200)*.8,py:-.1,lid:.12,hx:sin(t*18)*.8})
});
Object.assign(FX,{
 wink(g,c,a){const q=8+6*abs(sin(a*4));for(const[x,y]of[[-62,-226]])fill(g,"#fff",g=>{g.moveTo(x,y-q*1.7);g.quadraticCurveTo(x,y,x+q*1.7,y);g.quadraticCurveTo(x,y,x,y+q*1.7);g.quadraticCurveTo(x,y,x-q*1.7,y);g.quadraticCurveTo(x,y,x,y-q*1.7)})},
 dizzy(g,c,a){for(let i=0;i<4;i++){const r=a*4+i*TAU/4,z=.7+.3*sin(r);if(sin(r)>-.4)fill(g,i%2?"#ffc94d":"#8ff0cb",g=>{const x=cos(r)*78,y=-292+sin(r)*15;for(let k=0;k<10;k++){const w=k/10*TAU-PI/2,R=(k%2?5:12)*z;g[k?"lineTo":"moveTo"](x+cos(w)*R,y+sin(w)*R)}})}},
 rich(g,c,a){for(let i=0;i<7;i++){const f=(a*.9+i*.143)%1,x=[-84,70,-58,92,-96,56,80][i],w=abs(cos(a*7+i))*9+1.5;g.save();g.globalAlpha*=sin(f*PI);dot(g,"#c98a16",x,-300+f*170,w+1.5,11.5);dot(g,"#ffc94d",x,-300+f*170,w,9.5);g.restore()}},
 zip(g,c,a){const y=-196+c.my,k=cl(a*3);line(g,"#35123a",9,g=>{g.moveTo(-23,y);g.lineTo(-23+46*k,y)});line(g,"#ffe3a0",2.5,g=>{for(let x=-20;x<-23+46*k;x+=6){g.moveTo(x,y-3.5);g.lineTo(x,y+3.5)}});dot(g,"#ffc94d",-23+46*k,y,6);line(g,"#ffc94d",3.5,g=>{g.moveTo(-23+46*k,y+4);g.lineTo(-23+46*k,y+15)})}
});
Object.assign(TUNE,{wink:[784,1047],dizzy:[523,494,466,440],rich:[1319,1568,1319,1568],zip:[880,330]});
Object.assign(BACK,{wink:["wink","laugh","smug","shock"],dizzy:["laugh","shock","tongue"],rich:["shock","smug","angry"],zip:["laugh","tongue","smug"]});
const MORE_EMOS=[["wink","Wink"],["dizzy","Dizzy"],["rich","Rich"],["zip","Lips sealed"]];

/* --- what's on the shelves --- */
const VIEWS={hills:["Quiet hills",150],coast:["Lighthouse",200],japan:["Cherry blossom",200],mountains:["Northern lights",200],city:["Neon city",200],desert:["Balloons",200],sea:["Under the sea",400],space:["Outer space",450]};
const STAMPS={ink:["Passport ink",100],gold:["Gold foil",150],neon:["Neon sign",150],comic:["Comic book",200]};
const SHELF={
 Looks:Object.entries(LOOKS).map(([id,x])=>({id,n:x.n,p:x.p,k:x.s,pic:()=>face_(ME.f,"",x.s=="hat"?[id,bank.eyes]:[bank.hat,id])})),
 Views:Object.entries(VIEWS).map(([id,[n,p]])=>({id:"view-"+id,v:id,n,p,k:"view",pic:()=>scenic(id)})),
 Faces:MORE_EMOS.map(([id,n])=>({id:"emo-"+id,n,p:id=="rich"?250:150,k:"emo",pic(){const c=el("canvas");c.width=c.height=108;portrait(c,ME.f,{},id,.9);return c}})),
 Stamps:Object.entries(STAMPS).map(([id,[n,p]])=>({id:"stamp-"+id,v:id,n,p,k:"stamp",pic(){const b=el("div","stampic","",el("span","","Real"));b.dataset.st=id;return b}}))
};
/* a small picture of any place outside the window */
const snaps={};
function scenic(name){
 const c=el("canvas");c.width=300;c.height=210;const P=PLACES.find(p=>p.name===name);if(!P)return c;
 const put=()=>c.getContext("2d").drawImage(snaps[name],0,0);if(snaps[name]){put();return c}
 setTimeout(()=>{if(!snaps[name]){const k=el("canvas"),S=[PLACE,came,HW,H,dpr,u],g=k.getContext("2d");k.width=300;k.height=210;try{PLACE=P;came=dist-(calm?26:150)*STAY*.45;HW=290;H=430;dpr=1;u=1;g.setTransform(.76,0,0,.76,150-65*.76,297);world(g)}catch(e){console.error(e)}[PLACE,came,HW,H,dpr,u]=S;if(P.strips)for(const s of P.strips)s.c=null;snaps[name]=k}put()},30);
 return c;
}
const pinned=()=>bank.view&&has("view-"+bank.view)?bank.view:"";
const pinView=()=>lockPlace(null);
const stampStyle=()=>{const s=$("stamp");if(bank.stamp&&has("stamp-"+bank.stamp))s.dataset.st=bank.stamp;else delete s.dataset.st};
/* is this thing in use right now? */
const inUse=x=>x.k=="hat"||x.k=="eyes"?bank[x.k]===x.id:x.k=="view"||x.k=="stamp"?bank[x.k]===x.v:false;
function use(x,on){if(x.k=="hat"||x.k=="eyes")bank[x.k]=on?x.id:"";if(x.k=="view"){bank.view=on?x.v:"";pinView()}if(x.k=="stamp"){bank.stamp=on?x.v:"";stampStyle()}saveBank();meButton();coinButton();if(net)beat(net)}

/* --- the sheet: one tall page that slides over the train, for the shop and the daily puzzle --- */
function sheet(title,...right){const S=$("sheet");S.innerHTML="";const x=el("button","x");x.setAttribute("aria-label","Close");x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';x.onclick=()=>S.close();S.append(el("header","","",el("h2","",title),...right,x));if(!S.open)S.showModal();S.scrollTop=0;return S}
const purse=()=>el("span","purse","",coin(),el("b","",bank.c.toLocaleString()));
function coinButton(){const b=$("coinB");b.replaceChildren(coin(),el("span","",bank.c.toLocaleString()));b.setAttribute("aria-label",bank.c+" coins. Open the luggage shop")}

$("coinB").onclick=()=>{audio();tone(520,.06,.1);shop()};
let tab_="Looks",pick_=null;
function shop(tab=tab_,sel=null){
 tab_=tab;const S=sheet("Luggage shop",purse()),tabs=el("div","tabs");tabs.setAttribute("role","tablist");
 for(const k of[...Object.keys(SHELF),"Streak"]){const b=el("button","",k);b.setAttribute("role","tab");b.setAttribute("aria-selected",k===tab);b.onclick=()=>{tone(560,.06,.1);shop(k)};tabs.append(b)}S.append(tabs);
 if(tab=="Streak")return streakShelf(S);
 const L=SHELF[tab];S.append(el("p","note",{Looks:"Your friend sees these in a match of No Such Thing.",Views:"Choose what you see outside the window. Tap your chosen view again to go back to changing views.",Faces:"New faces for the emote button in 1v1 games.",Stamps:"How the big answer stamp looks on your screen."}[tab]));
 const G=el("div","shelf on_"+tab.toLowerCase()),bar=el("div","buybar");
 const show=x=>{pick_=x;for(const b of G.children)b.classList.toggle("sel",b.x===x);bar.replaceChildren();const own=has(x.id),short=x.p-bank.c,b=el("button","buy");
  if(!own){b.append("Buy for ",coin(),String(x.p));b.disabled=short>0;if(short>0){b.className="buy no";b.replaceChildren(`${short} more coins to go`)}b.onclick=()=>{bank.c-=x.p;bank.own.push(x.id);use(x,true);[784,988,1319].forEach((f,i)=>tone(f,.14,.11,"triangle",i*.08));shop(tab,x)}}
  else if(x.k=="emo"){b.textContent="Yours. Find it in a match";b.disabled=true}
  else{const on=inUse(x);b.textContent=on?(x.k=="view"?"Let the view change":x.k=="stamp"?"Use the plain stamp":"Take it off"):x.k=="hat"||x.k=="eyes"?"Wear it":"Use it";b.onclick=()=>{use(x,!on);tone(660,.09,.1);shop(tab,x)}}
  bar.append(el("span","","",el("b","",x.n)),b);bar.hidden=false};
 for(const x of L){const own=has(x.id),b=el("button","it"+(inUse(x)?" on":own?" own":""),"",x.pic(),el("span","",x.n),own?el("small","",inUse(x)?"In use":"Yours"):el("small","","",coin(),String(x.p)));b.x=x;b.onclick=()=>{tone(620,.05,.09);show(x)};G.append(b)}
 S.append(G,bar);bar.hidden=true;if(sel)show(sel);
 S.append(el("p","note","You earn coins by playing. Coins only change how things look. They do not help you win."));
}
function streakShelf(S){
 const row=(t,d,btn)=>el("div","deal","",el("span","","",el("b","",t),el("small","",d)),btn),B=(txt,ok,f)=>{const b=el("button","buy"+(ok?"":" no"));b.append(...[].concat(txt));b.disabled=!ok;b.onclick=()=>{f();saveBank();coinButton();[784,1047].forEach((f,i)=>tone(f,.13,.1,"triangle",i*.08));shop("Streak")};return b};
 const D=liarsDay();S.append(el("p","streak_","",el("b","",String(liveStreak(D))),el("span","",liveStreak(D)==1?"day in a row at Three Liars":"days in a row at Three Liars")));
 S.append(row("Streak saver",`If you miss one day, your streak stays safe. You have ${bank.save} of 2.`,bank.save>1?B("Full",false):B([coin(),"150"],bank.c>=150,()=>{bank.c-=150;bank.save++})));
 S.append(row("Seven-day promise",bank.bet?`Day ${bank.bet.k} of 7. Play all seven days and you get 100 coins.`:"Pay 50 coins. Play Three Liars seven days in a row and you get 100 coins.",bank.bet?B("Running",false):B([coin(),"50"],bank.c>=50,()=>{bank.c-=50;bank.bet={k:0}})));
 S.append(el("p","note","You also get 100 coins for every seven days in a row, even without the promise."),el("h3","","This month's postcard"),postcard(monthKey(today()),D));
}

/* --- postcards: stars from the daily puzzle uncover the month's picture --- */
const MONTHS_=["January","February","March","April","May","June","July","August","September","October","November","December"],SPOT=["city","hills","japan","coast","desert","sea","coast","desert","hills","city","space","mountains"],FROM={city:"the big city",hills:"the quiet hills",japan:"under the blossom",coast:"the seaside",desert:"the desert",sea:"the bottom of the sea",space:"very far away",mountains:"the snow"};
const dateOf=n=>new Date(DAY1.getFullYear(),DAY1.getMonth(),DAY1.getDate()+n-1),monthKey=n=>{const d=dateOf(n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
/* the stars each of the four pieces needs. A short first month needs fewer */
function pieces(key){const[y,m]=key.split("-").map(Number),n=new Date(y,m,0).getDate(),first=y==DAY1.getFullYear()&&m==DAY1.getMonth()+1?n-DAY1.getDate()+1:n;return[1,2,3,4].map(k=>Math.ceil(first*2*k/4))}
function postcard(key,D){
 const[y,m]=key.split("-").map(Number),spot=SPOT[m-1],need=pieces(key),s=D.stars[key]||0,open=need.filter(n=>s>=n).length,P=el("figure","postcard"),pic=el("div","pic4","",scenic(spot));
 for(let i=0;i<4;i++){const c=el("span",i<open?"open":"",i<open?"":"?");pic.append(c)}
 P.append(pic,el("figcaption","","",el("b","",MONTHS_[m-1]+" "+y),el("span","",open==4?"Greetings from "+FROM[spot]+"!":`${s} of ${need[open]} stars for the next piece`)));P.setAttribute("aria-label",`${MONTHS_[m-1]} postcard, ${open} of 4 pieces`);return P;
}
