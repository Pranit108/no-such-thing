/* ---------- Next Station: the rules ---------- */
/* Every page is a station and every link is a track. The pages are in pages.js, which is only fetched when somebody plays.
   A page is [title, name on Wikipedia, text]. Lines in the text are paragraphs, and [[id|words]] is a link to another page */
const Race={P:null,LONG:3,SECS:120,LEVEL:["","Hot","Warm","Cold"]};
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
/* three races for a match: the first is short, the other two are longer, and no page is used twice */
Race.deal=R=>{const used=new Set,out=[];for(const long of[2,3,3]){const L=R.shuf(Race.PAIRS).filter(([a,b])=>!used.has(a)&&!used.has(b)),p=L.find(([a,b])=>Race.far(b)[a]===long)||L[0];p.forEach(x=>used.add(x));out.push(p)}return out};
/* the computer's journey: [page, when it opens in ms]. It often takes the right link, sometimes a wrong one, and reads for a while on every page */
Race.bot=(a,to,R)=>{const F=Race.far(to),L=[[a,0]];let x=a,ms=0;
 while(x!==to){ms+=round(11000+R()*13000);if(ms>Race.SECS*1000)break;const K=Race.links(x),good=K.filter(y=>F[y]<F[x]),any=K.filter(y=>y in F&&y!==to);x=R.chance(.62)&&good.length||!any.length?R.pick(good):R.pick(any);L.push([x,ms])}return L};
