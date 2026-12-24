/* The Last Course: every picture in the dining car.
   Supper.cast, scene(g,dt,S), poster(g,dt), and the helpers listed at the bottom of this file.
   Extra fields of S that scene() understands (all optional):
    card:{title,text,at}      a silent-film title card over everything (case titles). Set to null to lift it
    iris:{at,to:0|1,x,y}      iris wipe, .8 s: to 0 closes on x,y, to 1 opens
    wrong:{at}                a false clash: the lettering slips off its nail (about 1.6 s)
    clash.crack               index of the one who cracks (picture splits over that half)
    flash.text                words on the flashback's title card
    wake                      clock time when the Baron sits up. Without it he wakes .7 s into "reveal"
    police                    true: blue lantern light sweeps in from the platform */
(()=>{
/* one new sprung face value, so hands can travel: 0 down, 1 on the chest, 2 over the mouth, 3 on the brow, 4 pointing sideways */
if(!("supper_arm" in BASE)){BASE.supper_arm=0;cur.supper_arm=0;vel.supper_arm=0;want.supper_arm=0}
const INK="#1b1020",BR=["#8f5426","#dca04a","#ffe2a0"],SIL=["#8b9bb5","#dbe4ee","#ffffff"];
const ez=k=>{k=cl(k);return k*k*(3-2*k)},back_=k=>{k=cl(k);const q=k-1;return 1+2.700*q*q*q+1.700*q*q};
const inside=(g,p,f)=>{g.save();g.beginPath();p(g);g.clip();f(g);g.restore()};

/* ---------- bodies ---------- */
const trunk=(g,s)=>{g.moveTo(-s*1.080,340);g.lineTo(-s,40);g.bezierCurveTo(-s,-58,-s*.74,-88,-24,-104);g.lineTo(24,-104);g.bezierCurveTo(s*.74,-88,s,-58,s,40);g.lineTo(s*1.080,340);g.closePath()};
const suit=(g,c,d,l,s,p=trunk)=>{fill(g,c,g=>p(g,s));inside(g,g=>p(g,s),g=>{
 fill(g,d,g=>{g.moveTo(-s*1.300,350);g.lineTo(-s*1.300,-140);g.lineTo(-s*.42,-140);g.bezierCurveTo(-s*.62,-60,-s*.5,0,-s*.56,350)});
 line(g,l,8,g=>{g.moveTo(26,-103);g.bezierCurveTo(s*.74,-87,s,-57,s,42);g.lineTo(s*1.080,340)})})};
/* a sleeve: dark edge, colour, light on top */
const sleeve=(g,c,d,x0,y0,x1,y1,w,b,l)=>{const L=Math.hypot(x1-x0,y1-y0)||1,X=(x0+x1)/2-(y1-y0)/L*b,Y=(y0+y1)/2+(x1-x0)/L*b,p=g=>{g.moveTo(x0,y0);g.quadraticCurveTo(X,Y,x1,y1)};line(g,d,w+7,p);line(g,c,w,p);if(l)line(g,l,w*.16,g=>{g.moveTo(x0+w*.26,y0-w*.1);g.quadraticCurveTo(X+w*.26,Y-w*.1,x1+w*.26,y1-w*.1)})};
/* a hand. k: fist, flat, point, pinch. a: angle, 0 points up */
const hand=(g,c,d,x,y,a=0,k="fist",r=14,f=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(f,1);
 if(k=="flat"){for(const[i,L]of[[-1.500,1.450],[-.5,1.800],[.5,1.700],[1.500,1.300]]){line(g,d,r*.62,g=>{g.moveTo(i*r*.44,0);g.lineTo(i*r*.52,-r*L)});line(g,c,r*.44,g=>{g.moveTo(i*r*.44,0);g.lineTo(i*r*.52,-r*L)})}dot(g,d,0,r*.1,r*1.060,r*1.060);dot(g,c,0,r*.05,r*.94,r*.94);line(g,d,r*.62,g=>{g.moveTo(-r*.7,r*.3);g.lineTo(-r*1.350,-r*.35)});line(g,c,r*.42,g=>{g.moveTo(-r*.6,r*.3);g.lineTo(-r*1.350,-r*.35)})}
 else{if(k=="point"){line(g,d,r*.82,g=>{g.moveTo(-r*.3,-r*.4);g.lineTo(-r*.3,-r*2)});line(g,c,r*.6,g=>{g.moveTo(-r*.3,-r*.4);g.lineTo(-r*.3,-r*2)})}
  fill(g,d,g=>rr(g,-r*1.080,-r*1.030,r*2.160,r*2.100,r*.74));fill(g,c,g=>rr(g,-r*.94,-r*.9,r*1.880,r*1.840,r*.66));
  line(g,d,r*.14,g=>{for(const q of[-.36,.06,.48]){g.moveTo(q*r,-r*.82);g.lineTo(q*r,-r*.16)}});line(g,d,r*.6,g=>{g.moveTo(-r*.75,r*.35);g.lineTo(r*.2,r*.2)});line(g,c,r*.42,g=>{g.moveTo(-r*.75,r*.35);g.lineTo(r*.2,r*.2)})}
 g.restore()};
/* the free arm of a character, drawn in head space so it can reach the face. C: {s,c,d,l,skin,sh,side,cuff,w} */
const armAt=(k,s,side,my)=>{const K=[[side*(s+10),300,0],[side*24,132,-.5*side],[side*9,my+13,-1.320*side],[side*16,-40,-1.150*side],[side*(s+66),74,1.500*side]],i=min(3,floor(k)),f=ez(k-i),q=n=>mix(K[i][n],K[i+1][n],f);return[q(0),q(1),q(2)]};
const reach=(g,e,C)=>{const k=cl(e.supper_arm||0,0,4);if(k<.06)return;let side=C.side||1;if(k>3.200&&abs(e.px)>.25)side=e.px<0?-1:1;const[x,y,a]=armAt(k,C.s,side,C.my||40),w=C.w||30,b=k>3.500?-side*18:side*(k>1?52:34);
 g.save();g.translate(-e.hx*.5,-e.hy*.5);sleeve(g,C.c,C.d,side*(C.s*.8),150,x-sin(a)*w*.55,y+cos(a)*w*.62,w,b,C.l);if(C.cuff)line(g,C.cuff,w*.96,g=>{const u=[sin(a),-cos(a)];g.moveTo(x-u[0]*w*.62,y-u[1]*w*.62);g.lineTo(x-u[0]*w*.5,y-u[1]*w*.5)});
 hand(g,C.skin,C.sh,x,y,a,k>3.300?"point":"flat",C.r||15,side);g.restore()};
/* fluffy things: feathers, fur, curls */
const fluff=(g,c,x,y,r,n,z,a=.24)=>fill(g,c,g=>{for(let i=0;i<=n;i++){const A=i/n*T+z,q=r*(1-a+a*2*hash(i*3.700+z*9)),B=A+PI/n;if(!i)g.moveTo(x+cos(A)*r*(1-a),y+sin(A)*r*(1-a));g.quadraticCurveTo(x+cos(B-PI/n*.4)*q*1.120,y+sin(B-PI/n*.4)*q*1.120,x+cos(B+PI/n)*r*(1-a),y+sin(B+PI/n)*r*(1-a))}});
const twinkle=(g,c,x,y,q)=>fill(g,c,g=>{g.moveTo(x,y-q);g.quadraticCurveTo(x,y,x+q,y);g.quadraticCurveTo(x,y,x,y+q);g.quadraticCurveTo(x,y,x-q,y);g.quadraticCurveTo(x,y,x,y-q)});
/* the darker left half of any hair or hat shape */
const half=(g,p,d,x=-14,b=0)=>inside(g,p,g=>fill(g,d,g=>{g.moveTo(-220,-320);g.lineTo(x,-320);g.quadraticCurveTo(x-26+b,-120,x-6+b,60);g.lineTo(-220,60)}));

/* ---------- the cast ---------- */
const cast={};
/* top: how far the drawing reaches above the shoulders. up: how much taller or shorter they stand */
cast.countess={n:"Countess Marchetti",skin:"#f8e1e6",sh:"#bd8fb4",li:"#fff8f8",tw:42,jw:29,hh:146,brow:"#7a4583",bw:4.500,my:47,nose:"long",lash:1,lip:"#b01f40",pitch:290,s:76,top:430,up:4,
 under(g,e){g.save();g.translate(0,e.br-86);
  for(const[c,R,q]of[["#b98fae",100,18],["#fff3ea",97,17]])fill(g,c,g=>{for(let i=0;i<=10;i++){const a=PI*(.98+i*.104);g.moveTo(cos(a)*R+q,sin(a)*R);g.arc(cos(a)*R,sin(a)*R,q,0,T)}g.moveTo(-R,0);g.arc(0,0,R,PI,0);g.bezierCurveTo(R,34,60,52,0,52);g.bezierCurveTo(-60,52,-R,34,-R,0)});
  inside(g,g=>g.rect(-140,-140,122,200),g=>{g.globalAlpha=.5;fill(g,"#c79ab8",g=>{for(let i=0;i<=5;i++){const a=PI*(.98+i*.104);g.moveTo(cos(a)*97+17,sin(a)*97);g.arc(cos(a)*97,sin(a)*97,17,0,T)}g.moveTo(98,0);g.arc(0,0,97,PI,0);g.bezierCurveTo(97,34,60,52,0,52);g.bezierCurveTo(-60,52,-97,34,-97,0)});g.globalAlpha=1});
  line(g,"#c79ab8",2.500,g=>{for(let i=0;i<=20;i++){const a=PI*(.98+i*.052);g.moveTo(cos(a)*40,sin(a)*40);g.lineTo(cos(a)*(i%2?84:96),sin(a)*(i%2?84:96))}});
  for(let i=0;i<=10;i++){const a=PI*(.98+i*.104);dot(g,"#c79ab8",cos(a)*98,sin(a)*98,5);dot(g,"#fff",cos(a)*98,sin(a)*98,2.200)}g.restore()},
 wear(g,e,t){suit(g,"#6b2f86","#451a61","#a865bd",76);
  fill(g,this.skin,g=>{g.moveTo(-34,-106);g.bezierCurveTo(-40,-70,-46,-60,-52,-52);g.quadraticCurveTo(-26,-20,0,-40);g.quadraticCurveTo(26,-20,52,-52);g.bezierCurveTo(46,-60,40,-70,34,-106)});
  fill(g,this.sh,g=>{g.moveTo(-34,-106);g.bezierCurveTo(-40,-70,-46,-60,-52,-52);g.quadraticCurveTo(-34,-30,-18,-32);g.quadraticCurveTo(-26,-70,-8,-90);g.lineTo(8,-106)});
  line(g,"#e6c3d8",6,g=>{g.moveTo(-54,-53);g.quadraticCurveTo(-26,-18,0,-38);g.quadraticCurveTo(26,-18,54,-53)});
  for(const[R,y,n]of[[21,-104,7],[28,-94,9],[36,-84,11]])for(let i=0;i<n;i++){const a=PI*(.06+.88*i/(n-1));dot(g,i<n*.4?"#d9b7cf":"#fffaf2",cos(PI-a)*R,y+sin(a)*R*.5,4.800)}
  fill(g,BR[1],g=>g.ellipse(0,-50,11,14,0,0,T));dot(g,"#b01f40",0,-50,7,10);dot(g,"#ff8aa0",2,-54,2.500,3.500)},
 back(g){fill(g,"#8876b8",g=>g.ellipse(-2,-64,58,72,0,0,T))},
 front(g,e,t){const p=g=>{g.moveTo(-44,2);g.bezierCurveTo(-66,-34,-78,-92,-58,-136);g.bezierCurveTo(-42,-172,6,-190,38,-172);g.bezierCurveTo(76,-150,70,-62,44,2);g.bezierCurveTo(42,-30,28,-50,0,-52);g.bezierCurveTo(-28,-50,-42,-30,-44,2)};
  fill(g,"#cbbde8",p);half(g,p,"#9a87c8",-20);
  line(g,"#7e6cb0",3.500,g=>{g.moveTo(-34,-52);g.bezierCurveTo(-58,-90,-40,-150,2,-160);g.moveTo(-10,-60);g.bezierCurveTo(-30,-100,-8,-150,30,-152);g.moveTo(20,-60);g.bezierCurveTo(12,-100,30,-130,54,-120)});
  line(g,"#f2ecff",4.500,g=>{g.moveTo(34,-62);g.bezierCurveTo(40,-96,50,-104,60,-98);g.moveTo(6,-164);g.quadraticCurveTo(26,-174,44,-158)});
  for(const s of[-1,1])for(const[x,y,r]of[[50,2,15],[53,28,12]]){dot(g,s<0?"#9a87c8":"#cbbde8",x*s,y,r);line(g,s<0?"#7e6cb0":"#9a87c8",3,g=>g.arc(x*s,y,r*.5,.6,5))}
  line(g,BR[0],9,g=>{g.moveTo(-43,-44);g.quadraticCurveTo(0,-78,43,-44)});line(g,BR[1],6,g=>{g.moveTo(-43,-45);g.quadraticCurveTo(0,-79,43,-45)});
  for(const[x,y,h]of[[-30,-56,14],[-15,-62,20],[15,-62,20],[30,-56,14]]){fill(g,BR[1],g=>{g.moveTo(x-6,y);g.lineTo(x,y-h);g.lineTo(x+6,y)});dot(g,"#fff",x,y-h,3)}
  fill(g,BR[1],g=>{g.moveTo(-10,-60);g.lineTo(0,-94);g.lineTo(10,-60)});dot(g,"#b01f40",0,-68,6.500,8);dot(g,"#ff8aa0",2,-71,2,3);
  dot(g,"#6b2f55",26,34,2.600)},
 hat(g,e,t){const q=sin(t*1.300)*3;const p=g=>{g.moveTo(26,-158);g.bezierCurveTo(24,-196,44,-232,84,-232);g.bezierCurveTo(112,-230,116,-204,98+q,-196);g.bezierCurveTo(104,-210,88,-214,80,-204);g.bezierCurveTo(74,-180,58,-168,34,-154)};fill(g,"#b3284c",p);line(g,"#7a1537",3,g=>{for(let i=0;i<6;i++){const k=i/6;g.moveTo(34+k*44,-168-k*44);g.lineTo(50+k*50,-164-k*36)}});line(g,"#ff8aa0",3,g=>{g.moveTo(32,-164);g.bezierCurveTo(32,-196,50,-222,84,-224)})},
 over(g,e,t){const k=e.supper_arm<1.500&&(e.supper_arm>.5||e.lid<.2&&e.bl+e.bR>.3&&e.ol>.5&&e.o<.5)?1:0;this.k=mix(this.k??0,k,.14);const q=ez(this.k),x=mix(74,21,q),y=mix(96,-13,q),r=mix(.5,0,q);
  sleeve(g,"#6b2f86","#451a61",62,152,x+26,y+62,26,-26,"#a865bd");line(g,"#fff3ea",26,g=>{g.moveTo(x+27,y+64);g.lineTo(x+26,y+60)});
  g.save();g.translate(x,y);g.rotate(r);line(g,BR[0],7,g=>{g.moveTo(16,16);g.lineTo(30,58)});line(g,BR[1],4.500,g=>{g.moveTo(16,16);g.lineTo(30,58)});
  for(const X of[-44,0]){dot(g,"#dff3ff44",X,0,18);line(g,BR[0],7,g=>g.arc(X,0,19,0,T));line(g,BR[1],4.500,g=>g.arc(X,0,19,0,T));line(g,"#ffffffcc",3,g=>g.arc(X,0,12,-2.400,-1.500))}line(g,BR[1],5,g=>{g.moveTo(-25,-2);g.quadraticCurveTo(-22,-7,-19,-2)});g.restore();
  hand(g,this.skin,this.sh,x+26,y+46,-.2,"fist",12);
  if(e.supper_arm>1.500)reach(g,e,{s:76,c:"#6b2f86",d:"#451a61",l:"#a865bd",skin:this.skin,sh:this.sh,cuff:"#fff3ea",side:-1,my:47,r:13,w:26})}};

cast.butler={n:"Butterfield",skin:"#dccbd8",sh:"#8d7499",li:"#f7ecf4",tw:36,jw:33,hh:154,brow:"#3a2c45",bw:5,my:52,nose:"none",pitch:120,s:72,top:300,up:34,
 wear(g,e,t){suit(g,"#352a49","#1f1730","#6a5b86",72);
  fill(g,"#fffaf0",g=>{g.moveTo(-24,-106);g.lineTo(24,-106);g.lineTo(30,-20);g.lineTo(0,40);g.lineTo(-30,-20)});fill(g,"#cdbccc",g=>{g.moveTo(-24,-106);g.lineTo(-6,-106);g.lineTo(-10,30);g.lineTo(0,40);g.lineTo(-30,-20)});
  fill(g,"#fffaf0",g=>{g.moveTo(-34,-30);g.lineTo(0,-8);g.lineTo(34,-30);g.lineTo(34,120);g.lineTo(-34,120)});fill(g,"#cdbccc",g=>{g.moveTo(-34,-30);g.lineTo(0,-8);g.lineTo(-2,120);g.lineTo(-34,120)});line(g,"#a18fa8",2.500,g=>{g.moveTo(-34,-30);g.lineTo(0,-8);g.lineTo(34,-30);g.moveTo(0,-8);g.lineTo(0,120)});for(const y of[14,38])dot(g,BR[1],7,y,3.500);
  for(const s of[-1,1])fill(g,s<0?"#1f1730":"#352a49",g=>{g.moveTo(22*s,-108);g.lineTo(52*s,-84);g.lineTo(38*s,-66);g.lineTo(46*s,-56);g.lineTo(26*s,20);g.lineTo(34*s,130);g.lineTo(60*s,130);g.lineTo(60*s,-80)});
  line(g,"#6a5b86",2.500,g=>{g.moveTo(24,-106);g.lineTo(52,-84);g.lineTo(38,-66);g.lineTo(46,-56);g.lineTo(27,20)});bow(g,"#fffaf0","#cdbccc")},
 back(g){for(const s of[-1,1])fill(g,s<0?"#2a1f36":"#4a3a58",g=>g.ellipse(38*s,-26,11,28,.2*s,0,T))},
 front(g,e){for(const s of[-1,1])fill(g,s<0?"#2a1f36":"#4a3a58",g=>{g.moveTo(37*s,14);g.bezierCurveTo(46*s,-20,42*s,-52,30*s,-66);g.bezierCurveTo(33*s,-46,28*s,-34,34*s,-22)});
  line(g,"#4a3a58",3,g=>{for(const[a,b]of[[0,0],[7,4],[14,9]]){g.moveTo(-32+a*.3,-60+a);g.quadraticCurveTo(-4,-104+a+b,28-a*.2,-68+a)}});
  fill(g,this.sh,g=>{g.moveTo(-4,-18);g.bezierCurveTo(-10,8,-17,22,-10,29);g.quadraticCurveTo(0,33,11,27);g.quadraticCurveTo(9,6,4,-18)});fill(g,this.li,g=>{g.moveTo(3,-14);g.bezierCurveTo(6,6,13,18,9,23);g.quadraticCurveTo(3,22,1,12)});
  for(const s of[-1,1])line(g,"#3a2c45",4,g=>{g.moveTo(2*s,39);g.quadraticCurveTo(12*s,35,21*s,41)});line(g,this.sh,2.500,g=>{for(const s of[-1,1]){g.moveTo(30*s,34);g.quadraticCurveTo(31*s,48,25*s,60)}})},
 eyes(g,e,t){const q={...e,lid:max(e.lid,e.ol>1.200?0:.4)};eye(g,this,q,-1);eye(g,this,q,1)},
 over(g,e,t){const j=e.sw>.3?sin(t*52)*2.200*e.sw:0,L=cl(e.supper_arm)*cl(2-e.supper_arm),x=108,y=98+j-e.o*6;
  sleeve(g,"#352a49","#1f1730",58,150,x-2,y+44,28,42,"#6a5b86");line(g,"#fffaf0",27,g=>{g.moveTo(x-2,y+42);g.lineTo(x-2,y+38)});hand(g,"#fffaf0","#b7a6bd",x-1,y+22,0,"flat",13);
  dot(g,SIL[0],x,y+3,52,9);dot(g,SIL[1],x,y-1,52,8);dot(g,SIL[2],x+8,y-2,36,4);
  if(L>.05){fill(g,"#fffaf0",g=>{g.moveTo(x-16,y-4);g.bezierCurveTo(x-34,y-30,x-6,y-30,x-2,y-14);g.bezierCurveTo(x+4,y-26,x-2,y-40,x+10,y-44);g.bezierCurveTo(x+22,y-46,x+22,y-34,x+14,y-34);g.bezierCurveTo(x+8,y-30,x+26,y-18,x+18,y-4)});line(g,"#cdbccc",2.500,g=>{g.moveTo(x-20,y-18);g.quadraticCurveTo(x-10,y-20,x-4,y-8)});dot(g,INK,x+13,y-40,1.800)}
  g.save();g.translate(x+36*L,y-4-34*L+j*.6);g.rotate(L*.55+j*.02);const p=g=>{g.moveTo(-40,0);g.bezierCurveTo(-40,-52,40,-52,40,0);g.closePath()};fill(g,SIL[1],p);half(g,p,SIL[0],-8);inside(g,p,g=>line(g,"#fff",7,g=>{g.moveTo(16,-34);g.quadraticCurveTo(32,-24,33,-4)}));line(g,SIL[0],4,g=>{g.moveTo(-40,-1);g.lineTo(40,-1)});dot(g,BR[1],0,-43,7);dot(g,BR[2],2,-45,2.500);g.restore();
  reach(g,e.supper_arm>1.300?e:{...e,supper_arm:0},{s:72,c:"#352a49",d:"#1f1730",l:"#6a5b86",skin:"#fffaf0",sh:"#b7a6bd",cuff:"#fffaf0",side:-1,my:52,r:13,w:27})}};

cast.chef={n:"Chef Gristle",skin:"#f79a7d",sh:"#c65a58",li:"#ffc9a6",tw:63,jw:66,hh:130,brow:"#5b2a22",bw:12,my:52,nose:"bulb",pitch:82,s:130,top:385,up:0,
 wear(g,e){suit(g,"#fff8ee","#cdb8cc","#ffffff",130);line(g,"#b9a2ba",4,g=>{g.moveTo(20,-80);g.quadraticCurveTo(36,0,34,340)});for(const y of[-52,-14,24])for(const x of[-14,24]){dot(g,"#b9a2ba",x,y+2,7);dot(g,x<0?"#e8dbe2":"#fff",x,y,6)}
  fill(g,"#8c1f3f",g=>{g.moveTo(-60,-92);g.quadraticCurveTo(0,-126,60,-92);g.quadraticCurveTo(0,-34,-60,-92)});fill(g,"#cc3a55",g=>{g.moveTo(-12,-68);g.quadraticCurveTo(40,-68,60,-92);g.quadraticCurveTo(24,-110,-4,-110);g.quadraticCurveTo(6,-88,-12,-68)});fill(g,"#cc3a55",g=>{g.moveTo(4,-64);g.lineTo(34,-30);g.lineTo(10,-34);g.lineTo(-8,-14);g.lineTo(-8,-62)});dot(g,"#8c1f3f",0,-66,10,8)},
 back(g){dot(g,"#5b2a22",0,-20,66,34)},
 front(g,e){const m=e.o*7,c=e.c*7;for(const s of[-1,1]){const p=g=>{g.moveTo(0,20);g.bezierCurveTo(20*s,8,44*s,20,54*s,36-m-c*.6);g.bezierCurveTo(60*s,44-c,74*s,38-c,72*s,22-c);g.bezierCurveTo(88*s,44-c,62*s,64-m-c,40*s,54-m);g.bezierCurveTo(24*s,52-m*.5,10*s,44,0,36)};fill(g,s<0?"#5b2a22":"#8a4230",p)}line(g,"#b9623f",3.500,g=>{g.moveTo(12,26);g.quadraticCurveTo(34,24,48,40-m-c*.6);g.moveTo(10,34);g.quadraticCurveTo(28,36,40,46-m)})},
 hat(g,e,t){const q=sin(t*2.100)*2,P=[[-46,-122,33],[-24,-150,36],[16,-158,39],[50,-130,33],[4,-124,40]],p=g=>{for(const[x,y,r]of P){g.moveTo(x+q+r,y);g.arc(x+q*(y<-140?1.600:1),y,r,0,T)}};fill(g,"#fff8ee",p);half(g,p,"#cdb8cc",-16);
  line(g,"#e3d3dc",4,g=>{g.moveTo(-6,-150);g.quadraticCurveTo(4,-130,0,-100);g.moveTo(34,-140);g.quadraticCurveTo(28,-120,28,-100)});line(g,"#a892ac",4,g=>{g.moveTo(-38,-140);g.quadraticCurveTo(-28,-120,-32,-100)});
  const b=g=>{g.moveTo(-58,-46);g.quadraticCurveTo(0,-64,58,-46);g.lineTo(56,-100);g.quadraticCurveTo(0,-114,-56,-100)};fill(g,"#fffdf7",b);half(g,b,"#d9c6d4",-20);line(g,"#b9a2ba",3,g=>{g.moveTo(-56,-100);g.quadraticCurveTo(0,-114,56,-100)})},
 over(g,e,t){const j=e.ba>.6?sin(t*20)*5:0,x=-122+j,y=112;g.save();g.translate(x,y);g.rotate(-.16+e.tilt*.5+j*.01);line(g,SIL[0],9,g=>{g.moveTo(0,44);g.lineTo(0,-54)});line(g,SIL[1],5,g=>{g.moveTo(1,44);g.lineTo(1,-54)});fill(g,SIL[0],g=>{g.moveTo(-27,-74);g.lineTo(27,-74);g.bezierCurveTo(27,-38,-27,-38,-27,-74)});fill(g,SIL[1],g=>{g.moveTo(-6,-74);g.lineTo(27,-74);g.bezierCurveTo(27,-48,8,-46,-4,-47)});dot(g,"#e8763a",0,-74,27,7);dot(g,"#ffb067",5,-75,17,3.500);g.restore();
  sleeve(g,"#fff8ee","#b9a2ba",-98,162,x+4,y+44,42,-22);hand(g,this.skin,this.sh,x+2,y+12,-.1,"fist",19);
  reach(g,e,{s:130,c:"#fff8ee",d:"#b9a2ba",skin:this.skin,sh:this.sh,side:1,my:52,r:20,w:42})}};

cast.doctor={n:"Dr Voss",skin:"#c9e4ef",sh:"#789fc6",li:"#f3fcff",tw:39,jw:24,hh:136,brow:"#9c3b30",bw:6,my:45,nose:"small",pitch:250,s:62,top:370,up:-20,
 wear(g,e){suit(g,"#eef5f3","#a3b9c9","#ffffff",62);fill(g,"#7fb0a5",g=>{g.moveTo(-22,-106);g.lineTo(22,-106);g.lineTo(0,-20)});fill(g,"#22324f",g=>{g.moveTo(-7,-100);g.lineTo(7,-100);g.lineTo(9,-40);g.lineTo(0,-28);g.lineTo(-9,-40)});
  for(const s of[-1,1])fill(g,s<0?"#c4d5de":"#ffffff",g=>{g.moveTo(20*s,-110);g.lineTo(42*s,-88);g.lineTo(30*s,-66);g.lineTo(0,2);g.lineTo(12*s,-70)});line(g,"#8aa2b8",2.500,g=>{g.moveTo(20,-110);g.lineTo(42,-88);g.lineTo(30,-66);g.lineTo(0,2);g.lineTo(0,300)});
  line(g,"#22324f",5,g=>{g.moveTo(-30,-94);g.bezierCurveTo(-34,-30,-8,-24,-6,0);g.moveTo(30,-94);g.bezierCurveTo(36,-30,-2,-30,-6,0);g.lineTo(-6,8)});dot(g,SIL[0],-6,17,12);dot(g,SIL[1],-5,16,9);dot(g,"#fff",-2,13,3)},
 back(g){const p=g=>{g.moveTo(-40,-30);g.lineTo(-58,-64);g.lineTo(-44,-62);g.lineTo(-54,-108);g.lineTo(-34,-90);g.lineTo(-34,-142);g.lineTo(-14,-108);g.lineTo(-4,-164);g.lineTo(12,-112);g.lineTo(32,-150);g.lineTo(32,-96);g.lineTo(56,-116);g.lineTo(44,-66);g.lineTo(60,-68);g.lineTo(40,-30)};fill(g,"#e8793a",p);half(g,p,"#a9432f",-10);line(g,"#ffb067",4,g=>{g.moveTo(20,-80);g.lineTo(27,-128);g.moveTo(34,-74);g.lineTo(47,-100)})},
 front(g,e){fill(g,"#e8793a",g=>{g.moveTo(-39,-24);g.lineTo(-40,-60);g.quadraticCurveTo(0,-92,40,-60);g.lineTo(39,-24);g.lineTo(30,-46);g.lineTo(20,-40);g.lineTo(10,-54);g.lineTo(-4,-44);g.lineTo(-16,-55);g.lineTo(-28,-40)});fill(g,"#a9432f",g=>{g.moveTo(-39,-24);g.lineTo(-40,-60);g.quadraticCurveTo(-28,-72,-14,-76);g.lineTo(-10,-50);g.lineTo(-16,-55);g.lineTo(-28,-40)});
  const y=e.o*13;fill(g,"#e8793a",g=>{g.moveTo(-9,63+y);g.quadraticCurveTo(0,58+y,9,63+y);g.lineTo(0,92+y)});fill(g,"#a9432f",g=>{g.moveTo(-9,63+y);g.quadraticCurveTo(-4,60+y,0,60+y);g.lineTo(0,92+y)});
  line(g,"#22324f",8,g=>{g.moveTo(-41,-52);g.quadraticCurveTo(0,-76,41,-52)});g.save();g.translate(15,-70);dot(g,"#22324f",0,0,22);dot(g,SIL[1],0,0,18);fill(g,SIL[0],g=>{g.arc(0,0,18,2,5.200)});dot(g,"#fff",5,-6,6,4,-.6);dot(g,"#22324f",0,0,4.500);g.restore()},
 eyes(g,e,t){for(const s of[-1,1]){dot(g,"#e9fbff",25*s,-8,24);g.save();g.translate(25*s,-8);g.scale(1.340,1.340);g.translate(-21*s,14);eye(g,this,e,s);g.restore();line(g,"#22324f",6,g=>g.arc(25*s,-8,24.500,0,T));line(g,"#ffffff",3,g=>g.arc(25*s,-8,18,-2.500,-1.700))}line(g,"#22324f",5,g=>{g.moveTo(-3,-10);g.quadraticCurveTo(0,-14,3,-10);g.moveTo(-49,-9);g.lineTo(-40,-6);g.moveTo(49,-9);g.lineTo(40,-6)})},
 over(g,e){reach(g,e,{s:62,c:"#eef5f3",d:"#8aa2b8",skin:this.skin,sh:this.sh,side:1,my:45,r:13,w:24})}};

const BOA=["#a81d5f","#f0508c","#ff93b8"];
cast.singer={n:"Pearl Divine",skin:"#a35c43",sh:"#642c3c",li:"#dd9468",tw:46,jw:33,hh:128,brow:"#25122c",bw:4.500,my:40,nose:"small",lash:1,lip:"#ff2f5a",pitch:350,s:74,top:300,up:0,
 wear(g,e,t){suit(g,"#f0b23e","#b06a28","#ffe39a",74);fill(g,this.skin,g=>{g.moveTo(-30,-106);g.lineTo(30,-106);g.quadraticCurveTo(44,-70,50,-40);g.quadraticCurveTo(24,-12,0,-26);g.quadraticCurveTo(-24,-12,-50,-40);g.quadraticCurveTo(-44,-70,-30,-106)});fill(g,this.sh,g=>{g.moveTo(-30,-106);g.lineTo(6,-106);g.quadraticCurveTo(-18,-70,-14,-18);g.quadraticCurveTo(-34,-20,-50,-40);g.quadraticCurveTo(-44,-70,-30,-106)});
  for(let i=0;i<16;i++)twinkle(g,i%3?"#ffe39a":"#fff",-52+hash(i+3)*108,-10+hash(i+20)*110,3+2.500*abs(sin(t*2+i*1.700)));
  /* the boa */const Q=[[-70,70,19],[-80,42,21],[-88,12,23],[-86,-20,24],[-72,-48,25],[-52,-70,24],[52,-70,24],[72,-48,25],[86,-20,24],[88,12,23],[80,42,21],[72,70,20],[64,98,18],[-62,98,18]];
  Q.forEach(([x,y,r],i)=>fluff(g,BOA[0],x-2,y+4+sin(t*1.600+i)*1.200,r+6,11,i,.3));Q.forEach(([x,y,r],i)=>{if(x>0)fluff(g,BOA[1],x+1,y+sin(t*1.600+i)*1.200,r+1,10,i+.4,.3);else fluff(g,"#cf3575",x+3,y+sin(t*1.600+i)*1.200,r-2,10,i+.4,.3)});Q.forEach(([x,y,r],i)=>{if(x>0)fluff(g,BOA[2],x+5,y-5+sin(t*1.600+i)*1.200,r*.5,8,i,.35)})},
 back(g){const p=g=>{g.moveTo(-52,28);g.bezierCurveTo(-76,-10,-66,-84,0,-86);g.bezierCurveTo(66,-84,76,-10,54,28);g.bezierCurveTo(60,40,40,44,38,30);g.lineTo(-38,30);g.bezierCurveTo(-40,44,-60,40,-52,28)};fill(g,"#3a1a48",p);half(g,p,"#25122c",-10)},
 front(g,e,t){const p=g=>{g.moveTo(-49,14);g.bezierCurveTo(-64,-30,-52,-84,4,-86);g.bezierCurveTo(56,-84,64,-36,50,14);g.bezierCurveTo(56,-6,44,-20,46,-32);g.bezierCurveTo(30,-30,24,-52,2,-50);g.bezierCurveTo(-14,-34,-34,-46,-40,-24);g.bezierCurveTo(-50,-14,-40,2,-49,14)};fill(g,"#3a1a48",p);half(g,p,"#25122c",-22);
  line(g,"#8a4a92",4,g=>{g.moveTo(10,-76);g.bezierCurveTo(30,-78,34,-60,50,-56);g.moveTo(-2,-66);g.bezierCurveTo(18,-68,26,-46,46,-42);g.moveTo(52,-40);g.quadraticCurveTo(60,-24,52,-6)});line(g,"#5d2c68",4,g=>{g.moveTo(-14,-78);g.bezierCurveTo(-34,-70,-26,-54,-44,-46);g.moveTo(-6,-64);g.bezierCurveTo(-24,-58,-26,-44,-42,-34)});
  for(const s of[-1,1]){g.save();g.translate(50*s,16);g.rotate(sin(t*2.600+s)*.12-e.tilt);line(g,BR[0],3,g=>{g.moveTo(0,0);g.lineTo(0,34)});dot(g,BR[1],0,8,5);dot(g,"#8ff0cb",0,24,5,8);fill(g,BR[1],g=>{g.moveTo(-7,32);g.lineTo(7,32);g.lineTo(0,46)});g.restore()}
  dot(g,"#25122c",25,29,2.800)},
 hat(g,e,t){g.save();g.translate(-50,-60);g.rotate(sin(t*1.500)*.04-.2);for(let i=0;i<6;i++){g.save();g.rotate(i*T/6);dot(g,"#dcb7b0",0,-22,15,20);dot(g,"#fff6ea",2,-22,12,17);g.restore()}for(let i=0;i<5;i++){g.save();g.rotate(i*T/5+.4);dot(g,"#f3dccb",0,-10,8,11);g.restore()}dot(g,BR[1],0,0,7);dot(g,BR[2],1,-2,3);g.restore()},
 over(g,e){reach(g,e,{s:70,c:"#25305f",d:"#141a3c",l:"#5467ad",skin:"#25305f",sh:"#141a3c",side:1,my:40,r:13,w:22})}};

cast.novelist={n:"Miss Quince",skin:"#f8d59b",sh:"#cd8c62",li:"#fff1c9",tw:50,jw:37,hh:120,brow:"#5a1f45",bw:6,my:39,nose:"small",pitch:310,s:72,top:360,up:-4,
 wear(g,e){suit(g,"#d79b35","#96592a","#f8d47e",72);inside(g,g=>trunk(g,72),g=>{line(g,"#96592a88",3,g=>{for(let i=-3;i<4;i++){g.moveTo(i*26,-110);g.lineTo(i*26,340)}for(let y=-80;y<120;y+=26){g.moveTo(-90,y);g.lineTo(90,y)}})});
  fill(g,"#fff6e6",g=>{g.moveTo(-26,-106);g.lineTo(26,-106);g.lineTo(0,-34)});for(const s of[-1,1])fill(g,s<0?"#7f4a26":"#c0842c",g=>{g.moveTo(26*s,-108);g.lineTo(46*s,-84);g.lineTo(30*s,-64);g.lineTo(0,2);g.lineTo(14*s,-80)});
  bow(g,"#1f8a86","#115a5e");fill(g,"#1f8a86",g=>{g.moveTo(-6,-94);g.lineTo(-20,-56);g.lineTo(-8,-62);g.closePath();g.moveTo(6,-94);g.lineTo(18,-52);g.lineTo(6,-58)})},
 back(g,e,t){const q=sin(t*1.700)*.02;g.save();g.rotate(q-e.tilt*.3);for(const[x,y,a,c]of[[-6,-96,-.75,"#ffcf4a"],[10,-104,.35,"#f0508c"],[2,-100,1.050,"#49b6c9"]]){g.save();g.translate(x,y);g.rotate(a);box(g,c,-4.500,-74,9,60);box(g,"#0003",-4.500,-74,3.500,60);box(g,SIL[1],-4.500,-80,9,7);fill(g,"#ff9aa8",g=>rr(g,-4.500,-89,9,10,3));poly(g,"#f3d3a4",-4.500,52,4.500,52,0,68);box(g,c,-4.500,20,9,32);poly(g,INK,-1.600,62,1.600,62,0,69);g.restore()}
  const p=g=>{for(const[x,y,r]of[[0,-94,34],[-26,-84,24],[28,-86,24],[-12,-116,24],[18,-114,24]]){g.moveTo(x+r,y);g.arc(x,y,r,0,T)}};fill(g,"#8a2f5f",p);half(g,p,"#5a1f45",-10);line(g,"#c45a86",4,g=>{g.arc(8,-96,20,-1.700,1.200);g.moveTo(38,-104);g.arc(20,-106,20,.1,-1.300,true)});line(g,"#5a1f45",3.500,g=>{g.moveTo(-20,-78);g.quadraticCurveTo(4,-66,26,-84)});g.restore();
  dot(g,"#5a1f45",-3,-22,56,52);dot(g,"#8a2f5f",8,-24,50,50)},
 front(g,e,t){const p=g=>{g.moveTo(-52,14);g.bezierCurveTo(-60,-50,-24,-74,2,-72);g.bezierCurveTo(40,-72,60,-44,52,16);g.bezierCurveTo(48,-10,48,-24,38,-38);g.bezierCurveTo(22,-34,8,-44,2,-54);g.bezierCurveTo(-8,-38,-28,-30,-40,-34);g.bezierCurveTo(-48,-20,-46,-4,-52,14)};fill(g,"#8a2f5f",p);half(g,p,"#5a1f45",-20);line(g,"#c45a86",4,g=>{g.moveTo(14,-64);g.quadraticCurveTo(38,-58,46,-34)});
  line(g,"#5a1f45",3.500,g=>{g.moveTo(-50,8);g.quadraticCurveTo(-60,24,-50,38);g.moveTo(51,8);g.quadraticCurveTo(62,22,54,40)});
  for(const s of[-1,1]){fill(g,"#ffffff2b",g=>rr(g,s<0?-41:3,-28,38,29,12));line(g,"#14716f",5.500,g=>{g.moveTo(5*s,-24);g.quadraticCurveTo(24*s,-31,46*s,-33);g.quadraticCurveTo(44*s,2,24*s,3);g.quadraticCurveTo(5*s,2,5*s,-24)});dot(g,"#ffcf4a",41*s,-28,2.600)}line(g,"#14716f",5,g=>{g.moveTo(-5,-18);g.quadraticCurveTo(0,-23,5,-18)});
  for(const[x,y]of[[-32,12],[-26,17],[-36,19],[30,12],[25,17],[35,19]])dot(g,"#cd6b4a",x,y,1.700)},
 over(g,e,t){const k=e.supper_arm;if(k>1.500){reach(g,e,{s:72,c:"#d79b35",d:"#7f4a26",l:"#f8d47e",skin:this.skin,sh:this.sh,cuff:"#fff6e6",side:1,my:39,r:14,w:27})}
  const u=cl(k)*cl(2-k),w=u>.4||e.o>.1?1:0,x=-66+u*12,y=148-u*40;sleeve(g,"#d79b35","#7f4a26",-60,156,x-18,y+34,27,-20,"#f8d47e");
  g.save();g.translate(x,y);g.rotate(-.16);fill(g,"#7a1537",g=>rr(g,-36,-34,72,60,5));fill(g,"#c4385a",g=>rr(g,-33,-34,69,57,5));fill(g,"#fff6e6",g=>rr(g,-30,-41,66,12,3));line(g,"#cfb49c",2,g=>{g.moveTo(-28,-37);g.lineTo(33,-37);g.moveTo(-28,-33);g.lineTo(33,-33)});for(let i=-26;i<34;i+=9)line(g,SIL[1],3,g=>{g.moveTo(i,-45);g.lineTo(i,-30)});dot(g,"#fff6e6",1,-2,14,14);g.font='400 21px "Bowlby One",Impact,sans-serif';g.textAlign="center";g.fillStyle="#7a1537";g.fillText("?",1,6);g.restore();hand(g,this.skin,this.sh,x-20,y+20,.9,"fist",13);
  if(k<=1.500){const q=w?sin(t*17)*7:0,Y=y-62+(w?abs(sin(t*8.300))*3:0),X=x+34+q;sleeve(g,"#d79b35","#7f4a26",62,156,X+34,Y+62,27,-22,"#f8d47e");line(g,"#fff6e6",26,g=>{g.moveTo(X+33,Y+60);g.lineTo(X+31,Y+57)});line(g,"#a56a1f",8,g=>{g.moveTo(X,Y+20);g.lineTo(X+32,Y-22)});line(g,"#ffcf4a",5,g=>{g.moveTo(X+5,Y+13);g.lineTo(X+32,Y-22)});line(g,INK,3,g=>{g.moveTo(X-1,Y+21);g.lineTo(X,Y+19)});dot(g,"#ff9aa8",X+33,Y-24,5);hand(g,this.skin,this.sh,X+22,Y+40-14,-.5,"fist",13)}}};

cast.champion={n:"Rook",skin:"#f6ead2",sh:"#b69793",li:"#fffef4",tw:49,jw:50,hh:122,brow:"#1f1b2e",bw:10,my:42,nose:"long",pitch:150,s:84,top:315,up:14,
 wear(g,e){const p=(g,s)=>{g.moveTo(-s,340);g.lineTo(-s-4,-76);g.lineTo(-30,-102);g.lineTo(30,-102);g.lineTo(s+4,-76);g.lineTo(s,340);g.closePath()};fill(g,"#fbf6ea",g=>p(g,86));inside(g,g=>p(g,86),g=>{box(g,"#1f1b2e",-100,-130,100,500);box(g,"#383350",-38,-130,38,500);box(g,"#ffffff",70,-130,30,500);box(g,"#d3c4cd",0,-130,26,500);
   for(let r=0;r<2;r++)for(let c=-4;c<4;c++){const o=(r+c)&1;box(g,o?"#1f1b2e":"#fbf6ea",c*24,-34+r*24,24,24)}box(g,"#c43a55",-100,-40,200,6);box(g,"#8c1f3f",-100,-40,100,6);box(g,"#c43a55",-100,14,200,6);box(g,"#8c1f3f",-100,14,100,6)});
  fill(g,"#1f1b2e",g=>{g.moveTo(-31,-124);g.lineTo(31,-124);g.lineTo(50,-86);g.lineTo(-50,-86)});fill(g,"#4b4566",g=>{g.moveTo(-2,-124);g.lineTo(31,-124);g.lineTo(50,-86);g.lineTo(4,-86)});line(g,"#1f1b2e",3,g=>{g.moveTo(-34,-108);g.lineTo(38,-108)})},
 back(g){const p=g=>rr(g,-45,0,90,66,16);fill(g,this.skin,p);half(g,p,this.sh,-28);fill(g,"#1f1b2e",g=>g.rect(-55,-70,110,76))},
 front(g,e){const p=g=>{g.moveTo(-52,8);g.lineTo(-57,-118);g.lineTo(-32,-118);g.lineTo(-32,-101);g.lineTo(-13,-101);g.lineTo(-13,-118);g.lineTo(13,-118);g.lineTo(13,-101);g.lineTo(32,-101);g.lineTo(32,-118);g.lineTo(57,-118);g.lineTo(52,8);g.lineTo(44,8);g.lineTo(43,-46);g.lineTo(-43,-46);g.lineTo(-44,8)};fill(g,"#37324c",p);half(g,p,"#1f1b2e",-12);line(g,"#6d6690",4,g=>{g.moveTo(54,-114);g.lineTo(50,-50);g.moveTo(10,-114);g.lineTo(-10,-114);g.moveTo(36,-114);g.lineTo(52,-114)});line(g,"#1f1b2e",3,g=>{g.moveTo(-52,-88);g.lineTo(52,-88)});
  const y=-37-(e.bl+e.bR)*5.500;line(g,"#1f1b2e",8,g=>{g.moveTo(-12,y+e.ba*8);g.lineTo(12,y+e.ba*8)})},
 eyes(g,e){const q={...e,lid:max(e.lid,e.ol>1.200?0:.34)};eye(g,this,q,-1);eye(g,this,q,1)},
 over(g,e,t){const k=cl(e.supper_arm)*cl(2-e.supper_arm),x=74-k*18,y=112-k*44;sleeve(g,"#fbf6ea","#b3a1b0",70,158,x+14,y+34,27,26);
  g.save();g.translate(x,y-4);g.rotate(.08+k*.1);g.scale(1.150,1.150);line(g,INK,4,g=>{g.moveTo(-15,8);g.lineTo(15,8);g.lineTo(11,-2);g.lineTo(8,-26);g.lineTo(14,-28);g.lineTo(14,-44);g.lineTo(-14,-44);g.lineTo(-14,-28);g.lineTo(-8,-26);g.lineTo(-11,-2);g.closePath()});poly(g,"#fbf6ea",-15,8,15,8,11,-2,8,-26,14,-28,14,-44,8,-44,8,-38,3,-38,3,-44,-3,-44,-3,-38,-8,-38,-8,-44,-14,-44,-14,-28,-8,-26,-11,-2);poly(g,"#b9a6b2",-15,8,-3,8,-3,-38,-8,-38,-8,-44,-14,-44,-14,-28,-8,-26,-11,-2);g.restore();hand(g,this.skin,this.sh,x+8,y+18,-.25,"fist",13);
  reach(g,e.supper_arm>1.400?e:{...e,supper_arm:0},{s:84,c:"#37324c",d:"#14111f",l:"#6d6690",skin:this.skin,sh:this.sh,side:-1,my:42,r:14,w:27})}};

cast.boxer={n:"Tig Malone",skin:"#d38a5c",sh:"#93504a",li:"#f7bd88",tw:46,jw:57,hh:112,brow:"#4a2424",bw:9,my:38,nose:"none",pitch:90,s:124,top:300,up:-24,ears:false,
 under(g,e){fill(g,this.sh,g=>{g.moveTo(-96,-60);g.bezierCurveTo(-70,-100,-46,-110,-40,-160);g.lineTo(40,-160);g.bezierCurveTo(46,-110,70,-100,96,-60)});fill(g,this.skin,g=>{g.moveTo(6,-60);g.lineTo(10,-160);g.lineTo(40,-160);g.bezierCurveTo(46,-110,70,-100,96,-60)})},neck:false,
 wear(g,e){suit(g,"#2f69b8","#1c3f80","#7db0ee",124);fill(g,this.skin,g=>{g.moveTo(-44,-108);g.quadraticCurveTo(0,-96,44,-108);g.lineTo(0,30)});fill(g,this.sh,g=>{g.moveTo(-44,-108);g.quadraticCurveTo(-20,-100,-4,-101);g.lineTo(-10,8);g.lineTo(0,30)});
  for(const s of[-1,1])fill(g,s<0?"#b98d7c":"#fff3e2",g=>{g.moveTo(34*s,-116);g.bezierCurveTo(62*s,-112,74*s,-92,64*s,-70);g.lineTo(20*s,60);g.lineTo(-6*s,60);g.lineTo(38*s,-80)});line(g,"#2f69b8",4,g=>{g.moveTo(58,-78);g.lineTo(16,46);g.moveTo(50,-82);g.lineTo(10,40)})},
 back(g){for(const s of[-1,1]){dot(g,s<0?this.sh:this.skin,50*s,2,13,18,.2*s);dot(g,this.sh,53*s,-3,6,7);dot(g,s<0?this.sh:this.li,51*s,10,5,5)}},
 eyes(g,e){dot(g,"#7a4a86",-21,-10,21,20);dot(g,"#5b3470",-21,-1,17,11);eye(g,this,e,-1);eye(g,this,e,1)},
 front(g,e){fill(g,this.sh,g=>{g.moveTo(-6,-18);g.bezierCurveTo(6,-10,-18,4,-19,13);g.quadraticCurveTo(-10,24,4,20);g.quadraticCurveTo(20,20,18,8);g.quadraticCurveTo(4,0,8,-18)});fill(g,this.li,g=>{g.moveTo(5,-16);g.quadraticCurveTo(2,0,14,8);g.quadraticCurveTo(10,16,2,11);g.quadraticCurveTo(-4,0,1,-16)});
  g.save();g.translate(0,-6);g.rotate(-.12);fill(g,"#fff0dc",g=>rr(g,-19,-6,38,12,5));dot(g,"#d9b69a",-3,-1.500,1.300);dot(g,"#d9b69a",3,2,1.300);g.restore();line(g,"#fff0dc",4,g=>{g.moveTo(30,30);g.lineTo(42,24);g.moveTo(34,22);g.lineTo(39,32)});
  g.globalAlpha=.4;fill(g,"#5b2f38",g=>{g.moveTo(-54,18);g.bezierCurveTo(-48,54,-28,63,0,63);g.bezierCurveTo(28,63,48,54,54,18);g.bezierCurveTo(38,34,28,28,0,27);g.bezierCurveTo(-28,28,-38,34,-54,18)});g.globalAlpha=1},
 hat(g,e,t){const p=g=>{g.moveTo(-54,-30);g.bezierCurveTo(-66,-66,-30,-88,8,-84);g.bezierCurveTo(48,-82,66,-56,56,-30);g.quadraticCurveTo(0,-46,-54,-30)};fill(g,"#7c8a4a",p);half(g,p,"#4c5a34",-14);line(g,"#4c5a3499",3,g=>{for(const x of[6,24,42]){g.moveTo(x-8,-82);g.quadraticCurveTo(x+2,-60,x,-38)}g.moveTo(-6,-60);g.quadraticCurveTo(26,-66,58,-54)});dot(g,"#a9b86a",4,-84,6,4);
  fill(g,"#3a4629",g=>{g.moveTo(-58,-27);g.quadraticCurveTo(0,-54,62,-27);g.quadraticCurveTo(44,-22,0,-32);g.quadraticCurveTo(-42,-22,-58,-27)});fill(g,"#667539",g=>{g.moveTo(-10,-41);g.quadraticCurveTo(38,-42,62,-27);g.quadraticCurveTo(34,-34,-10,-34)})},
 over(g,e,t){const cry=cl((-e.c-.45)*2.500)*cl((.95-e.ol)*3),k=e.supper_arm,G=(x,y,s,r)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,1);dot(g,"#7d1230",-2,2,41,39);dot(g,s>0?"#e53a4f":"#b3213f",0,0,37,36);if(s>0)fill(g,"#ff7d84",g=>g.ellipse(12,-14,13,9,.5,0,T));line(g,"#7d1230",4,g=>{g.moveTo(-26,-6);g.quadraticCurveTo(-8,-2,-10,18)});dot(g,s>0?"#e53a4f":"#b3213f",-24,2,13,17,-.4);fill(g,"#fff3e2",g=>rr(g,-25,30,50,20,7));fill(g,"#cdb0a6",g=>rr(g,-25,30,18,20,7));line(g,"#7d1230",3,g=>{g.moveTo(-4,36);g.lineTo(12,44);g.moveTo(12,36);g.lineTo(-4,44)});g.restore()};
  const q=cry*4*sin(t*9);for(const s of[-1,1]){let turn=0,x=mix(92,s>0?36:54,cry),y=mix(118,26,cry)+q*s;if(k>3.200&&s==(e.px<0?-1:1)){x=mix(x,182,cl(k-3));y=mix(y,56,cl(k-3));turn=s*1.350*cl(k-3)}else if(k>.1){const u=cl(k);if(k>2.500||s>0){x=mix(x,s>0?30:70,u);y=mix(y,[118,112,my_(k,46),-30][min(3,round(k))]||112,u)}}
   sleeve(g,"#2f69b8","#1c3f80",s*104,166,s*(x+4),y+44,46,s*-26,s>0?"#7db0ee":0);G(s*x,y,s,s*(-.12-cry*.5)+turn)}}};
const my_=(k,y)=>y;

cast.baron={n:"Baron Crumb",skin:"#fbbfa8",sh:"#d07a7c",li:"#ffe2cd",tw:68,jw:72,hh:128,brow:"#fff",bw:11,my:54,nose:"bulb",pitch:75,s:138,top:285,up:0,
 wear(g,e,t){suit(g,"#3a2c4e","#211733","#6d5b8c",138);fill(g,"#fffaf0",g=>{g.moveTo(-36,-108);g.lineTo(36,-108);g.lineTo(44,340);g.lineTo(-44,340)});fill(g,"#cdbccc",g=>{g.moveTo(-36,-108);g.lineTo(-10,-108);g.lineTo(-16,340);g.lineTo(-44,340)});
  for(const s of[-1,1])fill(g,s<0?"#211733":"#3a2c4e",g=>{g.moveTo(34*s,-110);g.lineTo(80*s,-84);g.lineTo(62*s,-58);g.lineTo(34*s,60);g.lineTo(100*s,60);g.lineTo(100*s,-90)});line(g,"#6d5b8c",3,g=>{g.moveTo(36,-108);g.lineTo(80,-84);g.lineTo(62,-58);g.lineTo(35,60)});
  inside(g,g=>trunk(g,138),g=>{poly(g,"#8c1f3f",74,-120,104,-108,-60,140,-100,140);poly(g,"#cc3a55",84,-116,104,-108,-60,140,-76,140)});
  for(const[x,y,c]of[[72,-22,"#dca04a"],[96,-12,"#dbe4ee"]]){fill(g,x<80?"#1f8a86":"#cc3a55",g=>{g.moveTo(x-8,y-18);g.lineTo(x+8,y-18);g.lineTo(x,y)});dot(g,c,x,y+8,10);twinkle(g,"#fff",x+2,y+5,5)}
  /* napkin bib */fill(g,"#fff6e6",g=>{g.moveTo(-54,-96);g.quadraticCurveTo(0,-70,54,-96);g.quadraticCurveTo(62,-20,30,26);g.quadraticCurveTo(0,50,-30,26);g.quadraticCurveTo(-62,-20,-54,-96)});fill(g,"#dcc6c0",g=>{g.moveTo(-54,-96);g.quadraticCurveTo(-34,-86,-18,-84);g.quadraticCurveTo(-34,-20,-14,36);g.lineTo(-30,26);g.quadraticCurveTo(-62,-20,-54,-96)});for(const[x,y,r]of[[8,-20,13],[24,0,7],[-10,6,6],[18,-42,5]])dot(g,"#e8763a",x,y,r,r*.85)},
 back(g){for(const s of[-1,1])for(const[x,y,r]of[[62,-20,15],[70,2,18],[68,26,17],[58,46,14]])fluff(g,s<0?"#cdb7c6":"#fffaf2",x*s,y,r+3,9,x+y,.2)},
 front(g,e,t){const m=e.o*9,k=e.c*4;for(const s of[-1,1]){const p=g=>{g.moveTo(0,14);g.bezierCurveTo(22*s,6,52*s,12,68*s,34-m*.4-k);g.bezierCurveTo(74*s,44,72*s,54,60*s,56-m*.4);g.bezierCurveTo(44*s,62-m*.6,16*s,60-m*.3,0,40)};fill(g,s<0?"#cdb7c6":"#fffaf2",p)}line(g,"#b79fb4",3,g=>{for(const s of[-1,1])for(const q of[16,30,44]){g.moveTo(q*s,24);g.quadraticCurveTo((q+8)*s,36,(q+6)*s,50-m*.4)}});
  /* monocle */line(g,BR[0],7,g=>g.arc(22,-13,21,0,T));line(g,BR[1],4.500,g=>g.arc(22,-13,21,0,T));line(g,"#ffffffcc",3,g=>g.arc(22,-13,14,-2.300,-1.500));line(g,BR[1],2.500,g=>{g.moveTo(42,-6);g.quadraticCurveTo(66,40,60,96)});
  line(g,this.li,6,g=>{g.moveTo(16,-62);g.quadraticCurveTo(36,-58,46,-42)});line(g,this.sh,3,g=>{g.moveTo(-14,-54);g.quadraticCurveTo(0,-58,14,-54)})},
 hat(g,e,t){const w=this.wet;if(!w)return;/* what is left of the soup */
  fill(g,"#e8763a",g=>{g.moveTo(-58,-34);g.bezierCurveTo(-54,-66,-24,-74,4,-72);g.bezierCurveTo(36,-72,58,-52,60,-32);const d=(x,l)=>g.quadraticCurveTo(x+5,-38+l+sin(t*2+x)*2,x,-40+l*.2);g.quadraticCurveTo(54,-16,50,-34);d(34,8);g.quadraticCurveTo(28,-52,18,-50);g.quadraticCurveTo(12,-26,6,-50);d(-20,10);g.quadraticCurveTo(-34,-52,-38,-42);g.quadraticCurveTo(-46,-6,-50,-38)});
  line(g,"#ffb067",4,g=>{g.moveTo(14,-64);g.quadraticCurveTo(38,-62,48,-46)});line(g,"#ffe7b0",6,g=>{g.moveTo(-40,-60);g.bezierCurveTo(-30,-92,-6,-54,0,-74);g.bezierCurveTo(6,-94,28,-60,34,-78)});dot(g,"#ff9a3c",20,-74,11,8,.3);dot(g,"#ffd08a",22,-76,6,4,.3);
  fill(g,"#4fa35a",g=>{for(const[x,y]of[[-22,-80],[-13,-88],[-6,-78]]){g.moveTo(x+8,y);g.arc(x,y,8,0,T)}});line(g,"#2f6b40",3,g=>{g.moveTo(-14,-70);g.lineTo(-14,-84)})},
 over(g,e,t){reach(g,e,{s:138,c:"#3a2c4e",d:"#1a1129",l:"#6d5b8c",skin:this.skin,sh:this.sh,cuff:"#fffaf0",side:1,my:54,r:20,w:42})}};
for(const k in cast)cast[k].key=k;
Supper.cast=cast;
/* ---------- expressions ---------- */
/* how long an actor has been in its mood */
const age=a=>{const q=a.sup_;if(!q||q.m!==a.mood)a.sup_={m:a.mood,at:t};return t-a.sup_.at};
const sayF=(g,s,x,y,z,r,c)=>word(g,s,x,y,z,c,{r,w:z*.26,line:INK});
const FACE={
 /* swoon, hand on brow, then gone */
 faint:(T1,q)=>q<.55?{ol:1.150,or:1.150,px:0,py:-1.200,pup:.55,lid:0,o:.35,c:-.4,mw:14,bl:1.300,bR:1.300,ba:-1,sw:1,supper_arm:3,hx:sin(q*13)*7,tilt:sin(q*13)*.12}:{ol:0,or:0,c:-.35,o:.32,mw:15,bl:1.100,bR:1.100,ba:-1,tng:.55,sw:.4,supper_arm:3,tilt:.16},
 /* propped up again, not entirely with us */
 prop:T1=>({ol:.5+.12*sin(T1*2),or:.9,px:sin(T1*1.700),py:cos(T1*1.700),pup:.6,lid:.3,c:.5,o:.12,mw:20,sk:.8,tng:.7,bl:.9,bR:.2,tilt:sin(T1*1.300)*.22,hx:sin(T1*1.300)*8,hy:6,blush:.7}),
 /* caught in a clash: a gulp, then a grin that doesn't fit */
 crack:(T1,q)=>q<.42?{ol:1.350,or:1.350,pup:.4,px:0,py:0,lid:0,o:0,c:-.15,mw:7,bl:1.500,bR:1.500,sw:1,hy:-8}:{ol:1.300,or:.62+.34*(sin(T1*23)>.2?1:0),pup:.42,px:sin(T1*7)*.5,py:0,lid:0,c:.75,o:.62,grin:1,mw:31+sin(T1*31)*1.500,bl:1.500,bR:-.5+(sin(T1*23)>.2?.7:0),ba:-.7,sw:1,blush:1,hx:sin(T1*46)*2.200,hy:4,tilt:-.09},
 /* the smug alibi */
 alibi:T1=>({lid:.5,c:.85,mw:23,sk:.85,bl:.1,bR:1.350,px:-.2,py:-.1,tilt:.15+sin(T1*1.700)*.035,hy:-6,supper_arm:1}),
 /* trying very hard not to laugh */
 snort:T1=>({ol:.42,or:.42,lid:.1,px:-.7,py:.2,c:.75+.3*sin(T1*21),mw:10+2*abs(sin(T1*19)),o:0,blush:1,bl:1,bR:1,ba:-.5,hy:abs(sin(T1*17))*-5,hx:sin(T1*37)*1.800,tilt:0,supper_arm:2,sw:.3}),
 /* the thousand-yard stare */
 stare:T1=>({px:0,py:-.05,pup:.36,ol:1.180,or:1.180,lid:0,c:-.12,mw:15,o:.05,bl:.15,bR:.15,ba:-.35,hy:4,tilt:0}),
 gasp:T1=>({o:1,mw:14,c:-.1,ol:1.400,or:1.400,pup:.45,lid:0,bl:1.600,bR:1.600,hy:-12,supper_arm:1}),
 weep:T1=>({c:-1,o:.55+.2*sin(T1*9),mw:21,ol:.18,or:.18,bl:.7,bR:.7,ba:-1.300,blush:1,hy:3+abs(sin(T1*9))*-5,tilt:sin(T1*2.200)*.08,hap:0}),
 point:(T1,q,a)=>({ba:1.200,bl:-.2,bR:-.2,lid:.12,c:-.5,o:.55+.2*sin(T1*15),mw:24,px:a&&a.look?a.look[0]:1,py:0,blush:.7,hx:(a&&a.look&&a.look[0]<0?-1:1)*7,tilt:sin(T1*15)*.03,supper_arm:4}),
 side:T1=>({px:1.150,py:.05,lid:.42,ol:1,or:1,c:-.1,mw:15,sk:.7,bl:.1,bR:.8,tilt:-.06}),
 note:T1=>({px:-.6,py:.85+.3*sin(T1*5),lid:.05,c:1,o:.22,mw:24,bl:1.100,bR:1.100,blush:.5,tilt:-.1,hy:abs(sin(T1*8))*-2,supper_arm:1}),
 innocent:T1=>({px:.8,py:-1.100,lid:.05,c:.1,mw:6,o:.24+.08*sin(T1*9),bl:1.200,bR:1.200,ba:-.3,tilt:-.12+sin(T1*2.400)*.05,hx:sin(T1*2.400)*5}),
 sulk:T1=>({px:-.9,py:.3,lid:.4,c:-1,mw:18,ba:1,bl:-.3,bR:-.3,blush:.9,tilt:-.12,hx:-6,hy:7}),
 /* the Baron, before and after */
 soup:T1=>({ol:0,or:0,c:.35,o:.2+.2*sin(T1*2),mw:14,hy:20+sin(T1*2)*4,tilt:.12,bl:-.3,bR:-.3}),
 wake:(T1,q)=>q<.5?{ol:0,or:0,c:-.2,mw:14,o:0,bl:.2,bR:.2,tilt:.16,hy:12}:q<1.150?{ol:0,or:1.350,pup:.5,c:-.2,mw:13,o:.1,bl:0,bR:1.700,tilt:.12,hy:0}:q<1.900?{ol:1.350,or:1.350,pup:.45,lid:0,c:0,o:.35,mw:14,bl:1.500,bR:1.500,hy:-12,px:sin(q*9)*.8}:{c:1,o:.7,mw:28,ol:1.050,or:1.050,lid:0,bl:1,bR:1,blush:.8,hy:abs(sin(T1*6))*-6,tilt:sin(T1*3)*.07,supper_arm:1}
};
for(const k in FACE){EMO["supper_"+k]=q=>FACE[k](t,q);MOODS["supper_"+k]=(T1,a)=>FACE[k](T1,age(a),a)}
const NOTES=(g,x,y,z,c)=>{dot(g,c,x,y,z,z*.75,-.4);line(g,c,z*.42,g=>{g.moveTo(x+z*.85,y-z*.2);g.lineTo(x+z*.85,y-z*3);g.quadraticCurveTo(x+z*1.200,y-z*2.200,x+z*2,y-z*1.900)})};
const FXS={
 faint(g,c,q){for(let i=0;i<5;i++){const a=q*3.600+i*T/5,y=-196-c.hh*.62+sin(a)*13,x=cos(a)*62;g.globalAlpha=(sin(a)<-.2?.45:1);i%2?twinkle(g,"#ffd98a",x,y,13):(dot(g,"#9fe3ff",x,y,6),poly(g,"#9fe3ff",x-5,y-2,x-13,y-9-3*sin(q*22),x-1,y-5),poly(g,"#ffc94d",x+5,y-2,x+11,y,x+5,y+2))}g.globalAlpha=1},
 crack(g,c,q){if(q<.42)return;const k=ez((q-.42)/.18),j=calm?0:sin(q*46)*1;g.save();g.translate(j,-196);for(const[col,w]of[["#fff6e6",6.500],[INK,3.200]])line(g,col,w,g=>{const P=[[c.tw*.34,-c.hh*.5],[c.tw*.12,-c.hh*.34],[c.tw*.5,-c.hh*.2],[c.tw*.3,-c.hh*.02],[c.tw*.66,c.hh*.1],[c.tw*.52,c.hh*.24]];g.moveTo(...P[0]);P.forEach((p,i)=>{if(i/5<=k)g.lineTo(...p)});if(k>.6){g.moveTo(...P[2]);g.lineTo(c.tw*.86,-c.hh*.24);g.moveTo(...P[3]);g.lineTo(c.tw*.06,c.hh*.04)}});g.restore();
  for(const s of[-1,1])for(let i=0;i<2;i++){const f=(q*1.700+i*.5)%1;g.globalAlpha=(1-f)*.9;dot(g,"#fff",s*(c.tw+20+f*30),-210-f*20,5+f*10)}g.globalAlpha=1},
 alibi(g,c,q){const s=min(1,back_(q/.35)),slip=q>1.700?sin(min(1,(q-1.700)*1.400)*PI*.5)*.42:0,y=-196-c.hh*.5-30;g.save();g.translate(c.tw*.7*(slip?1:0)*slip,y-44+slip*26+sin(q*2.500)*3);g.rotate(slip);g.scale(s,s);line(g,BR[0],12,g=>g.ellipse(0,0,40,11,0,0,T));line(g,"#ffe89a",7,g=>g.ellipse(0,0,40,11,0,0,T));g.restore();const w=9+5*abs(sin(q*4));twinkle(g,"#fff",c.tw+20,-222,w)},
 snort(g,c,q){for(const s of[-1,1]){const r=9+3*abs(sin(q*17));dot(g,s<0?c.sh:c.skin,s*(c.jw*.6),-196+c.my-4,r);dot(g,"#ff7f95",s*(c.jw*.6),-196+c.my-4,r*.55)}for(let i=0;i<3;i++){const f=(q*.9+i*.33)%1;g.save();g.globalAlpha*=sin(f*PI);sayF(g,["PFF","HNN","PFFT"][i],[84,-80,92][i]+f*14*(i==1?-1:1),-176-f*40,17,[.18,-.2,.1][i],"#ffd98a");g.restore()}},
 stare(g,c,q){const a=cl(q/.6);g.save();g.globalAlpha*=a*.55;inside(g,g=>{g.translate(0,-196);headPath(g,c);g.translate(0,196)},g=>{line(g,"#4a3a80",3.200,g=>{for(let i=-5;i<6;i++){g.moveTo(i*c.tw*.19,-196-c.hh*.6);g.lineTo(i*c.tw*.19,-196-c.hh*.2-(i&1?9:0))}})});g.restore();g.save();g.globalAlpha*=a;for(const s of[-1,1])for(let i=0;i<3;i++){const f=(q*.35+i*.33+(s>0?.2:0))%1;dot(g,"#fff",s*21+sin(f*9+i)*5,-222+f*24,1.700)}g.restore()},
 gasp(g,c,q){const k=cl(q/.16);line(g,"#fff",5,g=>{for(let i=0;i<9;i++){const a=PI*(1.060+i*.11),r=c.hh*.72+16+(1-k)*-30+sin(q*20+i)*3;g.moveTo(cos(a)*r,-196+sin(a)*r);g.lineTo(cos(a)*(r+18*k),-196+sin(a)*(r+18*k))}})},
 weep(g,c,q){for(const s of[-1,1]){for(let i=0;i<5;i++){const f=(q*1.100+i*.2+(s>0?.1:0))%1,x=s*(24+f*62),y=-212-sin(f*PI)*40+f*62;g.globalAlpha=1-f*f;fill(g,"#7fdcff",g=>{g.moveTo(x,y-11);g.quadraticCurveTo(x+8,y+2,x,y+7);g.quadraticCurveTo(x-8,y+2,x,y-11)});dot(g,"#e6fbff",x+1.500,y+1,2)}}g.globalAlpha=1},
 point(g,c,q){for(const s of[-1,1])for(let i=0;i<3;i++){const f=(q*1.500+i*.33)%1;g.globalAlpha=(1-f)*.9;dot(g,"#fff",s*(c.tw+12+f*34),-214-f*26,5+f*10)}g.globalAlpha=1},
 note(g,c,q){for(let i=0;i<3;i++){const f=(q*.6+i*.33)%1;g.save();g.globalAlpha*=sin(f*PI);g.translate(-c.tw-18-f*34,-150-f*92);g.rotate(sin(q*2+i)*.3);fill(g,"#fff6e6",g=>rr(g,-13,-9,26,18,3));line(g,"#b08a94",2,g=>{for(const y of[-4,0,4]){g.moveTo(-8,y);g.lineTo(y?8:3,y)}});g.restore()}},
 innocent(g,c,q){for(let i=0;i<3;i++){const f=(q*.42+i*.33)%1;g.save();g.globalAlpha*=sin(f*PI);NOTES(g,30+f*58+sin(q*3+i)*7,-160-f*80,7.500,INK);NOTES(g,29+f*58+sin(q*3+i)*7,-162-f*80,6,["#ffd98a","#8ff0cb","#ff93b8"][i]);g.restore()}},
 sulk(g,c,q){const y=-196-(c.top-196)*.86-34,k=cl(q/.4);g.save();g.translate(sin(q*1.200)*6,y);g.scale(k,k);for(const[x,Y,r]of[[-34,4,18],[-10,-8,24],[20,-4,22],[40,6,15]])dot(g,"#59608a",x,Y+3,r+3);for(const[x,Y,r]of[[-34,4,16],[-10,-8,22],[20,-4,20],[40,6,13]])dot(g,"#a6b0d2",x,Y,r);g.globalAlpha*=.9;line(g,"#7fdcff",4,g=>{for(let i=0;i<5;i++){const f=(q*1.600+i*.37)%1,x=-34+i*17;g.moveTo(x-f*4,24+f*34);g.lineTo(x-2-f*4,32+f*34)}});g.restore()},
 wake(g,c,q){if(q<1.900)return;for(let i=0;i<4;i++){const f=(q*.7+i*.25)%1;g.globalAlpha=sin(f*PI);twinkle(g,i%2?"#ffd98a":"#fff",[-96,96,-70,80][i],-230-f*60,9+i*2)}g.globalAlpha=1},
 soup(g,c,q){for(let i=0;i<3;i++){const f=(q*.35+i*.33)%1;g.save();g.globalAlpha*=sin(f*PI);sayF(g,"Z",66+f*46,-226-f*80,17+f*20,.15,"#ffe2a0");g.restore()}}
};
for(const k in FXS)FX["supper_"+k]=(g,c,q)=>{FXS[k](g,c,q)};
const FACES=Object.keys(FACE).map(k=>"supper_"+k);
/* ---------- the dining car ----------
   Back to front: blizzard, wall (one still picture), suspects, veil, lamp, the one being asked, table (still), candles, cards, the Baron. */
const TOP=-126;/* far edge of the table */
/* where n people sit. More than fit side by side: every second one stands behind */
const spots=n=>{const gap=min(132,(HW*2-(n>4?112:100))/(n-1||1)),two=gap<82;return Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*gap,y:TOP+8-(two&&i%2?54:0),s:two?(i%2?.5:.55):min(.62,gap/160),back:two&&i%2}))};
const BAY=214,WINX=74,WT=-352,WB=-196;
const bays=f=>{const n=Math.ceil(HW/BAY)+1;for(let i=-n;i<=n;i++)f(i*BAY)};
const outside=g=>{
 fill(g,lg(g,0,WT,0,WB,"#1d2b4c","#5c7596"),g=>g.rect(-HW-5,WT-20,HW*2+10,WB-WT+30));
 const o=dist*.35;fill(g,"#8ba1ba",g=>{g.moveTo(-HW-9,WB+9);for(let x=-HW-9;x<=HW+20;x+=22)g.lineTo(x,WB-34-18*sin((x+o)*.013)-9*sin((x+o)*.031));g.lineTo(HW+20,WB+9)});
 const q=dist*1.100,G=74;fill(g,"#22364a",g=>{for(let i=floor((q-HW)/G)-1;i<(q+HW)/G+1;i++){const x=i*G-q+hash(i)*40,z=30+hash(i+9)*34;g.moveTo(x-z*.42,WB+4);g.lineTo(x,WB-z*1.500);g.lineTo(x+z*.42,WB+4)}});
 fill(g,"#e4eef7",g=>{g.moveTo(-HW-9,WB+9);for(let x=-HW-9;x<=HW+20;x+=26)g.lineTo(x,WB-9-5*sin((x+q)*.04));g.lineTo(HW+20,WB+9)});
 g.fillStyle="#ffffffd9";const W=HW*2+40,n=calm?26:64;for(let i=0;i<n;i++){const z=1+hash(i)*2.200,sp=calm?20:190+z*70,x=W-((hash(i+50)*W+t*sp)%W)-HW-20,y=WT+((hash(i+90)*170+t*(22+z*24)+sin(t+i)*6)%166);g.fillRect(x,y,z*(calm?1.200:3.600),z)}
};
const wallPic=layer(g=>{
 const L=HW+6,hole=g=>bays(x=>rr(g,x-WINX,WT,WINX*2,WB-WT,16));
 g.beginPath();g.rect(-L,-H-10,L*2,H+90);hole(g);g.fillStyle="#174a3e";g.fill("evenodd");
 g.save();g.beginPath();g.rect(-L,-H-10,L*2,H+90);hole(g);g.clip("evenodd");
 fill(g,"#0f3730",g=>g.rect(-L,-H-10,L*2,H+WT-8));for(const[y,h,c]of[[WT-26,6,BR[0]],[WT-25,3,BR[1]],[WB+20,8,BR[0]],[WB+20,3,BR[2]]])box(g,c,-L,y,L*2,h);
 box(g,"#5a1c2a",-L,WB+28,L*2,200);for(let x=-Math.ceil(L/36)*36;x<L;x+=36){box(g,"#74263a",x,WB+28,15,200);box(g,"#481320",x+32,WB+28,4,200)}
 bays(x=>{const m=x+BAY/2;box(g,"#103b33",m-27,WT-20,54,WB-WT+40);box(g,"#1f5d4e",m-23,WT-16,46,WB-WT+32);box(g,"#2b7361",m+17,WT-16,6,WB-WT+32);line(g,BR[1],2,g=>rr(g,m-17,WT-8,34,WB-WT+16,17));
  /* sunburst, very 1931 */line(g,BR[1],2.500,g=>{for(let i=-3;i<=3;i++){g.moveTo(m,WB-4);g.lineTo(m+i*4.200,WB-44+abs(i)*5)}});
  line(g,BR[0],5,g=>{g.moveTo(m,-262);g.lineTo(m,-280)});fill(g,BR[1],g=>{g.moveTo(m-7,-262);g.lineTo(m+7,-262);g.lineTo(m,-250)});fill(g,"#fff0c4",g=>{g.moveTo(m-17,-318);g.lineTo(m+17,-318);g.lineTo(m+11,-280);g.lineTo(m-11,-280)});fill(g,"#ffd98a",g=>{g.moveTo(m-17,-318);g.lineTo(m-4,-318);g.lineTo(m-3,-280);g.lineTo(m-11,-280)})});
 g.restore();bays(x=>{line(g,"#0b2a25",11,g=>rr(g,x-WINX,WT,WINX*2,WB-WT,16));line(g,BR[1],4,g=>rr(g,x-WINX,WT,WINX*2,WB-WT,16));
  for(const s of[-1,1]){fill(g,s<0?"#6e1a31":"#8f2742",g=>{g.moveTo(x+s*(WINX+4),WT-4);g.lineTo(x+s*(WINX-34),WT-4);g.quadraticCurveTo(x+s*(WINX-34),WT+70,x+s*(WINX-6),WT+100);g.lineTo(x+s*(WINX-14),WB+4);g.lineTo(x+s*(WINX+4),WB+4)});line(g,"#541125",2.500,g=>{for(const d of[8,20]){g.moveTo(x+s*(WINX-d),WT);g.quadraticCurveTo(x+s*(WINX-d),WT+60,x+s*(WINX-4),WT+98)}});line(g,BR[1],5,g=>{g.moveTo(x+s*(WINX-9),WT+100);g.lineTo(x+s*(WINX+4),WT+100)})}
  fill(g,"#7a1f37",g=>{g.moveTo(x-WINX-4,WT-8);g.lineTo(x+WINX+4,WT-8);g.lineTo(x+WINX+4,WT+13);for(let i=6;i>0;i--){const X=x-WINX-4+(i-.5)*(WINX*2+8)/6;g.quadraticCurveTo(X,WT+28,X-(WINX+4)/6,WT+13)}})});
});
const linen=layer(g=>{
 const L=HW+6;fill(g,"#cdb9a4",g=>g.rect(-L,TOP-4,L*2,8));fill(g,"#fbf3e3",g=>g.rect(-L,TOP,L*2,1000));fill(g,"#efe0c8",g=>g.rect(-L,TOP,L*2,9));
 g.globalAlpha=.6;for(let i=-9;i<10;i++)fill(g,"#e9d9c1",g=>{const x=i*70+hash(i+20)*26;g.moveTo(x,TOP+12);g.lineTo(x+7,TOP+12);g.lineTo(x*2.650+86,900);g.lineTo(x*2.650-20,900)});g.globalAlpha=1;fill(g,lg(g,0,30,0,190,"rgba(120,84,62,0)","rgba(120,84,62,.42)"),g=>g.rect(-L,30,L*2,900));
 const plate=(x,y,k)=>{dot(g,"#cbb39c",x+2,y+4,36*k,11*k);dot(g,"#fffdf6",x,y,36*k,11*k);line(g,"#1d6152",2*k,g=>g.ellipse(x,y,31*k,9*k,0,0,T));dot(g,"#e9ddcd",x,y+1,23*k,6.500*k);
  for(let i=0;i<4;i++)line(g,i%2?SIL[0]:SIL[1],2.600*k,g=>{g.moveTo(x-(42+i*6)*k,y-8*k);g.lineTo(x-(45+i*6.500)*k,y+11*k)});for(let i=0;i<2;i++)line(g,SIL[0],2.600*k,g=>{g.moveTo(x+(42+i*6)*k,y-8*k);g.lineTo(x+(45+i*6.500)*k,y+11*k)})};
 const glass=(x,y,c)=>{line(g,"#b9c8d6",2.500,g=>{g.moveTo(x,y);g.lineTo(x,y-16);g.moveTo(x-7,y);g.lineTo(x+7,y)});fill(g,"#dbe8f0cc",g=>{g.moveTo(x-9,y-38);g.lineTo(x+9,y-38);g.quadraticCurveTo(x+9,y-16,x,y-16);g.quadraticCurveTo(x-9,y-16,x-9,y-38)});fill(g,c,g=>{g.moveTo(x-8.500,y-30);g.lineTo(x+8.500,y-30);g.quadraticCurveTo(x+7,y-17,x,y-17);g.quadraticCurveTo(x-7,y-17,x-8.500,y-30)})};
 for(const s of[-1,1])for(let x=150;x<L+60;x+=128){plate(s*x,-66,.95);glass(s*(x-52),-76,s<0?"#9c1f3a":"#e0b252")}
 for(const s of[-1,1])for(const x of[116,376]){/* candlestick */fill(g,BR[0],g=>g.ellipse(s*x,-88,15,5,0,0,T));line(g,BR[1],5,g=>{g.moveTo(s*x,-90);g.lineTo(s*x,-112)});dot(g,BR[2],s*x,-112,8,3);box(g,"#fff6e0",s*x-4,-140,8,28);box(g,"#dcc9a8",s*x-4,-140,3,28)}
});
const flames=g=>{for(const s of[-1,1])for(const x of[116,376]){if(x>HW+20)continue;const f=sin(t*9+x+s)*1.500+sin(t*14+s)*1;glow(g,"rgba(255,206,120,.34)",s*x,-150,62);fill(g,"#ffb03a",g=>{g.moveTo(s*x+f,-166);g.quadraticCurveTo(s*x+7,-148,s*x,-141);g.quadraticCurveTo(s*x-7,-148,s*x+f,-166)});dot(g,"#fff6d0",s*x,-147,2.500,4)}};
/* face down, from behind. k: how long he has been in there */
const inSoup=(g,S)=>{
 const b=calm?0:sin(t*1.900),z=(t*.300)%1;
 dot(g,"#c9b096",3,-90,96,25);dot(g,"#fffdf6",0,-95,94,25);line(g,"#1d6152",3,g=>g.ellipse(0,-95,87,21,0,0,T));dot(g,"#b8501f",0,-94,76,17);dot(g,"#e8763a",0,-93,74,15);
 for(const[x,y]of[[-56,-96],[58,-91],[44,-100]])dot(g,"#4fa35a",x,y+b*.6,5,3);line(g,"#ffe7b0",4,g=>{g.moveTo(-66,-92);g.quadraticCurveTo(-56,-101,-50,-91)});
 const q=(t*.900)%1;for(const s of[-1,1])line(g,"#ffb067",2.500,g=>g.ellipse(0,-94,48+q*20,9+q*4,0,s>0?-.7:PI-.7,s>0?.7:PI+.7));
 for(const s of[-1,1]){dot(g,s<0?"#d07a7c":"#fbbfa8",s*49,-80+b,10,13);dot(g,"#b35f66",s*50,-79+b,4.500,7);for(const[x,y,r]of[[52,-62,14],[43,-50,16]])fluff(g,s<0?"#cdb7c6":"#fffaf2",s*x,y+b,r,8,x+y,.2)}
 dot(g,"#d07a7c",0,-80+b,44,38);inside(g,g=>g.ellipse(0,-80+b,44,38,0,0,T),g=>{dot(g,"#fbbfa8",8,-84+b,44,38);dot(g,"#ffe2cd",18,-98+b,13,7,.4);line(g,"#d07a7c",3,g=>{g.moveTo(-15,-58+b);g.quadraticCurveTo(0,-53+b,15,-58+b)})});
 for(let i=-3;i<4;i++)fluff(g,i<0?"#cdb7c6":"#fffaf2",i*11,-48+b+abs(i)*-2,11,7,i,.25);
 /* the back of a very good dinner jacket */
 const p=g=>{g.moveTo(-126,90);g.bezierCurveTo(-122,0,-82,-34,-30,-42+b*2);g.lineTo(30,-42+b*2);g.bezierCurveTo(82,-34,122,0,126,90);g.closePath()};fill(g,"#3a2c4e",p);inside(g,p,g=>{fill(g,"#211733",g=>{g.moveTo(-130,90);g.lineTo(-130,-50);g.lineTo(-52,-50);g.quadraticCurveTo(-84,10,-70,90)});line(g,"#6d5b8c",6,g=>{g.moveTo(34,-40+b*2);g.bezierCurveTo(84,-32,122,2,125,90)});line(g,"#211733",3,g=>{g.moveTo(0,-36);g.lineTo(2,90)})});fill(g,"#fffaf0",g=>{g.moveTo(-30,-42+b*2);g.quadraticCurveTo(0,-30+b*2,30,-42+b*2);g.quadraticCurveTo(0,-50+b*2,-30,-42+b*2)});
 /* one arm on the table, spoon still ready */
 sleeve(g,"#3a2c4e","#211733",96,24,120,-34,34,-14,"#6d5b8c");dot(g,"#fffaf0",120,-42,17,9);dot(g,"#fbbfa8",122,-56,15,13);line(g,SIL[0],5,g=>{g.moveTo(122,-58);g.lineTo(131,-104)});dot(g,SIL[1],133,-114,9,13,.2);line(g,"#d07a7c",2.500,g=>{for(const x of[115,122,129]){g.moveTo(x,-64);g.lineTo(x,-55)}});
 for(let i=0;i<3;i++){const f=(z+i/3)%1;g.save();g.globalAlpha*=sin(f*PI);word(g,"Z",-64-f*46,-104-f*88,15+f*22,"#ffe2a0",{r:-.15,w:5,line:INK});g.restore()}
 const e=(t*.500)%1;if(e<.6)dot(g,"#ffb067",-34,-94,3+e*10,2+e*7);
};
const cardsOf=(g,S,P)=>S.suspects.forEach((x,i)=>{if(x.gone)return;const p=P[i],X=p.x,Y=TOP+(p.back?15:31),n=["Countess","Butterfield","Chef","Dr Voss","Pearl","Miss Quince","Rook","Tig"][Supper.KEYS.indexOf(x.key)],W=n.length*6.200+14;fill(g,"#bfa587",g=>g.rect(X-W/2+2,Y-9,W,17));fill(g,"#fffdf6",g=>g.rect(X-W/2,Y-11,W,17));word(g,n,X,Y+2,13.500,"#1c2f2a",{w:0,font:'"Patrick Hand",cursive'})});
const kitty=(g,x,y)=>{const b=sin(t*2)*1;fill(g,"#2b2431",g=>{g.moveTo(x-22,y);g.quadraticCurveTo(x-26,y-34+b,x-12,y-42+b);g.lineTo(x-14,y-62+b);g.lineTo(x-5,y-54+b);g.lineTo(x+5,y-54+b);g.lineTo(x+14,y-62+b);g.lineTo(x+12,y-42+b);g.quadraticCurveTo(x+26,y-34+b,x+22,y)});line(g,"#2b2431",7,g=>{g.moveTo(x+18,y-4);g.quadraticCurveTo(x+44,y-6,x+38+sin(t*2.300)*6,y-32)});const o=(t%4)<.15?.5:5;for(const s of[-1,1]){dot(g,"#f2c66d",x+s*6,y-44+b,4,o);dot(g,"#2b2431",x+s*6,y-44+b,1.300,o)}};
/* the shape of somebody, cut out of black paper */
const cut={};const shape=k=>{if(!cut[k]){const c=cut[k]=document.createElement("canvas");c.width=640;c.height=860;const g=c.getContext("2d");g.setTransform(1.700,0,0,1.700,320,780);person(g,cast[k],{...BASE,hap:0,br:0,px:1},1);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="source-in";g.fillStyle="#120a14";g.fillRect(0,0,640,860)}return cut[k]};
const wrap=(g,s,x,y,W,z,c,lh=1.200)=>{g.font=`400 ${z}px "Patrick Hand",cursive`;const L=[];let q="";for(const v of s.split(" ")){const n=q?q+" "+v:v;if(g.measureText(n).width>W&&q){L.push(q);q=v}else q=n}L.push(q);L.forEach((l,i)=>word(g,l,x,y+(i-(L.length-1)/2)*z*lh,z,c,{w:0,font:'"Patrick Hand",cursive'}))};

const darkRoom=(g,S)=>{
 const q=t-S.dark.at,k=ez(q/.3)*ez((3.300-q)/.25),M=-H*.56,A=112,B=96;fill(g,`rgba(9,6,16,${.985*k})`,g=>g.rect(-HW-9,-H-20,HW*2+18,H+900));if(k<.3)return;g.save();g.globalAlpha*=k;
 fill(g,"#e8a64a",g=>rr(g,-A,M-B,A*2,B*2,18));inside(g,g=>rr(g,-A,M-B,A*2,B*2,18),g=>{glow(g,"rgba(255,240,190,.85)",0,M-10,150);
  const f=cl((q-.4)/2.600),x=calm?0:f<.4?mix(-230,-8,ez(f/.4)):f<.65?mix(-8,10,(f-.4)/.25):mix(10,240,ez((f-.65)/.35)),bob=calm?0:abs(sin(q*7))*-5;g.drawImage(shape(S.dark.key),x-88,M+B-196+bob,176,236);
  g.globalAlpha*=.5;for(let y=M-B;y<M+B;y+=17)box(g,"#8a4d1b",-A,y,A*2,2.500)});
 line(g,"#2a1a22",12,g=>rr(g,-A,M-B,A*2,B*2,18));line(g,BR[1],4,g=>rr(g,-A,M-B,A*2,B*2,18));
 const s=`THE ${Supper.COURSES[S.dark.c??0].toUpperCase()}`;word(g,s,0,M+B+34,24,"#ffe2a0",{w:7,line:"#120a14"});
 /* everybody else, wide awake */
 spots(S.suspects.length).forEach((p,i)=>{const b=((t+i*.7)%2.300)<.13?.6:7;for(const s of[-1,1]){dot(g,"#fff",p.x+s*8,-58-(p.back?22:0),6.500,b);if(b>1)dot(g,INK,p.x+s*8+sin(t*2+i)*1.500,-60-(p.back?22:0),3)}});g.restore();
};
const clashPic=(g,S)=>{
 const q=t-S.clash.at,k=min(1,back_(q/.24)),cy=-H*.5,R_=HW+H,sp=calm?0:t*.16;fill(g,"#8a1631",g=>g.rect(-HW-9,-H-20,HW*2+18,H+900));
 fill(g,"#c93650",g=>{for(let i=0;i<16;i++){const a=i*T/16+sp;g.moveTo(0,cy);g.lineTo(cos(a)*R_,cy+sin(a)*R_);g.lineTo(cos(a+T/32)*R_,cy+sin(a+T/32)*R_)}});
 let L=[S.clash.a,S.clash.b],tags=[S.clash.pa,S.clash.pb];if(L[0]>L[1]){L.reverse();tags.reverse()}const s=min(1,HW/235)*.98,X=min(HW*.52,170);
 L.forEach((i,j)=>{const d=j?1:-1,a=S.suspects[i].actor,x=d*(X+(1-k)*HW*1.200);g.save();g.beginPath();j?g.rect(6,-H-20,HW+20,H+900):g.rect(-HW-20,-H-20,HW+14,H+900);g.clip();fill(g,j?"#ffd98a30":"#1d615255",g=>g.rect(-HW-20,-H-20,HW*2+40,H+900));a.draw(g,x,-18+(a.ch.up||0)*-.2,s);g.restore();
  if(tags[j]){g.save();g.translate(x,-H+86);g.rotate(d*.05);const W=tags[j].length*11+26;fill(g,INK,g=>rr(g,-W/2-3,-19,W+6,37,9));fill(g,"#fffdf6",g=>rr(g,-W/2,-16,W,31,7));word(g,tags[j],0,7,17,"#9c1f3a",{w:0});g.restore()}});
 fill(g,"#fff6e6",g=>{const w_=9*k;[-H-20,-H*.82,-H*.63,-H*.45,-H*.27,-H*.1,80].forEach((y,i)=>g.lineTo((i%2?1:-1)*11-w_/2,y));[80,-H*.1,-H*.27,-H*.45,-H*.63,-H*.82,-H-20].forEach((y,i)=>g.lineTo((i%2?1:-1)*11+w_/2+(i%2?4:0),y))});
 const p=back_((q-.28)/.26);if(q>.28){g.save();g.translate(0,-88);g.rotate(-.05);g.scale(p,p);const z=min(33,HW*.150);word(g,"THAT DOESN'T",0,-14,z,"#fff6e6",{line:INK,w:z*.36});word(g,"ADD UP!",0,z*1.450,z*1.750,"#ffd15c",{line:INK,w:z*.42});g.restore()}
 if(q<.09)fill(g,"#fff6e6",g=>g.rect(-HW-9,-H-20,HW*2+18,H+900));
};
/* the silent film */
const film=(g,S)=>{
 const F=S.flash,q=t-F.at,a=(S.suspects.find(x=>x.key===F.key)||{}).actor;box(g,"#0d0b0a",-HW-9,-H-20,HW*2+18,H+900);const W=min(HW-10,250),Y0=-H+62,Y1=2,my=(Y0+Y1)/2;
 g.save();g.beginPath();rr(g,-W,Y0,W*2,Y1-Y0,14);g.clip();
 if(F.step==0||F.step==3){box(g,"#15110f",-W,Y0,W*2,Y1-Y0);for(const[d,w_]of[[14,3],[21,1.500]])line(g,"#e9dfca",w_,g=>rr(g,-W+d,Y0+d,W*2-d*2,Y1-Y0-d*2,12));for(const s of[-1,1])for(const y of[Y0+44,Y1-44])line(g,"#e9dfca",2,g=>{for(let i=-2;i<=2;i++){g.moveTo(0,y);g.lineTo(s*(22+i*i*-2),y+i*6)}});
  if(F.step==0){word(g,"DURING",0,my-14,24,"#f3ead6",{w:0});word(g,`THE ${Supper.COURSES[F.course].toUpperCase()}`,0,my+30,min(42,W*.19),"#f3ead6",{w:0})}else wrap(g,F.why||"",0,my+8,W*2-86,25,"#f3ead6")}
 else{
  /* a galley: tiles, pans, a stove, one important bowl */
  box(g,"#7f8a84",-W,Y0,W*2,Y1-Y0);for(let y=Y0,r=0;y<Y1;y+=24,r++)for(let x=-W-(r%2)*22;x<W;x+=44)box(g,(r+floor(x/44))%2?"#98a49d":"#a9b4ac",x+1,y+1,42,22);
  line(g,"#3a3531",5,g=>{g.moveTo(-W,Y0+34);g.lineTo(W,Y0+34)});for(let i=-3;i<=3;i++){const x=i*62,sw=calm?0:sin(t*1.400+i)*.1;g.save();g.translate(x,Y0+34);g.rotate(sw);line(g,"#2c2826",4,g=>{g.moveTo(0,0);g.lineTo(0,28)});dot(g,"#2c2826",0,44+abs(i)*2,17+abs(i)*2);dot(g,"#57504b",4,40+abs(i)*2,8);g.restore()}
  const s=min(.86,(Y1-Y0)/420),sneak=F.step==1,x=sneak?mix(-W-70,-34,ez(q/2.200)):-34,bob=sneak&&!calm&&q<2.200?abs(sin(q*6.500))*-15:0,rot=sneak&&!calm&&q<2.200?sin(q*6.500)*.07:0;
  if(a){g.save();g.translate(x,Y1-52+bob);g.rotate(rot);a.draw(g,0,0,s);g.restore()}
  box(g,"#4b433e",-W,Y1-58,W*2,80);box(g,"#c9bfae",-W,Y1-66,W*2,12);const bx=W*.46,by_=Y1-70;
  fill(g,"#f4eee0",g=>{g.moveTo(bx-52,by_-30);g.lineTo(bx+52,by_-30);g.quadraticCurveTo(bx+44,by_+4,bx,by_+4);g.quadraticCurveTo(bx-44,by_+4,bx-52,by_-30)});dot(g,"#9b8f80",bx,by_-30,52,11);dot(g,"#5d5147",bx,by_-28,45,8);for(let i=0;i<3;i++){const f=(t*.4+i/3)%1;g.globalAlpha=sin(f*PI)*.6;line(g,"#fff",4,g=>{const X=bx-20+i*20,Y=by_-42-f*50;g.moveTo(X,Y);g.quadraticCurveTo(X+9,Y-9,X,Y-18);g.quadraticCurveTo(X-9,Y-27,X,Y-36)});g.globalAlpha=1}
  word(g,"BARON",bx,by_-6,13,"#4b433e",{w:0});
  if(!sneak){/* the jug, the crime */const u=back_(q/.4),jx=bx-46,jy=by_-128+(1-u)*-70;fill(g,"#e9e1d2",g=>g.rect(bx-9,jy+30,9+sin(t*20),by_-30-jy-30));g.save();g.translate(jx,jy);g.rotate(.95+(calm?0:sin(q*5)*.05));fill(g,"#2c2826",g=>rr(g,-23,-33,46,66,10));fill(g,"#fffdf6",g=>rr(g,-17,-12,34,26,4));word(g,"Zz",0,8,17,"#2c2826",{w:0});line(g,"#2c2826",7,g=>g.arc(-25,0,15,1.600,4.700));g.restore();for(let i=0;i<4;i++){const f=(q*.8+i/4)%1;g.save();g.globalAlpha*=sin(f*PI);word(g,"Z",bx+20+f*30+i*6,by_-46-f*90,14+f*16,"#fff",{line:"#2c2826",w:4});g.restore()}}
 }
 g.globalCompositeOperation="saturation";box(g,"#808080",-W,Y0,W*2,Y1-Y0);g.globalCompositeOperation="multiply";box(g,"#f1dcb4",-W,Y0,W*2,Y1-Y0);g.globalCompositeOperation="source-over";
 g.fillStyle=g.createRadialGradient?(()=>{const v=g.createRadialGradient(0,my,H*.24,0,my,H*.72);v.addColorStop(0,"#0000");v.addColorStop(1,"#000d");return v})():"#0000";g.fillRect(-W,Y0,W*2,Y1-Y0);
 if(!calm){const n=floor(t*9);g.globalAlpha=.4;line(g,"#fff6e0",1.200,g=>{for(let i=0;i<2;i++){const x=(hash(n*.3+i*7)-.5)*W*2;g.moveTo(x,Y0);g.lineTo(x+3,Y1)}});for(let i=0;i<4;i++)dot(g,"#fff6e0",(hash(n+i*3)-.5)*W*2,Y0+hash(n+i*5)*(Y1-Y0),1.800);g.globalAlpha=1}
 g.restore();
};
let veil=0,iris=0,irisTo=0,lampX=0,sweep_=0;
const scene_=(g,dt,S)=>{
 if(S.flash){film(g,S);iris=9999;return}if(S.clash&&S.phase=="clash"){clashPic(g,S);return}
 const P=spots(S.suspects.length),acc=S.phase=="accuse",f=S.focus??-1,sp=acc&&S.spot==null&&f<0;
 outside(g);wallPic(g);if(!calm){const f_=(t%2.700)/2.700;g.globalAlpha=.07;fill(g,"#fff",g=>{const X=mix(HW+200,-HW-300,f_);g.moveTo(X,-H);g.lineTo(X+80,-H);g.lineTo(X+20,TOP);g.lineTo(X-60,TOP)});g.globalAlpha=1}
 const one=i=>{const x=S.suspects[i],p=P[i];if(x.gone)return;x.k=mix(x.k??0,i===f?1:0,1-exp(-dt*11));x.actor.draw(g,p.x,p.y-(cast[x.key]?.up||0)*p.s*.5-x.k*9,p.s*(1+x.k*.13))};
 const order=P.map((_,i)=>i).sort((a,b)=>(P[b].back?1:0)-(P[a].back?1:0));for(const i of order)if(i!==f)one(i);
 veil=mix(veil,acc?.66:f>=0?.4:0,1-exp(-dt*8));sweep_+=dt;const gx=f>=0?P[f].x:sp?(calm?0:sin(sweep_*1.700)*HW*.72):lampX;lampX=mix(lampX,gx,1-exp(-dt*(sp?30:14)));
 if(veil>.01){fill(g,`rgba(7,12,20,${veil})`,g=>g.rect(-HW-9,-H-20,HW*2+18,H+30));g.save();g.globalAlpha=cl(veil*2);
  fill(g,"rgba(255,232,170,.17)",g=>{g.moveTo(lampX-14,-H-10);g.lineTo(lampX+14,-H-10);g.lineTo(lampX+82,TOP+4);g.lineTo(lampX-82,TOP+4)});fill(g,"rgba(255,232,170,.12)",g=>{g.moveTo(lampX-7,-H-10);g.lineTo(lampX+7,-H-10);g.lineTo(lampX+58,TOP+4);g.lineTo(lampX-58,TOP+4)});g.restore()}
 if(f>=0&&P[f])one(f);
 linen(g);if(acc)fill(g,"rgba(7,12,20,.45)",g=>g.rect(-HW-9,TOP,HW*2+18,1000));else if(veil>.05)fill(g,`rgba(7,12,20,${veil*.35})`,g=>g.rect(-HW-9,TOP,HW*2+18,1000));
 cardsOf(g,S,P);flames(g);if(S.cat&&!S.baronUp)kitty(g,-min(HW-44,168),-40);
 if(S.splash&&!S.splash.b){S.splash.b=1;burst({x:0,y:-96,n:34,c:["#e8763a","#ffb067","#4fa35a","#ffe7b0"],v:210,up:150,g:520,life:1.100,size:7,spread:PI})}
 if(S.baronUp)S.baron.draw(g,0,38,.74);else inSoup(g,S);
 if(S.wrong&&t-S.wrong.at<1.300){const q=t-S.wrong.at;g.save();g.globalAlpha*=cl((1.300-q)*4);g.translate(0,-H*.56);g.rotate(.04);const k=back_(q/.2);g.scale(k,k);word(g,"IT DOES, THOUGH",0,0,min(30,HW*.140),"#fff6e6",{line:INK,w:10});g.restore()}
 if(S.dark)darkRoom(g,S);
 /* iris: opens on the Baron, closes at the end */
 const far=Math.hypot(HW,H)+40,want=S.title?82:S.iris?0:far;if(want!==irisTo){irisTo=want;if(want===82)iris=0}iris=calm?want:mix(iris,want,1-exp(-dt*(want===82?6:want?3.200:7)));if(S.iris&&calm)iris=0;
 if(iris<far-60){fill(g,"#0d0b0a",g=>{g.rect(-HW-9,-H-20,HW*2+18,H+900);g.moveTo(max(0,iris),-108);g.arc(0,-108,max(0,iris),0,T,true)});if(iris>8&&iris<200)line(g,BR[1],4,g=>g.arc(0,-108,iris+3,0,T))}
 if(S.title){const q=t-S.title.at,k=min(1,back_((q-.15)/.4));if(q>.15){g.save();g.translate(0,-H*.68);g.scale(k,k);const s=S.title.a.toUpperCase(),z=min(44,HW*2/(s.length*.86));word(g,s,0,0,z,"#ffe2a0",{line:"#5a1c2a",w:z*.24});line(g,BR[1],3,g=>{g.moveTo(-90,18);g.lineTo(-14,18);g.moveTo(14,18);g.lineTo(90,18)});twinkle(g,BR[2],0,18,10);word(g,`CASE ${S.case+1}`,0,-z-8,15,"#e9dfca",{w:0});g.restore()}}
};
/* ---------- the poster ---------- */
let post=null;
const poster=(g,dt)=>{
 if(!post||post.wide!==(HW>280)){post={wide:HW>280,phase:"table",focus:-1,suspects:(HW>280?["butler","countess","chef","singer","boxer","novelist","doctor"]:["countess","chef","singer","boxer","novelist"]).map(key=>({key,actor:actor(cast[key])})),next:t+.8}}
 const S=post;cast.baron.wet=0;if(t>S.next){S.next=t+1.100+random()*1.200;const x=pick(S.suspects);x.actor.emote(pick(["supper_innocent","supper_side","supper_gasp","supper_alibi","supper_snort","supper_stare"]),1.800);S.focus=random()<.4?S.suspects.indexOf(x):-1}
 for(const x of S.suspects)x.actor.step(dt);const k=[iris,irisTo];iris=irisTo=Math.hypot(HW,H)+40;scene_(g,dt,S);[iris,irisTo]=k;
};
Object.assign(Supper,{scene:scene_,poster,spots});
})();
