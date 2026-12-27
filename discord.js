/* ---------- inside Discord, part 1: the frame ----------
   Discord shows the game in a frame at (app id).discordsays.com. There, every address has to go through Discord's proxy.
   This runs before the rest of the game and does nothing at all outside Discord. Part 2 is call.js. */
const DISCORD=(()=>{
 const q=new URLSearchParams(location.search),app=/^(\d+)\.discordsays\.com$/.exec(location.hostname)?.[1];
 if(!app||!q.get("frame_id")||!q.get("instance_id"))return null;
 const D={app,call:q.get("instance_id"),server:!!q.get("guild_id"),sdk:null};

 /* the way to the relays: the lines in api/line.mjs first (c keeps the last note when its sender leaves, b does not), then Discord's /relay address.
    /relay cost nothing, but the relay behind it was down on 2026-12-27 and every connection waited 5 seconds for it */
 const w=`wss://${location.host}/.proxy/`;
 self.__relays=[[w+"api/line?r=c",w+"api/line?r=b",w+"relay/mqtt"]];

 /* the game tidies its address now and then. Discord's part of the address has to survive that, or a reload fails */
 const keep=location.search,put=history.replaceState.bind(history);
 history.replaceState=(s,t,u)=>put(s,t,typeof u=="string"&&u.startsWith(location.pathname)&&!u.includes("?")?location.pathname+keep+u.slice(location.pathname.length):u);

 /* Google's fonts are blocked here, so the game brings its own. Phones: stay clear of the notch and Discord's buttons */
 const F=(n,w,f)=>`@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(discord/fonts/${f}.woff2) format("woff2")}`,s=document.createElement("style"),v=x=>`var(--discord-safe-area-inset-${x},0px)`;
 s.textContent=F("Barlow",500,"barlow-500")+F("Barlow",600,"barlow-600")+F("Barlow",700,"barlow-700")+F("Bowlby One",400,"bowlby")+F("Patrick Hand",400,"patrick")+`body{padding:${v("top")} ${v("right")} ${v("bottom")} ${v("left")}}`;
 document.head.append(s);

 /* Discord's own kit: invites and links that leave the frame. The game works without it if it fails to load */
 D.ready=new Promise((ok,no)=>{const j=document.createElement("script");j.src="discord/sdk.js";j.onerror=no;j.onload=()=>{try{D.sdk=new DiscordSDK(app,{disableConsoleLogOverride:true});D.sdk.ready().then(()=>ok(D.sdk),no)}catch(e){no(e)}};document.head.append(j)});
 D.ready.catch(()=>{});
 D.open=url=>D.ready.then(k=>k.commands.openExternalLink({url})).catch(()=>{});
 D.invite=()=>Promise.race([D.ready,new Promise((_,no)=>setTimeout(no,3000))]).then(k=>k.commands.openInviteDialog());
 addEventListener("click",e=>{const a=e.target.closest?.("a[href]");if(a&&/^https:/.test(a.href)&&new URL(a.href).host!==location.host){e.preventDefault();D.open(a.href)}},true);
 return D;
})();
