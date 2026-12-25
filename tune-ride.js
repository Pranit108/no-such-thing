/* ---------- the music while you play No Such Thing ---------- */
/* Quiz-show suspense that comes and goes. The music is made of short parts: a clock alone, a creeping bass, a climb, a peak, a tiptoe tune, a heartbeat, a few lonely bells.
   Each phrase starts low, usually rises, then stops dead and leaves only the train for a few seconds. The next phrase picks other parts and another key, so two matches never sound the same.
   Played live with the instruments in music.js, on the same beat as the rails */
const RIDE_TUNE=(()=>{
 /* two bars each: bass note, then the strings */
 const ROADS=[
  [[38,[50,57,62,65]],[34,[50,58,62,67]],[31,[50,55,58,62]],[33,[49,57,61,64]]],
  [[38,[50,57,62,65]],[39,[51,58,63,67]],[38,[50,57,62,65]],[33,[49,55,61,64]]],
  [[38,[50,57,62,65]],[36,[48,55,60,64]],[34,[50,58,62,65]],[33,[49,57,61,64]]]];
 /* the order the climb runs through the chord */
 const RUNS=[[0,1,2,1,3,1,2,1],[3,2,1,0,1,2,3,2],[0,2,1,3,0,2,1,3]];
 /* the tiptoe tune: beat and note, bar by bar */
 const TIPTOE=[[[0,74],[.5,73],[1,74],[2,69],[3,65]],[[1,65],[1.5,67],[2,68],[2.5,69]],[[0,70],[.5,69],[1,70],[2,65],[3,62]],[[0,64],[.5,65],[1,64],[2,61]]];
 const BELLS=[[[0,69],[3,65]],[[2,62]],[[0,70],[3,67]],[[1,64]],[[0,65],[2.5,64]],[[1,61]]];
 /* bars in each part */
 const BARS={clock:3,creep:4,climb:8,peak:4,tiptoe:8,heart:4,bells:6,snaps:6,hush:3,long:5};
 return(C,dest)=>{
  const{lp,bus,wet,env,osc,amp,brush,bass,lead}=kit(C,dest);
  const pluck=(m,t0,v,d)=>{const f=N_(m),g=amp(bus,wet),b=C.createBiquadFilter(),s=amp(b);b.type="lowpass";b.frequency.setValueAtTime(f*7,t0);b.frequency.exponentialRampToValueAtTime(f*1.500,t0+.12);env(g,.003,v,d,t0);b.connect(g);osc("triangle",f,t0,d+.15,b);s.gain.value=.3;osc("sawtooth",f,t0,d+.15,s,6)};
  const kick=(t0,v)=>{const g=amp(bus);env(g,.003,v,.2,t0);osc("sine",120,t0,.4,g).frequency.exponentialRampToValueAtTime(46,t0+.09)};
  const snare=(t0,v)=>{const g=amp(bus);brush(t0,v,1900,.6,.15);env(g,.002,v*.8,.07,t0);osc("triangle",190,t0,.2,g)};
  const snap=(t0,v)=>{brush(t0,v,2300,3,.05);brush(t0+.012,v*.7,1700,2,.09)};
  const tick=(t0,hi,v)=>{const g=amp(bus,wet);env(g,.001,v,.035,t0);osc("square",hi?1900:1420,t0,.1,g);brush(t0,v*.8,hi?5200:3900,4,.02)};
  const strings=(ns,t0,d,v,from,to)=>{const g=amp(bus,wet),b=C.createBiquadFilter();b.type="lowpass";b.frequency.setValueAtTime(from,t0);b.frequency.linearRampToValueAtTime(to,t0+d);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+d*.45);g.gain.setValueAtTime(v,t0+d*.8);g.gain.linearRampToValueAtTime(.0001,t0+d+.1);b.connect(g);for(const n of ns)for(const q of[-8,7])osc("sawtooth",N_(n),t0,d+.2,b,q)};

  /* --- what comes next --- */
  let list=[],k=0,phrase=0,key=0,road=ROADS[0],run=RUNS[0],last={},bag=["rise2","bare","tune"];
  /* picks one, but not the one it picked last time */
  const other=(name,L)=>{const x=pick(L.filter(y=>y!==last[name]));last[name]=x;return x};
  /* every shape gets its turn before one comes back */
  const next_=()=>{if(!bag.length)bag=shuf(["rise","tune","bare","rise2"]);if(bag.at(-1)==last.shape)bag.reverse();return last.shape=bag.pop()};
  function compose(){
   if(phrase){key=other("key",[0,3,-2,5]);road=other("road",ROADS);run=other("run",RUNS)}
   const shape=phrase?next_():"rise",low=phrase?other("low",["clock","creep","heart","bells"]):"clock";
   list={rise:[low,low=="creep"?"snaps":"creep","climb","peak","long"],rise2:[low,"climb","hush","peak","hush"],tune:[low,"tiptoe","hush"],bare:[low,"hush",other("mid",["snaps","bells","heart"].filter(x=>x!==low)),"long"]}[shape];
   phrase++;k=0;
  }
  const PART={
   clock(k,at){for(let b=0;b<4;b++)tick(at(b),b%2==0,.075+k*.015)},
   creep(k,at,r){for(const[b,n]of[[0,r],[1.5,r],[2,r+7],[3.5,r+(k%2?6:3)]])pluck(n,at(b),.2,.16);for(const b of[0,2])tick(at(b),!b,.04)},
   climb(k,at,r,ch,t0){const q=k/7,L=[ch[2],ch[3],ch[1]+12,ch[2]+12];
    for(let b=0;b<4;b++)tick(at(b),b%2==0,.035+.035*q);
    for(let b=0;b<4;b+=.5)pluck(r+(b==3.500?12:0),at(b),b%1?.09:.17,.12);
    if(k%2==0)strings(ch,t0,BEAT*8,.02+.026*q,450+500*q,700+1700*q);
    if(k>1)for(let b=0;b<8;b++)pluck(L[run[b]]+(k>5?12:0),at(b/2),.06+.075*q,.09);
    if(k>3){kick(at(0),.26);kick(at(2),.2)}},
   peak(k,at,r,ch,t0){const L=[ch[2],ch[3],ch[1]+12,ch[2]+12];
    kick(at(0),.34);kick(at(.5),.2);kick(at(2.500),.26);snare(at(1),.085);snare(at(3),.085);
    for(let b=0;b<4;b+=.5){brush(at(b),b%1?.03:.018,8500,.6,.035,"highpass");pluck(r+(b%1?12:0),at(b),.17,.12)}
    if(k%2==0)strings(ch,t0,BEAT*(k==2?7:8),.046,1100,2500);
    for(let b=0;b<8;b++)if(k<3||b<6)pluck(L[run[b]]+12,at(b/2),.14,.09)},
   tiptoe(k,at,r,ch){for(const[b,n]of[[0,r],[2,r+7]])bass(n,at(b),.13,.2);snap(at(1),.1);snap(at(3),.1);
    if(k>1)for(const[b,m]of TIPTOE[k%4])pluck(m+key,at(b),.24,.14);if(k>5)for(const[b,m]of TIPTOE[k%4])lead.vibes(N_(m-12+key),at(b),.3,.05)},
   heart(k,at,r,ch,t0){kick(at(0),.34);kick(at(.6),.2);kick(at(2),.3);kick(at(2.600),.17);if(k==0)strings([ch[3]+12],t0,BEAT*15,.03,900,1900)},
   bells(k,at){for(const[b,m]of BELLS[k])lead[k%4>1?"vibes":"bells"](N_(m-(k%4>1?0:12)+key),at(b),1,.1)},
   snaps(k,at,r){for(const[b,n]of[[0,r],[.5,r],[2.500,r+3],[3,r]])bass(n,at(b),.15,.24);snap(at(1),.11);snap(at(3),.11);if(k>1)for(const b of[1.5,3.5])brush(at(b),.02,8500,.6,.035,"highpass");if(k%2)pluck(62+key,at(3.500),.15,.1)},
   /* nothing but the train. A hit on the way in, if something loud was cut off */
   hush(k,at,r){if(!k&&last.loud){kick(at(0),.45);pluck(r,at(0),.26,.5);lead.bells(N_(49+key),at(0),1,.1)}},
   long(k,at,r,ch){PART.hush(k,at,r,ch)}
  };
  /* one bar starting at time t0 */
  function bar(i,t0){
   if(!list.length)compose();
   const p=list[0],[r,ch]=road[(k>>1)%4].map(x=>Array.isArray(x)?x.map(n=>n+key):x+key);
   PART[p](k,b=>t0+b*BEAT,r,ch,t0);last.part=p;
   if(++k>=BARS[p]){last.loud=p=="climb"||p=="peak";k=0;list.shift()}
  }
  return{bar,lp,now:()=>last.part};
 };
})();
