/* The Last Course: the band, the noises and the voices. Everything here is made live by the browser.
   The tune: tiptoe up a G minor chord, freeze on the one note that doesn't belong (C sharp), slip away.
   That wrong note is the lie. The clash sting is built on it, the win resolves it, the loss never does. */
(()=>{
/* ---------- instruments ---------- */
/* struck and plucked things are worked out once per pitch, kept, and replayed: two nodes a note, kind to phones */
const rng=s=>()=>{s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const KEPT=new Map();
const kept=(C,k,f)=>{const q=k+"@"+C.sampleRate;let b=KEPT.get(q);if(!b){const d=f(C.sampleRate);b=C.createBuffer(1,d.length,C.sampleRate);b.getChannelData(0).set(d);KEPT.set(q,b)}return b};
/* soft edges, loudest point 1 */
const polish=(d,sr,into=.0012,outro=.1)=>{
 let m=0,p=0;for(let i=0;i<d.length;i++)m+=d[i];m/=d.length;for(let i=0;i<d.length;i++){d[i]-=m;const a=abs(d[i]);if(a>p)p=a}
 const g=1/(p||1),a=floor(into*sr),z=floor(outro*d.length);for(let i=0;i<d.length;i++)d[i]*=g*min(1,i/a)*min(1,(d.length-1-i)/z);return d};
/* a resonance added on top: the wooden body of a string instrument */
const wood=(d,sr,f,q,a,o)=>{const w=T*f/sr,al=sin(w)/2/q,b0=al/(1+al),a1=-2*cos(w)/(1+al),a2=(1-al)/(1+al);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const x=d[i],y=b0*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]+=a*y}};
/* a plucked string: a kink runs round a loop and wears out */
const string=(sr,f,secs,t60,soft,pos,seed)=>{
 const L=floor(sr*secs),d=new Float32Array(L),R=rng(seed),P=sr/f,s=soft*.5,N=floor(P-s-.1),fr=P-s-N,ap=(1-fr)/(1+fr),rho=10**(-3*P/sr/t60),ring=new Float32Array(N);
 let l=0;for(let i=0;i<N;i++){const x=(i/N<pos?1-pos:-pos)+(R()-.5)*.25;l+=(x-l)*.6;ring[i]=l}
 let p=0,prev=0,x1=0,y1=0;for(let i=0;i<L;i++){const o=ring[p],lo=(1-s)*o+s*prev;prev=o;const y=ap*lo+x1-ap*y1;x1=lo;y1=y;ring[p]=rho*y;if(++p==N)p=0;d[i]=o}
 return d};
/* a section of three players who are nearly together */
const section=(sr,f,secs,t60,soft,body)=>{
 const L=floor(sr*secs),o=new Float32Array(L);[[0,0,1],[5,.007,.7],[-4,.013,.55]].forEach(([c,at,v],k)=>{const q=string(sr,f*2**(c/1200),secs,t60,soft,.17+k*.04,k*7+3),a=floor(at*sr);for(let i=a;i<L;i++)o[i]+=q[i-a]*v});
 const r=o.map(x=>x*.55);for(const[bf,q,a]of body)wood(o,sr,bf,q,a,r);return polish(r,sr)};
/* anything that rings: a list of [pitch, loudness, seconds to fade] and a bit of knock */
const ring=(sr,secs,parts,{hit=0,hf=2000,hd=.006,into=.0008,seed=5}={})=>{
 const L=floor(sr*secs),d=new Float32Array(L),R=rng(seed);
 for(const[f,a,dec]of parts){if(f>sr*.44)continue;const w=T*f/sr,r=exp(-1/(dec*sr)),c=2*r*cos(w),r2=r*r;let y1=0,y=a*sin(w)*r;for(let i=1;i<L;i++){d[i]+=y;const n=c*y-r2*y1;y1=y;y=n}}
 if(hit){const k=1-exp(-T*hf/sr),r=exp(-1/(hd*sr));let l=0,v=hit;for(let i=0;i<L&&v>1e-4;i++){l+=((R()*2-1)-l)*k;d[i]+=l*v*2;v*=r}}
 return polish(d,sr,into)};
/* an upright piano that has lived on a train for forty years */
const upright=(sr,f,n)=>{const R=rng(n*31),off=4+R()*8,P=[];for(let k=1;k<10&&k*f<9000;k++){const q=k*f*(1+.0004*k*k)**.5,a=abs(sin(k*PI/7.300))/k**.8/(1+(q/2600)**2),dec=.62*(220/f)**.35/(1+.22*k);for(const c of[-off,off])P.push([q*2**(c/1200),a*(c<0?1:.8),dec])}return ring(sr,.95,P,{hit:.1,hf:2200,hd:.004,seed:n})};
const V_BODY=[[290,3,.9],[470,4,.8],[1050,3,.55],[2300,2,.3]],C_BODY=[[115,3,.7],[230,3,1],[420,3,.8],[900,2,.45]];
/* pitched things, kept every third semitone and stretched to fit */
const MAKE={
 pizz:(sr,f)=>section(sr,f,.6,.42*(330/f)**.35,.62,V_BODY),
 bass:(sr,f)=>section(sr,f,.85,.75*(98/f)**.3,.8,C_BODY),
 harpsi:(sr,f)=>{const L=floor(sr*.9),o=new Float32Array(L);[[1,1,.12,1],[2,.5,.1,2],[1.002,.6,.07,3]].forEach(([k,v,pos,s])=>{const q=string(sr,f*k,.9,.8,.16,pos,s);for(let i=0;i<L;i++)o[i]+=q[i]*v});const r=o.map(x=>x*.6);wood(o,sr,900,1.200,.7,r);return polish(r,sr,.0008)},
 vibes:(sr,f)=>ring(sr,2.200,[[f,1,.62*(440/f)**.4],[f*4,.2,.13],[f*10,.05,.03]],{hit:.05,hf:1500}),
 celesta:(sr,f)=>ring(sr,1.500,[[f,1,.4],[f*2,.2,.3],[f*4.100,.24,.1],[f*8.900,.07,.03]],{hit:.05,hf:3500}),
 marimba:(sr,f)=>ring(sr,.6,[[f,1,.11*(262/f)**.5],[f*3.950,.32,.035],[f*9.200,.1,.012]],{hit:.12,hf:900}),
 xylo:(sr,f)=>ring(sr,.45,[[f,1,.075],[f*3,.42,.045],[f*6.100,.15,.018]],{hit:.14,hf:2500}),
 glass:(sr,f)=>ring(sr,1.200,[[f,1,.3],[f*2.320,.42,.17],[f*4.250,.24,.08],[f*6.630,.12,.04]],{hit:.08,hf:6000}),
 bell:(sr,f)=>ring(sr,1.800,[[f,1,.55],[f*1.003,.5,.5],[f*2.760,.5,.3],[f*5.400,.28,.12],[f*8.900,.12,.05]],{hit:.06,hf:5000}),
 timp:(sr,f)=>ring(sr,1.300,[[f,1,.34],[f*1.500,.95,.28],[f*1.990,.85,.22],[f*2.440,.6,.15],[f*3.500,.4,.09]],{hit:.6,hf:900,hd:.014}),
 piano:upright,
};
/* one-off things */
const THING={
 block:sr=>ring(sr,.14,[[1050,1,.014],[2700,.5,.008],[640,.4,.016]],{hit:.25,hf:3000,hd:.003}),
 tock:sr=>ring(sr,.16,[[760,1,.018],[1950,.5,.009],[430,.5,.02]],{hit:.25,hf:2200,hd:.003}),
 snap:sr=>{const d=ring(sr,.16,[[1650,.5,.011],[2350,.35,.008]],{hit:1,hf:3800,hd:.007}),q=floor(sr*.011);for(let i=d.length-1;i>q;i--)d[i]+=d[i-q]*.6;return polish(d,sr)},
 triangle:sr=>ring(sr,1.600,[[2637,.5,.5],[4210,.8,.45],[6370,.5,.32],[8450,.3,.2],[5290,.35,.36]],{hit:.05,hf:8000}),
 tine:sr=>ring(sr,.5,[[2180,1,.09],[3390,.7,.07],[5230,.55,.05],[7410,.3,.03]],{hit:.12,hf:7000,hd:.002}),
 plate:sr=>ring(sr,.4,[[1180,1,.06],[2010,.8,.045],[3170,.5,.035],[4600,.3,.02]],{hit:.2,hf:5000,hd:.003}),
 desk:sr=>ring(sr,1.400,[[2093,1,.4],[2099,.6,.42],[5650,.35,.14],[9900,.12,.05]],{hit:.08,hf:6000,hd:.002}),
 gong:sr=>ring(sr,2.600,[[196,1,.8],[261,.7,.7],[349,.6,.55],[411,.5,.5],[587,.5,.34],[739,.35,.24],[1108,.22,.14],[1570,.12,.09]],{hit:.12,hf:700,hd:.03,into:.004}),
 key:sr=>ring(sr,.07,[[1900,.6,.005],[3100,.4,.004],[310,.7,.01]],{hit:.9,hf:5200,hd:.0035}),
 clunk:sr=>ring(sr,.22,[[190,1,.03],[410,.7,.02],[1350,.3,.008]],{hit:.6,hf:1800,hd:.006}),
 thud:sr=>ring(sr,.5,[[68,1,.09],[131,.8,.06],[215,.5,.04],[330,.3,.02]],{hit:.7,hf:380,hd:.035,into:.002}),
 crack:sr=>ring(sr,.3,[[2900,.5,.02],[4700,.5,.016],[6100,.4,.012],[1750,.3,.03]],{hit:1,hf:9000,hd:.005}),
 /* loops: a gramophone's crackle, a projector's rattle */
 dust:sr=>{const L=sr*2,d=new Float32Array(L),R=rng(9);for(let i=0;i<L;i++)d[i]=(R()-.5)*.05;for(let k=0;k<46;k++){const a=floor(R()*(L-400)),v=R()**2,s=R()<.5?-1:1;for(let i=0;i<50;i++)d[a+i]+=s*v*exp(-i/7)*min(1,i/3)}return d},
 reel:sr=>{const L=sr,d=new Float32Array(L),R=rng(4),n=18;for(let k=0;k<n;k++){const a=floor(k*L/n),v=k%2?.6:1;let l=0;for(let i=0;i<L/n-1;i++){l+=((R()*2-1)-l)*.35;d[a+i]+=l*v*(exp(-i/(sr*.004))+.35*exp(-abs(i-sr*.02)/(sr*.003)))*min(1,i/20)}}return d},
};
/* blown things: how strong each overtone is, then how the tone opens */
const BLOW={
 clar:{h:[1,.06,.72,.07,.5,.12,.34,.14,.22,.12,.14,.07,.08],f0:420,f1:2100,f2:900,fa:.05,q:.7,a:.014,r:.06,scoop:.35,br:.1},
 bassoon:{h:[.42,.85,1,.62,.3,.24,.22,.15,.08],f0:900,f1:1900,f2:1100,fa:.02,q:.9,a:.01,r:.035,scoop:.15,br:.06},
 tuba:{h:[1,.85,.6,.4,.24,.14,.08,.05],f0:260,f1:1100,f2:380,fa:.06,q:.8,a:.02,r:.07,scoop:.5,br:.05},
 horn:{h:[.7,1,.95,.85,.7,.6,.5,.4,.3,.24,.18,.13,.1],ty:"bandpass",f0:520,f1:1750,f2:760,fa:.11,q:1.500,a:.02,r:.07,scoop:.6,br:.05,gain:1.500},
 flute:{h:[1,.32,.1,.05],f0:1600,f1:3800,f2:2000,fa:.05,q:.3,a:.03,r:.07,scoop:.25,br:.16},
};

/* one group of players, for the music or for the noises. Everything it plays passes G, so a noise can hush the band */
const orchestra=(C,dest)=>{
 const G=C.createGain();G.connect(dest);const K=kit(C,G),{bus,wet,lp,nz}=K,hp=C.createBiquadFilter();hp.type="highpass";hp.frequency.value=70;hp.Q.value=.4;bus.disconnect();bus.connect(hp).connect(lp);
 const part=(p,w,to=bus)=>{const g=C.createGain();let o=g;if(p&&C.createStereoPanner){o=C.createStereoPanner();o.pan.value=p;g.connect(o)}o.connect(to);if(w){const q=C.createGain();q.gain.value=w;o.connect(q).connect(wet)}return g};
 const P={pizz:part(-.3,.55),bass:part(.05,.15),wind:part(-.12,.4),vibes:part(.32,.9),brass:part(.36,.6),bow:part(-.2,.9),drum:part(.16,.2),bits:part(.24,.6),far:part(-.35,1.800),mid:part(0,.4)};
 const motor=C.createOscillator(),depth=C.createGain();motor.frequency.value=4.600;depth.gain.value=.17;motor.connect(depth).connect(P.vibes.gain);motor.start();
 const loops=[motor],waves={},tape=(...a)=>{Supper.tape&&Supper.tape.push(a)};
 const wave=(k,h)=>waves[k]=waves[k]||C.createPeriodicWave(new Float32Array(h.length+1),Float32Array.from([0,...h]));
 const O={C,G,K,lp,P,part,nz,
  /* a kept sound. d: damp it after that long. rate bends it */
  play(b,t0,v,to,{rate=1,d=0,rel=.06,end=0}={}){const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.setValueAtTime(rate,t0);if(end)s.playbackRate.linearRampToValueAtTime(rate*end,t0+b.duration*.8);g.gain.setValueAtTime(v,t0);if(d){g.gain.setValueAtTime(v,t0+d);g.gain.exponentialRampToValueAtTime(v*.001+1e-5,t0+d+rel)}s.connect(g).connect(to);s.start(t0);if(d)s.stop(t0+d+rel+.02);return s},
  hit(k,n,t0,v=.3,o={}){tape(k,n,t0,o.d||.2);const m=round(n/3)*3;return O.play(kept(C,k+m,sr=>MAKE[k](sr,N_(m),m)),t0,v,o.to||P[HOME[k]]||P.bits,{...o,rate:2**((n-m)/12)*(o.rate||1)})},
  thing(k,t0,v=.3,o={}){return O.play(kept(C,k,THING[k]),t0,v,o.to||P[HOME[k]]||P.bits,o)},
  /* a tape loop that runs until stop() */
  loop(k,t0,v,to=bus){const s=C.createBufferSource(),g=C.createGain();s.buffer=kept(C,k,THING[k]);s.loop=true;g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+.4);s.connect(g).connect(to);s.start(t0);loops.push(s);return g},
  /* from: starts that many semitones off and slides in over ft. to: droops off at the end. vib in cents */
  blow(k,n,t0,d,v,o={}){
   tape(k,n,t0,d,o);const S=BLOW[k],w=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain(),e=max(d,S.a+.03),z=t0+e+S.r;w.setPeriodicWave(wave(k,S.h));w.frequency.setValueAtTime(N_(n),t0);
   const D=w.detune;D.setValueAtTime((o.from??-S.scoop)*100,t0);D.linearRampToValueAtTime(0,t0+(o.ft||.05));if(o.to){D.setValueAtTime(0,t0+max(o.ft||.05,e*(o.hang??.5)));D.linearRampToValueAtTime(o.to*100,z)}
   const q=o.open??1;f.type=S.ty||"lowpass";f.Q.value=S.q;f.frequency.setValueAtTime(S.f0,t0);f.frequency.linearRampToValueAtTime(S.f0+(S.f1-S.f0)*q,t0+(o.wah||S.fa));f.frequency.linearRampToValueAtTime(S.f2,max(z,t0+(o.wah||S.fa)+.02));
   v*=S.gain||1;const p=g.gain;p.setValueAtTime(.0001,t0);p.linearRampToValueAtTime(v,t0+(o.a||S.a));p.linearRampToValueAtTime(v*(o.sus??.75),t0+max(e,(o.a||S.a)+.01));p.exponentialRampToValueAtTime(.0001,t0+max(e,(o.a||S.a)+.01)+S.r);
   w.connect(f).connect(g).connect(o.dest||P[HOME[k]]);w.start(t0);w.stop(z+.05+(o.a||0));
   if(o.vib||e>.5){const l=C.createOscillator(),q=C.createGain();l.frequency.value=o.vr||5.300;q.gain.setValueAtTime(0,t0);q.gain.linearRampToValueAtTime(o.vib??14,t0+min(.35,e*.6));l.connect(q).connect(D);l.start(t0);l.stop(z+.05)}
   if(S.br)O.air(t0,.05,v*S.br*(k=="flute"?2:1),k=="flute"?3200:1700,.7,.012,o.dest||P[HOME[k]]);
  },
  /* bowed strings. trem: shivering */
  bow(n,t0,d,v,o={}){
   tape("bow",n,t0,d,o);const f=C.createBiquadFilter(),g=C.createGain(),r=o.r||.16,a=o.a||.09,z=t0+max(d,a+.02)+r;f.type="lowpass";f.Q.value=.5;f.frequency.setValueAtTime(o.dark||2300,t0);
   for(const c of[-6,6]){const w=C.createOscillator();w.type="sawtooth";w.frequency.setValueAtTime(N_(n),t0);w.detune.setValueAtTime(c+(o.from||0)*100,t0);if(o.from)w.detune.linearRampToValueAtTime(c,t0+(o.ft||.12));if(o.to){w.detune.setValueAtTime(c,t0+d*(o.hang??.4));w.detune.linearRampToValueAtTime(c+o.to*100,z)}
    if(!o.trem&&d>.4){const l=C.createOscillator(),q=C.createGain();l.frequency.value=5.600+c*.05;q.gain.setValueAtTime(0,t0);q.gain.linearRampToValueAtTime(o.vib??13,t0+.3);l.connect(q).connect(w.detune);l.start(t0);l.stop(z+.03)}w.connect(f);w.start(t0);w.stop(z+.03)}
   let to=f;if(o.trem){const m=C.createGain(),l=C.createOscillator(),q=C.createGain();m.gain.value=.6;l.type="triangle";l.frequency.value=o.trem===true?13:o.trem;q.gain.value=.4;l.connect(q).connect(m.gain);f.connect(m);l.start(t0);l.stop(z+.03);to=m}
   const p=g.gain;p.setValueAtTime(.0001,t0);p.linearRampToValueAtTime(o.swell?v*.25:v,t0+a);p.linearRampToValueAtTime(v,t0+max(d,a+.01));p.exponentialRampToValueAtTime(.0001,z);to.connect(g).connect(o.dest||P.bow);
  },
  /* breath, brushes, cloth, wind: noise through one filter. a: how slowly it arrives, f1: where the filter ends up */
  air(t0,d,v,f,q=1,a=.006,to=P.drum,f1=f,ty="bandpass"){const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=nz;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t0);b.frequency.exponentialRampToValueAtTime(f1,t0+a+d);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+a+d);s.connect(b).connect(g).connect(to);s.start(t0,random()*.9);s.stop(t0+a+d+.02)},
  /* a plain tone that glides: whistles, bubbles, corks */
  glide(f0,f1,t0,d,v,{ty="sine",a=.008,to=P.mid,vib=0,vr=6,hold:h_=0,lp:c=0}={}){const w=C.createOscillator(),g=C.createGain();w.type=ty;w.frequency.setValueAtTime(f0,t0);if(h_)w.frequency.setValueAtTime(f0,t0+h_);w.frequency.exponentialRampToValueAtTime(f1,t0+d);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.linearRampToValueAtTime(v*.7,t0+max(a+.001,d*.75));g.gain.exponentialRampToValueAtTime(.0001,t0+max(a+.002,d));let e=w;if(c){const b=C.createBiquadFilter();b.type="lowpass";b.frequency.value=c;w.connect(b);e=b}e.connect(g).connect(to);w.start(t0);w.stop(t0+d+.03);if(vib){const l=C.createOscillator(),q=C.createGain();l.frequency.value=vr;q.gain.setValueAtTime(vib,t0);l.connect(q).connect(w.detune);l.start(t0);l.stop(t0+d+.03)}},
  /* breathing in through a rattle, then whistling out */
  snore(t0,v=.2,{n=43,inn=.95,gap=.22,out:o_=.75}={}){
   tape("snore",n,t0,inn);const g=C.createGain(),m=C.createGain(),l=C.createOscillator(),q=C.createGain(),b=C.createBiquadFilter(),b2=C.createBiquadFilter(),w=C.createOscillator(),s=C.createBufferSource(),sg=C.createGain();
   w.type="sawtooth";w.frequency.setValueAtTime(N_(n),t0);w.frequency.linearRampToValueAtTime(N_(n+3),t0+inn);s.buffer=nz;s.loop=true;sg.gain.value=1.500;b.type=b2.type="bandpass";b.frequency.setValueAtTime(380,t0);b.frequency.linearRampToValueAtTime(620,t0+inn);b.Q.value=2.200;b2.frequency.value=1250;b2.Q.value=2.500;
   l.type="sawtooth";l.frequency.setValueAtTime(19,t0);l.frequency.linearRampToValueAtTime(31,t0+inn);m.gain.value=.5;q.gain.value=.5;l.connect(q).connect(m.gain);
   g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v*2.600,t0+inn*.75);g.gain.exponentialRampToValueAtTime(.0001,t0+inn);w.connect(b);s.connect(sg).connect(b);w.connect(b2);s.connect(sg).connect(b2);const h2=C.createGain();h2.gain.value=.5;b2.connect(h2).connect(m);b.connect(m);m.connect(g).connect(P.mid);for(const x of[w,s,l]){x.start(t0);x.stop(t0+inn+.05)}
   const e=t0+inn+gap;O.glide(1080,610,e,o_,v*.4,{a:.06,vib:28,vr:7});O.air(e,o_*.9,v*.35,1500,1.200,.07,P.mid,700);
  },
  /* the whole band drops to x, waits, and comes back */
  hush(x=0,wait=1,back=.5,into=.012){const n=C.currentTime,g=G.gain;g.cancelScheduledValues(n);g.setTargetAtTime(max(x,.0001),n,into);g.setTargetAtTime(1,n+wait,back/3)},
  stop(){for(const s of loops)try{s.stop()}catch{}loops.length=0;if(band_===O)band_=null},
 };
 return O};
const HOME={pizz:"pizz",bass:"bass",harpsi:"bits",vibes:"vibes",celesta:"bits",marimba:"drum",xylo:"bits",glass:"bits",bell:"bits",timp:"mid",piano:"mid",clar:"wind",bassoon:"wind",tuba:"bass",horn:"brass",flute:"wind",block:"drum",tock:"drum",snap:"drum",triangle:"vibes",tine:"bits",plate:"bits",desk:"bits",gong:"far",key:"drum",clunk:"mid",thud:"mid",crack:"mid"};
let band_=null;
/* the band wanders between keys. Noises ask which one it's in, so a sting is always in tune */
let keys_=[[0,0]];
const keyNow=()=>{if(!A)return 0;let k=0;for(const[at,v]of keys_)if(at<=A.currentTime+.05)k=v;return k};
const setKey=(C,at,k)=>{if(C!==A)return;if(keys_[keys_.length-1][1]!==k)keys_.push([at,k]);if(keys_.length>6)keys_.shift()};
/* never the same joke twice running */
const other=(l,m)=>{let i=floor(random()*l.length);if(i===m.last)i=(i+1+floor(random()*(l.length-1)))%l.length;m.last=i;return l[i]};

/* ---------- the tune and its harmony ---------- */
/* root, fifth, three inner notes for the plucked chords */
const HARM={Gm6:[43,7,[58,62,64]],Gm:[43,7,[58,62,67]],Cm6:[48,7,[57,60,63]],A7b5:[45,6,[55,61,63]],D7b9:[38,7,[54,60,63]],Eb7:[39,7,[55,58,61]],Cm9:[48,7,[58,62,63]],F9:[41,7,[57,60,63]],Bbmaj:[46,7,[57,62,65]],G7b9:[43,7,[56,59,65]],Ebmaj:[39,7,[55,58,62]],Am7b5:[45,6,[55,60,63]],"Gm/F#":[42,8,[58,62,67]],"Gm/F":[41,9,[58,62,67]],"Gm/E":[40,10,[58,62,67]],
 G6:[43,7,[59,62,64]],C6:[48,7,[57,60,64]],Cdim:[49,6,[58,61,64]],"G/D":[50,5,[59,62,67]],D7:[38,7,[54,60,62]],Bb:[46,7,[58,62,65]],Cm7:[48,7,[58,60,63]],F7:[41,7,[57,60,63]],Edim:[40,6,[58,61,67]]};
/* sections, eight bars each: chords, then the tune as [beat, note, length]. Halves are swung */
const A_=["Gm6","Gm6","Cm6","Cm6","A7b5","D7b9","Gm6","D7b9"];
const TA=[[[0,55,.4],[.5,58,.4],[1,62,.5],[2,61,1.200],[3.500,62,.35]],[[0,58,1.300]],[[0,60,.4],[.5,63,.4],[1,67,.5],[2,66,1.200],[3.500,67,.35]],[[0,63,1.300]],[[0,67,.4],[.5,66,.4],[1,67,.6],[2,63,.4],[2.500,61,.4],[3,57,.8]],[[0,60,.4],[.5,62,.4],[1,63,.6],[2,62,.4],[2.500,60,.4],[3,54,.8]],[[0,55,.4],[1,58,.4],[2,61,1.500]]];
const B_=["Cm9","F9","Bbmaj","G7b9","Cm9","F9","Ebmaj","D7b9"];
const TB=[[[0,75,.9],[1,74,.5],[1.500,75,.4],[2,79,1.800]],[[0,77,.9],[1,75,.5],[1.500,74,.4],[2,72,1.800]],[[0,74,.9],[1,72,.5],[1.500,74,.4],[2,77,1.800]],[[0,71,.5],[.5,74,.4],[1,77,.6],[2,80,1.300],[3.500,79,.4]],[[0,79,.9],[1,75,.5],[1.500,74,.4],[2,75,.9],[3,72,.9]],[[0,74,.9],[1,72,.5],[1.500,70,.4],[2,69,1.800]],[[0,70,.9],[1,67,.5],[1.500,70,.4],[2,74,1.800]]];
/* the investigation: a bass that creeps down by semitones and long notes on top that creep with it */
const C_=["Gm","Gm/F#","Gm/F","Gm/E","Ebmaj","Am7b5","D7b9","D7b9"],TC=[79,78,77,76,75,72,74,69];
const D_=["Gm6","Gm6","Eb7","Eb7","Cm6","Am7b5","D7b9","D7b9"];
/* the chase, in even running notes */
const E_=["Gm6","Gm6","Cm6","Cm6","A7b5","D7b9","Gm6","D7b9"],TE=[[67,70,74,73,74,70,67,66],[67,70,74,73,74,0,79,0],[72,75,79,78,79,75,72,71],[72,75,79,78,79,0,84,0],[79,78,79,75,73,75,73,69],[72,74,75,74,72,69,66,69],[67,0,70,0,73,0,0,0]];

/* ---------- each suspect's own few notes ---------- */
/* O: players, T: beats to seconds, r: the note to build on, v: loudness. They fit in two and a half beats, so they slot into the holes in the tune */
const TAG={
 /* faded and grand: a curl of harpsichord, then a chord spread like a fan */
 countess(O,T,r,v){[[0,19],[.17,20],[.33,19],[.5,17],[.67,19],[1.200,15]].forEach(([b,n])=>O.hit("harpsi",r+n,T(b),v*(b>1?1.100:.85)));[12,15,19,24].forEach((n,i)=>O.hit("harpsi",r+n,T(2)+i*.035,v*.8))},
 /* perfectly even, never swung, ends on the service bell */
 butler(O,T,r,v){[12,10,8,7].forEach((n,i)=>O.blow("bassoon",r+n,T(i*.5),.09,v*1.100));O.thing("desk",T(2),v*.55)},
 /* two enormous steps and a very small sigh */
 chef(O,T,r,v){O.blow("tuba",r-(r>50?12:0),T(0),.22,v*1.200);O.blow("tuba",r-5-(r>50?12:0),T(.75),.22,v*1.200);O.bow(r+27,T(1.500),.32,v*.42,{to:-3,hang:.25,a:.05})},
 /* a flute that can't stop shaking, then can't stand up */
 doctor(O,T,r,v){[0,.25,.5,.75,1].forEach((b,i)=>O.blow("flute",r+(i==3?27:26),T(b),.05,v*.62,{a:.012}));O.blow("flute",r+27,T(1.330),.3,v*.62,{to:-15,hang:.12,vib:50,vr:9});O.thing("thud",T(2.300),v*.7)},
 /* a torch song through a mute */
 singer(O,T,r,v){O.blow("horn",r+7,T(0),.16,v*.95,{from:-2,wah:.1});O.blow("horn",r+10,T(.5),.13,v*.95);O.blow("horn",r+12,T(1),.55,v*1.150,{from:-3,ft:.13,wah:.2,vib:30,to:-2,hang:.75})},
 /* typing, faster than thinking. The bell at the end of the line */
 novelist(O,T,r,v){[0,.25,.5,.67,.83,1,1.250,1.500].forEach((b,i)=>O.thing("key",T(b),v*(i%3?1.100:1.500),{rate:.92+(i*7%5)*.04}));[0,3,7,12].forEach((n,i)=>O.hit("xylo",r+12+n,T(.5+i*.33),v*.8));O.thing("desk",T(2.100),v*.6,{rate:1.120})},
 /* a knight's move: two up, one across. Then a long think. Then the only move */
 champion(O,T,r,v){O.hit("marimba",r,T(0),v*1.500);O.hit("marimba",r+12,T(.33),v*1.400);O.hit("marimba",r+15,T(.67),v*1.400);O.thing("tock",T(1.500),v*.8);O.thing("tock",T(2),v*.8);O.hit("marimba",r+7,T(2.500),v*1.500);O.hit("marimba",r-5,T(2.500),v*1.300)},
 /* one-two, and then he thinks about his mother */
 boxer(O,T,r,v){O.hit("timp",r-(r>47?12:0),T(0),v*1.300);O.hit("timp",r-(r>47?12:0),T(.25),v*1.500);O.bow(r+15,T(.8),.62,v*.55,{from:-3,ft:.16,to:-3,hang:.55,vib:34})},
 /* asleep, and in tune */
 baron(O,T,r,v){O.snore(T(0),v*.8,{n:r>43?r-12:r,inn:.62,gap:.08,out:.45})},
};
const focus=()=>TAG[Supper.focusKey]?Supper.focusKey:null;

/* ---------- the pause before the last note ---------- */
/* every eight bars the band stops and somebody has to finish the tune. at(beat), k: key. Each returns how many beats the bar lasts */
const LAST=[
 /* far too late */
 (O,at,k)=>{O.blow("clar",62+k,at(1),.13,.2);O.blow("clar",55+k,at(4.700),.16,.3);O.hit("bass",43+k,at(4.700),.5);O.hit("pizz",67+k,at(4.700),.34);return 6},
 /* far too small */
 (O,at,k)=>{O.blow("clar",62+k,at(1),.13,.22);O.thing("triangle",at(2),.13);O.hit("celesta",91+k,at(2),.12);return 4},
 /* the wrong one, and an apology */
 (O,at,k)=>{O.blow("clar",62+k,at(.5),.13,.22);O.blow("clar",56+k,at(1),.5,.3,{vib:0,sus:1});O.blow("clar",55+k,at(3.500),.1,.11);O.hit("pizz",67+k,at(3.500),.12);return 5},
 /* everyone, then Gerald */
 (O,at,k)=>{O.blow("clar",62+k,at(1),.13,.22);for(const n of[55,62,67,70])O.hit("pizz",n+k,at(2),.24);O.hit("bass",43+k,at(2),.5);O.hit("pizz",74+k,at(3),.2);return 4.500},
 /* the clock has the last word */
 (O,at,k)=>{O.blow("clar",62+k,at(1),.13,.22);for(const b of[2,3,4])O.hit("bell",67+k,at(b),.14,{d:.5,rel:.3});O.hit("bass",43+k,at(4),.35);return 5},
 /* down the stairs and up through the squeaky one */
 (O,at,k)=>{O.blow("clar",62+k,at(.5),.13,.22);O.blow("clar",43+k,at(1.500),.24,.36);O.blow("clar",79+k,at(2.600),.06,.13,{from:-7,ft:.05});return 4},
 /* tiptoe, tiptoe, creak */
 (O,at,k)=>{for(const b of[.5,1,1.500])O.thing("tock",at(b),.16,{rate:.8+b*.1});O.blow("bassoon",50+k,at(2.300),.5,.13,{from:-1,ft:.3,to:1.500,vib:60,vr:17});O.blow("clar",55+k,at(4),.09,.16);O.hit("bass",43+k,at(4),.4);return 5},
 /* the rare ones */
 (O,at,k)=>{O.blow("clar",62+k,at(1),.13,.22);pop(O,at(2),.3);O.hit("bass",43+k,at(4),.45);O.hit("pizz",67+k,at(4),.28);return 5},
 (O,at,k)=>{O.blow("clar",62+k,at(1),.13,.22);clatter(O,at(2),.2);O.blow("clar",55+k,at(5),.1,.12);O.hit("pizz",67+k,at(5),.12);return 6},
 (O,at,k)=>{O.blow("clar",62+k,at(.5),.13,.22);O.snore(at(1.200),.11,{n:43+k,inn:.8,gap:.15,out:.55});O.blow("clar",55+k,at(5),.16,.24);O.hit("bass",43+k,at(5),.5);O.hit("pizz",67+k,at(5),.3);return 6},
];
/* a cork, and somebody dropping a fork: shared by the band and the noises */
const pop=(O,t0,v)=>{O.glide(260,1250,t0,.045,v*1.300,{a:.004,to:O.P.mid});O.air(t0,.05,v*1.400,1500,.9,.003,O.P.mid,700);O.air(t0+.03,.16,v*.35,600,2.500,.01,O.P.mid,380)};
const clatter=(O,t0,v,n=8)=>{let b=t0,g=.17;for(let i=0;i<n;i++){O.thing(i%3==1?"plate":"tine",b,v*(1-i*.09),{rate:.9+random()*.3});b+=g;g*=.74}};

/* ---------- the main theme ---------- */
/* what is played when: [section, who leads, key]. About four and a half minutes before the order repeats, and the jokes, fills and answers are drawn fresh each time */
const NIGHT=[["I","",0],["A","clar",0],["A","pizz",0],["B","vibes",0],["A","duo",0],["C","",0],["A","holes",0],["B","clar",0],["D","",0],["E","",0],["A","low",0],["C","",2],["A","horn",2],["B","bow",2],["A","canon",2],["D","",2],["E","",2],["A","duo",2],["B","vibes",0]];
const LONG=s=>s=="I"?4:8,ENTER=[0,5,11,8];let turn_=0;
Supper.music=(C,dest,o={})=>{
 const O=orchestra(C,dest),live=C===A&&!o.from;band_=O;const start=o.from??(turn_++%ENTER.length?ENTER[(turn_-1)%ENTER.length]:0);
 const plan=[...NIGHT.slice(start),...NIGHT.slice(1,max(1,start))],bars=plan.flatMap(s=>Array.from({length:LONG(s[0])},(_,q)=>[...s,q]));
 const loopFrom=start?0:4,memo={last:-1},ans={last:-1},bs={last:-1};let len=BEAT*4,warm=["pizz55","pizz61","timp43","timp49","glass79"];
 const row=i=>bars[i<bars.length?i:loopFrom+(i-loopFrom)%(bars.length-loopFrom)];
 const BASS=[[[0,0],[2,1]],[[0,0],[1,1],[2,0],[3,2]],[[0,0],[2.500,1],[3,2]],[[0,0],[1.500,0],[2,1],[3.500,2]]];
 const low=n=>n>=48?n-12:n;
 return{lp:O.lp,get len(){return len},O,stop:()=>O.stop(),
 bar(i,t0){
  len=BEAT*4;const[sec,who,k,q]=row(i),nxt=row(i+1),chord=(s,q)=>({I:["Gm6","Gm6","Gm6","D7b9"],A:A_,B:B_,C:C_,D:D_,E:E_})[s][q],ch=HARM[chord(sec,q)],nr=HARM[chord(nxt[0],nxt[3])][0]+nxt[2];
  setKey(C,t0,k);if(live&&warm.length){const w=warm.pop().match(/([a-z]+)(\d+)/);kept(C,w[1]+round(w[2]/3)*3,sr=>MAKE[w[1]](sr,N_(round(w[2]/3)*3),round(w[2]/3)*3))}
  const even=b=>t0+b*BEAT,at=b=>t0+(floor(b)+(b%1==.5?SW:b%1))*BEAT,loose=()=>(random()-.5)*.012,root=ch[0]+k,F=focus(),heat=Supper.heat||0;
  /* the feet */
  const steps=(pat,v=.42)=>{for(const[b,w]of pat){const n=w==0?root:w==1?root+(root+ch[1]>52+k?ch[1]-12:ch[1]):nr+(nr>root?-1:1);O.hit("bass",n<38?n+12:n,at(b)+loose(),v*(b?.86:1),{d:w==2?.2:.32,rel:.12})}};
  const chords=(bs_,v=.105)=>{for(const b of bs_)ch[2].forEach((n,j)=>O.hit("pizz",n+k,at(b)+j*.006+loose(),v*(b%1?.85:1),{d:.16,rel:.08}))};
  const brushes=(v=1,sw=true)=>{for(const b of[1,3])O.air(at(b),.17,.052*v,2600,.6,.05,O.P.drum,4200);for(const b of sw?[0,1,1.500,2,3,3.500]:[0,.5,1,1.500,2,2.500,3,3.500])O.air((sw?at:even)(b),.045,.034*v*(b%1?.6:1),6500,.5,.003,O.P.drum,5200,"highpass")};
  const ticks=(v=.1,bs_=[0,1,2,3])=>{for(const b of bs_)O.thing(b%2?"tock":"block",at(b),v)};
  /* the holes in the tune are where the suspects live. With nobody in the light, the room answers instead */
  const answer=(b0=1.500)=>{
   if(F){TAG[F](O,b=>(F=="butler"?even:at)(b0==1.500&&F!="butler"?2:b0+.5)+b*BEAT*.8,root>47+k?root-12:root,.2);return}
   other([()=>{for(const b of[2,3])ch[2].forEach((n,j)=>O.hit("pizz",n+12+k,at(b)+j*.007,.1,{d:.14}))},
    ()=>{O.hit("glass",ch[2][1]+24+k,at(2),.075);O.hit("glass",ch[2][2]+24+k,at(2.500),.06);O.hit("glass",ch[2][1]+24+k,at(3),.07)},
    ()=>{O.hit("vibes",ch[2][2]+11+k,at(1.950),.1,{d:.05});O.hit("vibes",ch[2][2]+12+k,at(2.120),.15,{d:.9})},
    ()=>{O.blow("horn",ch[2][1]+12+k,at(2.500),.34,.11,{wah:.16,from:-1,ft:.1})},
    ()=>{ticks(.17,[2,2.500,3]);O.thing("tock",at(3.500)+.05,.05)},
    ()=>{O.blow("bassoon",root+ch[1]+(root<43+k?12:0),at(2),.09,.15);O.blow("bassoon",root+(root<43+k?12:0),at(3),.09,.17)},
    ()=>{for(const[b,n]of[[2,0],[2.250,1],[2.500,2]])O.hit("pizz",ch[2][n]+12+k,even(b),.11);O.hit("pizz",ch[2][0]+24+k,at(3),.14)}],ans)()};
  const sing_=(L,f)=>{for(const[b,n,d]of L)f(n+k,at(b)+loose(),d*BEAT,b)};
  if(heat>.55&&sec!="D"&&sec!="E")ticks(.05+.05*heat);if(heat>.8&&q%4==0&&sec!="B")O.bow(ch[2][1]+12+k,t0,BEAT*7,.03*heat,{trem:true,a:.8,r:.5});

  if(sec=="I"){ /* somebody is up */
   if(q!=3)ticks(.13,[0,1,2,3]);if(q>0)brushes(.7);steps(q<2?[[0,0]]:q==2?BASS[1]:[[0,0]],.45);
   if(q==1){O.hit("vibes",70+k,at(2),.1);O.hit("vibes",76+k,at(2)+.05,.08)}
   if(q==2)O.blow("clar",61+k,at(2),.62,.17,{from:-1,ft:.18});
   if(q==3){O.blow("clar",62+k,at(0),.16,.2);O.hit("glass",86+k,at(1.500),.07);[50,52,54].forEach((n,j)=>O.hit("bass",n+k,at(2+j*.5),.3+j*.05))}}

  if(sec=="A"){
   if(q==7){len=BEAT*(random()<.22?other(LAST.slice(7),{last:-1}):other(LAST.slice(0,7),memo))(O,b=>t0+b*BEAT,k);return}
   const L=TA[q]||[],call=q==1||q==3;brushes(who=="low"?.7:1);if(q==6){steps([[0,0],[1,1]]);O.hit("bass",49+k,at(2),.34);O.hit("vibes",73+k,at(2),.07);O.hit("vibes",79+k,at(2)+.03,.06)}else{steps(other(BASS,bs));if(!call||F)chords(who=="pizz"?[1]:[1,3],who=="pizz"?.08:.105)}
   if(who=="clar"||who=="duo"||who=="canon")sing_(L,(n,a,d)=>O.blow("clar",n,a,min(d*.8,.62),.25,{vib:d>.4?16:0}));
   if(who=="low")sing_(L,(n,a,d)=>O.blow("clar",n-12<43?n:n-12,a,d*.62,.3)),q%2==0&&O.thing("triangle",at(3),.05);
   if(who=="pizz"){sing_(L,(n,a,d)=>{O.hit("pizz",n+12,a,.27);O.hit("pizz",n,a+.008,.17);if(d>.45)O.hit("vibes",n+12,a,.085)});const u=[55,58,60,63,61,60,58][q];O.blow("clar",u+k,at(0),BEAT*2.600,.1,{a:.12,vib:10,open:.55})}
   if(who=="duo")sing_(L,(n,a,d)=>{if(d>.3)O.hit("vibes",n+12,a+.004,.11,{d:max(.25,d)})});
   if(who=="horn"){sing_(L,(n,a,d)=>O.blow("horn",n+12-(n>62+k?12:0),a,d*.8,.2,{from:d>.4?-1.500:-.6,ft:.08,wah:d>.4?.22:.09}));if(!call)for(const b of[1.500,3.500])O.blow("clar",root+(root<45?12:0),at(b),.07,.15)}
   if(who=="canon"&&!F){const E=TA[q-1];if(call&&E)for(const[b,n,d]of E)O.hit("pizz",n+12+k,at(b)+loose(),.19)}
   /* they keep forgetting notes, and somebody else keeps finding them */
   if(who=="holes")for(const[b,n,d]of L){const lost=random()<.34&&b>0;if(!lost)O.blow("clar",n+k,at(b)+loose(),d*BEAT*.7,.25);else{const a=at(b)+BEAT*.33;random()<.5?O.hit("vibes",n+24+k,a,.12):random()<.5?O.thing("triangle",a,.1):O.hit("pizz",n+24+k,a,.18)}}
   if(call&&(who!="canon"||F))answer();
   if(q==4&&who!="holes")O.hit("vibes",ch[2][1]+12+k,at(1.500),.05,{d:1})}

  if(sec=="B"){
   if(q==7){for(let j=0;j<7;j++)O.hit("vibes",(j%2?74:73)+k,t0+j*BEAT*.25,.13-j*.008,{d:.12});[50,52,54].forEach((n,j)=>O.blow("clar",n+k,at(2+j*.5),.1,.2+j*.03));if(F)TAG[F](O,b=>t0+(4+b)*BEAT*.95,43+k,.2),len=BEAT*7;return}
   brushes(.8);steps(q%2?[[0,0],[2,1],[3,2]]:[[0,0],[2,1]],.42);chords([1,3],.09);const L=TB[q];
   if(who=="vibes"){sing_(L,(n,a,d,b)=>{O.hit("vibes",n,a,.24-(b%1?.05:0),{d:d*.95,rel:.25});if(d>.7)O.hit("vibes",n-[8,9,9,9,8,9,8][q],a+.012,.08,{d:d*.9,rel:.25})});if(q%2==1)O.blow("clar",ch[2][0]+k,at(2),BEAT*1.700,.12,{a:.08,vib:12})}
   if(who=="clar"){sing_(L,(n,a,d)=>O.blow("clar",n-12,a,d*.92,.24,{from:d>.6?-.8:-.3,vib:d>.6?20:0,open:.8}));for(const[b,j]of[[2.500,0],[3,1],[3.500,2]])O.hit("vibes",ch[2][j]+12+k,at(b),.07,{d:.5})}
   if(who=="bow"){sing_(L,(n,a,d,b)=>O.bow(n,a,d*.95,.115,{from:b==2?-2:0,ft:.14,a:.05,r:.1,vib:20}));O.bow(ch[2][0]+k,at(0),BEAT*3.700,.04,{a:.2});if(q%2)O.hit("celesta",ch[2][2]+24+k,at(3.500),.05)}}

  if(sec=="C"){
   for(const b of[1,3])O.thing("snap",at(b)+loose(),.2);O.air(at(3.500),.05,.03,6500,.5,.003,O.P.drum,5200,"highpass");steps(q==7?[[0,0],[1,1],[2,0],[3,2]]:[[0,0],[1.500,0],[2.500,1]],.44);
   O.bow(TC[q]+k,t0,BEAT*3.900,.045,{trem:true,a:.25,r:.12,dark:3000});if(q>3)O.bow(TC[q]-[0,0,0,0,5,5,8,3][q]+k,t0,BEAT*3.900,.03,{trem:true,a:.25,r:.12});
   if(F){if(q%2==1)TAG[F](O,b=>(F=="butler"?even:at)(.5)+b*BEAT,root>47+k?root-12:root,.24)}
   else if(q%2==1)other([()=>[[1,62],[1.500,61],[2.500,55]].forEach(([b,n])=>O.blow("clar",n+k,at(b),.12,.22)),()=>[[1,55],[1.500,58],[2,61]].forEach(([b,n])=>O.blow("horn",n+12+k,at(b),b==2?.5:.12,.17,{to:b==2?-2:0,hang:.6})),()=>[[.5,67],[1,65],[1.500,62],[2.500,61],[3.500,62]].forEach(([b,n])=>O.hit("vibes",n+12+k,at(b),.13,{d:.4})),()=>[[1,50],[1.500,49],[2,48],[2.500,47],[3,43]].forEach(([b,n])=>O.blow("bassoon",n+k,at(b),.08,.2))],ans)();
   if(q==7)O.blow("clar",50+k,at(1.500),.7,.2,{to:4.900,hang:.2,vib:0})}

  if(sec=="D"){ /* snow at the window, the clock, and the tune very small and far away */
   ticks(.12,[0,2]);if(q%2==0)O.air(t0,BEAT*3,.028,520,3,BEAT*3.500,O.P.far,900);if(q%4==0)O.bow(ch[2][1]+k,t0,BEAT*7.500,.045,{a:1,r:.8,dark:1400});O.hit("bass",root<38?root+12:root,t0,.3);
   const S=[[[0,67],[2,70]],[[0,74],[2,73]],[[0,74],[2,70]],[],[[0,72],[2,75]],[[0,79],[2,78]],[[0,79],[2,75]],[[0,74]]][q];for(const[b,n]of S)O.hit("celesta",n+12+k,at(b)+loose(),.17);for(const b of[1,3])if(S.length)O.hit("celesta",ch[2][b>1?2:0]+12+k,at(b),.055);
   if(F&&(q==3||q==7))TAG[F](O,b=>t0+(q==7?1.500:.5)*BEAT+b*BEAT*1.200,43+k,.17)}

  if(sec=="E"){ /* the pudding trolley gets away */
   if(q==7){len=BEAT*(random()<.5?LAST[1]:LAST[3])(O,b=>t0+b*BEAT,k);return}
   brushes(1.150,false);const J=TE[q];J.forEach((n,j)=>{if(n){O.hit("pizz",n+k,even(j*.5)+loose()*.5,.23*(j%2?.75:1),{d:.2});if(j%4==0)O.hit("pizz",n-12+k,even(j*.5),.12)}});if(q<6)for(const b of[0,1,2,3])O.hit("bass",b%2?root+(root>44?-5:ch[1]):root<38?root+12:root,even(b),.38,{d:.14});if(q<6)chords([.5,1.500,2.500,3.500].map(b=>b+.001),.06);
   if(q%2==1&&q<6)F?TAG[F](O,b=>even(1.200)+b*BEAT*.9,root>47+k?root-12:root,.2):[0,.25,.5].forEach((b,j)=>O.hit("xylo",ch[2][j]+24+k,even(3+b),.1));
   if(q==6){O.blow("horn",73+k,even(2),.55,.18,{from:-6,ft:.3});O.hit("timp",43+k,even(0),.3);O.hit("timp",43+k,even(1),.3);O.hit("timp",49+k,even(2),.36)}}
 }}};

/* ---------- the noises ---------- */
/* one small group of players just for effects, made the first time something happens */
let fxo=null,fxC=null;
const band=()=>{if(!A)return null;if(fxC!==A){fxC=A;const keep=band_;fxo=orchestra(A,out);band_=keep}return fxo};
const go=f=>(...a)=>{if(!level)return;const O=band();if(O)f(O,A.currentTime+.01,...a)},still=(x,w,b)=>{if(band_&&level==2)band_.hush(x,w,b)};
Supper.sfx={
 /* three notes: up, up, and the one that doesn't belong. Then nothing at all for a second */
 clash:go((O,n)=>{const k=keyNow();still(0,2.100,.8);O.thing("crack",n,.34);[[43,55,62],[46,58,67],[49,61,73]].forEach((c,i)=>{const a=n+.06+[0,.15,.32][i];c.forEach((m,j)=>O.blow(j?"horn":"tuba",m+k,a,i==2?1.050:.09,i==2?.27:.22,i==2?{vib:26,to:-1,hang:.7}:{}));O.hit("timp",43+k+[0,3,6][i],a,.55)});O.thing("gong",n+.38,.3);O.bow(73+k,n+.38,1.300,.13,{trem:true,r:.5})}),
 /* the same three notes by somebody who has lost confidence */
 wrong:go((O,n)=>{const k=keyNow();still(.05,1.500);O.blow("bassoon",55+k,n,.12,.3);O.blow("bassoon",54+k,n+.2,.12,.28);O.blow("bassoon",48+k,n+.42,.7,.3,{to:-4,hang:.3,vib:40});O.thing("tine",n+1.250,.2);O.thing("tine",n+1.370,.1)}),
 pick:go((O,n)=>{O.hit("pizz",67+keyNow(),n,.3,{d:.1});O.air(n,.05,.1,3400,.8,.004,O.P.bits)}),
 note:go((O,n)=>{for(let i=0;i<4;i++)O.air(n+i*.07,.05,.28,3000+i%2*900,1.300,.012,O.P.bits,i%2?2400:4200)}),
 lights:go((O,n,on)=>{O.thing("clunk",n,.5);if(on){O.glide(90,340,n+.03,.3,.05,{ty:"triangle"});O.hit("vibes",74+keyNow(),n+.12,.16)}else{still(.1,3,.8);O.glide(420,46,n,.8,.16,{ty:"triangle"});for(let i=0;i<4;i++)O.bow(49+keyNow()+i*3,n+.3,2.200,.05,{trem:12+i,a:.8,r:.5});for(let i=0;i<5;i++)O.thing("tock",n+.7+i*.42,.12+i*.02,{rate:.75})}}),
 accuse:go((O,n)=>{for(let i=0;i<22;i++)O.hit("timp",43,n+i*.055,.08+i*.014);O.hit("bass",31,n+1.250,.6);O.thing("gong",n+1.250,.34)}),
 faint:go((O,n)=>{O.blow("flute",86,n,.9,.17,{to:-26,hang:.1,vib:60,vr:9});O.thing("thud",n+1.050,.8);O.thing("plate",n+1.120,.22);O.thing("tine",n+1.300,.16)}),
 snore:go((O,n)=>O.snore(n,.3,{n:42})),
 cork:go((O,n)=>pop(O,n,.42)),
 splash:go((O,n)=>{still(0,1.500,.6);O.thing("thud",n,.7);O.air(n,.4,.34,900,.8,.004,O.P.mid,380);for(let i=0;i<7;i++)O.glide(420+random()*500,900+random()*700,n+.12+i*.07,.06,.09);O.thing("tine",n+.55,.22);O.thing("tine",n+.68,.12)}),
 gasp:go((O,n,k=4)=>{for(let i=0;i<k;i++)O.air(n+i*.03,.2,.34,900+i*330,2.500,.13,O.P.mid,2100+i*300)}),
 giggle:go((O,n)=>{for(let i=0;i<6;i++)O.air(n+i*.1,.05,.36,1500+(i%2)*400,3,.012,O.P.mid,1000)}),
 pour:go((O,n)=>{for(let i=0;i<12;i++)O.glide(300+i*28,480+i*40,n+i*.075,.06,.17)}),
 step:go((O,n)=>{for(let i=0;i<6;i++)O.hit("pizz",43+[0,3,7,12,15,18][i],n+i*.26,.3,{d:.1})}),
 wire:go((O,n)=>{"-.-. .-".split("").forEach((c,i)=>c!=" "&&O.glide(760,760,n+i*.12,c=="-"?.1:.045,.09,{ty:"square",a:.003,lp:2200}));O.thing("desk",n+.95,.25)}),
 cat:go((O,n)=>{O.blow("clar",74,n,.34,.2,{from:-7,ft:.14,to:-9,hang:.4,vib:30})}),
 cuffs:go((O,n)=>{for(const b of[0,.09,.3,.39])O.thing("tine",n+b,.3,{rate:.62})}),
 win:go((O,n)=>{still(0,2.400,.8);[[43,55,62,71],[48,55,64,72],[50,54,62,74],[43,59,67,79]].forEach((c,i)=>{const a=n+[0,.2,.4,.72][i];c.forEach((m,j)=>O.blow(j<2?"horn":"clar",m,a,i==3?1:.11,.15));O.hit("timp",i==3?43:50,a,.4)});O.hit("bell",91,n+.72,.2);O.hit("celesta",83,n+.85,.16);O.hit("celesta",86,n+.95,.16)}),
 lose:go((O,n)=>{still(0,2.600,.8);[[58,.3],[57,.3],[56,.3],[55,1.200]].reduce((a,[m,d],i)=>{O.blow("horn",m,a,d*.8,.24,{wah:.18,vib:i==3?55:12,to:i==3?-2:0});return a+d},n);O.blow("tuba",37,n+.92,1,.22,{to:-3})}),
 page:go((O,n)=>{O.air(n,.22,.2,1200,.7,.05,O.P.bits,3600);O.thing("thud",n+.2,.1)}),
};
/* one note of double bass, twice, and a clock in another room */
Supper.tunes={accuse:(C,dest)=>{const O=orchestra(C,dest);band_=O;return{lp:O.lp,len:BEAT*4,O,stop:()=>O.stop(),bar(i,t0){
 for(const b of[0,2]){O.hit("bass",31+12,t0+b*BEAT,.62,{d:.16});O.hit("timp",43,t0+b*BEAT,.16);O.hit("bass",31+12,t0+(b+.36)*BEAT,.42,{d:.12})}
 for(const b of[1,3])O.thing("tock",t0+b*BEAT,.07,{rate:b==1?1:.88});
 if(i%2)O.bow(67+(i%4==3?6:0),t0,BEAT*3.600,.035+min(i,6)*.004,{trem:true,a:.6,r:.4})}}}};
/* ---------- voices: one syllable each, made of the thing that suits them ---------- */
const VO={
 countess:p=>sing(p*1.150,.085,{vowel:"e",v:.1,slide:p*1.400}),butler:p=>tone(p,.05,.1,"triangle"),chef:p=>sing(p*1.250,.1,{vowel:"o",v:.16,vib:0}),
 doctor:p=>{tone(p*1.200,.04,.05,"square");tone(p*1.330,.04,.04,"square",.045)},singer:p=>sing(p*.8,.13,{vowel:pick(["a","u"]),v:.11,vib:.03}),
 novelist:p=>sing(p*1.250,.06,{vowel:"i",v:.1,vib:0}),champion:p=>tone(p*.9,.045,.12,"triangle"),boxer:p=>sing(p*1.150,.11,{vowel:"u",v:.17,vib:.02}),baron:p=>sing(p*1.500,.11,{vowel:"a",v:.16,vib:.01})};
if(Supper.cast)for(const k in VO)if(Supper.cast[k])Supper.cast[k].voice=VO[k];
Supper._={orchestra,other,setKey,keyNow,claim:O=>{band_=O},band:()=>band_,THING,MAKE,BLOW,TAG,LAST,pop,clatter,NIGHT,TA,TB,TE,HARM};
})();
