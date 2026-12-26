/* ---------- the main menu tunes ----------
   Two of them, taking turns. The other one plays each time you come back to the menu from a game, or open the page again.

   Full Steam
   Electro swing, played live by the browser: stomping drums, plucked chords, muted brass and a tune to hum.
   Four bars of drums, then 32 bars round and round. Two beats are one clack of the rails, and it is in D minor like the house band. */
const STEAM=(()=>{
function more(C,dest,vol){
 const g0=C.createGain();g0.gain.value=vol;g0.connect(dest);const K=kit(C,g0),{bus,wet,nz,env,osc,amp}=K;
 const filt=(ty,f,q,to)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const kick=(t,v,top=130)=>{const g=amp(bus);env(g,.003,v,.2,t,.05);const o=osc("sine",top,t,.32,g);o.frequency.exponentialRampToValueAtTime(46,t+.09)};
 const hit=(t,v,f,q,d,ty="highpass",wetv)=>{const s=C.createBufferSource(),g=amp(bus);if(wetv)g.connect(wet);s.buffer=nz;env(g,.002,v,d,t,.02);s.connect(filt(ty,f,q,g));s.start(t,random()*.7);s.stop(t+d+.08)};
 const snare=(t,v)=>{hit(t,v,1700,.6,.12,"bandpass",1);const g=amp(bus);env(g,.002,v*.45,.07,t);osc("triangle",190,t,.15,g)};
 const pizz=(n,t,v,to=[bus,wet])=>{const g=amp(...to);env(g,.003,v,.2,t,.06);const b=filt("lowpass",2200,1,g);b.frequency.setValueAtTime(2200,t);b.frequency.exponentialRampToValueAtTime(350,t+.16);osc("triangle",N_(n),t,.35,b);const s=amp(b);s.gain.value=.25;osc("sawtooth",N_(n),t,.35,s)};
 const pad=(ns,t,d,v,cut=900,ty="sawtooth")=>{const g=amp(bus,wet),b=filt("lowpass",cut,.4,g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d+.25);for(const n of ns){osc(ty,N_(n),t,d+.3,b,-6);osc(ty,N_(n),t,d+.3,b,6)}};
 const blow=(n,t,d,v,{cut=2000,ty="sawtooth",vib=12,scoop=-60,to=[bus,wet],q=.8,bite=1.6}={})=>{const g=amp(...to),b=filt("lowpass",cut,q,g);b.frequency.setValueAtTime(cut*.45,t);b.frequency.linearRampToValueAtTime(cut*bite,t+.05);b.frequency.setTargetAtTime(cut,t+.06,.08);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+max(.03,d*.75));g.gain.linearRampToValueAtTime(.0001,t+d+.05);
  let l=null;if(d>.5){l=C.createGain();l.gain.setValueAtTime(0,t);l.gain.linearRampToValueAtTime(vib,t+.45);osc("sine",5.5,t,d+.1,l)}for(const x of[-5,5]){const o=osc(ty,N_(n),t,d+.1,b,x);o.detune.setValueAtTime(x+scoop,t);o.detune.linearRampToValueAtTime(x,t+.05);l?.connect(o.detune)}};
 return{...K,filt,kick,hit,snare,pizz,pad,blow,stop(){setTimeout(()=>g0.disconnect(),200)}};
}

/* chords: bass note, then the notes above it */
const SCH={D:[38,[57,62,65,71]],G:[43,[58,62,64,67]],A:[45,[55,61,64,67]],E:[40,[56,62,64,71]]};
const SF="DDADDGADDDADDGADGDADGDEADDADDGAD";
/* the tune, a bar at a time: beat, note, length in beats */
const HK=[[[0,74,.5],[.66,77,.3],[1,81,.6],[2,80,.4],[2.66,81,.9]],[[0,77,.5],[.66,74,.3],[1,77,.6],[2.66,74,.9]],[[0,73,.5],[.66,76,.3],[1,79,.6],[2,78,.4],[2.66,79,.9]],[[0,77,.5],[.66,76,.3],[1,74,1.2]],[[0,74,.5],[.66,77,.3],[1,81,.6],[2,80,.4],[2.66,81,.9]],[[0,82,.5],[.66,81,.3],[1,79,.6],[2.66,82,.9]],[[0,81,.5],[.66,79,.3],[1,76,.5],[1.66,73,.3],[2,76,.5],[2.66,79,.3],[3,76,.6]],[[0,74,.4],[2,69,.4],[2.66,74,.6]]];
/* the middle part */
const HB=[[[0,82,1.5],[2,79,.6],[2.66,82,1.1]],[[0,81,1.5],[2,77,.6],[2.66,81,1.1]],[[0,79,.6],[.66,76,.3],[1,73,.6],[2,76,.6],[2.66,79,1.1]],[[0,77,2.4]],[[0,82,1.5],[2,79,.6],[2.66,82,1.1]],[[0,81,1.5],[2,77,.6],[2.66,81,1.1]],[[0,80,.6],[.66,76,.3],[1,74,.6],[2,80,.6],[2.66,83,1]],[[0,81,.5],[1,81,.5],[2,81,.4],[2.66,82,.3],[3,81,.6]]];
function steam(C,dest){const K=more(C,dest,.72),B=.435;
 return{lp:K.lp,len:B*4,stop:K.stop,bar(i,t0){const intro=i<4,k=intro?i:(i-4)%32,q=k%8,sec=intro?-1:floor(k/8),at=b=>t0+b*B,[r,ns]=SCH[intro?"DDDA"[i]:SF[k]];
  const lo=r>43?r-12:r;K.bass(lo,at(0),.3,.4);K.bass(lo+7,at(2),.3,.34);if(q%2)K.bass(lo+(q==7?1:3),at(3.33),.12,.2);
  const stopT=sec>=0&&q==7;for(let b=0;b<4;b++){if(!(stopT&&(b==1||b==3)))K.kick(at(b),.42);K.hit(at(b+.66),.045,7000,.5,.04)}
  for(const b of[1,3]){K.snare(at(b),.12);ns.forEach((n,j)=>K.pizz(n,at(b)+j*.004,.075));K.keys(ns.slice(1),at(b),.12,.03)}if(q==7||i==3)for(const b of[2.66,3.33])K.snare(at(b),.09);
  if(intro){if(i==3)[69,70,71,73].forEach((n,j)=>K.blow(n,at([1,1.66,2.33,3][j]),.16,.05));return}
  if(sec==2)for(const[b,n,d]of HB[q]){K.blow(n,at(b),d*B,.055,{ty:"square",cut:1500,vib:18,scoop:-90,bite:1.1});K.pad([n-12],at(b),d*B*.8,.012,1500)}
  else for(const[b,n,d]of HK[q]){K.blow(n,at(b),d*B*.85,.075,{cut:2300,scoop:b?-40:-120});if(sec!=0)K.blow(n-(q==2||q==6?3:5),at(b),d*B*.8,.035,{cut:1700})}
  if(sec==1||sec==3)if(q%2)for(const[b,n]of[[3,ns[3]+12],[3.33,ns[2]+12],[3.66,ns[1]+12]])K.lead.vibes(N_(n-12),at(b),.2,.05)}}}
/* the extra players, for other tunes to use */
steam.more=more;return steam})();

/* Midnight to Mumbai: film-song strings, sitar and dhol. Four bars of drums, then the sitar, then strings, then both */
const MUMBAI=(()=>{
/* chords: bass note, then the notes above it */
const MC=[[38,[62,65,69]],[38,[62,65,69]],[43,[62,67,70]],[38,[62,65,69]],[34,[62,65,70]],[36,[60,64,67]],[33,[61,64,69]],[33,[61,64,67]]];
/* the tune, a bar at a time: beat, note, length in beats */
const MT=[[[0,74,.6],[.66,76,.3],[1,77,.6],[1.66,76,.3],[2,74,.6],[2.66,73,.3],[3,74,.9]],[[0,81,1],[1,79,.6],[1.66,77,.3],[2,76,.6],[2.66,77,1.2]],[[0,79,.6],[.66,77,.3],[1,79,.6],[1.66,82,.3],[2,81,.6],[2.66,79,.3],[3,77,.9]],[[0,76,.6],[.66,77,.3],[1,74,2.5]],[[0,82,1],[1,81,.6],[1.66,79,.3],[2,77,.6],[2.66,79,.3],[3,77,.9]],[[0,79,1],[1,77,.6],[1.66,76,.3],[2,72,.6],[2.66,76,.3],[3,79,.9]],[[0,76,.6],[.66,77,.3],[1,76,.6],[1.66,73,.3],[2,76,.6],[2.66,79,.3],[3,77,.9]],[[0,76,.6],[.66,73,.3],[1,69,.6],[2,73,.4],[2.66,76,1.2]]];
const drum=(K,t,v)=>{const g=K.amp(K.bus,K.wet);K.env(g,.002,v,.04,t,.02);K.osc("sine",430,t,.1,g)};
function mumbai(C,dest){const K=STEAM.more(C,dest,.82),B=.435;
 return{lp:K.lp,len:B*4,stop:K.stop,bar(i,t0){const intro=i<4,k=intro?i%2:(i-4)%8,sec=intro?-1:floor((i-4)/8)%3,at=b=>t0+b*B,[r,ns]=MC[k];
  for(const[b,v]of[[0,.42],[1.66,.26],[3,.32]])K.kick(at(b),v,170);for(const[b,v]of[[.66,.07],[1,.12],[2,.12],[2.66,.07],[3.66,.1]]){K.hit(at(b),v,2600,1.4,.035,"bandpass");drum(K,at(b),v*.6)}
  for(let b=0;b<4;b+=.5)K.hit(at(b),b%1?.02:.03,8500,.5,.03);
  K.bass(r,at(0),.5,.36);K.bass(r+12,at(1.66),.15,.18);K.bass(r+7,at(2.66),.4,.26);
  if(i%2==0||k>2)K.pad([50,57],t0,B*3.7,.012,500);if(intro){if(i>1)[62,69,74,69].forEach((n,j)=>K.lead.oud(N_(n),at(j),.3,.06));return}
  for(const b of[1,2.66])ns.forEach((n,j)=>K.pizz(n+12,at(b)+j*.005,.04));
  for(const[b,n,d]of MT[k]){if(sec!=1){K.lead.koto(N_(n-12),at(b),d*B,.13);if(d>.8)K.lead.koto(N_(n-12),at(b+.33),.1,.045)}
   if(sec>0)K.blow(n,at(b),d*B,.036,{cut:2600,vib:16,scoop:-70});if(sec==1)K.blow(n-12,at(b),d*B,.03,{cut:1500,vib:14,scoop:-50})}
  if(sec==0&&k%4==3)[81,79,77,76].forEach((n,j)=>K.blow(n,at(2+j*.5),.2,.025,{cut:2400}))}}}
return mumbai})();

/* whichever tune wasn't played last time */
const MENU_TUNES=[STEAM,MUMBAI];
function menuTune(C,dest){const n=((store_("nst-tune")|0)+1)%MENU_TUNES.length;store_("nst-tune",n);return MENU_TUNES[n](C,dest)}
