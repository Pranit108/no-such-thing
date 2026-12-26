/* ---------- Rare Find: the rules, with nothing about the screen ---------- */
Object.assign(Rare,{LONG:5,SECS:45,OLD:30,PTS:[10,25,50,100],TIER:["Common","Good","Rare","Super rare"],COL:["#b9c4cc","#4fb3ff","#c07bff","#ffc94d"],
 NOTE:"We decided how rare each answer is. It is our guess, not a count of what players said."});
{(()=>{
const plain=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g," and ").replace(/['’.]/g,"").replace(/[^a-z0-9+#]+/g," ").trim().replace(/^the /,"").replace(/^st /,"saint ");
const key=s=>plain(s).replace(/ /g,"");
/* extra words people add that don't change the answer */
const EXTRA=/ (river|national park|tiger reserve|tree|bird|flower|fish|dal|bone|gland|dance|language|mobile|phone|phones|cars|motors|team|game|city|island|islands|stone|dog|movie|film)$/;
const books=new Map;
/* everything a question accepts: list[number]={n:name,r:how rare 0-3}, map: spelling -> number */
Rare.book=q=>{
 let B=books.get(q);if(B)return B;B={list:[],map:new Map};
 q.a.forEach((line,r)=>line.split(", ").forEach(x=>{const names=x.split("="),i=B.list.push({n:names[0],r})-1;for(const n of names)if(!B.map.has(key(n)))B.map.set(key(n),i)}));
 /* a surname, or a first name, is enough when only one person has it */
 if(q.people)for(const at of[-1,0]){const one=new Map;B.list.forEach((x,i)=>{const k=plain(x.n).split(" ").at(at);one.set(k,one.has(k)?-1:i)});for(const[k,i]of one)if(i>=0&&k.length>3&&!B.map.has(k))B.map.set(k,i)}
 books.set(q,B);return B;
};
/* how many letters differ. Stops counting past the limit */
function apart(a,b,lim){
 if(abs(a.length-b.length)>lim)return 9;let p2,p=[...Array(b.length+1).keys()];
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])c[j]=min(c[j],p2[j-2]+1)}p2=p;p=c}
 return p[b.length];
}
/* the number of the answer somebody typed, or -1. Small spelling mistakes are fine */
Rare.find=(q,txt)=>{
 const{map}=Rare.book(q),s=plain(txt).slice(0,60);if(!s)return-1;
 const tries=[s,s.replace(EXTRA,""),s.replace(/^river /,""),s.replace(/s$/,""),s.replace(/es$/,""),s+"s"].map(x=>x.replace(/ /g,""));for(const k of tries)if(map.has(k))return map.get(k);
 for(const k of new Set([tries[0],tries[1]])){
  const lim=k.length>8?2:k.length>4?1:0;if(!lim)continue;let best=9,hit=-1;
  for(const[w,i]of map){if(w.length<5||w[0]!=k[0])continue;const d=apart(k,w,lim);if(d>lim)continue;if(d<best){best=d;hit=i}else if(d==best&&hit!=i)hit=-1}
  if(hit>=0)return hit;
 }
 return-1;
};
Rare.score=(q,i)=>i<0?0:Rare.PTS[Rare.book(q).list[i].r];
/* up to three rarer answers, to show what was possible. The same three for everyone */
Rare.better=(q,i)=>{const L=Rare.book(q).list,r=i<0?0:L[i].r;return seeded("better"+q.q).shuf(L.filter((x,k)=>k!=i&&x.r>=min(3,r+1))).sort((a,b)=>b.r-a.r).slice(0,3).map(x=>x.n)};
/* one question from each group. A lap is twelve days, and a question stays away for at least six */
Rare.day=n=>{
 const lap=floor(n/12),d=n%12,half=floor(d/6);
 return seeded("rare order"+n).shuf(Rare.GROUPS.map((G,g)=>{const P=seeded("rare group"+g).shuf(G).slice(half*6,half*6+6);return seeded(`rare lap${g}:${lap}:${half}`).shuf(P)[d%6]}));
};
/* five for a match or a practice game. turn: the rematch number, so a rematch has new questions */
Rare.deal=(seed,turn=0)=>seeded("rare order"+seed+turn).shuf(Rare.GROUPS.map((G,g)=>seeded("rare deal"+seed+g).shuf(G)[turn%G.length]));
})()}
