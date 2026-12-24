{(()=>{ /* a room of its own: functions declared in a bare block would leak out and replace the engine's */
/* ==================================================================================================
   NOT THEM, the pictures.
   Sleeper.scene(g,dt,S)      the whole picture for every phase
   Sleeper.poster(g,dt)       the poster on the platform
   Sleeper.wrong(ch,id,k)     a copy of a character with one thing wrong (draw it with Sleeper.figure)
   Sleeper.figure(g,ch,e,t)   like person(), but knows every twist
   Sleeper.portrait(ch,id)    a round-able portrait canvas in this carriage's light
   Sleeper.cast               conductor, it
   How the light works: people are painted into small canvases whose colours are translated on the way in
   (lamp, glass, dawn, plain ink), so the same six characters are relit without touching them.
   ================================================================================================== */
const smooth=x=>{x=cl(x);return x*x*(3-2*x)};
const seen=(a,t0,d)=>smooth((t-a-t0)/d);

/* ---------- colour ---------- */
const parse=c=>{if(c[0]=="#"){let h=c.slice(1);if(h.length<5)h=[...h].map(x=>x+x).join("");return[0,2,4,6].map(i=>i<h.length?parseInt(h.slice(i,i+2),16):255)}const m=c.match(/[\d.]+/g);return m&&m.length>2?[+m[0],+m[1],+m[2],m[3]==null?255:m[3]*255]:null};
const lum=(r,g,b)=>(r*.3+g*.59+b*.11)/255;
const GRADE={
 /* one warm lamp: lights go amber, shadows go ink and teal */
 lamp(r,g,b){const L=lum(r,g,b),k=smooth(L*1.3-.12),q=L*255;r=mix(q,r,.9);g=mix(q,g,.86);b=mix(q,b,.86);return[r*mix(.5,1.05,k)+3*(1-L),g*mix(.72,.91,k)+9*(1-L),b*mix(.86,.72,k)+17*(1-L)]},
 /* what the black window gives back: sick teal, a memory of colour */
 glass(r,g,b){const L=lum(r,g,b),k=.16+.84*L;return[mix(8+k*158,r,.16),mix(26+k*196,g,.12),mix(36+k*176,b,.12)]},
 dawn(r,g,b){const L=lum(r,g,b);return[r*mix(.8,1.04,L)+16,g*mix(.78,.97,L)+8,b*mix(.86,.88,L)+14]},
 ink(){return[3,12,19]}
};
const shade=(c,m)=>{const p=parse(c);if(!p)return c;const q=GRADE[m](p[0],p[1],p[2]).map(v=>round(cl(v,0,255)));return p[3]<255?`rgba(${q},${(p[3]/255).toFixed(3)})`:`rgb(${q})`};
/* a canvas that translates every colour put into it */
const slate=()=>{const c=document.createElement("canvas"),g=c.getContext("2d"),books={},o={c,g,mode:null,box:null};
 for(const p of["fillStyle","strokeStyle"]){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,p);
  Object.defineProperty(g,p,{get(){return d.get.call(g)},set(v){if(o.mode&&typeof v=="string"){const M=books[o.mode]||(books[o.mode]=new Map());let q=M.get(v);if(!q)M.set(v,q=shade(v,o.mode));v=q}d.set.call(g,v)}})}
 /* ready it for a box of W x h units whose left top corner is x0,y0, at d pixels a unit */
 o.open=(x0,y0,W,h,d,mode)=>{const cw=Math.ceil(W*d),ch=Math.ceil(h*d);if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch)}g.globalCompositeOperation="source-over";g.globalAlpha=1;g.setTransform(d,0,0,d,-x0*d,-y0*d);o.box=[x0,y0,cw/d,ch/d];o.mode=mode;return g};
 /* tint only what has been painted */
 o.over=(paint,x=o.box)=>{o.mode=null;g.globalCompositeOperation="source-atop";g.fillStyle=paint;g.fillRect(...x)};
 o.show=(G)=>G.drawImage(c,...o.box);
 return o};
const SIT=slate(),SIT2=slate(),GLASS=slate(),SHADE=slate();
/* a colour between dark and lit, remembered */
const blend_=new Map();
const between=(a,b,k)=>{k=round(cl(k)*12);const id=a+b+k;let o=blend_.get(id);if(!o){const p=parse(a),q=parse(b);blend_.set(id,o=`rgb(${[0,1,2].map(i=>round(mix(p[i],q[i],k/12)))})`)}return o};
/* soft light, painted once and stamped */
const spark=(()=>{const make=c=>{const k=document.createElement("canvas");k.width=k.height=128;const g=k.getContext("2d"),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,`rgba(${c},1)`);q.addColorStop(.25,`rgba(${c},.45)`);q.addColorStop(.6,`rgba(${c},.12)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,128,128);return k},L={};
 return(g,c,x,y,r,a=1)=>{if(a<=.01)return;const G=g.globalAlpha;g.globalAlpha=G*a;g.drawImage(L[c]||(L[c]=make(c)),x-r,y-r,r*2,r*2);g.globalAlpha=G}})();
const AMBER="255,190,110",TEAL="140,214,196",FOG="196,226,218";

/* ---------- the six regulars, taken apart so that single pieces can go missing ---------- */
const BUTTON="#35123a";
const KIT=[
{/* Quill */
 wear(g,e,t,m){coat(g,"#2f8073","#1c5a58","#6fc7ab",86);lapels(g,"#1f6660","#fff1f3");if(!m.noTie)bow(g,"#ffc94d","#e09a2a")},
 beard(g,e){const q=e.o*5;for(const s of[-1,1])fill(g,s<0?"#e6d2e6":"#fff",g=>{g.moveTo(0,20);g.bezierCurveTo(12*s,14,34*s,20,40*s,38-q-e.c*5);g.bezierCurveTo(28*s,40,10*s,42,0,31)})},
 specs(g,e,m){for(const s of[-1,1]){if(m.lens&&s>0)continue;line(g,"#35123a",4.500,g=>g.arc(21*s,-14,20,0,T));line(g,"#ffffff99",3,g=>g.arc(21*s,-14,14,-2.300,-1.500))}
  line(g,"#35123a",4.500,g=>{g.moveTo(-3,-17);g.quadraticCurveTo(0,-20,3,-17)});if(m.lens)line(g,"#35123a",4,g=>{g.moveTo(3,-17);g.lineTo(6,-13)})},
 rear(g){},top:-78},
{/* Oriel */
 wear(g,e,t,m){coat(g,"#8d1f55","#651645","#d4527f",80);if(m.noPearl){fill(g,"#cda6ee",g=>{g.moveTo(-26,-106);g.lineTo(26,-106);g.quadraticCurveTo(12,-66,0,-60);g.quadraticCurveTo(-12,-66,-26,-106)});fill(g,"#9366c4",g=>{g.moveTo(-26,-106);g.lineTo(-6,-106);g.quadraticCurveTo(-6,-74,0,-60);g.quadraticCurveTo(-12,-66,-26,-106)})}else for(let i=0;i<9;i++){const a=PI*(.06+i*.11),x=-cos(a)*70,y=-62-sin(a)*-22-34*abs(cos(a))*.2;dot(g,i<4?"#e3bcd6":"#ffeaf0",x,y-8,19)}},
 hair(g,e,t,m){for(const[a,b]of[[-58,-44],[-84,-70],[-108,-95],[-130,-119]])line(g,"#0f5f66",4,g=>{g.moveTo(-50+(a+58)*-.12,a+16);g.quadraticCurveTo(10,a-14,56+(a+58)*.3,b+8)});
  fill(g,"#1b8f8c",g=>{g.moveTo(-52,-14);g.bezierCurveTo(-50,-60,-10,-66,4,-66);g.bezierCurveTo(34,-66,52,-46,52,-14);g.bezierCurveTo(40,-40,14,-48,-6,-46);g.bezierCurveTo(-32,-44,-44,-32,-52,-14)});
  for(const s of[-1,1]){if(m.oneEar&&s>0)continue;g.save();g.translate(52*s,14);g.rotate(sin(t*3+s)*.16-e.tilt);line(g,"#e09a2a",3,g=>{g.moveTo(0,0);g.lineTo(0,12)});dot(g,"#ffc94d",0,22,11);dot(g,"#fff2c4",3,19,3.500);g.restore()}
  dot(g,"#5a2a6c",-30,26,2.600)},
 rear(g){fill(g,"#1b8f8c",g=>{g.moveTo(-50,34);g.bezierCurveTo(-60,-60,-40,-150,6,-154);g.bezierCurveTo(56,-150,60,-40,50,34);g.quadraticCurveTo(0,60,-50,34)});for(let i=0;i<6;i++)line(g,"#0f5f66",4,g=>{const y=26-i*30;g.moveTo(-46+i*2,y-8);g.quadraticCurveTo(0,y+16-i,46-i*2,y-14)})},top:-146},
{/* Brack */
 wear(g,e,t,m){coat(g,"#f0b429","#c07a1f","#ffe08a",100);fill(g,"#c07a1f",g=>{g.moveTo(-58,-74);g.quadraticCurveTo(0,-140,58,-74);g.quadraticCurveTo(0,-44,-58,-74)});line(g,"#8a4f18",4,g=>{g.moveTo(0,-58);g.lineTo(0,40)});const s=m.btnSide?-1:1;for(const y of[-40,-10,20]){dot(g,BUTTON,15*s,y,7.500);dot(g,"#ffe9b0",13.500*s,y-2,2.400);line(g,"#8a4f18",2.500,g=>{g.moveTo(-3*s,y);g.lineTo(6*s,y)})}},
 beard(g){fill(g,"#b83a2a",g=>{g.moveTo(-57,-6);g.bezierCurveTo(-70,60,-34,112,0,112);g.bezierCurveTo(34,112,70,60,57,-6);g.bezierCurveTo(44,18,26,16,0,18);g.bezierCurveTo(-26,16,-44,18,-57,-6)});
  g.save();g.beginPath();g.rect(-14,-20,90,150);g.clip();fill(g,"#dd5a35",g=>{g.moveTo(-14,18);g.lineTo(0,18);g.bezierCurveTo(26,16,44,18,57,-6);g.bezierCurveTo(70,60,34,112,0,112);g.bezierCurveTo(-20,90,-20,50,-14,18)});g.restore();
  for(const[x,y]of[[-34,50],[-20,78],[22,72],[38,44],[2,92]])line(g,"#8f2a26",3.500,g=>{g.moveTo(x,y);g.quadraticCurveTo(x+3,y+9,x-2,y+16)})},
 rear(g){fill(g,"#b83a2a",g=>{g.moveTo(-56,-34);g.lineTo(56,-34);g.bezierCurveTo(60,30,30,58,0,58);g.bezierCurveTo(-30,58,-60,30,-56,-34)})},top:-90},
{/* Nana */
 wear(g,e,t,m){coat(g,"#a679dc","#7549ae","#d6b6fb",84);fill(g,"#fff1f3",g=>{g.moveTo(-26,-104);g.lineTo(26,-104);g.lineTo(0,-46)});line(g,"#7549ae",4,g=>{g.moveTo(0,-46);g.lineTo(0,40)});if(!m.noPearl)for(let i=-4;i<5;i++)dot(g,i<0?"#e9cfe0":"#fff",i*9,-82+(16-i*i)*1.050,6.200);else line(g,"#7549ae",3,g=>{g.moveTo(-26,-104);g.lineTo(0,-46);g.lineTo(26,-104)})},
 hair(g){fill(g,"#fff",g=>{g.moveTo(-53,-6);g.bezierCurveTo(-54,-60,-20,-70,2,-68);g.bezierCurveTo(36,-68,54,-46,53,-6);g.bezierCurveTo(44,-36,20,-46,0,-52);g.bezierCurveTo(-18,-46,-46,-34,-53,-6)})},
 specs(g,e,m){for(const s of[-1,1]){if(m.lens&&s>0)continue;line(g,"#ffc94d",4,g=>{g.arc(20*s,1,13,-.15,PI+.15);g.closePath()})}line(g,"#ffc94d",4,g=>{g.moveTo(-7,-1);g.quadraticCurveTo(0,-6,7,-1)})},
 rear(g){dot(g,"#fff",0,-18,54,50);for(const s of[-1,0,1])line(g,"#cdb7d6",3.500,g=>{g.moveTo(s*34,16);g.quadraticCurveTo(s*40,-30,s*6,-62)})},top:-106},
{/* Vince */
 wear(g,e,t,m){coat(g,"#4b39b8","#30248a","#8a7bf0",98);g.save();g.beginPath();torso(g,98);g.clip();for(let x=-90;x<95;x+=15)line(g,"#ffffff2b",2,g=>{g.moveTo(x*.72,-110);g.lineTo(x,40)});g.restore();lapels(g,"#372a9c","#fff");
  if(m.noTie){for(const y of[-70,-48,-28])dot(g,"#c9b6d6",0,y,2.600);return}fill(g,"#d3294c",g=>{g.moveTo(-8,-104);g.lineTo(8,-104);g.lineTo(4,-90);g.lineTo(12,-28);g.lineTo(0,-10);g.lineTo(-12,-28);g.lineTo(-4,-90)});line(g,"#ff7f95",4,g=>{g.moveTo(-8,-62);g.lineTo(8,-70);g.moveTo(-9,-42);g.lineTo(10,-51)})},
 hair(g){fill(g,"#24102b",g=>{g.moveTo(-50,2);g.bezierCurveTo(-60,-80,-22,-96,8,-94);g.bezierCurveTo(44,-94,56,-60,50,2);g.bezierCurveTo(46,-22,38,-44,24,-52);g.quadraticCurveTo(8,-56,0,-38);g.quadraticCurveTo(-8,-56,-24,-52);g.bezierCurveTo(-38,-44,-46,-22,-50,2)});
  line(g,"#7a5a9e",5,g=>{g.moveTo(12,-82);g.quadraticCurveTo(36,-78,43,-46)});line(g,"#7a5a9e",3,g=>{g.moveTo(8,-70);g.quadraticCurveTo(26,-68,34,-48)})},
 /* his moustache is a touch heavier in this light, so that it can be missed */
 beard(g){for(const s of[-1,1])line(g,"#24102b",5.500,g=>{g.moveTo(3*s,29);g.quadraticCurveTo(14*s,26,26*s,34)})},
 rear(g){dot(g,"#24102b",0,-26,52,64);for(const s of[-1,1])line(g,"#7a5a9e",3,g=>{g.moveTo(s*30,10);g.quadraticCurveTo(s*36,-40,s*8,-80)})},top:-88},
{/* Ludo */
 wear(g,e,t,m){coat(g,"#24102b","#160919","#6a3f78",98);fill(g,"#d3294c",g=>{g.moveTo(-24,-110);g.lineTo(-74,-84);g.lineTo(-34,40);g.lineTo(-4,40)});fill(g,"#ff5674",g=>{g.moveTo(24,-110);g.lineTo(74,-84);g.lineTo(34,40);g.lineTo(4,40)});fill(g,"#fff",g=>{g.moveTo(-23,-106);g.lineTo(23,-106);g.lineTo(15,40);g.lineTo(-15,40)});for(const y of[-66,-40,-14])dot(g,"#24102b",0,y,4);if(!m.noTie)bow(g,"#24102b","#d3294c")},
 beard(g,e){for(const s of[-1,1])line(g,"#24102b",5.500,g=>{g.moveTo(2*s,27);g.bezierCurveTo(18*s,24,28*s,36-e.c*4,38*s,28);g.bezierCurveTo(44*s,22,38*s,15,34*s,19)});
  fill(g,"#24102b",g=>{const y=e.o*13;g.moveTo(-11,62+y);g.quadraticCurveTo(0,56+y,11,62+y);g.quadraticCurveTo(7,88+y,0,98+y);g.quadraticCurveTo(-7,88+y,-11,62+y)})},
 specs(g,e,m){const s=m.monoSide?-1:1;line(g,"#ffc94d",4.500,g=>g.arc(21*s,-13,20,0,T));line(g,"#ffc94d",2,g=>{g.moveTo(39*s,-4);g.quadraticCurveTo(52*s,30,46*s,74)})},
 rear(g){for(const s of[-1,1])line(g,"#cf9a5c",4,g=>{g.moveTo(s*12,44);g.lineTo(s*9,20)})},top:-52}
];
const nr=c=>c.i_??CH.indexOf(c);

/* ---------- one person, with everything that can be wrong ---------- */
const NONE={};
/* one eye anywhere. o: R size, slit, side (closes from the sides: 1 open, 0 shut), out: which way the lashes go */
function peep(g,c,e,x,y,op,o=NONE){
 const R=(o.R||13),z=R/13,ry=14*z*op,out=o.out||1,sd=o.side??1;
 if(op<.14){const hp=e.hap;line(g,"#35123a",4.500*z,g=>{g.moveTo(x-12*z,y+3*hp);g.quadraticCurveTo(x,y+(hp?-11:7)*z,x+12*z,y+3*hp)});return}
 dot(g,c.sh,x,y+1,R+2.500,ry+2.500);
 if(sd<.16){line(g,"#35123a",4.500,g=>{g.moveTo(x-1,y-ry);g.quadraticCurveTo(x+4*out,y,x-1,y+ry)});return}
 dot(g,o.ball||"#fff",x,y,R,ry);
 g.save();g.beginPath();g.ellipse(x,y,R,ry,0,0,T);g.clip();
 const px=x+e.px*7*z,py=y+e.py*7*z,r=6.500*e.pup*z;
 if(r>.4){if(o.slit){dot(g,"#b7d86a",px,py,8.600*z);fill(g,"#160919",g=>{g.moveTo(px,py-11*z);g.quadraticCurveTo(px+4.200*z,py,px,py+11*z);g.quadraticCurveTo(px-4.200*z,py,px,py-11*z)});dot(g,"#fff",px+3.500*z,py-3.500*z,1.500)}
  else{dot(g,"#2a0f2e",px,py,r);dot(g,"#fff",px+2.200*z,py-2.600*z,r*.33)}}
 fill(g,c.sh,g=>g.rect(x-R*1.6,y-ry-24*z,R*3.2,24*z+ry*2*e.lid));
 if(sd<1){const q=R*1.3*(1-sd);fill(g,c.skin,g=>{g.rect(x-R-2,y-ry-3,2+q,ry*2+6);g.rect(x+R-q,y-ry-3,q+2,ry*2+6)});line(g,"#35123a",3.500,g=>{for(const s of[-1,1]){const X=x+s*(R-q);g.moveTo(X,y-ry+1);g.quadraticCurveTo(X-s*5*(1-sd),y,X,y+ry-1)}})}
 g.restore();
 if(c.lash)line(g,"#35123a",4,g=>{const q=y-ry+ry*2*e.lid;g.moveTo(x-12*out*z,q+5);g.quadraticCurveTo(x,q-5,x+15*out*z,q-3)});
}
/* far too many teeth, small ones */
function toothy(g,c,e){
 const y=c.my,m=max(27,e.mw+7),o=9+e.o*15,p=g=>{g.moveTo(-m,y-5);g.quadraticCurveTo(0,y+3,m,y-5);g.bezierCurveTo(m*.8,y+o+5,-m*.8,y+o+5,-m,y-5);g.closePath()};
 if(c.lip)line(g,c.lip,6,p);else line(g,"#4a1030",4,p);fill(g,"#4a1030",p);g.save();g.beginPath();p(g);g.clip();
 const n=9,w=m*2/(n*2),mid=y+o*.42+1;for(let r=0;r<2;r++)for(let i=-n;i<n;i++){const x=i*w,h=o*.62+3;fill(g,(i+r)%3?"#fff":"#efe0c4",g=>rr(g,x+.5,r?mid+.8+e.o*3:mid-h-.8-e.o*3,w-1,h,1.600))}
 g.restore();
}
const bowler=(g,x,y,s=1)=>{g.save();g.translate(x,y);g.scale(s,s);fill(g,"#24102b",g=>{g.moveTo(-36,-3);g.bezierCurveTo(-42,-58,42,-58,36,-3)});fill(g,"#55406a",g=>{g.moveTo(10,-3);g.bezierCurveTo(20,-20,18,-40,8,-44);g.bezierCurveTo(32,-42,39,-26,36,-3)});fill(g,"#d3294c",g=>{g.moveTo(-37,-4);g.quadraticCurveTo(0,4,37,-4);g.lineTo(37,-14);g.quadraticCurveTo(0,-6,-37,-14)});fill(g,"#160919",g=>{g.moveTo(-58,-9);g.quadraticCurveTo(0,14,58,-9);g.quadraticCurveTo(62,2,40,6);g.quadraticCurveTo(0,14,-40,6);g.quadraticCurveTo(-62,2,-58,-9)});line(g,"#6a4a80",3,g=>{g.moveTo(8,8);g.quadraticCurveTo(40,7,54,-4)});g.restore()};
const OTHERCOAT=[2,4,0,5,3,1];
function figure(g,c,e,T0,m=c.mod||NONE){
 const i=nr(c),K=KIT[i],k=m.k??1,nk=(m.neck||0)*k,hs=mix(1,m.head||1,k);
 g.save();g.translate(e.x,e.y);
 if(c.under)c.under(g,e,T0,m);
 if(c.neck!==false){fill(g,c.sh,g=>{g.moveTo(-19,-92);g.lineTo(-18+nk*.04,-146-nk);g.lineTo(18-nk*.04,-146-nk);g.lineTo(19,-92);g.quadraticCurveTo(0,-78,-19,-92)});
  if(nk>8){fill(g,c.skin,g=>{g.moveTo(-2,-100);g.lineTo(0,-150-nk);g.lineTo(16,-150-nk);g.lineTo(17,-98)});for(let q=0;q<4;q++)line(g,c.sh,2.500,g=>{const y=-122-q*nk*.24;g.moveTo(-13,y);g.quadraticCurveTo(0,y+5,14,y)})}}
 g.save();const hv=e.heave||0;g.translate(0,e.br-hv*7);if(hv)g.scale(1+hv*.045,1+hv*.05);
 const w=m.coat?KIT[OTHERCOAT[i]]:K;w?w.wear(g,e,T0,m):c.wear(g,e,T0,m);
 if(m.tag){g.save();g.translate(44,-78);g.rotate(sin(T0*2.300)*.13+.05);line(g,"#fff1f3",2.500,g=>{g.moveTo(-6,-14);g.quadraticCurveTo(2,-8,0,6)});fill(g,"#fff6e2",g=>{g.moveTo(-15,14);g.lineTo(-6,4);g.lineTo(6,4);g.lineTo(15,14);g.lineTo(15,54);g.lineTo(-15,54);g.closePath()});fill(g,"#e2c9a8",g=>{g.moveTo(-15,14);g.lineTo(-6,4);g.lineTo(-3,4);g.lineTo(-7,54);g.lineTo(-15,54)});dot(g,"#35123a",0,11,2.600);for(const[x,W]of[[-10,3],[-5,1.500],[-2,4],[4,1.500],[7,3]])fill(g,"#35123a",g=>g.rect(x,36,W,12));word(g,"2.99",0,31,11,"#d3294c",{w:0});g.restore()}
 g.restore();
 g.translate(e.hx,-196-nk+e.hy+e.br*1.400-hv*9);
 if(e.lean){g.translate(0,46);g.rotate(e.lean);g.translate(0,-46)}g.rotate(e.tilt);
 if(hs!=1){g.translate(0,62);g.scale(hs,hs);g.translate(0,-62)}
 g.save();if(m.flip){g.translate(0,-8);g.rotate(PI*k);g.translate(0,8)}
 c.back(g,e,T0);
 if(c.ears!==false)for(const s of[-1,1]){dot(g,s<0?c.sh:c.skin,s*(c.tw+1),0,10,15);dot(g,c.sh,s*(c.tw+2),1,4.500,8)}
 fill(g,c.skin,g=>headPath(g,c));
 g.save();g.beginPath();headPath(g,c);g.clip();
 fill(g,c.sh,g=>{g.moveTo(-90,-110);g.lineTo(-c.tw*.62,-110);g.bezierCurveTo(-c.tw*.3,-40,-c.tw*1.050,20,-c.tw*.15,110);g.lineTo(-90,110)});
 line(g,c.li,9,g=>{g.moveTo(c.tw*.7,-c.hh*.5);g.quadraticCurveTo(c.tw+3,-c.hh*.3,c.tw+1,-8);g.quadraticCurveTo(c.tw,c.hh*.34,c.jw*.35,c.hh*.56)});
 g.globalAlpha=.3+e.blush*.4;for(const s of[-1,1])dot(g,"#ff4f6d",30*s,17,12,8);g.globalAlpha=1;
 g.restore();
 if(m.rear){if(K)K.rear(g,e,T0);if(c.hat)c.hat(g,e,T0);g.restore();g.restore();return}
 /* eyes */
 const eo={slit:m.slit,side:e.side};
 if(m.cyclops)peep(g,c,e,0,-12,min(e.ol,e.or),{R:mix(13,25,k),out:1});
 else if(c.eyes)c.eyes(g,e,T0,m);
 else{const s0=m.third&&!K?1:1;peep(g,c,e,-21*s0,-14,cl(e.ol,0,1.350),{...eo,out:-1});peep(g,c,e,21*s0,-14,cl(e.or,0,1.350),eo)}
 if(c.bw){if(m.cyclops)line(g,c.brow,c.bw+1,g=>{const y=-47-(e.bl+e.bR)*5;g.moveTo(-27,y+5);g.quadraticCurveTo(0,y-9,27,y+5)});
  else for(const s of[-1,1]){if(m.oneBrow&&s>0)continue;const y=m.browLow?13-(s<0?e.bl:e.bR)*2:-37-(s<0?e.bl:e.bR)*11;line(g,c.brow,c.bw,g=>{if(m.browLow){g.moveTo(9*s,y-3);g.quadraticCurveTo(22*s,y+6,34*s,y-4)}else{g.moveTo(9*s,y+e.ba*8);g.quadraticCurveTo(22*s,y-7,34*s,y-e.ba*5+3)}})}}
 const nb=!m.noNose;g.save();if(m.cyclops)g.translate(0,12);if(nb&&c.nose!="bulb"&&c.nose!="none")nose(g,c);g.restore();
 if(K){if(K.hair)K.hair(g,e,T0,m);if(K.beard&&!m.shaved)K.beard(g,e,m);if(K.specs&&!m.cyclops)K.specs(g,e,m);
  if(m.specsNew)for(const s of[-1,1]){line(g,"#160919",6.500,g=>rr(g,21*s-20,-31,40,34,13));line(g,"#ffffff99",3,g=>g.arc(21*s,-14,12,-2.300,-1.500));if(s>0)line(g,"#160919",6,g=>{g.moveTo(-3,-18);g.quadraticCurveTo(0,-21,3,-18)})}}
 else c.front(g,e,T0,m);
 if(nb&&c.nose=="bulb"){g.save();if(m.cyclops)g.translate(0,14);nose(g,c);g.restore()}
 if(m.whisk)for(const s of[-1,1])fill(g,i==1?(s<0?"#0f5f66":"#1b8f8c"):(s<0?"#cdb7d6":"#fff"),g=>{g.moveTo(0,17);g.bezierCurveTo(14*s,10,30*s,30,42*s,22);g.bezierCurveTo(50*s,16,50*s,6,42*s,6);g.bezierCurveTo(60*s,2,60*s,34,40*s,36);g.bezierCurveTo(22*s,40,8*s,36,0,27)});
 if(!m.noMouth){if(m.teeth)toothy(g,c,e);else if(c.mouth)c.mouth(g,e,T0,m);else mouth(g,c,e)}
 if(m.seam){g.save();g.beginPath();g.rect(-90,c.hat?-34:-c.hh*.55,180,200);g.clip();line(g,"#1d0a22",4.500*k,g=>{g.moveTo(1,-c.hh*.56);g.bezierCurveTo(-3,-40,4,10,0,i==2?112:c.hh*.55)});for(let y=-c.hh*.5;y<(i==2?104:c.hh*.52);y+=12)line(g,"#1d0a22",3.500*k,g=>{g.moveTo(-8,y-2);g.lineTo(9,y+3)});line(g,c.li,2,g=>{g.moveTo(4,-c.hh*.5);g.bezierCurveTo(0,-40,8,10,4,c.hh*.5)});g.restore()}
 g.restore();
 /* whatever is on top of the head stays on top */
 if(m.third){const y=-43,op=cl(k*1.150)*(e.eye3??1);peep(g,c,e,0,y,op*.95,{...eo,R:12.500})}
 if(c.hat){g.save();const cy=i==5?-104:-64;if(m.hatRot){g.translate(0,cy);g.rotate(PI*k);g.translate(0,-cy);if(i==2)dot(g,"#07333b",0,-36,54,9)}else if(m.third)g.translate(0,i==2?-23:i==5?-14:-12);c.hat(g,e,T0,m);if(m.hatRot&&i==5)dot(g,"#07040b",0,-56,40,6.500);g.restore()}
 if(m.hatNew)bowler(g,0,(K?K.top:-80)+6,i==1?1.050:1);
 if(c.over)c.over(g,e,T0,m);
 if(e.sw>.04)for(const[x,y,p]of[[-44,-34,0],[46,-22,.45],[-36,8,.7]]){const f=(T0*.55+p)%1,a=cl(e.sw*1.400-p*.5)*sin(f*PI);if(a>.02){g.globalAlpha=a;const Y=y+f*34;fill(g,"#bfe6e0",g=>{g.moveTo(x,Y-10);g.quadraticCurveTo(x+7,Y+1,x,Y+6);g.quadraticCurveTo(x-7,Y+1,x,Y-10)});g.globalAlpha=1}}
 g.restore();
}

/* ---------- what each twist does ---------- */
/* MOD: pieces that change. FACE: movement that changes, (face,time,strength) -> face */
const MOD={
 three_eyes:{third:1},one_eye:{cyclops:1},no_mouth:{noMouth:1},no_nose:{noNose:1},no_pupils:{},head_upside:{flip:1},long_neck:{neck:58},tiny_head:{head:.56},hat_upside:{hatRot:1},hat_new:{hatNew:1},whiskers:{whisk:1},shaved:{shaved:1},wrong_coat:{coat:1},no_reflection:{refl:"none"},
 lens_missing:{lens:1},glasses_new:{specsNew:1},monocle_side:{monoSide:1},one_brow:{oneBrow:1},brows_swapped:{browLow:1},buttons_side:{btnSide:1},one_earring:{oneEar:1},no_tie:{noTie:1},no_pearls:{noPearl:1},slit_pupils:{slit:1},price_tag:{tag:1},smile_fixed:{},
 moved:{moved:1},cup_side:{cup:"other"},two_cups:{cup:"two"},clock_none:{clock:"none"},two_moons:{moons:2},picture_them:{portrait:1},hook_coat:{coatOn:1},refl_back:{refl:"back"},refl_smile:{refl:"smile"},you_gone:{you:"none"},
 blink_one:{},blink_side:{},breath_fast:{},head_tilt:{},seam:{seam:1},teeth:{teeth:1},closer:{closer:1},shadow_late:{shadow:"late"},shadow_other:{shadow:"ears"},clock_back:{clock:"back"},bag_breathes:{bag:1},refl_looks:{refl:"looks"},you_smile:{you:"smile"}
};
/* one slow blink: 1 open .. 0 shut, every `every` seconds */
const wink=(T1,every,len)=>{const f=((T1%every)+every)%every;return f<len?abs(f/len*2-1)**.7:1};
const FACE={
 three_eyes:(e,T1)=>({eye3:wink(T1+.9,3.100,.34)}),
 no_pupils:(e,T1,k)=>({pup:e.pup*(1-k),lid:min(e.lid,.1)}),
 smile_fixed:(e,T1,k)=>({o:e.o*(1-k),c:mix(e.c,1.050,k),mw:mix(e.mw,28,k),sk:0,grin:0}),
 blink_one:(e,T1,k)=>{const b=max(.9,max(e.ol,e.or));return{ol:b*mix(1,wink(T1,1.900,.5),k),or:b*mix(1,wink(T1-.72,1.900,.5),k)}},
 blink_side:(e,T1,k)=>({ol:max(.95,e.ol),or:max(.95,e.or),lid:min(e.lid,.12),side:mix(1,wink(T1,1.900,.72),k)}),
 breath_fast:(e,T1,k)=>({heave:(.5+.5*sin(T1*13))*k,br:0,o:max(e.o,.14*k),mw:min(e.mw,17)}),
 head_tilt:(e,T1,k)=>({lean:k*(.78+.34*sin(T1*1.500)),tilt:0}),
 shadow_late:(e,T1,k)=>{const q=sin(T1*2.300);return{hx:e.hx*(1-k)+q*13*k,lean:q*.17*k,tilt:e.tilt*(1-k)}},
 refl_looks:(e,T1,k)=>({px:mix(e.px,-1.150,k),py:mix(e.py,.1,k),hx:e.hx-5*k,tilt:mix(e.tilt,-.07,k),lid:max(e.lid,.12)})
};
const wrongs=new Map();
/* a copy of the character with one thing wrong. k is how wrong, 0 to 1 */
function wrong(ch,id,k=1){
 const n=nr(ch),key=(ch.n||"")+n+id;let w=wrongs.get(key);
 if(!w||w.of!==ch){w={...ch,of:ch,i_:n,mod:{...(MOD[id]||NONE)},face:FACE[id]?(e,T1,q)=>({...e,...FACE[id](e,T1,q)}):null,id};wrongs.set(key,w)}
 w.mod.k=k;return w;
}
Object.assign(Sleeper,{wrong,figure,drawn:Object.keys(MOD)});

/* ---------- where everything is ---------- */
/* On a phone the room is a narrow column: door, stranger, window. On a laptop the same things breathe further apart. */
let G={};
const geo=()=>{if(G.HW===HW&&G.H===H)return G;
 const f=cl((HW-195)/125),top=max(-H+58,-452),rack=max(top+40,-404),s=min(.95,(H-40)/368);
 return G={HW,H,f,top,rack,s,X:-38-f*8,Y:0,
  pane:{x:-189-f*112,w:48+f*48,y:top+48,b:-34},clock:{x:-165-f*88,y:top+23,r:20},
  pic:{x:-119-f*34,y:max(top+72,-372),w:36+f*8,h:46+f*2},hook:{x:-118-f*2,y:max(top+118,-300)+f*-8},
  win:{x:36+f*4,y:rack+16,w:153+f*118,b:-142},lamp:{x:24+f*2,y:rack+4},
  refl:{x:80+f*16,s:.6+f*.02},you:{x:148+f*92,s:.42+f*.03},moon:[161+f*110,rack+42,13],moon2:[122+f*56,rack+37,12],
  sill:-142,candles:[58+f*2,82+f*8,106+f*14],table:{x:50+f*8,w:160+f*130,y:-44},cup:[80+f*10,166+f*92],bag:{x:140+f*90}}};
const winBox=(g,q)=>rr(g,q.win.x,q.win.y,q.win.w,q.win.b-q.win.y,10);
const paneBox=(g,q)=>rr(g,q.pane.x,q.pane.y,q.pane.w,q.pane.b-q.pane.y,9);

/* ---------- the room, painted in one palette at a time, then cut by the light ---------- */
const PAL={
 night:{wall:"#0c252f",seam:"#091d26",rail:"#1a424b",low:"#081c25",lowseam:"#0b2530",wood:"#0f303a",woodd:"#091f28",woodh:"#22525a",brass:"#4d5a48",brassh:"#7b8566",seat:"#2c1421",seatd:"#1e0e19",seath:"#53273a",stud:"#5f3040",table:"#33362f",tableh:"#6b6a4e",tabled:"#0a141b",cloth:"#4a6264"},
 half:{wall:"#1f474b",seam:"#193c41",rail:"#4c766b",low:"#143339",lowseam:"#1a3e43",wood:"#275057",woodd:"#163940",woodh:"#4d7f78",brass:"#8d7a4a",brassh:"#c3a866",seat:"#541f2c",seatd:"#3a1622",seath:"#8c3f45",stud:"#a3564f",table:"#7a6238",tableh:"#c2a05c",tabled:"#1a2326",cloth:"#a4b09a"},
 lit:{wall:"#476356",seam:"#3c574d",rail:"#a58c55",low:"#2d463f",lowseam:"#365148",wood:"#5b6a4e",woodd:"#3a4b3e",woodh:"#a29a63",brass:"#d6a354",brassh:"#ffdf9c",seat:"#842d34",seatd:"#5e1f2b",seath:"#d0664f",stud:"#e98a66",table:"#c58f49",tableh:"#ffdc97",tabled:"#3b2a26",cloth:"#efdcb4"},
 dawn:{wall:"#7a7f8e",seam:"#6d7283",rail:"#e0a98c",low:"#5a5a74",lowseam:"#66647d",wood:"#8d6f78",woodd:"#67536a",woodh:"#d9a494",brass:"#e0a268",brassh:"#ffe3b8",seat:"#a34152",seatd:"#7c3148",seath:"#ee8b78",stud:"#ffab8c",table:"#d99a6c",tableh:"#ffe6bd",tabled:"#5a3b4c",cloth:"#ffe6d2"},
 sun:{wall:"#d9a99c",seam:"#cb9a92",rail:"#ffd9ae",low:"#a27a86",lowseam:"#b0868c",wood:"#d3988a",woodd:"#a87680",woodh:"#ffd2b0",brass:"#ffc383",brassh:"#fff1cf",seat:"#d65d5f",seatd:"#a84558",seath:"#ffb08f",stud:"#ffd0a8",table:"#ffc68b",tableh:"#fff2d4",tabled:"#7a4a56",cloth:"#fff6e6"}
};
const HOOKS=(g,q,p)=>{const{x,y}=q.hook;fill(g,p.woodd,g=>rr(g,x-13,y-7,26,12,5));fill(g,p.wood,g=>rr(g,x-13,y-9,26,12,5));for(const s of[-1,1])line(g,p.brass,4,g=>{g.moveTo(x+s*2,y-2);g.quadraticCurveTo(x+s*4,y+12,x+s*11,y+4)});dot(g,p.brassh,x,y-3,3)};
function room(g,q,p){
 const L=-q.HW-20,R=q.HW+20,W=R-L,rail=-150;
 fill(g,p.wall,g=>g.rect(L,-q.H-20,W,q.H+20));
 for(let x=-26*Math.ceil(q.HW/26)-4;x<R;x+=26)fill(g,p.seam,g=>g.rect(x,-q.H-20,2.500,q.H));
 fill(g,p.low,g=>g.rect(L,rail,W,900));for(let x=-52*Math.ceil(q.HW/52)-22;x<R;x+=52)fill(g,p.lowseam,g=>rr(g,x+5,rail+14,42,170,5));
 fill(g,p.rail,g=>g.rect(L,rail,W,6));fill(g,p.seam,g=>g.rect(L,rail+6,W,3));
 /* the door to the corridor */
 const d=q.pane;fill(g,p.woodd,g=>rr(g,d.x-15,d.y-15,d.w+30,900,12));fill(g,p.wood,g=>rr(g,d.x-10,d.y-10,d.w+20,900,11));fill(g,p.woodh,g=>rr(g,d.x-4,d.y-4,d.w+8,d.b-d.y+8,11));fill(g,p.woodd,g=>rr(g,d.x-2,d.y-3,d.w+4,d.b-d.y+6,10));
 /* luggage rack over the window */
 const w=q.win,x0=w.x-6,x1=min(q.HW+20,w.x+w.w+20);fill(g,p.brass,g=>rr(g,x0,q.rack,x1-x0,6,3));fill(g,p.brassh,g=>g.rect(x0+3,q.rack+1,x1-x0-6,1.600));line(g,p.brass,2,g=>{for(let x=x0+6;x<x1;x+=13){g.moveTo(x,q.rack+6);g.lineTo(x+6,q.rack+13)}});
 /* window: a dark frame with one thin brass line */
 fill(g,p.woodd,g=>rr(g,w.x-10,w.y-8,w.w+20,w.b-w.y+16,16));fill(g,p.wood,g=>rr(g,w.x-7,w.y-6,w.w+14,w.b-w.y+12,14));fill(g,p.brass,g=>rr(g,w.x-3,w.y-3,w.w+6,w.b-w.y+6,12));
 fill(g,p.woodd,g=>rr(g,w.x-14,w.b+6,w.w+28,9,4));fill(g,p.woodh,g=>rr(g,w.x-16,w.b,w.w+32,9,4));fill(g,p.brassh,g=>g.rect(w.x-12,w.b+1,w.w+24,1.500));
 HOOKS(g,q,p);
 /* the frame of the little picture */
 const c=q.pic;fill(g,p.woodd,g=>rr(g,c.x-c.w/2-4,c.y-c.h/2-1,c.w+10,c.h+10,3));fill(g,p.brass,g=>rr(g,c.x-c.w/2-5,c.y-c.h/2-5,c.w+10,c.h+10,3));fill(g,p.brassh,g=>g.rect(c.x-c.w/2-3,c.y-c.h/2-4,c.w+6,1.600));line(g,p.brass,1.500,g=>{g.moveTo(c.x-12,c.y-c.h/2-5);g.lineTo(c.x,c.y-c.h/2-15);g.lineTo(c.x+12,c.y-c.h/2-5)});
 /* the bench */
 const b0=q.X-64,b1=q.X+206+q.f*70;fill(g,p.seatd,g=>rr(g,b0-5,-127,b1-b0+10,900,26));fill(g,p.seat,g=>rr(g,b0,-122,b1-b0,900,22));line(g,p.seath,3.500,g=>{g.moveTo(b0+16,-120);g.lineTo(b1-18,-120)});
 for(let r=0;r<4;r++)for(let i=0;i<(b1-b0)/40;i++){const X=b0+22+i*40+(r%2?20:0),Y=-96+r*30;if(X>b1-12)continue;line(g,p.seatd,2.500,g=>{g.moveTo(X,Y);g.lineTo(X+20,Y+30);g.moveTo(X,Y);g.lineTo(X-20,Y+30)});dot(g,p.stud,X,Y,2.600)}
 fill(g,p.cloth,g=>{g.moveTo(b1-96,-125);g.lineTo(b1-32,-125);g.lineTo(b1-32,-98);for(let k=0;k<6;k++)g.arc(b1-37.500-k*10.660,-98,5.330,0,PI);g.lineTo(b1-96,-98)});
 /* the lamp */
 const l=q.lamp;line(g,p.brass,4,g=>{g.moveTo(l.x+2,-q.H-20);g.lineTo(l.x+2,l.y-16)});
 /* heavy curtains at the ends of a wide room */
 if(q.HW>300)for(const s of[-1,1]){const X=s*(s<0?330:356);fill(g,p.woodd,g=>{g.moveTo(X,-q.H-20);g.bezierCurveTo(X-s*10,-260,X+s*26,-120,X+s*10,60);g.lineTo(s*(q.HW+30),60);g.lineTo(s*(q.HW+30),-q.H-20)});for(let k=1;k<6;k++)line(g,p.wood,5,g=>{g.moveTo(X+s*k*27,-q.H-20);g.bezierCurveTo(X+s*(k*27-6),-240,X+s*(k*27+22),-120,X+s*(k*27+8),60)});line(g,p.woodh,3,g=>{g.moveTo(X,-q.H-20);g.bezierCurveTo(X-s*10,-260,X+s*26,-120,X+s*10,60)})}
}
/* the edge of the light. w 0 inner, 1 outer */
const cone=(g,q,w)=>{const{x,y}=q.lamp,a=w?[-1.900,.34]:[-1.120,.13];g.moveTo(x-11,y+15);g.lineTo(x-11+(80-y)*a[0],80);g.lineTo(x+12+(80-y)*a[1],80);g.lineTo(x+12,y+15);g.closePath()};
const holes=(g,q)=>{g.globalCompositeOperation="destination-out";fill(g,"#000",g=>{winBox(g,q)});fill(g,"#000",g=>paneBox(g,q));g.globalCompositeOperation="source-over"};
const nightRoom=layer(g=>{const q=geo();room(g,q,PAL.night);holes(g,q)});
const lampRoom=layer(g=>{const q=geo();room(g,q,PAL.night);for(const w of[1,0]){g.save();g.beginPath();cone(g,q,w);g.clip();room(g,q,w?PAL.half:PAL.lit);g.restore()}
 /* the shade itself, glowing */
 const l=q.lamp;holes(g,q);fill(g,"#e09a45",g=>{g.moveTo(l.x-6,l.y-16);g.lineTo(l.x+10,l.y-16);g.quadraticCurveTo(l.x+14,l.y+4,l.x+22,l.y+13);g.lineTo(l.x-19,l.y+13);g.quadraticCurveTo(l.x-10,l.y+4,l.x-6,l.y-16)});fill(g,"#ffd68c",g=>{g.moveTo(l.x+1,l.y-16);g.lineTo(l.x+10,l.y-16);g.quadraticCurveTo(l.x+14,l.y+4,l.x+22,l.y+13);g.lineTo(l.x+5,l.y+13)});dot(g,"#fff6d8",l.x+1.500,l.y+14,18,4)});
const dawnRoom=layer(g=>{const q=geo(),w=q.win;room(g,q,PAL.dawn);g.save();g.beginPath();g.moveTo(w.x+w.w,w.y);g.lineTo(w.x,w.y);g.lineTo(w.x-330,60);g.lineTo(w.x+w.w-150,60);g.closePath();g.clip();room(g,q,PAL.sun);g.restore();holes(g,q);
 const l=q.lamp;fill(g,"#a97b7c",g=>{g.moveTo(l.x-6,l.y-16);g.lineTo(l.x+10,l.y-16);g.quadraticCurveTo(l.x+14,l.y+4,l.x+22,l.y+13);g.lineTo(l.x-19,l.y+13);g.quadraticCurveTo(l.x-10,l.y+4,l.x-6,l.y-16)})});
/* behind the glass: a night sky and an empty corridor */
const hallway=(g,q,c)=>{const d=q.pane,m=d.x+d.w*.56,v=d.y+(d.b-d.y)*.36,B=d.b+4,z=d.w*.13;g.save();g.beginPath();paneBox(g,q);g.clip();
 fill(g,c[0],g=>g.rect(d.x,d.y,d.w,B-d.y));poly(g,c[1],d.x,B,d.x+d.w,B,m+z,v+34,m-z,v+34);poly(g,c[2],d.x+d.w,d.y,d.x+d.w,B,m+z,v+34,m+z,v-22);poly(g,c[3],d.x,d.y,d.x+d.w,d.y,m+z,v-22,m-z,v-22);box(g,c[4],m-z,v-22,z*2,56);
 poly(g,c[5],m-z*.5,v+34,m+z*.5,v+34,d.x+d.w*.86,B,d.x+d.w*.2,B);for(const k of[.18,.5])poly(g,c[4],m+z+(d.x+d.w-m-z)*k,v-16-k*30,m+z+(d.x+d.w-m-z)*(k+.2),v-20-k*44,m+z+(d.x+d.w-m-z)*(k+.2),v+18+k*36,m+z+(d.x+d.w-m-z)*k,v+16+k*22);g.restore()};
const behind=layer(g=>{const q=geo(),w=q.win;g.fillStyle=lg(g,0,w.y,0,w.b,"#04101a","#072433","#0f4149","#2b6b65");g.fillRect(-q.HW-20,-q.H-20,q.HW*2+40,q.H+80);
 for(const[a,b,r]of stars)dot(g,"rgba(200,232,222,.55)",w.x+a*w.w,w.y+b*(w.b-w.y)*.6,r*.8);
 hallway(g,q,["#2a6660","#1c4c4a","#367a70","#1a4544","#a9dcc6","#235a55"])});
const behindDawn=layer(g=>{const q=geo(),w=q.win;g.fillStyle=lg(g,0,w.y,0,w.b,"#6f86b8","#e59aa4","#ffc59a","#ffe9bd");g.fillRect(-q.HW-20,-q.H-20,q.HW*2+40,q.H+80);
 const X=w.x+w.w*.62,Y=w.b-46;glow(g,"rgba(255,246,206,.9)",X,Y,110);dot(g,"#fff6d6",X,Y,24);hallway(g,q,["#e7b49a","#c98f8a","#f3c8a6","#d6a496","#fff0cf","#d98f86"])});
const vignette=layer(g=>{const q=geo(),W=q.HW+20;g.fillStyle=lg(g,-W,0,W,0,"rgba(2,10,17,.62)","rgba(2,10,17,.12)","rgba(2,10,17,0)","rgba(2,10,17,0)","rgba(2,10,17,.12)","rgba(2,10,17,.62)");g.fillRect(-W,-q.H-20,W*2,q.H+900);g.fillStyle=lg(g,0,-q.H,0,-q.H+130,"rgba(2,10,17,.72)","rgba(2,10,17,0)");g.fillRect(-W,-q.H-20,W*2,150);g.fillStyle=lg(g,0,-70,0,20,"rgba(2,10,17,0)","rgba(2,10,17,.55)");g.fillRect(-W,-70,W*2,170)});

/* ---------- outside ---------- */
function country(g,q,dw,moons,T1){
 const w=q.win,L=w.x-4,R=w.x+w.w+4,B=w.b+2,hills=(c,k,y,a,b,s,st)=>fill(g,c,g=>{g.moveTo(L,B);for(let x=L;x<=R+st;x+=st)g.lineTo(x,y+hill(x+dist*k,a,b,s));g.lineTo(R,B)});
 if(dw<.98){const moon=([x,y,r])=>{spark(g,TEAL,x,y,r*3.600,.5*(1-dw));dot(g,"#dff3df",x,y,r);dot(g,"#b4d9c8",x-r*.35,y-r*.2,r*.24);dot(g,"#b4d9c8",x+r*.3,y+r*.35,r*.18);dot(g,"#b4d9c8",x+r*.1,y-r*.5,r*.12)};g.globalAlpha=1-dw;moon(q.moon);if(moons>1)moon(q.moon2);g.globalAlpha=1}
 hills(between("#154650","#d98f94",dw),.03,B-50,.017,7,2,12);
 for(let i=0;i<2;i++){const y=B-46+i*13+sin(T1*.3+i)*2;fill(g,dw>.5?"rgba(255,240,214,.35)":"rgba(170,222,206,.10)",g=>rr(g,L-20+i*30+sin(T1*.12+i*2)*16,y,w.w*.8,6,3))}
 hills(between("#0c2f3a","#a9647c",dw),.12,B-30,.021,6,4,10);
 {const k=.42,gap=46,n0=floor((L+dist*k)/gap),c=between("#071e29","#7a4766",dw);for(let n=n0;n*gap-dist*k<R+gap;n++){const z=hash(n+60);if(z<.4)continue;const x=n*gap-dist*k,h=26+z*26;line(g,c,2.500,g=>{g.moveTo(x,B);g.lineTo(x+2,B-h);g.moveTo(x+1,B-h*.5);g.lineTo(x+9,B-h*.8);g.moveTo(x+1,B-h*.62);g.lineTo(x-8,B-h*.92);g.moveTo(x+2,B-h);g.lineTo(x+7,B-h-8);g.moveTo(x+2,B-h);g.lineTo(x-4,B-h-7)})}}
 hills(between("#05161f","#5e3557",dw),.8,B-9,.03,3,3,10);
}
function blackout(g,q,T1,k){
 const w=q.win;g.globalAlpha=k;fill(g,"#02080d",g=>g.rect(w.x-4,w.y-4,w.w+8,w.b-w.y+8));if(!calm){const f=pass(T1);if(f<1){const X=mix(w.x+w.w+90,w.x-90,f);g.save();g.globalAlpha=k*.8;fill(g,"#ffd596",g=>rr(g,X-46,w.y+16,92,5,2.500));fill(g,"#e8944a",g=>rr(g,X-30,w.y+13,60,11,5));g.restore();spark(g,AMBER,X,w.y+18,70,.7)}}g.globalAlpha=1;
}
/* tunnel lamps go by: 0 to 1 while one crosses, above 1 in between */
const PASS=1.050,pass=T1=>(T1%PASS)/.42;

/* ---------- the shape in the corridor glass: 0 far away .. 4 against the glass ---------- */
function shape(g,q,d,T1,S,lit){
 const p=q.pane,m=p.x+p.w*.56,B=p.b+4,fl=p.y+(p.b-p.y)*.36+34,ink="#06161d",sway=sin(T1*.7)*.03;
 g.save();g.beginPath();paneBox(g,q);g.clip();
 const body=(x,foot,h,tilt,arm)=>{/* thin, too tall, head a little small, arms past the knees */
  const u1=h/100;g.save();g.translate(x,foot);g.scale(u1,u1);g.rotate(sway*.5);
  fill(g,ink,g=>{g.moveTo(-15,2);g.bezierCurveTo(-10,-30,-19,-60,-13,-74);g.quadraticCurveTo(-8,-80,-3,-81);g.lineTo(3,-81);g.quadraticCurveTo(9,-80,14,-74);g.bezierCurveTo(19,-60,11,-30,15,2)});
  line(g,ink,4.600,g=>{g.moveTo(-13,-72);g.quadraticCurveTo(-21,-50,-18,-26);if(arm){g.moveTo(13,-72);g.quadraticCurveTo(25,-66,22,-88)}else{g.moveTo(13,-72);g.quadraticCurveTo(21,-50,19,-24)}});
  line(g,ink,5,g=>{g.moveTo(0,-78);g.lineTo(sin(tilt)*3,-88)});g.translate(sin(tilt)*4,-93);g.rotate(tilt);dot(g,ink,0,0,7.400,9.600);
  if(h>120)for(const s of[-1,1])dot(g,"#cfeadb",s*2.800,.5,1.250,1.250*wink(T1+3,5.200,.3));g.restore()};
 if(d<.5)body(m+sin(T1*.4)*.6,fl+1,24+d*14,0);
 else if(d<1.5)body(m-1,fl+22+(d-1)*16,66+(d-1)*30,.06);
 else if(d<2.5)body(m-3,B-18,(B-p.y)*.66,.3);
 else if(d<3.5){body(p.x+p.w*.5,B+34,(B-p.y)*1.120,-.24);hand(g,p.x+p.w*.76,p.y+(B-p.y)*.55,p.w/62,ink)}
 else{/* the face on the glass. There isn't much of one */
  const x=p.x+p.w*.48,y=p.y+(B-p.y)*.36,z=p.w/48;fill(g,ink,g=>{g.moveTo(x-34*z,B+4);g.bezierCurveTo(x-34*z,y+70*z,x-15*z,y+60*z,x-9*z,y+34*z);g.lineTo(x+11*z,y+34*z);g.bezierCurveTo(x+17*z,y+60*z,x+34*z,y+70*z,x+34*z,B+4)});
  g.save();g.translate(x,y);g.rotate(.13+sway);dot(g,ink,0,0,21*z,29*z);dot(g,"#0f2a33",4*z,-2*z,15*z,23*z);const b=wink(T1,4.300,.32);for(const s of[-1,1]){dot(g,"#04121a",s*8*z,-3*z,5.500*z,6.500*z);if(b>.2){dot(g,"#e6f7e4",s*8*z,-3*z,3.300*z,3.300*z*b);dot(g,"#04121a",s*8*z+.6*z,-3*z,1.300*z,1.300*z*b)}}g.restore();
  hand(g,p.x+p.w*.8,y+62*z,z*.95,ink);hand(g,p.x+p.w*.16,y+78*z,-z*.9,ink);
  spark(g,FOG,x+2*z,y+24*z,24*z,.34+.26*sin(T1*1.500))}
 g.globalAlpha=.16;poly(g,"#dff5ea",p.x+p.w*.62,p.y,p.x+p.w*.9,p.y,p.x+p.w*.3,B,p.x+p.w*.02,B);g.globalAlpha=1;
 g.restore();
}
const hand=(g,x,y,z,c)=>{g.save();g.translate(x,y);g.scale(z,abs(z));dot(g,c,0,0,6.500,8);line(g,c,3.600,g=>{for(const[a,b]of[[-9,-12],[-4.500,-19],[1,-20],[6,-16]]){g.moveTo(a*.4,-3);g.lineTo(a,b)}g.moveTo(4,2);g.lineTo(11,-3)});line(g,c,8,g=>{g.moveTo(0,6);g.lineTo(3,26)});g.restore()};
/* long fingers round the edge of the door, when it is as near as it gets */
function fingers(g,q,k,T1){if(k<.02)return;const x=q.pane.x+q.pane.w+11,y=q.pane.y+(q.pane.b-q.pane.y)*.56;for(let i=0;i<4;i++){const z=k*(1+.06*sin(T1*2+i*.9))*(i==3?.76:1);line(g,"#06161d",6.500,g=>{g.moveTo(x-7,y+i*9);g.quadraticCurveTo(x+7*z,y-3+i*9,x+15*z,y+3+i*9)});dot(g,"#2f6a66",x+15*z,y+2.500+i*9,1.600)}}

/* ---------- small things ---------- */
function clockFace(g,q,S,how,T1){
 const{x,y,r}=q.clock;fill(g,"#04121a",g=>g.arc(x,y+1.500,r+2.500,0,T));fill(g,"#7f7a4c",g=>g.arc(x,y,r+1.500,0,T));spark(g,TEAL,x,y,r*1.900,.32);dot(g,"#c9ecd6",x,y,r-2);dot(g,"#e4f8e4",x+1,y-1,r-5);
 for(let i=0;i<12;i++){const a=i*PI/6,b=i%3?1.200:2.100;dot(g,"#123a42",x+sin(a)*(r-5),y-cos(a)*(r-5),b)}
 if(how=="none"){dot(g,"#123a42",x,y,2.200);return}
 const back=how=="back",m=(S.clock??(S.hour||0)*60)+23*60,hand_=(a,l,W,c)=>line(g,c,W,g=>{g.moveTo(x-sin(a)*l*.2,y+cos(a)*l*.2);g.lineTo(x+sin(a)*l,y-cos(a)*l)});
 const run=back?-T1*.55:0,sec=back?-(floor(T1*2)+smooth((T1*2%1)*4))/30:(floor(T1)+smooth((T1%1)*6))/60;
 hand_(m/720*T+run/12,r*.42,3.400,"#0c2c34");hand_(m/60*T+run,r*.66,2.600,"#0c2c34");hand_(sec*T,r*.74,2,"#d3472c");dot(g,"#d3472c",x,y,2.300);
}
const faces=new Map();
/* a still portrait in the glass colours, painted once a character */
const portrait=(ch,mode="glass")=>{const id=ch.n+nr(ch)+mode;let c=faces.get(id);if(!c){const s=slate(),g=s.open(-80,-318,160,214,1.500,mode);s.mode=null;fill(g,mode=="glass"?"#0d3038":"#2b4a45",g=>g.rect(-80,-318,160,214));s.mode=mode;figure(g,ch,{...BASE,hap:0,br:0,c:.7,pup:1.050,lid:.04},1);c=s.c;if(faces.size>24)faces.clear();faces.set(id,c)}return c};
function picture(g,q,ch,k){
 const c=q.pic,x=c.x-c.w/2,y=c.y-c.h/2;
 if(ch){g.drawImage(portrait(ch),x,y,c.w,c.h);return}
 const L=(a,b)=>between(a,b,k);fill(g,L("#3d7270","#a9c7a2"),g=>g.rect(x,y,c.w,c.h));g.save();g.beginPath();g.rect(x,y,c.w,c.h);g.clip();dot(g,L("#8ab7a2","#fff0c0"),x+c.w*.7,y+c.h*.24,4.500);poly(g,L("#285a5c","#6f9a83"),x,y+c.h*.6,x+c.w*.36,y+c.h*.28,x+c.w*.8,y+c.h*.66,x+c.w,y+c.h*.5,x+c.w,y+c.h,x,y+c.h);fill(g,L("#163e44","#3c6a5b"),g=>{g.moveTo(x,y+c.h*.72);g.quadraticCurveTo(x+c.w*.5,y+c.h*.6,x+c.w,y+c.h*.8);g.lineTo(x+c.w,y+c.h);g.lineTo(x,y+c.h)});poly(g,L("#0c2a32","#7d3a3a"),x+c.w*.3,y+c.h*.78,x+c.w*.3,y+c.h*.66,x+c.w*.42,y+c.h*.56,x+c.w*.54,y+c.h*.66,x+c.w*.54,y+c.h*.78);box(g,"#ffd27a",x+c.w*.39,y+c.h*.69,3,4);g.restore();
}
function hungCoat(g,q,k,L){
 const{x,y}=q.hook,b=-72;g.save();g.translate(x,y);const h=b-y;
 fill(g,between("#07141c","#2b4038",L),g=>{g.moveTo(-5,2);g.quadraticCurveTo(-19,6,-21,30);g.lineTo(-24,h-14);g.quadraticCurveTo(0,h-4,23,h-14);g.lineTo(21,30);g.quadraticCurveTo(19,6,5,2);g.closePath()});
 fill(g,between("#12303a","#6f8464",L),g=>{g.moveTo(5,2);g.quadraticCurveTo(19,6,21,30);g.lineTo(23,h-14);g.lineTo(13,h-11);g.lineTo(12,34);g.quadraticCurveTo(10,14,1,6)});
 fill(g,between("#12303a","#8fa07a",L),g=>{g.moveTo(-5,2);g.lineTo(-12,20);g.lineTo(0,46);g.lineTo(11,20);g.lineTo(5,2);g.quadraticCurveTo(0,10,-5,2)});line(g,between("#12303a","#6f8464",L),2.500,g=>{g.moveTo(0,46);g.lineTo(0,h-10);g.moveTo(-14,36);g.quadraticCurveTo(-17,h*.4,-15,h*.62)});for(let i=0;i<3;i++)dot(g,between("#4d5a48","#c39a55",L),4,58+i*17,2);
 for(const s of[-1,1]){const X=s*9;fill(g,between("#03090e","#20151a",L),g=>{g.moveTo(X-6,h);g.quadraticCurveTo(X-7,h+11,X-7,h+15);g.lineTo(X+7,h+15);g.quadraticCurveTo(X+7,h+4,X+4,h)});line(g,between("#1a424b","#a89a68",L),2,g=>{g.moveTo(X-5,h+11);g.quadraticCurveTo(X,h+8,X+5,h+11)})}
 g.restore();
}
function bagOn(g,q,br,L,T1){
 const s=br?.5+.5*sin(T1*2.400):0,x=q.bag.x,y=q.rack;g.save();g.translate(x,y);g.scale(1+s*.10,1+s*.17);const C=(a,b)=>between(a,b,L*.75);
 fill(g,C("#2c1522","#6d2a33"),g=>{g.moveTo(-33,0);g.quadraticCurveTo(-37,-20,-24,-31);g.lineTo(24,-31);g.quadraticCurveTo(37,-20,33,0);g.closePath()});fill(g,C("#1c0f19","#4a1f2b"),g=>{g.moveTo(-33,0);g.quadraticCurveTo(-37,-20,-24,-31);g.lineTo(-10,-31);g.quadraticCurveTo(-20,-18,-16,0)});line(g,C("#5a2c3a","#c4644f"),2.500,g=>{g.moveTo(-4,-29.500);g.lineTo(23,-29.500);g.quadraticCurveTo(33,-20,31,-5)});
 fill(g,C("#4d5a48","#c39a55"),g=>rr(g,-25,-34,50,5,2.500));if(s>.3)fill(g,"#02070b",g=>{g.moveTo(-20,-34);g.quadraticCurveTo(0,-34-s*9,20,-34);g.quadraticCurveTo(0,-32,-20,-34)});line(g,C("#3a1d2b","#8c3a40"),4,g=>{g.moveTo(-12,-35);g.quadraticCurveTo(0,-50,12,-35)});dot(g,C("#7b8566","#ffdf9c"),0,-28,3);
 g.restore();
}
function cup(g,x,y,L,T1,j){
 g.save();g.translate(x,y+j);const C=(a,b)=>between(a,b,L);dot(g,C("#4f6d6c","#e0c795"),0,-2,23,4.500);dot(g,C("#7f9d95","#fff2d4"),1,-3,18,3);
 fill(g,C("#8fb0a6","#fff4dc"),g=>{g.moveTo(-15,-27);g.lineTo(15,-27);g.quadraticCurveTo(14,-4,6,-4);g.lineTo(-6,-4);g.quadraticCurveTo(-14,-4,-15,-27)});fill(g,C("#557773","#d3a978"),g=>{g.moveTo(-15,-27);g.lineTo(-5,-27);g.quadraticCurveTo(-5,-10,-3,-4);g.lineTo(-6,-4);g.quadraticCurveTo(-14,-4,-15,-27)});line(g,C("#8fb0a6","#fff4dc"),4,g=>g.arc(16,-17,6.500,-1.400,1.500));dot(g,C("#0a1f26","#6e3a2c"),0,-27,13.500,3);
 for(const p of[0,.5]){const f=(T1*.22+p)%1;g.globalAlpha=.42*sin(f*PI);line(g,"#d6ece2",3,g=>{g.moveTo(-3+p*7,-33-f*22);g.quadraticCurveTo(4+sin(T1*1.400+p*6)*5,-43-f*22,-1+p*7,-55-f*22)});g.globalAlpha=1}
 g.restore();
}
/* a candle: lit, just gone out (age seconds ago) or long cold */
function candle(g,x,y,h,on,age,T1,i,j=0){
 g.save();g.translate(x,y+j);const s=calm?0:sin(T1*7+i*2)*.5+sin(T1*12.700+i)*.5;
 dot(g,"#5d5232",0,-1,10,3);dot(g,on?"#d6a354":"#6f7a5c",0,-2.500,9,2.600);
 fill(g,on?"#ffe9c0":"#8fa79b",g=>{g.moveTo(-5,-3);g.lineTo(-5,-h);g.quadraticCurveTo(0,-h-3,5,-h);g.lineTo(5,-3)});fill(g,on?"#e3a868":"#58756f",g=>{g.moveTo(-5,-3);g.lineTo(-5,-h);g.lineTo(-1.500,-h-1);g.lineTo(-1.500,-3)});if(on)dot(g,"#fff8df",3,-h+7,1.700,5);
 line(g,"#24161a",1.800,g=>{g.moveTo(0,-h);g.lineTo(.5,-h-5)});
 if(on){const z=1+s*.06;fill(g,"#f08a35",g=>{g.moveTo(0,-h-21*z);g.bezierCurveTo(8+s,-h-9,6,-h-2,0,-h-2);g.bezierCurveTo(-6,-h-2,-7+s,-h-9,0,-h-21*z)});fill(g,"#ffe59a",g=>{g.moveTo(0,-h-15*z);g.bezierCurveTo(5+s*.6,-h-8,4,-h-3,0,-h-3);g.bezierCurveTo(-4,-h-3,-4+s*.6,-h-8,0,-h-15*z)});dot(g,"#fffbe6",0,-h-6,1.900,3)}
 else if(age<4.500){const a=cl(1-age/4.500);if(age<.9)dot(g,"#ff8a3c",.5,-h-5,2.200);for(let n=0;n<3;n++){g.globalAlpha=a*(.55-n*.14);line(g,"#b9d3c8",3+n*1.500,g=>{const r=min(1,age/1.200)*64;g.moveTo(0,-h-7);g.bezierCurveTo(9*sin(T1*1.700+n),-h-r*.4,-11*sin(T1*1.300+n),-h-r*.7,7*sin(T1+n*2),-h-r-n*7)})}g.globalAlpha=1}
 g.restore();
}
/* chalk on the picture: a ring that draws itself */
function ring(g,x,y,rx,ry,k){if(k<=0)return;for(const[c,w]of[["#03101899",8],["#ffe9a8",4]])line(g,c,w,g=>{for(let i=0;i<=40*k;i++){const a=-2.200+i/40*T*1.060,z=1+.04*sin(i*.5)+i*.0014;i?g.lineTo(x+cos(a)*rx*z,y+sin(a)*ry*z):g.moveTo(x+cos(a)*rx,y+sin(a)*ry)}})}

/* ---------- memory between frames ---------- */
const fresh_=()=>({phase:null,at:0,light:1,dark:0,dawn:0,near:0,out:[-99,-99,-99],lit:[1,1,1],n:null,hist:[],ch:null,you:null,last:0});
let mem=fresh_();
const LIGHTS={title:1,sit:1,tunnel:0,back:1,judge:1,wrong:.8,right:1,dawn:1,end:1};
function remember(M,S,dt){
 if(t<M.last||t-M.last>20)Object.assign(M,fresh_());M.last=t;
 if(M.phase!==S.phase){M.phase=S.phase;M.at=t}
 const ez=(k,to,v)=>{M[k]+=(to-M[k])*(1-exp(-dt*v));if(abs(M[k]-to)<.004)M[k]=to};
 M.dark=max(tun,S.phase=="tunnel"&&S.light==null?1:0);if(S.phase=="tunnel")M.dark=max(M.dark,1-(S.light??0));
 let L=S.light??LIGHTS[S.phase]??1;const age=t-M.at;
 /* the lamp is old: now and then it thinks about it */
 M.flick=1;if(!calm&&!S.gentle&&L>.5){const f=(t+3)%11.300;if(f<.09||f>.2&&f<.26)M.flick=.62}
 if(S.scare&&S.scare.kind=="lights"&&!S.gentle){const a=t-S.scare.at;if(a>=0&&a<1.100)L=0}
 if(S.light!=null&&!S.scare)M.light=L;else ez("light",L,L<M.light?18:7);
 ez("dawn",S.dawn??(S.phase=="dawn"?1:0),S.dawn!=null?30:1.200);
 ez("near",(S.near??cl((3-(S.candles??3))/3))*4,calm?60:2.200);
 const n=S.candles??3;if(M.n!==n){if(M.n!=null&&n<M.n)for(let i=n;i<M.n;i++)M.out[i]=t;M.n=n}
 if(S.actor){if(M.ch!==S.actor){M.ch=S.actor;M.hist=[]}if(dt>0){M.hist.push([t,S.actor.e]);while(M.hist.length>2&&M.hist[0][0]<t-1.400)M.hist.shift()}}
 if(S.you!=null&&!S.me){const c=CH[S.you]||CH[0];if(!M.you||M.you.ch!==c)M.you=actor(c,{mood:"listen"});M.you.step(dt)}else M.you=null;
}
const ago=(M,s)=>{let e=M.hist.length?M.hist[0][1]:null;for(const[a,q]of M.hist)if(a<=t-s)e=q;return e};

/* ---------- the picture ---------- */
const STILL={...BASE,hap:0,br:0};
const twistOf=(S,on)=>on&&S.twist&&MOD[S.twist.id]?S.twist:null;
/* the face an actor shows, with the twist's movement in it */
const faceNow=(a,w,k)=>w&&w.face?w.face(a.e,t,k):a.e;
function paint(g,S,M,on=true){
 const q=geo(),tw=twistOf(S,on),id=tw&&tw.id,k=tw?tw.k??1:0,m=tw?MOD[id]:NONE,a=S.actor,ch=S.ch||a&&a.ch,w=tw&&ch?wrong(ch,id,k):ch&&nr(ch)>=0?ch:ch;
 const T1=t,L=M.light*M.flick,dw=M.dawn,dk=M.dark,flames=M.n??3,warm=flames/3,fk=calm?1:1+.05*sin(T1*7)+.04*sin(T1*11.300),j=calm?0:jolt*.6;
 const e=a?w&&w.face?w.face(a.e,T1,k):a.e:STILL,standing=S.wild=="conductor",it=ch===Sleeper.cast.it;
 const X=q.X+(m.moved?64*k:0)-(S.wild=="two"?46:0)+(it?20:0),s=q.s*(m.closer?mix(1,1.250,k):1)*(S.wild=="two"?.86:1)*(it?.92:1),Y=q.Y+(m.closer?18*k:0)-(standing?14:0);
 /* behind the glass */
 if(dw<1)behind(g);if(dw>0){g.globalAlpha=dw;behindDawn(g);g.globalAlpha=1}
 g.save();g.beginPath();winBox(g,q);g.clip();
 if(dk<.98)country(g,q,dw,m.moons&&k>.4?2:1,T1);if(dk>.01)blackout(g,q,T1,dk);
 /* what the window gives back */
 const vis=(1-dw)*mix(.86,1,dk);
 if(vis>.02){const W=q.win,d=min(2,dpr*u),y=GLASS.open(W.x,W.y,W.w,W.b-W.y,d,"glass"),rs=q.refl.s,ry=W.b+34*(1-q.f*.2);
  const me=S.me||M.you;
  if(a&&!(m.refl=="none"&&k>.4)){const r=m.refl,c2=r=="back"?{...(ch),i_:nr(ch),mod:{rear:1}}:w;let E=e;if(r=="smile")E={...e,c:1.250,o:max(.62,e.o),mw:33,grin:1,ba:.9,bl:0,bR:0,lid:.16,pup:.72,ol:1.050,or:1.050};if(r=="looks")E={...a.e,px:0,py:.06,hx:0,tilt:0,ol:1.150,or:1.150,lid:0,pup:.82,c:.1,o:0,mw:17,bl:.2,bR:.2};
   y.save();y.translate(q.refl.x+(m.moved?34*k:0)+(S.wild=="two"?-14:0),ry);y.scale(-rs*(m.closer?1.080:1),rs*(m.closer?1.080:1));if(r=="looks")y.scale(-1,1);figure(y,c2,E,T1);y.restore();
   if(S.second){y.save();y.translate(q.refl.x+44,ry);y.scale(-rs,rs);figure(y,S.second.ch,S.second.e,T1);y.restore()}}
  if(me&&!(m.you=="none"&&k>.4)){let E=me.e;if(m.you=="smile")E={...E,c:1.250,o:.6,mw:32,grin:1,lid:.05,pup:.8,ol:1.100,or:1.100,bl:.5,bR:.5,px:0,py:0};y.save();y.translate(q.you.x,W.b+22);y.scale(-q.you.s,q.you.s);figure(y,me.ch,E,T1);y.restore()}
  /* the cold bottom of the glass, and the candles again */
  GLASS.over(GLASS.fade||(GLASS.fade=lg(y,0,W.b-70,0,W.b+6,"rgba(4,18,27,0)","rgba(4,18,27,.6)")));
  g.globalAlpha=vis;GLASS.show(g);g.globalAlpha=1;
  if(dw<.5)for(let i=0;i<flames;i++){const cx_=q.candles[i]+7,cy_=W.b-30+(S.hour||0)*1.600;g.globalAlpha=.4*vis;fill(g,"#ffb45e",g=>{g.moveTo(cx_,cy_-20);g.bezierCurveTo(cx_+6,cy_-9,cx_+4,cy_-2,cx_,cy_-2);g.bezierCurveTo(cx_-4,cy_-2,cx_-6,cy_-9,cx_,cy_-20)});g.globalAlpha=1}}
 /* a cold sheen across the glass */
 g.globalAlpha=.07;const W=q.win;poly(g,"#dff5ea",W.x+W.w*.7,W.y,W.x+W.w*.86,W.y,W.x+W.w*.5,W.b,W.x+W.w*.34,W.b);g.globalAlpha=1;
 g.restore();
 /* the corridor */
 if(dw>.4){if(S.walk>=0&&CH[S.walk])stroll(g,q,CH[S.walk],T1)}
 else{const jump=S.scare&&S.scare.kind=="near"&&!S.gentle&&t-S.scare.at>=0&&t-S.scare.at<.7;if(dk<.9||jump||true)shape(g,q,jump?4:round(M.near),T1,S,L);if(dk>.05){g.save();g.beginPath();paneBox(g,q);g.clip();g.globalAlpha=dk*.62;fill(g,"#02080d",g=>g.rect(q.pane.x,q.pane.y,q.pane.w,q.pane.b-q.pane.y));g.restore()}}
 /* the room */
 if(dw<1){if(L<1)nightRoom(g);if(L>0){g.globalAlpha=L;lampRoom(g);g.globalAlpha=1}}if(dw>0){g.globalAlpha=dw;dawnRoom(g);g.globalAlpha=1}
 const LL=max(L,dw);
 if(dw<.4&&round(M.near)>=4&&!S.gentle)fingers(g,q,cl(M.near-3)*(1-dw),T1);
 /* the candles wash the wall, so that whatever stands in front of it throws a shadow worth looking at */
 if(flames&&dw<.9){g.save();g.beginPath();g.rect(-q.HW-20,-q.H-20,q.HW*2+40,q.H+100);paneBox(g,q);winBox(g,q);g.clip("evenodd");spark(g,"232,190,120",q.X-52,-292,190,(.5+.16*warm)*mix(.45,1,L)*(1-dw)*fk);g.restore()}
 bagOn(g,q,m.bag&&k>.1,LL,T1);
 /* the shadow the candles throw up the wall */
 if(a&&!standing){const late=m.shadow=="late"&&k>.4,E=late?w.face(ago(M,.95)||a.e,T1-.95,k):e,y=SHADE.open(-170,-440,340,500,.24,"ink");figure(y,w,E,T1);
  if(m.shadow=="ears"&&k>.2){y.save();y.translate(e.x+e.hx,-196+e.hy);y.rotate(e.tilt);for(const z of[-1,1]){y.save();y.translate(z*24-10,-(nr(ch)==1?120:nr(ch)==5?120:54));y.rotate(z*.17-.12+sin(T1*1.700+z)*.05);y.scale(k,k);fill(y,"#000",y=>{y.moveTo(-15,20);y.bezierCurveTo(-24,-50,-12,-118,0,-124);y.bezierCurveTo(14,-118,24,-50,15,20)});y.restore()}y.restore()}
  const big=1.270+(3-flames)*.03;g.save();g.beginPath();g.rect(-q.HW-20,-q.H-20,q.HW*2+40,q.H+100);paneBox(g,q);winBox(g,q);g.clip("evenodd");g.globalAlpha=(.62-.2*dw)*mix(.55,1,LL)*(flames?1:.55);g.translate(X-(m.moved?44:50)+(calm?0:sin(T1*7)*.7),Y+6);g.scale(s*big*fk**.2,s*big);SHADE.show(g);g.restore()}
 picture(g,q,m.portrait&&k>.4&&ch?ch:null,LL);
 clockFace(g,q,S,k>.4?m.clock:null,T1);
 if(m.coatOn&&k>.4)hungCoat(g,q,k,LL);
 /* candles on the sill */
 const ch_=34-(S.hour||0)*1.900;for(let i=0;i<3;i++)candle(g,q.candles[i],q.sill+2,ch_-[0,4,2][i],i<flames&&dw<.6,i<flames?99:t-M.out[i],T1,i,j*.4);
 /* somebody */
 if(S.second){sitter(g,SIT2,S.second.ch,S.second.e,q.X+62,Y,s,L,dw,dk,warm,S,M)}
 if(a)sitter(g,SIT,w,e,X,Y,s,L,dw,dk,warm,S,M,a,standing);
 else if(dw<.05&&S.wild=="empty")emptySeat(g,q,T1,LL);
 /* light in the air */
 if(L>.02&&dw<.9){g.save();g.globalAlpha=.075*L*(1-dw);fill(g,"#ffdf9a",g=>cone(g,q,0));g.globalAlpha=.05*L*(1-dw);fill(g,"#ffcf87",g=>cone(g,q,1));g.restore();spark(g,AMBER,q.lamp.x+1,q.lamp.y+16,54,.75*L*(1-dw))}
 if(dw<.6)for(let i=0;i<flames;i++)spark(g,AMBER,q.candles[i],q.sill-ch_-6,46*fk,(.42+.2*(1-L))*(1-dw));
 dust(g,q,T1,L,dw);
 /* the table */
 const p=q.table,C=(a,b)=>between(a,b,LL);fill(g,"#050f15",g=>rr(g,p.x+4,p.y+7,p.w,13,5));fill(g,C("#33362f","#b98544"),g=>rr(g,p.x,p.y,p.w,11,5));fill(g,C("#6b7a62","#ffdc97"),g=>rr(g,p.x+6,p.y+1,p.w-14,2.600,1.300));
 const cs=k>.4?m.cup:null;if(cs!="other")cup(g,q.cup[0],p.y+1,LL,T1,j);if(cs)cup(g,q.cup[1],p.y+1,LL,T1+.7,j);
 /* a tunnel lamp sweeps the dark */
 if(dk>.1&&!calm&&!S.gentle){const f=pass(T1);if(f<1){const x=mix(q.HW+80,-q.HW-160,f);g.save();g.globalAlpha=dk*.2;poly(g,"#ffc98a",x,-q.H-20,x+66,-q.H-20,x-20,60,x-110,60);g.restore()}}
 vignette(g);
}
/* a person on the bench, relit */
function sitter(g,o,c,e,X,Y,s,L,dw,dk,warm,S,M,a,standing){
 const d=min(2,dpr*u*s),y=o.open(-170,-440,340,500,d,dw>.5?"dawn":"lamp");
 if(standing){fill(y,"#1d2b52",g=>rr(g,-92,-6,184,80,10))}
 figure(y,c,e,t);
 if(!o.sink){o.sink=lg(y,0,-86,0,34,"rgba(4,17,27,0)","rgba(4,17,27,.78)");o.left=lg(y,-96,0,34,0,"rgba(4,19,30,.62)","rgba(4,19,30,0)");o.glim=lg(y,112,0,6,0,"rgba(255,158,78,.42)","rgba(255,158,78,0)")}
 if(dw<.5){o.over(o.left);o.over(o.sink)}
 const D=(1-L)*(1-dw);if(D>.02){o.over(`rgba(3,14,22,${D*.86})`);if(warm&&dw<.5){y.globalAlpha=D*warm*.8;o.over(o.glim);y.globalAlpha=1}}
 g.save();g.translate(X,Y);g.scale(s,s);o.show(g);if(a&&a.emo){g.translate(e.x+e.hx,e.y+e.hy);fx(g,c,a.emo.k,t-a.emo.at,a.emo.T>EMO_T?0:1)}else if(a&&FX[a.mood]){g.translate(e.x+e.hx,e.y+e.hy);FX[a.mood](g,c,M.moodAge||0,1)}g.restore();
}
function emptySeat(g,q,T1,L){const x=q.X+4;fill(g,between("#1e0e19","#5e1f2b",L),g=>g.ellipse(x,-52,52,38,0,0,T));fill(g,between("#24111d","#6d2530",L),g=>g.ellipse(x+6,-46,42,32,0,0,T));for(const p of[0,.33,.66]){const f=(T1*.16+p)%1;g.globalAlpha=.3*sin(f*PI);line(g,"#d6ece2",4,g=>{const X=x-22+p*62;g.moveTo(X,-70-f*50);g.bezierCurveTo(X+10*sin(T1+p*9),-88-f*50,X-10*sin(T1*.8+p*9),-104-f*50,X+4,-122-f*50)})}g.globalAlpha=1}
function dust(g,q,T1,L,dw){const n=calm?14:26,a0=max(L*.9,dw)*.8;if(a0<.03)return;for(let i=0;i<n;i++){const z=hash(i+3),x=((hash(i)*420+T1*(2+z*5))%420)-250,y=-((hash(i+50)*q.H+T1*(3+z*6)*(i%2?1:.6))%q.H),tw=.5+.5*sin(T1*(.6+z)+i*2),edge=q.lamp.x-(y-q.lamp.y)*1.120;if(!dw&&(x<edge||x>q.lamp.x+30))continue;g.globalAlpha=a0*tw*(.3+z*.5);dot(g,"#ffe9b8",x,y,.8+z*1.300)}g.globalAlpha=1}
function stroll(g,q,c,T1){const p=q.pane,f=((T1*.13)%1),x=mix(p.x-34,p.x+p.w+34,f);g.save();g.beginPath();paneBox(g,q);g.clip();g.translate(x,p.b+30+abs(sin(T1*4))*-3);g.scale(.5,.5);const y=(T1*.5)%1<.55;person(g,c,{...STILL,ol:.0,or:.0,o:y?.9:0,mw:y?13:18,c:y?0:.4,bl:.6,bR:.6,tilt:.06},T1);g.restore()}

/* ---------- side by side: before, after ---------- */
const SPOTS={head:[0,-196,74,82],eyes:[0,-212,52,26],mouth:[0,-156,46,26],hat:[0,-284,64,54],body:[6,-52,72,44]};
function spotOf(S,q){const id=S.twist.id,def=(Sleeper.TWISTS||[]).find(x=>x.id==id)||NONE,s=S.spot||def.spot||"head",m=MOD[id]||NONE,X=q.X,z=q.s;
 if(id=="no_reflection"||id=="refl_back"||id=="refl_smile"||id=="refl_looks")return{x:q.refl.x,y:q.win.b-92,rx:44,ry:56,far:1};
 if(id=="two_moons")return{x:q.moon2[0],y:q.moon2[1],rx:23,ry:23,far:1};
 if(id=="cup_side")return{x:q.cup[1],y:-60,rx:30,ry:28,z:1.120};if(id=="two_cups")return{x:q.cup[1],y:-60,rx:30,ry:28,z:1.120};
 if(id=="picture_them")return{x:q.pic.x,y:q.pic.y,rx:33,ry:36,z:1.500};if(id=="hook_coat")return{x:q.hook.x,y:(q.hook.y-60)/2,rx:34,ry:96,z:1.100};
 if(id=="shadow_other")return{x:X-72,y:-330,rx:50,ry:46,z:1};if(id=="shadow_late")return{x:X-86,y:-236,rx:46,ry:52,z:1};
 if(s=="you")return{x:q.you.x,y:q.win.b-60,rx:30,ry:40,z:1.350};if(s=="clock")return{x:q.clock.x,y:q.clock.y,rx:29,ry:29,z:1.900};if(s=="rack")return{x:q.bag.x,y:q.rack-20,rx:46,ry:34,z:1.300};
 const n=nr(S.ch||S.actor?.ch||CH[0]),R=SPOTS[s]||SPOTS.head;let y=R[1];if(id=="long_neck")y-=20;if(id=="hat_new")y=-196+(KIT[n]?KIT[n].top:-80)-16;if(id=="hat_upside"&&n==2)y=-262;if(id=="no_pearls"||id=="no_tie")y=-84;if(id=="price_tag")return{x:X+44*z,y:-48*z,rx:30,ry:38};if(id=="moved")return{x:X+64,y:-196*z,rx:70,ry:78};if(id=="one_earring")return{x:X+54*z,y:-170*z,rx:24,ry:26};if(id=="lens_missing")return{x:X+22*z,y:(n==3?-196:-210)*z,rx:28,ry:28};if(id=="monocle_side")return{x:X-22*z,y:-209*z,rx:30,ry:30};if(id=="one_brow")return{x:X+22*z,y:-236*z,rx:26,ry:16};if(id=="buttons_side")return{x:X-13*z,y:-26*z,rx:20,ry:44};if(id=="no_nose")return{x:X,y:-190*z,rx:26,ry:24};if(id=="brows_swapped")y=-190;if(id=="closer")return{x:X,y:-190*z,rx:86,ry:96};
 return{x:X+R[0]*z,y:y*z,rx:R[2]*z,ry:R[3]*z}}
function compare(g,S,M){
 const q=geo(),p=spotOf(S,q),age=t-(M.revealAt??t),half=q.HW,k=smooth(age/.35),open=calm?1:k;
 for(const side of[0,1]){
  const x0=side?0:-half,z=(p.z||1)*(q.HW>300?1.120:1),vw=half/z,vh=q.H/z;
  let cxx=p.far?(q.refl.x+q.X)/2+8:p.z>1?p.x:q.X+(p.x-q.X)*.35;cxx=cl(cxx,-q.HW+vw/2,q.HW-vw/2);
  let bot=z>1.050?cl(p.y+vh*.52,-q.H+vh-6,0):0;
  const S2={...S,twist:side?{...S.twist,k:1}:null,scare:null,near:S.near};
  g.save();g.beginPath();g.rect(x0,-q.H-20,half,q.H+120);g.clip();g.translate(x0+half/2,0);g.scale(z,z);g.translate(-cxx,-bot);
  paint(g,S2,M,!!side);if(side)ring(g,p.x,p.y,p.rx,p.ry,calm?1:seen(M.revealAt??t,.35,.5));g.restore();
  g.save();if(!calm)g.globalAlpha=open;const lab=side?"AFTER":"BEFORE",ly=-q.H+84;fill(g,side?"#e0693a":"#0c2f3a",g=>rr(g,x0+half/2-46,ly-20,92,28,14));word(g,lab,x0+half/2,ly+1,16,"#fff4dc",{w:0});g.restore();
 }
 fill(g,"#02090e",g=>g.rect(-4,-q.H-20,8,q.H+120));fill(g,"#2f7a74",g=>g.rect(-1,-q.H-20,2,q.H+120));
}

/* ---------- the whole picture ---------- */
Sleeper.scene=(g,dt,S)=>{
 const M=mem;remember(M,S,dt);
 const a=S.actor;if(a){if(M.moodOf!==a.mood){M.moodOf=a.mood;M.moodAt=t}M.moodAge=t-M.moodAt}
 if(S.reveal&&S.twist&&MOD[S.twist.id]){if(M.revealAt==null)M.revealAt=t;compare(g,S,M);return}
 M.revealAt=null;const it=Sleeper.cast.it;if(it&&S.wear!=null)it.on=S.wear;paint(g,S,M);
 if(a){const q=geo();Sleeper.headAt=[q.X+(S.wild=="two"?-46:0)+a.e.hx*q.s,(-196+a.e.hy)*q.s]}
};
Sleeper.geo=geo;
Sleeper.portrait=(ch,id)=>portrait(id?wrong(ch,id,1):ch,"lamp");

/* ---------- faces of this carriage. Each one is a small scene: age is the time since it began ---------- */
const since=a=>{if(a.m_!==a.mood){a.m_=a.mood;a.mt_=t}return t-a.mt_};
Object.assign(MOODS,{
 /* sits, breathes, glances at you when you look away */
 sleeper_study:(T1,a)=>{since(a);const f=T1%5.200,you=f>3.400&&f<4.300;return{c:.3,px:you?0:-.55,py:you?0:.25,lid:.16,bl:you?.35:.1,bR:you?.3:.1,tilt:sin(T1*.5)*.03,hx:sin(T1*.4)*2}},
 /* didn't expect that from you. The smile takes a while to notice */
 sleeper_doubted:(T1,a)=>{const q=since(a),k=smooth((q-.5)/1.900),d=smooth((q-1.900)/.9),w=smooth((q-4)/1.200);return{c:mix(.75,-.8,k),mw:mix(23,14,k),ba:-1.050*k,bl:mix(.5,.2,k),bR:mix(.5,.2,k),px:mix(0,-1,w),py:mix(0,.95,d)*(1-w*.45),lid:mix(.05,.42,d),hy:11*d,tilt:-.1*d,hx:-5*w,ol:1.050,or:1.050,blush:.4*k}},
 /* found out: stops being anybody at all, then one slow smile */
 sleeper_found:(T1,a)=>{const q=since(a),k=smooth((q-1.300)/2.200);return{hx:0,hy:0,tilt:.1*k,c:mix(0,1.250,k),mw:mix(15,33,k),ol:1.200,or:1.200,lid:0,pup:mix(1,.6,k),bl:0,bR:0,px:0,py:0,o:0}},
 sleeper_fooled:(T1,a)=>{const q=since(a),k=smooth(q/.9);return{c:1.250*k,mw:mix(18,31,k),lid:.34,bl:.75,bR:.75,px:0,py:.05,hy:abs(sin(q*2.600))*-4*k,tilt:.08*sin(q*1.300),blush:.5}},
 sleeper_relief:(T1,a)=>{const q=since(a),k=smooth(q/.5);return{c:.85*k,mw:22,o:q<.7?.25:0,lid:.3*k,bl:.55,bR:.55,ba:-.35,hy:7*k,px:0,py:0,blush:.3,ol:q>.9?.1:1,or:q>.9?.1:1,hap:q>.9?1:0}},
 sleeper_cold:(T1,a)=>{since(a);return{c:-.3,mw:15,px:-1.050,py:.25,lid:.36,ba:-.4,hx:-7,tilt:-.07,hy:5}},
 sleeper_suspect:(T1,a)=>{const k=smooth(since(a)/.6);return{c:-.35,sk:.6*k,mw:16,ba:.7*k,bl:-.1,bR:.8*k,lid:.3*k,px:0,py:0,hy:-7*k,hx:5*sin(T1*.8),tilt:.08*k}},
 sleeper_kind:(T1,a)=>{since(a);return{c:.95,mw:21,lid:.24,bl:.5,bR:.5,ba:-.5,px:0,py:0,tilt:.07+sin(T1*.7)*.03,blush:.6,pup:1.250}},
 sleeper_shy:(T1,a)=>{since(a);const f=T1%4.600,up=f>2.600&&f<4;return{c:up?.55:.1,mw:12,px:up?0:-.8,py:up?-.1:.7,ba:-1,bl:.4,bR:.4,tilt:up?.05:-.09,hy:up?0:7,ol:1.100,or:1.100,blush:.8,pup:1.300}},
 sleeper_yawn:(T1,a)=>{const f=since(a)%4.200,y=f<1.700?sin(f/1.700*PI):0;return{o:y,mw:mix(17,13,y),c:.3*(1-y),ol:1-y,or:1-y,lid:.45,bl:y,bR:y,hy:-6*y,tilt:.07*y}},
 sleeper_tired:(T1,a)=>{since(a);return{c:-.2,mw:16,lid:.46,ba:-.3,bl:-.1,bR:-.1,px:sin(T1*.5)*.3,py:.2,hy:3+sin(T1*.8)*2}},
 /* yourself, over there, a bit too happy about it */
 sleeper_lost:(T1,a)=>{const k=smooth((since(a)-.6)/2.500);return{c:mix(.1,1.300,k),mw:mix(18,34,k),grin:k,o:.38*k,lid:.05,ol:1.150,or:1.150,pup:mix(1,.7,k),px:0,py:0,tilt:.12*k,bl:.4*k,bR:.4*k}}
});

/* ---------- two more people on this train ---------- */
Sleeper.cast={
 conductor:{n:"The conductor",skin:"#e0b394",sh:"#a8706a",li:"#ffe0c0",tw:46,jw:40,hh:142,brow:"#4a3142",bw:7,my:45,nose:"long",pitch:120,s:94,
  wear(g){coat(g,"#26407a","#182a56","#6f8fd0",92);fill(g,"#fff1f3",g=>{g.moveTo(-17,-104);g.lineTo(17,-104);g.lineTo(0,-72)});fill(g,"#160f24",g=>{g.moveTo(-6,-92);g.lineTo(6,-92);g.lineTo(4,-52);g.lineTo(-4,-52)});for(const s of[-1,1])for(const y of[-46,-18,10])dot(g,"#ffc94d",19*s,y,5.500);line(g,"#ffc94d",3.500,g=>{g.moveTo(-70,-70);g.lineTo(-44,-84);g.moveTo(70,-70);g.lineTo(44,-84)});
   /* the punch, always ready */
   g.save();g.translate(64,-14);g.rotate(-.35);line(g,"#b9c4cc",7,g=>{g.moveTo(-2,30);g.quadraticCurveTo(-13,8,-4,-12);g.moveTo(8,30);g.quadraticCurveTo(17,8,8,-10)});fill(g,"#e4edf0",g=>rr(g,-12,-24,28,13,5));dot(g,"#e0b394",3,17,13,10);g.restore()},
  back(g){for(const s of[-1,1])dot(g,"#4a3142",s*42,-16,12,22)},
  front(g){for(const s of[-1,1]){line(g,"#a8706a",3,g=>{g.moveTo(11*s,7);g.quadraticCurveTo(22*s,13,33*s,5)});line(g,"#a8706a",2.200,g=>{g.moveTo(14*s,13);g.quadraticCurveTo(22*s,17,30*s,12)})}},
  hat(g){fill(g,"#26407a",g=>{g.moveTo(-50,-48);g.bezierCurveTo(-74,-92,74,-92,50,-48)});fill(g,"#6f8fd0",g=>{g.moveTo(18,-52);g.quadraticCurveTo(34,-74,26,-80);g.bezierCurveTo(62,-76,58,-60,50,-48)});fill(g,"#182a56",g=>rr(g,-50,-58,100,15,5));fill(g,"#160f24",g=>{g.moveTo(-46,-45);g.quadraticCurveTo(0,-54,46,-45);g.quadraticCurveTo(0,-26,-46,-45)});dot(g,"#ffc94d",0,-63,8);dot(g,"#fff2c4",2,-65,3)}},
 /* It. Nobody taught it how to say hello, so it learned everybody else */
 it:{n:"It",skin:"#2c4256",sh:"#1c2b3d",li:"#58798c",tw:50,jw:47,hh:120,brow:"#6f93a3",bw:0,my:36,nose:"none",pitch:392,s:70,on:6,ears:false,neck:false,
  wear(g,e,T0){fill(g,"#1c2b3d",g=>{g.moveTo(-64,60);g.bezierCurveTo(-72,-40,-52,-128,0,-138);g.bezierCurveTo(52,-128,72,-40,64,60)});fill(g,"#2c4256",g=>{g.moveTo(-14,60);g.bezierCurveTo(-20,-50,-6,-120,8,-137);g.bezierCurveTo(54,-124,72,-40,64,60)});
   if(this.on>5)coat(g,"#f0b429","#c07a1f","#ffe08a",80);
   if(this.on>3){fill(g,"#d3294c",g=>{g.moveTo(-8,-104);g.lineTo(8,-104);g.lineTo(5,-90);g.lineTo(12,-34);g.lineTo(0,-18);g.lineTo(-12,-34);g.lineTo(-5,-90)});line(g,"#ff7f95",4,g=>{g.moveTo(-8,-62);g.lineTo(8,-70);g.moveTo(-9,-44);g.lineTo(10,-52)})}
   if(this.on>2)for(let i=-4;i<5;i++)dot(g,i<0?"#e9cfe0":"#fff",i*9,-88+(16-i*i)*1.050,6.200);
   /* two small hands that don't know where to go */
   for(const s of[-1,1])dot(g,"#58798c",s*(17+sin(T0*2.200)*2),6+sin(T0*2.200+s)*2,11,9)},
  back(){},front(g){if(this.on>1)for(const s of[-1,1]){line(g,"#35123a",4.500,g=>g.arc(23*s,-10,25,0,T));if(s>0)line(g,"#35123a",4.500,g=>{g.moveTo(-1,-14);g.lineTo(2,-14)})}if(this.on>0){line(g,"#e09a2a",3,g=>{g.moveTo(49,14);g.lineTo(50,26)});dot(g,"#ffc94d",50,35,10);dot(g,"#fff2c4",53,32,3)}},
  eyes(g,e){for(const s of[-1,1]){peep(g,this,e,23*s,-10,cl(s<0?e.ol:e.or,0,1.200),{R:19,out:s});const y=-43-e.bl*6;line(g,"#6f93a3",5,g=>{g.moveTo(12*s,y+e.ba*8);g.quadraticCurveTo(24*s,y-5,36*s,y-e.ba*6)})}},
  hat(g){if(this.on>4){g.save();g.translate(4,12);g.rotate(.1);g.scale(1.220,1.120);CH[5].hat(g);g.restore()}}}
};
Object.assign(FX,{sleeper_doubted(g,c,age){if(age<3.200)return;const f=cl((age-3.200)/2.400);if(f<1){g.globalAlpha=sin(f*PI);dot(g,"#cfeee6",28,2+f*34,4,5.500);g.globalAlpha=1}}});

/* the poster: a tunnel every few seconds, and each time one thing is wrong */
const BILL=[[3,"refl_smile"],[1,"no_reflection"],[0,"three_eyes"],[4,"refl_looks"],[2,"hat_upside"],[5,"teeth"]];let bill=null;
Sleeper.poster=(g,dt)=>{
 const L=8.500,n=floor(t/L)%BILL.length,f=(t%L)/L,[i,id]=BILL[n];if(!bill||bill.n!==n)bill={n,S:{phase:"title",hour:1,actor:actor(CH[i],{mood:"sleeper_study",rest:"sleeper_study"}),you:(i+3)%6,candles:3,near:.25,gentle:false}};
 const S=bill.S,d=calm?0:max(cl(1-f/.05),cl((f-.95)/.05),cl(1-abs(f-.42)/.06));S.light=1-d;S.clock=t*2;S.twist=f>.42?{id,k:1}:null;S.actor.step(dt);Sleeper.scene(g,dt,S);
 if(d>.01){g.fillStyle=`rgba(2,8,13,${d*.95})`;g.fillRect(-HW-20,-H-20,HW*2+40,H+100)}
};
})()}
