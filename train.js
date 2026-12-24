/* some names take "the", places and cheeses do not */
const the=it=>/place|food|word|sport/.test(it[1])||/^(Aha|Boops)/.test(it[0])?"":"the ",The=it=>the(it)?"The ":"";

/* ---------- small helpers ---------- */
const $=i=>document.getElementById(i),T=Math.PI*2,{sin,cos,abs,min,max,PI,floor,round,exp,random}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k,pick=a=>a[floor(random()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length;i-->1;){const j=floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv=$("c"),g0=cv.getContext("2d");
let w=0,h=0,u=1,cx=0,by=0,H=0,HW=0,dpr=1,still=null;
const refl=document.createElement("canvas"),rg=refl.getContext("2d");refl.width=560;refl.height=800;

/* ---------- drawing helpers ---------- */
const fill=(g,c,f)=>{g.beginPath();f(g);g.fillStyle=c;g.fill()};
const line=(g,c,lw,f)=>{g.beginPath();f(g);g.strokeStyle=c;g.lineWidth=lw;g.lineCap=g.lineJoin="round";g.stroke()};
const dot=(g,c,x,y,r,ry=r,a=0)=>fill(g,c,g=>g.ellipse(x,y,r,ry,a,0,T));
const rr=(g,x,y,W,h,r)=>{g.moveTo(x+r,y);g.arcTo(x+W,y,x+W,y+h,r);g.arcTo(x+W,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+W,y,r);g.closePath()};
const lg=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};

/* ---------- the strangers ---------- */
const torso=(g,s)=>{g.moveTo(-s,40);g.bezierCurveTo(-s,-58,-s*.74,-88,-24,-104);g.lineTo(24,-104);g.bezierCurveTo(s*.74,-88,s,-58,s,40);g.closePath()};
const coat=(g,c,dark,lite,s)=>{fill(g,c,g=>torso(g,s));g.save();g.beginPath();torso(g,s);g.clip();
 fill(g,dark,g=>{g.moveTo(-s,50);g.lineTo(-s,-110);g.lineTo(-s*.42,-110);g.bezierCurveTo(-s*.62,-60,-s*.5,0,-s*.56,50)});
 line(g,lite,7,g=>{g.moveTo(26,-103);g.bezierCurveTo(s*.74,-87,s,-57,s,42)});g.restore()};
const lapels=(g,c,shirt)=>{fill(g,shirt,g=>{g.moveTo(-22,-106);g.lineTo(22,-106);g.lineTo(0,-8)});
 fill(g,c,g=>{g.moveTo(-26,-108);g.lineTo(-48,-84);g.lineTo(-32,-66);g.lineTo(0,2);g.lineTo(-16,-104)});
 fill(g,c,g=>{g.moveTo(26,-108);g.lineTo(48,-84);g.lineTo(32,-66);g.lineTo(0,2);g.lineTo(16,-104)})};
const bow=(g,c,d)=>{fill(g,c,g=>{g.moveTo(0,-98);g.lineTo(-25,-111);g.lineTo(-25,-83);g.closePath();g.moveTo(0,-98);g.lineTo(25,-111);g.lineTo(25,-83);g.closePath()});dot(g,d,0,-97,6.500)};

const CH=[
{n:"Professor Quill",skin:"#f59f8c",sh:"#cc6470",li:"#ffcdb6",tw:47,jw:40,hh:150,brow:"#fff",bw:9,my:47,nose:"long",pitch:170,s:86,
 open:"Ah, a listener! Now, {n}. It's {k}, you know.",swear:"On my entire library, yes.",
 src:"A colleague. He has never been wrong, and never been thanked.",hm:"Fascinating.",per:"A fussy old professor who trusts precise detail and dislikes vagueness.",
 wear(g){coat(g,"#2f8073","#1c5a58","#6fc7ab",86);lapels(g,"#1f6660","#fff1f3");bow(g,"#ffc94d","#e09a2a")},
 back(g){for(const s of[-1,1])for(const[x,y,r]of[[47,2,15],[54,-14,17],[48,-32,14]])dot(g,s<0?"#d9c3dc":"#fff",x*s,y,r)},
 front(g,e){const m=e.o*5;for(const s of[-1,1])fill(g,s<0?"#e6d2e6":"#fff",g=>{g.moveTo(0,20);g.bezierCurveTo(12*s,14,34*s,20,40*s,38-m-e.c*5);g.bezierCurveTo(28*s,40,10*s,42,0,31)});
  for(const s of[-1,1]){line(g,"#35123a",4.500,g=>g.arc(21*s,-14,20,0,T));line(g,"#ffffff99",3,g=>g.arc(21*s,-14,14,-2.300,-1.500))}
  line(g,"#35123a",4.500,g=>{g.moveTo(-3,-17);g.quadraticCurveTo(0,-20,3,-17)})}},
{n:"Madame Oriel",skin:"#cda6ee",sh:"#9366c4",li:"#ecd6ff",tw:51,jw:36,hh:126,brow:"#12605f",bw:5,my:36,nose:"small",lash:1,lip:"#d3294c",pitch:330,s:88,
 open:"Darling, sit. You simply must hear about {n}. It's {k}.",swear:"Darling! On my voice.",
 src:"A baron told me, at a party. Everyone heard.",hm:"Darling, really?",per:"A retired opera singer. Theatrical, vain, and suspicious of dull answers.",
 wear(g){coat(g,"#8d1f55","#651645","#d4527f",80);for(let i=0;i<9;i++){const a=PI*(.06+i*.11),x=-cos(a)*70,y=-62-sin(a)*-22-34*abs(cos(a))*.2;dot(g,i<4?"#e3bcd6":"#ffeaf0",x,y-8,19)}},
 back(g){fill(g,"#0f5f66",g=>{g.moveTo(-62,20);g.bezierCurveTo(-84,-60,-52,-158,4,-160);g.bezierCurveTo(60,-158,82,-60,62,20)});
  fill(g,"#1b8f8c",g=>{g.moveTo(-34,-30);g.bezierCurveTo(-52,-90,-30,-150,6,-154);g.bezierCurveTo(56,-150,74,-60,58,10);g.lineTo(20,-30)})},
 front(g,e,t){for(const[a,b]of[[-58,-44],[-84,-70],[-108,-95],[-130,-119]])line(g,"#0f5f66",4,g=>{g.moveTo(-50+(a+58)*-.12,a+16);g.quadraticCurveTo(10,a-14,56+(a+58)*.3,b+8)});
  fill(g,"#1b8f8c",g=>{g.moveTo(-52,-14);g.bezierCurveTo(-50,-60,-10,-66,4,-66);g.bezierCurveTo(34,-66,52,-46,52,-14);g.bezierCurveTo(40,-40,14,-48,-6,-46);g.bezierCurveTo(-32,-44,-44,-32,-52,-14)});
  for(const s of[-1,1]){g.save();g.translate(52*s,14);g.rotate(sin(t*3+s)*.16-e.tilt);line(g,"#e09a2a",3,g=>{g.moveTo(0,0);g.lineTo(0,12)});dot(g,"#ffc94d",0,21,10);dot(g,"#fff2c4",3,18,3);g.restore()}
  dot(g,"#5a2a6c",-30,26,2.600)}},
{n:"Captain Brack",skin:"#f3ac80",sh:"#cb6a5a",li:"#ffd9b0",tw:55,jw:52,hh:128,brow:"#c4452d",bw:12,my:40,nose:"bulb",pitch:95,s:100,
 open:"Forty years at sea, and nothing beats {n}. That's {k}.",swear:"May the sea take me if it isn't so.",
 src:"A man in a harbour bar. He'd no reason to lie.",hm:"Hm.",per:"A gruff old sea captain. Few words. Distrusts anyone who talks too smoothly.",
 wear(g){coat(g,"#f0b429","#c07a1f","#ffe08a",100);fill(g,"#c07a1f",g=>{g.moveTo(-58,-74);g.quadraticCurveTo(0,-140,58,-74);g.quadraticCurveTo(0,-44,-58,-74)});line(g,"#8a4f18",4,g=>{g.moveTo(0,-58);g.lineTo(0,40)});for(const y of[-36,-8])dot(g,"#35123a",12,y,5)},
 back(){},
 front(g,e){fill(g,"#b83a2a",g=>{g.moveTo(-57,-6);g.bezierCurveTo(-70,60,-34,112,0,112);g.bezierCurveTo(34,112,70,60,57,-6);g.bezierCurveTo(44,18,26,16,0,18);g.bezierCurveTo(-26,16,-44,18,-57,-6)});
  g.save();g.beginPath();g.rect(-14,-20,90,150);g.clip();fill(g,"#dd5a35",g=>{g.moveTo(-14,18);g.lineTo(0,18);g.bezierCurveTo(26,16,44,18,57,-6);g.bezierCurveTo(70,60,34,112,0,112);g.bezierCurveTo(-20,90,-20,50,-14,18)});g.restore();
  for(const[x,y]of[[-34,50],[-20,78],[22,72],[38,44],[2,92]])line(g,"#8f2a26",3.500,g=>{g.moveTo(x,y);g.quadraticCurveTo(x+3,y+9,x-2,y+16)})},
 hat(g){fill(g,"#157c86",g=>{g.moveTo(-58,-34);g.bezierCurveTo(-62,-116,62,-116,58,-34)});fill(g,"#0c5560",g=>{g.moveTo(-58,-34);g.bezierCurveTo(-60,-96,-20,-98,-12,-94);g.bezierCurveTo(-34,-76,-32,-50,-30,-34)});
  fill(g,"#1f9ba0",g=>rr(g,-63,-48,126,24,11));for(let x=-52;x<60;x+=13)line(g,"#0c5560",3,g=>{g.moveTo(x,-43);g.lineTo(x,-30)});dot(g,"#ffd6de",0,-99,15);dot(g,"#fff",4,-103,7)}},
{n:"Nana Pell",skin:"#a66a4c",sh:"#713c40",li:"#d79a6c",tw:52,jw:46,hh:116,brow:"#fff",bw:6,my:33,nose:"small",pitch:260,s:84,
 open:"You look like you need cheering up, love. Ever heard of {n}? It's {k}.",swear:"On my best knitting, love.",
 src:"My sister's neighbour. She gets about.",hm:"Ooh, lovely.",per:"A warm, chatty grandmother who wants to believe people.",
 wear(g){coat(g,"#a679dc","#7549ae","#d6b6fb",84);fill(g,"#fff1f3",g=>{g.moveTo(-26,-104);g.lineTo(26,-104);g.lineTo(0,-46)});line(g,"#7549ae",4,g=>{g.moveTo(0,-46);g.lineTo(0,40)});for(let i=-4;i<5;i++)dot(g,i<0?"#e9cfe0":"#fff",i*8.500,-84+(16-i*i)*.95,5.200)},
 back(g){dot(g,"#cdb7d6",0,-92,27);dot(g,"#fff",5,-95,21);line(g,"#cdb7d6",3,g=>g.arc(4,-94,11,.4,4.500));dot(g,"#cdb7d6",0,-22,62,58);dot(g,"#fff",5,-24,57,55)},
 front(g,e){fill(g,"#fff",g=>{g.moveTo(-53,-6);g.bezierCurveTo(-54,-60,-20,-70,2,-68);g.bezierCurveTo(36,-68,54,-46,53,-6);g.bezierCurveTo(44,-36,20,-46,0,-52);g.bezierCurveTo(-18,-46,-46,-34,-53,-6)});
  for(const s of[-1,1])line(g,"#ffc94d",3.500,g=>{g.arc(20*s,1,13,-.15,PI+.15);g.closePath()});line(g,"#ffc94d",3.500,g=>{g.moveTo(-7,-1);g.quadraticCurveTo(0,-6,7,-1)})}},
{n:"Vince Slate",skin:"#9be0b4",sh:"#4f9f8b",li:"#d4ffdc",tw:48,jw:50,hh:146,brow:"#24102b",bw:7,my:46,nose:"long",pitch:130,s:98,
 open:"Friend. Friend! Let me tell you about {n}. It's {k}. Beautiful thing.",swear:"Would this face lie to you?",
 src:"I know a guy. I always know a guy.",hm:"Interesting.",per:"A slick salesman who lies for a living, so he assumes everyone else does too.",
 wear(g){coat(g,"#4b39b8","#30248a","#8a7bf0",98);g.save();g.beginPath();torso(g,98);g.clip();for(let x=-90;x<95;x+=15)line(g,"#ffffff2b",2,g=>{g.moveTo(x*.72,-110);g.lineTo(x,40)});g.restore();lapels(g,"#372a9c","#fff");
  fill(g,"#d3294c",g=>{g.moveTo(-8,-104);g.lineTo(8,-104);g.lineTo(4,-90);g.lineTo(12,-28);g.lineTo(0,-10);g.lineTo(-12,-28);g.lineTo(-4,-90)});line(g,"#ff7f95",4,g=>{g.moveTo(-8,-62);g.lineTo(8,-70);g.moveTo(-9,-42);g.lineTo(10,-51)})},
 back(g){dot(g,"#24102b",0,-36,53,50)},
 front(g){fill(g,"#24102b",g=>{g.moveTo(-50,2);g.bezierCurveTo(-60,-80,-22,-96,8,-94);g.bezierCurveTo(44,-94,56,-60,50,2);g.bezierCurveTo(46,-22,38,-44,24,-52);g.quadraticCurveTo(8,-56,0,-38);g.quadraticCurveTo(-8,-56,-24,-52);g.bezierCurveTo(-38,-44,-46,-22,-50,2)});
  line(g,"#7a5a9e",5,g=>{g.moveTo(12,-82);g.quadraticCurveTo(36,-78,43,-46)});line(g,"#7a5a9e",3,g=>{g.moveTo(8,-70);g.quadraticCurveTo(26,-68,34,-48)});
  for(const s of[-1,1])line(g,"#24102b",4,g=>{g.moveTo(3*s,30);g.quadraticCurveTo(14*s,28,24*s,34)})}},
{n:"The Great Ludo",skin:"#f8dd8e",sh:"#cf9a5c",li:"#fff6c9",tw:47,jw:34,hh:140,brow:"#24102b",bw:7,my:41,nose:"long",pitch:205,s:96,
 open:"Watch closely! Nothing up my sleeve but {n}. It is {k}!",swear:"A magician never lies. About this.",
 src:"It came to me in a hat. Most things do.",hm:"Aha!",per:"A showy stage magician who enjoys a good trick and hates a clumsy one.",
 wear(g){coat(g,"#24102b","#160919","#6a3f78",98);fill(g,"#d3294c",g=>{g.moveTo(-24,-110);g.lineTo(-74,-84);g.lineTo(-34,40);g.lineTo(-4,40)});fill(g,"#ff5674",g=>{g.moveTo(24,-110);g.lineTo(74,-84);g.lineTo(34,40);g.lineTo(4,40)});fill(g,"#fff",g=>{g.moveTo(-23,-106);g.lineTo(23,-106);g.lineTo(15,40);g.lineTo(-15,40)});for(const y of[-66,-40,-14])dot(g,"#24102b",0,y,4);bow(g,"#24102b","#d3294c")},
 back(){},
 front(g,e){for(const s of[-1,1])line(g,"#24102b",5.500,g=>{g.moveTo(2*s,27);g.bezierCurveTo(18*s,24,28*s,36-e.c*4,38*s,28);g.bezierCurveTo(44*s,22,38*s,15,34*s,19)});
  fill(g,"#24102b",g=>{const y=e.o*13;g.moveTo(-11,62+y);g.quadraticCurveTo(0,56+y,11,62+y);g.quadraticCurveTo(7,88+y,0,98+y);g.quadraticCurveTo(-7,88+y,-11,62+y)});
  line(g,"#ffc94d",4,g=>g.arc(21,-13,20,0,T));line(g,"#ffc94d",2,g=>{g.moveTo(39,-4);g.quadraticCurveTo(52,30,46,74)})},
 hat(g){fill(g,"#24102b",g=>{g.moveTo(-41,-56);g.lineTo(-47,-146);g.quadraticCurveTo(0,-158,47,-146);g.lineTo(41,-56)});fill(g,"#4b2455",g=>{g.moveTo(14,-56);g.lineTo(18,-151);g.quadraticCurveTo(34,-150,47,-146);g.lineTo(41,-56)});fill(g,"#d3294c",g=>{g.moveTo(-41,-60);g.lineTo(-43,-82);g.quadraticCurveTo(0,-74,43,-82);g.lineTo(41,-60)});
  dot(g,"#160919",0,-55,68,12);dot(g,"#4b2455",10,-58,54,6)}}
];

const headPath=(g,c)=>{const{tw,jw,hh}=c;g.moveTo(-tw,-10);g.bezierCurveTo(-tw,-hh*.72,tw,-hh*.72,tw,-10);g.bezierCurveTo(tw,hh*.35,jw*.8,hh*.55,0,hh*.55);g.bezierCurveTo(-jw*.8,hh*.55,-tw,hh*.35,-tw,-10);g.closePath()};

function eye(g,c,e,s){
 const x=21*s,y=-14,R=13,op=cl((s<0?e.ol:e.or),0,1.35),ry=14*op;
 if(op<.14){const hp=e.hap;line(g,"#35123a",4.500,g=>{g.moveTo(x-12,y+3*hp);g.quadraticCurveTo(x,y+(hp?-11:7),x+12,y+3*hp)});return}
 dot(g,c.sh,x,y+1,R+2.500,ry+2.500);dot(g,"#fff",x,y,R,ry);
 g.save();g.beginPath();g.ellipse(x,y,R,ry,0,0,T);g.clip();
 if(e.hrt>.3){heart(g,"#ff3d62",x,y+1,10.500*cl(e.hrt,0,1.100));dot(g,"#ffd6de",x-3.500,y-3.500,2);g.restore();return}
 const px=x+e.px*7,py=y+e.py*7,r=6.500*e.pup;dot(g,"#2a0f2e",px,py,r);dot(g,"#fff",px+2.200,py-2.600,r*.33);
 fill(g,c.sh,g=>g.rect(x-20,y-ry-24,40,24+ry*2*e.lid));g.restore();
 if(c.lash)line(g,"#35123a",4,g=>{const q=y-ry+ry*2*e.lid;g.moveTo(x-12*s,q+5);g.quadraticCurveTo(x,q-5,x+15*s,q-3)});
}
function mouth(g,c,e){
 const y=c.my,m=e.mw,k=e.c*13,o=e.o*24,sk=e.sk*7,L=[-m,y+sk-k*.45],R=[m,y-sk-k*.45];
 if(o>1.500){
  const p=g=>{g.moveTo(...L);g.quadraticCurveTo(0,y+k*.55-o*.15,...R);g.bezierCurveTo(m*.75,y+k+o,-m*.75,y+k+o,...L);g.closePath()};
  if(c.lip)line(g,c.lip,7,p);
  fill(g,"#4a1030",p);g.save();g.beginPath();p(g);g.clip();
  dot(g,"#ff6f86",0,y+k*.7+o*.85,m*.6,o*.42);
  fill(g,"#fff",g=>{g.moveTo(L[0],L[1]-9);g.quadraticCurveTo(0,y+k*.55-o*.15-9,R[0],R[1]-9);g.lineTo(R[0],R[1]+4+e.grin*9);g.quadraticCurveTo(0,y+k*.55-o*.15+6+e.grin*o*.55,L[0],L[1]+4+e.grin*9)});
  if(e.grin>.3){for(let i=-4;i<5;i++)line(g,"#c98fb0",1.800,g=>{g.moveTo(i*m*.23,y-30);g.lineTo(i*m*.23,y+44)})}
  g.restore();
 }else{line(g,c.lip||"#4a1030",c.lip?7:5,g=>{g.moveTo(...L);g.quadraticCurveTo(0,y+k,...R)})}
 if(e.tng>.05){fill(g,"#ff6f86",g=>{const b=y+k*.5+4;g.moveTo(-10,b);g.lineTo(-10,b+22*e.tng);g.arc(0,b+22*e.tng,10,PI,0,true);g.lineTo(10,b)});line(g,"#d3294c",2.500,g=>{g.moveTo(0,y+k*.5+8);g.lineTo(0,y+k*.5+4+20*e.tng)})}
}
function nose(g,c){
 if(c.nose=="long"){fill(g,c.sh,g=>{g.moveTo(-3,-14);g.bezierCurveTo(-10,4,-15,15,-8,20);g.quadraticCurveTo(2,24,11,18);g.quadraticCurveTo(8,4,4,-14)});fill(g,c.li,g=>{g.moveTo(3,-10);g.bezierCurveTo(6,4,12,10,9,15);g.quadraticCurveTo(3,14,1,8)})}
 else if(c.nose=="bulb"){dot(g,"#d9574f",0,6,17,14);dot(g,"#f58670",4,2,10,8);dot(g,"#ffd9c0",7,-1,3.500)}
 else{dot(g,c.sh,0,9,8,6);dot(g,c.li,2,7,4,3)}
}
function person(g,c,e,t){
 g.save();g.translate(e.x,e.y);
 if(c.under)c.under(g,e,t);
 if(c.neck!==false)fill(g,c.sh,g=>{g.moveTo(-19,-92);g.lineTo(-18,-146);g.lineTo(18,-146);g.lineTo(19,-92);g.quadraticCurveTo(0,-78,-19,-92)});
 g.save();g.translate(0,e.br);c.wear(g,e,t);g.restore();
 g.translate(e.hx,-196+e.hy+e.br*1.400);g.rotate(e.tilt);
 c.back(g,e,t);
 if(c.ears!==false)for(const s of[-1,1]){dot(g,s<0?c.sh:c.skin,s*(c.tw+1),0,10,15);dot(g,c.sh,s*(c.tw+2),1,4.500,8)}
 fill(g,c.skin,g=>headPath(g,c));
 g.save();g.beginPath();headPath(g,c);g.clip();
 fill(g,c.sh,g=>{g.moveTo(-90,-110);g.lineTo(-c.tw*.62,-110);g.bezierCurveTo(-c.tw*.3,-40,-c.tw*1.050,20,-c.tw*.15,110);g.lineTo(-90,110)});
 line(g,c.li,9,g=>{g.moveTo(c.tw*.7,-c.hh*.5);g.quadraticCurveTo(c.tw+3,-c.hh*.3,c.tw+1,-8);g.quadraticCurveTo(c.tw,c.hh*.34,c.jw*.35,c.hh*.56)});
 g.globalAlpha=.34+e.blush*.4;for(const s of[-1,1])dot(g,"#ff4f6d",30*s,17,12,8);g.globalAlpha=1;
 g.restore();
 if(c.eyes)c.eyes(g,e,t);else{eye(g,c,e,-1);eye(g,c,e,1)}
 if(c.bw)for(const s of[-1,1]){const y=-37-(s<0?e.bl:e.bR)*11;line(g,c.brow,c.bw,g=>{g.moveTo(9*s,y+e.ba*8);g.quadraticCurveTo(22*s,y-7,34*s,y-e.ba*5+3)})}
 if(c.nose!="bulb"&&c.nose!="none")nose(g,c);
 c.front(g,e,t);
 if(c.nose=="bulb")nose(g,c);
 if(c.mouth)c.mouth(g,e,t);else mouth(g,c,e);
 if(c.hat)c.hat(g,e,t);
 if(c.over)c.over(g,e,t);
 if(e.sw>.04)for(const[x,y,p]of[[-44,-34,0],[46,-22,.45],[-36,8,.7]]){const f=(t*.55+p)%1,a=cl(e.sw*1.400-p*.5)*sin(f*PI);if(a>.02){g.globalAlpha=a;const Y=y+f*34;fill(g,"#7fdcff",g=>{g.moveTo(x,Y-10);g.quadraticCurveTo(x+7,Y+1,x,Y+6);g.quadraticCurveTo(x-7,Y+1,x,Y-10)});dot(g,"#fff",x+1.500,Y,1.800);g.globalAlpha=1}}
 g.restore();
}

/* ---------- faces: every value is a spring ---------- */
const BASE={x:0,y:0,hx:0,hy:0,tilt:0,ol:1,or:1,lid:.08,px:0,py:0,pup:1,bl:0,bR:0,ba:0,c:.2,o:0,mw:20,sk:0,sw:0,blush:0,tng:0,grin:0,hrt:0};
/* emotes: a whole-face expression for a couple of seconds */
const EMO_T=2.600;let emo=null,chat_=0;
const EMO={
 laugh:t=>({c:1,o:.8,mw:29,ol:0,or:0,bl:.7,bR:.7,hy:abs(sin(t*10))*-10,tilt:sin(t*5)*.09,blush:.4}),
 love:t=>({c:1,mw:25,o:.25,hrt:1,ol:1.250,or:1.250,bl:.7,bR:.7,blush:1,tilt:sin(t*3)*.12,hy:sin(t*6)*3,lid:0}),
 shock:t=>({ol:1.350,or:1.350,pup:.45,o:.85,c:-.1,mw:12,bl:1.400,bR:1.400,lid:0,y:-10,hx:sin(t*40)*1.200}),
 cry:t=>({c:-1,o:.35,mw:20,ol:.45,or:.45,lid:.1,py:.3,ba:-1.200,bl:.6,bR:.6,blush:.7,hy:4+sin(t*13)*2,tilt:sin(t*2.500)*.06}),
 angry:t=>({ba:1.300,bl:-.5,bR:-.5,lid:.32,c:-.85,mw:20,o:.12,blush:1,pup:.7,px:0,py:0,hx:sin(t*32)*2.500,hy:3}),
 smug:t=>({lid:.46,c:.75,mw:21,sk:.8,bl:-.1,bR:1.300,px:-.3,py:0,tilt:.13+sin(t*2)*.03,hy:-2}),
 tongue:t=>({tng:1+sin(t*14)*.12,c:.8,o:.12,mw:22,ol:0,or:1.250,bl:-.2,bR:1,px:0,tilt:-.14+sin(t*7)*.05}),
 sleep:t=>({ol:0,or:0,c:-.05,o:.16+.14*sin(t*2.200),mw:13,tilt:.2,hy:10+sin(t*2.200)*4,hx:6,bl:-.2,bR:-.2})
};
/* modes can add their own faces to EMO, their own flying bits here, and their own moods to MOODS */
const FX={},MOODS={};
const joy=k=>k=="laugh"||k=="tongue"?1:0;
const heart=(g,c,x,y,s)=>fill(g,c,g=>{g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.500,y-s*.1,x-s*.7,y-s*1.100,x,y-s*.3);g.bezierCurveTo(x+s*.7,y-s*1.100,x+s*1.500,y-s*.1,x,y+s*.9)});
/* the bits that fly off: hearts, tears, steam, Zs. Drawn around a head at (0,-196) */
function fx(g,c,k,a,big=1){
 const fade=big?cl(a/.25)*cl((EMO_T-a)/.4):1,say=(s,x,y,z,r,col)=>{g.save();g.translate(x,y);g.rotate(r);g.font=`400 ${z}px "Bowlby One",Impact,sans-serif`;g.textAlign="center";g.lineWidth=6;g.lineJoin="round";g.strokeStyle="#2a0f2e";g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.restore()};
 g.save();g.globalAlpha=fade;if(FX[k])FX[k](g,c,a,fade,say);
 if(k=="love")for(let i=0;i<5;i++){const f=(a*.55+i*.2)%1,x=[-62,58,-34,70,-74][i]+sin(a*4+i)*6;g.globalAlpha=fade*sin(f*PI);heart(g,i%2?"#ff7f95":"#ff3d62",x,-200-f*86,9+i%3*3)}
 if(k=="cry")for(const s of[-1,1]){line(g,"#7fdcff",7,g=>{g.moveTo(s*24,-198);g.quadraticCurveTo(s*30,-174,s*32,-150)});for(let i=0;i<2;i++){const f=(a*1.300+i*.5+(s>0?.25:0))%1;g.globalAlpha=fade*(1-f);dot(g,"#bff0ff",s*(34+f*22),-150+f*f*56,5,7)}g.globalAlpha=fade}
 if(k=="angry"){for(const s of[-1,1])for(let i=0;i<3;i++){const f=(a*1.500+i*.33)%1;g.globalAlpha=fade*(1-f)*.9;dot(g,"#fff",s*(62+f*38),-206-f*26,6+f*11)}g.globalAlpha=fade;line(g,"#d3294c",5,g=>{for(const[p,q]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.moveTo(34+p*4,-252+q*11);g.quadraticCurveTo(34+p*4,-252+q*4,34+p*11,-252+q*4)}})}
 if(k=="shock")line(g,"#fff",5,g=>{for(let i=0;i<9;i++){const r=PI*(1.050+i*.1125),q=100+sin(a*22+i)*5;g.moveTo(cos(r)*q,-196+sin(r)*q);g.lineTo(cos(r)*(q+19),-196+sin(r)*(q+19))}});
 if(k=="laugh")for(let i=0;i<3;i++){const f=(a*.8+i*.33)%1;g.globalAlpha=fade*sin(f*PI);say("HA",[-76,78,-70][i],-214-f*52-i*8,20+i*4,[-.3,.25,-.1][i],"#ffc94d")}
 if(k=="sleep")for(let i=0;i<3;i++){const f=(a*.45+i*.33)%1;g.globalAlpha=fade*sin(f*PI);say("Z",50+f*42,-226-f*74,15+f*17,.15,"#d6b6fb")}
 if(k=="smug"){const q=8+5*abs(sin(a*4));for(const[x,y]of[[60,-232]])fill(g,"#fff",g=>{g.moveTo(x,y-q*1.700);g.quadraticCurveTo(x,y,x+q*1.700,y);g.quadraticCurveTo(x,y,x,y+q*1.700);g.quadraticCurveTo(x,y,x-q*1.700,y);g.quadraticCurveTo(x,y,x,y-q*1.700)})}
 if(k=="tongue")line(g,"#ffc94d",4,g=>{for(const s of[-1,1])for(const j of[0,1]){g.moveTo(s*66,-170+j*18);g.lineTo(s*(80+sin(a*12+j)*3),-176+j*26)}});
 g.restore();
}
const cur={...BASE},vel={};for(const k in BASE)vel[k]=0;
let want={...BASE},hap=0,rk=0,habit="";
const face=o=>{want={...BASE,...o}};
const springs=dt=>{for(const k in BASE){const n=2;for(let i=0;i<n;i++){vel[k]+=((want[k]-cur[k])*210-vel[k]*20)*dt/n;cur[k]+=vel[k]*dt/n}}};

/* ---------- world state ---------- */
/* when a mode or the carriage picker is on, it draws the whole picture */
let scene=null,speaker=null,skins=[];
let blind=0,blindTo=0,t=0,dist=0,tun=0,tunTo=0,dark=0,darkTo=0,who=CH[0],nerve="calm",talk=0,mood="idle",lie=false,tell="grin",showRefl=0,blinkAt=2,blinkT=9,gx=0,gy=0,gazeAt=0,jolt=0;
const todo=[];const after=(s,f)=>todo.push([t+s,f]);

function act(dt){
 if(t>blinkAt){blinkT=0;blinkAt=t+1.400+random()*3.200}blinkT+=dt;
 if(t>gazeAt){gazeAt=t+.7+random()*1.800;gx=nerve=="shifty"?pick([-1,1,.9,-.8,0]):pick([0,0,.15,-.2,.7]);gy=random()*.4-.15}
 const o={};
 if(mood=="idle")Object.assign(o,{c:.3,px:.75,py:-.05,hx:4,tilt:.05,lid:.22,bl:.1,bR:.1});
 if(mood=="talk")Object.assign(o,{c:.25,px:gx,py:gy,bl:.35+sin(t*4)*.3,bR:.35+sin(t*4+1)*.3,tilt:sin(t*2.300)*.05,hx:sin(t*1.700)*4,hy:sin(t*5)*2*talk});
 if(mood=="wait")Object.assign(o,{c:.35,px:gx*.6,py:gy,bl:.2,bR:.2,tilt:.03});
 if(mood=="think")Object.assign(o,{c:-.1,px:0,py:0,bl:.5,bR:.5,ol:1.100,or:1.100,sw:.4});
 if(mood=="caught")Object.assign(o,{c:-.9,ol:1.300,or:1.300,pup:.6,bl:1,bR:1,ba:-.9,sw:1,y:26,mw:15,blush:1,hx:sin(t*34)*1.500,px:-.2});
 if(mood=="won")Object.assign(o,{c:1,o:.75,mw:28,ol:0,or:0,bl:.7,bR:.7,hy:abs(sin(t*9))*-9,tilt:sin(t*4.500)*.07});
 if(mood=="glad")Object.assign(o,{c:1,mw:24,ol:.0,or:.0,bl:.5,bR:.5,blush:.6,hy:sin(t*5)*3});
 if(mood=="hurt")Object.assign(o,{c:-.8,mw:17,ba:1,bl:-.2,bR:-.2,px:-1,py:-.2,lid:.3,tilt:-.1,hx:-8,blush:.8});
 hap=mood=="won"||mood=="glad"?1:0;
 if(mood=="talk"||mood=="wait"||mood=="think"){if(nerve=="sweaty"){o.sw=1;o.blush=.6}if(nerve=="shifty"){o.lid=.25;o.px=gx}}
 if(mood=="judge")Object.assign(o,{c:-.05,mw:15,sk:.6,px:sin(t*1.300)*.9,py:-.5,bl:.1,bR:.9,lid:.25,tilt:.09,hx:sin(t*1.300)*4});
 if(mood=="listen")Object.assign(o,{c:.15,px:0,py:.1,bl:.45,bR:.2,tilt:-.06,hy:3,lid:.12});
 /* a blind-down rival gives himself away with one habit per match */
 if(habit&&(mood=="talk"||mood=="wait")){if(habit=="brow"){o.bR=1.500;o.bl=-.3}if(habit=="away"){o.px=-1;o.py=.1}if(habit=="blink"&&blinkT>.3)blinkAt=t;if(habit=="smile"){o.c=1.150;o.mw=27}}
 if(emo&&t-emo.at>EMO_T)emo=null;
 if(emo){for(const k in o)delete o[k];Object.assign(o,EMO[emo.k](t));hap=joy(emo.k)}
 if(!talk&&t<chat_&&!emo){o.o=cl(.15+.4*abs(sin(t*13)));o.mw=18}
 if(talk&&!(emo&&emo.k=="shock")){o.o=cl(.15+.45*abs(sin(t*13))*(.6+.4*sin(t*5.300)));o.mw=17+5*sin(t*9)}
 face(o);springs(dt);
 const b=blinkT<.16?abs(blinkT-.08)/.08:1;
 const e={...cur,hap,br:sin(t*1.900)*1.600+jolt};e.ol=cur.ol*b;e.or=cur.or*b;
 return e;
}
function ghost(e){
 if(!lie||showRefl<=0)return e;
 rk=cl((showRefl-.42)/.28);const q={...e},k=rk*rk*(3-2*rk);
 const O={
  grin:{c:1.250,o:.8,mw:33,grin:1,ba:1,bl:-.1,bR:-.1,lid:.3,px:0,py:0,pup:.6,sw:0,ol:1.050,or:1.050,tilt:.13,hy:2},
  tongue:{tng:1,c:.7,o:.12,mw:22,ol:1.250,or:1.250,px:0,py:0,pup:.75,bl:.9,bR:.9,sw:0,tilt:-.12,lid:0},
  wink:{ol:0,or:1.100,c:.9,o:0,mw:24,sk:-.9,bl:-.3,bR:.9,px:0,py:0,sw:0,tilt:.1,lid:.1},
  shake:{hx:sin(t*11)*13,tilt:0,px:0,py:0,c:-.2,o:0,mw:17,bl:.2,bR:.2,sw:0,ol:1,or:1,hy:0},
  stare:{px:0,py:0,o:0,c:0,mw:15,ol:1.300,or:1.300,pup:.55,bl:0,bR:0,ba:0,sw:0,tilt:0,hx:0,hy:0,lid:0}
 }[tell];
 for(const i in O)q[i]=mix(e[i],O[i],k);return q;
}

/* ---------- scenery ---------- */
const hill=(x,a,b,c)=>sin(x*a)*b+sin(x*a*2.300+1)*b*.45+sin(x*a*.37+c)*b*.8;
const hash=n=>{const s=sin(n*127.100)*43758.545;return s-floor(s)};
const stars=[...Array(46)].map((_,i)=>[hash(i+1),hash(i+77),.7+hash(i+9)*1.300,hash(i+31)*6]);
function outside(g){
 const L=-HW-20,R=HW+20;
 fill(g,lg(g,0,-430,0,-150,"#0a2f4c","#12606f","#3a9a92","#ffab9d"),g=>g.rect(L,-H-20,R-L,H+20));
 for(const[x,y,r,p]of stars)dot(g,`rgba(255,240,235,${.45+.4*sin(t*2+p)})`,L+x*(R-L),-H+y*(H-230),r);
 dot(g,"#ffeccd2b",142,-338,37);dot(g,"#fff0d6",142,-338,24);dot(g,"#f2cdb4",135,-343,5);dot(g,"#f2cdb4",149,-331,3.500);
 const ridge=(c,k,y,a,b,s,st=14)=>fill(g,c,g=>{g.moveTo(L,0);for(let x=L;x<=R+st;x+=st)g.lineTo(x,y+hill(x+dist*k,a,b,s));g.lineTo(R,0)});
 ridge("#2b8088",.02,-206,.011,17,1);ridge("#1b6271",.06,-188,.019,12,4);
 ridge("#124a5a",.18,-164,.012,11,2);
 {const k=.18,gap=74,n0=floor((L+dist*k)/gap);for(let n=n0;n*gap-dist*k<R+gap;n++){if(hash(n)<.45)continue;const X=n*gap,x=X-dist*k+hash(n+5)*30,y=-164+hill(x+dist*k,.012,11,2);
  fill(g,"#0c3947",g=>{g.moveTo(x-11,y+8);g.lineTo(x-11,y-8);g.lineTo(x,y-18);g.lineTo(x+11,y-8);g.lineTo(x+11,y+8)});fill(g,"#ffd27a",g=>{g.rect(x-6,y-6,5,6);if(hash(n+2)>.5)g.rect(x+2,y-6,5,6)})}}
 ridge("#0b3342",.55,-140,.02,6,3);
 {const k=.55,gap=34,n0=floor((L+dist*k)/gap);for(let n=n0;n*gap-dist*k<R+gap;n++){const q=hash(n+400);if(q<.25)continue;const x=n*gap-dist*k,y=-138,s=.7+q*.8;if(q>.62)fill(g,"#0b3342",g=>{for(let i=0;i<3;i++){const Y=y-14*s*i;g.moveTo(x-15*s+i*3,Y);g.lineTo(x,Y-30*s);g.lineTo(x+15*s-i*3,Y)}});else{dot(g,"#0b3342",x,y-19*s,14*s,17*s);fill(g,"#0b3342",g=>g.rect(x-2,y-12,4,14))}}}
 ridge("#06222e",1.500,-116,.03,4,3,10);
 {const k=2.600,gap=520,o=(dist*k)%gap;for(let x=L-(L%gap)-gap*2-o;x<R+gap;x+=gap){line(g,"#06222e",3,g=>{g.moveTo(x,-326);g.quadraticCurveTo(x+gap/2,-268,x+gap,-326);g.moveTo(x,-312);g.quadraticCurveTo(x+gap/2,-254,x+gap,-312)});fill(g,"#06222e",g=>{g.rect(x-5,-345,10,345);g.rect(x-22,-330,44,6);g.rect(x-22,-316,44,6)})}}
}
const WX=-58,WW=246,WY=-388,WH=268,GAP=342;
const eachBay=f=>{const n=Math.ceil(HW/GAP);for(let i=-n;i<=n;i++)f(i*GAP,i)};
const winPath=g=>eachBay(x=>rr(g,WX+x,WY,WW,WH,30));

function buildStill(){
 still=document.createElement("canvas");still.width=cv.width;still.height=cv.height;
 const g=still.getContext("2d");g.setTransform(dpr*u,0,0,dpr*u,cx*dpr,by*dpr);
 fill(g,lg(g,0,-H,0,0,"#3b1440","#6a2560","#4d1a4c"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+900));
 for(let x=-floor(HW/19)*19;x<HW;x+=19){fill(g,"#7a2f6c55",g=>g.rect(x-3,-H,6,H));for(let y=-H+((x/19)%2?12:32);y<-90;y+=40){dot(g,"#a0508a66",x+9.500,y,2.600,4.500)}}
 fill(g,"#2f0f36",g=>g.rect(-HW-20,-104,HW*2+40,1000));fill(g,"#8b3a72",g=>g.rect(-HW-20,-108,HW*2+40,7));
 eachBay(x=>{
  fill(g,"#250b2b",g=>rr(g,WX+x-13,WY-9,WW+30,WH+26,40));
  fill(g,lg(g,WX+x,WY,WX+x+WW,WY,"#ffc27a","#e58a5c","#ffd79a"),g=>rr(g,WX+x-12,WY-12,WW+24,WH+24,40));
  fill(g,"#7c2f4d",g=>rr(g,WX+x-5,WY-5,WW+10,WH+10,34));
  for(const[a,b]of[[-6.500,-6.500],[WW+6.500,-6.500],[WW+6.500,WH+6.500]])dot(g,"#7c2f4d",WX+x+cl(a,8,WW-8),WY+cl(b,-6.500,WH+6.500),2.600);
 });
 g.globalCompositeOperation="destination-out";fill(g,"#000",winPath);g.globalCompositeOperation="source-over";
}
function seats(g){
 eachBay(x=>{
  g.save();g.translate(x,0);
  fill(g,"#7d1638",g=>rr(g,-190,-190,256,1000,44));
  fill(g,lg(g,-180,0,60,0,"#b32048","#e84562"),g=>rr(g,-182,-184,240,1000,40));
  for(let r=0;r<(w>640?12:4);r++)for(let i=0;i<6;i++){const X=-160+i*42+(r%2?21:0),Y=-150+r*38;if(X>46)continue;line(g,"#8f1a3d66",2.500,g=>{g.moveTo(X,Y);g.lineTo(X+21,Y+38);g.moveTo(X,Y);g.lineTo(X-21,Y+38)});dot(g,"#7d1638",X,Y,4);dot(g,"#ff8fa0",X+1.200,Y-1.500,1.500)}
  line(g,"#ff8b9a",4,g=>{g.moveTo(-140,-181);g.lineTo(16,-181);g.quadraticCurveTo(54,-179,55,-142)});
  fill(g,"#ffe8ec",g=>{g.moveTo(-134,-190);g.lineTo(12,-190);g.lineTo(16,-140);for(let q=0;q<9;q++)g.arc(16-9.200-q*16.600,-140,8.300,0,PI);g.lineTo(-134,-140)});
  fill(g,"#e9bccb",g=>{g.moveTo(-134,-190);g.lineTo(-100,-190);g.lineTo(-104,-136);g.lineTo(-134,-140)});
  g.restore();
 });
}
function rack(g){
 const y=max(-H+96,-520);if(H<430)return;
 eachBay((x,i)=>{
  g.save();g.translate(x,y+jolt*.6);
  const bag=(X,W,hh,c,d,l)=>{g.save();g.translate(X,0);g.rotate(sin(t*2.700+X)*.008);fill(g,c,g=>rr(g,-W/2,-hh,W,hh,9));fill(g,d,g=>rr(g,-W/2,-hh,W*.3,hh,9));line(g,l,3,g=>{g.moveTo(-W/2+9,-hh+3);g.lineTo(W/2-8,-hh+3)});fill(g,d,g=>{g.rect(-W*.28,-hh,7,hh);g.rect(W*.2,-hh,7,hh)});line(g,d,5,g=>{g.moveTo(-13,-hh);g.quadraticCurveTo(0,-hh-15,13,-hh)});g.restore()};
  bag(-112,96,50,"#1b8f8c","#0f5f66","#7fe0cf");bag(-8,66,40,"#f0b429","#b8741f","#ffe39a");if(i%2)bag(90,84,46,"#a679dc","#7549ae","#d6b6fb");else{dot(g,"#ff7f95",84,-22,24,22);line(g,"#d3294c",3,g=>g.arc(84,-22,12,.3,4.800))}
  fill(g,"#ffc27a",g=>rr(g,-182,0,340,7,3));line(g,"#e58a5c",3,g=>{for(let q=-176;q<150;q+=22){g.moveTo(q,7);g.lineTo(q+10,20)}g.moveTo(-180,21);g.lineTo(156,21)});
  g.restore();
 });
}
function curtains(g){
 eachBay(x=>{for(const s of[-1,1]){const X=x+(s<0?WX:WX+WW),q=sin(t*2.100+s)*3;
  fill(g,s<0?"#7c2458":"#b23a78",g=>{g.moveTo(X-s*-14,WY-6);g.lineTo(X-s*34,WY-6);g.bezierCurveTo(X-s*30,WY+90,X-s*(18+q),WY+130,X-s*4,WY+168);g.lineTo(X+s*14,WY+168)});
  line(g,s<0?"#5c1845":"#8f2a62",3,g=>{for(const k of[8,20]){g.moveTo(X-s*k,WY);g.bezierCurveTo(X-s*k,WY+80,X-s*(k*.5+q),WY+120,X-s*0,WY+160)}});
  fill(g,"#b23a78",g=>{g.moveTo(X-s*3,WY+172);g.lineTo(X-s*(13+q),WY+216);g.lineTo(X+s*13,WY+216);g.lineTo(X+s*9,WY+172)});
  fill(g,"#ffc27a",g=>rr(g,X-9,WY+164,20,9,4))}});
}
function table(g){
 const j=jolt*.8+(calm?0:sin(t*31)*.35);
 fill(g,"#1c0820",g=>rr(g,84,-52,150,14,6));fill(g,"#ffc27a",g=>rr(g,82,-62,150,12,6));fill(g,"#fff0d8",g=>rr(g,92,-61,128,3.500,2));
 g.save();g.translate(138,-62+j);
 dot(g,"#ffe8ec",0,-2,26,5);fill(g,"#fff",g=>{g.moveTo(-17,-28);g.lineTo(17,-28);g.quadraticCurveTo(16,-4,6,-4);g.lineTo(-6,-4);g.quadraticCurveTo(-16,-4,-17,-28)});fill(g,"#e3bccb",g=>{g.moveTo(-17,-28);g.lineTo(-6,-28);g.quadraticCurveTo(-6,-10,-3,-4);g.lineTo(-6,-4);g.quadraticCurveTo(-16,-4,-17,-28)});
 line(g,"#fff",4.500,g=>g.arc(18,-18,7,-1.400,1.500));dot(g,"#a8472f",0,-28,15,3.200);
 for(const p of[0,.5]){const f=(t*.35+p)%1;g.globalAlpha=.5*sin(f*PI);line(g,"#fff",3.500,g=>{g.moveTo(-3+p*8,-34-f*20);g.quadraticCurveTo(5+sin(t*2+p*6)*5,-44-f*20,-1+p*8,-56-f*20)});g.globalAlpha=1}
 g.restore();
}

/* ---------- frame ---------- */
function frame(dt){
 t+=dt;for(let i=0;i<todo.length;i++)if(todo[i][0]<=t){const f=todo.splice(i--,1)[0][1];f()}
 dist+=dt*(calm?26:150);travel(dt);tun+=(tunTo-tun)*(1-exp(-dt*11));dark+=(darkTo-dark)*(1-exp(-dt*9));blind+=(blindTo-blind)*(1-exp(-dt*6));
 if(showRefl>0||tunTo)showRefl=tunTo?showRefl+dt:0;
 const ph=(t*1.150)%1;jolt=calm?0:(ph<.08?sin(ph/.08*PI)*-2.200:ph>.14&&ph<.22?sin((ph-.14)/.08*PI)*-1.500:0);
 const g=g0;g.setTransform(dpr*u,0,0,dpr*u,cx*dpr,by*dpr);
 if(scene){scene.frame(g,dt);return}
 const e=act(dt);cabin(g,{ch:who,e,q:ghost(e),fly:g=>{if(emo)fx(g,who,emo.k,t-emo.at)}});
}
/* the whole compartment around one character. o: ch, e (face), q and qch (what the window shows in a tunnel), paint (outside), draw (instead of the character), fly (bits around the head), front (drawn over the table) */
function cabin(g,o){
 const e=o.e,sway=calm?0:sin(t*.9)*1.500;
 g.save();g.beginPath();winPath(g);g.clip();
 if(tun<.985&&blind<.985){(o.paint||world)(g);if(wallOn&&!o.paint)brick(g)}
 if(tun>.01){
  g.globalAlpha=tun;fill(g,"#0d0716",g=>g.rect(-HW-20,-H-20,HW*2+40,H+40));
  const gap=300,off=(dist*7)%gap;for(let x=-floor(HW/gap)*gap-gap-off;x<HW+gap;x+=gap){fill(g,lg(g,x-60,0,x+60,0,"#ffc27a00","#ffc27a55","#ffc27a00"),g=>g.rect(x-60,-388,120,16))}
  g.globalAlpha=1;
  if(o.q){const q=o.q;rg.setTransform(1,0,0,1,0,0);rg.clearRect(0,0,560,800);rg.setTransform(2,0,0,2,280,760);rg.save();rg.beginPath();rg.rect(-140,-380,280,400);rg.clip();person(rg,o.qch||o.ch,q,t);rg.restore();
  rg.setTransform(1,0,0,1,0,0);rg.globalCompositeOperation="source-atop";rg.fillStyle="#1d4f8a59";rg.fillRect(0,0,560,800);rg.globalCompositeOperation="source-over";
  g.save();g.globalAlpha=tun*.92;g.translate(101+sway,-98);g.scale(-.86,.86);g.drawImage(refl,-140,-380,280,400);g.restore()}
 }
 if(blind>.01){const B=blind*(WH-6);eachBay(x=>{fill(g,"#9c3f66",g=>g.rect(WX+x,WY,WW,B));for(let y=B-24;y>-24;y-=24){fill(g,lg(g,0,WY+y,0,WY+y+21,"#ffc3cf","#e58ca2"),g=>g.rect(WX+x,WY+y,WW,20));fill(g,"#fff5",g=>g.rect(WX+x,WY+y,WW,3))}
  for(const q of[52,WW-52])line(g,"#7c2f4d",2.500,g=>{g.moveTo(WX+x+q,WY);g.lineTo(WX+x+q,WY+B)});fill(g,"#ffc27a",g=>g.rect(WX+x,WY+B-5,WW,7));line(g,"#ffe8ec",2,g=>{g.moveTo(WX+x+WW/2,WY+B);g.lineTo(WX+x+WW/2+sin(t*2)*2,WY+min(B+18,WH))})})}
 g.globalAlpha=.1;eachBay(x=>fill(g,"#fff",g=>{g.moveTo(WX+x+150,WY);g.lineTo(WX+x+190,WY);g.lineTo(WX+x+80,WY+WH);g.lineTo(WX+x+40,WY+WH);g.moveTo(WX+x+204,WY);g.lineTo(WX+x+214,WY);g.lineTo(WX+x+104,WY+WH);g.lineTo(WX+x+94,WY+WH)}));g.globalAlpha=1;
 g.restore();
 g.drawImage(still,-cx/u,-by/u,w/u,h/u);
 curtains(g);rack(g);
 seats(g);
 g.save();g.translate(-64+sway*.6,2);dot(g,"#6a122f66",-16,-150,72,84);if(o.draw)o.draw(g);else if(o.ch){person(g,o.ch,e,t);if(o.fly){g.translate(e.x+e.hx,e.y+e.hy);o.fly(g)}}g.restore();
 (o.table||table)(g);if(o.front)o.front(g);
 /* passing lamps sweep across the compartment */
 if(!calm){g.globalCompositeOperation="lighter";const P=1.900,f=(t%P)/P,X=mix(HW+260,-HW-260,f),a=(1-tun)*.24;if(a>.01){g.fillStyle=lg(g,X-110,0,X+110,40,`rgba(${PLACE.glow},0)`,`rgba(${PLACE.glow},${a})`,`rgba(${PLACE.glow},0)`);g.fillRect(-HW-20,-H-20,HW*2+40,H+900)}g.globalCompositeOperation="source-over"}
 const dk=cl(tun*.13+dark);if(dk>.01){g.fillStyle=`rgba(18,5,26,${dk})`;g.fillRect(-HW-20,-H-20,HW*2+40,H+900)}
}
/* side: held sideways. typing_: the keyboard is up. sharp: how fine the picture is drawn, lowered on phones that struggle */
let ph=0,side=false,typing_=false,sharp=2;
function size(){
 const G=$("game"),r=G.getBoundingClientRect();w=r.width;h=r.height;dpr=min(devicePixelRatio||1,sharp);
 /* a phone held sideways: picture on the left, ticket on the right. Everything else keeps the ticket at the bottom */
 side=h<500&&w>=540&&w>h*1.250;G.classList.toggle("side",side);if(side){const pw=round(cl(w*.48,280,430));G.style.setProperty("--pw",pw+"px");w-=pw}
 const P=$("panel");P.style.height="auto";const need=P.offsetHeight;P.style.height="";
 ph=wide_(need);$("game").style.setProperty("--ph",ph+"px");
 const W2=round(w*dpr),H2=round(h*dpr),sh=side?h+4:max(150,h-ph+16);cv.width=W2;cv.height=H2;
 u=min(w/390,sh/408,1.700);cx=w/2;by=side?h+4:h-ph+16;H=by/u;HW=w/2/u;$("game").style.setProperty("--sc",by+"px");buildStill();skins.forEach(k=>k.c=null);
}
const fit=()=>{const P=$("panel");P.style.height="auto";const need=P.offsetHeight;P.style.height="";if(abs(wide_(need)-ph)>2)size()};
/* how tall the ticket is. A mode can ask for a fixed share of the screen with panel:.42, so its picture never has to be repainted */
const wide_=need=>side?0:max(car?.panel?h*car.panel:cl(h*.35,262,320),min(need,h*(typing_?.9:car?.panelMax||.72)));

/* ---------- sound ---------- */
let A=null,out,rum,rumF;
/* phones start sound asleep, and put it back to sleep after a call. Any touch wakes it */
const wake_=()=>{if(A&&A.state!="running"&&!document.hidden)A.resume?.().catch(()=>{})};
function audio(){
 if(A)return wake_();try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
 out=A.createGain();out.gain.value=level?.55:0;out.connect(A.destination);
 const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.03*(random()*2-1))/1.030;d[i]=l*3}
 const s=A.createBufferSource();s.buffer=b;s.loop=true;rumF=A.createBiquadFilter();rumF.type="lowpass";rumF.frequency.value=190;rum=A.createGain();rum.gain.value=.34;s.connect(rumF).connect(rum).connect(out);s.start();
 A.noise=b;clack();musicOn();
}
function clack(){if(!A)return;const n=A.currentTime;for(const[d,v]of[[0,.35],[.13,.24]]){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=A.noise;f.type="bandpass";f.frequency.value=tunTo?420:260;f.Q.value=2;g.gain.setValueAtTime(v*(tunTo?1.600:1),n+d);g.gain.exponentialRampToValueAtTime(.001,n+d+.09);s.connect(f).connect(g).connect(out);s.start(n+d,random());s.stop(n+d+.1)}setTimeout(clack,870)}
const tone=(f,d=.09,v=.12,ty="triangle",at=0)=>{if(!A)return;const n=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,n);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(out);o.start(n);o.stop(n+d+.02)};
const setTun=on=>{tunTo=on?1:0;if(A){rumF.frequency.setTargetAtTime(on?900:190,A.currentTime,.12);rum.gain.setTargetAtTime(on?.75:.34,A.currentTime,.12);muffle(on)}};

/* ---------- speech ---------- */
let typing=null;
function speak(name,html,done){
 $("body").innerHTML='<p id="who"></p><p id="say"></p>';$("who").textContent=name;$("acts").innerHTML="";
 const p=$("say"),spans=[];
 html.split(/(\*[^*]+\*)/).forEach(s=>{if(!s)return;const b=s[0]=="*",el=document.createElement(b?"b":"span");p.append(el);for(const ch of b?s.slice(1,-1):s){const q=document.createElement("span");q.className="hid";q.textContent=ch;el.append(q);spans.push(q)}});
 $("live").textContent=name+": "+html.replace(/\*/g,"");
 mood="talk";typing={spans,i:0,at:t,done};
}
function type(){
 if(!typing)return;const n=min(typing.spans.length,floor((t-typing.at)*40));
 while(typing.i<n){const s=typing.spans[typing.i++];s.className="";if(typing.i%3==0&&s.textContent.trim())blip(speaker?speaker.ch:who)}
 talk=typing.i<typing.spans.length?1:0;if(speaker)speaker.talk=talk;
 if(!talk){const d=typing.done;typing=null;mood="wait";if(speaker)speaker.mood=speaker.rest||"wait";d&&d()}
}
/* one syllable of a voice. A character can bring its own: voice(pitch) */
const blip=c=>c.voice?c.voice(c.pitch*(.86+random()*.35)):tone(c.pitch*(.86+random()*.35),.07,.09,"square");
const hurry=()=>{if(typing&&!tunTo)typing.at=-999};
/* a button is [label or [label, small print], class, what it does] */
function buttons(list,n){
 const a=$("acts");a.innerHTML="";a.style.gridTemplateColumns="";a.style.setProperty("--n",n||list.length);
 list.forEach(([txt,cls,f],i)=>{const url=typeof f=="string",b=document.createElement(url?"a":"button"),[L,S]=[].concat(txt);if(url)b.href=f;b.textContent=L;if(S){const m=document.createElement("small");m.textContent=S;b.append(m)}b.className=cls+" pop";b.style.animationDelay=i*60+"ms";b.id="a"+i;b.onclick=()=>{tone(520,.06,.1);if(!url)f(b)};a.append(b)});
 fit();
}
/* fill the ticket: tag, class, text. Text is always text, never markup */
function view(...parts){const B=$("body");B.innerHTML="";$("acts").innerHTML="";return parts.map(([tag,cls,txt,more])=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;Object.assign(e,more||{});B.append(e);return e})}

/* ---------- the ride ---------- */
let ride=null,duel=null;
const recall=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}};
const fresh=(list,k,n)=>{let old=recall(k),a=shuf(list.filter(x=>!old.includes(x[0])));if(a.length<n){old=[];a=[...a,...shuf(list.filter(x=>!a.includes(x)))]}a=a.slice(0,n);try{localStorage.setItem(k,JSON.stringify([...old,...a.map(x=>x[0])]))}catch{}return a};
/* everything about a ride comes from its seed, so a link or a date gives everyone the same five strangers */
function rideOf(seed){
 const R=seeded("ride:"+seed),lies=R.pick([[1,0,1,0,1],[0,1,0,1,0],[1,0,0,1,1],[0,1,1,0,0],[1,0,1,1,0],[0,1,0,0,1]]),d=String(seed).match(/^day(\d+)$/),k=lies.filter(x=>x).length;
 /* daily rides walk through one long shuffle, so stories come round as rarely as they can */
 const take=(L,n,w)=>d?[...Array(n)].map((_,i)=>seeded(w).shuf(L)[(+d[1]*3+i)%L.length]):R.shuf(L).slice(0,n);
 const F=take(FAKE,k,"fakes"),T_=take(REAL,5-k,"reals"),C=R.shuf(CH).slice(0,5);
 return lies.map((l,i)=>({lie:!!l,item:l?F.pop():T_.pop(),ch:C[i],nerve:R.pick(["calm","sweaty","shifty"]),tell:TELL[i],len:[3.200,3,2.700,2.400,2.100][i]}));
}
/* a new solo ride: of forty possible ones, the one with the most stories you haven't heard */
function newRide(){
 const old=new Set([...recall("nst-f"),...recall("nst-r")]);let best=null,b=99;for(let i=0;i<40&&b;i++){const s=code().slice(0,6),n=rideOf(s).filter(x=>old.has(x.item[0])).length;if(n<b){b=n;best=s}}
 if(b>2)try{localStorage.removeItem("nst-f");localStorage.removeItem("nst-r")}catch{}return best;
}
/* --- the ride of the day --- */
const DAY1=new Date(2026,11,25),today=()=>max(1,round((new Date(new Date().setHours(0,0,0,0))-DAY1)/864e5)+1);
const DAILY=()=>{const d=store("nst-day");return d&&Array.isArray(d.res)?d:{n:0,res:[],streak:0}};
function daily(){const d=DAILY();audio();if(d.n===today())return ticket(d);board({seed:"day"+today(),day:today()})}
/* the screen after today's ride, also shown if you come back the same day */
function ticket(d){
 $("line").classList.remove("on");$("stamp").className="";$("top").dataset.m="ride";const n=d.res.filter(x=>x).length,h=24-new Date().getHours();
 view(["h2","",`Ride ${d.n}: ${n} out of 5`],["div","res",null,{style:"margin-top:12px"}],["p","",(d.streak>1?`${d.streak} days in a row. `:"")+`Five new strangers in ${h==1?"under an hour":"about "+h+" hours"}.`,{style:"margin-top:10px;font-size:18px"}]);
 dots_($("body").querySelector(".res"),d.res);$("body").prepend(orig());mood=n>2?"glad":"wait";$("live").textContent=`Ride ${d.n}, ${n} out of 5`;
 buttons([[["Share","Same five for everyone"],"go wide",b=>shareIt(b,`No Such Thing, ride ${d.n}\n${d.res.map(x=>x?"🟢":"🔴").join("")} ${n}/5${d.streak>1?`\n${d.streak} days in a row`:""}`,SITE+"#daily")],["Menu","",home],["Solo ride","",()=>board()]],2);
}
const dots_=(r,res)=>{r.setAttribute("role","img");r.setAttribute("aria-label",res.filter(x=>x).length+" of 5 right");r.innerHTML=res.map(x=>`<i class="${x?"y":"n"}"></i>`).join("")};
/* phones open the share sheet, computers copy the text */
function shareIt(b,txt,url){
 const L=b.firstChild,all=txt+"\n"+url,copy=()=>(navigator.clipboard?navigator.clipboard.writeText(all):Promise.reject()).then(()=>L.textContent="Copied",()=>{const p=el("p","note",all);p.style.whiteSpace="pre-line";$("body").append(p);L.textContent="Select it above";fit()});
 if(navigator.share&&matchMedia("(pointer:coarse)").matches)navigator.share({text:txt,url}).catch(e=>{if(e&&e.name!="AbortError")copy()});else copy();
}
function board(o={}){
 audio();duel=null;habit="";blindTo=0;$("top").dataset.m="ride";const seed=o.seed||newRide();
 ride={i:-1,res:[],seen:false,seed,day:o.day||0,beat:o.beat||null,stops:rideOf(seed)};
 for(const[k,l]of[["nst-f",1],["nst-r",0]])store(k,[...new Set([...recall(k),...ride.stops.filter(s=>s.lie==l).map(s=>s.item[0])])]);
 $("line").innerHTML=ride.stops.map(()=>"<li><i></i></li>").join("");$("line").classList.add("on");next();
}
function next(){
 $("stamp").className="";$("acts").innerHTML="";$("body").innerHTML="";darkTo=1;
 const s=ride.stops[++ride.i];
 after(.75,()=>{who=s.ch;nerve=s.nerve;lie=s.lie;tell=s.tell;mood="idle";cur.y=60;[...$("line").children].forEach((l,i)=>l.classList.toggle("now",i==ride.i))});
 after(1.050,()=>{darkTo=0;tone(who.pitch*2,.12,.07)});
 after(1.700,()=>speak(s.ch.n,s.ch.open.replace("{n}",`${the(s.item)}*${s.item[0]}*`).replace("{k}",s.item[1]),()=>ask(s)));
}
function ask(s){buttons([["Where's it from?","",()=>answer(s,s.item[2])],["What's odd about it?","",()=>answer(s,s.item[3])],["Swear it's real?","",()=>answer(s,s.ch.swear)]])}
function answer(s,txt){
 $("acts").innerHTML="";$("body").innerHTML='<p id="who"></p><p id="say"></p>';$("who").textContent=s.ch.n;mood="think";
 after(.35,()=>setTun(true));
 after(.55,()=>speak(s.ch.n,txt,null));
 after(1.300,()=>{if(s.lie)$("live").textContent+=" "+TELLTXT[s.tell]});
 after(.35+s.len,()=>setTun(false));
 after(.75+s.len,()=>{if(typing)typing.at=-999});
 after(.95+s.len,()=>buttons([["It's real","real",()=>call(s,true)],["No such thing","fake",()=>call(s,false)]]));
}
function call(s,saysReal){
 const ok=saysReal!=s.lie;ride.res.push(ok);$("acts").innerHTML="";mood="think";
 after(.75,()=>{
  mood=s.lie?(ok?"caught":"won"):(ok?"glad":"hurt");
  const li=$("line").children[ride.i];li.className=ok?"hit":"miss";
  const st=$("stamp");st.textContent=s.lie?"No such thing":"It's real";st.className="on "+(ok?"y":"n");
  if(ok)[523,659,784].forEach((f,i)=>tone(f,.16,.13,"triangle",i*.07));else[330,262,196].forEach((f,i)=>tone(f,.2,.13,"triangle",i*.1));
  const head=s.lie?(ok?"Caught them":"They fooled you"):(ok?"Good call":"That was true");
  const fact=s.lie?(The(s.item)+s.item[0]+" was made up. "+TELLTXT[s.tell]):s.item[4]+(ok?"":s.nerve=="calm"?" Did you look at the window?":" Nerves aren't always lies.");
  $("body").innerHTML="<h2></h2><p style='margin-top:8px;font-size:18px'></p>";$("body").firstChild.textContent=head;$("body").lastChild.textContent=fact;$("live").textContent=head+". "+fact;
  buttons([[ride.i<4?"Next stranger":"See your ticket","go",ride.i<4?next:finish]]);
 });
}
function finish(){
 const n=ride.res.filter(x=>x).length,miss=ride.stops.filter((s,i)=>!ride.res[i]),fool=miss.find(s=>s.lie);
 $("stamp").className="";mood=n>2?"glad":"won";
 const T=["You'd buy a bridge","You'd buy a bridge","Easy mark","Half asleep","Sharp eyes","Nobody lies to you"][n];
 $("body").innerHTML='<h2></h2><p style="margin:6px 0 12px;font-size:18px"></p><div class="res" role="img"></div>';
 $("body").firstChild.textContent=T;$("body").children[1].textContent=n+" out of 5."+(fool?" You believed in "+the(fool.item)+fool.item[0]+".":miss[0]?" You doubted "+the(miss[0].item)+miss[0].item[0]+".":" Not one got past you.");
 const r=$("body").lastChild;r.setAttribute("aria-label",n+" of 5 right");r.innerHTML=ride.res.map(x=>`<i class="${x?"y":"n"}"></i>`).join("");$("live").textContent=T+", "+n+" out of 5";
 if(ride.day){const o=DAILY(),d={n:ride.day,res:ride.res.map(x=>x?1:0),streak:o.n===ride.day-1?(o.streak|0)+1:1};store("nst-day",d)}
 if(ride.beat){const d=n-ride.beat.score;$("body").append(el("p","note",d>0?`You beat ${ride.beat.n}, who got ${ride.beat.score}.`:d<0?`${ride.beat.n} got ${ride.beat.score}. Still ahead of you.`:`Level with ${ride.beat.n}.`))}
 const go=[["Menu","",home],["Ride again","go",()=>board()]];
 if(ride.day)return buttons([["See my ticket","go",()=>ticket(DAILY())]]);
 $("body").prepend(orig());
 const S=ride;buttons([[["Challenge a friend","Same five strangers"],"wide pal",b=>shareIt(b,`I got ${n}/5 in No Such Thing (original mode) ${S.res.map(x=>x?"🟢":"🔴").join("")}\nSame five strangers. Beat me:`,SITE+`#ride-solo-${S.seed}-${n}-${encodeURIComponent(ME.n||"A friend")}`)],...go],2);
}

