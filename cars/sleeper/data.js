const Sleeper={};
{(()=>{
/* ------------------------------------------------------------------------------------------------
   WHAT CAN BE WRONG. Game maker owns this list. One object per twist:
   id     name used everywhere (S.twist.id)
   tier   1 plain (you gasp at once), 2 sly (you have to compare), 3 horrible (it moves, or it is quiet)
   where  face clothes motion room reflection: DRAWN BY THE ARTIST. voice fact: done in play.js, draw nothing
   spot   where the difference sits: head eyes mouth hat body window table clock rack wall you. For the ring in the side by side
   ch     which of the six it works on: 0 Quill 1 Oriel 2 Brack 3 Nana 4 Vince 5 Ludo. Missing = everyone
   say    what was different, in the past tense, shown under the side by side picture

   NOTES FOR THE ARTIST
   - The room always holds, in every hour, from the first second: a wall clock with a moving second hand, one cup on the table on
     their left or right (your choice, always the same), one bag on the rack, a small framed landscape on the wall, a coat hook with
     nothing on it, a moon in the window, the stranger's reflection in the dark glass and a smaller one of YOU (CH[S.you]).
     Several twists change one of those, so they must be easy to notice on a 360 px phone.
   - Every twist stays visible the whole time S.twist is set, with S.twist.k going 0 to 1 while they come out of the tunnel.
     Movement twists repeat at least every 2 seconds. The stranger keeps muttering during the decision (S.actor.talk goes 0/1),
     so "smile_fixed" always has something to show.
   - S.reveal=true: draw the picture as two halves, BEFORE on the left without the twist, AFTER on the right with it, same
     character and pose in both, and a ring round `spot`. If the ring would hide it, leave the ring out.
   - Put the ids you have drawn in Sleeper.drawn=[...]. The game never uses a twist from a drawn category that isn't in there
     (if Sleeper.drawn doesn't exist it uses all of them). So a hard one can simply be left out.
   EXTRA FIELDS IN S (all optional for you)
   - at: clock time this phase began. clock: minutes since 23:00, a float 0..420, for the wall clock.
   - light 0..1: the reading lamp (0 in tunnels). dawn 0..1: sunrise coming in, phase "dawn".
   - me: an actor for your own reflection (CH[you]). scare: {at,kind:"near|lights"} a fright in Creepy, never set in Gentle.
   - lost: true in phase "end" when all candles are out: S.actor is then a copy of YOU (CH[S.you]), smiling, in the seat opposite.
   - wild: null or
     "two" (S.second is a second actor of the same character: draw them side by side, S.actor on the left, S.second on the right,
       equally big, both fully visible; no twist),
     "empty" (S.actor is null: nobody came back, a dent in the seat, their cup still steaming),
     "conductor" (S.actor is an actor of Sleeper.cast.conductor, standing in the compartment door. Please draw one: cap, brass
       buttons, ticket punch, very tired. The tier 1 face twists without a `ch` list must work on them),
     "you" (the regular leans back and stares: they think YOU are the copy. Your reflection may look odd),
     "kind" and "notunnel" (nothing special to draw).
   - Moods I use on the actors (play.js has plain versions; define better ones in art.js as MOODS["..."] and yours win):
     sleeper_doubted (an innocent person you didn't believe: the smile fails slowly, they look down, then away. It should hurt),
     sleeper_found (a copy that has been found out: goes perfectly still, then one slow smile),
     sleeper_fooled (a copy that got away with it: far too pleased), sleeper_relief, sleeper_cold (won't look at you any more),
     sleeper_suspect (they doubt you), sleeper_study (sits, breathes, glances at you), sleeper_shy (It), sleeper_yawn (dawn).
   - Set Sleeper.headAt=[x,y] in scene() each frame: where the stranger's head is, so I can hang small words next to their mouth.
     Default is [-64,-196].
   - It: in phase "dawn" and "end" S.actor becomes Sleeper.cast.it, the lonely thing that has been playing everybody all night:
     a small shy dark shape with big worried eyes, wearing bits of everyone (Quill's glasses, Ludo's hat far too big, Nana's pearls,
     Oriel's one earring). Sweet, not ugly. S.wear 0..6 = how many bits it still has on (it takes them off one at a time).
   - S.walk: index into CH or -1: who is strolling past in the corridor window, yawning, during "dawn" (all six slept the whole night).
   ------------------------------------------------------------------------------------------------ */
const TWISTS=[
/* tier 1: plain */
{id:"three_eyes",tier:1,where:"face",spot:"eyes",say:"They had three eyes. Most people stop at two."},
{id:"one_eye",tier:1,where:"face",spot:"eyes",ch:[1,2,4],say:"They had one big eye, right in the middle."},
{id:"no_mouth",tier:1,where:"face",spot:"mouth",ch:[1,3],say:"They had no mouth."},
{id:"no_nose",tier:1,where:"face",spot:"head",ch:[0,2,4,5],say:"Their nose was gone."},
{id:"no_pupils",tier:1,where:"face",spot:"eyes",say:"Their eyes were plain white, with nothing in them."},
{id:"head_upside",tier:1,where:"face",spot:"head",say:"Their head was on upside down."},
{id:"long_neck",tier:1,where:"face",spot:"head",say:"Their neck was twice as long."},
{id:"tiny_head",tier:1,where:"face",spot:"head",say:"Their head was two sizes too small."},
{id:"hat_upside",tier:1,where:"clothes",spot:"hat",ch:[2,5],say:"Their hat was on upside down."},
{id:"hat_new",tier:1,where:"clothes",spot:"hat",ch:[0,1,3,4],say:"They were wearing a hat. They got on without one."},
{id:"whiskers",tier:1,where:"face",spot:"mouth",ch:[1,3],say:"They had grown a moustache. In one tunnel."},
{id:"shaved",tier:1,where:"face",spot:"mouth",ch:[0,2,4,5],say:"The moustache or beard was gone. Nobody shaves that fast."},
{id:"wrong_coat",tier:1,where:"clothes",spot:"body",say:"They were wearing somebody else's coat."},
{id:"no_reflection",tier:1,where:"reflection",spot:"window",say:"They had no reflection in the window."},
/* tier 2: sly */
{id:"lens_missing",tier:2,where:"clothes",spot:"eyes",ch:[0,3],say:"Half of their glasses was missing."},
{id:"glasses_new",tier:2,where:"clothes",spot:"eyes",ch:[1,2,4],say:"They didn't wear glasses before."},
{id:"monocle_side",tier:2,where:"clothes",spot:"eyes",ch:[5],say:"The monocle was on the other eye."},
{id:"one_brow",tier:2,where:"face",spot:"eyes",ch:[0,1,4],say:"One eyebrow was missing."},
{id:"brows_swapped",tier:2,where:"face",spot:"eyes",ch:[1,2,4],say:"Their eyebrows were underneath their eyes."},
{id:"buttons_side",tier:2,where:"clothes",spot:"body",ch:[2],say:"Their buttons were on the other side."},
{id:"one_earring",tier:2,where:"clothes",spot:"head",ch:[1],say:"They only had one earring left."},
{id:"no_tie",tier:2,where:"clothes",spot:"body",ch:[0,4,5],say:"Their tie was gone."},
{id:"no_pearls",tier:2,where:"clothes",spot:"body",ch:[1,3],say:"Whatever was round their neck wasn't there any more."},
{id:"slit_pupils",tier:2,where:"face",spot:"eyes",say:"Their pupils were long and thin, like a cat's."},
{id:"price_tag",tier:2,where:"clothes",spot:"body",say:"There was still a price tag on them."},
{id:"smile_fixed",tier:2,where:"motion",spot:"mouth",say:"They talked and talked, and the smile never moved."},
{id:"moved",tier:2,where:"room",spot:"body",say:"They were sitting on the other side of the seat."},
{id:"cup_side",tier:2,where:"room",spot:"table",say:"The cup was on the other side of the table."},
{id:"two_cups",tier:2,where:"room",spot:"table",say:"There were two cups. Who is the other one for?"},
{id:"clock_none",tier:2,where:"room",spot:"clock",say:"The clock had no hands."},
{id:"two_moons",tier:2,where:"room",spot:"window",say:"There were two moons."},
{id:"picture_them",tier:2,where:"room",spot:"wall",say:"The picture on the wall was of them."},
{id:"hook_coat",tier:2,where:"room",spot:"wall",say:"There was a coat on the hook, with shoes under it."},
{id:"refl_back",tier:2,where:"reflection",spot:"window",say:"The window showed the back of their head."},
{id:"refl_smile",tier:2,where:"reflection",spot:"window",say:"Their reflection was grinning. They weren't."},
{id:"you_gone",tier:2,where:"reflection",spot:"you",say:"Your own reflection was gone."},
{id:"voice_only",tier:2,where:"voice",spot:"mouth",say:"They were talking and their mouth never moved."},
{id:"silent",tier:2,where:"voice",spot:"mouth",say:"Their mouth moved and nothing came out."},
{id:"stuck",tier:2,where:"voice",spot:"mouth",say:"They said the same thing again and again, exactly the same way."},
{id:"wrong_name",tier:2,where:"fact",spot:"head",say:"They got their own name wrong."},
{id:"never_met",tier:2,where:"fact",spot:"head",say:"They didn't remember you. You'd only just been talking."},
/* tier 3: horrible */
{id:"blink_one",tier:3,where:"motion",spot:"eyes",say:"They blinked one eye at a time."},
{id:"blink_side",tier:3,where:"motion",spot:"eyes",say:"They blinked sideways."},
{id:"breath_fast",tier:3,where:"motion",spot:"body",say:"They were breathing much too fast for somebody sitting down."},
{id:"head_tilt",tier:3,where:"motion",spot:"head",say:"Their head kept slowly tipping over, further than heads go."},
{id:"seam",tier:3,where:"face",spot:"head",say:"There was a seam down the middle of their face."},
{id:"teeth",tier:3,where:"face",spot:"mouth",say:"They had far too many teeth. Small ones."},
{id:"closer",tier:3,where:"room",spot:"body",say:"They were sitting closer to you."},
{id:"shadow_late",tier:3,where:"motion",spot:"wall",say:"Their shadow was late. It moved after they did."},
{id:"shadow_other",tier:3,where:"room",spot:"wall",ch:[0,2,3,4],say:"The shadow on the wall had ears. Long ones."},
{id:"clock_back",tier:3,where:"room",spot:"clock",say:"The clock was running backwards."},
{id:"bag_breathes",tier:3,where:"room",spot:"rack",say:"The bag on the rack was breathing."},
{id:"refl_looks",tier:3,where:"reflection",spot:"window",say:"Their reflection was looking at you. They weren't."},
{id:"you_smile",tier:3,where:"reflection",spot:"you",say:"Your own reflection was smiling. Were you?"},
{id:"mouth_late",tier:3,where:"voice",spot:"mouth",say:"The words came first and the mouth came after."},
{id:"echo",tier:3,where:"voice",spot:"mouth",say:"They repeated your last answer back to you."},
{id:"we",tier:3,where:"fact",spot:"head",say:"They kept saying \"we\". There was only one of them."},
{id:"fact_swap",tier:3,where:"fact",spot:"head",say:"They changed a detail of their own story."},
{id:"stolen",tier:3,where:"fact",spot:"head",say:"They told you somebody else's story as their own."}
];

/* What a copy says when you find it out, and the note it writes in its little book. Its notebook comes back at the end of the night.
   A quip that starts with > is told, not spoken. */
const FOUND={
three_eyes:["Three felt generous.","Two eyes"],
one_eye:["I ran out of eyes.","Two eyes, side by side"],
no_mouth:[">It tries to explain. It can't.","Bring a mouth"],
no_nose:["It's the middle bit, isn't it? I always forget the middle bit.","Nose goes in the middle"],
no_pupils:["You put something *in* them? Nobody told me.","Eyes have dots in"],
head_upside:["Does it matter which way up? | It does. I can see that it does.","Chin at the bottom"],
long_neck:["I wanted to see out of the window.","Less neck"],
tiny_head:["I measured it from far away.","Heads are bigger up close"],
hat_upside:["There's a *right* way up?","Hats go over, not under"],
hat_new:["I thought hats made people trust you.","Hats don't help"],
whiskers:["I had one left over.","Not everybody gets a moustache"],
shaved:["I ran out of moustache.","Buy more moustache"],
wrong_coat:["They all look the same from inside.","One coat each"],
no_reflection:["I can only do one at a time.","Do the window as well"],
lens_missing:["I thought one each was fair.","Glasses come in twos"],
glasses_new:["Don't clever people wear them?","Clever people don't all wear glasses"],
monocle_side:["Your left or my left?","My left is not your left"],
one_brow:["I lost it in the tunnel. Can you see it anywhere?","Count the eyebrows"],
brows_swapped:["They slid.","Eyebrows on top"],
buttons_side:["Nobody looks at buttons. | You look at buttons.","Somebody looks at buttons"],
one_earring:["I only had the one.","Earrings come in twos"],
no_tie:["It was tight. I don't know how you people breathe.","Keep the tie on. Suffer"],
no_pearls:["I gave them back. I thought that was nice of me.","Don't give things back"],
slit_pupils:["I learned eyes from a cat.","Stop asking the cat"],
price_tag:["I was going to take it back afterwards.","Take the label off"],
smile_fixed:["You want it to *move*?","Faces move"],
moved:["I like this side. You can see the door.","Sit still"],
cup_side:["I was thirsty. Sorry.","Put the cup back"],
two_cups:["The other one was for you.","Ask before making tea"],
clock_none:["I thought you might enjoy not knowing.","Clocks need hands"],
two_moons:["The first one looked lonely.","One moon"],
picture_them:["I wanted it to look like I live here.","Leave the pictures alone"],
hook_coat:["Oh, don't worry about that one. That one's shy.","Come alone"],
refl_back:["Ah. *That's* where I left it.","Windows show the front"],
refl_smile:["One of us was enjoying it.","Smile together"],
you_gone:["I borrowed it. You weren't using it.","Give reflections back"],
voice_only:["I thought you only needed the sound.","Move the mouth"],
silent:["I'd used up all the words on the way here.","Bring words"],
stuck:["It's a good line. | It's a good line.","Say it once"],
wrong_name:["Well, *somebody* here must be called that.","Learn the name"],
never_met:["Shall we start again? | Hello.","You've already met"],
blink_one:["Both? At the same *time*?","Blink both"],
blink_side:["Up and down? Really? | Doesn't that get dry?","Blink up and down"],
breath_fast:["I forgot to for a while. I was catching up.","Breathe slowly"],
head_tilt:["I was listening to something.","Necks have a limit"],
seam:["It's usually at the back.","Face the seam away"],
teeth:["Is there a number? | There's a number, isn't there.","Fewer teeth"],
closer:["You looked cold.","Not so close"],
shadow_late:["It's old. Give it a moment.","Bring a faster shadow"],
shadow_other:["That one isn't mine.","Find out whose shadow that is"],
clock_back:["I was having a nice time. I wanted it again.","Let time go"],
bag_breathes:["Oh, that's not me. | Don't open it.","Feed the bag"],
refl_looks:["I told it not to stare.","Look with one face at a time"],
you_smile:["That was nothing to do with me.","Ask who that was"],
mouth_late:["There's a knack to it.","Mouth first, or both"],
echo:["I'm a good listener.","Say something new"],
we:["Just me. | It's just me. It's always just me.","Say I"],
fact_swap:["It was a better story my way.","Remember the numbers"],
stolen:["They left it lying about.","Get my own stories"]
};
/* the ones that show in the ticket and not in the picture: before, after */
const VS={voice_only:["Words, and a mouth moving","Words, and a mouth that never moved"],silent:["Words","A moving mouth, and nothing"],stuck:["Said it once","Said it three times, exactly the same"],mouth_late:["Mouth and words together","Words first, mouth afterwards"],echo:["Their own words","Your words"],never_met:["You'd been talking for ages","\"I've only just got on.\""],we:["I","We"]};

/* THE SIX REGULARS
   Every story: say (what they tell you, | is a pause, *stars* are the two facts) and f, two facts:
   q question, t true, x what a copy says, z a third wrong one, ans the answer with {} for the fact, back how they bring it up again. */
const WHO=[
{/* Quill */
 nm:"Quill",mm:["quite","hm","indeed","yes, yes","ah"],
 st:[
 {say:"I travel with *fourteen umbrellas*. My late aunt left them to me. | The big one is called *Margaret*.",f:[
  {q:"How many umbrellas was it?",t:"fourteen umbrellas",x:"nineteen umbrellas",z:"four umbrellas",ans:"{}. One for each year she wouldn't speak to me.",back:"{}, and I've left every one of them on the platform."},
  {q:"What's the big umbrella called?",t:"Margaret",x:"Beatrice",z:"Dorothy",ans:"{}. A very serious umbrella.",back:"I do hope {} is dry. She's my best umbrella."}]},
 {say:"I'm on my way to give a lecture about *moss*. It lasts *six hours*. | Last time somebody stayed until the end. The door was stuck.",f:[
  {q:"What's the lecture about?",t:"moss",x:"mud",z:"soup",ans:"{}. People think they understand it. They don't.",back:"I was just thinking about {}. One can't hurry {}."},
  {q:"How long is the lecture?",t:"six hours",x:"nine hours",z:"two hours",ans:"{}. I've cut it down.",back:"It's only {}, my lecture. People cry when it ends."}]},
 {say:"I shared an office with a *goose* once. For *eleven years*. | He never wrote a word, and he was promoted twice.",f:[
  {q:"Who did you share the office with?",t:"goose",x:"swan",z:"goat",ans:"A {}. He had the desk by the window.",back:"I once shared an office with a {}. He didn't like tunnels either."},
  {q:"How long did you share an office?",t:"eleven years",x:"seven years",z:"thirty years",ans:"{}. He never once said good morning.",back:"{} in that office. One does miss the honking."}]},
 {say:"My wife collects spoons. There are *two hundred and six* in the house, and I'm not allowed to touch them. | I stir my tea with a *pencil*.",f:[
  {q:"How many spoons are there?",t:"two hundred and six",x:"three hundred and twelve",z:"ninety",ans:"{}. I counted them. From the doorway.",back:"{} spoons at home, and I've never held one."},
  {q:"What do you stir your tea with?",t:"pencil",x:"comb",z:"key",ans:"A {}. It adds something.",back:"I would stir this tea, but I seem to have dropped my {}."}]}],
 open:["Goodness, that was a long one.","Well. There's the light again.","I do wish they'd warn one.","Dark, wasn't it?","I held my breath. Silly habit."],
 glad:["Quite so. Who else would want to be?","Naturally. I've had a lot of practice.","Correct. Full marks."],
 hurt:["Oh. | I see. | My students used to do that too. Look straight through me.","I've had this face for seventy years. | I was only just getting used to it.","No, no. It's quite all right. | I'll stop talking. People usually prefer it."],
 cold:["It's me, for what that's worth.","I shall keep it short this time."],
 name:"As I tell the mirror every morning: \"{}, stand up straight.\"",
 we:"We do enjoy a tunnel. We find it restful.",
 met:"Good evening. I've only just got on. Is it far?",
 kind:["I've been talking all night, {n}, and I never asked about *you*. | How are you? Really?","He never asks. You know that. He only talks about himself."],
 walk:"Good morning! I slept like a stone. I haven't left my cabin since supper.",
 sus:"Hm. You sat differently before. | Prove it's you."},
{/* Oriel */
 nm:"Oriel",mm:["darling","mm","ah","la","well"],
 st:[
 {say:"In Vienna, darling, I sang so high that *three chandeliers* came down. | The pianist still plays in a *helmet*.",f:[
  {q:"How many chandeliers came down?",t:"three chandeliers",x:"five chandeliers",z:"two chandeliers",ans:"{}, darling. I only paid for one.",back:"I'd sing for you, darling, but it's been {} already."},
  {q:"What does the pianist wear?",t:"helmet",x:"bucket",z:"blindfold",ans:"A {}, darling. It rather suits him.",back:"My poor pianist. He even sleeps in that {} now."}]},
 {say:"I've been married *four times*, darling. Twice to the same *dentist*. | Lovely hands. No conversation.",f:[
  {q:"How many times were you married?",t:"four times",x:"six times",z:"two times",ans:"{}, darling. I always kept the cake.",back:"{} down the aisle, darling, and I still can't choose a hat."},
  {q:"Who did you marry twice?",t:"dentist",x:"plumber",z:"postman",ans:"A {}, darling. One forgets.",back:"I was thinking about the {} I married. Twice, darling."}]},
 {say:"I have a parrot, darling. He's called *Gerald*. | He knows one word, and it's *\"taxi\"*. He has ruined a great many evenings.",f:[
  {q:"What's the parrot called?",t:"Gerald",x:"Harold",z:"Bernard",ans:"{}, darling. After nobody you'd know.",back:"{} would have hated that tunnel. He's a parrot, darling. He likes a view."},
  {q:"What does the parrot say?",t:"taxi",x:"butter",z:"goodbye",ans:"\"{}\", darling. Very loudly. At the opera.",back:"My parrot would be shouting \"{}\" by now, darling."}]},
 {say:"I never travel without my *yellow suitcase*, darling. | It's full of *letters* I never answered. It gets heavier at night.",f:[
  {q:"Which suitcase is yours?",t:"yellow suitcase",x:"green suitcase",z:"striped suitcase",ans:"The {}, darling. So I can find it in a fire.",back:"Do keep an eye on my {}, darling. It's shy."},
  {q:"What's in the suitcase?",t:"letters",x:"shoes",z:"spoons",ans:"{}, darling. Some of them still smell of him.",back:"All those {} in my suitcase, darling. I can almost hear them."}]}],
 open:["Darling, my hair. Don't look yet.","Well, that was theatrical.","I adore a blackout, darling.","There you are, darling. Still here.","Too long. I'd have cut that scene."],
 glad:["Darling. There is only one.","Of course it's me. Who else could afford it?","You have an eye, darling. Two, in fact."],
 hurt:["They used to know me in every city on this line. | Never mind, darling. It's dark.","You're not the first to say it. | I said it to the mirror this morning.","I put the earrings on for the journey. | Nobody was going to see. I just thought I would."],
 cold:["It's still me, darling. Such as I am.","I won't sing. Don't worry."],
 name:"They still shout it in Vienna, darling. \"{}! {}!\"",
 we:"We were quite comfortable in there, darling. We always are.",
 met:"Good evening, darling. I've just got on. Have you been sitting there long?",
 kind:["Enough about me, {n}. I kept the good cushion for you. | Tell me one thing you're *proud* of.","She'd never give you the cushion. You know she wouldn't."],
 walk:"Darling! I slept beautifully. I didn't set one foot outside my cabin.",
 sus:"You've changed, darling. Something about the eyes. | Tell me something only *you* would know."},
{/* Brack */
 nm:"Brack",mm:["hm","aye","mm","hrm","right"],
 st:[
 {say:"Kept a lighthouse. *Ninety-one steps*. | Lamp broke. So I stood up there all winter with a *trumpet*.",f:[
  {q:"How many steps to the lighthouse?",t:"ninety-one steps",x:"seventy steps",z:"two hundred steps",ans:"{}. My knees remember.",back:"{} up that lighthouse. Every night. This is better. This has a seat."},
  {q:"What did you use instead of the lamp?",t:"trumpet",x:"drum",z:"mirror",ans:"A {}. Ships hated it. They turned, though.",back:"Tunnels want a man with a {}. So folk know you're coming."}]},
 {say:"Ship's cat was called *Admiral*. He outranked me. | Once he made me sleep *in the lifeboat*.",f:[
  {q:"What was the ship's cat called?",t:"Admiral",x:"Major",z:"Biscuit",ans:"{}. Good officer.",back:"{} never liked the dark. He was a cat. They know things."},
  {q:"Where did the cat make you sleep?",t:"in the lifeboat",x:"in the kitchen",z:"on the roof",ans:"{}. It was a fair decision.",back:"I slept {}, for that cat. I'd do it again."}]},
 {say:"Lost my *left boot* at sea. | Met a man wearing it, *nine years* on. Decent fellow.",f:[
  {q:"What did you lose at sea?",t:"left boot",x:"good hat",z:"compass",ans:"My {}. He takes good care of it.",back:"Still think about my {}. Out there. Seeing things."},
  {q:"How long until you found it?",t:"nine years",x:"two years",z:"forty years",ans:"{}. He'd polished it.",back:"{} I looked for it. Never thought to look on somebody."}]},
 {say:"Can't swim. Never could. Only *my barber* knows. | And I've sunk *five ships*. None on purpose.",f:[
  {q:"Who knows you can't swim?",t:"my barber",x:"my sister",z:"the cook",ans:"{}. And you. That's plenty.",back:"Don't tell anyone I can't swim. Only {} knows."},
  {q:"How many ships have you sunk?",t:"five ships",x:"eight ships",z:"one ship",ans:"{}. The last one was small.",back:"{} gone down under me. Trains don't sink. I like that."}]}],
 open:["Long one.","That's that, then.","Dark. Seen darker.","Hm. Light.","Still here."],
 glad:["Aye. Me.","That's right.","Good eyes. You'd do well at sea."],
 hurt:["... | Right. | My boy said that. When I came home from sea.","Went eleven months once without talking to anyone. | This is worse.","I'll look out of the window, then. | Don't mind me."],
 cold:["Me again. If that's all right.","Won't say much."],
 name:"{}'s the name. In case I didn't say.",
 we:"Long one. We didn't mind it. We've been in worse.",
 met:"Evening. Just got on. Don't know anybody here.",
 kind:["You look cold, {n}. Take my coat. | No. Keep it. I'd *like* you to have it.","He'd have sat there and let you shiver. He'd have felt bad about it. But he'd have let you."],
 walk:"Morning. Slept eight hours. Never moved.",
 sus:"Hm. | You're not how I left you. What did I tell you?"},
{/* Nana */
 nm:"Pell",mm:["love","ooh","mm","there","bless"],
 st:[
 {say:"I'm knitting a jumper for my *horse*, love. | I'm on *the third sleeve*. He's got to have four.",f:[
  {q:"Who's the jumper for?",t:"horse",x:"cow",z:"postman",ans:"My {}, love. He feels the cold.",back:"My {} will look ever so smart in this jumper, love."},
  {q:"Which sleeve are you on?",t:"the third sleeve",x:"the last sleeve",z:"the first sleeve",ans:"{}, love. It's the legs that take the time.",back:"I dropped a stitch in the dark, love. And I was doing so well on {}."}]},
 {say:"My sister Vera and me didn't speak for *thirty years*, love. It was over *a teapot*. | I still set a place for her on Sundays.",f:[
  {q:"How long didn't you speak?",t:"thirty years",x:"twelve years",z:"three years",ans:"{}, love. She started it.",back:"{} without a word from Vera, love. The quiet gets ever so loud."},
  {q:"What did you fall out over?",t:"a teapot",x:"a hat",z:"a garden gate",ans:"{}, love. It wasn't even a nice one.",back:"All that over {}, love. Stubborn, her and me."}]},
 {say:"I bake a *plum cake* every winter, love. | The secret's a spoon of *vinegar*. Don't tell the girls.",f:[
  {q:"What kind of cake is it?",t:"plum cake",x:"lemon cake",z:"carrot cake",ans:"{}, love. It's in my bag if you're peckish.",back:"I've saved you a slice of {}, love. It's in the bag."},
  {q:"What's the secret in the cake?",t:"vinegar",x:"mustard",z:"cold tea",ans:"{}, love. Just the one spoon. You promised.",back:"I can still taste the {} in that cake, love. Just the one spoon."}]},
 {say:"I drove a *milk van* when I was young, love. For some boys who robbed banks. | Only *two banks*. Lovely manners, all of them.",f:[
  {q:"What did you drive?",t:"milk van",x:"fire engine",z:"tram",ans:"A {}, love. Nobody ever stops a {}.",back:"I do miss that {}, love. Ever so quick for its size."},
  {q:"How many banks did they rob?",t:"two banks",x:"five banks",z:"nine banks",ans:"{}, love. They always said thank you.",back:"{}, love, and I never once stalled the engine."}]}],
 open:["Ooh, that was a dark one, love.","There. All over with.","Are you all right, love?","I shut my eyes for that.","Did you hear that? No, nor did I."],
 glad:["Of course it's me, love. Who else would sit here?","Bless you. Yes. Same old me.","Good. I was starting to wonder myself, love."],
 hurt:["Oh. | That's all right, love. | My husband said that, near the end. I just used to tell him my name again.","I only sat here because you looked lonely, love.","I'd started making you a little scarf. | I'll just pop it back in the bag."],
 cold:["It's only me, love. I'll be quiet.","I won't stay long, love."],
 name:"Everybody just calls me {}, love.",
 we:"We're all right, love. We're just having a sit down.",
 met:"Hello, love. Is this seat taken? I've only just got on.",
 kind:["You've done enough, {n}. *I'll* watch the door. | You close your eyes, and I'll wake you when it's light.","She's asleep, love. She's been asleep for hours. I'm the one who stayed up with you."],
 walk:"Morning, love! I went out like a light. Never left my bunk all night.",
 sus:"You've gone ever so pale, love. | You are you, aren't you? What did I tell you?"},
{/* Vince */
 nm:"Slate",mm:["friend","yeah","sure","mm","listen"],
 st:[
 {say:"Friend, I once sold the same *boat* twice. To the same man. | He still sends me *cheese* every winter.",f:[
  {q:"What did you sell twice?",t:"boat",x:"piano",z:"barn",ans:"A {}, friend. Lovely {}. One careful owner.",back:"Did I tell you about the {} I sold? Twice? To one man?"},
  {q:"What does he send you?",t:"cheese",x:"socks",z:"jam",ans:"{}, friend. Every winter. That's class.",back:"He still sends me {}, that fellow. What a customer."}]},
 {say:"I've got *seven watches* on this arm, friend. They all say *ten past four*. | That's not a fault. That's a collection.",f:[
  {q:"How many watches was it?",t:"seven watches",x:"nine watches",z:"three watches",ans:"{}, friend. Buy six and I'll stop talking.",back:"{} on this arm, friend, and it still feels late."},
  {q:"What time do they say?",t:"ten past four",x:"half past two",z:"quarter to nine",ans:"{}, friend. Twice a day I'm a genius.",back:"My watches say {}, friend. They always say {}."}]},
 {say:"My mother thinks I'm a *vet*, friend. | I ring her every *Sunday* and make up a dog.",f:[
  {q:"What does your mother think you are?",t:"vet",x:"pilot",z:"judge",ans:"A {}, friend. She tells everyone. *Everyone*.",back:"If my mother rings, friend, I'm a {}. Got it?"},
  {q:"Which day do you ring her?",t:"Sunday",x:"Tuesday",z:"Friday",ans:"{}, friend. I've never missed one.",back:"I ring my mother every {}, friend. Most honest thing I do. Nearly."}]},
 {say:"I own half a *camel*, friend. The back half. | His name's *Nearly There*. He's never won a thing.",f:[
  {q:"What do you own half of?",t:"camel",x:"racehorse",z:"zebra",ans:"A {}, friend. My half does all the work.",back:"You ever feed half a {}, friend? It costs the same."},
  {q:"What's the animal called?",t:"Nearly There",x:"Never Mind",z:"Almost Home",ans:"{}. It's more of a warning, friend.",back:"I had money on {} today, friend. He's still running."}]}],
 open:["There he is, the light. Beautiful.","Friend! You still here?","Smooth. I've had worse tunnels.","Did you touch my case? Joking. Did you?","That's a premium tunnel, that."],
 glad:["The one and only, friend. No refunds.","You've got an eye. Want a job?","That's me, friend. Accept no imitations."],
 hurt:["Ha. Good one, friend. | ... | You mean it. | Okay. I wasn't even selling anything.","That's the one time I was telling the truth, friend. | Typical.","My mother says that. \"That's not my boy.\" | She means it nicely. I think."],
 cold:["It's me. I'd show you some papers, but they're all fake.","No pitch tonight, friend. I'm just sitting."],
 name:"Ask anybody, friend. Ask for {}. That's me.",
 we:"We like you, friend. We were just saying so.",
 met:"Friend! Never seen you before in my life. Been on here long?",
 kind:["{n}. Here's your money back. | I know you never bought anything. I just feel *bad*, friend.","He's never given anyone their money back. You know that. I just thought he might like to have been somebody who did."],
 walk:"Friend! Eight hours, flat on my back. Didn't open my door once.",
 sus:"Hold on, friend. I know a copy when I see one. I sell them. | What did I tell you?"},
{/* Ludo */
 nm:"Ludo",mm:["aha","hm","voila","ha","so"],
 st:[
 {say:"I sawed a man in half in *Lisbon*! He's fine. | He runs *two cafes* now.",f:[
  {q:"Where did you saw a man in half?",t:"Lisbon",x:"Naples",z:"Oslo",ans:"{}! Good crowd. Very quiet, near the end.",back:"They still talk about me in {}! Mostly to lawyers."},
  {q:"What does he run now?",t:"two cafes",x:"two hotels",z:"two shoe shops",ans:"{}! He's never been so busy.",back:"{}, he runs, and he still makes me pay!"}]},
 {say:"My rabbit *Clive* has his own show now! And I'm in it. | He pulls me out of *a laundry basket*.",f:[
  {q:"What's the rabbit called?",t:"Clive",x:"Trevor",z:"Nigel",ans:"{}! After his father. Also a rabbit.",back:"{} does that trick much better. He's a rabbit. He has the ears."},
  {q:"What does the rabbit pull you out of?",t:"a laundry basket",x:"a wine barrel",z:"a piano",ans:"{}! By the ears!",back:"You try climbing out of {} with dignity!"}]},
 {say:"There are *fifty-one cards* in my pack. I know which one's gone. | It's *the four of clubs*. It knows what it did.",f:[
  {q:"How many cards in the pack?",t:"fifty-one cards",x:"forty-nine cards",z:"fifty-three cards",ans:"{}! Count them! No. Don't count them.",back:"{}, all present! Well. Not *all*."},
  {q:"Which card is missing?",t:"the four of clubs",x:"the nine of hearts",z:"the queen of spades",ans:"{}! I don't like to say its name.",back:"I thought I saw {} go past the window!"}]},
 {say:"I can make *an elephant* vanish! It's getting them back. | There are *three* still out there somewhere.",f:[
  {q:"What can you make vanish?",t:"an elephant",x:"a grand piano",z:"a tram",ans:"{}! With one scarf! It's a big scarf.",back:"If you see {} out there, say nothing. It's mine."},
  {q:"How many are still missing?",t:"three",x:"six",z:"two",ans:"{}! They'll come home when they're hungry.",back:"{} of them, still out there in the dark! I do worry."}]}],
 open:["And I'm back! Hold your applause.","Ha! Did you see how I did that? Nor did I.","Darkness! My favourite assistant.","Nothing up my sleeve. I checked.","A little long, that trick. I'll shorten it."],
 glad:["Ta-da! Still here! That's the whole trick.","The original! Never bettered!","Correct! Take a card. Not that one."],
 hurt:["No! It's me! There's no trick! | ... | People always think there's a trick.","I vanish every night, and I come back, and they clap. | You're the first one who didn't.","I took my gloves off for this journey. | I never take my gloves off."],
 cold:["Still me. No tricks. I promise.","I'll just sit. I can do that too."],
 name:"The Great {}, at your service!",
 we:"We never explain our secrets! Do we? No, we don't.",
 met:"A new audience! I've only just got on. And who might you be?",
 kind:["No tricks this time, {n}. | I just thought you might like some *company*.","He'd have done the thing with the scarf. You looked tired. I thought: no scarf."],
 walk:"Good morning! For my greatest trick, I slept! All night! In my cabin!",
 sus:"Aha! A substitution! I know one when I see one. | Quick. What did I tell you?"}
];
/* what a copy says when you keep it */
const FOOLED=["Thank you. | I practised.","You're very easy to sit with.","Good. | Good. That's one.","I knew you'd let me stay.","Shall we carry on, then?","You looked right at it. I thought: this is it. | And then you *smiled*.","That's the nicest thing anybody's ever thought about me."];
/* the seven hours */
const HOURS=[
{h:"23:00",name:"eleven at night",say:"Eleven. The first one sits down."},
{h:"00:00",name:"midnight",say:"Midnight. They turn the heating off."},
{h:"01:00",name:"one in the morning",say:"One. Footsteps go past the door. They don't come back."},
{h:"02:00",name:"two in the morning",say:"Two. The next carriage goes dark."},
{h:"03:00",name:"three in the morning",say:"Three. The clock sounds closer."},
{h:"04:00",name:"four in the morning",say:"Four. You can't remember who sat here first."},
{h:"05:00",name:"five in the morning",say:"Five. One more hour."}
];
/* said by nobody, now and then, in a tunnel */
const DARK=["","","Your ears pop.","The rails stop. The train doesn't.","Something sits down. Or sits up.","You count to four. Somebody else gets to five.","You can hear a clock. The clock is behind you.","It smells of cold tea."];
Object.assign(Sleeper,{TWISTS,FOUND,VS,WHO,FOOLED,HOURS,DARK});
})()}
