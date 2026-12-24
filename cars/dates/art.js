/* Blind Date Express: every picture. Joined from /home/claude/tools/dates/parts.
   Dates.cast[key], Dates.guests[key]        characters for actor()
   Dates.scene(g,dt,S), Dates.poster(g,dt)   the whole picture
   Dates.reveals[secret](g,k,S,E)            k 0..1, with optional .back and .front
   Dates.icon(secret,size)                   a small canvas for the field guide */
(()=>{
const ez=k=>k*k*(3-2*k),seg=(k,a,b)=>cl((k-a)/(b-a)),es=(k,a,b)=>ez(seg(k,a,b)),pop=k=>k<=0?0:k>=1?1:1+2.6*(k-1)**3+1.6*(k-1)**2;
const put=(g,x,y,r,s,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1)Array.isArray(s)?g.scale(s[0],s[1]):g.scale(s,s);f(g);g.restore()};
const fade=(g,a,f)=>{if(a<=.004)return;const o=g.globalAlpha;g.globalAlpha=o*min(1,a);f(g);g.globalAlpha=o};
const clip=(g,p,f)=>{g.save();g.beginPath();p(g);g.clip();f(g);g.restore()};
/* a limb that gets thinner: two circles and what lies between them */
const limb=(g,c,x0,y0,a,x1,y1,b)=>fill(g,c,g=>{const q=Math.atan2(y1-y0,x1-x0);g.arc(x0,y0,a,q+PI/2,q-PI/2);g.arc(x1,y1,b,q-PI/2,q+PI/2);g.closePath()});
/* small pictures painted once at double size */
const SP={},sprite=(k,w,h,f)=>SP[k]||(()=>{const c=document.createElement("canvas");c.width=w*2;c.height=h*2;const g=c.getContext("2d");g.scale(2,2);g.translate(w/2,h/2);f(g);return SP[k]=c})();
const halo=(g,rgb,x,y,r,a=1)=>{if(a<=.01||r<=0)return;const c=sprite("h"+rgb,64,64,g=>{const q=g.createRadialGradient(0,0,0,0,0,32);q.addColorStop(0,`rgba(${rgb},1)`);q.addColorStop(.35,`rgba(${rgb},.45)`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(-32,-32,64,64)});fade(g,a,g=>g.drawImage(c,x-r,y-r,r*2,r*2))};
const twinkle=(g,c,x,y,r)=>fill(g,c,g=>{g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r)});
const INK="#2a0f2e";
const wide=e=>max(e.ol,e.or)>1.18;

/* ---------- the six disguises ----------
   hb hair behind the head, hf hair in front, gl glasses and jewellery, face freckles and paint. Kept apart because a reveal takes them off one at a time.
   arm: sleeve colour, dark, light, cuff, thickness */
const mk=o=>({back(g,e,t){this.hb(g,e,t)},front(g,e,t){this.face(g,e,t);this.hf(g,e,t);this.gl(g,e,t)},hb(){},hf(){},gl(){},face(){},...o});
const eyesWith=f=>function(g,e){const q=f(e);eye(g,this,q,-1);eye(g,this,q,1)};
const cast={
poet:mk({key:"poet",n:"Ambrose Thorne",hc:"#241645",hd:"#3c2a6e",skin:"#efc9cf",sh:"#b98aa6",li:"#fff0ee",tw:44,jw:33,hh:146,brow:"#2b1b4d",bw:7.500,my:45,nose:"long",pitch:118,s:82,arm:["#403b78","#2b2757","#7a73bd","#1c1738",19],
 eyes:eyesWith(e=>wide(e)||e.hrt>.3?e:{...e,lid:max(e.lid,.3)}),
 wear(g,e,t){coat(g,"#403b78","#2b2757","#7a73bd",82);
  fill(g,"#1c1738",g=>{g.moveTo(-30,-112);g.lineTo(30,-112);g.lineTo(20,44);g.lineTo(-20,44)});fill(g,"#312a59",g=>{g.moveTo(8,-104);g.lineTo(28,-112);g.lineTo(19,44);g.lineTo(6,44)});
  fill(g,"#2b2757",g=>{g.moveTo(-28,-110);g.lineTo(-66,-88);g.lineTo(-52,-54);g.lineTo(-64,-46);g.lineTo(-20,44);g.lineTo(-18,-60)});fill(g,"#564f97",g=>{g.moveTo(28,-110);g.lineTo(66,-88);g.lineTo(52,-54);g.lineTo(64,-46);g.lineTo(20,44);g.lineTo(18,-60)});
  const q=sin(t*1.600)*2;fill(g,"#a93a35",g=>{g.moveTo(-40,-102);g.quadraticCurveTo(-46,-122,-20,-124);g.lineTo(20,-124);g.quadraticCurveTo(46,-122,40,-100);g.quadraticCurveTo(0,-62,-40,-102)});
  fill(g,"#e0603f",g=>{g.moveTo(-34,-108);g.quadraticCurveTo(0,-82,40,-112);g.quadraticCurveTo(44,-94,20,-82);g.quadraticCurveTo(-14,-72,-38,-96)});
  fill(g,"#e0603f",g=>{g.moveTo(12,-90);g.lineTo(36,-90);g.quadraticCurveTo(46,-40,40+q,14);g.lineTo(14+q,16);g.quadraticCurveTo(20,-40,12,-90)});fill(g,"#a93a35",g=>{g.moveTo(12,-90);g.lineTo(20,-90);g.quadraticCurveTo(28,-40,22+q,15);g.lineTo(14+q,16);g.quadraticCurveTo(20,-40,12,-90)});
  line(g,"#ffb08a",3,g=>{for(const y of[-52,-40]){g.moveTo(18,y);g.lineTo(39,y)}});line(g,"#e0603f",3,g=>{for(let i=0;i<5;i++){g.moveTo(17+i*5.500+q,16);g.lineTo(17+i*5.500+q*1.500,24)}})},
 hb(g,e,t){const q=sin(t*1.300)*2;fill(g,"#1d1238",g=>{g.moveTo(-34,-82);g.bezierCurveTo(-72,-70,-60,-10,-68,34);g.quadraticCurveTo(-72+q,66,-54+q,78);g.quadraticCurveTo(-40,62,-24,70);g.lineTo(30,70);g.quadraticCurveTo(44,60,56+q,76);g.quadraticCurveTo(72+q,58,64,26);g.bezierCurveTo(58,-10,72,-68,34,-84)});
  fill(g,"#33225f",g=>{g.moveTo(40,-50);g.bezierCurveTo(68,-40,54,0,62,30);g.quadraticCurveTo(68+q,56,56+q,72);g.quadraticCurveTo(46,52,46,0)})},
 hf(g,e,t){const q=sin(t*1.300+1)*1.500;fill(g,"#241645",g=>{g.moveTo(-47,14);g.bezierCurveTo(-60,-40,-52,-100,2,-104);g.bezierCurveTo(48,-106,62,-56,48,16);g.bezierCurveTo(48,-20,44,-40,28,-62);g.bezierCurveTo(22,-50,0,-42,-22,-50);g.bezierCurveTo(-36,-44,-46,-20,-47,14)});
  fill(g,"#3c2a6e",g=>{g.moveTo(-6,-102);g.bezierCurveTo(40,-108,60,-66,49,-8);g.bezierCurveTo(46,-40,38,-60,26,-70);g.bezierCurveTo(18,-84,10,-94,-6,-102)});
  fill(g,"#241645",g=>{g.moveTo(-4,-96);g.bezierCurveTo(-40,-86,-50,-50,-36,-34+q);g.bezierCurveTo(-38,-52,-26,-66,-2,-72)});
  line(g,"#6d55ad",3.500,g=>{g.moveTo(12,-90);g.quadraticCurveTo(34,-84,42,-54);g.moveTo(-18,-86);g.quadraticCurveTo(-36,-72,-38,-54)})},
 face(g){fill(g,"#4b3f97",g=>{g.moveTo(27,33);g.quadraticCurveTo(35,30,37,36);g.quadraticCurveTo(33,43,28,40)});dot(g,"#4b3f97",40,29,1.800)}}),

banker:mk({key:"banker",n:"Pim Ledger",hc:"#23142c",hd:"#432a4f",skin:"#93543f",sh:"#643237",li:"#cb8a63",tw:48,jw:42,hh:122,brow:"#23121f",bw:6,my:37,nose:"small",lash:1,lip:"#e0486a",pitch:235,s:88,arm:["#1d7a80","#125660","#59bdb6","#fff6ea",19],
 wear(g){coat(g,"#1d7a80","#125660","#59bdb6",88);clip(g,g=>torso(g,88),g=>{for(let x=-84;x<90;x+=14)line(g,"#ffffff2e",1.800,g=>{g.moveTo(x*.72,-110);g.lineTo(x,44)})});lapels(g,"#17666e","#fff6ea");
  fill(g,"#e8573f",g=>{g.moveTo(-8,-104);g.lineTo(8,-104);g.lineTo(5,-92);g.lineTo(11,-30);g.lineTo(0,-12);g.lineTo(-11,-30);g.lineTo(-5,-92)});fill(g,"#ff8a6b",g=>{g.moveTo(1,-92);g.lineTo(5,-92);g.lineTo(11,-30);g.lineTo(0,-12)});box(g,"#ffd27a",-12,-56,24,4);
  fill(g,"#125660",g=>rr(g,42,-46,34,9,2));for(let i=0;i<4;i++){box(g,["#e8573f","#ffd27a","#fff6ea","#e8573f"][i],45+i*7.500,-62,4.500,17);box(g,"#24102b",45+i*7.500,-62,4.500,3)}},
 hb(g){fill(g,"#160c1e",g=>{g.moveTo(-50,-70);g.quadraticCurveTo(-72,-40,-68,34);g.quadraticCurveTo(-66,42,-50,42);g.lineTo(50,42);g.quadraticCurveTo(66,42,68,34);g.quadraticCurveTo(72,-40,50,-70)});fill(g,"#3b2444",g=>{g.moveTo(46,-50);g.quadraticCurveTo(68,-30,66,38);g.lineTo(52,42)})},
 hf(g){fill(g,"#23142c",g=>{g.moveTo(-56,30);g.bezierCurveTo(-70,-50,-46,-92,0,-92);g.bezierCurveTo(46,-92,70,-50,56,30);g.quadraticCurveTo(50,4,48,-46);g.lineTo(-48,-46);g.quadraticCurveTo(-50,4,-56,30)});
  fill(g,"#432a4f",g=>{g.moveTo(10,-91);g.bezierCurveTo(50,-88,68,-46,57,24);g.quadraticCurveTo(51,4,49,-46);g.lineTo(36,-46);g.quadraticCurveTo(34,-76,10,-91)});
  fill(g,"#efe6ee",g=>{g.moveTo(-20,-88);g.quadraticCurveTo(-32,-72,-31,-46);g.lineTo(-20,-46);g.quadraticCurveTo(-20,-74,-8,-91)});line(g,"#160c1e",2,g=>{for(const x of[-9,3,15,27]){g.moveTo(x,-47);g.lineTo(x*.95,-60)}})},
 gl(g){for(const s of[-1,1]){line(g,"#ffd27a",4,g=>rr(g,21*s-19,-31,38,33,6));line(g,"#ffffff88",3,g=>{g.moveTo(21*s-10,-23);g.lineTo(21*s-14,-15)})}line(g,"#ffd27a",4,g=>{g.moveTo(-2,-17);g.lineTo(2,-17)});for(const s of[-1,1]){dot(g,"#fff6ea",s*49,24,4.500);dot(g,"#d8c3cf",s*49-1.300,25,2.500)}}}),

surfer:mk({key:"surfer",n:"Sandy Marlow",eyes:eyesWith(e=>wide(e)?e:{...e,lid:max(e.lid,.18)}),hc:"#e6aa45",hd:"#c98a35",skin:"#ee9a5c",sh:"#c06243",li:"#ffd08f",tw:51,jw:47,hh:132,brow:"#a8602c",bw:9,my:41,nose:"small",pitch:140,s:106,arm:["#18a0a0","#0e7078","#74dcd0","#18a0a0",23],bare:1,
 wear(g,e,t){coat(g,"#18a0a0","#0e7078","#74dcd0",106);clip(g,g=>torso(g,106),g=>{for(const[x,y,r,c]of[[-70,-40,13,"#fff1dc"],[-58,14,11,"#ff9f7a"],[62,-52,13,"#ff9f7a"],[78,2,13,"#fff1dc"],[46,18,9,"#ffd27a"],[-88,-4,9,"#ffd27a"]]){for(let i=0;i<5;i++){const a=i*T/5+r;dot(g,c,x+cos(a)*r*.7,y+sin(a)*r*.7,r*.52)}dot(g,"#c9433f",x,y,r*.28)}});
  fill(g,"#ee9a5c",g=>{g.moveTo(-32,-112);g.lineTo(32,-112);g.lineTo(30,44);g.lineTo(-22,44)});fill(g,"#c06243",g=>{g.moveTo(-32,-112);g.lineTo(-10,-112);g.quadraticCurveTo(-4,-60,-10,44);g.lineTo(-22,44)});line(g,"#c06243",4,g=>{g.moveTo(-3,-58);g.quadraticCurveTo(12,-46,28,-54);g.moveTo(4,-40);g.lineTo(3,30)});
  fill(g,"#0e7078",g=>{g.moveTo(-26,-110);g.lineTo(-64,-92);g.lineTo(-46,-52);g.lineTo(-20,-74)});fill(g,"#3cc0b8",g=>{g.moveTo(26,-110);g.lineTo(64,-92);g.lineTo(46,-52);g.lineTo(26,-74)});
  line(g,"#7a4a2c",2.500,g=>{g.moveTo(-26,-104);g.quadraticCurveTo(0,-66,26,-104)});for(let i=-3;i<4;i++)dot(g,i%2?"#fff6ea":"#ffd9c0",i*7.500,-84-(i*i)*1.700+2,3.600);fill(g,"#fff6ea",g=>{g.moveTo(-6,-78);g.lineTo(6,-78);g.quadraticCurveTo(5,-64,-2,-58);g.quadraticCurveTo(-3,-68,-6,-78)})},
 hb(g,e,t){const q=sin(t*1.700)*2;for(const[x,y,r]of[[-50,-30,24],[-56,2,20],[-52,28,16],[52,-28,24],[58,4,20],[54,30,15]])dot(g,x<0?"#c98a35":"#eebb58",x+q*(y+40)/60,y,r)},
 hf(g,e,t){fill(g,"#e6aa45",g=>{g.moveTo(-54,4);g.bezierCurveTo(-74,-60,-44,-112,4,-106);g.bezierCurveTo(56,-108,72,-52,54,4);g.quadraticCurveTo(52,-30,40,-44);g.quadraticCurveTo(26,-40,18,-56);g.quadraticCurveTo(4,-42,-10,-54);g.quadraticCurveTo(-22,-40,-34,-48);g.quadraticCurveTo(-50,-30,-54,4)});
  for(const[x,y,r,c]of[[-46,-58,19,"#c98a35"],[-26,-84,22,"#e6aa45"],[8,-94,23,"#ffd777"],[38,-76,20,"#ffd777"],[54,-46,16,"#ffe59a"]])dot(g,c,x,y,r);
  line(g,"#fff0b8",4,g=>{g.arc(10,-90,13,-2.400,-.6);g.moveTo(48,-72);g.arc(39,-73,10,0,-1.200,true);g.moveTo(-32,-90);g.arc(-24,-84,11,-2.600,-1.200)});line(g,"#c98a35",3.500,g=>{g.moveTo(-10,-55);g.quadraticCurveTo(-2,-66,-4,-78);g.moveTo(18,-57);g.quadraticCurveTo(28,-66,26,-80)})},
 face(g){fill(g,"#fff6ea",g=>{g.moveTo(-13,-3);g.quadraticCurveTo(0,-9,13,-3);g.lineTo(12,6);g.quadraticCurveTo(0,1,-12,6)});for(const[x,y]of[[-34,8],[-27,13],[-37,16],[34,8],[28,14],[38,15]])dot(g,"#b5583c",x,y,1.700);line(g,"#c06243",3,g=>{g.moveTo(-5,64);g.lineTo(5,64)})}}),

librarian:mk({key:"librarian",n:"Dot Hush",hc:"#d9602b",hd:"#a63d1b",skin:"#ffc2a4",sh:"#df8478",li:"#ffe9d2",tw:57,jw:48,hh:118,brow:"#a5401f",bw:7,my:34,nose:"small",lash:1,lip:"#c93a55",pitch:300,s:104,arm:["#efb13d","#c07f24","#ffdf8c","#fff1dc",22],
 wear(g){coat(g,"#efb13d","#c07f24","#ffdf8c",104);fill(g,"#fff1dc",g=>{g.moveTo(-30,-106);g.lineTo(30,-106);g.lineTo(26,44);g.lineTo(-26,44)});fill(g,"#f0d2c0",g=>{g.moveTo(-30,-106);g.lineTo(-10,-106);g.lineTo(-10,44);g.lineTo(-26,44)});
  for(const y of[-48,-24,0])dot(g,"#c93a55",2,y,3.600);for(const s of[-1,1])fill(g,s<0?"#f3d8c6":"#fffaf0",g=>{g.moveTo(0,-88);g.quadraticCurveTo(4*s,-114,30*s,-112);g.quadraticCurveTo(48*s,-100,40*s,-82);g.quadraticCurveTo(16*s,-66,0,-88)});
  line(g,"#c07f24",4,g=>{g.moveTo(-29,-84);g.lineTo(-27,44)});line(g,"#ffdf8c",4,g=>{g.moveTo(30,-82);g.lineTo(27,44)});clip(g,g=>torso(g,104),g=>line(g,"#d99a30",3,g=>{for(const x of[-84,-66,-48,48,66,84]){g.moveTo(x*.86,-70);g.lineTo(x,44)}}));dot(g,"#1d7a80",0,-86,8);dot(g,"#59bdb6",2,-88,4)},
 hb(g){put(g,0,-80,0,.84,g=>{dot(g,"#a63d1b",0,0,40,34);dot(g,"#d9602b",6,-3,34,29);line(g,"#a63d1b",4.500,g=>{g.arc(6,-3,19,.6,4.700);g.moveTo(4,-3);g.arc(6,-3,8,3,7)});for(const[x,r,c]of[[-34,-1.050,"#1d7a80"],[30,.95,"#ffd27a"]])put(g,x,-10,r,1,g=>{box(g,c,-3.500,-32,7,44);poly(g,"#ffe3c0",-3.500,-32,3.500,-32,0,-43);poly(g,"#24102b",-1.300,-39,1.300,-39,0,-43);box(g,"#ffffff66",.5,-32,3,44)})});
  for(const s of[-1,1])dot(g,s<0?"#a63d1b":"#d9602b",52*s,6,16,26)},
 hf(g,e,t){fill(g,"#d9602b",g=>{g.moveTo(-59,8);g.bezierCurveTo(-72,-56,-40,-84,0,-82);g.bezierCurveTo(42,-84,72,-54,59,8);g.quadraticCurveTo(54,-32,24,-50);g.quadraticCurveTo(4,-58,-10,-46);g.quadraticCurveTo(-46,-40,-59,8)});fill(g,"#f58a4a",g=>{g.moveTo(6,-81);g.bezierCurveTo(44,-82,72,-50,60,4);g.quadraticCurveTo(56,-34,28,-54);g.quadraticCurveTo(20,-72,6,-81)});
  line(g,"#a63d1b",3.500,g=>{g.moveTo(-10,-48);g.quadraticCurveTo(-34,-58,-50,-30);g.moveTo(-2,-56);g.quadraticCurveTo(-20,-74,-42,-62)});line(g,"#f58a4a",3.500,g=>{const q=sin(t*2)*2;g.moveTo(58,2);g.quadraticCurveTo(66+q,16,58+q,28)})},
 face(g){for(const[x,y]of[[-38,6],[-31,11],[-42,14],[-34,19],[38,6],[31,11],[42,14],[34,19],[-3,-2],[5,0]])dot(g,"#d9705c",x,y,1.900)},
 gl(g,e){const c="#0e5c66";for(const s of[-1,1]){line(g,c,5,g=>{g.moveTo(3*s,-18);g.quadraticCurveTo(10*s,-32,46*s,-34);g.quadraticCurveTo(44*s,-2,24*s,3);g.quadraticCurveTo(5*s,3,3*s,-18)});line(g,"#ffffff88",3,g=>{g.moveTo(21*s-12,-18);g.lineTo(21*s-9,-23)});dot(g,"#ffd27a",42*s,-30,2.400);
   line(g,"#ffd27a",2.200,g=>{g.moveTo(52*s,-26);g.bezierCurveTo(72*s,10,66*s,50,44*s,78)})}line(g,c,5,g=>{g.moveTo(-4,-19);g.lineTo(4,-19)})}}),

aristocrat:mk({key:"aristocrat",n:"The Viscount of Mould",hc:"#d9d5e4",hd:"#b3afc4",skin:"#f3d2ae",sh:"#c69480",li:"#fff2d6",tw:43,jw:38,hh:160,brow:"#7e7b95",bw:8,my:50,nose:"long",pitch:150,s:86,arm:["#8a2f5e","#5e1d47","#cf6a90","#fff1dc",19],
 eyes:eyesWith(e=>wide(e)?e:{...e,lid:max(e.lid,.2)}),
 wear(g,e,t){coat(g,"#8a2f5e","#5e1d47","#cf6a90",86);
  clip(g,g=>torso(g,86),g=>{fill(g,"#1d7a80",g=>{g.moveTo(-86,-86);g.lineTo(-58,-100);g.lineTo(66,44);g.lineTo(20,44)});line(g,"#ffd27a",3,g=>{g.moveTo(-86,-86);g.lineTo(20,44);g.moveTo(-58,-100);g.lineTo(66,44)})});
  for(const y of[-46,-22,2])line(g,"#ffd27a",3.500,g=>{g.moveTo(-26,y);g.lineTo(26,y);g.moveTo(-26,y);g.arc(-30,y,4,0,T);g.moveTo(34,y);g.arc(30,y,4,0,T)});
  for(const s of[-1,1]){fill(g,s<0?"#c98b34":"#ffd27a",g=>g.ellipse(66*s,-80,25,11,s*.42,0,T));line(g,s<0?"#c98b34":"#ffd27a",3.500,g=>{for(let i=0;i<5;i++){const x=(50+i*9.500)*s,y=-76+i*4.500;g.moveTo(x,y);g.lineTo(x+2*s,y+13)}})}
  fill(g,"#e9cfc0",g=>{g.moveTo(-26,-114);g.lineTo(26,-114);g.quadraticCurveTo(34,-86,16,-70);g.quadraticCurveTo(22,-44,0,-40);g.quadraticCurveTo(-22,-46,-16,-70);g.quadraticCurveTo(-34,-86,-26,-114)});fill(g,"#fffaf0",g=>{g.moveTo(-6,-114);g.lineTo(26,-114);g.quadraticCurveTo(34,-86,16,-70);g.quadraticCurveTo(22,-44,0,-40);g.quadraticCurveTo(4,-70,-6,-114)});line(g,"#d9b6a8",2.500,g=>{g.moveTo(-14,-100);g.quadraticCurveTo(0,-88,18,-100);g.moveTo(-10,-60);g.quadraticCurveTo(2,-54,12,-62)});dot(g,"#ffd27a",0,-78,8.500);dot(g,"#e0486a",0,-78,5.500);dot(g,"#ffc0c8",1.800,-80,1.800);
  dot(g,"#ffd27a",50,-34,8);line(g,"#e0486a",7,g=>{g.moveTo(50,-52);g.lineTo(50,-42)});for(const[x,y,p]of[[-70,-60,0],[74,-40,2]]){const f=(t*.25+p*.23)%1;fade(g,.55*sin(f*PI),g=>{dot(g,"#fff1dc",x+sin(t+p)*6,y-f*26,2.200);dot(g,"#fff1dc",x+9,y-8-f*20,1.600)})}},
 hb(g){for(const s of[-1,1]){dot(g,s<0?"#b3afc4":"#e9e6f0",44*s,-8,15,28);dot(g,s<0?"#b3afc4":"#e9e6f0",46*s,18,11,17)}},
 hf(g){fill(g,"#d9d5e4",g=>{g.moveTo(-46,4);g.bezierCurveTo(-62,-50,-58,-120,-10,-122);g.bezierCurveTo(46,-130,64,-80,46,4);g.quadraticCurveTo(46,-40,32,-62);g.bezierCurveTo(14,-54,-10,-52,-28,-66);g.quadraticCurveTo(-44,-40,-46,4)});fill(g,"#fbf9ff",g=>{g.moveTo(-12,-121);g.bezierCurveTo(46,-130,64,-80,47,0);g.quadraticCurveTo(46,-42,33,-64);g.bezierCurveTo(30,-96,10,-112,-12,-121)});
  line(g,"#b3afc4",3.500,g=>{g.moveTo(-34,-68);g.bezierCurveTo(-40,-96,-12,-110,14,-104);g.moveTo(-18,-60);g.bezierCurveTo(-22,-84,2,-92,22,-84);g.moveTo(2,-57);g.quadraticCurveTo(4,-72,22,-68)})},
 face(g,e){for(const s of[-1,1]){fill(g,s<0?"#b3afc4":"#f4f1fa",g=>{const m=e.o*4-e.c*4;g.moveTo(0,28);g.bezierCurveTo(12*s,22,22*s,28,34*s,30+m*.4);g.quadraticCurveTo(44*s,28+m,46*s,17+m);g.quadraticCurveTo(50*s,34+m,34*s,39+m*.5);g.bezierCurveTo(20*s,43,8*s,38,0,35)})}line(g,"#d2a48c",2.500,g=>{g.moveTo(35,-4);g.lineTo(41,-8);g.moveTo(36,1);g.lineTo(43,0)})},
 gl(g){line(g,"#ffd27a",4,g=>g.arc(21,-14,20,0,T));line(g,"#ffffff99",3,g=>g.arc(21,-14,14,-2.300,-1.500));line(g,"#ffd27a",2.200,g=>{g.moveTo(39,-5);g.bezierCurveTo(58,30,50,70,40,108)})}}),

influencer:mk({key:"influencer",n:"Bibi Bloom",hc:"#e23a78",hd:"#c22a68",skin:"#cf8560",sh:"#99504d",li:"#f5b68a",tw:47,jw:32,hh:126,brow:"#7c2748",bw:6,my:36,nose:"small",lash:1,lip:"#ff5b7f",pitch:345,s:90,arm:["#8fdcc6","#58ab9f","#d7fbea","#fff6ea",24],
 wear(g){const p=[[-100,96],[-72,99],[-42,103],[-10,104],[22,104]];fill(g,"#58ab9f",g=>torso(g,88));
  for(let i=p.length;i-->0;){const[y,W]=p[i],w=[56,78,88,92,94][i];fill(g,"#58ab9f",g=>rr(g,-w,y-4,w*2,38,18));clip(g,g=>rr(g,-w,y-4,w*2,38,18),g=>{fill(g,"#8fdcc6",g=>g.rect(-w*.45,y-6,w*2,42));line(g,"#d7fbea",6,g=>{g.moveTo(w*.1,y+2);g.quadraticCurveTo(w*.8,y,w-4,y+18)})})}
  fill(g,"#fff6ea",g=>{g.moveTo(-24,-110);g.lineTo(24,-110);g.lineTo(18,44);g.lineTo(-18,44)});fill(g,"#eacfc6",g=>{g.moveTo(-24,-110);g.lineTo(-8,-110);g.lineTo(-6,44);g.lineTo(-18,44)});line(g,"#ffd27a",3,g=>{g.moveTo(-18,-104);g.quadraticCurveTo(0,-72,18,-104)});heart(g,"#ff5b7f",0,-82,7);
  fill(g,"#6cc4b4",g=>{g.moveTo(-24,-112);g.quadraticCurveTo(-52,-112,-50,-86);g.lineTo(-22,-78)});fill(g,"#b9f2dc",g=>{g.moveTo(24,-112);g.quadraticCurveTo(52,-112,50,-86);g.lineTo(22,-78)});line(g,"#ffd27a",3,g=>{g.moveTo(20,-76);g.lineTo(18,44)})},
 hb(g,e,t){const q=sin(t*1.900)*3-e.tilt*30;for(const s of[-1,1]){fill(g,s<0?"#c22a68":"#f0457f",g=>{g.moveTo(34*s,-72);g.bezierCurveTo(88*s,-92,104*s,-30,86*s+q,28);g.quadraticCurveTo(80*s+q,58,66*s+q,64);g.quadraticCurveTo(70*s,20,58*s,-14);g.quadraticCurveTo(52*s,-40,34*s,-72)});line(g,s<0?"#8f1b51":"#ff8fb0",4,g=>{g.moveTo(58*s,-66);g.bezierCurveTo(88*s,-50,86*s,0,76*s+q,42)})}},
 hf(g){for(const s of[-1,1]){dot(g,"#ffd27a",45*s,-66,10,8,s*.6)}fill(g,"#e23a78",g=>{g.moveTo(-50,0);g.bezierCurveTo(-60,-60,-40,-88,0,-88);g.bezierCurveTo(40,-88,60,-60,50,0);g.quadraticCurveTo(46,-26,42,-46);g.quadraticCurveTo(0,-58,-42,-46);g.quadraticCurveTo(-46,-26,-50,0)});fill(g,"#ff6f9c",g=>{g.moveTo(8,-88);g.bezierCurveTo(44,-86,60,-58,50,-2);g.quadraticCurveTo(47,-28,43,-46);g.quadraticCurveTo(34,-49,24,-51);g.quadraticCurveTo(24,-74,8,-88)});
  line(g,"#c22a68",3,g=>{g.moveTo(-24,-52);g.quadraticCurveTo(-24,-70,-12,-84);g.moveTo(-6,-55);g.lineTo(-3,-72)});line(g,"#ffb3c8",4,g=>{g.moveTo(20,-80);g.quadraticCurveTo(40,-72,46,-46)})},
 face(g){heart(g,"#ff5b7f",37,3,3.600);dot(g,"#fff",-37,2,2);dot(g,"#fff",-43,-3,1.500);dot(g,"#fff",44,-4,1.500)},
 gl(g,e,t){for(const s of[-1,1])put(g,50*s,14,sin(t*3+s)*.1-e.tilt,1,g=>{line(g,"#c98b34",4.500,g=>g.arc(0,15,13,0,T));line(g,"#ffe39a",2,g=>g.arc(0,15,13,-1.200,1.200))})}})
};

/* ---------- a body that can lose its head: the same drawing as person(), in pieces ----------
   o.head / o.body false leaves a part out, o.hx,hy,hr,hs move the head, o.rear shows the back of it */
const headOf=(g,c,e,t,o={})=>{
 c.back(g,e,t);
 if(c.ears!==false)for(const s of[-1,1]){dot(g,s<0?c.sh:c.skin,s*(c.tw+1),0,10,15);if(!o.rear)dot(g,c.sh,s*(c.tw+2),1,4.500,8)}
 fill(g,c.skin,g=>headPath(g,c));
 if(o.rear){fill(g,c.hd||c.sh,g=>{headPath(g,{...c,hh:c.hh*.94})});clip(g,g=>headPath(g,{...c,hh:c.hh*.94}),g=>{fill(g,c.hc||c.skin,g=>g.rect(-c.tw*.35,-120,120,240));line(g,c.hd||c.sh,3.500,g=>{for(const x of[-14,4,22])g.moveTo(x*.3,-70),g.quadraticCurveTo(x*1.500,-10,x,60)})});c.hf&&c.hf(g,e,t);return}
 clip(g,g=>headPath(g,c),g=>{fill(g,c.sh,g=>{g.moveTo(-90,-110);g.lineTo(-c.tw*.62,-110);g.bezierCurveTo(-c.tw*.3,-40,-c.tw*1.050,20,-c.tw*.15,110);g.lineTo(-90,110)});
  line(g,c.li,9,g=>{g.moveTo(c.tw*.7,-c.hh*.5);g.quadraticCurveTo(c.tw+3,-c.hh*.3,c.tw+1,-8);g.quadraticCurveTo(c.tw,c.hh*.34,c.jw*.35,c.hh*.56)});
  fade(g,.34+e.blush*.4,g=>{for(const s of[-1,1])dot(g,c.bl||"#ff4f6d",30*s,17,12,8)})});
 if(o.eyes)o.eyes(g,c,e);else if(c.eyes)c.eyes(g,e,t);else{eye(g,c,e,-1);eye(g,c,e,1)}
 if(c.bw)for(const s of[-1,1]){const y=-37-(s<0?e.bl:e.bR)*11;line(g,c.brow,c.bw,g=>{g.moveTo(9*s,y+e.ba*8);g.quadraticCurveTo(22*s,y-7,34*s,y-e.ba*5+3)})}
 if(c.nose!="bulb"&&c.nose!="none")nose(g,c);c.front(g,e,t);if(c.nose=="bulb")nose(g,c);
 if(c.mouth)c.mouth(g,e,t);else mouth(g,c,e);if(c.hat)c.hat(g,e,t);if(c.over)c.over(g,e,t);
 if(e.sw>.04)for(const[x,y,p]of[[-44,-34,0],[46,-22,.45],[-36,8,.7]]){const f=(t*.55+p)%1,a=cl(e.sw*1.400-p*.5)*sin(f*PI),Y=y+f*34;fade(g,a,g=>{fill(g,"#7fdcff",g=>{g.moveTo(x,Y-10);g.quadraticCurveTo(x+7,Y+1,x,Y+6);g.quadraticCurveTo(x-7,Y+1,x,Y-10)});dot(g,"#fff",x+1.500,Y,1.800)})}
};
const figure=(g,c,e,t,o={})=>{
 g.save();g.translate(e.x,e.y);
 if(o.body!==false){if(c.arm&&!c.noarm){const s=c.s,A=c.arm;for(const q of[-1,1])limb(g,q<0?A[1]:A[0],q*(s-24),-58,A[4]+2,q*(s+(o.ea??8)),o.ey??16,A[4])}
  if(c.under)c.under(g,e,t);if(c.neck!==false)fill(g,c.sh,g=>{g.moveTo(-19,-92);g.lineTo(-18,-146);g.lineTo(18,-146);g.lineTo(19,-92);g.quadraticCurveTo(0,-78,-19,-92)});g.save();g.translate(0,e.br);c.wear(g,e,t);g.restore()}
 if(o.head!==false){g.translate(e.hx+(o.hx||0),-196+e.hy+e.br*1.400+(o.hy||0));g.rotate(e.tilt+(o.hr||0));if(o.hs)g.scale(o.hs[0],o.hs[1]);headOf(g,c,e,t,o)}
 g.restore();
};

/* ---------- hands ----------
   place: the middle of the shoulders is (0,0), the table top is about y 10 to 34. kinds: flat fist open cup none */
const hand=(g,c,x,y,a,s,k)=>{if(k=="none")return;put(g,x,y,a,1,g=>{const col=c.skin,sh=c.sh;
 if(k=="fist"||k=="cup"){const w=k=="cup"?17:15;line(g,sh,8,g=>{g.moveTo(0,s*7);g.lineTo(11,s*13)});dot(g,s<0?sh:col,9,0,w,13);dot(g,col,10,-1,w-1,11.500);line(g,sh,2.200,g=>{for(const q of[-4.500,1.500,7])g.moveTo(15,q-1),g.lineTo(w+7,q-1)});return}
 const f=k=="open"?[-.62,-.22,.16,.5]:[-.16,-.04,.08,.2],L=k=="open"?17:15;
 line(g,sh,9,g=>{for(const q of f){g.moveTo(12,q*20+1.500);g.lineTo(12+cos(q)*L,q*20+sin(q)*L+1.500)}});
 line(g,col,8,g=>{for(const q of f){g.moveTo(11,q*20);g.lineTo(11+cos(q)*L,q*20+sin(q)*L)}g.moveTo(3,s*6);g.lineTo(k=="open"?9:14,s*(k=="open"?20:15))});dot(g,col,6,0,13,11);
 if(k!="open")line(g,sh,1.800,g=>{for(const q of[-.1,.02,.14]){g.moveTo(15,q*20);g.lineTo(25,q*24)}});
 if(c.key=="influencer"||c.nail)for(const q of f)dot(g,c.nail||"#ff5b7f",12+cos(q)*(L+1),q*20+sin(q)*(L+1),3.200)})};
const ELB=[14,18];
const armOf=(g,c,s,h)=>{const A=c.arm;if(!A||h.k=="gone")return;const d=(x,y)=>Math.hypot(h.x-x,h.y-y);let ex=s*(c.s+8),ey=ELB[0]+4;const far=d(ex,ey);if(far>104){const up=cl((ELB[0]-h.y-40)/70);ex=mix(ex,s*max(abs(h.x)*.6,46)+h.x*.12,cl((far-104)/60)*.85*up);ey=mix(ey,ELB[1]+8,up)}
 const a=Math.atan2(h.y-ey,h.x-ex),wx=h.x-cos(a)*4,wy=h.y-sin(a)*4,dk=s<0;
 if(c.bare){limb(g,dk?c.sh:c.skin,ex,ey,A[4]-3,wx,wy,10);limb(g,dk?A[1]:A[0],ex,ey,A[4],mix(ex,wx,.24),mix(ey,wy,.24),A[4]-1)}
 else{limb(g,dk?A[1]:A[0],ex,ey,A[4],wx,wy,14);line(g,dk?A[0]:A[2],4,g=>{const n=[sin(a),-cos(a)],q=n[1]<0?1:-1;g.moveTo(ex+n[0]*(A[4]-5)*q,ey+n[1]*(A[4]-5)*q);g.lineTo(wx-cos(a)*12+n[0]*9*q,wy-sin(a)*12+n[1]*9*q)});put(g,wx-cos(a)*3,wy-sin(a)*3,a,1,g=>{fill(g,A[3],g=>rr(g,-8,-14.500,12,29,4));fill(g,"#2a0f2e22",g=>g.rect(-8,4,12,10))})}
 if(h.hold)h.hold(g,h,a);hand(g,c,h.x,h.y,a+(h.a||0),s,h.k);h.w=[wx,wy,a]};
/* what the hands do for every mood */
const HANDS={
 rest:t=>[[-44,24,"flat"],[44,24,"flat"]],
 clasp:t=>[[-13,20,"fist"],[13,22,"fist"]],
 talk:t=>[[-46,24,"flat"],[92+sin(t*3.100)*8,-34+sin(t*4.300)*10,"open",-.5+sin(t*3)*.25]],
 chin:t=>[[-50,24,"flat"],[10,-110,"fist"]],
 up:t=>[[-104,-96+sin(t*30)*2,"open",.5],[104,-96+cos(t*30)*2,"open",-.5]],
 cross:t=>[[34,4,"flat"],[-34,8,"flat"]],
 toast:t=>[[-46,24,"flat"],[96,-92+sin(t*9)*5,"glass"]],
 cheeks:t=>[[-38,-128,"cup"],[38,-128,"cup"]],
 neck:t=>[[-46,24,"flat"],[60,-140+sin(t*7)*4,"flat",-.4]],
 plead:t=>[[-9,-36,"fist"],[9,-34,"fist"]],
 hide:t=>[[-27,-158,"flat",.2],[27,-158,"flat",-.2]],
 flirt:t=>[[-46,24,"flat"],[36,-122,"cup"]],
 clutch:t=>[[-104,-60,"open",.4],[8,-58,"open"]],
 drum:t=>[[-52,24+max(0,sin(t*11))*-7,"flat"],[78,-62,"stick"]],
 heart:t=>[[-6,-60,"flat"],[16,-52,"flat"]]};
const HMAP={talk:"talk",wait:"clasp",idle:"clasp",think:"chin",judge:"cross",listen:"flirt",caught:"up",won:"toast",glad:"toast",hurt:"cross",laugh:"rest",love:"cheeks",shock:"up",cry:"hide",angry:"cross",smug:"flirt",tongue:"rest",sleep:"rest",dates_melt:"cheeks",dates_awkward:"neck",dates_hopeful:"plead",dates_mortified:"hide",dates_flirt:"flirt",dates_gasp:"clutch",dates_normal:"drum",dates_heartfull:"heart",dates_pout:"cross",dates_sparkle:"plead"};
const newArms=()=>[-1,1].map(s=>({s,x:s*60,y:40,a:0,vx:0,vy:0,k:"flat"}));
const wantHands=a=>HMAP[a?a.emo?a.emo.k:a.mood:"wait"]||"rest";
const stepArms=(H,want,dt)=>{const L=(HANDS[want]||HANDS.rest)(t);H.forEach((h,i)=>{const[x,y,k,a=0]=L[i];for(let n=0;n<2;n++){h.vx+=((x-h.x)*190-h.vx*19)*dt/2;h.vy+=((y-h.y)*190-h.vy*19)*dt/2;h.x+=h.vx*dt/2;h.y+=h.vy*dt/2}h.a+=(a-h.a)*(1-exp(-dt*14));h.k=k=="glass"||k=="stick"?"fist":k;h.hold=k=="glass"?(g,h)=>wine(g,h.x-2,h.y+26,.8,{level:.6,tilt:sin(t*5)*.1}):k=="stick"?(g,h)=>put(g,h.x+4,h.y-6,-.5+sin(t*3)*.1,1,g=>{line(g,"#b3713a",9,g=>{g.moveTo(-26,0);g.lineTo(40,0)});line(g,"#e8b06a",6,g=>{g.moveTo(-26,-1);g.lineTo(40,-1)})}):null})};

/* ---------- new faces. Each is an emote and a mood ---------- */
const FACES={
 /* chin sinks into the hands, eyes go soft */
 dates_melt:t=>({c:.9,mw:21,o:0,ol:.95,or:.95,lid:.42,pup:1.450,bl:.75,bR:.75,ba:-.6,blush:1,hy:10+sin(t*1.800)*3,tilt:sin(t*1.200)*.14,py:-.15,px:0,y:4}),
 /* too many teeth, eyes looking for the exit */
 dates_awkward:t=>({c:.7,o:.62+.12*sin(t*17),mw:30,grin:1,ol:1.150,or:1.150,pup:.62,px:sin(t*2.300)>0?1:-1,py:.1,bl:1.100,bR:.6,ba:-1,sw:1,blush:.5,hx:sin(t*13)*1.600,hy:-3,tilt:.06}),
 dates_hopeful:t=>({c:.45,mw:14,o:.06,ol:1.250,or:1.250,pup:1.550,bl:1.250,bR:1.250,ba:-1.350,lid:0,py:-.25,px:0,blush:.45,hy:-6+sin(t*7)*1.500,tilt:-.1,y:-4}),
 dates_mortified:t=>({c:-.65,mw:24,sk:.5*sin(t*9),o:.05,ol:t%2.200<.35?.05:.62,or:t%2.200<.5?.05:.62,pup:.6,py:.9,px:sin(t*3)*.4,bl:.9,bR:.9,ba:-1.200,blush:2,hy:14,tilt:-.07,y:14,sw:.6}),
 /* one eyebrow lives its own life */
 dates_flirt:t=>({c:.7,sk:.9,mw:19,ol:1,or:1,lid:.4,px:0,py:0,pup:1.200,bl:-.1,bR:1.150+.75*max(0,sin(t*8))*(t%1.600<.9?1:0),ba:.1,blush:.35,tilt:.15,hx:5,hy:-2}),
 dates_gasp:t=>({c:-.35,o:t<.12?1.350:1.050,mw:15,ol:1.350,or:1.350,pup:.5,lid:0,bl:1.650,bR:1.650,ba:-.2,hy:-15,y:-8,tilt:-.16,blush:.6,hx:-7+(t<.5?sin(t*60)*1.500:0)}),
 /* nothing to see here */
 dates_normal:t=>({c:.55,mw:24,o:0,ol:1.300,or:1.300,pup:.55,px:t%3<1.500?0:.95,py:t%3<1.500?0:-.5,bl:1.150,bR:1.150,ba:0,lid:0,sw:.8,tilt:0,hx:0,hy:-4}),
 dates_heartfull:t=>({c:1,mw:25,o:.35,ol:0,or:0,hap:1,bl:.95,bR:.95,ba:-.8,blush:1.300,hy:-8*max(0,sin(t*7)),y:-4*max(0,sin(t*7)),tilt:sin(t*2)*.09}),
 dates_pout:t=>({c:-1,mw:15,o:0,ol:1,or:1,lid:.42,px:-1,py:-.35,bl:-.5,bR:.8,ba:.9,blush:.8,tilt:.17,hx:7,hy:-6}),
 dates_sparkle:t=>({c:1,mw:27,o:.55,grin:.7,ol:1.350,or:1.350,pup:1.600,lid:0,bl:1.100,bR:1.100,blush:.8,hy:-5+sin(t*9)*3,py:-.1,px:0})
};
for(const k in FACES){EMO[k]=FACES[k];MOODS[k]=(T1,a)=>FACES[k](T1)}
Object.assign(FX,{
 dates_melt(g,c,a,f){for(let i=0;i<4;i++){const q=(a*.4+i*.25)%1;g.globalAlpha=f*sin(q*PI);heart(g,i%2?"#ff8fa3":"#ff5b7f",[-70,66,-52,78][i]+sin(a*3+i)*7,-206-q*70,7+i%2*4)}g.globalAlpha=f},
 dates_awkward(g,c,a,f,say){for(let i=0;i<2;i++){const q=(a*.9+i*.5)%1;g.globalAlpha=f*sin(q*PI);say(i?"HEH":"HA",i?80:-80,-216-q*34,18,i?.2:-.2,"#fff1dc")}g.globalAlpha=f},
 dates_hopeful(g,c,a,f){for(const s of[-1,1]){const q=.75+.35*sin(a*6+s);twinkle(g,"#fff",s*21+6,-219,9*q);twinkle(g,"#fff",s*21-6,-205,5*(1.500-q))}},
 dates_mortified(g,c,a,f){line(g,"#fff1dc",5,g=>{for(const s of[-1,1])for(let i=0;i<3;i++){const q=(a*1.100+i*.33)%1,x=s*(26+i*20);g.moveTo(x,-292-q*16);g.quadraticCurveTo(x+8*sin(a*5+i),-300-q*16,x,-310-q*16)}})},
 dates_flirt(g,c,a,f){const q=(a*.7)%1;g.globalAlpha=f*sin(q*PI);heart(g,"#ff5b7f",58+q*30,-222-q*36,12);g.globalAlpha=f},
 dates_gasp(g,c,a,f){line(g,"#fff1dc",6,g=>{for(let i=0;i<7;i++){const r=PI*(1.120+i*.127),q=104+cl(a*8)*12+sin(a*20+i)*2;g.moveTo(cos(r)*q,-200+sin(r)*q);g.lineTo(cos(r)*(q+20),-200+sin(r)*(q+20))}})},
 dates_normal(g,c,a,f){/* a whistle that fools nobody */for(let i=0;i<2;i++){const q=(a*.5+i*.5)%1;g.globalAlpha=f*sin(q*PI);const x=62+q*34,y=-178-q*42+sin(a*6+i)*4;dot(g,INK,x,y,7,5.500,-.3);line(g,INK,3.500,g=>{g.moveTo(x+6,y-2);g.lineTo(x+6,y-24);g.quadraticCurveTo(x+16,y-20,x+15,y-12)})}g.globalAlpha=f},
 dates_heartfull(g,c,a,f){const b=1+.22*max(0,sin(a*7));heart(g,"#ff8fa3",4,-44,30*b);heart(g,"#ff3d62",4,-44,23*b);dot(g,"#fff",-6,-53,4*b);for(let i=0;i<6;i++){const q=(a*.6+i/6)%1,r=i*T/6+.4;g.globalAlpha=f*sin(q*PI);heart(g,i%2?"#ff8fa3":"#ff3d62",4+cos(r)*(30+q*80),-90+sin(r)*(30+q*90),8)}g.globalAlpha=f},
 dates_pout(g,c,a,f){const q=(a*1.100)%1;for(const s of[-1,1]){g.globalAlpha=f*(1-q)*.9;dot(g,"#fff1dc",s*(64+q*26),-172-q*4,5+q*9)}g.globalAlpha=f},
 dates_sparkle(g,c,a,f){for(let i=0;i<6;i++){const r=PI*(1.050+i*.18),q=96+8*sin(a*6+i*2);twinkle(g,i%2?"#ffd27a":"#fff",cos(r)*q,-200+sin(r)*q,9+4*sin(a*9+i))}}
});

/* ---------- things on the table. (x,y) is where they stand ---------- */
/* o: level 0..1, tilt the angle of the surface, lean the angle of the glass, c wine colour, reach 0..1 pulls the drink out into a finger that points sideways (dir) */
const wine=(g,x,y,s,o={})=>put(g,x,y,o.lean||0,s,g=>{const L=o.level??.55,c=o.c||["#c42a4f","#f2607a"],q=cl(o.tilt||0,-.6,.6);
 dot(g,"#e9c4b4",0,0,17,4.500);dot(g,"#fff6ea",1,-1.500,15,3.200);line(g,"#fff6ea",3.600,g=>{g.moveTo(0,-2);g.lineTo(0,-34)});
 const bowl=g=>{g.moveTo(-15,-82);g.bezierCurveTo(-24,-52,-15,-34,0,-33);g.bezierCurveTo(15,-34,24,-52,15,-82);g.closePath()};
 fill(g,"#ffffff3d",bowl);clip(g,bowl,g=>{const Y=-34-40*L;fill(g,c[0],g=>{g.moveTo(-30,Y-q*30);g.lineTo(30,Y+q*30);g.lineTo(30,-20);g.lineTo(-30,-20)});fill(g,c[1],g=>{g.moveTo(2,Y+q*2);g.lineTo(30,Y+q*30);g.lineTo(30,-20);g.lineTo(9,-20)});line(g,"#ffd0c8",2.500,g=>{g.moveTo(-30,Y-q*30);g.lineTo(30,Y+q*30)})});
 line(g,"#fff6ea",2.600,bowl);line(g,"#ffffffcc",3.500,g=>{g.moveTo(-12,-72);g.quadraticCurveTo(-16,-56,-11,-46)});
 if(o.reach>.02){const d=o.dir||1,k=o.reach;fill(g,c[0],g=>{g.moveTo(-9*d,-70);g.bezierCurveTo(8*d,-84-24*k,(18+22*k)*d,-98-18*k,(20+44*k)*d,-88-8*k);g.bezierCurveTo((20+22*k)*d,-84,(18+6*k)*d,-76,15*d,-60);g.lineTo(-6*d,-56)});line(g,"#ffffffd0",3,g=>{g.moveTo(4*d,-78-10*k);g.quadraticCurveTo((14+12*k)*d,-94-12*k,(18+36*k)*d,-89-8*k)});dot(g,c[0],(30+52*k)*d,-84-6*k,3.600*k+1)}});
const candle=(g,x,y,s,f=1,lean=0)=>put(g,x,y,0,s,g=>{dot(g,"#e9c4b4",0,0,22,6);dot(g,"#c98b34",0,-2,19,5);dot(g,"#ffd27a",2,-3.500,15,3.500);fill(g,"#c98b34",g=>rr(g,-4,-20,8,18,3));dot(g,"#ffd27a",0,-21,12,4.500);fill(g,"#eacdb8",g=>rr(g,-8,-72,16,51,4));fill(g,"#fff6ea",g=>rr(g,-3,-72,11,51,4));fill(g,"#fffdf5",g=>{g.moveTo(-8,-68);g.lineTo(-8,-54);g.quadraticCurveTo(-11,-48,-7,-47);g.lineTo(-3,-66)});dot(g,"#fffdf5",0,-72,8,2.800);line(g,"#5a2340",2,g=>{g.moveTo(0,-72);g.lineTo(lean*4,-78)});
 if(f>.02){const w=sin(t*9)*1.300+sin(t*13.700)*.9+lean*16,h=(28+sin(t*11)*2)*f;halo(g,"255,196,110",w*.4,-88,66*f+sin(t*7)*2,.75);const p=(k)=>g=>{g.moveTo(w*k,-78-h*k);g.bezierCurveTo(w*.4*k+9*k*f,-78-h*.45*k,9*k*f,-74,0,-74);g.bezierCurveTo(-9*k*f,-74,w*.4*k-8*k*f,-78-h*.4*k,w*k,-78-h*k)};fill(g,"#ff9a4a",p(1));fill(g,"#ffd873",p(.72));fill(g,"#fffbe6",p(.4))}});
/* open 0 a shy bud, 1 a carnation in full voice */
const carnation=(g,x,y,s,open=1,r=0,c=["#c92f4d","#ff5f68","#ff9c93"])=>put(g,x,y,r,s,g=>{fill(g,"#3f8f72",g=>{g.moveTo(-6,14);g.quadraticCurveTo(-9,0,-5,-6);g.lineTo(5,-6);g.quadraticCurveTo(9,0,6,14)});const R=9+15*open;
 for(const[k,m,n,o]of[[0,1,11,.3],[1,.76,9,.8],[2,.46,7,.1]])fill(g,c[k],g=>{for(let i=0;i<=n*2;i++){const a=-PI*(.02-.0)-PI*.98*i/(n*2)+(k==0?.03:0),q=R*m*(i%2?.84:1.060)*(1+.03*sin(t*1.700+i+k)),X=cos(a)*q*(.72+.28*open),Y=-6*k*open-4+sin(a)*q*(1.150-.15*open);i?g.lineTo(X,Y):g.moveTo(X,Y)}g.quadraticCurveTo(0,8-k*4,R*m*.72,-4-6*k*open)});
 line(g,c[0],1.800,g=>{for(const a of[-2.500,-1.900,-1.250,-.65]){g.moveTo(cos(a)*R*.25,-9+sin(a)*R*.25);g.lineTo(cos(a)*R*.62,-8+sin(a)*R*.7)}})});
const vase=(g,x,y,s,open,sway=0)=>put(g,x,y,0,s,g=>{dot(g,"#e9c4b4",0,0,16,4.500);line(g,"#3f8f72",4.500,g=>{g.moveTo(1,-20);g.quadraticCurveTo(-3,-50,sway*18,-68)});fill(g,"#3f8f72",g=>{g.moveTo(0,-46);g.quadraticCurveTo(16,-62,22,-56);g.quadraticCurveTo(14,-44,0,-46)});
 fill(g,"#1d7a80",g=>{g.moveTo(-7,-42);g.lineTo(7,-42);g.quadraticCurveTo(5,-32,13,-18);g.quadraticCurveTo(17,-2,8,0);g.lineTo(-8,0);g.quadraticCurveTo(-17,-2,-13,-18);g.quadraticCurveTo(-5,-32,-7,-42)});fill(g,"#59bdb6",g=>{g.moveTo(2,-42);g.lineTo(7,-42);g.quadraticCurveTo(5,-32,13,-18);g.quadraticCurveTo(17,-2,8,0);g.lineTo(5,0);g.quadraticCurveTo(12,-12,5,-22);g.quadraticCurveTo(1,-32,2,-42)});line(g,"#ffd27a",3,g=>{g.moveTo(-7,-41);g.lineTo(7,-41)});carnation(g,sway*18,-78,1,open,sway*.6)});
/* sad 0..1 makes them droop */
const sticks=(g,x,y,s,sad=0)=>put(g,x,y,0,s,g=>{dot(g,"#e9c4b4",0,0,19,5);for(const[a,h,q]of[[-.34,88,-7],[-.1,102,-2],[.14,92,3],[.36,80,8]]){const d=sad*(a<0?-1:1)*30;const p=g=>{g.moveTo(q,-14);g.quadraticCurveTo(q+a*h*.5,-h*.6,q+a*h+d,-h+abs(d)*1.300)};line(g,"#a9652f",9,p);line(g,"#e8ac62",6,p);line(g,"#ffd89a",2,g=>{for(let i=1;i<5;i++){const k=.3+i*.14,X=q+a*h*k+d*k*k,Y=-14-(h-14)*k+abs(d)*1.300*k*k;g.moveTo(X-2,Y-1);g.lineTo(X+2,Y+1)}})}
 fill(g,"#ffffff59",g=>{g.moveTo(-17,-46);g.lineTo(17,-46);g.lineTo(13,0);g.lineTo(-13,0)});line(g,"#fff6ea",2.600,g=>{g.moveTo(-17,-46);g.lineTo(-13,-1);g.lineTo(13,-1);g.lineTo(17,-46);g.closePath()});fill(g,"#ff7f66",g=>{g.moveTo(-15.500,-30);g.lineTo(15.500,-30);g.lineTo(14.500,-20);g.lineTo(-14.500,-20)})});
const carafe=(g,x,y,s,o={})=>put(g,x,y,o.lean||0,s,g=>{const q=o.tilt||0,b=g=>{g.moveTo(-8,-70);g.lineTo(8,-70);g.quadraticCurveTo(7,-52,17,-34);g.quadraticCurveTo(26,-6,15,0);g.lineTo(-15,0);g.quadraticCurveTo(-26,-6,-17,-34);g.quadraticCurveTo(-7,-52,-8,-70)};dot(g,"#e9c4b4",0,0,22,5);fill(g,"#ffffff38",b);clip(g,b,g=>{fill(g,"#5cc3c6",g=>{g.moveTo(-34,-34-q*34);g.lineTo(34,-34+q*34);g.lineTo(34,4);g.lineTo(-34,4)});fill(g,"#a6e8df",g=>{g.moveTo(4,-34+q*4);g.lineTo(34,-34+q*34);g.lineTo(34,4);g.lineTo(9,4)});line(g,"#fff",3,g=>{g.moveTo(-34,-34-q*34);g.lineTo(34,-34+q*34)})});line(g,"#fff6ea",2.600,b);line(g,"#ffffffcc",3.500,g=>{g.moveTo(-13,-30);g.quadraticCurveTo(-18,-14,-14,-7)});
 if(o.reach>.02){const k=o.reach;fill(g,"#5cc3c6",g=>{g.moveTo(-6,-66);g.bezierCurveTo(-4,-92-14*k,16+20*k,-108-10*k,18+52*k,-94-4*k);g.bezierCurveTo(22+26*k,-92,12+6*k,-82,6,-66)});line(g,"#fff",3,g=>{g.moveTo(0,-82-4*k);g.quadraticCurveTo(12+10*k,-101-8*k,16+44*k,-95-4*k)});dot(g,"#5cc3c6",30+60*k,-88,4*k+1)}});
const callbell=(g,x,y,s,ring=0)=>put(g,x,y,0,s,g=>{const j=ring?sin(t*46)*.12*ring:0;dot(g,"#e9c4b4",0,2,34,7);fill(g,"#5a2340",g=>rr(g,-28,-7,56,9,4));g.rotate(j);fill(g,"#c98b34",g=>{g.moveTo(-26,-8);g.bezierCurveTo(-26,-42,26,-42,26,-8)});fill(g,"#ffd27a",g=>{g.moveTo(-6,-33);g.bezierCurveTo(14,-34,26,-26,26,-8);g.lineTo(2,-8)});dot(g,"#fff6ea",11,-24,5,3,.6);box(g,"#c98b34",-3,-40,6,8);dot(g,"#ffd27a",0,-41,7,4);
 if(ring>.05){g.globalAlpha*=ring;line(g,"#fff6ea",5,g=>{for(const q of[-1,1])for(let i=0;i<3;i++){const r=44+i*13+sin(t*30)*3;g.moveTo(cos(-PI/2+q*.55)*r,-14+sin(-PI/2+q*.55)*r);g.arc(0,-14,r,-PI/2+q*.55,-PI/2+q*1.150,q<0)}})}});

/* ---------- the coast at golden hour ----------
   each stop is a little later in the evening */
const SKY=[["#4fa9b0","#a8d6bd","#ffe6b3","#ffc88d",-268],["#4a97a8","#efcaa2","#ffb884","#ffa277",-252],["#4b7f9f","#eba793","#ff946f","#ffc37d",-236],["#454f8e","#bd6a98","#ff806b","#ffc27c",-216],["#232d68","#6d4998","#e4687e","#ffb277",-196]];
const HZ=-186;
const skies=SKY.map(c=>layer(g=>{g.fillStyle=lg(g,0,-H,0,HZ,c[0],c[1],c[2],c[3]);g.fillRect(-HW-20,-H-20,HW*2+40,H+30);g.fillStyle=lg(g,0,HZ,0,-96,c[3],"#e58f86","#4f8f98","#1f6a78");g.fillRect(-HW-20,HZ,HW*2+40,-HZ)}));
const SUNX=58;
/* a bush of round leaves with a lit side */
const shrub=(g,x,y,s,c,n=7)=>{for(const[k,r]of[[0,1],[1,.74],[2,.4]])for(let i=0;i<n;i++){const a=PI*(1+i/(n-1)),q=hash(x+i*3);dot(g,c[k],x+cos(a)*s*(.9-.1*k)+k*s*.1,y+sin(a)*s*(.55+.3*q)-k*s*.12,s*(.42+.16*q)*r)}};
const cypress=(g,x,y,h,c)=>{fill(g,c[0],g=>{g.moveTo(x,y-h);g.bezierCurveTo(x+h*.16,y-h*.6,x+h*.13,y-h*.1,x,y);g.bezierCurveTo(x-h*.13,y-h*.1,x-h*.16,y-h*.6,x,y-h)});fill(g,c[1],g=>{g.moveTo(x,y-h);g.bezierCurveTo(x+h*.16,y-h*.6,x+h*.13,y-h*.1,x+h*.02,y);g.bezierCurveTo(x+h*.05,y-h*.3,x+h*.05,y-h*.6,x,y-h)})};
const stonepine=(g,x,y,h,c)=>{line(g,"#5b2f4a",h*.05,g=>{g.moveTo(x,y);g.quadraticCurveTo(x+h*.06,y-h*.4,x-h*.02,y-h*.74);g.moveTo(x+h*.03,y-h*.45);g.lineTo(x+h*.17,y-h*.74)});for(const[a,b,r,k]of[[-.24,-.8,.17,0],[.02,-.88,.24,0],[.28,-.8,.17,0],[.06,-.93,.17,1],[.26,-.85,.11,1]])dot(g,c[k],x+a*h,y+b*h,r*h*1.250,r*h*.62)};
const cottage=(g,x,b,w,h,c,q)=>{box(g,c[0],x,b-h,w,h);box(g,c[1],x,b-h,w*.3,h);if(q%3==1){box(g,c[1],x-1,b-h-3,w+2,3)}else{poly(g,"#c2503f",x-2,b-h,x+w/2,b-h-w*.36,x+w+2,b-h);poly(g,"#8f3340",x-2,b-h,x+w/2,b-h-w*.36,x+w*.3,b-h)}for(let j=0;j<floor(h/11);j++)for(let i=0;i<floor(w/9);i++){const X=x+4+i*9,Y=b-h+4+j*11;if(hash(q*7+i+j*5)>.25)box(g,hash(q+i*3+j)>.6?"#ffe9a8":"#1d6a72",X,Y,3.600,5.500)}};
const HS=[["#ffe3c4","#e2ab9a"],["#ff9d80","#cf6766"],["#f7c56f","#cf8d55"],["#f48a9a","#bf5574"],["#fff1dc","#dfb5a6"]];
const STR=[
 {k:.012,W:900,y0:-250,x:0,d:[g=>{for(const[x,w,h,c]of[[120,230,26,"#d98f95"],[250,130,16,"#c97b8d"],[560,280,30,"#d98f95"],[660,150,18,"#c97b8d"]])fill(g,c,g=>{g.moveTo(x-w/2,-185);g.bezierCurveTo(x-w*.3,-187-h*.7,x-w*.16,-185-h*1.200,x,-185-h);g.bezierCurveTo(x+w*.14,-185-h*.5,x+w*.3,-185-h*.7,x+w/2,-185)})}]},
 {k:.05,W:1100,y0:-330,x:60,d:[g=>{
   const p=g=>{g.moveTo(120,-178);g.quadraticCurveTo(180,-186,206,-206);g.quadraticCurveTo(230,-236,300,-240);g.quadraticCurveTo(380,-252,430,-226);g.quadraticCurveTo(470,-204,560,-180)};
   cypress(g,214,-206,26,["#2f6f68","#4a9384"]);cypress(g,226,-214,32,["#2f6f68","#4a9384"]);stonepine(g,436,-222,46,["#2f6f68","#55a088"]);
   fill(g,"#8b4663",p);clip(g,p,g=>{fill(g,"#b5626e",g=>{g.moveTo(300,-250);g.lineTo(470,-250);g.lineTo(580,-176);g.lineTo(400,-176);g.quadraticCurveTo(350,-210,300,-250)});fill(g,"#d98074",g=>{g.moveTo(420,-240);g.lineTo(590,-176);g.lineTo(520,-176);g.quadraticCurveTo(460,-200,420,-240)})});
   const L=[[240,-222,20,24],[258,-228,22,32],[279,-230,18,26],[296,-232,24,36],[322,-234,20,28],[342,-236,22,38],[366,-232,22,28],[388,-228,20,24],[252,-206,22,22],[274,-208,24,26],[298,-208,22,24],[320,-208,26,30],[346,-208,22,24],[368,-206,24,24],[392,-204,20,20],[290,-190,22,20],[314,-188,24,22],[340,-188,22,20],[364,-187,20,18]];L.forEach(([x,b,w,h],i)=>cottage(g,x,b,w,h,HS[i*3%5],i));
   box(g,"#ffe3c4",332,-296,13,62);box(g,"#e2ab9a",332,-296,4.500,62);box(g,"#1d6a72",336.500,-288,4.500,9);poly(g,"#c2503f",329,-296,338.500,-312,348,-296);
   fill(g,"#8b4663",g=>{g.moveTo(262,-178);g.lineTo(268,-186);g.lineTo(400,-184);g.lineTo(408,-178)});line(g,"#ffe9cf",2,g=>{g.moveTo(140,-177.500);g.quadraticCurveTo(340,-172,560,-177.500)});for(const[x,c]of[[284,"#ff7f66"],[304,"#fff1dc"],[326,"#1d7a80"],[352,"#ffd27a"]]){poly(g,c,x-8,-177,x+8,-177,x+5,-172,x-5,-172)}},
  g=>{const p=g=>{g.moveTo(760,-178);g.quadraticCurveTo(800,-214,850,-214);g.quadraticCurveTo(900,-216,950,-178)};fill(g,"#8b4663",p);clip(g,p,g=>fill(g,"#b5626e",g=>{g.moveTo(850,-220);g.lineTo(960,-220);g.lineTo(960,-176);g.lineTo(890,-176)}));box(g,"#fff1dc",840,-254,13,42);box(g,"#e2ab9a",840,-254,4.500,42);box(g,"#ff7f66",840,-243,13,8);box(g,"#ff7f66",840,-226,13,8);box(g,"#5a2340",838,-257,17,3);box(g,"#ffe9a8",842,-266,9,9);poly(g,"#c2503f",839,-266,846.500,-275,854,-266);stonepine(g,892,-208,34,["#2f6f68","#55a088"])}]},
 {k:.3,W:1000,y0:-290,x:0,d:[(g,W)=>land(g,W,"#3d7f74",x=>-140+wave(W,[2,13,1.400],[3,8,0])(x)),(g,W)=>land(g,W,"#2d6865",x=>-131+wave(W,[2,13,1.200],[3,8,.2],[7,2,0])(x)),g=>{for(const[x,h]of[[70,58],[92,74],[110,50],[560,66],[582,48]])cypress(g,x,-132,h,["#1f5558","#3a857a"]);stonepine(g,250,-140,88,["#1f5558","#4b9a83"]);stonepine(g,800,-134,104,["#1f5558","#4b9a83"]);for(const[x,s]of[[180,16],[330,20],[470,15],[660,18],[900,20]])shrub(g,x,-128,s,["#1f5558","#3a857a","#68b296"]);cottage(g,392,-134,34,24,HS[1],4);cottage(g,424,-134,22,17,HS[4],7)}]},
 {k:.95,W:880,y0:-240,x:0,d:[g=>{for(let x=0;x<880;x+=20){box(g,"#dfae9d",x+7,-128,6,17);box(g,"#fff1dc",x+9.500,-128,3.500,17)}box(g,"#fff1dc",0,-132,880,5);box(g,"#dfae9d",0,-127,880,2)},(g,W)=>land(g,W,"#1b4c52",x=>-112+wave(W,[3,4,0],[7,3,1])(x)),g=>{for(const[x,s,k]of[[60,26,0],[130,18,1],[310,30,1],[372,20,0],[560,24,0],[700,32,1],[770,20,0]]){shrub(g,x,-110,s,["#173f48","#26625f","#3a857a"]);for(let i=0;i<14;i++){const a=hash(i+x)*T,r=sqrt_(hash(i*3+x))*s*.95;dot(g,k?["#ff5f7f","#ff9db0"][i%2]:["#ff9a4a","#ffd27a"][i%2],x+cos(a)*r,-116-s*.3+sin(a)*r*.62,3.400)}}
   for(const x of[210,470])line(g,"#26625f",5,g=>{for(const a of[-1.100,-.6,-.15,.3,.75,1.200]){g.moveTo(x,-108);g.quadraticCurveTo(x+sin(a)*14,-124,x+sin(a)*32,-112-cos(a)*28)}})}]},
 {k:2.200,W:1500,y0:-420,x:300,d:[g=>{const x=420;line(g,"#173f48",5,g=>{g.moveTo(x,-100);g.lineTo(x,-300)});line(g,"#173f48",3.500,g=>{g.moveTo(x-22,-288);g.quadraticCurveTo(x,-306,x+22,-288)});for(const s of[-1,1]){halo(g,"255,226,160",x+22*s,-276,30,.8);dot(g,"#fff1c9",x+22*s,-277,8,9);fill(g,"#173f48",g=>{g.moveTo(x+22*s-10,-283);g.lineTo(x+22*s,-293);g.lineTo(x+22*s+10,-283)})}
   const X=1100;fill(g,"#1b4c52",g=>{g.moveTo(X-9,-100);g.quadraticCurveTo(X+2,-230,X+16,-330);g.lineTo(X+24,-329);g.quadraticCurveTo(X+16,-230,X+11,-100)});for(const[a,b]of[[-96,20],[-86,-26],[-46,-60],[16,-66],[66,-42],[92,2],[70,40],[-60,48]])fill(g,b<0?"#26625f":"#173f48",g=>{const x=X+20,y=-330;g.moveTo(x,y-5);g.quadraticCurveTo(x+a*.55,y+b-22,x+a,y+b+20);g.quadraticCurveTo(x+a*.5,y+b*.6+4,x,y+7)})}]}
];
function sqrt_(x){return Math.sqrt(x)}
const showStr=(g,s)=>{const q=min(dpr*u,2),h=-100-s.y0;if(!s.c||s.q!==q){const c=s.c=document.createElement("canvas");s.q=q;c.width=Math.ceil(s.W*q);c.height=Math.ceil(h*q);const g=c.getContext("2d");g.setTransform(q,0,0,q,0,-s.y0*q);for(const d of s.d)for(const o of[-s.W,s.W,0]){g.save();g.translate(o,0);d(g,s.W);g.restore()}}
 let x=((s.x-dist*s.k+HW+20)%s.W+s.W)%s.W-HW-20-s.W;for(;x<HW+20;x+=s.W)if(x+s.W>-HW-20)g.drawImage(s.c,x,s.y0,s.W+.6,h)};
const boat=(g,x,y,s,c)=>put(g,x,y,sin(t*.9+x)*.04,s,g=>{poly(g,c,1,-31,1,-4,18,-4);poly(g,"#e58f86",-1,-27,-1,-4,-12,-4);poly(g,"#5b2f4a",-15,-3,19,-3,13,4,-10,4)});
/* stop 0..4, o.sun false hides the sun */
const coast=(g,stop=0,o={})=>{const n=cl(floor(stop),0,4),y=SKY[n][4];skies[n](g);
 if(n>2)fade(g,n>3?.9:.35,g=>{for(let i=0;i<30;i++)dot(g,"#fff1dc",-HW+hash(i+3)*HW*2,-H+30+hash(i+50)*(H-300),.8+hash(i)*1.100)});
 if(o.sun!==false){g.save();g.beginPath();g.rect(-HW-20,-H-20,HW*2+40,H+20+HZ);g.clip();dot(g,"#fff6d624",SUNX,y,104);dot(g,"#fff6d63a",SUNX,y,78);dot(g,n>2?"#ffe2a0":"#fff3c9",SUNX,y,54);g.restore()}
 for(const[x,Y,w,k,a]of[[-120,-330,96,3,.8],[70,-352,120,2.400,.6],[220,-300,90,3.600,.7],[-250,-286,110,3,.7],[400,-332,100,2.600,.7]]){const X=((x-t*k+520)%1040+1040)%1040-520;fade(g,a,g=>cloud(g,n>2?"#ffa79a":"#fff1dc",X,Y,w))}
 showStr(g,STR[0]);
 g.fillStyle="#fff3c9";for(let i=0;i<9;i++){const Y=HZ+2+i*i*.62+i*2.200,w=(70-i*4)*(1+.3*sin(t*1.700+i*1.700));g.globalAlpha=.8-i*.05;g.fillRect(SUNX-w/2+sin(t*1.300+i*2)*5,Y,w,1.500+i*.2)}g.globalAlpha=.4;for(let i=0;i<36;i++){const q=hash(i+20),k=.05+q*.3,X=HW+30-((dist*k+hash(i+3)*3000)%(HW*2+80));g.fillRect(X,HZ+4+q*q*60+sin(t*1.500+i),7+q*22,1.200+q)}g.globalAlpha=1;
 showStr(g,STR[1]);
 for(const[x,Y,s,k,c]of[[-120,-168,.8,.07,"#fff6ea"],[330,-160,1.150,.11,"#ffb199"],[620,-164,1,.09,"#fff6ea"]])boat(g,((x-dist*k+500)%1000+1000)%1000-500,Y+sin(t*1.200+x)*1.300,s,c);
 showStr(g,STR[2]);showStr(g,STR[3]);if(!calm)showStr(g,STR[4]);
 for(let i=0;i<4;i++){const x=HW+30-((t*(12+i*3)+i*150)%(HW*2+70)),Y=-306-i*12+sin(t+i)*7,f=sin(t*5+i*2)*4.500;line(g,"#5b2f4a",2.200,g=>{g.moveTo(x-8,Y-f);g.quadraticCurveTo(x-3,Y-4,x,Y);g.quadraticCurveTo(x+3,Y-4,x+8,Y-f)})}
 if(n>2){g.fillStyle=n>3?"rgba(44,30,92,.34)":"rgba(80,40,110,.16)";g.fillRect(-HW-20,-H-20,HW*2+40,H)}};

/* ---------- the observation car ---------- */
const AW=164,SILL=-98,arch=(g,x=0,w=AW,o=0)=>{const T0=-H+66-o,r=min(w,130)+o;g.moveTo(x-w-o,SILL+o);g.lineTo(x-w-o,T0+r);g.quadraticCurveTo(x-w-o,T0,x-w-o+r,T0);g.lineTo(x+w+o-r,T0);g.quadraticCurveTo(x+w+o,T0,x+w+o,T0+r);g.lineTo(x+w+o,SILL+o);g.closePath()};
const panes=()=>{const L=[[0,AW]];for(let x=AW+30;x<HW;x+=214)L.push([x+92,92],[-x-92,92]);return L};
const shell=(g,x,y,s,c)=>put(g,x,y,0,s,g=>{const n=7,R=132,p=(q,k=1)=>g=>{g.moveTo(-56*k,64);for(let i=0;i<n;i++){const a=PI*(1.060+.88*i/n),b=PI*(1.060+.88*(i+1)/n),m=(a+b)/2;if(!i)g.lineTo(cos(a)*(R-q),sin(a)*(R-q));g.quadraticCurveTo(cos(m)*(R-q)*1.190,sin(m)*(R-q)*1.190,cos(b)*(R-q),sin(b)*(R-q))}g.lineTo(56*k,64);g.closePath()};
 fill(g,c[3],p(-9,1.150));fill(g,c[0],p(0));clip(g,p(0),g=>{for(let i=0;i<n;i++){const a=PI*(1.060+.88*i/n),b=PI*(1.060+.88*(i+1)/n);fill(g,c[1],g=>{g.moveTo(0,64);g.lineTo(cos(mix(a,b,.42))*190,sin(mix(a,b,.42))*190);g.lineTo(cos(b)*190,sin(b)*190)})}line(g,c[2],4,g=>{for(let i=1;i<n;i++){const a=PI*(1.060+.88*i/n);g.moveTo(cos(a)*30,52+sin(a)*30);g.lineTo(cos(a)*R*.98,sin(a)*R*.98)}})});line(g,c[4],4,g=>{const a0=PI*1.500;for(let i=3;i<n;i++){const a=PI*(1.060+.88*i/n),b=PI*(1.060+.88*(i+1)/n),m=(a+b)/2;g.moveTo(cos(mix(a,b,.2))*(R+1),sin(mix(a,b,.2))*(R+1));g.quadraticCurveTo(cos(m)*(R-4)*1.140,sin(m)*(R-4)*1.140,cos(mix(a,b,.75))*(R+2),sin(mix(a,b,.75))*(R+2))}})});
const VELVET=["#c8395f","#e0566f","#9a2450","#7a1a44","#ff93a0"];
const wallL=layer(g=>{
 fill(g,lg(g,0,-H,0,-90,"#0f4650","#1c6d72","#175c63"),g=>g.rect(-HW-20,-H-20,HW*2+40,H+120));
 for(let y=-H+10,j=0;y<-110;y+=26,j++)for(let x=-floor(HW/26)*26-26;x<HW+26;x+=26){const X=x+(j%2?13:0);line(g,"#2a858655",2,g=>{for(const r of[11,7])g.moveTo(X-r,y),g.arc(X,y,r,PI,0);g.moveTo(X,y);g.lineTo(X,y-11)})}
 fill(g,"#0e3c46",g=>g.rect(-HW-20,-92,HW*2+40,160));for(let x=-floor(HW/64)*64;x<HW;x+=64)line(g,"#1c6d72",3,g=>rr(g,x-26,-80,52,90,6));
 for(const[x,w]of panes()){fill(g,"#0b333d",g=>arch(g,x,w,17));fill(g,lg(g,x-w,0,x+w,0,"#ffcf85","#d99a4a","#ffdf9e"),g=>arch(g,x,w,12));fill(g,"#8a4a38",g=>arch(g,x,w,4))}
 fill(g,"#d99a4a",g=>g.rect(-HW-20,-100,HW*2+40,7));fill(g,"#ffdf9e",g=>g.rect(-HW-20,-100,HW*2+40,2.500));
 g.globalCompositeOperation="destination-out";for(const[x,w]of panes())fill(g,"#000",g=>arch(g,x,w));g.globalCompositeOperation="source-over";
 for(const[x,w]of panes())clip(g,g=>arch(g,x,w),g=>{fill(g,"#ffffff1f",g=>{const T0=-H+60,B=SILL,W=w*2;g.moveTo(x+W*.08,T0);g.lineTo(x+W*.28,T0);g.lineTo(x-W*.2,B);g.lineTo(x-W*.4,B);g.moveTo(x+W*.36,T0);g.lineTo(x+W*.41,T0);g.lineTo(x-W*.07,B);g.lineTo(x-W*.12,B)})});
 shell(g,0,-66,1,VELVET);for(const s of[-1,1])if(HW>240)shell(g,s*(AW+122)+s*78,-60,.62,VELVET),shell(g,s*(AW+122)-s*78,-60,.62,VELVET)});
const lace=(g,x,y,rx,ry)=>{fill(g,"#e9bfae",g=>g.ellipse(x,y+7,rx+3,ry+5,0,0,T));fill(g,"#fff1dc",g=>g.ellipse(x,y,rx,ry,0,0,T))};
const tableL=layer(g=>{const RX=min(HW+46,262);fill(g,"#5a1f4022",g=>g.ellipse(0,-10,RX+26,60,0,0,T));lace(g,0,-6,RX,52);clip(g,g=>g.ellipse(0,-6,RX,52,0,0,T),g=>{line(g,"#ffb9a2",3,g=>g.ellipse(0,-4,RX-12,45,0,0,T));for(let i=0;i<54;i++){const a=i*T/54;dot(g,"#ffb9a2",cos(a)*(RX-20),-4+sin(a)*40,2.400,1.500)}fill(g,"#ffd9bf88",g=>g.ellipse(-96,-10,120,30,0,0,T))});
 if(HW>240)for(const s of[-1,1]){const x=s*(AW+122);lace(g,x,-34,54,11);fill(g,"#f0cdbb",g=>{g.moveTo(x-54,-34);g.quadraticCurveTo(x,-12,x+54,-34);g.lineTo(x+46,50);g.lineTo(x-46,50)})}});
/* the rest of the carriage is on dates too, and nobody is who they say they are */
const couple=(g,x,k)=>{const c=["#4a1c42","#6e2b55","#ff9f7a"],b=(X,f,kind)=>put(g,X,-44+sin(t*1.600+X)*1.500,f*(.06+.04*sin(t*.8+X)),[f*.62,.62],g=>{fill(g,c[0],g=>{g.moveTo(-52,60);g.bezierCurveTo(-52,-10,-36,-30,-10,-34);g.lineTo(12,-34);g.bezierCurveTo(40,-24,48,10,48,60)});
  const T1=t*2+X;if(kind=="moon"){halo(g,"255,240,200",6,-78,80,.7);dot(g,"#fff1dc",6,-78,38);dot(g,"#e8cdb8",18,-90,7);dot(g,"#e8cdb8",-8,-66,5)}else{dot(g,c[0],4,-76,29,34);poly(g,c[0],28,-80,42,-68,28,-64);line(g,c[2],3.500,g=>{g.moveTo(26,-100);g.quadraticCurveTo(36,-86,31,-80);g.lineTo(43,-68)})}
  if(kind=="hat"){box(g,c[0],-24,-152,52,48);fill(g,c[0],g=>g.ellipse(3,-104,44,7,0,0,T));box(g,c[1],-24,-116,52,8)}if(kind=="ears"){for(const e of[-1,1])dot(g,c[0],4+e*20,-106,10,13)}if(kind=="antenna")line(g,c[0],4,g=>{for(const e of[-1,1]){g.moveTo(4+e*10,-104);g.quadraticCurveTo(4+e*16,-126,4+e*24,-130+sin(T1+e)*4);g.moveTo(4+e*24+4,-130+sin(T1+e)*4);g.arc(4+e*24,-130+sin(T1+e)*4,3,0,T)}});if(kind=="bun")dot(g,c[0],-14,-112,19)});
 b(x-74,1,k[0]);b(x+74,-1,k[1]);candle(g,x,-34,.5);if(calm?0:sin(t*.7+x)>.6)heart(g,"#ff5b7f",x,-150-((t*20+x)%30),7)};
const curtain=(g,s,X,w=44)=>{const q=sin(t*1.300+s+X)*3+(calm?0:sin(t*7)*.5),y0=-H+40;fill(g,s<0?"#b53357":"#e0566f",g=>{g.moveTo(X+s*16,y0);g.lineTo(X-s*w,y0);g.bezierCurveTo(X-s*(w-2),y0+120,X-s*(26+q),-240,X-s*6,-206);g.lineTo(X+s*16,-206)});fill(g,s<0?"#8f2350":"#c8395f",g=>{for(const k of[.2,.6]){g.moveTo(X-s*w*k,y0);g.lineTo(X-s*w*(k+.17),y0);g.quadraticCurveTo(X-s*(w*k*.9+q),-270,X-s*4,-206);g.lineTo(X+s*2,-206)}});
 fill(g,s<0?"#b53357":"#e0566f",g=>{g.moveTo(X-s*4,-200);g.quadraticCurveTo(X-s*(24+q),-160,X-s*(20+q),-96);g.lineTo(X+s*16,-96);g.lineTo(X+s*12,-200)});fill(g,s<0?"#8f2350":"#c8395f",g=>{g.moveTo(X-s*1,-200);g.quadraticCurveTo(X-s*(9+q),-160,X-s*(7+q),-96);g.lineTo(X+s*2,-96)});fill(g,"#ffd27a",g=>rr(g,X-12,-209,24,11,5));dot(g,"#ffd27a",X-s*10,-190+q*.4,4.500,8)};
/* ten bulbs, and the fuller the heart the more of them are lit */
const bulbs=(g,heartK)=>{const n=10,x0=-min(HW,230),y=-H+66;const Y=f=>{const q=(f*3)%1;return y+30*4*q*(1-q)*.8};line(g,"#5a2340",2.400,g=>{for(let i=0;i<=30;i++){const f=i/30*.9999,x=mix(x0,-x0,f);i?g.lineTo(x,Y(f)):g.moveTo(x,Y(f))}});for(let i=0;i<n;i++){const f=(i+.5)/n,x=mix(x0,-x0,f),v=cl(heartK/10-i),Q=Y(f)+9+sin(t*2+i)*.7,p=1+.06*sin(t*3+i);box(g,"#5a2340",x-2.500,Q-10,5,6);if(v>.02)halo(g,"255,205,120",x,Q,27*p,v*.9);dot(g,v>.5?"#fff1c0":"#f2c9ae",x,Q,6.500,7.500);if(v>.5)dot(g,"#fff",x+1.500,Q-2,2.400);else dot(g,"#d99a8a",x-2,Q+1,2.500,4)}};

/* ---------- the slips: thirteen things that give somebody away. Same picture whoever is wearing the disguise ---------- */
HANDS.sleeves=t=>[[-96,-44+sin(t*5)*3,"open",.7],[96,-44-sin(t*5)*3,"open",-.7]];
HANDS.collar=t=>[[-26,-62,"fist"],[26,-62,"fist"]];
HANDS.still=()=>[[-46,24,"flat"],[88,-60,"open",-.5]];
const slipK=a=>es(a,0,.2)*(1-es(a,2.1,2.4));
const leaf=(g,x,y,r,s,c)=>put(g,x,y,r,s,g=>{fill(g,c,g=>{g.moveTo(-11,0);g.quadraticCurveTo(0,-9,12,0);g.quadraticCurveTo(0,9,-11,0)});line(g,"#6b3a1c",1.6,g=>{g.moveTo(-15,1);g.lineTo(9,0)})});
const drop=(g,x,y,r,c="#5cc3c6")=>{fill(g,c,g=>{g.moveTo(x,y-r*2);g.quadraticCurveTo(x+r*1.3,y-r*.2,x+r*.8,y+r*.6);g.arc(x,y+r*.3,r*.86,.3,PI-.3);g.quadraticCurveTo(x-r*1.3,y-r*.2,x,y-r*2)});line(g,"#fff",1.8,g=>{g.moveTo(x-r*.35,y-r*.2);g.lineTo(x-r*.35,y+r*.35)})};
/* what the slip changes on the face and body. o goes into figure(), e is a copy of the face */
const slipPose={
 float:(o,e,q)=>{e.y-=q*(70+sin(t*3)*5);e.tilt+=q*sin(t*2)*.06;e.px=-.6;e.py=-.6},
 headspin:(o,e,q,a)=>{const r=cl((a-.15)/1.9)*T*2,c=cos(r);o.hs=[max(.12,abs(c)),1];o.rear=c<0;if(o.rear)o.hr=0;e.tilt*=abs(c)},
 blink:(o,e,q,a)=>{e.ol=e.or=1.35;e.lid=0;o.eyes=(g,c)=>{const k=q*max(0,sin(a*5.2));for(const s of[-1,1])put(g,21*s,-14,0,1+.45*q,g=>{dot(g,c.sh,0,1,16,18);dot(g,"#fff",0,0,13,15);dot(g,INK,e.px*4,0,6.5);dot(g,"#fff",e.px*4+2,-2.6,2.2);clip(g,g=>g.ellipse(0,0,13.4,15.6,0,0,T),g=>{for(const d of[-1,1]){const x=d*(14-14*k);fill(g,c.sh,g=>g.rect(d<0?-18:x,-18,d<0?x+18:18-x,36));line(g,INK,3,g=>{g.moveTo(x,-15);g.quadraticCurveTo(x-d*3,0,x,15)})}})})}},
 eyeshine:(o,e,q)=>{e.ol=e.or=1.3;o.eyes=(g,c)=>{for(const s of[-1,1]){const x=21*s;halo(g,"255,240,150",x*1.15,-14,80*q,.9);dot(g,INK,x*1.15,-14,24,23);dot(g,"#fff6b0",x*1.15,-14,20,19);fill(g,INK,g=>g.ellipse(x*1.15,-14,4,16,0,0,T));line(g,"#fffbe0",5,g=>{for(let i=0;i<8;i++){const r=s<0?PI*(.62+i*.108):PI*(-.38+i*.108),l=34+q*(26+6*sin(t*12+i));g.moveTo(x*1.15+cos(r)*32,-14+sin(r)*32);g.lineTo(x*1.15+cos(r)*l,-14+sin(r)*l)}})}}},
 freeze:(o,e)=>{Object.assign(e,{x:0,y:0,hx:0,hy:0,tilt:.12,ol:1.15,or:.42,lid:.05,px:.4,py:0,c:.95,o:.5,mw:27,grin:1,bl:.8,bR:.2,sw:0,br:0,hap:0})}
};
const slipHands={drip:"sleeves",leaf:"sleeves",silver:"collar",freeze:"still",tilt:"clasp"};
/* drawn over the body, before the table */
const slipOver={
 glow(g,q,a,c){for(const[r,k]of[[150,.5],[104,.8]])halo(g,"255,246,205",0,-150,r*q*1.25,k);line(g,"#fffbe2",7,g=>{for(let i=0;i<14;i++){const r=PI+(i+.5)*PI/14+sin(t*.8)*.05,l=(i%2?26:42)*q;g.moveTo(cos(r)*122,-160+sin(r)*150);g.lineTo(cos(r)*(122+l),-160+sin(r)*(150+l))}})},
 lump(g,q,a,c){const A=c.arm,p=(a*.75)%1.6,k=p<.8?p/.8:(1.6-p)/.8,x=mix(-c.s*.55,c.s*.5,k),y=-56-sin(k*PI)*34,r=34*q*(1+.1*sin(t*22));dot(g,INK,x,y+2,r+8,r+6);dot(g,A[1],x,y+4,r+4,r+2);dot(g,A[0],x,y,r,r*.92);dot(g,A[2],x+r*.3,y-r*.35,r*.36,r*.26);line(g,"#fff1dc",5,g=>{for(const[d,h]of[[-1,-.6],[-1.15,0],[1,-.6],[1.15,0]]){g.moveTo(x+d*(r+10),y+h*r);g.lineTo(x+d*(r+22),y+h*(r+10))}})},
 silver(g,q,a,c){const w=30+22*q,p=g=>{g.moveTo(-w*.6,-112);g.lineTo(w*.6,-112);g.lineTo(w*.95,-74);g.lineTo(0,22*q);g.lineTo(-w*.95,-74);g.closePath()};fill(g,INK,g=>{g.moveTo(-w*.6-6,-114);g.lineTo(w*.6+6,-114);g.lineTo(w*.95+7,-74);g.lineTo(0,22*q+10);g.lineTo(-w*.95-7,-74)});fill(g,"#aebfca",p);clip(g,p,g=>{fill(g,"#eef7fb",g=>{g.moveTo(-4,-120);g.lineTo(60,-120);g.lineTo(60,30);g.lineTo(10,30)});line(g,"#6d8292",3.5,g=>{for(let y=-96;y<20;y+=17){g.moveTo(-60,y);for(let i=1;i<9;i++)g.lineTo(-60+i*15,y+(i%2?9:0))}});dot(g,INK,0,-66,12);dot(g,sin(t*14)>0?"#fff":"#ff5b7f",0,-66,8)});const s=(a*1.6)%1;twinkle(g,"#fff",-w*.5+s*w,-100+s*50,17*sin(s*PI)*q);twinkle(g,"#fff",26,-86,12*abs(sin(t*6))*q)},
 freeze(g,q,a){const k=cl(a/.7),x=mix(150,2,ez(k)),y=mix(-300,-190,ez(k))+(k<1?sin(t*20)*9:0),f=k<1?abs(sin(t*34)):.75+.25*sin(t*2);put(g,x,y,k<1?-.3:0,1.05,g=>{for(const s of[-1,1]){put(g,0,0,0,[s*(.35+.65*f),1],g=>{fill(g,INK,g=>{g.moveTo(0,-4);g.quadraticCurveTo(16,-32,36,-24);g.quadraticCurveTo(38,-4,18,0);g.quadraticCurveTo(28,14,14,20);g.quadraticCurveTo(4,14,0,4)});fill(g,"#fff1dc",g=>{g.moveTo(2,-4);g.quadraticCurveTo(16,-27,32,-20);g.quadraticCurveTo(33,-5,15,-1);g.quadraticCurveTo(23,12,13,16);g.quadraticCurveTo(5,11,2,3)});dot(g,"#e8734a",21,-13,4.5)})}line(g,INK,7,g=>{g.moveTo(0,-8);g.lineTo(0,14)});line(g,INK,2.4,g=>{g.moveTo(0,-8);g.quadraticCurveTo(-4,-20,-11,-21);g.moveTo(0,-8);g.quadraticCurveTo(4,-20,11,-21)})})}
};
/* drawn over everything on the table */
const slipFront={
 leaf(g,q,a,c,H){const C=["#e0803a","#f2b04a","#b5502f","#d8c25a"];for(let i=0;i<30;i++){const s=i%2?1:-1,h=H[s<0?0:1].w||[s*90,-40],b=i*.055,k=a-b;if(k<0)continue;const f=min(k*.95,1),x=h[0]+s*(14+hash(i)*42*f)+sin(k*7+i)*9,y=h[1]+6+f*f*(66+hash(i+9)*20);leaf(g,x,min(y,24+hash(i+4)*12),f<1?k*5+i:i*1.7,1.25*cl((2.7-a)*3),C[i%4])}},
 drip(g,q,a,c,H){for(const s of[-1,1]){const h=H[s<0?0:1].w||[s*90,-40],x=h[0]-s*8;fade(g,q,g=>{dot(g,"#3d9aa3",x,30,18+min(a,2)*20,6+min(a,2)*4);dot(g,"#a6e8df",x+5,28.5,12+min(a,2)*13,3+min(a,2)*2)});line(g,"#5cc3c6",9*q,g=>{g.moveTo(x-9,h[1]+12);g.lineTo(x-9,h[1]+22);g.moveTo(x+7,h[1]+10);g.lineTo(x+7,h[1]+24)});for(let i=0;i<3;i++){const f=(a*1.5+i/3+(s>0?.16:0))%1;fade(g,q,g=>drop(g,x+(i-1)*9,h[1]+22+f*f*(22-h[1]),9*(.6+.4*f)));if(f>.88)line(g,"#fff",3,g=>{g.moveTo(x-20,18);g.lineTo(x-28,8);g.moveTo(x+20,18);g.lineTo(x+28,8)})}}}
};

/* ---------- where they sit ---------- */
const FY=-42,FS=.9;let armS=null,armOwner=null;
const off_=document.createElement("canvas");off_.width=560;off_.height=640;const og=off_.getContext("2d");
/* paints something around the shoulders on a side sheet, so it can be stamped half see-through */
const sheet=f=>{og.setTransform(1,0,0,1,0,0);og.globalCompositeOperation="source-over";og.globalAlpha=1;og.clearRect(0,0,560,640);og.setTransform(1.4,0,0,1.4,280,560);f(og)};
const stampS=g=>g.drawImage(off_,-200,-400,400,457.14);
const seated=(g,f)=>put(g,0,FY,0,FS,f);
const body=(g,S,dt)=>{
 const a=S.date.actor,c=a.ch;if(armOwner!==a){armOwner=a;armS=newArms()}
 const G=S.glitch,age=G?t-G.at:0,q=G?slipK(age):0,id=G&&q>0?G.id:null,e={...a.e},o={};e.pup=max(.3,e.pup);e.mw=max(5,e.mw);
 if(id&&slipPose[id])slipPose[id](o,e,q,age);
 stepArms(armS,id&&slipHands[id]||wantHands(a),dt);
 let ox=0,oy=0,al=1;if(S.arriveAt){const k=cl((t-S.arriveAt-.1)/.7);oy=(1-pop(k))*210}if(S.leaveAt){const k=cl((t-S.leaveAt)/1.3);ox=k*k*(HW+190);oy=-abs(sin(k*14))*10}
 const draw=(g)=>{figure(g,c,e,t,o);if(a.emo&&id!="freeze"){g.save();g.translate(e.x+e.hx,e.y+e.hy);fx(g,c,a.emo.k,t-a.emo.at);g.restore()}};
 const at=(g,f)=>{g.save();g.translate(ox,oy);seated(g,f);g.restore()};
 return{c,e,id,q,age,al,
  back(g){at(g,g=>{
   if(id=="float"){fade(g,q,g=>{dot(g,"#4a163655",0,34,78,9);line(g,"#fff1dc",5,g=>{for(const x of[-88,-58,58,88]){const y=26-((t*34+x)%22);g.moveTo(x,y);g.lineTo(x,y-14)}})})}
   if(id=="fade"){fade(g,.18+.82*(1-q),draw);const w=q;fade(g,w,g=>line(g,"#fff",3.5,g=>{g.setLineDash([9,10]);g.lineDashOffset=-t*30;g.moveTo(-c.s,30);g.bezierCurveTo(-c.s,-58,-c.s*.74,-88,-28,-104);g.bezierCurveTo(-c.tw-34,-150,-c.tw-26,-290,0,-300);g.bezierCurveTo(c.tw+26,-290,c.tw+34,-150,28,-104);g.bezierCurveTo(c.s*.74,-88,c.s,-58,c.s,30)}));g.setLineDash([]);return}
   if(id!="float")draw(g);if(id&&slipOver[id])slipOver[id](g,q,age,c)})},
  arms(g){at(g,g=>{if(id=="float"){draw(g);for(const s of[-1,1])put(g,s*24,e.y+42,sin(t*5+s)*.18,q,g=>{limb(g,c.arm[1],0,-6,13,0,22,10);fill(g,INK,g=>{g.moveTo(-9,22);g.lineTo(9,22);g.quadraticCurveTo(26*s+4,24,24*s,36);g.lineTo(-9*s,36)})})}fade(g,id=="fade"?.2+.8*(1-q):1,g=>{const y=id=="float"?e.y*.9:0;g.translate(0,y);armOf(g,c,-1,armS[0]);armOf(g,c,1,armS[1]);g.translate(0,-y)})})},
  front(g){at(g,g=>{if(id&&slipFront[id])slipFront[id](g,q,age,c,armS)});
   if(id=="mirror"){/* a waiter's silver tray slides in: the seat is in it, they are not */const x=mix(HW+110,96,pop(cl(q)));put(g,x,-190,-.08,1,g=>{limb(g,"#fff6ea",140,120,18,70,58,13);dot(g,"#c69480",62,50,15);dot(g,INK,0,3,86,100);dot(g,"#d3dde2",0,0,82,96);dot(g,"#7f97a5",0,0,73,87);clip(g,g=>g.ellipse(0,0,72,86,0,0,T),g=>{fill(g,"#ffb98f",g=>g.rect(-90,-100,180,200));put(g,0,12,0,.5,g=>shell(g,0,0,1,VELVET));fill(g,"#fff1dc",g=>g.rect(-90,54,180,60));put(g,-34,60,0,.46,g=>candle(g,0,0,1));put(g,30,62,0,.5,g=>wine(g,0,0,1,{level:.6}));line(g,INK,4,g=>{g.setLineDash([8,8]);g.arc(0,-18,24,0,T);g.moveTo(-40,54);g.quadraticCurveTo(-38,10,0,8);g.quadraticCurveTo(38,10,40,54)});g.setLineDash([]);word(g,"?",0,-7,30,"#fff1dc",{line:INK});line(g,"#ffffffaa",9,g=>{g.moveTo(-64,30);g.lineTo(20,-86)})})})}}
 }};

/* ---------- the truth: ten creatures. Heads first, each around (0,0), about 60 across, so the icons can use them too ---------- */
const eyesOn=(g,sh,e,y=0,s=1,gap=1)=>put(g,0,y,0,s,g=>{const c={sh};for(const q of[-1,1])put(g,q*21*(gap-1),0,0,1,g=>eye(g,c,e,q))});
const mouthOn=(g,e,my,lip,s=1)=>put(g,0,0,0,s,g=>mouth(g,{my,lip},e));
const browsOn=(g,col,e,w=6,up=0)=>{for(const s of[-1,1]){const y=-37-up-(s<0?e.bl:e.bR)*11;line(g,col,w,g=>{g.moveTo(9*s,y+e.ba*8);g.quadraticCurveTo(22*s,y-7,34*s,y-e.ba*5+3)})}};
const wig=(g,c,e)=>{if(!c||!c.hf)return;c.hf(g,e,t);c.gl(g,e,t)};
const heads={
 raccoons(g,e){for(const s of[-1,1]){dot(g,"#4a4350",44*s,-46,19,21,s*.4);dot(g,s<0?"#b08a92":"#d9b0b0",44*s,-44,10,12,s*.4)}fill(g,"#8d8794",g=>{g.moveTo(-66,4);g.bezierCurveTo(-62,-72,62,-72,66,4);g.quadraticCurveTo(50,34,18,48);g.quadraticCurveTo(0,56,-18,48);g.quadraticCurveTo(-50,34,-66,4)});fill(g,"#b7b1bd",g=>{g.moveTo(6,-54);g.bezierCurveTo(52,-54,64,-28,66,4);g.quadraticCurveTo(50,34,18,48);g.quadraticCurveTo(44,0,6,-54)});
  fill(g,"#fff6ea",g=>{for(const s of[-1,1]){g.moveTo(5*s,-36);g.quadraticCurveTo(34*s,-46,56*s,-14);g.quadraticCurveTo(62*s,14,34*s,20);g.lineTo(6*s,14)}g.ellipse(0,28,26,20,0,0,T)});fill(g,"#3a3342",g=>{for(const s of[-1,1]){g.moveTo(4*s,-22);g.quadraticCurveTo(24*s,-36,46*s,-16);g.quadraticCurveTo(58*s,8,44*s,14);g.quadraticCurveTo(18*s,12,4*s,-4)}});fill(g,"#3a3342",g=>{g.moveTo(-5,-52);g.lineTo(5,-52);g.lineTo(3,-14);g.lineTo(-3,-14)});
  eyesOn(g,"#3a3342",e);mouthOn(g,e,36,null,.8);dot(g,INK,0,15,11,8);dot(g,"#fff",3,12,3,2);line(g,"#fff6ea",2,g=>{for(const s of[-1,1])for(const y of[-5,3]){g.moveTo(22*s,24+y*.6);g.lineTo(62*s,20+y*2)}})},
 vampire(g,e){for(const s of[-1,1])fill(g,s<0?"#93a6b5":"#cfdde2",g=>{g.moveTo(40*s,-18);g.lineTo(76*s,-40);g.quadraticCurveTo(66*s,6,42*s,14)});fill(g,"#dfeaea",g=>headPath(g,{tw:49,jw:32,hh:140}));clip(g,g=>headPath(g,{tw:49,jw:32,hh:140}),g=>fill(g,"#a5b8c4",g=>{g.moveTo(-80,-110);g.lineTo(-26,-110);g.quadraticCurveTo(-20,10,-6,90);g.lineTo(-80,90)}));fill(g,"#2a1236",g=>{g.moveTo(-50,-2);g.bezierCurveTo(-62,-108,62,-108,50,-2);g.quadraticCurveTo(44,-42,26,-52);g.lineTo(0,-28);g.lineTo(-26,-52);g.quadraticCurveTo(-44,-42,-50,-2)});line(g,"#6d4a86",4,g=>{g.moveTo(8,-72);g.quadraticCurveTo(34,-68,42,-36)});
  eyesOn(g,"#a5b8c4",e);browsOn(g,"#2a1236",e,6);dot(g,"#a5b8c4",0,12,7,6);mouthOn(g,e,42,"#a3203f");for(const s of[-1,1])fill(g,"#fff",g=>{const y=41-e.c*3;g.moveTo(10*s-5,y);g.lineTo(10*s+5,y);g.lineTo(10*s,y+15)});line(g,"#a5b8c4",1.5,g=>{for(const s of[-1,1]){g.moveTo(10*s-5,44);g.lineTo(10*s,57);g.lineTo(10*s+5,44)}})},
 ghost(g,e){fill(g,"#c9ece6",g=>{g.moveTo(-56,58);g.bezierCurveTo(-66,-92,66,-92,56,58);for(let i=0;i<4;i++)g.quadraticCurveTo(42-i*28,i%2?46:74,28-i*28,58)});fill(g,"#f4fffb",g=>{g.moveTo(-8,58);g.bezierCurveTo(-34,-30,-20,-62,0,-54);g.bezierCurveTo(52,-60,58,10,56,58);g.quadraticCurveTo(42,74,28,58);g.quadraticCurveTo(14,46,0,58)});eyesOn(g,"#9fd3cb",e);browsOn(g,"#5a9d97",e,5);mouthOn(g,e,32);for(const s of[-1,1])dot(g,"#ff9db0aa",36*s,16,9,6)},
 robot(g,e){line(g,"#51626e",6,g=>{g.moveTo(0,-60);g.lineTo(0,-84)});dot(g,sin(t*6)>0?"#ff5b7f":"#ffd0d8",0,-90,9);for(const s of[-1,1])box(g,s<0?"#51626e":"#7f97a5",s*62-8,-22,16,34);fill(g,"#7f97a5",g=>rr(g,-60,-62,120,120,22));fill(g,"#b9cad4",g=>rr(g,-26,-62,86,120,22));fill(g,"#e6f0f4",g=>rr(g,34,-52,16,100,8));fill(g,INK,g=>rr(g,-48,-38,96,42,14));for(const s of[-1,1]){const o=max(2,15*cl(s<0?e.ol:e.or,0,1.2)*(1-e.lid*.6));box(g,"#8ff0e0",21*s-13+e.px*5,-17-o+e.py*4,26,o*2);box(g,"#fff",21*s+3+e.px*5,-17-o+3+e.py*4,5,min(6,o))}
  fill(g,INK,g=>rr(g,-34,16,68,26,8));line(g,"#8ff0e0",4,g=>{for(let i=0;i<=16;i++){const x=-28+i*3.5,y=29+sin(i*1.3+t*20)*e.o*13-e.c*(abs(i-8)-4)*.8;i?g.lineTo(x,y):g.moveTo(x,y)}});for(const[x,y]of[[-52,-54],[52,-54],[-52,50],[52,50]])dot(g,"#51626e",x,y,3.6)},
 mermaid(g,e){for(const s of[-1,1])fill(g,s<0?"#d0486c":"#ff7f95",g=>{g.moveTo(44*s,-20);g.quadraticCurveTo(76*s,-50,88*s,-34);g.quadraticCurveTo(76*s,-22,88*s,-10);g.quadraticCurveTo(74*s,-4,80*s,14);g.quadraticCurveTo(58*s,14,44*s,10)});fill(g,"#159a94",g=>{g.moveTo(-58,50);g.bezierCurveTo(-86,-100,86,-100,58,50);g.quadraticCurveTo(70,70,50,74);g.lineTo(-50,74);g.quadraticCurveTo(-70,66,-58,50)});fill(g,"#93dccb",g=>headPath(g,{tw:49,jw:40,hh:126}));clip(g,g=>headPath(g,{tw:49,jw:40,hh:126}),g=>fill(g,"#4fa8a3",g=>{g.moveTo(-80,-110);g.lineTo(-26,-110);g.quadraticCurveTo(-22,10,-8,90);g.lineTo(-80,90)}));fill(g,"#22bdb0",g=>{g.moveTo(-52,8);g.bezierCurveTo(-66,-90,66,-90,52,8);g.quadraticCurveTo(48,-40,10,-50);g.quadraticCurveTo(-40,-44,-52,8)});line(g,"#8ff0e0",4,g=>{g.moveTo(16,-66);g.quadraticCurveTo(42,-56,48,-24)});put(g,-32,-50,-.3,1,g=>{fill(g,"#ff9a4a",g=>{for(let i=0;i<10;i++){const a=i*T/10-PI/2,r=i%2?9:21;g.lineTo(cos(a)*r,sin(a)*r)}});dot(g,"#ffd27a",0,0,5)});eyesOn(g,"#4fa8a3",e);browsOn(g,"#0e6f72",e,5);dot(g,"#4fa8a3",0,10,7,5);mouthOn(g,e,36,"#ff5b7f");for(const[x,y]of[[-36,12],[-30,18],[34,12],[40,18]])dot(g,"#d3fff0",x,y,2.5)},
 traveller(g,e){fill(g,"#e9a878",g=>headPath(g,{tw:48,jw:40,hh:124}));clip(g,g=>headPath(g,{tw:48,jw:40,hh:124}),g=>fill(g,"#b76a56",g=>{g.moveTo(-80,-110);g.lineTo(-24,-110);g.quadraticCurveTo(-20,10,-6,90);g.lineTo(-80,90)}));fill(g,"#5b3a2a",g=>{g.moveTo(-50,0);g.bezierCurveTo(-58,-84,58,-84,50,0);g.quadraticCurveTo(40,-40,0,-46);g.quadraticCurveTo(-40,-40,-50,0)});eyesOn(g,"#b76a56",e);browsOn(g,"#5b3a2a",e);dot(g,"#b76a56",0,10,8,6);mouthOn(g,e,36);for(const s of[-1,1]){line(g,"#c98b34",5,g=>g.arc(21*s,-52,17,0,T));dot(g,"#9fe3dd",21*s,-52,14)}line(g,"#5a2340",5,g=>{g.moveTo(-50,-44);g.lineTo(-38,-50);g.moveTo(50,-44);g.lineTo(38,-50)})},
 alien(g,e){for(const s of[-1,1]){line(g,"#4f9f4c",6,g=>{g.moveTo(18*s,-52);g.quadraticCurveTo(26*s,-84,42*s,-88+sin(t*5+s)*4)});dot(g,"#ffd27a",42*s,-88+sin(t*5+s)*4,9)}fill(g,"#57ab52",g=>{g.moveTo(0,58);g.bezierCurveTo(-30,50,-74,10,-62,-26);g.bezierCurveTo(-48,-72,48,-72,62,-26);g.bezierCurveTo(74,10,30,50,0,58)});fill(g,"#8ede72",g=>{g.moveTo(8,54);g.bezierCurveTo(-10,10,-8,-50,14,-60);g.bezierCurveTo(48,-56,60,-34,62,-24);g.bezierCurveTo(72,10,34,46,8,54)});eyesOn(g,"#3f8a45",e,0,1.35,1.12);dot(g,INK,0,-41,14,13);dot(g,"#fff",0,-41,11,10);dot(g,INK,e.px*4,-41+e.py*3,5.5);mouthOn(g,e,36,null,.85)},
 moon(g,e){dot(g,"#e9cf9d",0,0,68);clip(g,g=>g.arc(0,0,68,0,T),g=>{dot(g,"#fff6d8",10,-6,68);for(const[x,y,r]of[[-44,-34,12],[46,-40,9],[-50,26,9],[52,24,13],[-14,-54,7],[12,58,10]]){dot(g,"#e9cf9d",x,y,r);dot(g,"#f6e3b4",x+2,y+2,r*.7)}});eyesOn(g,"#e9cf9d",e);browsOn(g,"#c9a866",e,5);dot(g,"#ff9d8066",-36,16,12,8);dot(g,"#ff9d8066",36,16,12,8);mouthOn(g,e,32)},
 scarecrow(g,e){line(g,"#e2b04a",5,g=>{for(let i=0;i<11;i++){const x=-44+i*9;g.moveTo(x*.8,46);g.lineTo(x*1.3,74+hash(i)*14)}});fill(g,"#b98a52",g=>rr(g,-52,-58,104,112,34));fill(g,"#dfb77c",g=>rr(g,-20,-58,72,112,32));line(g,"#a87840",2,g=>{for(let i=-3;i<5;i++){g.moveTo(-46,i*14-4);g.lineTo(48,i*14)}});box(g,"#c8504a",26,-2,22,20);line(g,"#fff1dc",2.4,g=>{for(const[x,y]of[[24,2],[24,12],[48,2],[48,12]]){g.moveTo(x-4,y);g.lineTo(x+4,y+2)}});eyesOn(g,"#b98a52",e);browsOn(g,"#7a4a2c",e);poly(g,"#e8734a",-8,2,10,4,1,20);mouthOn(g,e,34);if(e.o<.1)line(g,"#4a1030",3,g=>{for(let i=-2;i<3;i++){g.moveTo(i*9,28);g.lineTo(i*9,42)}});
  fill(g,"#c98b34",g=>g.ellipse(0,-50,82,14,0,0,T));fill(g,"#e8b65a",g=>{g.moveTo(-44,-52);g.quadraticCurveTo(-28,-118,10,-120);g.quadraticCurveTo(34,-104,46,-52)});box(g,"#c8504a",-42,-66,86,12);line(g,"#c98b34",2.5,g=>{for(let i=0;i<4;i++){g.moveTo(-30+i*20,-70);g.lineTo(-10+i*10,-110)}})},
 bees(g,e){for(const s of[-1,1])dot(g,"#ffffffd8",30*s,-46+sin(t*40)*3,30,20,s*-.6);dot(g,"#e09a2a",0,0,60,52);clip(g,g=>g.ellipse(0,0,60,52,0,0,T),g=>{dot(g,"#ffd24a",10,-6,58,50);for(const x of[-54,44])box(g,INK,x,-60,16,120)});line(g,INK,5,g=>{for(const s of[-1,1]){g.moveTo(14*s,-46);g.quadraticCurveTo(18*s,-70,32*s,-72)}});dot(g,INK,32,-72,6);dot(g,INK,-32,-72,6);eyesOn(g,"#e09a2a",e);browsOn(g,INK,e,5);mouthOn(g,e,26)},
 person(g,e){fill(g,"#7a5a4a",g=>{g.moveTo(-56,34);g.bezierCurveTo(-70,-94,70,-94,56,34)});fill(g,"#eab38e",g=>headPath(g,{tw:47,jw:40,hh:120}));clip(g,g=>headPath(g,{tw:47,jw:40,hh:120}),g=>fill(g,"#c07f68",g=>{g.moveTo(-80,-110);g.lineTo(-24,-110);g.quadraticCurveTo(-20,10,-6,90);g.lineTo(-80,90)}));fill(g,"#93705c",g=>{g.moveTo(-50,-4);g.bezierCurveTo(-58,-84,58,-84,50,-4);g.quadraticCurveTo(30,-44,-10,-44);g.quadraticCurveTo(-42,-36,-50,-4)});eyesOn(g,"#c07f68",e);browsOn(g,"#6b4a3c",e);dot(g,"#c07f68",0,10,8,6);mouthOn(g,e,36)}
};
/* field guide pictures */
const ICBG={raccoons:"#e8a24a",vampire:"#8f2350",ghost:"#2b6f7a",robot:"#f2b8a0",mermaid:"#ffd9a8",traveller:"#5a8f8a",alien:"#3a2a66",moon:"#26306e",scarecrow:"#7fb6a8",bees:"#8fd0c0",person:"#d8c4b8",unknown:"#e6b9a4"};
const icon=(k,z=54)=>{const c=document.createElement("canvas"),q=2;c.width=c.height=z*q;c.style.width=c.style.height=z+"px";const g=c.getContext("2d");g.scale(z*q/108,z*q/108);g.translate(54,54);g.beginPath();g.arc(0,0,52,0,T);g.clip();dot(g,ICBG[k]||"#d8c4b8",0,0,54);dot(g,"#ffffff22",16,-16,44);
 if(heads[k]){const s={scarecrow:.58,alien:.62,robot:.6,mermaid:.64,traveller:.72,person:.76}[k]||.68,y={scarecrow:14,alien:12,robot:10,moon:0,traveller:6,person:8}[k]??6;put(g,0,y,0,s,g=>heads[k](g,{...BASE,hap:0,br:0,c:.8,bl:.2,bR:.4}))}else word(g,"?",0,24,64,"#4a1636",{w:0});
 g.beginPath();g.arc(0,0,51,0,T);g.strokeStyle="#4a1636";g.lineWidth=4;g.stroke();return c};

/* ---------- the reveals ----------
   (g,k,S,E) around the shoulders. k 0..1 is the show, after that it goes on living. E={c disguise, e face, A seconds since it began}. .back is behind them, .front over the table */
const shake=k=>calm?0:sin(t*52)*7*cl(k/.14)*(k<.2?1:0);
/* the coat swings open like a pair of doors and falls off */
const coatOff=(g,c,e,q)=>{if(q<=0||q>=1)return;for(const s of[-1,1])fade(g,1-cl((q-.7)/.3),g=>put(g,s*(26+q*150),q*q*150-sin(q*PI)*40,s*q*1.1,1,g=>{clip(g,g=>g.rect(s<0?-140:0,-130,140,200),g=>figure(g,c,e,t,{head:false}))}))};
const flyHead=(g,c,e,q)=>{if(q<=0||q>=1)return;fade(g,1-cl((q-.75)/.25),g=>figure(g,c,e,t,{body:false,hx:q*150,hy:-sin(q*PI)*110+q*q*150,hr:q*5}))};
const rays=(g,k,c="#fff1dc")=>{const q=es(k,.1,.4)*(1-es(k,.8,1));if(q>.01)fade(g,q*.5,g=>{for(let i=0;i<14;i++){const a=i*T/14+t*.25;fill(g,c,g=>{g.moveTo(0,-140);g.lineTo(cos(a)*420,-140+sin(a)*420);g.lineTo(cos(a+.2)*420,-140+sin(a+.2)*420)})}})};
const scared=(e,o={})=>({...e,ol:1.3,or:1.3,pup:.55,bl:1.2,bR:1.2,c:-.4,mw:14,lid:0,...o});
const paw=(g,x,y,r=13,c="#3a3342")=>{dot(g,c,x,y,r,r*.85);line(g,c,5,g=>{for(const a of[-2.1,-1.57,-1.04]){g.moveTo(x,y);g.lineTo(x+cos(a)*r*1.25,y+sin(a)*r*1.25)}})};
const PK=k=>pop(cl(k));
const reveals={
 /* the coat was never buttoned to anything */
 raccoons(g,k,S,{c,e}){if(k<.2){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}const q=seg(k,.2,.5),b=PK(seg(k,.22,.6)),w=sin(t*2.3)*.05*b;
  const one=(x,y,s,f,E)=>put(g,x,y,f,s,g=>{fill(g,"#8d8794",g=>{g.moveTo(-50,120);g.bezierCurveTo(-60,40,-36,30,0,30);g.bezierCurveTo(36,30,60,40,50,120)});dot(g,"#cfc9d2",6,96,27,42);heads.raccoons(g,E)});
  put(g,0,0,w*.4,1,g=>{put(g,-64,6,sin(t*4)*.2-.5,1,g=>{for(let i=0;i<6;i++)dot(g,i%2?"#3a3342":"#a49eab",-i*13,-i*i*1.6,17-i,15-i)});
   put(g,0,-222+(1-b)*90,w*4,1,g=>{one(0,0,.72,-w*3,e);put(g,0,-4,-w*3,.9,g=>wig(g,c,e))});
   put(g,0,-146+(1-b)*60,w*2,1,g=>{one(0,0,.7,-w*2,{...e,c:1,o:.55,hap:1,ol:0,or:0});for(const s of[-1,1]){const u=sin(t*8+s)*12;limb(g,s<0?"#6f6977":"#8d8794",s*30,56,11,s*84,14+u,9);paw(g,s*88,8+u)}});
   one(2,-52,.74,w,scared(e,{px:sin(t*1.7)>0?1:-1,o:.35}))});coatOff(g,c,e,q)},
 /* the cape, the thunder, the salad */
 vampire(g,k,S,{c,e,A}){if(k<.2){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}const w=PK(seg(k,.22,.5)),f=1+.05*sin(t*2),W=170*w*f;
  for(const s of[-1,1]){const p=g=>{g.moveTo(0,-108);g.quadraticCurveTo(s*W*.5,-200*w,s*W,-190*w-8);g.quadraticCurveTo(s*W*.9,-130,s*W*.98,-76);g.quadraticCurveTo(s*W*.76,-80,s*W*.72,-26);g.quadraticCurveTo(s*W*.5,-36,s*W*.42,44);g.lineTo(0,44)};fill(g,"#1f0d2c",p);put(g,0,-4,0,[.9,.93],g=>fill(g,s<0?"#8f1d3e":"#d3294c",p));line(g,"#1f0d2c",3,g=>{g.moveTo(s*20,-96);g.lineTo(s*W*.72,-34);g.moveTo(s*20,-100);g.lineTo(s*W*.9,-84)})}
  coat(g,"#2a1236","#1a0922","#6d4a86",74);fill(g,"#fff6ea",g=>{g.moveTo(-22,-108);g.lineTo(22,-108);g.lineTo(0,-20)});for(const s of[-1,1])fill(g,s<0?"#8f1d3e":"#d3294c",g=>{g.moveTo(14*s,-92);g.lineTo(34*s,-176);g.quadraticCurveTo(92*s,-160,78*s,-90)});
  put(g,e.x+e.hx,-196+e.hy,e.tilt,1,g=>{heads.vampire(g,e);c.gl(g,e,t)});
  const T0=PK(seg(k,.55,.78));if(T0>0)put(g,0,-40+(1-T0)*110,sin(t*1.5)*.05,1.1,g=>{dot(g,"#a3203f",0,0,40,35);dot(g,"#e8433f",5,-3,35,31);dot(g,"#ff9a86",18,-15,7,5);fill(g,"#3f8f72",g=>{for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.62;g.moveTo(-5,-30);g.lineTo(cos(a)*24,-32+sin(a)*13+6);g.lineTo(5,-30)}});for(const x of[-9,5])dot(g,"#5a0f24",x,0,3.6);line(g,"#fff",5,g=>{g.moveTo(14,-22);g.lineTo(30,-66);g.lineTo(40,-70)});for(const s of[-1,1])line(g,"#dfeaea",11,g=>{for(const y of[-6,6]){g.moveTo(s*40,y);g.lineTo(s*26,y+2)}})});
  for(let i=0;i<4;i++){const q=(A*.32+i*.25)%1,x=(i%2?1:-1)*(30+q*170),y=-210-q*150+sin(t*4+i)*10,u=sin(t*20+i)*9;fade(g,sin(q*PI),g=>{dot(g,"#1f0d2c",x,y,6);fill(g,"#1f0d2c",g=>{for(const s of[-1,1]){g.moveTo(x,y-4);g.quadraticCurveTo(x+s*12,y-14-u,x+s*26,y-4-u);g.quadraticCurveTo(x+s*16,y+1,x+s*12,y+6);g.quadraticCurveTo(x+s*7,y+1,x,y+5)}})})}},
 /* finds out at the same moment you do */
 ghost(g,k,S,{c,e,A}){const q=es(k,.12,.5),up=q*(46+sin(t*1.8)*8),see=k>.42&&k<.92;const E=see?scared(e,{px:.8,py:.9,o:.5}):e;
  if(q>.05)halo(g,"214,255,246",0,-140,230*q,.6);
  sheet(g=>{put(g,0,-up,sin(t*1.2)*.04*q,1,g=>{if(q>.02)fill(g,"#dff7f0",g=>{const b=30;g.moveTo(-c.s,-40);g.lineTo(-c.s*.9,b);for(let i=0;i<5;i++){const x=-c.s*.9+(i+1)*c.s*.36;g.quadraticCurveTo(x-c.s*.18,b+(i%2?-6:34)+sin(t*4+i)*6,x,b+sin(t*3+i)*4)}g.lineTo(c.s,-40)});figure(g,c,E,t,{body:true})});g.globalCompositeOperation="source-atop";fade(g,q*.52,g=>fill(g,"#e6fff8",g=>g.rect(-240,-440,480,520)));g.globalCompositeOperation="destination-out";if(q>.5)fill(g,"#000",g=>{g.moveTo(-240,60);g.lineTo(-240,34-up);for(let i=0;i<=12;i++)g.lineTo(-240+i*40,24-up+(i%2?16:-6)+sin(t*4+i)*5);g.lineTo(240,60)})});
  fade(g,1-q*.07,stampS);
  if(q>.4){const hy=-104-up+sin(t*3)*4;fade(g,.85,g=>{limb(g,"#dff7f0",c.s*.7,-52-up,15,96,hy+34,11);for(let i=0;i<4;i++)limb(g,"#f4fffb",96,hy+28,7,86+i*9,hy+2+abs(i-1.5)*4,5)})}
  /* the carnation goes straight through */
  if(k>.45){const f=((A-1.2)/2.2)%1,y=mix(-110,40,f*f);fade(g,sin(f*PI),g=>carnation(g,96,y-up,.9,1,f*3))}},
 /* the face is a door. There is toast */
 robot(g,k,S,{c,e,A}){const q=es(k,.18,.5);if(k<.18){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}
  put(g,0,0,0,1,g=>{figure(g,c,e,t,{head:false});const m=PK(seg(k,.5,.75));fill(g,INK,g=>rr(g,-34*m-2,-86,68*m+4,76,10));if(m>.5){fill(g,"#7f97a5",g=>rr(g,-31,-83,62,70,8));for(let i=0;i<3;i++)dot(g,floor(t*3)%3==i?"#ffd27a":"#51626e",-18+i*18,-70,6);line(g,"#8ff0e0",4,g=>{for(let i=0;i<9;i++)g.lineTo(-24+i*6,-46+sin(t*9+i)*6)});word(g,"2.1",0,-20,17,"#fff",{line:INK,w:4})}});
  box(g,"#51626e",-13,-150,26,54);line(g,"#b9cad4",4,g=>{for(const y of[-142,-128,-114]){g.moveTo(-12,y);g.lineTo(12,y)}});
  put(g,e.hx,-200+e.hy,e.tilt,1,g=>{const b=PK(seg(k,.5,.8)),j=(sin(t*7)*5+12)*b;
   if(k>.5){const f=((A-1.45)*.42)%1,y=-60-sin(cl(f*1.6)*PI)*94;put(g,-30,y,f*5,1,g=>{fill(g,"#b3713a",g=>rr(g,-17,-17,34,34,8));fill(g,"#f2cf96",g=>rr(g,-12,-12,24,24,5));heart(g,"#b3713a",0,0,7)})}
   heads.robot(g,e);line(g,"#51626e",4,g=>{for(let i=0;i<=14;i++)g.lineTo((i%2?9:-9),-60-j*i/14*2.4)});put(g,0,-26-j*2.4,sin(t*7)*.05,.86,g=>c.hf(g,e,t))});
  if(q<1)fade(g,1-seg(k,.44,.5),g=>put(g,-c.tw*q*1.5,0,-q*.25,1,g=>figure(g,c,e,t,{body:false,hs:[max(.1,cos(q*1.5)),1]})))},
 /* one big wave, one big tail, two shoes full of sea */
 mermaid(g,k,S,{c,e}){if(k<.2){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}
  const sc=(g,W)=>{fill(g,"#159a94",g=>torso(g,W));clip(g,g=>torso(g,W),g=>{for(let j=0;j<8;j++)for(let i=-6;i<7;i++)line(g,"#5fe0cd",2.5,g=>{const x=i*17+(j%2?8:0),y=-92+j*17;g.moveTo(x+8,y);g.arc(x,y,8,0,PI)})})};fill(g,"#4fa8a3",g=>{g.moveTo(-18,-90);g.lineTo(-17,-146);g.lineTo(17,-146);g.lineTo(18,-90)});sc(g,72);for(const s of[-1,1])limb(g,s<0?"#4fa8a3":"#93dccb",s*62,-54,15,s*78,24,12);line(g,"#ffd27a",3,g=>{g.moveTo(-26,-104);g.quadraticCurveTo(0,-56,26,-104)});for(let i=-3;i<4;i++)dot(g,"#fff6ea",i*8,-80+(-i*i)*2,4.5);
  put(g,e.x+e.hx,-196+e.hy,e.tilt,1,g=>{heads.mermaid(g,e);c.gl(g,e,t)});coatOff(g,c,e,seg(k,.2,.5))},
 /* dressed for the period. All of them */
 traveller(g,k,S,{c,e}){const n=floor(cl((k-.15)/.6)*6.01),p=k<.15?0:1;figure(g,c,e,t);if(!p)return;
  clip(g,g=>torso(g,c.s),g=>{const B=[["#fff1dc",g=>{for(let i=0;i<9;i++)dot(g,"#d9b6a8",-c.s+14+(i%2)*9,-90+i*15,4)}],["#7d8b98",g=>line(g,"#dfe8ee",3,g=>{for(let y=-100;y<50;y+=14){g.moveTo(-60,y);g.lineTo(0,y+5)}})],["#e23a78",g=>{for(let i=0;i<40;i++)box(g,hash(i+floor(t*4))>.5?"#ffd27a":"#ff9db0",hash(i)*60,-100+hash(i+7)*140,7,7)}],["#5a8f8a",g=>{line(g,"#ffd27a",3,g=>{for(let y=-100;y<50;y+=20){g.moveTo(30,y);g.lineTo(100,y+20)}})}]];B.forEach(([f,d],i)=>{if(n<=i)return;const w=c.s/2;clip(g,g=>g.rect(-c.s+i*w,-120,w,170),g=>{fill(g,f,g=>g.rect(-140,-120,280,170));d(g)})})});
  if(n>1){for(let i=0;i<11;i++){const a=PI*i/10;dot(g,i%2?"#fff":"#ead9d4",cos(a)*50,-100+sin(a)*17,13,11)}}
  put(g,e.x+e.hx,-196+e.hy,e.tilt,1,g=>{g.translate(0,-54);g.scale(.82,.82);let y=0;const sw=i=>sin(t*2+i*.7)*i*3.4,put1=(i,f)=>{if(n<i)return;const d=PK(seg(k,.15+i*.1,.3+i*.1));put(g,sw(i),y-(1-d)*160,sw(i)*.012,1,f);};
   put1(1,g=>{fill(g,"#c98b34",g=>g.ellipse(0,-6,62,12,0,0,T));fill(g,"#ffd27a",g=>{g.moveTo(-38,-8);g.lineTo(-44,-40);g.lineTo(-20,-24);g.lineTo(0,-46);g.lineTo(20,-24);g.lineTo(44,-40);g.lineTo(38,-8)});for(const x of[-22,0,22])dot(g,"#e23a78",x,-15,5)});y-=36;
   put1(2,g=>{dot(g,INK,0,0,52,9);fill(g,INK,g=>g.rect(-32,-52,64,52));box(g,"#e0486a",-32,-15,64,10);box(g,"#6d4a86",14,-52,9,37)});y-=50;
   put1(3,g=>{fill(g,"#7d8b98",g=>{g.moveTo(-34,2);g.bezierCurveTo(-36,-46,36,-46,34,2)});for(const s of[-1,1])fill(g,"#fff1dc",g=>{g.moveTo(30*s,-8);g.quadraticCurveTo(62*s,-8,58*s,-38);g.quadraticCurveTo(46*s,-22,28*s,-22)});box(g,"#51626e",-36,-6,72,9)});y-=34;
   put1(4,g=>{for(const s of[-1,1])poly(g,s<0?"#1d7a80":"#59bdb6",0,-2,30*s,-2,0,-44);line(g,"#ffd27a",3,g=>{g.moveTo(0,-42);g.lineTo(0,-62)});put(g,0,-60,sin(t*14)*.0,[cos(t*16),1],g=>fill(g,"#e0486a",g=>g.ellipse(0,0,26,5,0,0,T)))})});
  if(k>.55){const f=(t*3)%T;put(g,-c.s+8,-6,sin(t*3)*.3,1,g=>{line(g,"#ffd27a",3,g=>{g.moveTo(0,-34);g.lineTo(0,0)});dot(g,"#c98b34",0,16,19);dot(g,"#fff6ea",0,16,14);line(g,INK,3,g=>{g.moveTo(0,16);g.lineTo(cos(f)*10,16+sin(f)*10);g.moveTo(0,16);g.lineTo(cos(-f*5)*7,16+sin(-f*5)*7)})})}},
 /* the driver */
 alien(g,k,S,{c,e}){if(k<.18){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}const q=pop(seg(k,.2,.45)),u=PK(seg(k,.42,.68)),dead={...e,ol:.8,or:.8,lid:.25,px:0,py:0,bl:0,bR:0,ba:0,c:.6,hap:0,tilt:sin(t*2.6)*.06,hx:0,hy:0,sw:0};
  put(g,0,0,0,1,g=>{figure(g,c,dead,t,{head:false});put(g,0,-196+dead.br,dead.tilt,1,g=>{
   clip(g,g=>g.rect(-200,-46,400,260),g=>headOf(g,c,dead,t));fill(g,"#7f97a5",g=>g.ellipse(0,-46,c.tw+5,15,0,0,T));fill(g,INK,g=>g.ellipse(0,-46,c.tw-2,11,0,0,T));
   clip(g,g=>{g.rect(-200,-420,400,374);g.ellipse(0,-46,c.tw-2,11,0,0,PI)},g=>{put(g,0,-46+(1-u)*120,sin(t*2.6)*-.05,1,g=>{fill(g,"#57ab52",g=>{g.moveTo(-26,30);g.quadraticCurveTo(-28,-26,0,-26);g.quadraticCurveTo(28,-26,26,30)});for(const s of[-1,1]){const a=sin(t*(s<0?5:7)+s)*.35;line(g,"#51626e",5,g=>{g.moveTo(34*s,10);g.lineTo(34*s+sin(a)*32,-26)});dot(g,s<0?"#ff5b7f":"#ffd27a",34*s+sin(a)*32,-30,8);limb(g,s<0?"#57ab52":"#8ede72",20*s,-16,7,34*s+sin(a)*30,-22,6)}put(g,0,-66,0,.72,g=>heads.alien(g,e))})});
   line(g,"#b9cad4",5,g=>g.ellipse(0,-46,c.tw+2,13,0,0,PI));
   put(g,-c.tw-2,-48,-q*1.75,1,g=>{g.translate(c.tw+2,48);clip(g,g=>g.rect(-200,-260,400,212),g=>headOf(g,c,dead,t));fill(g,"#51626e",g=>g.ellipse(0,-48,c.tw,9*q,0,0,T))})})})},
 /* too big for the carriage and very pleased to be indoors */
 moon(g,k,S,{c,e}){if(k<.15){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}const q=PK(seg(k,.18,.55)),z=mix(.8,1.42,q);
  figure(g,c,e,t,{head:false});halo(g,"255,246,210",0,-190,250*q,.95);halo(g,"255,246,210",0,-190,150*q,.9);
  put(g,e.x+e.hx,-188+e.hy,e.tilt,z,g=>{put(g,-54,-46,-.75+sin(t*3)*.03,.8*seg(k,.5,.6),g=>{line(g,"#fff",3.5,g=>{g.moveTo(0,8);g.lineTo(0,-44)});fill(g,"#e8573f",g=>{const v=sin(t*5)*3;g.moveTo(0,-44);g.quadraticCurveTo(14,-50+v,30,-42);g.lineTo(30,-24);g.quadraticCurveTo(14,-30+v,0,-24)})});heads.moon(g,e);put(g,0,-46,0,.5,g=>c.hf(g,e,t));put(g,0,0,0,1,g=>c.gl(g,e,t));
   /* a small car goes round, still looking for the way home */const r=-PI/2+sin(t*.45)*.85+.45;put(g,cos(r)*69,sin(r)*69,r+PI/2,.62*seg(k,.6,.7),g=>{fill(g,"#7f97a5",g=>rr(g,-16,-16,32,9,3));line(g,"#51626e",3,g=>{g.moveTo(8,-16);g.lineTo(8,-28)});dot(g,"#fff1dc",10,-29,5,3);for(const x of[-11,0,11])dot(g,INK,x,-5,5)})});
  for(let i=0;i<4;i++){const a=t*(1.1+i*.2)+i*1.7,x=cos(a)*(118+i*9),y=-190+sin(a*1.3)*80;fade(g,q,g=>put(g,x,y,sin(t*3+i)*.4,1,g=>{const f=abs(sin(t*18+i));for(const s of[-1,1])dot(g,"#fff1dc",s*7*f,-2,8*f+1,7);line(g,"#8a5a4a",3,g=>{g.moveTo(0,-5);g.lineTo(0,6)})}))}},
 /* the bravest thing in the field is the bird */
 scarecrow(g,k,S,{c,e,A}){if(k<.18){put(g,shake(k),0,0,1,g=>figure(g,c,e,t));return}const q=PK(seg(k,.2,.42)),W=min(c.s+92*q,HW/FS-52),cr=seg(k,.6,.8),E=k>.6&&A<4.2?scared(e,{px:1,py:-.3,o:.15,sw:1}):e,A_=c.arm;
  line(g,"#8a5a34",15,g=>{g.moveTo(-W-22,-66);g.lineTo(W+22,-66);g.moveTo(0,-140);g.lineTo(0,60)});for(const s of[-1,1]){line(g,"#e2b04a",4.5,g=>{for(let i=0;i<9;i++){g.moveTo(s*W,-66+(i-4)*3);g.lineTo(s*(W+24+hash(i)*16),-66+(i-4)*9+sin(t*4+i)*2)}});limb(g,s<0?A_[1]:A_[0],s*(c.s-28),-62,A_[4]+3,s*W,-66,A_[4]);for(let i=0;i<3;i++)box(g,i%2?"#c8504a":"#ffd27a",s*(c.s+10+i*20)-6,-60+i%2*4,12,12);line(g,A_[1],5,g=>{for(let i=0;i<4;i++){const x=s*(c.s+8+i*20);g.moveTo(x,-48);g.lineTo(x+4,-34+hash(i)*10)}})}
  figure(g,c,e,t,{head:false});line(g,"#e2b04a",5,g=>{for(let i=0;i<13;i++){const x=-36+i*6;g.moveTo(x*.7,-104);g.lineTo(x*1.25,-82+hash(i)*12)}});put(g,e.x+e.hx,-196+e.hy+(1-q)*-60,E.tilt+(cr>0?-.08:0),1,g=>{heads.scarecrow(g,E);c.gl(g,E,t)});
  if(cr>0){const x=mix(260,W-6,ez(cr)),y=mix(-330,-84,ez(cr)),pat=A>3.4;put(g,x,y,0,1.1,g=>{const f=cr<1?sin(t*30)*22:0;fill(g,"#2a1c3c",g=>{g.moveTo(40,14);g.lineTo(18,-4);g.quadraticCurveTo(12,-34,-10,-36);g.quadraticCurveTo(-24,-34,-20,-16);g.quadraticCurveTo(-16,8,6,10)});dot(g,"#2a1c3c",-14,-32,15,14);poly(g,"#f2b04a",-27,-36,-27,-25,-46,-28+(pat?0:sin(t*8)*2));dot(g,"#fff",-17,-35,5);dot(g,INK,-18.500,-35,2.500);line(g,"#f2b04a",3.500,g=>{g.moveTo(0,8);g.lineTo(-2,18);g.moveTo(8,8);g.lineTo(8,18)});if(pat){const u=sin(t*6)*5;fill(g,"#4a3560",g=>{g.moveTo(4,-16);g.quadraticCurveTo(-30,-14+u,-62,-2+u);g.quadraticCurveTo(-30,10+u,6,2)})}else fill(g,"#4a3560",g=>{g.moveTo(-6,-14);g.quadraticCurveTo(14,-22-f,30,4-f);g.quadraticCurveTo(8,8,-6,-14)})})}
  if(q<1||k<.6)for(let i=0;i<14;i++){const a=i*T/14,r=q*150;line(g,"#e2b04a",4,g=>{g.moveTo(cos(a)*r,-100+sin(a)*r);g.lineTo(cos(a)*(r+16),-100+sin(a)*(r+16))})}},
 /* a moment, please, while we sort ourselves out */
 bees(g,k,S,{c,e,A}){const R=S.reveal;if(!R.pts){const q=document.createElement("canvas");q.width=110;q.height=150;const x=q.getContext("2d");x.setTransform(.36,0,0,.36,55,126);figure(x,c,{...BASE,hap:0,br:0},1,{});const d=x.getImageData(0,0,110,150).data;R.pts=[];for(let j=2;j<150;j+=5)for(let i=2+(j%2?2:0);i<110;i+=5){const n=(j*110+i)*4;if(d[n+3]>120)R.pts.push([(i-55)/.36,(j-126)/.36,d[n]*.3+d[n+1]*.59+d[n+2]*.11,random()*T])}}
  if(k<.24)fade(g,1-seg(k,.16,.24),g=>put(g,shake(k)*.8,0,0,1,g=>figure(g,c,e,t)));if(k<.12)return;
  const out=es(k,.2,.38)*(1-es(k,.42,.6)),hk=es(k,.42,.6)*(1-es(k,.74,.95)),N=R.pts.length,a0=cl((k-.12)/.1);
  fade(g,a0,g=>{R.pts.forEach(([x,y,l,p],i)=>{const a=i*2.399,r=60+130*Math.sqrt(i/N),h=i/N*T,m=.35+.65*((i*7)%10)/10,HX=16*sin(h)**3*7.5*m,HY=-150-(13*cos(h)-5*cos(2*h)-2*cos(3*h)-cos(4*h))*7.5*m;
    let X=x+sin(t*9+p)*2.4,Y=y+cos(t*8+p*2)*2.4;X=mix(X,cos(a+t*1.6)*r,out);Y=mix(Y,-150+sin(a+t*1.6)*r*.95,out);X=mix(X,HX,hk);Y=mix(Y,HY,hk);if(i==floor(N*.7)&&A<5.5)return;
    const f=sin(t*50+p)*2,d=l<105;g.fillStyle="#ffffffb8";g.beginPath();g.ellipse(X-1,Y-6,3.4,5+f*.5,.4,0,T);g.fill();g.fillStyle=d?"#5b2f14":l<165?"#e59a22":"#ffd24a";g.beginPath();g.ellipse(X,Y,8,6.2,.2,0,T);g.fill();g.fillStyle=d?"#e59a22":INK;g.fillRect(X-3,Y-5,2.4,10);g.fillRect(X+2,Y-5,2.4,10)})});
  const F=es(k,.86,1);if(F>0)fade(g,F,g=>put(g,e.hx,-196+e.hy,e.tilt,1,g=>{eyesOn(g,"#b8741f",e);browsOn(g,INK,e);mouthOn(g,e,c.my);c.gl(g,e,t)}));
  /* one of them is late, and sorry */if(k>=1&&A<5.6){const q=cl((A-3)/2.5);put(g,mix(230,40,ez(q)),mix(-300,-90,q)+sin(t*6)*14,0,.32,g=>heads.bees(g,{...BASE,hap:0,br:0,sw:1,bl:1,bR:1,c:-.2,o:.3}))}},
 /* ta-da */
 person(g,k,S,{c,e}){const n=k<.2?0:k<.4?1:k<.6?2:3;if(n<3){put(g,shake(k<.2?k:0),0,0,1,g=>figure(g,c,e,t))}else{figure(g,c,e,t);coat(g,"#9aa3b5","#6f778c","#c6cedb",c.s-6);fill(g,"#6f778c",g=>g.ellipse(0,-100,28,9,0,0,T));word(g,"JUST",0,-48,22,"#fff",{line:INK,w:4});word(g,"ME",0,-22,22,"#fff",{line:INK,w:4})}
  for(const[a,b]of[[.2,.42],[.4,.62],[.6,.85]])coatOff(g,c,e,seg(k,a,b));if(k>.7){const f=((t*.3)%1);put(g,60+sin(f*9)*20,mix(-300,30,f),f*7,1,g=>box(g,"#ff5b7f",-7,-4,14,8))}}
};
reveals.raccoons.front=g=>sticks(g,-126,-6,.8,1);
reveals.moon.back=(g,k)=>{const q=es(k,.12,.45);if(q<.01)return;fade(g,q*.78,g=>fill(g,"#1b1f56",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80)));fade(g,q,g=>{for(let i=0;i<34;i++)twinkle(g,"#fff6d8",-HW+hash(i+2)*HW*2,-H+60+hash(i+60)*(H-130),3+4*abs(sin(t*1.5+i)))})};
reveals.scarecrow.back=(g,k)=>rays(g,k,"#ffe39a");
for(const n of["raccoons","robot","alien","person","traveller"])reveals[n].back=(g,k)=>put(g,0,-60,0,1,g=>rays(g,k));
reveals.vampire.back=(g,k)=>{const q=es(k,.15,.3)*(1-es(k,.75,1));fade(g,q*.62,g=>fill(g,"#1d0a2c",g=>g.rect(-HW-20,-H-20,HW*2+40,H+80)));if(k>.28&&k<.44)line(g,"#fff1dc",7,g=>{g.moveTo(-120,-H+60);g.lineTo(-92,-H+120);g.lineTo(-116,-H+126);g.lineTo(-78,-H+200)})};
reveals.mermaid.front=(g,k,S,{A})=>{const q=PK(seg(k,.38,.62));if(k<.34)return;const w=sin(t*2.4)*.1;
 put(g,mix(300,112,q),18,w,1,g=>{const p=g=>{g.moveTo(-70,20);g.bezierCurveTo(-10,-46,44,-24,30,-120);g.lineTo(52,-122);g.bezierCurveTo(78,-10,40,34,-40,46)};fill(g,"#0e7f7c",p);clip(g,p,g=>{for(let j=0;j<12;j++)for(let i=0;i<9;i++)line(g,"#5fe0cd",2.4,g=>{const x=-66+i*17+(j%2?8:0),y=-120+j*14;g.moveTo(x+8,y);g.arc(x,y,8,0,PI)})});for(const s of[-1,1])fill(g,s<0?"#d0486c":"#ff7f95",g=>{g.moveTo(41,-112);g.bezierCurveTo(41+s*8,-150,41+s*48,-176,41+s*62,-168);g.quadraticCurveTo(41+s*46,-150,41+s*56,-134);g.quadraticCurveTo(41+s*36,-120,41,-112)});line(g,"#fff1dc",2.5,g=>{for(const s of[-1,1])for(const r of[24,40]){g.moveTo(41+s*6,-120);g.lineTo(41+s*r,-152+(r-24)*.6)}})});
 for(const s of[-1,1]){const x=-128+(s>0?52:0);put(g,x,8,s*.05,1,g=>{const f=(A*.9+(s>0?.4:0))%1;put(g,2,-30-sin(f*PI)*66,f*5-1,sin(f*PI)>.1?1:.01,g=>{fill(g,"#ff9a4a",g=>{g.moveTo(-14,0);g.quadraticCurveTo(0,-13,15,0);g.quadraticCurveTo(0,13,-14,0);g.lineTo(-25,-9);g.lineTo(-25,9)});dot(g,INK,8,-2,2.4)});fill(g,INK,g=>{g.moveTo(-15,-26);g.lineTo(9,-26);g.quadraticCurveTo(10,-12,26,-8);g.quadraticCurveTo(32,-2,29,6);g.lineTo(-15,6)});fill(g,"#8f3340",g=>g.rect(-15,2,45,6));dot(g,"#5cc3c6",-3,-26,12,4.5)})}
 if(k<.85){const f=seg(k,.36,.85);for(let i=0;i<22;i++){const a=-PI*(.05+.9*hash(i)),v=130+hash(i+5)*190;drop(g,cos(a)*v*f,-30+sin(a)*v*f+f*f*240,8*(1-f*.5))}}};

/* ---------- guests ---------- */
const guests={
 waiter:{key:"waiter",n:"One waiter",skin:"#b7b1bd",sh:"#8d8794",li:"#dcd7e0",tw:50,jw:30,hh:110,brow:"",bw:0,my:36,nose:"none",ears:false,neck:false,pitch:380,s:74,arm:["#2a1c3c","#1a1028","#5a4470","#fff6ea",16],back(){},front(g,e){},eyes(){},mouth(g,e){heads.raccoons(g,e);fill(g,INK,g=>rr(g,-34,-74,68,16,5));fill(g,"#c8395f",g=>rr(g,-26,-92,52,22,6))},
  wear(g,e){coat(g,"#2a1c3c","#1a1028","#5a4470",74);fill(g,"#fff6ea",g=>{g.moveTo(-24,-108);g.lineTo(24,-108);g.lineTo(18,40);g.lineTo(-18,40)});bow(g,"#c8395f","#8f2350");/* the other two are managing beautifully */put(g,0,-46,sin(t*3)*.1,.34,g=>heads.raccoons(g,{...e,px:sin(t*2)}));put(g,-3,6,-sin(t*2.4)*.1,.34,g=>heads.raccoons(g,scared(e,{px:-sin(t*1.6)})));put(g,-72,30,sin(t*5)*.2,.8,g=>{for(let i=0;i<5;i++)dot(g,i%2?"#3a3342":"#a49eab",-i*13,-i*i*2,15-i,13-i)})}},
 violin:{key:"violin",n:"The violinist",skin:"#e8a987",sh:"#b26a5c",li:"#ffd6b8",tw:42,jw:32,hh:150,brow:"#3b1f3a",bw:6,my:48,nose:"long",pitch:220,s:72,arm:["#31204a","#1f1433","#6a4f8a","#fff6ea",16],back(g){dot(g,"#3b1f3a",0,-44,52,46)},
  eyes(g,e){eyesOn(g,"#b26a5c",{...e,ol:.05,or:.05,hap:0})},front(g){fill(g,"#3b1f3a",g=>{g.moveTo(-46,-4);g.bezierCurveTo(-60,-96,60,-96,46,-4);g.quadraticCurveTo(30,-52,-6,-56);g.quadraticCurveTo(-38,-40,-46,-4)});line(g,"#3b1f3a",5,g=>{for(const s of[-1,1]){g.moveTo(2*s,33);g.quadraticCurveTo(14*s,28,25*s,37)}})},
  wear(g){coat(g,"#31204a","#1f1433","#6a4f8a",72);fill(g,"#fff6ea",g=>{g.moveTo(-20,-106);g.lineTo(20,-106);g.lineTo(0,-30)});bow(g,"#1f1433","#6a4f8a")},
  over(g,e){const b=sin(t*3.4)*30;put(g,-30,66,.5,1,g=>{fill(g,"#7a3020",g=>{g.ellipse(-26,0,25,20,0,0,T);g.ellipse(8,0,20,16,0,0,T);g.rect(-20,-10,24,20)});fill(g,"#b5522f",g=>{g.ellipse(-24,-3,20,15,0,0,T);g.ellipse(9,-3,15,11,0,0,T)});box(g,INK,14,-4,62,8);dot(g,INK,79,0,7);line(g,"#ffe3c0",1.6,g=>{g.moveTo(-34,-2);g.lineTo(70,-2);g.moveTo(-34,2);g.lineTo(70,2)});line(g,"#fff1dc",3.5,g=>{g.moveTo(-8+b*.2,-58+b);g.lineTo(-2-b*.2,56+b)});dot(g,"#e8a987",-3,52+b,11)});for(let i=0;i<2;i++){const f=(t*.4+i*.5)%1;fade(g,sin(f*PI),g=>{const x=50+f*30,y=20-f*90;dot(g,INK,x,y,7,5.5,-.3);line(g,INK,3.5,g=>{g.moveTo(x+6,y-2);g.lineTo(x+6,y-24);g.lineTo(x+16,y-19)})})}}}
};
const guestAt=(g,S)=>{if(!S.guest||!S.guestActor)return;const k=S.phase=="choose"||S.phase=="end"?1:pop(cl((t-(S.guestAt||0))/.6)),w=S.guest=="waiter",mine=S.date&&S.date.slots,x=w?mix(-HW-120,-min(HW*.6,150),k):mix(HW+130,min(HW*.7,175),k);put(g,x,w?-22:S.phase=="choose"?-96:-50,0,w?.74:.7,g=>{const a=S.guestActor;g.save();person(g,a.ch,a.e,t);g.restore()})};

/* ---------- a paper slip for what you noticed ---------- */
const slip=(g,txt,a,good)=>{const q=pop(cl(a/.25))*(1-es(a,1.9,2.2));if(q<=0)return;put(g,0,-H+92,-.02,q,g=>{g.font="700 17px Barlow,system-ui,sans-serif";const w=min(HW*2-24,g.measureText(txt).width+(good?52:28));fill(g,"#2a0f2e55",g=>rr(g,-w/2+3,-17,w,40,8));fill(g,"#fff6ea",g=>rr(g,-w/2,-20,w,40,8));if(good){dot(g,"#17686f",-w/2+20,0,12);line(g,"#fff",3.5,g=>{g.moveTo(-w/2+14,0);g.lineTo(-w/2+19,5);g.lineTo(-w/2+26,-5)})}g.fillStyle="#4a1636";g.textAlign="center";g.textBaseline="middle";g.fillText(txt,good?14:0,1,w-(good?44:16))})};

/* ---------- the whole picture ---------- */
const truthOf=(g,S,c,e,A,k)=>{const r=reveals[S.truth],E={c,e,A};return{back:()=>r.back&&seated(g,g=>{g.save();g.scale(1/FS,1/FS);g.translate(0,-FY);r.back(g,k,S,E);g.restore()}),mid:()=>seated(g,g=>{r(g,k,S,E);const a=S.date.actor;if(a.emo&&k>=1){g.translate(e.x+e.hx,e.y+e.hy);fx(g,c,a.emo.k,t-a.emo.at)}}),front:()=>r.front&&seated(g,g=>r.front(g,k,S,E))}};
const room=(g,S,heartK)=>{coast(g,S.hour||0);wallL(g);bulbs(g,heartK);if(HW>240){const P=[["hat","moon"],["antenna","bun"]];couple(g,-AW-122,P[0]);couple(g,AW+122,P[1])}for(const s of[-1,1])curtain(g,s,s*(min(AW,HW-6)+8),40)};
const props=(g,tq,busy)=>{const s=(t*.0),lean=calm?0:sin(t*.9)*.02;if(!busy){carafe(g,min(HW-34,150),-14,.82,{tilt:-tq*.9+lean,reach:tq,lean:0,mir:1});sticks(g,-min(HW-30,152),-12,.8)}};
const scene=(g,dt,S)=>{
 const ph=S.phase;room(g,S,S.heart||0);
 if(ph=="choose"||ph=="end"&&!S.date){guestAt(g,S);tableL(g);const L=S.res||[];if(ph=="choose"){L.forEach((r,i)=>{const n=L.length,x=(i-(n-1)/2)*min(HW*2/n,84),y=-34+(i%2?-52:0);if(i%2==0)return;row(g,r,x,y,i)});L.forEach((r,i)=>{if(i%2)return;row(g,r,(i-(L.length-1)/2)*min(HW*2/L.length,84),-26,i)})}else{wine(g,40,0,.95,{level:.3});candle(g,-50,2,.95)}return}
 if(!S.date){tableL(g);vase(g,-70,2,1,.8+.2*sin(t));candle(g,8,4,1.05);wine(g,78,2,1,{level:.6,tilt:sin(t)*.04});sticks(g,-138,0,.85);guestAt(g,S);return}
 const B=body(g,S,dt),tq=B.id=="tilt"?B.q:0,RV=S.reveal,T_=RV&&RV.right?truthOf(g,S,B.c,B.e,t-RV.at,RV.k):null,busy=S.truth=="mermaid";
 if(T_)T_.back();if(S.guest=="violin")guestAt(g,S);
 if(T_)T_.mid();else B.back(g);
 tableL(g);if(tq){put(g,min(HW-34,150),0,0,[-1,1],g=>carafe(g,0,-14,.9,{tilt:.9*tq,reach:tq}));sticks(g,-min(HW-30,152),-12,.8)}else props(g,0,busy);
 if(!T_)B.arms(g);
 if(S.guest=="waiter")guestAt(g,S);
 if(!busy){const p=S.bellAt&&t-S.bellAt<2.2?1:0;if(p)callbell(g,-66,12,1.25,cl(2.2-(t-S.bellAt)));else candle(g,-min(HW*.42,92),10,.86,1,tq*2);if(tq)wine(g,84,10,1,{level:.7,tilt:-.5*tq,reach:tq,dir:-1});else wine(g,84,10,.9,{level:.62,tilt:sin(t*1.1)*.05})}
 if(T_)T_.front();else B.front(g);
 if(S.sound){const a=t-S.sound.at,q=pop(cl(a/.2))*(1-es(a,2,2.3)),s=S.sound.word,z=min(30,HW*2.6/s.length+8);if(q>0)for(const d of[1,-1])if(d>0)word(g,s,sin(t*9)*3,-H+(H>425?112:118)+sin(t*7)*3,z*q+.1,"#fff1dc",{r:-.05+sin(t*6)*.02});
  if(q>0)line(g,"#fff1dc",4,g=>{for(const s of[-1,1])for(let i=0;i<3;i++){const r=118+i*15+sin(t*20)*3;g.moveTo(cos(s*.28+(s<0?PI:0))*0+s*cos(.32)*r,-236-sin(.32)*r);s<0?g.arc(0,-236,r,PI+.32,PI-.32,true):g.arc(0,-236,r,-.32,.32)}})}
 if(S.noticed&&t-S.noticed.at<2.3)slip(g,S.noticed.text,t-S.noticed.at,true);else if(S.stared&&t-S.stared.at<2.3)slip(g,"Nothing there. They saw you staring.",t-S.stared.at);
 else if(S.stop===0&&S.live&&!S.live.noted&&t-S.live.at>.7&&/reply|clue/.test(ph)){const a=t-S.live.at;if(a<9)slip(g,"Was that odd? Tap them to write it down",min(a-.7,1))}
};
const row=(g,r,x,y,i)=>{const c=cast[r.disguise],e={...BASE,hap:r.match?1:0,br:sin(t*1.9+i)*1.6,...(r.right?{c:.9,blush:r.match?1:.3}:{c:-.7,ba:.9,lid:.35,px:-1})};if(r.match){e.ol=e.or=0;e.hy=-abs(sin(t*4+i))*6}put(g,x,y,0,.46,g=>{figure(g,c,e,t)});put(g,x+(x>90?-25:25),y-36,sin(t*2+i)*.06,1,g=>{const n="i"+r.secret,s=SP[n]||(SP[n]=icon(r.secret,40));g.drawImage(s,-18,-18,36,36);if(r.match)heart(g,"#ff3d62",14,14,8)})};

/* ---------- the poster: every few seconds a new date, and something not quite right ---------- */
const PS={phase:"talk",date:null,heart:55,hour:2,n:-1};
const poster=(g,dt)=>{const n=floor(t/4.2),ks=Object.keys(cast),gl=["headspin","leaf","float","eyeshine","tilt","freeze"];if(n!==PS.n){PS.n=n;PS.date={actor:actor(cast[ks[n%6]],{mood:"dates_flirt",rest:"dates_flirt"})};PS.arriveAt=t;PS.glitch=null;PS.at0=t}
 if(!PS.glitch&&t-PS.at0>1.4&&t-PS.at0<1.7)PS.glitch={id:gl[n%6],at:t};if(PS.glitch&&t-PS.glitch.at>2.5)PS.glitch=null;PS.heart=50+40*sin(t*.5);PS.date.actor.step(dt);scene(g,dt,PS)};
Object.assign(Dates,{cast,guests,scene,poster,reveals,icon});if(Dates.lendVoices)Dates.lendVoices();
})();
