/* ---------- how many people play ---------- */
/* Adds 1 to a few shared totals on a free counting service (abacus.jasoncameron.dev). It sends only the name of a total, such as "m-solo".
   Never a player's name, card, stories, chat or anything that could tell two people apart. If the service is down, the game carries on.
   It counts only on the real site, and never on a device that has opened stats.html */
const COUNT="https://abacus.jasoncameron.dev",ROOM_="4ac388edc2bdc41a32340705";
/* the day in India, so every phone and stats.html agree on when a day starts */
const dayKey=(ms=Date.now())=>new Date(ms+198e5).toISOString().slice(0,10).replace(/-/g,"");
const counting=()=>location.href.startsWith(SITE)&&!navigator.webdriver&&location.hash!="#hold"&&!store("nst-mine");
const add_=k=>{try{fetch(`${COUNT}/hit/${ROOM_}/${k}`,{keepalive:true,credentials:"omit",referrerPolicy:"no-referrer"}).catch(()=>{})}catch{}};
/* true the first time it is asked for this mark, or once a day with today's date as the value. No storage means no counting, so nobody is counted twice */
function firstTime(k,v=1){if(store(k)===v)return false;store(k,v);return store(k)===v}
/* someone opened the game: once a day for each browser */
function visited(){if(counting()&&firstTime("nst-v",dayKey()))add_("visits")}
/* someone started a game. kind names it. In an online match only one phone counts the match (host), but everyone counts as a player */
function played(kind,o={}){
 if(!counting())return;const d=dayKey();
 if(firstTime("nst-p"))add_("players");
 if(firstTime("nst-pd",d))add_("day-"+d);
 if(o.once&&!firstTime("nst-o-"+kind,d))return;
 if(o.host!==false){add_("m-"+kind);if(o.friends)add_("together")}
}
