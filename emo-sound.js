/* ---------- the sound of each emote ---------- */
/* Made live by the browser, no audio files. Kept short and quiet, under the talking. Voices use the pitch of the character who is emoting, so the Captain laughs lower than Oriel.
   TUNE[name](v): v is a small set of instruments that all play into one volume knob. TUNE is also the list of emotes a friend's phone may send. */
const MOUTH={a:[800,1250,2700],o:[480,850,2500],e:[520,1800,2600],u:[330,700,2300],m:[260,900,2100]};
function emoKit(C,dest,pitch){
 const t0=C.currentTime+.02,p=cl(pitch,120,330),bus=C.createGain();bus.gain.value=.9;bus.connect(dest);
 const L=floor(C.sampleRate*1.5);if(!C.hiss){C.hiss=C.createBuffer(1,L,C.sampleRate);const d=C.hiss.getChannelData(0);for(let i=0;i<L;i++)d[i]=random()*2-1}
 const gain=(v,to=bus)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g};
 /* loudness: up in a seconds, then away by the end */
 const env=(at,d,v,a=.02,to=bus)=>{const g=gain(0,to),n=t0+at;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+a);g.gain.setValueAtTime(v,n+max(a,d*.45));g.gain.exponentialRampToValueAtTime(.0001,n+d);return g};
 const line_=(q,f,at,d)=>{const n=t0+at;q.setValueAtTime(f[0],n);f.slice(1).forEach((x,i)=>q.linearRampToValueAtTime(x,n+d*(i+1)/(f.length-1)))};
 const osc=(ty,f,at,d,to)=>{const o=C.createOscillator();o.type=ty;line_(o.frequency,f,at,d);o.connect(to);o.start(t0+at);o.stop(t0+at+d+.03);return o};
 /* a flutter, for growls, raspberries and snores */
 const shake=(hz,at,d,to)=>{const g=gain(.5,to);osc("square",[hz,hz*.8],at,d,gain(.5,g.gain));return g};
 return{p,
  /* a voice saying one vowel, or sliding between two. f is the pitch, as steps over the time */
  say(vow,f,at,d,v,{a=.02,vib=0,rough=0}={}){
   const e=env(at,d,v,a),end=rough?shake(rough,at,d,e):e,A1=MOUTH[vow[0]],B1=MOUTH[vow.at(-1)],src=C.createGain();
   A1.forEach((x,i)=>{const b=C.createBiquadFilter();b.type="bandpass";b.Q.value=[5,8,9][i];line_(b.frequency,[x,B1[i]],at,d);src.connect(b).connect(gain([1.6,.9,.35][i],end))});
   const o=osc("sawtooth",f.map(x=>x*p),at,d,src);if(vib)osc("sine",[6,6.500],at,d,gain(vib,o.detune))},
  /* air: breath, hiss, puffs. f is where the filter moves */
  air(f,at,d,v,{q=1.200,a=.02,rough=0}={}){const s=C.createBufferSource(),b=C.createBiquadFilter(),e=env(at,d,v,a);s.buffer=C.hiss;b.type="bandpass";b.Q.value=q;line_(b.frequency,f,at,d);s.connect(b).connect(rough?shake(rough,at,d,e):e);s.start(t0+at,random()*.3);s.stop(t0+at+d+.03)},
  /* a plain note that can slide */
  note(f,at,d,v,{ty="sine",a=.01,vib=0,hz=7}={}){const o=osc(ty,f,at,d,env(at,d,v,a));if(vib)osc("sine",[hz,hz],at,d,gain(vib,o.detune))},
  /* a small bell */
  ting(f,at,v,d=.6){for(const[m,k,z]of[[1,1,d],[2.756,.3,d*.4]]){const g=gain(0),n=t0+at;g.gain.setValueAtTime(v*k,n);g.gain.exponentialRampToValueAtTime(.0001,n+z);osc("sine",[f*m,f*m],at,z,g)}}
 };
}
const TUNE={
 /* ha ha ha ha */
 laugh(v){[1.300,1.450,1.350,1.200,1.050].forEach((f,i)=>{const at=i*.15;v.air([1500,1100],at,.06,.05);v.say("a",[f*1.080,f*.92],at+.03,.12,.42*(1-i*.08))})},
 /* aww, with two bells */
 love(v){v.say("ao",[1.150,1.400,1],0,.75,.26,{a:.08,vib:18});v.ting(1047,.12,.06);v.ting(1568,.3,.06,.8)},
 /* a gasp, then oh! */
 shock(v){v.air([900,2600],0,.24,.16,{a:.16});v.say("o",[1.500,1.950,1.700],.27,.3,.3,{a:.015})},
 /* waah, then two sobs */
 cry(v){v.say("ea",[1.500,1.750,1.250],0,.6,.18,{a:.06,vib:55});v.say("a",[1.450,1.100],.7,.2,.17,{vib:40});v.say("a",[1.300,.95],.96,.28,.17,{vib:40})},
 /* a growl, then steam */
 angry(v){v.say("ea",[.62,.8,.6],0,.6,.55,{a:.05,rough:27});v.air([3200,4600],.5,.4,.07,{a:.03})},
 /* hm hmm, and a glint */
 smug(v){v.say("m",[.95,.9],0,.16,.28);v.say("m",[1.050,1.300,.95],.22,.42,.28,{a:.04});v.ting(2093,.55,.05)},
 /* a raspberry */
 tongue(v){v.air([700,420],0,.6,.4,{q:.8,rough:31});v.note([120,78],0,.6,.13,{ty:"sawtooth",a:.02,vib:60,hz:29})},
 /* a snore in, a whistle out */
 sleep(v){v.air([240,420],0,.65,1.1,{q:2,a:.3,rough:24});v.note([1250,820],.8,.55,.045,{a:.12,vib:25})},
 /* a click of the tongue, and a glint */
 wink(v){v.note([1500,420],0,.06,.2,{a:.003});v.ting(1568,.1,.07);v.ting(2349,.19,.06,.7)},
 /* a wobbly slide down, with little birds */
 dizzy(v){v.note([900,620,760,430,520,280],0,1,.1,{vib:70,hz:9});[.35,.55,.95,1.100].forEach((at,i)=>v.note([2500,3300,2700],at,.09,.028,{a:.01}))},
 /* cha-ching, and coins */
 rich(v){v.air([2600,1800],0,.06,.2);v.air([3200,2400],.09,.06,.2);v.ting(1760,.17,.09,.7);v.ting(2217,.2,.08,.8);[.5,.6,.68,.8].forEach((at,i)=>v.ting([3136,2794,3520,2960][i],at,.03,.2))},
 /* a zip closing, and a small mm */
 zip(v){v.air([900,4200],0,.34,.3,{q:2.500,a:.03,rough:58});v.note([500,300],.36,.05,.16,{a:.003});v.say("m",[1.050,.9],.5,.22,.34)}
};
/* plays an emote in the voice of character number f */
const tune=(k,f)=>{if(A&&TUNE[k])TUNE[k](emoKit(A,out,CH[f]?.pitch||200))};
