/* ---------- Next Station: the rules ---------- */
/* Every page is a station and every link is a track. The pages are in pages.js, which is only fetched when somebody plays.
   A page is [title, name on Wikipedia, text]. Lines in the text are paragraphs, and [[id|words]] is a link to another page */
/* PLAN: the steps of a match. r is a race, t is where the players choose the pages of the last race */
const Race={P:null,PLAN:["r","r","t","r"],LONG:3,SECS:120,LEVEL:["","Hot","Warm","Cold"]};
/* fetches the pages once. A failed try can be tried again */
Race.load=()=>Race.P?Promise.resolve():Race.wait||(Race.wait=new Promise((ok,no)=>{
 const s=document.createElement("script"),v=document.querySelector('script[src*="cars/race/rules.js"]')?.src.split("?")[1]||"";s.src="cars/race/pages.js"+(v?"?"+v:"");
 const bad=()=>{Race.wait=null;s.remove();no(Error("no pages"))},slow=setTimeout(bad,20000);
 s.onload=()=>{clearTimeout(slow);Race.P?ok():bad()};s.onerror=()=>{clearTimeout(slow);bad()};document.head.append(s)}));
Race.links=id=>{const m=Race.map=Race.map||{};return m[id]=m[id]||[...new Set([...Race.P[id][2].matchAll(/\[\[([^|\]]+)\|/g)].map(x=>x[1]))]};
/* how many links every page is from the target. A page that can't reach it is missing */
Race.far=to=>{const F=Race.farOf=Race.farOf||{};if(F[to])return F[to];const back={};for(const a in Race.P)for(const b of Race.links(a))(back[b]=back[b]||[]).push(a);
 const d={[to]:0},Q=[to];while(Q.length){const x=Q.shift();for(const y of back[x]||[])if(!(y in d)){d[y]=d[x]+1;Q.push(y)}}return F[to]=d};
Race.heat=(id,to)=>{const d=Race.far(to)[id];return d==null?3:min(3,max(1,d))};
/* one of the shortest ways. R picks between equal ones */
Race.best=(a,to,R)=>{const F=Race.far(to),L=[a];while(L.at(-1)!==to){const x=L.at(-1);L.push(R.pick(Race.links(x).filter(y=>F[y]===F[x]-1)))}return L};
/* the first two races of a match: a short one, then a longer one. No page is used twice */
Race.deal=(R,used=new Set)=>[2,3].map(long=>{const L=R.shuf(Race.PAIRS).filter(([a,b])=>!used.has(a)&&!used.has(b)),p=L.find(([a,b])=>Race.far(b)[a]===long)||L[0];p.forEach(x=>used.add(x));return p});
/* the last race: four start pages and four target pages. Every start is 2 or 3 links from every target */
Race.toss=(R,used=new Set)=>{const T_=[...new Set(Race.PAIRS.map(p=>p[1]))].filter(x=>!used.has(x)),A_=Object.keys(Race.P).filter(x=>!used.has(x)&&Race.links(x).length>3);
 for(let n=0;n<60;n++){const to=R.shuf(T_).slice(0,4),from=R.shuf(A_).filter(a=>!to.includes(a)&&to.every(b=>[2,3].includes(Race.far(b)[a]))).slice(0,4);if(from.length>3)return[from,to]}
 const L=R.shuf(Race.PAIRS).slice(0,1)[0];return[Array(4).fill(L[0]),Array(4).fill(L[1])]};
/* the computer's journey: [page, when it opens in ms]. It often takes the right link, sometimes a wrong one, and reads for a while on every page */
/* skill: how often the link is right, slow: how long they read (1 is normal) */
Race.bot=(a,to,R,skill=.56,slow=1)=>{const F=Race.far(to),L=[[a,0]];let x=a,ms=0;
 while(x!==to){ms+=round((14000+R()*15000)*slow);if(ms>Race.SECS*1000)break;const K=Race.links(x),good=K.filter(y=>F[y]<F[x]),any=K.filter(y=>y in F&&y!==to);x=R.chance(skill)&&good.length||!any.length?R.pick(good):R.pick(any);L.push([x,ms])}return L};
/* a trick holds the computer up: every page it has not opened yet comes ms later */
Race.delay=(L,at,ms)=>L.map(([x,m])=>[x,m>at?m+ms:m]).filter(x=>x[1]<=Race.SECS*1000);
/* when the computer uses its own tricks: [ms, which] */
Race.tricks=R=>R.shuf(["fog","flip","back"]).map((k,i)=>[round((12+i*22+R()*16)*1000),k]);
