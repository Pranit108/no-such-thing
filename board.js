/* ---------- all aboard: the big scene before the first game of a party ---------- */
/* Four shots. 0: the old station, full of people, and the train comes straight at you. 1: the train is leaving, and every player runs and jumps in.
   2: one picture of each player. 3: the train leaves the rails and flies past the moon. A tap skips it.
   Every shot is drawn in a space that is 740 high, with y going up to -740, so a phone and a wide screen show the same height. Smoke, sparks and crowds are
   worked out from the clock and not remembered, so a slow phone only sees fewer frames */
const Board=(()=>{
const V=740,HALL=3.1,FLY=4.6,LAND=.95;
/* seconds between two jumps, and where shots 1, 2 and 3 end, for n players */
const gapOf=n=>min(1.05,3.4/max(1,n-1)),panel_=n=>min(.2,1.1/n),ends=n=>{const a=HALL+LAND+(n-1)*gapOf(n)+.8,b=a+n*panel_(n)+1.25;return[HALL,a,b,b+FLY]};
const COL=["#ff9d3c","#a56bff","#ff5674","#2ec4a6","#3d8bff","#ffc21f","#ff6fb5","#6ad14a","#ff7a45","#8b7bff","#27b8e8","#e84a5f"];
const ease=x=>{x=cl(x);return x*x*(3-2*x)},out_=x=>1-Math.pow(1-cl(x),3),back_=x=>{x=cl(x)-1;return 1+2.7*x*x*x+1.7*x*x};

/* --- light and smoke, painted once and stamped many times --- */
const kept={};
const sprite=(k,n,f)=>{if(kept[k])return kept[k];const c=document.createElement("canvas");c.width=c.height=n;f(c.getContext("2d"),n);return kept[k]=c};
const glow=(g,c,x,y,r,a=1,ry=r)=>{if(a<=.01||r<=0)return;const s=sprite("g"+c,128,(q,n)=>{const G=q.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,c);G.addColorStop(.25,c+"99");G.addColorStop(.55,c+"33");G.addColorStop(1,c+"00");q.fillStyle=G;q.fillRect(0,0,n,n)});
 g.save();g.globalCompositeOperation="lighter";g.globalAlpha=cl(a);g.drawImage(s,x-r,y-ry,r*2,ry*2);g.restore()};
const puff=(g,x,y,r,a,c="#ffffff",d="#8d6aa8")=>{if(a<=.01)return;const s=sprite("p"+c+d,128,q=>{for(const[X,Y,R]of[[44,74,34],[82,78,32],[64,50,36],[40,50,24],[88,54,24],[64,80,34]]){const G=q.createRadialGradient(X+R*.2,Y-R*.35,R*.1,X,Y,R);G.addColorStop(0,c);G.addColorStop(.6,c+"dd");G.addColorStop(1,c+"00");q.fillStyle=G;q.fillRect(0,0,128,128)}q.globalCompositeOperation="source-atop";q.globalAlpha=.55;q.fillStyle=lg(q,0,30,0,120,c,d);q.fillRect(0,0,128,128)});
 g.globalAlpha=cl(a);g.drawImage(s,x-r,y-r,r*2,r*2);g.globalAlpha=1};
const star4=(g,c,x,y,r)=>fill(g,c,g=>{g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r)});
const rays=(g,c,x,y,r,n,turn,a,w=.5)=>{if(a<=.01)return;g.save();g.globalAlpha=cl(a);fill(g,c,g=>{for(let i=0;i<n;i++){const q=i*T/n+turn;g.moveTo(x,y);g.lineTo(x+cos(q)*r,y+sin(q)*r);g.lineTo(x+cos(q+T/n*w)*r,y+sin(q+T/n*w)*r)}});g.restore()};
const veil=(g,X,c,a)=>{if(a<=.005)return;g.globalAlpha=cl(a);g.fillStyle=c;g.fillRect(-X-40,-V-60,X*2+80,V+140);g.globalAlpha=1};
/* a passenger as one dark shape. Feet at x,y; about 215 high */
const HATS=[g=>{},g=>{g.rect(-24,-236,48,36);g.rect(-36,-204,72,8)},g=>{g.ellipse(0,-206,36,8,0,0,T);g.rect(-20,-226,40,20)},g=>{g.ellipse(0,-214,16,14,0,0,T)},g=>{g.moveTo(-26,-198);g.quadraticCurveTo(0,-240,26,-198)},g=>{g.ellipse(-22,-196,13,18,0,0,T);g.ellipse(22,-196,13,18,0,0,T)}];
const body_=(g,c,x,y,s,i,arm=0)=>{g.save();g.translate(x,y);g.scale(s,s);fill(g,c,g=>{g.ellipse(0,-186,24,28,0,0,T);g.moveTo(-14,-164);g.bezierCurveTo(-56,-158,-50,-90,-46,-60);g.lineTo(-30,0);g.lineTo(30,0);g.lineTo(46,-60);g.bezierCurveTo(50,-90,56,-158,14,-164);g.closePath()});fill(g,c,HATS[i%6]);
 if(arm)line(g,c,15,g=>{g.moveTo(40,-140);g.lineTo(62,-190);g.lineTo(58+sin(t*11+i)*16,-240)});else if(i%3==0){fill(g,c,g=>rr(g,42,-62,46,56,7));line(g,c,5,g=>g.arc(65,-62,12,PI,0))}g.restore()};

/* --- shot 0: the station --- */
function hall(C,g,X,s){
 const cam=s*.85,HY=-400,P=(x,y,z)=>[x/z,HY+y/z],zt=15*exp(-1.17*s),near=cl(1/zt),L=.35+.65*near;
 fill(g,lg(g,0,-V,0,0,"#170a35","#3a1558","#160820"),g=>g.rect(-X-40,-V-60,X*2+80,V+120));
 /* the open end of the hall: the night, and a very big moon */
 const N=9,first=1-(cam%1),arch=(g,z,r=430,sp=-70)=>{const[x0,y0]=P(-r,285,z),[x1]=P(r,0,z),y=P(0,sp,z)[1];g.moveTo(x0,y0);g.lineTo(x0,y);g.arc(0,y,r/z,PI,0);g.lineTo(x1,y0)};
 g.save();g.beginPath();arch(g,first+N-1);g.closePath();g.clip();fill(g,lg(g,0,HY-90,0,HY+30,"#1b2f7a","#7a3a9c","#ff8f7a"),g=>g.rect(-200,HY-200,400,300));dot(g,"#fff3d6",0,HY-28,20);g.restore();glow(g,"#ffd9a0",0,HY-28,120,.8);
 for(let i=N-1;i>=0;i--){const z=first+i,b=z,a=max(.28,z-1),d=cl(1-z/10),odd=floor(cam)+i&1;if(a>=b)continue;
  /* glass between two ribs */
  const mixc=(x,y,k)=>mix_(x,y,cl(k));fill2(g,mixc("#5a2c86",odd?"#1d3e6e":"#27285f",d*1.1),g=>{arch(g,a);g.closePath();arch(g,b);g.closePath()});
  g.globalAlpha=.16+.3*d;for(let q=1;q<10;q++){const w=PI+q*PI/10,r=430;line(g,"#ffb98a",max(.6,2/b),g=>{const y0=P(0,-70,a)[1],y1=P(0,-70,b)[1];g.moveTo(cos(w)*r/a,y0+sin(w)*r/a);g.lineTo(cos(w)*r/b,y1+sin(w)*r/b)})}g.globalAlpha=1;
  /* the floor: two platforms with the rails between them */
  const quad=(c,x0,x1,y)=>fill(g,c,g=>{g.moveTo(...P(x0,y,a));g.lineTo(...P(x0,y,b));g.lineTo(...P(x1,y,b));g.lineTo(...P(x1,y,a))});
  const pf=mixc(odd?"#5b2a6e":"#4b2161","#2c1140",d);quad("#120618",-150,150,285);for(const q of[-1,1]){quad(pf,q*150,q*900,190);quad(mixc("#ffd24a","#b8742a",d*.7),q*150,q*166,190);fill(g,"#1c0a28",g=>{g.moveTo(...P(q*150,190,a));g.lineTo(...P(q*150,190,b));g.lineTo(...P(q*150,285,b));g.lineTo(...P(q*150,285,a))});
   quad(mixc("#ffe9c0","#c9a27a",d*.6),q*70-4,q*70+4,280)}
  line(g,"#33163f",9/b,g=>{g.moveTo(...P(-110,284,b));g.lineTo(...P(110,284,b))});
  /* the rib, the columns and two lamps */
  line(g,mixc("#8a4a9a","#2a1038",d*1.15),26/b,g=>arch(g,b));line(g,mixc("#ffcf8a","#c47a3c",d),5/b,g=>arch(g,b,414));
  for(const q of[-1,1]){const[x,y]=P(q*300,-130,b),r=20/b;line(g,"#2a1038",5/b,g=>{g.moveTo(x,y);g.lineTo(x,P(0,-330,b)[1])});
   g.save();g.globalAlpha=.1;fill(g,"#ffdf9a",g=>{g.moveTo(x-r*.6,y);g.lineTo(x+r*.6,y);g.lineTo(x+150/b,y+320/b);g.lineTo(x-150/b,y+320/b)});g.restore();
   dot(g,"#fff1c9",x,y,r);glow(g,"#ffc46b",x,y,130/b,.75);glow(g,"#ffb45e",x,y+320/b,150/b,.35,26/b)}
  /* people wait on both sides. The nearer, the darker */
  for(let j=0;j<10;j++){const m=(floor(cam)+i)*10+j,q=j&1?1:-1,zz=b-j*.095;if(zz<.62)continue;const x=q*(205+hash(m+3)*430+(j>4?60:0)),[px,py]=P(x,190,zz),hop=hash(m+8)>.5?abs(sin(t*7+m))*10*near:0,sz=(.88+hash(m)*.24)/zz;
   if(abs(px)>X+90)continue;body_(g,mixc("#9a4a9c","#1a0a24",1.2-zz*.15),px,py-hop/zz,sz,floor(hash(m+5)*12),hash(m+9)>.62);
   /* the light of the train on the side that looks at it */
   if(near>.12&&zz<5){g.save();g.globalAlpha=near*.8;line(g,"#ffe3a0",3.5*sz,g=>{const e=-q;g.moveTo(px+e*46*sz,py-hop/zz-66*sz);g.bezierCurveTo(px+e*52*sz,py-90*sz,px+e*54*sz,py-150*sz,px+e*22*sz,py-163*sz)});g.restore()}}
  if(i==4){const[x,y]=P(0,-250,b),r=74/b;line(g,"#2a1038",6/b,g=>{g.moveTo(x,y);g.lineTo(x,y-200/b)});dot(g,"#c47a3c",x,y,r*1.16);dot(g,"#fff3d6",x,y,r);glow(g,"#ffdf9a",x,y,r*2.4,.6);for(let q=0;q<12;q++)dot(g,"#35123a",x+cos(q*T/12)*r*.8,y+sin(q*T/12)*r*.8,r*.06);line(g,"#35123a",r*.1,g=>{g.moveTo(x,y);g.lineTo(x,y-r*.66);g.moveTo(x,y);g.lineTo(x-r*.12,y-r*.42)})}
  if(zt<=b&&zt>a||i==0&&zt<=a)engine(g,P,zt,s)}
 /* warm mist on the floor, and the lamp of the engine eats the picture */
 for(let i=0;i<9;i++){const q=(s*.3+hash(i))%1;puff(g,(hash(i+20)*2-1)*(X+80),-60-hash(i+4)*120,110+q*90,.28*sin(q*PI),"#e8c4ff","#5a2c86")}
 const ly=HY-20/zt;glow(g,"#fff0c0",0,ly,min(1400,190/zt+30),.55+near*.45);glow(g,"#ffffff",0,ly,min(900,64/zt),.95);rays(g,"#fff3c8",0,ly,1300,14,s*.35,.05+near*.16,.32);
 glow(g,"#ffe9b0",0,ly,X*2.6*L,.5*L,9+16*near);
 veil(g,X,"#fff8e2",(s-HALL+.34)/.3);
}
/* like fill, but a path inside another path is a hole */
const fill2=(g,c,f)=>{g.beginPath();f(g);g.fillStyle=c;g.fill("evenodd")};
/* the front of the engine at depth z */
function engine(g,P,z,s){
 const[x,y]=P(0,285,z),k=1/z;g.save();g.translate(x+(calm?0:sin(s*31)*1.2*k),y+(calm?0:sin(s*47)*1.5*k));
 for(let i=0;i<16;i++){const q=(s*1.1+i/16)%1,e=i%2?1:-1;puff(g,(e*30+e*q*200*hash(i+2))*k,(-430-q*260)*k,(60+q*170)*k,(1-q)*.9,"#fff1e6","#a06a9c")}
 g.scale(k,k);
 fill(g,"#24102b",g=>rr(g,-128,-70,256,46,10));
 fill(g,lg(g,-120,0,120,0,"#7d1638","#e23a5c","#7d1638"),g=>rr(g,-122,-330,244,270,26));fill(g,"#ffc27a",g=>g.rect(-122,-112,244,9));
 fill(g,lg(g,-40,0,40,0,"#24102b","#6a3f78","#24102b"),g=>{g.moveTo(-26,-380);g.lineTo(-40,-470);g.lineTo(40,-470);g.lineTo(26,-380)});fill(g,"#ffc27a",g=>rr(g,-46,-480,92,16,8));
 dot(g,"#ffc27a",0,-250,128);dot(g,"#24102b",0,-250,119);dot(g,"#451a4d",0,-250,104);dot(g,"#2c1036",0,-250,92);for(let i=0;i<16;i++)dot(g,"#ffc27a",cos(i*T/16)*111,-250+sin(i*T/16)*111,4.5);
 word(g,"13",0,-168,54,"#ffd24a",{w:0});dot(g,"#ffc27a",0,-282,50);dot(g,"#fffbe8",0,-282,41);
 for(const q of[-1,1]){dot(g,"#ffc27a",q*92,-92,22);dot(g,"#ffe9b0",q*92,-92,16)}
 fill(g,"#d3294c",g=>g.rect(-150,-66,300,24));fill(g,"#ffc27a",g=>{for(let i=-5;i<=5;i++){g.moveTo(i*13-4,-42);g.lineTo(i*13+4,-42);g.lineTo(i*24+7,4);g.lineTo(i*24-7,4)}});
 g.restore();for(const q of[-1,1]){glow(g,"#ffd27a",x+q*92*k,y-92*k,90*k,.9);for(let i=0;i<6;i++){const p=(s*1.7+i/6)%1;puff(g,x+q*(120+p*230)*k,y-(30+p*50)*k,(26+p*80)*k,(1-p)*.8,"#ffffff","#c79ac9")}}
}

/* --- a red carriage from the side. Origin: bottom left of the body. L long, 425 high --- */
function carriage(g,L,o={}){
 fill(g,"#1c0a24",g=>g.rect(-16,-34,L+32,30));for(const x of[70,150,L-150,L-70]){dot(g,"#12061a",x,0,38);dot(g,"#5a2a5c",x,0,27);dot(g,"#ffc27a",x,0,6);const r=o.roll||0;line(g,"#24102b",6,g=>{for(let i=0;i<3;i++){g.moveTo(x-cos(r+i*PI/3)*26,-sin(r+i*PI/3)*26);g.lineTo(x+cos(r+i*PI/3)*26,sin(r+i*PI/3)*26)}})}
 fill(g,lg(g,0,-430,0,-30,"#f04c6c","#c42c50","#7a1536"),g=>rr(g,0,-420,L,392,30));fill(g,lg(g,0,-470,0,-405,"#6a2a72","#2c0f36"),g=>rr(g,-10,-452,L+20,56,24));
 fill(g,"#ffc27a",g=>{g.rect(0,-168,L,9);g.rect(0,-392,L,6)});fill(g,"#5c1230",g=>g.rect(0,-60,L,8));fill(g,"#ffffff22",g=>rr(g,14,-386,L-28,14,7));
}
const windowAt=(g,x,y,W,Hh,paint)=>{fill(g,"#5c1230",g=>rr(g,x-9,y-9,W+18,Hh+18,24));fill(g,"#ffc27a",g=>rr(g,x-4,y-4,W+8,Hh+8,20));g.save();g.beginPath();rr(g,x,y,W,Hh,16);g.clip();fill(g,lg(g,0,y,0,y+Hh,"#fff0b8","#ffb45e"),g=>g.rect(x,y,W,Hh));paint?.(g);
 fill(g,"#d3294c",g=>{g.moveTo(x,y);g.lineTo(x+W*.26,y);g.quadraticCurveTo(x+W*.2,y+Hh*.6,x,y+Hh*.8);g.moveTo(x+W,y);g.lineTo(x+W*.74,y);g.quadraticCurveTo(x+W*.8,y+Hh*.6,x+W,y+Hh*.8)});g.restore()};
/* legs and shoes for the busts, and a suitcase. q: where the step is. fold: legs pulled up in the jump */
function runner(g,p,q,fold){
 const c=p.c,leg=(x,a)=>{const k=fold?[x+30,62,x-6,98]:[x+sin(a)*34,74-max(0,sin(a+1))*10,x+sin(a)*52-max(0,-cos(a))*34,120-max(0,-cos(a))*38];line(g,"#24102b",27,g=>{g.moveTo(x,24);g.lineTo(k[0],k[1]);g.lineTo(k[2],k[3])});fill(g,c,g=>g.ellipse(k[2]+12,k[3]+6,25,13,fold?.5:0,0,T));fill(g,"#fff",g=>g.rect(k[2]-9,k[3]+13,42,5))};
 leg(-26,q+PI);line(g,p.a.ch.sh,20,g=>{g.moveTo(-70,-54);g.lineTo(-104-sin(q)*20,-6);g.lineTo(-78-sin(q)*46,30)});
 leg(26,q);
 g.save();g.beginPath();g.rect(-160,-520,320,558);g.clip();person(g,p.a.ch,p.a.e,t);g.restore();
 const hx=84+sin(q)*(fold?0:30),hy=fold?-150:14;line(g,p.a.ch.skin,20,g=>{g.moveTo(68,-60);g.lineTo(104,fold?-100:-22);g.lineTo(hx,hy)});
 g.save();g.translate(hx,hy);g.rotate(fold?-.7:sin(q)*.35);fill(g,"#24102b",g=>{g.rect(-14,-4,28,16)});fill(g,c,g=>rr(g,-44,8,88,64,12));fill(g,"#ffffff40",g=>rr(g,-38,13,76,10,5));fill(g,"#fff3d6",g=>{g.rect(-27,8,9,64);g.rect(18,8,9,64)});g.restore();
}
/* --- shot 1: run! --- */
const DOOR=430;
function dash(C,g,dt,X,s){
 const L=C.cast,n=L.length,I=gapOf(n),f=(s-LAND)/I,i0=cl(floor(f),0,n-1),cam=f<=0?0:DOOR*min(n-1,i0+ease((f-i0-.2)/.75)),speed=260+s*150,roll=s*260+s*s*75,k=.6;
 fill(g,lg(g,0,-V,0,-V*.2,"#1a0b3a","#4a1c6a","#a03a7c"),g=>g.rect(-X-40,-V-60,X*2+80,V+120));
 /* the hall runs away behind the train */
 for(let i=0,W=330,o=(roll*.55+cam*.4)%W;i<ceil_((X*2+W*2)/W);i++){const x=-X-W+i*W+W-o;line(g,"#2a1048",26,g=>{g.moveTo(x,0);g.lineTo(x,-560);g.arc(x+W/2,-560,W/2,PI,0)});line(g,"#ffb98a55",4,g=>{g.moveTo(x+16,0);g.lineTo(x+16,-560)});glow(g,"#ffc46b",x+W/2,-668,90,.8);dot(g,"#fff1c9",x+W/2,-668,13)}
 /* the train. Door number i is at i*DOOR */
 g.save();g.translate(-cam,-168+(calm?0:sin(s*26)*1.6));const i1=floor((cam-X-600)/DOOR),i2=ceil_((cam+X+600)/DOOR);
 fill(g,"#12061a",g=>g.rect(cam-X-60,-30,X*2+120,60));
 for(let i=i1;i<=i2;i++)if(((i%2)+2)%2==0){g.save();g.translate(i*DOOR-215,0);carriage(g,DOOR*2-24,{roll:roll/38});g.restore()}
 for(let i=i1;i<=i2;i++){const x=i*DOOR,p=L[i],tt=p?s-LAND-i*I:-9,inn=tt>0;
  windowAt(g,x+142,-362,130,150,g=>{for(const q of[0,1])body_(g,q?"#8a3a5e":"#6a2a56",x+175+q*62,-120,.95,floor(hash(i*3+q+40)*12),hash(i+q)>.4)});
  /* the open door, with the light coming out */
  fill(g,"#5c1230",g=>rr(g,x-92,-374,184,346,20));fill(g,"#ffc27a",g=>rr(g,x-85,-367,170,340,16));g.save();g.beginPath();rr(g,x-76,-358,152,332,12);g.clip();fill(g,lg(g,0,-358,0,-26,"#fff6cf","#ffc05e","#ff8f4a"),g=>g.rect(x-76,-358,152,332));rays(g,"#fff",x,-190,300,12,s*.6,.25);
  glow(g,"#ffc46b",x,-170,200,.3);if(inn){const q=out_(tt/.3);g.save();g.translate(x,-34);const z=k*1.02*(1+.16*(1-q)),sq=1-.22*cl(1-tt/.25)*sin(tt*22);g.scale(z,z*sq);g.translate(0,-22);person(g,p.a.ch,p.a.e,t);g.restore()}g.restore();
  fill(g,"#3b1440",g=>rr(g,x-84,-24,168,14,5));glow(g,"#ffb45e",x,14,170,.5,30)}
 g.restore();
 /* platform */
 fill(g,lg(g,0,-150,0,0,"#6a2f74","#2a1038"),g=>g.rect(-X-40,-150,X*2+80,200));fill(g,"#ffd24a",g=>g.rect(-X-40,-150,X*2+80,9));for(let i=0,W=150,o=(roll*1.6+cam)%W;i<X*2/W+3;i++){const x=-X-W+i*W+W-o;line(g,"#ffffff16",4,g=>{g.moveTo(x,-138);g.lineTo(x-60,10)})}
 for(let i=0;i<10;i++){const q=(s*.9+hash(i))%1;puff(g,(hash(i+9)*2-1)*X*1.1-q*160,-150-q*40,40+q*90,.5*(1-q),"#ffffff","#b98ac0")}
 /* the players, the last one furthest back */
 for(let i=n-1;i>=0;i--){const p=L[i],tt=s-LAND-i*I;p.a.look=tt>0?[0,0]:[1,-.05];p.a.step(dt);if(tt>0||tt<-1.25)continue;
  const jump=cl((tt+.36)/.36),q=-tt,x=i*DOOR-cam-q*(300+110*(q>.36?q-.36:0)),y=-40-jump*62-sin(jump*PI)*105,z=k*(1.12-.14*jump),st=s*17+i*1.7;
  if(!jump)for(let j=0;j<3;j++){const d=(s*3+j/3)%1;puff(g,x-40-d*80,-64-d*26,12+d*26,.7*(1-d),"#ffffff","#c79ac9")}
  g.save();g.globalAlpha=.35;dot(g,"#12061a",x,-64-jump*20,70*z*1.3,11);g.restore();g.save();g.translate(x,y-(jump?0:abs(sin(st))*13)-112+jump*40);g.rotate(jump?-.12+.3*jump:.13);g.scale(z,z);runner(g,p,st,jump>0);g.restore();
  if(jump)for(let j=0;j<7;j++)line(g,"#ffffff90",3,g=>{const a=y-240+j*48;g.moveTo(x-90-hash(j+i)*40,a+46);g.lineTo(x-170-hash(j)*90,a+82)})}
 /* a flash and a name each time somebody is in */
 L.forEach((p,i)=>{const tt=s-LAND-i*I,x=i*DOOR-cam;if(tt<0||abs(x)>X+260)return;const a=1-tt/.5;glow(g,"#fff3c8",x,-350,420*(.5+tt),a*1.1);rays(g,"#fff3c8",x,-350,520,16,i+tt*.6,a*.4,.4);
  for(let j=0;j<12&&tt<.9;j++){const q=j*T/12+i,r=80+out_(tt/.8)*190;star4(g,j%2?"#ffe08a":COL[(i+j)%12],x+cos(q)*r,-350+sin(q)*r*.9+tt*tt*120,17*(1-tt/.9))}
  const z=back_(tt/.24);if(z>0)word(g,p.n,x,-598,34,"#fff",{sx:z,r:-.05,w:9,line:p.c})});
 /* people in front go by as shadows, and the air whistles */
 for(let i=0,W=560,o=(roll*2.6+cam*1.5)%W;i<X*2/W+3;i++){const x=-X-W+i*W+W-o;body_(g,"#0f0518",x,196,1.35,i*5+2,i%2);body_(g,"#0f0518",x+95,206,1.3,i*7+4)}
 if(!calm)for(let i=0;i<14;i++){const q=(s*(2+hash(i))+hash(i+50))%1,x=X+200-q*(X*2+500),y=-90-hash(i+3)*600;line(g,"#ffffff38",2.5,g=>{g.moveTo(x,y);g.lineTo(x+130+hash(i)*160,y)})}
 veil(g,X,"#fff8e2",1-s/.3);
}
const ceil_=Math.ceil;

/* --- shot 2: one picture for each player --- */
function faces(C,g,dt,X,s){
 const L=C.cast,n=L.length,wide=X>430,cols=wide?(n<5?n:ceil_(n/2)):n<4?1:2,rows=ceil_(n/cols),D=panel_(n);
 veil(g,X,"#160820",1);
 const pt=(c,r,cc=cols)=>[-X-30+(X*2+60)*c/cc+(c>0&&c<cc?(r%2?-1:1)*26:0),-V+(r?50+(V-150)*r/rows:20)+(r>0&&r<rows?(c/cc-.5)*(r%2?-90:90):0)];
 for(let i=0;i<n;i++){const p=L[i],a=s-i*D;if(a<0)continue;const r=floor(i/cols),cc=r==rows-1?n-r*cols:cols,c=i-r*cols,A=pt(c,r,cc),B=pt(c+1,r,cc),E=pt(c+1,r+1,cc),F=pt(c,r+1,cc),q=out_(a/.2),up=r?0:30,mx=(A[0]+B[0]+E[0]+F[0])/4,my=(A[1]+B[1]+E[1]+F[1])/4+up/2,ww=min(B[0]-A[0],E[0]-F[0]),hh=min(F[1]-A[1],E[1]-B[1])-up,down=r==rows-1?130:0;
  p.a.look=[0,0];if(!p.em){p.em=1;p.a.emote(["laugh","smug","shock","tongue","love","angry"][(i+p.f)%6],9)}p.a.step(dt);
  g.save();g.translate((1-q)*(i%2?1:-1)*X*2.2,0);const path=g=>{g.moveTo(...A);g.lineTo(...B);g.lineTo(E[0],E[1]+down);g.lineTo(F[0],F[1]+down);g.closePath()};
  g.save();g.beginPath();path(g);g.clip();fill(g,p.c,g=>g.rect(-X-60,-V-20,X*2+120,V+60));rays(g,"#ffffff",mx,my,1100,18,s*.5*(i%2?1:-1),.24);glow(g,"#ffffff",mx,my,hh*.9,.35);
  for(let j=0;j<60;j++){const x=A[0]+j%10*ww/8,y=F[1]-floor(j/10)*17;dot(g,"#00000022",x+(floor(j/10)%2)*ww/16,y,8-floor(j/10)*1.2)}
  const z=min(hh/265,ww/175)*(1+.35*(1-out_(a/.35))+a*.035);g.translate(mx,my+hh*.08);g.scale(z,z);g.translate(0,186);person(g,p.a.ch,p.a.e,t);g.translate(p.a.e.x+p.a.e.hx,p.a.e.y+p.a.e.hy);if(p.a.emo)fx(g,p.a.ch,p.a.emo.k,(t-p.a.emo.at)%2+.3);g.restore();
  line(g,"#fff",9,path);word(g,p.n,mix(F[0],mx,.1)+(c==0?48:26),F[1]-(r==rows-1?16:24)+(E[1]-F[1])*.12,min(38,ww/6.5),"#fff",{align:"left",w:10,line:"#2a0f2e",r:-.04});
  if(a<.16){g.save();g.beginPath();path(g);g.clip();veil(g,X*2,"#fff",.7*(1-a/.16));g.restore()}g.restore()}
}

/* --- shot 3: into the sky --- */
const sky=layer(g=>{const X=HW/(H/V);g.scale(H/V,H/V);
 fill(g,lg(g,0,-V,0,0,"#070726","#1b1254","#4a1f82","#c2418f","#ff9a7a"),g=>g.rect(-X-40,-V-60,X*2+80,V+120));
 for(const[c,y,w,a]of[["#5fd0ff",-600,300,.09],["#ff7ad0",-420,360,.1]])for(let i=-2;i<3;i++)glow(g,c,i*X*.6+y%90,y+i*26,w,a,110);
 for(let i=0;i<190;i++){const y=-V+hash(i+77)*480;g.globalAlpha=.3+.7*hash(i+5);dot(g,"#fff",-X+hash(i+1)*X*2,y,.6+hash(i+9)*1.5)}g.globalAlpha=1;
 const m=min(122,arc(X)-12)/122;glow(g,"#ffb98a",0,-385,300*m,.5);g.translate(0,-385);g.scale(m,m);dot(g,lg(g,-90,-115,90,115,"#fffdf0","#ffd596"),0,0,122);for(const[x,y,r]of[[-52,-40,22],[34,-67,14],[48,25,28],[-26,45,17],[-76,13,11],[8,-13,9]])dot(g,"#eab56f77",x,y,r)});
/* the way through the sky as a list of [x, y, turn], one every 6 steps */
let way_=null;const arc=X=>X<330?X-88:min(330,X*.55);
const way=X=>{if(way_?.X===X)return way_.L;const rx=arc(X),ry=168,cy=-385,L=[];for(let y=30;y>cy;y-=6)L.push([-rx,y,-PI/2]);for(let q=0;q<PI;){const x=rx*sin(q),y=ry*cos(q);L.push([-rx*cos(q),cy-ry*sin(q),Math.atan2(-y,x)]);q+=6/Math.hypot(x,y)}for(let y=cy;y<60;y+=6)L.push([rx,y,PI/2]);way_={X,L};return L};
function flight(C,g,dt,X,s){
 sky(g);const k=H/V;g.save();g.scale(k,k);
 const zoom=1+.015*s;g.translate(0,-400);g.scale(zoom,zoom);g.translate(0,400);
 /* fireworks behind the train */
 for(let i=0;i<9;i++){const at=.3+i*.42,q=(s-at)/1.15;if(q<=0||q>=1)continue;const x=(hash(i+60)*2-1)*X*.85,y=-V+80+hash(i+61)*200,r=out_(q)*(80+hash(i)*70),c=COL[(i*5+2)%12];glow(g,c,x,y,r*1.2,(1-q)*.3);for(let j=0;j<18;j++){const a=j*T/18;g.globalAlpha=1-q;line(g,j%2?c:"#fff3c8",3.2,g=>{g.moveTo(x+cos(a)*r*.62,y+sin(a)*r*.62+q*q*30);g.lineTo(x+cos(a)*r,y+sin(a)*r+q*q*42)})}g.globalAlpha=1}
 /* a sea of clouds */
 const cloud=(y,r,v,c,d,o)=>{for(let W=r*.95,n=ceil_(X*2/W)+4,i=0;i<n;i++){const q=(i*W-(s*v)%(W*4)+W*8)%(n*W)-W*2;puff(g,-X+q,y+hash(i%4+o)*r*.3,r,1,c,d)}};
 cloud(-150,120,26,"#d59be0","#7a3a9c",1);cloud(-92,140,54,"#ffc0cf","#b0559c",2);
 /* the way: up out of the clouds, over the moon, and down again. The rails appear in front of the engine and turn to star dust behind it */
 const z=X<330?.24:.27,CL=430*z,W=way(X),at=d=>W[cl(round(d/6),0,W.length-1)],head=70+s*292;
 for(let i=0;i<78;i++){const d=head+190-i*14,q=i<8?i/8:cl(1-(i-8)/70);if(d<0)continue;const[x,y,r]=at(d);g.save();g.translate(x,y);g.rotate(r);if(i%3==0)glow(g,"#ffd27a",0,3,30,q*.55);g.globalAlpha=q;g.fillStyle="#fff0be";g.fillRect(-8,3,16,2.6);if(i%2){g.fillStyle="#ffc27a";g.fillRect(-1.5,-1,3,12)}g.restore()}
 for(let i=0;i<24;i++){const q=(s*.75+i/24)%1,d=head-q*300+20;if(d<0)continue;const[x,y,r]=at(d),o=(455+hash(i)*60)*z+q*40;puff(g,x+sin(r)*o,y-cos(r)*o,12+q*46,.8*(1-q),"#fff6ee","#a97ad0")}
 const car_=(d,draw)=>{if(head-d<0)return;const[x,y,r]=at(head-d);g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);draw(g);g.restore()};
 /* three players in each carriage, waving from the windows */
 const L=C.cast,per=3,nc=max(3,ceil_(L.length/per));
 for(let c=nc-1;c>=0;c--)car_((250+215)*z+c*(CL+7)+4,g=>{g.translate(-215,-38);carriage(g,430,{roll:s*16});for(let j=0;j<per;j++){const p=L[c*per+(per-1-j)],x=24+j*132;windowAt(g,x,-350,118,150,g=>{if(!p)return body_(g,"#8a3a5e",x+60,-92,1,c*3+j,1);p.a.step(dt);g.save();g.translate(x+59,-104+abs(sin(s*7+j))*-12);g.scale(.74,.74);person(g,p.a.ch,p.a.e,t);g.restore()})}});
 car_(120*z,g=>{g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.45;fill(g,lg(g,180,0,1000,0,"#fff0c0","#fff0c000"),g=>{g.moveTo(180,-205);g.lineTo(1000,-420);g.lineTo(1000,20);g.lineTo(180,-172)});g.restore();loco(g,s);glow(g,"#fff6d8",180,-190,170,1)});
 for(let i=0;i<46;i++){const q=(s*.7+hash(i))%1,d=head-CL*nc-60-q*330;if(d<0)continue;const[x,y,r]=at(d),o=(hash(i+8)-.4)*120*q;star4(g,i%3?"#ffe08a":"#fff",x+sin(r)*o,y-cos(r)*o+q*q*30,(1-q)*13)}
 cloud(-24,180,130,"#fff0ea","#d47ab0",3);
 for(let i=0;i<3;i++){const x=((i*.37+.2-s*.02)%1*2-1)*X,y=-V+130+i*70,b=.5+.5*sin(t*4+i*2);star4(g,"#fff",x,y,8+9*b)}
 g.restore();
}
/* the engine from the side. Origin: between the wheels */
function loco(g,s){
 fill(g,"#1c0a24",g=>g.rect(-140,-66,290,30));
 fill(g,lg(g,0,-300,0,-60,"#6a3f78","#35123a","#1c0a24"),g=>rr(g,-70,-250,222,176,30));fill(g,"#ffc27a",g=>{for(const x of[-20,40,100])g.rect(x,-250,9,176)});
 fill(g,lg(g,0,-420,0,-60,"#f04c6c","#8f1a3d"),g=>rr(g,-150,-390,120,330,14));fill(g,"#2c0f36",g=>rr(g,-164,-412,150,34,14));fill(g,lg(g,0,-350,0,-250,"#fff0b8","#ffb45e"),g=>rr(g,-128,-350,74,92,12));
 fill(g,"#24102b",g=>{g.moveTo(92,-246);g.lineTo(80,-350);g.lineTo(140,-350);g.lineTo(128,-246)});fill(g,"#ffc27a",g=>rr(g,74,-364,72,18,8));dot(g,"#ffc27a",30,-256,26,22);
 fill(g,"#ffc27a",g=>rr(g,146,-222,26,62,8));dot(g,"#fffbe8",174,-190,14,28);fill(g,"#d3294c",g=>{g.moveTo(130,-66);g.lineTo(166,-66);g.lineTo(206,0);g.lineTo(130,0)});
 for(const[x,r]of[[-96,50],[4,50],[98,36]]){dot(g,"#12061a",x,-r+10,r);dot(g,"#d3294c",x,-r+10,r*.78);dot(g,"#ffc27a",x,-r+10,r*.2);line(g,"#ffc27a",5,g=>{for(let i=0;i<4;i++){const a=s*14+i*PI/4;g.moveTo(x-cos(a)*r*.74,-r+10-sin(a)*r*.74);g.lineTo(x+cos(a)*r*.74,-r+10+sin(a)*r*.74)}})}
 {const a=s*14;line(g,"#ffe9b0",11,g=>{g.moveTo(-96+cos(a)*26,-40+sin(a)*26);g.lineTo(4+cos(a)*26,-40+sin(a)*26)})}
}

/* --- sound, louder than in the game --- */
const LOUD=1.9,tone_=(f,d,v,...r)=>tone(f,d,v*LOUD,...r),hiss_=(d,v,...r)=>hiss(d,v*LOUD,...r),sweep_=(f,to,d,v,...r)=>sweep(f,to,d,v*LOUD,...r);
const whistle=(at=0,v=.07,d=.8)=>{for(const[f,k]of[[622,1],[740,.9],[932,.7]]){tone_(f,d,v*k,"sawtooth",at);tone_(f*1.005,d,v*k,"square",at+.02)}hiss_(d,v*1.2,2600,.8,"bandpass",at)};
const boom=(v=.5)=>{tone_(62,.5,v,"sine");tone_(41,.7,v*.8,"sine",.03);hiss_(.5,v*.5,300,.6,"lowpass")};
const chug=(v=.16)=>{hiss_(.1,v,420,.9,"bandpass");tone_(70,.09,v*.8,"triangle")};
const NOTES=[392,440,494,587,659,784,880,988];
function noises(C,k,s){
 const n=C.cast.length;
 if(k==0){once(C,"r0",s,0,()=>{sweep_(38,120,HALL,.3,"sawtooth");hiss_(HALL,.16,200,.7,"lowpass",0,2600);tone_(1175,1.4,.07,"sine");tone_(1175,1.4,.06,"sine",.35)});once(C,"w0",s,.75,()=>whistle(0,.05,1));once(C,"w1",s,2,()=>whistle(0,.09,.9));for(let i=0;i<16;i++)once(C,"c"+i,s,HALL*(1-Math.pow(1-i/16,1.5)),()=>chug(.08+i*.014))}
 if(k==1){once(C,"b1",s,0,()=>{boom(.6);hiss_(.7,.2,3000,.6,"bandpass",0,400)});for(let i=0;i<34;i++)once(C,"d"+i,s,i*.165,()=>chug(.13));
  for(let i=0;i<n;i++){const at=LAND+i*gapOf(n);once(C,"j"+i,s,at-.36,()=>sweep_(260,880,.32,.1,"triangle"));once(C,"l"+i,s,at,()=>{jarK=calm?0:9;tone_(90,.2,.4,"sine");hiss_(.2,.2,1800,.7);[1,1.25,1.5].forEach((m,q)=>tone_(NOTES[i%8]*m,.35,.11,"triangle",q*.045))})}}
 if(k==2)for(let i=0;i<n;i++)once(C,"p"+i,s,i*panel_(n),()=>{jarK=calm?0:8;tone_(110,.16,.34,"square");hiss_(.14,.3,900,.6);tone_(NOTES[i%8]*.75,.22,.13,"sawtooth")});
 if(k==3){once(C,"f0",s,0,()=>{boom(.6);sweep_(200,1500,1.1,.1,"sine");hiss_(1.6,.2,500,.5,"bandpass",0,5000);[262,330,392,523,659,784].forEach((f,i)=>{tone_(f,2.4,.09,"triangle",i*.05);tone_(f*2,1.6,.03,"sine",i*.07)})});once(C,"f1",s,2.9,()=>whistle(0,.05,1));
  for(let i=0;i<9;i++)once(C,"k"+i,s,.3+i*.42,()=>{tone_(80,.18,.14,"sine");hiss_(.45,.07,4200,.7,"bandpass",.04,900)});once(C,"v",s,.45,()=>pVoice.say(0))}
}

return{
 secs:n=>ends(n).at(-1),
 on(C){const S=pty.S,me=pty.u;C.cast=S.list.filter(u=>!S.pl[u].away).slice(0,PMAX).map((u,i)=>{const p=S.pl[u];return{n:u===me?"You":p.n.slice(0,11),f:p.f,c:COL[i%COL.length],a:actor(worn(CH[p.f],p.lk),{mood:"won",look:[1,0]})}});
  /* people who asked their phone for less movement only see the end */
  C.skip=calm?ends(C.cast.length)[2]:0;pVoice.ready();pVoice.duck(true)},
 off(){pVoice.stop();pVoice.duck(false)},
 frame(C,g,dt,a){
  a+=C.skip;const E=ends(C.cast.length),k=E.findIndex(x=>a<x);if(k<0)return C.end();const s=k?a-E[k-1]:a,z=H/V,X=HW/z;
  if(k!==C.shot){C.shot=k;$("cine").dataset.shot=0;if(k==0)say2(C,"Last train!","");if(k==1)say2(C,"","");if(k==2)say2(C,"","");if(k==3)say2(C,"All aboard!","")}
  noises(C,k,s);all_(g,"#160820");g.save();if(!calm&&k==0)jarK=max(jarK,1.2+5*cl(s/HALL)**3);if(jarK>.2){g.translate((random()-.5)*jarK*2,(random()-.5)*jarK*2);jarK*=exp(-dt*9)}
  if(k==3){flight(C,g,dt,X,s);g.scale(z,z);veil(g,X,"#fff",1-s/.35);veil(g,X,"#160820",(s-FLY+.35)/.35)}
  else{g.scale(z,z);k==0?hall(C,g,X,s):k==1?dash(C,g,dt,X,s):faces(C,g,dt,X,s)}
  if(k<2||k==3){g.globalAlpha=1}g.restore();
 }};
})();
