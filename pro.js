/* ---------- Pro mode: everyone types their own stories, and can borrow one when they are stuck ---------- */
/* It works for a friend by link, two people on one phone, and a party. There is no computer version, because the computer has no stories of its own.
   A typed story travels like any other story, with OWN as its kind and the whole text as its name */
const OWN="a story",OWNMAX=140;
let pro=false;
const isPro=()=>pty?.S?!!pty.S.pro:duel?!!duel.pro:pro;
const own1=it=>it[1]===OWN;
const clip=x=>x.length>60?x.slice(0,58).trim()+"…":x;
/* a story from the normal game, told as a sentence. Both true ones and lies can be borrowed this way, so the style gives nothing away */
const told_=x=>`Have you heard of ${/^The /.test(x[0])?"":the(x)}${x[0]}? It is ${x[1]}. ${x[3]}`;
const lends=L=>L.filter(x=>told_(x).length<=OWNMAX);
/* the true story behind a borrowed text, if nobody changed it */
const realOf=x=>REAL.find(r=>told_(r)===x);
/* how a result line names a story */
const subj=it=>own1(it)?"The story":The(it)+it[0];
/* the three ready-made questions */
const asks=(it,ask)=>(own1(it)?["When was this?","Where was this?","How do you know?"]:["Where's it from?","What's odd about it?","Who told you?"]).map(q=>[q,"",()=>ask(q=="Who told you?"?"Who told you about it?":q)]);

/* its own menu */
function proPage(){
 home();pro=true;$("line").classList.remove("on");swap(9);
 view(["p","","Type your own story: something that really happened, or a lie. Can your friends tell? If you are stuck, the game can give you one.",{style:"font-size:18px"}]);$("body").prepend(orig("big"));
 const go=(id,f)=>()=>{audio();brief(id,f,proPage)};
 buttons([[["Play a friend","Send one link"],"go half hot",ONLINE?go("proNet",()=>invite()):SITE],[["Party","3 to 8 friends"],"go half fun",ONLINE?go("proParty",partyPage):SITE],[["1v1","one phone"],"go full",go("proPhone",()=>pickPlayer(0))],["Back","full",()=>home()]],12);
}

/* your turn: true or a lie */
function proCard(go){
 view(["h2","","Your turn to tell a story"],["p","","Type a true story, or type a lie.",{style:"margin-top:6px;font-size:18px"}],["p","note",`Try to fool ${pty?"everyone":duel.P[1-duel.tell].n}.`]);
 buttons([[["Type a true story",pty?"2 points for each wrong vote":"2 points if they don't believe you"],"real",()=>proWrite(go,true)],[["Type a lie",pty?"2 points for each person you fool":"3 points if they believe you"],"fake",()=>proWrite(go,false)]]);
}
/* things people have a true story about, to help somebody who is stuck */
const HINTS_=["Something funny from school","The worst food you ever ate","A time you got lost","Something strange in your family","A time you got in trouble","The luckiest day of your life","Something odd you did as a child","A famous person you met"];
function proWrite(go,real){
 view(["h2","",real?"Type your true story":"Type your lie"]);
 const i=el("textarea","f own_"),note=el("p","note"),left=el("span","left_"),say=real?"It must be true. Keep it short, and leave something for them to ask.":"Make it sound like it could happen.";
 Object.assign(i,{id:"own",maxLength:OWNMAX,rows:3,placeholder:real?pick(HINTS_):"I once...",autocomplete:"off"});i.setAttribute("aria-label",real?"Your true story":"Your lie");note.textContent=say;
 /* the box grows, so the whole story can be read */
 const count_=()=>{left.textContent=OWNMAX-i.value.length+" letters left";i.style.height="";if(i.scrollHeight>i.clientHeight+2){i.style.height=i.scrollHeight+4+"px";fit()}};count_();$("body").append(i,left,note);
 let lent=null;const text=()=>i.value.replace(/[*\s]+/g," ").trim(),fine=()=>text().split(" ").length>2;
 const send=()=>{const same=lent&&text()==lent[0];go({lie:!real,mine:real&&!same,item:[text(),OWN,"","",real&&same?lent[2]:""],note:same?lent[1]:""})};
 /* the party clock sends what is there when the time is up */
 i.send=()=>{if(fine())send()};
 const ok=()=>{if(fine())return send();note.textContent="Write a little more, at least three words.";i.focus()};
 i.oninput=()=>{count_();if(note.textContent!=say&&!lent)note.textContent=say};i.onkeydown=e=>{if(e.key=="Enter"){e.preventDefault();ok()}};
 const L=[["Back","",()=>proCard(go)],["Say it","go",ok]];
 /* half of the borrowed lies sound personal, and half sound like the borrowed true stories */
 const lend=()=>{const x=real?fresh(lends(REAL),"nst-r",1)[0]:random()<.5?fresh(lends(FAKE),"nst-f",1)[0]:null;lent=x?[told_(x),x[2],x[4]||""]:fresh(LENT,"nst-pl",1)[0];
  i.value=lent[0];count_();note.textContent=(real?"This is true. ":"")+"If they ask: "+lent[1]+(real?"":" You can change it.")};
 L.splice(1,0,[real?"Give me a true story":"Give me a lie","",lend]);
 buttons(L);i.focus();
}

/* ready-made lies for Pro mode. They sound like something a friend would say, so a borrowed one doesn't stand out. [the lie, a detail for the answer] */
const LENT=[
["I once ate 41 golgappas in one go, and the shop gave me a free T-shirt.","It was near my school, and the T-shirt was too big."],
["A monkey stole my report card, so my parents never saw my marks.","It took the card from the balcony in class 7."],
["I was in a TV advertisement for biscuits when I was four years old.","It was shown for one month only, in the afternoons."],
["My uncle went to the wrong wedding and stayed there for three hours.","He noticed only when he saw the name on the stage."],
["I slept on a train and woke up 400 km after my station.","A tea seller woke me up."],
["Our school closed for two days because a cow would not leave the office.","The cow ate the attendance register."],
["I won a cooler in a lucky draw, but it had no motor inside.","The draw was at a shop opening."],
["My grandmother has the same phone number as a pizza shop, except for one digit.","She takes the orders and tells people to eat at home."],
["I once got a haircut in the dark because the power went off in the middle.","One side was shorter for a month."],
["A stranger paid for my dinner because I look like his son.","He showed me a photo, and it was true."],
["I was locked inside a cinema for one hour after the film ended.","I was asleep in the last row."],
["My neighbour's parrot can copy our doorbell, so we open the door for nobody.","It does it mostly at lunch time."],
["I failed my driving test because a goat sat in front of the car.","The goat did not move for ten minutes."],
["I once called my teacher Mummy in front of the whole class.","It was in class 9, during maths."],
["My cousin sold his bicycle to buy a cricket bat, and it broke on the first ball.","The bowler was his little sister."],
["I found a gold ring inside a samosa and gave it back to the cook.","He gave me free samosas for a week."],
["I have the same birthday as my mother and my grandfather.","We cut one cake with three names."],
["I went to school on a Sunday and waited outside for an hour.","The guard thought I was very serious."],
["I came second in a swimming race that had only two people.","I still have the silver medal."],
["My first job was to wear a chicken costume outside a shop.","I left after two days because of the heat."],
["A politician once shook my hand and called me by the wrong name.","He called me Suresh in front of everyone."],
["I got stuck in a lift with a man who was carrying 30 balloons.","Four of them burst before the door opened."],
["I once wore two different shoes to a job interview, and I got the job.","One was black and one was brown."],
["My brother bit a dog when he was five years old.","The dog was fine. My brother got an injection."],
["I broke my arm while playing carrom.","I fell off the stool after a good shot."],
["Our family missed a flight because my father wanted one more dosa.","The next flight was nine hours later."],
["I once won 500 rupees by standing on one leg for 20 minutes.","It was at a college festival."],
["My dog ran away, and came back two days later with another dog.","We kept both of them."],
["I was named after a ceiling fan company for my first two weeks.","My grandfather said no, and they changed it."],
["I sent a love letter to the wrong house, and an old man replied.","He corrected my spelling."],
["I have never eaten a mango in my life.","I don't like the smell."],
["My photo was in the newspaper because I was sleeping at a cricket match.","I found out from my boss."],
["A bird made a nest in my helmet, so I took the bus for a month.","There were three eggs in it."],
["I once walked into the wrong classroom and gave the whole exam there.","I got 62 marks in a subject I never studied."],
["My aunt can say the whole railway timetable of one station from memory.","She lived next to the station for 20 years."],
["I dropped my phone in a well, and it was still ringing.","We heard it for almost ten minutes."],
["I was the goat in a school play three years in a row.","In the fourth year I was a tree."],
["The first time I made tea, I used salt for six people.","The guests drank it and said nothing."],
["I met my best friend because we both took the same wrong bus.","It went to the airport."],
["My father once sold our sofa while my mother was sitting on it.","The buyer had already paid."]
];
