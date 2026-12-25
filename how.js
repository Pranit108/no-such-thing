/* ---------- instruction cards ---------- */
/* one short card before every game: what it is and what you do. Anyone can turn a card off for next time */
const PTS_="A lie they believe is worth 3 points. A truth they doubt is worth 2. So is every right guess.";
const DICE_=["Five dice each, hidden under a cup. You only see your own.","Take turns to claim how many of one face are on the whole table. Every claim has to go higher. Ones count as any face.","Think it's a lie? Call it. Cups up, and whoever was wrong loses a die."];
const HOW_={
 party:{n:"Party",t:"3 to 8 friends, each on their own phone.",s:["One person gets a true story. They tell it, or make one up.","Someone asks them a question about it.","The rest vote in secret: real, or no such thing? A right guess is 2 points.","The teller gets 2 points for each wrong guess, and 3 more if everyone is wrong."]},
 solo:{n:"Solo ride",t:"Five strangers. Some of them are lying.",s:["Each one tells you about something odd.","Ask one question. When the tunnel comes, look at their reflection in the window.","Say if it's real, or no such thing. Careful: some very odd things are real."]},
 ai:{n:"Against the computer",t:"You against the computer, one story each at a time.",s:["On your turn you get a true story. Tell it, or make one up.","Your rival asks a question. Answer as if you mean it.","On their turn you ask, watch the window in the tunnel, and decide.",PTS_]},
 phone:{n:"One phone, two players",t:"Two players, one phone. Pass it back and forth.",s:["The storyteller reads a true story in secret, then tells it or makes one up.","The other player asks one question out loud.","Real, or no such thing? They tap the answer.",PTS_]},
 net:{n:"Play a friend",t:"You and a friend, each on your own phone.",s:["On your turn you get a true story. Tell it, or make one up.","Your friend asks one question, and you type an answer.","They see how long you took and how often you rewrote it. Then they decide.",PTS_]},
 liars:{t:"Six passengers. Exactly three are lying.",s:["Tap the three you don't believe.","You find out how many of your three are liars, but not which ones.","You get four tries. It's the same puzzle for everyone, once a day."]},
 supper:{t:"A murder mystery at the dinner table.",s:["Somebody poisoned the Baron's bowl. Ask the guests where they were and who they saw.","Everyone tells the truth, except the guilty one. They lie about where they were at one course.","Find two answers that can't both be true, and tap both. Then name the culprit."]},
 sleeper:{t:"A spooky game of spot the difference.",s:["Take a good look at the stranger opposite you.","The train goes through a tunnel. Look again.","Still them, or not them? Most of the time it is. A wrong answer puts out one of your three candles.","Stay awake until six."]},
 saloon:{t:"A bluffing game with hidden dice.",s:[...DICE_,"Once a hand you can stare at them. Watch for the twitch."]},
 saloon_net:{t:"Bluff a real person with hidden dice.",s:[...DICE_,"The last one with dice wins."]},
 cabaret:{t:"A copycat game, on the beat.",s:["They sing you a row of faces: Laugh, Cry, Love, Rage.","White light: tap the same faces back, on the beat.","Red light: lie. Laugh becomes Cry, and Love becomes Rage.","Keep the crowd happy, or a hook drags you off."]},
 cabaret_net:{t:"Take turns to sing, and try to trip each other up.",s:["Tap out a row of faces: Laugh, Cry, Love, Rage.","Pick a light for the other player. White means copy it. Red means sing the opposite.","Then it's their turn to sing one for you. Answer on the beat."]},
 dates:{t:"Five speed dates. Everyone is hiding what they really are.",s:["Pick a reply: sweet, curious or cheeky. Sweet fills the heart, curious digs up clues.","Something odd just happened? Tap them to write it down.","When the bell rings, say what they really are."]},
 any:{t:"You'll get one of these two.",s:["Dead Man's Dice. Hidden dice, and lots of lying. Claim more than you have, or call their bluff.","Face the Music. Tap back the faces they sing, on the beat. When the light is red, do the opposite."]}
};
const quiet_=()=>{const o=store("nst-how");return o&&typeof o=="object"&&!Array.isArray(o)?o:{}};
const steps=id=>el("ol","steps","",...HOW_[id].s.map(x=>el("li","",x)));
/* the switch that turns a card off */
function hush(id){const l=el("label","sw"),c=el("input");c.type="checkbox";c.onchange=()=>{const o=quiet_();c.checked?o[id]=1:delete o[id];store("nst-how",o)};l.append(c,"Skip this card next time");return l}
/* shows the card for a game, then go() starts it. back() is where the Back button leads */
function brief(id,go,back){
 const H_=HOW_[id];if(!H_||quiet_()[id])return go();
 const c=carOf(id.replace("_net","")),any=id=="any";
 view(["p","",c?(c.versus&&id.endsWith("_net")?"Online. ":"")+c.genre:any?"Play a stranger":"",{id:"who"}],["h2","",c?c.name:any?"Any game":H_.n],["p","lead",H_.t]);
 if(!c&&!any)$("who").replaceWith(orig());
 $("body").append(steps(id),hush(id));$("live").textContent=`How to play. ${H_.t} ${H_.s.join(" ")}`;
 buttons([["Back","",back||home],["Let's play","go",go]]);$("acts").style.gridTemplateColumns="minmax(0,1fr) minmax(0,2fr)";
}
