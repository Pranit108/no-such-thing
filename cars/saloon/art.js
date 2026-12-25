/* Dead Man's Dice: every picture. Owned by the artist.
   Saloon.scene(g,dt,S) draws the whole frame for any phase; see the notes above `scene` near the end for the fields it reads. */
{(()=>{ /* a function, so that nothing in here leaks out to the other carriages */
const INK="#210c15",BONE="#fbeacb",BONE2="#d6ab7a",GOLD="#ffbe3d",GOLD2="#c97a1e",RUST="#c9481f",RUST2="#8c2b1b",OX="#7d1c25",OX2="#571019",TEAL="#2aa79b",TEAL2="#14666a",WOOD="#74371f",WOOD2="#4c1f17",WOOD3="#a35a30",NIGHT="#170810";
/* pictures written as path strings, parsed once */
const PC=new Map(),pd=d=>{let p=PC.get(d);if(!p)PC.set(d,p=new Path2D(d));return p};
const F=(g,c,d)=>{g.fillStyle=c;g.fill(pd(d))};
const L=(g,c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin="round";g.stroke(pd(d))};
const ease=k=>{k=cl(k);return k*k*(3-2*k)},back_=k=>{k=cl(k)-1;return 1+k*k*(2.7*k+1.7)},over=(k,o=1)=>{k=cl(k);return 1-exp(-k*6)*cos(k*11*o)};
/* a small picture kept at screen sharpness. ss: how much bigger it may be drawn */
const cut=(X,Y,W,Hh,paint,ss=1)=>{const k={c:null};skins.push(k);return g=>{const q=dpr*u*ss;if(!k.c){const c=k.c=document.createElement("canvas");c.width=Math.ceil(W*q);c.height=Math.ceil(Hh*q);const n=c.getContext("2d");n.setTransform(q,0,0,q,-X*q,-Y*q);paint(n)}g.drawImage(k.c,X,Y,k.c.width/q,k.c.height/q)}};
const starP=(g,x,y,r,k=.46,a=-PI/2,n=5)=>{for(let i=0;i<n*2;i++){const q=i%2?r*k:r,b=a+i*PI/n;i?g.lineTo(x+cos(b)*q,y+sin(b)*q):g.moveTo(x+cos(b)*q,y+sin(b)*q)}g.closePath()};
const star=(g,c,x,y,r,k,a)=>fill(g,c,g=>starP(g,x,y,r,k,a));

/* ---------- hats, mouths and other western gear. All in head space: (0,0) is the middle of the face ---------- */
/* three face values have a second meaning below zero here, so they spring like everything else:
   tng<0 lifts the hat, hrt<0 pulls the brim down over the eyes, grin<0 shows a toothpick */
const up_=e=>cl(-e.tng,0,2),dn_=e=>cl(-e.hrt,0,1.2),pick_=e=>cl(-e.grin*1.4,0,1);
let lastE=null,lastC=null;
const hatAt=(g,e,t,f,hand)=>{const a=up_(e),b=dn_(e);g.save();g.translate(a*15,b*17-a*27);g.rotate(a*.2+(a>1.2?sin(t*13)*.12:0));f(g);if(a>.12&&hand){g.globalAlpha*=cl(a*4);tipHand(g,hand)}g.restore()};
const tipHand=(g,h)=>{L(g,h[2]||h[1],30,"M118-34C150 4 158 54 150 118");F(g,h[1],"M84-60C96-74 122-66 128-46C134-26 120-12 104-20C92-26 82-40 84-60Z");for(const[x,y,a]of[[88,-60,.2],[97,-67,.1],[107,-69,0]]){g.save();g.translate(x,y);g.rotate(a);fill(g,h[0],g=>rr(g,-5,-2,10,26,5));g.restore()}fill(g,h[0],g=>g.ellipse(109,-36,16,17,.3,0,T))};
/* the big hat. c: [mid, dark, light] */
const cowboy=(g,c,band,o={})=>{const W=o.w||1,K=o.k||1;g.save();g.translate(0,-44);
 g.save();g.scale(1,K);
 F(g,c[0],"M-48-16C-54-52-50-88-31-96C-18-101-9-93 0-87C9-93 18-101 31-96C50-88 54-52 48-16Z");
 F(g,c[1],"M-48-16C-54-52-50-88-31-96C-24-99-17-97-12-94C-25-76-21-46-27-14Z");
 F(g,c[1],"M0-87C-5-76-6-62 0-54C6-62 5-76 0-87Z");
 L(g,c[2],4,"M20-95C34-92 44-74 46-44");g.restore();
 F(g,band[0],"M-50-34Q0-14 50-34L49-12Q0 8-49-12Z");F(g,band[1],"M-50-34Q-40-28-27-24L-28-4Q-40-7-49-12Z");
 if(o.badge)o.badge(g);
 g.scale(W,1);
 F(g,c[0],"M-122-44C-114-18-68-6 0-6C68-6 114-18 122-44C130-40 129-22 113-10C88 7 46 13 0 13C-46 13-88 7-113-10C-129-22-130-40-122-44Z");
 F(g,c[1],"M-122-44C-128-38-128-22-113-10C-88 7-46 13 0 13C46 13 88 7 113-10C90-1 46 3 0 3C-44 3-86-1-106-14C-118-24-121-34-122-44Z");
 L(g,c[2],3.500,"M46-10C84-14 110-24 119-37");if(o.on)o.on(g);g.restore()};
/* shade of the brim across the forehead */
const brimShade=(g,c,e)=>{g.save();g.beginPath();headPath(g,c);g.clip();g.globalAlpha=.42;fill(g,c.sh,g=>{const y=-26+dn_(e)*30;g.moveTo(-70,-90);g.lineTo(-70,y-6);g.quadraticCurveTo(0,y+13,70,y-6);g.lineTo(70,-90)});g.restore()};
/* the mouth: like the house mouth, with real teeth */
function lips(g,c,e){
 const y=c.my,m=e.mw,k=e.c*13,o=max(0,e.o)*24,sk=e.sk*7,L1=y+sk-k*.45,R1=y-sk-k*.45,C=y+k*.55-o*.15,at=x=>{const q=cl((x/m+1)/2);return(1-q)*(1-q)*L1+2*q*(1-q)*(C+(o>1.5?0:k*.45+0))+q*q*R1},gr=cl(e.grin,0,1.5),two=c.teeth=="two",lost=c.beaten;
 const tooth=(x,w,h,col="#fff6e0")=>{const Y=at(x+w/2)-1;fill(g,INK,g=>rr(g,x-1.800,Y-2,w+3.600,h+3.800,3.500));fill(g,col,g=>rr(g,x,Y-1,w,h+1,2.500))};
 if(o>1.5||gr>.25){
  const O=max(o,gr*15),p=g=>{g.moveTo(-m,L1);g.quadraticCurveTo(0,C,m,R1);g.bezierCurveTo(m*.78,y+k+O,-m*.78,y+k+O,-m,L1);g.closePath()};
  if(c.lip)line(g,c.lip,8,p);else line(g,"#3d0d20",4,p);
  fill(g,"#4a1020",p);g.save();g.beginPath();p(g);g.clip();
  if(two){dot(g,"#e8566b",0,y+k*.8+O*.85,m*.6,O*.4);g.restore();if(!lost)tooth(-11,9,min(12,5+O*.4));tooth(3,9,min(12,5+O*.4));return}
  if(gr>.25){const n=8,w=m*2/n;fill(g,"#fff6e0",g=>g.rect(-m,y-40,m*2,90));for(let i=0;i<n;i++){const X=-m+i*w;if(i==2&&gr>.9)fill(g,"#2a0812",g=>g.rect(X+.6,y-40,w-.6,90));if(i==5&&gr>.9)fill(g,GOLD,g=>g.rect(X+.6,y-40,w-.6,90));line(g,"#c98f7f",1.600,g=>{g.moveTo(X,y-40);g.lineTo(X,y+50)})}line(g,"#a7584f",1.600,g=>{g.moveTo(-m,(L1+y+k+O*.4)/2);g.quadraticCurveTo(0,C+O*.55,m,(R1+y+k+O*.4)/2)})}
  else{dot(g,"#e8566b",0,y+k*.7+O*.85,m*.6,O*.42);fill(g,"#fff6e0",g=>{g.moveTo(-m,L1-9);g.quadraticCurveTo(0,C-9,m,R1-9);g.lineTo(m,R1+4);g.quadraticCurveTo(0,C+6,-m,L1+4)})}
  g.restore();
 }else{line(g,c.lip||"#3d0d20",c.lip?7:5,g=>{g.moveTo(-m,L1);g.quadraticCurveTo(0,y+k,m,R1)});if(two){if(!lost)tooth(-10,8,9);tooth(3,8,9)}}
 if(e.tng>.05){const b=y+k*.5+4;fill(g,"#ff6f86",g=>{g.moveTo(-10,b);g.lineTo(-10,b+22*e.tng);g.arc(0,b+22*e.tng,10,PI,0,true);g.lineTo(10,b)});line(g,"#d3294c",2.500,g=>{g.moveTo(0,b+4);g.lineTo(0,b+20*e.tng)})}
 const q=pick_(e);if(q>.05){const s=e.sk>0?-1:1,x=cl(e.sk*-1.15,-1,1)*m*.8;g.save();g.translate(x,at(x)+1);g.rotate(cl(x/m)*.0+(x/m)*.55+(1-q)*1.2);g.globalAlpha*=q;line(g,INK,7,g=>{g.moveTo(0,0);g.lineTo(x>0?34:-34,8)});line(g,"#ffdf9e",3.600,g=>{g.moveTo(0,0);g.lineTo(x>0?34:-34,8)});g.restore()}
}
/* a crow. It has opinions */
function crow(g,x,y,s,o={}){
 g.save();g.translate(x,y);g.scale((o.flip||1)*s,s);const b=o.bob||0,c=cl(o.caw||0);
 L(g,"#e8912f",3.500,"M-6 0L-7 10M6 0L7 10M-13 11L-3 11M2 11L13 11");
 F(g,"#120a18","M-46 6C-30 2-22-10-14-22C-4-36 18-36 24-20C28-6 16 4 0 4C-14 4-28 6-46 6Z");
 F(g,"#33224a","M-38 3C-24-1-16-12-6-18C4-22 14-16 10-7C4 1-14 1-38 3Z");
 g.translate(16,-28+b*3);g.rotate((o.look||0)*.25-c*.3);dot(g,"#120a18",0,0,14,13);
 F(g,"#e8912f","M10-7C22-8 30-4 36 1L11 3Z");g.save();g.translate(10,2);g.rotate(c*.6);F(g,"#b5651b","M0-1L23 1L1 6Z");g.restore();
 if(o.blink)line(g,"#7a6a90",2.500,g=>{g.moveTo(-1,-3);g.lineTo(9,-3)});else{dot(g,GOLD,4,-3,5.500);dot(g,INK,5+(o.look||0)*1.5,-3,2.600)}
 L(g,"#120a18",3,"M-6-11L-10-18M-1-13L-2-21");g.restore();
}

/* ---------- the outlaws ---------- */
const gloves={c:"#b06a35",d:"#7c4322"};
const tess={n:"Two-Tooth Tess",key:"tess",skin:"#f2935f",sh:"#c1553f",li:"#ffc491",tw:46,jw:35,hh:126,brow:"#8e2a17",bw:8,my:37,nose:"none",pitch:300,s:80,teeth:"two",
 arm:["#f0dfc0","#b98d6a"],hand:["#f2935f","#c1553f"],cup:["#8c3f22","#5f2518","#bd6733",TEAL],
 eye:{iris:"#2aa79b",iris2:"#7fe0cf",wr:.6,lash:0,brow:"#8e2a17",brow2:"#c8481f",bk:"thin",frk:1},
 wear(g){coat(g,"#f0dfc0","#b98d6a","#fff6df",80);g.save();g.beginPath();torso(g,80);g.clip();for(let x=-70;x<80;x+=20)line(g,"#c9481f",5,g=>{g.moveTo(x*.6,-110);g.lineTo(x,44)});g.restore();
  F(g,"#6b3a22","M-26-106L-66-84C-82-60-82-6-80 40L-26 40C-34-10-34-60-20-98Z");F(g,"#8a4e2c","M26-106L66-84C82-60 82-6 80 40L26 40C34-10 34-60 20-98Z");L(g,"#c98a4e",3,"M30-102C42-60 42-10 36 40M74-58C78-36 79-4 78 36");
  F(g,TEAL2,"M-38-108Q0-84 38-108L40-88Q24-62 0-40Q-24-62-40-88Z");F(g,TEAL,"M-8-94Q18-94 38-108L40-88Q24-62 0-40Q-8-64-8-94Z");for(const[x,y]of[[14,-82],[26,-90],[4,-62],[16,-66],[-18,-84],[-10,-66]])dot(g,"#fff3da",x,y,2.600)},
 back(g,e,t){for(const s of[-1,1]){g.save();g.translate(s*42,8);g.rotate(s*(-.3+sin(t*2.300+s)*.05)-e.tilt*1.2);g.scale(s,1);for(let i=4;i>=0;i--){const x=10+i*13,y=4+i*i*1.9;dot(g,s<0?"#9c2c17":"#c9421c",x,y,13-i*.9,10,.5);if(s>0)L(g,"#ef7434",3,"M14 0L20 8M28 8L34 17")}dot(g,TEAL,70,38,6,8,.7);F(g,s<0?"#9c2c17":"#c9421c","M70 42C74 52 84 60 92 60C90 50 86 40 76 34Z");g.restore()}},
 front(g,e){F(g,"#9c2c17","M-48-60C-58-30-55 0-47 14C-43-8-42-28-26-44C-10-50 0-52 4-60Z");F(g,"#c9421c","M48-60C58-30 55 0 47 14C43-8 42-28 28-44C12-50 2-50-6-60Z");
  F(g,"#c1553f","M-4-10C-10 2-15 13-7 17C2 21 14 17 11 8C8 2 5-4 3-11Z");F(g,"#ffc491","M4-6C6 2 11 8 9 12C5 13 2 9 1 4Z");F(g,"#fff0cf","M-14 1L13-3L14 4L-13 8Z");L(g,"#d9a878",1.600,"M-3 0L-2 6M3-1L4 5");
  for(const[x,y]of[[-32,12],[-25,17],[-36,20],[-28,24],[25,17],[32,12],[36,20],[29,24]])dot(g,"#b8482f",x,y,2.100);brimShade(g,tess,e)},
 mouth(g,e){lips(g,tess,e)},
 hat(g,e,t){lastE=e;lastC=tess;hatAt(g,e,t,g=>cowboy(g,["#7a3322","#531d18","#c4703c"],[TEAL,TEAL2],{on(g){F(g,"#f2935f00","M0 0Z")},badge(g){g.save();g.translate(30,-30);g.rotate(.35);F(g,"#ffe3b0","M0 6C-9-10-8-40 4-62C14-42 12-12 5 6Z");F(g,RUST,"M-5-30C-5-44-1-54 4-62C10-50 11-40 10-30Z");L(g,"#b98d6a",2,"M2 6L4-50");g.restore()}}),tess.hand)}};
const doc={n:"Doc Molasses",key:"doc",skin:"#a86c46",sh:"#703c30",li:"#d99c66",tw:44,jw:37,hh:166,brow:"#efe4d0",bw:11,my:62,nose:"long",pitch:88,s:92,
 arm:["#4a2a42","#2c1629"],hand:["#a86c46","#703c30"],cup:["#4a3a3a","#2c2024","#7a6054",GOLD],
 eye:{iris:"#b5762a",iris2:"#ffcf6e",wr:1,bag:1,lash:0,brow:"#cdbfae",brow2:"#fff6e4",bk:"bush",must:1},
 wear(g){coat(g,"#4a2a42","#2c1629","#8a5a72",92);F(g,"#c98a22","M-26-104L-46-70L-24 40L24 40L46-70L26-104L0-60Z");F(g,"#e8ac3a","M0-60L26-104L46-70L24 40L0 40Z");for(const y of[-34,-8,18])dot(g,INK,0,y,4);
  L(g,"#ffe08a",2.600,"M4-30Q26-6 40-34");F(g,"#fff3da","M-25-106L25-106L0-56Z");F(g,"#d9c4a8","M-25-106L-4-106L0-56Z");L(g,INK,5,"M0-92C-8-78-14-66-10-48M0-92C8-78 14-66 12-46");dot(g,TEAL,0,-91,6,7.500);dot(g,"#9ff0dc",2,-93,2);
  F(g,"#2c1629","M-28-108L-56-78L-34-60L-40 40L-60 40L-74-86Z");F(g,"#64395a","M28-108L56-78L34-60L40 40L60 40L74-86Z")},
 back(){},
 front(g,e,t){F(g,"#a99c98","M-44-52C-56-20-54 22-40 44C-37 16-38-18-34-50Z");F(g,"#efe4d0","M44-52C56-20 54 22 40 44C37 16 38-18 34-50Z");
  for(const s of[-1,1]){L(g,doc.sh,3,s<0?"M-34 3Q-21 13-9 4M-31 10Q-21 17-12 11":"M34 3Q21 13 9 4M31 10Q21 17 12 11")}brimShade(g,doc,e)},
 eyes(g,e){const q={...e,lid:max(e.lid,.36+.1*sin(t*.9))};if(e.ol>1.18||e.hrt>.3)q.lid=e.lid;eye(g,doc,q,-1);eye(g,doc,q,1)},
 mouth(g,e){lips(g,doc,e)},
 over(g,e,t){const w=sin(t*1.300)*1.5,o=max(0,e.o)*4,k=e.c*4;for(const s of[-1,1]){g.save();g.scale(s,1);g.rotate(.02*w-o*.012);F(g,s<0?"#b3a59c":"#f5ead6","M-2 26C10 20 30 26 40 42C48 58 44 84 34 104C33 88 30 72 22 62C14 54 2 54-2 50Z");L(g,s<0?"#8d8080":"#cdbba6",2.500,"M10 34C22 38 32 50 35 70M4 42C14 44 24 52 28 64");g.restore()}},
 hat(g,e,t){lastE=e;lastC=doc;if(doc.beaten){F(g,doc.skin,"M-40-60C-40-104 40-104 40-60Z");F(g,doc.sh,"M-40-60C-40-88-22-95-6-96C-24-86-26-70-24-58Z");dot(g,"#ffd9a0",20,-82,8,5,.5);L(g,"#efe4d0",3,"M-4-93Q-8-108 4-112M4-93Q8-104 18-104");return}
  hatAt(g,e,t,g=>{g.save();g.translate(0,-54);F(g,"#5b4634","M-42-6C-46-40-52-82-46-108Q-20-98 0-104Q26-112 48-98C54-70 46-40 42-6Z");F(g,"#38281f","M-42-6C-46-40-52-82-46-108Q-34-102-22-101C-30-70-22-40-22-2Z");L(g,"#9a7a54",4,"M46-94C50-70 45-46 43-30");F(g,"#38281f","M4-104C10-88 26-80 34-84C28-92 22-100 22-108Z");F(g,OX,"M-44-30Q0-12 44-30L42-6Q0 12-42-6Z");F(g,OX2,"M-44-30Q-34-25-22-22L-22 1Q-34-1-42-6Z");
   g.save();g.translate(24,-28);g.rotate(.3);fill(g,"#fff6e0",g=>rr(g,-8,-22,17,25,3));star(g,RUST,.5,-10,6);g.restore();
   F(g,"#5b4634","M-92-12C-60 2-30 4 0 4C30 4 60 2 92-12C100-6 92 6 76 11C50 18 26 20 0 20C-26 20-50 18-76 11C-92 6-100-6-92-12Z");F(g,"#38281f","M-92-12C-98-4-90 7-76 11C-50 18-26 20 0 20C26 20 50 18 76 11C50 13 26 13 0 12C-40 12-76 6-92-12Z");L(g,"#9a7a54",3,"M44 1C64 0 80-4 89-9");g.restore()},doc.hand)}};
const ma={n:"Ma Cactus",key:"ma",skin:"#a9c072",sh:"#6d8b50",li:"#d8e8a0",tw:54,jw:50,hh:114,brow:"#fff4e2",bw:6,my:33,nose:"small",lash:1,lip:"#c22f49",pitch:290,s:88,
 arm:["#8f2440","#5f142c"],hand:["#a9c072","#6d8b50"],cup:["#a0526a","#6c2f48","#d8849a","#ffe3b0"],
 eye:{iris:"#6b3a1e",iris2:"#d08a3a",wr:.8,lash:1,brow:"#e6d3c4",brow2:"#fffaf0",bk:"thin",rose:1},
 wear(g){coat(g,"#8f2440","#5f142c","#d05a72",88);g.save();g.beginPath();torso(g,88);g.clip();for(let i=0;i<40;i++){const x=-84+(i%8)*24+(floor(i/8)%2)*12,y=-92+floor(i/8)*22;dot(g,x<-36?"#c98a96":"#ffe3d0",x,y,3)}g.restore();
  F(g,"#e3b99a","M-40-104C-56-96-60-80-54-70Q-44-62-36-72Q-26-58-14-68Q-4-56 0-64L0-104Z");F(g,"#fff1d8","M40-104C56-96 60-80 54-70Q44-62 36-72Q26-58 14-68Q4-56-0-64L-6-104Z");dot(g,GOLD2,0,-70,10,12);dot(g,TEAL,0,-70,7,9);dot(g,"#bff5e6",2,-73,2.500)},
 back(g,e,t){const n=17;for(const[c,r,q]of[["#8e2c49",101,0],["#dd6472",101,1]])fill(g,c,g=>{for(let i=0;i<=n;i++){const a=PI*.86+PI*1.280*i/n,x=cos(a)*r*(1+.012*sin(t*2+i)),y=-14+sin(a)*r;if(q&&x<-34)continue;g.moveTo(x+13,y);g.arc(x,y,14,0,T)}});
  dot(g,"#b13e58",0,-14,98,96);F(g,"#dd6472","M-34-104C10-124 98-88 98-14C98 20 84 48 62 64L20 30Z");
  dot(g,"#c98a6a",0,-10,84,82);F(g,"#ffe3bd","M-20-90C30-104 84-64 84-10C84 20 72 42 56 56L0 20Z");line(g,"#d9a27c",2,g=>{for(let i=0;i<11;i++){const a=PI*1.02+i*PI*.096;g.moveTo(cos(a)*62,-10+sin(a)*60);g.lineTo(cos(a)*81,-10+sin(a)*79)}});
  if(!ma.beaten){for(const[x,y,c]of[[-6,-117,"#ffcf5e"],[24,-119,"#ff8f7a"]])for(let i=0;i<6;i++){const a=i*PI/3+x;dot(g,c,x+cos(a)*9,y+sin(a)*7,7,5,a)}dot(g,RUST2,-6,-117,5);dot(g,RUST2,24,-119,5)}},
 front(g,e){F(g,"#cbb9b4","M-54-20C-60-62-24-76 0-72L0-50C-20-48-44-38-54-20Z");F(g,"#fffaf0","M54-20C60-62 24-76-8-72L-8-52C20-50 44-38 54-20Z");for(const[x,y,r]of[[-42,-44,11],[-24,-55,12],[-4,-58,12],[16,-57,12],[34,-50,11],[47,-36,9]]){dot(g,x<-10?"#e6d8cf":"#fff",x,y,r);line(g,"#cbb9b4",2,g=>g.arc(x,y,r*.5,.3,4.300))}
  L(g,"#f2f7cf",2.400,"M-40 20L-46 15M-34 30L-39 27M40 24L46 19M30 38L35 34M-16-34L-18-41M12-34L14-41");
  for(const s of[-1,1]){g.save();g.scale(s,1);F(g,s<0?"#8e2c49":"#dd6472","M0 64C10 56 34 56 40 70C36 86 14 84 0 70Z");F(g,s<0?"#8e2c49":"#dd6472","M2 66C14 74 20 92 16 108L6 100Q4 82 0 72Z");g.restore()}dot(g,"#b13e58",0,67,8,7)},
 mouth(g,e){lips(g,ma,e)},
 hat(g,e,t){lastE=e;lastC=ma;const a=up_(e),b=dn_(e);if(b>.03){g.save();g.beginPath();headPath(g,ma);g.clip();g.globalAlpha=b*.5;fill(g,ma.sh,g=>g.rect(-70,-80,140,72));g.restore()}if(a>.12){g.save();g.translate(-6,16);g.globalAlpha*=cl(a*4);tipHand(g,ma.hand);g.restore()}}};
const undertaker={n:"Mr Graves",key:"undertaker",skin:"#cdc0d3",sh:"#8a7a9c",li:"#f3ecf2",tw:41,jw:29,hh:166,brow:"#2b1a2c",bw:4,my:54,nose:"long",pitch:72,s:82,
 arm:["#2b1b30","#170d1c"],hand:["#cdc0d3","#8a7a9c"],cup:["#33233a","#1c111f","#64496c","#cdc0d3"],
 eye:{iris:"#9aa7b8",iris2:"#dfe8f0",wr:.9,sunk:1,lash:0,brow:"#2b1a2c",brow2:"#4a324c",bk:"thin"},
 wear(g){coat(g,"#2b1b30","#170d1c","#64496c",82);F(g,"#efe6da","M-24-108L-28-132L-8-104L0-62L-12-60Z");F(g,"#fffaf0","M24-108L28-132L8-104L0-62L12-60Z");F(g,"#120a18","M-9-104L9-104L5-92L12-52L0-36L-12-52L-5-92Z");L(g,"#6b4f78",2,"M3-90L7-56");
  F(g,"#170d1c","M-26-110L-52-82L-30-62L0 6L-14-60Z");F(g,"#3f2a47","M26-110L52-82L30-62L0 6L14-60Z");
  if(!undertaker.beaten)for(const s of[-1,1]){L(g,s<0?"#b98216":"#ffc93f",9,s<0?"M-32-104C-46-70-44-20-46 34":"M32-104C46-70 44-20 46 34");L(g,INK,1.600,s<0?"M-46-70L-41-70M-49-56L-41-56M-50-42L-45-42M-50-28L-42-28M-50-14L-45-14M-50 0L-42 0":"M46-70L41-70M49-56L41-56M50-42L45-42M50-28L42-28M50-14L45-14M50 0L42 0")}},
 back(){},
 front(g,e){F(g,"#8a7a9c","M-41 6C-34 16-30 34-30 50C-24 40-22 22-28 8Z");F(g,"#a897b6","M41 6C34 16 30 34 31 50C24 40 22 22 28 8Z");L(g,"#8a7a9c",2.500,"M-13 27C-20 33-24 42-24 50M13 27C20 33 24 42 24 50M-5 74Q0 77 5 74");brimShade(g,undertaker,e)},
 eyes(g,e){for(const s of[-1,1]){dot(g,"#7a6788",21*s,-13,18,19);dot(g,"#5e4b70",21*s,-9,17,15)}const c={...undertaker,sh:"#8a7a9c"},q={...e,pup:e.pup*.62};eye(g,c,q,-1);eye(g,c,q,1)},
 mouth(g,e){lips(g,undertaker,{...e,mw:e.mw*.9})},
 hat(g,e,t){lastE=e;lastC=undertaker;const caw=e.o>.5?abs(sin(t*9)):0,bl=(t*.61)%1<.045||abs(sin(t*.37))>.995;if(undertaker.beaten){F(g,"#2b1a2c","M-41-44C-46-84 10-96 41-44C20-64-14-64-41-44Z");crow(g,2,-86,1,{look:sin(t*.7),blink:bl,caw});return}
  hatAt(g,e,t,g=>{g.save();g.translate(0,-54);F(g,"#231527","M-40-4C-40-50-38-92-46-118Q0-130 46-118C38-92 40-50 40-4Z");F(g,"#120a16","M-40-4C-40-50-38-92-46-118Q-30-122-18-123C-22-80-20-40-20 0Z");L(g,"#5a4062",4,"M41-112C36-90 36-60 37-34");F(g,"#5a4062","M-40-30Q0-14 40-30L40-8Q0 10-40-8Z");F(g,"#3d2944","M-40-30Q-30-25-20-23L-20 1Q-32-2-40-8Z");
   const w=sin(t*1.700)*4;fill(g,"#3d2944",g=>{g.moveTo(-36,-26);g.bezierCurveTo(-62,-10,-60+w,34,-78+w,66);g.lineTo(-58+w,74);g.bezierCurveTo(-46,40,-44,10,-28,-6)});fill(g,"#5a4062",g=>{g.moveTo(-34,-22);g.bezierCurveTo(-50,0,-44+w*.6,30,-54+w*.6,56);g.lineTo(-40+w*.6,58);g.bezierCurveTo(-34,30,-32,6,-22,-6)});
   F(g,"#231527","M-78-10C-50 2-26 4 0 4C26 4 50 2 78-10C86-4 78 7 64 12C42 18 22 20 0 20C-22 20-42 18-64 12C-78 7-86-4-78-10Z");F(g,"#120a16","M-78-10C-84-2-76 8-64 12C-42 18-22 20 0 20C22 20 42 18 64 12C42 13 22 13 0 12C-34 12-62 6-78-10Z");L(g,"#5a4062",3,"M40 2C56 0 68-3 76-7");
   crow(g,58,-20,.8,{look:sin(t*.7),blink:bl,caw,bob:max(0,sin(t*2.3))});g.restore()},undertaker.hand)}};

/* ---------- the six regulars in western gear ---------- */
const GEAR=[
 {hat:["#ecd3a0","#b98f5b","#fff6d6"],band:[TEAL,TEAL2],cloth:["#2f8073","#1c5a58","#ffe3b0",RUST],eye:{iris:"#4f8fb8",iris2:"#b8e2f2",brow:"#d9cbd6",brow2:"#fff",bk:"bush",wr:1,glass:"round"}},
 {hat:["#a3275e","#6d1444","#e86a94"],band:[GOLD,GOLD2],cloth:["#8d1f55","#5d1240","#ffc94d",TEAL],clip:-58,feather:"#fff0d8",eye:{iris:"#8a4fc4",iris2:"#d9b0ff",brow:"#0f5f66",brow2:"#1b8f8c",bk:"thin",lash:1,wr:.35,shadow:"#1b8f8c"}},
 {hat:["#7a4424","#4f2817","#c07c40"],band:["#157c86","#0c5560"],cloth:["#d99a26","#a56a1a","#fff0d0",OX],eye:{iris:"#3f8f9a",iris2:"#a5e6e2",brow:"#8f2a26",brow2:"#dd5a35",bk:"bush",wr:.9}},
 {hat:["#e8dcc6","#b39a86","#fffaf0"],band:["#7549ae","#523080"],cloth:["#a679dc","#7549ae","#fff1f3",GOLD],clip:-54,badge:1,eye:{iris:"#5a2f1c",iris2:"#b8713c",brow:"#d6c6d8",brow2:"#fff",bk:"thin",lash:1,wr:.8,glass:"half"}},
 {hat:["#2b1833","#170a1e","#6a4a80"],band:["#cfd6e0","#8a92a6"],cloth:["#4b39b8","#30248a","#cfd6e0","#d3294c"],eye:{iris:"#5f8a2a",iris2:"#c8f07a",brow:"#24102b",brow2:"#4b2455",bk:"thin",wr:.5}},
 {hat:["#b81f38","#7a1230","#ff7a7a"],band:[GOLD,GOLD2],cloth:["#24102b","#160919","#ffc94d","#d3294c"],eye:{iris:"#a8641e",iris2:"#ffd27a",brow:"#24102b",brow2:"#4b2455",bk:"thin",wr:.55,glass:"mono"}}
];
/* a striped blanket thrown over the shoulders */
function poncho(g,s,c){
 const P=g=>{g.moveTo(-24,-106);g.bezierCurveTo(-s*.8,-94,-s*1.120,-40,-s*1.150,46);g.lineTo(s*1.150,46);g.bezierCurveTo(s*1.120,-40,s*.8,-94,24,-106);g.closePath()};
 fill(g,c[0],P);g.save();g.beginPath();P(g);g.clip();
 const zig=(y,h,col,n=13)=>{fill(g,col,g=>{for(let i=0;i<=n*2;i++){const x=-s*1.2+i*s*2.4/(n*2);i?g.lineTo(x,y+(i%2?h:0)+abs(x)*.12):g.moveTo(x,y+abs(x)*.12)}for(let i=n*2;i>=0;i--){const x=-s*1.2+i*s*2.4/(n*2);g.lineTo(x,y+h*.9+(i%2?h:0)+abs(x)*.12)}})};
 zig(-66,9,c[2]);zig(-42,9,c[3]);zig(-12,9,c[2]);zig(14,9,c[3]);
 g.globalAlpha=.38;fill(g,c[1],g=>{g.moveTo(-s*1.3,50);g.lineTo(-s*1.3,-112);g.lineTo(-22,-112);g.bezierCurveTo(-s*.5,-60,-s*.42,0,-s*.5,50)});g.globalAlpha=1;
 line(g,c[2],4,g=>{g.moveTo(26,-104);g.bezierCurveTo(s*.8,-92,s*1.120,-40,s*1.140,46)});g.restore();
}
const scarf=(g,a,b)=>{F(g,b,"M-34-112Q0-92 34-112L38-96Q20-74 0-62Q-20-74-38-96Z");F(g,a,"M-6-102Q18-102 34-112L38-96Q20-74 0-62Q-8-80-6-102Z");for(const[x,y]of[[12,-92],[24,-98],[5,-78],[-16,-94],[-8,-80]])dot(g,"#fff3da",x,y,2.300)};
const kitted=new Map();
/* disguise(ch): the same face in western gear. disguise(ch,{stranger:true}) is the dark one who wears your face */
function disguise(ch,o={}){
 if(ch.gear||!CH.includes(ch))return ch;const id=CH.indexOf(ch)+(o.stranger?"s":"");if(kitted.has(id))return kitted.get(id);
 const k=GEAR[CH.indexOf(ch)%6],dark=o.stranger,H1=dark?["#33202b","#1c0f18","#7a4a44"]:k.hat,B1=dark?["#9a2f22","#651a18"]:k.band,cl1=dark?["#5a3a30","#2c1820","#e8c48a","#9a2f22"]:k.cloth;
 const c={...ch,n:dark?"The Stranger":ch.n,key:dark?"reflection":ch.key||"p"+CH.indexOf(ch),gear:true,base:ch,eye:{...k.eye,...(dark?{dusk:1}:{})},arm:[cl1[0],cl1[1]],hand:[ch.skin,ch.sh],cup:dark?["#3a2430","#1f121b","#7a4a44","#9a2f22"]:[k.hat[1],cl1[1],k.hat[0],k.band[0]],
  wear(g,e,t){poncho(g,ch.s*.92,cl1);scarf(g,dark?"#9a2f22":B1[0],dark?"#651a18":B1[1])},
  back(g,e,t){if(k.clip){g.save();g.beginPath();g.rect(-220,k.clip,440,400);g.clip();ch.back(g,e,t);g.restore()}else ch.back(g,e,t)},
  front(g,e,t){ch.front(g,e,t);brimShade(g,ch,e);if(dark){g.save();g.beginPath();headPath(g,ch);g.clip();g.globalAlpha=.3;fill(g,"#2a0f2e",g=>g.rect(-80,-90,160,72+dn_(e)*22));g.restore()}},
  mouth(g,e){lips(g,c,e)},
  hat(g,e,t){lastE=e;lastC=c;if(c.beaten)return;hatAt(g,e,t,g=>cowboy(g,H1,B1,{w:dark?1.060:1,k:dark?.9:1,badge(g){if(k.badge&&!dark){star(g,GOLD2,1,-19,15);star(g,GOLD,0,-21,14)}else if(k.feather&&!dark){g.save();g.translate(-34,-26);g.rotate(-.5);F(g,k.feather,"M0 6C-14-12-16-52 0-80C16-52 14-12 5 6Z");L(g,"#c98a96",2,"M2 6L1-64");g.restore()}else if(!dark||1)for(const x of[-30,-15,0,15,30]){dot(g,dark?"#e8c48a":B1[1],x,-15+(900-x*x)*-.004+4,3.600)}}}),c.hand)}};
 kitted.set(id,c);return c;
}
const cast={tess,doc,ma,undertaker,get reflection(){return disguise(CH[typeof ME=="object"&&CH[ME.f]?ME.f:0],{stranger:true})}};

/* Ma's eyes: soft lashes, so the sweetness is believable */
ma.lash=0;ma.eyes=(g,e)=>{const c={...ma,lash:0};eye(g,c,e,-1);eye(g,c,e,1);for(const s of[-1,1]){const op=cl(s<0?e.ol:e.or,0,1.35),y=op<.14?-14+(e.hap?-6:4):-14-14*op+28*op*e.lid,x=21*s;if(op>=.14)line(g,"#35123a",4,g=>{g.moveTo(x-13,y+6);g.quadraticCurveTo(x,y-5,x+13,y+6)});line(g,"#35123a",3,g=>{g.moveTo(x+11*s,y+4);g.lineTo(x+18*s,y-2);g.moveTo(x+7*s,y);g.lineTo(x+12*s,y-7)})}};

/* ---------- expressions ---------- */
const S_=(t,a,b)=>ease((t-a)/(b-a));
Object.assign(EMO,{
 /* the squint: the sun is low and so is their opinion of you */
 saloon_squint:t=>({ol:.72,or:.62,lid:.4,ba:.95,bl:-.6,bR:-.5,c:-.2,mw:16,sk:.35,pup:.8,px:0,py:0,hy:3,tilt:.05}),
 /* the slow grin, one tooth short */
 saloon_grin:t=>{const k=S_(t,.1,1.4);return{c:.1+.95*k,mw:14+16*k,grin:1.4*k,lid:.18+.22*k,ba:.55*k,bl:-.2*k,bR:.2+.6*k,tilt:.1*k,hy:-3*k,px:0,py:0}},
 /* a toothpick goes from one corner to the other, and back */
 saloon_pick:t=>{const k=sin(t*2.700);return{grin:-1,sk:.75*k,lid:.4,px:-k*.55,c:.1,mw:18,bl:-.1+max(0,k)*.7,bR:-.1+max(0,-k)*.7,tilt:-k*.06,hx:k*2}},
 /* one corner of the mouth has stopped taking orders */
 saloon_lip:t=>{const q=sin(t*2.600)>-.3?max(0,sin(t*21)):0;return{sk:.15+q*1.300,c:-.15,mw:16+q*3,ol:1.050,or:1.050-q*.3,pup:.75,sw:.4,px:0,py:0,hx:q*1.500,bl:.25,bR:.25+q*.4}},
 /* a tip of the hat */
 saloon_tip:t=>{const k=S_(t,0,.3)*(1-S_(t,1.700,2.200));return{tng:-k,c:.65,mw:20,sk:.35,ol:k>.5?0:1,or:k>.5?0:1,hap:1,hy:9*k,tilt:.1*k,bl:.3,bR:.3}},
 /* the worst poker face in the territory */
 saloon_poker:t=>({ol:1.300,or:1.300,lid:0,pup:.5,px:[0,.95,-.9,.8,0,-1][floor(t*3.200)%6],py:-.15,bl:1.200,bR:1.200,c:0,mw:floor(t*2)%2?7:10,o:floor(t*2)%2?.22:0,sw:1.200,blush:1,hx:sin(t*39)*1.100,hy:-4}),
 /* lost, and disgusted about it */
 saloon_disgust:t=>({c:-1.100,mw:21,sk:.8,lid:.44,ba:.8,bl:-.5,bR:.5,px:1,py:.35,tilt:.2,hx:13,hy:5,o:t<.55?.7:0,blush:.4}),
 /* the cold stare from under the brim */
 saloon_cold:t=>({hrt:-1,ol:.86,or:.86,lid:.34,pup:.5,ba:.5,bl:-.4,bR:-.4,c:-.3,mw:15,px:0,py:0,hy:7}),
 /* hat in the air */
 saloon_yeehaw:t=>({tng:-1.700,c:1,o:.95,mw:29,ol:0,or:0,hap:1,bl:.9,bR:.9,y:-abs(sin(t*7))*14,tilt:sin(t*7)*.12,blush:.4}),
 /* a gulp you could hear in the next carriage */
 saloon_gulp:t=>{const q=t%1.300,k=q<.35?sin(q/.35*PI):0;return{c:-.45,mw:13-k*4,o:k*.2,ol:1.200,or:1.200,pup:.6,bl:.9,bR:.9,ba:-.5,hy:k*11,sw:.8,px:0,py:k*.3}},
 /* sweet as pie, and then the eyes open */
 saloon_sugar:t=>t<1.250?{c:1,mw:22,ol:0,or:0,hap:1,blush:1,tilt:.13,bl:.5,bR:.5,hy:sin(t*6)*2}:{c:1,mw:23,ol:.95,or:.95,lid:.3,ba:1.100,bl:-.5,bR:-.5,pup:.45,blush:.2,tilt:.02,px:0,py:0,hy:4},
 /* nods off, wakes up as if nothing happened */
 saloon_snooze:t=>t<1.750?{ol:max(0,.5-t),or:max(0,.4-t),c:-.1,o:.12+.14*sin(t*4),mw:12,hy:t*13,tilt:.05+t*.09,bl:-.2,bR:.2}:{ol:1.300,or:1.300,lid:0,pup:.6,bl:1.200,bR:1.200,c:.1,mw:12,hy:-9,tilt:0,px:t>2.200?.8:0},
 /* caught looking under your cup */
 saloon_peek:t=>t<1.350?{px:-.55,py:1.200,lid:.12,bl:.8,bR:.8,hx:-13,hy:12,y:-6,tilt:-.13,c:.15,mw:10,sk:.35}:{px:.95,py:-.95,ol:1.200,or:1.200,lid:0,bl:1.200,bR:1.200,mw:7,o:.24,c:0,blush:1,sw:1,hx:8,tilt:.07},
 /* counting on fingers, lips moving */
 saloon_sums:t=>({px:sin(floor(t*2.500)*2.100)*.8,py:-.85,bl:.5,bR:.9,o:.12+.12*abs(sin(t*8)),mw:11,c:0,tilt:-.07,lid:.05})
});
const onHead=(g,c,f)=>{g.save();g.translate(0,-196);if(lastE&&(lastC===c||lastC&&lastC.key===c.key))g.rotate(lastE.tilt);f(g);g.restore()};
const glint=(g,x,y,r,col="#fff",a=0)=>{if(r<.4)return;g.save();g.translate(x,y);g.rotate(a);fill(g,col,g=>{for(let i=0;i<4;i++){g.rotate(PI/2);g.moveTo(r*1.900,0);g.quadraticCurveTo(r*.16,r*.16,0,r*1.900);g.lineTo(0,0)}});g.restore()};
const note=(g,x,y,z,c)=>{line(g,INK,z*.5+4,g=>{g.moveTo(x+z*.45,y);g.lineTo(x+z*.45,y-z*1.700);g.lineTo(x+z*1.100,y-z*1.300)});dot(g,INK,x,y,z*.62+2,z*.5+2,-.3);line(g,c,z*.3,g=>{g.moveTo(x+z*.45,y);g.lineTo(x+z*.45,y-z*1.700);g.lineTo(x+z*1.100,y-z*1.300)});dot(g,c,x,y,z*.6,z*.48,-.3)};
Object.assign(FX,{
 saloon_squint(g,c,a){g.globalAlpha*=.75;for(let i=0;i<5;i++){const f=(a*.9+i*.23)%1,x=130-f*280,y=-250+i*34+sin(a*3+i)*6;line(g,"#ffe9c0",2.500,g=>{g.moveTo(x,y);g.quadraticCurveTo(x+16,y-5,x+34+i*4,y)})}},
 saloon_grin(g,c,a){const k=a-1.450;if(k>0&&k<.6)onHead(g,c,g=>glint(g,11,(c.my||40)+3,16*sin(k/.6*PI),"#fff",k*2))},
 saloon_lip(g,c,a){if(sin(a*2.600)>-.3)onHead(g,c,g=>line(g,"#fff3da",3.500,g=>{const y=c.my||40,q=sin(a*21)*2;for(const[p,r]of[[-10,-.5],[0,0],[10,.5]]){g.moveTo(33+q,y+p);g.lineTo(43+q,y+p*1.500)}}))},
 saloon_tip(g,c,a){const k=a-.35;if(k>0&&k<.5)onHead(g,c,g=>glint(g,118,-84,13*sin(k/.5*PI)))},
 saloon_poker(g,c,a,f){for(let i=0;i<3;i++){const q=(a*.6+i*.33)%1;g.globalAlpha=f*sin(q*PI);note(g,44+q*46+sin(a*4+i)*6,-172-q*70,9+i%2*3,i%2?TEAL:GOLD)}},
 saloon_disgust(g,c,a,f,say){if(a<1.300){g.globalAlpha=f*cl((1.300-a)*4);say("BAH",-74,-238-a*14,34*back_(a*5)+.1,-.16,"#ff8a4a")}},
 saloon_cold(g,c,a){const k=a-.4;if(k>0&&k<.7)onHead(g,c,g=>{for(const s of[-1,1])glint(g,21*s+6,-17,11*sin(k/.7*PI),"#fff",.3)})},
 saloon_yeehaw(g,c,a,f,say){say("YEE",-78,-262+sin(a*9)*5,30*back_(a*4)+.1,-.22,GOLD);if(a>.35)say("HAW",84,-250+cos(a*9)*5,34*back_((a-.35)*4)+.1,.18,"#7fe0cf")},
 saloon_gulp(g,c,a,f){const q=a%1.300,k=q<.35?sin(q/.35*PI):0;dot(g,c.sh||INK,0,-104-k*16,7,8);dot(g,c.li||BONE,2,-106-k*16,3,4);line(g,"#fff3da",3,g=>{for(const s of[-1,1])if(k>.2){g.moveTo(s*30,-118);g.lineTo(s*39,-122);g.moveTo(s*30,-106);g.lineTo(s*40,-105)}})},
 saloon_sugar(g,c,a,f){if(a<1.300)for(let i=0;i<4;i++){const q=(a*.7+i*.25)%1;g.globalAlpha=f*sin(q*PI);heart(g,i%2?"#ff9aa6":"#ff5b6e",[-70,72,-88,60][i]+sin(a*4+i)*5,-190-q*70,8+i%2*4)}else{const k=(a-1.300)/.6;if(k<1)onHead(g,c,g=>glint(g,25,-18,15*sin(k*PI),"#fff",.4))}},
 saloon_snooze(g,c,a,f,say){if(a<1.750)for(let i=0;i<3;i++){const q=(a*.6+i*.33)%1;g.globalAlpha=f*sin(q*PI);say("Z",50+q*42,-216-q*70,14+q*18,.15,"#ffe3b0")}else line(g,"#fff",5,g=>{for(let i=0;i<7;i++){const r=PI*(1.100+i*.133),q=108+sin(a*22+i)*5;g.moveTo(cos(r)*q,-196+sin(r)*q);g.lineTo(cos(r)*(q+17),-196+sin(r)*(q+17))}})},
 saloon_peek(g,c,a,f){if(a>1.350)for(let i=0;i<2;i++){const q=((a-1.350)*.8+i*.5)%1;g.globalAlpha=f*sin(q*PI);note(g,40+q*50,-170-q*66,10,GOLD)}},
 saloon_sums(g,c,a,f,say){const n=1+floor(a*2.500)%5;g.globalAlpha=f;say(String(n),76,-236,30,.12,GOLD)}
});
/* moods: how they sit at the table between the big moments. Steady, so they can be held as long as you like */
Object.assign(MOODS,{
 saloon_sit:(t,a)=>({c:.12,px:a.gx*.5,py:.15+a.gy,lid:.26,bl:-.1,bR:.1+.2*sin(t*.7),tilt:.03+sin(t*.8)*.02,mw:17,sk:.15}),
 saloon_mull:t=>({c:-.15,px:sin(t*1.100)>0?.8:-.7,py:-.7,lid:.12,bl:.2,bR:.85,tilt:-.07+sin(t*1.100)*.04,mw:13,sk:.6,hy:2}),
 saloon_sly:t=>({c:.7,px:.15,py:.05,lid:.42,bl:-.2,bR:.8,sk:.55,mw:20,tilt:.09,hy:-2}),
 saloon_duel:t=>({lid:.36,ol:.86,or:.86,ba:.75,bl:-.5,bR:-.5,c:-.25,mw:15,px:0,py:0,pup:.75,hrt:-.35,hy:4}),
 saloon_beat:t=>({c:-.8,mw:16,lid:.4,ol:.8,or:.8,ba:-1,bl:.3,bR:.3,px:-.2,py:.9,hy:14,tilt:-.1+sin(t*1.200)*.03,y:8}),
 saloon_proud:t=>({c:.9,mw:23,lid:.4,bl:.1,bR:1,px:0,py:-.1,tilt:.12,hy:-5,sk:.3,grin:.9})
});

/* ---------- extreme close-up of a pair of eyes ---------- */
/* closeup(g,ch,actor,{x,y,w,h, twitch:0..1, sweat:0..1, look:[-1..1,-1..1], tell, marks, s, dim})
   x,y is the top left corner. tell says what the twitch does: lid (default), brow, grin, blink, dart, pupil, sweat, vein, all.
   marks:true adds little ink dashes so the twitch also reads with reduced motion */
const drop=(g,x,y,r)=>{fill(g,"#10404a",g=>{g.moveTo(x,y-r*2-2);g.bezierCurveTo(x+r*.8,y-r*.7,x+r+2,y-r*.2,x+r+2,y+r*.2);g.arc(x,y+r*.2,r+2,0,PI);g.bezierCurveTo(x-r-2,y-r*.2,x-r*.8,y-r*.7,x,y-r*2-2)});fill(g,"#8fe3ea",g=>{g.moveTo(x,y-r*2+2);g.bezierCurveTo(x+r*.6,y-r*.7,x+r,y-r*.2,x+r,y+r*.2);g.arc(x,y+r*.2,r,0,PI);g.bezierCurveTo(x-r,y-r*.2,x-r*.6,y-r*.7,x,y-r*2+2)});dot(g,"#fff",x+r*.3,y,r*.28,r*.4,.3)};
const HAIR={tess:["#9c2c17","#c9421c"],doc:["#a99c98","#efe4d0"],ma:["#cbb9b4","#fffaf0"],undertaker:null,p0:["#d9c3dc","#fff"],p1:["#0f5f66","#1b8f8c"],p2:null,p3:["#cdb7d6","#fff"],p4:["#160919","#24102b"],p5:["#160919","#24102b"]};
const HATS={tess:["#7a3322","#531d18","#c4703c"],doc:["#5b4634","#38281f","#9a7a54"],ma:["#dd6472","#8e2c49","#ffe3bd"],undertaker:["#231527","#120a16","#5a4062"],reflection:["#33202b","#1c0f18","#7a4a44"]};
function closeup(g,ch,a,o={}){
 const c=ch,E=c.eye||{iris:"#7a4a2a",iris2:"#e0a860",wr:.5,brow:c.brow,brow2:c.brow,bk:"thin"},id=c.base?"p"+CH.indexOf(c.base):c.key,e=a&&a.e&&a.e.ol!=null?a.e:{...BASE,hap:0,br:0};
 const x=o.x??-HW,y=o.y??-200,W=o.w??HW*2,Hh=o.h??180,tw=cl(o.twitch||0),tell=o.tell||"lid",has=k=>tell==k||tell=="all"?tw:0,j=calm?.4:sin(t*47)*.55+sin(t*71)*.45,s=o.s||min(W/352,Hh/132),lk=o.look||[e.px,e.py],cheek=cl(max(0,e.c-.45)*1.100+has("grin")*(1+j*.12)),sweat=cl(max(o.sweat||0,cl(e.sw)*.7,has("sweat")));
 g.save();g.beginPath();g.rect(x,y,W,Hh);g.clip();g.translate(x+W/2,y+Hh*(o.cy||.55));g.scale(s,s);if(!calm)g.translate(sin(t*.7)*1.500,sin(t*1.900)*1.200+e.hy*.25);
 const X0=-W/2/s-10,X1=-X0,Y0=-Hh/s,Y1=Hh/s;
 /* what is behind the head */
 fill(g,"#d9642a",g=>g.rect(X0,Y0,X1-X0,Y1-Y0));fill(g,"#f39a45",g=>g.rect(160,Y0,X1-160,Y1-Y0));if(X1>230){fill(g,"#ffc96b",g=>g.arc(330,30,110,0,T));fill(g,"#8c2b1b",g=>{g.moveTo(X0,Y1);g.lineTo(X0,40);g.lineTo(-330,34);g.lineTo(-310,60);g.lineTo(-210,64);g.lineTo(-210,Y1);g.moveTo(X1,Y1);g.lineTo(X1,58);g.lineTo(390,54);g.lineTo(370,74);g.lineTo(200,70);g.lineTo(200,Y1)})}
 const hr=HAIR[id];if(hr){F(g,hr[0],"M-226-300C-246-90-240 40-214 180L-150 180L-150-300Z");F(g,hr[1],"M226-300C246-90 240 40 214 180L150 180L150-300Z")}
 /* the face, its shadow side, its burning edge */
 F(g,c.skin,"M-200-300L200-300C212-80 206 60 170 300L-170 300C-206 60-212-80-200-300Z");
 g.save();g.beginPath();g.rect(-204,-320,408,640);g.clip();
 F(g,c.sh,"M-214-300L-150-300C-176-150-186-60-164 0C-146 50-150 90-120 150L-96 300L-214 300Z");F(g,c.li,"M206-300L190-300C200-110 196-20 180 40C168 92 160 150 140 300L190 300L214 40Z");g.restore();
 /* sockets, nose */
 for(const q of[-1,1]){g.save();g.scale(q,1);g.globalAlpha=E.sunk?.9:q<0?.75:.42;F(g,c.sh,"M22-8C28-54 66-70 104-64C146-58 172-34 168 2C160 40 126 56 92 52C54 48 24 34 22-8Z");if(E.sunk){g.globalAlpha=.55;F(g,"#54416a","M30-2C36-36 66-50 100-46C136-42 158-24 154 4C146 36 118 46 90 42C56 38 32 26 30-2Z")}g.restore()}
 F(g,c.sh,"M-14-78C-30-46-20-14-24 20C-30 66-54 92-46 116C-36 138-8 130 6 140C24 148 44 136 46 118C30 128 16 118 10 96C0 40-2-20 4-78Z");F(g,c.li,"M12-56C14-10 18 40 30 84C36 104 26 114 16 104C6 66 2-4 12-56Z");
 if(c.nose=="bulb"){dot(g,"#d9574f",0,104,58,46);dot(g,"#f58670",12,92,36,28);dot(g,"#ffd9c0",24,82,11)}
 g.globalAlpha=.3+e.blush*.4+(E.rose?.15:0);for(const q of[-1,1])dot(g,"#ff4f6d",112*q,92,54,32);g.globalAlpha=1;
 if(E.frk)for(const[p,q,r]of[[-70,72,5],[-92,84,6],[-116,72,5],[-104,98,5],[-60,94,4],[-134,92,5],[66,74,5],[90,86,6],[114,74,5],[102,100,5],[132,90,5],[0,40,4],[-6,60,4],[12,30,4]])dot(g,"#b8482f",p,q,r);
 if(E.frk){g.save();g.rotate(-.04);fill(g,"#fff0cf",g=>rr(g,-46,16,92,30,12));fill(g,"#e8c99a",g=>g.rect(-14,18,28,26));for(const[p,q]of[[-6,24],[6,24],[-6,36],[6,36]])dot(g,"#b98d5a",p,q,2);g.restore()}
 /* worry lines between the brows */
 {const f=cl(.35+e.ba*.6+E.wr*.3);g.globalAlpha=.55*f;L(g,INK,4.500,"M-13-62C-18-46-16-34-12-26M11-64C17-48 16-36 11-26");L(g,INK,3,"M-60-92Q0-80 60-94M-44-106Q0-96 50-108");g.globalAlpha=1}
 /* each eye */
 for(const q of[-1,1]){
  const R=q>0?1:0,bl=has("blink"),raw=(q<0?e.ol:e.or)*(1-bl),op=cl(raw,0,1.350)*(1-e.lid*.62),tL=R?has("lid"):0,pf=has("lid")*(R?1:.25),sq=cheek*15+pf*(12+7*j);
  g.save();g.translate(92*q,0);g.scale(q,1);
  const uy=6-op*52,lo=cl(.35+raw*.65)*25-sq,up=g=>{g.moveTo(-56,9);g.bezierCurveTo(-40,uy+4,6,uy-8,62,-7)},E1=g=>{up(g);g.bezierCurveTo(46,lo+2,2,lo+12,-56,9);g.closePath()};
  if(raw<.13){/* shut */
   fill(g,c.skin,g=>g.ellipse(2,0,64,32,0,0,T));g.globalAlpha=.5;fill(g,E.shadow||c.sh,g=>g.ellipse(2,-6,60,26,0,0,T));g.globalAlpha=1;const hp=e.hap?-26:18;line(g,INK,9,g=>{g.moveTo(-54,6);g.quadraticCurveTo(4,6+hp,62,-3)});
  }else{
   fill(g,q<0?"#ead6cc":"#fff8ea",E1);g.save();g.beginPath();E1(g);g.clip();
   g.globalAlpha=.25+sweat*.6;L(g,"#d2473f",1.800,"M-54 8C-44 4-40 8-30 5M-46 6L-36 13M60-6C50-2 46-8 36-4M50-3L42 6M44-6L38-12");g.globalAlpha=1;
   const dx=cl(lk[0]+(has("dart")>.3?(floor(t*7)%2?.9:-.7)*has("dart"):0),-1.200,1.200)*23*q+2,dy=cl(lk[1],-1.200,1.200)*11-3-op*4+(o.scan||0),pr=cl(e.pup*(1-has("pupil")*.62),.25,1.600)*11.500;
   dot(g,INK,dx,dy,28.500);dot(g,E.iris,dx,dy,25);fill(g,E.iris2,g=>{g.arc(dx,dy,25,.25,PI-.25);g.quadraticCurveTo(dx,dy+7,dx+24,dy+6)});
   g.save();g.translate(dx,dy);line(g,INK+"66",1.600,g=>{for(let i=0;i<18;i++){const b=i*T/18+.1;g.moveTo(cos(b)*pr*1.150,sin(b)*pr*1.150);g.lineTo(cos(b)*(20+i%3*2),sin(b)*(20+i%3*2))}});
   dot(g,INK,0,0,pr);g.scale(q,1);
   /* you, reflected in their eye */
   fill(g,"#fff",g=>g.ellipse(10,-11,8.500,7.500,.4,0,T));F(g,"#8c2b1b","M3.500-9.500C7-8 13-8 17-9.500L15.500-11.500L13-11.800L12.600-15.500L10.500-14.800L8.200-15.500L7.500-11.800L5-11.500Z");dot(g,"#ffffffcc",-9,10,3.500,2.500,.5);g.restore();
   g.globalAlpha=.32;fill(g,INK,g=>{up(g);g.bezierCurveTo(10,uy+14,-34,uy+22,-56,9)});g.globalAlpha=1;g.restore();
   /* upper lid with its fold, lower lid */
   const fd=11+op*4;fill(g,E.shadow||c.sh,g=>{up(g);g.lineTo(68,-14);g.bezierCurveTo(10,uy-10-fd,-44,uy-fd+2,-60,5)});
   line(g,c.li+"aa",3,g=>{g.moveTo(-20,uy+6-fd);g.quadraticCurveTo(6,uy-2-fd,34,uy+7-fd)});
   fill(g,INK,g=>{up(g);g.quadraticCurveTo(76,-12,80,-19);g.quadraticCurveTo(70,-18,62,-16);g.bezierCurveTo(6,uy-19,-44,uy-5,-60,8)});
   line(g,INK,4,g=>{g.moveTo(62,-7);g.bezierCurveTo(46,lo+2,2,lo+12,-56,9)});dot(g,"#e58a7a",-52,8,5,4);
   if(E.lash)for(const[p,r]of[[26,.2],[42,.42],[57,.7],[72,1]])line(g,INK,4.500,g=>{const Y=mix(uy-4,-10,cl((p-10)/60));g.moveTo(p,Y);g.quadraticCurveTo(p+5,Y-10,p+10+r*9,Y-15+r*6)});
  }
  /* pouches and crow's feet */
  const wd=cl(E.wr+cheek*.6);g.globalAlpha=.75;line(g,c.sh,4.500,g=>{g.moveTo(-44,24-sq*.4);g.quadraticCurveTo(2,lo+27-sq*.2,54,14-sq*.5)});if(E.bag)for(const p of[13,26])line(g,c.sh,4.500,g=>{g.moveTo(-34+p*.4,28+p*.8);g.quadraticCurveTo(4,46+p,50-p*.3,22+p*.8)});g.globalAlpha=.6*wd;line(g,INK,3.500,g=>{const k=1+cheek*.5;g.moveTo(82,-22);g.lineTo(82+22*k,-34);g.moveTo(84,-8);g.lineTo(84+27*k,-9+cheek*3);g.moveTo(80,6);g.lineTo(80+20*k,17)});g.globalAlpha=1;
  if(cheek>.05){g.save();g.beginPath();g.rect(-90,lo+2,190,90);g.clip();const Y=lo+46;fill(g,c.skin,g=>g.ellipse(6,Y,70*(.7+cheek*.3),36*cheek+4,0,0,T));line(g,c.li,6,g=>{g.moveTo(10,Y-33*cheek);g.quadraticCurveTo(44,Y-30*cheek,60,Y-8*cheek)});g.globalAlpha=.6;line(g,INK,3,g=>{g.moveTo(-50,Y-6);g.bezierCurveTo(-44,Y-40*cheek,40,Y-44*cheek,66,Y-6)});g.restore()}
  /* a ripple under the eye that won't keep still */
  if(tL>.05){g.globalAlpha=cl(tL*1.500);line(g,INK,3,g=>{for(const p of[0,1]){const Y=lo+16+p*8+j*2;g.moveTo(-14+p*8,Y+2);g.bezierCurveTo(-4,Y-5+j*4,8,Y+7-j*4,20,Y);g.bezierCurveTo(28,Y-4,36,Y+3,42-p*6,Y-2)}});g.globalAlpha=1}
  /* brow */
  const ri=(q<0?e.bl:e.bR)+(R?has("brow")*(1.300+j*.15):0),yi=-52-ri*17+e.ba*21,yo=-54-ri*19-e.ba*7,mid=min(yi,yo)-13-ri*4,A_=q<0?E.brow:E.brow2;
  if(E.bk=="bush"){const n=11;for(let i=0;i<n;i++){const k=i/(n-1),bx=-60+k*132,by=(1-k)*(1-k)*yi+2*k*(1-k)*mid+k*k*yo;line(g,i%3==1?E.brow:A_,12-k*3,g=>{g.moveTo(bx-6,by+9);g.quadraticCurveTo(bx+4,by-6,bx+17+k*8,by-13+k*14)})}}
  else{fill(g,A_,g=>{g.moveTo(-62,yi+9);g.quadraticCurveTo(-64,yi-8,-54,yi-8);g.quadraticCurveTo(8,mid-12,76,yo+5);g.quadraticCurveTo(10,mid+7,-62,yi+9)});line(g,E.brow,2.500,g=>{for(let i=0;i<6;i++){const k=.06+i*.15,bx=-60+k*132,by=(1-k)*(1-k)*yi+2*k*(1-k)*mid+k*k*yo;g.moveTo(bx,by+3);g.lineTo(bx+13,by-6+k*7)}})}
  if(o.marks&&tw>.25&&R){g.globalAlpha=cl(tw*1.400);line(g,"#fff3da",5,g=>{for(const[p,r]of[[-.5,0],[0,5],[.5,0]]){g.moveTo(98+r,22+p*34);g.lineTo(114+r*1.500,24+p*50)}});g.globalAlpha=1}
  g.restore();
 }
 /* a vein at the temple */
 {const v=max(has("vein"),e.blush>.8?.4:0);if(v>.05){const p=1+(calm?0:abs(sin(t*8))*.5)*v;g.globalAlpha=cl(v*1.300);L(g,c.sh,9*p,"M176-120C166-100 184-90 174-70C168-58 178-50 172-36M175-88L188-98");L(g,"#c2414b",3.500*p,"M176-120C166-100 184-90 174-70C168-58 178-50 172-36M175-88L188-98");g.globalAlpha=1}}
 /* what they wear on the face */
 if(E.glass=="round"){for(const q of[-1,1]){line(g,"#35123a",13,g=>g.arc(94*q,2,80,0,T));line(g,"#ffffff66",7,g=>g.arc(94*q,2,64,-2.300,-1.600));line(g,"#7a4a7c",3,g=>g.arc(94*q,2,84,-1.200,.3))}line(g,"#35123a",13,g=>{g.moveTo(-16,-10);g.quadraticCurveTo(0,-24,16,-10);g.moveTo(174,-8);g.lineTo(230,-26);g.moveTo(-174,-8);g.lineTo(-230,-26)})}
 if(E.glass=="half"){for(const q of[-1,1]){line(g,"#ffc94d",10,g=>{g.arc(92*q,26,62,0,PI);g.closePath()});g.globalAlpha=.16;fill(g,"#fff",g=>{g.arc(92*q,26,58,0,PI);g.closePath()});g.globalAlpha=1}line(g,"#ffc94d",9,g=>{g.moveTo(-30,28);g.quadraticCurveTo(0,10,30,28)})}
 if(E.glass=="mono"){line(g,"#ffc94d",12,g=>g.arc(94,2,80,0,T));line(g,"#ffffff66",7,g=>g.arc(94,2,64,-2.300,-1.600));line(g,"#ffc94d",5,g=>{g.moveTo(166,40);g.quadraticCurveTo(206,110,190,300)})}
 if(E.must){F(g,"#b3a59c","M0 132C-40 116-104 128-140 190L-120 320L0 320Z");F(g,"#f5ead6","M0 132C40 116 104 128 140 190L120 320L0 320Z")}
 if(id=="p2"){F(g,"#b83a2a","M-204-30C-190 10-180 60-140 96C-90 140-60 150-40 300L-220 300Z");F(g,"#dd5a35","M204-30C190 10 180 60 140 96C90 140 60 150 40 300L220 300Z")}
 if(id=="p0"){F(g,"#e6d2e6","M0 150C-50 120-120 150-160 220L0 220Z");F(g,"#fff","M0 150C50 120 120 150 160 220L0 220Z")}
 if(id=="ma")L(g,"#f2f7cf",4.500,"M-150 58L-168 48M-134 84L-150 78M150 62L168 52M136 86L152 80M-6-104L-10-120M22-102L28-118");
 /* the brim, low and huge, and the shade it throws */
 const ht=c.base&&c.key!="reflection"?GEAR[CH.indexOf(c.base)%6].hat:HATS[c.key]||HATS.tess,by=-84+dn_(e)*24+up_(e)*-30;
 if(!(c.beaten&&c.key!="tess"&&c.key!="ma"&&c.key!="undertaker")){g.globalAlpha=E.dusk?.62:.4;fill(g,E.dusk?"#2a1020":c.sh,g=>{g.moveTo(X0,by-60);g.lineTo(X0,by+14);g.quadraticCurveTo(0,by+58,X1,by+14);g.lineTo(X1,by-60)});g.globalAlpha=1;
  if(id=="ma"){fill(g,ht[2],g=>{g.moveTo(X0,Y0-60);g.lineTo(X0,by-10);g.quadraticCurveTo(0,by-46,X1,by-10);g.lineTo(X1,Y0-60)});for(const[p,r,k]of[[-190,-14,0],[-150,-34,0],[-104,-44,0],[-54,-50,0],[0,-50,1],[52,-50,1],[102,-42,1],[148,-30,1],[188,-12,1]]){dot(g,k?"#fff":"#e6d8cf",p,by+r+6,32);line(g,"#cbb9b4",5,g=>g.arc(p,by+r+6,15,.3,4.300))}}
  else{fill(g,ht[1],g=>{g.moveTo(X0,Y0-80);g.lineTo(X0,by-34);g.quadraticCurveTo(0,by+30,X1,by-34);g.lineTo(X1,Y0-80)});fill(g,ht[0],g=>{g.moveTo(X0,Y0-80);g.lineTo(X0,by-54);g.quadraticCurveTo(0,by+10,X1,by-54);g.lineTo(X1,Y0-80)});g.setLineDash([10,9]);line(g,ht[2],2.500,g=>{g.moveTo(X0,by-66);g.quadraticCurveTo(0,by-2,X1,by-66)});g.setLineDash([]);line(g,ht[2],4,g=>{g.moveTo(70,by-19);g.quadraticCurveTo(X1*.6,by-29,X1,by-52)})}}
 /* sweat */
 if(sweat>.08){const P=[[-140,-62,9],[126,-70,8],[-34,-88,7],[60,-92,9],[-182,8,8],[24,66,7]];for(let i=0;i<min(6,ceil_(sweat*6));i++){const[p,q,r]=P[i];drop(g,p,q+(calm?0:sin(t*1.500+i)*1.500),r*(.7+sweat*.4))}
  const f=(t*.42)%1,Y=-80+ease(f)*170;g.globalAlpha=cl(sweat*1.600)*cl((1-f)*5);line(g,"#bff2f2",3,g=>{g.moveTo(170,Y-46);g.lineTo(168,Y-14)});drop(g,168-f*8,Y,10);g.globalAlpha=1}
 if(o.dim){g.globalAlpha=o.dim;fill(g,NIGHT,g=>g.rect(X0,Y0-80,X1-X0,Y1-Y0+160));g.globalAlpha=1}
 g.restore();
}
const ceil_=Math.ceil;
/* ---------- the saloon car ---------- */
/* scene(g,dt,S) draws everything. Fields it reads beyond MODES.md: S.enter (clock time when the outlaw walks in), S.cuts [{who:0|1,at,secs}] close-ups during a standoff,
   S.prize {key,at} the thing just won, S.wild, S.count, S.star, S.trophies, S.me.actor, S.graph (their wobble, digits) and the notes in play.js */
const RX=30,RY=-116,RS=.72,BAY=322,BW=226,DIE=44,RDIE=33;
const SKIES=[["#3f8f9a","#8cc0a4","#ffd98a","#ffb35c"],["#4a5a8c","#d98a6a","#ffb05a","#ffd98a"],["#4c2a56","#a8405a","#f0703a","#ffc060"],["#2a1a48","#5c2a5c","#b8455a","#f08a50"],["#100a26","#1e1a46","#3a2a60","#7a4468"]];
const MESA=[["#d98a5a","#b8623f","#e8a86c"],["#c9684a","#9a4334","#e8905a"],["#a8402f","#7a2a2c","#d9643a"],["#7a2f45","#4f1d38","#a84a50"],["#33204f","#1f1438","#4c3266"]];
const skyL=[];const paintSky=r=>skyL[r]||(skyL[r]=layer(g=>{const[a,b,c,d]=SKIES[r];g.fillStyle=lg(g,0,-H,0,-170,a,b,c,d);g.fillRect(-HW-20,-H-20,HW*2+40,H);const X=RX+62,Y=r<4?-250+r*14:-310;
 if(r<4){dot(g,"#fff3c433",X,Y,78);dot(g,"#fff3c466",X,Y,58);dot(g,r>2?"#ff9a5a":"#fff0c0",X,Y,42)}else{for(let i=0;i<70;i++)dot(g,"#fff6e0",-HW+hash(i)*HW*2,-H+hash(i+40)*(H-190),.6+hash(i+9)*1.3);dot(g,"#f6ead0",X,Y,30);dot(g,SKIES[4][1],X-13,Y-6,28)}}));
const mesa=(g,c,x,y,w,h)=>{const W=w/2;poly(g,c[0],x-W,y,x-W*.7,y-h*.55,x-W*.62,y-h,x+W*.5,y-h-2,x+W*.62,y-h*.5,x+W,y);poly(g,c[1],x-W,y,x-W*.7,y-h*.55,x-W*.62,y-h,x-W*.2,y-h,x-W*.3,y-h*.5,x-W*.4,y);poly(g,c[2],x+W*.2,y-h-2,x+W*.5,y-h-2,x+W*.62,y-h*.5,x+W*.4,y-h*.5)};
const saguaro=(g,c,x,y,h)=>{line(g,c,h*.19,g=>{g.moveTo(x,y);g.lineTo(x,y-h);g.moveTo(x-h*.02,y-h*.35);g.quadraticCurveTo(x-h*.34,y-h*.33,x-h*.32,y-h*.68);g.moveTo(x,y-h*.48);g.quadraticCurveTo(x+h*.32,y-h*.46,x+h*.3,y-h*.86)})};
const lap=(k,W,f)=>{const o=(dist*k)%W;for(let x=-HW-W-o%W;x<HW+W;x+=W)f(x+W*0,floor((dist*k+x+o)/W))};
function desert(g,r){
 paintSky(r)(g);const M=MESA[r],far=[M[2],M[0],M[2]];
 lap(.012,760,x=>{g.globalAlpha=.55;mesa(g,far,x+90,-180,190,92);mesa(g,far,x+390,-180,120,130);mesa(g,far,x+620,-180,230,64);g.globalAlpha=1});
 fill(g,M[0],g=>g.rect(-HW-20,-186,HW*2+40,80));
 lap(.05,900,x=>{mesa(g,M,x+160,-172,240,104);mesa(g,M,x+250,-172,90,150);mesa(g,M,x+640,-172,150,82)});
 fill(g,M[1],g=>g.rect(-HW-20,-180,HW*2+40,80));
 lap(.3,520,x=>{saguaro(g,"#1d2b30",x+70,-168,64);saguaro(g,"#1d2b30",x+300,-166,42);fill(g,"#3a1520",g=>{g.moveTo(x+380,-160);g.quadraticCurveTo(x+400,-196,x+430,-160)})});
 lap(.8,460,x=>{line(g,"#1d1016",6,g=>{g.moveTo(x+20,-150);g.lineTo(x+20,-H);g.moveTo(x-6,-330);g.lineTo(x+46,-330)});line(g,"#1d101699",1.5,g=>{g.moveTo(x-6,-330);g.quadraticCurveTo(x+224,-296,x+454,-330)})});
}
const bays=f=>{const n=ceil_(HW/BAY)+1;for(let i=-n;i<=n;i++)f(RX+i*BAY,i)};
const bottle=(g,x,y,c,h,w=11)=>{fill(g,c[0],g=>{rr(g,x-w/2,y-h*.62,w,h*.62,3);g.rect(x-w*.17,y-h,w*.34,h*.42)});fill(g,c[1],g=>g.rect(x-w/2+1.5,y-h*.56,w*.25,h*.5));fill(g,BONE,g=>g.rect(x-w/2,y-h*.42,w,h*.2))};
const wallL=layer(g=>{
 const L0=-HW-12,W=HW*2+24,top=-min(H-50,398);g.fillStyle=WOOD;g.fillRect(L0,-H-20,W,H+40);
 for(let x=floor(L0/27)*27;x<HW+20;x+=27){const q=hash(x);box(g,q>.6?"#7d3d23":q<.3?"#6a3019":WOOD,x,-H-20,26,H);box(g,WOOD2,x+25.5,-H-20,2,H);if(q>.4)line(g,"#5c2817",1.5,g=>{g.moveTo(x+9,-H+q*90);g.quadraticCurveTo(x+16,-H+q*120+40,x+9,-H+q*90+90)})}
 g.fillStyle=lg(g,0,-H,0,-150,"rgba(23,8,16,.62)","rgba(23,8,16,.0)","rgba(23,8,16,.35)");g.fillRect(L0,-H-20,W,H);
 bays((x,i)=>{fill(g,WOOD2,g=>rr(g,x-BW/2-13,top-13,BW+26,-162-top+18,14));fill(g,WOOD3,g=>rr(g,x-BW/2-10,top-10,BW+20,-162-top+10,12));g.save();g.globalCompositeOperation="destination-out";fill(g,"#000",g=>rr(g,x-BW/2,top,BW,-172-top,7));g.restore();
  box(g,WOOD3,x-3,top,6,-172-top);box(g,WOOD2,x-3,top,2,-172-top);box(g,"#c9814a",x-BW/2-16,-172,BW+32,6);box(g,WOOD2,x-BW/2-16,-166,BW+32,5);
  /* oxblood curtains, tied back */
  for(const s of[-1,1]){g.save();g.translate(x+s*BW/2,top);g.scale(s,1);const hh=-172-top;fill(g,OX,g=>{g.moveTo(10,-12);g.lineTo(-54,-12);g.quadraticCurveTo(-46,hh*.42,-6,hh*.6);g.quadraticCurveTo(-24,hh*.8,-18,hh+4);g.lineTo(10,hh+4)});fill(g,OX2,g=>{g.moveTo(10,-12);g.lineTo(-14,-12);g.quadraticCurveTo(-14,hh*.4,2,hh*.58);g.lineTo(0,hh+4);g.lineTo(10,hh+4)});line(g,"#a83038",2.5,g=>{g.moveTo(-36,-10);g.quadraticCurveTo(-34,hh*.36,-6,hh*.56)});fill(g,GOLD,g=>rr(g,-14,hh*.57,22,8,4));g.restore()}
  /* the shelf between two windows */
  const m=x-BAY/2;box(g,"#c9814a",m-46,-186,92,6);box(g,WOOD2,m-46,-180,92,4);if(i!==0){box(g,"#c9814a",m-40,-262,80,5);[[-28,["#2aa79b","#8fe3d0"],44],[-12,["#8c2b1b","#e0603a"],36],[4,["#c97a1e","#ffd98a"],48],[20,["#14666a","#2aa79b"],38]].forEach(([d,c,h])=>bottle(g,m+d,-262,c,h));fill(g,BONE,g=>g.rect(m-26,-352,52,64));fill(g,BONE2,g=>g.rect(m-26,-352,14,64));fill(g,RUST2,g=>g.rect(m-15,-334,34,26));fill(g,INK,g=>{g.rect(m-18,-347,38,6);g.rect(m-14,-301,30,4)})}});
});
const tableL=layer(g=>{
 const L0=-HW-12,W=HW*2+24;fill(g,"rgba(23,8,16,.45)",g=>g.rect(L0,-142,W,14));g.fillStyle=lg(g,0,-132,0,30,"#8a4826","#6b311c","#542414");g.fillRect(L0,-132,W,1000);box(g,"#d99255",L0,-132,W,4);
 for(const y of[-96,-52,4]){box(g,"#4a1f13",L0,y,W,2.5);box(g,"#9a5630",L0,y+2.5,W,1.5)}
 for(let i=0;i<26;i++){const x=L0+hash(i)*W,y=-124+hash(i+50)*170;line(g,"rgba(60,22,12,.45)",1.6,g=>{g.moveTo(x,y);g.lineTo(x+20+hash(i+7)*46,y+1)})}
 for(const[x,y,r]of[[-HW+36,-104,16],[150,-14,21]]){g.lineWidth=3;g.strokeStyle="rgba(50,16,12,.4)";g.beginPath();g.ellipse(x,y,r,r*.36,0,0,T);g.stroke()}
 g.save();g.globalAlpha=.12;fill(g,"#ffd98a",g=>g.ellipse(RX,-96,190,30,0,0,T));g.restore();
});
const PIPS=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
/* one die, standing on y. v 0: face hidden. o: {hit,dim,rot,glow,dry} */
function die(g,v,x,y,s,o={}){
 g.save();g.translate(x,y-s/2);if(o.rot)g.rotate(o.rot);const r=s*.2,h=s/2;
 fill(g,"rgba(20,6,10,.42)",g=>g.ellipse(3,h+1,h*1.1,s*.13,0,0,T));
 if(o.glow){g.globalAlpha=o.glow;fill(g,GOLD,g=>rr(g,-h-5,-h-5,s+10,s+13,r+5));g.globalAlpha=1}
 if(o.dim)g.globalAlpha=1-o.dim;
 fill(g,v?"#b98556":"#6c3a2a",g=>rr(g,-h,-h+s*.1,s,s,r));fill(g,v?BONE:"#a3683f",g=>rr(g,-h,-h,s,s*.96,r));fill(g,v?"#ecd0a0":"#8a5232",g=>{g.moveTo(-h,-h+r);g.arcTo(-h,-h,-h+r,-h,r);g.lineTo(-h*.55,-h);g.lineTo(-h*.72,h*.9);g.lineTo(-h+r,h*.92);g.arcTo(-h,h*.92,-h,h*.5,r)});
 if(v===1){star(g,o.dry?"#a48a6a":RUST2,0,1,s*.33,.42);star(g,o.dry?"#c4aa86":"#e8502f",0,-.5,s*.27,.42);if(o.dry)line(g,INK,s*.07,g=>{g.moveTo(-h*.6,-h*.55);g.lineTo(h*.6,h*.55)})}
 else if(v)for(const[a,b]of PIPS[v])dot(g,INK,a*s*.27,b*s*.27-1,s*.092);
 else word(g,"?",0,s*.17,s*.52,"#f3cf98",{w:0});
 g.restore();
}
/* a leather cup standing upside down on y. c: [body,dark,light,band] n: notches */
function cup(g,c,x,y,s,rot=0,n=0,lift=0){
 g.save();if(lift<.98){g.globalAlpha*=1-lift*.7;fill(g,"rgba(20,6,10,.45)",g=>g.ellipse(x+5,y+1,52*s,9*s,0,0,T));g.globalAlpha/=1-lift*.7||1}g.translate(x,y-lift*46);g.rotate(rot);g.scale(s,s);
 fill(g,c[0],g=>{g.moveTo(-46,0);g.lineTo(-35,-72);g.quadraticCurveTo(0,-84,35,-72);g.lineTo(46,0);g.quadraticCurveTo(0,13,-46,0)});fill(g,c[1],g=>{g.moveTo(-46,0);g.lineTo(-35,-72);g.quadraticCurveTo(-26,-77,-15,-78);g.lineTo(-20,6);g.quadraticCurveTo(-34,4,-46,0)});
 line(g,c[2],3.5,g=>{g.moveTo(27,-68);g.lineTo(36,-10)});fill(g,c[3]||GOLD,g=>{g.moveTo(-43.5,-15);g.quadraticCurveTo(0,-2,43.5,-15);g.lineTo(45.5,-3);g.quadraticCurveTo(0,10,-45.5,-3)});g.setLineDash([5,5]);line(g,c[1],1.8,g=>{g.moveTo(-36,-62);g.quadraticCurveTo(0,-72,36,-62)});g.setLineDash([]);
 for(let i=0;i<n;i++){const q=(i-(n-1)/2)*15;fill(g,BONE,g=>rr(g,q-5,-44,10,10,2.5));dot(g,INK,q,-39,1.8)}g.restore();
}
const arm=(g,c,x0,y0,x1,y1,b)=>{line(g,c.arm[1],34*RS,g=>{g.moveTo(x0,y0);g.quadraticCurveTo(x0+b,(y0+y1)/2+18,x1,y1-3)});line(g,c.arm[0],24*RS,g=>{g.moveTo(x0+2,y0);g.quadraticCurveTo(x0+b+2,(y0+y1)/2+16,x1+1,y1-5)});dot(g,c.hand[1],x1,y1,12,10);dot(g,c.hand[0],x1+1,y1-2,10.5,8.5);for(const d of[-6,0,6])line(g,c.hand[1],1.6,g=>{g.moveTo(x1+d,y1-1);g.lineTo(x1+d*1.2,y1+6)})};
/* what's been taken from whom */
function trophy(g,key,x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 if(key=="tooth"){F(g,"#d8b98a","M-9-24C-14-14-9-8-7 0L-3 0L0-9L3 0L7 0C9-8 14-14 9-24C4-28 0-24 0-24C0-24-4-28-9-24Z");F(g,"#fff6e0","M-6-23C-10-14-6-8-5-1L-3-1L0-10L4-1L6-1C8-8 12-14 8-23C4-26 0-22 0-22C0-22-3-26-6-23Z");glint(g,6,-20,2.6)}
 if(key=="horse"){F(g,"#5c3620","M-16 0L-14-10C-18-12-16-20-10-20L6-20C8-28 12-32 17-31L21-23L16-19L14-9L15 0L11 0L9-9L-7-9L-10 0Z");F(g,"#8a5530","M-10-18L6-18C8-27 12-30 17-30L20-23L15-20L13-10L-8-10Z");L(g,INK,2.4,"M8-28L4-14M13-26L16-26M-14-17Q-21-12-18-4")}
 if(key=="pie"){F(g,"#8a4a24","M-17-10L17-10L12 0L-12 0Z");F(g,"#e8a050","M-18-10C-16-22 16-22 18-10Z");L(g,"#8a4a24",2,"M-8-16L-4-12M0-18L0-12M8-16L4-12");L(g,"#5aa05a",4,"M0-18L0-28M0-23L5-25")}
 if(key=="hat"){F(g,"#120a16","M-18 0C-18-5-10-5-9-5L-10-30L10-30L9-5C10-5 18-5 18 0Z");F(g,"#5a4062","M-9.5-11L9.5-11L9-5L-9-5Z");L(g,"#5a4062",2,"M6-28L6-14")}
 if(key=="mirror"){dot(g,GOLD2,0,-17,13,16);dot(g,"#9fe0dc",0,-17,9.5,12.5);line(g,"#fff",2.5,g=>{g.moveTo(-4,-14);g.lineTo(4,-24)});dot(g,INK,-3,-18,1.6);dot(g,INK,4,-18,1.6);line(g,INK,1.6,g=>{g.moveTo(-3,-12);g.quadraticCurveTo(1,-9,4,-12)});box(g,GOLD2,-3,-3,6,4)}
 g.restore();
}
const lanternAt=(g,x,y,lit=1)=>{const a=(calm?0:sin(t*1.3+x)*.05)+jolt*.012;g.save();g.translate(x,-H-6);g.rotate(a);line(g,INK,3,g=>{g.moveTo(0,0);g.lineTo(0,y+H-26)});g.translate(0,y+H);if(lit){g.globalAlpha=.32+(calm?0:.04*sin(t*9));dot(g,"#ffb04a",0,0,46);g.globalAlpha=.5;dot(g,"#ffd98a",0,0,24);g.globalAlpha=1}fill(g,INK,g=>{rr(g,-13,-27,26,8,3);rr(g,-15,15,30,7,3)});fill(g,lit?"#ffdf90":"#4a3a40",g=>{g.moveTo(-10,-19);g.quadraticCurveTo(-17,0,-11,16);g.lineTo(11,16);g.quadraticCurveTo(17,0,10,-19)});if(lit)fill(g,"#fff",g=>{g.moveTo(0,-9);g.quadraticCurveTo(8,4,0,11);g.quadraticCurveTo(-8,4,0,-9)});line(g,INK,2,g=>{g.moveTo(-6,-19);g.quadraticCurveTo(-10,0,-6,16);g.moveTo(6,-19);g.quadraticCurveTo(10,0,6,16)});g.restore()};
/* the claim, nailed up where nobody can deny it */
let cardK=0,cardWas="";
function board(g,S,dt){
 const c=S.claim,id=c?c.n+"/"+c.f+c.by:"";if(id!==cardWas){cardWas=id;cardK=calm?1:0}cardK=min(1,cardK+dt*4);if(!c)return;
 const x=max(-HW+59,-250),y=-H+(H>430?134:126),k=back_(cardK);g.save();g.translate(x,y);g.rotate(-.045+(1-k)*.4);g.scale(k,k);
 fill(g,"rgba(20,6,10,.4)",g=>g.rect(-47,-45,98,98));fill(g,BONE,g=>{g.moveTo(-50,-48);g.lineTo(-18,-46);g.lineTo(12,-49);g.lineTo(49,-47);g.lineTo(48,8);g.lineTo(50,47);g.lineTo(8,46);g.lineTo(-20,49);g.lineTo(-49,46);g.lineTo(-47,2)});fill(g,BONE2,g=>{g.moveTo(-50,-48);g.lineTo(-42,-47);g.lineTo(-40,47);g.lineTo(-49,46);g.lineTo(-47,2)});
 dot(g,INK,1,-42,3.4);dot(g,GOLD,0,-43,2.6);{const N=c.by?(S.rival.name||"They")+" said":"You said";word(g,N,3,-25,min(13,118/N.length),RUST2,{w:0})};word(g,String(c.n),-20,20,41,INK,{w:0});die(g,c.f,24,23,38);
 const Q=S.count;word(g,Q&&Q.i?Q.hits+" so far":(S.dry?"no wild ones":"ones are wild"),3,40,Q&&Q.i?13:9.5,Q&&Q.hits>=c.n?TEAL2:"#7a4a30",{w:0});g.restore();
}
/* a hush falls: the piano player, his back to us, until somebody lies */
function pianist(g,W){
 const x=max(-HW+58,-200),y=-130,q=W.hush,b=q||calm?0:abs(sin(t*8))*3;fill(g,"#3a1a14",g=>rr(g,x-58,y-84,116,90,5));fill(g,"#5a2a1c",g=>rr(g,x-58,y-84,116,10,4));fill(g,BONE,g=>g.rect(x-46,y-44,92,9));for(let i=0;i<11;i++)box(g,INK,x-42+i*8,y-44,3.5,5);
 fill(g,"#e8d4b0",g=>g.rect(x-16,y-78,34,26));
 g.save();g.translate(x,y);fill(g,"#8c2b1b",g=>{g.moveTo(-30,6);g.quadraticCurveTo(-32,-44,0,-46);g.quadraticCurveTo(32,-44,30,6)});for(const s of[-1,1])line(g,"#fbeacb",10,g=>{g.moveTo(s*24,-28);g.quadraticCurveTo(s*40,-24,s*30,-38-(s>0?b:3-b))});g.translate(0,-58-b*.6);if(q)g.rotate(.06*sin(t*20));dot(g,"#e0a070",0,0,14,15);
 if(q){dot(g,"#fff",-5,-2,4.6);dot(g,"#fff",6,-2,4.6);dot(g,INK,-4,-1,2);dot(g,INK,7,-1,2);dot(g,INK,1,8,3,3.6)}else fill(g,"#5c3620",g=>g.ellipse(0,1,14,14,0,-.3,PI+.3));fill(g,INK,g=>{g.ellipse(0,-9,21,4.5,0,0,T);g.moveTo(-13,-9);g.quadraticCurveTo(-13,-26,0,-26);g.quadraticCurveTo(13,-26,13,-9)});g.restore();
 if(!q)for(let i=0;i<2;i++){const p=(t*.5+i*.5)%1;g.save();g.globalAlpha=sin(p*PI);note(g,x+30+p*16,y-80-p*40,9,GOLD);g.restore()}
}
const weed=(g,x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);for(let i=0;i<7;i++)line(g,i%2?"#8a5a2a":"#c98f45",2.6,g=>g.ellipse(0,0,r,r*(.35+.09*i),i*.52,0,T));g.restore()};
function flyAt(g,x,y){g.save();g.translate(x,y);g.globalAlpha=.55;dot(g,"#dff",-5,-5,6,3,.6+sin(t*60)*.3);dot(g,"#dff",5,-5,6,3,-.6-sin(t*60)*.3);g.globalAlpha=1;dot(g,INK,0,0,4,5.5);dot(g,RUST2,0,-5,3);g.restore()}
/* where die i of n stands */
/* online on a phone the right side belongs to the notepad, so both rows keep left and mine stand closer */
const tight=net=>net&&HW<300;
const mineAt=(i,n,k=1,net=false)=>{const x=-HW+34+min(0,HW-195),s=tight(net)?42:50,X=max(-170,tight(net)?-HW+27:x)+i*s;return[mix(-60+(i-(n-1)/2)*12,X,k),-14-(i%2)*2.5*k]};
const theirsAt=(i,n,net)=>[(tight(net)?-HW+112:RX)+(i-(n-1)/2)*(RDIE+6),-80-(i%2)*2];
let barK=0;const TELLART={flutter:"blink",slide:"dart",pinch:"pupil",sweat:"sweat",brow:"brow",grin:"grin",blink:"blink",lid:"lid"};
function stareScene(g,S){
 const q=S.stare,R=S.rival.actor,M=S.me.actor,K=calm?1:back_((t-q.at)*3),split=-H*(q.mine?.5:.42);fill(g,NIGHT,g=>g.rect(-HW-20,-H-20,HW*2+40,H+900));if(!R||!M)return;
 g.save();g.translate((1-K)*HW*2,0);closeup(g,R.ch,R,{x:-HW-2,y:-H-4,w:HW*2+4,h:H+split,twitch:q.mine?0:(q.tell&&q.tell!="none"?q.k||0:0),tell:TELLART[q.tell]||"lid",sweat:q.sweat||0,marks:calm,cy:.6});g.restore();
 g.save();g.translate((K-1)*HW*2,0);closeup(g,M.ch,M,{x:-HW-2,y:split+9,w:HW*2+4,h:-split+40,twitch:q.mine?q.twitch||0:0,tell:"lid",sweat:q.mine?(q.twitch||0)*.8:0,marks:calm,dim:q.mine?.45:.15});g.restore();
 fill(g,BONE,g=>g.rect(-HW-2,split+2,HW*2+4,2.5));
 if(!calm)for(let i=0;i<16;i++){const p=(t*(.35+hash(i)*.4)+hash(i+20))%1;line(g,"rgba(255,226,170,.35)",1.5+hash(i+5)*2,g=>{const x=HW+30-p*(HW*2+90),y=-H+hash(i+60)*H;g.moveTo(x,y);g.lineTo(x+22+hash(i)*30,y-3)})}
}
function scene(g,dt,S){
 const R=S.rival,M=S.me,P=S.phase,W=S.wild,r=cl(S.rung|0,0,4);
 if(P=="title"){poster(g,dt);return}
 if(P=="stare"&&S.stare){stareScene(g,S);return}
 const cut=(S.cuts||[]).find(c=>t>=c.at&&t<c.at+c.secs);
 if(P=="standoff"&&cut){const a=cut.who?R.actor:M.actor,k=(t-cut.at)/cut.secs,hh=H*.44;fill(g,NIGHT,g=>g.rect(-HW-20,-H-20,HW*2+40,H+900));if(a)closeup(g,a.ch,a,{x:-HW-2,y:-H*.8,w:HW*2+4,h:hh,cy:.56,s:min(HW*2/352,hh/132)*(1.02+(calm?0:k*.1)),sweat:cut.sweat||0,marks:calm});if(S.fly)flyAt(g,-HW*.7+k*HW*.5+sin(t*7)*10,-H*.8+40+sin(t*5)*14);return}
 desert(g,r);wallL(g);
 /* outside light, inside dust */
 if(r<4&&!calm)for(let i=0;i<14;i++){const p=(t*.02*(1+hash(i))+hash(i+3))%1;g.globalAlpha=.5*sin(p*PI);dot(g,"#ffe2a8",-HW+hash(i+11)*HW*2+sin(t*.4+i)*12,-140-p*220,1.6)}g.globalAlpha=1;
 (S.trophies||[]).forEach((k,i)=>trophy(g,k,RX-BAY/2-34+i*21-(HW<190?-4:0),-186,.8));
 lanternAt(g,RX-BAY/2+BAY,-H+116,!(W&&W.id=="eyes"));if(HW>230)lanternAt(g,RX-BAY,-H+110,!(W&&W.id=="eyes"));
 if(W&&W.id=="piano")pianist(g,W);
 if(W&&W.id=="noon"){const X=max(-HW+58,-200),Y=-206;dot(g,INK,X,Y,30);dot(g,GOLD2,X,Y,28);dot(g,BONE,X,Y,23);line(g,INK,3.5,g=>{g.moveTo(X,Y);g.lineTo(X,Y-17);g.moveTo(X,Y);g.lineTo(X+(t-W.at<1.4&&!calm?-13+9*(t-W.at):0),Y-13)});word(g,"x2",X,Y+16,13,RUST2,{w:0})}
 const a=R.actor,In=S.enter!=null&&!calm?ease((t-S.enter)/1.5):1,ax=RX+(1-In)*(HW+150)+(W&&W.id=="peek"&&W.go?-54:0),ay=RY+(In<1?-abs(sin((t-S.enter)*6))*8:0);
 if(a){R.ax=R.ax==null||S.enter!=null&&In<1?ax:mix(R.ax,ax,1-exp(-dt*9));a.rot=W&&W.id=="peek"&&W.go?-.16:0;a.draw(g,R.ax,ay,RS)}
 tableL(g);
 /* their side */
 const n=R.dice,k=ease(R.cup||0),Q=S.count,seen={};if(Q)Q.list.forEach((d,i)=>{if(d.by&&i<Q.i)seen[d.k]=[d,i]});
 if(a&&n>0&&P!="won"){
  const sh=R.shake&&!calm?sin(t*46)*9:0,sy=R.shake?-26+(calm?0:abs(sin(t*23))*-10):0,cxx=(R.ax??RX)+sh+k*104,cyy=-78+sy,c=a.ch;
  if(k>.05||R.show)for(let i=0;i<n;i++){const[x,y]=theirsAt(i,n,S.net),f=seen[i];if(!f&&Q)die(g,0,x,y,RDIE);else if(f){const age=Q.at?t-(f[0].at||0):1,j=calm?0:max(0,sin(min(1,age*4)*PI))*12;die(g,f[0].v,x,y-j,RDIE,{glow:f[0].hit?.85:0,dim:f[0].hit?0:.38,dry:S.dry})}else if(R.show)die(g,R.show[i],x,y,RDIE,{dry:S.dry})}
  if(R.up&&k<.05){const f=cl((t-(R.upAt||0))*2);die(g,R.up[1],(R.ax??RX)-66,-76,RDIE,{rot:calm?0:(1-f)*6,glow:.5,dry:S.dry})}
  if(c.arm){arm(g,c,(R.ax??RX)-c.s*RS*.82,-150,mix(cxx-34,(R.ax??RX)-(tight(S.net)?44:n*20+26),k),mix(cyy-20,-88,k),-14);cup(g,c.cup,cxx,cyy,.86,k*.55+sh*.012,n,k);arm(g,c,(R.ax??RX)+c.s*RS*.82,-150,cxx+36,cyy-22-k*52,14)}else cup(g,["#5b3218","#38200f","#8a5530",GOLD],cxx,cyy,.86,k*.55,n,k);
 }
 /* mine */
 const m=M.dice,mk=ease(M.cup||0),mc=M.actor?.ch.cup||["#5b3218","#38200f","#8a5530",GOLD],done={};if(Q)Q.list.forEach((d,i)=>{if(!d.by&&i<Q.i)done[d.k]=d});
 if(m>0&&P!="lost"&&P!="meet"){
  const sh=M.shake&&!calm?sin(t*44+1)*12:0,sy=M.shake?-24+(calm?0:abs(sin(t*22))*-12):0;
  if(M.show&&mk>.02)for(let i=0;i<m;i++){const[x,y]=mineAt(i,m,mk,S.net),v=M.show[i],d=done[i],ht=!Q&&M.hot&&(v===M.hot||v===1&&!S.dry),j=d&&!calm?max(0,sin(min(1,(t-(d.at||0))*4)*PI))*14:0;die(g,v,x,y-j-(ht?5:0),tight(S.net)?37:DIE,{glow:d?(d.hit?.9:0):ht?.75:0,dim:Q?(d?d.hit?0:.4:.15):0,dry:S.dry,rot:M.up&&M.up[0]===i&&!Q?.16:0});if(M.up&&M.up[0]===i&&!Q)word(g,"SEEN",x,y+13,11,GOLD,{line:INK,w:4})}
  const cx_=mix(-60,min(HW-52,150),mk)+sh,cy_=-12+sy;cup(g,mc,cx_,cy_,1.02,mk*.5+sh*.01,0,mk*.12);
  if(mk<.5&&M.actor?.ch.hand){dot(g,M.actor.ch.hand[1],cx_+26,cy_-66,22,13,.2);dot(g,M.actor.ch.hand[0],cx_+24,cy_-69,20,11,.2);for(let i=0;i<4;i++)line(g,M.actor.ch.hand[0],8,g=>{g.moveTo(cx_-8+i*10,cy_-74);g.lineTo(cx_-14+i*10,cy_-60)})}
 }
 if(W&&W.id=="tumble"&&t-W.at<2.6){const p=(t-W.at)/2.6;weed(g,mix(-HW-40,HW+50,p),-74-(calm?0:abs(sin(p*13))*44),25,p*15)}
 if(W&&W.id=="robbers"&&t-W.at<3){const p=t-W.at,K=ease(p*2)*ease((3-p)*2);for(const s of[-1,1]){g.save();g.translate(s*(HW+60-K*78),-210);g.rotate(-s*.12);dot(g,"#e0a070",0,0,26,30);fill(g,s<0?"#14666a":"#8c2b1b",g=>{g.moveTo(-28,2);g.lineTo(28,2);g.lineTo(0,44)});dot(g,"#fff",-9,-6,6);dot(g,"#fff",9,-6,6);dot(g,INK,-9-s*2,-5,2.8);dot(g,INK,9-s*2,-5,2.8);g.scale(.42,.42);g.translate(0,20);cowboy(g,s<0?["#33202b","#1c0f18","#7a4a44"]:["#5b4634","#38281f","#9a7a54"],[GOLD,GOLD2]);g.restore()}}
 if(W&&W.id=="eyes"&&P!="result"&&P!="lift"){const q=cl((t-W.at)*3);g.globalAlpha=.94*q;fill(g,"#0c0510",g=>g.rect(-HW-20,-H-20,HW*2+40,H-28));g.globalAlpha=q;if(a){g.save();g.translate(R.ax??RX,ay);g.scale(RS*1.25,RS*1.25);g.translate(a.e.hx,-160+a.e.hy);g.rotate(a.e.tilt);eye(g,a.ch,a.e,-1);eye(g,a.ch,a.e,1);g.restore()}g.globalAlpha=1}
 if(P!="won"&&P!="lost"&&P!="meet")board(g,S,dt);
 if(W&&W.id=="tunnel"&&t-W.at<1.5){const q=t-W.at;g.globalAlpha=.9*cl(q*5)*cl((1.5-q)*4);fill(g,"#0a040c",g=>g.rect(-HW-20,-H-20,HW*2+40,H+900));g.globalAlpha=1}
 /* a die hops off the table */
 for(const[who,at]of[[1,R.lost],[0,M.lost]])if(at&&t-at<1.1){const q=t-at,x=(who?RX+70:-20)+q*120;die(g,0,x,(who?-90:-30)-sin(min(1,q/.55)*PI)*46+max(0,q-.5)*340,who?RDIE:DIE,{rot:q*7})}
 for(const[who,at]of[[1,R.won],[0,M.won]])if(at&&t-at<1.2){const q=(t-at)/1.2;die(g,5,who?RX-50:-60,mix(-200,who?-86:-20,ease(q)),who?RDIE:DIE,{rot:(1-q)*5,glow:.8})}
 if(S.prize){const q=t-S.prize.at,z=(calm?1:back_(q*2.4))*3.1;g.save();g.translate(RX-74,-40);g.globalAlpha=.9;for(let i=0;i<12;i++){g.save();g.translate(0,-46);g.rotate(i*PI/6+(calm?0:t*.25));fill(g,"rgba(255,190,61,.32)",g=>{g.moveTo(0,0);g.lineTo(-13,-96);g.lineTo(13,-96)});g.restore()}g.globalAlpha=1;trophy(g,S.prize.key,0,0,z);g.restore()}
 /* letterbox */
 barK+=((P=="standoff"||P=="lift"?1:0)-barK)*(calm?1:1-exp(-dt*9));if(barK>.01){const q=barK*(P=="lift"?.6:1);fill(g,"#0c0510",g=>{g.rect(-HW-20,-H-20,HW*2+40,20+66*q);g.rect(-HW-20,-9*q,HW*2+40,900)});}
 if(P=="standoff"&&S.fly){const q=t-S.at;flyAt(g,RX+cos(q*1.7)*70+sin(q*9)*7,-250+sin(q*2.3)*44+cos(q*11)*5)}
 if(P=="standoff"&&S.called&&t-S.at<.85){const q=t-S.at,z=calm?1:mix(2.1,1,back_(q*4));word(g,S.called=="dead"?"DEAD ON":"LIAR",0,-H*.47,(S.called=="dead"?54:78)*z*min(1,HW/195),S.called=="dead"?TEAL:"#ff5a36",{r:-.07,line:INK})}
}
/* ---------- the poster ---------- */
let cast3=null;
function poster(g,dt){
 if(!cast3)cast3=[["undertaker",-1],["ma",1],["tess",0]].map(([k])=>{const a=actor(cast[k],{mood:k=="tess"?"saloon_sly":k=="ma"?"saloon_proud":"saloon_duel"});a.k=k;return a});
 desert(g,2);const y0=-128,w3=min(HW,300);
 /* big sun behind the hats */
 dot(g,"#ffd98a",0,-228,124+(calm?0:sin(t)*1.5));dot(g,"#ffe9b8",0,-228,104);const mo=[[-w3*.6,-138,.6],[w3*.6,-132,.62],[0,-118,.8]];
 cast3.forEach((a,i)=>{a.step(dt||0);a.look=[a.k=="tess"?sin(t*.6)*.6:i?-.6:.6,.1];a.draw(g,mo[i][0],mo[i][1]+(calm?0:sin(t*1.2+i*2)*2),mo[i][2])});
 tableL(g);cup(g,cast.undertaker.cup,-w3*.6,-84,.8,0,5);cup(g,cast.ma.cup,w3*.62,-84,.8,0,4);
 const j=calm?0:max(0,sin(t*.8))**8;cup(g,cast.tess.cup,16+j*30,-62-j*40,1.05,j*.5,0,j*.3);if(j>.1)for(let i=0;i<3;i++)die(g,[1,5,1][i],-26+i*38,-56,32);else die(g,1,-92,-46,36,{rot:-.12});
 die(g,5,-HW+48,-14,40,{rot:.1});die(g,1,HW-54,-12,40,{rot:-.14,glow:.5});
 fill(g,"#0c0510",g=>{g.rect(-HW-20,-H-20,HW*2+40,20+(H>420?64:58));g.rect(-HW-20,-5,HW*2+40,900)});
}
Object.assign(Saloon,{scene,poster,trophy,die,cup,mineAt,theirsAt});
Object.assign(Saloon,{cast,disguise,closeup});
})()}
