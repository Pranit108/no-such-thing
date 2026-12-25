/* ---------- the music while you play No Such Thing ---------- */
/* Quiz-show suspense: a ticking clock, a low pulse and strings that climb for 16 bars, then drop away.
   Played live with the instruments in music.js, on the same beat as the rails */
const RIDE_TUNE=(()=>{
 /* two bars each: bass note, then the strings */
 const CHORDS=[[38,[50,57,62,65]],[38,[50,58,62,65]],[34,[50,58,62,67]],[33,[49,57,61,64]]];
 const RUN=[62,65,69,65,74,69,65,69],OVER_A={62:61,65:64,74:73,69:69};
 /* the long answer over the third pass: bar, beat, note */
 const ANSWER=[[8,0,69],[8,3,65],[9,1,62],[10,0,70],[10,3,65],[11,1,62],[12,0,74],[12,3,70],[13,1,67],[14,0,73],[14,2,69]];
 return(C,dest)=>{
  const{lp,bus,wet,env,osc,amp,brush,lead}=kit(C,dest);
  const pluck=(m,t0,v,d)=>{const f=N_(m),g=amp(bus,wet),b=C.createBiquadFilter(),s=amp(b);b.type="lowpass";b.frequency.setValueAtTime(f*7,t0);b.frequency.exponentialRampToValueAtTime(f*1.500,t0+.12);env(g,.003,v,d,t0);b.connect(g);osc("triangle",f,t0,d+.15,b);s.gain.value=.3;osc("sawtooth",f,t0,d+.15,s,6)};
  const kick=(t0,v)=>{const g=amp(bus);env(g,.003,v,.2,t0);osc("sine",120,t0,.4,g).frequency.exponentialRampToValueAtTime(46,t0+.09)};
  const snare=(t0,v)=>{const g=amp(bus);brush(t0,v,1900,.6,.15);env(g,.002,v*.8,.07,t0);osc("triangle",190,t0,.2,g)};
  const tick=(t0,hi,v)=>{const g=amp(bus,wet);env(g,.001,v,.035,t0);osc("square",hi?1900:1420,t0,.1,g);brush(t0,v*.8,hi?5200:3900,4,.02)};
  const strings=(ns,t0,d,v,from,to)=>{const g=amp(bus,wet),b=C.createBiquadFilter();b.type="lowpass";b.frequency.setValueAtTime(from,t0);b.frequency.linearRampToValueAtTime(to,t0+d);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+d*.45);g.gain.setValueAtTime(v,t0+d*.75);g.gain.linearRampToValueAtTime(.0001,t0+d+.5);b.connect(g);for(const n of ns)for(const q of[-8,7])osc("sawtooth",N_(n),t0,d+.6,b,q)};
  /* one bar starting at time t0. Every third pass of four is a breather, so a long match doesn't wear you out */
  function bar(i,t0){
   const k=i%16,pass=(i>>4)%4,rest=pass==2,[r,ch]=CHORDS[(k>>1)%4],at=b=>t0+b*BEAT,rise=rest?k/40:k/15,last=k==15;
   for(let b=0;b<4;b++)tick(at(b),b%2==0,.045+.03*rise);
   for(let b=0;b<4;b+=.5)if(!rest||b%2==0)pluck(r+(b==3.500?12:0),at(b),b%1?.11:.18,.12);
   kick(at(0),.3);if(!rest)kick(at(.5),.17);
   if(k%2==0)strings(ch,t0,BEAT*8,.026+.018*rise,500+500*rise,700+1500*rise);
   if(k>=4&&!last&&!rest)for(let b=0;b<8;b++){let m=RUN[b];if(r==34&&m==69)m=70;if(r==33)m=OVER_A[m];pluck(m+(k>=8?12:0),at(b/2),.085+.06*rise,.09)}
   if(k>=8&&!last&&!rest)for(const b of[1,3])snare(at(b),.045+.03*rise);
   if(rest||pass==3)for(const[q,b,m]of ANSWER)if(q==k)lead.vibes(N_(m-12),at(b),1,.07);
   if(last){lead.bells(N_(61),at(0),1,.09);lead.bells(N_(57),at(1),1,.08);kick(at(2),.45)}
   if(k==0&&i)lead.bells(N_(50),t0,1,.1);
  }
  return{bar,lp};
 };
})();
