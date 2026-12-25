/* ---------- the opening scene of a match ---------- */
/* A storm, a dark corridor, somebody in the last seat, a face in the window. About thirteen seconds, a tap skips it. A rematch only gets the last shot */
let cine=null;
/* when each shot ends: 0 the train, 1 the corridor, 2 the dark cabin, 3 the light comes on, 4 the window in the tunnel, 5 face to face */
const CUTS=[2.7,5.9,8.1,10,11.7,13.4];
const MEETS={"":n=>`${n} has stories to tell. Some are even true.`,saloon:n=>`${n} has five dice and an honest face.`,cabaret:n=>`${n} wants to sing. So do you.`,crowd:n=>`${n} thinks they know what everyone would say.`,rare:n=>`${n} wants to find rarer things than you.`};
/* o: me and you {n,f,lk}, mode, short (a rematch), two (two people on one phone). done() starts the game */
/* a stranger goes by the character's name here, without the bit of pass number */
const plain_=p=>({...p,n:p.n.startsWith(shortName(p.f)+" ")&&/ [A-Z0-9]{4}$/.test(p.n)?shortName(p.f):p.n});
function cut(o,done){
 o={...o,me:plain_(o.me),you:plain_(o.you)};
 if(cine)cine.end(true);if($("dlg").open)$("dlg").close();
 const G=$("game"),D=$("cine"),big=el("h1"),sub=el("p"),C={o,at:t,shot:-1,big,sub,was:scene,car:G.dataset.car,
  you:actor(worn(CH[o.you.f],o.you.lk),{mood:"listen",look:[-1,.1]}),me:actor(worn(CH[o.me.f],o.me.lk),{mood:"listen",look:[1,0]})};
 C.end=quick=>{if(cine!==C)return;cine=null;removeEventListener("keydown",key,true);G.classList.remove("cine");D.hidden=true;D.onclick=null;scene=null;setTun(false);doorK=0;doorTo=0;flying=[];if(C.car)G.dataset.car=C.car;size();if(!quick)done()};
 const key=e=>{if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();e.stopPropagation();C.end()}};addEventListener("keydown",key,true);
 cine=C;tok++;todo.length=0;typing=null;talk=0;emo=null;setTun(false);darkTo=0;$("stamp").className="";$("toast").hidden=true;delete G.dataset.car;
 D.replaceChildren(el("div","words","",big,sub),el("span","skip","Tap to skip"));D.hidden=false;D.onclick=()=>C.end();G.classList.add("cine");$("body").innerHTML="";$("acts").innerHTML="";
 C.t0=o.short||o.two||calm?CUTS[4]:0;scene={frame:(g,dt)=>cutFrame(C,g,dt)};size();
}
const say2=(C,b,s)=>{C.big.textContent=b;C.sub.textContent=s;for(const x of[C.big,C.sub]){x.style.animation="none";void x.offsetWidth;x.style.animation=""}$("live").textContent=b+" "+s};
/* sounds that belong to a moment inside a shot: plays f once, when s seconds of the shot have gone */
const once=(C,id,s,at,f)=>{if(s>=at&&!C[id]){C[id]=1;f()}};
const beat_=()=>{tone(58,.2,.5,"sine");tone(46,.24,.42,"sine",.2)};
const thunder=v=>{hiss(1.7,v,170,.5,"lowpass",.05,45);hiss(.25,v*.5,900,.6,"bandpass",0,200)};
const flash_=(s,at,d=.3)=>s<at?0:s<at+.05?1:cl(1-(s-at-.05)/d);
const all_=(g,c,a=1)=>{if(a<=.005)return;g.globalAlpha=cl(a);fill(g,c,g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.globalAlpha=1};
/* somebody's outline in one flat colour, hat and all. Feet at x,y */
function shade(g,A,c,x,y,z){
 rg.setTransform(1,0,0,1,0,0);rg.clearRect(0,0,560,800);rg.setTransform(2,0,0,2,280,760);person(rg,A.ch,A.e,t);
 rg.setTransform(1,0,0,1,0,0);rg.globalCompositeOperation="source-atop";rg.fillStyle=c;rg.fillRect(0,0,560,800);rg.globalCompositeOperation="source-over";
 g.drawImage(refl,x-140*z,y-380*z,280*z,400*z);
}
/* two eyes and nothing else. open 0 to 1 */
function eyes_(g,x,y,z,open,look=0){
 if(open<.04)return;for(const q of[-1,1]){g.save();g.translate(x+q*22*z,y);g.scale(z,z);dot(g,"#ffc94d22",0,0,27,25*open);dot(g,"#fff4d6",0,0,14,15*open);if(open>.3)dot(g,"#160820",look*5,1,5.5,min(6.5,13*open));g.restore()}
}
function cutFrame(C,g,dt){
 const a=t-C.at+C.t0,n=CUTS.findIndex(x=>a<x),k=n<0?5:n,o=C.o,s=k?a-CUTS[k-1]:a;
 if(k!==C.shot){C.shot=k;$("cine").dataset.shot=k;
  if(k==0){say2(C,"The night train.","Only one seat is left.");sweep(70,52,2.6,.2,"triangle");for(const[f,v]of[[392,.08],[466,.07],[587,.05]])sing(f,1.3,{vowel:"u",v,vib:.004,at:.5});hiss(2.6,.13,300,.6,"bandpass",0,900)}
  if(k==1){say2(C,"Walk quietly.","Someone is already on the train.");muffle(true);sweep(55,82,3.1,.2,"triangle")}
  if(k==2){doorK=1;doorTo=0;hiss(.6,.14,1300,.8,"bandpass",0,300);sweep(110,60,.2,.24,"triangle");say2(C,"This is your seat.","But you are not alone.")}
  if(k==3){doorK=doorTo=0;muffle(false);tone(1900,.05,.16,"square");hiss(.3,.1,3000,.7);say2(C,"You meet "+o.you.n+".",(MEETS[o.mode||""]||MEETS[""])(o.you.n))}
  if(k==4){setTun(true);hiss(.7,.2,500,.6,"bandpass",0,150);say2(C,"Look at the window.","Is that a smile?")}
  if(k==5){setTun(false);jarK=calm?0:9;const T=topicOf(o.topic);say2(C,"",(o.pro?"Pro mode. ":T?"Topic: "+T.n+". ":o.short?"Again? ":"")+"Catch every lie.");C.big.append(el("b","",o.me.n),el("i","","vs"),el("b","",o.you.n));[196,294].forEach((f,i)=>tone(f,.4,.17,"triangle",i*.03));sweep(700,90,.35,.12,"sawtooth")}
 }
 if(a>CUTS[5]){C.end();return}
 all_(g,"#160820");g.save();
 if(jarK>.2){g.translate((random()-.5)*jarK*2,(random()-.5)*jarK*2);jarK*=exp(-dt*9)}
 if(k==0)passing(C,g,dt,s/CUTS[0],s);else if(k==1)corridor(C,g,dt,s);else{const low=h<500,lift=low?52:cl((H-400)*.40,0,250);C.you.step(dt);if(k==5)C.me.step(dt);
  if(k==2)lurking(C,g,dt,s,low,lift);
  else if(k==4){const A=C.you,z=(low?1:1.2)+.16*s,sx=low?HW*.4:0,x=low?0:-26;A.look=[-.9,.05];A.pose={lid:.3,c:.05,bl:-.1,bR:-.1};
   once(C,"sting",s,.75,()=>{for(const[f,at]of[[932,0],[988,.05],[1397,.1]])tone(f,.7,.07,"sawtooth",at);beat_()});
   const G_=cl((s-.6)/.35),q={...A.e,px:.9,py:0,c:mix(-.1,1,G_),grin:G_,o:.55*G_,mw:20+13*G_,lid:.1,ol:1+.2*G_,or:1+.2*G_,ba:.7*G_,tilt:.1*G_};
   HW+=sx;g.save();g.translate(sx+x,-lift);g.translate(60,-190);g.scale(z,z);g.translate(-60,190);cabin(g,{ch:A.ch,e:A.e,q});g.restore();HW-=sx;
   low?fill(g,lg(g,-HW,0,HW*.1,0,"#160820","#16082000"),g=>g.rect(-HW-20,-H-20,HW*1.1+20,H+80)):floor_(g,lift);all_(g,"#160820",cl((s-1.55)/.15))}
  else if(k==3){const A=C.you;if(s<.62)A.look=[-1,.1];else{A.look=[.12,0];if(!C.saw){C.saw=1;tone(A.ch.pitch*2,.1,.09);tone(A.ch.pitch*2.5,.12,.09,"triangle",.1)}}A.pose=s<.62?{lid:.2}:{bl:.9*cl((s-.62)/.15)*cl((1.5-s)/.4)+.2,bR:.9*cl((s-.62)/.15)*cl((1.5-s)/.4)+.3,c:.3+.4*cl((s-.8)/.4),lid:.05};
   const z=(low?.98:1.12)+.10*s,sx=low?HW*.46:0;HW+=sx;g.save();g.translate(sx,-lift);g.translate(-30,-170);g.scale(z,z);g.translate(30,170);cabin(g,{ch:A.ch,e:A.e});g.restore();HW-=sx;low?fill(g,lg(g,-HW,0,HW*.25,0,"#160820","#16082000"),g=>g.rect(-HW-20,-H-20,HW*1.25+20,H+80)):floor_(g,lift);
   /* the lamp takes three goes to come on */all_(g,"#0a0312",s<.08?.95:s<.16?.2:s<.26?.85:s<.32?.1:s<.4?.5:.5-(s-.4)*2)}
  else{const q=1-Math.pow(1-cl(s/.22),3),z=low?.92:cl(HW/118,1.05,1.75);
   for(const[side,A]of[[-1,C.me],[1,C.you]]){A.look=[1,.02];A.pose={lid:.24,bl:-.1,bR:s>.75&&side>0||s>1.05&&side<0?1:-.05,ba:.45,c:.12+.35*cl((s-.7)/.3),sk:.5*cl((s-.7)/.3)};
    g.save();g.translate(side*(1-q)*HW*1.2,0);g.beginPath();g.rect(side<0?-HW-20:0,-H-20,HW+20,H+80);g.clip();if(side>0)g.scale(-1,1);g.translate(-HW/2,-lift-150);g.scale(z,z);g.translate(64,150);cabin(g,{ch:A.ch,e:A.e});g.restore()}
   fill(g,"#ffc94d",g=>{const w=3;g.moveTo(-w+14,-H-20);g.lineTo(w+14,-H-20);g.lineTo(w-14,30);g.lineTo(-w-14,30)});floor_(g,lift);
   if(s<.16){g.globalAlpha=1-s/.16;fill(g,"#fff",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.globalAlpha=1}
   const f=cl((s-(CUTS[5]-CUTS[4]-.22))/.22);if(f>0){g.globalAlpha=f;fill(g,"#160820",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.globalAlpha=1}}}
 g.restore();
}
/* the lower part of the picture goes dark, so the words can be read */
const floor_=(g,lift)=>{const y=h<500?-58:-lift-70;fill(g,lg(g,0,y-60,0,y+90,"#16082000","#160820"),g=>g.rect(-HW-20,y-60,HW*2+40,150));fill(g,"#160820",g=>g.rect(-HW-20,y+89,HW*2+40,lift+140))};
/* outside: a long red train slides by, slows, and one lit window fills the picture */
function passing(C,g,dt,q,s){
 const L1=max(flash_(s,.55),flash_(s,1.75));once(C,"th1",s,.55,()=>thunder(.4));once(C,"th2",s,1.75,()=>{thunder(.3);sing(784,.6,{vowel:"u",v:.05,vib:.004});sing(932,.6,{vowel:"u",v:.05,vib:.004})});
 const base=-cl(H*.36,90,300),L=436,ez=1-Math.pow(1-cl(q/.86),2.4),shift=-ez*L*2.35,wx=182,wy=-104,zq=cl((q-.62)/.38),z=1+zq*zq*3.4;
 g.translate(0,base);g.translate(0,wy);g.scale(z,z);g.translate(0,-wy);
 g.save();g.translate(0,108);outside(g);all_(g,"#0a0418",.5*(1-L1));all_(g,"#cfe4ff",.4*L1);if(s>.55&&s<.78||s>1.75&&s<1.95)bolt(g,s>1.5?HW*.45:-HW*.5,s>1.5?9:4);g.restore();fill(g,lg(g,0,-4,0,150,"#0b2a38","#160820"),g=>g.rect(-HW-20,-6,HW*2+40,900));
 for(let i=0;i<34;i++){const x=HW+20-((dist*2.2+hash(i)*1700)%(HW*2+60));line(g,"#1c4a58",2,g=>{g.moveTo(x,22+hash(i+7)*70);g.lineTo(x+30+hash(i+3)*50,22+hash(i+7)*70)})}
 fill(g,"#24102b",g=>g.rect(-HW-20,2,HW*2+40,7));
 const x0=shift+L*2.35-wx-ez*0;for(let c=-3;c<4;c++){const X=x0+c*L;if(X>HW+30||X+L<-HW-30)continue;g.save();g.translate(X,sin(t*9+c)*.7);
  fill(g,"#24102b",g=>g.rect(-14,-46,16,10));for(const x of[44,84,336,376]){dot(g,"#160920",x,-4,13);dot(g,"#5a2a5c",x,-4,7);line(g,"#160920",3,g=>{const r=dist*.06+x;g.moveTo(x-cos(r)*7,-4-sin(r)*7);g.lineTo(x+cos(r)*7,-4+sin(r)*7)})}
  fill(g,"#2a0f2e",g=>rr(g,8,-22,404,14,5));fill(g,lg(g,0,-150,0,-16,"#d43557","#8f1a3d"),g=>rr(g,0,-152,420,136,18));fill(g,"#3b1440",g=>rr(g,-4,-164,428,22,11));fill(g,"#ffc27a",g=>g.rect(0,-60,420,5));fill(g,"#7d1638",g=>g.rect(0,-38,420,3));
  for(let i=0;i<6;i++){const w=26+i*64,on=c==0&&i==2;fill(g,"#5c1230",g=>rr(g,w-5,-133,58,62,13));g.save();g.beginPath();rr(g,w,-128,48,52,9);g.clip();fill(g,lg(g,0,-128,0,-76,"#ffe3a0","#ffb45e"),g=>g.rect(w,-128,48,52));
   if(on){g.save();g.translate(w+24,-68);C.you.look=[0,0];C.you.step(dt/2);shade(g,C.you,"#2a0f2e",0,0,.2);eyes_(g,0,-41,.2,cl((s-1.7)/.2));g.restore()}else if(hash(c*7+i)>.45){fill(g,"#8a4a4e",g=>{g.arc(w+16+hash(i+c)*16,-96,8,0,T);g.rect(w+4+hash(i+c)*16,-88,24,20)})}
   fill(g,"#b23a78",g=>{g.moveTo(w,-128);g.lineTo(w+13,-128);g.quadraticCurveTo(w+8,-104,w,-94);g.moveTo(w+48,-128);g.lineTo(w+35,-128);g.quadraticCurveTo(w+40,-104,w+48,-94)});g.restore()}
  g.restore()}
}
/* one crooked line of lightning, always the same for the same n */
const bolt=(g,x,n)=>{const p=g=>{let X=x,Y=-H-120;g.moveTo(X,Y);for(let i=0;Y<-230;i++){X+=(hash(n+i)-.5)*70;Y+=34+hash(n+i+20)*40;g.lineTo(X,Y)}};line(g,"#bcd8ff66",11,p);line(g,"#fff",3.5,p)};
/* the corridor of the sleeping car. The lamps go out one by one, from the far end towards you */
function corridor(C,g,dt,s){
 const cy=-H*.56,wx=HW*1.02,up=H*.5,dn=H*.5,cam=s*.42,N=6,at=i=>1+i*1.05-cam,sway=calm?0:sin(t*1.7)*5,A=C.you;A.look=[0,0];A.pose={lid:.1};A.step(dt);
 const out=i=>.75+(N-1-i)*.3,lit=i=>{const q=s-out(i);return q>.16?0:q>.1?.7:q>.05?.1:1},P=(x,y,z)=>[x/z+sway/z,cy+y/z],quad=(c,...p)=>fill(g,c,g=>{p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q))});
 for(let i=0;i<N;i++)once(C,"lamp"+i,s,out(i),()=>{tone(150-i*9,.12,.3,"square");hiss(.12,.2,1800,.8)});
 [.1,.72,1.34,1.96].forEach((q,i)=>once(C,"foot"+i,s,q,()=>hiss(.09,.3,180,.9,"lowpass")));[1.3,1.95,2.45,2.85].forEach((q,i)=>once(C,"hb"+i,s,q,beat_));
 const L1=flash_(s,1.62,.22);once(C,"th3",s,1.62,()=>thunder(.3));
 all_(g,"#0a0312");
 /* the far end: a lit door with somebody standing in it */
 {const z=at(N-1)+.55,[x0,y0]=P(-wx,-up,z),[x1,y1]=P(wx,dn,z),W=x1-x0,Hh=y1-y0,on=lit(N-1),mx=(x0+x1)/2,dw=W*.56,dy=y0+Hh*.16;
  fill(g,"#2a0d30",g=>g.rect(x0,y0,W,Hh));g.globalAlpha=max(.05,on);fill(g,"#ffc97a",g=>rr(g,mx-dw/2,dy,dw,y1-dy,dw*.14));g.globalAlpha=1;
  const z2=(y1-dy)/300;shade(g,A,"#12061a",mx,y1+50*z2,z2);
  C.far=[mx+A.e.hx*z2,y1+50*z2+(-208+A.e.hy)*z2,z2]}
 for(let i=N-1;i>=0;i--){const a=max(.42,at(i)-.55),b=at(i)+.55;if(b<.45)continue;const l=lit(i),f=cl(1.25-b*.12);
  const wall=(c,x,y0,y1,za=a,zb=b)=>quad(c,P(x,y0,za),P(x,y0,zb),P(x,y1,zb),P(x,y1,za)),flat=(c,x0,x1,y)=>quad(c,P(x0,y,a),P(x0,y,b),P(x1,y,b),P(x1,y,a));
  flat("#1a0820",-wx,wx,-up);flat("#1c0a22",-wx,wx,dn);flat("#3d0d24",-wx*.5,wx*.5,dn);wall("#240b2a",-wx,-up,dn);wall("#2b0e32",wx,-up,dn);
  if(l){g.globalAlpha=l*f;flat("#7a3560",-wx,wx,-up);flat("#4d1a3c",-wx,wx,dn);flat("#a02646",-wx*.5,wx*.5,dn);wall("#7d2f62",-wx,-up,dn);wall("#93396f",wx,-up,dn);wall("#5a1f48",-wx,dn*.45,dn);wall("#6b2652",wx,dn*.45,dn);g.globalAlpha=1}
  const m=(p)=>a+(b-a)*p;
  /* night outside on the left, sleeping cabins on the right */
  wall("#120519",-wx,-up*.62,dn*.28,m(.16),m(.84));wall(L1>.04?mix_("#16364e","#e2f0ff",L1):"#16364e",-wx,-up*.56,dn*.22,m(.22),m(.78));
  wall("#1a0820",wx,-up*.7,dn,m(.14),m(.86));wall(l>.5?"#5c1230":"#210a26",wx,-up*.64,dn,m(.2),m(.8));wall(l>.5?"#ffc27a":"#3a1836",wx,-up*.46,-up*.08,m(.34),m(.66));
  {const[x,y]=P(0,-up*.93,at(i)>.45?at(i):.45),r=30/max(.45,at(i));if(l>.02){g.globalAlpha=l;dot(g,"#ffc94d2e",x,y,r*3.4,r*2.6);dot(g,"#ffc94d55",x,y,r*1.8,r*1.4);g.globalAlpha=1}dot(g,l>.5?"#fff1c9":"#3a1836",x,y,r*.95,r*.6)}
 }
 all_(g,"#0a0312",cl((s-out(0))/.1)*.88);if(L1)all_(g,"#cfe4ff",L1*.14);
 /* everything is dark, and it is still looking at you, and coming closer */
 const E=cl((s-out(0)-.12)/.12)*(s>2.94?cl((3-s)/.05):1);const Q=cl((s-out(0)-.2)/.65);if(C.far)eyes_(g,C.far[0],C.far[1],C.far[2]*1.4+Q*Q*1.1,E);
 fill(g,lg(g,0,-120,0,-10,"#0a031200","#0a0312"),g=>g.rect(-HW-20,-120,HW*2+40,200));
}
const mix_=(a,b,f)=>{const n=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=n(a),B=n(b);return`rgb(${A.map((v,i)=>round(mix(v,B[i],f))).join()})`};
/* the cabin with no light. Lightning shows them once, looking away. The second time they are very close */
function lurking(C,g,dt,s,low,lift){
 const A=C.you,near=s>1.12,f1=flash_(s,.8,.24),f2=flash_(s,1.72,.3),z=near?(low?1.7:2.15)+.1*(s-1.12):(low?.95:1.02),y=near?(low?-40:-lift*.4):-lift;
 A.look=near?[0,0]:[-1,.2];A.pose=near?{lid:0,ol:1.2,or:1.2,pup:.6,c:.7,grin:.6,mw:25,bl:-.2,bR:-.2}:{lid:.35,c:0};
 once(C,"th4",s,.8,()=>thunder(.45));once(C,"th5",s,1.72,()=>{thunder(.6);for(const f of[740,784,1109])tone(f,.5,.07,"sawtooth");jarK=calm?0:7});[.25,1.15,1.5].forEach((q,i)=>once(C,"hc"+i,s,q,beat_));
 g.save();g.translate(near?64*z:0,y);if(near)g.translate(0,low?210:150);g.scale(z,z);cabin(g,{ch:A.ch,e:A.e});g.restore();
 all_(g,"#0a0312",.95-.95*max(f1,f2));all_(g,"#bcd8ff",.26*max(f1,f2));
 const e=A.e,ex=(near?64*z:0)+(-64+e.x+e.hx)*z,ey=y+(near?low?210:150:0)+(2-208+e.y+e.hy)*z;
 if(!f1&&!f2)eyes_(g,ex,ey,z,near?cl((s-1.25)/.1):s>.35&&s<.8?cl((s-.35)/.15):0,near?0:-.8);
 floor_(g,lift);if(!near)doorFrame(g,dt);
}
const meNow=()=>({n:nick(),f:ME.f,lk:myLook()});
