/* ---------- Dead Man's Dice: the band, the noises, the voices ---------- */
/* Everything here is worked out by the browser. Two halves: small sound "paintings" (strings, drums, wood, dice, bells) that are calculated once and kept,
   and living instruments (whistle, trumpet, harmonica, jaw harp) that glide and breathe.
   The whole score is in A minor, and the drum that counts the dice climbs through the same scale.

   Saloon.music, Saloon.tunes.{standoff,piano,tess,doc,ma,undertaker,reflection}   for musicSwap
   Saloon.heat = 0..4        how big the band is (0 a lonely whistle, 4 everybody). Read at every bar
   Saloon.hush(secs)         music AND rails stop dead, then come back
   Saloon.quiet()            ends every looping sound. Also happens by itself when the player leaves
   Saloon.react(key,"laugh|gasp|grr|hm|sigh")   an outlaw makes a noise with no words in it
   Saloon.sfx.*              see the bottom half */
{(()=>{ /* a function, so that nothing in here leaks out to the other carriages */
/* ===== painting sounds into memory ===== */
const kept=new Map(),lim=x=>max(-1,min(1,x));
/* buf(C,name,secs,(D,sr)=>paint) paints once per name, evens out the loudness and rounds off both ends so nothing clicks */
const buf=(C,name,secs,paint,o={})=>{
 const sr=C.sampleRate,k=name+"@"+sr;let b=kept.get(k);if(b)return b;
 const n=floor(secs*sr),D=new Float32Array(n);paint(D,sr);let pk=1e-6;for(let i=0;i<n;i++){if(!(abs(D[i])<1e6))D[i]=0;pk=max(pk,abs(D[i]))}
 let v=1/pk;if(o.even){let s=0;const m=min(n,floor(sr*.35));for(let i=0;i<m;i++)s+=D[i]*D[i];v=min(v,.2/Math.sqrt(s/m+1e-12))}
 const a=floor(sr*(o.a??.0012)),z=floor(sr*(o.z??.03));if(!o.loop)for(let i=0;i<n;i++)D[i]*=v*min(1,i/a,(n-1-i)/z);else for(let i=0;i<n;i++)D[i]*=v;
 b=C.createBuffer(1,n,sr);b.copyToChannel(D,0);kept.set(k,b);return b};
/* dying sine waves: [pitch, loudness, seconds to fall 60 dB]. Bells, skins, wood, coins, piano strings */
const modes=(D,sr,at,list,v=1)=>{const s0=floor(at*sr);for(const[f,a,d]of list){if(f>sr*.45||f<=0)continue;const w=T*f/sr,r=exp(-6.91/(d*sr)),c=2*r*cos(w),q=r*r,n=min(D.length,s0+floor(d*sr*1.150));let y2=0,y1=a*v*r*sin(w);for(let i=s0+1;i<n;i++){D[i]+=y1;const y=c*y1-q*y2;y2=y1;y1=y}}};
/* a puff of noise between two pitches */
const puff=(D,sr,at,d,v,lo,hi)=>{const s0=floor(at*sr),n=min(D.length,s0+floor(d*sr*1.200)),r=exp(-6.91/(d*sr)),al=1-exp(-T*hi/sr),ah=1-exp(-T*lo/sr);let l=0,l2=0,h=0,e=v;for(let i=max(0,s0);i<n;i++){l+=((random()*2-1)-l)*al;l2+=(l-l2)*al;h+=(l2-h)*ah;D[i]+=(l2-h)*e*min(1,(i-s0)/(sr*.0004));e*=r}};
/* a filter that can move: returns x=>bandpassed x */
const band_=(sr)=>{let a=0,b=0;return(x,f,q)=>{const g=Math.tan(PI*min(f,sr*.4)/sr),k=1/q,d=1/(1+g*(g+k)),v=(x-a*(g+k)-b)*d,bp=g*v+a,lp=g*bp+b;a=g*v+bp;b=g*bp+lp;return bp*k}};
/* moving air: loudness and pitch are drawn as curves over 0..1 */
const gust=(D,sr,at,d,amp,fr,q)=>{const s0=floor(at*sr),n=floor(d*sr),B=band_(sr);for(let i=0;i<n&&s0+i<D.length;i++){const k=i/n;D[s0+i]+=B(random()*2-1,fr(k),q)*amp(k)}};
/* a plucked string: a burst of noise runs round a loop exactly one wave long and loses its edge each time (tuned to a fraction of a sample) */
const string=(D,sr,f,{ring=2.500,soft=.4,edge=.75,spot=.14,twang=0,drive=0}={})=>{
 const P=sr/f,N=floor(P-soft-.2),d=P-N-soft,a=(1-d)/(1+d),rho=exp(-6.91*P/(ring*sr)),L=new Float32Array(N),X=new Float32Array(N),cut=max(1,floor(N*spot));let l=0,m=0;
 for(let i=0;i<N;i++){l+=((random()*2-1)-l)*edge;X[i]=l;m+=l/N}for(let i=0;i<N;i++)L[i]=(X[i]-m)-(X[(i-cut+N)%N]-m)*.95;
 let p=0,ax=0,ay=0,j=0;const B=band_(sr);for(let i=0;i<D.length;i++){const x=L[j],lo=(1-soft)*x+soft*p;p=x;const y=a*lo+ax-a*ay;ax=lo;ay=y;L[j]=rho*y;j=j+1==N?0:j+1;let o=x;if(twang)o=x*.6+B(x,2300,1.300)*twang;D[i]+=drive?Math.tanh(o*drive):o}};
const Hz=n=>440*2**((n-69)/12);

const PLUCK={
 twang:{ring:3.200,soft:.3,edge:.8,spot:.09,twang:1.500,drive:1.300},   /* the electric guitar with the shaky arm */
 steel:{ring:.9,soft:.42,edge:.62,spot:.2},                              /* strummed on the off beat */
 tic:{ring:.5,soft:.5,edge:.55,spot:.12,twang:.6},                       /* clicks along on top of the bass */
 banjo:{ring:.62,soft:.22,edge:.95,spot:.06,twang:.8},
 gut:{ring:1.700,soft:.5,edge:.42,spot:.25}};
const plucked=(C,kind,n)=>buf(C,kind+n,kind=="twang"?2.200:kind=="gut"?1.300:.8,(D,sr)=>string(D,sr,Hz(n),PLUCK[kind]),{even:1,a:.0015});
const strummed=(C,ns,up)=>buf(C,"st"+up+ns,.55,(D,sr)=>{(up?[...ns].reverse():ns).forEach((n,i)=>{const s=floor(i*.011*sr),t_=new Float32Array(D.length-s);string(t_,sr,Hz(n),PLUCK.steel);const v=1-i*.1;for(let j=0;j<t_.length;j++)D[s+j]+=t_[j]*v})},{even:1,z:.12});
const tacked=(C,n)=>buf(C,"pno"+n,1.250,(D,sr)=>{const f=Hz(n),L=[];for(let k=1;k<13;k++){const q=f*k*Math.sqrt(1+.0007*k*k),a=sin(PI*k*.13)/k**.7,d=1.900/(1+k*.45)*(262/f)**.35;L.push([q*1.0045,a,d],[q*.9955,a*.85,d*.9])}modes(D,sr,0,L);puff(D,sr,0,.03,.9,1800,6500)},{even:1,a:.0008});

/* --- the dice: five of them really rattle round a leather cup, and every knock is written down and played --- */
const DIE=[[2750,3300],[3050,4100],[3500,4700],[3900,3000],[2450,3700]];
const knock=(D,sr,at,i,v)=>{const[a,b]=DIE[i%5];modes(D,sr,at,[[a,.9,.02],[b,.7,.015],[a*2.310,.3,.008]],v);puff(D,sr,at,.006,v*1.300,900,5500)};
const leather=(D,sr,at,v)=>{puff(D,sr,at,.035,v*2.200,140,900);modes(D,sr,at,[[205,.6,.07],[318,.5,.055],[540,.28,.035]],v)};
const rattle=(D,sr,secs)=>{
 const R=.74,z=.29,q=[],dt=1/2400,last={};for(let i=0;i<5;i++)q.push({x:cos(i*1.257)*.4,y:sin(i*1.257)*.4-.2,vx:0,vy:0});
 const w1=T*(5.100+random()*.7),w2=w1*(1.930+random()*.12),ph=random()*2;
 const ev=(k,t_,i,v)=>{const g=k+i;if(v<2.500||t_-(last[g]||-1)<.007)return;last[g]=t_;const a=min(1,(v/46)**1.150);k=="w"?leather(D,sr,t_,a*.55):knock(D,sr,t_,i,a*.42);if(k=="w")knock(D,sr,t_,i,a*.16)};
 for(let s=0;s<secs-.06;s+=dt){const e=min(1,s*9)*min(1,(secs-.1-s)*7),E=max(0,e),ax=1.500*w1*w1*sin(w1*s+ph)*E,ay=.55*w2*w2*sin(w2*s)*E-245;
  for(let i=0;i<5;i++){const p=q[i];p.vx+=ax*dt;p.vy+=ay*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const d=Math.hypot(p.x,p.y);if(d>R){const nx=p.x/d,ny=p.y/d,v=p.vx*nx+p.vy*ny;p.x=nx*R;p.y=ny*R;if(v>0){p.vx-=nx*v*1.420;p.vy-=ny*v*1.420;ev("w",s,i,v)}}}
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const a=q[i],b=q[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-6;if(d<z*2){const nx=dx/d,ny=dy/d,o=(z*2-d)/2,v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;if(v>0){const m=v*.86;a.vx-=nx*m;a.vy-=ny*m;b.vx+=nx*m;b.vy+=ny*m;ev("d",s,i,v*.8)}}}}
};
/* a die let go above a wooden table: each hop is shorter than the last */
const hops=(D,sr,at,gap,v,i=0,n=9)=>{for(let k=0;k<n;k++){knock(D,sr,at,i,v);modes(D,sr,at,[[410+i*30,.5,.05],[690,.35,.035]],v);at+=gap;gap*=.72+random()*.05;v*=.76;if(gap<.012)break}return at};
const table=(D,sr,at,v=1)=>{modes(D,sr,at,[[88,1,.24],[143,.95,.2],[231,.85,.15],[372,.7,.1],[545,.42,.07],[820,.25,.045]],v);puff(D,sr,at,.05,v*1.500,150,2600)};
const BELL=[[.5,.35,5],[1,.8,3.600],[1.189,.62,2.800],[1.5,.3,1.900],[2,.85,2.200],[2.520,.28,1.200],[2.990,.34,1.100],[4.070,.3,.8],[5.230,.16,.5],[6.700,.1,.3]];
const PAINT={
 shake:[1.050,(D,sr)=>rattle(D,sr,1.050)],
 slam:[.95,(D,sr)=>{table(D,sr,.004);puff(D,sr,.002,.03,2.400,300,4200);gust(D,sr,.005,.09,k=>(1-k)**2*.9,k=>620-420*k,1.600);let a=.045;for(let i=0;i<8;i++){knock(D,sr,a,i,.24*(1-i*.1));leather(D,sr,a,.1*(1-i*.1));a+=.05*(.8**i)+random()*.012}modes(D,sr,.02,[[2350,.05,.4],[3170,.04,.35],[4480,.025,.25]])}],
 boot:[.3,(D,sr)=>{modes(D,sr,0,[[98,1,.13],[162,.8,.1],[285,.5,.07],[440,.25,.045]]);puff(D,sr,0,.03,1.400,200,1900);modes(D,sr,.055,[[190,.35,.06],[340,.3,.05]]);puff(D,sr,.055,.025,.6,300,2200)}],
 spur:[.4,(D,sr)=>{for(const[a,v]of[[0,1],[.045,.6],[.082,.75],[.15,.3]])modes(D,sr,a,[[3920,.6,.16],[5270,.8,.2],[6630,.5,.14],[7910,.3,.1]],v)}],
 /* two swings of an old sign on two hooks */
 creak:[1.900,(D,sr)=>{for(const[at,d,lo,hi]of[[0,.72,52,150],[.98,.8,46,118]]){let s=0;while(s<d){const k=s/d,f=lo+(hi-lo)*sin(PI*k)**1.500,v=sin(PI*min(1,k*1.050))**.6*(.75+random()*.5);modes(D,sr,at+s,[[470+k*90,.7,.05],[905+k*160,1,.04],[1490+k*210,.7,.03],[2380,.35,.018]],v);s+=1/f*(.94+random()*.12)}modes(D,sr,at+d,[[720,.5,.16],[1330,.3,.1]],.7)}}],
 crow:[1.250,(D,sr)=>{for(const[at,d,f0,v]of[[0,.36,560,1],[.56,.46,520,.9]]){let ph=0,ra=0;const a=band_(sr),b=band_(sr),c=band_(sr),n=floor(d*sr),s0=floor(at*sr);for(let i=0;i<n;i++){const k=i/n,f=f0*(1+.16*sin(PI*min(1,k*1.600))-.34*k*k)*(1+.02*sin(i/sr*T*31));ph=(ph+f/sr)%1;ra=(ra+77/sr)%1;const x=((ph*2-1)+(random()*2-1)*.35)*(1-.62*ra),e=min(1,k*16)*(1-k)**.55;D[s0+i]+=Math.tanh((a(x,1180-160*k,4)*1.700+b(x,1950,5)*1.200+c(x,3150,6)*.6)*2.200)*e*v}}}],
 bell:[4.200,(D,sr)=>{modes(D,sr,0,BELL.map(([r,a,d])=>[220*r,a,d]));modes(D,sr,0,[[220*1.006,.35,3.400],[440*1.004,.4,2]]);puff(D,sr,0,.02,.7,600,5000)}],
 coin:[1.150,(D,sr)=>{modes(D,sr,0,[[3520,1,.5],[5310,.8,.42],[7480,.5,.3],[9700,.25,.2]]);puff(D,sr,0,.005,.5,2000,9000);for(let i=1;i<16;i++)modes(D,sr,i*.033,[[4180+i*14,.2,.045],[6900,.1,.03]],.55-i*.02);let a=.62,g=.13;for(let i=0;i<7;i++){modes(D,sr,a,[[3520,.6,.16],[5310,.45,.12],[7480,.25,.08]],.75*.68**i);modes(D,sr,a,[[430,.3,.05]],.6*.68**i);a+=g;g*=.62}}],
 whip:[.62,(D,sr)=>{gust(D,sr,0,.15,k=>k**2.200*.5,k=>380+k*k*3600,2.200);const c=.15;puff(D,sr,c,.014,3.400,900,11000);puff(D,sr,c,.12,1,500,6000);modes(D,sr,c,[[240,.8,.05],[1450,.6,.02]]);puff(D,sr,c+.135,.07,.4,400,3600);puff(D,sr,c+.28,.06,.16,400,2600)}],
 wood:[.2,(D,sr)=>{modes(D,sr,0,[[880,1,.06],[1480,.6,.04],[2310,.35,.025]]);puff(D,sr,0,.008,.7,700,4500)}],
 snap:[.12,(D,sr)=>{modes(D,sr,0,[[1720,1,.03],[2650,.8,.022],[3900,.4,.012]]);puff(D,sr,0,.01,1.100,1200,7000)}],
 tom:[.6,(D,sr)=>{modes(D,sr,0,[[110,1,.4],[175,.55,.24],[251,.35,.16],[330,.18,.1]]);puff(D,sr,0,.03,1,180,1500)}],
 shine:[2,(D,sr)=>{modes(D,sr,0,[[1760,1,1.500],[2640,.55,1.200],[3520,.6,1.050],[5280,.38,.7],[7040,.22,.45],[1763.500,.5,1.500]]);puff(D,sr,0,.006,.8,1800,9000)}],
 tick:[.09,(D,sr)=>{modes(D,sr,0,[[2480,.9,.016],[4120,1,.022],[6150,.5,.014]]);puff(D,sr,0,.004,.9,1500,9000);modes(D,sr,.021,[[3300,.4,.014],[5200,.3,.01]])}],
 tock:[.09,(D,sr)=>{modes(D,sr,0,[[1960,1,.02],[3380,.8,.02],[5100,.35,.012]]);puff(D,sr,0,.004,.8,1100,7000);modes(D,sr,.021,[[2700,.35,.014]])}],
 twitch:[.32,(D,sr)=>{for(const[a,v]of[[0,1],[.055,.7],[.125,.9]]){modes(D,sr,a,[[1180,.6,.03],[2900,.8,.018],[4700,.4,.01]],v);puff(D,sr,a,.007,v*.8,1500,8000)}let ph=0;const s0=floor(.004*sr),n=floor(.2*sr);for(let i=0;i<n;i++){const k=i/n;ph+=(1320+900*k*k+70*sin(k*70))/sr;D[s0+i]+=(sin(ph*T)+.4*sin(ph*T*2))*.3*sin(PI*k)**.7}}],
 clang:[1.300,(D,sr)=>{modes(D,sr,0,[[612,1,.5],[1033,.8,.62],[1597,.7,.45],[2410,.5,.35],[3330,.3,.2]]);puff(D,sr,0,.01,.8,800,6000);hops(D,sr,.09,.1,.25,3,6)}],
 whoosh:[.5,(D,sr)=>gust(D,sr,0,.48,k=>sin(PI*k)**2*(.55+.45*sin(k*46)),k=>420+900*sin(PI*k),2)],
 cloth:[.3,(D,sr)=>{puff(D,sr,0,.07,1,180,1400);puff(D,sr,.03,.12,.5,900,5200)}],
 fall:[1.150,(D,sr)=>{hops(D,sr,.01,.2,1,1,10);gust(D,sr,.72,.4,k=>(1-k)*.16,k=>1500-600*k,3)}],
 peek:[.42,(D,sr)=>{gust(D,sr,0,.2,k=>sin(PI*k)*.55,k=>700+500*k,3);knock(D,sr,.12,2,.3);knock(D,sr,.2,4,.22);leather(D,sr,.27,.5)}],
 strike:[1.500,(D,sr)=>{modes(D,sr,0,BELL.map(([r,a,d])=>[659.300*r,a,d*.38]));puff(D,sr,0,.012,.7,900,7000)}],
 neigh:[1.500,(D,sr)=>{let ph=0;const a=band_(sr),b=band_(sr),n=floor(1.050*sr);for(let i=0;i<n;i++){const k=i/n,s=i/sr,f=(1020-560*k**.8)*(1+.13*(.3+k)*sin(s*T*11.500))*min(1,.75+k*5);ph=(ph+f/sr)%1;const x=(ph*2-1)+(random()*2-1)*.3;D[i]+=Math.tanh((a(x,1500-500*k,2.500)*1.600+b(x,2700,4))*1.600)*min(1,k*14)*(1-k)**.6*(.75+.25*sin(s*T*11.500))}gust(D,sr,1.080,.36,k=>(1-k)*.8*(.5+.5*sin(k*70)),k=>900-300*k,1.200)}],
 rumble:[2,(D,sr)=>{for(let i=0;i<16;i++){const a=i*.115+random()*.03,v=sin(PI*(i+1)/17);puff(D,sr,a,.13,v,250,2200);puff(D,sr,a+.02,.05,v*.7,1800,7000)}}],
 beat:[.92,(D,sr)=>{for(const[a,v]of[[.01,1],[.27,.62]]){modes(D,sr,a,[[62,1,.2],[118,.85,.13],[184,.5,.085],[262,.25,.05]],v);puff(D,sr,a,.03,v*.6,90,420)}}],
 air:[4,(D,sr)=>{const n=D.length,x=floor(.5*sr),E=new Float32Array(n+x);const a=band_(sr),b=band_(sr);for(let i=0;i<n+x;i++){const s=i/sr,w=random()*2-1;E[i]=a(w,430+190*sin(s*1.900)+70*sin(s*4.300),2.400)*(.8+.3*sin(s*2.600+1))+b(w,980+330*sin(s*1.400+2),13)*(.42+.4*sin(s*2.100))*1.500}for(let i=0;i<n;i++)D[i]=i<x?E[i]*(i/x)**.5+E[n+i]*(1-i/x)**.5:E[i]}],
 chuck:[.16,(D,sr)=>{string(D,sr,Hz(45),{ring:.12,soft:.5,edge:.7,spot:.1});string(D,sr,Hz(52),{ring:.1,soft:.5,edge:.7,spot:.1});puff(D,sr,0,.03,.8,600,4000)}],
 oops:[1.300,(D,sr)=>{for(const[n,a]of[[59,0],[60,.004],[65,.012],[66,.02],[73,.03]]){const L=[],f=Hz(n);for(let k=1;k<9;k++)L.push([f*k*1.005,1/k,.9/(1+k*.4)],[f*k*.995,.9/k,.9/(1+k*.4)]);modes(D,sr,a,L)}modes(D,sr,.5,[[130,1,.1],[220,.6,.08]],1.500);gust(D,sr,.62,.42,k=>sin(PI*k)*1.300,k=>300+240*k,5)}]
};
const LOOP={air:1,beat:1};
const got=(C,k)=>buf(C,k,PAINT[k][0],PAINT[k][1],{a:.0006,loop:LOOP[k]});
/* a kettledrum on any note. felt: soft and round. Bare wood sticks when the die counts */
const kettle=(C,n,bright)=>buf(C,(bright?"kB":"kD")+n,bright?1.900:1.300,(D,sr)=>{const f=Hz(n),b=bright?1:0;
 modes(D,sr,0,[[f,1,1.500+b*.5],[f*1.504,.95,1.150+b*.4],[f*1.990,.7,.85+b*.4],[f*2.440,.45+b*.2,.6+b*.3],[f*2.890,.3+b*.25,.5+b*.3],[f*3.960,b*.32,.7],[f*5.040,b*.2,.5]]);puff(D,sr,0,.03,1.200,120,bright?3800:1000)},{a:.0008,z:.08});

/* ===== living instruments. each one plays into a given place at an exact time ===== */
const waves=new WeakMap();
const wave=(C,k,a)=>{let W=waves.get(C);if(!W)waves.set(C,W={});return W[k]||(W[k]=C.createPeriodicWave(new Float32Array(a.length+1),Float32Array.from([0,...a])))};
const BRASS=[1,.95,.82,.72,.6,.44,.32,.22,.15,.1,.07,.05,.03],REED=[1,.35,.72,.3,.5,.22,.34,.14,.2,.1,.12,.06];
/* everything one tune needs: a mixing desk with named parts, an echo, and a list of what is sounding so it can be stopped */
const rigs=new Set();let ducked={v:1,till:0};
const rig=(C,dest)=>{
 const m=C.createGain(),K=kit(C,m),live=new Set(),parts={},ec=C.createDelay(1),fb=C.createGain(),ev=C.createGain();m.connect(dest);
 ec.delayTime.value=BEAT*.75;fb.gain.value=.3;ev.gain.value=.5;ec.connect(fb).connect(ec);ec.connect(ev).connect(K.bus);
 const R={C,m,K,parts,live,
  keep(s){live.add(s);s.onended=()=>live.delete(s);return s},
  /* part(name, level, left/right, room, echo) */
  part(name,v,pan=0,wet=1,echo=0){const g=C.createGain(),w=C.createGain();g.gain.value=v;let p=g;if(C.createStereoPanner){p=C.createStereoPanner();p.pan.value=pan;g.connect(p)}p.connect(K.bus);w.gain.value=wet;p.connect(w).connect(K.wet);if(echo){const e=C.createGain();e.gain.value=echo;p.connect(e).connect(ec)}return parts[name]=g},
  /* plays a painting. cut: seconds until it is damped */
  hit(b,t0,v,to,{rate=1,cut=0,bend=0}={}){const s=R.keep(C.createBufferSource()),g=C.createGain();s.buffer=b;s.playbackRate.setValueAtTime(rate*(bend?2**(bend/12):1),t0);if(bend)s.playbackRate.exponentialRampToValueAtTime(rate,t0+.09);g.gain.setValueAtTime(v,t0);s.connect(g).connect(to);s.start(t0);if(cut){g.gain.setTargetAtTime(0,t0+cut,.035);s.stop(t0+cut+.3)}return s},
  osc(ty,f,t0,d,to){const o=R.keep(C.createOscillator());typeof ty=="string"?o.type=ty:o.setPeriodicWave(ty);o.frequency.setValueAtTime(f,t0);o.connect(to);o.start(t0);o.stop(t0+d);return o},
  stop(){rigs.delete(R);for(const s of live)try{s.stop()}catch{}live.clear();ec.disconnect();fb.disconnect();ev.disconnect();if(!home_()){quiet();kept.clear()}}};
 if(C===A&&ducked.till>C.currentTime){m.gain.setValueAtTime(ducked.v,C.currentTime);m.gain.setTargetAtTime(1,ducked.till,.12)}
 rigs.add(R);return R;
}
const home_=()=>!!car&&car.id=="saloon";

/* somebody whistling. ev: [beat,note,beats]. Notes that touch are one breath and slide into each other; long ones start to shake */
const whistle=(R,ev,t0,B,to,{v=.1,up=12,glide=1,bent=0,fall=.5}={})=>{
 const C=R.C,G=[];for(const e of ev){const l=G[G.length-1],p=l&&l[l.length-1];p&&e[0]-p[0]-p[2]<.02?l.push(e):G.push([e])}
 for(const g of G){
  const s=t0+g[0][0]*B+random()*.012,L=g[g.length-1],e=t0+(L[0]+L[2])*B-.03,D=e-s+.25,a=C.createGain(),b=C.createGain(),bp=C.createBiquadFilter(),o2=C.createGain(),lf=C.createGain();
  a.connect(to);const o=R.osc("sine",Hz(g[0][1]+up),s,D,a),h=R.osc("sine",Hz(g[0][1]+up)*2,s,D,o2);o2.gain.value=.05;o2.connect(a);
  const nz=R.keep(C.createBufferSource());nz.buffer=K_(R);nz.loop=true;bp.type="bandpass";bp.Q.value=9;b.gain.value=.55;nz.connect(bp).connect(b).connect(a);nz.start(s,random()*.5);nz.stop(s+D);
  const w=R.osc("sine",5.300+random()*.5,s,D,lf);lf.gain.setValueAtTime(0,s);lf.connect(o.detune);lf.connect(h.detune);
  const P=[[o.frequency,1],[h.frequency,2],[bp.frequency,1]],A_=a.gain;A_.setValueAtTime(.0001,s);
  g.forEach(([bt,n,d],i)=>{const at=max(s,t0+bt*B),f=Hz(n+up),end=at+d*B,pr=i?Hz(g[i-1][1]+up):f*2**(-(1.800+bent)/12),gl=min((.05+.008*abs(i?n-g[i-1][1]:3))*glide,d*B*.42),acc=(d>=1?1:.8)*(.94+random()*.1);
   for(const[p,k]of P){p.setValueAtTime(pr*k,at);p.exponentialRampToValueAtTime(f*k,at+gl);if(bent&&d>1){p.setValueAtTime(f*k,end-.3);p.exponentialRampToValueAtTime(f*k*.97,end-.02)}}
   if(i==0){A_.linearRampToValueAtTime(v*acc,at+.06)}else{A_.linearRampToValueAtTime(v*(n==g[i-1][1]?.12:.5),at);A_.linearRampToValueAtTime(v*acc,at+min(.05,d*B*.4))}
   const hold=end-min(.05,d*B*.25);if(d*B>.4)A_.linearRampToValueAtTime(v*acc*1.050,at+d*B*.5);A_.linearRampToValueAtTime(v*acc*.92,hold);
   if(d*B>.6){lf.gain.setValueAtTime(0,at+.28);lf.gain.linearRampToValueAtTime(22,at+min(.95,d*B*.7));lf.gain.setValueAtTime(22,hold);lf.gain.linearRampToValueAtTime(0,end-.005)}
  });
  A_.linearRampToValueAtTime(.0001,e+.09);if(L[2]>=2&&random()<fall)for(const[p,k]of P){p.setValueAtTime(Hz(L[1]+up)*k,e-.02);p.exponentialRampToValueAtTime(Hz(L[1]+up-2.500)*k,e+.12)}
 }
}
const K_=R=>R.K.nz;
/* a trumpet a long way off: brighter as it gets louder, scoops up to the note, shakes late */
const trumpet=(R,n,t0,d,to,{v=.1,mute=0,scoop=-55}={})=>{
 const C=R.C,f=Hz(n),g=C.createGain(),b=C.createBiquadFilter(),lf=C.createGain(),e=t0+max(d,.16);b.type="lowpass";b.Q.value=.8;b.frequency.setValueAtTime(f*1.500,t0);b.frequency.linearRampToValueAtTime(min(5200,f*(mute?4:6.500)),t0+.07);b.frequency.setTargetAtTime(min(3800,f*4),t0+.09,.12);
 g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v*.95,t0+.045);g.gain.linearRampToValueAtTime(v*.8,t0+.045+min(.12,d*.3));if(d>.8)g.gain.linearRampToValueAtTime(v*1.080,t0+d*.62);g.gain.linearRampToValueAtTime(v*.75,e-.035);g.gain.linearRampToValueAtTime(.0001,e+.05);
 const o=R.osc(wave(C,"b",BRASS),f,t0,e-t0+.08,b),l=R.osc("sine",5.500,t0,e-t0+.08,lf);o.detune.setValueAtTime(scoop,t0);o.detune.linearRampToValueAtTime(0,t0+.055);lf.gain.setValueAtTime(0,t0);if(d>.7){lf.gain.setValueAtTime(0,t0+.32);lf.gain.linearRampToValueAtTime(15,t0+min(.9,d*.7))}lf.connect(o.detune);b.connect(g).connect(to);
}
/* a mouth organ with a hand opening and closing over it. Notes bend up from below */
const reed=(R,n,t0,d,to,{v=.1,bend=-90,slow=.09}={})=>{
 const C=R.C,f=Hz(n),g=C.createGain(),b=C.createBiquadFilter(),h=C.createGain(),lf=C.createGain(),e=t0+max(d,.14);b.type="bandpass";b.Q.value=.7;b.frequency.setValueAtTime(900,t0);b.frequency.linearRampToValueAtTime(1900,t0+min(.25,d*.5));b.frequency.linearRampToValueAtTime(1150,e);
 g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+.05);g.gain.linearRampToValueAtTime(v*.85,e-.04);g.gain.linearRampToValueAtTime(.0001,e+.06);h.gain.value=.8;lf.gain.setValueAtTime(0,t0);lf.gain.linearRampToValueAtTime(d>.6?.2:.05,t0+min(.6,d*.6));R.osc("sine",5.900,t0,e-t0+.1,lf);lf.connect(h.gain);
 for(const c of[-6,6]){const o=R.osc(wave(C,"r",REED),f,t0,e-t0+.1,b);o.detune.setValueAtTime(bend+c,t0);o.detune.linearRampToValueAtTime(c,t0+min(slow,d*.4))}b.connect(h).connect(g).connect(to);
}
/* a jaw harp never changes note, only its mouth */
const boing=(R,t0,to,{v=.1,n=33,d=.55,from=520,top=1700,back=620}={})=>{
 const C=R.C,g=C.createGain(),f=Hz(n);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+.006);g.gain.exponentialRampToValueAtTime(.0004,t0+d);g.connect(to);const s=C.createGain();
 for(const[q,k,a]of[[9,1,1.500],[5,1.900,.7]]){const b=C.createBiquadFilter(),w=C.createGain();b.type="bandpass";b.Q.value=q;b.frequency.setValueAtTime(from*k,t0);b.frequency.exponentialRampToValueAtTime(top*k,t0+d*.3);b.frequency.exponentialRampToValueAtTime(back*k,t0+d);w.gain.value=a;s.connect(b).connect(w).connect(g)}
 const o=R.osc("sawtooth",f,t0,d+.02,s);o.detune.setValueAtTime(30,t0);o.detune.linearRampToValueAtTime(0,t0+.06);R.hit(got(C,"snap"),t0,v*.35,to);
}
/* four men who have been told to sound like more. kind: "u" hums, "o" shouts */
const men=(R,ns,t0,d,to,{v=.05,F=[430,820,2500],a=.25}={})=>{
 const C=R.C,g=C.createGain(),s=C.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.setValueAtTime(v,t0+max(a,d*.7));g.gain.linearRampToValueAtTime(.0001,t0+d);g.connect(to);
 F.forEach((f,i)=>{const b=C.createBiquadFilter(),q=C.createGain();b.type="bandpass";b.frequency.value=f;b.Q.value=[4,6,8][i];q.gain.value=[2,1.200,.25][i];s.connect(b).connect(q).connect(g)});
 for(const n of ns)for(const c of[-9,8]){const o=R.osc("sawtooth",Hz(n),t0,d+.02,s);o.detune.value=c+random()*4}
}
/* the big guitar. long notes get the shaky arm */
const twang=(R,n,t0,d,to,{v=.3,bend=0,dip=0}={})=>{
 const s=R.hit(plucked(R.C,"twang",n),t0,v,to,{cut:min(d,2),bend}),r=s.playbackRate;if(dip&&d>.8){const a=t0+d*.45;r.setValueAtTime(1,a);r.linearRampToValueAtTime(.952,a+.16);r.linearRampToValueAtTime(1,a+.34);r.linearRampToValueAtTime(.968,a+.5);r.linearRampToValueAtTime(1,a+.66)}return s;
}

/* ===== the song ===== */
const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},mid=s=>{const a=s[1]=="#"?1:0;return STEP[s[0]]+a+12*(+s[1+a]+1)};
/* "A4/.5" is a note and how many beats it lasts, r is a rest, | is only there for the eye */
const tune=s=>{let b=0;const r=[];for(const x of s.split(/[\s|]+/)){if(!x)continue;const[n,d]=x.split("/");if(n!="r")r.push([b,mid(n),+d]);b+=+d}r.beats=b;return r};
/* The idea in every tune: five quick notes tumble like five dice (up two, back one), and then one lands and stays */
const SONG={
 A:tune(`r/1.5 A4/.5 C5/.5 B4/.5 D5/.5 C5/.5 | E5/3 D5/1 | C5/1.5 B4/.5 G4/2 | A4/4 |
  r/1.5 C5/.5 E5/.5 D5/.5 F5/.5 E5/.5 | G5/3 E5/1 | F5/1.5 E5/.5 D5/2 | B4/2 G#4/2 |
  r/1.5 A4/.5 C5/.5 B4/.5 D5/.5 C5/.5 | A5/3 G5/1 | F5/1.5 E5/.5 C5/2 | D5/3.5 r/.5 |
  r/1.5 D5/.5 F5/.5 E5/.5 D5/.5 C5/.5 | B4/3 C5/.5 B4/.5 | G#4/2 B4/2 | A4/4`),
 B:tune(`C5/3 A4/.5 C5/.5 | F5/3 E5/1 | E5/3 C5/.5 D5/.5 | G4/4 | B4/3 G4/.5 B4/.5 | D5/3 C5/.5 B4/.5 | C5/2 B4/1 C5/1 | A4/3.5 r/.5 |
  C5/3 A4/.5 C5/.5 | A5/3 G5/1 | G5/3 F5/.5 E5/.5 | E5/4 | F5/2 E5/1 D5/1 | E5/1.5 D5/.5 B4/2 | C5/1 B4/1 A4/2 | A4/3 r/1`),
 hook:tune("E3/1 A3/.5 C4/.5 B3/.5 D4/.5 C4/1 | A3/4 | E3/1 A3/.5 C4/.5 B3/.5 G#3/.5 B3/1 | A3/4"),
 duel:tune(`A3/.5 r/.5 A3/.5 C4/.5 B3/.5 A3/.5 E3/1 | r/4 | A3/.5 r/.5 A3/.5 C4/.5 D4/.5 D#4/.5 E4/1 | r/4 |
  F4/.5 E4/.5 D4/.5 C4/.5 B3/.5 A3/.5 G#3/1 | r/4 | E3/.5 F3/.5 G#3/.5 B3/.5 D4/.5 F4/.5 E4/1 | r/4`),
 back:tune("r/13 E5/.5 D5/.5 C5/2 | r/13 G#4/.5 B4/.5 E5/2 | r/13 D5/.5 C5/.5 B4/2 | r/16")};
const CHD={Am:[45,[57,60,64,69]],G:[43,[55,59,62,67]],C:[48,[55,60,64,67]],Dm:[38,[57,62,65,69]],E:[40,[56,59,64,68]],E7:[40,[56,62,64,68]],F:[41,[57,60,65,69]],Bo:[47,[57,59,62,65]],Em:[40,[55,59,64,67]],A:[45,[57,61,64,69]],"C#m":[49,[56,61,64,68]],D:[38,[57,62,66,69]],"F#m":[42,[57,61,66,69]]};
const HA="Am Am G Am C C Dm E Am Am F G Dm E E7 Am".split(" "),HB="F F C C G G Am Am F F C E Dm E Am Am".split(" "),HD="Am Am Am Am Dm E E E".split(" "),HI="Am Am E Am".split(" ");
/* up or down the scale by steps, keeping to A minor */
const SCA=[9,11,12,14,16,17,19],ix=n=>{const o=floor((n-9)/12),p=n-9-o*12+9;let i=SCA.indexOf(p);if(i<0)i=SCA.indexOf(p-1);return o*7+i},un=i=>{const o=floor(i/7);return SCA[i-o*7]+o*12},step=(n,k)=>un(ix(n)+k);
/* The Stranger plays your tune in a mirror: every step up is a step down. The chords turn over with it, so it still fits */
const FLIP={Am:"Am",G:"Bo",C:"F",Dm:"Em",E:"Dm",E7:"Dm",F:"C"},flip=n=>un(2*ix(72)-ix(n));
/* Ma plays it sweet: the same tune in a major key */
const SWEET={Am:"A",G:"E7",C:"C#m",Dm:"D",E:"E",E7:"E7",F:"F#m"},sweet=n=>n+([0,5,7].includes(n%12)?1:0);

/* the same song in different boots. a,b,c: who plays the first tune, the second, and the first again */
const LOOK={
 main:{beat:BEAT,a:"whistle",b:"trumpet",c:"guitar",feel:"walk"},
 tess:{beat:.372,a:"grin",b:"whistle",c:"banjo",feel:"gallop"},
 doc:{beat:.61,a:"reed",b:"guitar",c:"reed",feel:"crawl"},
 ma:{beat:.47,a:"box",b:"reed",c:"box",feel:"skip",note:sweet,chord:SWEET},
 undertaker:{beat:.56,a:"men",b:"bells",c:"trumpet",feel:"toll"},
 reflection:{beat:BEAT,a:"mirror",b:"mirror",c:"trumpet",feel:"walk",note:flip,chord:FLIP}};
const western=look=>(C,dest)=>{
 const L=LOOK[look],R=rig(C,dest),B=L.beat,fx_=L.note||(n=>n),K=R.K,hit=R.hit;
 const P={bass:R.part("bass",1,0,.15),tic:R.part("tic",.3,-.1,.3),strum:R.part("strum",.62,.34,.7),guitar:R.part("guitar",1,-.32,1.300,.35),pick:R.part("pick",.36,-.45,1.200,.2),whistle:R.part("whistle",1,.06,1.700,.42),trumpet:R.part("trumpet",1,-.16,3,.3),reed:R.part("reed",1,.2,1.600,.25),jaw:R.part("jaw",1,.42,.7),box:R.part("box",1,.12,2,.3),men:R.part("men",1,-.05,2.200),drum:R.part("drum",1,.05,.9),whip:R.part("whip",.5,.55,2.200,.3),bell:R.part("bell",.6,-.25,1.600)};
 /* the shaky amplifier: one slow wobble for the whole tune, stopped with it */
 const sh=C.createGain(),w=R.keep(C.createOscillator()),wg=C.createGain();sh.gain.value=.74;w.frequency.value=2/B/.75;wg.gain.value=.26;w.connect(wg).connect(sh.gain);w.start();sh.connect(P.guitar);
 const bass=(n,t0,d,v=.2)=>{while(n>50)n-=12;const g=C.createGain(),f=C.createBiquadFilter(),x=C.createGain();f.type="lowpass";f.frequency.setValueAtTime(1100,t0);f.frequency.exponentialRampToValueAtTime(240,t0+.2);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+.012);g.gain.exponentialRampToValueAtTime(v*.45,t0+d*.7);g.gain.linearRampToValueAtTime(.0001,t0+d);f.connect(g).connect(P.bass);R.osc("triangle",Hz(n),t0,d+.02,f);x.gain.value=.5;x.connect(g);R.osc("sine",Hz(n),t0,d+.02,x);hit(plucked(C,"tic",n+12),t0,.5,P.tic,{cut:min(.22,d)})};
 const beatBox={walk:[[0,"boot",.2],[2,"boot",.17]],gallop:[[0,"boot",.17],[1,"boot",.1],[2,"boot",.17],[3,"boot",.1]],crawl:[[0,"boot",.2],[2.080,"boot",.12]],skip:[[0,"boot",.13],[1.500,"wood",.05],[2,"boot",.12],[3.500,"wood",.05]],toll:[[0,"tom",.24]]}[L.feel];
 /* one player, one phrase of four bars. ev has beats counted from t0 */
 const lead=(who,ev,t0,pass,low)=>{
  if(pass&&who!="men"&&who!="bells")ev=ev.flatMap(([b,n,d])=>d>=2&&d<3.500&&random()<.4?[[b,n,.25],[b+.25,step(n,1),.25],[b+.5,n,d-.5]]:d==1.500&&random()<.35?[[b,n,1],[b+1,step(n,1),.5]]:[[b,n,d]]);
  const E=ev.map(([b,n,d])=>[b,fx_(n),d]),at=b=>t0+b*B;
  if(who=="whistle")whistle(R,E,t0,B,P.whistle,{v:.098,up:low?0:12,fall:pass?.6:.3});
  if(who=="mirror"){whistle(R,E,t0,B,P.whistle,{v:.082,up:12,glide:1.900,fall:0});whistle(R,ev,t0+B*.5,B,P.whistle,{v:.016,up:12,glide:1.500,fall:0})}
  if(who=="trumpet")for(const[b,n,d]of E){trumpet(R,n,at(b)+random()*.01,d*B*.96,P.trumpet,{v:.088});if((Saloon.heat>=3||pass%2)&&d>=1)trumpet(R,L.note?n-12:step(n,-2),at(b)+.012,d*B*.94,P.trumpet,{v:.045})}
  if(who=="guitar")for(const[b,n,d]of E){let m=n;while(m>72)m-=12;twang(R,m,at(b),d*B,sh,{v:.33,bend:d>=2?-1:0,dip:d>=3})}
  if(who=="reed")E.forEach(([b,n,d],i)=>reed(R,look=="doc"?n-12:n,at(b)+(look=="doc"?.07:0),d*B*(d<1?.9:.97),P.reed,{v:.105,bend:look=="doc"?-190:d>=2?-120:-40,slow:look=="doc"?.24:.09}));
  if(who=="banjo")for(const[b,n,d]of E){hit(plucked(C,"banjo",n),at(b),.3,P.pick);if(d>=1)for(let q=.5;q<d;q+=.5)hit(plucked(C,"banjo",q%1?step(n,-3):n),at(b+q),.18*(1-q*.12),P.pick)}
  if(who=="grin"){whistle(R,E.flatMap(([b,n,d])=>d>=2?Array.from({length:d*4},(_,i)=>[b+i/4,i%2&&i<d*4-4?n+(step(n,1)-n):n,.25]):[[b,n,d]]),t0,B,P.whistle,{v:.075,up:12,glide:.6,fall:.2});for(const[b,n,d]of E)if(d>=2)for(let q=0;q<d;q+=.5)boing(R,at(b+q),P.jaw,{v:.085,d:.26,from:q%1?1500:600,top:q%1?700:1900,back:600})}
  if(who=="box")for(const[b,n,d]of E){hit(got(C,"shine"),at(b),.085,P.box,{rate:Hz(n+12)/1760});if(d>=2)hit(got(C,"shine"),at(b+1),.035,P.box,{rate:Hz(n+24)/1760})}
  if(who=="men")for(const[b,n,d]of E)men(R,[n-24,n-12],at(b),d*B*1.050,P.men,{v:.085,a:min(.12,d*B*.3)});
  if(who=="bells")for(const[b,n,d]of E)if(d>=1)hit(got(C,"bell"),at(b),.17,P.bell,{rate:Hz(n-12)/220,cut:d*B+.5});
 };
 const cut=(l,k)=>l.filter(e=>e[0]>=k*4&&e[0]<k*4+16).map(([b,n,d])=>[b-k*4,n,d]);
 function bar(i,t0){
  const heat=+Saloon.heat||0,pass=floor(i/64),j=i%64,at=b=>t0+b*B;
  /* 4 hook, 16 tune, 16 second tune, 8 duel, 16 tune again, 4 hook */
  const[sec,k,H]=j<4?["in",j,HI]:j<20?["A",j-4,HA]:j<36?["B",j-20,HB]:j<44?["D",j-36,HD]:j<60?["C",j-44,HA]:["in",j-60,HI];
  let nm=H[k];if(L.chord)nm=L.chord[nm];if(look=="ma"&&k==15)nm="Am";const[root,vo]=CHD[nm],next=CHD[(L.chord||{})[H[(k+1)%H.length]]||H[(k+1)%H.length]][0],stopped=sec=="D"&&k==7;
  /* who has the tune */
  if(sec=="A"&&k%4==0)lead(L.a,cut(SONG.A,k),t0,pass);
  if(sec=="B"&&k%4==0)lead(look=="main"&&pass%2?"reed":L.b,cut(SONG.B,k),t0,pass);
  if(sec=="C"&&k%4==0){lead(L.c,cut(SONG.A,k),t0,pass);if(look=="main")lead("whistle",cut(SONG.back,k),t0,0)}
  if(sec=="in"&&k%4==0)for(const[b,n,d]of SONG.hook)twang(R,fx_(n),at(b),d*B,sh,{v:.34,bend:d==4?-1:0,dip:d==4});
  if(sec=="D"&&k==0)for(const[b,n,d]of SONG.duel)twang(R,fx_(n),at(b),d*B,sh,{v:.36,bend:n==76?-1:0});
  if(sec=="D"&&k%2==1&&!stopped){const a=[[0,.5],[.5,.5],[1,1],[2.500,.5],[3,1]];for(const[b,d]of a)boing(R,at(b),P.jaw,{v:.12,d:d*B*1.100,from:b%1?1400:500,top:b%1?600:1700+k*120,back:b%1?500:700});if(k==5)hit(got(C,"whip"),at(3)-.15,.8,P.whip)}
  /* the walk: boots, spurs, bass, strum */
  if(stopped){hit(got(C,"boot"),at(0),.2,P.drum);hit(got(C,"spur"),at(.35),.03,P.drum);hit(got(C,"boot"),at(2),.13,P.drum);hit(got(C,"spur"),at(2.350),.025,P.drum);return}
  for(const[b,q,v]of beatBox){hit(got(C,q),at(b),v*(.9+random()*.2),P.drum);if(q=="boot"&&L.feel!="skip"&&b%2<.5)hit(got(C,"spur"),at(b)+.14,.02+random()*.012,P.drum,{rate:.94+random()*.12})}
  if(L.feel=="toll"){if(k%4==0)hit(got(C,"bell"),at(0),.2,P.bell);if(k%2==0){bass(root,at(0),B*3.600,.21);strumOut(vo,0,1.6)}else hit(got(C,"tom"),at(3),.1,P.drum);if(sec!="in")men(R,[root>43?root:root+12,vo[1]-12],at(0),B*4.200,P.men,{v:.03,F:[330,640,2300],a:.5});return}
  if(L.feel=="crawl"){bass(root,at(0)+.03,B*1.800,.22);bass(root+7,at(2)+.05,B*1.200,.16);strumOut(vo,1.080,.5);if(k%2)strumOut(vo,3.120,.4);if(k%4==3)boing(R,at(2),P.jaw,{v:.1,d:1.100,from:300,top:1300,back:350})}
  else if(L.feel=="skip"){bass(root,at(0),B*.8,.18);bass(root+7,at(2),B*.8,.16);for(const b of[1,3])strumOut(vo,b,.18);if(random()<.5)strumOut(vo,2.500,.12,1);if(k==15)hit(got(C,"tom"),at(2),.2,P.drum)}
  else{const five=root+7>50?root-5:root+7;bass(root,at(0),B*1.500,.21);bass(k%4==3&&next!=root?next+(next>root?-1:1):five,at(2),B*1.400,.18);if(random()<.25)bass(root,at(3.500),B*.45,.1);
   strumOut(vo,1,.3);strumOut(vo,3,.3);if(random()<.45)strumOut(vo,3.500,.16,1);
   if(L.feel=="gallop"||heat>=2)for(let b=0;b<4;b++){hit(got(C,"snap"),at(b+.5),.028,P.drum);hit(got(C,"snap"),at(b+.75),.036,P.drum)}
   if(heat>=2&&sec!="in"&&k%2)for(const[b,v]of[[2.500,.09],[2.750,.09],[3,.15],[3.500,.11],[3.750,.12]])hit(got(C,"tom"),at(b),v,P.drum,{rate:1+b*.03});
   if(heat>=1&&(sec=="A"&&k>7||sec=="C")&&L.a!="grin")for(const b of k%2?[0,1.500,2]:[0,2.500])boing(R,at(b),P.jaw,{v:.06,d:.42,from:b%1?1300:480,top:b%1?640:1500});
   if(heat>=3&&(sec=="B"||sec=="C")){men(R,[vo[0]-12,vo[1]-12],at(0),B*4.150,P.men,{v:.03,a:.3});if(k%4==3)men(R,[45,57],at(3),.26,P.men,{v:.12,F:[600,1000,2600],a:.02})}
   if(heat>=4&&sec=="C"&&k%4<3)for(const[b,o]of[[0,0],[1.500,1],[3,2]])trumpet(R,vo[1+o%3],at(b),.16,P.trumpet,{v:.05,mute:1});}
  if(sec=="B"&&k==0)hit(got(C,"whip"),t0-.15<C.currentTime?t0:t0-.15,.6,P.whip);
  if(j==0||sec=="B"&&k==8)hit(got(C,"bell"),at(0),.1,P.bell);
  /* a broken chord under the quiet moments, one string at a time */
  if(sec=="B"||sec=="A"&&k<8&&L.feel=="walk"){const o=[0,1,2,3,2,1];for(let q=0;q<6;q++)hit(plucked(C,"gut",vo[o[q]]),at(q*.5+(L.feel=="walk"?.5:0)),.2-.016*q,P.pick,{cut:1.100})}
  function strumOut(v,b,d,up){hit(strummed(C,v,up?1:0),at(b),up?.16:.24,P.strum,{cut:d*B})}
 }
 return{bar,lp:K.lp,len:4*B,parts:P,stop(){R.stop()}};
};

/* ===== nobody move. a pocket watch, a bell, one note that will not end ===== */
const standoff=(C,dest)=>{
 const R=rig(C,dest),B=BEAT,hit=R.hit,P={watch:R.part("watch",.5,.3,1.200),bell:R.part("bell",.62,-.1,2.600),high:R.part("high",1,.05,2.600),guitar:R.part("guitar",.9,-.35,2.400,.6),trumpet:R.part("trumpet",.8,.25,4.500,.4),jaw:R.part("jaw",.8,.4,1.500),wind:R.part("wind",1,-.15,.6),low:R.part("low",1,0,.6)};
 const sh=C.createGain(),w=R.keep(C.createOscillator()),wg=C.createGain();sh.gain.value=.72;w.frequency.value=5.200;wg.gain.value=.28;w.connect(wg).connect(sh.gain);w.start();sh.connect(P.guitar);
 /* a bow on the edge of a glass. two strings that almost agree */
 const hold=(n,t0,d,v,a=1.200)=>{const g=C.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.setValueAtTime(v,t0+d-1);g.gain.linearRampToValueAtTime(.0001,t0+d);g.connect(P.high);for(const[k,q,c]of[[1,1,-3],[1,.8,4],[2,.28,0],[3,.12,3]]){const x=C.createGain();x.gain.value=q;x.connect(g);R.osc("sine",Hz(n)*k,t0,d+.02,x).detune.value=c}};
 function bar(i,t0){
  const k=i%24,at=b=>t0+b*B,far=min(1,i/24);
  /* the watch. it is the only thing in the room that hurries */
  const st=k<12?1:k<20?.5:.25;for(let b=0;b<4;b+=st){if(i==0&&b<1)continue;const n=round(b/st);hit(got(C,n%2?"tock":"tick"),at(b),(n%2?.2:.26)*(st<.5&&n%2?.7:1),P.watch,{rate:1+far*.05})}
  if(i%4==0){const s=R.keep(C.createBufferSource()),g=C.createGain(),d=B*16;s.buffer=got(C,"air");s.loop=true;g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.055,t0+d*.4);g.gain.linearRampToValueAtTime(.0001,t0+d+.4);s.connect(g).connect(P.wind);s.start(t0,random()*3);s.stop(t0+d+.5)}
  if(k%4==0){hold(88,t0,B*16+1,.03+.012*far);if(k>=8)hold(89,t0+B*8,B*8,.018,2.500);if(k>=16)hold(82,t0+B*4,B*12,.02,3)}
  if(k%8==1||k==12||k==20||k==22)hit(got(C,"bell"),at(0),k>=20?.6:.5,P.bell);
  if(k%8==1){const g=C.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.09,t0+1.500);g.gain.linearRampToValueAtTime(.0001,t0+B*20);g.connect(P.low);R.osc("triangle",Hz(33),t0,B*20,g);R.osc("sine",Hz(45)*1.003,t0,B*20,g)}
  if(k==3)twang(R,45,at(2),2,sh,{v:.42,bend:-1});if(k==4)twang(R,52,at(2),2,sh,{v:.36,dip:1});
  if(k==6)[[0,57,.5],[.5,60,.5],[1,59,.5],[1.500,62,.5],[2,60,.5],[2.500,64,1.500]].forEach(([b,n,d])=>twang(R,n,at(b),d*B*1.500,sh,{v:.3}));
  if(k==10)trumpet(R,64,at(0),B*3.500,P.trumpet,{v:.075,mute:1});if(k==11){trumpet(R,65,at(0),B*2.500,P.trumpet,{v:.075,mute:1});trumpet(R,64,at(2.600),B*1.300,P.trumpet,{v:.05,mute:1})}
  if(k==14)boing(R,at(1),P.jaw,{v:.12,d:1.300,from:400,top:1900,back:420});
  if(k==15)whistle(R,[[0,69,.5],[.5,72,.5],[1,71,.5],[1.500,74,.5],[2,72,.5],[2.500,76,1.500]],t0,B,P.high,{v:.05,up:12,fall:1});
  if(k==17||k==19)twang(R,k==17?46:44,at(0),2,sh,{v:.42,bend:-1});if(k==21)twang(R,40,at(0),2,sh,{v:.45,dip:1});
 }
 return{bar,lp:R.K.lp,len:4*B,parts:P,stop(){R.stop()}};
};

/* ===== the piano in the corner. it has had a few ===== */
/* the five tumbling notes again, but in a good mood */
const RAG=tune(`r/1 E5/.5 G5/.5 F5/.5 A5/.5 G5/1 | C6/1.5 G5/.5 E5/1 D#5/.5 E5/.5 | A5/.5 C6/1 A5/.5 F5/1 E5/.5 F5/.5 | G5/1.5 E5/.5 C5/1.5 r/.5 |
  r/1 C#5/.5 E5/.5 D5/.5 F5/.5 E5/1 | A5/1.5 F#5/.5 D5/1 E5/.5 F#5/.5 | G5/.5 B5/1 D6/.5 B5/1 A5/.5 G5/.5 | F5/.5 D5/.5 B4/1 G4/1.5 r/.5 |
  r/1 E5/.5 G5/.5 F5/.5 A5/.5 G5/1 | C6/1.5 A#5/.5 G5/1 A#5/.5 G5/.5 | A5/1.5 C6/.5 A5/1 F5/1 | D#5/1 F#5/.5 A5/.5 C6/1.5 r/.5 |
  G5/.5 E5/.5 G5/.5 C6/1 G5/.5 E5/1 | C#5/.5 E5/.5 G5/1 A5/.5 G5/.5 E5/1 | F#5/.5 D5/.5 C5/1 B4/.5 D5/.5 F5/.5 D5/.5 | C5/1.5 G4/.5 C5/1.5 r/.5`);
const RAGH=[[36,43,[55,60,64]],[36,43,[55,60,64]],[41,36,[57,60,65]],[36,43,[55,60,64]],[45,40,[55,61,64]],[38,45,[54,60,62]],[43,38,[55,59,65]],[43,38,[53,59,62]],[36,43,[55,60,64]],[36,43,[58,60,64]],[41,36,[57,60,65]],[42,45,[57,60,63]],[43,36,[55,60,64]],[45,40,[55,61,64]],[38,43,[54,60,62]],[36,43,[55,60,64]]];
const piano=(C,dest)=>{
 const R=rig(C,dest),P={left:R.part("left",.85,-.22,.8),right:R.part("right",1,.18,1),room:R.part("room",.6,.3,1.300)},B0=BEAT*.92;
 const key=(n,t0,d,v,to)=>R.hit(tacked(C,n),t0,v,to,{cut:d,rate:2**((random()-.5)*.007)});
 const o={parts:P,lp:R.K.lp,len:4*B0,stop(){R.stop()},bar(i,t0){
  /* every bar is a little too long or a little too short, and now and then he has a drink */
  const k=i%16,pass=floor(i/16),lurch=1+sin(i*1.700)*.035+(k==7||k==11?.07:0),B=B0*lurch,at=b=>{const f=b%1;return t0+(floor(b)+(f>.4&&f<.6?.62:f))*B+random()*.014};o.len=4*B;
  if(pass%3==2&&k==11){[[.2,"clang",.05,2.400],[1.800,"wood",.12,1]].forEach(([b,q,v,r])=>R.hit(got(C,q),at(b),v,P.room,{rate:r}));hic(at(2.800));return}
  const[lo,hi,ch]=RAGH[k];key(lo,at(0),B*.9,.3,P.left);key(lo+12,at(0)+.006,B*.9,.2,P.left);key(hi,at(2),B*.9,.27,P.left);key(hi+12,at(2)+.006,B*.9,.16,P.left);for(const b of[1,3])ch.forEach((n,j)=>key(n,at(b)+j*.008,B*.42,.12,P.left));
  const slip=pass||k>3?random()<.3:false;let done=false;
  for(const[b,n,d]of RAG)if(b>=k*4&&b<k*4+4){const x=b-k*4;let s=at(x);if(slip&&!done&&d>=1&&x>0){done=true;key(n+(random()<.5?1:-1),s,.1,.26,P.right);s+=.13}key(n,s,d*B*1.050,.32,P.right);if(d>=1)key(n-12,s+.012,d*B*.8,.13,P.right);if(d>=1.500)for(let q=.5;q<d-.3;q+=.25)key(n,at(x+q),.12,.11,P.right)}
  if(k%8==7&&random()<.4)hic(at(3.300));
 }};
 const hic=t0=>{const g=C.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.05,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.14);g.connect(P.room);const s=R.osc("triangle",280,t0,.16,g);s.frequency.exponentialRampToValueAtTime(760,t0+.1)};
 return o;
};
Object.assign(Saloon,{SONG,heat:1,music:western("main"),tunes:{standoff,piano,tess:western("tess"),doc:western("doc"),ma:western("ma"),undertaker:western("undertaker"),reflection:western("reflection")}});

/* ===== noises ===== */
/* one dusty street that every noise echoes down */
let street=null;
const room=()=>{if(street&&street.A===A&&street.out===out)return street;const dry=A.createGain(),wet=A.createGain(),cv_=A.createConvolver(),sr=A.sampleRate,n=floor(sr*1.500),ir=A.createBuffer(2,n,sr);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const s=i/sr;l+=((random()*2-1)-l)*(.75-.45*s);d[i]=l*(1-i/n)**3.500*(s<.012?.2:1)}for(const[s,v]of[[.19+c*.013,.5],[.37-c*.017,.26],[.61+c*.02,.12]])for(let i=0;i<220;i++)d[floor(s*sr)+i]+=(random()*2-1)*v*(1-i/220)}
 cv_.buffer=ir;wet.gain.value=.5;dry.connect(out);wet.connect(cv_).connect(out);return street={A,out,dry,wet}};
const on=()=>!!A&&level>0;
/* put(sound, loudness, {at: seconds from now, rate, pan, wet}) */
const put=(b,v,{at=0,rate=1,pan=0,wet=.25,cut=0,to=1}={})=>{const S=room(),n=A.currentTime+at,s=A.createBufferSource(),g=A.createGain(),w=A.createGain();s.buffer=typeof b=="string"?got(A,b):b;s.playbackRate.setValueAtTime(rate,n);if(to!=1)s.playbackRate.exponentialRampToValueAtTime(rate*to,n+s.buffer.duration*.6);g.gain.setValueAtTime(v,n);let p=g;if(pan&&A.createStereoPanner){p=A.createStereoPanner();p.pan.value=pan;g.connect(p)}s.connect(g);p.connect(S.dry);w.gain.value=wet;p.connect(w).connect(S.wet);s.start(n);if(cut){g.gain.setTargetAtTime(0,n+cut,.03);s.stop(n+cut+.25)}return{s,g}};
/* lets the living instruments play a one-off through the street */
const solo=(v,wet=.4)=>{const S=room(),g=A.createGain(),w=A.createGain();g.gain.value=v;w.gain.value=wet;g.connect(S.dry);g.connect(w).connect(S.wet);const live=new Set(),R={C:A,K:{nz:noise_()},keep:s=>s,osc(ty,f,t0,d,to){const o=A.createOscillator();typeof ty=="string"?o.type=ty:o.setPeriodicWave(ty);o.frequency.setValueAtTime(f,t0);o.connect(to);o.start(t0);o.stop(t0+d);return o},hit(b,t0,v,to,{rate=1,cut=0,bend=0}={}){const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.setValueAtTime(rate*2**(bend/12),t0);if(bend)s.playbackRate.exponentialRampToValueAtTime(rate,t0+.09);g.gain.setValueAtTime(v,t0);s.connect(g).connect(to);s.start(t0);if(cut){g.gain.setTargetAtTime(0,t0+cut,.035);s.stop(t0+cut+.3)}return s}};return[R,g]};
const noise_=()=>buf(A,"noise",1,D=>{for(let i=0;i<D.length;i++)D[i]=random()*2-1},{loop:1});

/* turning the band down, or off */
const duck=(v,secs,fast=.05)=>{if(!A)return;const n=A.currentTime;if(v<1&&v>=ducked.v&&n+secs<=ducked.till)return;ducked={v,till:n+secs};for(const R of rigs)if(R.C===A){const p=R.m.gain;p.cancelScheduledValues(n);p.setTargetAtTime(v,n,fast);p.setTargetAtTime(1,n+secs,.16)}};
const dim=f=>{for(const R of rigs)if(R.C===A)R.K.lp.frequency.setTargetAtTime(f,A.currentTime,.12)};
let railsAt=null;
const rails=()=>{if(!railsAt)return;clearTimeout(railsAt.id);const r=railsAt;railsAt=null;if(A&&r.A===A){A.noise=r.noise;if(rum)rum.gain.setTargetAtTime(tunTo?.75:.34,A.currentTime,.1)}};
/* the train itself holds its breath: no music, no rumble, no clack */
const hush=(secs=1)=>{if(!A)return;duck(0,secs,.012);rails();const mute=buf(A,"mute",2.200,()=>{});railsAt={A,noise:A.noise,id:setTimeout(rails,secs*1000)};A.noise=mute;if(typeof rum!="undefined"&&rum)rum.gain.setTargetAtTime(0,A.currentTime,.03)};

/* looping sounds. each one also has an end of its own, so nothing can run for ever */
let wind=null,buzz=null,roll=null;
const calmDown=x=>{if(!x||!A)return null;clearInterval(x.id);if(x.A===A){const n=A.currentTime;x.g.gain.cancelScheduledValues(n);x.g.gain.setTargetAtTime(0,n,x.rel||.12);for(const s of x.src)try{s.stop(n+(x.rel||.12)*6)}catch{}}return null};
const quiet=()=>{if(wind){wind=calmDown(wind);if(A){duck(1,.01);dim(tunTo?480:9000)}}buzz=calmDown(buzz);roll=calmDown(roll);rails()};
const guard=x=>{x.id=setInterval(()=>{if(!home_())quiet()},200);return x};

/* the notes the drum climbs: A minor with a sharp seventh, so it never quite gets home until the eighth die */
const CLIMB=[45,47,48,50,52,53,56,57,59,60,62,64];
const climb=i=>i<12?CLIMB[max(0,floor(i))]:min(76,64+floor(i)-11);
let shakes=0;
const sfx={
 /* five dice in leather. about a second. Returns how long it lasts */
 shake(){if(!on())return 1.050;const k="shake"+(shakes++%3);put(buf(A,k,...PAINT.shake,{a:.0006}),.46,{rate:.95+random()*.1,wet:.1,pan:(random()-.5)*.3});return 1.050},
 /* the cup comes down. The room flinches: glasses ring, the band ducks */
 slam(){if(!on())return;put("slam",.62,{wet:.28});duck(.35,.28)},
 /* one die is shown. i: 0,1,2.. climbs. hit: it counts. n (optional): how many there are, so the last one lands in silence */
 lift(i,hit,n){if(!on())return;i=max(0,+i||0);const m=climb(i),last=n&&i>=n-1,up=min(1,i/9);roll=calmDown(roll);duck(last?0:.22,last?1.400:2.200,.03);
  put(kettle(A,m,!!hit),(hit?.46:.4)+up*.1,{wet:.4+up*.2,rate:1.012,to:.988});put("wood",hit?.09:.12,{rate:.8+up*.3,wet:.1});
  if(hit){put("shine",.12+up*.05,{rate:Hz(m+36)/1760,wet:.55});put("shine",.05,{rate:Hz(m+43)/1760,wet:.6,at:.05});put("snap",.16,{wet:.3})}
  /* a soft roll keeps the air shaking until the next cup */
  if(!last&&i>1){const S=room(),N=A.currentTime,g=A.createGain(),src=[];g.gain.setValueAtTime(.0001,N);g.gain.setValueAtTime(.0001,N+.22);g.gain.linearRampToValueAtTime(.05+up*.07,N+1);g.gain.linearRampToValueAtTime(.0001,N+1.250);g.connect(S.dry);const b=kettle(A,m);for(let q=0;q<11;q++){const s=A.createBufferSource(),v=A.createGain();s.buffer=b;v.gain.value=.65+random()*.35;s.connect(v).connect(g);s.start(N+.24+q*.088+random()*.012);s.stop(N+1.300);src.push(s)}roll={A,g,src,rel:.02}}},
 /* somebody has had enough. Everything stops. A long nothing. Then the whip. Returns the seconds until the crack, to time the stamp and the letterbox */
 call(){if(!on())return .62;hush(2);put("chuck",.34,{wet:.05});const w=.62;put("whip",.62,{at:w-.15,wet:.8,pan:.1});put(plucked(A,"twang",45),.34,{at:w+.02,wet:.8});put(plucked(A,"twang",40),.3,{at:w+.02,wet:.8});put(plucked(A,"twang",52),.2,{at:w+.035,wet:.8});return w},
 /* stare(true) wind, a heart that hurries, the band far away. stare(false) lets go. Ends by itself after 12 s */
 stare(go=true){if(!A)return;if(wind){wind=calmDown(wind);if(!go){duck(1,.01);dim(tunTo?480:9000)}}if(!go||!level)return;const S=room(),n=A.currentTime,g=A.createGain(),h=A.createGain(),a=A.createBufferSource(),b=A.createBufferSource(),D=12;
  a.buffer=got(A,"air");a.loop=true;b.buffer=got(A,"beat");b.loop=true;b.playbackRate.setValueAtTime(.95,n);b.playbackRate.linearRampToValueAtTime(1.500,n+4);h.gain.setValueAtTime(.0001,n);h.gain.linearRampToValueAtTime(.5,n+.8);h.gain.linearRampToValueAtTime(.8,n+4);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.34,n+.5);g.gain.setValueAtTime(.34,n+D-1);g.gain.linearRampToValueAtTime(.0001,n+D);
  a.connect(g);b.connect(h).connect(g);g.connect(S.dry);a.start(n,random()*3);b.start(n+.3);a.stop(n+D+.05);b.stop(n+D+.05);wind=guard({A,g,src:[a,b],rel:.1});duck(.07,D,.1);dim(600)},
 /* the tell. Tiny and dry, on top of the wind */
 twitch(){if(!on())return;put("twitch",.3,{wet:.12,rate:.94+random()*.14,pan:(random()-.5)*.5})},
 /* dead() somebody says "dead on": two bells and a sliding string. dead(true) it was. dead(false) it wasn't */
 dead(right){if(!on())return;if(right===false){put("bell",.24,{rate:1.189,wet:.4,cut:.5});put(plucked(A,"twang",56),.34,{at:.16,to:.8,wet:.4});put(plucked(A,"twang",50),.3,{at:.42,to:.72,wet:.4});return}
  duck(.2,1.200);put("strike",.3,{wet:.5});put("strike",.34,{at:.17,rate:1.498,wet:.6});if(!right){put(plucked(A,"twang",57),.3,{at:.34,rate:1.330,to:.75,wet:.5});return}
  [69,72,76,81,84,88].forEach((n,i)=>put("shine",.13,{at:.36+i*.07,rate:Hz(n+12)/1760,wet:.5,pan:-.4+i*.16}));put("coin",.3,{at:.85,wet:.3});const[R,g]=solo(1,.7),N=A.currentTime;trumpet(R,76,N+.36,.14,g,{v:.1});trumpet(R,76,N+.52,.1,g,{v:.09});trumpet(R,81,N+.66,.75,g,{v:.12})},
 /* a die is gone: it hops off the table while a trumpet gives up */
 lose(){if(!on())return;duck(.25,1.300);put("fall",.42,{wet:.25,pan:.25});const[R,g]=solo(1,.6),n=A.currentTime;[[.05,65,.2],[.3,64,.2],[.55,63,.2]].forEach(([a,m,d])=>trumpet(R,m,n+a,d,g,{v:.1,mute:1}));reed(R,57,n+.8,.75,g,{v:.13,bend:120,slow:.6})},
 /* a round is yours */
 win(){if(!on())return;duck(.2,1.500);const[R,g]=solo(1,.6),n=A.currentTime;[[0,69,.1],[.11,72,.1],[.22,71,.1],[.33,74,.1],[.44,73,.1],[.56,76,.85]].forEach(([a,m,d])=>{trumpet(R,m,n+a,d,g,{v:.115});if(a>.5)trumpet(R,m-7,n+a,d,g,{v:.07})});put(strummed(A,[57,61,64,69],0),.4,{at:.56,wet:.5});put(plucked(A,"twang",45),.32,{at:.56,wet:.5});put("whip",.34,{at:.41,wet:.7,pan:.4});put("tom",.3,{at:.56,wet:.4})},
 coin(){if(!on())return;put("coin",.32,{rate:.96+random()*.08,wet:.3,pan:(random()-.5)*.4})},
 creak(){if(!on())return;put("creak",.26,{rate:.88+random()*.2,wet:.45,pan:.45})},
 crow(){if(!on())return;put("crow",.26,{rate:.92+random()*.14,wet:.9,pan:-.55})},
 /* bell(3) tolls three times */
 bell(n=1){if(!on())return;for(let i=0;i<min(6,n);i++)put("bell",.4,{at:i*1.250,wet:.6,pan:-.1})},

 /* ----- extras: use what you like ----- */
 /* a claim goes up. k: how many raises so far this hand. The string is tightened a little each time */
 raise(k=0){if(!on())return;k=min(10,max(0,+k||0));put(plucked(A,"twang",un(ix(57)+k)),.36,{wet:.35,rate:.985,to:1.015,cut:.7});put("wood",.12,{rate:.9+k*.04})},
 /* die by die, a dry click with no drum: for picking numbers */
 pip(){if(on())put("wood",.13,{rate:1+random()*.15,wet:.08})},
 whip(){if(on())put("whip",.5,{wet:.8,pan:.3})},
 /* somebody walks in: n boots with spurs */
 boots(n=4){if(!on())return;for(let i=0;i<min(8,n);i++){put("boot",.36,{at:i*.52,wet:.25,pan:-.5+i*.8/n});put("spur",.07,{at:i*.52+.12,wet:.35,rate:.94+random()*.12,pan:-.5+i*.8/n})}},
 /* the swinging doors */
 doors(){if(!on())return;put("creak",.24,{rate:1.500,cut:.45,wet:.3});for(let i=0;i<4;i++){put("whoosh",.16/(i+1),{at:.36+i*.27,rate:1.600,wet:.2});put("wood",.2/(i+1),{at:.5+i*.27,rate:.5,wet:.3})}},
 /* a fly. It lands when it feels like it. fly(0) swats it */
 fly(secs=2){buzz=calmDown(buzz);if(!on()||!secs)return;const S=room(),n=A.currentTime,D=min(6,secs),g=A.createGain(),o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),l=A.createOscillator(),lv=A.createGain(),m=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():A.createGain();
  o.type=o2.type="sawtooth";f.type="bandpass";f.frequency.value=1100;f.Q.value=.8;l.frequency.value=3.100;lv.gain.value=14;l.connect(lv);lv.connect(o.frequency);lv.connect(o2.frequency);m.gain.value=.4;g.gain.setValueAtTime(.0001,n);const st=8;for(let i=1;i<=st;i++){const at=n+D*i/st;o.frequency.linearRampToValueAtTime(172+random()*60,at);o2.frequency.linearRampToValueAtTime(181+random()*60,at);g.gain.linearRampToValueAtTime(i==st?.02:.05+random()*.09,at);if(p.pan)p.pan.linearRampToValueAtTime(random()*1.600-.8,at)}g.gain.linearRampToValueAtTime(.0001,n+D+.03);
  o.connect(f);o2.connect(m).connect(f);f.connect(g).connect(p).connect(S.dry);for(const s of[o,o2,l]){s.start(n);s.stop(n+D+.05)}buzz=guard({A,g,src:[o,o2,l],rel:.01})},
 /* a glass slides down the whole bar and is caught */
 glass(){if(!on())return;put("whoosh",.2,{rate:.8,wet:.2,pan:-.4});put("shine",.12,{at:.55,rate:1.420,wet:.3,cut:.18,pan:.4});put("wood",.12,{at:.56,rate:.7,pan:.4})},
 /* the piano player sees something terrible: a wrong chord, a stool, silence. Returns how long it is quiet */
 oops(){if(!on())return 1.800;hush(1.900);put("oops",.42,{wet:.35,pan:-.3});return 1.800},
 /* the wild cards, by their names in WILD */
 wild(id){if(!on())return;const w={
  noon(){duck(.12,3.600);let a=0;for(let i=0;i<12;i++){put("strike",.26,{at:a,rate:.75,wet:.5,pan:.2});a+=.46*.9**i+.09}},
  dry(){put("whoosh",.26,{wet:.2});put("slam",.34,{at:.4,rate:1.150});put("fall",.2,{at:.55,rate:1.200,pan:.5});sfx.doors()},
  robbers(){sfx.doors();sfx.boots(3);put(plucked(A,"twang",45),.34,{at:.05,wet:.7});put(plucked(A,"twang",46),.34,{at:.6,wet:.7})},
  eyes(){hush(1.200);put("whoosh",.3,{rate:1.400,wet:.3});put("strike",.05,{at:.3,rate:2,wet:.6});put(plucked(A,"twang",40),.34,{at:.8,wet:.8})},
  piano(){sfx.oops()},
  tumble(){put("rumble",.3,{wet:.25,pan:-.3});put("fall",.36,{at:1.150,wet:.2});const[R,g]=solo(1,.7);whistle(R,[[0,76,.5],[.5,72,.5],[1,74,1.500]],A.currentTime+.1,.36,g,{v:.05,fall:1})},
  peek(){put("peek",.4,{wet:.12});put(plucked(A,"twang",68),.22,{at:.34,rate:.94,to:1.120,cut:.2})},
  tunnel(){put("rumble",.42,{rate:.6,wet:.4});sfx.shake();for(let i=0;i<4;i++)put("slam",.2-.03*i,{at:.25+i*.19,rate:1.050+i*.08})}}[id];if(w)w()},
 /* the thing you take home, by its name in RUNGS[].prize[0] */
 prize(id){if(!on())return;const p={
  tooth(){put("clang",.34,{at:.3,wet:.4});put("snap",.3,{rate:.7});put("shine",.1,{at:.95,rate:2,wet:.6})},
  horse(){put("neigh",.32,{wet:.45,pan:-.2});for(let i=0;i<8;i++)put("wood",.2-.014*i,{at:1.300+i*.17+(i%2)*.03,rate:i%2?.62:.54,wet:.3,pan:-.2+i*.09})},
  pie(){[76,80,83,88,85,92].forEach((n,i)=>put("shine",.12,{at:i*.085,rate:Hz(n+12)/1760,wet:.5}));put("cloth",.2,{at:.6});const[R,g]=solo(1,.3);men(R,[57,61,64],A.currentTime+.7,.9,g,{v:.09,F:[270,900,2200],a:.1})},
  hat(){put("whoosh",.34,{rate:1.150,wet:.3,pan:-.2});put("cloth",.4,{at:.46,wet:.2});put(plucked(A,"twang",45),.32,{at:.62,wet:.7})},
  mirror(){const N=[88,84,81,76,72,69];N.forEach((n,i)=>put("shine",.12,{at:i*.09,rate:Hz(n+12)/1760,wet:.7,pan:-.5+i*.2}));N.forEach((n,i)=>put("shine",.06,{at:1.140-i*.09,rate:Hz(n+12)/1760,wet:.8,pan:.5-i*.2}));put("bell",.2,{at:1.300,rate:.5,wet:.6,cut:1.500})}}[id];if(p)p()},
 stop:quiet
};

/* ===== voices: every outlaw talks without a single word ===== */
/* one syllable: a buzz through a mouth shape. shape: [first,second] resonance, may move to another shape */
const syl=(f,d,{v=.1,to=1,at=0,S=[500,1500],S2=S,ty="sawtooth",a=.012,rev=0,q=6,wet=.12}={})=>{const R=room(),n=A.currentTime+at,o=A.createOscillator(),g=A.createGain(),w=A.createGain();o.type=ty;o.frequency.setValueAtTime(max(30,f),n);o.frequency.exponentialRampToValueAtTime(max(30,f*to),n+d);
 g.gain.setValueAtTime(.0001,n);if(rev){g.gain.exponentialRampToValueAtTime(v,n+d*.88);g.gain.linearRampToValueAtTime(.0001,n+d)}else{g.gain.linearRampToValueAtTime(v,n+a);g.gain.setValueAtTime(v,n+max(a,d*.5));g.gain.linearRampToValueAtTime(.0001,n+d)}
 for(let i=0;i<2;i++){const b=A.createBiquadFilter(),k=A.createGain();b.type="bandpass";b.Q.value=q;b.frequency.setValueAtTime(S[i],n);b.frequency.linearRampToValueAtTime(S2[i],n+d);k.gain.value=i?1.200:2.200;o.connect(b).connect(k).connect(g)}g.connect(R.dry);w.gain.value=wet;g.connect(w).connect(R.wet);o.start(n);o.stop(n+d+.02)};
const EH=[560,1850],AH=[760,1200],OO=[340,760],EE=[310,2300],OH=[480,880],MM=[260,1000];
const VOX={
 /* through the nose, up and down like a fence, and one tooth whistles */
 tess(f,at=0,c=0){syl(f*1.120,.085,{v:.1,to:c%2?1.240:.84,at,S:c%3?EH:EE,S2:AH,q:8});if(c%5==4){const n=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(2700,n);o.frequency.exponentialRampToValueAtTime(3500,n+.07);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(.028,n+.015);g.gain.linearRampToValueAtTime(.0001,n+.08);o.connect(g).connect(out);o.start(n);o.stop(n+.1)}},
 /* one vowel at a time, poured */
 doc(f,at=0,c=0){syl(f*.8,.4,{v:.13,to:c%3==2?.7:.86,at,S:c%2?OO:MM,S2:c%2?AH:OH,a:.09,q:5})},
 /* sugar, and a small prickle at the end of every few words */
 ma(f,at=0,c=0){syl(f*(c%3==1?1.260:1),.12,{v:.125,to:1.090,at,ty:"triangle",S:c%2?[420,1100]:[520,900],S2:OO,a:.03,q:2.500});if(c%6==5)put("snap",.07,{at:at+.09,rate:1.700,wet:.3})},
 /* one note. always the same note. and air */
 undertaker(f,at=0,c=0){const p=c%7==6?Hz(41):Hz(45);syl(p,.24,{v:.15,to:.985,at,S:[290,700],S2:[360,620],a:.05,q:4,wet:.5});syl(p*2.003,.2,{v:.025,at,ty:"sine",S:[220,440],a:.06,q:2,wet:.8})},
 /* your own voice, played backwards, and then again from slightly further away */
 reflection(f,at=0,c=0){const S=[AH,EH,OO,EE][c%4],z=[OO,AH,EH,OH][c%4];syl(f*1.060,.11,{v:.12,to:.94,at,S,S2:z,rev:1,q:6});syl(f*.985,.12,{v:.035,to:1.060,at:at+.1,S:z,S2:S,rev:1,q:6,wet:.9})}};
/* text can arrive all at once when the player taps, so nobody may speak faster than their own pace */
const PACE={tess:.07,doc:.33,ma:.1,undertaker:.2,reflection:.115},spoke={},count_={};
const voices={};for(const k in VOX)voices[k]=pitch=>{if(!on())return;const n=A.currentTime,l=spoke[k];if(l&&l.A===A&&n-l.n<PACE[k]&&n>=l.n)return;spoke[k]={A,n};count_[k]=(count_[k]||0)+1;VOX[k](max(60,+pitch||180),0,count_[k])};
const MOOD_={laugh:[[0,1.250],[.13,1.180],[.26,1.250],[.39,1.060],[.52,.94]],gasp:[[0,1.500],[.1,1.900]],grr:[[0,.7],[.12,.62],[.24,.66],[.36,.55]],hm:[[0,.85],[.2,1.050]],sigh:[[0,1.150],[.18,.9],[.36,.7]]};
const react=(k,what="hm",pitch)=>{if(!on()||!VOX[k])return;const f=pitch||Saloon.cast?.[k]?.pitch||{tess:290,doc:112,ma:240,undertaker:110,reflection:180}[k]||180,s={doc:2.400,undertaker:1.700}[k]||1;spoke[k]={A,n:A.currentTime+.5};(MOOD_[what]||MOOD_.hm).forEach(([a,m],i)=>VOX[k](f*m,a*s,i))};
if(Saloon.cast)for(const k in voices){const c=Saloon.cast[k];if(c&&typeof c=="object")try{c.voice=voices[k]}catch{}}
Object.assign(Saloon,{sfx,voices,react,hush,quiet,climb});
})()}
