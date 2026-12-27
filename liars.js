/* ---------- Three Liars: one puzzle a day, the same for everyone ---------- */
/* Six passengers, one line each, exactly three made up. Pick three, hear how many you got, four tries. */
const TRIES=4,REWARD=[0,50,40,30,20],STARS_=[0,3,3,2,1];
/* everything comes from the date. Stories go round in threes. The next lap keeps the same order but mixes each ten days, so a story stays away for a month or more */
/* When stories are added, the new ones join from a later day, so nobody's puzzle changes while they play. [first day, true stories, made-up stories] */
const SETS=[[1,130,120],[4,313,305],[15,443,435]];
function threeOf(n,w,all){
 const e=SETS.filter(s=>n>=s[0]).length-1,[from,r,f]=SETS[e],L=all.slice(0,w=="true"?r:f),q=e?w+"@"+from:w;let P=seeded(q).shuf(L);
 if(e){const seen=new Set();for(let i=max(1,from-30);i<from;i++)threeOf(i,w,all).forEach(x=>seen.add(x[0]));P=[...P.filter(x=>!seen.has(x[0])),...P.filter(x=>seen.has(x[0]))]}
 const per=floor(L.length/3),k=n-from,d=k%per,b=floor(d/10),o=seeded(q+":"+floor(k/per)+":"+b).shuf(P.slice(0,per*3).slice(b*30,b*30+30));return[0,1,2].map(i=>o[(d%10)*3+i]);
}
function lineup(n){
 const R=seeded("liars:"+n);
 const who_=R.shuf([0,1,2,3,4,5]);return R.shuf([...threeOf(n,"true",REAL).map(it=>({it,lie:0})),...threeOf(n,"false",FAKE).map(it=>({it,lie:1}))]).map((x,i)=>({...x,f:who_[i]}));
}
/* {n: day on the table, tries, done, win, last: last finished day, streak, best, plays, wins, stars by month} */
function liarsDay(){
 let D=store("nst-3l");if(!D||typeof D!="object"||!Array.isArray(D.tries)){const o=store("nst-day"),d=today(),k=o&&o.n>=d-1?o.streak|0:0;D={n:0,tries:[],done:0,win:0,last:k?d-1:0,streak:k&&o.n===d?max(0,k-1):k,best:k,plays:0,wins:0,stars:{}}}
 if(!D.stars||typeof D.stars!="object")D.stars={};
 if(D.n!==today())Object.assign(D,{n:today(),tries:[],done:0,win:0});return D;
}
/* the streak as it stands now, counting days a saver would cover */
const liveStreak=D=>{const miss=D.n-D.last-(D.done?0:1);return!D.last||miss>0&&miss>bank.save?0:D.streak};
const daily=()=>liars();
const dailyLine=()=>{const D=liarsDay(),s=liveStreak(D);return D.done?D.win?"Solved on try "+D.tries.length:"They got away":D.tries.length?`Try ${D.tries.length+1} of 4`:s>1?s+" in a row":"Today's puzzle"};

function liars(){
 audio();const D=liarsDay();if(D.done)return liarsEnd(D);
 if(!D.tries.length&&!quiet_().liars){
  const S=sheet("Three Liars",el("span","dayno","Puzzle "+D.n)),H_=HOW_.liars,b=el("button","big","Let's play");b.onclick=()=>{tone(520,.06,.1);liarsPlay(D)};
  const row=el("div","six");for(const x of lineup(D.n))row.append(face_(x.f));S.append(row,el("p","lead",H_.t),steps("liars"),hush("liars"),b);return;
 }
 liarsPlay(D);
}
function liarsPlay(D){
 const L=lineup(D.n),S=sheet("Three Liars",el("span","dayno",`Try ${D.tries.length+1} of ${TRIES}`));let sel=D.tries.length?[...D.tries.at(-1)]:[],busy=false;
 S.append(el("p","lead","Who are the three liars?"));const list=el("div","suspects"),past=el("div","past"),note=el("p","note small_",""),go=el("button","big","Pick three");
 const paint=()=>{[...list.children].forEach((b,i)=>{const on=sel.includes(i);b.setAttribute("aria-pressed",on);b.className="psg"+(on?" on":"")});const same=D.tries.some(q=>q.length==sel.length&&q.every(i=>sel.includes(i)));go.disabled=sel.length<3||same;go.textContent=same?"You tried those three. Change one":sel.length<3?`Pick ${3-sel.length} more`:"Accuse these three"};
 L.forEach((x,i)=>{const b=el("button","psg","",face_(x.f),el("span","","",el("b","",x.it[0]),`, ${x.it[1]}. ${x.it[3]}`),el("em","","Liar"));b.onclick=()=>{if(busy)return;const k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else if(sel.length>2){b.classList.remove("no");void b.offsetWidth;b.classList.add("no");note.textContent="Only three. Take one back first.";tone(196,.12,.1);return}else sel.push(i);note.textContent="";tone(k>=0?440:CH[x.f].pitch*2.2,.07,.1);paint()};list.append(b)});
 D.tries.forEach((q,n)=>past.append(tryRow(L,q,n)));
 go.onclick=()=>{
  if(busy||sel.length!=3)return;busy=true;go.disabled=true;note.textContent="";const q=[...sel].sort(),hit=q.filter(i=>L[i].lie).length;
  /* one at a time, then the count: you never learn which */
  q.forEach((i,k)=>setTimeout(()=>{const b=list.children[i];b.classList.add("ask");tone(220+k*55,.16,.14,"triangle")},calm?0:k*420));
  setTimeout(()=>{
   D.tries.push(q);if(D.tries.length==1)played("liars");const row=tryRow(L,q,D.tries.length-1);row.classList.add("in");past.append(row);
   (hit==3?[523,659,784,1046]:hit==2?[440,554]:hit?[392,370]:[262,220]).forEach((f,k)=>tone(f,.2,.13,"triangle",k*.09));$("live").textContent=`${hit} of 3 are liars.`;
   if(hit==3||D.tries.length==TRIES){finishDay(D,hit==3);setTimeout(()=>{if($("sheet").open)liarsEnd(D,true)},calm?300:1100)}
   else{store("nst-3l",D);setTimeout(()=>{busy=false;[...list.children].forEach(b=>b.classList.remove("ask"));S.querySelector(".dayno").textContent=`Try ${D.tries.length+1} of ${TRIES}`;paint();note.textContent=["None of these three is a liar. So the other three are all lying!","Only one of these is a liar. Change two.","Two of these are liars. Change one."][hit]},calm?0:380)}
   row.scrollIntoView({block:"nearest",behavior:calm?"auto":"smooth"});
  },calm?60:1420);
 };
 S.append(list,past,note,go);paint();
}
const tryRow=(L,q,n)=>{const h=q.filter(i=>L[i].lie).length;return el("div","try","",el("span","","Try "+(n+1)),...q.map(i=>face_(L[i].f)),el("strong","h"+h,h+" of 3"))};
/* stars, streak and coins, counted once */
function finishDay(D,win){
 const miss=D.last?D.n-D.last-1:0,n=D.tries.length,out=[];D.done=1;D.win=win?1:0;D.plays++;if(win)D.wins++;
 let broke=false;if(miss>0){if(miss<=bank.save){bank.save-=miss;out.push([0,miss==1?"A streak saver covered yesterday":"Two streak savers covered the gap"])}else{broke=true;D.streak=0}}
 D.streak++;D.last=D.n;D.best=max(D.best|0,D.streak);const c=win?REWARD[n]:10;pay(c,1);out.unshift([c,win?`Solved on try ${n}`:"For playing"]);
 if(D.streak%7==0){pay(100,1);out.push([100,D.streak+" days in a row"])}
 if(bank.bet){if(broke&&bank.bet.k){bank.bet=null;out.push([0,"The seven-day promise broke"])}else if(++bank.bet.k>=7){bank.bet=null;pay(100,1);out.push([100,"You kept your promise"])}saveBank()}
 const k=monthKey(D.n);D.stars[k]=(D.stars[k]||0)+(win?STARS_[n]:0);D.out=out;store("nst-3l",D);
}
function liarsEnd(D,first){
 const L=lineup(D.n),S=sheet("Three Liars",purse()),n=D.tries.length,st=D.win?STARS_[n]:0;
 S.append(el("h1","",D.win?["Lie detector!","Sharp ears","You got them","Just in time"][n-1]:"They got away"));
 const s=el("div","stars");for(let i=0;i<3;i++)s.append(el("i",i<st?"on":"","★"));s.setAttribute("role","img");s.setAttribute("aria-label",st+" of 3 stars");S.append(s);
 const G=el("div","grid3");for(const q of D.tries){const h=q.filter(i=>L[i].lie).length;for(let i=0;i<3;i++)G.append(el("i",i<h?"r":""))}G.setAttribute("aria-hidden",true);S.append(G);
 S.append(el("p","mid_",D.streak>1?`${D.streak} days in a row${D.streak%7?`. ${7-D.streak%7} more for 100 coins`:""}.`:"Come back tomorrow to start a streak."));
 for(const[c,w]of D.out||[])S.append(el("p","payrow","",el("span","",w),c?el("b","","",coin(),"+"+c):""));
 const share_=el("button","big","");share_.append(el("span","","Share, no spoilers"));share_.onclick=()=>shareIt(share_,`Three Liars ${D.n}  ${D.win?n:"X"}/${TRIES}\n${D.tries.map(q=>{const h=q.filter(i=>L[i].lie).length;return"🔴".repeat(h)+"🟢".repeat(3-h)}).join("\n")}${D.streak>1?`\n${D.streak} days in a row`:""}`,SITE+"#daily",S);S.append(share_);
 S.append(el("h3","","The truth"));
 for(const x of L){const nm=The(x.it)+x.it[0],f=el("div","fact"+(x.lie?" n":""),"",face_(x.f),el("p","","",el("em","",x.lie?"Made up":"Real"),el("b","",x.it[0]+". "),x.lie?"No such thing.":x.it[4]));if(!x.lie){const a=el("a","","Look it up");a.href="https://www.google.com/search?q="+encodeURIComponent('"'+x.it[0]+'" '+noun(x.it[1]));a.target="_blank";a.rel="noopener";f.lastChild.append(" ",a)}S.append(f)}
 S.append(el("h3","","This month's postcard"),postcard(monthKey(D.n),D));
 S.append(el("p","mid_",`Played ${D.plays}, solved ${D.wins}, best streak ${D.best}.`),el("p","mid_ next_",untilNext()));const b=el("button","big dark","Luggage shop");b.onclick=()=>{tone(520,.06,.1);shop()};S.append(b);
 if(first){if(D.win&&!calm)confetti(S);$("live").textContent=D.win?`Solved on try ${n}.`:"They got away.";if(!duel&&!ride&&!net&&$("top").dataset.m==="")home()}
}
const untilNext=()=>{const n=new Date,m=new Date(n);m.setHours(24,0,0,0);const q=Math.ceil((m-n)/6e4),h=floor(q/60);return"New liars board in "+(h?`${h} h ${q%60} min`:q+" min")+"."};
function confetti(S){const c=el("div","conf");for(let i=0;i<36;i++){const p=el("i");p.style.cssText=`left:${random()*100}%;background:${pick(["#ffc94d","#d3294c","#0d7672","#8b5fd6","#fff"])};animation-delay:${random()*.5}s;animation-duration:${1.6+random()*1.4}s;rotate:${random()*360}deg`;c.append(p)}S.prepend(c);setTimeout(()=>c.remove(),3600)}
