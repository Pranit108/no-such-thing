/* Carriage 4, "Face the Music": every picture. Only the artist edits this file.
   The game maker calls:
     Cabaret.scene(g,dt,S)              the whole picture, bits() included, so don't call bits() as well
     Cabaret.poster(g,dt)               the carriage picker
     Cabaret.pad(canvas,face,pressed,o) one face button. o:{label:true,lit:0..1,dim:true}
     Cabaret.icon(canvas,face)          only the face, see-through background
     Cabaret.star(ch)                   an actor with quick springs, dressed for the stage: use it for S.me.actor and S.rival.actor
     Cabaret.direct(S)                  optional, once a frame before the actors step: sets both moods from S (listening, bored, panicking, bowing...)
   Sing with actor.emote("cabaret_laugh|cry|love|rage",secs). Others: cabaret_sneeze, bow, bored, showoff, panic, cheer, listen, steal (EMO and MOODS).
   Besides the shared fields the scene understands these optional ones (`at` is a clock time):
     S.mult 1..4, S.hint true (show the faces waiting in the answer lane), S.captions true (print the sung sounds in a blackout),
     S.phrase {from,len} beats shown in the lane, note.got the face really played, note.hide true (show a question mark),
     S.shout {at,text,col?}, S.heckle {at,text}, S.key {at} key change, S.fast {at}, S.steal {at}, S.throw {at,what:"rose|tomato",n},
     S.sneeze {at,by:0|1}, S.card false (no act title card), S.curtain 0..1, S.hook 0..1, S.auto false (no roses or tomatoes of my own) */
{(()=>{
const GOLD="#ffc94d",INK="#1b0a2c",WHITE="#fff6ec";
const NAMES=["laugh","cry","love","rage"];
/* ---------- the four faces as signs: sun, drop, heart, spikes ---------- */
const F=[
 {n:"Laugh",say:"HA",c:"#ffcb3d",d:"#ee9420",l:"#fff4b8",ink:"#5c1f10",bg:["#ff9d2e","#ffb545"]},
 {n:"Cry",say:"WAAH",c:"#4db8ff",d:"#2272da",l:"#d3f3ff",ink:"#0c2463",bg:["#1d55b8","#2a6bd0"]},
 {n:"Love",say:"OOH",c:"#ff86bd",d:"#dc4591",l:"#ffe3f0",ink:"#65103f",bg:["#a8206f","#c02f81"]},
 {n:"Rage",say:"GRR",c:"#ff5533",d:"#bd2430",l:"#ffb592",ink:"#480819",bg:["#5e0d28","#7a1430"]}];
const shape=(g,i,r)=>{
 if(i==0){const n=10;for(let j=0;j<=n;j++){const a=j/n*T-PI/2,m=a-T/n/2;j?g.quadraticCurveTo(cos(m)*r*1.27,sin(m)*r*1.27,cos(a)*r*.93,sin(a)*r*.93):g.moveTo(cos(a)*r*.93,sin(a)*r*.93)}g.closePath()}
 if(i==1){g.moveTo(0,-1.24*r);g.bezierCurveTo(.3*r,-.72*r,1.02*r,-.36*r,1.02*r,.2*r);g.bezierCurveTo(1.02*r,.76*r,.56*r,1.06*r,0,1.06*r);g.bezierCurveTo(-.56*r,1.06*r,-1.02*r,.76*r,-1.02*r,.2*r);g.bezierCurveTo(-1.02*r,-.36*r,-.3*r,-.72*r,0,-1.24*r);g.closePath()}
 if(i==2){g.moveTo(0,1.14*r);g.bezierCurveTo(-.5*r,.78*r,-1.2*r,.38*r,-1.2*r,-.32*r);g.bezierCurveTo(-1.2*r,-1.12*r,-.3*r,-1.22*r,0,-.62*r);g.bezierCurveTo(.3*r,-1.22*r,1.2*r,-1.12*r,1.2*r,-.32*r);g.bezierCurveTo(1.2*r,.38*r,.5*r,.78*r,0,1.14*r);g.closePath()}
 if(i==3){const n=22;for(let j=0;j<n;j++){const a=j/n*T-PI/2,q=r*(j%2?.86:1.16+(j%4?.09:0));j?g.lineTo(cos(a)*q,sin(a)*q):g.moveTo(cos(a)*q,sin(a)*q)}g.closePath()}
};
/* k: 0 at rest, 1 singing at the top of its voice */
function mask(g,i,r,k=0,flat){
 const f=F[i],I=f.ink;g.save();g.scale(r/50,r/50);
 if(!flat)line(g,I,9,g=>shape(g,i,50));fill(g,f.c,g=>shape(g,i,50));
 g.save();g.beginPath();shape(g,i,50);g.clip();
 fill(g,f.d,g=>{g.moveTo(-70,-70);g.lineTo(-22,-70);g.bezierCurveTo(-34,-20,-36,16,-6,70);g.lineTo(-70,70)});
 line(g,f.l,5,g=>{g.moveTo(26,-38);g.quadraticCurveTo(48,-12,40,20)});g.restore();
 if(i==0){
  for(const s of[-1,1]){line(g,I,6.500,g=>{g.moveTo(18*s-11,-9);g.quadraticCurveTo(18*s,-25-k*3,18*s+11,-9)});dot(g,"#ff7a4d",31*s,5,7,5)}
  const m=g=>{g.moveTo(-28,3);g.quadraticCurveTo(0,10,28,3);g.bezierCurveTo(27,30+k*13,12,38+k*14,0,38+k*14);g.bezierCurveTo(-12,38+k*14,-27,30+k*13,-28,3);g.closePath()};
  fill(g,"#5e0f30",m);g.save();g.beginPath();m(g);g.clip();dot(g,"#ff6f86",2,37+k*12,17,12);fill(g,"#fff",g=>{g.moveTo(-32,-4);g.lineTo(32,-4);g.lineTo(28,11);g.quadraticCurveTo(0,20,-28,11)});g.restore();
  if(k>.5)for(const s of[-1,1])dot(g,"#bfe8ff",37*s,-14,5,7,s*.5);
 }
 if(i==1){
  for(const s of[-1,1]){line(g,"#e6faff",12,g=>{g.moveTo(20*s,-4);g.quadraticCurveTo(26*s,14,25*s,34+k*4)});line(g,"#9adfff",4,g=>{g.moveTo(17*s,4);g.quadraticCurveTo(22*s,16,21*s,34)});
   line(g,I,6.500,g=>{g.moveTo(19*s-10,-11);g.quadraticCurveTo(19*s,0,19*s+10,-11)});line(g,I,6,g=>{g.moveTo(30*s,-22+k*2);g.lineTo(11*s,-32-k*3)})}
  const y=k*7,m=g=>{g.moveTo(-15,30+y);g.bezierCurveTo(-15,6-y,15,6-y,15,30+y);g.quadraticCurveTo(8,24+y,0,29+y);g.quadraticCurveTo(-8,24+y,-15,30+y);g.closePath()};
  line(g,"#5e0f30",4,m);fill(g,"#5e0f30",m);dot(g,"#ff6f86",0,25+y,7,4);
 }
 if(i==2){
  for(const s of[-1,1]){heart(g,"#fff",20*s,-13,14+k*2.500);heart(g,"#d3123f",20*s,-12.500,10.500+k*2.500);dot(g,"#fff",20*s+4,-17,2.400);dot(g,"#ff4d8f",33*s,10,7,5)}
  dot(g,"#c2124a",0,19,9.500+k*3.500,8.500+k*5.500);dot(g,"#4a0a2a",0,19,5+k*2.500,4.500+k*4);dot(g,"#ff9cc4",4+k,13-k*3,2.600);
 }
 if(i==3){
  for(const s of[-1,1]){dot(g,"#fff",17*s,-5,10.500,9);dot(g,I,14*s,-3,4);line(g,I,10,g=>{g.moveTo(33*s,-25-k*4);g.lineTo(6*s,-10)})}
  const h=17+k*9,m=g=>rr(g,-24,11,48,h,7);fill(g,"#fff",m);g.save();g.beginPath();m(g);g.clip();line(g,I,3,g=>{for(let x=-16;x<20;x+=8){g.moveTo(x,8);g.lineTo(x,44)}g.moveTo(-26,11+h/2);g.lineTo(26,11+h/2)});g.restore();line(g,I,5.500,m);
 }
 g.restore();
}
const scallop=(g,x,y,r,n=8)=>{for(let j=0;j<=n;j++){const a=j/n*T,m=a-T/n/2;j?g.quadraticCurveTo(x+cos(m)*r*1.25,y+sin(m)*r*1.25,x+cos(a)*r,y+sin(a)*r):g.moveTo(x+r,y)}};
/* one of the four buttons, painted on its own canvas */
function pad(c,i,pressed,o={}){
 const g=c.getContext("2d"),q=min(c.width,c.height)/100,W=c.width/q,Hh=c.height/q,f=F[i],k=pressed?1:0,x=W/2,y=Hh/2+(o.label?-7:1);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.scale(q,q);
 box(g,k?f.bg[1]:f.bg[0],0,0,W,Hh);const b=k?f.c:f.bg[1];g.save();g.globalAlpha=k?.55:1;
 if(i==0)for(let j=0;j<14;j+=1){const a=j/14*T+.1;fill(g,j%2?b:f.bg[0],g=>{g.moveTo(x,y);g.lineTo(x+cos(a)*200,y+sin(a)*200);g.lineTo(x+cos(a+.225)*200,y+sin(a+.225)*200)})}
 if(i==1)for(let j=0;j<W/9+4;j++)for(let m=0;m<4;m++){const X=j*17+(m%2)*8-20,Y=m*30+(j%3)*9-10;line(g,b,4,g=>{g.moveTo(X,Y);g.lineTo(X-3,Y+13)})}
 if(i==2)for(let j=0;j<W/26+1;j++)for(let m=0;m<4;m++)heart(g,b,j*30+(m%2)*15,m*30+6,7);
 if(i==3)for(let m=-1;m<6;m++)line(g,b,6,g=>{for(let X=-10,j=0;X<W+20;X+=13,j++)g[j?"lineTo":"moveTo"](X,m*21+(j%2?0:12))});
 g.restore();
 if(k)line(g,"#fff",4,g=>{for(let j=0;j<16;j++){const a=j/16*T+.2;g.moveTo(x+cos(a)*51,y+sin(a)*49);g.lineTo(x+cos(a)*62,y+sin(a)*60)}});
 g.save();g.translate(x,y+(k?2:0));g.rotate(k?[-.09,.07,.12,-.06][i]:0);if(k)g.scale(1.080,.98);fill(g,f.ink+"66",g=>g.ellipse(0,37,34,7,0,0,T));mask(g,i,35,k);g.restore();
 if(o.label)word(g,f.n.toUpperCase(),x,Hh-7,16,"#fff",{line:f.ink,w:5});
 if(o.lit){g.globalAlpha=o.lit;line(g,"#fff",7,g=>g.rect(1,1,W-2,Hh-2));g.globalAlpha=1}
 if(o.dim){g.fillStyle="#12071f99";g.fillRect(0,0,W,Hh)}
}
function icon(c,i,k=0){const g=c.getContext("2d"),q=min(c.width,c.height)/100;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.scale(q,q);g.translate(c.width/q/2,c.height/q/2+1);mask(g,i,37,k)}
/* small pictures painted once and stamped */
let SP={},SQ=0;
const spr=(k,W,h,f)=>{const q=max(1,dpr*u);if(q!==SQ){SP={};SQ=q}let s=SP[k];if(!s){const c=document.createElement("canvas");c.width=Math.ceil(W*q);c.height=Math.ceil(h*q);const g=c.getContext("2d");g.scale(q,q);g.translate(W/2,h/2);f(g);s=SP[k]={c,W,h}}return s};
const put=(g,s,x,y,k=1,r=0,ky=k)=>{if(k===ky&&!r){g.drawImage(s.c,x-s.W*k/2,y-s.h*k/2,s.W*k,s.h*k);return}g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(k,ky);g.drawImage(s.c,-s.W/2,-s.h/2,s.W,s.h);g.restore()};
const token=(g,i,x,y,r,rot=0,k=0)=>{const R=r>26?46:20;put(g,spr("tok"+i+R+(k>.5?"!":""),R*2.900,R*2.900,g=>mask(g,i,R,k>.5?1:0)),x,y,r/R,rot)};
const star5=(g,x,y,r,a=0,n=5,q=.48)=>{for(let j=0;j<n*2;j++){const b=a-PI/2+j*PI/n,z=j%2?r*q:r;j?g.lineTo(x+cos(b)*z,y+sin(b)*z):g.moveTo(x+cos(b)*z,y+sin(b)*z)}g.closePath()};
const spark=(g,c,x,y,q)=>fill(g,c,g=>{g.moveTo(x,y-q);g.quadraticCurveTo(x,y,x+q*.8,y);g.quadraticCurveTo(x,y,x,y+q);g.quadraticCurveTo(x,y,x-q*.8,y);g.quadraticCurveTo(x,y,x,y-q)});
/* ---------- singers: a mouth and eyes big enough for the back row ---------- */
/* how wide a head is at height y, below the eyes */
const jawAt=(c,y)=>{let lo=0,hi=1;for(let i=0;i<12;i++){const m=(lo+hi)/2,n=1-m,Y=n*n*n*-10+3*n*n*m*.35*c.hh+3*n*m*m*.55*c.hh+m*m*m*.55*c.hh;Y<y?lo=m:hi=m}const m=lo,n=1-m;return n*n*n*c.tw+3*n*n*m*c.tw+3*n*m*m*.8*c.jw};
function croon(c){return(g,e,t)=>{
 const o=max(0,e.o),y=c.my-3,big=cl((o-.55)/1.1),drop=big*30;
 if(c.jaw!==0&&big>.03){
  /* the chin comes down so the mouth stays on the face */
  const y0=c.my-16,p=g=>{const n=7;g.moveTo(-jawAt(c,y0),y0);for(let s=-1;s<2;s+=2)for(let j=0;j<=n;j++){const k=s<0?j/n:1-j/n,Y=y0+(c.hh*.55-y0)*sin(k*PI/2),q=k==1?0:jawAt(c,min(Y,c.hh*.548));g.lineTo(q*s,Y+drop*sin(k*PI/2))}g.closePath()};
  const J=c.jaw||[c.skin,c.sh,c.li];fill(g,J[0],p);g.save();g.beginPath();p(g);g.clip();fill(g,J[1],g=>{const b=c.hh*.55+drop;g.moveTo(-90,y0-8);g.lineTo(-c.tw*.71,y0-8);g.quadraticCurveTo(-c.tw*.5,b-22,-c.tw*.12,b+6);g.lineTo(-90,b+6)});line(g,J[2],8,g=>{const b=c.hh*.55+drop;g.moveTo(jawAt(c,y0)+2,y0);g.quadraticCurveTo(c.jw*.9,b-14,c.jw*.3,b+2)});g.restore();
  if(c.chin)c.chin(g,drop,e);
 }
 if(o<.6&&e.hrt<.3&&!(e.grin>.4&&e.ba>.6))return mouth(g,c,e);
 const D="#4a0c2c",m=e.mw;
 if(e.hrt>.3){const q=1+max(0,o-.4)*.8,rx=11*q,ry=(9+o*7)*q,Y=y+ry*.45;dot(g,c.lip||"#c2224f",0,Y,rx+6,ry+6);dot(g,D,0,Y,rx-1,ry);dot(g,"#ffb3cc",rx*.55,Y-ry-1,3.400,2.400,.5);return}
 if(e.ba>.6&&e.grin>.4){/* rage: teeth like a piano */
  const h=16+o*20,Y=y-13,p=g=>{g.moveTo(-m-3,Y+5);g.quadraticCurveTo(-m*.5,Y-7,0,Y+1);g.quadraticCurveTo(m*.5,Y-7,m+3,Y+5);g.lineTo(m-1,Y+h);g.quadraticCurveTo(0,Y+h-9,-m+1,Y+h);g.closePath()};
  line(g,c.lip||D,7,p);fill(g,D,p);g.save();g.beginPath();p(g);g.clip();dot(g,"#e24a63",0,Y+h-2,m*.5,h*.26);
  for(let i=-3;i<4;i++){const X=i*m*.31,q=abs(i)==2?1.700:1;fill(g,i<0?"#e4d6ee":"#fff",g=>{rr(g,X-m*.145,Y-9,m*.29,9+h*.24*q,3);rr(g,X-m*.145,Y+h-h*.2*(q>1?1.500:1)-6,m*.29,h*.4,3)})}g.restore();return}
 if(e.c<-.25){/* a wobbling wail */
  const h=o*26,w=m*.92,Y=y+3,z=calm?0:sin(t*26)*2.500,p=g=>{g.moveTo(-w,Y+h*.86);g.bezierCurveTo(-w*.98,Y-h*.36-7,w*.98,Y-h*.36-7,w,Y+h*.86);g.bezierCurveTo(w*.7,Y+h*.62+z,w*.35,Y+h*1.080-z,0,Y+h*.86+z);g.bezierCurveTo(-w*.35,Y+h*.62-z,-w*.7,Y+h*1.100+z,-w,Y+h*.86);g.closePath()};
  line(g,c.lip||D,c.lip?7:4,p);fill(g,D,p);g.save();g.beginPath();p(g);g.clip();dot(g,"#ff6f86",0,Y+h*.86,w*.62,h*.36);fill(g,"#c4365a",g=>{g.moveTo(-4,Y-8);g.lineTo(4,Y-8);g.lineTo(3,Y+h*.24);g.arc(0,Y+h*.26,4.500,0,PI);g.lineTo(-3,Y+h*.24)});fill(g,"#fff",g=>{g.moveTo(-w,Y-h);g.lineTo(w,Y-h);g.lineTo(w*.66,Y+h*.12);g.quadraticCurveTo(0,Y-h*.02,-w*.66,Y+h*.12)});g.restore();return}
 /* the open laugh, and every other big note */
 const k=e.c*13,h=o*26,L=-m,R=m,sk=e.sk*7,p=g=>{g.moveTo(L,y+sk-k*.55);g.quadraticCurveTo(0,y+k*.5,R,y-sk-k*.55);g.bezierCurveTo(m*.98,y+h*.95,m*.5,y+h+5,0,y+h+5);g.bezierCurveTo(-m*.5,y+h+5,-m*.98,y+h*.95,L,y+sk-k*.55);g.closePath()};
 if(c.lip)line(g,c.lip,7,p);fill(g,D,p);g.save();g.beginPath();p(g);g.clip();dot(g,"#ff6f86",2,y+h+2,m*.62,h*.42);line(g,"#d3405f",2.500,g=>{g.moveTo(1,y+h*.72);g.lineTo(1,y+h+4)});
 fill(g,"#fff",g=>{g.moveTo(L-3,y-20);g.lineTo(R+3,y-20);g.lineTo(R,y+5-k*.4);g.quadraticCurveTo(0,y+k*.5+12,L,y+5-k*.4)});if(c.gold)fill(g,GOLD,g=>g.rect(m*.28,y-14,m*.22,h));g.restore();
}}
const ogle=c=>(g,e,t)=>{for(const s of[-1,1]){const x=21*s,y=-14,op=s<0?e.ol:e.or;
 if(e.hrt>.3){const q=1+(calm?0:.12*sin(t*13));dot(g,c.sh,x*1.080,y+1,16,16);dot(g,"#fff",x*1.080,y,15,15);heart(g,"#e3123f",x*1.080,y+1,13.500*q*cl(e.hrt,0,1.100));dot(g,"#ffd6de",x*1.080+4.500,y-5,2.600)}
 else if(op<.14&&(e.hap||e.c<-.6))line(g,"#35123a",6.500,g=>{const h=e.hap?1:-1;g.moveTo(x-14,y+6*h);g.quadraticCurveTo(x,y-(h>0?15:-10),x+14,y+6*h)});
 else eye(g,c,e,s)}
 if(c.shades)c.shades(g,e,t)};
/* ---------- rubber arms and white gloves ---------- */
function glove(g,k,sd,lw=0,col="#fff"){
 const L=(...p)=>line(g,col,13+lw,g=>{g.moveTo(p[0],p[1]);p.length>4?g.quadraticCurveTo(p[2],p[3],p[4],p[5]):g.lineTo(p[2],p[3])});
 dot(g,col,0,-3,15+lw/2,16+lw/2);
 if(k=="open"){L(-8,-10,-19,-32);L(0,-12,-1,-39);L(8,-10,17,-33);L(-12*sd,0,-30*sd,-12)}
 else if(k=="fist"){dot(g,col,0,-7,19+lw/2,18+lw/2);L(-13*sd,-2,6*sd,1)}
 else if(k=="point"){dot(g,col,0,-5,17+lw/2,16+lw/2);L(5*sd,-12,7*sd,-42);L(-11*sd,-2,4*sd,1)}
 else if(k=="flat"){L(-7,-10,-9,-32);L(1,-12,1,-37);L(8,-10,11,-32);L(-11*sd,2,-22*sd,-9)}
 else if(k=="half"){L(-4*sd,-10,-1*sd,-34,-17*sd,-30);L(5*sd,-10,9*sd,-34,-15*sd,-33);L(-6*sd,2,-15*sd,14)}
 else if(k=="limp"){L(-7,2,-10,22);L(1,2,1,27);L(8,2,11,22);L(-11*sd,-3,-22*sd,8)}
 else{dot(g,col,0,-6,17+lw/2,16+lw/2);L(-6*sd,-14,-13*sd,-31);L(5*sd,-14,-5*sd,-30)}/* snap */
}
function hand(g,k,sd){
 glove(g,k,sd,7,"#6d4f96");glove(g,k,sd);
 g.save();g.globalAlpha=.9;if(k=="fist"||k=="point"||k=="snap")line(g,"#c3b3e2",2.600,g=>{for(const x of[-6,1,8]){g.moveTo(x*sd,-20);g.lineTo(x*sd,-11)}});else if(k!="limp")line(g,"#c3b3e2",2.600,g=>{for(const x of[-5,0,5]){g.moveTo(x,-2);g.lineTo(x*.8,7)}});g.restore();
}
/* where the hands go. [x,y,turn,shape,elbow out]; a = age, B = beat */
const POSE={
 rest:(a,B,sd)=>[sd*(92+(B.i+(sd>0))%2*4),-38-((B.i+(sd>0))%2?B.hit*16:0),sd*.35,"snap",26],
 laugh:(a,B,sd)=>[sd*(126+sin(a*19+sd)*5),-214+sin(a*23+sd*2)*7,sd*(.42+sin(a*20)*.16),"open",26],
 cry:(a,B,sd)=>sd<0?[-32,-262+sin(a*12)*2,.95,"flat",62]:[112+sin(a*7)*5,-72+sin(a*9)*4,.5,"limp",16],
 love:(a,B,sd)=>[sd*21,-62-abs(sin(a*7))*9,sd*.12,"half",74],
 rage:(a,B,sd)=>[sd*(100+sin(a*47)*3),-150+sin(a*17+sd*1.500)*26,sd*-.1,"fist",48],
 sneeze:(a,B,sd)=>a<.42?[sd*(sd>0?26:84),sd>0?-146:-70,sd>0?-.9:-.3,"point",50]:[sd*142,-120,sd*1,"open",10],
 bow:(a,B,sd)=>sd<0?[14,-46,1.200,"flat",70]:[136,-96,1.100,"flat",6],
 bored:(a,B,sd)=>sd<0?[-44,-128,.35,"fist",66]:[88,-26+(sin(a*9)>.6?-7:0),.8,"flat",26],
 showoff:(a,B,sd)=>sd<0?[-86,-14,.4,"fist",78]:[116+B.hit*8,-262-B.hit*16,.5,"point",16],
 panic:(a,B,sd)=>[sd*(57+sin(a*41)*2),-168,sd*-.16,"flat",58],
 cheer:(a,B,sd)=>[sd*(96+sin(a*8)*10),-300+abs(sin(a*8+sd))*16,sd*.2,"open",12],
 listen:(a,B,sd)=>sd<0?[-72,-206,.5,"flat",60]:[90,-30,.3,"snap",30],
 clap:(a,B,sd)=>[sd*(12+(1-B.clap)*46),-92,sd*(-.3+(1-B.clap)*.5),"flat",60],
 caught:(a,B,sd)=>[sd*(124+sin(a*33)*10),-170+sin(a*37+sd)*40,sd*.7+sin(a*30)*.4,"open",10],
 steal:(a,B,sd)=>sd<0?[-60,-60,.5,"fist",40]:[132,-60,1.800,"snap",20]};
const HANDS=new WeakMap();
const BB={i:0,hit:0,clap:0};
function arms(g,a,k,age,B,dt){
 let H=HANDS.get(a);const f=POSE[k]||POSE.rest;if(!H){H={};for(const s of[-1,1])H[s]={p:f(age,B,s),v:[0,0,0]};HANDS.set(a,H)}
 const c=a.ch,A=c.arm||["#2f2a6b","#1f1a4d","#5c57ad"],e=a.e;
 for(const s of[-1,1]){const h=H[s],w=f(age,B,s);for(let i=0;i<3;i++)for(let j=0;j<2;j++){h.v[i]+=((w[i]-h.p[i])*620-h.v[i]*33)*dt/2;h.p[i]+=h.v[i]*dt/2}h.p[3]=w[3];h.p[4]+=(w[4]-h.p[4])*min(1,dt*16);
  const[x,y,r,kind,b]=h.p,sx=s*c.s*.71,sy=-54+e.br,ex=(sx+x)/2+s*b,ey=(sy+y)/2+(y<-120?26:22),q=g=>{g.moveTo(sx,sy);g.quadraticCurveTo(ex,ey,x,y)};
  line(g,s<0?A[1]:A[0],27,q);g.save();g.translate(s>0?6:-6,-4);line(g,s<0?A[0]:A[2],5,q);g.restore();
  const an=Math.atan2(y-ey,x-ex);g.save();g.translate(x-cos(an)*15,y-sin(an)*15);g.rotate(an+PI/2);fill(g,c.cuff||"#fff",g=>rr(g,-18,-2,36,11,5));g.restore();
  g.save();g.translate(x,y);g.rotate(r);hand(g,kind,s);
  if(k=="cry"&&s>0){fill(g,"#d9ecff",g=>{const z=sin(age*9)*6;g.moveTo(-6,14);g.lineTo(-24+z,52);g.lineTo(-4+z,44);g.lineTo(14+z,56);g.lineTo(8,14)});line(g,"#9cc4f0",2.500,g=>{g.moveTo(0,18);g.lineTo(-4+sin(age*9)*6,42)})}g.restore()}
}
/* ---------- expressions. a = seconds since it began ---------- */
const E=(k,f)=>{EMO["cabaret_"+k]=f;MOODS["cabaret_"+k]=(T1,a)=>{if(a.cbK!==k){a.cbK=k;a.cbAt=t}return f(t-a.cbAt)}};
E("laugh",a=>({hap:1,c:1.150,o:1.750,mw:37,ol:0,or:0,bl:1.300,bR:1.300,blush:.6,y:-7,hy:-15-abs(sin(a*15))*9,tilt:sin(a*10)*.1}));
E("cry",a=>({c:-1.300,o:1.400,mw:27,ol:0,or:0,ba:-1.700,bl:1,bR:1,blush:.9,y:7,hy:5+sin(a*17)*2.500,hx:-4,tilt:-.17+sin(a*6)*.05}));
E("love",a=>({hrt:1.050,ol:1.300,or:1.300,lid:0,c:.6,o:.62+.12*sin(a*9),mw:14,bl:1.300,bR:1.300,ba:-.4,blush:1.400,hx:5,hy:-7,tilt:.18+sin(a*7)*.05}));
E("rage",a=>({grin:1,ba:2,bl:-1,bR:-1,lid:.3,ol:1.150,or:1.150,pup:.5,px:0,py:.1,c:-.5,o:1.050+.12*sin(a*37),mw:33,blush:1.700,hx:calm?0:sin(a*46)*3,hy:11,y:5}));
E("sneeze",a=>a<.42?{ol:.2,or:.35,lid:.4,bl:1.500,bR:1.200,ba:-1,o:.7,c:-.2,mw:13,hy:-12-a*20,tilt:-.14-a*.2,py:-.8}:a<.75?{ol:0,or:0,c:-.9,ba:.8,bl:-.6,bR:-.6,o:1.500,mw:26,hy:20,y:12,tilt:.14,blush:1.200}:{ol:.7,or:.5,lid:.3,c:-.3,o:.1,mw:12,sk:.5,bl:.7,bR:.2,tilt:.08,blush:1,hy:4});
E("bow",a=>{const k=cl(a/.3)*cl((1.900-a)/.4)||0;return{hap:1,ol:mix(1,0,k),or:mix(1,0,k),c:.9,mw:24,y:k*34,hy:k*40,tilt:k*.05,bl:.6,bR:.6,blush:.5}});
E("bored",a=>({lid:.52,ol:.9,or:.9,c:-.35,mw:15,sk:.3,bl:-.3,bR:.1,px:sin(a*.9)*.9,py:-.55,tilt:-.2,hy:9,hx:-6}));
E("showoff",a=>({lid:.36,c:1,mw:26,sk:.9,o:.25,bl:-.2,bR:1.500,px:.6,py:0,tilt:.14+sin(a*4)*.05,hy:-6,blush:.2}));
E("panic",a=>({ol:1.350,or:1.350,lid:0,pup:.4,o:1.300,c:-.6,mw:17,ba:-1.400,bl:1.500,bR:1.500,sw:1,blush:.2,hx:calm?0:sin(a*43)*2.500,y:9,hy:3,px:sin(a*9)*.6}));
E("cheer",a=>({hap:1,c:1.100,o:1.200,mw:31,ol:0,or:0,bl:1.200,bR:1.200,blush:.7,y:-4-abs(sin(a*8))*9,tilt:sin(a*4)*.07}));
E("listen",a=>({c:.2,mw:15,px:0,py:-.1,lid:.12,bl:.9,bR:.2,tilt:.12,hy:2+sin(a*3)*1.500}));
E("steal",a=>({lid:.42,c:.95,mw:27,sk:.7,grin:.6,o:.2,bl:-.5,bR:-.3,ba:.5,px:sin(a*7)>0?1:-1,py:.1,tilt:-.1,hy:7}));
/* what flies off. The origin is the middle of the shoulders, the head is at (0,-196) */
const quick=a=>cl(a/.06),HX=(k,f)=>FX["cabaret_"+k]=f;
const shout=(g,s,x,y,z,r,c,k=1,ln=INK)=>word(g,s,x,y,z,c,{r,sx:k,line:ln,w:z*.26});
HX("laugh",(g,c,a)=>{const q=quick(a);g.globalAlpha=1;
 line(g,"#fff2b0",6,g=>{for(const s of[-1,1])for(let j=0;j<3;j++){const b=-.95+j*.36,r=100+sin(a*26+j)*5,X=s*cos(b),Y=sin(b);g.moveTo(X*r,-196+Y*r*1.050);g.lineTo(X*(r+17*q),-196+Y*(r+17*q)*1.050)}});
 for(let j=0;j<4;j++){const f=(a*1.500+j*.27)%1,s=j%2?1:-1;g.globalAlpha=cl(sin(f*PI)*2)*q;shout(g,"HA",s*(84+f*34+j*4),-158-f*104,25+j*4,s*.22,["#ffcb3d","#fff","#ffa53d","#fff"][j],.7+f*.4)}
 g.globalAlpha=1;for(const s of[-1,1]){const f=(a*2.100+(s>0?.5:0))%1;dot(g,"#bfe8ff",s*(54+f*30),-214-sin(f*PI)*20+f*20,5*(1-f*.4),7*(1-f*.4),s*.7)}});
HX("cry",(g,c,a)=>{const q=quick(a);g.globalAlpha=1;
 for(const s of[-1,1]){const w=sin(a*21)*4,p=k=>g=>{g.moveTo(s*24,-206);g.quadraticCurveTo(s*(66+w)*q,-262*mix(.8,1,q)-w,s*(96+w)*q,-128)};line(g,"#3f9cf0",15,p());line(g,"#8bdcff",10,p());line(g,"#f0fcff",3.500,p())}
 for(let j=0;j<10;j++){const f=(a*1.900+j*.137)%1,s=j%2?1:-1;g.globalAlpha=(1-f)*q;dot(g,j%3?"#8bdcff":"#e6faff",s*(88+hash(j)*18+f*30),-132-sin(f*PI)*(24+hash(j+4)*26)+f*46,3+hash(j+9)*4)}
 g.globalAlpha=1;const S="WAAH",z=sin(a*16);for(let j=0;j<4;j++)shout(g,S[j],-46+j*31,-300+sin(a*15+j*1.300)*6,30+j*2,sin(a*12+j)*.12,"#d3f3ff",q,"#0c2463")});
HX("love",(g,c,a)=>{const q=quick(a);
 for(let j=0;j<5;j++){const f=(a*.95+j*.2)%1,s=[-1,1,-1,1,-1][j];g.globalAlpha=cl(sin(f*PI)*2);heart(g,j%2?"#ff86bd":"#fff",s*(84+sin(a*5+j)*10+j*3),-120-f*150,8+j%3*4)}
 g.globalAlpha=1;const b=1+abs(sin(a*7))*.26,y=-96;heart(g,"#fff",0,y,35*b*q);heart(g,"#e3123f",0,y,29*b*q);fill(g,"#ff6b9a",g=>g.ellipse(-12*b,y-9*b,6*b*q,4*b*q,-.6,0,T));
 g.globalAlpha=.8*(1-(a*1.900)%1);line(g,"#ff86bd",5,g=>{const s=(34+(a*1.900)%1*34)*q;g.moveTo(0,y+s*.9);g.bezierCurveTo(-s*1.500,y-s*.1,-s*.7,y-s*1.100,0,y-s*.3);g.bezierCurveTo(s*.7,y-s*1.100,s*1.500,y-s*.1,0,y+s*.9)});
 g.globalAlpha=1;shout(g,"OOH",98,-246+sin(a*7)*5,31,.16,"#ffe3f0",q,"#65103f")});
HX("rage",(g,c,a)=>{const q=quick(a),top=-(c.top||c.hh*.56+8);g.globalAlpha=1;
 for(const s of[-1,1])for(let j=0;j<4;j++){const f=(a*2.300+j*.25)%1;g.globalAlpha=(1-f)*.95;dot(g,j%2?"#fff":"#ffd9cf",s*(66+f*62),-196-f*24+sin(j*4)*7,(7+f*15)*q)}
 g.globalAlpha=1;const Y=-190+top;/* hair on fire */
 for(const[C,k]of[["#d3203a",1],["#ff7a2e",.72],["#ffd54d",.42]])fill(g,C,g=>{g.moveTo(-34*k,Y+10);for(let j=0;j<5;j++){const x=(-34+j*17)*k,h=(24+[6,20,34,20,6][j]+sin(a*31+j*2.300)*8)*k*q;g.quadraticCurveTo(x+1*k,Y-h*.5,x+8.500*k,Y-h);g.quadraticCurveTo(x+16*k,Y-h*.45,x+17*k,Y+6)}g.quadraticCurveTo(0,Y+22*k,-34*k,Y+10)});
 line(g,"#d3203a",7,g=>{for(const[p,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.moveTo(74+p*6,-256+z*17);g.quadraticCurveTo(74+p*6,-256+z*6,74+p*17,-256+z*6)}});
 const S="GRRR";for(let j=0;j<4;j++)shout(g,S[j],-124+j*22,-268+(calm?0:sin(a*44+j*2)*3)-j*2,29,-.18,"#ff5533",q,"#480819")});
HX("sneeze",(g,c,a)=>{g.globalAlpha=1;if(a<.42){for(let j=0;j<3;j++)shout(g,"AH",[-94,92,-88][j],[-210,-236,-262][j],18+j*7,[-.2,.2,-.1][j],"#fff",cl((a-j*.13)/.06));return}
 const b=a-.42,q=cl(b/.1);if(b<.7){g.globalAlpha=cl((.7-b)*4);for(let j=0;j<20;j++){const z=PI*(.1+hash(j)*.8),r=(40+hash(j+7)*110)*q;dot(g,j%3?"#e6faff":"#8bdcff",cos(z)*r,-150+sin(z)*r*.7+b*30,3+hash(j+3)*6)}for(const s of[-1,0,1])dot(g,"#ffffffcc",s*54*q,-120+q*20,30*q,20*q);shout(g,"CHOO",0,-292,52,-.08,"#d9ff8f",mix(.4,1,q)*(1+.1*sin(b*40)*(1-q)))}});
HX("bored",(g,c,a)=>{for(let j=0;j<3;j++){const f=(a*.4+j*.33)%1;g.globalAlpha=sin(f*PI)*.9;dot(g,"#fff",60+j*13,-262,4.500)}});
HX("showoff",(g,c,a)=>{g.globalAlpha=1;const f=(a*1.300)%1;for(const[x,y,p]of[[70,-300,0],[-78,-236,.4],[92,-196,.7]]){const q=sin(((a*1.100+p)%1)*PI);spark(g,"#fff",x,y,15*q);spark(g,GOLD,x+13,y+13,7*q)}if(c.flair)c.flair(g,a)});
HX("panic",(g,c,a)=>{g.globalAlpha=1;for(let j=0;j<6;j++){const f=(a*1.700+j*.17)%1,s=j%2?1:-1;g.globalAlpha=1-f;fill(g,"#8bdcff",g=>{const x=s*(62+f*44),y=-232-sin(f*PI)*34+f*20+j*4;g.moveTo(x,y-9);g.quadraticCurveTo(x+7,y+2,x,y+7);g.quadraticCurveTo(x-7,y+2,x,y-9)})}});
HX("cheer",(g,c,a)=>{g.globalAlpha=1;for(let j=0;j<4;j++){const f=(a*.9+j*.25)%1;spark(g,j%2?"#fff":GOLD,[-108,112,-76,84][j],-250-f*60+j*8,14*sin(f*PI))}});
HX("steal",(g,c,a)=>{g.globalAlpha=1;shout(g,"HEH",92,-250,24,.15,"#fff",cl(a/.1))});
/* ---------- the five stars ---------- */
const singer=o=>{o.stage=1;o.mouth=croon(o);o.eyes=ogle(o);return o};
const note=(g,c,x,y,s)=>{fill(g,c,g=>g.ellipse(x,y,6*s,4.600*s,-.4,0,T));line(g,c,2.600*s,g=>{g.moveTo(x+5*s,y-1*s);g.lineTo(x+5*s,y-22*s)});fill(g,c,g=>{g.moveTo(x+4*s,y-23*s);g.quadraticCurveTo(x+15*s,y-17*s,x+11*s,y-7*s);g.quadraticCurveTo(x+10*s,y-14*s,x+4*s,y-15*s)})};
function rose(g,x,y,s){fill(g,"#2f9c62",g=>g.ellipse(x-14*s,y+11*s,12*s,6*s,.6,0,T));fill(g,"#5fd08a",g=>g.ellipse(x+14*s,y+11*s,12*s,6*s,-.6,0,T));fill(g,"#a3122f",g=>scallop(g,x,y,14*s,7));fill(g,"#e8243f",g=>scallop(g,x+2*s,y-2*s,11.500*s,6));fill(g,"#ff6a72",g=>scallop(g,x+3*s,y-3*s,6.500*s,5));line(g,"#a3122f",2*s,g=>{g.arc(x+3*s,y-3*s,4*s,.4,4.600)})}
const tips=(g,c,x,y,s,t)=>{for(let i=0;i<6;i++)line(g,i%2?c[0]:c[1],4,g=>{const X=x+(i-2.500)*6.400*s;g.moveTo(X,y);g.lineTo(X+sin(t*5+i)*1.500,y+14)})};

const C_CAST={};
C_CAST.swing=singer({n:"Buddy Brass",skin:"#f5935c",sh:"#bd5148",li:"#ffc890",tw:55,jw:58,hh:114,brow:"#331040",bw:10,my:36,nose:"small",pitch:140,s:104,top:104,gold:1,arm:["#ffb52e","#c9701f","#ffe39a"],cuff:"#fff",
 per:"The loudest man in brass. Hums while other people talk.",
 wear(g,e,t){coat(g,"#ffb52e","#c9701f","#ffe39a",104);fill(g,"#e8327c",g=>{g.moveTo(-26,-108);g.lineTo(26,-108);g.lineTo(0,2)});
  /* piano-key lapels */
  for(const s of[-1,1]){const p=g=>{g.moveTo(22*s,-110);g.lineTo(68*s,-88);g.lineTo(50*s,-56);g.lineTo(0,16);g.lineTo(-1*s,-4)};fill(g,s<0?"#d9cdea":"#fff",p);g.save();g.beginPath();p(g);g.clip();line(g,"#1a1550",3,g=>{for(let i=0;i<9;i++){g.moveTo(80*s,-100+i*14);g.lineTo(0,-86+i*14)}});line(g,"#1a1550",8,g=>{for(const i of[0,1,3,4,5,7]){g.moveTo(80*s,-93+i*14);g.lineTo((40-i*3)*s,-85+i*14)}});g.restore()}
  g.save();g.translate(0,-97);const w=calm?1:.55+.45*abs(cos(t*3));g.scale(1.400*w,1.350);g.translate(0,97);bow(g,"#2a2f94","#ffcb3d");g.restore()},
 back(g){fill(g,"#331040",g=>g.ellipse(0,-22,60,44,0,0,T))},
 front(g,e){for(const s of[-1,1])fill(g,"#331040",g=>{g.moveTo(57*s,-42);g.lineTo(43*s,-40);g.quadraticCurveTo(46*s,-16,48*s,10);g.lineTo(56*s,2)});
  const m=e.o*5;for(const s of[-1,1])line(g,"#331040",5,g=>{g.moveTo(3*s,24-m);g.quadraticCurveTo(16*s,19-m,30*s,26-m*1.500-e.c*3)})},
 chin(g,d){fill(g,"#331040",g=>g.ellipse(0,60+d,6,8,0,0,T))},
 hat(g,e){g.save();g.rotate(.13);g.translate(0,-2);
  fill(g,"#141a5a",g=>g.ellipse(0,-50,78,13,0,0,T));fill(g,"#2a2f94",g=>g.ellipse(6,-53,68,9,0,0,T));
  fill(g,"#2a2f94",g=>{g.moveTo(-46,-54);g.lineTo(-41,-96);g.quadraticCurveTo(0,-108,41,-96);g.lineTo(46,-54);g.quadraticCurveTo(0,-44,-46,-54)});fill(g,"#141a5a",g=>{g.moveTo(-46,-54);g.lineTo(-41,-96);g.quadraticCurveTo(-30,-100,-18,-101);g.lineTo(-22,-49)});
  fill(g,"#e8327c",g=>{g.moveTo(-46,-54);g.lineTo(-44,-70);g.quadraticCurveTo(0,-60,44,-70);g.lineTo(46,-54);g.quadraticCurveTo(0,-44,-46,-54)});line(g,"#5a62d8",5,g=>{g.moveTo(35,-92);g.lineTo(39,-74)});
  fill(g,"#ffcb3d",g=>{g.moveTo(34,-58);g.bezierCurveTo(40,-100,66,-122,84,-124);g.bezierCurveTo(84,-100,64,-72,44,-54)});line(g,"#c9701f",3,g=>{g.moveTo(40,-58);g.quadraticCurveTo(54,-92,78,-116)});g.restore()},
 over(g,e){const p=cl((e.o-.7)/.8);if(p>.05&&e.hap)for(const s of[-1,1]){dot(g,s<0?"#d9704f":"#ffab75",(44+p*6)*s,20,(9+p*7),(8+p*6));dot(g,"#ff6a5a",(47+p*6)*s,21,6*p,5*p)}},
 flair(g,a){g.save();g.translate(4,-154);g.rotate(.32+sin(a*9)*.05);line(g,"#c9701f",8,g=>{g.moveTo(0,0);g.lineTo(70,0);rr(g,16,-4,42,24,11)});line(g,"#ffcb3d",5,g=>{g.moveTo(0,-1);g.lineTo(70,-1);rr(g,17,-5,40,23,10)});fill(g,"#ffcb3d",g=>{g.moveTo(60,-6);g.quadraticCurveTo(88,-8,104,-34);g.lineTo(104,34);g.quadraticCurveTo(88,8,60,6)});fill(g,"#c9701f",g=>g.ellipse(104,0,8,34,0,0,T));for(const x of[26,36,46])line(g,"#fff2b0",5,g=>{g.moveTo(x,-10);g.lineTo(x,-18-(sin(a*22+x)>0?5:0))});g.restore();for(let j=0;j<3;j++){const f=(a*1.100+j*.33)%1;g.globalAlpha=sin(f*PI);note(g,j%2?"#fff":"#ff6ab8",118+f*44,-120-f*70+j*12,1.300)}g.globalAlpha=1}});

C_CAST.tango=singer({n:"Carmina Noche",skin:"#d07a52",sh:"#8a3a4a",li:"#ffb887",tw:49,jw:33,hh:130,brow:"#1d0a24",bw:6,my:38,nose:"small",lash:1,lip:"#ff2743",pitch:240,s:80,top:112,arm:["#2c1038","#1a0724","#7a3a7c"],cuff:GOLD,
 per:"She has left eleven people at eleven stations.",
 wear(g,e,t){fill(g,"#d07a52",g=>torso(g,80));g.save();g.beginPath();torso(g,80);g.clip();fill(g,"#8a3a4a",g=>{g.moveTo(-90,-110);g.lineTo(-30,-110);g.quadraticCurveTo(-44,-70,-30,-40);g.lineTo(-90,-40)});
  fill(g,"#c4163c",g=>{g.moveTo(-90,-44);g.quadraticCurveTo(-40,-66,0,-40);g.quadraticCurveTo(40,-66,90,-44);g.lineTo(90,60);g.lineTo(-90,60)});fill(g,"#7f0d33",g=>{g.moveTo(-90,-44);g.quadraticCurveTo(-60,-58,-34,-54);g.quadraticCurveTo(-46,0,-30,60);g.lineTo(-90,60)});g.restore();
  for(const[y,r,c1,c2]of[[-46,17,"#1a0724","#2c1038"],[-54,14,"#a80f36","#ff3a55"]])for(let i=0;i<9;i++){const f=i/8*2-1,x=f*76,Y=y+(1-f*f)*13+sin(t*3+i)*.8;dot(g,i<4?c1:c2,x,Y,r,r*.92);if(r<15)line(g,i<4?"#7f0d33":"#ffa0a0",2.500,g=>g.arc(x,Y,r*.55,.2,2.600))}
  line(g,"#2c1038",8,g=>{g.moveTo(-18,-104);g.quadraticCurveTo(0,-94,18,-104)});dot(g,GOLD,0,-90,6,8);dot(g,"#ff3a55",0,-90,3,4.500)},
 back(g,e,t){/* lace veil and comb */
  fill(g,"#3a1040",g=>{g.moveTo(-50,-104);g.bezierCurveTo(-96,-60,-86,40,-98,92+sin(t*2)*3);for(let i=0;i<7;i++)g.quadraticCurveTo(-91+i*28,112+sin(t*2+i)*3,-70+i*28,94);g.bezierCurveTo(86,40,96,-60,50,-104)});
  g.save();g.globalAlpha=.5;for(let i=0;i<5;i++)for(const s of[-1,1]){dot(g,"#a05a9c",s*(74+i*2.500),-34+i*26,3.400);line(g,"#a05a9c",1.800,g=>g.arc(s*(74+i*2.500),-34+i*26,7.500,0,T))}g.restore();
  fill(g,"#e09a2a",g=>{g.moveTo(-26,-60);g.lineTo(-46,-112);for(let i=0;i<5;i++)g.arc(-37+i*18.500,-114,9.250,PI,0);g.lineTo(26,-60)});fill(g,GOLD,g=>{g.moveTo(0,-60);g.lineTo(-4,-116);for(let i=2;i<5;i++)g.arc(-37+i*18.500,-114,9.250,PI,0);g.lineTo(26,-60)});for(let i=0;i<5;i++)dot(g,"#a3122f",-37+i*18.500,-113,4);
  dot(g,"#1d0a24",0,-16,59,62)},
 front(g,e,t){fill(g,"#1d0a24",g=>{g.moveTo(-53,6);g.bezierCurveTo(-60,-60,-30,-82,2,-80);g.bezierCurveTo(36,-82,60,-58,53,6);g.bezierCurveTo(50,-30,32,-50,2,-62);g.bezierCurveTo(-30,-50,-50,-30,-53,6)});line(g,"#7a4a96",4.500,g=>{g.moveTo(16,-72);g.quadraticCurveTo(42,-60,49,-30)});
  line(g,"#1d0a24",6,g=>{g.moveTo(-34,-44);g.bezierCurveTo(-26,-26,-46,-22,-44,-34)});rose(g,38,-60,1.350);dot(g,"#5a1a34",24,26,2.800);
  for(const s of[-1,1]){g.save();g.translate(50*s,14);g.rotate(sin(t*3+s)*.2-e.tilt);line(g,s<0?"#e09a2a":GOLD,4.500,g=>g.arc(0,14,13,0,T));g.restore()}},
 flair(g,a){g.save();g.translate(112,-150);const o=cl(a/.18)*(1.050+.08*sin(a*15));for(let i=0;i<8;i++){g.save();g.rotate(-1.900+i*.34*o);fill(g,i%2?"#c4163c":"#ff3a55",g=>{g.moveTo(0,0);g.lineTo(-13,-70);g.quadraticCurveTo(0,-80,13,-70)});line(g,GOLD,2.500,g=>{g.moveTo(0,0);g.lineTo(0,-72)});g.restore()}dot(g,GOLD,0,0,6);g.restore()}});

C_CAST.disco=singer({n:"Glitter Gus",skin:"#74d6e8",sh:"#3f86bf",li:"#cdf9ff",tw:50,jw:48,hh:128,brow:"#b8307c",bw:10,my:45,nose:"small",pitch:180,s:98,top:138,arm:["#fff4fb","#c39fdd","#ff9a4d"],cuff:GOLD,
 per:"Has not sat down since 1977.",
 wear(g,e,t){coat(g,"#fff4fb","#c39fdd","#fff",98);g.save();g.beginPath();torso(g,98);g.clip();for(const[c,o]of[["#ff4f9a",0],["#ff9a4d",9],["#ffd23d",18]])for(const s of[-1,1])line(g,c,8,g=>{g.moveTo(s*(58+o),-96+o*.6);g.quadraticCurveTo(s*(50+o),-30,s*(40+o),50)});g.restore();
  fill(g,"#74d6e8",g=>{g.moveTo(-28,-108);g.lineTo(28,-108);g.lineTo(0,18)});fill(g,"#3f86bf",g=>{g.moveTo(-28,-108);g.lineTo(-6,-108);g.quadraticCurveTo(-12,-50,0,18)});for(const[x,y]of[[-6,-46],[6,-52],[1,-36],[-2,-60],[10,-64]])line(g,"#e0559f",3,g=>g.arc(x,y,4,0,4.500));
  line(g,GOLD,3.500,g=>{g.moveTo(-22,-104);g.quadraticCurveTo(-8,-50,0,-36);g.quadraticCurveTo(8,-50,22,-104)});dot(g,"#d1801f",0,-24,14);dot(g,"#ffd23d",1.500,-25,12);fill(g,"#fff",g=>star5(g,1.500,-25,8));
  for(const s of[-1,1]){fill(g,s<0?"#d43a86":"#ff5fae",g=>{g.moveTo(12*s,-112);g.lineTo(44*s,-114);g.lineTo(104*s,-84);g.lineTo(56*s,-58);g.lineTo(24*s,-80)});line(g,s<0?"#ff8fc4":"#ffd0e8",3,g=>{g.moveTo(44*s,-110);g.lineTo(96*s,-84);g.lineTo(56*s,-63)})}},
 back(g,e,t){fill(g,"#b8307c",g=>scallop(g,-2,-34,92,13));fill(g,"#ff66b3",g=>scallop(g,7,-39,83,12));fill(g,"#ff9ace",g=>g.ellipse(48,-88,20,13,.7,0,T))},
 front(g,e,t){for(const s of[-1,1])fill(g,s<0?"#b8307c":"#ff66b3",g=>{g.moveTo(54*s,-40);g.lineTo(42*s,-36);g.quadraticCurveTo(45*s,-6,34*s,26);g.quadraticCurveTo(50*s,30,54*s,6)});
  fill(g,"#ff66b3",g=>{g.moveTo(-56,-30);g.bezierCurveTo(-58,-84,58,-84,56,-30);g.arc(43,-41,13,.5,PI-.2);g.arc(19,-47,13,.3,PI-.2);g.arc(-6,-48,13,.3,PI-.2);g.arc(-30,-45,13,.3,PI-.2);g.lineTo(-56,-30)});
  const m=e.o*6;for(const s of[-1,1]){fill(g,s<0?"#d43a86":"#ff8cc8",g=>{g.moveTo(0,20-m);g.bezierCurveTo(14*s,10-m,32*s,18-m,42*s,8-m-e.c*5);g.bezierCurveTo(46*s,30-m,22*s,40-m,0,31-m)})}
  for(const s of[-1,1]){line(g,"#8a3f10",9,g=>star5(g,23*s,-13,32,0,5,.62));line(g,"#ffd23d",5.500,g=>star5(g,23*s,-13,32,0,5,.62))}},
 over(g,e,t){for(let i=0;i<9;i++){const q=sin(t*2.600+i*2.100);if(q>.1){const a=-2.900+i*.32,r=66+hash(i+3)*24;spark(g,"#fff",cos(a)*r+4,-38+sin(a)*r,11*q)}}},
 flair(g,a){const x=122,y=-326,q=cl(a/.15);dot(g,"#6d7bd0",x,y,24*q);g.save();g.beginPath();g.arc(x,y,23*q,0,T);g.clip();for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const k=hash(i*7+j*13+floor(a*9));box(g,["#dff6ff","#a8c4ff","#ff9ace","#8fa0ea"][floor(k*4)],x+i*8+((a*22)%8)-4,y+j*8-3.500,7,7)}g.restore();for(let i=0;i<6;i++){const b=a*1.300+i*T/6;spark(g,"#fff",x+cos(b)*42,y+sin(b)*42,9)}}});

C_CAST.city=singer({n:"Neon Yuki",skin:"#ffd5e0",sh:"#c58ac9",li:"#fff",tw:48,jw:35,hh:122,brow:"#1d1456",bw:6,my:38,nose:"small",lash:1,lip:"#ff3d8f",pitch:300,s:92,top:104,ears:false,arm:["#e4ff57","#86b93a","#fbffd0"],cuff:"#ff4fa8",
 per:"Only comes out when the streetlights do.",
 wear(g,e,t){coat(g,"#e4ff57","#86b93a","#fbffd0",92);g.save();g.beginPath();torso(g,92);g.clip();for(const[y,c]of[[-34,"#ff4fa8"],[-22,"#24d3ea"]])line(g,c,8,g=>{g.moveTo(-100,y+8);g.quadraticCurveTo(0,y-14,100,y+8)});g.restore();
  fill(g,"#1a1150",g=>{g.moveTo(-28,-108);g.lineTo(28,-108);g.lineTo(18,60);g.lineTo(-18,60)});fill(g,"#ff4fa8",g=>{g.moveTo(6,-66);g.lineTo(-12,-36);g.lineTo(0,-36);g.lineTo(-7,-10);g.lineTo(14,-44);g.lineTo(2,-44)});
  for(const s of[-1,1]){fill(g,s<0?"#2a1c78":"#3b2aa0",g=>{g.moveTo(16*s,-88);g.quadraticCurveTo(20*s,-122,48*s,-122);g.lineTo(58*s,-94);g.quadraticCurveTo(36*s,-90,26*s,-66)});line(g,"#24d3ea",3.500,g=>{g.moveTo(20*s,-92);g.quadraticCurveTo(24*s,-117,46*s,-117)})}},
 back(g){fill(g,"#140c42",g=>{g.moveTo(-74,48);g.bezierCurveTo(-88,-64,-56,-104,2,-104);g.bezierCurveTo(60,-104,88,-60,72,58);g.lineTo(30,50);g.lineTo(-34,44)});fill(g,"#24d3ea",g=>{g.moveTo(-74,34);g.lineTo(-74,48);g.lineTo(-34,45);g.lineTo(30,50);g.lineTo(72,58);g.lineTo(73,42);g.lineTo(30,34);g.lineTo(-34,30)})},
 front(g,e,t){fill(g,"#1d1456",g=>{g.moveTo(-54,46);g.bezierCurveTo(-68,-60,-44,-92,4,-92);g.bezierCurveTo(48,-92,68,-60,56,52);g.lineTo(38,48);g.bezierCurveTo(50,0,48,-26,42,-44);g.lineTo(-46,-28);g.bezierCurveTo(-44,-4,-48,16,-36,43)});
  fill(g,"#3a2a96",g=>{g.moveTo(8,-88);g.bezierCurveTo(40,-86,58,-60,54,-8);g.bezierCurveTo(50,-46,36,-66,8,-88)});fill(g,"#24d3ea",g=>{g.moveTo(-54,46);g.lineTo(-55,33);g.lineTo(-40,30);g.lineTo(-36,43)});fill(g,"#24d3ea",g=>{g.moveTo(56,52);g.lineTo(58,38);g.lineTo(42,35);g.lineTo(38,48)});fill(g,"#ff4fa8",g=>{g.moveTo(-26,-84);g.quadraticCurveTo(-38,-60,-36,-30);g.lineTo(-24,-32);g.quadraticCurveTo(-24,-60,-10,-90)});
  fill(g,"#ff4fa8",g=>star5(g,-33,20,6.500,.2));dot(g,"#24d3ea",-23,27,2.600)},
 hat(g,e,t){const b=BB.hit;line(g,"#7a1a6c",15,g=>{g.moveTo(-66,-8);g.bezierCurveTo(-72,-132,72,-132,68,-8)});line(g,"#ff4fa8",9,g=>{g.moveTo(-64,-10);g.bezierCurveTo(-70,-128,72,-128,66,-10)});
  for(const s of[-1,1]){fill(g,"#120a3c",g=>rr(g,66*s-15,-32,30,56,13));fill(g,s<0?"#1a9fc4":"#24d3ea",g=>rr(g,68*s-11,-27,22,46,10));dot(g,"#fff",68*s,-4,6+b*4);dot(g,"#ff4fa8",68*s,-4,3.500+b*2)}},
 flair(g,a){for(const s of[-1,1])for(let j=0;j<5;j++){const h=14+abs(sin(a*9+j*1.700+s))*66,x=s*(98+j*15);fill(g,["#ff4fa8","#24d3ea","#e4ff57"][j%3],g=>rr(g,x-5,-150-h,10,h,4))}}});

C_CAST.finale=singer({n:"The Impresario",skin:"#6f95f0",sh:"#3d4fb4",li:"#b9d6ff",tw:55,jw:50,hh:140,brow:"#fff",bw:13,my:51,nose:"long",pitch:88,s:112,top:112,arm:["#d3214a","#86103c","#ff7d8c"],cuff:GOLD,
 per:"He owns the theatre, the train, and possibly the night.",
 wear(g,e,t){coat(g,"#d3214a","#86103c","#ff7d8c",112);g.save();g.beginPath();torso(g,112);g.clip();line(g,"#5a2aa8",26,g=>{g.moveTo(70,-110);g.lineTo(-60,60)});line(g,"#8a5ae0",9,g=>{g.moveTo(78,-108);g.lineTo(-52,60)});g.restore();
  for(const y of[-58,-32,-6]){for(const s of[-1,1])line(g,s<0?"#c9861f":GOLD,5,g=>{g.moveTo(0,y);g.lineTo(40*s,y-5);g.bezierCurveTo(58*s,y-8,54*s,y+10,42*s,y+3)});dot(g,"#fff2b0",0,y,6)}
  dot(g,"#c9861f",46,-34,9);fill(g,"#fff",g=>star5(g,46,-34,7));
  for(const s of[-1,1]){tips(g,s<0?["#a5641a","#c9861f"]:[GOLD,"#e09a2a"],86*s,-72,1.250,t);fill(g,s<0?"#c9861f":GOLD,g=>g.ellipse(86*s,-78,28,13,s*.35,0,T));line(g,"#fff2b0",2.500,g=>g.ellipse(86*s,-79,20,7,s*.35,PI,T))}
  for(let i=0;i<9;i++){const f=i/8*2-1,x=f*58,Y=-104+(1-f*f)*18;dot(g,i<4?"#c4b4e0":"#fff",x,Y,12,17,f*.8)}for(let i=0;i<8;i++){const f=(i+.5)/8*2-1;line(g,"#a894cc",2.500,g=>{g.moveTo(f*40,-104+(1-f*f)*8);g.lineTo(f*58,-98+(1-f*f)*26)})}},
 back(g,e,t){const q=sin(t*2)*2;for(const s of[-1,1]){fill(g,s<0?"#c4b4e0":"#fff",g=>{g.moveTo(10*s,-84);g.bezierCurveTo(56*s,-128,120*s,-116+q,122*s,-62+q);g.bezierCurveTo(120*s,-34+q,86*s,-36+q,88*s,-60+q);g.bezierCurveTo(74*s,-20,66*s,14,50*s,34);g.lineTo(20*s,-20)});line(g,s<0?"#9a86c4":"#d9cdea",4,g=>{g.moveTo(34*s,-92);g.bezierCurveTo(70*s,-108,102*s,-100+q,106*s,-64+q);g.moveTo(50*s,-68);g.bezierCurveTo(70*s,-74,72*s,-40,60*s,-6)})}},
 front(g,e,t){fill(g,"#fff",g=>{g.moveTo(-56,-24);g.bezierCurveTo(-64,-96,-20,-104,0,-96);g.bezierCurveTo(20,-104,64,-96,56,-24);g.bezierCurveTo(50,-58,30,-66,0,-46);g.bezierCurveTo(-30,-66,-50,-58,-56,-24)});fill(g,"#c4b4e0",g=>{g.moveTo(-56,-24);g.bezierCurveTo(-64,-96,-26,-102,-14,-98);g.quadraticCurveTo(-34,-78,-30,-61);g.bezierCurveTo(-44,-58,-52,-44,-56,-24)});
  /* the gold half mask, with a hole for the eye */
  g.beginPath();g.moveTo(3,-44);g.quadraticCurveTo(30,-54,64,-58);g.quadraticCurveTo(58,-30,60,-4);g.quadraticCurveTo(48,20,24,14);g.quadraticCurveTo(8,10,3,-6);g.closePath();g.ellipse(21,-14,17,17*max(.35,min(1.100,e.or)),0,0,T);g.fillStyle=GOLD;g.fill("evenodd");
  line(g,"#c9861f",3.500,g=>{g.ellipse(21,-14,18,18*max(.35,min(1.100,e.or)),0,0,T)});line(g,"#fff2b0",3,g=>{g.moveTo(12,-42);g.quadraticCurveTo(34,-49,56,-52)});fill(g,"#d3214a",g=>{g.moveTo(21,8);g.lineTo(27,18);g.lineTo(21,31);g.lineTo(15,18)});
  line(g,"#7a3f10",8,g=>{const y=-39-e.bR*7;g.moveTo(9,y+e.ba*7);g.quadraticCurveTo(24,y-7,44,y-e.ba*5)});
  const m=e.o*7,c=e.c*7;for(const s of[-1,1])fill(g,s<0?"#c4b4e0":"#fff",g=>{g.moveTo(0,20-m);g.bezierCurveTo(20*s,10-m,44*s,44-m,64*s,26-m-c);g.bezierCurveTo(74*s,14-m-c,62*s,2-m-c,56*s,12-m-c);g.bezierCurveTo(72*s,-10-m-c,92*s,18-m-c,72*s,38-m-c*.5);g.bezierCurveTo(50*s,56-m,20*s,48-m,0,35-m)})},
 flair(g,a){for(const s of[-1,1])for(let j=0;j<11;j++){const f=(a*1.400+hash(j+s*20))%1,b=-PI/2+(hash(j*3+s)-.5)*1.900;g.globalAlpha=1-f;spark(g,[GOLD,"#fff","#ff7d8c","#8fe6ff"][j%4],s*118+cos(b)*f*90,-290+sin(b)*f*84,8*(1-f*.5))}g.globalAlpha=1}});

/* ---------- stage clothes for the six regulars ---------- */
const plume=(g,x,y,h,a,c)=>{g.save();g.translate(x,y);g.rotate(a);fill(g,c[1],g=>{g.moveTo(0,0);g.bezierCurveTo(-h*.34,-h*.3,-h*.3,-h*.86,h*.06,-h);g.bezierCurveTo(h*.3,-h*.92,h*.3,-h*.3,0,0)});fill(g,c[0],g=>{g.moveTo(0,0);g.bezierCurveTo(-h*.08,-h*.4,-h*.1,-h*.8,h*.06,-h);g.bezierCurveTo(h*.3,-h*.92,h*.3,-h*.3,0,0)});line(g,c[2],2.500,g=>{g.moveTo(0,0);g.quadraticCurveTo(-h*.05,-h*.5,h*.05,-h*.9)});g.restore()};
function jacket(g,s,P,t){
 coat(g,P.c[0],P.c[1],P.c[2],s);g.save();g.beginPath();torso(g,s);g.clip();
 for(let i=0;i<34;i++){const x=(hash(i+3)*2-1)*s,y=-96+hash(i+60)*130,q=.5+.5*sin(t*4+i*1.900);dot(g,q>.75?"#fff":x<-s*.3?P.c[0]:P.c[2],x,y,1.600+q*1.900)}g.restore();
 fill(g,P.shirt||"#fff",g=>{g.moveTo(-26,-108);g.lineTo(26,-108);g.lineTo(0,18)});fill(g,"#d9cdea",g=>{g.moveTo(-26,-108);g.lineTo(-8,-108);g.quadraticCurveTo(-10,-40,0,18)});
 for(let i=0;i<4;i++){dot(g,"#cbbde0",0,-70+i*20,11-i*1.800,8);dot(g,"#fff",1.500,-73+i*20,10-i*1.800,6.500)}
 for(const q of[-1,1])fill(g,q<0?P.lap[1]:P.lap[0],g=>{g.moveTo(20*q,-111);g.bezierCurveTo(60*q,-104,70*q,-72,48*q,-44);g.quadraticCurveTo(24*q,-16,0,20);g.quadraticCurveTo(14*q,-50,20*q,-111)});
 line(g,"#ffffff99",3.500,g=>{g.moveTo(30,-103);g.bezierCurveTo(58,-94,60,-70,42,-46)});
 g.save();g.translate(0,-97);g.scale(1.350,1.300);g.translate(0,97);bow(g,P.tie[0],P.tie[1]);g.restore();
}
const LOOKS=[
 {c:["#e8327c","#97185e","#ff8fbf"],lap:["#2a2f94","#1a1c66"],tie:[GOLD,"#e8327c"],hat(g,e,t){/* a very small hat */g.save();g.translate(20,-84);g.rotate(.3);dot(g,"#97185e",0,0,30,7);fill(g,"#e8327c",g=>{g.moveTo(-18,-1);g.lineTo(-20,-34);g.quadraticCurveTo(0,-40,20,-34);g.lineTo(18,-1);g.quadraticCurveTo(0,5,-18,-1)});fill(g,GOLD,g=>{g.moveTo(-18,-1);g.lineTo(-19,-11);g.quadraticCurveTo(0,-5,19,-11);g.lineTo(18,-1);g.quadraticCurveTo(0,5,-18,-1)});plume(g,16,-8,40,.7,["#8fe6ff","#3f9cf0","#fff"]);g.restore()},top:116},
 {c:["#ffb52e","#c9701f","#fff2b0"],lap:["#d3294c","#8f1a3d"],tie:["#fff","#ffb52e"],boa:["#ff86bd","#dc4591","#ffd0e8"],hat(g,e,t){for(const[x,a,c]of[[-16,-.4,["#ff86bd","#dc4591","#fff"]],[26,.45,["#ff86bd","#dc4591","#fff"]],[5,.02,["#fff","#d9cdea","#ff86bd"]]])plume(g,x,-58,86,a+sin(t*3+x)*.04,c);line(g,GOLD,8,g=>{g.moveTo(-48,-40);g.quadraticCurveTo(2,-74,50,-40)});for(let i=0;i<5;i++)dot(g,["#8fe6ff","#fff"][i%2],-34+i*17.500,[-48,-55,-57.500,-55,-48][i],5)},top:148},
 {c:["#1fa3a8","#0f5a6b","#8ff0e0"],lap:["#fff","#c4b4e0"],tie:["#ff5533","#fff"],eps:1,jaw:["#dd5a35","#b83a2a","#ff8a55"],hat(g,e,t){dot(g,"#4a55a8",0,-103,21);g.save();g.beginPath();g.arc(0,-103,20,0,T);g.clip();for(let i=-3;i<4;i++)for(let j=-3;j<3;j++)box(g,["#dff6ff","#a8c4ff","#ff9ace","#8fa0ea"][floor(hash(i*7+j*13+floor(t*6))*4)],i*7.500-3+(t*14)%7.500-4,-103+j*7.500,6.500,6.500);g.restore();const q=abs(sin(t*3));spark(g,"#fff",11,-113,10*q)},top:128},
 {c:["#7a4ad9","#4a2799","#c9a6ff"],lap:["#ff5fae","#b8307c"],tie:[GOLD,"#ff5fae"],hat(g,e,t){for(const s of[-1,1]){line(g,"#8a3f10",8,g=>star5(g,21*s,-13,30,0,5,.62));line(g,"#ffd23d",4.500,g=>star5(g,21*s,-13,30,0,5,.62))}line(g,"#2c1038",11,g=>{g.moveTo(-54,-26);g.quadraticCurveTo(0,-64,54,-26)});for(let i=0;i<5;i++)dot(g,GOLD,-36+i*18,[-37,-43.500,-45.500,-43.500,-37][i],3);plume(g,40,-34,88,.42+sin(t*3)*.05,["#ff5fae","#b8307c","#ffd0e8"]);dot(g,GOLD,41,-36,8);dot(g,"#ff3a55",41,-36,4)},top:128},
 {c:["#ffcb3d","#c9801f","#fff6c4"],lap:["#24102b","#120616"],tie:["#ff3d8f","#fff"],shirt:"#ff86bd",hat(g,e,t){for(let i=0;i<5;i++){const a=-2.500+i*.42,q=.5+.5*sin(t*4+i*2);spark(g,i%2?"#fff":"#8fe6ff",cos(a)*50+4,-34+sin(a)*52,10*q+2)}line(g,GOLD,6,g=>{g.moveTo(-34,-64);g.bezierCurveTo(-10,-86,22,-88,42,-60)})},top:106},
 {c:["#3a2aa8","#22166e","#8a7bf0"],lap:["#8fe6ff","#3f9cf0"],tie:["#fff",GOLD],stars:1,hat(g,e,t){for(let i=0;i<7;i++){const on=(floor(t*5)+i)%3==0;dot(g,on?"#fff":GOLD,-38+i*12.700,-66+(1-((i-3)/3)**2)*5,on?5:4)}fill(g,"#8fe6ff",g=>star5(g,0,-112,18,sin(t*2)*.2));fill(g,"#fff",g=>star5(g,2,-113,10,sin(t*2)*.2))},top:162,chin(g,d,e){fill(g,"#24102b",g=>{const y=d;g.moveTo(-11,62+y);g.quadraticCurveTo(0,56+y,11,62+y);g.quadraticCurveTo(7,88+y,0,98+y);g.quadraticCurveTo(-7,88+y,-11,62+y)})}}];
const DRESSED=new Map();
function costume(ch){
 if(!ch||ch.stage)return ch;if(DRESSED.has(ch))return DRESSED.get(ch);const P=LOOKS[max(0,CH.indexOf(ch))%6]||LOOKS[0],hat0=ch.hat,front0=ch.front;
 const o=singer({...ch,top:P.top,arm:P.c,cuff:P.lap[0]=="#24102b"?"#ff3d8f":P.lap[0],chin:P.chin,jaw:P.jaw,
  wear(g,e,t){jacket(g,ch.s+2,P,t);
   if(P.stars){g.save();g.beginPath();torso(g,ch.s);g.clip();for(const[x,y,r]of[[-70,-40,8],[-54,-4,6],[64,-52,8],[52,-14,6],[82,-8,7]])fill(g,x<0?"#5a48d0":"#c9f0ff",g=>star5(g,x,y,r,.2));g.restore()}
   if(P.eps)for(const s of[-1,1]){tips(g,s<0?["#a5641a","#c9861f"]:[GOLD,"#e09a2a"],80*s,-70,1.100,t);fill(g,s<0?"#c9861f":GOLD,g=>g.ellipse(80*s,-75,25,11,s*.35,0,T))}
   if(P.boa)for(let i=0;i<13;i++){const f=i/12*2-1,x=f*80,y=-74+(1-f*f)*24+sin(t*3+i)*1.200;fill(g,i<6?P.boa[1]:P.boa[0],g=>scallop(g,x,y,14,7));dot(g,i<6?P.boa[0]:P.boa[2],x+3,y-5,5,3.500)}},
  front(g,e,t){front0(g,e,t)},hat(g,e,t){if(hat0)hat0(g,e,t);P.hat(g,e,t)}});
 DRESSED.set(ch,o);return o;
}
const star=(ch,o)=>actor(costume(ch),{stiff:430,damp:29,rest:"cabaret_listen",...o});
/* ================= the stage ================= */
const sq=x=>x*x,ease=x=>{x=cl(x);return x*x*(3-2*x)},back_=x=>{x=cl(x);return 1+2.200*(x-1)**3+1.200*(x-1)**2};
const DECOR=[
 {a:"#4a1468",b:"#7a1f74",ray:"#a52c74",floor:["#c9601f","#7d2a2a"],rim:"#ffc94d"},
 {a:"#3a0a2c",b:"#7a1230",ray:"#5c0d2c",floor:["#8f1f35","#4a0c26"],rim:"#ff7d6a"},
 {a:"#17104f",b:"#2c2392",ray:"#3a2fb0",floor:["#3b2f9e","#1a1450"],rim:"#8fe6ff"},
 {a:"#0f1446",b:"#46247f",ray:"#23266e",floor:["#2b3f8f","#141a4c"],rim:"#ff6fc0"},
 {a:"#4d0a2a",b:"#a3182f",ray:"#c9243a",floor:["#d38a2a","#7a3420"],rim:"#ffd75e"}];
const BALC=-268;/* where the band's balcony stands */
const setOf=n=>layer(g=>{
 const D=DECOR[n],W=HW+30;fill(g,D.a,g=>g.rect(-W,-H-20,W*2,H+100));
 if(n==0||n==4){for(let j=0;j<18;j++){const a=j/18*T;fill(g,j%2?D.ray:D.b,g=>{g.moveTo(0,-170);g.lineTo(cos(a)*900,-170+sin(a)*900);g.lineTo(cos(a+T/18)*900,-170+sin(a+T/18)*900)})}}
 if(n==0){/* horns the size of houses */for(const s of[-1,1]){fill(g,"#c9701f",g=>{g.moveTo(s*W,-60);g.quadraticCurveTo(s*W*.72,-110,s*W*.5,-222);g.lineTo(s*W*1.050,-236)});fill(g,"#ffb52e",g=>g.ellipse(s*W*.76,-230,W*.29,24,s*.05,0,T));fill(g,"#6b2a12",g=>g.ellipse(s*W*.76,-228,W*.23,16,s*.05,0,T))}}
 if(n==1){dot(g,"#ffb45c",0,-215,min(150,HW*.68));dot(g,"#ffd58a",8,-222,min(136,HW*.61));for(const s of[-1,0,1]){fill(g,"#240618",g=>{const x=s*W*.72;g.rect(x-9,-300,18,320)})}
  for(let j=0;j<2;j++){const x=(j?1:-1)*W*.36;line(g,"#240618",16,g=>{g.moveTo(x-W*.36,-180);g.bezierCurveTo(x-W*.3,-290,x+W*.3,-290,x+W*.36,-180)})}for(let j=0;j<16;j++)rose(g,-W+j*W*2/15,-24-hash(j)*14,.9)}
 if(n==2){for(let y=0;y<9;y++)for(let x=-6;x<7;x++)if((x+y)%2)box(g,D.b,x*W/6,-H+y*44-10,W/6,44);for(let j=0;j<46;j++){const s=hash(j)*3+1.500;dot(g,"#8fa8ff55",(hash(j+9)*2-1)*W,-H*hash(j+50),s*2,s)}}
 if(n==3){fill(g,lg(g,0,-H,0,-40,"#141a5c","#5a2a90","#e8569a"),g=>g.rect(-W,-H-20,W*2,H));for(let k=0;k<2;k++)for(let j=0;j<11;j++){const w=W*2/9,x=-W+j*w*.93-k*14,h=(k?90:150)+hash(j*3+k*7)*130;box(g,k?"#1a1450":"#3a2380",x,-40-h,w*.86,h+50);for(let q=0;q<h/17-1;q++)for(let i=0;i<4;i++)if(hash(j*31+q*7+i+k*90)>.5)box(g,["#ffd97a","#8fe6ff","#ff8fc9"][floor(hash(j+q*3+i)*3)],x+6+i*(w*.86-10)/4,-32-h+q*17,5,8)}
  for(const[x,y,c,s]of[[-W*.8,-190,"#ff5fae","ど"],[W*.76,-210,"#7ff0e0","ん"]]){box(g,"#150c3c",x-15,y-24,30,72);line(g,c,3,g=>g.rect(x-15,y-24,30,72));for(let q=0;q<3;q++)line(g,c,4,g=>{g.moveTo(x-8,y-10+q*20);g.lineTo(x+8,y-10+q*20);g.moveTo(x+(q-1)*4,y-16+q*20);g.lineTo(x+(q-1)*4,y-2+q*20)});void s}}
 if(n==4){for(let j=0;j<7;j++){const y=-34-j*24,w=W*(.98-j*.085);box(g,j%2?"#7d1530":"#941a36",-w,y-24,w*2,24);box(g,"#ffc94d",-w,y-25,w*2,4)}fill(g,"#c9701f",g=>star5(g,0,-216,min(118,HW*.56)));fill(g,"#ffc94d",g=>star5(g,0,-219,min(104,HW*.5)))}
 /* the balcony where the band sits */
 box(g,"#1b0a2c",-W,BALC-3,W*2,30);box(g,D.rim,-W,BALC-6,W*2,5);for(let x=-W+8;x<W;x+=26)fill(g,"#3a1550",g=>rr(g,x,BALC+3,18,17,8));
 /* the floor */
 fill(g,D.floor[1],g=>{g.moveTo(-W,-40);g.lineTo(W,-40);g.lineTo(W,90);g.lineTo(-W,90)});for(let j=-8;j<9;j++)fill(g,j%2?D.floor[0]:D.floor[1],g=>{g.moveTo(j*W/9,-40);g.lineTo((j+1)*W/9,-40);g.lineTo((j+1)*W/5,90);g.lineTo(j*W/5,90)});box(g,"#00000040",-W,-40,W*2,6);
});
const SETS=[0,1,2,3,4].map(setOf);
const drapes=layer(g=>{const W=HW+4,w=min(46,HW*.17);for(const s of[-1,1]){g.save();g.scale(s,1);
  for(let j=0;j<4;j++){const x=W-w+j*w/4;fill(g,j%2?"#b0163f":"#7d0f35",g=>{g.moveTo(x,-H-20);g.lineTo(x+w/4+1,-H-20);g.quadraticCurveTo(x+w/4+6-j*2,-150,x+w/4+1,40);g.lineTo(x-4+j,40);g.quadraticCurveTo(x+8-j*2,-150,x,-H-20)})}
  line(g,GOLD,6,g=>{g.moveTo(W-w-1,-128);g.quadraticCurveTo(W-w/2,-108,W+4,-124)});g.restore()}
 const n=max(5,round(HW/32)),d=HW*2/n;for(let j=0;j<n;j++){const x=-HW+j*d;fill(g,j%2?"#8f1240":"#a8163f",g=>{g.moveTo(x,-H-20);g.lineTo(x+d,-H-20);g.lineTo(x+d,-H+44);g.quadraticCurveTo(x+d/2,-H+82,x,-H+44)});line(g,GOLD,4,g=>{g.moveTo(x,-H+44);g.quadraticCurveTo(x+d/2,-H+82,x+d,-H+44)})}});
/* the house: heads in the dark */
const seats=layer(g=>{});
function audience(g,S,P){
 const n=Math.ceil(HW*2/38),up=S.band>=4||S.phase=="won"&&S.stage!="poster",low_=S.applause<22&&S.phase=="answer";void seats;
 for(let j=0;j<=n;j++){const h=hash(j*7+2),x=-HW+j*38+h*12,on=(j+BB.i)%2,y=-3-(up?10+P*9*(on?1:.3):S.band*2+P*(S.band+1)*(on?1.300:.2))+h*8+(low_?6:0),c=j%2?"#160726":"#1f0b33";
  if(up)for(const s of[-1,1])line(g,c,7,g=>{g.moveTo(x+s*11,y+18);g.quadraticCurveTo(x+s*20,y,x+s*(13+P*3),y-25-h*8)});
  dot(g,c,x,y,12+h*2,14);if(h>.75)fill(g,c,g=>g.rect(x-11,y-25,22,16));else if(h>.5)dot(g,c,x,y-15,6);fill(g,c,g=>g.ellipse(x,y+27,20,17,0,PI,0))}
}
/* the band wakes up: drums, brass, singers. They rise from behind the balcony */
const UP=[0,0,0,0,0];
function players(g,S,dt,P){
 for(let j=1;j<5;j++)UP[j]+=((S.band>=j?1:0)-UP[j])*(1-exp(-dt*7));const c="#160726",r=DECOR[S.act].rim,W=min(HW,250);
 g.save();g.beginPath();g.rect(-HW-5,-H-20,HW*2+10,H+BALC+14);g.clip();
 const man=(x,k,on,f)=>{if(k<.02)return;const y=BALC+60*(1-back_(k))-(on?P*5:0);g.save();g.translate(x,y);dot(g,r,1.500,-37.500,10,11);dot(g,c,0,-37,10,11);fill(g,c,g=>{g.moveTo(-16,4);g.quadraticCurveTo(-17,-25,0,-25);g.quadraticCurveTo(17,-25,16,4)});f&&f(g);g.restore()};
 man(-W*.2,1,BB.i%2,g=>{line(g,r,3,g=>{g.moveTo(15,4);g.lineTo(10,-52)});dot(g,"#6b2a12",16,0,12,14)});
 man(W*.2,1,!(BB.i%2),g=>{box(g,"#0c0418",-22,-10,44,16);for(let j=0;j<6;j++)box(g,"#fff",-20+j*7,-10,5,5)});
 man(-W*.42,UP[1],BB.i%2,g=>{dot(g,"#d9cdea",0,2,17,13);dot(g,"#8a4fd0",0,2,14,10);const s=P*12;line(g,"#ffe3b0",3,g=>{g.moveTo(-13,-14);g.lineTo(-24,-30+s);g.moveTo(13,-14);g.lineTo(24,-18-s)});fill(g,GOLD,g=>g.ellipse(27,-24,12,3,-.2+P*.3,0,T))});
 for(let j=0;j<2;j++)man(W*(.43+j*.17),UP[2],(BB.i+j)%2,g=>{g.save();g.rotate(-.2-P*.25);line(g,GOLD,4,g=>{g.moveTo(-2,-29);g.lineTo(-30,-31)});fill(g,GOLD,g=>{g.moveTo(-28,-33);g.lineTo(-43,-42);g.lineTo(-43,-20);g.lineTo(-28,-29)});g.restore()});
 for(let j=0;j<2;j++)man(-W*(.6+j*.16),UP[3],(BB.i+j)%2,g=>{dot(g,"#ff86bd",0,-32,4,2+P*3);line(g,c,6,g=>{g.moveTo(13,-12);g.lineTo(22,-24-P*22)})});
 g.restore();
}
const TINT={white:"#fff3c8",red:"#ff2a4a",gold:"#ffc52e",black:"#7a5cff",all:"#ff7fe0"};
function beam(g,S,x0,x1,y1,k,al){g.save();g.globalAlpha=al;fill(g,k,g=>{g.moveTo(x0-7,-H-10);g.lineTo(x0+7,-H-10);g.lineTo(x1+72,y1);g.lineTo(x1-72,y1)});g.restore()}
let BMX=0,LK=[0,0],SEEN={hit:0,conf:0,rain:0};
const poseOf=a=>{const k=a.emo?a.emo.k:a.mood;if(k.startsWith("cabaret_")){const n=k.slice(8);return[POSE[n]?n:"rest",a.emo?t-a.emo.at:t-(a.cbAt||0)]}const m={won:"cheer",glad:"cheer",hurt:"cry",caught:"caught",laugh:"laugh",cry:"cry",love:"love",angry:"rage",shock:"panic",smug:"bored"}[k]||"rest";return[m,a.emo?t-a.emo.at:t]};
function singerAt(g,a,x,y,s,dt){a.draw(g,x,y,s);const[k,age]=poseOf(a);g.save();g.translate(x,y);g.scale(s,s);arms(g,a,k,age,BB,dt);g.restore()}
/* a word that slams in. age in seconds */
const slam=(g,s,x,y,z,c,age,life,r=-.06)=>{if(age<0||age>life)return;g.save();g.globalAlpha=cl((life-age)*5);word(g,s,x,y,z,c,{r,sx:calm?1:mix(1.700,1,back_(age/.16)),w:z*.24,line:INK});g.restore()};
function scene(g,dt,S){
 const D=S.act||0,P=calm?0:sq(cl(S.pulse||0)),bi=floor(S.beat||0);BB.i=max(0,bi);BB.hit=P;BB.clap=bi%2?P:0;const bx=min(150,HW*.5),lead=S.lead;
 SETS[D](g);
 /* things on the set that move with the beat */
 if(D==0)for(const s of[-1,1])if(!calm)for(let j=0;j<3;j++){g.globalAlpha=.55*P;line(g,GOLD,4,g=>g.arc(s*HW*.8,-236,40+j*17+(1-P)*22,-PI*.85,-PI*.15))}
 if(D==1&&!calm)for(let j=0;j<9;j++){const f=(t*.09+hash(j))%1,x=(hash(j+30)*2-1)*HW+sin(t*1.200+j)*22;g.save();g.translate(x,-H+f*H);g.rotate(t+j);fill(g,j%2?"#e8243f":"#ff6a72",g=>g.ellipse(0,0,7,4,0,0,T));g.restore()}
 g.globalAlpha=1;
 if(D==2){const y=-H+118,R=30;line(g,"#d9cdea",3,g=>{g.moveTo(-HW*.62,-H);g.lineTo(-HW*.62,y-R)});g.save();g.translate(-HW*.62,y);dot(g,"#5a6fd0",0,0,R);g.beginPath();g.arc(0,0,R,0,T);g.clip();for(let i=-4;i<5;i++)for(let j=-4;j<4;j++){const h=hash(i*7+j*13+bi);box(g,["#dff6ff","#a8c4ff","#ff9ace","#7a86e0"][floor(h*4)],i*8+(calm?0:(t*9)%8)-8,j*8,7,7)}g.restore();
  for(let j=0;j<16;j++){const a=hash(j)*T+(calm?0:t*.12),r=70+hash(j+5)*HW*1.500;g.globalAlpha=.35+.3*((j+bi)%2);dot(g,["#8fe6ff","#ff9ace","#fff"][j%3],-HW*.62+cos(a)*r,y+100+sin(a)*r*.7,8,5)}g.globalAlpha=1;for(let j=-4;j<4;j++)if((j+bi)&1){g.globalAlpha=.35+.35*P;fill(g,["#ff5fae","#8fe6ff"][(j+8)%2],g=>{g.moveTo(j*HW/4,-38);g.lineTo((j+1)*HW/4,-38);g.lineTo((j+1)*HW/2.600,50);g.lineTo(j*HW/2.600,50)})}g.globalAlpha=1}
 if(D==3&&!calm)line(g,"#bfe0ff66",2,g=>{for(let j=0;j<34;j++){const f=(t*(1.100+hash(j)*.6)+hash(j+3))%1,x=(hash(j+60)*2.400-1.200)*HW-f*30,y=-H+f*H;g.moveTo(x,y);g.lineTo(x-5,y+17)}});
 if(D==4)for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,q=(j%2?.48:1)*min(104,HW*.5)*.92,on=(j+bi)%2;dot(g,on?"#fff":"#ff9a3c",cos(a)*q,-219+sin(a)*q,on?5.500:4)}
 players(g,S,dt,P);
 /* light */
 const k=S.light||"white",tx=lead==0?bx:lead==1?-bx:0;BMX+=(tx-BMX)*(1-exp(-dt*7));const sw=calm?0:sin((S.beat||0)*PI/4)*HW*.5,col=TINT[k];
 if(k!="black"){beam(g,S,-HW*.55,k=="all"?-bx:BMX,0,k=="all"?"#ff2a4a":col,.2);beam(g,S,HW*.55,k=="all"?bx:BMX,0,k=="all"?"#ffc52e":col,.2);beam(g,S,-HW*.2,sw,-30,D==2?"#8fe6ff":"#ff5fae",.09);beam(g,S,HW*.2,-sw,-30,GOLD,.07);g.globalAlpha=.34;fill(g,col,g=>g.ellipse(BMX,-8,96,20,0,0,T));g.globalAlpha=1}
 if(k=="red"){g.globalAlpha=.16+.07*P;box(g,"#ff0c38",-HW-10,-H-20,HW*2+20,H+100);g.globalAlpha=1}
 /* the lamp that says how to answer */
 {const age=t-(S.lightAt??-9),q=calm?1:age<.3?mix(1.900,1,back_(age/.3)):1+P*.05,y=-H+112;line(g,"#d9cdea",3,g=>{g.moveTo(-14,-H);g.lineTo(-10,y-22);g.moveTo(14,-H);g.lineTo(10,y-22)});if(S.phase!="title"||S.stage!="solo"||1){g.save();g.translate(0,y);if(k!="black"){g.globalAlpha=.25;dot(g,col,0,0,40+P*6);g.globalAlpha=1}g.scale(1.450*q,1.450*q);if(Cabaret.lightMark)Cabaret.lightMark(g,k);g.restore()}}
 /* the two of them */
 const hk=S.hook?t-S.hook.at:9;let off=0;if(hk<2.600)off=hk<.42?0:hk<1.100?sq((hk-.42)/.68)*HW*1.500:hk<1.900?HW*1.500:G_out(S)?HW*1.500:HW*1.500*(1-ease((hk-1.900)/.6));else if(S.hook&&G_out(S))off=HW*1.500;
 LK[0]+=((lead==0?1:0)-LK[0])*(1-exp(-dt*8));LK[1]+=((lead==1?1:0)-LK[1])*(1-exp(-dt*8));
 const z=min(1.150,(H-112)/300),sz=j=>(.67+LK[j]*.1)*z,Y=j=>6-P*4*(j==lead?1:.5),rx=-bx-(S.rival.in!=null&&t-S.rival.in<.5?(1-back_((t-S.rival.in)/.5))*HW*1.200:0);
 /* speed lines when the singing is good */
 if(S.hit&&S.hit.hit=="perfect"&&S.combo>=4&&!calm){const a=t-S.hit.at;if(a<.18){g.globalAlpha=1-a/.18;for(let j=0;j<14;j++){const b=j/14*T+hash(bi+j);line(g,"#fff",3+hash(j)*3,g=>{const q=110+a*200;g.moveTo(bx+cos(b)*q,-150+sin(b)*q);g.lineTo(bx+cos(b)*(q+46),-150+sin(b)*(q+46))})}g.globalAlpha=1}}
 const both=[()=>singerAt(g,S.rival.actor,rx,Y(1),sz(1),dt),()=>singerAt(g,S.me.actor,bx+off,Y(0),sz(0),dt)];if(lead==1)both.reverse();both[0]();both[1]();
 if(hk<1.300){const x=bx+off+30,from=HW*1.600,X_=hk<.42?mix(from,x,ease(hk/.36)):x,p=g=>{g.moveTo(X_+HW*1.500,-150);g.lineTo(X_+20,-150);g.bezierCurveTo(X_-70,-150,X_-76,-70,X_-20,-74)};line(g,"#3b1a08",17,p);line(g,"#e0a04a",10,p)}
 /* the dark. Only eyes are left */
 if(S.dark>.01){g.globalAlpha=S.dark*.9;box(g,"#07030f",-HW-10,-H-20,HW*2+20,H+100);g.globalAlpha=S.dark;for(const[a,x,j]of[[S.rival.actor,rx,1],[S.me.actor,bx+off,0]])for(const s of[-1,1]){const y=Y(j)-210*sz(j)+(a.e.hy||0)*.7,op=a.blinkT<.16?.1:1;dot(g,"#fff",x+s*15,y,8.500,10*op);dot(g,"#1b0a2c",x+s*15+(a.e.px||0)*3,y,4.500,6*op)}
  if(Cabaret.lightMark){g.save();g.translate(0,-H+112);g.scale(1.450,1.450);Cabaret.lightMark(g,"black");g.restore()}g.globalAlpha=1;
  if(S.captions&&S.sang&&t-S.sang.at<.5&&S.sang.face<4)slam(g,F[S.sang.face].say,-bx,-110,38,F[S.sang.face].c,t-S.sang.at,.5)}
 /* the front of the stage */
 drapes(g);const q=calm?.6:.5+.5*P;for(let j=0,n=round(HW/30);j<=n;j++){const x=-HW+j*HW*2/n;fill(g,"#2a1038",g=>g.ellipse(x,10,13,9,0,PI,0));dot(g,(j+bi)%2?"#fff6c4":GOLD,x,6,6,5);if((j+bi)%2){g.globalAlpha=.25*q;dot(g,"#ffe9a0",x,2,17,15);g.globalAlpha=1}}
 audience(g,S,P);
 /* what flies */
 const h=S.hit;if(h&&h.at!==SEEN.hit){SEEN.hit=h.at;const x=h.by?-bx:bx;if(h.hit=="perfect")burst({x,y:-230,n:7,c:[GOLD,"#fff",F[h.face%4].c],v:210,shape:"star",life:.6,size:7});if(h.hit=="miss"&&S.stage=="solo"&&S.applause<45&&!calm)burst({x:bx,y:-140,n:9,c:["#e8243f","#ff6a4a","#6fb03a"],v:170,life:.7,size:7})}
 if(h){const a=t-h.at,x=h.by?-bx:bx,W_={perfect:["Perfect","#7ff0b8"],good:["Good","#8fdcff"],late:[h.err<0?"Early":"Late","#ffc52e"],miss:["Missed","#ff7a5c"],stray:["Too soon","#d9cdea"]}[h.hit];if(W_)slam(g,W_[0],cl(x,-HW+66,HW-66),-62-a*26,h.hit=="perfect"?27:23,W_[1],a,.55)}
 if(S.confetti&&t-S.confetti<1.600&&!calm&&t-SEEN.rain>.09){SEEN.rain=t;burst({x:0,y:-H+40,w:HW*2,n:7,c:[GOLD,"#ff3d8f","#8fe6ff","#7ff0b8","#fff"],v:60,g:190,life:2.200,size:6,shape:"paper"})}
 bits(g,dt);
 if(S.heckle&&t-S.heckle.at<1.900){const a=t-S.heckle.at,m=back_(a/.18);g.save();g.translate(-4,-46);g.scale(m,m);g.rotate(-.04);const w=S.heckle.text.length*12+34;fill(g,INK,g=>{rr(g,-w/2-4,-26,w+8,44,20)});fill(g,INK,g=>{g.moveTo(-14,14);g.lineTo(2,44);g.lineTo(14,14)});fill(g,"#fff",g=>rr(g,-w/2,-22,w,36,17));fill(g,"#fff",g=>{g.moveTo(-8,12);g.lineTo(2,34);g.lineTo(8,12)});word(g,S.heckle.text,0,4,19,INK,{w:0});g.restore()}
 if(S.shout){const n=S.shout.text.length;slam(g,S.shout.text,0,-H+196,min(46,HW*2/n*1.150),"#fff",t-S.shout.at,1)}
 if(S.cardAt&&t-S.cardAt<2.200&&S.stage=="solo"&&S.phase!="title"){const a=t-S.cardAt,w=ease(a/.25)*cl((2.200-a)*5);g.save();g.translate(0,-78);g.rotate(-.05);box(g,INK,-HW-20,-25*w,HW*2+40,50*w);box(g,DECOR[D].rim,-HW-20,-25*w,HW*2+40,4*w);box(g,DECOR[D].rim,-HW-20,21*w,HW*2+40,4*w);if(w>.6)word(g,Cabaret.ACTS[D].style,0,11,min(32,HW*2/Cabaret.ACTS[D].style.length*1.150),"#fff",{w:0});g.restore()}
 if(S.starAt&&t-S.starAt<1.400){const k_=ease((t-S.starAt)/1.100),x=mix(-bx,bx,k_),y=mix(-150,-292,k_)-sin(k_*PI)*70,r=30+sin(k_*PI)*26,a=calm?0:k_*T*2;fill(g,"#a35a00",g=>star5(g,x,y,r+7,a));fill(g,GOLD,g=>star5(g,x,y,r,a));fill(g,"#fff3b0",g=>star5(g,x-r*.08,y-r*.1,r*.5,a))}
 /* the curtain opens at the start of a show */
 const ca=S.curtainAt?t-S.curtainAt:9;if(ca<1.200&&!calm){const m=(1-ease(ca/1.150))*(HW+8);for(const s of[-1,1])for(let j=0;j<7;j++)fill(g,j%2?"#b0163f":"#7d0f35",g=>{const x=s*(HW+8-m*j/7),X_=s*(HW+8-m*(j+1)/7);g.rect(min(x,X_)-1,-H-20,abs(X_-x)+2,H+100)})}
}
const G_out=S=>{const p=Cabaret.peek&&Cabaret.peek();return!!(p&&p.G&&p.G.out>=0)};
/* the picture on the carriage door: a duet that goes wrong on purpose */
let PS=null;
function poster(g,dt){
 if(!PS)PS={stage:"poster",act:4,phase:"answer",light:"white",lead:1,beat:0,pulse:0,applause:70,combo:0,band:3,dark:0,lightAt:-9,n:-1,rival:{actor:star(C_CAST.swing)},me:{actor:star(C_CAST.tango)}};
 const b=t*1.700,i=floor(b);PS.beat=b;PS.pulse=1-b%1;if(i!==PS.n){PS.n=i;const q=i%8,red=floor(i/8)%2,L=red?"red":"white",f=[0,2,3,1][floor(i/8)%4]^(q%4==1||q%4==2?0:1);if(PS.light!==L){PS.light=L;PS.lightAt=t}PS.lead=q<4?1:0;if(q%4<3){const x=[0,1,2][q%4]+floor(i/8),v=x%4;void f;(q<4?PS.rival:PS.me).actor.emote("cabaret_"+NAMES[q<4?v:red?v^1:v],.5)}}
 PS.rival.actor.mood=PS.lead==1?"cabaret_showoff":"cabaret_listen";PS.me.actor.mood=PS.lead==0?"cabaret_showoff":"cabaret_listen";PS.rival.actor.step(dt);PS.me.actor.step(dt);scene(g,dt,PS);
}
Object.assign(Cabaret,{cast:C_CAST,scene,poster,costume,pad,icon,star,faces:F.map(f=>({n:f.n,c:f.c,d:f.d,ink:f.ink,say:f.say})),art:{mask,token,shape}});
})()}
