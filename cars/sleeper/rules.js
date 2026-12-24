{(()=>{ /* a room of its own: functions declared in a bare block would leak out and replace the engine's */
/* Pure rules: no drawing, no sound, no engine. R is a seeded random: R(), R.int(n), R.int(a,b), R.pick(l), R.shuf(l), R.chance(p).
   plan(R,{drawn}) makes the whole night in one go, so nothing the player does can change what comes next. */
const LOOK=[9,8,7.500,7,6.500,6,5.500],   /* seconds to look before each tunnel, hour by hour */
 TIME=[20,18,16,15,14,13,12],             /* seconds to decide */
 TIERS=[[1,1,1],[1,1,2],[1,2,2],[2,2,2],[2,2,3],[2,3,3],[3,3,3]],
 TUNNELS=[1,1,2,1,2,2,1],                 /* tunnels in each hour */
 WILD=["two","empty","notunnel","you","kind","conductor","dark"],  /* the last two happen as well as the normal round, the others instead of it */
 GROUP={face:"face",clothes:"clothes",motion:"motion",room:"room",reflection:"room",voice:"mind",fact:"mind"};

const byId=id=>Sleeper.TWISTS.find(w=>w.id===id)||null;
const usable=drawn=>Sleeper.TWISTS.filter(w=>w.where=="voice"||w.where=="fact"||!Array.isArray(drawn)||drawn.includes(w.id));

/* choose something to be wrong. M remembers what this ride has used: {used:Set,last:spot,n:{group:count}} */
function wrong(R,M,tier,who,h,pool){
 const fits=w=>!M.used.has(w.id)&&(!w.ch||w.ch.includes(who))&&(w.id!="stolen"||M.heard.some(x=>x.who!=who))&&(w.id!="echo"||M.asked>0);
 let L=[];for(const T of[tier,tier-1,tier+1,tier-2,tier+2]){L=pool.filter(w=>w.tier==T&&fits(w));if(L.length)break}
 if(!L.length){M.used.clear();L=pool.filter(w=>(!w.ch||w.ch.includes(who))&&w.id!="stolen"&&w.id!="echo")}
 const apart=L.filter(w=>w.spot!=M.last);if(apart.length)L=apart;
 /* spread the kinds: what has come up least in this ride is likelier, and so is a kind with more left to show */
 const g=[...new Set(L.map(w=>GROUP[w.where]))],size=g.map(k=>L.filter(w=>GROUP[w.where]==k).length**.75/(1+2*(M.n[k]||0))**1.500);
 let u=R()*size.reduce((a,b)=>a+b),j=0;while(j<g.length-1&&(u-=size[j])>0)j++;const G=g[j];
 const w=R.pick(L.filter(w=>GROUP[w.where]==G));M.used.add(w.id);M.last=w.spot;M.n[G]=(M.n[G]||0)+1;return w.id;
}
/* true = perfectly normal. About four in ten, never more than two the same way round... of being normal, never four wrong in a row */
function mixOf(R,n){
 const e=n*.4,k=Math.floor(e)+(R.chance(e%1)?1:0);let a;
 for(let i=0;i<200;i++){a=[false,...R.shuf(Array.from({length:n-1},(_,i)=>i<k))];const s=a.map(x=>x?"n":"w").join("");if(!/nnn|wwww/.test(s)&&s.slice(1,4).includes("n"))return a}
 return a;
}
/* one return: what is wrong (or null), what they say, whether they slip when asked */
function makeRound(R,M,o){
 const{h,who,story,normal,tier,pool,r}=o,c=Sleeper.WHO[who];
 const id=normal?null:wrong(R,M,tier,who,h,pool),fact=r%2?1-M.f:(M.f=R.int(2));
 const x={twist:id,fact,open:R.int(c.open.length),slip:!!id&&(id=="fact_swap"||id=="stolen"||R.chance(.6)),quip:R.int(Sleeper.FOOLED.length),react:R.int(3),mm:R.int(99),
  dark:R.int(Sleeper.DARK.length),tunnel:2.6+R()*1.2+(h>4?1:0),time:TIME[Math.min(h,6)],name:R.pick([0,1,2,3,4,5].filter(i=>i!=who))};
 if(id=="stolen"){const L=M.heard.filter(q=>q.who!=who),q=R.pick(L);x.from={who:q.who,story:q.story,fact:R.int(2)}}
 M.asked++;return x;
}
const memory=()=>({used:new Set(),last:"",n:{},heard:[],asked:0,f:0});

function plan(R,{drawn}={}){
 const M=memory(),pool=usable(drawn),order=R.shuf([0,1,2,3,4,5]),tales=Sleeper.WHO.map(c=>R.shuf(c.st.map((_,i)=>i)));
 order.push(order[R.int(3)]);
 /* two strange hours a night: one before two in the morning, one after */
 const W=R.shuf(WILD),wild=Array(7).fill(null);wild[R.int(1,3)]=W[0];wild[R.int(4,5)]=W[1];
 const extra=w=>w=="conductor"||w=="dark",rounds=TUNNELS.map((n,h)=>wild[h]&&!extra(wild[h])?0:n),mix=mixOf(R,rounds.reduce((a,b)=>a+b));
 let q=0;const seen={};
 const hours=order.map((who,h)=>{
  const story=tales[who][seen[who]=(seen[who]??-1)+1],H={h,who,story,again:order.indexOf(who)<h?order.indexOf(who):-1,wild:wild[h],look:LOOK[h],rounds:[]};M.heard.push({who,story});
  for(let r=0;r<rounds[h];r++)H.rounds.push(makeRound(R,M,{h,who,story,normal:mix[q++],tier:R.pick(TIERS[h]),pool,r}));
  if(H.wild)H.w=strange(R,H,pool);
  return H});
 return{hours,ending:{dry:R.chance(.25),walk:R.pick([0,1,2,3,4,5].filter(i=>i!=order[6]))},M};
}
/* the strange hours. side: which of two is real. fact: which fact it turns on. order: how the choices are laid out */
function strange(R,H,pool){
 const o={id:H.wild,fact:R.int(2),side:R.int(2),time:TIME[H.h],order:R.shuf([0,1,2]),open:R.int(5),tunnel:3+R(),quip:R.int(Sleeper.FOOLED.length),react:R.int(3),mm:R.int(99)};
 if(H.wild=="conductor"){const L=pool.filter(w=>w.tier==1&&w.where=="face"&&!w.ch);o.twist=R.chance(.62)&&L.length?R.pick(L).id:null}
 return o;
}
/* after dawn it wants to practise: one more passenger at a time, for as long as you can keep a candle lit */
function encore(R,M,i,{drawn}={}){
 const who=R.pick([0,1,2,3,4,5].filter(w=>w!=M.lastWho));M.lastWho=who;const story=R.int(4),h=7+i;M.heard=[...M.heard.slice(-6),{who,story}];
 const H={h,who,story,again:-1,wild:null,look:Math.max(3.500,5.500-i*.25),rounds:[]};
 M.run=M.run||0;const normal=M.run>1?false:M.run<-2?true:R.chance(.42);M.run=normal?Math.max(1,M.run+1):Math.min(-1,M.run-1);
 H.rounds.push(makeRound(R,M,{h,who,story,normal,tier:R.pick([1,2,2,3,3]),pool:usable(drawn),r:0}));H.rounds[0].time=Math.max(7,12-i*.5);return H;
}

/* the score sheet. Everything the player does goes through answer() */
const begin=()=>({candles:3,score:0,streak:0,best:0,hour:0,right:0,wrong:0,doubted:[],found:[],fooled:[],kept:null,log:[]});
/* left: 0..1 of the time still on the clock. truth: "same" or "not". Returns what happened */
function answer(G,{truth,choice,left=0,h=0,who=0,id=null,keepBonus=false}){
 const ok=choice===truth,x={ok,pts:0,base:0,speed:0,extra:0,candle:false,dead:false,lit:false};
 if(ok){G.streak++;G.best=Math.max(G.best,G.streak);G.right++;x.base=(Math.min(h,6)+1)*100;x.speed=Math.round(Math.max(0,Math.min(1,left))*100);x.extra=G.streak>2?Math.min(250,(G.streak-2)*50):0;if(id&&truth=="not")G.found.push(id)}
 else{G.streak=0;G.wrong++;G.candles--;x.candle=true;x.dead=G.candles<=0;if(truth=="same")G.doubted.push(who);else if(id)G.fooled.push(id)}
 x.pts=x.base+x.speed+x.extra;G.score+=x.pts;G.log.push(ok?1:0);return x;
}
/* letting the kind one stay costs nothing, and it lights a candle for you */
function keep(G,h){const x={ok:true,kept:true,pts:0,base:0,speed:0,extra:0,candle:false,dead:false,lit:false};if(G.candles<3){G.candles++;x.lit=true}else{x.base=x.pts=(h+1)*50;G.score+=x.pts}G.kept=true;G.log.push(2);return x}
const bonus=(G,n)=>{G.score+=n;G.log.push(1);return{ok:true,pts:n,base:n,speed:0,extra:0,candle:false,dead:false,lit:false}};
/* bronze for reaching three, silver for dawn, gold for dawn with every candle */
const medal=(hour,dawn,candles)=>dawn?(candles>=3?3:2):hour>=4?1:0;
/* how close the shape in the corridor is, 0 to 1. It never quite stands still */
const near=(candles,h)=>Math.max(0,Math.min(1,(3-candles)*.3+Math.min(h,6)*.035));
const RULES={plan,encore,begin,answer,keep,bonus,medal,near,byId,usable,TIME,LOOK,WILD,TUNNELS};
Object.assign(Sleeper,{RULES});
})()}
