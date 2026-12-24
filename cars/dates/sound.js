/* BLIND DATE EXPRESS: everything you hear. All of it is made live, no files.

   MUSIC      Dates.music            warm bossa nova in C, 138 to the minute (one bar 1.74 s, in step with the rails). Reads Dates.heart (0 to 100):
                                     20 strings creep in, 45 richer chords, 60 a second voice under the tune, 80 harp sparkles and a cello line.
              Dates.tunes.guess      "What are you, really?": sneaking bass, a clock, a two-note wink        (musicSwap(Dates.tunes.guess))
              Dates.tunes.silence    the awkward silence: a clock, one breadstick, somebody's chair
              Dates.tunes.reveal     a drum roll that holds as long as you like; after sfx.reveal() it turns into a happy vamp played by the creature
              Dates.tunes.match      the same tune as a samba with everything on
              Dates.tunes.last       the last stop: the tune as a slow accordion waltz at dusk
   MOMENTS    sfx.arrive(disguise) harp() scratch() heart(up) kettle() silence(secs) clue(id) bell() page() roll(on) reveal(secret,right) match()
   PROPS      sfx.crunch() cork() clink() camera() stamp() guest("ex|waiter|violin") ending("sweet|odd|alone")
   PEOPLE     sfx.react(disguise,"laugh|gasp|huff|hmm|aww"), Dates.voices[key](pitch) for the six disguises and the ten secrets
              (after the reveal set ch.voice=Dates.voices[secret] and they talk as what they are)
   TIDY       sfx.hush() stops every sound effect at once. Call it in end(). Loops also die by themselves within a second of the player leaving.

   Good manners built in: harp, heart, match and the humming are tuned to the chord the band is playing at that moment; scratch, clue, roll and
   reveal make the band step back and let it in again; after a reveal the creature takes over the tune for a few bars. The hook of the bossa
   (E D E B, D C D A) comes back in every fanfare, played the way that creature would play it. */
(()=>{
const D=Dates,SR=24000,box_=new WeakMap();
const isKey=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);

/* ---------- things worth making only once per sound card: a room, some noise, a drum roll, plucked strings, reeds ---------- */
/* plucked strings are worked out sample by sample: a short push of noise going round and round a string and getting duller.
   [softness of the finger, seconds it rings, where it is plucked, how fast the brightness goes] */
const STRING={nylon:[.62,1.500,.27,.5],pizz:[.7,.32,.2,.5],harp:[.75,1.900,.4,.5],banjo:[.12,.55,.09,.3],cembalo:[.05,1,.12,.22],piano:[.45,1.100,.12,.42]};
const boxOf=C=>{
 let X=box_.get(C);if(X)return X;const S=C.sampleRate,buf=(n,ch=1,r=S)=>C.createBuffer(ch,n,r);
 const L=floor(S*1.500),ir=buf(L,2);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const k=i/L;y+=(random()*2-1-y)*(.75-.5*k);d[i]=y*(1-k)*(1-k)*(1-k)*min(1,i/90)}}
 const nz=buf(S*2),n=nz.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=random()*2-1;
 /* one second of snare roll that joins up with itself: 28 soft strokes, left hand a touch weaker */
 const R=buf(S),r=R.getChannelData(0);for(let s=0;s<28;s++){const at=floor((s+(random()-.5)*.16)*S/28),v=(s%2?.8:1)*(.85+random()*.3);let y=0;for(let i=0;i<S*.09;i++){const k=i/S,w=random()*2-1;y+=(w-y)*.5;r[(at+i+S)%S]+=v*min(1,k*900)*(y*.8*exp(-k*52)+sin(k*T*188)*.35*exp(-k*60))}}
 const wave=h=>C.createPeriodicWave(new Float32Array(h.length+1),new Float32Array([0,...h]));
 X={ir,nz,roll:R,str:new Map(),reed:wave([1,.5,.62,.3,.36,.2,.2,.11,.13,.07,.07,.04,.05,.02]),silk:wave([1,.62,.4,.27,.2,.13,.1,.07,.05,.035,.025,.015]),pipe:wave([1,.7,.1,.5,.05,.1,0,.3,0,0,0,.08]),throat:wave([1,.8,.62,.5,.4,.33,.27,.23,.19,.16,.14,.12,.105,.09,.08,.07,.06,.055,.05,.045,.04,.035,.03,.028,.025,.022,.02,.018,.016,.014])};
 box_.set(C,X);return X;
};
const string=(C,kind,m)=>{
 const X=boxOf(C),id=kind+m;let s=X.str.get(id);if(s)return s;const[soft,ring,pos,dull]=STRING[kind],f=N_(m),p=max(4,floor(SR/f-dull)),N=floor(SR*min(2,ring*1.150)),b=C.createBuffer(1,N,SR),y=b.getChannelData(0),e=new Float32Array(p);
 let q=(m*7919+kind.length*104729)|0,a=0,c=0;const rnd=()=>{q=Math.imul(q^q>>>15,1|q)+0x6D2B79F5|0;return((q^q>>>13)>>>0)/2147483648-1};
 for(let i=0;i<p*3;i++){a+=(rnd()-a)*(1-soft);c+=(a-c)*(1-soft*.7);if(i>=p*2)e[i-p*2]=c}
 const j=max(1,floor(p*pos)),x=new Float32Array(p);let mean=0;for(let i=0;i<p;i++){x[i]=e[i]-e[(i-j+p)%p];mean+=x[i]/p}for(let i=0;i<p;i++)x[i]-=mean;
 const g=10**(-3*p/(SR*ring));for(let i=0;i<N;i++)y[i]=(i<p?x[i]:0)+(i>=p?g*((1-dull)*y[i-p]+dull*(i>p?y[i-p-1]:0)):0);
 let e2=0,pk=0;const W=min(N,floor(SR*.12));for(let i=0;i<W;i++){e2+=y[i]*y[i];pk=max(pk,abs(y[i]))}const k=min(.3/Math.sqrt(e2/W+1e-9),1/(pk+1e-9)),up=floor(SR*(kind=="cembalo"||kind=="banjo"?.0006:.0022)),end=floor(SR*.05);
 for(let i=0;i<N;i++)y[i]*=k*min(1,i/up)*min(1,(N-i)/end);
 s={b,k:f/(SR/(p+dull))};X.str.set(id,s);return s;
};
/* a room with a dry way in and an echoing way in */
const rack=(C,dest)=>{const X=boxOf(C),lp=C.createBiquadFilter(),bus=C.createGain(),wet=C.createGain(),cv_=C.createConvolver();lp.type="lowpass";lp.frequency.value=9000;lp.Q.value=.3;bus.connect(lp).connect(dest);cv_.buffer=X.ir;wet.gain.value=.3;wet.connect(cv_).connect(lp);return{C,X,lp,bus,wet}};

/* ---------- the instruments. Times are sound card times, pitches of tuned things are note numbers (60 is middle C) ---------- */
const orchestra=(K,dry=K.bus,wet=K.wet)=>{
 const{C,X}=K;
 const amp=(v,...to)=>{const g=C.createGain();g.gain.value=v;for(const x of to)g.connect(x);return g};
 const flt=(ty,f,q,to)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const osc=(w,f,t,d,to,det=0)=>{const o=C.createOscillator();typeof w=="string"?o.type=w:o.setPeriodicWave(w);o.frequency.setValueAtTime(max(1,f),t);if(det)o.detune.value=det;if(to)o.connect(to);o.start(t);o.stop(t+d);return o};
 /* hit and die away */
 const ping=(v,t,d,a=.004,...to)=>{const g=amp(0,...(to.length?to:[dry,wet]));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(max(1e-5,v*.0015),t+a+d);g.gain.linearRampToValueAtTime(0,t+a+d+.01);return g};
 /* swell, hold, let go */
 const hold=(v,t,a,d,r,...to)=>{const g=amp(0,...(to.length?to:[dry,wet])),e=t+max(a,d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,e);g.gain.linearRampToValueAtTime(v*.25,e+r*.5);g.gain.linearRampToValueAtTime(0,e+r);return g};
 /* wind it from pitch to pitch: [[seconds, Hz],...] */
 const bend=(p,t,l)=>{for(const[s,f]of l)p.exponentialRampToValueAtTime(max(1,f),t+s)};
 const noise=(t,d,v,f,{q=1,ty="bandpass",f1=f,a=.006,room=0,to}={})=>{const g=amp(0,...(to?[to]:room?[dry,wet]:[dry])),b=flt(ty,f,q,g),s=C.createBufferSource();a=min(a,d*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(v*.002+1e-6,t+d);g.gain.linearRampToValueAtTime(0,t+d+.01);if(f1!==f){b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f1,t+d)}s.buffer=X.nz;s.loop=true;s.connect(b);s.start(t,random()*1.900);s.stop(t+d+.02);return g};
 const shake=(p,t,d,hz,by,from=0)=>{const l=C.createOscillator(),g=C.createGain();l.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,t+from);g.gain.linearRampToValueAtTime(by,t+from+.14);l.connect(g).connect(p);l.start(t);l.stop(t+d)};
 let wood=null;const body=()=>{if(!wood){const h=flt("highshelf",2600,.7,amp(1,dry));h.gain.value=-4;const h2=amp(.55,wet);h.connect(h2);wood=flt("peaking",240,.9,h);wood.gain.value=3.500}return wood};
 const pluck=(kind,m,t,v,d=2,{to,back,wob,slide}={})=>{const s=C.createBufferSource(),q=string(C,kind,m),g=amp(0,...(to?[to]:kind=="nylon"||kind=="pizz"?[body()]:[dry,wet]));
  if(back){const id="back"+kind+m;let r=X.str.get(id);if(!r){const a=q.b.getChannelData(0),n=min(a.length,floor(SR*.7)),b=C.createBuffer(1,n,SR),o=b.getChannelData(0);for(let i=0;i<n;i++)o[n-1-i]=a[i]*min(1,(n-i)/400);r={b,k:q.k};X.str.set(id,r)}s.buffer=r.b;s.playbackRate.value=r.k;const L=.7/r.k,o=max(0,L-d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+min(d,L)-.006);g.gain.linearRampToValueAtTime(0,t+min(d,L));s.connect(g);s.start(t,o);s.stop(t+d+.02);return s}
  s.buffer=q.b;s.playbackRate.setValueAtTime(q.k*(slide||1),t);if(slide)s.playbackRate.exponentialRampToValueAtTime(q.k,t+.12);if(wob)shake(s.playbackRate,t,d+.1,9,q.k*wob);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(v*.2,t+d+.03);g.gain.linearRampToValueAtTime(0,t+d+.08);s.connect(g);s.start(t);s.stop(t+d+.1);return s};
 const strum=(kind,ns,t,v,d,gap=.011,o)=>ns.forEach((m,i)=>pluck(kind,m,t+i*gap,v*(i==ns.length-1?1.120:.9),d,o));
 const reed=(m,t,d,v,{det=7,cut=3400,a=.035,room=1,slide}={})=>{const g=hold(v,t,a,d,.09,...(room?[dry,wet]:[dry])),b=flt("lowpass",cut*.6,.6,g);b.frequency.setValueAtTime(cut*.55,t);b.frequency.linearRampToValueAtTime(cut,t+a*2.500);const f=N_(m),L=max(a,d)+.12;for(const x of[-det,det]){const o=osc(X.reed,slide?f*slide:f,t,L,b,x);if(slide)o.frequency.exponentialRampToValueAtTime(f,t+.09)}};
 const silk=(m,t,d,v,{a=.35,r=.5,cut=1900}={})=>{const g=hold(v,t,a,d,r),b=flt("lowpass",cut,.5,g),f=N_(m);osc(X.silk,f,t,max(a,d)+r+.02,b,-6);osc(X.silk,f,t,max(a,d)+r+.02,b,7)};
 const fiddle=(m,t,d,v,{slide=.94,vib=.011}={})=>{const g=hold(v,t,.05,d,.11),b=flt("lowpass",4200,.5,g),p=flt("peaking",1100,1.200,b);p.gain.value=6;const f=N_(m),o=osc(X.silk,f*slide,t,max(.05,d)+.13,p);o.frequency.exponentialRampToValueAtTime(f,t+min(.09,d*.5));if(d>.2)shake(o.frequency,t,d+.12,5.800,f*vib,.08);noise(t,.05,v*.25,3000,{q:.8,room:1})};
 const whistle=(m,t,d,v,{slide=.93,vib=.012}={})=>{const g=hold(v,t,.03,d,.08),f=N_(m),o=osc("sine",f*slide,t,max(.03,d)+.1,g);o.frequency.exponentialRampToValueAtTime(f,t+.06);if(d>.25)shake(o.frequency,t,d+.1,5.400,f*vib,.12);const h=amp(.07,g);osc("sine",f*2,t+.03,max(.03,d)+.05,h);noise(t,min(.16,d),v*.16,min(9000,f*2),{q:2,room:1})};
 const vibes=(m,t,v,d=1.100)=>{const f=N_(m),g=ping(v,t,d);osc("sine",f,t,d+.03,g);const h=ping(v*.3,t,.14,.002);osc("sine",f*4,t,.2,h)};
 const glass=(m,t,d,v,a=.45)=>{const f=N_(m),g=hold(v,t,a,d,.9);osc("sine",f,t,d+1,g);osc("sine",f*1.0018,t,d+1,g);const h=hold(v*.22,t,a*1.300,d,.7);osc("sine",f*2.760,t,d+1,h);osc("sine",f*2.764,t,d+1,h)};
 /* a mouth. v1 to v2 is the vowel it starts and ends on, k the size of the head (over 1 is smaller) */
 const vox=(f,t,d,v,{a="a",b=a,k=1,from=1,to=1,vib=0,air=0,w}={})=>{const L=max(.03,d),g=hold(v,t,min(.02,L*.3),L*.7,L*.3+.02),o=osc(w||X.throat,f*from,t,L+.04);if(from!=1)o.frequency.exponentialRampToValueAtTime(f,t+min(.08,L*.4));if(to!=1)o.frequency.exponentialRampToValueAtTime(f*to,t+L);if(vib)shake(o.frequency,t,L+.04,6,f*vib,.03);
  const P=VOWEL[a]||VOWEL.a,Q=VOWEL[b]||P;let s=null;if(air){s=C.createBufferSource();s.buffer=X.nz;s.loop=true;s.start(t,random());s.stop(t+L+.04)}const an=air?amp(air):null;if(s)s.connect(an);
  P.forEach((F,i)=>{const q=flt("bandpass",F*k,[5,8,9][i],amp([2.400,1.500,.6][i],g));if(a!==b){q.frequency.setValueAtTime(F*k,t);q.frequency.exponentialRampToValueAtTime(Q[i]*k,t+L*.8)}o.connect(q);if(an)an.connect(q)})};
 const tin=(t,v,f,d=.22)=>{for(const[k,a]of[[1,1],[1.480,.7],[2.130,.8],[3.370,.5],[4.910,.3]])osc("sine",f*k,t,d+.03,ping(v*a*.5,t,d*(1.200-k*.15),.002,dry,wet));noise(t,.05,v*.7,4200,{q:.7})};
 const bubble=(t,v,f,d=.075,up=2)=>{const o=osc("sine",f,t,d+.03,ping(v,t,d,.008));o.frequency.exponentialRampToValueAtTime(f*up,t+d)};
 const thud=(t,v,f=70,d=.22)=>{const o=osc("sine",f*2.200,t,d+.03,ping(v,t,d,.004,dry));o.frequency.exponentialRampToValueAtTime(f,t+.06);noise(t,.03,v*.3,900,{q:.8})};
 const crash=(t,v,d=1.100)=>{noise(t,d,v,6500,{ty:"highpass",q:.4,room:1,a:.003});noise(t,d*.6,v*.8,3300,{q:.5,a:.003});for(const f of[2093,3217,4709])osc("triangle",f,t,d*.6,ping(v*.07,t,d*.5,.003))};
 const chimeAt=(t,m,v,d=1.200)=>{const f=N_(m);osc("sine",f,t,d+.03,ping(v,t,d,.003));osc("sine",f*2.760,t,.5,ping(v*.35,t,.4,.002));osc("sine",f*5.400,t,.2,ping(v*.14,t,.15,.002))};
 return{K,C,X,dry,wet,amp,flt,osc,ping,hold,bend,noise,shake,pluck,strum,reed,silk,fiddle,whistle,vibes,glass,vox,tin,bubble,thud,crash,chimeAt};
};

/* ---------- how each creature plays a tune: note number, time, length, loudness ---------- */
const PLAYS={
 raccoons(E,m,t,d,v){[0,.025,.045].forEach((x,i)=>{const f=N_(m-[0,5,9][i])*(1+[.004,-.007,.009][i]),g=E.hold(v*[1,.55,.45][i],t+x,.02,d,.06),b=E.flt("bandpass",[1150,1500,1900][i],1.100,g),o=E.osc("square",f*.9,t+x,d+.1,b);o.frequency.exponentialRampToValueAtTime(f,t+x+.05);E.shake(o.detune,t+x,d+.1,31,45)})},
 vampire(E,m,t,d,v){E.pluck("cembalo",m,t,v*1.500,max(d,.3));E.pluck("cembalo",m+12,t+.004,v*.8,max(d,.3));if(d>.5)E.osc(E.X.pipe,N_(m-12),t,d+.2,E.hold(v*.4,t,.05,d,.12))},
 ghost(E,m,t,d,v){const f=N_(m),g=E.hold(v*1.150,t,.09,d,.25),o=E.osc("sine",f*.9,t,d+.3,g);o.frequency.exponentialRampToValueAtTime(f,t+min(.16,d*.6+.02));E.shake(o.frequency,t,d+.3,5,f*.022,.05);E.osc("triangle",f*2.003,t,d+.3,E.hold(v*.1,t,.12,d,.25));E.noise(t,min(.5,d+.1),v*.12,f*2,{q:5,a:.1,room:1})},
 robot(E,m,t,d,v){const g=E.hold(v*.42,t,.004,d*.75,.02),b=E.flt("lowpass",5200,.4,g);E.osc("square",N_(m),t,d+.05,b);E.osc("square",N_(m+(d>.4?7:12)),t+.05,max(.03,d*.75),E.hold(v*.12,t+.05,.004,max(.02,d*.6),.02))},
 mermaid(E,m,t,d,v){const f=N_(m),g=E.ping(v*1.400,t,max(.35,d),.012),o=E.osc("sine",f*.55,t,max(.4,d+.1),g);o.frequency.exponentialRampToValueAtTime(f,t+.07);E.shake(o.frequency,t,max(.4,d+.1),4,f*.012,.08);E.bubble(t+.02,v*.35,f*2,.05,1.700)},
 traveller(E,m,t,d,v){const L=min(.42,max(.16,d));E.pluck("piano",m,t,v*1.900,L,{back:1});if(d>.5)E.pluck("piano",m,t+L,v*1.100,d-L)},
 alien(E,m,t,d,v){const f=N_(m),g=E.hold(v*1.500,t,.02,d,.09),b=E.flt("bandpass",600,2.600,g),o=E.osc("sawtooth",f*1.120,t,d+.12,b);o.frequency.exponentialRampToValueAtTime(f,t+.07);b.frequency.setValueAtTime(500,t);b.frequency.exponentialRampToValueAtTime(2300,t+min(.16,d*.6+.02));b.frequency.exponentialRampToValueAtTime(900,t+d+.03);E.shake(o.frequency,t,d+.12,7.500,f*.03,.06)},
 moon(E,m,t,d,v){E.glass(m,t,max(.5,d),v*.7,.1);E.chimeAt(t,m+12,v*.35,1.400)},
 scarecrow(E,m,t,d,v){E.pluck("banjo",m-12,t,v*1.800,max(.25,d),{wob:.012,slide:.97});if(d>.4){E.pluck("banjo",m-5,t+.11,v*.7,.3,{wob:.012});E.pluck("banjo",m,t+.22,v*.8,.3,{wob:.012})}E.noise(t,.04,v*.35,6500,{q:.7})},
 bees(E,m,t,d,v){for(const[k,x,a]of[[1,0,1],[1.007,.02,.7],[.993,.035,.7]]){const f=N_(m-12)*k,g=E.hold(v*.55*a,t+x,.05,d,.1),am=E.amp(.72,g),b=E.flt("lowpass",2300,.7,am),o=E.osc("sawtooth",f*1.060,t+x,d+.2,b);o.frequency.exponentialRampToValueAtTime(f,t+x+.09);E.shake(am.gain,t+x,d+.2,24+k*3,.28)}}
};

/* ---------- the bossa ---------- */
/* name: [bass, fifth, guitar notes, colour note for when hearts are warm, cello note] */
const CHD={C9:[36,43,[55,59,62,64],69,52],Am9:[45,40,[55,59,60,64],71,55],F9:[41,36,[57,60,64,67],71,57],Fm6:[41,36,[56,60,62,67],72,56],Em7:[40,47,[55,59,62,64],66,55],A7:[45,40,[55,58,61,65],67,55],Dm9:[38,45,[53,57,60,64],67,53],G13:[43,38,[53,57,59,64],69,53],G7b:[43,38,[53,56,59,62],68,53],C6:[36,43,[52,57,62,67],71,52],
 Fm9:[41,36,[56,60,63,67],70,56],Bb13:[46,41,[56,60,62,67],72,56],Eb9:[39,46,[55,58,62,65],72,55],Cm9:[36,43,[55,58,62,63],65,55],Ab9:[44,39,[55,58,60,63],70,60],Db9:[37,44,[53,59,63,67],65,59]};
const Aa=[["C9"],["Am9"],["F9"],["Fm6"],["Em7"],["A7"],["Dm9"],["G13","G7b"]],Ab=[...Aa.slice(0,6),["Dm9","G7b"],["C6"]],Bb_=[["Fm9"],["Bb13"],["Eb9"],["Cm9"],["Ab9"],["Db9"],["Dm9"],["G13","G7b"]],SONG=[...Aa,...Ab,...Bb_,...Ab],INTRO=[["C9"],["Db9"],["C9"],["G13","G7b"]];
/* the tune: beat, note, length in beats. One bar per line */
const tA=[[[.5,76,.5],[1,74,.5],[1.500,76,1],[2.500,71,1.400]],
 [[.5,74,.5],[1,72,.5],[1.500,74,1],[2.500,69,1.400]],
 [[.5,72,.5],[1,71,.5],[1.500,72,1],[2.500,67,1.400]],
 [[.5,68,.5],[1,67,.5],[1.500,68,.5],[2,72,.5],[2.500,74,1.300]],
 [[.5,74,.5],[1,76,.5],[1.500,79,1],[2.500,78,.5],[3,76,.5],[3.500,74,.5]],
 [[0,77,1.500],[1.500,76,.5],[2,73,.5],[2.500,70,1.300]],
 [[.5,69,.5],[1,72,.5],[1.500,76,1],[2.500,74,.5],[3,72,.5],[3.500,69,.5]],
 [[0,71,1.500],[1.500,69,.5],[2,68,.5],[2.500,67,1.200]]];
const tA2=[...tA.slice(0,6),[[.5,69,.5],[1,72,.5],[1.500,76,.5],[2,77,.5],[2.500,74,.5],[3,71,.5],[3.500,68,.5]],[[0,67,.5],[.5,72,1.800]]];
const tB=[[[0,72,2.500],[2.500,70,.5],[3,68,.5],[3.500,67,1.900]],
 [[1.500,65,.5],[2,74,1.800]],
 [[0,70,2.500],[2.500,72,.5],[3,74,.5],[3.500,77,.5]],
 [[0,75,1.500],[1.500,74,.5],[2,67,1.800]],
 [[0,72,2.500],[2.500,70,.5],[3,72,.5],[3.500,75,.5]],
 [[0,79,1.500],[1.500,77,.5],[2,75,.5],[2.500,71,1.300]],
 [[.5,69,.5],[1,71,.5],[1.500,72,.5],[2,74,.5],[2.500,76,.5],[3,77,.5],[3.500,78,.5]],
 [[0,79,2.200],[2.500,77,.5],[3,74,.5],[3.500,71,.5]]];
const TUNE=[...tA,...tA2,...tB,...tA2];
/* right-hand patterns for the guitar, two bars each. Hits on 3.500 already belong to the next chord */
const COMP=[[[0,1,2.500,3.500],[1,2.500]],[[0,1.500,3],[1,2.500,3.500]],[[.5,1.500,3],[.5,1.500,2.500]],[[0,1.500,2.500],[.5,1.500,3]]],CLAVE=[[0,1.500,3],[1,2.500]];
/* who carries the tune: [first A, second A, B, last A], a different deal every time round */
const DEAL=[["reed","reed","reed","reed"],["guitar","reed","whistle","reed"],["rest","whistle","reed","both"],["reed","guitar","fiddle","both"]];
const pcs=c=>new Set([c[0],...c[2],c[3]].map(n=>n%12));
const under=(m,c)=>{const s=pcs(c);for(let n=m-3;n>m-10;n--)if(s.has((n+120)%12))return n;return m-12};

/* what the band is doing right now, so the noises can join in */
const st={tint:null,bars:0,fiddle:0,shown:0,rollG:null};let live=null,heard=[],duckTo=1,duckEnd=0;
const note=(t0,c)=>{heard.push([t0,c]);if(heard.length>12)heard.shift()};
const chordNow=(ahead=0)=>{let c="C9";if(A)for(const[a,k]of heard)if(a<=A.currentTime+ahead+.03&&a>A.currentTime-4)c=k;return CHD[c]};
/* the band steps back to `to` for some seconds, then comes in again */
const duck=(to,secs,back=.18)=>{if(!A||!live||live.C!==A)return;const n=A.currentTime;if(n<duckEnd&&to>duckTo&&n+secs<duckEnd)return;duckTo=to;duckEnd=n+secs;const p=live.main.gain;p.cancelScheduledValues(n);p.setTargetAtTime(to,n,.018);p.setTargetAtTime(1,n+secs,back)};
const warm=()=>cl((+D.heart||0)/100);
const ramp=(x,a,b)=>cl((x-a)/(b-a));

/* a band: its own volume knob in front of its own room */
const stand=(C,dest)=>{const main=C.createGain(),soft=C.createGain();soft.gain.value=.7;main.connect(soft);soft.connect(dest);const K=rack(C,main),me={C,main,lp:K.lp};live=me;heard=[];duckTo=1;duckEnd=0;return{K,me,E:orchestra(K),stop(){if(live===me)live=null;main.disconnect();if(typeof car=="undefined"||!car||car.id!=="dates")hush()}}};

/* the main band. o.now: no introduction. o.samba: the party version. o.vamp: only the first four chords */
const bossa=(C,dest,o={})=>{
 lend();const S=stand(C,dest),E=S.E,{K}=S;let pat=COMP[0];
 const tune=(who,m,t,d,v)=>{
  if(who=="reed")E.reed(m,t,d,v);else if(who=="both"){E.reed(m,t,d,v*.85);E.whistle(m+12,t+.01,d,v*.28)}
  else if(who=="whistle")E.whistle(m,t,d,v*.95);else if(who=="fiddle")E.fiddle(m,t,d,v*.8);
  else if(who=="guitar"){E.pluck("nylon",m,t,v*2.300,max(d,.25));if(d>.6)E.pluck("nylon",m-12,t+.006,v*.9,d)}
  else if(isKey(PLAYS,who))PLAYS[who](E,m,t,d,v);
 };
 function bar(i,t0){
  const at=b=>t0+b*BEAT+(b%1?.009:0),h=o.samba?1:warm(),intro=!o.now&&i<4,j=max(0,o.now?i:i-4),k=o.vamp?j%4:j%32,turn=floor(j/32),deal=DEAL[o.samba?3:turn%4],form=intro?INTRO[i]:SONG[k],nx=intro?(i<3?INTRO[i+1]:SONG[0]):o.vamp?SONG[(k+1)%4]:SONG[(k+1)%32],ch=form.map(n=>CHD[n]),on=b=>ch[b>=2&&ch[1]?1:0],next=CHD[nx[0]],odd=j%2;
  form.forEach((n,x)=>note(t0+x*2*BEAT,n));
  /* bass: long, short, long, and a step into the next bar */
  const low=(m,b,d,v)=>{const g=E.hold(v,at(b),.014,d*BEAT*.9,.07,K.bus),f=E.flt("lowpass",1100,.6,g);f.frequency.setValueAtTime(1300,at(b));f.frequency.exponentialRampToValueAtTime(420,at(b)+.2);E.osc("triangle",N_(m),at(b),d*BEAT+.1,f);const q=E.amp(.3,f);E.osc("sawtooth",N_(m),at(b),d*BEAT+.1,q)};
  const c0=on(0),c2=on(2),fifth=random()<.3?c0[1]+(c0[1]<40?12:0):c0[1];low(c0[0],0,1.400,.2);low(ch[1]?c0[0]:fifth,1.500,.42,.14);low(ch[1]?c2[0]:fifth,2,1.400,.18);low(random()<.35?next[0]-1:next[0],3.500,.42,.13);
  /* guitar */
  if(j%8==0||random()<.12)pat=pick(COMP);const hits=pat[odd];hits.forEach((b,x)=>{const c=b>=3.500?next:on(b),n=[...c[2]];if(h>.45)n.push(c[3]);const gap=(hits[x+1]??4.500)-b;E.strum("nylon",n,at(b)+random()*.006,(b%1?.088:.1)*(intro?1.150:1)*(n.length>4?.92:1),min(gap*BEAT*.92,.75),.009+random()*.005)});
  E.pluck("nylon",c0[0]+12,at(0),.12,.8);E.pluck("nylon",(ch[1]?c2[0]:c0[1])+12,at(2),.1,.75);
  /* brushes: two sweeps, taps on the clave, a shaker that breathes */
  if(!intro||i>1){for(const b of[0,2]){E.noise(at(b),BEAT*1.900,.022,2600,{q:.7,f1:4600,a:BEAT*.9})}
   for(const b of CLAVE[odd]){E.noise(at(b),.09,.05,2300,{q:.9});E.osc("triangle",1720,at(b),.05,E.ping(.02,at(b),.03,.001,K.bus))}
   for(let b=0;b<4;b+=.5)E.noise(at(b),b%1?.075:.04,(b%1?.02:.012)*(o.samba?1.700:1),7800,{ty:"highpass",q:.4})}
  if(o.samba){for(let b=0;b<4;b+=.25)if([1,0,.4,1,.3,.8,0,1][(b*4)%8])E.noise(at(floor(b*2)/2)+(b*2%1?BEAT*.25:0),.04,.022,5200,{q:1.500});for(const b of[1,3])E.thud(at(b),b==3?.17:.12,b==3?62:74,.3);[[0,81],[.5,81],[1.500,76],[2.500,81],[3,76]].forEach(([b,m])=>{if(!odd||b!=.5)E.osc("triangle",N_(m+12),at(b),.14,E.ping(.02,at(b),.1,.002))})}
  else if(!intro)E.thud(at(0),.07,60,.16),E.thud(at(1.500),.035,60,.12),E.thud(at(2),.06,60,.16);
  if(intro)return;
  /* the heart: strings, then a cello line, then sparkles */
  const s1=ramp(h,.2,.75),s2=ramp(h,.78,.95);
  if(s1>0)ch.forEach((c,x)=>{const t=at(x*2),L=(ch[1]?2:4)*BEAT;for(const m of[c[2][1],c[2][3],c[2][0]+12,...(h>.7?[c[2][2]+12]:[])])E.silk(m,t,L*.94,.016+.022*s1,{a:.28,r:.4,cut:1500+900*s1})});
  if(s2>0){ch.forEach((c,x)=>E.silk(c[4],at(x*2),(ch[1]?2:4)*BEAT*.95,.05*s2,{a:.12,r:.25,cut:1300}));const c=on(0),up=[...c[2],c[3]].map(m=>m+24).sort((a,b)=>a-b);if(j%2==1)up.forEach((m,x)=>E.pluck("harp",m,at(3)+x*BEAT*.25,.035*s2,.8))}
  /* the tune */
  if(st.tint&&--st.bars<0)st.tint=null;if(st.fiddle>0)st.fiddle--;
  const sec=floor(k/8),who=st.fiddle>0?"fiddle":st.tint||deal[sec]||"reed",last=k==15||k==31;
  if(who=="rest"){if(k%2)for(const[b,m]of[[1.500,78],[2,79]])E.vibes(m,at(b),.035)}
  else for(const[b,m,d]of TUNE[o.vamp?j%8:k]){const t=at(b),L=d*BEAT*(d>.6?.95:.86),v=(b%1?.105:.112)*(m>76?.92:1);
   tune(who,m,t,L,v);
   if(turn&&!st.tint&&d>=1&&b&&random()<.28)tune(who=="both"?"reed":who,m-1,t-.075,.05,v*.6);
   if(h>.6&&!st.tint&&d>=.5){const n=under(m,on(b)),q=ramp(h,.6,.85);who=="reed"||who=="both"?E.reed(n,t+.008,L,v*.5*q,{cut:2400,det:4}):E.reed(n,t+.012,L,v*.36*q,{cut:1900,det:4})}}
  if(last&&!st.tint)for(const[b,m,v]of[[2.500,78,.04],[3,79,.05]])E.vibes(m,at(b),v);
  if(k%8==7&&!last&&h>.3)[...on(2)[2]].map(m=>m+12).forEach((m,x)=>E.pluck("nylon",m,at(2.500+x*.33),.07,.4));
 }
 return{bar,lp:K.lp,len:BEAT*4,stop:S.stop};
};

/* ---------- the other tunes. Each is one constant function so musicSwap can tell them apart ---------- */
const tick_=(E,t,v,hi)=>{E.noise(t,.02,v,hi?3600:2700,{q:4,room:1});E.osc("triangle",hi?1480:1180,t,.05,E.ping(v*.35,t,.03,.001))};
const crunch_=(E,t,v=1)=>{E.noise(t,.03,.3*v,2600,{q:.8,room:1,a:.001});E.osc("square",310,t,.03,E.ping(.05*v,t,.02,.001));for(let i=0;i<9;i++)E.noise(t+.035+i*.017+random()*.01,.014+random()*.018,(.2-.015*i)*v,1700+random()*3200,{q:1.300,a:.001,room:i%3==0});for(let c=0;c<3;c++)for(let i=0;i<4;i++)E.noise(t+.42+c*.27+i*.026+random()*.012,.016,(.085-.02*c)*v,1100+random()*1400,{q:1.500,a:.001})};
const chair_=(E,t,v)=>{let x=0;for(let i=0;i<22;i++){const g=E.ping(v,t+x,.02,.001),b=E.flt("bandpass",820+i*22,7,g);E.osc("sawtooth",150,t+x,.03,b);x+=.034-.0009*i+random()*.004}};
const tunes={
 silence:(C,dest)=>{const S=stand(C,dest),E=S.E;return{lp:S.K.lp,len:4,stop:S.stop,bar(i,t){
  for(let b=0;b<4;b++)tick_(E,t+b,.16,b%2==0);E.noise(t,3.990,.006,900,{q:.4,a:1.500});
  const q=i%4;if(q==0)crunch_(E,t+1.560,.85);if(q==1){chair_(E,t+1.450,.05);chair_(E,t+2.600,.035)}
  if(q==2){E.reed(64,t+1.400,.5,.05,{a:.2,slide:1.060,cut:1500});E.reed(63,t+1.950,.35,.035,{a:.05,cut:1100,slide:1.050})}
  if(q==3){E.vox(170,t+1.500,.09,.09,{a:"a",b:"o",air:.7});E.vox(150,t+1.680,.12,.09,{a:"a",b:"m",air:.6})}}}},
 guess:(C,dest)=>{const S=stand(C,dest),E=S.E,R=[[48,0],[55,1],[51,2],[53,3],[54,3.500]],R2=[[55,0],[54,1],[53,2],[50,3],[47,3.500]];return{lp:S.K.lp,len:BEAT*4,stop:S.stop,bar(i,t){
  const at=b=>t+b*BEAT,up=floor(i/4)%3,odd=i%2;note(t,odd?"G7b":"Cm9");
  for(const[m,b]of odd?R2:R){E.pluck("pizz",m+(up==1?1:0),at(b),.3,.3);E.pluck("pizz",m-12+(up==1?1:0),at(b),.2,.3)}
  for(let b=0;b<4;b++)tick_(E,at(b),.07,b%2==0);for(const b of[.5,1.500,2.500,3.500])E.noise(at(b),.05,.03,6500,{ty:"highpass",q:.4});
  if(i%2==1){E.vibes(78+(up==1?1:0),at(2.500),.07);E.vibes(79+(up==1?1:0),at(3),.085)}
  if(i%4==2)[[.5,75],[1,74],[1.500,75],[2.500,67]].forEach(([b,m])=>E.pluck("pizz",m+(up==1?1:0),at(b),.26,.25));
  if(i>3)for(const m of odd?[59,65,68]:[60,63,67])E.silk(m+(up==1?1:0),t,BEAT*3.800,.022,{a:.5,r:.2,cut:1500});
  if(i>7)for(let b=0;b<4;b+=.5)E.thud(at(b),b%1?.03:.06,60,.1)}}},
 reveal:(C,dest)=>{const B=bossa(C,dest,{now:1,vamp:1}),me=live,E=orchestra({C,X:boxOf(C),bus:me.main,wet:me.main}),born=st.shown;let j=0;return{lp:B.lp,len:BEAT*4,stop:B.stop,bar(i,t){
  if(st.shown!==born)return B.bar(j++,t);const L=BEAT*4,g=E.amp(0,me.main),s=C.createBufferSource();s.buffer=E.X.roll;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(min(.3,.14+i*.05),t+(i?.04:1));g.gain.setValueAtTime(min(.3,.14+i*.05),t+L);g.gain.linearRampToValueAtTime(0,t+L+.04);s.connect(E.flt("highpass",150,.5,g));s.start(t,(i*L)%1);s.stop(t+L+.06);
  for(const m of[55,56,62])E.silk(m,t,L,.018,{a:.4,r:.3,cut:1100+i*200});E.thud(t,.12,58,.3);E.thud(t+BEAT*2,.1,58,.3)}}},
 match:(C,dest)=>bossa(C,dest,{now:1,samba:1}),
 last:(C,dest)=>{const B=.44,S=stand(C,dest),E=S.E,F=["C9","Am9","F9","Fm6","Em7","A7",["Dm9","G7b"],"C6"],G=["Fm9","Bb13","Eb9","Cm9","Ab9","Db9","Dm9","G7b"],FORM_=[...F,...G,...F];
  const W=[[[0,76,1],[1,74,.5],[1.500,76,.5],[2,71,1]],[[0,74,1],[1,72,.5],[1.500,74,.5],[2,69,1]],[[0,72,1],[1,71,.5],[1.500,72,.5],[2,67,1]],[[0,68,1],[1,67,.5],[1.500,68,.5],[2,74,1]],[[0,79,2],[2,78,.5],[2.500,76,.5]],[[0,77,1.500],[1.500,76,.5],[2,73,1]],[[0,74,1],[1,77,1],[2,71,1]],[[0,72,2.700]]],
   Q=[[[0,72,2],[2,68,1]],[[0,67,1],[1,65,.5],[1.500,67,.5],[2,74,1]],[[0,70,2],[2,74,1]],[[0,75,1],[1,74,1],[2,67,1]],[[0,72,2],[2,75,1]],[[0,79,1],[1,77,.5],[1.500,75,.5],[2,71,1]],[[0,69,.5],[.5,71,.5],[1,72,.5],[1.500,74,.5],[2,76,.5],[2.500,78,.5]],[[0,79,2],[2,71,1]]],LINES=[...W,...Q,...W];
  return{lp:S.K.lp,len:B*3,stop:S.stop,bar(i,t){const k=i<2?i%2:(i-2)%24,f=[].concat(i<2?["C9","G13"][i]:FORM_[k]),cs=f.map(n=>CHD[n]),at=b=>t+b*B,c=cs[0],e=cs[1]||c,turn=floor(max(0,i-2)/24);f.forEach((n,x)=>note(at(x*2),n));
   E.pluck("nylon",c[0]+12,at(0),.17,1.100);const g=E.hold(.13,at(0),.02,B*2.300,.2,S.K.bus);E.osc("triangle",N_(c[0]),at(0),B*2.300+.25,g);
   for(const b of[1,2])E.strum("nylon",(b==2?e:c)[2],at(b),.075,B*.8,.014);E.noise(at(1),.12,.022,2600,{q:.8});E.noise(at(2),.16,.026,2600,{q:.8,f1:4200,a:.05});
   if(i<2)return;for(const m of[c[2][1],c[2][3],c[2][0]+12])E.silk(m,at(0),B*2.850,.028,{a:.4,r:.5,cut:1500});
   const duo=turn%2==0?k>=16:k>=8;for(const[b,m,d]of LINES[k]){const L=d*B*.95;k>=8&&k<16&&turn%2==0?E.fiddle(m,at(b),L,.085):E.reed(m,at(b),L,.1,{det:11,a:.05});if(duo&&d>=.5)E.reed(under(m,b>=2?e:c),at(b)+.01,L,.05,{cut:2200,det:5})}
   if(k%8==7)[0,2,3].map((x,q)=>E.vibes(c[2][x]+24,at(1+q*.5),.035,1.400))}}}
};

/* ---------- single sounds ---------- */
let fx=null,shots=[];
/* every sound effect gets its own little pair of knobs, so hush() can stop the lot */
const shot=(len,f)=>{if(!A||!level)return;if(!fx||fx.C!==A)fx=rack(A,out);const n=A.currentTime;shots=shots.filter(s=>s.end>n);const d=A.createGain(),w_=A.createGain();d.connect(fx.bus);w_.connect(fx.wet);const s={d,w:w_,end:n+len+1.500};shots.push(s);f(orchestra(fx,d,w_),n+.012);return s};
const fade=s=>{const n=A.currentTime;for(const g of[s.d,s.w]){g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,.025)}};
function hush(){if(A&&shots.length)shots.forEach(fade);shots=[];st.rollG=null;st.tint=null;st.fiddle=0;st.quiet=0}
/* the hook, as [eighth, note, eighths long] */
const HOOK=[[0,76,1],[1,74,1],[2,76,1],[3,71,2],[5,74,1],[6,72,1],[7,74,1],[8,69,2]];

/* ten tiny signatures */
const MOTIF={
 raccoons:[1.100,(E,t)=>{for(const x of[0,.05,.085,.17,.2,.235,.33,.36])E.noise(t+x,.05+random()*.03,.2,900+random()*2600,{q:1.600,a:.003});E.tin(t+.12,.22,590,.2);E.tin(t+.29,.2,760,.26);[[.46,1250],[.56,1500],[.63,1120],[.74,1700]].forEach(([x,f])=>{const g=E.ping(.17,t+x,.085,.01),b=E.flt("bandpass",f*1.600,1.500,g),o=E.osc("sawtooth",f*.6,t+x,.11,b);E.bend(o.frequency,t+x,[[.03,f],[.09,f*.7]])})}],
 vampire:[1.700,(E,t)=>{const org=(ns,x,d,v)=>ns.forEach(m=>E.osc(E.X.pipe,N_(m),t+x,d+.25,E.hold(v,t+x,.012,d,.2)));org([56,60,65],0,.16,.07);org([55,59,62,65],.3,.7,.075);for(let i=0;i<9;i++)E.noise(t+.72+i*.052,.042,.13-.011*i,1100+i*90,{q:1.300,a:.012,room:1})}],
 ghost:[2.200,(E,t)=>{for(const[x,v]of[[0,.16],[.26,.06],[.52,.03]]){const g=E.hold(v,t+x,.22,.95,.5),o=E.osc("sine",392,t+x,1.500,g);E.bend(o.frequency,t+x,[[.45,784],[.8,740],[1.450,494]]);E.shake(o.frequency,t+x,1.500,5.200,14,.2)}E.noise(t,1.300,.05,1500,{q:3,f1:700,a:.5,room:1})}],
 robot:[1.050,(E,t)=>{[60,67,72,76,79].forEach((m,i)=>E.osc("square",N_(m),t+i*.065,.07,E.hold(.075,t+i*.065,.003,.045,.012)));const g=E.hold(.05,t,.35,.5,.12),o=E.osc("sawtooth",70,t,.64,E.flt("lowpass",1400,3,g));o.frequency.exponentialRampToValueAtTime(420,t+.5);for(const x of[.66,.8])E.osc("square",N_(84),t+x,.09,E.hold(.075,t+x,.003,.055,.012))}],
 mermaid:[1.150,(E,t)=>{[[0,420],[.09,560],[.15,500],[.27,760],[.33,900]].forEach(([x,f])=>E.bubble(t+x,.19,f,.07,1.900));E.noise(t+.46,.17,.24,480,{q:4,f1:1500,a:.05});E.noise(t+.64,.09,.16,1300,{q:4,f1:600,a:.02});E.bubble(t+.84,.2,1250,.04,1.500)}],
 traveller:[1.800,(E,t)=>{[0,.24,.43,.575,.68,.75,.8,.835].forEach((x,i)=>tick_(E,t+x,.17,i%2==0));const g=E.amp(0,E.dry,E.wet),o=E.osc("triangle",300,t+.5,.62,g);g.gain.setValueAtTime(0,t+.5);g.gain.linearRampToValueAtTime(.03,t+.8);g.gain.linearRampToValueAtTime(.15,t+1.080);g.gain.linearRampToValueAtTime(0,t+1.100);o.frequency.exponentialRampToValueAtTime(1500,t+1.100);E.chimeAt(t+1.110,84,.14,.6)}],
 alien:[1.350,(E,t)=>{const g=E.hold(.13,t,.03,.62,.07),o=E.osc("sine",500,t,.75,g),m=E.osc("sine",11,t,.75,E.amp(170,o.frequency));m.frequency.linearRampToValueAtTime(17,t+.68);o.frequency.exponentialRampToValueAtTime(1050,t+.66);E.chimeAt(t+.76,88,.15,.5);E.chimeAt(t+.95,84,.15,.8)}],
 moon:[4,(E,t)=>{const c=chordNow();[[c[2][0]+12,0],[c[2][3]+12,.14],[c[2][1]+24,.3],[c[3]+12,.5]].forEach(([m,x],i)=>E.glass(m,t+x,1.900-x,.07-i*.008,.5))}],
 scarecrow:[1.500,(E,t)=>{for(let i=0;i<20;i++)E.noise(t+i*.021+random()*.016,.022,.09+random()*.09,4200+random()*4200,{q:1.600,a:.002});chair_(E,t+.42,.07);E.pluck("banjo",67,t+1.080,.26,.42,{wob:.03,slide:.95})}],
 bees:[2,(E,t)=>{const c=chordNow(),n=[c[2][0],c[2][1],c[2][3],c[2][0]+12];n.forEach((m,i)=>{const x=i*.13,d=1.350-x;PLAYS.bees(E,m+12,t+x,d,.085)})}]
};

/* the big ones: the coat comes off. e is an eighth note */
const FANFARE={
 raccoons:[3.300,(E,t)=>{const e=.15;for(const[b,m,l]of HOOK)PLAYS.raccoons(E,m,t+b*e,l*e*.85,.12);[0,2,4,6,8].forEach((b,i)=>{E.thud(t+b*e,.26,i%2?82:62,.16);E.reed([48,43,45,40,43][i],t+b*e,.1,.11,{cut:1200});if(i%2)E.tin(t+(b+1)*e,.15,700,.12)});[72,76,79].forEach(m=>PLAYS.raccoons(E,m,t+11*e,.55,.075));E.tin(t+11*e,.3,520,.5);let x=0;for(let i=0;i<17;i++){E.tin(t+13.500*e+x,.12*(1-i/19),880,.06);x+=.095*.87**i+.012}MOTIF.raccoons[1](E,t+2.500)}],
 vampire:[3.900,(E,t)=>{const e=.15,org=(ns,x,d,v)=>ns.forEach(m=>E.osc(E.X.pipe,N_(m),t+x,d+.4,E.hold(v,t+x,.015,d,.35)));org([36,48,60,63,68],0,.34,.055);[[3,75],[4,74],[5,75],[6,70],[8,74],[9,72],[10,74],[11,68]].forEach(([b,m])=>{PLAYS.vampire(E,m,t+b*e,e*(b==6||b==11?1.700:.9),.1);if(b!=6&&b!=11)E.pluck("cembalo",m-24,t+b*e,.12,.2)});org([43,53,59,62,68],13.500*e,.62,.05);for(let i=0;i<8;i++)E.noise(t+2.050+i*.05,.04,.1,1200+i*90,{q:1.300,a:.012,room:1});E.noise(t+2.740,.15,.24,500,{q:3,f1:1900,a:.1});E.bubble(t+2.900,.2,700,.05,.5);[60,64,67,72].forEach((m,i)=>E.pluck("cembalo",m,t+3.080+i*.03,.17,.7))}],
 ghost:[4.300,(E,t)=>{[[0,76,.34],[.36,74,.22],[.6,76,.4],[1.020,71,.7],[1.850,74,.24],[2.110,76,.24],[2.370,78,.3],[2.680,79,1.100]].forEach(([x,m,d])=>{PLAYS.ghost(E,m,t+x,d,.13);PLAYS.ghost(E,m-12,t+x+.24,d,.035)});for(const m of[55,59,64])E.vox(N_(m),t+.1,1.600,.03,{a:"u",vib:.01,air:.35});for(const m of[55,60,64,67])E.vox(N_(m),t+2.300,1.700,.03,{a:"u",b:"o",vib:.01,air:.35});E.noise(t,1.700,.06,500,{q:2.500,f1:1700,a:.7,room:1});E.noise(t+1.900,2,.05,1700,{q:2.500,f1:500,a:.7,room:1});E.chimeAt(t+1.560,91,.12,.35);E.tin(t+1.690,.1,1900,.12)}],
 robot:[3.100,(E,t)=>{const e=.12;const g=E.hold(.06,t,.4,.5,.08),o=E.osc("sawtooth",50,t,.62,E.flt("lowpass",1800,3,g));o.frequency.exponentialRampToValueAtTime(700,t+.55);for(const[b,m,l]of HOOK){PLAYS.robot(E,m,t+.62+b*e,l*e*.9,.2);PLAYS.robot(E,m-24,t+.62+b*e,e*.4,.16)}for(let i=0;i<20;i++)E.osc("square",N_([72,76,79,84][i%4]),t+.62+i*e/2,.03,E.hold(.022,t+.62+i*e/2,.002,.018,.006));for(let i=0;i<5;i++){E.noise(t+.62+i*e*2,.03,.12,7000,{ty:"highpass",q:.5});E.thud(t+.62+i*e*2,.16,70,.09)}const z=.62+10.500*e;[72,76,79,84,88].forEach((m,i)=>PLAYS.robot(E,m,t+z+i*.05,.3,.18));for(const x of[.52,.66])E.osc("square",N_(96),t+z+x,.09,E.hold(.05,t+z+x,.003,.05,.012))}],
 mermaid:[3.900,(E,t)=>{[60,62,64,67,69,72,74,76,79,81,84,86,88].forEach((m,i)=>E.pluck("harp",m,t+i*.038,.13,.9));E.noise(t,1.300,.13,500,{q:.6,f1:2400,a:.6,room:1});const e=.17;for(const[b,m,l]of HOOK)PLAYS.mermaid(E,m,t+.55+b*e,l*e*.9,.15);[[0,48],[3,52],[5,45],[8,53]].forEach(([b,m])=>E.pluck("harp",m,t+.55+b*e,.18,.7));const z=.55+10.500*e;[48,55,64,67,71,74,79].forEach((m,i)=>E.pluck("harp",m,t+z+i*.045,.15,1.300));E.noise(t+z,1.200,.12,2600,{q:.5,f1:400,a:.35,room:1});for(let i=0;i<7;i++)E.bubble(t+z+.35+i*.07+random()*.03,.1,500+i*110,.06,1.800)}],
 traveller:[4,(E,t)=>{const e=.15;[...HOOK].reverse().forEach(([b,m,l],i)=>PLAYS.traveller(E,m,t+(10-b-l)*e,l*e,.11));for(let i=0;i<10;i++)tick_(E,t+i*e,.1,i%2==0);E.noise(t+1.250,.3,.16,300,{q:1,f1:5000,a:.26});E.chimeAt(t+1.560,79,.13,.5);[[0,76],[1,74],[2,76]].forEach(([b,m])=>{E.pluck("piano",m,t+1.750+b*e*.8,.26,.2);E.pluck("piano",[48,52,48][b],t+1.750+b*e*.8,.2,.14)});[[3,71],[4,74]].forEach(([b,m])=>PLAYS.robot(E,m,t+1.750+b*e*.8,.09,.2));for(const m of[48,60,64,67,72])E.pluck("piano",m,t+2.360,.17,1.100);tick_(E,t+2.900,.12,1);tick_(E,t+3.150,.12,0);E.pluck("piano",84,t+3.400,.2,.5)}],
 alien:[3.300,(E,t)=>{const e=.15;for(const[b,m,l]of HOOK){PLAYS.alien(E,m,t+b*e,l*e*.85,.1);PLAYS.alien(E,m-(b<5?9:8),t+b*e,l*e*.85,.045)}[[48,0],[55,2],[45,4],[52,6],[50,8],[43,9.500]].forEach(([m,b])=>E.pluck("pizz",m,t+b*e,.3,.25));for(const b of[1,3,5,7,9])E.noise(t+b*e,.05,.1,2400,{q:.8});const z=10.600*e;[["a",72,0],["a",76,.13],["a",79,.26],["i",84,.42]].forEach(([w,m,x],i)=>{E.vox(N_(m-12),t+z+x,i==3?.75:.11,.1,{a:w,k:1.150,vib:i==3?.014:0});E.vox(N_(m-5-(i==3?0:1)),t+z+x,i==3?.75:.11,.05,{a:w,k:1.150})});E.chimeAt(t+z+.42,96,.13,1);E.chimeAt(t+z+.6,100,.09,.8);const g=E.hold(.05,t+z+.5,.05,.75,.3),o=E.osc("sine",700,t+z+.5,1.150,g);E.osc("sine",13,t+z+.5,1.150,E.amp(120,o.frequency));o.frequency.exponentialRampToValueAtTime(1700,t+z+1.550)}],
 moon:[6.200,(E,t)=>{E.chimeAt(t,48,.2,3.500);E.chimeAt(t,60,.12,3);[60,67,71,74,76].forEach((m,i)=>E.glass(m,t+.15+i*.22,3.600-i*.2,.045,.8));[[1.100,76],[1.500,74],[1.900,76],[2.450,71],[3.200,79],[3.750,84]].forEach(([x,m])=>PLAYS.moon(E,m,t+x,.5,.1));for(const m of[48,55])E.silk(m,t+.4,3.600,.04,{a:1.300,r:1.200,cut:1200})}],
 scarecrow:[4.200,(E,t)=>{const e=.16;for(let i=0;i<14;i++)E.noise(t+i*.02+random()*.015,.022,.09+random()*.07,4500+random()*4000,{q:1.600,a:.002});HOOK.slice(0,6).forEach(([b,m,l])=>{PLAYS.scarecrow(E,m,t+.3+b*e,l*e,.12);if(b%2==0)E.pluck("banjo",b<5?48:45,t+.3+b*e,.16,.2)});E.pluck("banjo",61,t+.3+6*e,.2,.12,{wob:.04});const q=t+1.550;const g=E.ping(.18,q+.12,.14,.03),b=E.flt("bandpass",420,3,g),o=E.osc("sawtooth",190,q+.12,.2,b);E.bend(o.frequency,q+.12,[[.08,95],[.17,230]]);for(let i=0;i<2;i++)for(let j=0;j<3;j++)E.osc("sine",4300,q+.45+i*.24+j*.035,.03,E.ping(.045,q+.45+i*.24+j*.035,.02,.004));[[0,72],[1,74],[2,76],[3,72]].forEach(([k,m])=>PLAYS.scarecrow(E,m,q+1.050+k*.2,k==3?.7:.17,.08));for(const m of[48,55,64])E.pluck("banjo",m,q+1.650,.13,.7);for(let i=0;i<11;i++)E.noise(q+1.820+i*.085+random()*.04,.03,.07*(1-i/15),1500+random()*900,{q:1.500,a:.001,room:1})}],
 bees:[4.100,(E,t)=>{for(let i=0;i<9;i++){const f=N_(55)*(.8+random()*.5),g=E.hold(.03,t+random()*.05,.04,.55,.2),p=E.C.createStereoPanner?E.C.createStereoPanner():E.amp(1);p.pan&&p.pan.setValueAtTime(0,t)&&p.pan.linearRampToValueAtTime((i-4)/4.500,t+.5);p.connect(g);const b=E.flt("bandpass",900+i*130,.9,p),o=E.osc("sawtooth",f,t,.85,b);E.bend(o.frequency,t,[[.25,f*(1.600+random()*.5)],[.8,f*(.9+random()*.4)]]);E.shake(o.frequency,t,.85,19+random()*9,f*.05)}const e=.17,z=.8;for(const[b,m,l]of HOOK.slice(0,8)){PLAYS.bees(E,m,t+z+b*e,l*e*.9,.09);PLAYS.bees(E,under(m,b<5?CHD.C9:CHD.Am9),t+z+b*e,l*e*.9,.05)}const y=z+10.300*e;[60,64,67,71,76].forEach((m,i)=>PLAYS.bees(E,m+(i<2?0:0),t+y+i*.05,.95,.065));E.chimeAt(t+y+1.050,91,.1,.5)}],
 person:[3.200,(E,t)=>{const g=E.hold(.11,t,.02,.75,.1),b=E.flt("bandpass",900,1.300,g),o=E.osc("sawtooth",420,t,.9,b);E.bend(o.frequency,t,[[.1,470],[.8,150]]);E.shake(o.frequency,t,.9,27,22);E.vox(150,t+1.250,.09,.12,{a:"a",b:"o",air:.7});E.vox(135,t+1.420,.11,.12,{a:"a",b:"m",air:.6});for(const x of[1.950,2.250])E.noise(t+x,.04,.16,1500,{q:1.400,a:.001,room:1});E.reed(72,t+2.500,.3,.07);E.reed(67,t+2.500,.3,.05)}]
};
const secret_=k=>isKey(FANFARE,k)?k:"person";

/* ---------- the clue noises. The same whoever makes them, so they never give the game away ---------- */
const CLUE={
 hum:[1.200,(E,t)=>{const g=E.hold(.2,t,.18,.75,.25),b=E.flt("lowpass",900,1,g);E.osc("sawtooth",130.8,t,1.150,b,-5);E.osc("sawtooth",196,t,1.150,E.amp(.7,b),6);E.osc("triangle",392,t,1.150,E.amp(.35,b))}],
 rustle:[1.050,(E,t)=>{for(const s of[0,.46])for(let i=0;i<13;i++)E.noise(t+s+i*.025+random()*.012,.026,.11+.12*sin(PI*i/13),3000+random()*4000,{q:1.400,a:.002,room:i%4==0})}],
 flap:[1.050,(E,t)=>{for(const x of[0,.42]){E.noise(t+x,.13,.42,700,{q:.9,f1:260,a:.02,room:1});E.noise(t+x+.02,.1,.2,1900,{q:.8,f1:700,a:.015,room:1});E.noise(t+x+.17,.1,.13,1100,{q:.9,f1:500,a:.03})}}],
 waves:[1.700,(E,t)=>{E.noise(t,1.500,.24,500,{q:.5,f1:2900,a:.62,room:1});E.noise(t+.5,1,.1,4500,{ty:"highpass",q:.4,a:.3,room:1});E.bubble(t+.95,.05,700,.05,1.600)}],
 whisper:[1.150,(E,t)=>{const s=(x,k,a)=>{E.noise(t+x,.045,.24*a,1500*k,{q:2,a:.002});E.noise(t+x+.04,.13,.2*a,5600*k,{q:1.800,a:.02});E.noise(t+x+.17,.03,.28*a,3400*k,{q:1.400,a:.001})};s(0,1,1);s(.26,1.250,.8);s(.46,.85,1);s(.6,1.250,.75);s(.76,1,.9)}],
 tick:[1.100,(E,t)=>{for(const[x,h]of[[0,1],[.34,0],[.68,1]]){tick_(E,t+x,.42,h);E.osc("sine",h?2350:1900,t+x,.08,E.ping(.06,t+x,.06,.002))}}],
 chime:[1.700,(E,t)=>{E.chimeAt(t,86,.13,1);E.chimeAt(t+.07,93,.08,.9);const g=E.hold(.075,t+.22,.2,.65,.4),o=E.osc("sine",N_(81),t+.22,1.150,g);o.frequency.exponentialRampToValueAtTime(N_(79),t+1.100);E.shake(o.frequency,t+.22,1.150,6,9,.1);for(let i=0;i<5;i++)E.osc("sine",N_(98+[0,3,5,7,10][i]),t+.1+i*.075,.3,E.ping(.022,t+.1+i*.075,.25,.003))}],
 creak:[1.050,(E,t)=>{let x=0;for(let i=0;i<40&&x<.92;i++){const u=x/.92,g=E.ping(.2*(.5+.5*sin(PI*u)),t+x,.02,.001);E.osc("sawtooth",240,t+x,.03,E.flt("bandpass",620+520*u-260*u*u,6,g));x+=.042-.027*sin(PI*min(1,u*1.150))+random()*.003}}]
};

/* ---------- people. pitch: usual height, k: size of head ---------- */
const FOLK={poet:{p:112,k:.9},banker:{p:165,k:1},surfer:{p:140,k:.94},librarian:{p:215,k:1.080},aristocrat:{p:128,k:.88},influencer:{p:262,k:1.160}};
const REACT={
 laugh(E,t,p,k,who){
  if(who=="librarian"){E.noise(t,.2,.07,5200,{q:1.500,a:.05});for(let i=0;i<9;i++){const f=i%2?740:988,x=t+.26+i*.105;E.vox(f,x,.1,.12,{a:"a",k:1.200});E.osc("square",f*2,x,.1,E.hold(.018,x,.006,.07,.02));E.chimeAt(x,i%2?90:95,.035,.1)}E.vox(250,t+1.330,.1,.06,{a:"m"});return 1.500}
  const L={poet:[[0,1,.13],[.3,.8,.32]],banker:[[0,1,.09],[.25,1,.09],[.5,1,.09]],surfer:[[0,1.150,.15],[.2,1.060,.15],[.4,1,.16],[.62,.9,.28]],aristocrat:[[0,1.500,.12],[.16,1.300,.11],[.31,1.150,.1],[.5,.7,.12],[.68,.7,.1]],influencer:[[0,1.500,.07],[.09,1.650,.07],[.18,1.500,.07],[.27,1.650,.07],[.36,1.800,.2]]}[who];
  const w=who=="influencer"?"i":who=="aristocrat"?"o":who=="poet"?"e":"a";L.forEach(([x,f,d],i)=>E.vox(p*f,t+x,d,.13,{a:w,b:i==L.length-1&&who!="influencer"?"o":w,k,from:1.060,to:.92,air:who=="aristocrat"||who=="poet"?.5:.18}));if(who=="aristocrat")for(let i=0;i<8;i++)E.noise(t+.7+i*.03,.04,.05,3000+random()*3000,{q:1,a:.01});return L.at(-1)[0]+.4},
 gasp(E,t,p,k){E.noise(t,.24,.1,900*k,{q:1.500,f1:2600*k,a:.17});E.vox(p*1.700,t+.2,.16,.1,{a:"a",b:"o",k,from:.8,air:.4});return .5},
 huff(E,t,p,k){E.vox(p*.95,t,.12,.12,{a:"m",k,from:1.100});E.noise(t+.14,.26,.12,1700*k,{q:1,f1:700*k,a:.04});E.vox(p*.8,t+.42,.2,.11,{a:"m",b:"u",k,to:.8});return .8},
 hmm(E,t,p,k){E.vox(p,t,.2,.13,{a:"m",k,to:.94});E.vox(p*1.060,t+.24,.36,.13,{a:"m",k,to:1.340,vib:.008});return .8},
 aww(E,t,p,k){E.vox(p*1.350,t,.62,.13,{a:"a",b:"o",k,from:.86,to:.72,vib:.012,air:.15});return .9}
};
const folk=(who,dflt="poet")=>isKey(FOLK,who)?who:dflt;

/* ---------- voices: called about thirteen times a second while a line is typed ---------- */
/* n counts syllables since the last pause, so a voice can have its own tune and its own patience */
const speaks=f=>{let n=0,last=-9;return p=>{if(!A||!level)return;const now_=A.currentTime;if(now_-last>.45||now_<last)n=0;last=now_;p=cl(+p||160,55,900);try{f(p,n++)}catch(e){console.error(e)}}};
const V=(len,f)=>shot(len,f),any=(...l)=>pick(l);
const voices={
 /* a sigh with words in it: slow, falling, breathy */
 poet:speaks((p,n)=>{if(n%3)return;const k=n/3;V(.4,(E,t)=>{E.vox(p*(1.120-.04*(k%5)),t,.22,.105,{a:any("o","u","a"),b:any("u","o"),k:.9,to:.86,air:.55});if(k%5==4)E.noise(t+.16,.2,.035,900,{q:1,f1:500,a:.06})})}),
 /* the same two notes, evenly, with a pen clicking */
 banker:speaks((p,n)=>{V(.12,(E,t)=>{E.vox(165*(n%4==3?1.122:1)*(p>240?1.300:1),t,.046,.12,{a:n%2?"i":"e",k:1});if(n%8==0)E.noise(t,.012,.1,3900,{q:3,a:.001})})}),
 /* long lazy waves that end going up */
 surfer:speaks((p,n)=>{if(n%4)return;const k=n/4;V(.5,(E,t)=>E.vox(p*(k%3==2?.95:1.050),t,.3,.115,{a:any("a","o"),b:k%3==2?"e":any("u","o"),k:.94,from:.8,to:k%3==2?1.450:.8,vib:.01}))}),
 /* whispering, until a vowel gets away */
 librarian:speaks((p,n)=>{V(.2,(E,t)=>{const loud=n%11==9;E.vox(loud?p*1.600:p,t,loud?.11:.06,loud?.12:.032,{a:any("e","i","a"),k:1.080,air:loud?.1:4.500});if(n%5==0)E.noise(t,.07,.055,5400,{q:1.600,a:.015})})}),
 /* wobbling, through the nose, with dust */
 aristocrat:speaks((p,n)=>{if(n%2)return;const k=n/2;V(.3,(E,t)=>{E.vox(p*(k%3?1:1.550)*(1-.03*(k%4)),t,.135,.12,{a:any("a","o","e"),b:"o",k:.88,vib:.055,to:.9,w:"sawtooth"});if(k%4==1)E.noise(t+.02,.05,.045,2600,{q:.8})})}),
 /* every word goes up? and there is a phone */
 influencer:speaks((p,n)=>{const k=n%9;V(.6,(E,t)=>{E.vox(p*(1+.045*k),t,.068,.1,{a:any("i","e","a"),b:"i",k:1.160,to:k==8?1.350:1.060});if(n%26==13)E.chimeAt(t+.03,91,.04,.4)})}),
 /* and what they sound like with the coat off */
 raccoons:speaks((p,n)=>V(.15,(E,t)=>{const f=[900,1250,1600][floor(random()*3)],g=E.ping(.13,t,.06,.008),o=E.osc("sawtooth",f*.5,t,.09,E.flt("bandpass",f*1.500,1.400,g));E.bend(o.frequency,t,[[.02,f*.8],[.07,f*.5]])})),
 vampire:speaks((p,n)=>{if(n%2==0)V(.3,(E,t)=>E.vox(118*(1-.035*(n/2%4)),t,.14,.12,{a:any("a","o","u"),b:"a",k:.86,from:1.140,vib:.02}))}),
 ghost:speaks((p,n)=>{if(n%3==0)V(.8,(E,t)=>PLAYS.ghost(E,pick([64,67,69,71,72]),t,.17,.085))}),
 robot:speaks((p,n)=>V(.1,(E,t)=>PLAYS.robot(E,pick([60,64,67,69,72]),t,.055,.2))),
 mermaid:speaks((p,n)=>V(.2,(E,t)=>E.bubble(t,.13,330+random()*420,.07,1.500+random()*.8))),
 traveller:speaks((p,n)=>{if(n%2==0)V(.25,(E,t)=>{const g=E.amp(0,E.dry,E.wet);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.85,t+.11);g.gain.linearRampToValueAtTime(0,t+.13);orchestra(E.K,g,E.wet).vox(170*pick([.9,1,1.120]),t,.16,.14,{a:any("a","e"),b:any("i","o"),k:1})})}),
 alien:speaks((p,n)=>{if(n%2==0)V(.2,(E,t)=>PLAYS.alien(E,pick([67,69,72,74,76]),t,.085,.09))}),
 moon:speaks((p,n)=>{if(n%4==0)V(1.200,(E,t)=>E.glass(pick([72,74,76,79,81]),t,.3,.05,.09))}),
 scarecrow:speaks((p,n)=>V(.12,(E,t)=>{E.noise(t,.05,.11,4200+random()*2600,{q:1.500,a:.006});if(n%3==0)E.vox(190,t,.07,.075,{a:"e",b:"m",vib:.06,air:1})})),
 bees:speaks((p,n)=>{if(n%2==0)V(.3,(E,t)=>PLAYS.bees(E,pick([67,69,71,72,74]),t,.12,.085))})
};
/* hand the voices to the drawn cast, whenever it turns up */
function lend(){const c=D.cast;if(c&&typeof c=="object")for(const k in voices)if(c[k]&&typeof c[k]=="object")c[k].voice=voices[k]}

/* ---------- what the game calls ---------- */
const sfx={
 /* a good reply: a harp runs up the chord the band is on */
 harp(){const c=chordNow(.1),n=[...c[2],c[3]].flatMap(m=>[m+12,m+24]).sort((a,b)=>a-b).filter((m,i,l)=>m!==l[i-1]).slice(floor(random()*3)).slice(0,7);shot(1.600,(E,t)=>{n.forEach((m,i)=>E.pluck("harp",m,t+i*.034,.15+.01*i,.9));E.chimeAt(t+n.length*.034+.02,n.at(-1)+12,.05,.7)})},
 /* a bad reply: the needle comes off and the band stops for a moment */
 scratch(){duck(0,.75,.1);shot(.6,(E,t)=>{const z=(x,d,a,b,v)=>{E.noise(t+x,d,v,a,{q:2.200,f1:b,a:.012});const g=E.ping(v*.4,t+x,d,.01,E.dry),o=E.osc("sawtooth",a*.35,t+x,d+.03,E.flt("bandpass",a*1.200,1.600,g));o.frequency.exponentialRampToValueAtTime(b*.35,t+x+d)};z(0,.1,900,3400,.34);z(.09,.17,3600,520,.42);z(.29,.05,700,1500,.16);E.noise(t+.36,.05,.12,1200,{q:.8,a:.001})})},
 /* two heartbeats, then a sixth up, or a sad third down */
 heart(up=true){const c=chordNow(),top=c[2][3]+12;shot(1,(E,t)=>{for(const[x,v]of[[0,.3],[.15,.22]]){E.thud(t+x,v,78,.14);E.osc("triangle",196,t+x,.09,E.ping(v*.3,t+x,.07,.006))}if(up){E.vibes(top-(top>74?12:0),t+.2,.09,.5);E.vibes(top+(top>74?0:12)-0,t+.31,.11,.8)}else{E.reed(top>72?top-12:top,t+.22,.12,.07,{cut:1500});E.reed((top>72?top-12:top)-3,t+.36,.3,.07,{cut:1100,slide:1.030})}})},
 /* a blush coming to the boil */
 kettle(){shot(1.700,(E,t)=>{E.noise(t,.7,.05,700,{q:.7,f1:2400,a:.5});const g=E.hold(.085,t+.35,.35,1,.18),o=E.osc("sine",900,t+.35,1.250,g);E.bend(o.frequency,t+.35,[[.5,2050],[.95,2217],[1.200,1300]]);E.shake(o.frequency,t+.35,1.250,24,26);E.osc("sine",1800,t+.35,1.250,E.amp(.12,g)).frequency.exponentialRampToValueAtTime(3300,t+.9);E.noise(t+.4,1,.045,4200,{q:1,a:.5})})},
 /* ding ding: the date is over */
 bell(){duck(.35,.9,.25);shot(2,(E,t)=>{for(const x of[0,.17])for(const[k,v,d]of[[1,.2,1.300],[2.010,.1,.9],[2.990,.08,.5],[5.200,.03,.2]])E.osc("sine",1567.98*k,t+x,d+.03,E.ping(v*(x?1:.8),t+x,d,.002));E.noise(t,.02,.12,5000,{q:1,a:.001})})},
 page(){shot(.5,(E,t)=>{E.noise(t,.2,.16,1500,{q:.8,f1:5200,a:.09});E.noise(t+.17,.12,.2,3800,{q:.9,f1:1200,a:.008});E.noise(t+.26,.03,.1,700,{q:1})})},
 stamp(){shot(.4,(E,t)=>{E.thud(t,.34,95,.12);E.noise(t,.04,.22,1300,{q:.9,a:.001});E.noise(t+.13,.06,.07,2600,{q:1,a:.02})})},
 cork(){shot(1.400,(E,t)=>{const o=E.osc("sine",420,t+.02,.12,E.ping(.34,t+.02,.09,.003));o.frequency.exponentialRampToValueAtTime(1150,t+.06);E.noise(t+.02,.03,.3,1400,{q:1,a:.001,room:1});E.noise(t+.07,1,.05,6500,{ty:"highpass",q:.5,a:.05});for(let i=0;i<8;i++)E.bubble(t+.25+i*.075+random()*.04,.035,900+random()*900,.035,1.500)})},
 clink(){shot(1.300,(E,t)=>{for(const[f,v]of[[2489,.12],[2637,.1],[4186,.06],[5588,.04]])E.osc("sine",f,t,1.050,E.ping(v,t,.95,.0015))})},
 crunch(){shot(1.500,(E,t)=>crunch_(E,t,1))},
 camera(){shot(.4,(E,t)=>{E.noise(t,.02,.25,3200,{q:1.500,a:.001});E.noise(t+.075,.03,.2,1900,{q:1.500,a:.001});E.osc("sine",2637,t+.12,.1,E.ping(.05,t+.12,.08,.003))})},
 /* the band stops. A clock. One breadstick. Then the band sheepishly starts again */
 silence(secs=3){secs=cl(+secs||3,1,9);duck(0,secs,.35);const me=st.quiet=(st.quiet||0)+1,crunchAt=floor(secs*.45);const go=i=>{if(i>=secs-.3||st.quiet!==me)return;shot(1.500,(E,t)=>{tick_(E,t,.24,i%2==0);if(i===crunchAt)crunch_(E,t+.42,.9)});later(1,()=>go(i+1))};go(0)},
 /* drum roll: on until told otherwise (or twelve seconds). It dies within a second if the player leaves */
 roll(on=true){
  const r=st.rollG;st.rollG=null;if(r)fade(r);if(!on){if(r)duck(1,.02,.1);return}duck(.05,12.500,.3);
  const s=shot(13,(E,t)=>{const g=E.amp(0,E.dry),b=E.flt("highpass",140,.5,g),q=E.C.createBufferSource();q.buffer=E.X.roll;q.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.12);g.gain.linearRampToValueAtTime(.42,t+2.200);for(let i=0;i<4;i++){g.gain.linearRampToValueAtTime(.33,t+3.300+i*2.200);g.gain.linearRampToValueAtTime(.44,t+4.400+i*2.200)}g.gain.linearRampToValueAtTime(0,t+12.400);q.connect(b);q.start(t);q.stop(t+12.500);
   const o=E.osc(E.X.silk,N_(43),t,12.500,E.flt("lowpass",900,.7,E.hold(.07,t,2,11,1)));o.frequency.linearRampToValueAtTime(N_(55),t+12)});
  if(!s)return;st.rollG=s;const alive=()=>{if(st.rollG!==s||!A)return;const n=A.currentTime;for(const g of[s.d,s.w]){g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n+.9,.03)}later(.3,alive)};alive()},
 /* the coat comes off. right===false: the roll dies and they are offended, with their signature on the way out */
 reveal(k,right=true){
  k=secret_(k);const r=st.rollG;st.rollG=null;if(r)fade(r);st.shown++;
  if(right===false){duck(0,1.900,.3);shot(2.600,(E,t)=>{E.noise(t,.09,.3,500,{q:.8,a:.002});[[.12,67,.2],[.36,66,.2],[.6,65,.62]].forEach(([x,m,d],i)=>{const g=E.hold(.12,t+x,.03,d,.12),b=E.flt("bandpass",500,2,g),o=E.osc("sawtooth",N_(m-12),t+x,d+.15,b);b.frequency.setValueAtTime(450,t+x);b.frequency.linearRampToValueAtTime(1500,t+x+d*.4);b.frequency.linearRampToValueAtTime(420,t+x+d);if(i==2){E.shake(o.frequency,t+x,d+.15,6,5,.1);o.frequency.linearRampToValueAtTime(N_(m-13),t+x+d)}});if(isKey(MOTIF,k))MOTIF[k][1](orchestra(E.K,E.amp(.6,E.dry),E.amp(.6,E.wet)),t+1.150)});return}
  const[len,f]=FANFARE[k];duck(0,len*.93,.3);if(isKey(PLAYS,k)){st.tint=k;st.bars=8+Math.ceil(len/1.740)}
  shot(len+.5,(E,t)=>{if(k!="moon"&&k!="ghost"){E.crash(t,.17,k=="person"?.35:.9);E.thud(t,.36,66,.3)}else E.noise(t,1.400,.09,5200,{q:.6,f1:9000,a:.03,room:1});f(E,t+(k=="moon"||k=="ghost"?.1:.16))})},
 motif(k){if(!isKey(MOTIF,k))return;const[len,f]=MOTIF[k];duck(.45,len*.8,.25);shot(len,f)},
 clue(id){if(!isKey(CLUE,id))return;const[len,f]=CLUE[id];duck(.4,len*.9,.25);const s=shot(len,f),k={creak:7,flap:2.2,rustle:2.2,whisper:2.2,tick:1.9,waves:1.5}[id];if(s&&k){s.d.gain.value=k;s.w.gain.value=k}},
 /* they gave you their number */
 match(){duck(0,3.700,.35);shot(4.600,(E,t)=>{const e=.145;[60,64,67,71,74,76,79,83,86,88].forEach((m,i)=>E.pluck("harp",m,t+i*.035,.14,1));E.crash(t+.36,.09,1.100);const z=.36;[[0,76,1],[1,74,1],[2,76,1],[3,79,2],[5,74,1],[6,76,1],[7,78,1],[8,79,2],[10.500,84,5]].forEach(([b,m,l])=>{E.reed(m,t+z+b*e,l*e*.9,.11);E.reed(b>9?79:under(m,b<5?CHD.C9:CHD.G13),t+z+b*e,l*e*.9,.055,{cut:2400});E.fiddle(m+(b>9?0:0),t+z+b*e,l*e*.9,.035)});[[0,"C9"],[3,"Am9"],[5,"Dm9"],[8,"G13"],[10.500,"C6"]].forEach(([b,c])=>{E.strum("nylon",CHD[c][2],t+z+b*e,.12,.5);E.pluck("nylon",CHD[c][0]+12,t+z+b*e,.18,.6);E.thud(t+z+b*e,.16,66,.16)});[84,88,91,96].forEach((m,i)=>E.chimeAt(t+z+(10.500+i*.8)*e,m,.07,1.200));for(const m of[60,64,67,74])E.silk(m,t+z+10.500*e,1,.035,{a:.1,r:.8})})},
 /* somebody new sits down: the door, and their way of saying hello. Also gives the tune back to the band */
 arrive(k){st.tint=null;st.fiddle=0;k=folk(k,"");duck(.55,1.200,.3);shot(2,(E,t)=>{E.noise(t,.3,.13,500,{q:.8,f1:1900,a:.16});E.thud(t+.3,.2,90,.12);E.chimeAt(t+.36,84,.07,.7);E.chimeAt(t+.46,79,.07,.8);const z=t+.62;
  if(k=="poet"){E.strum("nylon",[57,60,64,71],z,.13,1.100,.05);E.vox(118,z+.3,.5,.08,{a:"a",b:"u",k:.9,to:.7,air:1.200})}
  if(k=="banker"){for(const x of[0,.13,.26]){E.noise(z+x,.012,.2,3900,{q:3,a:.001})}E.thud(z+.45,.28,95,.1);E.noise(z+.45,.04,.2,1300,{q:.9,a:.001})}
  if(k=="surfer"){E.noise(z,1,.12,500,{q:.6,f1:2600,a:.4,room:1});E.pluck("nylon",64,z+.1,.24,.9,{slide:.79});E.pluck("nylon",71,z+.14,.18,.9,{slide:.79})}
  if(k=="librarian"){E.noise(z,.34,.12,5000,{q:1.500,a:.06});E.noise(z+.45,.17,.13,1600,{q:.8,f1:5000,a:.08})}
  if(k=="aristocrat"){for(let i=0;i<7;i++)E.pluck("cembalo",i%2?74:76,z+i*.055,.13,.1);E.pluck("cembalo",72,z+.39,.2,.6);for(let i=0;i<9;i++)E.noise(z+.5+i*.03,.04,.05,2500+random()*3500,{q:1,a:.01})}
  if(k=="influencer"){for(const x of[0,.24]){E.noise(z+x,.02,.24,3200,{q:1.500,a:.001});E.noise(z+x+.07,.03,.18,1900,{q:1.500,a:.001})}E.chimeAt(z+.42,91,.08,.4);E.chimeAt(z+.5,96,.08,.5)}})},
 react(k,how="laugh"){k=folk(k);if(!isKey(REACT,how))how="hmm";const{p,k:s}=FOLK[k];shot(1.600,(E,t)=>{REACT[how](E,t,p,s,k)})},
 /* wild cards */
 guest(k){
  if(k=="ex"){duck(0,2.300,.3);shot(3.200,(E,t)=>{const s=(ns,x,d,v)=>ns.forEach(m=>{E.reed(m,t+x,d,v,{a:.008});E.silk(m-12,t+x,d,v*.6,{a:.01,r:.1,cut:2600})});E.thud(t,.32,60,.3);s([57,64,69,72],0,.1,.07);s([57,64,69,72],.42,.07,.06);s([56,62,68,74],.62,.07,.06);s([57,64,69,76],.84,.5,.07);E.thud(t+.84,.32,60,.3);E.fiddle(81,t+1.080,.34,.09,{slide:1.120});E.fiddle(80,t+1.460,.16,.08);E.fiddle(81,t+1.640,.6,.09)})}
  if(k=="waiter")shot(2.400,(E,t)=>{for(let i=0;i<14;i++){E.tin(t+i*.075+random()*.02,.045+random()*.05,1500+random()*900,.07);if(i%3==0)E.noise(t+i*.075,.04,.1,500,{q:1.500})}MOTIF.raccoons[1](orchestra(E.K,E.amp(.55,E.dry),E.amp(.5,E.wet)),t+1.050);E.chimeAt(t+1.950,88,.1,.5)});
  if(k=="violin"){st.fiddle=12;duck(.4,2.100,.3);shot(2.600,(E,t)=>{[[0,67,.16],[.17,71,.12],[.3,74,.12],[.43,76,.5],[1,78,.12],[1.130,79,.95]].forEach(([x,m,d])=>E.fiddle(m,t+x,d,.13,{vib:.02,slide:.89}));E.fiddle(71,t+1.150,.9,.06,{vib:.016})})}},
 /* the last little picture */
 ending(k="sweet"){shot(3.600,(E,t)=>{const l={sweet:[[0,67],[.22,71],[.44,74],[.66,76],[1.100,79]],odd:[[0,76],[.22,74],[.44,76],[.66,71],[1.250,78]],alone:[[0,76],[.3,74],[.6,72],[.9,67],[1.500,72]]}[k]||[];if(k=="alone"){l.forEach(([x,m],i)=>E.reed(m,t+x,i==4?.9:.26,.08,{cut:2200}));E.strum("nylon",[57,60,64],t+1.500,.12,1,.05)}else{l.forEach(([x,m])=>E.vibes(m,t+x,.12,1));E.strum("nylon",k=="odd"?[53,59,63,67]:[55,59,62,64],t+.02,.12,1.200,.04);for(const m of[60,64,67])E.silk(m,t+.9,1.100,.035,{a:.3,r:.9});if(k=="odd")E.vibes(79,t+1.900,.12,1.100)}})},
 hush
};
/* a sound must never stop the game */
D.sfx={};for(const k in sfx)D.sfx[k]=(...a)=>{try{return void sfx[k](...a)}catch(e){console.error(e)}};
D.music=(C,dest)=>bossa(C,dest);D.tunes=tunes;D.voices=voices;D.lendVoices=lend;lend();
/* for the tests */
D._snd={CHD,SONG,TUNE,INTRO,CLUE,MOTIF,FANFARE,PLAYS,st,chordNow,rack,orchestra,get live(){return live},get shots(){return shots},bossa};
})();
