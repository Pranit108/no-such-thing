/* ---------- the game moved to a new address ----------
   The same files are on both addresses. This runs first, before the rest of the game.
   Old address: sends people to the new one, with their invite link and everything saved in this browser.
   New address: saves what came along, one time only, and never replaces newer things.
   Saved things travel after the # in the link, so they are never sent to a server. */
(()=>{
const OLD="https://pranit108.github.io",NEW="https://nosuchthing.vercel.app/",TAG="#moved=",L=localStorage_();
function localStorage_(){try{return localStorage}catch{return null}}
const b64=s=>{let o="";for(const x of new TextEncoder().encode(s))o+=String.fromCharCode(x);return btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),x=>x.charCodeAt(0)));

if(location.origin===OLD){
 try{if(sessionStorage.getItem("nst-stay"))return}catch{return}
 /* nothing after this line is read, so the game can't start here and join a match twice */
 document.write('<style>html,body{background:#2a0f2e}plaintext{display:none}</style><plaintext>');
 const stay=()=>{try{sessionStorage.setItem("nst-stay","1")}catch{}location.reload()};
 const bag=()=>{
  if(!L||!L.getItem("nst-me"))return"";const o={};
  for(let i=0;i<L.length;i++){const k=L.key(i);if(k.startsWith("nst-")&&k!="nst-moved")o[k]=L.getItem(k)}
  let s=b64(JSON.stringify(o));
  if(s.length>4e5){delete o["nst-f"];delete o["nst-r"];try{o["nst-games"]=JSON.stringify(JSON.parse(o["nst-games"]).slice(-50))}catch{}s=b64(JSON.stringify(o))}
  return s;
 };
 /* if the new address can't be reached, the game still opens here */
 const c=new AbortController,w=setTimeout(()=>c.abort(),5000);
 fetch(NEW+"up.txt",{cache:"no-store",signal:c.signal}).then(r=>{clearTimeout(w);if(!r.ok)throw 0;
  let s="";try{s=bag()}catch{throw 0}
  location.replace(NEW+(s?TAG+s+"~"+location.hash.slice(1):location.hash))}).catch(stay);
 return;
}

if(!location.hash.startsWith(TAG))return;
const h=location.hash.slice(TAG.length),i=h.indexOf("~"),rest=i<0?"":h.slice(i+1);
history.replaceState(null,"",location.pathname+location.search+(rest?"#"+rest:""));
try{
 if(!L||L.getItem("nst-moved"))return;
 const o=JSON.parse(un64(i<0?h:h.slice(0,i))),had=!!L.getItem("nst-me"),ours=document.referrer.startsWith(OLD+"/");
 /* a direct copy only when the old address itself sent it */
 if(ours)for(const k in o)if(/^nst-[a-z0-9-]{1,20}$/.test(k)&&typeof o[k]=="string"&&L.getItem(k)===null){JSON.parse(o[k]);L.setItem(k,o[k])}
 if(ours&&!had)L.setItem("nst-moved","1");
 else{/* already played here, so the two are added together once the game is ready */
  const g=k=>{try{return JSON.parse(o[k])}catch{return null}};
  self.MOVED="nst0."+btoa(Array.from(new TextEncoder().encode(JSON.stringify({me:g("nst-me"),games:g("nst-games")||[],cars:g("nst-cars"),bank:g("nst-coins"),liars:g("nst-3l")})),x=>String.fromCharCode(x)).join(""));
 }
}catch{}
})();
