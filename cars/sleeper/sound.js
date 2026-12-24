{(()=>{
/* ================================================================================================
   NOT THEM: the sound. A music box, a train, and what happens when they stop.

   THE IDEA. The music box plays a lullaby of sixteen bars. The last bar is one long note, home, and
   before dawn it NEVER comes: the tune climbs three steps and stops right in front of it, all night.
   Each hour the comb is more out of tune, loses teeth, and stands further away down the corridor.
   From three o'clock something out there hums the same three steps. It doesn't know the last note
   either. At dawn (Sleeper.sfx.dawn()) the box is mended, and box and hummer finally sing it together.

   MUSIC   Sleeper.music(C,dest)  follows Sleeper.hour 0..6 and Sleeper.gentle by itself, bar by bar
           Sleeper.tunes.dawn     the lullaby in tune, warm, with its last note (sfx.dawn() starts it)
           Sleeper.tunes.dark     all candles out: the lullaby backwards, slow, perfectly in tune
   LOOPS   sfx.breath(on,near) heart(rate|0) clock(true|false|"back") tunnel(on) twist(id|null)
           Sleeper.hush() stops them all. The music's stop() calls it too, so nothing outlives the mode
   VOICES  Sleeper.voices[kind](ch,pitch)   Sleeper.voiced(ch,kind)   Sleeper.mutter(ch,kind)
   The full list with arguments is at the bottom of this file.
   (No `function x(){}` in here: inside a block those still leak into the global scope all modes share.)
   ================================================================================================ */

const hr=()=>cl(+Sleeper.hour||0,0,6),soft=()=>!!Sleeper.gentle,hz=n=>440*2**((n-69)/12);
/* a value out of a table with one entry per hour, also between hours */
const by=(T,h=hr())=>mix(T[floor(h)],T[min(6,floor(h)+1)],h%1);

/* --- the lullaby: [beat, note, beats long], three beats in a bar --- */
const LULL=[
 [[0,81,1],[1,84,1],[2,88,1]], [[0,86,2],[2,81,1]],          [[0,82,1],[1,86,1],[2,84,1]],   [[0,79,3]],
 [[0,81,1],[1,84,1],[2,88,1]], [[0,89,1.5],[1.5,88,.5],[2,86,1]], [[0,85,2],[2,82,1]],       [[0,84,3]],
 [[0,86,1.5],[1.5,88,.5],[2,89,1]], [[0,88,2],[2,84,1]],     [[0,86,1.5],[1.5,84,.5],[2,82,1]], [[0,79,1],[1,81,1],[2,82,1]],
 [[0,81,1],[1,84,1],[2,88,1]], [[0,89,1],[1,85,1],[2,82,1]], [[0,84,1],[1,86,1],[2,88,1]],   [[0,89,3]]];
/* bass and three inner notes for each bar */
const HARM=[[41,57,60,64],[50,57,60,65],[43,58,62,65],[48,58,60,64],[41,57,60,64],[46,57,62,65],[46,55,61,65],[48,57,60,65],[50,57,62,65],[45,55,60,64],[43,58,62,65],[48,58,64,67],[41,57,60,64],[46,55,61,65],[48,58,62,64],[41,57,60,67]];
/* how the box falls apart, hour by hour */
const BEATS=[.6,.63,.67,.73,.81,.9,1],      /* seconds per beat */
 SPREAD=[0,8,16,26,37,49,62],               /* cents: how far each tooth has bent, times BEND below */
 SAG=[0,-4,-9,-17,-28,-43,-62],             /* cents: the whole box, its spring running down */
 TWIN=[2,4,7,11,15,20,27],                  /* cents: the sour shimmer inside one note */
 REST=[1,1,1,2,2,2,3],END=[2,3,3,4,4,5,5],  /* bars of nothing between lines, and after the tune */
 SINK=[0,0,2,4,6,9,12];                     /* cents per second: the floor slowly going down for ever */
const BEND={79:-1,81:.45,82:.9,84:-.6,85:.7,86:-.4,88:1,89:-.85};
const TEETH={82:2,86:3,79:4,81:5,89:6};     /* tooth: the hour it breaks off. A broken one only ticks */
const cents=(n,h)=>(BEND[n]??(n%5-2)*.45)*by(SPREAD,h)+by(SAG,h);

/* --- one tooth of a music box. rev: the note arrives backwards --- */
const tine=function(C,f,t0,v,{to,twin=2,d=2.1,a=.004,rev=false,click=1}={}){
 const g=C.createGain(),G=g.gain,all=[].concat(to);for(const x of all)g.connect(x);
 if(rev){G.setValueAtTime(.0001,t0);G.exponentialRampToValueAtTime(v,t0+d*.8);G.linearRampToValueAtTime(0,t0+d*.8+.07)}
 else{G.setValueAtTime(0,t0);G.linearRampToValueAtTime(v,t0+a);G.exponentialRampToValueAtTime(v*.4,t0+a+d*.22);G.exponentialRampToValueAtTime(.0001,t0+d)}
 const o=(f,k,L,det=0)=>{const o=C.createOscillator(),q=C.createGain();o.frequency.value=f;o.detune.value=det;
  if(L<d&&!rev){q.gain.setValueAtTime(k,t0);q.gain.exponentialRampToValueAtTime(.0001,t0+L)}else q.gain.value=k;o.connect(q).connect(g);o.start(t0);o.stop(t0+min(L,d)+.02)};
 o(f,1,d);o(f,.42,d,twin);o(f*2.003,.13,d*.4);if(click)o(f*6.27,.1*click,.13);
}
/* a hum with a closed mouth. Everything it does starts softly */
const hum=function(C,f,t0,d,v,{to,from=f,cut=620,vib=.008}={}){
 const g=C.createGain(),b=C.createBiquadFilter(),o=C.createOscillator(),p=C.createOscillator(),pg=C.createGain(),l=C.createOscillator(),lg=C.createGain();for(const x of[].concat(to))g.connect(x);
 b.type="lowpass";b.frequency.value=cut;b.Q.value=1.6;o.type="triangle";p.type="sawtooth";pg.gain.value=.3;l.frequency.value=4.7;lg.gain.setValueAtTime(0,t0);lg.gain.linearRampToValueAtTime(f*vib,t0+min(.5,d*.6));
 for(const x of[o,p]){x.frequency.setValueAtTime(from,t0);x.frequency.exponentialRampToValueAtTime(f,t0+min(.16,d*.4));l.connect(lg).connect(x.frequency)}
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+min(.18,d*.35));g.gain.setTargetAtTime(v*.75,t0+min(.18,d*.35),d*.3);g.gain.setTargetAtTime(0,t0+d*.78,d*.06);
 o.connect(b);p.connect(pg).connect(b);b.connect(g);for(const x of[o,p,l]){x.start(t0);x.stop(t0+d*1.25+.05)}
}
const panner=(C,x,to)=>{if(!C.createStereoPanner){const g=C.createGain();g.connect(to);return g}const p=C.createStereoPanner();p.pan.value=x;p.connect(to);return p};

/* ---------- the private corridor every sound of this mode goes through ---------- */
/* out <- cap (can't get louder than .36 at the master, whatever piles up) <- into <- echo, loops, single sounds */
let B=null,cur=null,own_={},pumpId=0,miss=0;
const bus=function(){
 if(typeof A=="undefined"||!A||!out)return null;if(B&&B.C===A)return B;
 const C=A,into=C.createGain(),cap=C.createWaveShaper(),wet=C.createGain(),cv_=C.createConvolver(),group=C.createGain(),back=C.createGain(),c=new Float32Array(2049);
 for(let i=0;i<2049;i++){const x=i/1024-1,a=abs(x);c[i]=(x<0?-1:1)*(a<.4?a:.4+.25*Math.tanh((a-.4)/.25))}cap.curve=c;
 const L=floor(C.sampleRate*2.3),ir=C.createBuffer(2,L,C.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<L;i++){l+=(random()*2-1-l)*(.5-.38*i/L);d[i]=l*(1-i/L)**3.4*min(1,i/300)}}
 const nz=C.createBuffer(1,C.sampleRate*3,C.sampleRate),d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;
 cv_.buffer=ir;back.gain.value=.55;wet.connect(cv_).connect(back).connect(into);group.connect(into);into.connect(cap).connect(out);
 B={C,into,wet,group,nz,full:null,far:null,none:null,rail:null,base:1,until:0};own_={};
 /* the engine's rumble now runs through a tap that only this mode turns. At 1 it changes nothing */
 if(typeof rum!="undefined"&&rum){B.rail=C.createGain();rum.disconnect();rum.connect(B.rail).connect(out)}
 if(C.noise){B.full=C.noise;const f=B.full.getChannelData(0),mk=k=>{const b=C.createBuffer(1,f.length,C.sampleRate),d=b.getChannelData(0);if(k)for(let i=0;i<d.length;i++)d[i]=f[i]*k;return b};B.far=mk(.5);B.none=mk(0)}
 return B;
}
/* how loud the wheels are: 1 as everywhere on the train, 0 gone. tc: how fast. The clacks follow */
const wheels=function(k,tc=.3){
 const b=bus();if(!b)return;if(b.rail){const n=A.currentTime,g=b.rail.gain;g.cancelScheduledValues(n);g.setTargetAtTime(k,n,tc)}
 if(b.full)A.noise=k<.12?b.none:k>.85?b.full:b.far;
}
const base=()=>.62-.045*hr();
/* loops and long sounds: one of each kind, each behind its own tap */
const own=function(name,fade=.06){drop(name,fade);const g=A.createGain();g.connect(name=="heart"?B.into:B.group);g.connect(B.wet);return own_[name]={g,next:0,tick:null,src:[]}}
const drop=function(name,fade=.25){const l=own_[name];if(!l)return;delete own_[name];const n=A.currentTime;l.g.gain.cancelScheduledValues(n);l.g.gain.setTargetAtTime(0,n,fade/4);for(const s of l.src)try{s.stop(n+fade*2+.05)}catch{}}
const pump=function(){
 if(!B||B.C!==A)return;if(typeof car!="undefined"&&!(car&&car.id=="sleeper"))return leave();const n=A.currentTime;
 if(miss&&n>=miss){miss=0;if(!B.until&&!own_.tunnel)cut(1.72,.04,{keep:true})}                  /* the wheels leave out a beat */
 if(B.until&&n>=B.until){B.until=0;if(B.full)A.noise=B.base>.85?B.full:B.far}
 for(const k in own_){const l=own_[k];if(!l.tick)continue;if(l.next<n-.4)l.next=n+.05;for(let i=0;l.next<n+.7&&i<9;i++)l.next=l.tick(l.next)}
}
const going=()=>{if(!pumpId)pumpId=setInterval(pump,150)};
const hush=function(fade=.3){
 if(!bus())return;for(const k in own_)drop(k,fade);const n=A.currentTime;B.group.gain.cancelScheduledValues(n);B.group.gain.setTargetAtTime(1,n+fade,.1);
 if(cur){cur.gate.gain.cancelScheduledValues(n);cur.gate.gain.setTargetAtTime(1,n,.3)}
 B.until=miss=0;wheels(B.base,.3);
}
/* back to the ordinary train: called when the music of this mode stops or the player is somewhere else */
const leave=function(){clearInterval(pumpId);pumpId=0;cur=null;if(!B||typeof A=="undefined"||B.C!==A)return;B.base=1;hush(.2)}
/* everything goes quiet for a while and creeps back: music first, wheels later */
const cut=function(secs,tc,{keep=false}={}){
 const b=bus();if(!b)return;const n=A.currentTime,g=b.group.gain;
 wheels(0,tc);if(b.rail)b.rail.gain.setTargetAtTime(b.base,n+secs+(keep?0:.5),keep?.25:1);b.until=n+secs+(keep?.1:1.1);going();if(keep)return;
 g.cancelScheduledValues(n);g.setTargetAtTime(0,n,tc);g.setTargetAtTime(1,n+secs,.4);
 if(cur){const m=cur.gate.gain;m.cancelScheduledValues(n);m.setTargetAtTime(0,n,tc);m.setTargetAtTime(1,n+secs,.7);cur.again?.()}
}
const uncut=()=>{if(!B.until)return;const n=A.currentTime;B.until=0;for(const g of[B.group.gain,cur?.gate.gain])if(g){g.cancelScheduledValues(n);g.setTargetAtTime(1,n,.15)}};
/* the music steps back for a moment */
const duck=(k,secs)=>{if(!cur||!A||B?.until)return;const g=cur.gate.gain,n=A.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(k,n,.07);g.setTargetAtTime(1,n+secs,.5)};

/* --- brushes for single sounds. In Gentle every start is slow and everything is quieter --- */
const sc=()=>soft()?.5:1,slow=(a,d)=>soft()?min(max(a,.09),d*.45):a;
const note=function(f,t0,d,v,{a=.005,ty="sine",f1=0,to=[B.into,B.wet],det=0,rev=false}={}){
 const o=A.createOscillator(),g=A.createGain(),G=g.gain;a=slow(a,d);v*=sc();o.type=ty;o.detune.value=det;o.frequency.setValueAtTime(f,t0);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t0+d);
 let e=t0+d;if(rev){const r=soft()?.3:.03;G.setValueAtTime(.0001,t0);G.exponentialRampToValueAtTime(v,t0+d);G.linearRampToValueAtTime(0,e+=r)}else{G.setValueAtTime(0,t0);G.linearRampToValueAtTime(v,t0+a);G.exponentialRampToValueAtTime(.0001,e)}
 o.connect(g);for(const x of[].concat(to))g.connect(x);o.start(t0);o.stop(e+.02);return o;
}
const air=function(t0,d,v,f,{q=1,f1=0,a=.006,ty="bandpass",to=[B.into,B.wet],rev=false}={}){
 const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),G=g.gain;a=slow(a,d);v*=sc();s.buffer=B.nz;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t0);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t0+d);
 let e=t0+d;if(rev){const r=soft()?.3:.03;G.setValueAtTime(.0001,t0);G.exponentialRampToValueAtTime(v,t0+d);G.linearRampToValueAtTime(0,e+=r)}else{G.setValueAtTime(0,t0);G.linearRampToValueAtTime(v,t0+a);G.exponentialRampToValueAtTime(.0001,e)}
 s.connect(b).connect(g);for(const x of[].concat(to))g.connect(x);s.start(t0,random()*2.5);s.stop(e+.02);return s;
}
const bell=(n,t0,v,o={})=>tine(A,hz(n),t0,v*(soft()?.7:1),{to:[B.into,B.wet],a:soft()?.03:.004,click:soft()?0:1,...o});
/* every sound starts with this: no sound yet, no trouble */
const S=f=>(...x)=>{if(!bus())return;return f(A.currentTime+.01,...x)};

/* ---------- the music ---------- */
const begin=function(C,dest){
 const gate=C.createGain();gate.connect(dest);const K=kit(C,gate),me={gate,K};K.wet.gain.value=.42;
 if(typeof A!="undefined"&&C===A&&bus()){cur=null;hush(.3);cur=me}
 return me;
}
const finish=me=>{if(cur===me)leave()};
/* a floor of low octaves. When it sinks it never arrives: what drops out at the bottom comes back in at the top */
const floorOf=function(C,to){
 const N=6,g=C.createGain(),half=C.createGain(),V=[];g.gain.value=0;half.gain.value=.42;g.connect(half).connect(to);let p=1; /* octaves above 21.8 Hz */
 const loud=f=>{const x=Math.log2(f/21.827);return x<=0||x>=6?0:min(1,x*1.1)*min(1,(6-x)*.6)*2**(-max(0,x-1.4)*1.05)};
 for(let k=0;k<N;k++){const o=C.createOscillator(),q=C.createOscillator(),a=C.createGain();a.gain.value=0;o.connect(a);q.connect(a);a.connect(g);q.detune.value=7;o.start();q.start();V.push({o,q,a,on:false})}
 return{to(k,t0,tc){g.gain.setTargetAtTime(k,t0,tc)},
  step(t0,L,h,rate){const p1=p-rate*L/1200;V.forEach((v,k)=>{let x=((k+p)%N+N)%N,y=x+(p1-p);if(y<0){y=0;x=max(0,x)}const f0=21.827*2**x,f1=21.827*2**y;
    for(const o of[v.o,v.q]){o.frequency.setValueAtTime(f0,t0);if(rate)o.frequency.exponentialRampToValueAtTime(f1,t0+L)}if(!v.on){v.on=true;v.a.gain.setValueAtTime(0,t0);v.a.gain.linearRampToValueAtTime(loud(f1),t0+min(L,1.5))}else v.a.gain.linearRampToValueAtTime(loud(f1),t0+L)});V.forEach(v=>v.q.detune.setValueAtTime(5+h*2,t0));p=p1},
  stop(){for(const v of V)for(const o of[v.o,v.q])try{o.stop()}catch{}g.disconnect()}};
}
/* the ratchet of the key at the back of the box */
const ratchet=(K,t0,n,v=.05)=>{for(let i=0;i<n;i++){const a=t0+i*.17+(i%2)*.02;K.brush(a,v,2300,3,.02);K.brush(a+.035,v*.6,3500,4,.015)}};

const music=function(C,dest){
 const me=begin(C,dest),{K}=me,fl=floorOf(C,K.bus);
 /* the box stands on your table at eleven. By five it is somewhere down the corridor */
 const far=C.createBiquadFilter(),near=C.createGain(),off=C.createGain(),bx=C.createGain();far.type="lowpass";far.Q.value=.4;far.frequency.value=8000;bx.connect(far);far.connect(near).connect(K.bus);far.connect(off).connect(K.wet);
 const door=panner(C,-.55,K.bus),hw=C.createGain();door.connect(hw).connect(K.wet);hw.gain.value=.5;
 let line=0,b=-1,rest=0,len=2,stuck=0,last=null;me.again=()=>{b=0;rest=1;line=(line+1)%4;last="cut"};
 const FL=.15;fl.to(FL,C.currentTime+.05,1.2);
 return{lp:K.lp,get len(){return len},stop(){fl.stop();finish(me)},
  bar(i,t0){
   const h=hr(),G=soft(),q=by(BEATS,h),worn=G?.45:1,rate=by(SINK,h)*(G?.35:1);
   if(cur===me&&!B.until&&!own_.tunnel){const k=base();if(abs(k-B.base)>.01)wheels(B.base=k,.8)}
   const x=h/6;near.gain.setTargetAtTime(1-.62*x*worn,t0,.4);off.gain.setTargetAtTime(.35+.75*x*worn,t0,.4);far.frequency.setTargetAtTime(8000-5000*x*worn,t0,.4);
   if(b<0){b=0;len=2.4;fl.step(t0,len,h,rate);ratchet(K,t0+.9,5,.05*(G?.5:1));return}
   /* --- nothing plays --- */
   if(rest>0){rest--;len=q*3;fl.step(t0,len,h,rate);
    if(last=="end"){
     if(rest==0)ratchet(K,t0+len*.45,max(1,round(5-h*.7)),.045*(G?.5:1));              /* somebody winds it up again */
     if(rest==0)fl.to(FL,t0+len*.3,.8);
     /* it knows the tune, but not how it ends */
     if(rest==1&&h>=3&&(h>=4||random()<.6)){const v=mix(.035,.085,(h-3)/3)*(G?.8:1),s=q*1.15;[72,74,76].forEach((n,j)=>hum(C,hz(n)*2**(by(SAG,h)*.6*worn/1200),t0+j*s,s*(j==2?1.7:1.02),v,{to:door,from:hz(n-(j?1.5:.5)),cut:mix(420,900,(h-3)/3)}))}
    }
    if(rest==0)last=null;
    return}
   /* --- one bar of the tune --- */
   const n=line*4+b,slack=1+(b==3?.05+.02*h:b==2?.01*h:0)*worn;len=q*3*slack;fl.step(t0,len,h,rate);
   if(n==15){b=0;line=0;rest=round(by(END,h));last="end";fl.to(0,t0,.12+.1*(6-h));return}     /* the last note. It isn't there, and the floor goes too */
   if(b==0)fl.to(FL,t0,.6);
   const say=(m,at,v,d,low)=>{
    const gone=(TEETH[m]??9)+(G?2:0)<=h+.01;if(gone&&!low){K.brush(at,.012*(G?.6:1),3100,5,.012);return}
    if(!low&&h>2&&random()<.03*(h-1)*worn)at+=q*(.12+random()*.25);                       /* the drum sticks for a moment */
    const c=cents(m,h)*worn+(random()-.5)*h*1.5*worn-(b==3?h*2.5*worn:0);
    tine(C,hz(m)*2**(c/1200),at,v*(.92+random()*.16),{to:bx,twin:by(TWIN,h)*worn+1,d:min(3.2,1.3+d*q*.9),a:G?.012:.004,click:G?.4:1})};
   for(const[at,m,d]of LULL[n])say(m,t0+at*q*slack,.155,d);
   /* the low teeth go first: three, two, one, none */
   const H=HARM[n],k=h<1?3:h<2?2:h<3.5?1:0;[[0,H[0]+(H[0]<46?24:12)],[1,H[1]+(H[1]<58?12:0)],[2,H[3]]].slice(0,k).forEach(([at,m])=>say(m,t0+at*q*slack,.05,1.4,true));
   if(h>=3&&(b==1||b==2)&&stuck<2&&random()<.05*(h-1)*worn){stuck++;return}                  /* it hangs on one bar */
   stuck=0;if(++b>3){b=0;line=(line+1)%4;rest=round(by(REST,h));last="line";if(h>=2&&line%2==0)fl.to(FL*.12,t0+len,.35);
    if(h>=3&&!G&&random()<.35&&cur===me&&!B.until&&!own_.tunnel)miss=t0+len+.4}
  }};
}

/* the box is mended, the band wakes up one by one, and the last note comes */
const dawn=function(C,dest){
 const me=begin(C,dest),{K}=me;if(cur===me)wheels(B.base=.8,1.5);let n=-1,turn=0,len=2.4;const Q=.6;
 const box=C.createGain(),send=C.createGain();box.connect(K.bus);send.gain.value=.5;box.connect(send).connect(K.wet);
 const pad=(ns,t0,d,v)=>ns.forEach((m,i)=>{const g=K.amp(K.bus,K.wet),f=C.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(420,t0);f.frequency.linearRampToValueAtTime(1100,t0+d*.6);f.connect(g);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v*(1-i*.12),t0+min(.7,d*.4));g.gain.setTargetAtTime(0,t0+d*.85,.22);for(const x of[-5,5])K.osc("triangle",hz(m),t0,d+1.3,f,x)});
 const bird=t0=>{for(let i=0;i<3;i++){const g=K.amp(K.wet),a=t0+i*.13+random()*.03,o=C.createOscillator();o.frequency.setValueAtTime(2700+random()*500,a);o.frequency.exponentialRampToValueAtTime(3500+random()*400,a+.07);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.022,a+.02);g.gain.exponentialRampToValueAtTime(.0001,a+.1);o.connect(g);o.start(a);o.stop(a+.12)}};
 return{lp:K.lp,get len(){return len},stop(){finish(me)},
  bar(i,t0){
   if(n<0){len=2.2;pad([53,60,64],t0,len+.5,.028);bird(t0+1.1);n=0;return}
   if(n>15){len=2.4;if(n==16)bird(t0+.6+random());else if(random()<.5)bird(t0+1+random()*.6);pad([41,53,60,69],t0,len+.4,.022);if(++n>18){n=0;turn++}return}
   const H=HARM[n],q=n==14?Q*1.18:Q;len=q*3*(n==15?1.5:1);
   for(const[at,m,d]of LULL[n]){tine(C,hz(m),t0+at*q,n==15?.17:.145,{to:box,twin:1.5,d:min(3.6,1.5+d*.8),a:.006});if(turn%2||n==15)tine(C,hz(m-12),t0+at*q+.012,.05,{to:box,twin:2,d:1.8,a:.01,click:0})}
   pad(n==15?[53,57,60,67]:H.slice(1),t0,len+.1,turn||n>3?.034:.022);
   if(turn||n>7){K.bass(H[0]<41?H[0]+12:H[0],t0,q*1.6,.15);if(n%4==3)K.bass(H[0]+7,t0+q*2,q*.8,.09)}
   else pad([H[0]<43?H[0]+12:H[0]],t0,len,.03);
   if(turn){K.keys(H.slice(1),t0+q,q*.6,.026);K.keys(H.slice(1),t0+q*2,q*.5,.02);for(const a of[1,2])K.brush(t0+a*q,.02,6800,.5,.08,"highpass");K.brush(t0+q*2,.022,2100,.7,.1)}
   /* the one in the corridor sings along, and this time it gets there */
   if(n==14)[72,74,76].forEach((m,j)=>hum(C,hz(m),t0+j*q,q*1.05,.075,{to:[K.bus,K.wet],from:hz(m-(j?1.5:.5)),cut:1100}));
   if(n==15)hum(C,hz(77),t0+.03,len*.8,.09,{to:[K.bus,K.wet],from:hz(76),cut:1200,vib:.01});
   if(++n==16)len+=.2;
  }};
}
/* you didn't stay awake. The same lullaby, backwards, slow, and now it is perfectly in tune */
const dark=function(C,dest){
 const me=begin(C,dest),{K}=me,fl=floorOf(C,K.bus);if(cur===me)wheels(B.base=.25,1.5);let n=15,len=2.6,rest=0;const Q=.86,bx=C.createGain(),s=C.createGain();bx.connect(K.bus);s.gain.value=.9;bx.connect(s).connect(K.wet);fl.to(.15,C.currentTime+.05,1.5);
 return{lp:K.lp,get len(){return len},stop(){fl.stop();finish(me)},
  bar(i,t0){len=Q*3;fl.step(t0,len,0,soft()?0:3);if(rest-->0)return;
   for(const[at,m,d]of LULL[n]){const e=t0+(3-at)*Q,D=min(2.3,d*Q*1.15+.5);tine(C,hz(m-12),max(t0,e-D*.8),.12,{to:bx,twin:2,d:D,rev:true});if(m%2)tine(C,hz(m),max(t0,e-D*.8),.04,{to:bx,twin:3,d:D,rev:true})}
   if(--n<0)n=15;if(n%4==3)rest=2;
  }};
}

/* ---------- loops ---------- */
/* somebody breathing. It is in time with nobody: long and short, and now and then it is held.
   near 0..1: from behind the wall to right behind you. fast: the breath_fast twist. leather: the bag */
const breath=function(on=true,near=.4,{fast=false,leather=false,name="breath"}={}){
 const b=bus();if(!b)return;if(on===false||on===0||on===null)return drop(name,soft()?1.4:.22); /* it stops when it notices you */
 if(own_[name]){own_[name].near=cl(+near||0);return}
 const l=own(name,.3),wide=panner(A,leather?.5:-.35,l.g);l.near=cl(+near||0);let k=0,side=-.35;const G=soft();
 const puff=(t0,d,rise,f0,f1,v,q)=>{for(const[m,w,Q]of leather?[[.8,1,5],[1.9,.5,6]]:[[1,1,q],[2.6,.42,q*1.6]]){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=B.nz;s.loop=true;f.type="bandpass";f.Q.value=Q;f.frequency.setValueAtTime(f0*m,t0);f.frequency.exponentialRampToValueAtTime(f1*m,t0+d);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v*w*.55,t0+d*rise*.5);g.gain.linearRampToValueAtTime(v*w,t0+d*rise);g.gain.setTargetAtTime(0,t0+d*rise,d*(1-rise)*.28);s.connect(f).connect(g).connect(wide);s.start(t0,random()*2);s.stop(t0+d+.1)}};
 l.tick=t0=>{const n=l.near,v=mix(.07,.2,n)*(G?.6:1)*(leather?1.3:1),z=(fast?.34:1)*(1+random()*.35)*(G?1.15:1),held=!fast&&++k%5==4;
  const a=1.25*z,p=(fast?.05:.22)+random()*.15*z,x=1.7*z;if(wide.pan&&!leather)wide.pan.setTargetAtTime(side=cl(side+(random()-.5)*.5,-.8,.8),t0,1);
  puff(t0,a,.7,780+n*200,1250+n*350,v*.8,1.3);const e=t0+a+p+(held?1.6+random()*1.6:0);puff(e,held?x*.6:x,.22,620+n*120,360,v*(held?1.15:1),1.1);
  return e+(held?x*.6:x)+(fast?.05:.55+random()*.9)};
 l.next=A.currentTime+.05;going();pump();
}
/* a heart, quiet. rate: beats a minute, 0 stops it. In creepy it sometimes forgets one */
const heart=function(rate=70){
 const b=bus();if(!b)return;if(!(+rate>0))return drop("heart",.5);rate=cl(+rate,36,150);if(own_.heart){own_.heart.rate=rate;return}
 const l=own("heart",.3);l.rate=rate;let k=0;const G=soft();
 const thud=(t0,v,f)=>{const to=l.g;note(f,t0,.24,v,{f1:f*.62,a:.014,to});note(f*2.6,t0,.13,v*.42,{f1:f*1.7,a:.012,ty:"triangle",to});air(t0,.07,v*.5,320,{a:.012,q:.8,to})};
 l.tick=t0=>{const T=60/l.rate;if(!(++k%11==0&&!G&&hr()>=3)){thud(t0,.2,72);thud(t0+min(.3,T*.34),.13,64)}return t0+T};
 l.next=A.currentTime+.05;going();pump();
}
/* one tick. Tick and tock take turns */
let tk=0;
const tock=function(t0,v=1,to=[B.into,B.wet],back=false){const h=tk++%2,o={to,rev:back},d=back?.16:.03;v*=.5;air(t0,d,.2*v,h?2100:2900,{q:3,a:.002,...o});note(h?1450:1900,t0,back?.16:.045,.05*v,{a:.002,...o});note(h?430:520,t0,back?.16:.07,.09*v,{a:.003,ty:"triangle",...o})}
/* clock(): one tick. clock(true): runs, and now and then it leaves one out. clock("back"): runs the wrong way. clock(false): stops dead */
const clock=function(on){
 const b=bus();if(!b)return;if(on===undefined)return tock(A.currentTime+.01);if(!on)return drop("clock",.04);if(own_.clock&&own_.clock.how===on)return;
 const l=own("clock"),w=panner(A,.4,l.g);l.how=on;let left=7+floor(random()*6),k=0;
 l.tick=t0=>{const h=hr();if(on==="back"){tock(t0-.0,1.5,w,true);return t0+1}
  if(left--<=0){left=max(4,round(13-h*1.4))+floor(random()*6);if(h>=4&&!soft()&&random()<.4)tock(t0+.86,.8,w);return t0+1}   /* the second that isn't there */
  tock(t0,1,w);return t0+1};
 l.next=A.currentTime+.05;going();pump();
}
/* the tunnel: a wall of air, and a low howl from the far end. Ends by itself after 14 s if nobody ends it */
const tunnel=function(on=true){
 const b=bus();if(!b)return;const G=soft(),n=A.currentTime+.01;
 if(!on){if(!own_.tunnel)return;drop("tunnel",G?1.2:.5);if(!b.until)wheels(b.base,.5);air(n,G?1.1:.7,.05,1500,{f1:300,a:.05,q:.7});return}
 if(own_.tunnel)return;uncut();const l=own("tunnel"),g=l.g.gain,end=n+14;wheels(G?.7:1,.2);going();
 g.setValueAtTime(0,n);g.linearRampToValueAtTime(1,n+(G?1.4:.28));g.setTargetAtTime(.8,n+(G?1.4:.5),1.5);g.setTargetAtTime(0,end-1.5,.35);
 const lane=(ty,f,q,v,wob)=>{const s=A.createBufferSource(),x=A.createBiquadFilter(),y=A.createGain();s.buffer=B.nz;s.loop=true;x.type=ty;x.frequency.value=f;x.Q.value=q;y.gain.value=v*(G?.5:1);s.connect(x).connect(y).connect(l.g);s.start(n,random()*2);s.stop(end);l.src.push(s);
  if(wob){const o=A.createOscillator(),z=A.createGain();o.frequency.value=wob;z.gain.value=f*.05;o.connect(z).connect(x.frequency);o.start(n);o.stop(end);l.src.push(o)}};
 lane("lowpass",260,.6,.2);lane("bandpass",480,.9,.075,.37);lane("bandpass",311,26,.36,.21);lane("bandpass",466,30,.22,.16);lane("bandpass",1250,1.1,.018,.5);
 if(!G)note(96,n,.7,.2,{f1:44,a:.05});
}

/* ---------- single sounds ---------- */
/* wood, heard through wood */
const rap=(t0,v,x)=>{const to=panner(A,x,B.into),t2=[to,B.wet];for(const[f,k,d]of[[148,1,.17],[262,.62,.12],[455,.42,.085],[790,.2,.05]])note(f,t0,d,.2*v*k,{f1:f*.93,a:.003,to:t2});air(t0,.03,.3*v,850,{q:.7,a:.002,to:t2})};
const shoe=(t0,v,x)=>{const to=[panner(A,x,B.into),B.wet];note(88,t0,.13,.17*v,{f1:58,a:.006,to});note(236,t0,.06,.07*v,{f1:170,a:.005,ty:"triangle",to});air(t0,.05,.13*v,620,{q:.8,a:.006,to});air(t0+.09,.07,.06*v,1300,{q:.9,a:.02,to})};
const plank=(t0,v,x=.2,up=1)=>{const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain(),d=.75;o.type="sawtooth";o.frequency.setValueAtTime(up>0?52:74,t0);o.frequency.linearRampToValueAtTime(up>0?81:47,t0+d*.7);o.frequency.linearRampToValueAtTime(66,t0+d);f.type="bandpass";f.Q.value=7;f.frequency.setValueAtTime(up>0?520:760,t0);f.frequency.linearRampToValueAtTime(up>0?880:460,t0+d);
 v*=sc()*.16;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.16);g.gain.linearRampToValueAtTime(v*.35,t0+.34);g.gain.linearRampToValueAtTime(v*.85,t0+.5);g.gain.linearRampToValueAtTime(0,t0+d);o.connect(f).connect(g);g.connect(panner(A,x,B.into));g.connect(B.wet);o.start(t0);o.stop(t0+d+.02)};
const warm=(ns,t0,d,v)=>ns.forEach((m,i)=>{const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type="triangle";o.frequency.value=hz(m);o.detune.value=i%2?4:-4;f.type="lowpass";f.frequency.value=1200;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+d*.35);g.gain.setTargetAtTime(0,t0+d*.5,d*.13);o.connect(f).connect(g);g.connect(B.into);g.connect(B.wet);o.start(t0);o.stop(t0+d*1.3)});

const sfx={
 tunnel,breath,heart,clock,
 /* three knocks on the compartment door. Two together, and the third when you have stopped waiting for it */
 knock:S((n,times=3)=>{times=cl(floor(+times)||3,1,5);let a=n;for(let i=0;i<times;i++){const last=i==times-1&&times>2;if(last)a+=.62;rap(a,(last?.95:.75)*(soft()?.8:1),last?-.15:-.5);a+=.34}}),
 /* the first three notes, in tune. A streak adds a little light on top */
 right:S((n,streak=0)=>{duck(.55,.9);[81,84,88].forEach((m,i)=>bell(m,n+i*.12,.15,{d:1.7}));if(streak>2)bell(93,n+.38,.07,{d:1.5});warm([53,60,69],n+.05,1.3,.045)}),
 /* the same three notes, and the spring slips */
 wrong:S(n=>{duck(.1,1.7);const G=soft();[81,84].forEach((m,i)=>bell(m,n+i*.16,.14,{d:1.2,twin:12}));
  for(const[m,c,v]of[[87,0,.12],[88,-38,.09]]){const o=note(hz(m)*2**(c/1200),n+.34,1.6,v,{a:.006});o.frequency.setValueAtTime(hz(m)*2**(c/1200),n+.55);o.frequency.exponentialRampToValueAtTime(hz(m-5),n+1.9)}
  if(!G){note(62,n+.34,1.2,.2,{f1:41,a:.06});note(186,n+.34,.9,.07,{f1:123,a:.06,ty:"triangle"})}else warm([53,56],n+.3,1.4,.03)}),
 /* a candle goes out. candle(true): it is lit again */
 candle:S((n,lit)=>{if(lit===true){air(n,.16,.13,2600,{f1:4200,q:.8,a:.03});air(n+.12,.5,.05,900,{f1:500,a:.12});return}
  air(n,.2,.16,900,{f1:420,q:.8,a:.05});air(n+.13,.09,.07,4200,{f1:2600,q:1.2,a:.012});air(n+.22,1.1,.035,3300,{f1:5200,q:2,a:.2});note(587,n+.1,.5,.03,{f1:392,a:.03})}),
 /* the wheels stop. Everything stops. secs of real silence, then it creeps back. still(0) ends it at once */
 still:S((n,secs=3.2)=>{if(secs===0||secs===false){hush(.3);return}secs=cl(+secs||3.2,.3,12);cut(secs,soft()?.3:.012);
  if(!soft()&&secs>2.4){const r=random(),at=n+secs*(.55+random()*.2);if(r<.4)bell(88,at,.06,{twin:16,d:2.2});else if(r<.7)plank(at,.45,.5)}}),
 /* the light. Stops every loop, brings the lullaby back in tune */
 dawn:S(n=>{hush(.8);if(typeof car!="undefined"&&car&&car.id=="sleeper"&&typeof musicSwap=="function")musicSwap(dawn);warm([53,60,64,69,76],n+.1,3.6,.035);air(n+.2,2.6,.03,2200,{f1:5200,a:1.3,q:.7})}),

 /* ---- extras ---- */
 /* you doubted somebody real. Two small notes in their own voice, falling */
 hurt:S((n,ch)=>{duck(.3,1.8);let f=ch&&+ch.pitch||200;while(f<170)f*=2;while(f>420)f/=2;const to=[B.into,B.wet];hum(A,f*1.19,n+.05,.42,.12,{to,cut:1100});hum(A,f*.89,n+.5,1,.11,{to,from:f*1.12,cut:900,vib:.014});bell(77,n+1.25,.05,{d:1.6})}),
 /* the shape is closer. k 0..1. It swells and is cut off: the fright is the hole after it. Gentle: one low breath of a chord */
 near:S((n,k=.5)=>{k=cl(+k||0);if(soft()){warm([41,48,53],n,2,.05);return}const d=.95;note(58,n,d,.1+.08*k,{f1:74,rev:true});note(233,n,d,.045+.035*k,{f1:262,ty:"triangle",rev:true});note(247,n,d,.04+.03*k,{f1:277,ty:"triangle",rev:true});air(n,d,.07+.07*k,420,{f1:1300,q:.9,rev:true});plank(n+d+.75,.3+.4*k,mix(-.7,-.1,k));setT(d,()=>cut(1.5,.01))}),
 /* somebody walks by outside. steps(5,true): they stop at your door */
 steps:S((n,num=6,stops=false)=>{num=cl(floor(+num)||6,1,10);const l=own("steps");for(let i=0;i<num;i++){const x=num>1?i/(num-1):0,v=stops?mix(.35,1,x):1-abs(x-.5)*1.3;stepTo(l,n+i*(.56+(stops&&i==num-1?.1:0)),max(.15,v),stops?mix(-.8,-.1,x):mix(-.8,.8,x))}}),
 creak:S((n,v=.7)=>plank(n,cl(+v||.7,0,1),random()*1.2-.6,random()<.5?1:-1)),
 /* no words, just the shape of some */
 whisper:S((n,secs=1.4)=>{secs=cl(+secs||1.4,.3,5);const l=own("whisper"),p=panner(A,random()<.5?-.85:.85,l.g);let a=0,i=0;while(a<secs){const V=VOWEL["aeiou"[floor(random()*5)]],d=.09+random()*.1;air(n+a,d,.12,V[0]*1.5,{q:2.5,a:.03,to:p});air(n+a,d,.1,V[1],{q:5,a:.03,to:p});if(i++%3==0)air(n+a+d*.7,.07,.035,5200,{q:1.4,a:.02,to:p});a+=d*(random()<.25?2.3:1.05)}}),
 /* the station clock strikes. One too many is your decision */
 strike:S((n,times=1)=>{times=cl(floor(+times)||1,1,13);const l=own("strike"),to=l.g,gap=times>6?.62:.85;for(let i=0;i<times;i++){const a=n+i*gap;for(const[f,k,d]of[[392,1,1.7],[784.5,.45,1.1],[1071,.24,.7],[196,.55,1.5]])note(f,a,d,.1*k,{a:.006,to})}}),
 wind:S((n,clicks=5)=>{for(let i=0;i<cl(floor(+clicks)||5,1,12);i++){air(n+i*.17,.025,.11,2300,{q:3,a:.002});air(n+i*.17+.04,.02,.07,3500,{q:4,a:.002})}}),
 /* nobody came back. All the sound in the carriage is breathed in, and that's that */
 vanish:S(n=>{const d=soft()?1.6:1.15;air(n,d,.16,350,{f1:2400,q:.8,rev:true});note(175,n,d,.07,{f1:350,rev:true});if(soft())duck(.2,4);else setT(d,()=>cut(4,.01))}),
 /* before and after, side by side: the same note twice, not quite */
 reveal:S(n=>{bell(84,n,.12,{d:1.5});bell(84,n+.34,.11,{d:1.9,twin:30});note(hz(83),n+.34,1.4,.05,{a:.02})}),
 /* the reading lamp: false it dies, true it comes back */
 lamp:S((n,on)=>{if(on){note(100,n,.5,.05,{ty:"sawtooth",a:.02,f1:98});bell(96,n+.05,.03,{d:.6});return}for(const[a,d]of[[0,.07],[.13,.04],[.21,.16]]){note(100,n+a,d,.06,{ty:"sawtooth",a:.008});air(n+a,d*.6,.05,3800,{q:2,a:.004})}air(n+.4,.05,.09,1800,{q:2,a:.003});note(3136,n+.52,.5,.012,{a:.01})}),
 /* a finger on cold glass */
 glass:S(n=>{for(let i=0;i<2;i++)note(1180+i*90,n+i*.34,.3,.035,{f1:1420-i*200,a:.08,ty:"triangle"});air(n,.7,.03,2600,{q:3,a:.1})}),
 punch:S(n=>{air(n,.03,.18,1700,{q:1.5,a:.002});note(210,n,.07,.12,{f1:150,a:.003,ty:"triangle"});air(n+.11,.03,.12,2500,{q:2,a:.002});note(310,n+.11,.05,.07,{a:.003,ty:"triangle"})}),
 page:S(n=>{air(n,.22,.06,2400,{f1:4300,q:.8,a:.05})}),
 /* the corridor hums the three notes it knows. hum(true): and the last one */
 hum:S((n,whole=false)=>{const l=own("hum"),to=panner(A,-.4,l.g);[72,74,76,77].slice(0,whole?4:3).forEach((m,j)=>hum(A,hz(m),n+j*.72,j==(whole?3:2)?1.7:.74,.1,{to,from:hz(m-(j?1.5:.5)),cut:900}))}),
 /* the sound of a twist, for as long as it is on screen. twist(null) ends it. Ids without a sound do nothing */
 twist:S((n,id)=>{for(const k of["tw","tw2"])drop(k,.3);if(own_.clock&&own_.clock.how!==true){drop("clock",.05)}
  if(id=="breath_fast")breath(true,.7,{fast:true,name:"tw"});else if(id=="bag_breathes")breath(true,.7,{leather:true,name:"tw"});else if(id=="clock_back")clock("back");else if(id=="clock_none")drop("clock",.04)})
};
const stepTo=(l,a,v,x)=>{const to=panner(A,x,l.g);note(88,a,.13,.17*v,{f1:58,a:.006,to});note(236,a,.06,.08*v,{f1:170,a:.005,ty:"triangle",to});air(a,.05,.14*v,620,{q:.8,a:.006,to});air(a+.09,.07,.06*v,1300,{q:.9,a:.02,to})};
/* does f when the audio clock gets there. Dropped if the player leaves first */
const setT=(secs,f)=>{const l=own("wait"+(tk++));l.next=A.currentTime+secs;l.tick=()=>{for(const k in own_)if(own_[k]===l)delete own_[k];f();return 1e9};l.g.disconnect();going()};

/* ---------- voices ---------- */
/* the six, each with a little tune they talk in, a colour and a brightness */
const WAY={"Professor Quill":[[0,0,2,4,2,0,-3,0],"square",1500],"Madame Oriel":[[0,4,7,4,9,7,4,2],"triangle",3200],"Captain Brack":[[0,-2,0,0,-5,0,-2,-5],"sawtooth",1100],"Nana Pell":[[4,2,0,2,4,5,4,0],"square",1700],"Vince Slate":[[0,0,0,3,0,0,-2,3],"sawtooth",1400],"The Great Ludo":[[0,5,7,5,0,5,12,7],"square",2300]};
const PLAIN=[[0,2,-1,3,0,-2,1,0],"square",1500],way=ch=>WAY[ch&&ch.n]||PLAIN,NAMES=Object.keys(WAY);
let spoke=-9,syll=0;const count=at=>{const n=A.currentTime+at;if(n-spoke>.42)syll=0;else syll++;spoke=n;return syll};
/* one syllable */
const syl=function(ch,pitch,at,o={}){
 if(!bus())return;const w=o.way||way(ch),b0=+(ch&&ch.pitch)||+pitch||180,i=o.i??count(at),t0=A.currentTime+at+.006,d=o.d||.092,to=o.to||[B.into,B.wet];
 const semi=(o.semi??w[0][i%w[0].length])+(o.up||0),jit=o.exact?1:1+cl((+pitch||b0)/b0-1,-.3,.3)*.12,f=cl(b0*2**(semi/12)*jit,45,1400),v=.105*(o.v??1)*(w[1]=="triangle"?1.7:1)*(soft()?.85:1),V=VOWEL["aeoiu"[o.exact?0:(i*7+3)%5]];
 const g=A.createGain(),G=g.gain,lo=A.createBiquadFilter(),q=A.createBiquadFilter(),qg=A.createGain(),x=A.createOscillator();for(const y of[].concat(to))g.connect(y);
 x.type=w[1];x.frequency.setValueAtTime(f*(o.rev?.93:1.03),t0);x.frequency.exponentialRampToValueAtTime(f*(o.rev?1.03:.97),t0+d);lo.type="lowpass";lo.frequency.value=w[2]*.75;lo.Q.value=.5;q.type="bandpass";q.frequency.value=V[0]*1.15;q.Q.value=3;qg.gain.value=.8;
 if(o.rev){G.setValueAtTime(.0001,t0);G.exponentialRampToValueAtTime(v,t0+d*.92);G.linearRampToValueAtTime(0,t0+d)}else{G.setValueAtTime(0,t0);G.linearRampToValueAtTime(v,t0+(o.a||.007));G.setValueAtTime(v,t0+d*.55);G.linearRampToValueAtTime(0,t0+d)}
 x.connect(lo).connect(g);x.connect(q).connect(qg).connect(g);x.start(t0);x.stop(t0+d+.02);
}
const TUNE=LULL.flat().map(x=>x[1]);
const voices={
 /* them. Everything below is not them */
 normal:(ch,p,at=0,o)=>syl(ch,p,at,o),
 /* two people a semitone apart in one mouth */
 doubled(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at);syl(ch,p,at,{...o,i,v:.72});syl(ch,p,at+.014,{...o,i,v:.66,up:-1})},
 /* every syllable is sucked in instead of spoken */
 backwards:(ch,p,at=0,o)=>syl(ch,p,at,{...o,rev:true,d:.17,v:1.15}),
 /* the right voice, half a second after the words */
 late:(ch,p,at=0,o)=>syl(ch,p,at+.5,o),
 /* only air */
 whispered(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at),V=VOWEL["aeoiu"[(i*7+3)%5]],t0=A.currentTime+at+.006,to=o.to||[B.into,B.wet],v=o.v??1;air(t0,.11,.34*v,V[0]*1.6,{q:2.2,a:.018,to});air(t0,.1,.26*v,V[1]*1.1,{q:4,a:.018,to});if(i%3==0)air(t0,.05,.06*v,5200,{q:1.3,a:.012,to})},
 /* the right pitch and no melody at all */
 flat:(ch,p,at=0,o)=>syl(ch,p,at,{...o,semi:0,exact:true,d:.075}),
 /* the same three sounds, exactly the same, for ever */
 stuck(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at);syl(ch,p,at,{...o,semi:way(ch)[0][i%3+1],exact:true})},
 /* something an octave lower says it too, a touch behind */
 under(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at);syl(ch,p,at,{...o,i,v:.75});syl({pitch:max(55,(ch?.pitch||180)/2)},p,at+.05,{...o,i,way:[way(ch)[0],"sawtooth",700],v:.8,d:.13})},
 /* their pitch, somebody else's way of talking */
 borrowed:(ch,p,at=0,o)=>syl(ch,p,at,{...o,way:WAY[NAMES[(max(0,NAMES.indexOf(ch&&ch.n))+2)%6]]}),
 /* "we" */
 crowd(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at),b=ch?.pitch||180;syl(ch,p,at,{...o,i,v:.6});[[1.26,.03,-.8],[.75,.055,.8]].forEach(([k,d,x])=>syl({n:ch?.n,pitch:b*k},p,at+d,{...o,i,exact:true,v:.42,to:[panner(A,x,o.to||B.into)]}))},
 /* every fourth sound is a hole */
 holes(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at);if(i%4==2)return air(A.currentTime+at+.006,.02,.05,2600,{q:3,a:.002});syl(ch,p,at,{...o,i})},
 /* kinder than the real one: it talks in the notes of the lullaby, perfectly in tune. So does the one at dawn */
 sung(ch,p,at=0,o={}){if(!bus())return;const i=o.i??count(at),b=+(ch&&ch.pitch)||220;let m=TUNE[i%TUNE.length];while(hz(m)>b*1.7)m-=12;syl({pitch:hz(m)},hz(m),at,{...o,i,way:[[0],"triangle",2600],exact:true,d:.13,a:.02,v:.95})},
 none(){}
};
/* which wrong voice goes with which twist, if you want one */
const voiceFor={silent:"none",stuck:"stuck",mouth_late:"normal",voice_only:"normal",echo:"doubled",we:"crowd",stolen:"borrowed",never_met:"flat",teeth:"under",seam:"doubled",no_mouth:"whispered",smile_fixed:"flat"};
/* a copy of a character that talks this way, for actor() and say(). CH itself is never touched */
const voiced=(ch,kind="normal")=>({...ch,voice:p=>(voices[kind]||voices.normal)(ch,p)});
/* one muttered half sentence, no words. Gives back how long it lasts, so the mouth can move for exactly that long */
const mutter=function(ch,kind="normal",v=.6){
 let a=0,i=0;const n=5+floor(random()*7),at=[];for(;i<n;i++){at.push(a);a+=.092+random()*.03+(i%4==3||random()<.18?.1:0)}
 if(bus()){const l=own("mutter",.05),f=voices[kind]||voices.normal;at.forEach((x,i)=>f(ch,(ch?.pitch||180)*(.86+random()*.35),x,{i,v,to:l.g}))}return a;
}

/* ================================================================================================
   FOR THE GAME MAKER (all safe before the first tap, with sound off, and at any moment)
   sfx.tunnel(on)          use together with setTun(on), any order       sfx.still(secs=3.2)  total silence, then it creeps back
   sfx.right(streak=0)  wrong()  hurt(ch)  reveal()                      sfx.near(k 0..1)     the shape is closer
   sfx.candle()  candle(true) relit                                      sfx.dawn()           also swaps to tunes.dawn by itself
   sfx.clock()  one tick; clock(true) runs, clock("back"), clock(false)  sfx.heart(rate), heart(0)
   sfx.breath(true,near)  breath(true,newNear) moves it  breath(false)   sfx.twist(id) / twist(null)
   sfx.knock(n=3) steps(n=6,stops) creak() whisper(secs) strike(n) wind() vanish() lamp(on) glass() punch() page() hum(whole)
   Sleeper.wheels(k 0..1, seconds)  the train itself                     Sleeper.hush(fade)   stops every loop. Call it in end()
   ================================================================================================ */
Object.assign(Sleeper,{music,tunes:{...(Sleeper.tunes||{}),dawn,dark},sfx:{...(Sleeper.sfx||{}),...sfx},voices,voiceFor,voiced,mutter,hush,
 wheels:(k,secs=1)=>wheels(cl(+k||0),max(.01,secs/3)),LULLABY:LULL,tuning:h=>({beat:by(BEATS,h),sag:by(SAG,h),of:n=>cents(n,h),broken:Object.keys(TEETH).filter(n=>TEETH[n]<=h).map(Number)})});
if(Sleeper.cast){const c=Sleeper.cast;if(c.it&&!c.it.voice)c.it.voice=p=>voices.sung(c.it,p);if(c.conductor&&!c.conductor.voice)c.conductor.voice=p=>voices.normal(c.conductor,p)}
})()}
