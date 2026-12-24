/* BLIND DATE EXPRESS: the rules. Pure logic, no drawing, runs in node.
   Dates.plan(R)            the whole ride from one seed: five dates, each {disguise,secret,temper,ex,you,options,slots}
   Dates.fresh(date)        what changes while you sit there: {heart,notes,shown,sweets,...}
   Dates.reply(date,st,i,kind)  answer number i (0 sweet, 1 curious, 2 cheeky): changes the heart, returns {text,mood,up,extra}
   Dates.suspects(date,ids) which of the four options fit all these clues
   A slot is one exchange: {type,e:[they say, sweet,answer, curious,answer, cheeky,answer], clue, extra}
   clue is shown whatever you do, extra only slips out if you are curious. */
(()=>{
const FULL=80,LINE=["line","line"],START=20;
const has=(id,s)=>Dates.CLUES[id].who.includes(s);
const suspects=(d,ids)=>d.options.filter(o=>ids.every(id=>o!="person"&&has(id,o)));
/* four options and a set of clues: every clue fits at least two of the options, all of them together fit only the truth */
function deal(R,s,withPerson){
 const all=Object.keys(Dates.SECRETS),mine=Dates.SECRETS[s].clues;
 for(let n=0;n<400;n++){
  const wrong=R.shuf(all.filter(x=>x!=s)).slice(0,withPerson?2:3);
  const ok=R.shuf(mine.filter(c=>wrong.some(w=>has(c.id,w)))),of=k=>ok.filter(c=>c.kind==k).map(c=>c.id);
  const L=of("line"),G=of("glitch"),N=of("sound");if(L.length<2||G.length<2||!N.length)continue;
  const lines=L.slice(0,2),slips=[...G.slice(0,2),N[0]],base=[...lines,...slips],options=R.shuf([s,...wrong,...(withPerson?["person"]:[])]);
  if(suspects({options},base).length!=1)continue;
  /* no two of them alone may do all the work every time: keep it interesting by wanting at least one option that survives two clues */
  if(n<200&&!wrong.some(w=>base.filter(c=>has(c,w)).length>1))continue;
  return{options,lines,slips:R.shuf(slips),spare:R.shuf([...G.slice(2),...N.slice(1)]).slice(0,2)};
 }
 return null;
}
function plan(R){
 const dis=R.shuf(Object.keys(Dates.DISGUISES)).slice(0,5),sec=R.shuf(Object.keys(Dates.SECRETS)).slice(0,5);
 if(R.chance(.22))sec[R.int(2,4)]="person";
 const exAt=R.chance(.3)?R.int(1,4):-1,guest={},free=R.shuf([0,1,2,3,4]);
 if(R.chance(.6))guest[free[0]]="waiter";if(R.chance(.4))guest[free[1]]="violin";
 const you=R.chance(.45)?R.int(1,4):-1,hush=free[2],tempers=R.shuf(["playful","tender","proud","playful","tender","proud"]);
 const dates=dis.map((d,i)=>{
  const s=sec[i],plain=s=="person",ex=exAt===i&&!plain,hello=R.pick(Dates.HELLO[d]),chat=R.shuf(Dates.CHAT[d]),T=tempers[i];
  const D={disguise:d,secret:s,temper:T,see:R.pick(Dates.TEMPER[T].see),ex,you:you===i,slots:[],
   nice:R.shuf(Dates.NICE[d]),good:R.shuf(Dates.GOOD[d]),bad:R.shuf(Dates.BAD[d]),wrong:R.int(2)};
  const mk=(type,e,clue=null,extra=null)=>({type,e,clue,extra});
  const special=guest[i]=="waiter"?mk("waiter",R.pick(Dates.WAITER)):guest[i]=="violin"?mk("violin",R.pick(Dates.VIOLIN)):hush===i?mk("silence",R.pick(Dates.SILENCE)):null;
  if(plain){
   D.options=R.shuf(["person",...R.shuf(Object.keys(Dates.SECRETS)).slice(0,3)]);const P=R.shuf(Dates.PLAIN);
   D.slots=[mk("hello",hello),mk("plain",P[0]),mk("chat",chat[0]),mk("plain",P[1]),special||mk("chat",chat[1]),mk("plain",P[2])];return D;
  }
  const K=deal(R,s,R.chance(.18));D.options=K.options;const[a,b,c]=K.slips,[x,y]=K.spare,ln=id=>{const q=Dates.ASK[id],v=Dates.TALK[id][d];return mk("line",[v[0],q[0],null,q[1],v[1],q[2],null],id)};
  const E=ex?R.shuf(Dates.EX):null;
  D.slots=[mk(ex?"ex":"hello",ex?E[0]:hello,a),ln(K.lines[0]),ex?mk("ex",E[1],b):mk("chat",chat[0],b),ln(K.lines[1]),special||mk("chat",chat[1]),mk("chat",chat[2],null,x||null)];
  Object.assign(D.slots[4],{clue:c});if(y)D.slots[2].extra=y;return D;
 });
 return{dates};
}
const fresh=d=>({heart:d.ex?10:START,notes:[],shown:[],sweets:0,n:[0,0,0],stared:0});
function reply(d,st,i,kind){
 const sl=d.slots[i],e=sl.e,T=d.temper,o={mood:"glad",up:0,extra:null,text:"",good:true},easy=/silence|waiter|violin/.test(sl.type),of=(l,k)=>l[st.n[k]++%l.length];
 if(kind==0){
  st.sweets++;o.up=T=="tender"?17:T=="proud"?14:10;o.text=e[2]||of(d.nice,0);o.mood="melt";
  if(st.sweets>2){o.up=-4;o.text=Dates.CLOY[(st.sweets+i)%3];o.mood="awkward";o.good=false}
 }else{
  st.sweets=0;
  if(kind==1){o.up=T=="proud"?0:4;o.text=e[4];o.mood=sl.type=="line"||sl.extra?"nervous":"awkward";o.extra=sl.extra}
  else{o.good=easy||T=="playful"||T=="proud"&&st.heart>=45;o.up=o.good?(easy?14:T=="proud"?22:20):T=="proud"?-10:-14;o.text=o.good?(e[6]||of(d.good,1)):of(d.bad,2);o.mood=o.good?"laugh":"hurt"}
 }
 const was=st.heart;st.heart=Math.max(0,Math.min(100,st.heart+o.up));o.up=st.heart-was;return o;
}
const stare=st=>{st.stared++;const w=st.heart;st.heart=Math.max(0,w-5);return st.heart-w};
/* points for one date */
const score=(d,st,pick)=>{const right=pick==d.secret,full=st.heart>=FULL,o={right,match:right&&full,guess:right?300:0,notes:new Set(st.notes).size*40,heart:Math.round(st.heart*2)};o.extra=o.match?150:0;o.total=o.guess+o.notes+o.heart+o.extra;return o};
const medal=n=>n>=3500?3:n>=2700?2:n>=1700?1:0;
Object.assign(Dates,{plan,fresh,reply,suspects,stare,score,medal,FULL});
})();
