/* The Last Course: the logic. No pictures, no page, nothing from the engine, so node can prove it.
   A story ("claim") is {at:place, with:[keys]} and means "I was at that place, and those were ALL the others there".
   One lie per case: the culprit, alone in the galley at one course, claims to have been elsewhere.
   Third case only: one innocent person also hides where they were at one other course, and owns up when caught. */
(()=>{
const room=(k,c)=>[k,...c.with].sort().join();
/* can both be true? k and j are the speakers, x and y their stories about the same course */
const clash=(k,x,j,y)=>{if(!x||!y||k===j)return false;const A=[k,...x.with],B=[j,...y.with];return x.at===y.at?room(k,x)!==room(j,y):A.some(q=>B.includes(q))};
const agree=(said,skip)=>{const L=Object.keys(said).filter(k=>k!==skip);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(clash(L[i],said[L[i]],L[j],said[L[j]]))return false;return true};
/* every course and person still possible. said[course][key]=claim. secret: somebody innocent may be hiding something. owned: they already said so.
   sure: a course where somebody was caught and nobody owned up to anything silly, so that lie is the big one */
const suspects=(said,keys,secret,owned,sure=null)=>{
 const out=[],ok=[0,1,2].map(c=>agree(said[c])),
 hide=(s,c)=>agree(said[c],s)&&!Object.entries(said[c]).some(([p,x])=>p!==s&&x.with.includes(s));
 for(let c=0;c<3;c++)for(const k of keys){
  if(sure!==null&&c!==sure)continue;
  if(said[c][k]&&said[c][k].at==="galley")continue;
  if(!agree(said[c],k)||Object.entries(said[c]).some(([p,x])=>p!==k&&(x.at==="galley"||x.with.includes(k))))continue;
  const bad=[0,1,2].filter(d=>d!==c&&!ok[d]);
  if(!bad.length||bad.length===1&&secret&&!owned&&keys.some(s=>s!==k&&hide(s,bad[0])))out.push({k,c});
 }
 return out;
};
const pairs=(said,keys)=>{const L=[];for(let c=0;c<3;c++)for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)if(clash(keys[i],said[c][keys[i]],keys[j],said[c][keys[j]]))L.push({c,a:keys[i],b:keys[j]});return L};
/* what a careful person with a pencil asks next. order: which courses they like first; who: which people */
const nextAsk=(said,keys,order=[0,1,2],who=keys)=>{
 const P=pairs(said,keys),named=(c,k)=>Object.entries(said[c]).some(([p,x])=>p!==k&&x.with.includes(k)),free=c=>who.filter(k=>!said[c][k]);
 for(const p of P){const f=free(p.c),w=[p.a,p.b].flatMap(k=>said[p.c][k].with);const x=f.find(k=>w.includes(k))||f[0];if(x)return{k:x,c:p.c}}
 const clean=c=>Object.values(said[c]).some(x=>x.at==="galley"),n=c=>Object.keys(said[c]).length,done=c=>clean(c)||n(c)>1&&who.every(k=>said[c][k]||named(c,k));
 const L=order.filter(c=>!done(c)&&free(c).length).sort((a,b)=>n(b)-n(a)),M=order.filter(c=>!clean(c)&&free(c).length),c=L.length?L[0]:M.length?M[0]:order.find(c=>free(c).length);
 if(c==null)return null;const f=free(c);return{k:f.find(k=>!named(c,k))||f[0],c};
};
/* plays a case with nothing but the stories. Returns how many questions it took to be certain, or 99 */
const careful=(K,order,who)=>{
 const said=[{},{},{}];let owned=false,sure=null;
 for(let n=0;n<=18;n++){
  for(const p of pairs(said,K.keys)){if(p.c===K.course)sure=p.c;else if(!owned){owned=true;said[p.c][K.secret.k]=K.truth[p.c][K.secret.k]}}
  const H=suspects(said,K.keys,!!K.secret,owned,sure);if(H.length===1)return n;if(!H.length)return 99;
  const q=nextAsk(said,K.keys,order,who);if(!q)return 99;said[q.c][q.k]=K.claims[q.c][q.k];
 }return 99;
};
const ORDERS=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
/* all six course orders, people asked left to right and right to left */
const effort=K=>{const L=[];for(const o of ORDERS)for(const w of[K.keys,[...K.keys].reverse()])L.push(careful(K,o,w));return{mean:L.reduce((a,b)=>a+b)/L.length,max:Math.max(...L),min:Math.min(...L),list:L}};

const PL=["table","galley","corridor","lounge","vestibule"];
const withs=(pos,k)=>Object.keys(pos).filter(j=>j!==k&&pos[j]===pos[k]);
/* where everybody really was at one course. fixed: people already placed, alone: places nobody else may use */
const seat=(R,keys,fixed,alone)=>{const pos={...fixed},open=R.shuf(PL.filter(p=>!alone.includes(p))),hub=open.slice(0,2);for(const k of keys)if(!pos[k])pos[k]=R.chance(keys.length>5?.9:.78)?R.pick(hub):R.pick(open);return pos};
/* a story that somebody else at that course can contradict */
const invent=(R,k,pos,keys)=>{
 const others=keys.filter(j=>j!==k),L=[];
 for(const p of PL){if(p==="galley"||p===pos[k])continue;const there=others.filter(j=>pos[j]===p);
  if(there.length){L.push({at:p,with:there},{at:p,with:there});L.push({at:p,with:[]})}
  else for(const j of others)if(pos[j]!=="galley")L.push({at:p,with:[j]})}
 return R.pick(L);
};
/* o: {keys, not: people who can't be guilty, secret: bool, SECRET: the table of silly secrets} */
const makeCase=(R,o)=>{
 const keys=o.keys,pool=keys.filter(k=>!(o.not||[]).includes(k));
 for(let tries=1;tries<4000;tries++){
  const culprit=R.pick(pool.length?pool:keys),course=R.int(3),truthAt=[],claims=[{},{},{}],truth=[{},{},{}];let secret=null;
  if(o.secret){const k=R.pick(keys.filter(k=>k!==culprit)),i=R.int(3),c=R.pick([0,1,2].filter(c=>c!==course));secret={k,c,i,at:o.SECRET[k][i][0]}}
  for(let c=0;c<3;c++){
   if(c===course)truthAt[c]=seat(R,keys,{[culprit]:"galley"},["galley"]);
   else if(secret&&secret.c===c){const g=R.pick(keys.filter(k=>k!==secret.k));truthAt[c]=seat(R,keys,{[secret.k]:secret.at,[g]:"galley"},[secret.at])}
   else truthAt[c]=seat(R,keys,{},[]);
   for(const k of keys)truth[c][k]=claims[c][k]={at:truthAt[c][k],with:withs(truthAt[c],k)};
  }
  claims[course][culprit]=invent(R,culprit,truthAt[course],keys);
  if(secret)claims[secret.c][secret.k]=invent(R,secret.k,truthAt[secret.c],keys);
  if(claims.some(x=>!x))continue;
  const K={keys,culprit,course,secret,truth,claims},P=pairs(claims,keys);
  if(!P.some(p=>p.c===course)||secret&&!P.some(p=>p.c===secret.c))continue;
  const H=suspects(claims,keys,!!secret,false);if(H.length!==1||H[0].k!==culprit||H[0].c!==course)continue;
  /* nobody should be at the table for everything, and no course should be one big party */
  if([0,1,2].some(c=>new Set(Object.values(truthAt[c])).size<(keys.length>4?3:2)))continue;
  const e=effort(K);if(e.mean>6||e.max>8)continue;
  K.effort=e;K.tries=tries;return K;
 }
 throw Error("no fair case");
};

const SIZE=[4,5,6],ASKS=8,POINTS={who:500,course:200,clash:150,again:50,spare:60,wrong:-100},STAMPS=[1300,2000,2700];
const names=(N,l)=>{const L=l.map(k=>`*${N[k][1]}*`);return L.length<2?L[0]||"":L.slice(0,-1).join(", ")+" and "+L[L.length-1]};
const cap=s=>s.replace(/^(\W*)([a-z])/,(m,a,b)=>a+b.toUpperCase());
/* hands out lines without repeating one until the pile is empty */
const deck=R=>{const D={};return(id,l)=>{if(!D[id]||!D[id].length)D[id]=R.shuf(l.map((_,i)=>i));return l[D[id].pop()]}};
const phrase=(D,draw,k,x)=>{
 const a=draw(k+x.at,D.AT[k][x.at]),n=x.with.length,b=!n?draw("solo"+k,D.SOLO[k]):n===1?draw("duo"+k+x.with[0],D.DUO[k][x.with[0]]):cap(draw("crowd"+k,D.CROWD[k]).replace("{all}",names(D.NAMES,x.with)));
 return a+" "+b;
};
/* a whole night: three cases, every word of them, and every surprise. D is Supper's data */
const makeNight=(R,D)=>{
 const mix=R.shuf(D.KEYS),first=mix.slice(0,4),rest=mix.slice(4),draw=deck(R),guilty=[];
 const casts=[first,R.shuf([...rest,R.pick(first)]),null];let six=R.shuf(D.KEYS);if(!six.slice(0,6).includes("doctor")&&R.chance(.6))six=["doctor",...six.filter(k=>k!=="doctor")];casts[2]=R.shuf(six.slice(0,6));
 const wild=R.shuf(["turn","wire","cat","talk"]),stations=R.shuf(D.STATIONS);
 return{cases:casts.map((keys,i)=>{
  const K=makeCase(R,{keys,not:guilty,secret:i===2,SECRET:D.SECRET});guilty.push(K.culprit);K.no=i;K.size=SIZE[i];K.asks=ASKS;
  K.lines=K.claims.map(row=>Object.fromEntries(keys.map(k=>[k,phrase(D,draw,k,row[k])])));
  /* what the window can show: true, and never the answer itself */
  K.window=R.shuf(keys.flatMap(k=>[0,1,2].filter(c=>!(k===K.culprit&&c===K.course)&&!(K.secret&&k===K.secret.k&&c===K.secret.c)).map(c=>({k,c})))).sort((a,b)=>(b.c===K.course)-(a.c===K.course));if(R.chance(.5))K.window=R.shuf(K.window);
  K.darkAt=i?R.int(3,4):4;K.found=R.pick(keys);K.deed=R.pick(D.DEED[K.culprit]);K.station=stations[i];
  K.toast=R.pick(D.TOAST[i]);K.splash=R.pick(D.SPLASH[i]);K.voices=R.shuf(keys);K.wake=R.pick(D.WAKE[i]);
  /* surprises: {id, on: after which question} */
  K.wild=[];if(i){K.wild.push({id:wild[i-1],on:2});if(keys.includes("doctor")&&R.chance(.8))K.wild.push({id:"faint",on:5});else K.wild.push({id:wild[i+1],on:5})}
  for(const w of K.wild){w.k=w.id==="faint"?"doctor":R.pick(keys);w.r=R();if(w.id==="wire")w.more=K.effort.max>7||R.chance(.6);if(w.id==="talk")w.c=R.pick([0,1,2].filter(c=>c!==K.course))}
  return K})};
};
const score=o=>(o.who?POINTS.who:0)+(o.who&&o.course?POINTS.course:0)+(o.clashes?POINTS.clash*o.clashes:0)+(o.again||0)*POINTS.again+(o.who?Math.max(0,o.spare)*POINTS.spare:0)+(o.wrong||0)*POINTS.wrong+(o.extra||0);
Object.assign(Supper,{clash,pairs,suspects,nextAsk,careful,effort,makeCase,makeNight,names,score,POINTS,STAMPS,ASKS});
})();
