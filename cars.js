/* ---------- carriages: the toolkit every extra mode is built with ---------- */
/* A mode calls carriage({...}) once. See MODES.md for the whole contract. */
const CARS=[];let car=null,run=null,link=null;
const carriage=o=>{CARS.push(o);CARS.sort((a,b)=>a.no-b.no);if(o.theme){const T={paper:"paper",paper2:"paper2",ink:"ink",hot:"tomato",cool:"teal",good:"mint"};css(`#game[data-car="${o.id}"]{${Object.entries(o.theme).filter(([k])=>T[k]).map(([k,v])=>`--${T[k]}:${v}`).join(";")}}`)}return o};
const carOf=id=>CARS.find(c=>c.id===id&&!c.classic);
/* style rules for a mode. Prefix every selector with #game[data-car=yourid] */
function css(txt){const s=document.createElement("style");s.textContent=txt;document.head.append(s)}

/* --- chance that can be replayed: the same seed always gives the same ride --- */
function seeded(txt){
 let a=2166136261;for(const c of String(txt))a=Math.imul(a^c.charCodeAt(0),16777619);
 const f=()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
 f.int=(n,m)=>m===undefined?floor(f()*n):n+floor(f()*(m-n+1));f.pick=l=>l[floor(f()*l.length)];f.chance=p=>f()<p;
 f.shuf=l=>{l=[...l];for(let i=l.length;i-->1;){const j=floor(f()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 return f;
}

/* --- actors: as many living characters as you like, each with its own springs --- */
const phase=a=>t+a.beat;
const moodFace=a=>{
 const T1=phase(a),m=a.mood,o={},sh=a.nerve=="shifty";if(MOODS[m])Object.assign(o,MOODS[m](T1,a));
 if(m=="idle")Object.assign(o,{c:.3,px:.75,py:-.05,hx:4,tilt:.05,lid:.22,bl:.1,bR:.1});
 if(m=="talk")Object.assign(o,{c:.25,px:a.gx,py:a.gy,bl:.35+sin(T1*4)*.3,bR:.35+sin(T1*4+1)*.3,tilt:sin(T1*2.300)*.05,hx:sin(T1*1.700)*4,hy:sin(T1*5)*2*a.talk});
 if(m=="wait")Object.assign(o,{c:.35,px:a.gx*.6,py:a.gy,bl:.2,bR:.2,tilt:.03});
 if(m=="think")Object.assign(o,{c:-.1,px:0,py:0,bl:.5,bR:.5,ol:1.100,or:1.100,sw:.4});
 if(m=="caught")Object.assign(o,{c:-.9,ol:1.300,or:1.300,pup:.6,bl:1,bR:1,ba:-.9,sw:1,y:26,mw:15,blush:1,hx:sin(T1*34)*1.500,px:-.2});
 if(m=="won")Object.assign(o,{c:1,o:.75,mw:28,ol:0,or:0,bl:.7,bR:.7,hy:abs(sin(T1*9))*-9,tilt:sin(T1*4.500)*.07});
 if(m=="glad")Object.assign(o,{c:1,mw:24,ol:0,or:0,bl:.5,bR:.5,blush:.6,hy:sin(T1*5)*3});
 if(m=="hurt")Object.assign(o,{c:-.8,mw:17,ba:1,bl:-.2,bR:-.2,px:-1,py:-.2,lid:.3,tilt:-.1,hx:-8,blush:.8});
 if(m=="judge")Object.assign(o,{c:-.05,mw:15,sk:.6,px:sin(T1*1.300)*.9,py:-.5,bl:.1,bR:.9,lid:.25,tilt:.09,hx:sin(T1*1.300)*4});
 if(m=="listen")Object.assign(o,{c:.15,px:0,py:.1,bl:.45,bR:.2,tilt:-.06,hy:3,lid:.12});
 if(m=="talk"||m=="wait"||m=="think"){if(a.nerve=="sweaty"){o.sw=1;o.blush=.6}if(sh){o.lid=.25;o.px=a.gx}}
 return o;
};
function actor(ch,o={}){
 const a={ch,mood:"wait",rest:"wait",nerve:"calm",emo:null,talk:0,x:0,y:0,s:1,flip:1,rot:0,look:null,pose:null,stiff:210,damp:20,cur:{...BASE},vel:{},beat:random()*9,blinkAt:t+random()*3,blinkT:9,gx:0,gy:0,gazeAt:0,e:{...BASE,hap:0,br:0},...o};
 for(const k in BASE)a.vel[k]=0;
 a.emote=(k,secs=EMO_T)=>{a.emo=EMO[k]?{k,at:t,T:secs}:null};
 a.step=dt=>{
  if(t>a.blinkAt){a.blinkT=0;a.blinkAt=t+1.400+random()*3.200}a.blinkT+=dt;
  if(t>a.gazeAt){a.gazeAt=t+.7+random()*1.800;a.gx=a.nerve=="shifty"?pick([-1,1,.9,-.8,0]):pick([0,0,.15,-.2,.7]);a.gy=random()*.4-.15}
  if(a.emo&&t-a.emo.at>a.emo.T)a.emo=null;
  let o,hp=a.mood=="won"||a.mood=="glad"?1:0;
  if(a.emo){o={...EMO[a.emo.k](t-a.emo.at)};hp=joy(a.emo.k)}else o=moodFace(a);
  if(a.look){o.px=cl(a.look[0],-1.200,1.200);o.py=cl(a.look[1],-1.200,1.200)}
  if(a.pose)Object.assign(o,typeof a.pose=="function"?a.pose(phase(a),a):a.pose);
  if(o.hap!=null){hp=o.hap;delete o.hap}
  if(a.talk&&!(a.emo&&a.emo.k=="shock")){o.o=cl(.15+.45*abs(sin(t*13))*(.6+.4*sin(t*5.300)));o.mw=17+5*sin(t*9)}
  const W={...BASE,...o};for(const k in BASE)for(let i=0;i<2;i++){a.vel[k]+=((W[k]-a.cur[k])*a.stiff-a.vel[k]*a.damp)*dt/2;a.cur[k]+=a.vel[k]*dt/2}
  const b=a.blinkT<.16&&!a.stare?abs(a.blinkT-.08)/.08:1;
  a.e={...a.cur,hap:hp,br:sin(phase(a)*1.900)*1.600+jolt};a.e.ol=a.cur.ol*b;a.e.or=a.cur.or*b;return a.e;
 };
 /* x,y: where the middle of the shoulders stand; heads sit about 196 units above. s: size */
 a.draw=(g,x=a.x,y=a.y,s=a.s)=>{g.save();g.translate(x,y);g.rotate(a.rot);g.scale(s*a.flip,s);person(g,a.ch,a.e,t);if(a.emo){g.translate(a.e.x+a.e.hx,a.e.y+a.e.hy);fx(g,a.ch,a.emo.k,t-a.emo.at)}g.restore()};
 return a;
}
/* types a line into the ticket in this actor's voice and moves its mouth. *stars* make a word stand out */
function say(a,txt,done){speaker=a;a.mood="talk";speak(a.ch.n,txt,done)}
/* a round portrait of any character, as a canvas element */
function mug(ch,bg="#ffd6de",m={},size=108){const c=document.createElement("canvas");c.width=c.height=size;const g=c.getContext("2d");g.scale(size/108,size/108);g.fillStyle=bg;g.fillRect(0,0,108,108);g.translate(54,178);g.scale(.62,.62);person(g,ch,{...BASE,hap:0,br:0,c:.5,px:0,...m},1);return c}

/* --- pictures --- */
/* a picture painted once per screen size, then stamped each frame. const wall=layer(g=>{...}); wall(g) */
const layer=paint=>{const k={c:null};skins.push(k);return g=>{if(!k.c){const c=k.c=document.createElement("canvas");c.width=cv.width;c.height=cv.height;const q=c.getContext("2d");q.setTransform(dpr*u,0,0,dpr*u,cx*dpr,by*dpr);paint(q)}g.drawImage(k.c,-cx/u,-by/u,w/u,h/u)}};
/* big poster lettering on the canvas */
const word=(g,s,x,y,z,col="#fff",o={})=>{g.save();g.translate(x,y);if(o.r)g.rotate(o.r);if(o.sx)g.scale(o.sx,o.sy||o.sx);g.font=`400 ${z}px ${o.font||'"Bowlby One",Impact,sans-serif'}`;g.textAlign=o.align||"center";g.textBaseline=o.base||"alphabetic";if(o.w!==0){g.lineWidth=o.w||z*.2;g.lineJoin="round";g.strokeStyle=o.line||"#2a0f2e";g.strokeText(s,0,0)}g.fillStyle=col;g.fillText(s,0,0);g.restore()};
/* bits that fly: burst({x,y,n,c:[colours],v:speed,up,g:gravity,life,size,shape,spread}) then bits(g,dt) once a frame */
let flying=[];
function burst(o){const n=calm?min(4,o.n||12):o.n||12;for(let i=0;i<n&&flying.length<260;i++){const a=(o.dir??-PI/2)+(random()-.5)*(o.spread??T),v=(o.v||140)*(.5+random()*.8);flying.push({x:o.x+(random()-.5)*(o.w||0),y:o.y+(random()-.5)*(o.h||0),vx:cos(a)*v,vy:sin(a)*v-(o.up||0),g:o.g??320,l:0,L:(o.life||1)*(.7+random()*.6),z:(o.size||6)*(.6+random()*.8),c:pick(o.c||["#ffc94d","#ff5674","#8ff0cb","#fff"]),k:o.shape||"dot",r:random()*T,w:(random()-.5)*9})}}
function bits(g,dt){
 flying=flying.filter(p=>(p.l+=dt)<p.L);for(const p of flying){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt;const a=min(1,(p.L-p.l)*3);g.save();g.globalAlpha*=a;g.translate(p.x,p.y);
  if(p.k=="heart")heart(g,p.c,0,0,p.z);else{g.rotate(p.r);if(p.k=="paper"){g.fillStyle=p.c;g.fillRect(-p.z,-p.z*.45*abs(cos(p.r*2)),p.z*2,p.z*.9*abs(cos(p.r*2))+1)}else if(p.k=="star")fill(g,p.c,g=>{const q=p.z*1.500;g.moveTo(0,-q);g.quadraticCurveTo(0,0,q,0);g.quadraticCurveTo(0,0,0,q);g.quadraticCurveTo(0,0,-q,0);g.quadraticCurveTo(0,0,0,-q)});else if(p.k=="line")line(g,p.c,3,g=>{g.moveTo(-p.z*2,0);g.lineTo(p.z*2,0)});else dot(g,p.c,0,0,p.z)}g.restore()}
}
/* shake the picture: jar(8) */
let jarK=0;const jar=k=>{if(!calm)jarK=max(jarK,k)};
/* hold the scenery on one place: "hills","japan","mountains","city","coast","desert". null lets it change again */
function lockPlace(n){n=n||pinned();if(n&&PLACE.name===n&&changeAt>t+1e6)return;const P=PLACES.find(p=>p.name===n);if(P){PLACE=P;came=dist-150*STAY*.45;wallOn=false;nextUp=null;changeAt=t+1e9}else if(changeAt>t+1e6)changeAt=t+STAY}

/* --- noises. All silent when sound is off --- */
const sweep=(f0,f1,d=.2,v=.12,ty="sine",at=0)=>{if(!A)return;const n=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(max(1,f0),n);o.frequency.exponentialRampToValueAtTime(max(1,f1),n+d);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+min(.012,d*.2));g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(out);o.start(n);o.stop(n+d+.03)};
const hiss=(d=.1,v=.1,f=2000,q=1,ty="bandpass",at=0,f1=f)=>{if(!A)return;const n=A.currentTime+at,s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();if(!A.white){const B=A.white=A.createBuffer(1,A.sampleRate*2,A.sampleRate),D=B.getChannelData(0);for(let i=0;i<D.length;i++)D[i]=random()*2-1}s.buffer=A.white;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(max(20,f),n);b.frequency.exponentialRampToValueAtTime(max(20,f1),n+d);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+min(.008,d*.2));g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b).connect(g).connect(out);s.start(n,random());s.stop(n+d+.03)};
/* a sung note: sing(pitch, seconds, {vowel:"a|e|i|o|u|m", v:loudness, at, vib, slide:start pitch}) */
const VOWEL={a:[800,1150,2900],e:[400,1700,2600],i:[300,2200,3000],o:[450,800,2830],u:[325,700,2530],m:[250,1000,2200]};
const sing=(f,d=.3,{vowel="a",v=.14,at=0,vib=.012,slide=0,to=null}={})=>{if(!A)return;const n=A.currentTime+at,g=A.createGain(),o=A.createOscillator(),l=A.createOscillator(),lgn=A.createGain();o.type="sawtooth";o.frequency.setValueAtTime(slide||f,n);if(slide)o.frequency.exponentialRampToValueAtTime(f,n+min(.09,d*.4));l.frequency.value=5.600;lgn.gain.setValueAtTime(0,n);lgn.gain.linearRampToValueAtTime(f*vib,n+min(.25,d*.7));l.connect(lgn).connect(o.frequency);
 g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.02);g.gain.setValueAtTime(v,n+d*.7);g.gain.exponentialRampToValueAtTime(.0001,n+d);(VOWEL[vowel]||VOWEL.a).forEach((F,i)=>{const b=A.createBiquadFilter(),q=A.createGain();b.type="bandpass";b.frequency.value=F;b.Q.value=[7,9,10][i];q.gain.value=[2.200,1.300,.5][i];o.connect(b).connect(q).connect(g)});g.connect(to||out);o.start(n);l.start(n);o.stop(n+d+.03);l.stop(n+d+.03)};

/* --- getting on and off --- */
const BOOK_=()=>{const b=store("nst-cars");return b&&typeof b=="object"&&!Array.isArray(b)?b:{}};
let doorK=0,doorTo=0,doorDo=null;
/* the carriage doors slide shut, f() runs behind them, and they open again */
function doors(f){if(calm)return f();if(doorDo)return;hiss(.35,.12,500,.8,"bandpass",0,1600);doorTo=1;doorDo=f}
function doorFrame(g,dt){
 if(doorTo||doorK>.001){doorK+=(doorTo-doorK)*(1-exp(-dt*(doorTo?15:9)));if(doorTo&&doorK>.985){doorK=1;doorTo=0;const f=doorDo;doorDo=null;sweep(110,60,.18,.3,"triangle");hiss(.09,.2,300,1);f&&f();hiss(.45,.09,1500,.8,"bandpass",.12,400)}
  if(doorK<.001)return;const L=HW+20,X=(1-doorK)*(L+6);for(const s of[-1,1]){g.save();g.scale(s,1);g.translate(X,0);fill(g,lg(g,0,0,L,0,"#5a2154","#3b1440"),g=>g.rect(0,-H-20,L+20,H+900));fill(g,"#ffc27a",g=>g.rect(0,-H-20,5,H+900));fill(g,"#24102b",g=>rr(g,26,-H*.78,max(40,L-70),H*.42,24));fill(g,"#ffc27a22",g=>rr(g,34,-H*.78+8,max(24,L-86),H*.42-16,18));line(g,"#7a2f6c",3,g=>{g.rect(26,-H*.28,max(40,L-70),H*.2)});fill(g,"#ffc27a",g=>rr(g,11,-H*.42,8,44,4));g.restore()}}
}
/* draws whatever is on screen, plus shake and doors */
const stage=f=>({frame(g,dt){g.save();if(jarK>.2){g.translate((random()-.5)*jarK*2,(random()-.5)*jarK*2);jarK*=exp(-dt*9)}else jarK=0;f(g,dt);g.restore();doorFrame(g,dt)}});

function leaveCar(){
 if(car){try{car.end&&car.end()}catch(e){console.error(e)}}
 car=null;run=null;link=null;scene=null;speaker=null;flying=[];jarK=0;doorK=0;doorTo=0;doorDo=null;skins.forEach(k=>k.c=null);
 const G=$("game");delete G.dataset.car;$("chud").replaceChildren();$("netst").hidden=true;G.classList.remove("live");musicSwap(null);if(level&&A)muffle(false);lockPlace(null);
}
/* the bar at the top belongs to the mode while it runs. Pass elements or strings */
const topbar=(...k)=>{$("chud").replaceChildren(...k);flagsNow()};

/* --- choosing a carriage --- */
let at_=0,slide_=0,drag=null;
/* leaving a game leads back to where it was opened: the list of games or the train */
const outOfCar=()=>fromMenu?home(true):carriages(CARS.indexOf(car));
function carriages(i=at_){
 fromMenu=false; if(net)leaveNet();leaveCar();tok++;todo.length=0;typing=null;talk=0;timer=null;duel=null;ride=null;habit="";lie=false;emo=null;blindTo=0;darkTo=0;setTun(false);$("stamp").className="";$("line").classList.remove("on");$("toast").hidden=true;
 if(!CARS.length)return home();at_=cl(i,0,CARS.length-1);slide_=at_;$("top").dataset.m="car";tools();
 scene=stage(posters);doorK=calm?0:1;showCar();
}
function posters(g,dt){
 const goal=drag?at_-drag.dx/(HW*2):at_;slide_+=(goal-slide_)*(1-exp(-dt*(drag?30:9)));const W=HW*2+46;
 CARS.forEach((c,i)=>{const X=(i-slide_)*W;if(abs(X)>W)return;g.save();g.translate(X,0);g.save();g.beginPath();g.rect(-HW-1,-H-20,HW*2+2,H+900);g.clip();if(c.poster)c.poster(g,dt);else fill(g,"#3b1440",g=>g.rect(-HW,-H,HW*2,H+60));g.restore();
  if(abs(X)>1){fill(g,lg(g,HW,0,HW+46,0,"#120716","#3a2440","#120716"),g=>g.rect(HW+1,-H-20,45,H+900));for(let y=-H;y<200;y+=16)fill(g,"#0a040d",g=>g.rect(HW+1,y,45,6))}g.restore()});
}
function go_(d){const n=cl(at_+d,0,CARS.length-1);if(n===at_)return;at_=n;hiss(.22,.07,700,.7,"bandpass",0,1900);tone(330+n*55,.1,.09);showCar()}
function showCar(){
 const c=CARS[at_],b=BOOK_()[c.id];$("game").dataset.car=c.id;
 topbar(el("ol","dots","",...CARS.map((_,i)=>el("li",i===at_?"on":""))));
 view(["p","",c.classic?"":`Carriage ${c.no}. ${c.genre}`,{id:"who"}],["h2","",c.name],["p","",c.line,{style:"margin-top:6px"}],["p","note",c.classic?"The game that started it all.":b?`Best ${b.best.toLocaleString()}${b.medal?", "+MEDAL[b.medal]+" stamp":""}. Boarded ${times(b.plays)}.`:"You haven't been in here yet."]);$("live").textContent=c.name+". "+c.genre+". "+c.line;if(c.classic){const b=el("b","badge solo","Original mode");b.id="who";$("who").replaceWith(b)};
 const L=[["Back","arrow",()=>go_(-1)],["Step inside","go",()=>c.classic?doors(classic):brief(c.id,()=>doors(()=>enterCar(c)),showCar)],["Next","arrow",()=>go_(1)]];
 if(c.versus||c.classic)L.push([["Play a friend online","Send one link"],"wide pal",ONLINE?()=>{audio();const id=c.classic?"":c.id;leaveCar();invite(id)}:SITE]);
 buttons(L,3);$("acts").style.gridTemplateColumns="minmax(0,2fr) minmax(0,5fr) minmax(0,2fr)";$("a0").disabled=at_==0;$("a2").disabled=at_==CARS.length-1;fit();
}
cv.addEventListener("pointerdown",e=>{if(scene&&!car&&!net)drag={x:e.clientX,dx:0}});
addEventListener("pointermove",e=>{if(drag)drag.dx=(e.clientX-drag.x)/u});
addEventListener("pointerup",()=>{if(!drag)return;const d=drag.dx;drag=null;if(abs(d)>HW*.3)go_(d<0?1:-1)});addEventListener("pointercancel",()=>drag=null);

/* starts a mode. o.seed replays an exact ride, o.beat={n:name,score} is a friend's challenge */
function enterCar(c,o={}){
 leaveCar();tok++;todo.length=0;typing=null;timer=null;duel=null;ride=null;$("stamp").className="";$("top").dataset.m="car";tools();
 car=c;$("game").dataset.car=c.id;run={seed:o.seed||code().slice(0,6),beat:o.beat||null,over:false,versus:false};run.R=seeded(c.id+":"+run.seed);played(c.id,{once:o.seed=="today"});$("acts").style.gridTemplateColumns="";
 scene=stage((g,dt)=>{c.frame(g,dt)});musicSwap(c.music||null);$("body").innerHTML="";$("acts").innerHTML="";
 /* a mode with an opening scene shows it before the first question, but not when you play again */
 const r=run,go=()=>{if(car===c&&run===r){scene=stage((g,dt)=>c.frame(g,dt));c.start(r)}};
 o.again||!JOIN_.has(c.id+"_go")||c.intro&&!c.intro(r)?c.start(r):JOIN_.play(c.id+"_go",{ready:true,me:{n:"You",f:ME.f,lk:myLook()},you:{n:"Computer",f:(ME.f+3)%6}},go);
}
/* the last stop before an online match in a new mode, for a player who has just watched how it works: nothing runs until they say so. slow: the longer time to answer */
function readyPage(c,slow,go){
 scene=stage((g,dt)=>c.poster(g,dt));const[n,s,old]=c.ready;
 view(["h2","","Are you ready?"],["p","",`${c.name}: ${n}. You have ${slow?s:old} seconds for each one.`,{style:"margin-top:8px",id:"rdy"}]);
 buttons([["Menu","",home],["I'm ready","go",()=>{audio();go()}]]);$("acts").style.gridTemplateColumns="minmax(0,1fr) minmax(0,2fr)";$("live").textContent="Are you ready? "+$("rdy").textContent;fit();
}

/* --- the end of a ride --- */
const MEDAL=["","Bronze","Silver","Gold"];
/* finale({head,text,score,medal:0-3,win,share,extra:[elements],again}) draws the last screen, saves the best score and offers the challenge link */
function finale(o){
 const c=car,r=run;r.over=true;timer=null;const B=BOOK_(),b=B[c.id]||{best:0,plays:0,medal:0},sc=max(0,round(o.score||0)),first=!b.plays,rec=sc>b.best;
 B[c.id]={best:max(b.best,sc),plays:b.plays+1,medal:max(b.medal,o.medal||0),at:now()};store("nst-cars",B);
 view(["h2","",o.head],["p","",o.text,{style:"margin-top:8px;font-size:18px"}]);const S=el("p","score","",el("b","",sc.toLocaleString()),el("span","",[rec&&!first?"New best":"",o.medal?MEDAL[o.medal]+" stamp":"",!rec&&!first?`Best ${b.best.toLocaleString()}`:""].filter(Boolean).join(", ")||"points"));$("body").append(S,...(o.extra||[]));
 {const p=pay(5+10*(o.medal||0));if(p)$("body").append(paid(p,"for the ride"))}
 if(r.beat){const d=sc-r.beat.score;$("body").append(el("p","note",d>0?`You beat ${r.beat.n} by ${d.toLocaleString()}.`:d<0?`${r.beat.n} is still ahead by ${(-d).toLocaleString()}.`:`Dead level with ${r.beat.n}.`))}
 $("live").textContent=`${o.head}. ${o.text} ${sc} points.`;if(o.win)[523,659,784,1046].forEach((f,i)=>tone(f,.22,.13,"triangle",i*.1));
 const again=o.again||(()=>doors(()=>enterCar(c,{again:true})));
 buttons([[["Challenge a friend","Same ride, beat your score"],"wide pal",b=>dare(c,r.seed,sc,b,o.share)],[fromMenu?"All games":"Train","",()=>doors(outOfCar)],["Change game","",()=>changeGame(c.id)],["Again","go",again]],3);
}
/* a link that carries the exact ride and the score to beat. Nothing is sent anywhere until they share it */
function dare(c,seed,sc,b,share){
 const url=SITE+`#ride-${c.id}-${seed}-${sc}-${encodeURIComponent(ME.n||"A friend")}`,txt=(share?share+"\n":"")+`I got ${sc.toLocaleString()} in ${c.name}. Same ride, same tricks. Beat me:`;
 const copy=()=>(navigator.clipboard?navigator.clipboard.writeText(txt+" "+url):Promise.reject()).then(()=>b.firstChild.textContent="Link copied",()=>{const i=el("input","f");i.readOnly=true;i.value=url;$("body").append(i);i.select();fit()});
 if(navigator.share)navigator.share({title:"No Such Thing",text:txt,url}).catch(e=>{if(e&&e.name!="AbortError")copy()});else copy();
}
function openRide(){
 const m=location.hash.match(/^#ride-([a-z]{2,12})-([a-z0-9]{4,12})-(\d{1,7})-([^-]{0,80})$/);if(location.hash=="#daily"){history.replaceState(null,"",location.pathname);home();liars();return true}if(location.hash=="#rare"){history.replaceState(null,"",location.pathname);rarePage();return true}
 if(!m||!carOf(m[1])&&m[1]!="solo")return false;let n="A friend";try{n=tidy(decodeURIComponent(m[4]),12)||n}catch{}
 if(m[1]=="solo"){const s=min(5,+m[3]);history.replaceState(null,"",location.pathname);home();view(["p","","You've been challenged",{id:"who"}],["h2","",`${n} got ${s} out of 5`],["p","","Five strangers, some of them lying. You get the exact same five. Beat it."+(topicOf(rideTopic(m[2]))?" Topic: "+topicOf(rideTopic(m[2])).n+".":""),{style:"margin-top:6px"}]);$("body").prepend(orig());buttons([["Menu","",home],["Take it on","go",()=>brief("solo",()=>board({seed:m[2],beat:{n,score:s}}),home)]]);return true}
 const c=carOf(m[1]),score=+m[3];history.replaceState(null,"",location.pathname);carriages(CARS.indexOf(c));$("game").classList.add("live");topbar();
 view(["p","","You've been challenged",{id:"who"}],["h2","",`${n} got ${score.toLocaleString()}`],["p","",`That was in ${c.name}. You get the exact same ride. Beat it.`,{style:"margin-top:6px"}]);
 buttons([["Menu","",home],["Take it on","go",()=>{audio();brief(c.id,()=>doors(()=>enterCar(c,{seed:m[2],beat:{n,score}})),home)}]]);return true;
}
/* stamps on the player card */
function stamps(){const B=BOOK_();return el("div","stamps","",...CARS.filter(c=>!c.classic).map(c=>{const b=B[c.id];return el("div","m"+(b?b.medal:0),"",el("b","",b?b.best.toLocaleString():"-"),el("span","",c.name))}))}

/* --- online play for modes --- */
/* link is what a mode sees of the other player. versus:{start(link),sync(link),signal(data,link)?,clean(move),status(text)?} */
function startCarNet(N){
 const S=N.log[0],c=carOf(S.mode),o=S.p[1-N.role];if($("dlg").open)$("dlg").close();leaveCar();tok++;todo.length=0;typing=null;talk=0;ride=null;$("stamp").className="";
 duel={mode:"net",car:c.id,id:N.key.slice(0,8)+"."+N.g,log:[],rounds:S.rounds,turn:0,rival:o.f,P:[{n:"You",f:S.p[N.role].f},{n:o.n,f:o.f,id:o.id}]};for(const p of duel.P)blank(p);
 Object.assign(N,{want:0,over:false,sigSeen:N.sigSeen||0});$("top").dataset.m="car";$("line").classList.remove("on");
 const read=e=>{try{return c.versus.clean(JSON.parse(e.d))}catch{return null}};
 link={N,role:N.role,g:N.g,calm:!!S.sl,rounds:S.rounds,names:["You",o.n],faces:[S.p[N.role].f,o.f],seed:N.key.slice(0,6)+N.g,
  /* every move so far, oldest first: {r:role,d:data} */
  get moves(){return N.log.slice(1).map(e=>({r:e.r,d:read(e)})).filter(m=>m.d)},
  send(d){if(net!==N)return;N.log.push(clean({k:"x",r:N.role,d:JSON.stringify(d)}));keep(N);share(N);c.versus.sync(link)},
  /* kept on this phone only, survives a reload: your hidden dice or cards */
  get secret(){return N.secret},set secret(v){N.secret=v;keep(N)},
  /* a passing gesture that isn't part of the score, at most five a second */
  signal(d){N.sig={i:max(now(),(N.sig?.i||0)+1),d:JSON.stringify(d).slice(0,600)};beat(N)},
  commit:async v=>{const salt=code();return{salt,h:hex(await digest(salt+"|"+JSON.stringify(v))).slice(0,32)}},
  check:async(h,salt,v)=>hex(await digest(salt+"|"+JSON.stringify(v))).slice(0,32)===h,
  /* call once when the match is decided. Saves it on the card and allows the next match */
  finish(mine,theirs){duel.P[0].pts=mine;duel.P[1].pts=theirs;duel.over=true;N.over=true;run.over=true;record();lull()},
  get away(){const P=N.peer;return!P||P.bye||now()-P.at>14000}};
 car=c;$("game").dataset.car=c.id;run={seed:link.seed,beat:null,over:false,versus:true};run.R=seeded(c.id+":"+run.seed);$("acts").style.gridTemplateColumns="";
 scene=stage((g,dt)=>c.frame(g,dt));doorK=calm?0:1;musicSwap(c.music||null);$("body").innerHTML="";$("acts").innerHTML="";tools();welcomeBack();c.versus.start(link);c.versus.sync(link);lull();
}
/* the standard end of an online match */
function finaleNet(o){
 const[a,b]=duel.P;view(["h2","",o.head],["p","",o.text,{style:"margin-top:8px;font-size:18px"}]);$("live").textContent=o.head+". "+o.text;$("body").append(...(o.extra||[]));
 const N=net;buttons([["Menu","",home],["Change game","change_",()=>changeNet(N)],["Rematch","go wide again_",()=>askNext(N)]],2);aftermath();const p=el("p","note");p.id="rm";$("body").append(p);if(a.pts>b.pts)[523,659,784,1046].forEach((f,i)=>tone(f,.22,.13,"triangle",i*.1));lull();fit();
}

/* --- the first carriage is the original game --- */
{let q=null;const beat=()=>t%9;
carriage({id:"classic",no:0,classic:true,name:"No Such Thing",genre:"Original mode",line:"Strangers tell you strange things. Some are real and some are lies. Catch the lies, then tell your own.",
 poster(g,dt){
  if(!q){q=actor(CH[0],{mood:"talk"});q.n=0}const b=beat(),n=floor(t/9)%6;if(n!==q.n){q.n=n;q.ch=CH[n]}
  q.talk=b<3.4?1:0;q.mood=b<3.4?"talk":"wait";q.step(dt);const k=calm?(b>4.2&&b<7.6?1:0):cl((b-3.8)/.35)*cl((7.8-b)/.35),r=cl((b-4.7)/.3),o=tun,e=q.e,G={c:1.250,o:.8,mw:33,grin:1,ba:1,bl:-.1,bR:-.1,lid:.3,px:0,py:0,pup:.6,tilt:.13,hy:2},f={...e};for(const i in G)f[i]=mix(e[i],G[i],r);
  tun=k;cabin(g,{ch:q.ch,e,q:f});tun=o;
 }})}
