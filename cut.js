/* ---------- the opening scene of a match ---------- */
/* The train goes by, you find the last seat, and somebody is already sitting there. About five seconds, a tap skips it. */
let cine=null;
const CUTS=[1.55,3.35,5];
const MEETS={"":n=>`${n} has stories to tell. Some are even true.`,saloon:n=>`${n} has five dice and an honest face.`,cabaret:n=>`${n} wants to sing. So do you.`};
/* o: me and you {n,f,lk}, mode, short (a rematch), two (two people on one phone). done() starts the game */
/* a stranger goes by the character's name here, without the bit of pass number */
const plain_=p=>({...p,n:p.n.startsWith(shortName(p.f)+" ")&&/ [A-Z0-9]{4}$/.test(p.n)?shortName(p.f):p.n});
function cut(o,done){
 o={...o,me:plain_(o.me),you:plain_(o.you)};
 if(cine)cine.end(true);if($("dlg").open)$("dlg").close();
 const G=$("game"),D=$("cine"),big=el("h1"),sub=el("p"),C={o,at:t,shot:-1,big,sub,was:scene,car:G.dataset.car,
  you:actor(worn(CH[o.you.f],o.you.lk),{mood:"listen",look:[-1,.1]}),me:actor(worn(CH[o.me.f],o.me.lk),{mood:"listen",look:[1,0]})};
 C.end=quick=>{if(cine!==C)return;cine=null;removeEventListener("keydown",key,true);G.classList.remove("cine");D.hidden=true;D.onclick=null;scene=null;doorK=0;doorTo=0;flying=[];if(C.car)G.dataset.car=C.car;size();if(!quick)done()};
 const key=e=>{if(["Enter"," ","Escape"].includes(e.key)){e.preventDefault();e.stopPropagation();C.end()}};addEventListener("keydown",key,true);
 cine=C;tok++;todo.length=0;typing=null;talk=0;emo=null;setTun(false);darkTo=0;$("stamp").className="";$("toast").hidden=true;delete G.dataset.car;
 D.replaceChildren(el("div","words","",big,sub),el("span","skip","Tap to skip"));D.hidden=false;D.onclick=()=>C.end();G.classList.add("cine");$("body").innerHTML="";$("acts").innerHTML="";
 C.from=o.short||o.two||calm?2:0;C.t0=o.short||o.two||calm?CUTS[1]:0;scene={frame:(g,dt)=>cutFrame(C,g,dt)};size();
}
const say2=(C,b,s)=>{C.big.textContent=b;C.sub.textContent=s;for(const x of[C.big,C.sub]){x.style.animation="none";void x.offsetWidth;x.style.animation=""}$("live").textContent=b+" "+s};
function cutFrame(C,g,dt){
 const a=t-C.at+C.t0,k=a<CUTS[0]?0:a<CUTS[1]?1:2,o=C.o,s=k?a-CUTS[k-1]:a;
 if(k!==C.shot){C.shot=k;$("cine").dataset.shot=k;
  if(k==0){say2(C,"The night train.","One seat left.");sing(392,.75,{vowel:"u",v:.09,vib:.004});sing(494,.75,{vowel:"u",v:.08,vib:.004});sing(587,.75,{vowel:"u",v:.06,vib:.004});hiss(1.5,.12,300,.6,"bandpass",0,900)}
  if(k==1){doorK=1;doorTo=0;hiss(.5,.13,1500,.8,"bandpass",0,400);sweep(110,60,.16,.22,"triangle");say2(C,"You meet "+o.you.n+".",(MEETS[o.mode||""]||MEETS[""])(o.you.n));C.met=t}
  if(k==2){jarK=calm?0:9;const T=topicOf(o.topic);say2(C,"",(T?"Topic: "+T.n+". ":o.short?"Again? ":"")+"Catch every lie.");C.big.append(el("b","",o.me.n),el("i","","vs"),el("b","",o.you.n));[196,294].forEach((f,i)=>tone(f,.4,.17,"triangle",i*.03));sweep(700,90,.35,.12,"sawtooth")}
 }
 if(a>CUTS[2]){C.end();return}
 fill(g,"#160820",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.save();
 if(jarK>.2){g.translate((random()-.5)*jarK*2,(random()-.5)*jarK*2);jarK*=exp(-dt*9)}
 if(k==0)passing(C,g,dt,s/CUTS[0]);else{const low=h<500,lift=low?52:cl((H-400)*.40,0,250);C.you.step(dt);C.me.step(dt);
  if(k==1){const A=C.you;if(s<.62)A.look=[-1,.1];else{A.look=[.12,0];if(!C.saw){C.saw=1;tone(A.ch.pitch*2,.1,.09);tone(A.ch.pitch*2.5,.12,.09,"triangle",.1)}}A.pose=s<.62?{lid:.2}:{bl:.9*cl((s-.62)/.15)*cl((1.5-s)/.4)+.2,bR:.9*cl((s-.62)/.15)*cl((1.5-s)/.4)+.3,c:.3+.4*cl((s-.8)/.4),lid:.05};
   const z=(low?.98:1.12)+.10*s,sx=low?HW*.46:0;HW+=sx;g.save();g.translate(sx,-lift);g.translate(-30,-170);g.scale(z,z);g.translate(30,170);cabin(g,{ch:A.ch,e:A.e});g.restore();HW-=sx;low?fill(g,lg(g,-HW,0,HW*.25,0,"#160820","#16082000"),g=>g.rect(-HW-20,-H-20,HW*1.25+20,H+80)):floor_(g,lift);doorFrame(g,dt)}
  else{const q=1-Math.pow(1-cl(s/.22),3),z=low?.92:cl(HW/118,1.05,1.75);
   for(const[side,A]of[[-1,C.me],[1,C.you]]){A.look=[1,.02];A.pose={lid:.24,bl:-.1,bR:s>.75&&side>0||s>1.05&&side<0?1:-.05,ba:.45,c:.12+.35*cl((s-.7)/.3),sk:.5*cl((s-.7)/.3)};
    g.save();g.translate(side*(1-q)*HW*1.2,0);g.beginPath();g.rect(side<0?-HW-20:0,-H-20,HW+20,H+80);g.clip();if(side>0)g.scale(-1,1);g.translate(-HW/2,-lift-150);g.scale(z,z);g.translate(64,150);cabin(g,{ch:A.ch,e:A.e});g.restore()}
   fill(g,"#ffc94d",g=>{const w=3;g.moveTo(-w+14,-H-20);g.lineTo(w+14,-H-20);g.lineTo(w-14,30);g.lineTo(-w-14,30)});floor_(g,lift);
   if(s<.16){g.globalAlpha=1-s/.16;fill(g,"#fff",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.globalAlpha=1}
   const f=cl((s-(CUTS[2]-CUTS[1]-.22))/.22);if(f>0){g.globalAlpha=f;fill(g,"#160820",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80));g.globalAlpha=1}}}
 g.restore();
}
/* the lower part of the picture goes dark, so the words can be read */
const floor_=(g,lift)=>{const y=h<500?-58:-lift-70;fill(g,lg(g,0,y-60,0,y+90,"#16082000","#160820"),g=>g.rect(-HW-20,y-60,HW*2+40,150));fill(g,"#160820",g=>g.rect(-HW-20,y+89,HW*2+40,lift+140))};
/* outside: a long red train slides by, slows, and one lit window fills the picture */
function passing(C,g,dt,q){
 const base=-cl(H*.36,90,300),L=436,ez=1-Math.pow(1-cl(q/.86),2.4),shift=-ez*L*2.35,wx=182,wy=-104,zq=cl((q-.62)/.38),z=1+zq*zq*3.4;
 g.translate(0,base);g.translate(0,wy);g.scale(z,z);g.translate(0,-wy);
 g.save();g.translate(0,108);outside(g);g.restore();fill(g,lg(g,0,-4,0,150,"#0b2a38","#160820"),g=>g.rect(-HW-20,-6,HW*2+40,900));
 for(let i=0;i<34;i++){const x=HW+20-((dist*2.2+hash(i)*1700)%(HW*2+60));line(g,"#1c4a58",2,g=>{g.moveTo(x,22+hash(i+7)*70);g.lineTo(x+30+hash(i+3)*50,22+hash(i+7)*70)})}
 fill(g,"#24102b",g=>g.rect(-HW-20,2,HW*2+40,7));
 const x0=shift+L*2.35-wx-ez*0;for(let c=-3;c<4;c++){const X=x0+c*L;if(X>HW+30||X+L<-HW-30)continue;g.save();g.translate(X,sin(t*9+c)*.7);
  fill(g,"#24102b",g=>g.rect(-14,-46,16,10));for(const x of[44,84,336,376]){dot(g,"#160920",x,-4,13);dot(g,"#5a2a5c",x,-4,7);line(g,"#160920",3,g=>{const r=dist*.06+x;g.moveTo(x-cos(r)*7,-4-sin(r)*7);g.lineTo(x+cos(r)*7,-4+sin(r)*7)})}
  fill(g,"#2a0f2e",g=>rr(g,8,-22,404,14,5));fill(g,lg(g,0,-150,0,-16,"#d43557","#8f1a3d"),g=>rr(g,0,-152,420,136,18));fill(g,"#3b1440",g=>rr(g,-4,-164,428,22,11));fill(g,"#ffc27a",g=>g.rect(0,-60,420,5));fill(g,"#7d1638",g=>g.rect(0,-38,420,3));
  for(let i=0;i<6;i++){const w=26+i*64,on=c==0&&i==2;fill(g,"#5c1230",g=>rr(g,w-5,-133,58,62,13));g.save();g.beginPath();rr(g,w,-128,48,52,9);g.clip();fill(g,lg(g,0,-128,0,-76,"#ffe3a0","#ffb45e"),g=>g.rect(w,-128,48,52));
   if(on){g.save();g.translate(w+24,-68);g.scale(.2,.2);C.you.step(dt/2);person(g,C.you.ch,C.you.e,t);g.restore()}else if(hash(c*7+i)>.45){fill(g,"#8a4a4e",g=>{g.arc(w+16+hash(i+c)*16,-96,8,0,T);g.rect(w+4+hash(i+c)*16,-88,24,20)})}
   fill(g,"#b23a78",g=>{g.moveTo(w,-128);g.lineTo(w+13,-128);g.quadraticCurveTo(w+8,-104,w,-94);g.moveTo(w+48,-128);g.lineTo(w+35,-128);g.quadraticCurveTo(w+40,-104,w+48,-94)});g.restore()}
  g.restore()}
}
const meNow=()=>({n:nick(),f:ME.f,lk:myLook()});
