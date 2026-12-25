/* ---------- instruction cards ---------- */
/* one short card before every game: what it is and what you do. Anyone can turn a card off for next time */
const PTS_="They believe your lie: 3 points for you. They doubt your true story: 2 points. You guess their story correctly: 2 points.";
const DICE_=["Each player has five dice hidden under a cup. You can see only your own dice.","Take turns to say how many dice on the whole table show one number, like \"four 5s\". Each time, go higher. A 1 (the star) counts as any number.","Is the other player lying? Tap Liar. All dice are shown, and the one who was wrong loses a die."];
const HOW_={
 party:{n:"Party",t:"For 3 to 8 friends. Each person plays on their own phone.",s:["One person gets a true story. They can tell that story, or make up a false one.","One friend asks them a question about it.","Everyone else votes in secret: is it real, or a lie? A correct vote gets 2 points.","The storyteller gets 2 points for each wrong vote, and 3 extra points if everyone is wrong."]},
 solo:{n:"Solo ride",t:"You will meet five strangers. Some of them are lying.",s:["Each stranger tells you about something strange.","You can ask one question. When the train enters a tunnel, look at their reflection in the window. It can give you a clue.","Then decide: is it real, or a lie? Be careful, some very strange things are real."]},
 ai:{n:"Against the computer",t:"You play against the computer. Both of you take turns to tell a story.",s:["On your turn, you get a true story. Tell that story, or make up a false one.","The computer player asks you a question. Give an answer that sounds true.","On their turn, you ask a question. Watch the window in the tunnel, then decide if the story is real.",PTS_]},
 phone:{n:"One phone, two players",t:"Two players share one phone and pass it to each other.",s:["The storyteller reads a true story in secret. Then they tell it, or make up a false one.","The other player asks one question out loud.","Then the other player decides: real, or a lie? They tap the answer.",PTS_]},
 net:{n:"Play a friend",t:"You and your friend play on your own phones.",s:["On your turn, you get a true story. Tell that story, or make up a false one.","Your friend asks one question, and you type the answer.","Your friend can see how long you took and how many times you changed your answer. Then they decide if it is real.",PTS_]},
 liars:{t:"There are six passengers. Exactly three of them are lying.",s:["Tap the three people you think are lying.","The game tells you how many of your three are liars, but not who they are.","You get four tries. There is one new puzzle every day, and it is the same for everyone."]},
 supper:{t:"Someone at the dinner table is guilty. Find out who.",s:["Someone put poison in the Baron's bowl. Ask the guests where they were and whom they saw.","Everyone tells the truth, except the guilty person. That person lies about where they were during one part of the dinner.","Find two answers that cannot both be true, and tap both. Then choose the guilty person."]},
 sleeper:{t:"A scary game. Check if the person in front of you has changed.",s:["Look carefully at the person sitting in front of you, and remember everything.","The train goes through a tunnel. After that, look again.","Is it the same person, or not? Usually it is the same. You have three candles, and each wrong answer puts out one.","Keep at least one candle burning until six in the morning."]},
 saloon:{t:"A game of lying, with hidden dice.",s:[...DICE_,"Once in each round, you can stare at the other player. If their face twitches, they may be lying."]},
 saloon_net:{t:"Play with a real person. Hide your dice and try to fool them.",s:[...DICE_,"The last player who still has dice wins."]},
 cabaret:{t:"Copy the faces in time with the music.",s:["The other singer shows you some faces, one by one: Laugh, Cry, Love, Rage.","White light: tap the same faces, in time with the music.","Red light: tap the opposite faces. Laugh becomes Cry, and Love becomes Rage. Cry and Rage change the same way.","Keep the crowd happy. If they get too unhappy, you are pulled off the stage."]},
 cabaret_net:{t:"Take turns to sing, and try to make the other player go wrong.",s:["On your turn, tap some faces in a row: Laugh, Cry, Love, Rage.","Then choose a light for the other player. White means they copy your faces. Red means they tap the opposite faces.","Next, they do the same for you. Tap your answer in time with the music."]},
 dates:{t:"You go on five short dates. Each person may be hiding who they really are.",s:["Choose a reply: sweet, curious or cheeky. Sweet makes them like you more. Curious gives you more clues.","If you see something strange, tap the person quickly to note it down.","When the bell rings, use your notes to say who they really are."]},
 any:{t:"You will play one of these two games.",s:["Dead Man's Dice: your dice are hidden. Say you have more than you really do, or catch the other player lying.","Face the Music: copy the faces in time with the music. When the light is red, tap the opposite faces."]}
};
const quiet_=()=>{const o=store("nst-how");return o&&typeof o=="object"&&!Array.isArray(o)?o:{}};
const steps=id=>el("ol","steps","",...HOW_[id].s.map(x=>el("li","",x)));
/* the switch that turns a card off */
function hush(id){const l=el("label","sw"),c=el("input");c.type="checkbox";c.onchange=()=>{const o=quiet_();c.checked?o[id]=1:delete o[id];store("nst-how",o)};l.append(c,"Don't show this next time");return l}
/* shows the card for a game, then go() starts it. back() is where the Back button leads */
function brief(id,go,back){
 const H_=HOW_[id];if(TUT_END[id]&&tutDue())return tut(id,go);if(!H_||quiet_()[id])return go();
 const c=carOf(id.replace("_net","")),any=id=="any";
 view(["p","",c?(c.versus&&id.endsWith("_net")?"Online. ":"")+c.genre:any?"Play a stranger":"",{id:"who"}],["h2","",c?c.name:any?"Any game":H_.n],["p","lead",H_.t]);
 if(!c&&!any)$("who").replaceWith(orig());
 $("body").append(steps(id),hush(id));$("live").textContent=`How to play. ${H_.t} ${H_.s.join(" ")}`;
 buttons([["Back","",back||home],["Let's play","go",go]]);$("acts").style.gridTemplateColumns="minmax(0,1fr) minmax(0,2fr)";
}
