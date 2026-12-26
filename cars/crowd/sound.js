/* ---------- Crowd Brain: the music, Hands Up ----------
   A game show with a disco beat, on the same beat as the rails. The tune twice in different clothes, then the band
   drops to claps and a bass, goes quiet for two bars, and claps its way back in */
Crowd.music=(()=>{
/* chords: bass note, then the notes above it. Then the tune, a bar at a time: beat, note, length in beats */
const DC=[[38,[60,65,69]],[43,[59,65,67]],[38,[60,65,69]],[43,[59,65,67]],[34,[58,62,65]],[36,[60,64,67]],[38,[60,65,69]],[38,[62,65,69]]];
const DT=[[[0,81,.4],[.5,81,.4],[1.5,79,.4],[2,77,.4],[3,74,.4]],[[.5,77,.4],[1,79,.4],[1.5,77,.4],[2.5,74,1]],[[0,81,.4],[.5,81,.4],[1.5,79,.4],[2,77,.4],[3,74,.4]],[[.5,77,.4],[1,79,.4],[1.5,80,.4],[2,81,1.5]],[[0,82,.8],[1,81,.4],[1.5,79,.4],[2.5,77,1.2]],[[0,79,.8],[1,77,.4],[1.5,76,.4],[2.5,79,1.2]],[[0,81,.4],[.5,81,.4],[1,81,.4],[2,86,1]],[]];
const B=.435;
return(C,dest)=>{
 const K=STEAM.more(C,dest,.78),clap=(t,v)=>{for(const d of[0,.011,.024])K.hit(t+d,v,1500,.9,d?.09:.02,"bandpass",1)};
 const organ=(n,t)=>{const g=K.amp(K.bus,K.wet);K.env(g,.004,.028,.07,t,.02);K.osc("sine",N_(n+12),t,.14,g);K.osc("square",N_(n),t,.14,K.filt("lowpass",1400,.5,g))};
 return{lp:K.lp,len:B*4,stop:K.stop,bar(i,t0){
  const intro=i<2,k=intro?i*6:(i-2)%8,part=intro?-1:floor((i-2)/8)%4,at=b=>t0+b*B,[r,ns]=DC[k];
  if(part==3&&k>3){
   /* two bars of nothing but a note left hanging, then the claps come back */
   if(k==4){K.bass(r,at(0),1.6,.26);K.lead.vibes(N_(65),at(0),2,.09)}
   if(k==6)for(const b of[0,2])clap(at(b),.06);
   if(k==7){for(const b of[0,1,2,2.5,3,3.25,3.5])clap(at(b),.05+b*.015);K.kick(at(3),.3)}
   return}
  const low=part==3;
  for(let b=0;b<4;b++){if(!low||b%2==0)K.kick(at(b),low?.26:.42);K.bass(r,at(b),.12,low?.26:.32);if(low)continue;K.hit(at(b+.5),.05,7500,.5,.06);K.bass(r+12,at(b+.5),.1,.24)}
  for(const b of[1,3])clap(at(b),low?.07:.11);if(k==7)for(const b of[2,2.5,3,3.25,3.5])clap(at(b),.09);
  if(low)return;
  for(const b of[.5,1.25,2.5,3.25])for(const n of ns)organ(n,at(b));
  if(intro)return;
  for(const[b,n,d]of DT[k])if(part==1)K.lead.vibes(N_(n-12),at(b),d*B,.12);else{K.blow(n,at(b),d*B*.85,.062,{cut:2500});K.blow(n-12,at(b),d*B*.85,.035,{cut:1500})}
  if(part==2)K.pad(ns.map(n=>n+12),t0,B*3.8,.008,1800)}}}
})();
