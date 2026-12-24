/* Face the Music, the rules. Pure functions: no screen, no sound, no clock. Chance comes in as R (run.R). */
{(()=>{
const W={perfect:.062,good:.112,late:.172};
const PTS={perfect:100,good:60,late:25,miss:0};
const LIGHT=["white","red","gold","black"];

/* ---------- the shape of an act ---------- */
/* "IICACCAABB..EE" to parts: which bar is what, and the rounds inside it. A round is a call and an answer of the same length */
function parts(plan){
 const bars=[],rounds=[],breaks=[];let i=0;
 const run=k=>{let n=0;while(plan[i+n]===k)n++;return n};
 while(i<plan.length){const k=plan[i],n=run(k);
  if(k==="C"){const r={bar:i,bars:n,L:n*4};for(let q=0;q<n;q++)bars.push({phase:"call",round:rounds.length});i+=n;const m=min_(run("A"),n);r.ans=i;for(let q=0;q<m;q++)bars.push({phase:"answer",round:rounds.length});i+=m;rounds.push(r)}
  else{if(k==="B")breaks.push({bar:i,bars:n,before:rounds.length});for(let q=0;q<n;q++)bars.push({phase:k==="I"?(i+q===1?"count":"intro"):k==="B"?"break":"out",round:k==="I"?0:k==="B"?rounds.length:-1});i+=n}}
 return{bars,rounds,breaks};
}
const min_=(a,b)=>a<b?a:b,abs_=x=>x<0?-x:x;

/* ---------- phrases ---------- */
/* Rhythm cells of one bar, in beats. Level 0 quarter notes, 1 eighths, 2 syncopation. "open" cells may only start a long phrase */
const CELLS=[
 {shut:[[0,1,2],[0,1,2]],open:[[0,1,2,3],[0,1,2],[0,1,3],[0,2,3]]},
 {shut:[[0,1,1.5,2],[0,.5,1,2],[0,1,2,2.5],[0,1.5,2]],open:[[0,1,2,3],[0,.5,1,2],[0,1,2,2.5,3],[0,1,1.5,2]]},
 {shut:[[0,.5,1.5,2.5],[0,1.5,2.5],[.5,1,2,2.5],[0,1,1.5,2.5],[0,.5,1.5,2]],open:[[0,.5,1.5,2.5],[0,1.5,3],[.5,1.5,2.5],[0,1,1.5,2.5],[0,.75*2,2,3]]}];
/* tunes as letters, so a phrase has a shape you can remember */
const SHAPES={2:["ab"],3:["aab","aba","abb","abc"],4:["aabb","abab","aaba","abac","abcb","abba"],5:["aabab","abcba","aabbc","ababc"]};
function faces(R,n,pool,lv){
 const L=SHAPES[n].filter(s=>lv>0||!/c/.test(s)),s=R.pick(L),p=R.shuf(pool);if(p.length<3)p.push(p[0]);
 return[...s].map(c=>p[c.charCodeAt(0)-97]);
}
/* a phrase of L beats (4 or 8): [{b:beat, f:face}], 2 to 8 faces, never closer than half a beat, silence before the answer */
function phrase(R,L,lv,pool=[0,1,2,3]){
 const C=CELLS[lv];let out=[];
 if(L===4){const c=R.pick(C.shut),f=faces(R,c.length,pool,lv);out=c.map((b,i)=>({b,f:f[i]}))}
 else{
  const a=R.pick(C.open),room=8-a.length,ends=[...CELLS[lv].shut,...(lv?CELLS[lv-1].shut:[])].filter(c=>c.length<=room),z=R.pick(ends),fa=faces(R,a.length,pool,lv),how=R();
  let fz;if(how<.4){fz=z.map((_,i)=>fa[i%fa.length]);fz[fz.length-1]=R.pick(pool.filter(x=>x!==fz[fz.length-1]))}else if(how<.7)fz=z.map((_,i)=>{const o=fa[i%fa.length]^1;return pool.includes(o)?o:fa[i%fa.length]});else fz=faces(R,z.length,pool,lv);
  out=[...a.map((b,i)=>({b,f:fa[i]})),...z.map((b,i)=>({b:b+4,f:fz[i]}))];
 }
 for(let i=3;i<out.length;i++)if(out[i].f===out[i-1].f&&out[i].f===out[i-2].f&&out[i].f===out[i-3].f)out[i].f=R.pick(pool.filter(x=>x!==out[i].f));
 if(out.every(n=>n.f===out[0].f))out[out.length-1].f=R.pick(pool.filter(x=>x!==out[0].f));
 return out;
}

/* ---------- lights ---------- */
const opp=f=>f<4?f^1:f;
/* what you must sing. src: which note of the call each answer comes from. Backwards mirrors the rhythm too, so it reads right to left */
function answer(notes,light,lights){
 const N=notes.map((n,i)=>({...n,src:i}));
 if(light==="red")return N.map(n=>({...n,f:opp(n.f)}));
 if(light==="gold"){const a=N[0].b,z=N[N.length-1].b;return N.map(n=>({...n,b:a+z-n.b})).reverse()}
 if(light==="all")return N.map((n,i)=>({...n,f:lights[i]==="red"?opp(n.f):n.f}));
 return N;
}
/* every light at once: two beats of truth, two beats of lie */
const stripes=notes=>notes.map(n=>Math.floor(n.b/2)%2?"red":"white");
/* the off-beat of a swinging song sits later than the middle */
const swung=(b,s=.5)=>{const i=Math.floor(b),f=b-i;return i+(f<.5?f*s/.5:s+(f-.5)*(1-s)/.5)};

/* ---------- a whole show ---------- */
/* l light. turn: the light changes while the rival is still singing. lv level. teach: the first time this light is explained */
const SHOW=[
 [{l:"white",lv:0,pool:[0,1],guide:1},{l:"white",lv:0,pool:[2,3]},{l:"red",lv:0,pool:[0,1],guide:1,teach:"red"},{l:"red",lv:0,pool:[2,3]},{l:"white",lv:0},{l:"red",lv:0}],
 [{l:"white",lv:1},{l:"red",lv:0},{l:"red",lv:1},{l:"red",turn:"white",lv:1,teach:"turn"},{l:"white",turn:"red",lv:1,swap:1}],
 [{l:"red",lv:1},{l:"white",lv:2},{l:"red",lv:1},{l:"gold",lv:0,guide:1,teach:"gold"},{l:"gold",lv:1},{l:"red",turn:"white",lv:2,swap:1}],
 [{l:"red",lv:2},{l:"gold",lv:1},{l:"red",turn:"white",lv:2,swap:1},{l:"black",lv:0,teach:"black"},{l:"black",lv:1},{l:"red",lv:2,swap:1}],
 [{l:"red",lv:2},{l:"gold",lv:2},{l:"black",lv:1},{l:"red",turn:"gold",lv:2},{l:"all",lv:1,teach:"all"},{l:"all",lv:2}]];
const MASK=[0,0,.25,.35,.5];
/* flex: which songs can change speed. Everything here comes from the seed */
function show(R,plans,flex=[]){
 const deck=R.shuf(["sneeze","steal","heckler","solo","fast"]);let used=0;
 return plans.map((plan,act)=>{
  const P=parts(plan),S=SHOW[act];
  const rounds=P.rounds.map((r,i)=>{
   const q=S[min_(i,S.length-1)];let light=q.l,turn=q.turn||null;
   if(q.swap&&R.chance(.5)){if(turn){const x=light;light=turn;turn=x}else light=light==="red"?"white":"red"}
   const notes=phrase(R,r.L,q.lv,q.pool);
   return{...r,light,turn:turn?turn:null,from:turn||light,notes,guide:!!q.guide,teach:q.teach||"",wild:"",mask:notes.map(()=>false),fast:false};
  });
  if(act){
   let w=deck[used++];if(w==="fast"&&!flex[act])w=deck[used++]||"heckler";
   const free=rounds.map((r,i)=>i).filter(i=>i&&!rounds[i].teach&&!rounds[i].turn&&rounds[i].light!=="all");
   if(w==="fast"){const k=P.breaks[0]?P.breaks[0].before:2;rounds.forEach((r,i)=>{if(i>=k)r.fast=true});rounds[k].wild="fast"}
   else if(w==="steal"){const L=free.filter(i=>rounds[i-1].L===rounds[i].L&&!["black","all"].includes(rounds[i-1].light)&&!rounds[i-1].wild),i=L.length?R.pick(L):-1;
    if(i>0){const p=rounds[i-1];rounds[i].notes=answer(p.notes,p.light).map(n=>({b:n.b,f:n.f}));rounds[i].light=rounds[i].from=p.light==="red"?"red":"white";rounds[i].wild="steal"}else w="heckler"}
   else if(w==="sneeze"&&free.length){const L=free.filter(i=>rounds[i].light!=="black"),r=rounds[R.pick(L.length?L:free)];r.notes[1+R.int(r.notes.length-1)].f=4;r.wild="sneeze"}
   else if(w==="solo"&&free.length){const r=rounds[R.pick(free)];r.light=r.from="white";r.turn=null;r.notes=r.notes.map(n=>({b:n.b,f:5}));r.wild="solo"}
   if(w==="heckler"&&free.length)rounds[R.pick(free)].wild="heckler";
  }
  rounds.forEach((r,i)=>{r.mask=r.notes.map(n=>MASK[act]>0&&!r.guide&&!r.wild&&!r.teach&&R.chance(MASK[act]));if(r.light==="all")r.lights=stripes(r.notes);r.want=answer(r.notes,r.light,r.lights)});
  return{plan,...P,rounds,heckle:R.int(4)};
 });
}

/* ---------- judging ---------- */
/* T: [{at:seconds, f:face, hit:null}]. A tap goes to the nearest face still waiting; if that one is a different face but a neighbour
   in reach fits, the neighbour gets it. Returns {i,hit,err,wrong}; i is -1 for a tap in the middle of nowhere ("stray") */
const fits=(n,f)=>n.f===f||n.f>3;
function tap(T,s,f){
 let k=-1,d=9;T.forEach((n,i)=>{const e=abs_(s-n.at);if(!n.hit&&e<=W.late&&e<d){k=i;d=e}});
 if(k<0)return{i:-1,hit:"stray",err:0};
 if(!fits(T[k],f)){const j=[k+1,k-1].find(j=>T[j]&&!T[j].hit&&abs_(s-T[j].at)<=W.late&&fits(T[j],f));if(j===undefined){Object.assign(T[k],{hit:"miss",wrong:true,got:f});return{i:k,hit:"miss",err:s-T[k].at,wrong:true}}k=j}
 const n=T[k],err=s-n.at,e=abs_(err);n.hit=e<=W.perfect?"perfect":e<=W.good?"good":"late";n.err=err;n.got=f;return{i:k,hit:n.hit,err};
}
/* faces whose moment has gone. Returns their numbers */
function passed(T,s){const o=[];T.forEach((n,i)=>{if(!n.hit&&s-n.at>W.late){n.hit="miss";o.push(i)}});return o}

/* ---------- the house ---------- */
const STEP=[4,8,16,28];
/* how awake the band is: drums, brass, singers, audience */
const band=c=>STEP.filter(x=>c>=x).length;
const times=c=>c>=28?4:c>=16?3:c>=8?2:1;
/* applause after one face. Good singing pulls it up fast at first, every slip costs the same wherever you are */
function clap(a,hit){
 const to={perfect:[104,.075],good:[78,.06],late:[46,.05]}[hit];
 if(to)a+=(to[0]-a)*to[1];else a-=hit==="stray"?2.6:3.4+a*.035;
 return a<0?0:a>100?100:a;
}
const newHouse=()=>({score:0,combo:0,best:0,applause:50,sum:0,n:0,count:{perfect:0,good:0,late:0,miss:0,stray:0}});
/* books one judgement. soft: a lesson, nothing can be lost */
function book(H,hit,soft){
 H.count[hit]++;
 if(hit==="perfect"||hit==="good"){H.combo++;H.best=H.combo>H.best?H.combo:H.best}else if(hit==="miss"&&!soft)H.combo=0;
 const p=hit==="stray"?0:PTS[hit]*times(H.combo);H.score+=p;
 if(!(soft&&(hit==="miss"||hit==="stray")))H.applause=clap(H.applause,hit);
 if(hit!=="stray"){H.sum+=H.applause;H.n++}
 return p;
}
const average=H=>H.n?H.sum/H.n:0;
const MEDALS=[46,68,90];
const medal=(avg,out)=>out?0:MEDALS.filter(x=>avg>=x).length;

/* ---------- against a friend: eight phrases, four each. Both phones run this over the same list ---------- */
const TURNS=8,GIFT=70,STRAY=10;
const whole=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
/* a safe copy of a move from the other phone, or null */
function clean(m){
 if(!m||typeof m!=="object")return null;
 if(m.k==="p"){if(!Array.isArray(m.n)||m.n.length<3||m.n.length>8||!LIGHT.includes(m.l))return null;let last=-1;const n=[];for(const x of m.n){if(!Array.isArray(x)||!whole(x[0],last+1,13)||!whole(x[1],0,3))return null;last=x[0];n.push([x[0],x[1]])}return{k:"p",n,l:m.l}}
 if(m.k==="a"){if(!whole(m.q,250,900)||!whole(m.w,50,67)||!Array.isArray(m.t)||m.t.length>40)return null;let last=-600;const t=[];for(const x of m.t){if(!Array.isArray(x)||!whole(x[0],last,9000)||!whole(x[1],0,3))return null;last=x[0];t.push([x[0],x[1]])}return{k:"a",q:m.q,w:m.w,t}}
 return null;
}
const unpack=n=>n.map(x=>({b:x[0]/2,f:x[1]}));
/* plays a list of taps (thousandths of a beat, face) against a phrase */
function mark(notes,light,a){
 const T=answer(notes,light).map(n=>({...n,at:swung(n.b,a.w/100)*a.q/1000,hit:null}));let stray=0;
 for(const[x,f]of a.t){const s=x/1000*a.q/1000;passed(T,s);if(tap(T,s,f).i<0)stray++}
 passed(T,1e9);const pts=T.reduce((s,n)=>s+PTS[n.hit],0)-stray*STRAY,miss=T.filter(n=>n.hit==="miss").length;
 return{T,stray,miss,pts:pts<0?0:pts,gift:miss*GIFT,full:miss===0};
}
/* the whole match from the list of moves. Moves that aren't allowed are skipped */
function match(moves,g=1){
 const S={turns:[],score:[0,0],used:[[],[]],who:0,need:"p",over:false,events:[]};
 const host=i=>(i+g-1)%2;
 for(const m of moves){
  const d=m&&clean(m.d),i=S.turns.length-(S.need==="a"?1:0);if(!d||S.over||d.k!==S.need)continue;
  if(d.k==="p"){if(m.r!==host(i)||S.used[m.r].includes(d.l))continue;S.used[m.r].push(d.l);S.turns.push({by:m.r,notes:unpack(d.n),light:d.l,res:null,taps:null});S.need="a"}
  else{if(m.r!==1-host(i))continue;const T=S.turns[i];T.taps=d.t;T.q=d.q;T.w=d.w;T.res=mark(T.notes,T.light,d);S.score[m.r]+=T.res.pts;S.score[1-m.r]+=T.res.gift;S.need="p"}
  S.events.push(d.k);
  if(S.turns.length===TURNS&&S.need==="p")S.over=true;
 }
 const i=S.need==="a"?S.turns.length-1:S.turns.length;S.turn=i;S.who=S.over?-1:S.need==="p"?host(i):1-host(i);
 return S;
}
/* your own live tap to the nearest eighth note, or -1 when it falls outside the two bars */
const snap=b=>{const h=Math.round(b*2);return h>=0&&h<=13?h:-1};
const median=l=>{if(!l.length)return 0;const a=[...l].sort((x,y)=>x-y),m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};

Cabaret.rules={W,PTS,LIGHT,MEDALS,TURNS,GIFT,parts,phrase,opp,answer,stripes,swung,show,tap,passed,band,times,clap,newHouse,book,average,medal,clean,unpack,mark,match,snap,median};
})()}
