/* ---------- Face the Music: the sound ----------
   by: 0 = you, 1 = the star or your friend.   faces: 0 laugh, 1 cry, 2 love, 3 rage, 4 sneeze.   "at" is an absolute audio time in seconds.
   play.js owns the timeline (when bar 0 starts, how long each bar is). This file only plays what it is told:
   Cabaret.songs[act] = {key,title,bpm,plan,off,C}   off: where an off-beat sits, .5 straight, .64 swinging
   Cabaret.perform(act,{map(i),kind(i),len(i),key(i)})  swaps the band in. map: which bar of the written song to play for bar i, len: seconds, key: semitones up
   Cabaret.sung(act,songBar,beat)  the four notes of the faces there, midi
   Cabaret.voice(face,by,at,secs,note,{sour,v})   sings.   Cabaret.singers(meCh,themCh)  sets both registers
   Cabaret.energy(0..1) wakes the band: .25 drums, .5 brass, .75 backing singers, 1 the room.  Cabaret.room(t,secs) ducks the band under a singer
   Cabaret.murmur(0..1) the house talking.  Cabaret.hush() stops every loop.  Cabaret.now() a smooth audio clock, Cabaret.at(event) when a tap really happened
   Cabaret.sfx: see the bottom */
{(()=>{
/* ================= chords ================= */
const QUAL={"":[0,4,7],m:[0,3,7],6:[0,4,7,9],m6:[0,3,7,9],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],9:[0,4,7,10,2],m9:[0,3,7,10,2],maj9:[0,4,7,11,2],13:[0,4,7,10,9],"7b9":[0,4,7,10,1],dim:[0,3,6,9]};
const PC={C:0,Db:1,D:2,Eb:3,E:4,F:5,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11},book={};
/* the four faces sit around these notes: laugh highest, then love, then cry, rage lowest */
const HOME=[76,67,71,59];
const chordOf=name=>{
 if(book[name])return book[name];const m=name.match(/^([A-G]b?)(.*)$/),root=PC[m[1]],iv=QUAL[m[2]],pcs=iv.map(x=>(root+x)%12),core=pcs.slice(0,4);
 const near=c=>{const r=[];for(let n=c-7;n<=c+7;n++)if(core.includes(n%12))r.push(n);return r};let best=null,bc=1e9;
 for(const L of near(HOME[0]))for(const V of near(HOME[2]))for(const Y of near(HOME[1]))for(const R of near(HOME[3])){
  if(L-V<3||V-Y<3||Y-R<5)continue;const c=abs(L-HOME[0])+abs(V-HOME[2])+abs(Y-HOME[1])+abs(R-HOME[3])+3*(4-new Set([L,V,Y,R].map(n=>n%12)).size)+(L%12===pcs[3]&&core.length>3?1.500:0)+(R%12===root||R%12===pcs[2]?0:1.500);
  if(c<bc){bc=c;best=[L,Y,V,R]}}
 return book[name]={name,root,pcs,core,notes:iv.map(x=>48+root+x+(x<iv[1]&&x>0?12:0)),sung:best};
};
/* "Eb7 D7" is half a bar each, "E7:1 Am:3" gives beats */
const barOf=s=>{const p=s.split(" "),r=[];let b=0;for(const x of p){const[n,d]=x.split(":");r.push([b,chordOf(n)]);b+=d?+d:4/p.length}return r};
/* a chord's notes stacked upwards from lo */
const stack=(c,lo,n=4,drop)=>{const r=c.core.concat(c.pcs.slice(4)).filter(p=>p!==drop).map(p=>lo+((p-lo)%12+12)%12).sort((a,b)=>a-b);return r.slice(0,n)};
const tone_=(c,k,lo)=>{const p=c.pcs[k%c.pcs.length];return lo+((p-lo)%12+12)%12};

/* ================= sounds worked out once, in numbers ================= */
let sd=11;const nz=()=>{sd=sd*16807%2147483647;return sd/1073741823.500-1},rnd=(a=1,b=0)=>b+(nz()*.5+.5)*(a-b);
/* a second-order filter for numbers */
const bq=(ty,f,q,r=44100)=>{let b0,b1,b2,a1,a2,x1=0,x2=0,y1=0,y2=0;const set=(f,q)=>{const w=T*min(f,r*.46)/r,s=sin(w),c=cos(w),al=s/(2*q),a0=1+al;a1=-2*c/a0;a2=(1-al)/a0;if(ty=="lp"){b1=(1-c)/a0;b0=b2=b1/2}else if(ty=="hp"){b1=-(1+c)/a0;b0=b2=-b1/2}else{b0=al/a0;b1=0;b2=-b0}};set(f,q);
 const p=x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y};p.set=set;return p};
const one=(secs,f,r=44100)=>{const n=floor(secs*r),d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=f(i/r,i);return{d:[d],r}};
/* every one-shot peaks at 1, starts at nothing and ends at nothing */
const tidy_=s=>{let p=0;for(const d of s.d)for(const x of d)p=max(p,abs(x));for(const d of s.d){const n=d.length,k=min(500,n>>2);for(let i=0;i<n;i++)d[i]/=p||1;if(!s.loop){for(let i=0;i<k;i++)d[n-1-i]*=i/k;for(let i=0;i<16&&i<n;i++)d[i]*=i/16}}return s};
/* a struck or plucked string: damped partials */
const string=(f,secs,parts,r=44100,hit=.02,stiff=0)=>{const n=floor(secs*r),d=new Float32Array(n);parts.forEach(([k,a,dec])=>{const F=f*k*sqrt_(1+stiff*k*k);if(F>r*.45)return;const w=T*F/r,q=exp(-1/(dec*r)),c=2*q*cos(w),q2=q*q;let y1=0,y2=-a*sin(w)/q;for(let i=0;i<n;i++){const y=c*y1-q2*y2;y2=y1;y1=y;d[i]+=y}});
 const h=bq("bp",1900,.8,r);for(let i=0;i<r*.03;i++)d[i]+=h(nz())*hit*(1-i/(r*.03));return{d:[d],r}},sqrt_=Math.sqrt;
/* a room of people. each(i) gives one person: {t0,secs,f:(k)=>pitch,v:(k)=>[F1,F2],a:(k)=>loudness,pan,breath} with k from 0 to 1 */
const people=(n,secs,each,loop)=>{const r=22050,N=floor(secs*r),L=new Float32Array(N),R=new Float32Array(N);
 for(let j=0;j<n;j++){const p=each(j),m=floor(p.secs*r),o=floor(p.t0*r),pl=sqrt_(.5-p.pan/2),pr=sqrt_(.5+p.pan/2),A1=bq("bp",500,5,r),A2=bq("bp",1200,7,r),A3=bq("bp",2700,7,r),sc=p.size||1;let ph=rnd(),inc=0,am=0;
  for(let i=0;i<m;i++){if(i%32==0){const k=i/m,[f1,f2]=p.v(k);inc=p.f(k)/r;am=p.a(k);A1.set(f1*sc,5);A2.set(f2*sc,7)}ph+=inc;if(ph>1)ph-=1;const br=p.breath||.05,x=((ph*2-1)*(1-br)+nz()*br)*am,y=A1(x)*1.500+A2(x)*1.100+A3(x)*.4;let q=o+i;if(q>=N){if(!loop)break;q%=N}L[q]+=y*pl;R[q]+=y*pr}}
 return{d:[L,R],r,loop}};
const VOW={a:[780,1250],o:[480,850],u:[340,760],e:[520,1750],i:[300,2200],w:[330,650]},vmix=(a,b,k)=>[mix(VOW[a][0],VOW[b][0],k),mix(VOW[a][1],VOW[b][1],k)],hump=(k,a=.1,b=.3)=>min(1,k/a,(1-k)/b);
const crowdF=()=>rnd()<.5?rnd(105,165):rnd(185,300);
/* many small claps, each a pair of hands somewhere in the room */
const hands=(L,R,r,t0,g)=>{const f=bq("bp",rnd(850,2300),rnd(1.100,2.400),r),dec=rnd(.006,.016),p=rnd(.92,-.92),o=floor(t0*r),pl=sqrt_(.5-p/2)*g,pr=sqrt_(.5+p/2)*g,m=floor(dec*7*r);for(let i=0;i<m;i++){const q=o+i;if(q<0||q>=L.length)continue;const y=f(nz())*exp(-i/(dec*r))*min(1,i/20);L[q]+=y*pl;R[q]+=y*pr}};
const roomClap=()=>{const r=44100,N=floor(.2*r),L=new Float32Array(N),R=new Float32Array(N);for(let i=0;i<30;i++)hands(L,R,r,.045+(nz()+nz()+nz())*.011,rnd(1,.35));return{d:[L,R],r}};
const metal=(secs,dec,hpf,base,mixN=.5)=>{const h=bq("hp",hpf,.8),F=[1,1.342,1.231,1.683,1.957,2.632].map(x=>x*base),P=F.map(()=>rnd());return one(secs,t=>{let s=0;for(let i=0;i<6;i++){P[i]+=F[i]/44100;if(P[i]>1)P[i]-=1;s+=P[i]<.5?1:-1}return h(s/6*(1-mixN)+nz()*mixN)*exp(-t/dec)})};
const drumT=(f0,f1,bend,dec,secs,click=.2,harm=.3)=>{let p=0;const c=bq("bp",2400,.9);return one(secs,t=>{const f=f1+(f0-f1)*exp(-t/bend);p+=f/44100;return(sin(T*p)+harm*sin(T*p*2+.4)*exp(-t/(dec*.45)))*exp(-t/dec)+c(nz())*click*exp(-t/.004)*3})};
/* singers in a row: a wavetable with a vowel in it, read by several slightly different throats */
const choirS=(f,vow,n,secs)=>{const r=22050,N=2048,tab=new Float32Array(N+1),[F1,F2]=vow,h=min(40,floor(9500/f));for(let k=1;k<=h;k++){const F=f*k,a=(1/(1+((F-F1)/95)**2)+.55/(1+((F-F2)/130)**2)+.16/(1+((F-2800)/260)**2)+.012)/sqrt_(k)*1.200,ph=rnd()*T;for(let i=0;i<=N;i++)tab[i]+=a*sin(T*k*i/N+ph)}
 const M=floor(secs*r),L=new Float32Array(M),R=new Float32Array(M);for(let j=0;j<n;j++){const cents=rnd(13,-13),vr=rnd(6.200,4.700),vp=rnd()*T,vd=rnd(.007,.003),p=(j/(n-1)-.5)*1.500,pl=sqrt_(.5-p/2),pr=sqrt_(.5+p/2),dl=floor(rnd(.022)*r),base=f*2**(cents/1200)/r*N;let ph=rnd()*N;
  for(let i=dl;i<M;i++){if(i%16==0||i==dl)var inc=base*(1+vd*sin(T*vr*i/r+vp)*min(1,i/(r*.3)));ph+=inc;if(ph>=N)ph-=N;const a=ph|0,y=tab[a]+(tab[a+1]-tab[a])*(ph-a),g=min(1,(i-dl)/(r*.03));L[i]+=y*pl*g;R[i]+=y*pr*g}}
 return{d:[L,R],r}};
const MAKE={
 kick:()=>drumT(190,48,.028,.13,.34,.35,.45),kickj:()=>drumT(120,58,.03,.09,.24,.12,.5),
 tom:()=>drumT(170,95,.05,.17,.5,.25,.35),pew:()=>{let p=0;return one(.42,t=>{p+=(170+1500*exp(-t/.07))/44100;return sin(T*p)*exp(-t/.13)})},
 conga:()=>drumT(250,205,.02,.11,.32,.5,.35),slapc:()=>{const f=bq("bp",1500,1.600);return one(.12,t=>f(nz())*exp(-t/.02)*3+sin(T*330*t)*.3*exp(-t/.03))},
 snare:()=>{const a=bq("hp",1500,.7),b=bq("bp",4200,.6);return one(.24,t=>(sin(T*186*t)*.55+sin(T*331*t)*.35)*exp(-t/.045)+(a(nz())*.55+b(nz())*.5)*exp(-t/.06))},
 brush:()=>{const a=bq("bp",3000,.6);return one(.2,t=>a(nz())*min(1,t/.012)*exp(-t/.055))},
 gate:()=>{const a=bq("bp",2100,.5),b=bq("hp",900,.7);return one(.27,t=>(sin(T*172*t)*.7+sin(T*260*t)*.3)*exp(-t/.06)+b(a(nz()))*1.500*(t<.2?.75+.25*exp(-t/.03):.75*exp(-(t-.2)/.012)))},
 clap:()=>{const f=bq("bp",1500,1.100),g=bq("hp",700,.7);return one(.22,t=>{let e=0;for(const q of[0,.011,.021])if(t>=q)e=exp(-(t-q)/.0045);if(t>.03)e=max(e,.7*exp(-(t-.03)/.045));return g(f(nz()))*e})},
 hat:()=>metal(.07,.016,7000,420,.6),ohat:()=>metal(.34,.09,6200,420,.6),ride:()=>{const m=metal(.8,.22,5200,560,.25),d=m.d[0];for(let i=0;i<d.length;i++){const t=i/44100;d[i]+=.16*sin(T*2830*t)*exp(-t/.12)+.1*sin(T*4570*t)*exp(-t/.09)}return m},crash:()=>metal(1.900,.5,3800,330,.75),
 stick:()=>{const f=bq("bp",2600,3);return one(.07,t=>sin(T*2050*t)*exp(-t/.009)+sin(T*3120*t)*.5*exp(-t/.006)+f(nz())*exp(-t/.003))},
 rim:()=>one(.08,t=>(sin(T*1720*t)+.6*sin(T*480*t))*exp(-t/.011)+nz()*.4*exp(-t/.0015)),
 snap:()=>{const f=bq("bp",2350,3.200),g=bq("bp",1500,2);return one(.13,t=>(f(nz())*1.500+g(nz())*.6)*(t<.012?.25*t/.012:exp(-(t-.012)/.014)))},
 cast:()=>one(.06,t=>(sin(T*2380*t)+.7*sin(T*3270*t))*exp(-t/.007)+nz()*.3*exp(-t/.002)),
 bell:()=>one(.3,t=>{const s=(x)=>sin(T*x*t)>0?1:-1;return(s(562)*.5+s(845)*.5)*(.5*exp(-t/.02)+.35*exp(-t/.08))}),
 shake:()=>{const f=bq("bp",7600,1.200);return one(.09,t=>f(nz())*min(1,t/.028)*exp(-max(0,t-.028)/.014))},
 tamb:()=>{const m=metal(.16,.035,7600,730,.4),d=m.d[0];for(let i=0;i<d.length;i++)d[i]*=.6+.4*sin(T*42*i/44100)**2;return m},
 timp:()=>string(98,1.300,[[1,1,.42],[1.504,.6,.3],[1.742,.35,.2],[2,.5,.26],[2.494,.2,.14],[3.01,.18,.1]],44100,.35),
 scrape:()=>{const f=bq("bp",3300,2.400),g=bq("bp",1700,3);return one(.17,t=>{const c=(t*95)%1;return(f(nz())+g(nz())*.6)*exp(-c*5)*min(1,t/.03)*(t<.12?1:exp(-(t-.12)/.012))})},
 stomp:()=>{const f=bq("bp",420,1.200);let p=0;return one(.26,t=>{p+=(62+70*exp(-t/.02))/44100;return sin(T*p)*exp(-t/.06)+f(nz())*2.200*exp(-t/.022)+nz()*.25*exp(-t/.002)})},
 rail:()=>{const f=bq("bp",430,2.200),g=bq("bp",1400,2);return one(.12,t=>f(nz())*exp(-t/.03)*2+g(nz())*.5*exp(-t/.012))},
 crackle:()=>{const n=88200,d=new Float32Array(n),f=bq("bp",3000,.6);for(let i=0;i<n;i++)d[i]=f(nz())*.035;for(let i=0;i<46;i++){const o=floor(rnd(n-200)),a=rnd(1,.15);for(let j=0;j<90;j++)d[o+j]+=nz()*a*exp(-j/14)}return{d:[d],r:44100,loop:true}},
 bassU:()=>string(55,1.300,[[1,1,.42],[2,.75,.34],[3,.5,.24],[4,.34,.17],[5,.2,.13],[6,.15,.1],[7,.1,.08],[8,.07,.06]],44100,.16,.0002),
 bassE:()=>string(55,1.300,[[1,1,.5],[2,.8,.42],[3,.7,.3],[4,.55,.24],[5,.45,.2],[6,.36,.16],[7,.3,.13],[8,.25,.11],[10,.2,.08],[12,.15,.07],[14,.1,.05]],44100,.2,.0001),
 pop:()=>string(110,.6,[[1,.7,.16],[2,1,.16],[3,.9,.12],[4,.8,.1],[5,.7,.09],[6,.6,.08],[8,.55,.06],[10,.4,.05],[13,.3,.04],[17,.2,.03]],44100,.5,.0002),
 pn1:()=>string(110,1.700,[1,2,3,4,5,6,7,8,9,10,12].map(k=>[k,1/k**.75,.75/k**.6]),44100,.12,.0003),
 pn2:()=>string(261.626,1.500,[1,2,3,4,5,6,7,8].map(k=>[k,1/k**1.050,.55/k**.6]),44100,.1,.0004),
 pn3:()=>string(622.254,1.100,[1,2,3,4,5].map(k=>[k,1/k**1.400,.32/k**.6]),44100,.1,.0005),
 gtr:()=>string(220,.7,[1,2,3,4,5,6,7,8,9,10,11,12].map(k=>[k,abs(sin(k*PI*.17))/k**.55,.24/k**.5]),44100,.25,.0001),
 pizz:()=>string(440,.4,[[1,1,.06],[2,.6,.05],[3,.4,.035],[4,.2,.025],[5,.12,.02]],44100,.3),
 ah1:()=>choirS(220,[700,1150],6,2.500),ah2:()=>choirS(415,[820,1250],6,2.500),oo1:()=>choirS(220,[360,800],6,2.500),oo2:()=>choirS(415,[460,880],6,2.500),
 clap1:roomClap,clap2:roomClap,clap3:roomClap,
 murmur:()=>people(26,6,()=>{const f=crowdF()*rnd(1,.85),n=floor(rnd(9,4)),V=Array.from({length:n+1},()=>pick(["a","o","e","u","i"])),pw=rnd(1,.4);return{t0:rnd(6),secs:n*rnd(.24,.17),pan:rnd(.9,-.9),size:f>175?1.120:.96,breath:.12,f:k=>f*(1.120-.25*k+.05*sin(k*n*5)),v:k=>{const q=k*n,a=floor(q);return vmix(V[a],V[min(n,a+1)],q-a)},a:k=>pw*hump(k,.06,.12)*(.25+.75*abs(sin(k*n*PI))**.7)}},true),
 cheer:()=>{const s=people(24,2.800,j=>{const f=crowdF()*1.500,w=j%4==0,d=rnd(2.200,1.100);return{t0:.02+rnd(.24)**1.300,secs:d,pan:rnd(.9,-.9),size:f>270?1.150:1,breath:.16,f:k=>f*(w?.8+.7*sin(min(1,k*1.600)*PI*.62):1+.22*sin(k*PI)),v:k=>w?vmix("u","o",k):vmix("e","a",min(1,k*4)),a:k=>hump(k,.05,.55)*rnd(1,.85)}}),[L,R]=s.d;for(let i=0;i<170;i++)hands(L,R,s.r,.05+2.600*rnd()**1.250,rnd(.9,.3)*4.500);let p=0;for(const[t0,f0,f1,pp]of[[.35,1500,2500,.5],[1.050,1900,1500,-.6]])for(let i=0;i<9000;i++){const k=i/9000;p+=(k<.35?mix(f0,f1,k/.35):mix(f1,f0,(k-.35)/.65))/s.r;const y=sin(T*p)*hump(k,.05,.2)*.35,q=floor(t0*s.r)+i;L[q]+=y*(1-pp);R[q]+=y*(1+pp)}return s},
 boo:()=>people(20,2.200,()=>{const f=rnd(210,95);return{t0:rnd(.28),secs:rnd(1.900,1.200),pan:rnd(.9,-.9),breath:.1,f:k=>f*(1.120-.34*k),v:k=>vmix("u","o",.35*sin(k*PI)),a:k=>hump(k,.09,.4)}}),
 aww:()=>people(20,1.900,()=>{const f=crowdF()*1.250;return{t0:rnd(.12),secs:rnd(1.700,1.200),pan:rnd(.9,-.9),breath:.12,f:k=>f*(1.180-.42*k**.8),v:k=>vmix("a","o",k),a:k=>hump(k,.12,.5)}}),
 ooh:()=>people(20,1.500,()=>{const f=crowdF()*1.150;return{t0:rnd(.14),secs:rnd(1.250,.9),pan:rnd(.9,-.9),breath:.12,f:k=>f*(.92+.35*sin(k*PI*.8)),v:k=>vmix("u","o",k*.5),a:k=>hump(k,.16,.45)}}),
 gasp:()=>people(16,.75,()=>{const f=crowdF()*1.500;return{t0:rnd(.05),secs:rnd(.5,.34),pan:rnd(.9,-.9),breath:.85,f:k=>f*(1+.35*k),v:()=>VOW.a,a:k=>k<.75?k/.75:(1-k)*4}}),
 giggle:()=>people(18,1.900,()=>{const f=crowdF()*1.450,r=rnd(6.500,4.500),d=rnd(1.600,.8);return{t0:rnd(.25),secs:d,pan:rnd(.9,-.9),breath:.22,f:k=>f*(1.150-.3*k+.05*sin(k*d*r*T)),v:()=>vmix("a","e",.2),a:k=>hump(k,.05,.5)*max(0,sin((k*d*r%1)*PI*1.250))}}),
 applause:()=>{const r=22050,N=r*5,L=new Float32Array(N),R=new Float32Array(N);for(let i=0;i<520;i++)hands(L,R,r,rnd(4.880),rnd(1,.25));return{d:[L,R],r,loop:true}},
};
const AB={};
const buf=(C,n)=>{if(AB[n])return AB[n];const s=tidy_(MAKE[n]()),b=C.createBuffer(s.d.length,s.d[0].length,s.r);s.d.forEach((d,i)=>b.getChannelData(i).set(d));return AB[n]=b};
/* heavy ones are prepared one per bar while the title music plays, so nothing stutters later */
const LATER=["murmur","ah1","oo1","ah2","oo2","cheer","clap1","clap2","clap3","giggle","boo","aww","ooh","gasp","applause","pn1","pn2","pn3","bassE","gtr","crash","ride","timp","gate","crackle"];
const warm=C=>{const n=LATER.find(n=>!AB[n]);if(n)buf(C,n);return!!n};

/* ================= the orchestra ================= */
/* bends loud peaks instead of letting them clip. Straight up to .6 */
const CURVE=(()=>{const n=4097,c=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*2.500,a=abs(x);c[i]=(x<0?-1:1)*(a<.6?a:.6+.38*Math.tanh((a-.6)/.38))}return c})();
const limiter=C=>{const i=C.createGain(),s=C.createWaveShaper();i.gain.value=.3;s.curve=CURVE;i.connect(s);return{i,s}};
let E0=0;
const orchestra=(C,dest)=>{
 const K=kit(C,dest),{lp,bus,wet,osc}=K,hp=C.createBiquadFilter(),duck=C.createGain(),lim=limiter(C),pump=C.createGain(),loops=new Set();let dead=false,held=-9,up=0;const Nu=m=>N_(m+up);
 hp.type="highpass";hp.frequency.value=28;hp.Q.value=.5;bus.disconnect();bus.connect(hp).connect(lp);lp.disconnect();lp.connect(duck).connect(lim.i);lim.s.connect(dest);pump.connect(bus);
 const ok=t=>!dead&&t>C.currentTime-.03,G=(v=1,...to)=>{const g=C.createGain();g.gain.value=v;for(const x of to)g.connect(x);return g};
 /* the layers that wake up with the combo, plus solo which is always there */
 const L={base:bus,solo:G(1,bus),drum:G(0,bus),brass:G(0,pump),choir:G(0,pump),room:G(0,bus)},send={};
 for(const[k,v]of[["solo",.9],["drum",.35],["brass",.8],["choir",1.200],["room",.5]]){send[k]=G(v,wet);L[k].connect(send[k])}
 const want=k=>({drum:cl((k-.02)/.23),brass:cl((k-.27)/.23),choir:cl((k-.52)/.23),room:cl((k-.77)/.23)});let en=0;
 const energy=k=>{en=cl(+k||0);const w=want(en);for(const n in w){L[n].gain.cancelScheduledValues(0);L[n].gain.setTargetAtTime(w[n],C.currentTime,.09)}};
 {const w=want(en=E0);for(const n in w)L[n].gain.value=w[n]}
 /* layers that are fast asleep aren't even written, which saves the phone work */
 const awake=n=>n==="base"||n==="solo"||en>={drum:-1,brass:.12,choir:.36,room:.6}[n];
 const shape=(g,t,a,v,hold,rel)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+max(a,hold));g.gain.exponentialRampToValueAtTime(.0001,t+max(a,hold)+rel)};
 const S={C,K,L,duck,lim,pumpN:pump,get up(){return up},set up(v){up=v},
  hit(n,t,v,{to="drum",rate=1,pan=0,d=0}={}){if(!ok(t)||!awake(to))return;t=max(t,C.currentTime);const b=buf(C,n),s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.setValueAtTime(v,t);if(d){g.gain.setValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.03)}s.connect(g);if(pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p).connect(L[to])}else g.connect(L[to]);s.start(t);if(d)s.stop(t+d+.05)},
  loop(n,t,v,secs,to="base"){if(!ok(t))return;const s=C.createBufferSource(),g=C.createGain();s.buffer=buf(C,n);s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.2);g.gain.setValueAtTime(v,t+secs-.3);g.gain.linearRampToValueAtTime(0,t+secs);s.connect(g).connect(L[to]);s.start(t,random()*2);s.stop(t+secs+.02);loops.add(s);s.onended=()=>loops.delete(s)},
  /* a buffer played at a pitch */
  note(n,base,m,t,d,v,to,rel=.09,slide=0){if(!ok(t)||!awake(to))return;t=max(t,C.currentTime);const s=C.createBufferSource(),g=C.createGain(),r=2**((m+up-base)/12);s.buffer=buf(C,n);if(slide){s.playbackRate.setValueAtTime(r*2**(slide/12),t);s.playbackRate.exponentialRampToValueAtTime(r,t+.07)}else s.playbackRate.value=r;const h=min(d,s.buffer.duration/r-rel-.02);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+h);g.gain.linearRampToValueAtTime(0,t+h+rel);s.connect(g).connect(L[to]);s.start(t);s.stop(t+h+rel+.02)},
  bassU(m,t,d,v=.5,sl=0){S.note("bassU",33,m,t,d,v,"base",.06,sl)},
  bassE(m,t,d,v=.45,sl=0){S.note("bassE",33,m,t,d,v,"base",.04,sl)},
  pop(m,t,d,v=.25){S.note("pop",45,m,t,d,v,"base",.03)},
  pno(ns,t,d,v,to="base"){ns.forEach((m,i)=>{const[n,b]=m<56?["pn1",45]:m<69?["pn2",60]:["pn3",75];S.note(n,b,m,t+i*.004,d,v*(1-i*.06),to,.12)})},
  /* a strum. d small: chopped */
  gtr(ns,t,d,v,{to="base",up=false,wah=0}={}){if(!ok(t)||!awake(to))return;(up?[...ns].reverse():ns).forEach((m,i)=>S.note("gtr",57,m,t+i*.007,d,v,to,.03))},
  pizz(m,t,v,to="base"){S.note("pizz",69,m,t,.3,v,to,.05)},
  ep(ns,t,d,v){if(ok(t))K.keys(ns,max(t,C.currentTime),d,v)},
  lead(ins,m,t,d,v){if(ok(t))K.lead[ins](Nu(m),max(t,C.currentTime),d,v)},
  /* a brass section: saws through a mouth that opens. fall slides off the end, grow swells */
  brass(ns,t,d,v,{to="brass",open=2600,fall=0,grow=0,scoop=0,soft=0}={}){if(!ok(t)||!awake(to))return;t=max(t,C.currentTime);const f=C.createBiquadFilter(),g=C.createGain();f.type="lowpass";f.Q.value=1.100;f.connect(g).connect(L[to]);
   if(grow){f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(open*1.300,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.3,t+.05);g.gain.linearRampToValueAtTime(v*1.250,t+d);g.gain.linearRampToValueAtTime(0,t+d+.06)}
   else{f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(open,t+(soft?.08:.03));f.frequency.setTargetAtTime(open*.55,t+.07,.12);shape(g,t,soft?.05:.012,v,d*.75,max(.06,d*.25+.04+fall*.16))}
   const e=d+.12+fall*.2;ns.forEach((m,i)=>{const o=osc("sawtooth",Nu(m),t,e,f,(i%2?1:-1)*(4+i*2));if(fall)o.detune.setTargetAtTime(-700*fall,t+d*.55,.16);if(scoop){o.detune.setValueAtTime(-scoop*100,t);o.detune.linearRampToValueAtTime((i%2?1:-1)*4,t+.07)}});},
  /* strings: slow bows, many detuned players */
  str(ns,t,d,v,{to="brass",att=.09,open=3400}={}){if(!ok(t)||!awake(to))return;t=max(t,C.currentTime);const f=C.createBiquadFilter(),g=C.createGain();f.type="lowpass";f.frequency.value=open;f.Q.value=.4;f.connect(g).connect(L[to]);shape(g,t,min(att,d*.5),v,d*.85,.12);ns.forEach((m,i)=>{osc("sawtooth",Nu(m),t,d+.25,f,7+i);osc("sawtooth",Nu(m),t,d+.25,f,-7-i)})},
  choir(ns,t,d,v,vow="ah",to="choir"){if(!ok(t)||!awake(to))return;for(const m of ns){const hi=m>62;S.note(vow+(hi?2:1),hi?68:57,m,t,d,v,to,.12)}},
  /* one player with a melody. kinds: clar, mute, violin, band, sax, synth, square */
  solo(kind,m,t,d,v,{to="solo",from=0,vib=d>.4}={}){if(!ok(t)||!awake(to))return;t=max(t,C.currentTime);const I=SOLO[kind],g=C.createGain(),f=C.createBiquadFilter(),F=Nu(m);f.type=I.f;f.Q.value=I.q;const fc=I.track?F*I.track:I.fc;
   f.frequency.setValueAtTime(fc*(I.o0||1),t);if(I.o0)f.frequency.exponentialRampToValueAtTime(fc,t+I.ot);shape(g,t,min(I.a,d*.4),v*I.v,d*.8,I.r);f.connect(g).connect(L[to]);const e=d+I.r+.05,os=I.os.map(([ty,mul,lev,det])=>{const o=osc(ty,F*mul,t,e,lev===1?f:G(lev,f),det);if(from){o.frequency.setValueAtTime(Nu(from)*mul,t);o.frequency.exponentialRampToValueAtTime(F*mul,t+.09)}return o});
   if(vib&&I.vib){const l=G(0);l.gain.setValueAtTime(0,t+.12);l.gain.linearRampToValueAtTime(I.vib,t+min(.45,d));osc("sine",I.vr||5.400,t,e,l);for(const o of os)l.connect(o.detune)}},
  /* a synthetic breath for the pads on every kick */
  pump(t,k=.45){if(!ok(t))return;pump.gain.setValueAtTime(1-k,max(t,C.currentTime));pump.gain.linearRampToValueAtTime(1,t+.24)},
  /* old wireless: only the middle of the sound gets through */
  radio(t,secs){if(!ok(t))return;hp.frequency.setValueAtTime(720,t);hp.frequency.setValueAtTime(720,t+secs-.06);hp.frequency.exponentialRampToValueAtTime(28,t+secs)},
  tune(list,at,play){for(const n of list)play(n,at(n[0]))}
 };
 /* make room for a singer. Calls come in time order, overlapping ones join up */
 const makeRoom=(t,secs,k=.6)=>{const p=duck.gain,n=C.currentTime;t=max(t-.02,n);const e=t+secs;if(e<=held)return;if(t<held+.12)p.cancelScheduledValues(max(n,held-.005));p.setTargetAtTime(k,t,.018);p.setTargetAtTime(1,e,.13);held=e};
 return{S,energy,makeRoom,get en(){return en},end(){if(dead)return;dead=true;for(const s of loops)try{s.stop()}catch{}loops.clear();lim.s.disconnect();duck.disconnect();lp.disconnect();bus.disconnect();wet.disconnect()}};
};
const SOLO={
 clar:{f:"lowpass",q:.8,track:5.500,a:.018,r:.06,v:1,vib:7,os:[["square",1,1,0],["sine",1,.5,0]]},
 mute:{f:"bandpass",q:1.300,fc:1750,o0:.55,ot:.07,a:.012,r:.07,v:1.700,vib:18,os:[["sawtooth",1,1,0],["sawtooth",1,.4,6]]},
 violin:{f:"lowpass",q:.7,fc:3600,a:.05,r:.12,v:.8,vib:24,vr:5.800,os:[["sawtooth",1,1,-3],["sawtooth",1,.6,5]]},
 band:{f:"lowpass",q:1,fc:2700,a:.022,r:.05,v:.75,vib:6,os:[["sawtooth",1,1,-6],["sawtooth",1,.7,7],["square",.5,.35,0]]},
 sax:{f:"lowpass",q:2.200,fc:1900,o0:.6,ot:.06,a:.025,r:.09,v:.85,vib:20,os:[["sawtooth",1,1,0],["square",1,.3,4]]},
 synth:{f:"lowpass",q:1.600,fc:3400,o0:.35,ot:.05,a:.008,r:.12,v:.75,vib:9,os:[["sawtooth",1,1,-8],["sawtooth",1,.9,8]]},
 whist:{f:"lowpass",q:.5,fc:5000,a:.03,r:.08,v:1.200,vib:20,os:[["sine",1,1,0],["triangle",2,.08,0]]},
};

/* ================= the five songs ================= */
/* bass that walks: root, a chord note, the fifth, then a step into whatever comes next */
const low=(pc,lo=31)=>lo+((pc-lo)%12+12)%12;
const walk=(i,ch,nx)=>{const c=ch(0),h=ch(2),r=low(c.root),n=low(nx.root);if(h!==c){const q=low(h.root);return[r,q+(q>r?-1:1),q,n+(n>q?-1:n<q?1:-2)]}const up=i%2,a=tone_(c,1,up?r:r-7),b=tone_(c,2,up?r:r-7);return[r,a,b,n+(b>n?1:-1)]};
const SONGS=[
/* --- electro-swing, G minor. An old wireless, then the kick arrives --- */
{key:"swing",title:"Brass Tacks",star:"Buddy Brass",bpm:126,plan:"IICACACCAABBCCAACCAAEE",off:.64,
 chords:["Gm6","D7","Gm6","Gm6","Cm6","Cm6","Gm6","D7","Gm6","D7","Eb7","D7","Cm6","F7","Cm6","F7","Bb6","D7","Bb6","D7","Eb7 D7","Gm6"],
 riff:[[[0,74,.4],[.5,79,.45],[1.500,76,.4],[2,74,.4],[2.500,70,.4],[3,73,.35],[3.500,74,.4]],[[.5,72,.4],[1,69,.4],[1.500,66,.8],[2.500,69,.4],[3,72,.35],[3.500,78,.45]]],
 bar(S,i,k,at,ch,nx,b){
  const sung=k=="C"||k=="A",end=k=="E"&&i==21,st=stack(ch(0),58),q=b/4;
  if(end){for(const[x,d]of[[0,.18],[.5,.18],[1.500,1.300]]){S.brass(stack(ch(0),62).concat(74+12),at(x),d,.16,{to:"solo",fall:x>1?1:0});S.bassU(low(ch(0).root),at(x),d,.6);S.hit("kick",at(x),.6,{to:"solo"});S.choir([67,70,74],at(x),d,.16,"ah","solo")}S.hit("crash",at(1.500),.28,{to:"solo"});S.hit("snare",at(0),.3,{to:"solo"});S.hit("snare",at(1.500),.35,{to:"solo"});for(const x of[2.500,3,3.500])S.hit("rail",at(x),.12,{to:"solo"});return}
  const stop=k=="B";
  if(!stop)walk(i,ch,nx).forEach((n,x)=>S.bassU(n,at(x),.8*b,x%2?.44:.52));
  else for(const x of[0,.5,2,2.500])S.bassU(low(ch(0).root)+(x%1?12:0),at(x),.3*b,.55);
  if(i>0)for(const x of[0,1,2,3]){if(!stop||x%2==0)S.hit("kick",at(x),.3,{to:"base"});S.hit("kick",at(x),.22);S.pump(at(x),.4)}
  for(const x of[1,3])S.gtr(stack(ch(x),55),at(x),.085,.11,{});for(const x of[0,2])S.gtr(stack(ch(x),55),at(x),.05,.05,{up:true});
  for(const x of[1,3])S.hit("snap",at(x),.16,{to:"base",pan:.3});for(const x of[.5,1.500,2.500,3.500])S.hit("hat",at(x),.09,{to:"base",pan:-.2});
  for(const x of[1,3]){S.hit("clap",at(x),.26);S.hit("snare",at(x),.12)}for(const x of[.5,1.500,2.500,3.500])S.hit("ohat",at(x),.12,{d:.1});S.hit("brush",at(3.500),.13);
  if(sung){for(const x of[1.500,3.500])S.brass(stack(ch(x),60,3),at(x),.1,.055);S.choir(stack(ch(0),60,3),at(0),b*3.700,.045,"oo")}
  for(const x of[1,3])S.hit("clap"+(1+(i+x)%3),at(x)-.045,.3,{to:"room"});
  if(k=="I"){S.loop("crackle",at(0),.09,b*4.100);if(i==0){S.radio(at(0),b*3.900);for(const x of[0,2])S.hit("rail",at(x),.3,{to:"solo"})}
   S.tune(this.riff[i%2],at,([x,n,d],t)=>{S.solo("clar",n,t,d*b,.11);if(i)S.solo("mute",n-(x%1?3:0),t,d*b,.07)});if(i==1)for(const x of[3,3.250,3.500,3.750])S.hit("snare",at(x),.1+x*.03,{to:"solo"})}
  if(stop){for(const x of[0,.5,2,2.500])S.brass(stack(ch(0),62),at(x),x%1?.12:.22,.11,{to:"solo"});const m=i==10?[[1,79,.3],[1.500,77,.4],[3,75,.3],[3.500,73,.4]]:[[1,74,.3],[1.500,72,.4]];S.tune(m,at,([x,n,d],t)=>{S.solo("mute",n,t,d*b,.13);S.solo("clar",n+12,t,d*b,.05)});
   if(i==11)[3,3.250,3.500,3.750].forEach((x,j)=>{const t=at(3)+(x-3)*b;S.choir([62+j*2,66+j*2],t,.09,.13,"ah","solo");S.hit("snare",t,.14+j*.05,{to:"solo"})});S.choir(stack(ch(0),64,3),at(2),.2,.1,"ah")}
  if(k=="E")S.tune([[0,79,.4],[.5,77,.4],[1,75,.4],[1.500,73,.4],[2,74,.4],[2.500,72,.4],[3,69,.4],[3.500,66,.4]],at,([x,n,d],t)=>{S.solo("mute",n,t,d*b,.13);S.brass(stack(ch(x),62,3),t,.12,.06,{to:"solo"})});
 }},
/* --- tango, A minor. Knives, roses, one silent beat --- */
{key:"tango",title:"The Knife Is in the Soup",star:"Carmina Noche",bpm:114,plan:"IICACACCAABBCCAACCAAEE",off:.5,
 chords:["Am","E7","Am","Am","Dm6","Dm6","E7","Am","E7","Am","Fmaj7","E7b9","Dm6","E7","Dm6","E7","Am","F7 E7","Am","F7 E7","Dm6 E7","E7:1 Am:3"],
 bar(S,i,k,at,ch,nx,b){
  const sung=k=="C"||k=="A",r=low(ch(0).root,33),B3=x=>stack(ch(x),57,3);
  if(i==21){S.bassU(low(4),at(0),.3,.62);S.pno([40,52,...stack(ch(0),56)],at(0),.25,.2,"solo");S.solo("band",80,at(0),.2,.1);S.str(stack(ch(0),64),at(0),.2,.05,{to:"solo",att:.01});S.hit("stomp",at(0),.5,{to:"solo"});S.bassU(low(9),at(1),.5,.42);S.pno([45,...stack(ch(1),57)],at(1),.9,.11,"solo");S.str(stack(ch(1),64),at(1),.4,.026,{to:"solo",att:.01});S.hit("stomp",at(1),.22,{to:"solo"});return}
  const hush=i==11,sync=i>=12&&i<=19&&i%2==1;
  /* marcato, or the limping one-two-and-four */
  const beats=hush?[[0,1],[1,.7]]:sync?[[0,1],[.5,.8],[1.500,.9],[2,.8],[3,.8]]:[[0,1],[1,.62],[2,.9],[3,.62]];
  beats.forEach(([x,v],j)=>{const c=ch(x),q=low(c.root,33),n=sync||x%2==0?q:tone_(c,2,q-6);S.bassU(n,at(x),.42*b,.5*v,x==0?-3:0);if(x%2==0||sync)S.pno([n,n+12],at(x),.3*b,.13*v)});
  if(!hush)for(const x of sync?[.5,1.500,3]:[1,3])S.pno(stack(ch(x),57),at(x),.13,.085);
  if(!hush)for(const x of[0,1,2,3])S.hit("stomp",at(x),x%2?.1:.2,{to:"base"});
  for(const x of[0,1.500,3])S.hit("tom",at(x),.24,{rate:.8});for(const x of[1,3])S.hit("rim",at(x),.16);for(const x of hush?[]:[3.500,3.750])S.hit("cast",at(x),.14,{pan:.4});for(const x of[2.500,2.750])S.hit("brush",at(x),.1);
  if(sung){for(const x of[0,1,2,3])S.brass(B3(x),at(x),.09,.04,{open:1900});for(const x of[1.500,3.500])S.pizz(tone_(ch(x),1+(x>2),76),at(x),.13,"brass");S.choir(stack(ch(0),57,3),at(0),b*(ch(2)!==ch(0)?1.850:3.700),.055,"ah");if(ch(2)!==ch(0))S.choir(stack(ch(2),57,3),at(2),b*1.800,.055,"ah")}
  for(const x of[1,3])S.hit("clap"+(1+(i+x)%3),at(x)-.045,.3,{to:"room"});for(const x of[.5,2.500])S.hit("clap"+(1+i%3),at(x)-.045,.1,{to:"room"});
  if(k=="I"){const m=i==0?[[0,76,1.400],[1.500,77,.24],[1.750,76,.24],[2,75,.24],[2.250,76,.24],[2.500,81,1.450]]:[[0,80,.95],[1,77,.45],[1.500,76,.45],[2,74,.45],[2.500,71,.45],[3,68,.9]];S.tune(m,at,([x,n,d],t)=>{S.solo("violin",n,t,d*b,.11,{from:x==0?n-3:x==2.500?n-2:0});if(i)S.solo("band",n-12,t,d*b,.07)});if(i==1)for(const x of[1.500,3.500])S.hit("scrape",at(x),.12,{to:"solo",pan:-.3});S.hit("stomp",at(0),.35,{to:"solo"})}
  if(k=="B"){const m=i==10?[[0,65,.3],[1/3,69,.3],[2/3,72,.3],[1,76,.95],[2,74,.3],[7/3,72,.3],[8/3,71,.3],[3,69,.95]]:[[0,68,.3],[1/3,71,.3],[2/3,74,.3],[1,77,.6],[1.750,76,.9]];S.tune(m,at,([x,n,d],t)=>{S.solo("band",n,t,d*b,.13);S.solo("violin",n+12,t,d*b,.035)});if(hush){S.hit("stomp",at(3),.45,{to:"solo"});S.hit("stomp",at(3.500),.55,{to:"solo"})}else S.str(stack(ch(0),60),at(0),b*3.500,.028,{to:"solo"})}
  if(k=="E"){S.tune([[0,77,.4],[.5,76,.4],[1,74,.4],[1.500,71,.4],[2,68,.22],[2.250,71,.22],[2.500,74,.22],[2.750,77,.22],[3,76,.4],[3.500,74,.4]],at,([x,n,d],t)=>{S.solo("violin",n,t,d*b,.1);S.solo("band",n-12,t,d*b,.1)});S.hit("scrape",at(1.500),.12,{to:"solo"})}
 }},
/* --- disco, E minor. Four on the floor and no shame --- */
{key:"disco",title:"Mirrorball Alibi",star:"Glitter Gus",bpm:118,plan:"IICACACCAABBCCAACCAAEE",off:.5,
 chords:["Em7","A9","Em7","Em7","Am7","Am7","Cmaj7","B7","Cmaj7","B7","Am9","B7","Em7","A9","Em7","A9","Am7","D9","Am7","D9","Cmaj7 B7","Em9"],
 hook:[[[0,83,.7],[.75,83,.22],[1.250,81,.22],[1.500,79,.45],[2,81,.45],[2.500,78,.45],[3,76,.9]],[[0,73,.22],[.25,76,.22],[.5,79,.22],[.75,81,.22],[1,83,.9],[2,85,.45],[2.500,83,.45],[3,81,.45],[3.500,78,.45]]],
 bar(S,i,k,at,ch,nx,b){
  const sung=k=="C"||k=="A",oct=(n,x,d,v)=>S.str([n,n+12],at(x),d*b,v,{to:"solo",att:.03,open:4600});
  if(i==21){for(const[x,d]of[[0,.2],[.75,.2],[1.500,1.700]]){S.brass(stack(ch(0),60),at(x),d,.13,{to:"solo",fall:x>1?.6:0});S.str(stack(ch(0),76),at(x),d,.03,{to:"solo",att:.02});S.bassE(low(4),at(x),d,.5);S.hit("kick",at(x),.55,{to:"solo"});S.hit("clap",at(x),.25,{to:"solo"})}S.hit("crash",at(1.500),.25,{to:"solo"});S.hit("pew",at(2.500),.12,{to:"solo",rate:1.200,pan:-.4});S.hit("pew",at(3),.09,{to:"solo",rate:.8,pan:.4});return}
  const drop=i==11;
  for(const x of drop?[0,1]:[0,1,2,3]){S.hit("kick",at(x),.36,{to:"base"});S.hit("kick",at(x),.14);S.pump(at(x),.5)}
  /* the bass jumps octaves, and climbs into the next bar */
  for(let x=0;x<(drop?2:4);x+=.5){const n=low(ch(x).root,28),m=x==3.500?low(nx.root,28)+(nx.root===ch(0).root?10:-1):n;S.bassE(x==3.500?m:n+(x%1?12:0),at(x),.4*b,x%1?.3:.42)}
  if(!drop){for(let x=0;x<4;x+=.25)if(x%1!=.5)S.gtr(stack(ch(x),64,2),at(x),x%1==.75?.05:.028,x%1==.75?.075:.04,{});S.gtr(stack(ch(1),60),at(1.500),.09,.07,{});S.gtr(stack(ch(3),60),at(3.500),.09,.07,{up:true})}
  for(const x of[.5,1.500,2.500,3.500]){S.hit("ohat",at(x),.17,{d:.12});S.hit("hat",at(x),.07,{to:"base"})}for(let x=0;x<4;x+=.25)if(x%1!=.5)S.hit("hat",at(x),x%1?.05:.08,{pan:.2});
  for(const x of[1,3]){S.hit("clap",at(x),.28);S.hit("snare",at(x),.16);S.hit("snap",at(x),.1,{to:"base"})}S.hit("tamb",at(1),.08,{pan:-.3});S.hit("tamb",at(3),.08,{pan:-.3});
  if(sung){S.str(stack(ch(0),64,3),at(0),b*3.600,.011);for(const x of[3.500])S.brass(stack(ch(x),62,3),at(x),.13,.06);S.brass(stack(ch(1),62,3),at(1.750),.09,.045);S.choir(stack(ch(0),64,3),at(0),b*3.700,.042,"oo")}
  for(const x of[1,3])S.hit("clap"+(1+(i+x)%3),at(x)-.045,.3,{to:"room"});
  if(k=="I"){this.hook[i].forEach(([x,n,d])=>oct(n-(i?0:12),x,d,.034));if(i==0)S.hit("crash",at(0),.16,{to:"solo"});else for(const x of[0,.75,1.500])S.brass(stack(ch(0),62),at(x),.12,.08,{to:"solo"})}
  if(k=="B"){for(const[x,r,v]of[[0,1,.2],[.75,1.300,.16],[1.250,1.300,.14],[1.500,1,.2],[2,1.300,.14],[2.750,1,.2],[3.250,1.300,.16],[3.500,1.300,.18]])S.hit("conga",at(x),v,{to:"solo",rate:r,pan:.35});for(const x of[0,.75,1.500,2.500,3.250])S.hit("bell",at(x),.07,{to:"solo",pan:-.35});
   if(!drop){S.hit("pew",at(1),.14,{to:"solo",pan:-.5});S.hit("pew",at(3),.14,{to:"solo",pan:.5,rate:.8});for(const[x,n]of[[0,81],[.5,84],[.75,83],[1.500,79],[2,81],[2.500,76]])oct(n-12,x,.22,.03);for(const x of[2.750,3.500])S.brass(stack(ch(0),62),at(x),.12,.09,{to:"solo"})}
   else{for(let j=0;j<8;j++)S.str([71+[0,1][j%2]],at(j*.25),.24*b,.03,{to:"solo",att:.02});for(let j=0;j<8;j++)S.str([59+[0,4,7,10,12,16,19,22][j]],at(2+j*.25),.24*b,.034,{to:"solo",att:.02});[2,2.500,3,3.250,3.500,3.750].forEach((x,j)=>{S.hit("clap",at(x),.14+j*.03,{to:"solo"});S.hit("snare",at(x),.1+j*.03,{to:"solo"})})}}
  if(k=="E"){for(const[x,n,d]of[[0,83,.7],[.75,83,.22],[1.250,81,.22],[1.500,79,.45],[2,78,.45],[2.500,75,.45],[3,78,.45],[3.500,81,.45]])oct(n-12,x,d,.036);for(const x of[0,2])S.brass(stack(ch(x),62),at(x),.3,.08,{to:"solo"})}
 }},
/* --- city pop, E flat. Rain on a window, somebody else's umbrella --- */
{key:"city",title:"Umbrella for Two",star:"Neon Yuki",bpm:106,plan:"IICACACCAABBCCAACCAAEE",off:.5,
 chords:["Abmaj9","G7","Abmaj7","Abmaj7","Gm7","Gm7","Fm9","Bb13","Fm9","Bb13","Cm9","Bbm9 Eb9","Abmaj7","G7","Abmaj7","G7","Cm7","F9","Cm7","F9","Fm9 Bb13","Ebmaj9"],
 hook:[[[0,79,.7],[.75,77,.22],[1,75,.45],[1.500,72,.45],[2,75,.7],[2.750,77,.22],[3,79,.9]],[[0,83,.7],[.75,79,.22],[1,77,.45],[1.500,74,.9],[2.500,79,.45],[3,80,.45],[3.500,79,.45]]],
 bar(S,i,k,at,ch,nx,b){
  const sung=k=="C"||k=="A",c=ch(0),up=(x,lo)=>stack(ch(x),lo);
  if(i==21){S.bassE(low(3),at(0),b*3,.46);S.ep(stack(c,58,5),at(0),b*2.500,.075);S.str(stack(c,63),at(0),b*2.600,.012,{to:"solo",att:.3});S.choir(stack(c,63,3),at(0),b*2.600,.05,"oo","solo");S.hit("kick",at(0),.4,{to:"solo"});stack(c,75,5).concat(87,91,94,98).forEach((n,j)=>S.lead("bells",n-24,at(.5)+j*.075,.3,.04));S.hit("ohat",at(0),.14,{to:"solo"});return}
  const half=i==11?1.850:3.700;
  /* slap and pop */
  for(const[x,o,d,v]of[[0,0,.6,.44],[.75,12,.14,0],[1.500,0,.3,.36],[1.750,7,.2,.3],[2.500,0,.4,.4],[3,12,.14,0],[3.500,99,.2,.36],[3.750,-1,.2,.32]]){const r=low(ch(x).root,28),n=o==99?low(nx.root,28)-2:o==-1?low(nx.root,28)-1:r+o;if(o==12)S.pop(n,at(x),d*b,.17);else S.bassE(n,at(x),d*b,v)}
  for(const[x,d]of i%2?[[0,1.300],[1.500,.5],[2.500,1.200]]:[[0,.6],[.75,.7],[2,.4],[2.750,1]])S.ep(up(x,58),at(x),d*b,.045);
  for(const x of[0,1.500,2.500]){S.hit("kick",at(x),x?.24:.34,{to:"base",rate:1.080});S.pump(at(x),.25)}for(const x of[1,3])S.hit("rim",at(x),.12,{to:"base"});for(let x=0;x<4;x+=.25)S.hit("shake",at(x),x%.5?.035:x%1?.085:.05,{to:"base",pan:.35});
  for(const x of[1,3])S.hit("gate",at(x),.3);for(let x=0;x<4;x+=.5)S.hit("hat",at(x),x%1?.11:.07,{pan:-.25});S.hit("ohat",at(3.500),.11,{d:.14,pan:-.25});S.hit("kick",at(0),.12);if(k=="A"&&i%4==1)[3,3.250,3.500,3.750].forEach((x,j)=>S.hit("tom",at(x),.16,{rate:1.500-j*.18,pan:.5-j*.3}));
  if(sung){S.brass(up(0,60).slice(0,3),at(.75),.09,.045,{open:2100});S.brass(up(2,60).slice(0,3),at(3.500),.16,.045,{open:2100});S.choir(stack(c,63,3),at(0),b*3.700,.05,"oo")}
  for(const x of[1,3])S.hit("clap"+(1+(i+x)%3),at(x)-.045,.3,{to:"room"});
  if(k=="I"||k=="E")(i==20?[[0,80,.7],[.75,79,.22],[1,75,.45],[1.500,72,.45],[2,74,.7],[2.750,77,.22],[3,79,.9]]:this.hook[i]).forEach(([x,n,d])=>{S.solo("synth",n,at(x),d*b,.055);S.solo("synth",n-12,at(x),d*b,.03);S.lead("bells",n-12,at(x),d*b,.045)});
  if(i==1)[3,3.250,3.500,3.750].forEach((x,j)=>S.hit("tom",at(x),.2,{to:"solo",rate:1.500-j*.18,pan:.5-j*.3}));
  if(k=="B"){const m=i==10?[[.5,75,.45,74],[1,79,.95,77],[2,82,.45],[2.500,79,.45],[3,77,.45],[3.500,75,.45]]:[[0,73,.95,71],[1,77,.45],[1.500,80,.45],[2,79,1.200,77],[3.250,77,.22],[3.500,75,.22],[3.750,73,.22]];for(const[x,n,d,f]of m)S.solo("sax",n,at(x),d*b,.12,{from:f||0});S.str(stack(c,63),at(0),b*half,.013,{to:"solo",att:.2});if(i==11)S.str(stack(ch(2),63),at(2),b*1.850,.013,{to:"solo",att:.1});if(i==11)for(let j=0;j<12;j++)S.lead("bells",[60,63,67,70,72,75,79,82,84,87,91,94][j]-1+(j%3==2?0:1),at(3)+j*b/12,.2,.022)}
 }},
/* --- big band, C, then everything goes up a step --- */
{key:"finale",title:"Every Word of It",star:"The Impresario",bpm:138,plan:"IICACACCAABBCCAACCAACACAEE",off:.64,
 chords:["C6","G7","C6","C6","A7","A7","Dm7","G7","Dm7","G7","Fm6 G7","Ab7","Db6","Bb7","Db6","Bb7","Ebm7","Ab7","Ebm7","Ab7","Gb6","Gb6","Gdim","Gdim","Ebm7 Ab7","Db6"],
 bar(S,i,k,at,ch,nx,b){
  const sung=k=="C"||k=="A",sec=(x,d,v,o={})=>S.brass(stack(ch(x),61),at(x),d,v,o),after=i>=12;
  if(i==25){for(const[x,d]of[[0,.16],[.5,.16],[1.500,1]]){S.brass([...stack(ch(0),61),77,85],at(x),d,.14,{to:"solo",open:3400});S.bassU(low(1),at(x),d,.6);S.hit("kick",at(x),.5,{to:"solo"});S.hit("snare",at(x),.32,{to:"solo"});S.choir([65,68,73],at(x),d,.15,"ah","solo")}S.hit("crash",at(1.500),.28,{to:"solo"});for(let j=0;j<7;j++)S.hit("timp",at(1.500)+j*b*.2,.12+.02*j,{to:"solo",rate:N_(37)/98*1});S.brass([...stack(ch(0),61),77,85],at(3),.14,.17,{to:"solo",open:3800});S.bassU(low(1),at(3),.3,.65);S.hit("kick",at(3),.6,{to:"solo"});S.hit("snare",at(3),.34,{to:"solo"});return}
  const up=i==11;
  if(!up)walk(i,ch,nx).forEach((n,x)=>S.bassU(n,at(x),.85*b,x%2?.46:.52));else S.bassU(low(8),at(0),b*2.500,.55);
  if(!up){for(const x of[0,1,2,3])S.hit("kickj",at(x),.26,{to:"base"});for(const x of[0,1,1.500,2,3,3.500])S.hit("ride",at(x),x%1?.07:.11,{to:"base",pan:.25});for(const x of i%2?[1.500,3]:[.5,2.500])S.pno(stack(ch(x),58),at(x),.16,.09);for(const x of[1,3])S.hit("hat",at(x),.12,{to:"base",pan:-.2})}
  if(!up){for(const x of[1,3])S.hit("snare",at(x),.3);for(const x of[0,2])S.hit("kick",at(x),.24);for(const x of[0,1,1.500,2,3,3.500])S.hit("ride",at(x),.1,{pan:.25});S.hit("snare",at(3.500),.1);if(k!="B"&&(k!="A"&&i%4==2||i==12))S.hit("crash",at(0),.14)}
  if(sung){for(const x of[1.500,3.500])S.brass(stack(ch(x),after?62:60,3),at(x),.1,.06);if(after)S.brass(stack(ch(0),50,3),at(0),b*1.200,.03,{open:900,soft:1});S.choir(stack(ch(0),61,3),at(0),b*3.700,.05,after?"ah":"oo")}
  for(const x of[1,3])S.hit("clap"+(1+(i+x)%3),at(x)-.045,.3,{to:"room"});
  if(k=="I"){const m=i==0?[[0,72,.4],[.5,76,.4],[1,79,.95],[2,76,.4],[2.500,79,.4],[3,81,.95]]:[[0,83,1.500],[1.500,81,.4],[2,79,.4],[2.500,77,.4],[3,74,.4],[3.500,71,.45]];for(const[x,n,d]of m){S.solo("mute",n,at(x),d*b,.12);S.brass([n-12,tone_(ch(x),1,n-11)-12],at(x),d*b,.06,{to:"solo",open:3000})}for(const x of[0,1,2,3])S.hit("snare",at(x),.12,{to:"solo"});if(i==0)S.hit("crash",at(0),.2,{to:"solo"});else for(let j=0;j<8;j++)S.hit("timp",at(3)+j*b/8,.08+j*.018,{to:"solo",rate:N_(43)/98})}
  if(i==10){for(const[x,n,d]of[[0,77,.4],[.5,80,.4],[1,84,.4],[1.500,80,.45],[2,83,.4],[2.500,79,.4],[3,77,.4],[3.500,74,.45]]){S.solo("sax",n-12,at(x),d*b,.08);S.solo("sax",tone_(ch(x),1,n-23),at(x),d*b,.05);S.solo("clar",n,at(x),d*b,.05)}for(const x of[1.500,3.500])sec(x,.14,.1,{to:"solo"})}
  /* the lift: a roll, a swell, and we are somewhere brighter */
  if(up){S.brass(stack(ch(0),56).concat(stack(ch(0),68)),at(0),b*3.300,.075,{to:"solo",grow:1,open:3000});S.choir(stack(ch(0),60),at(0),b*3.300,.07,"ah","solo");for(let j=0;j<20;j++){S.hit("snare",at(0)+j*b*.17,.03+j*.012,{to:"solo"});if(j%2==0)S.hit("timp",at(0)+j*b*.17,.06+j*.007,{to:"solo",rate:N_(44)/98})}for(let j=0;j<14;j++)S.lead("bells",[44,48,51,54,56,60,63,66,68,72,75,78,80,84][j]+12,at(2)+j*b*.1,.2,.02+j*.0015);S.brass([...stack(ch(0),63),80],at(3.500),.13,.14,{to:"solo",open:3600});S.hit("kick",at(3.500),.45,{to:"solo"})}
  if(k=="E"){for(const[x,n,d]of[[0,75,.4],[.5,78,.4],[1,82,.4],[1.500,78,.45],[2,80,.4],[2.500,84,.4],[3,82,.4],[3.500,80,.45]]){S.solo("mute",n,at(x),d*b,.12);S.brass(stack(ch(x),61,3),at(x),.13,.075,{to:"solo"})}for(const x of[1,3])S.hit("snare",at(x),.2,{to:"solo"})}
 }},
];

/* ================= playing them ================= */
/* where the off-beats fall: .5 is written, off is where it lands */
const groove=(b,off)=>{const w=floor(b),f=b-w;return w+(f<.5?f*2*off:off+(f-.5)*2*(1-off))};
const chordIn=(s,j,x)=>{const L=s.C[cl(j,0,s.C.length-1)];let c=L[0][1];for(const[q,k]of L)if(x>=q-1e-6)c=k;return c};
for(const s of SONGS){s.C=s.chords.map(barOf);s.bars=s.plan.length;s.len=240/s.bpm}
/* the rails clack at their own speed, which would fight the beat. While the band plays they keep quiet */
const rails=(C,on)=>{if(C!==A||!A.noise)return;if(!on&&!A.noise_){A.noise_=A.noise;A.noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate)}else if(on&&A.noise_){A.noise=A.noise_;A.noise_=null}};
let cur=null;
const bandOf=(s,o)=>(C,dest)=>{
 const O=orchestra(C,dest);rails(C,false);let last=0;
 return{cab:s.key,lp:O.S.K.lp,energy:O.energy,makeRoom:O.makeRoom,S:O.S,get len(){return o.len(mus&&mus.cab===s.key&&C===A?musBar-1:last)},
  bar(i,time){last=i;const j=o.map(i);if(j<0)return;const k=o.kind(i),b=o.len(i)/4;O.S.up=o.key?o.key(i):0;
   s.bar(O.S,j,k,x=>time+groove(x,s.off)*b,x=>chordIn(s,j,x),chordIn(s,max(0,o.map(i+1)),0),b)},
  stop(){O.end();if(cur&&cur.o===o)cur=null;setTimeout(()=>{if(!(mus&&mus.cab))rails(C,true)},0)}};
};
/* the title: a small band that has been waiting for you. C minor, fingers snapping */
const LOBBY={key:"lobby",bpm:112,off:.64,chords:["Cm6","Ab7","Dm7","G7b9","Cm6","Fm6","Ab7 G7","Cm6"].map(barOf),
 riff:[[[.5,67,.4],[1,70,.4],[1.500,72,.9],[3,75,.4],[3.500,74,.4]],[[0,72,1.300],[2.500,70,.4],[3,68,.4]],[[.5,65,.4],[1,69,.4],[1.500,72,.9],[3,77,.4],[3.500,76,.4]],[[0,74,.4],[1,71,.4],[1.500,68,1.200]],[[.5,67,.4],[1,70,.4],[1.500,72,.9],[3,75,.4],[3.500,79,.4]],[[0,80,.9],[1.500,77,.4],[2,75,.4],[2.500,74,.9]],[[0,75,.4],[.5,74,.4],[1,72,.4],[2,71,.4],[2.500,74,.4],[3,77,.4]],[[0,72,1.600]]]};
const lobby=(C,dest)=>{const O=orchestra(C,dest),b=60/LOBBY.bpm,H=LOBBY.chords,S=O.S;
 return{cab:"lobby",lp:S.K.lp,len:b*4,stop(){O.end()},bar(i,time){const k=i%8,at=x=>time+groove(x,.64)*b,c=x=>{let r=H[k][0][1];for(const[q,z]of H[k])if(x>=q)r=z;return r};if(C===A)warm(C);
  walk(i,c,H[(k+1)%8][0][1]).forEach((n,x)=>S.bassU(n,at(x),.8*b,.46));for(const x of[1,3])S.hit("snap",at(x),.2,{to:"base",pan:.25});for(const x of[0,1.500,2,3.500])S.hit("brush",at(x),x%1?.05:.08,{to:"base",pan:-.2});
  if(i<2)return;for(const x of i%2?[1.500]:[.5,2.500])S.pno(stack(c(x),56),at(x),.16,.07);
  if(floor(i/8)%3!=1)S.tune(LOBBY.riff[k],at,([x,n,d],t)=>S.solo(floor(i/8)%3?"clar":"mute",n,t,d*b,.085))}}};

/* ================= singing ================= */
let VB=null;
const mic=()=>{if(VB&&VB.C===A)return VB;const i=A.createGain(),s=A.createWaveShaper(),d=A.createDelay(.5),f=A.createGain(),l=A.createBiquadFilter();s.curve=CURVE;i.gain.value=.4;i.connect(s).connect(out);d.delayTime.value=.17;f.gain.value=.16;l.type="lowpass";l.frequency.value=2400;i.connect(d).connect(l).connect(f).connect(s);return VB={C:A,i}};
/* octave and throat of the two singers */
const REG=[{o:-12,k:1},{o:-12,k:.95}],throat=c=>{const p=c&&c.pitch||170;return{o:p<175?-12:0,k:cl(.86+p/900,.9,1.200)}};
/* formants over time: [at 0..1, F1, F2, F3] */
const MOUTH={laugh:[[0,620,1300,2700],[.25,850,1350,2900],[1,700,1250,2800]],cry:[[0,320,700,2300],[.28,880,1450,2900],[.7,820,1500,2800],[1,520,1050,2500]],love:[[0,300,640,2300],[.3,370,820,2500],[1,310,680,2400]],rage:[[0,340,1050,1650],[.3,560,1500,2300],[1,430,1150,1750]]};
const NAME=["laugh","cry","love","rage"];
let growl=null;const GROWL=()=>{if(growl)return growl;const n=1025;growl=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;growl[i]=Math.tanh(x*4)*.8}return growl};
function sung(face,by,at,secs,note,o={}){
 if(!A||!level)return;if(face===4)return sneeze(at,by);if(face>3||face<0)face=0;
 const C=A,M=mic(),n=max(at,C.currentTime),q=REG[by?1:0],F=N_(note+q.o)*(o.sour?.94:1),d=cl(secs,.17,.9),V=(o.v||1)*[.5,.56,.27,.72][face]*(q.o?1:.88),g=C.createGain(),name=NAME[face];
 const f=[0,1,2].map(i=>{const b=C.createBiquadFilter(),a=C.createGain();b.type="bandpass";b.Q.value=face==2?[4,6,8][i]:[4.500,7,9][i];MOUTH[name].forEach((p,j)=>{const z=p[i+1]*q.k;j?b.frequency.linearRampToValueAtTime(z,n+p[0]*d):b.frequency.setValueAtTime(z,n)});a.gain.value=[[1.900,1.500,.7],[1.800,1.500,.6],[2.400,1,.2],[1.700,1.700,.9]][face][i];b.connect(a).connect(g);return b});
 const src=(ty,mul,lev,det=0)=>{const s=C.createOscillator(),a=C.createGain();s.type=ty;s.detune.value=det;a.gain.value=lev;s.connect(a);s.mul=mul;s.start(n);s.stop(n+d+.12);return[s,a]};
 const put=(a,to=f)=>{for(const b of to)a.connect(b)},G=g.gain;G.setValueAtTime(.0001,n);
 const body=C.createGain();body.gain.value=.12;body.connect(g);/* a little of the plain note, so the tune is clear on small speakers */
 if(face==0){/* HA-HA: two bursts, each one falls */
  const[s,a]=src("sawtooth",1,1),h=d/2;put(a);const[s2,a2]=src("triangle",1,1);a2.connect(body);for(const z of[s,s2])for(const j of[0,1]){z.frequency.setValueAtTime(F*(j?1.010:1.060),n+j*h);z.frequency.exponentialRampToValueAtTime(F*(j?.95:.98),n+j*h+h*.9)}
  for(const j of[0,1]){const t0=n+j*h;G.setValueAtTime(.0001,t0);G.linearRampToValueAtTime(V*(j?.85:1),t0+.014);G.setValueAtTime(V*(j?.8:.95),t0+h*.45);G.exponentialRampToValueAtTime(.001,t0+h*.96);puff(n+j*h-.004,.05,V*.3,1900*q.k)}
 }else if(face==1){/* WAAH: opens up, wobbles, sags */
  const[s,a]=src("sawtooth",1,1),[s2,a2]=src("triangle",1,1);put(a);a2.connect(body);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=7.500;lg.gain.setValueAtTime(0,n);lg.gain.linearRampToValueAtTime(F*.035,n+d*.6);l.connect(lg);l.start(n);l.stop(n+d+.1);
  for(const z of[s,s2]){z.frequency.setValueAtTime(F*.9,n);z.frequency.linearRampToValueAtTime(F*1.020,n+min(.06,d*.25));z.frequency.setValueAtTime(F*1.010,n+d*.6);z.frequency.linearRampToValueAtTime(F*.9,n+d);lg.connect(z.frequency)}
  G.linearRampToValueAtTime(V,n+.03);G.setValueAtTime(V,n+d*.65);G.exponentialRampToValueAtTime(.001,n+d+.08);
 }else if(face==2){/* OOH: slides up into the note and swells */
  const[s,a]=src("triangle",1,1.300),[s1,a1]=src("sawtooth",1,.42,5);put(a);put(a1);const[s2,a2]=src("sine",1,2.200);a2.connect(body);const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.400;lg.gain.setValueAtTime(0,n+.06);lg.gain.linearRampToValueAtTime(F*.016,n+d*.7);l.connect(lg);l.start(n);l.stop(n+d+.12);
  for(const z of[s,s1,s2]){z.frequency.setValueAtTime(F*.84,n);z.frequency.exponentialRampToValueAtTime(F,n+min(.075,d*.35));lg.connect(z.frequency)}
  G.linearRampToValueAtTime(V*.9,n+.022);G.linearRampToValueAtTime(V,n+d*.5);G.setValueAtTime(V,n+d*.75);G.exponentialRampToValueAtTime(.001,n+d+.1);
 }else{/* GRR: a growl an octave down with the note on top */
  const w=C.createWaveShaper(),pre=C.createGain(),r=C.createOscillator(),rg=C.createGain();w.curve=GROWL();pre.gain.value=.55;rg.gain.value=.42;r.type="triangle";r.frequency.setValueAtTime(31,n);r.frequency.linearRampToValueAtTime(24,n+d);r.connect(rg).connect(pre.gain);r.start(n);r.stop(n+d+.1);
  const[s,a]=src("sawtooth",.5,.7),[s1,a1]=src("sawtooth",1,.75,9);a.connect(pre);a1.connect(pre);pre.connect(w);put(w);const[s2,a2]=src("square",1,.5);a2.connect(body);
  for(const[z,m]of[[s,.5],[s1,1],[s2,1]]){z.frequency.setValueAtTime(F*m*1.120,n);z.frequency.exponentialRampToValueAtTime(F*m,n+.05);z.frequency.setValueAtTime(F*m,n+d*.7);z.frequency.exponentialRampToValueAtTime(F*m*.93,n+d)}
  G.linearRampToValueAtTime(V,n+.012);G.setValueAtTime(V*.9,n+d*.7);G.exponentialRampToValueAtTime(.001,n+d+.05);puff(n,.06,V*.25,900);
 }
 g.connect(M.i);mus&&mus.makeRoom&&mus.makeRoom(n,d,.62);
}
/* a breath */
function puff(at,d,v,f,q=1.200){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),n=max(at,A.currentTime);if(!A.white){hiss(.01,.0001)}s.buffer=A.white;b.type="bandpass";b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b).connect(g).connect(mic().i);s.start(n,random());s.stop(n+d+.02)}
/* a-CHOO, the CHOO lands on "at" when there is time for it */
function sneeze(at,by=1){if(!A||!level)return;const n=A.currentTime,r=REG[by?1:0].o?1:1.700,k=max(at,n);puff(k,.26,.5,2600,.7);puff(k+.03,.3,.4,1200,.8);sweep(420*r,150*r,.24,.2,"sawtooth",k-n)}

/* ================= noises ================= */
const shot_=(n,v=.3,{at=0,rate=1,pan=0,d=0}={})=>{if(!A||!level)return;const s=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():null,k=max(A.currentTime,at||0);s.buffer=buf(A,n);s.playbackRate.value=rate;g.gain.setValueAtTime(v,k);if(d){g.gain.setValueAtTime(v,k+d);g.gain.linearRampToValueAtTime(0,k+d+.4)}s.connect(g);if(p){p.pan.value=pan;g.connect(p).connect(out)}else g.connect(out);s.start(k);if(d)s.stop(k+d+.45);return s};
let hum_=null;
const murmur=(k=0)=>{if(!A)return;const n=A.currentTime;if(!hum_&&k>0){const s=A.createBufferSource(),g=A.createGain();s.buffer=buf(A,"murmur");s.loop=true;g.gain.value=0;s.connect(g).connect(out);s.start();hum_={s,g}}if(hum_)hum_.g.gain.setTargetAtTime(k*.16,n,.3)};
const bell_=(f,at,v=.1,d=.35)=>{tone(f,d,v,"triangle",at);tone(f*2,d*.7,v*.35,"sine",at)};
const sfx={
 clap(at){shot_("clap"+(1+floor(random()*3)),.3,{at:at-.045})},
 tick(at,i=1){shot_("stick",i?.28:.42,{at,rate:i?1:1.260})},
 cheer(){shot_("cheer",.34);shot_("applause",.3,{d:1.600})},
 applause(k=1){shot_("applause",.22*k,{d:1.200+k})},
 boo(){shot_("boo",.36)},aww(){shot_("aww",.32)},ooh(){shot_("ooh",.3)},gasp(){shot_("gasp",.34)},giggle(){shot_("giggle",.3)},
 miss(){tone(116,.16,.1,"sawtooth");hiss(.05,.05,700,1)},stray(){hiss(.06,.06,420,2)},
 combo(k){[0,1,2].forEach(j=>bell_(N_(72+k*3+[0,4,7][j]),j*.055,.07))},
 hook(){sweep(240,900,.35,.12,"triangle");sweep(900,90,.7,.16,"sawtooth",.42);shot_("stomp",.5,{at:A?A.currentTime+.42:0});shot_("gasp",.3)},
 light(k){hiss(.05,.16,1400,2);tone(88,.12,.16,"square");const q={white:[[72,.03],[79,.1]],red:[[75,.03],[69,.12]],gold:[[84,.03],[79,.09],[76,.15],[72,.21]],black:[],all:[[72,.02],[75,.07],[78,.12],[81,.17],[84,.22]]}[k]||[];q.forEach(([m,d])=>bell_(N_(m),d,.075,.3));if(k=="black")sweep(330,40,.7,.2,"sine",.02)},
 sneeze:at=>sneeze(at||0,1),heckle(){sung(3,1,A?A.currentTime:0,.3,58,{v:.55})},
 confetti(){shot_("pew",.12,{rate:1.500});hiss(.7,.09,5200,.7,"bandpass",.05,2600);shot_("ooh",.2)},
 star(){[72,76,79,84,88].forEach((m,j)=>bell_(N_(m),j*.07,.09,.5))},steal(){sweep(500,1500,.14,.1,"triangle");sweep(1500,400,.2,.1,"triangle",.15)},
 pad(i){tone(N_([76,67,71,59][i]||70),.07,.05,"triangle")},curtain(){hiss(1.100,.1,420,.7,"bandpass",0,900)}
};

/* ================= the clock ================= */
/* A.currentTime moves in steps. This one is smooth: the page's clock plus the best offset seen lately */
let skew=null;
const clock=(ms=performance.now())=>{const p=performance.now()/1000;if(!A)return ms/1000;const d=A.currentTime-p;if(skew===null||d>skew||d<skew-.08)skew=d;else skew-=.00001;return A.state=="running"?cl(p+skew,A.currentTime,A.currentTime+.05)+ms/1000-p:A.currentTime};
Object.assign(Cabaret,{
 songs:SONGS,sfx,murmur,voice:sung,music:lobby,now:()=>clock(),
 at:e=>{const ms=e&&e.timeStamp,n=performance.now();return clock(ms>0&&n-ms<250&&n>=ms?ms:n)},
 lag:()=>A?cl(A.outputLatency||A.baseLatency||0,0,.35):0,
 perform(act,o){const s=SONGS[act];cur={s,o};musicSwap(bandOf(s,o))},bandOf,
 sung:(act,j,beat)=>chordIn(SONGS[act]||SONGS[0],j,beat).sung,
 singers(a,b){REG[0]=throat(a);REG[1]=throat(b);if(REG[0].o===REG[1].o&&abs(REG[0].k-REG[1].k)<.05)REG[1].k*=.92},
 energy(k){E0=cl(+k||0);mus&&mus.energy&&mus.energy(E0)},
 rest(){cur=null;E0=0;musicSwap(lobby)},
 hush(){cur=null;E0=0;if(hum_){try{hum_.s.stop()}catch{}hum_=null}if(A)rails(A,true)},
});
})()}
