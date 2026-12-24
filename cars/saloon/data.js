const Saloon={};
{
/* ---------- Dead Man's Dice: who is at the table and what they say ---------- */
/* {c} is the claim, spoken as "Four fives.". Everything is one short line. *stars* stress a word */
const WORDS=["no","one","two","three","four","five","six","seven","eight","nine","ten"];
const FACE=["","one","two","three","four","five","six"],FACES=["","ones","twos","threes","fours","fives","sixes"];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const claimText=(n,f)=>`${WORDS[n]||n} ${n===1?FACE[f]:FACES[f]}`;

/* the ladder. dice: how many the outlaw starts with (you always start with five). tell: the true one. fake: the act, from the third rung on.
   pace: seconds of thinking before they speak. style is read by the brain in rules.js */
const RUNGS=[
{key:"tess",n:"Two-Tooth Tess",s:"Tess",he:"she",him:"her",his:"her",stand:1,dice:3,pace:.55,tell:"grin",fake:null,sure:.95,act:0,
 tag:"Wanted for enthusiasm",rumour:"Can't stop grinning when she lies.",
 prize:["tooth","Her good tooth","She's One-Tooth Tess now. She'll need new cards."],
 style:{q:.2,call:1,dead:.5,wild:.12,lie:.42,jump:.38,fuzz:.1,deep:.35}},
{key:"doc",n:"Doc Molasses",s:"Doc",he:"he",him:"him",his:"his",stand:0,dice:4,pace:2.1,tell:"flutter",fake:null,sure:.9,act:0,
 tag:"Wanted since 1871. Still on his way",rumour:"Slowest man alive. Only his eyelids hurry, and only when he fibs.",
 prize:["horse","His horse","It's asleep. It was asleep when he bought it."],
 style:{q:.3,call:1,dead:.6,wild:.05,lie:.24,jump:.06,fuzz:.12,deep:.4}},
{key:"ma",n:"Ma Cactus",s:"Ma",he:"she",him:"her",his:"her",stand:3,dice:4,pace:1,tell:"brow",fake:"sweat",sure:.88,act:.42,
 tag:"Wanted by four banks and a pie contest",rumour:"Eyebrow or sweat: one is real, the other's for show.",
 prize:["pie","Her pie recipe","The secret ingredient is more cactus."],
 style:{q:.36,call:1.02,dead:.85,wild:.08,lie:.38,jump:.2,fuzz:.18,deep:1}},
{key:"undertaker",n:"Mr Graves",s:"Graves",he:"he",him:"him",his:"his",stand:4,dice:5,pace:1.3,tell:"blink",fake:"slide",sure:.85,act:.42,
 tag:"Not wanted. Just always there",rumour:"He never blinks, except when he does. If he looks away, he's only bored.",
 prize:["hat","His hat","He's shorter than you thought. Everyone is, he says."],
 style:{q:.34,call:1,dead:.8,wild:.03,lie:.52,jump:.12,fuzz:.24,deep:1}},
{key:"reflection",n:"The Stranger",s:"The Stranger",he:"he",him:"him",his:"his",stand:-1,dice:5,stake:2,pace:.9,tell:"pinch",fake:"borrow",sure:.8,act:.5,
 tag:"Wanted. Looks exactly like you",rumour:"He borrows other people's tells. Watch the pupils. They're his own.",
 prize:["mirror","Your own face","You'd only just noticed it was missing."],
 style:{q:.34,call:.95,dead:.75,wild:.04,lie:.48,jump:.25,fuzz:.36,deep:2}}
];

/* what each tell looks like in words, for screen readers and for the moment after the cups come up */
const TELLS={
 grin:["That grin","{He} grinned."],flutter:["Quick eyelids","{His} eyelids went like a moth."],brow:["One eyebrow","One eyebrow crept up."],sweat:["A drop of sweat","A drop of sweat ran down."],
 blink:["The blink","{He} blinked. Once."],slide:["Looking away","{His} eyes slid away."],pinch:["Tiny pupils","{His} pupils shrank to pinpricks."],none:["Nothing","Nothing moved. Not even the dust."]
};

const TALK={
tess:{
 greet:["Fresh boots. I like boots.","Sit. That chair's only bitten two people.","Loser buys the sarsaparilla. Ooh, I'm thirsty."],
 open:["{c} I haven't even looked.","{c} Easy as falling off a horse.","{c} Start as you mean to go on.","{c} There. I've made it weird.","{c} Ladies first. Then everyone else."],
 raise:["{c} Both my teeth agree.","{c} Cross my heart. The other side.","{c} Why would I lie? Don't answer.","{c} Ask anyone. Not him. Not her either.","{c} I've got a feeling, and it's a big one.","{c} My horse says hello. He says it too.","{c} Honest as the day is dusty."],
 big:["{c} Go on. Look shocked.","{c} Too much? I don't know that word.","{c} In for a penny, out the window."],
 liar:["Liar! Takes one to know one.","Liar! Ooh, that felt lovely.","Liar. I'd know that face in a sack."],
 dead:["Dead on! I can smell it.","Dead on! Bet you a tooth."],
 up:["Ha! I'd bow, but the chair's stuck.","That's going in my memoirs. Spelled wrong.","Don't cry. The table's already warped."],
 down:["Worth it.","I was *this* close to honest.","Well, spit.","That die never liked me anyway.","I'd do it again. I'm doing it next."],
 stare:["What? Is it my teeth?","Look all you like. It's free on Tuesdays."],
 slow:["I've known cactus make up its mind quicker.","Take your time. I'm only getting older."],
 beaten:["Take the tooth. It was mostly for show."],beats:["Walk it off, Boots. It's a long train."]},
doc:{
 greet:["Evenin'. I sat down... Thursday.","I'd stand up to greet you. But you'd miss supper.","Hurry is how... most things get broken."],
 open:["{c} No rush.","{c} I had that ready since breakfast.","{c} There. That's me done till noon.","{c} Mm. Yep. Mm."],
 raise:["{c} Give or take a week.","{c} I thought it over. Twice. Then I had a nap.","{c} Slow is smooth. Smooth is... also slow.","{c} I'd say it louder, but it's uphill.","{c} My pulse is up. That's both of them.","{c} Eventually."],
 big:["{c} That's me being reckless.","{c} Whoa there, me."],
 liar:["Now hold on... Liar.","I don't like to say it. So I'll say it slow. Liar.","Liar. I noticed a while back."],
 dead:["Dead on. I counted. It took a while.","Dead... wait for it... on."],
 up:["Patience. Costs nothing. Pays dice.","Well now. That'll keep me going till spring.","I'd celebrate. Maybe Sunday."],
 down:["Huh. That'll sting by Friday.","I felt that. I'll say ouch later.","Easy come. Slow go.","That's what I get for rushing."],
 stare:["I've been stared at by glaciers, friend.","Go ahead. I'll be here. I'm always here."],
 slow:["Now you're getting it.","No hurry. I like you more already."],
 beaten:["Take the horse. He's out back. He's not going anywhere."],beats:["Don't feel bad. You lost real quick."]},
ma:{
 greet:["Sit down, sugar. You look underfed and overconfident.","There's pie after. For whoever's left.","I don't bite, dear. I have people for that."],
 open:["{c} Just a little one, dear.","{c} To be polite.","{c} That's how my mother opened. Safes, mostly.","{c} Eat something, you look pale."],
 raise:["{c} Bless your heart.","{c} Would I lie to you, sweet pea?","{c} And sit up straight.","{c} I'm only a simple baker, dear.","{c} That's the truth, or I'm not wanted in four towns.","{c} You remind me of my third husband. Trusting.","{c} Have a biscuit while you worry."],
 big:["{c} Don't you raise that eyebrow at me.","{c} I'm feeling generous. Careful."],
 liar:["Liar, sweetheart. And I'd know.","Oh honey. No. Liar.","Liar. Go wash that mouth out."],
 dead:["Dead on, dear. A baker counts.","Dead on. To the crumb."],
 up:["There, there. Have some pie.","Don't slouch, dear. Lose with your chin up.","That's what we call a teaching moment."],
 down:["Well, aren't *you* something. I'll remember that.","Language, Ma. Language.","My, my. The lamb has teeth.","I'm not cross, dear. I'm taking notes."],
 stare:["Is there jam on my face, dear?","Careful, sugar. My eyes have been to prison."],
 slow:["Dinner's getting cold, dear.","My last pie took less time. And it had cactus in it."],
 beaten:["Take the recipe. And eat, for heaven's sake."],beats:["Off you go, sweet pea. Mind the step. The train's moving."]},
undertaker:{
 greet:["You're early. Most people are.","I took the liberty of measuring your chair.","Do sit. Everyone does, in the end."],
 open:["{c} We begin.","{c} In lovely, quiet rows.","{c} A modest opening. I prefer closings."],
 raise:["{c} I have no reason to lie. I have no reasons at all.","{c} Statistically, we all lose.","{c} I'm in no hurry. You come to me.","{c} The numbers are at peace with it.","{c} My condolences.","{c} I dug deep for that one."],
 big:["{c} Bury me with it.","{c} It's a big plot."],
 liar:["Liar. Rest in pieces.","Liar. It was only a matter of time.","That claim has passed away. Liar."],
 dead:["Dead on. My favourite two words.","Dead on. I'd know."],
 up:["Another satisfied customer.","I'm sorry for your loss. I say it a lot.","Shall I wrap it?"],
 down:["How... lively of you.","A small loss. I've seen larger.","Hm. That one got up again.","I felt something. Disregard that."],
 stare:["I can do this for years.","You'll blink first. They all do."],
 slow:["Time passes. I'm fond of that about it.","I'll wait. It's most of the job."],
 beaten:["Take the hat. I'll see you again. Not soon, I hope."],beats:["Lovely weather for it."]},
reflection:{
 greet:["Nice face. Where'd you get it?","I've been practising being you. It's not hard.","You look like I feel."],
 open:["{c} It's what you would have said.","{c} You first. I mean, me first. Same thing.","{c} You were about to think that."],
 raise:["{c} You'd have paused there. I paused there.","{c} I learned that one from you.","{c} You do that thing with your mouth, too.","{c} Trust me. I'm you.","{c} Look me in the eye. It's your eye.","{c} We both know. Well, one of us does."],
 big:["{c} You'd never. That's why I would.","{c} That's you on a good day."],
 liar:["Liar. I know how we do it.","Liar. You always say it that way.","Liar. I'd have done the same."],
 dead:["Dead on. I counted with your fingers.","Dead on. Great minds. Same mind."],
 up:["That's going to bother us tonight.","You're being too hard on me.","See? I'm the good-looking one."],
 down:["Ow. Did you feel that too?","Interesting. I didn't know we could do that.","I let me win.","So that's what losing looks like on us."],
 stare:["Finally. Someone worth looking at.","Go on. Blink. I'll wait and do it after."],
 slow:["You're thinking what I'm thinking. Hurry up.","I'm getting bored. So are you."],
 beaten:["Take it. It never fitted. You wear it better."],beats:["I'll take it from here. Nobody will notice."]}
};

/* the wild cards. ask: what the ticket says when one turns up. net: safe to use between two phones */
const WILD={
 noon:{t:"High noon",x:"The clock strikes twelve. This hand is worth two dice.",net:true},
 dry:{t:"The ones are barred",x:"They got thrown out for fighting. Ones count for nothing this hand.",net:true},
 robbers:{t:"This is a robbery",x:"Polite one, though. They take a die from each of you and wipe their boots.",net:true},
 eyes:{t:"The lamp's gone out",x:"Nothing to see this hand but eyes. So look at them.",net:true},
 piano:{t:"The piano player peeked",x:"He can see everyone's dice, and he can't play when somebody's lying badly.",net:false},
 tumble:{t:"A tumbleweed. Indoors",x:"",net:false},
 peek:{t:"Hey",x:"",net:false},
 tunnel:{t:"Tunnel",x:"Everything on the table jumped. New dice, same claim.",net:false}
};

/* what the ticket says once the cups are up. By who called and whether they were right */
const HEADS={
 liarRight:["Caught {him}","Liar, all right","{His} story fell off"],
 liarWrong:["That was the truth","Honest as a plank","No lie. Annoying"],
 gotMe:["{He} caught you","You got read","That was your lie"],
 gotHim:["You were honest","{He} doubted the truth","It was all there"],
 deadRight:["Dead on","Dead on. To the pip"],deadWrong:["Not dead on","Close. Not dead on"],
 hisDead:["{He} called it dead on"],hisDeadWrong:["{He} missed it"]
};
Object.assign(Saloon,{WORDS,FACE,FACES,claimText,cap,RUNGS,TELLS,TALK,WILD,HEADS});
}
