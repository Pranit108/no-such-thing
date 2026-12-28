/* ---------- country flags ---------- */
/* A player may choose a flag, and it shows next to their name online. Nothing is chosen for them, and any flag is fine: it is not where they are.
   The browser's language only decides which flags come first in the list. That guess is never sent.
   flags.webp has them all in this order, 16 in a row. The pictures are from flag-icons (MIT licence, github.com/lipis/flag-icons), because Windows can't draw flag emoji */
const FLAGS="AFAfghanistan|AXAland Islands|ALAlbania|DZAlgeria|ASAmerican Samoa|ADAndorra|AOAngola|AIAnguilla|AGAntigua and Barbuda|ARArgentina|AMArmenia|AWAruba|AUAustralia|ATAustria|AZAzerbaijan|BSBahamas|BHBahrain|BDBangladesh|BBBarbados|BYBelarus|BEBelgium|BZBelize|BJBenin|BMBermuda|BTBhutan|BOBolivia|BQBonaire, Sint Eustatius and Saba|BABosnia and Herzegovina|BWBotswana|BRBrazil|BNBrunei Darussalam|BGBulgaria|BFBurkina Faso|BIBurundi|CVCabo Verde|KHCambodia|CMCameroon|CACanada|KYCayman Islands|CFCentral African Republic|TDChad|CLChile|CNChina|CXChristmas Island|CCCocos (Keeling) Islands|COColombia|KMComoros|CKCook Islands|CRCosta Rica|CICôte d'Ivoire|HRCroatia|CUCuba|CWCuraçao|CYCyprus|CZCzechia|CDDemocratic Republic of the Congo|DKDenmark|DJDjibouti|DMDominica|DODominican Republic|ECEcuador|EGEgypt|SVEl Salvador|GQEquatorial Guinea|EREritrea|EEEstonia|SZEswatini|ETEthiopia|FKFalkland Islands|FOFaroe Islands|FMFederated States of Micronesia|FJFiji|FIFinland|FRFrance|GFFrench Guiana|PFFrench Polynesia|GAGabon|GMGambia|GEGeorgia|DEGermany|GHGhana|GIGibraltar|GRGreece|GLGreenland|GDGrenada|GPGuadeloupe|GUGuam|GTGuatemala|GGGuernsey|GNGuinea|GWGuinea-Bissau|GYGuyana|HTHaiti|VAHoly See|HNHonduras|HKHong Kong|HUHungary|ISIceland|INIndia|IDIndonesia|IRIran|IQIraq|IEIreland|IMIsle of Man|ILIsrael|ITItaly|JMJamaica|JPJapan|JEJersey|JOJordan|KZKazakhstan|KEKenya|KIKiribati|XKKosovo|KWKuwait|KGKyrgyzstan|LALaos|LVLatvia|LBLebanon|LSLesotho|LRLiberia|LYLibya|LILiechtenstein|LTLithuania|LULuxembourg|MOMacau|MGMadagascar|MWMalawi|MYMalaysia|MVMaldives|MLMali|MTMalta|MHMarshall Islands|MQMartinique|MRMauritania|MUMauritius|YTMayotte|MXMexico|MDMoldova|MCMonaco|MNMongolia|MEMontenegro|MSMontserrat|MAMorocco|MZMozambique|MMMyanmar|NANamibia|NRNauru|NPNepal|NLNetherlands|NCNew Caledonia|NZNew Zealand|NINicaragua|NENiger|NGNigeria|NUNiue|NFNorfolk Island|KPNorth Korea|MKNorth Macedonia|MPNorthern Mariana Islands|NONorway|OMOman|PKPakistan|PWPalau|PSPalestine|PAPanama|PGPapua New Guinea|PYParaguay|PEPeru|PHPhilippines|PNPitcairn|PLPoland|PTPortugal|PRPuerto Rico|QAQatar|CGRepublic of the Congo|RERéunion|RORomania|RURussia|RWRwanda|BLSaint Barthélemy|SHSaint Helena, Ascension and Tristan da Cunha|KNSaint Kitts and Nevis|LCSaint Lucia|MFSaint Martin|PMSaint Pierre and Miquelon|VCSaint Vincent and the Grenadines|WSSamoa|SMSan Marino|STSao Tome and Principe|SASaudi Arabia|SNSenegal|RSSerbia|SCSeychelles|SLSierra Leone|SGSingapore|SXSint Maarten|SKSlovakia|SISlovenia|SBSolomon Islands|SOSomalia|ZASouth Africa|KRSouth Korea|SSSouth Sudan|ESSpain|LKSri Lanka|SDSudan|SRSuriname|SESweden|CHSwitzerland|SYSyria|TWTaiwan|TJTajikistan|TZTanzania|THThailand|TLTimor-Leste|TGTogo|TKTokelau|TOTonga|TTTrinidad and Tobago|TNTunisia|TRTürkiye|TMTurkmenistan|TCTurks and Caicos Islands|TVTuvalu|UGUganda|UAUkraine|AEUnited Arab Emirates|GBUnited Kingdom|USUnited States of America|UYUruguay|UZUzbekistan|VUVanuatu|VEVenezuela|VNVietnam|VGVirgin Islands (British)|VIVirgin Islands (U.S.)|WFWallis and Futuna|EHWestern Sahara|YEYemen|ZMZambia|ZWZimbabwe".split("|").map(x=>[x.slice(0,2),x.slice(2)]);
const FLAT=new Map(FLAGS.map(([c,n],i)=>[c,{n,i}])),FROWS=Math.ceil(FLAGS.length/16);
const flOk=c=>typeof c=="string"&&FLAT.has(c)?c:"",flName=c=>FLAT.get(c)?.n||"";
/* the little picture. Without a flag it is an empty string, so it can always be put next to a name */
function flag(c){
 const F=FLAT.get(flOk(c));if(!F)return"";const e=el("span","fl");e.setAttribute("role","img");e.setAttribute("aria-label",F.n);e.title=F.n;
 e.style.backgroundPosition=`${(F.i%16*50+1)/752*100}% ${(floor(F.i/16)*38+1)/(FROWS*38-36)*100}%`;return e;
}
/* each picture is 48 by 36, with one more pixel of the same colour around it, so a neighbour never shows at the edge */
const FLPIC=`url(flags.webp) 0 0/${800/48*100}% ${FROWS*38/36*100}%`;
css(`.fl{display:inline-block;flex:none!important;width:1.333em;height:1em;vertical-align:-.12em;border-radius:3px;background:${FLPIC};box-shadow:0 0 0 1px #0003;padding:0!important;margin:0!important}
#hud small .fl{margin:0 0 0 5px!important}#hud .r small .fl{margin:0 5px 0 0!important}#chud .fl{font-size:15px}#chud .cs>span{flex:none}#chud .vs .fl{font-size:12px;margin-left:4px!important}
.seat.seat span.fl{background:${FLPIC};border-radius:3px;max-width:none;position:absolute;z-index:1;top:27px;left:calc(50% - 27px);font-size:13px;box-shadow:0 0 0 1.5px #2a0f2e}@media(min-width:900px) and (min-height:500px){.seat.seat span.fl{top:36px;left:calc(50% - 31px);font-size:15px}}
.mename{display:flex;gap:8px;margin-top:10px}.mename .f{margin:0!important;flex:1;min-width:0}
.flB{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 13px;border-radius:12px;background:#fff;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink);font-size:16px}.flB .fl{font-size:22px}
.flist{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px}.flist button{display:flex;align-items:center;gap:10px;min-height:48px;padding:5px 10px;border-radius:12px;background:#fff;color:var(--ink);font-size:15.5px;line-height:1.1;text-align:left}.flist button[aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--teal)}.flist .fl{font-size:23px}`);

/* the same picture on the canvas, centred on x,y */
let flImg=null;
function flagDraw(g,c,x,y,w){
 const F=FLAT.get(flOk(c));if(!F)return;if(!flImg){flImg=new Image;flImg.src="flags.webp"}if(!flImg.naturalWidth)return;
 const h=w*.75;g.save();fill(g,"#2a0f2e",g=>rr(g,x-w/2-1.5,y-h/2-1.5,w+3,h+3,4));g.beginPath();rr(g,x-w/2,y-h/2,w,h,3);g.clip();g.drawImage(flImg,F.i%16*50+1,floor(F.i/16)*38+1,48,36,x-w/2,y-h/2,w,h);g.restore();
}
/* the button that shows my flag and opens the list */
function flagB(after){
 const b=el("button","flB");b.type="button";b.draw=()=>{b.replaceChildren(...(ME.fl?[flag(ME.fl)]:["Add flag"]));b.setAttribute("aria-label",ME.fl?`Your flag: ${flName(ME.fl)}. Change it`:"Add your flag")};
 b.draw();b.onclick=()=>{tone(520,.06,.1);flagPage(after)};return b;
}
/* flags to show first: from the languages this browser is set to, and India for its clock */
function flagHints(){
 const L=[];try{if(/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone))L.push("IN");for(const x of navigator.languages||[])L.push(flOk((x.split("-").pop()||"").toUpperCase()))}catch{}
 return[...new Set(L.filter(Boolean))].slice(0,3);
}
function flagPage(after){
 const S=sheet("Your flag"),q=el("input","f"),D=el("div","flist"),plain=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const set=c=>{ME.fl=c;saveMe();tone(660,.08,.1);tone(880,.1,.1,"triangle",.08);meButton();for(const b of document.querySelectorAll(".flB"))b.draw?.();flagsNow();if(net)beat(net);for(const x of F.list)if(frUp(x.k))frSend(x.k);after?after():S.close()};
 const b=(c,n)=>{const e=el("button","","",flag(c),el("span","",n));e.setAttribute("aria-pressed",(ME.fl||"")===c);e.onclick=()=>set(c);return e};
 const draw=()=>{const w=plain(q.value.trim()),H=flagHints(),L=w?FLAGS.filter(([c,n])=>plain(n).includes(w)):[...H.map(c=>[c,flName(c)]),...FLAGS.filter(([c])=>!H.includes(c))];
  D.replaceChildren(...(w?[]:[b("","No flag")]),...L.map(([c,n])=>b(c,n)));if(!L.length)D.append(el("p","note","No country with this name."))};
 Object.assign(q,{placeholder:"Search for a country",autocomplete:"off"});q.setAttribute("aria-label","Search for a country");q.oninput=draw;
 S.append(el("p","","Your flag shows next to your name when you play online. You can choose any flag, or no flag."),q,D);draw();
}

/* --- in a game --- */
const mateFlag=()=>flOk(net?.peer?.fl);
/* puts the flags in the score bar at the top. Runs when the bar is made, and when a flag changes */
function flagsNow(){
 if(!net||!duel||duel.mode!="net")return;const L=[flOk(ME.fl),mateFlag()];
 [0,1].forEach(i=>{const s=$("h"+i).querySelector("small");s.querySelector(".fl")?.remove();if(s.textContent)i?s.prepend(flag(L[i])):s.append(flag(L[i]))});
 const C=$("chud");C.querySelectorAll(".fl").forEach(x=>x.remove());
 for(const x of C.querySelectorAll(".cs,.chp")){const c=x.querySelector("canvas"),f=flag(L[x.classList.contains("r")?1:0]);if(f)c?c.after(f):x.append(f)}
 C.querySelectorAll(".vs").forEach((x,i)=>{const f=flag(L[i]);if(f)x.querySelector("b").before(f)});
}
