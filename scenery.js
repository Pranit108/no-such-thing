/* ---------- the world outside the window ---------- */
/* Each place is a sky plus strips. A strip is painted once, repeats sideways, and slides past at its own speed k.
   at = the part of the strip that should be in the middle of the window when you arrive. */
const wave=(W,...L)=>x=>L.reduce((s,[n,a,p])=>s+a*sin(T*n*x/W+p),0);
const land=(g,W,c,f,st=6)=>fill(g,c,g=>{g.moveTo(0,0);for(let x=0;x<=W+st;x+=st)g.lineTo(min(x,W+1),f(x%W));g.lineTo(W+1,0)});
const poly=(g,c,...p)=>fill(g,c,g=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])});
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const glow=(g,c,x,y,r)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.replace(/[\d.]+\)$/,"0)"));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const haze=(g,W,y0,y1,c)=>{g.fillStyle=lg(g,0,y0,0,y1,c.replace(/[\d.]+\)$/,"0)"),c);g.fillRect(0,y0,W,y1-y0)};

/* --- Japan --- */
function pagoda(g,x,y,s,n=5){
 g.save();g.translate(x,y);g.scale(s,s);
 for(let i=0;i<n;i++){const w=34-i*4,Y=-i*19;box(g,"#3b1d52",-w/2,Y-13,w,14);box(g,"#2a1340",-w/2,Y-13,w*.36,14);for(let k=-1;k<2;k++)box(g,"#ffd08a",k*w*.29-2.200,Y-10,4.400,7);
  fill(g,"#2a1340",g=>{const r=w/2+13;g.moveTo(-r-2,Y-14);g.quadraticCurveTo(-w*.42,Y-16,-w*.26,Y-23);g.lineTo(w*.26,Y-23);g.quadraticCurveTo(w*.42,Y-16,r+2,Y-14);g.quadraticCurveTo(0,Y-9,-r-2,Y-14)});
  line(g,"#ff9fae",1.300,g=>{g.moveTo(w*.26,Y-23);g.quadraticCurveTo(w*.42,Y-16,w/2+14,Y-14.500)})}
 const t0=-n*19-3;line(g,"#2a1340",2.400,g=>{g.moveTo(0,t0);g.lineTo(0,t0-22)});for(let i=0;i<4;i++)dot(g,"#ffb36b",0,t0-5-i*4,3-i*.5,1.200);g.restore();
}
function torii(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 for(const q of[-1,1]){poly(g,q<0?"#a81f3c":"#e2383f",q*25-4,-78,q*25+4,-78,q*29+4.500,0,q*29-4.500,0);box(g,"#24102b",q*29-6,-7,12,8);if(q>0)poly(g,"#ff7a66",q*25+1.500,-78,q*25+4,-78,q*29+4.500,-7,q*29+2,-7)}
 box(g,"#c42a3d",-36,-62,72,6.500);box(g,"#e2383f",-5,-76,10,14);
 fill(g,"#e2383f",g=>{g.moveTo(-46,-85);g.quadraticCurveTo(0,-76,46,-85);g.lineTo(44,-76);g.quadraticCurveTo(0,-69,-44,-76)});
 fill(g,"#24102b",g=>{g.moveTo(-50,-91);g.quadraticCurveTo(0,-81,50,-91);g.lineTo(46,-84);g.quadraticCurveTo(0,-75,-46,-84)});g.restore();
}
function minka(g,x,y,w,h){
 box(g,"#54305f",x,y-h,w,h);box(g,"#3d2049",x,y-h,w*.3,h);
 for(let i=0;i<3;i++){const X=x+w*(.12+i*.29),W1=w*.22;box(g,"#ffd894",X,y-h*.82,W1,h*.62);g.fillStyle="#c9795f";for(let k=1;k<3;k++)g.fillRect(X+W1*k/3-.4,y-h*.82,.9,h*.62);g.fillRect(X,y-h*.52,W1,.9)}
 fill(g,"#25123a",g=>{g.moveTo(x-10,y-h+3);g.quadraticCurveTo(x+w*.1,y-h-4,x+w*.24,y-h-17);g.lineTo(x+w*.76,y-h-17);g.quadraticCurveTo(x+w*.9,y-h-4,x+w+10,y-h+3)});
 line(g,"#ff9fae",1.300,g=>{g.moveTo(x+w*.24,y-h-17);g.lineTo(x+w*.76,y-h-17);g.quadraticCurveTo(x+w*.9,y-h-4,x+w+10,y-h+2)});
}
const lantern=(g,x,y,r=4)=>{glow(g,"rgba(255,120,90,.5)",x,y,r*3.500);dot(g,"#e2383f",x,y,r,r*1.200);dot(g,"#ffb36b",x+r*.25,y,r*.5,r*.85);box(g,"#24102b",x-r*.5,y-r*1.450,r,1.400);box(g,"#24102b",x-r*.5,y+r*1.050,r,1.400)};
const puff=(g,x,y,s,L)=>{for(const[c,q]of[["#b0406f",0],["#ee7ba3",1],["#ffc4d4",2]])for(let i=0;i<L.length;i++){const[a,b,r]=L[i];if(q==2&&i%2)continue;dot(g,c,x+(a+q*1.800)*s,y+(b-q*3)*s,r*s*(1-q*.23))}};
function sakura(g,x,y,s){
 fill(g,"#26122f",g=>{g.moveTo(x-7*s,y);g.quadraticCurveTo(x-2*s,y-26*s,x-10*s,y-52*s);g.lineTo(x-4*s,y-54*s);g.quadraticCurveTo(x+2*s,y-40*s,x+4*s,y-36*s);g.quadraticCurveTo(x+12*s,y-48*s,x+20*s,y-56*s);g.lineTo(x+24*s,y-53*s);g.quadraticCurveTo(x+9*s,y-30*s,x+8*s,y)});
 puff(g,x,y,s,[[-28,-58,16],[-12,-72,19],[8,-80,20],[27,-68,18],[38,-54,13],[-38,-48,11],[4,-60,17],[20,-52,13],[-18,-52,14]]);
}
const cedar=(g,c,x,y,h)=>fill(g,c,g=>{g.moveTo(x,y-h);g.bezierCurveTo(x+h*.1,y-h*.6,x+h*.19,y-h*.25,x+h*.17,y);g.lineTo(x-h*.17,y);g.bezierCurveTo(x-h*.19,y-h*.25,x-h*.1,y-h*.6,x,y-h)});

/* --- mountains --- */
function peak(g,x,b,w,h,q){
 const top=b-h,R=(i,a)=>(hash(q*17+i)-.5)*a,L=[[x-w*.5,b],[x-w*.36+R(1,8),b-h*.3],[x-w*.24+R(2,8),b-h*.42],[x-w*.13+R(3,6),b-h*.72],[x,top]],P=[[x+w*.1+R(4,6),b-h*.76],[x+w*.2+R(5,8),b-h*.5],[x+w*.35+R(6,8),b-h*.28],[x+w*.5,b]],mid=[[x+w*.05,b-h*.62],[x-w*.03,b-h*.38],[x+w*.06,b-h*.16],[x,b]];
 poly(g,"#31598a",...L.flat(),...mid.flat());poly(g,"#5d8fc0",x,top,...P.flat(),...[...mid].reverse().flat());
 g.save();g.beginPath();[...L,...P].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();
 const zig=(c,x0,x1,y0)=>{const n=7,p=[x0,top-4,x1,top-4];for(let i=n;i>=0;i--)p.push(x0+(x1-x0)*i/n,y0+(i%2?h*.13:-h*.02)+R(i+9,h*.07));poly(g,c,...p)};
 zig("#a9cdea",x-w*.5,x+w*.04,b-h*.56);zig("#f4fcff",x-w*.012,x+w*.5,b-h*.5);
 poly(g,"#a9cdea",x,top-2,...mid[0],...mid[1],x-w*.3,b-h*.5,x-w*.3,top-2);g.restore();
}
function pine(g,x,y,h,c="#123a55",sn="#e4f5ff"){
 box(g,"#0a2236",x-h*.03,y-h*.1,h*.06,h*.1);
 for(let i=0;i<4;i++){const Y=y-h*(.08+i*.2),w=h*(.25-i*.045),k=h*.34;poly(g,c,x-w,Y,x,Y-k,x+w,Y,x,Y+h*.03);poly(g,sn,x,Y-k,x+w,Y,x+w*.62,Y-h*.035,x+w*.45,Y+h*.005,x+w*.2,Y-h*.09)}
}
function chalet(g,x,y,w){
 const h=w*.52;box(g,"#6b3a3a",x,y-h,w,h);box(g,"#4b2734",x,y-h,w*.3,h);poly(g,"#7d4640",x,y-h,x+w/2,y-h-w*.36,x+w,y-h);
 for(const q of[.18,.44,.7]){box(g,"#ffd37d",x+w*q,y-h*.72,w*.14,h*.36);box(g,"#6b3a3a",x+w*(q+.065),y-h*.72,1.200,h*.36)}dot(g,"#ffd37d",x+w/2,y-h-w*.1,w*.06);
 poly(g,"#9fc4df",x-w*.14,y-h+w*.05,x+w/2,y-h-w*.44,x+w/2,y-h-w*.34,x-w*.1,y-h+w*.1);poly(g,"#fff",x+w*1.140,y-h+w*.05,x+w/2,y-h-w*.44,x+w/2,y-h-w*.34,x+w*1.100,y-h+w*.1);
 box(g,"#4b2734",x+w*.7,y-h-w*.42,w*.1,w*.2);box(g,"#fff",x+w*.68,y-h-w*.45,w*.14,w*.05);glow(g,"rgba(255,200,110,.35)",x+w/2,y-h*.4,w*.9);
}

/* --- city --- */
const LIT=["#ffd27a","#ffe9c4","#ff9fb8","#8fe6ff"];
function tower(g,x,b,w,h,c,q,o={}){
 const top=b-h,k=hash(q+3);box(g,c[1],x,top,w,h);box(g,c[0],x,top,w*.34,h);box(g,c[2],x+w-1.600,top,1.600,h);
 if(k<.22){box(g,c[1],x+w*.18,top-9,w*.64,9);box(g,c[0],x+w*.18,top-9,w*.22,9);box(g,c[1],x+w*.34,top-17,w*.32,8);line(g,c[1],1.600,g=>{g.moveTo(x+w/2,top-17);g.lineTo(x+w/2,top-34)});dot(g,"#ff4d5e",x+w/2,top-34,1.800)}
 else if(k<.4)poly(g,c[1],x,top,x+w,top-w*.5,x+w,top);
 else if(k<.52)fill(g,c[1],g=>g.arc(x+w/2,top,w*.42,PI,0));
 else if(k<.68){box(g,c[0],x+w*.55,top-9,w*.3,7);line(g,c[0],1.300,g=>{g.moveTo(x+w*.6,top-3);g.lineTo(x+w*.6,top);g.moveTo(x+w*.8,top-3);g.lineTo(x+w*.8,top)});poly(g,c[0],x+w*.52,top-9,x+w*.7,top-14,x+w*.88,top-9)}
 else if(k<.8)line(g,c[1],1.300,g=>{g.moveTo(x+w*.3,top);g.lineTo(x+w*.3,top-15);g.moveTo(x+w*.42,top);g.lineTo(x+w*.42,top-9)});
 if(o.win){const[a,d,W,H2]=o.win;for(let i=0,X=x+3;X<x+w-W-1;X+=a,i++)for(let j=0,Y=top+5;Y<b-4;Y+=d,j++){const r=hash(q*31+i*7+j*13);if(r<o.lit){g.globalAlpha=.55+.45*hash(i+j*3+q);box(g,LIT[floor(hash(q+i*3+j)*4*(.55+.45*hash(q)))],X,Y,W,H2)}}g.globalAlpha=1}
}
function sign(g,x,y,s,c,v){
 g.save();g.font=`400 ${v?9:11}px "Bowlby One",Impact,sans-serif`;g.textAlign="center";const n=s.length;
 if(v){glow(g,c.replace(")",",.4)").replace("rgb","rgba"),x,y+n*5,26);fill(g,"#140829",g=>rr(g,x-8,y-4,16,n*10.500+7,3));line(g,c,1.200,g=>rr(g,x-6.500,y-2.500,13,n*10.500+4,2));g.fillStyle=c;[...s].forEach((q,i)=>g.fillText(q,x,y+8+i*10.500))}
 else{const w=n*9+12;glow(g,c.replace(")",",.4)").replace("rgb","rgba"),x,y,w*.6);fill(g,"#140829",g=>rr(g,x-w/2,y-9,w,17,4));line(g,c,1.200,g=>rr(g,x-w/2+1.500,y-7.500,w-3,14,3));g.fillStyle=c;g.fillText(s,x,y+4)}
 g.restore();
}

/* --- coast and desert --- */
function lighthouse(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 for(let i=0;i<5;i++){const a=11-i*1.200,b=11-(i+1)*1.200,Y=-i*13;poly(g,i%2?"#e2383f":"#fff3ea",-a,Y,a,Y,b,Y-13,-b,Y-13);poly(g,i%2?"#a02047":"#cfa9c4",-a,Y,-a*.35,Y,-b*.35,Y-13,-b,Y-13)}
 box(g,"#2a1340",-8,-68,16,3);box(g,"#ffe9a8",-5,-77,10,9);line(g,"#2a1340",1.200,g=>{for(const q of[-5,0,5]){g.moveTo(q,-77);g.lineTo(q,-68)}});fill(g,"#c42a3d",g=>{g.moveTo(-7,-77);g.quadraticCurveTo(0,-90,7,-77)});dot(g,"#ffc27a",0,-85,1.600);
 box(g,"#fff3ea",12,-15,24,15);box(g,"#cfa9c4",12,-15,7,15);poly(g,"#a02047",9,-15,24,-25,39,-15);box(g,"#ffd27a",23,-11,5,6);g.restore();
}
function dome(g,x,y,r,c){
 fill(g,c[1],g=>{g.moveTo(x-r,y);g.bezierCurveTo(x-r*1.350,y-r*.8,x-r*.3,y-r*1.200,x,y-r*1.900);g.bezierCurveTo(x+r*.3,y-r*1.200,x+r*1.350,y-r*.8,x+r,y)});
 fill(g,c[0],g=>{g.moveTo(x-r,y);g.bezierCurveTo(x-r*1.350,y-r*.8,x-r*.3,y-r*1.200,x,y-r*1.900);g.bezierCurveTo(x-r*.35,y-r*1.100,x-r*.55,y-r*.6,x-r*.4,y)});
 line(g,"#ffe3b0",1.200,g=>{g.moveTo(x,y-r*1.900);g.lineTo(x,y-r*1.900-7)});dot(g,"#ffe3b0",x,y-r*1.900-7,1.600);
}
function palm(g,x,y,h,c){
 line(g,c,h*.055,g=>{g.moveTo(x,y);g.quadraticCurveTo(x+h*.12,y-h*.5,x+h*.05,y-h)});
 for(const[a,b]of[[-.62,.12],[-.55,-.16],[-.28,-.34],[.12,-.36],[.45,-.22],[.6,.08]])fill(g,c,g=>{const X=x+h*.05,Y=y-h;g.moveTo(X,Y);g.quadraticCurveTo(X+a*h*.5,Y+b*h-h*.12,X+a*h,Y+b*h+h*.16);g.quadraticCurveTo(X+a*h*.45,Y+b*h*.6+h*.02,X,Y+h*.03)});
}
function camel(g,x,y,s,c){
 g.save();g.translate(x,y);g.scale(s,s);fill(g,c,g=>{g.moveTo(-13,-12);g.quadraticCurveTo(-12,-20,-6,-19);g.quadraticCurveTo(0,-30,6,-19);g.quadraticCurveTo(11,-19,13,-14);g.quadraticCurveTo(18,-14,20,-27);g.lineTo(27,-27);g.lineTo(27,-24);g.lineTo(23,-23);g.quadraticCurveTo(20,-8,11,-9);g.lineTo(-11,-9)});
 line(g,c,2,g=>{for(const[a,b]of[[-10,-11],[-7,-6],[8,7],[11,12]]){g.moveTo(a,-10);g.lineTo(b,0)}g.moveTo(-13,-14);g.lineTo(-16,-7)});box(g,"#e2383f",-4,-23,9,6);g.restore();
}
function balloon(g,x,y,r,c){
 const p=g=>{g.moveTo(x,y-r);g.bezierCurveTo(x+r*1.300,y-r,x+r*1.050,y+r*.45,x+r*.25,y+r*1.150);g.lineTo(x-r*.25,y+r*1.150);g.bezierCurveTo(x-r*1.050,y+r*.45,x-r*1.300,y-r,x,y-r)};
 fill(g,c[0],p);g.save();g.beginPath();p(g);g.clip();for(const q of[-.62,.0,.62])fill(g,c[1],g=>g.ellipse(x+q*r,y,r*.17,r*1.250,0,0,T));g.globalAlpha=.28;dot(g,"#2a1050",x-r*.75,y+r*.1,r*.75,r*1.500);g.globalAlpha=.35;dot(g,"#fff",x+r*.45,y-r*.5,r*.22,r*.35,.5);g.restore();
 line(g,"#5a2a4c",.9,g=>{g.moveTo(x-r*.22,y+r*1.150);g.lineTo(x-r*.14,y+r*1.520);g.moveTo(x+r*.22,y+r*1.150);g.lineTo(x+r*.14,y+r*1.520)});fill(g,"#6b3348",g=>rr(g,x-r*.17,y+r*1.500,r*.34,r*.27,1.500));
}

const cloud=(g,c,x,y,w)=>fill(g,c,g=>{rr(g,x,y,w,6,3);rr(g,x+w*.18,y-5,w*.5,7,3.500);rr(g,x+w*.42,y+5,w*.46,5,2.500)});
const sky=(g,...c)=>{g.fillStyle=lg(g,0,-430,0,-165,...c);g.fillRect(-HW-20,-H-20,HW*2+40,H+20)};
const starry=(g,a=1,lim=230)=>{for(const[x,y,r,p]of stars)dot(g,`rgba(255,245,240,${a*(.45+.4*sin(t*2+p))})`,-HW+x*HW*2,-H+y*(H-lim),r)};

const PLACES=[
{name:"hills",glow:"255,170,130",paint:outside},
{name:"japan",glow:"255,150,170",
 back(g){sky(g,"#2a1a52","#743a80","#e6738f","#ffc49c");starry(g,.6,300);glow(g,"rgba(255,226,170,.55)",34,-320,90);dot(g,"#fff0c9",34,-320,34);for(const[x,y,w,k]of[[-150,-330,80,3],[20,-268,96,4.500],[150,-318,70,3.500],[280,-280,90,4]]){const X=((x-t*k+400)%800+800)%800-400;cloud(g,"rgba(255,214,206,.75)",X,y,w)}},
 strips:[
 {k:.012,W:900,y0:-350,at:312,d:[(g,W)=>land(g,W,"#a96d9f",x=>-205+wave(W,[2,5,0],[5,3,2])(x)),g=>{const p=g=>{g.moveTo(140,-186);g.bezierCurveTo(238,-200,288,-268,304,-306);g.quadraticCurveTo(312,-302,320,-306);g.quadraticCurveTo(330,-300,340,-306);g.quadraticCurveTo(348,-302,356,-306);g.bezierCurveTo(372,-268,422,-200,520,-186)};fill(g,lg(g,0,-306,0,-190,"#5b3c8a","#7d4f98","#b87aa4"),p);g.save();g.beginPath();p(g);g.clip();fill(g,"#4a2f7955",g=>{g.moveTo(130,-180);g.lineTo(300,-310);g.lineTo(326,-310);g.quadraticCurveTo(300,-240,318,-180)});
   poly(g,"#fff1f1",280,-315,380,-315,384,-262,372,-254,364,-268,354,-250,344,-266,334,-244,326,-264,316,-252,306,-268,296,-254,284,-262);poly(g,"#d9b6da",280,-315,322,-315,314,-284,322,-262,316,-252,306,-268,296,-254,284,-262);g.restore()},(g,W)=>haze(g,W,-225,-180,"rgba(255,196,170,.75)")]},
 {k:.04,W:900,y0:-240,at:200,d:[(g,W)=>land(g,W,lg(g,0,-210,0,-160,"#8c5698","#c47b9c"),x=>-197+wave(W,[3,8,1],[7,3,0],[1,5,4])(x)),(g,W)=>{for(let i=0;i<46;i++){const x=hash(i+60)*W;cedar(g,"#7b498c",x,-192+wave(W,[3,8,1],[7,3,0],[1,5,4])(x),12+hash(i)*8)}},(g,W)=>haze(g,W,-190,-160,"rgba(255,186,176,.55)")]},
 {k:.11,W:1000,y0:-330,at:492,d:[(g,W)=>{const f=x=>-176+wave(W,[2,9,.4],[5,4,2])(x);for(let i=0;i<40;i++){const x=hash(i+200)*W;if(abs(x-430)>42)cedar(g,"#4c2c68",x,f(x)+4,20+hash(i+9)*20)}},(g,W)=>land(g,W,lg(g,0,-190,0,-140,"#5a366f","#3f2456"),x=>-174+wave(W,[2,9,.4],[5,4,2])(x)),g=>{pagoda(g,430,-172,1.180);minka(g,470,-168,40,17);minka(g,790,-170,52,20);pagoda(g,850,-172,.72,3)}]},
 {k:.3,W:900,y0:-270,at:394,d:[(g,W)=>{box(g,"#7f4c8f",0,-150,W,40);g.fillStyle="#ffb9a855";for(let i=0;i<50;i++)g.fillRect(hash(i+5)*W,-149+hash(i+70)*22,14+hash(i)*30,1.300)},(g,W)=>land(g,W,"#3b2150",x=>x>330&&x<560?-138:-152+wave(W,[4,3,0])(x)),g=>{torii(g,445,-133,1.050);line(g,"#ffb9a855",2,g=>{g.moveTo(416,-128);g.lineTo(474,-128)});minka(g,90,-152,66,27);minka(g,200,-151,54,23);minka(g,690,-152,70,28);for(const x of[165,276,300,640,800]){box(g,"#4a2b5e",x-1.500,-168,3,18);lantern(g,x,-170,4.500)}}]},
 {k:.8,W:760,y0:-300,at:300,d:[g=>{line(g,"#26122f",1.600,g=>{g.moveTo(150,-206);g.quadraticCurveTo(300,-168,452,-206)});for(let i=1;i<7;i++){const q=i/7;lantern(g,150+302*q,-203+4*q*(1-q)*19+5,5.200)}for(const x of[150,452])box(g,"#26122f",x-2.500,-208,5,90)},(g,W)=>land(g,W,"#26122f",x=>-129+wave(W,[3,4,0],[11,1.500,1])(x)),g=>{sakura(g,84,-124,1.250);sakura(g,540,-122,1.450);sakura(g,664,-124,.95)}]},
 {k:1.700,W:1300,y0:-395,at:900,d:[g=>{line(g,"#26122f",5,g=>{g.moveTo(180,-396);g.quadraticCurveTo(270,-372,372,-366)});line(g,"#26122f",3,g=>{g.moveTo(270,-377);g.quadraticCurveTo(300,-356,322,-346)});for(const[x,y,s]of[[214,-374,.55],[262,-364,.7],[318,-344,.62],[352,-362,.72],[298,-380,.6]])puff(g,x,y+30*s,s*.62,[[-18,-28,14],[0,-36,16],[18,-28,14],[8,-20,12],[-8,-20,12]])}]}],
 front(g){for(let i=0;i<24;i++){const s=26+hash(i)*30,x=HW+20-((t*s*1.900+hash(i+40)*2000)%(HW*2+60)),y=-392+((t*s*.62+hash(i+80)*900)%280);g.save();g.translate(x,y+sin(t*2+i)*5);g.rotate(t*1.600+i);dot(g,i%3?"#ffb3c8":"#fff0f3",0,0,3.400,1.900);g.restore()}}},
{name:"mountains",glow:"190,225,255",
 back(g){sky(g,"#050f2c","#0d2c62","#24709a","#b5ebe2");starry(g,1.100,200);dot(g,"#f4fbff",136,-344,19);dot(g,"#0b2552",128,-349,17.500);
  for(let b=0;b<3;b++){const c=["120,255,200","110,220,255","190,140,255"][b],Y=x=>-334+b*15+sin(x*.012+t*.22+b*2)*15+sin(x*.031-t*.31+b)*6,U=x=>Y(x)-44-17*sin(x*.021+t*.4+b*3);
   fill(g,lg(g,0,-396,0,-300+b*12,`rgba(${c},0)`,`rgba(${c},.16)`,`rgba(${c},.42)`,`rgba(${c},0)`),g=>{g.moveTo(-HW-20,U(-HW-20));for(let x=-HW-20;x<=HW+30;x+=12)g.lineTo(x,U(x));for(let x=HW+30;x>=-HW-20;x-=12)g.lineTo(x,Y(x)+14)})}},
 strips:[
 {k:.012,W:1000,y0:-370,at:330,d:[g=>{for(const[x,w,h,q]of[[120,230,92,1],[560,260,104,4],[890,260,112,7],[720,220,84,5],[330,290,150,2],[455,190,94,3]])peak(g,x,-182,w,h,q)},(g,W)=>haze(g,W,-232,-178,"rgba(181,235,226,.8)")]},
 {k:.045,W:900,y0:-260,at:300,d:[(g,W)=>{const f=x=>-196+wave(W,[2,11,0],[5,5,1],[9,2,3])(x);land(g,W,lg(g,0,-212,0,-160,"#2c6189","#6fa7c4"),f);for(let i=0;i<120;i++){const x=hash(i+11)*W,y=f(x)+3+hash(i+3)*13;poly(g,i%3?"#1d4c72":"#275c84",x-3.500,y,x,y-13,x+3.500,y)}}]},
 {k:.11,W:1000,y0:-270,at:440,d:[(g,W)=>land(g,W,lg(g,0,-190,0,-140,"#e2f4ff","#8fbbdc"),x=>-172+wave(W,[2,7,1],[5,3,0])(x)),g=>{for(const[x,h]of[[330,40],[352,52],[560,46],[584,36],[120,50],[146,38],[760,54],[790,42],[812,48],[930,40]])pine(g,x,-166,h);chalet(g,404,-160,44);chalet(g,474,-158,34);chalet(g,858,-162,38);
   box(g,"#dfeefa",518,-198,14,38);box(g,"#9fc4df",518,-198,5,38);poly(g,"#7d2f4a",515,-198,525,-230,535,-198);box(g,"#ffd37d",523,-188,4,7);line(g,"#ffd37d",1.200,g=>{g.moveTo(525,-230);g.lineTo(525,-238);g.moveTo(522,-235);g.lineTo(528,-235)})}]},
 {k:.32,W:900,y0:-270,at:300,d:[(g,W)=>{for(let i=0;i<22;i++){const x=i*W/22+hash(i+4)*26;if(x>230&&x<390)continue;pine(g,x,-143,52+hash(i+30)*34,"#0f3350","#d3ebf8")}},(g,W)=>land(g,W,lg(g,0,-156,0,-110,"#f2fbff","#a5cbe4"),x=>-146+wave(W,[3,5,2],[7,2,0])(x))]},
 {k:.95,W:800,y0:-350,at:420,d:[g=>{pine(g,96,-116,176,"#08233a","#f4fcff");pine(g,176,-114,120,"#08233a","#f4fcff");pine(g,640,-116,158,"#08233a","#f4fcff")},(g,W)=>{land(g,W,"#7da9cb",x=>-131+wave(W,[2,6,0],[5,2,1])(x));land(g,W,"#fafeff",x=>-126+wave(W,[2,6,.25],[5,2,1.300])(x))}]}],
 front(g){line(g,"#08233a",1.600,g=>{g.moveTo(-HW-20,-318);g.quadraticCurveTo(0,-262,HW+20,-306)});const X=HW+40-((t*9+120)%(HW*2+80)),q=(X+HW+20)/(HW*2+40),y=(1-q)*(1-q)*-318+2*q*(1-q)*-262+q*q*-306;g.save();g.translate(X,y);g.rotate(sin(t*1.300)*.05);line(g,"#08233a",1.600,g=>{g.moveTo(0,0);g.lineTo(0,10)});fill(g,"#e2383f",g=>rr(g,-11,10,22,17,5));fill(g,"#a02047",g=>rr(g,-11,10,7,17,4));fill(g,"#ffe3a0",g=>rr(g,-7.500,13,15,7,2));g.restore();
  for(let i=0;i<54;i++){const s=16+hash(i)*30,x=HW+20-((t*s*2.400+hash(i+40)*2000)%(HW*2+60)),y=-392+((t*s+hash(i+80)*900)%280);dot(g,"#ffffffd9",x+sin(t*1.500+i)*4,y,1+hash(i+7)*1.700)}}},
{name:"city",glow:"255,140,200",
 back(g){sky(g,"#100a33","#3a1468","#a12c80","#ff8069");starry(g,.7,250);glow(g,"rgba(255,220,190,.4)",120,-318,74);dot(g,"#ffe6d2",120,-318,25);dot(g,"#f3c3b4",113,-323,4.500);dot(g,"#f3c3b4",128,-311,3);const X=((t*7)%(HW*2+120))-HW-60;if(sin(t*5)>0)dot(g,"#ff6a7a",X,-362+X*.03,1.800);dot(g,"#fff",X+5,-363+X*.03,1.200)},
 strips:[
 {k:.012,W:1000,y0:-360,at:300,d:[(g,W)=>{for(let x=0,i=0;x<W;i++){const w=20+hash(i+300)*26;tower(g,x,-160,w,60+hash(i+340)*88,["#7a2f83","#8d378a","#b04c93"],i+300,{win:[6,8,2,3],lit:.2});x+=w+hash(i)*6}},(g,W)=>haze(g,W,-260,-170,"rgba(255,122,110,.5)")]},
 {k:.045,W:1100,y0:-380,at:330,d:[(g,W)=>{for(let x=0,i=0;x<W-20;i++){const w=30+hash(i+500)*28,hh=x>270&&x<300?168:50+hash(i+540)*96;tower(g,x,-150,w,hh,["#2d1458","#3b1b6b","#7a3a9c"],i+500,{win:[7,9,3.200,4.600],lit:.52});x+=w+3+hash(i+2)*13}},g=>{const x=352,b=-150;for(const[w,h]of[[54,96],[42,132],[30,164],[18,186]]){box(g,"#46207c",x-w/2,b-h,w,h);box(g,"#331560",x-w/2,b-h,w*.36,h);box(g,"#a55cc0",x+w/2-1.500,b-h,1.500,h)}line(g,"#a55cc0",2,g=>{g.moveTo(x,b-186);g.lineTo(x,b-216)});glow(g,"rgba(255,80,100,.7)",x,b-217,9);dot(g,"#ff4d5e",x,b-217,2.400);for(let j=0;j<20;j++)for(let i=-3;i<4;i++){const w=j<3?18:j<6?30:j<10?42:54,X=x+i*7-1.500;if(abs(i*7)<w/2-3&&hash(i*3+j*7)>.3)box(g,LIT[j%5?0:3],X,b-180+j*9,3.200,4.600)}}]},
 {k:.13,W:1000,y0:-300,at:420,d:[g=>{const x=470,y=-196,r=50;for(const s of[-1,1])line(g,"#140829",3.500,g=>{g.moveTo(x,y);g.lineTo(x+s*24,y+60)});line(g,"#6a2f9c",3,g=>g.arc(x,y,r,0,T));line(g,"#6a2f9c",1.300,g=>{for(let i=0;i<8;i++){g.moveTo(x,y);g.lineTo(x+cos(i*PI/4)*r,y+sin(i*PI/4)*r)}g.moveTo(x+r-7,y);g.arc(x,y,r-7,0,T)});for(let i=0;i<16;i++){const a=i*PI/8;dot(g,["#ff5c8a","#ffd27a","#8fe6ff"][i%3],x+cos(a)*r,y+sin(a)*r,3.300)}dot(g,"#ffd27a",x,y,4.500)},
  (g,W)=>{for(let x=0,i=0;x<W-24;i++){const w=36+hash(i+700)*36,hh=x>400&&x<520?18+hash(i)*9:30+hash(i+740)*62;tower(g,x,-146,w,hh,["#150830","#20103f","#5a2a80"],i+700,{win:[10,12,5,6.500],lit:.6});x+=w+2}},g=>{sign(g,318,-232,"HOTEL","rgb(255,92,138)",1);sign(g,612,-206,"JAZZ","rgb(255,210,122)");sign(g,846,-222,"NOODLES","rgb(143,230,255)",1);sign(g,130,-204,"OPEN","rgb(143,230,255)")}]},
 {k:1.050,W:660,y0:-240,at:0,d:[(g,W)=>{box(g,"#0c0520",0,-134,W,30);box(g,"#3b1b6b",0,-135.500,W,2);line(g,"#0c0520",2,g=>{for(let x=0;x<W;x+=22){g.moveTo(x,-134);g.lineTo(x,-146);g.moveTo(x,-146);g.lineTo(x+22,-134)}g.moveTo(0,-146);g.lineTo(W,-146)})},g=>{for(const x of[110,330,550]){line(g,"#0c0520",3.500,g=>{g.moveTo(x,-134);g.lineTo(x,-214);g.quadraticCurveTo(x,-222,x+15,-222)});glow(g,"rgba(255,214,140,.6)",x+17,-219,30);dot(g,"#fff0c9",x+17,-220,4.500,2.600)}}]}],
 mid(g){g.fillStyle=lg(g,0,-152,0,-118,"#5e1f70","#1a0c3c");g.fillRect(-HW-20,-148,HW*2+40,40);for(let i=0;i<40;i++){const X=HW+20-((dist*.13+hash(i+900)*3000)%(HW*2+40)),h=8+hash(i)*16;g.globalAlpha=.5+.25*sin(t*3+i);box(g,LIT[i%4],X+sin(t*2.500+i)*1.500,-146,2.600,h)}g.globalAlpha=1;
  for(let i=0;i<7;i++){const dir=i%2?1:-1,sp=dir>0?46:120,L=HW*2+120,X=dir>0?-HW-60+((t*sp+i*173)%L):HW+60-((t*sp+i*211)%L),y=dir>0?-139:-136;fill(g,["#ff5c8a","#4fd0c4","#ffd27a","#a679dc"][i%4],g=>{rr(g,X-11,y-6,22,6,2.500);rr(g,X-6,y-10,12,5,2.500)});glow(g,"rgba(255,236,170,.8)",X+dir*13,y-3,9);dot(g,"#ff3d4f",X-dir*11,y-3,1.500)}}},
{name:"coast",glow:"255,180,130",
 back(g){sky(g,"#25306f","#7e5aa9","#ff8d86","#ffdc9e");glow(g,"rgba(255,240,190,.75)",108,-216,120);dot(g,"#fff5cf",108,-214,42);for(const[x,y,w,k]of[[-90,-312,110,3],[90,-282,84,4],[230,-330,96,3.500],[-240,-262,90,4.500]]){const X=((x-t*k+420)%840+840)%840-420;cloud(g,"rgba(255,205,180,.8)",X,y,w)}
  g.fillStyle=lg(g,0,-208,0,-118,"#ffb891","#c0658f","#4a4591","#1e2a66");g.fillRect(-HW-20,-208,HW*2+40,100)},
 strips:[
 {k:.013,W:900,y0:-240,at:560,d:[g=>{for(const[x,w,h]of[[90,150,14],[250,90,9],[590,190,20],[700,120,12]])fill(g,"#a5648f",g=>{g.moveTo(x-w/2,-206);g.bezierCurveTo(x-w*.3,-206-h*1.300,x-w*.05,-206-h*.6,x+w*.08,-206-h);g.bezierCurveTo(x+w*.25,-206-h*1.200,x+w*.4,-206,x+w/2,-206)})}]},
 {k:.06,W:1000,y0:-330,at:470,d:[g=>{const p=g=>{g.moveTo(330,-186);g.quadraticCurveTo(372,-192,392,-210);g.quadraticCurveTo(410,-228,450,-229);g.quadraticCurveTo(510,-232,540,-226);g.quadraticCurveTo(590,-222,606,-204);g.quadraticCurveTo(630,-190,690,-184)};fill(g,"#5b3370",p);g.save();g.beginPath();p(g);g.clip();fill(g,"#7d4a86",g=>{g.moveTo(440,-232);g.lineTo(620,-232);g.lineTo(700,-180);g.lineTo(560,-180);g.quadraticCurveTo(520,-205,500,-222)});line(g,"#ffb891",3,g=>{g.moveTo(440,-228.500);g.quadraticCurveTo(510,-232,540,-226);g.quadraticCurveTo(590,-222,606,-204)});g.restore();lighthouse(g,486,-228,1);line(g,"#ffe3d0",2,g=>{g.moveTo(322,-184);g.quadraticCurveTo(500,-179,700,-183)})}]},
 {k:.85,W:800,y0:-250,at:380,d:[g=>{line(g,"#2b1846",2.500,g=>{for(let x=20;x<800;x+=26){g.moveTo(x,-120);g.lineTo(x+hash(x)*3,-146)}});line(g,"#2b1846",1.600,g=>{g.moveTo(0,-141);for(let x=20;x<800;x+=26)g.lineTo(x,-141+hash(x+1)*3);g.lineTo(800,-141)})},(g,W)=>land(g,W,"#2b1846",x=>-131+wave(W,[2,7,0],[5,3,1])(x)),g=>{[["#e2383f","#a02047"],["#ffd27a","#e0a04e"],["#4fd0c4","#24857f"],["#ff8fb0","#c4567f"]].forEach((c,i)=>{const x=250+i*31,y=-129;box(g,"#fff3ea",x,y-30,26,30);for(let k=0;k<3;k++)box(g,c[0],x+2+k*9,y-30,5,30);box(g,c[1],x+8,y-20,10,20);poly(g,c[1],x-3,y-29,x+13,y-44,x+29,y-29)});for(let i=0;i<26;i++){const x=440+hash(i+2)*330;line(g,"#3e2560",1.600,g=>{g.moveTo(x,-124);g.quadraticCurveTo(x+3,-140,x+8+hash(i)*8,-146-hash(i+9)*12)})}}]}],
 mid(g){for(let i=0;i<9;i++){const y=-203+i*i*.95+i*2,w=54*(1-i*.05)*(1+.3*sin(t*1.700+i*1.700));g.globalAlpha=.75;box(g,"#fff1c0",108-w/2+sin(t*1.300+i*2)*5,y,w,1.300+i*.17)}g.globalAlpha=.35;for(let i=0;i<46;i++){const q=hash(i+20),y=-200+q*q*76,k=.05+q*.5,X=HW+30-((dist*k+hash(i+3)*3000)%(HW*2+80));box(g,"#ffe3d0",X,y+sin(t*1.500+i)*1.200,8+q*26,1+q)}g.globalAlpha=1;
  for(const[x,y,s,k,c]of[[60,-190,.75,.05,"#fff3ea"],[330,-180,1.050,.085,"#ffd2c0"],[-160,-168,1.450,.13,"#fff3ea"]]){const X=((x-dist*k+500)%1000+1000)%1000-500;g.save();g.translate(X,y+sin(t*1.200+x)*1.300);g.scale(s,s);g.rotate(sin(t*.9+x)*.04);poly(g,c,1,-31,1,-4,17,-4);poly(g,"#d98aa0",-1,-27,-1,-4,-12,-4);line(g,"#4b2c5c",1.300,g=>{g.moveTo(0,-32);g.lineTo(0,-2)});poly(g,"#4b2c5c",-15,-3,19,-3,13,4,-10,4);g.restore()}},
 front(g){const s=PLACE.strips[1],X=slide(s,486);const a=t*.7,q=cos(a),L=150*q;for(const o of[-s.W,0,s.W])if(abs(X+o)<HW+200&&abs(q)>.05){g.save();g.globalAlpha=.34*abs(q);g.fillStyle=lg(g,X+o,0,X+o+L*1.300,0,"rgba(255,240,180,1)","rgba(255,240,180,0)");g.beginPath();g.moveTo(X+o,-303);g.lineTo(X+o+L*1.300,-326);g.lineTo(X+o+L*1.300,-276);g.closePath();g.fill();g.restore();glow(g,"rgba(255,240,180,.8)",X+o,-301,14)}
  for(let i=0;i<5;i++){const x=HW+30-((t*(13+i*3)+i*140)%(HW*2+70)),y=-300-i*13+sin(t+i)*7,f=sin(t*6+i*2)*5;line(g,"#3e2560",1.900,g=>{g.moveTo(x-8,y-f);g.quadraticCurveTo(x-3,y-4,x,y);g.quadraticCurveTo(x+3,y-4,x+8,y-f)})}}},
{name:"desert",glow:"255,185,120",
 back(g){sky(g,"#2b2f7a","#9a5daa","#ff9a82","#ffe6b4");starry(g,.35,330);glow(g,"rgba(255,244,200,.7)",60,-214,110);dot(g,"#fffbe0",60,-212,30)},
 strips:[
 {k:.012,W:1000,y0:-270,at:320,d:[g=>{for(const[x,w,h]of[[110,120,34],[330,170,46],[540,90,28],[800,190,40],[930,80,24]]){poly(g,"#c4738f",x-w/2,-186,x-w*.38,-186-h,x+w*.34,-186-h-2,x+w/2,-186);poly(g,"#e59a96",x+w*.12,-186-h-1,x+w*.34,-186-h-2,x+w/2,-186,x+w*.26,-186);poly(g,"#a95a86",x-w/2,-186,x-w*.38,-186-h,x-w*.2,-186-h,x-w*.27,-186)}},(g,W)=>haze(g,W,-225,-182,"rgba(255,220,170,.7)")]},
 {k:.045,W:900,y0:-240,at:0,d:[(g,W)=>{const f=x=>-190+wave(W,[2,8,0],[3,6,2])(x);land(g,W,"#d5806f",f);land(g,W,"#b8627a",x=>f(x)+3+7*abs(sin(T*2.500*x/W)))}]},
 {k:.1,W:1000,y0:-330,at:440,d:[(g,W)=>land(g,W,"#a04e70",x=>-168+wave(W,[2,6,1],[5,3,0])(x)),g=>{const c=["#743058","#98476c"],y=-164;box(g,c[1],352,y-34,176,36);box(g,c[0],352,y-34,46,36);for(let x=352;x<528;x+=11)box(g,c[1],x,y-39,6,5);for(const[x,w,h]of[[356,22,64],[502,22,64]]){box(g,c[1],x,y-h,w,h);box(g,c[0],x,y-h,w*.36,h);box(g,"#ffd9a0",x+w-1.600,y-h,1.600,h);dome(g,x+w/2,y-h,w*.5,["#c98a3f","#f0b858"])}
   box(g,"#a95375",400,y-66,80,66);box(g,c[0],400,y-66,24,66);dome(g,440,y-66,27,["#c98a3f","#ffcf70"]);dome(g,410,y-66,10,["#c98a3f","#f0b858"]);dome(g,470,y-66,10,["#c98a3f","#f0b858"]);
   for(const[x,w,h]of[[432,16,30],[408,8,18],[464,8,18],[372,8,16],[388,8,16],[486,6,14]])fill(g,"#ffe0a0",g=>{const Y=y-(w==16?0:w==8&&x>400?26:8);g.moveTo(x,Y);g.lineTo(x,Y-h*.6);g.quadraticCurveTo(x,Y-h*.9,x+w/2,Y-h);g.quadraticCurveTo(x+w,Y-h*.9,x+w,Y-h*.6);g.lineTo(x+w,Y)});
   for(const[x,h]of[[330,46],[342,34],[544,50],[560,36],[820,44],[836,30],[90,40]])palm(g,x,y+3,h,"#5a2450")}]},
 {k:.33,W:900,y0:-230,at:430,d:[(g,W)=>{const f=x=>-150+wave(W,[2,9,0],[3,4,1])(x);land(g,W,"#8a3d62",f);land(g,W,"#6b2b56",x=>f(x)+4+9*abs(sin(T*1.500*x/W+.4)));[370,408,446,484].forEach((x,i)=>{camel(g,x,f(x)+2,.92,"#3f1742");if(i<3)line(g,"#3f1742",.9,g=>{g.moveTo(x+24,f(x)-20);g.quadraticCurveTo(x+30,f(x)-10,x+26,f(x+38)-11)})});
   for(const[x,c]of[[640,["#e2383f","#a02047"]],[690,["#4fd0c4","#24857f"]]]){const y=f(x)+3;poly(g,c[1],x-24,y,x-3,y-31,x,y);poly(g,c[0],x-3,y-31,x+26,y,x,y);poly(g,"#ffe0a0",x+5,y,x+1,y-16,x+13,y);line(g,"#3f1742",1.200,g=>{g.moveTo(x-3,y-31);g.lineTo(x-3,y-38)});poly(g,"#ffd27a",x-3,y-38,x+6,y-35,x-3,y-32)}}]},
 {k:.9,W:820,y0:-290,at:420,d:[(g,W)=>land(g,W,"#3c153f",x=>-129+wave(W,[2,8,0],[3,3,2])(x)),g=>{palm(g,110,-122,128,"#3c153f");palm(g,150,-120,92,"#3c153f");palm(g,690,-120,112,"#3c153f")}]}],
 mid(g){[[40,-318,27,.02,["#e2383f","#ffd27a"]],[150,-286,17,.014,["#4fd0c4","#fff3ea"]],[-110,-300,21,.017,["#ff8fb0","#fff3ea"]],[250,-336,23,.018,["#ffb347","#e2383f"]],[-250,-332,18,.013,["#8a5ae0","#ffd27a"]],[205,-250,11,.01,["#e2383f","#fff3ea"]]].forEach(([x,y,r,k,c],i)=>{const X=((x-(dist-came)*k-t*1.200+440)%880+880)%880-440;balloon(g,X,y+sin(t*.5+i*1.700)*6,r,c)})}}
];

/* --- two places you can only see from a window you bought --- */
const ground=(g,c,k,y,f,st=12)=>fill(g,c,g=>{g.moveTo(-HW-20,60);for(let x=-HW-20;x<=HW+20+st;x+=st)g.lineTo(x,y+f(x+dist*k));g.lineTo(HW+20,60)});
const along=(k,gap,y,f)=>{const n0=floor((-HW-60+dist*k)/gap);for(let n=n0;n*gap-dist*k<HW+60;n++)f(n*gap-dist*k+hash(n+3)*gap*.6,n,hash(n+900))};
PLACES.push({name:"sea",shop:1,glow:"120,240,255",paint(g){
 g.fillStyle=lg(g,0,-430,0,-110,"#1aa6b8","#0f7fa3","#0a4f80","#07294f");g.fillRect(-HW-20,-H-20,HW*2+40,H+80);
 for(let i=0;i<6;i++){const x=((i*170-dist*.03)%(HW*2+200)+HW*2+200)%(HW*2+200)-HW-60,q=sin(t*.6+i*2)*14;g.globalAlpha=.10+.05*sin(t*.8+i);fill(g,"#d9fbff",g=>{g.moveTo(x,-H-20);g.lineTo(x+34,-H-20);g.lineTo(x-40+q,-120);g.lineTo(x-116+q,-120)})}g.globalAlpha=1;
 {const L=HW*2+620,x=HW+300-((dist*.09+t*8+260)%L),y=-312+sin(t*.5)*8,f=sin(t*1.4)*13;fill(g,"#0b4470",g=>{g.moveTo(x-128,y+6);g.bezierCurveTo(x-112,y-40,x+20,y-46,x+92,y-8);g.quadraticCurveTo(x+122,y+2,x+146,y-20+f);g.quadraticCurveTo(x+150,y-2+f,x+136,y+5);g.quadraticCurveTo(x+154,y+14+f*.6,x+148,y+26+f);g.quadraticCurveTo(x+118,y+16,x+92,y+14);g.bezierCurveTo(x+20,y+42,x-100,y+44,x-128,y+6)});fill(g,"#5d9dbd",g=>{g.moveTo(x-125,y+12);g.bezierCurveTo(x-84,y+44,x+10,y+36,x+70,y+18);g.quadraticCurveTo(x-30,y+22,x-125,y+12)});dot(g,"#eafcff",x-96,y-2,3.4);dot(g,"#062a45",x-96.6,y-2,1.9);line(g,"#062a45",1.800,g=>{g.moveTo(x-124,y+9);g.quadraticCurveTo(x-108,y+13,x-94,y+8)});fill(g,"#093a61",g=>{g.moveTo(x-46,y+22);g.quadraticCurveTo(x-30,y+58+f*.5,x-6,y+56+f*.5);g.quadraticCurveTo(x-14,y+34,x-18,y+24)})}
 ground(g,"#0a4a78",.05,-196,x=>sin(x*.013)*16+sin(x*.031)*7);ground(g,"#093a63",.16,-170,x=>sin(x*.017+2)*13+sin(x*.05)*4);
 for(let i=0;i<30;i++){const s=i%3,L=HW*2+260,X=-HW-120+((t*(22+s*9)+dist*-.02+hash(i+20)*70+s*L*.34+L*9)%L),y=[-262,-226,-344][s]+hash(i+44)*36-18+sin(t*2.2+i)*3,w=5.5+s*1.4,c=["#ffc94d","#ff8fa6","#8ff0cb"][s];fill(g,c,g=>{g.ellipse(X,y,w,w*.52,0,0,T);g.moveTo(X-w*.8,y);g.lineTo(X-w*1.7,y-w*.55);g.lineTo(X-w*1.7,y+w*.55)});dot(g,"#07294f",X+w*.5,y-.6,.9)}
 for(let i=0;i<4;i++){const L=HW*2+160,X=HW+70-((dist*(.12+i*.04)+i*147+90)%L),b=sin(t*1.7+i*1.6),y=-300+i*32-b*9,r=13+i*2.500;g.save();g.globalAlpha=.8;for(let k=-2;k<3;k++)line(g,"#ffc7ea",1.700,g=>{g.moveTo(X+k*r*.36,y);g.quadraticCurveTo(X+k*r*.36+sin(t*2+k+i)*6,y+17,X+k*r*.42+sin(t*2.4+k)*5,y+33+(k%2)*7)});fill(g,"#ff9fd6",g=>{g.moveTo(X-r,y+2);g.bezierCurveTo(X-r*(1.050+b*.1),y-r*1.500,X+r*(1.050+b*.1),y-r*1.500,X+r,y+2);g.quadraticCurveTo(X,y+8,X-r,y+2)});g.globalAlpha=.6;dot(g,"#ffe3f4",X-r*.3,y-r*.55,r*.22,r*.14,-.5);g.restore()}
 ground(g,"#062a4a",.62,-140,x=>sin(x*.02+1)*9+sin(x*.047)*3);
 along(.62,46,-140,(x,n,q)=>{const y=-134;if(q<.42)for(let k=-1;k<2;k++)line(g,k?"#0f7a6a":"#15977f",6,g=>{const h=44+q*70-abs(k)*14;g.moveTo(x+k*7,y+8);g.bezierCurveTo(x+k*9+sin(t*1.3+n)*6,y-h*.4,x+k*7-sin(t*1.3+n)*9,y-h*.7,x+k*10+sin(t*1.3+n)*13,y-h)});else if(q<.66){const c=q<.54?"#ff7f95":"#ffb347";for(const[a,h]of[[-.5,26],[0,36],[.5,28],[.9,18],[-.95,17]])line(g,c,6,g=>{g.moveTo(x,y+7);g.quadraticCurveTo(x+a*10,y-h*.4,x+a*h*.7,y-h)})}else if(q<.72){fill(g,"#6b3a2c",g=>rr(g,x-17,y-13,34,20,3));fill(g,"#8f5238",g=>{g.moveTo(x-17,y-12);g.quadraticCurveTo(x,y-31,x+17,y-12)});fill(g,"#ffc94d",g=>g.rect(x-3,y-15,6,9));dot(g,"#ffe08a",x-9,y-13,3);dot(g,"#ffe08a",x+9,y-13,3)}});
 ground(g,"#041c33",1.500,-120,x=>sin(x*.026)*5+sin(x*.06)*2);
 for(let i=0;i<24;i++){const s=16+hash(i)*26,X=HW+20-((dist*.25+hash(i+40)*1500)%(HW*2+40)),y=-118-((t*s+hash(i+80)*600)%300);g.globalAlpha=.55;line(g,"#d9fbff",1.200,g=>g.arc(X+sin(t*2+i)*4,y,1.500+hash(i+7)*3,0,T));g.globalAlpha=1}
}},{name:"space",shop:1,glow:"190,170,255",paint(g){
 g.fillStyle=lg(g,0,-430,0,-110,"#06041a","#150d3d","#34195f","#6a2c7c");g.fillRect(-HW-20,-H-20,HW*2+40,H+80);
 glow(g,"rgba(255,110,190,.20)",-90,-270,150);glow(g,"rgba(90,160,255,.20)",170,-340,150);
 for(let i=0;i<120;i++){const k=i%3?.012:.03,L=HW*2+40,X=HW+20-((dist*k+hash(i+1)*L*3)%L),y=-H+hash(i+77)*(H-130);g.globalAlpha=.35+.6*abs(sin(t*1.4+i*1.7));dot(g,i%7?"#fff":"#ffd9a8",X,y,.7+hash(i+9)*1.500)}g.globalAlpha=1;
 {const x=118,y=-306,r=42,ring=(a,b)=>line(g,"#ffd9a8",7,g=>g.ellipse(x,y,r*1.750,r*.42,-.32,a,b));g.globalAlpha=.9;ring(PI,T);g.globalAlpha=1;g.save();g.beginPath();g.arc(x,y,r,0,T);g.clip();fill(g,lg(g,x-r,y-r,x+r,y+r,"#ffb37a","#ff7f95","#a0408f"),g=>g.rect(x-r,y-r,r*2,r*2));g.rotate(0);for(const[q,h,c]of[[-.55,7,"#ffd29a"],[-.12,10,"#ff9f86"],[.34,8,"#d85a8f"]])fill(g,c+"aa",g=>g.ellipse(x,y+q*r,r*1.100,h,-.32,0,T));g.globalAlpha=.35;dot(g,"#1a0a33",x-r*.75,y+r*.35,r*1.050,r*1.250);g.restore();ring(0,PI);line(g,"#fff1d0",1.800,g=>g.ellipse(x,y,r*1.920,r*.47,-.32,0,PI))}
 {const X=-HW*.55,y=-352;glow(g,"rgba(120,200,255,.35)",X,y,34);dot(g,"#3f8fe0",X,y,15);g.save();g.beginPath();g.arc(X,y,15,0,T);g.clip();dot(g,"#5fc98f",X-5+sin(t*.05)*8,y-4,8,5,.4);dot(g,"#5fc98f",X+8+sin(t*.05)*8,y+6,6,4,-.4);g.globalAlpha=.4;dot(g,"#06041a",X-9,y+5,14,16);g.restore()}
 {const c=t%6.500,q=c/.7;if(q<1){const X=HW-q*HW*1.800,y=-400+q*110;line(g,"#ffffffcc",2.200,g=>{g.moveTo(X,y);g.lineTo(X+46,y-28)});glow(g,"rgba(255,255,255,.8)",X,y,9)}}
 {const L=HW*2+420,X=HW+140-((dist*.05+t*6)%L),y=-240+sin(t*.8)*9;g.save();g.translate(X,y);g.rotate(sin(t*.5)*.35);line(g,"#cfd6ee",2,g=>{g.moveTo(14,6);g.bezierCurveTo(46,26,60,-22,104,-2)});fill(g,"#aeb6d6",g=>rr(g,-13,-6,10,21,4));fill(g,"#f4f6ff",g=>rr(g,-9,-4,19,24,8));for(const[a,b,c_,d]of[[-6,1,-19,-8+sin(t*2)*5],[7,1,19,9]])line(g,"#f4f6ff",7,g=>{g.moveTo(a,b+2);g.lineTo(c_,d)});for(const[a,c_]of[[-4,-9],[5,11]])line(g,"#dfe4f7",7.500,g=>{g.moveTo(a,17);g.lineTo(c_,31)});dot(g,"#f4f6ff",0,-13,12.500);dot(g,"#2a1f5c",1.500,-13,9,8);dot(g,"#ffffffaa",4.500,-16,2.600,1.700,.6);fill(g,"#d3294c",g=>g.rect(-3,4,7,4));g.restore()}
 ground(g,"#4a4478",.07,-184,x=>sin(x*.012)*13+abs(sin(x*.02))*-9);ground(g,"#8680b0",.3,-158,x=>sin(x*.016+1)*9);
 along(.3,74,-150,(x,n,q)=>{if(q>.35){const r=9+q*13;dot(g,"#5f5990",x,-136,r,r*.34);dot(g,"#a8a2d0",x+1,-134.500,r*.86,r*.22)}});
 along(.3,760,-150,x=>{line(g,"#e9ecff",2,g=>{g.moveTo(x,-146);g.lineTo(x,-188)});fill(g,"#ffc94d",g=>{g.moveTo(x,-188);g.lineTo(x+26,-185+sin(t*2)*1.500);g.lineTo(x+25,-171);g.lineTo(x,-172)});g.fillStyle="#35123a";g.font='400 9px "Bowlby One",Impact,sans-serif';g.textAlign="center";g.fillText("NST",x+13,-175)});
 ground(g,"#3a3462",1.300,-124,x=>sin(x*.02)*6+sin(x*.055)*2);along(1.300,120,-120,(x,n,q)=>{if(q>.5)dot(g,"#2b2650",x,-113,16+q*10,5)});
}});

let PLACE=PLACES[0],came=0,bag=[],changeAt=0,wall=0,wallOn=false,nextUp=null;const STAY=42;
/* where a point on a strip is right now, in window units */
const slide=(s,x)=>x-s.at+96+s.k*((calm?26:150)*STAY*.45-(dist-came));
function paintStrip(s){
 const q=min(dpr*u,2),c=document.createElement("canvas");c.width=Math.ceil(s.W*q);c.height=Math.ceil((-100-s.y0)*q);const g=c.getContext("2d");g.setTransform(q,0,0,q,0,-s.y0*q);
 for(const d of s.d)for(const o of[-s.W,s.W,0]){g.save();g.translate(o,0);d(g,s.W);g.restore()}
 s.c=c;s.q=q;
}
function showStrip(g,s){
 if(!s.c||s.q!==min(dpr*u,2))paintStrip(s);const h=-100-s.y0;let x=slide(s,0);x=((x+HW+20)%s.W+s.W)%s.W-HW-20-s.W;for(;x<HW+20;x+=s.W)g.drawImage(s.c,x,s.y0,s.W+.6,h);
}
function world(g){
 const P=PLACE;if(P.paint)return P.paint(g);
 P.back(g);P.strips.forEach((s,i)=>{if(i==P.strips.length-1&&P.mid)P.mid(g);showStrip(g,s)});if(P.front)P.front(g);
}
/* a brick cutting rushes past, and the world behind it has changed */
function brick(g){
 const L=HW*2+300,X=HW+30-wall*(L+HW*2+60),y=-392;if(X>HW+20||X+L<-HW-20)return;
 g.fillStyle=lg(g,0,-392,0,-116,"#2a1538","#3d1f4a","#1d0d29");g.fillRect(X,y,L,280);g.fillStyle="#170a22";for(let i=0;i<12;i++)g.fillRect(X,y+i*24,L,2);
 for(let x=0;x<L;x+=86){g.fillStyle="#4c2859";g.fillRect(X+x,y,16,280);g.fillStyle="#6a3a72";g.fillRect(X+x+13,y,3,280);glow(g,"rgba(255,194,122,.5)",X+x+50,-330,34);dot(g,"#ffe3b0",X+x+50,-332,7,3.500)}
}
function newPlace(){if(!bag.length)bag=shuf(PLACES.map((_,i)=>i).filter(i=>PLACES[i]!==PLACE&&!PLACES[i].shop));return PLACES[bag.pop()]}
function travel(dt){
 if(!changeAt){PLACE=newPlace();came=dist;changeAt=t+STAY}
 if(!nextUp&&t>changeAt-4)nextUp=newPlace();
 if(nextUp?.strips&&!wallOn){const s=nextUp.strips.find(s=>!s.c||s.q!==min(dpr*u,2));if(s)paintStrip(s)}
 if(calm){if(t>changeAt){PLACE=nextUp||newPlace();nextUp=null;came=dist;changeAt=t+STAY}return}
 if(!wallOn&&t>changeAt&&!tunTo&&tun<.05){wallOn=true;wall=0}
 if(wallOn){const L=HW*2+300;wall+=dt*max(760,HW*3.200)/(L+HW*2+60);const X=HW+30-wall*(L+HW*2+60);
  if(nextUp&&X<-HW-5&&X+L>HW+5){if(PLACE.strips)for(const s of PLACE.strips)s.c=null;PLACE=nextUp;nextUp=null;came=dist;changeAt=t+STAY}
  if(wall>=1){wallOn=false;changeAt=t+STAY}}
}
