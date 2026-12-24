/* ---------- Dead Man's Dice: rules, odds and brains. Pure: no screen, no sound, no engine ---------- */
{(()=>{ /* a function, so that nothing in here leaks out to the other carriages */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),MAXD=5;

/* --- chance --- */
/* the same generator as the engine's seeded(), so node can test it */
function rng(txt){let a=2166136261;for(const c of String(txt))a=Math.imul(a^c.charCodeAt(0),16777619);
 const f=()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
 f.int=(n,m)=>m===undefined?Math.floor(f()*n):n+Math.floor(f()*(m-n+1));f.pick=l=>l[Math.floor(f()*l.length)];f.chance=p=>f()<p;return f}
const roll=(n,R)=>Array.from({length:n},()=>1+Math.floor(R()*6));

/* --- claims --- */
/* ones are wild, unless they've been barred for this hand (dry) */
const hits=(v,f,dry)=>v===f||!dry&&v===1;
const tally=(dice,f,dry)=>{let n=0;for(const v of dice)if(hits(v,f,dry))n++;return n};
const higher=(a,b)=>!b||a.n>b.n||a.n===b.n&&a.f>b.f;
const legal=(c,prev,total)=>!!c&&Number.isInteger(c.n)&&Number.isInteger(c.f)&&c.f>=2&&c.f<=6&&c.n>=1&&c.n<=total&&higher(c,prev);
/* the smallest number that makes a legal claim with this face */
const least=(f,prev)=>!prev?1:f>prev.f?prev.n:prev.n+1;
const canRaise=(prev,total)=>!prev||prev.n<total||prev.f<6;
const choices=(prev,total,span=2)=>{const l=[];for(let f=2;f<=6;f++){const a=least(f,prev);for(let n=a;n<=Math.min(total,a+span);n++)l.push({n,f})}return l};

/* --- odds: each unseen die matches with chance 1 in 3, or 1 in 6 when ones are barred --- */
const ways=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
const exactly=(n,k,p)=>k<0||k>n?0:ways(n,k)*p**k*(1-p)**(n-k);
const atLeast=(n,k,p)=>{if(k<=0)return 1;let s=0;for(let i=k;i<=n;i++)s+=exactly(n,i,p);return s};
/* how likely a claim is, for someone who sees `own` and knows there are `others` more dice, of which `seen` are face up */
const chance=(c,own,others,dry,seen=[])=>atLeast(others-seen.length,c.n-tally(own,c.f,dry)-tally(seen,c.f,dry),dry?1/6:1/3);
const spotOn=(c,own,others,dry,seen=[])=>exactly(others-seen.length,c.n-tally(own,c.f,dry)-tally(seen,c.f,dry),dry?1/6:1/3);

/* --- one match, solo or online ---
 phase: idle (between hands) | lock lock2 salt (online: both sets of dice are being locked in) | bid | hold (being stared at) | show (online: the last secret is on its way) | over
 turn: the only player who may move now. open: who starts this hand. */
const fresh=(o={})=>({net:!!o.net,seed:String(o.seed||""),n:o.n?[...o.n]:[MAXD,MAXD],cap:MAXD,hand:0,open:o.open||0,turn:-1,phase:"idle",claim:null,bids:[],stared:[false,false],dry:false,base:o.stake||1,stake:o.stake||1,wild:null,used:[],
 lock:[null,null],nonce:[null,null],key:[null,null],bad:[false,false],dice:[null,null],call:null,win:-1,dead:[0,0],last:null});
const copy=G=>({...G,n:[...G.n],bids:[...G.bids],stared:[...G.stared],used:[...G.used],lock:[...G.lock],nonce:[...G.nonce],key:[...G.key],bad:[...G.bad],dice:[...G.dice],dead:[...G.dead]});

/* wild cards that two phones can work out for themselves from the match seed and the hand number */
const NETWILD=["noon","dry","eyes","robbers"];
function netWild(G){const R=rng("wild "+G.seed+" "+G.hand);if(G.hand<3||G.used.length>=3||!R.chance(.3))return null;const l=NETWILD.filter(w=>!G.used.includes(w)&&(w!=="robbers"||Math.min(...G.n)>2));return l.length?R.pick(l):null}
/* starts a hand on a copy. wild: a key or null */
function begin(G,wild){
 G.hand++;Object.assign(G,{claim:null,bids:[],stared:[false,false],dry:wild==="dry",stake:wild==="noon"?2:G.base,wild:wild||null,lock:[null,null],nonce:[null,null],key:[null,null],bad:[false,false],dice:[null,null],call:null});
 if(wild)G.used.push(wild);if(wild==="robbers")G.n=G.n.map(x=>Math.max(1,x-1));
 if(G.net){G.phase="lock";G.turn=1-G.open}else{G.phase="bid";G.turn=G.open}
 return{e:"hand",no:G.hand,open:G.open,wild:G.wild};
}
/* solo: the house deals. d0 and d1 are full rows of five, cut to size here, so a seed always holds the same dice */
function deal(G0,d0,d1,wild){const G=copy(G0);if(G.phase!=="idle")return{G:G0,ev:[]};const ev=[begin(G,wild)];G.dice=[d0.slice(0,G.n[0]),d1.slice(0,G.n[1])];return{G,ev}}
/* solo: a tunnel shakes the whole table. The claim stands */
function redeal(G0,d0,d1){const G=copy(G0);G.dice=[d0.slice(0,G.n[0]),d1.slice(0,G.n[1])];return G}
const start=G0=>{const G=copy(G0);return{G,ev:[begin(G,netWild({...G,hand:G.hand+1}))]}};
/* online dice come from my locked secret and a number my friend adds afterwards, so nobody can choose their own */
const netDice=(secret,nonce,hand,n)=>roll(MAXD,rng(`dice ${secret} ${nonce} ${hand}`)).slice(0,n);

/* cups up: who loses what */
function settle(G){
 const{n,f,by:k}=G.claim,c=G.call.by,how=G.call.how,G2=G,cheat=G.bad[0]||G.bad[1],count=cheat?0:tally(G.dice[0],f,G.dry)+tally(G.dice[1],f,G.dry),truth=count>=n,exact=count===n,s=G.stake;
 let loser,winBack=0;
 if(cheat)loser=G.bad[c]?c:k;
 else if(how==="dead"){loser=exact?k:c;if(exact){G2.dead[c]++;if(G.n[c]<G.cap)winBack=Math.min(s,G.cap-G.n[c])}}
 else loser=truth?c:k;
 const lost=winBack?0:Math.min(s,G.n[loser]);if(winBack)G2.n[c]+=winBack;else G2.n[loser]-=lost;
 const r=G2.last={e:"reveal",hand:G.hand,how,by:c,claim:{n,f,by:k},dice:[G.dice[0],G.dice[1]],count,truth,exact,right:how==="dead"?exact:!truth,loser,lost,winBack,cheat:cheat?(G.bad[c]?c:k):-1,dry:G.dry,stake:s};
 G2.open=loser;G2.turn=-1;const ev=[r];
 if(G2.n[0]<=0||G2.n[1]<=0){G2.phase="over";G2.win=G2.n[0]<=0?1:0;ev.push({e:"over",win:G2.win})}
 else{G2.phase="idle";if(G.net)ev.push(begin(G2,netWild({...G2,hand:G2.hand+1})))}
 return ev;
}
/* the one reducer. r: who moves, d: the move, good: for online reveals, did the secret match what was locked in?
   an illegal move returns the same state and no events */
function step(G0,r,d,good=true){
 const no={G:G0,ev:[]};if(!d||G0.phase==="over"||G0.phase==="idle"||r!==G0.turn)return no;const G=copy(G0),o=1-r,ev=[],P=G.phase;
 const reveal=()=>{G.key[r]=d.s;G.bad[r]=!good;G.dice[r]=good?netDice(d.s,G.nonce[o],G.hand,G.n[r]):[]};
 if(P==="lock"&&d.a==="lock"){G.lock[r]=d.h;G.turn=o;G.phase="lock2";return{G,ev}}
 if(P==="lock2"&&d.a==="lock"&&d.p){G.lock[r]=d.h;G.nonce[r]=d.p;G.turn=o;G.phase="salt";return{G,ev}}
 if(P==="salt"&&d.a==="salt"){G.nonce[r]=d.p;G.turn=G.open;G.phase="bid";return{G,ev:[{e:"dealt",hand:G.hand}]}}
 if(P==="hold"&&d.a==="held"){G.phase="bid";G.turn=o;return{G,ev:[{e:"held",by:r,w:d.w||""}]}}
 if(P==="show"&&d.a==="show"){reveal();return{G,ev:settle(G)}}
 if(P!=="bid")return no;
 if(d.a==="bid"){const c={n:d.n,f:d.f};if(!legal(c,G.claim,G.n[0]+G.n[1]))return no;G.claim={...c,by:r};G.bids.push(G.claim);G.turn=o;return{G,ev:[{e:"bid",by:r,...c}]}}
 if(!G.claim)return no;
 if(d.a==="stare"){if(G.stared[r])return no;G.stared[r]=true;ev.push({e:"stare",by:r});if(G.net){G.phase="hold";G.turn=o}return{G,ev}}
 if(d.a==="liar"||d.a==="dead"){
  G.call={how:d.a,by:r};ev.push({e:"call",by:r,how:d.a});
  if(!G.net)return{G,ev:[...ev,...settle(G)]};
  if(!d.s||!d.k)return no;reveal();G.phase="show";G.turn=o;return{G,ev};
 }
 return no;
}
/* online: plays a whole list of moves. good(i,secret,salt,lock) says whether reveal number i was honest */
function replay(G0,moves,good=()=>true){
 let{G,ev}=start(G0);ev=ev.map(x=>({...x,at:-1}));
 moves.forEach((m,i)=>{const s=step(G,m.r,m.d,m.d.s?good(i,m.d,G.lock[m.r]):true);G=s.G;for(const x of s.ev)ev.push({...x,at:i})});return{G,ev};
}
/* takes whatever the other phone sent and returns a safe copy, or null */
const HEX=/^[0-9a-f]{32}$/,KEY=/^[a-z2-9]{16}$/;
function clean(d){
 if(!d||typeof d!=="object")return null;const ok=(x,re)=>typeof x==="string"&&re.test(x);
 switch(d.a){
  case"lock":return ok(d.h,HEX)&&(d.p===undefined||ok(d.p,KEY))?d.p?{a:"lock",h:d.h,p:d.p}:{a:"lock",h:d.h}:null;
  case"salt":return ok(d.p,KEY)?{a:"salt",p:d.p}:null;
  case"bid":return Number.isInteger(d.n)&&Number.isInteger(d.f)&&d.n>=1&&d.n<=10&&d.f>=2&&d.f<=6?{a:"bid",n:d.n,f:d.f}:null;
  case"stare":return{a:"stare"};
  case"held":return ok(d.w,/^[0-9]{1,24}$/)?{a:"held",w:d.w}:null;
  case"liar":case"dead":case"show":return ok(d.s,KEY)&&ok(d.k,KEY)?{a:d.a,s:d.s,k:d.k}:null;
 }
 return null;
}

/* --- the brains. An outlaw sees: own dice, how many you have, the claims, any die that is face up, and what earlier hands showed everybody ---
 o={own,other,claim,bids,me,dry,seen,style,R,habit:{claims,lies},wobble}
 style.q      how often they think you make things up
 style.call   how keen they are to shout LIAR (1 is fair)
 style.dead   how keen on DEAD ON
 style.wild   how often they simply say something because they feel like it
 style.lie    how often they decide to tell you something they don't believe
 style.jump   how often a raise goes up by more than it has to
 style.fuzz   how wrong their sums are
 style.deep   how often they bother to listen to what you claimed (0 to 1). 2 also learns how often you lie */
const RESP=.4;
function guess(o,listen,M=90){
 const{own,other,bids=[],me=1,dry,seen=[],style,R,habit}=o,free=other-seen.length,out=[];
 let q=style.q;if(style.deep>1&&habit&&habit.claims>3)q=cl((habit.lies+1.5)/(habit.claims+4),.12,.7);
 for(let i=0;i<M;i++){const h=[...seen,...roll(free,R)];let w=1;
  if(listen)for(const b of bids)if(b.by!==me){const p=atLeast(own.length,b.n-tally(h,b.f,dry),dry?1/6:1/3);w*=q*.5+(1-q)*(p>.45?1:p*.6)}
  out.push([h,w])}
 return out;
}
function think(o){
 const{own,other,claim,dry,seen=[],style:S,R,wobble}=o,total=own.length+other,listen=R()<S.deep,H=guess(o,listen),W=H.reduce((s,x)=>s+x[1],0)||1;
 const share=f=>H.reduce((s,[h,w])=>s+(f(h)?w:0),0)/W,fz=()=>(R()-.5)*S.fuzz;
 const mine=f=>tally(own,f,dry);
 const L=[];
 if(claim){
  const need=claim.n-mine(claim.f);let pT=listen?share(h=>tally(h,claim.f,dry)>=need):chance(claim,own,other,dry,seen),pE=listen?share(h=>tally(h,claim.f,dry)===need):spotOn(claim,own,other,dry,seen);
  if(wobble!=null){if(wobble>.45)pT*=1-.55*cl(wobble);else if(wobble<.22)pT=1-(1-pT)*.7}
  L.push([{a:"liar"},(1-pT)*S.call+fz()],[{a:"dead"},pE*1.08*S.dead+fz()*.6]);
 }
 if(canRaise(claim,total)){
  const gut=R()<S.wild,lying=R()<S.lie,bold=R()<S.jump,B=[];
  for(const c of choices(claim,total,claim?bold?2:1:Math.ceil(total/3))){
   const p=chance(c,own,other,dry,seen),need=c.n-mine(c.f);let v=0;
   for(const[h,w]of H){const real=tally(h,c.f,dry)>=need,there=atLeast(own.length,c.n-tally(h,c.f,dry),dry?1/6:1/3);
    v+=there<RESP?w*(real?1:0):w*(.5+.14*(real?1:-1))}
   v/=W;if(!claim)v+=.07*c.n/(total/3);if(bold)v+=.1*(c.n-least(c.f,claim));if(gut)v+=R()*.5;B.push([{a:"bid",...c},v+fz(),p]);
  }
  /* a deliberate lie: the best looking claim they don't believe themselves, if there is a halfway decent one */
  const fibs=lying?B.filter(x=>x[2]<.5&&x[2]>.08):[];if(fibs.length){fibs.sort((a,b)=>b[1]-a[1]);const pick=fibs[Math.floor(R()*Math.min(3,fibs.length))];pick[1]+=.45}
  L.push(...B);
 }
 L.sort((a,b)=>b[1]-a[1]);const d=L[0][0];
 return{...d,bluff:d.a==="bid"&&chance(d,own,other,dry,seen)<.5};
}
/* does an outlaw want to stare at you before answering? Only when it's close */
const curious=(o,p)=>{const x=chance(o.claim,o.own,o.other,o.dry,o.seen);return x>.2&&x<.72&&o.R()<p};
/* what the eyes do during a stare. bluff: they don't believe their own claim */
function tellFor(rung,bluff,R,earlier=[]){
 if(bluff&&R()<rung.sure)return rung.tell;if(!rung.fake||R()>=rung.act)return"none";
 return rung.fake==="borrow"?(earlier.length?earlier[Math.floor(R()*earlier.length)]:"sweat"):rung.fake;
}

/* --- points --- */
const winPoints=(rung,dice,dead)=>(rung+1)*200+dice*100+dead*150;
const medal=beaten=>beaten>=5?3:beaten>=4?2:beaten>=2?1:0;

Saloon.Rules={MAXD,rng,roll,hits,tally,higher,legal,least,canRaise,choices,ways,exactly,atLeast,chance,spotOn,fresh,copy,deal,redeal,start,netDice,netWild,step,replay,clean,think,curious,tellFor,winPoints,medal};
})()}
