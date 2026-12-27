/* ---------- Secret Country: the rules, with nothing about the screen ---------- */
/* TIER: how well known the secret country is in each round. HINT: after this many seconds, both players see the first letter */
const Globe={ROUNDS:5,SECS:120,HINT:60,TIER:[1,1,2,1,2]};
{(()=>{
const A="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",RAD=PI/180,KM=6371;
/* a ring as points on a ball with radius 1: [x,y,z,x,y,z...]. Long edges get extra points, so they bend with the ball */
function ring(s){
 let i=0,x=0,y=0;const num=()=>{let v=0,k=0,d;do{d=A.indexOf(s[i++]);v+=(d&31)*2**k;k+=5}while(d>31);return v%2?-(v+1)/2:v/2},P=[],o=[];
 while(i<s.length){x+=num();y+=num();P.push([x/20,y/20])}
 P.forEach(([a,b],k)=>{const[c,d]=P[(k+1)%P.length],n=max(1,Math.ceil(max(abs(c-a),abs(d-b))/1.5));for(let j=0;j<n;j++){const l=(a+(c-a)*j/n)*RAD,f=(b+(d-b)*j/n)*RAD;o.push(cos(f)*cos(l),cos(f)*sin(l),sin(f))}});
 return{P,o:Float32Array.from(o)};
}
/* the middle of the biggest ring, and how far the country reaches from there */
function shape(s){
 const R=s.split(" ").map(ring);let x=0,y=0,z=0;const o=R[0].o;for(let i=0;i<o.length;i+=3){x+=o[i];y+=o[i+1];z+=o[i+2]}const n=Math.hypot(x,y,z)||1,mid=[x/n,y/n,z/n];
 const far=L=>{let m=1;for(const r of L)for(let i=0;i<r.o.length;i+=3)m=min(m,r.o[i]*mid[0]+r.o[i+1]*mid[1]+r.o[i+2]*mid[2]);return Math.acos(cl(m,-1,1))};
 return{R,mid,wide:far([R[0]]),reach:far(R)};
}
/* everything is made from map.js the first time it is needed */
let W=null;
Globe.world=()=>{if(W)return W;W={by:{},ids:[],grey:WORLD.GREY.split(" ").map(shape)};for(const l of WORLD.LIST.trim().split("\n")){const[id,n,cap,tier,also,s]=l.split("|");W.by[id]={id,n,cap,tier:+tier,also:also?also.split(","):[],...shape(s)};W.ids.push(id)}return W};
Globe.of=id=>Globe.world().by[id];
Globe.has=id=>typeof id=="string"&&Object.hasOwn(Globe.world().by,id);

/* how many km between the nearest borders of two countries. 0 when they touch */
const seen=new Map;
Globe.km=(a,b)=>{
 if(a===b)return 0;const k=a<b?a+b:b+a;if(seen.has(k))return seen.get(k);if(k=="itavat")return 0;const X=Globe.of(a).R,Y=Globe.of(b).R;let m=-1;
 for(const r of X)for(const q of Y){const p=r.o,o=q.o;for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];for(let j=0;j<o.length;j+=3){const d=x*o[j]+y*o[j+1]+z*o[j+2];if(d>m)m=d}}}
 const d=Math.acos(min(1,m))*KM,v=d<4?0:d<100?max(5,round(d/5)*5):round(d/10)*10;seen.set(k,v);return v;
};
/* a quick guess of the same thing, from the middles. Only the computer uses it */
const about=(a,b)=>{const p=Globe.of(a),q=Globe.of(b);return max(0,Math.acos(cl(p.mid[0]*q.mid[0]+p.mid[1]*q.mid[1]+p.mid[2]*q.mid[2],-1,1))-(p.wide+q.wide)*.6)*KM};

/* --- reading what somebody typed --- */
const plain=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g," and ").replace(/['’.]/g,"").replace(/[^a-z]+/g," ").trim().replace(/^the /,"").replace(/^st /,"saint ");
let K=null;const keys=()=>K||(K=Globe.world().ids.flatMap(id=>[Globe.of(id).n,...Globe.of(id).also].map(n=>[plain(n),id])));
function apart(a,b,lim){
 if(abs(a.length-b.length)>lim)return 9;let p=[...Array(b.length+1).keys()],p2;
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])c[j]=min(c[j],p2[j-2]+1)}p2=p;p=c}
 return p[b.length];
}
/* the country somebody typed, or "". Small spelling mistakes are fine, unless two countries fit */
Globe.find=txt=>{
 const s=plain(txt);if(!s)return"";const hit=keys().find(x=>x[0].replace(/ /g,"")===s.replace(/ /g,""));if(hit)return hit[1];
 const from=new Set(s.length>2?keys().filter(x=>x[0].startsWith(s)).map(x=>x[1]):[]);if(from.size==1)return[...from][0];
 const lim=s.length>7?2:s.length>3?1:0;let best=9,id="";if(lim)for(const[k,i]of keys()){const d=apart(s,k,lim);if(d>lim)continue;if(d<best){best=d;id=i}else if(d==best&&i!==id)id=""}return id;
};
/* up to six countries that begin like this. Names come first, then words inside a name */
Globe.like=txt=>{const s=plain(txt);if(!s)return[];const L=[];for(const f of[k=>k.startsWith(s),k=>s.length>1&&k.includes(" "+s)])for(const[k,id]of keys())if(f(k)&&!L.includes(id))L.push(id);if(!L.length&&s.length>3){const id=Globe.find(txt);if(id)L.push(id)}return L.slice(0,6)};

/* --- a match --- */
Globe.deal=R=>{const used=new Set;return Globe.TIER.map(k=>{const id=R.pick(Globe.world().ids.filter(x=>Globe.of(x).tier==k&&!used.has(x)));used.add(id);return id})};
Globe.best=(w,to)=>w.length?min(...w.map(x=>Globe.km(x,to))):99999;
/* the computer's guesses: [country, ms]. It knows only how far away its own guesses were, like a player. s: how good it is, slow: how long it takes */
Globe.bot=(to,R,s=.4,slow=1)=>{
 const pool=Globe.world().ids.filter(x=>Globe.of(x).tier),out=[];let left=pool,ms=(5+R()*5)*slow*1000;
 while(ms<Globe.SECS*1000&&out.length<40){
  const L=left.filter(x=>!out.some(o=>o[0]===x)),easy=L.filter(x=>Globe.of(x).tier==1),lost=R()<.45-.35*s;
  const g=R.pick(lost||!L.length?pool.filter(x=>!out.some(o=>o[0]===x)):easy.length&&R()<.6?easy:L);out.push([g,round(ms)]);if(g===to)break;
  const d=about(g,to),tol=500+d*(.85-.5*s);left=left.filter(x=>abs(about(g,x)-d)<=tol);ms+=(8+R()*9)*slow*1000;
 }
 return out;
};
})()}
