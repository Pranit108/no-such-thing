/* ---------- the music while you play ----------
   Two recorded tracks, made for this game from the VSCO 2 Community Edition orchestra (CC0, free for anything) with a synth bass and kick.
   They are files, not played live, because they have real strings and horns. Each starts quietly, stops dead halfway and comes back bigger.
   To change which game plays what: RIDE_TUNE is No Such Thing, Pro mode, parties and the practice round (duel.js, train.js, party.js, tut.js).
   CHASE_TUNE is Secret Country and Next Station (music: in cars/globe/play.js and cars/race/play.js) */
const recorded=(()=>{
 /* one track stays decoded at a time, because a decoded track takes about 40 MB */
 let have=null,got=null;
 const load=(C,file)=>{
  if(have!==file){have=file;got=fetch(`music/${file}.mp3?v=1`).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>C.decodeAudioData(b));got.catch(()=>{if(have===file)have=null})}
  return got};
 /* bars: how long the track is, at four beats of .435 seconds to the bar */
 return(file,bars)=>(C,dest)=>{
  const lp=C.createBiquadFilter(),g=C.createGain(),len=.435*4,secs=bars*len;lp.type="lowpass";lp.frequency.value=9000;lp.Q.value=.3;g.gain.value=.55;g.connect(lp).connect(dest);
  let buf=null,src=null,over=false;load(C,file).then(b=>{buf=b}).catch(()=>{});
  return{lp,len,bar(i,t0){
   if(src||!buf||over)return;src=C.createBufferSource();src.buffer=buf;
   /* some browsers keep the sliver of silence an MP3 starts with. Skip it, so the loop has no gap */
   const skip=buf.duration>secs+.02?.025:0;src.loop=true;src.loopStart=skip;src.loopEnd=min(buf.duration,skip+secs);src.connect(g);src.start(t0,skip)},
   stop(){over=true;try{src?.stop()}catch{}src=null;buf=null;g.disconnect()}}};
})();
/* spy action, for anything with a liar in it */
const RIDE_TUNE=recorded("undercover",64);
/* a heist, for the races against the clock */
const CHASE_TUNE=recorded("palace-job",56);
