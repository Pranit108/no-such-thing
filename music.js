/* ---------- the band ---------- */
/* A small sneaky-jazz group, played live by the browser: walking bass, brushes, electric piano and one lead that changes with the scenery.
   One beat is half a clack of the rails, so the music rides on the train. */
const BEAT=.435,SW=.66;
const N_=n=>440*2**((n-69)/12);
/* root, chord tones for the piano, bass colour tones */
const CH_={Dm6:[38,[53,57,59,64],[3,7]],Gm7:[43,[53,58,62,65],[3,7]],Bb7:[46,[56,62,65,67],[4,7]],A7:[45,[55,61,64,70],[4,7]],C9:[36,[52,58,62,64],[4,7]],Fmaj:[41,[52,57,60,64],[4,7]],Bbmaj:[46,[53,57,62,65],[4,7]],Em7b:[40,[55,58,62,67],[3,6]],E7:[40,[56,62,65,67],[4,7]]};
const A8=["Dm6","Dm6","Gm7","Dm6","Bb7","A7","Dm6","A7"],B8=["Gm7","C9","Fmaj","Bbmaj","Em7b","A7","Dm6","A7"],FORM=[...A8,...A8.slice(0,6),"Dm6","Dm6",...B8,...A8.slice(0,6),"Dm6","A7"];
/* what the lead plays where: scale in semitones above D, and the instrument */
const LEAD={hills:[[0,3,5,7,9,10],"vibes"],japan:[[0,2,3,7,8],"koto"],mountains:[[0,2,3,5,7,10],"bells"],city:[[0,3,5,6,7,10],"horn"],coast:[[0,3,5,7,10],"marimba"],desert:[[0,2,3,5,7,8],"oud"]};
/* short tunes: beat, step up the scale, length. Each is played, answered and rested on */
const TUNES=[[[0,4,.6],[1.660,3,.3],[2,2,.6],[3.660,0,1.200]],[[.660,0,.3],[1,2,.5],[1.660,3,.3],[2,4,1],[3.660,3,.3],[4,2,1.300]],[[0,5,.5],[.660,4,.3],[1,5,.8],[2.660,3,.3],[3,2,.5],[3.660,1,1]],[[1,2,.3],[1.660,2,.3],[2,3,.6],[3,5,.5],[4,4,1.600]],[[0,0,.4],[1,3,.4],[2,2,.4],[2.660,3,.3],[3,4,.4],[4,6,1.400]]];

/* the instruments, for any mode to write its own music with */
function kit(C,dest){
 const lp=C.createBiquadFilter(),bus=C.createGain(),wet=C.createGain(),cv_=C.createConvolver();lp.type="lowpass";lp.frequency.value=9000;lp.Q.value=.3;bus.connect(lp).connect(dest);
 const L=floor(C.sampleRate*1.700),ir=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(random()*2-1)*(1-i/L)**3.200}cv_.buffer=ir;wet.gain.value=.16;wet.connect(cv_).connect(lp);
 const nz=C.createBuffer(1,C.sampleRate,C.sampleRate),nd=nz.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=random()*2-1;
 const env=(g,a,v,d,t0,rel=.05)=>{g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+a+d+rel)};
 const osc=(ty,f,t0,d,to,det=0)=>{const o=C.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t0);o.detune.value=det;o.connect(to);o.start(t0);o.stop(t0+d);return o};
 const amp=(...to)=>{const g=C.createGain();for(const x of to)g.connect(x);return g};
 const brush=(t0,v,f,q,d,ty="bandpass")=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),g=amp(bus);s.buffer=nz;b.type=ty;b.frequency.value=f;b.Q.value=q;env(g,.006,v,d,t0,.02);s.connect(b).connect(g);s.start(t0,random()*.8);s.stop(t0+d+.1)};
 const bass=(n,t0,d,v=.3)=>{const g=amp(bus),f=C.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(900,t0);f.frequency.exponentialRampToValueAtTime(260,t0+.18);env(g,.012,v,d,t0,.06);f.connect(g);osc("triangle",N_(n),t0,d+.2,f);const s=amp(g);s.gain.value=.55;osc("sine",N_(n),t0,d+.2,s);brush(t0,.018,1500,1.200,.02)};
 const keys=(ns,t0,d,v)=>ns.forEach((n,i)=>{const g=amp(bus,wet),f=N_(n),m=C.createGain();env(g,.008,v*(1-i*.08),d,t0,.12);const o=osc("sine",f,t0,d+.3,g);m.gain.setValueAtTime(f*1.100,t0);m.gain.exponentialRampToValueAtTime(f*.05,t0+.35);m.connect(o.frequency);osc("sine",f*2,t0,d+.3,m)});
 const lead={
  vibes(f,t0,d,v){const g=amp(bus,wet),tr=C.createGain();tr.gain.value=.8;const l=osc("sine",5.200,t0,2.200,amp());l.disconnect();const lg_=C.createGain();lg_.gain.value=.2;l.connect(lg_).connect(tr.gain);env(g,.004,v,1.500,t0);tr.connect(g);osc("sine",f*2,t0,2,tr);const h=amp(tr);env(h,.002,.28,.16,t0);osc("sine",f*8,t0,.4,h)},
  bells(f,t0,d,v){const g=amp(bus,wet);env(g,.003,v*.72,1.100,t0);osc("sine",f*4,t0,1.500,g);const h=amp(g);env(h,.002,.35,.3,t0);osc("sine",f*4*2.756,t0,.6,h);const q=amp(g);q.gain.value=.5;osc("sine",f*2,t0,1.500,q)},
  koto(f,t0,d,v){const g=amp(bus,wet),b=C.createBiquadFilter();b.type="lowpass";b.frequency.setValueAtTime(5200,t0);b.frequency.exponentialRampToValueAtTime(700,t0+.35);env(g,.003,v*.95,.85,t0);b.connect(g);const o=osc("triangle",f*2,t0,1.200,b);o.detune.setValueAtTime(38,t0);o.detune.exponentialRampToValueAtTime(1,t0+.09);const s=amp(b);s.gain.value=.22;osc("sawtooth",f*2,t0,1.200,s,4)},
  oud(f,t0,d,v){const g=amp(bus,wet),b=C.createBiquadFilter();b.type="lowpass";b.Q.value=2;b.frequency.setValueAtTime(2600,t0);b.frequency.exponentialRampToValueAtTime(420,t0+.3);env(g,.003,v*.95,.6,t0);b.connect(g);osc("sawtooth",f,t0,.9,b,-5);osc("triangle",f,t0,.9,b,5)},
  marimba(f,t0,d,v){const g=amp(bus,wet);env(g,.003,v*1.200,.38,t0);osc("sine",f*2,t0,.6,g);const h=amp(g);env(h,.002,.3,.07,t0);osc("sine",f*7.900,t0,.2,h)},
  horn(f,t0,d,v){const g=amp(bus,wet),b=C.createBiquadFilter();b.type="bandpass";b.frequency.value=1250;b.Q.value=.9;const e=max(d,.18);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v*1.250,t0+.05);g.gain.setValueAtTime(v*1.100,t0+e*.7);g.gain.exponentialRampToValueAtTime(.0001,t0+e+.12);b.connect(g);const o=osc("sawtooth",f*2,t0,e+.2,b),l=C.createGain();l.gain.setValueAtTime(0,t0);l.gain.linearRampToValueAtTime(d>.5?16:0,t0+.4);osc("sine",5.400,t0,e+.2,l);l.connect(o.detune);o.detune.setValueAtTime(-55,t0);o.detune.linearRampToValueAtTime(0,t0+.07)}};
 return{C,lp,bus,wet,nz,env,osc,amp,brush,bass,keys,lead};
}
function band(C,dest,place){
 const{lp,bus,wet,env,osc,amp,brush,bass,keys,lead}=kit(C,dest);
 let tune=TUNES[0],up=0;
 /* one bar of music starting at time t0 */
 function bar(i,t0){
  const at=b=>t0+(floor(b)+((b%1)>.5?SW:b%1))*BEAT,k=i%32,[root,notes,col]=CH_[FORM[k]],next=CH_[FORM[(k+1)%32]][0],r=root>43?root-12:root,nx=next>43?next-12:next,intro=i<4;
  const w=[r,r+col[0],r+col[1],nx+(nx>r?-1:1)];if(random()<.3)w[2]=r+12;w.forEach((n,b)=>bass(n,at(b),b==3?.3:.36,.17));if(random()<.18)bass(w[3],at(2.660),.12,.1);
  for(const[b,v]of[[0,.02],[1,.03],[1.660,.018],[2,.02],[3,.03],[3.660,.018]])brush(at(b),v,7200,.5,.07,"highpass");
  for(const b of[1,3])brush(at(b),.05,2100,.7,.13);
  if(!intro){const p=[[[0,.5],[1.660,.7]],[[1.660,.4],[3,.5]],[[.660,.5],[2,.8]],[[1,.25],[2.660,.6]]][floor(random()*4)];for(const[b,d]of p)keys(notes,at(b),d,.055)}
  else if(i%2==0)keys(notes,at(0),1.400,.05);
  if(intro)return;
  const q=k%4,[S,ins]=LEAD[place()]||LEAD.hills,A7=FORM[k]=="A7";
  if(q==0){if(k%8==0||random()<.4)tune=pick(TUNES);up=k%16<8?0:pick([0,1,2])}
  if(q==0||q==2&&random()<.85){const dn=q==2?pick([-1,0,1]):0;for(const[b,s,d]of tune){if(b>=4&&q==2)continue;const j=s+up+dn,n=S.length,o=floor(j/n);let m=62+S[((j%n)+n)%n]+o*12;if(A7&&(m-62)%12==10)m--;const hum=(random()-.5)*.012;
    lead[ins](N_(m),max(t0,at(b)+hum),d*BEAT,.14*(.85+random()*.3));if(ins=="koto"&&random()<.25)lead[ins](N_(m+12),at(b)+.09,.2,.035);if(ins=="oud"&&d>.5)lead[ins](N_(m+1),at(b)+.09,.1,.05)}}
 }
 return{bar,lp};
}

/* voG: voice.js turns the music down here while people talk */
let voG=null;const musOut=()=>{if(!voG){voG=A.createGain();voG.connect(out)}return voG};
let mus=null,musG=null,musBar=0,musAt=0,level=2;
{const v=store_("nst-snd");if([0,1,2].includes(v))level=v}
function store_(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{}return null}
function musicOn(){
 if(!A||mus)return;musG=A.createGain();musG.gain.value=level==2?.85:0;musG.connect(musOut());mus=(tuneOf||HOUSE)(A,musG);musAt=A.currentTime+.25;musBar=0;
 setInterval(()=>{if(A.state!="running")return;if(musAt<A.currentTime-.5)musAt=A.currentTime+.1;while(musAt<A.currentTime+.6){if(level==2)mus.bar(musBar,musAt);musBar++;musAt+=mus.len||BEAT*4}},150);
}
/* change the band. make(C,dest) returns {bar(i,time), lp, len: seconds per bar, stop()}. null brings back the menu tune */
const HOUSE=(C,d)=>menuTune(C,d);let tuneOf=null;
function musicSwap(make){
 if(tuneOf===make)return;tuneOf=make;if(!A||!mus)return;const old=musG,was=mus,n=A.currentTime;old.gain.cancelScheduledValues(n);old.gain.setTargetAtTime(0,n,.25);setTimeout(()=>{was.stop?.();old.disconnect()},1600);
 musG=A.createGain();musG.gain.value=level==2?.85:0;musG.connect(musOut());mus=(make||HOUSE)(A,musG);musAt=n+.5;musBar=0;
}
/* the band goes muffled in a tunnel */
const muffle=on=>{if(mus)mus.lp.frequency.setTargetAtTime(on?480:9000,A.currentTime,.15)};
function setLevel(v,quiet){
 level=v;store_("nst-snd",v);const b=$("mute");b.dataset.l=v;b.setAttribute("aria-label",["Sound is off","Music is off","Music and sounds are on"][v]+". Tap to change");
 if(out)out.gain.value=v?.55:0;if(musG)musG.gain.setTargetAtTime(v==2?.85:0,A.currentTime,.08);
 if(!quiet)toast(["All sound off","Music off","Music and sounds on"][v],1.800);
}
