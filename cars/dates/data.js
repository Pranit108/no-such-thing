const Dates={};
/* BLIND DATE EXPRESS: words and clue tables.
   For the artist and the composer (this part is settled, the ids will not change):
   - Every clue belongs to TWO TO FOUR secrets, so a glitch or a clue sound must look and sound THE SAME whoever is wearing it.
     Never let it give away which owner it is. Only the reveal, and sfx.motif(secret), may do that.
   - ARTIST: S.glitch={id,at} plays one of the 13 "glitch" ids below for about 2.4 s (quick in, hold, quick out). It must be readable on a small
     phone: big, clear, one idea. It works on all six disguises. reveals[secret](g,k,S) for the ten, plus reveals.person (no secret at all).
   - COMPOSER: sfx.clue(id) plays one of the 8 "sound" ids below (about 1 s). sfx.motif(secret) is the reveal's own little tune. Also guests: sfx.guest("ex|waiter|violin").
   - Every sound clue also has a caption (its `word`), which play.js letters beside the character, so the game works on mute.
   - ARTIST, cast keys: the six disguises, plus `waiter` (obviously three raccoons in a waiter's coat, not the same as the raccoons secret) and `violin`
     (the violinist who will not leave). S.guest says who is standing at the table; S.guestActor is that actor. Optional: badge(g,key) draws a round
     field guide picture of a secret (or "person"), centred on 0,0, about 50 units in radius, without any outside background.
   - Extra fields in S: sound:{id,at,word}, temper:"playful|tender|proud", noticed:{id,at} when the player catches a clue, stared:{at} when they stare for nothing,
     bellAt, guessed (key they picked), truth (key, only from the reveal on), match:bool, ex:bool, notes:number.

   WHO SHARES WHAT (R raccoons, V vampire, G ghost, B robot, M mermaid, T traveller, A alien, O moon, S scarecrow, Z bees)
   line    night RVO | ages VGO | plural RAZ | hoard RMT | birds MSZ | fields ASZ | literal BTA | wrongyear GT | nofood GBS | alone GOS | pulls MO | marvel MTA | sun VBM
   glitch  fade GTZ | mirror VG | eyeshine RVB | headspin RBS | lump RMZ | float GOZ | glow AO | blink MA | leaf RSZ | freeze BTS | tilt MAO | silver TA | drip BM
   sound   hum BAZ | rustle RTS | flap VMS | waves MO | whisper RGA | tick BT | chime AO | creak VGS
   Rules, checked by test_rules.cjs: no clue has one owner; two secrets never share more than three clues; so any four clues settle it,
   three nearly always do, and the schedule in rules.js always shows a set that leaves only one of the four options standing.            */
(()=>{
const who={R:"raccoons",V:"vampire",G:"ghost",B:"robot",M:"mermaid",T:"traveller",A:"alien",O:"moon",S:"scarecrow",Z:"bees"};
// id: [kind, owners, what the notebook says, caption for sounds]
const CLUES={
 night:["line","RVO","Never up before dark"],
 ages:["line","VGO","Has been around for centuries"],
 plural:["line","RAZ","Keeps saying \"we\""],
 hoard:["line","RMT","Pockets the cutlery"],
 birds:["line","MSZ","Has a problem with birds"],
 fields:["line","ASZ","Knows a lot about fields"],
 literal:["line","BTA","Takes sayings literally"],
 wrongyear:["line","GT","Not sure what year it is"],
 nofood:["line","GBS","Doesn't actually eat"],
 alone:["line","GOS","Nobody ever talks to them"],
 pulls:["line","MO","On first-name terms with the sea"],
 marvel:["line","MTA","Amazed by ordinary things"],
 sun:["line","VBM","Can't take the sun"],
 fade:["glitch","GTZ","You could see the seat through them"],
 mirror:["glitch","VG","No reflection in the window"],
 eyeshine:["glitch","RVB","Eyes lit up like a cat's"],
 headspin:["glitch","RBS","Head turned all the way round"],
 lump:["glitch","RMZ","Something moved under the coat"],
 float:["glitch","GOZ","Hovered above the seat"],
 glow:["glitch","AO","Glowed a bit"],
 blink:["glitch","MA","Blinked sideways"],
 leaf:["glitch","RSZ","Leaves fell out of a sleeve"],
 freeze:["glitch","BTS","Froze mid-smile"],
 tilt:["glitch","MAO","The water leaned towards them"],
 silver:["glitch","TA","Something silver under the collar"],
 drip:["glitch","BM","Dripping from the cuffs"],
 hum:["sound","BAZ","A low hum","mmmmmmm"],
 rustle:["sound","RTS","A dry rustle","rustle rustle"],
 flap:["sound","VMS","Something flapped","flap. flap."],
 waves:["sound","MO","Waves, indoors","shhhhhh"],
 whisper:["sound","RGA","Tiny voices, arguing","psst psst"],
 tick:["sound","BT","Ticking","tick tick tick"],
 chime:["sound","AO","A shimmery chime","ting-ooo"],
 creak:["sound","VGS","An old creak","creeeak"]};
Dates.CLUES={};
for(const id in CLUES){const [kind,o,note,word]=CLUES[id];Dates.CLUES[id]={id,kind,note,word:word||"",who:[...o].map(c=>who[c])}}

// The ten, and what each one is called on the guess buttons
Dates.SECRETS={
 raccoons:{name:"Three raccoons in a coat"},
 vampire:{name:"A vampire on a tomato diet"},
 ghost:{name:"A ghost who hasn't noticed"},
 robot:{name:"A robot, version 2.1"},
 mermaid:{name:"A merperson with wet shoes"},
 traveller:{name:"A time traveller, badly briefed"},
 alien:{name:"A visitor from space"},
 moon:{name:"The Moon, on a night off"},
 scarecrow:{name:"A scarecrow with stage fright"},
 bees:{name:"A large number of bees"}};
for(const s in Dates.SECRETS){Dates.SECRETS[s].key=s;Dates.SECRETS[s].clues=Object.values(Dates.CLUES).filter(c=>c.who.includes(s)).map(c=>({id:c.id,kind:c.kind,note:c.note,word:c.word}))}

// The six disguises. Names never say he or she.
Dates.DISGUISES={
 poet:{key:"poet",name:"Ambrose Thorne",job:"a brooding poet"},
 banker:{key:"banker",name:"Pim Ledger",job:"an extremely organised banker"},
 surfer:{key:"surfer",name:"Sandy Marlow",job:"a sun-bleached surfer"},
 librarian:{key:"librarian",name:"Dot Hush",job:"a librarian with a laugh like a fire alarm"},
 aristocrat:{key:"aristocrat",name:"The Viscount of Mould",job:"a dusty aristocrat"},
 influencer:{key:"influencer",name:"Bibi Bloom",job:"someone who photographs their soup"}};

/* ---------- what they say ----------
   ASK[clue]=[sweet,curious,cheeky] is what you can answer. TALK[clue][disguise]=[the line that gives it away, the answer if you are curious].
   Every line must be true for every owner of the clue, so it never settles the matter alone. */
Dates.ASK={
 night:["Evenings suit you.","What do you do all day?","So lunch is out, then."],
 ages:["You don't look it.","How long ago, exactly?","Any tips from the Middle Ages?"],
 plural:["Well, I'm enjoying the company.","Sorry, who's \"we\"?","Do I get a vote too?"],
 hoard:["It does look better on you.","Is that my fork?","Do you want the candlestick as well?"],
 birds:["I'll watch the sky for you.","What did a bird ever do to you?","Don't turn round. Pigeon."],
 fields:["You make mud sound lovely.","How do you know so much about fields?","And they say romance is dead."],
 literal:["No, that's a fair point.","You know that's just a saying?","I'm pulling your leg."],
 wrongyear:["It's a good year to be sitting here.","What year do you think it is?","Great news, we have trousers now."],
 nofood:["More for me. Thank you.","You haven't touched your soup?","I'll fight you for the breadstick."],
 alone:["I'm glad you came tonight.","Nobody? Not even a hello?","Well, you're stuck with me now."],
 pulls:["The sea has good taste.","You two know each other?","Should I be jealous of the water?"],
 marvel:["I love how much you love that.","Is this your first one?","Wait till you see the salt."],
 sun:["Swap seats with me, it's shadier.","What does the sun do to you?","It's a sunset. It's nearly over."]};
Dates.TALK={
 night:{
  poet:["I was up at the crack of dusk. It's the only time I can write.","By day I lie very still and resent the curtains."],
  banker:["I work nine to five. Nine at night, to be clear.","The daytime is blocked out in my diary. It just says 'no'."],
  surfer:["People go on about the morning waves. Never seen one. I get up when it's dark.","Daytime? That's when I'm off. Like, fully off."],
  librarian:["I only do the night shift. The day librarian and I have never met. We leave each other notes about the stapler.","Daytime? I've heard good things!"],
  aristocrat:["One rises at dusk. Breakfast is at nine, by candle.","The day? One has people for that."],
  influencer:["I only do evening content. I have literally never posted before dark.","I'm just not out in the day. Nobody's complained. Well, the brunch people."]},
 ages:{
  poet:["I have been heartbroken since the harvest of 1304.","It was a Tuesday. There was a great deal of barley."],
  banker:["I opened my savings account in 1611. The interest is now a small country.","I stopped counting when they changed the calendar and charged me eleven days."],
  surfer:["I've been coming to this beach since before it had a town. Or a name. Or much of a beach.","Few hundred summers? They blur. The hats change."],
  librarian:["I love the old books. I remember when they were the NEW books! HA!","See the big one? I was there for the first complaint. A monk. He said it dragged."],
  aristocrat:["The first four hundred years of being a Viscount are mostly paperwork.","I've watched my own portrait get painted, hung, lost, found, and labelled 'Unknown, sad'."],
  influencer:["I had followers back when they had to physically follow you.","1400-ish? There were six of them. They had lanterns. So loyal."]},
 plural:{
  poet:["We are all alone in this world. All of us. Some of us slightly to the left.","I. I said I. The poem has several voices. One of them is hungry."],
  banker:["We've read your profile and we're keen. It was a close vote.","'We' is the firm. The firm is here. All of it. Please don't count."],
  surfer:["We love the sea. Well. Most of us. It got a bit heated.","Us? It's just, like, everyone, you know? Everyone. In here."],
  librarian:["We're having a LOVELY time! We are! Shh! Not you. Sorry. Not me either.","Nobody's 'we'! Who said 'we'? Was it you? No, not YOU."],
  aristocrat:["We are delighted to meet you. That is the royal 'we'.","Royal? No. One is simply... several. In manner."],
  influencer:["We're obsessed with this soup. We all want a go.","My team! We're super close. Like, physically."]},
 hoard:{
  poet:["Don't look at me like that. The spoon wanted to leave.","It was your fork. Now it's a symbol."],
  banker:["I'm listing these forks as assets. Fourteen so far.","I have a receipt for that fork. I wrote it just now."],
  surfer:["Ooh, shiny. Are you using that spoon? Like, emotionally?","What fork? Oh. That's just resting. In my sleeve."],
  librarian:["I'm not stealing the spoons! They're due back in three weeks! HA!","If I'm clinking, it's because I'm happy."],
  aristocrat:["The family silver is long gone. One rebuilds. Spoon by spoon.","This fork has been in my family since the soup."],
  influencer:["This fork is SO cute. I'm keeping it. It's for a thing.","The thing is a pile. I have a pile."]},
 birds:{
  poet:["The gull is a cruel bird. One looked at me once. I got eleven poems out of it.","It isn't what they did. It's what they're thinking."],
  banker:["I've listed birds as a risk. High chance. High beak.","There was an incident. It's filed under B. For beak."],
  surfer:["I love everybody. Everybody. Not birds.","They start it. They always start it."],
  librarian:["A bird got into the library once. I stood in the cupboard for two days! HA. It wasn't funny.","It had a look. Like it knew where I lived."],
  aristocrat:["The family crest was an eagle. I had it changed to a closed window.","We go back a long way, birds and I. They've won most of it."],
  influencer:["Someone said there might be doves? I can't be near doves.","It was a wedding. Forty doves. I'm not ready to talk about it."]},
 fields:{
  poet:["That field is barley. It has never loved anybody.","One long summer in a field will teach you everything. Mostly field."],
  banker:["On your left, six hectares of clover. A very strong quarter for clover.","I've done field work. That isn't a joke. I don't make them after five."],
  surfer:["Everyone's looking at the sea. Did nobody SEE that field?","I've spent time in some fields. You just know a good one. You can feel it in your ankles."],
  librarian:["Ask me about wheat! Go on! Nobody ever asks me about wheat!","It's tall, it's quiet and it comes in rows! It's a LIBRARY! HA!"],
  aristocrat:["I could talk about the lower meadow for an hour. I'm going to.","One has spent a good deal of time out there. One had one's reasons."],
  influencer:["OK, that field? Nine out of ten. The one before? Rows were a mess.","I just think people sleep on fields. Not literally. You'd flatten it."]},
 literal:{
  poet:["They told me to follow my heart. How? It's in the front.","Then I've walked into a great many walls for nothing."],
  banker:["Your profile says you're 'all ears'. I count two. Please correct the form.","A saying. I see. And the elephant in the room? I searched for nineteen minutes."],
  surfer:["Some guy told me to hang loose. From what, though?","Ohh. And 'go with the flow'? Because I went. I was gone a week."],
  librarian:["They say don't judge a book by its cover. But that's where they put the NAME!","So nobody is ever really 'in hot water'? I brought a TOWEL!"],
  aristocrat:["I was told to break the ice. I have. The waiter is upset about the bucket.","A figure of speech? Then I owe somebody a bucket."],
  influencer:["My friend told me to break the internet. I can't find where they keep it.","So I don't need the hammer? OK. That's actually a relief."]},
 wrongyear:{
  poet:["They tell me the war is over. Nobody would say which.","I'd rather not guess. I guessed at the station and a child laughed."],
  banker:["May I pay in shillings? If those are still a thing. Or already a thing.","My notes say one year and the newspaper says another. I'm siding with my notes."],
  surfer:["So what's the big song this year? And, real quick, what's this year?","Somewhere in the middle? I'm usually close. Give or take a king."],
  librarian:["I stamped a book today and everyone GASPED! Which year are we in? HA! No, really.","Don't tell me! Is there a king? Is he a tall one?"],
  aristocrat:["Who is on the throne at present? Roughly.","There was a coronation. Then there were several. One lost the thread."],
  influencer:["I love this lamp, it's so retro. Or is it the new one? I always mix those up.","What year is it for YOU? Let's start there."]},
 nofood:{
  poet:["I don't eat. I look at bread and remember things.","I moved it about. That's what one does with soup, isn't it?"],
  banker:["My food budget is zero. It has been zero every year.","I've moved the soup from the left side to the right side. It balances."],
  surfer:["You have mine. I just like sitting near food.","I gave it a stir, though. I think it had a nice time."],
  librarian:["Soup! For me! I wouldn't know where to PUT it! HA!","I've been lifting the spoon and lowering it again. Was it convincing?"],
  aristocrat:["I'm told the soup is excellent. I order it for the look of the thing.","One hasn't eaten since... no. One hasn't eaten."],
  influencer:["I've taken sixty pictures of this soup. Oh. You EAT it?","People ask how it was. I say 'warm'. Nobody ever checks."]},
 alone:{
  poet:["You answered. People don't, as a rule. I'd brought a cloak for the silence.","They look at me, they feel something, and they go home."],
  banker:["This is my first meeting with a second person in it.","I took notes at the last one. 'Nobody came. Meeting closed. Went well.'"],
  surfer:["This is nice. Usually I'm just sort of there, and people go past.","One guy waved once. Turned out he was stretching."],
  librarian:["You're TALKING to me! People don't! I always thought it was the library!","A boy said hello in the spring! I laughed so hard he moved house!"],
  aristocrat:["Forgive my staring. One doesn't get callers.","There was a man, some years ago. He'd come about the gate."],
  influencer:["Wait, you're answering? Usually I say things and it's just wind.","I say hi to every single person who goes past. Zero replies. I'm not upset."]},
 pulls:{
  poet:["The sea and I are not speaking at present. It knows what it did.","We were close. Twice a day, at one point."],
  banker:["I run the tides. Sorry. I admire the tides. As a hobby.","We have a standing appointment, twice daily. It has never been late."],
  surfer:["See that wave? That's Linda. Hi, Linda.","I know all of them. Linda, Big Carol, the twins. They sort of follow me about."],
  librarian:["The sea never stops talking to me! I say shhh. It says shhh BACK! HA!","We go way back! Then forward! Then back!"],
  aristocrat:["The sea and I have been introduced. It still comes to the window.","It's very attached to me. It has taken half the garden."],
  influencer:["The sea has liked literally everything I've ever done.","Oldest friend. Bit clingy. Goes away, comes back, goes away, comes back."]},
 marvel:{
  poet:["What is this? A fork? It's like a small, disappointed hand.","I had read about them. The books didn't say they'd be cold."],
  banker:["This bread was cut into equal pieces before it got here. Who arranged that? I want to thank them.","My first, yes. I've measured it. I've drawn it. I may keep one."],
  surfer:["Whoa. That door closed by ITSELF. Are we not going to talk about it?","First one, yeah. I said thanks to it. Was that wrong?"],
  librarian:["You press the switch and the lamp comes ON! HA! Do it again! Do it again!","My first lamp! Why isn't everybody SHOUTING?"],
  aristocrat:["A napkin. Folded into a swan. And nobody has told the newspapers.","My first. At home we had to make do with actual swans."],
  influencer:["Is nobody filming this BUTTER? It comes in tiny squares.","OK, yes, first butter. Don't make it weird. Can I hold it?"]},
 sun:{
  poet:["Would you lower the blind? The sunset is looking at me.","Nothing you'd put in a poem. Something you'd put in a bucket."],
  banker:["I booked the shady seat. I have a certificate saying I must.","It only says 'keep out of direct sunlight'. I've never asked it why."],
  surfer:["I only go out with the big umbrella. And the hat. And the backup umbrella.","It's not great. There's a smell."],
  librarian:["Pull the curtain! Sunlight ruins old books! And me! HA!","First I go quiet. So you can imagine how bad THAT is."],
  aristocrat:["The curtain, if you'd be so kind. My family and sunlight don't mix.","An uncle once went out without his parasol. We kept the parasol."],
  influencer:["Golden hour is my worst hour. Can we do this in the shade? I brought a lamp.","I just don't last. It's basically on my label. 'Store somewhere cool.'"]}};

/* ---------- small talk with nothing hidden in it ----------
   [they say, sweet you, sweet them, curious you, curious them, cheeky you, cheeky them if it lands]. If cheek does not land, BAD[disguise] is used.
   HELLO starts a date. A curious answer makes them nervous, so something slips. */
Dates.HELLO={
 poet:[
  ["I wrote a poem about meeting you. It's called 'Late'.","I'd love to hear it.","It has nine verses. You arrive in the eighth.","What rhymes with 'late'?","Nothing I'm willing to discuss.","I was hoping for 'Worth the Wait'.","That is... better. I hate that. Write it down for me."],
  ["Don't get up. I prefer to be found at a window.","It's a very good window for you.","Thank you. I tried four.","What were you looking for out there?","Nothing. A gate. Move on.","I'll come in again and gasp.","Would you? From the left, please."],
  ["You came. I'd already begun to miss you. I had a head start.","I'm here now.","Yes. It has rather spoiled the second verse.","How long have you been here?","Longer than I look. Next question.","You could still miss me at the interval.","I shall. I'll do it loudly."]],
 banker:[
  ["Good evening. You're forty seconds early. I've marked it as a gift.","You're worth being early for.","I don't have a column for that. I'm adding one.","What's on the clipboard?","The evening. In boxes. Don't read box nine.","Can I spend them now?","Yes. On what? No, surprise me. Actually, warn me, then surprise me."],
  ["I've made an agenda. Item one, hello. Hello.","Hello. You did that beautifully.","I rehearsed it on a lamp.","What's item two?","'Seem normal.' You weren't meant to see item two.","I move that we skip to pudding.","Seconded. Oh. Oh, that was fun."],
  ["I'll be honest. I've done a chart of how this could go.","I hope it goes up.","It's going up as we speak. Look. That's you.","What's that big drop there?","That's if you ask about the drop.","Is there a pie chart, and can we eat it?","I've been waiting years for someone to say that to me."]],
 surfer:[
  ["Hey. Sit anywhere. Well. There's one seat.","This one's perfect.","Yeah, I warmed it up. With my hands. That sounded nicer in my head.","Did you come straight from the beach?","I come from all over. Bit of here. Bit of not here.","What if I'd wanted yours?","Then we'd swap, and it'd be this again. Whoa."],
  ["You look like a Tuesday. That's my favourite one.","Nobody has ever said that to me.","I say it to everyone good.","What happens on Tuesdays?","Stuff. Private stuff. Nice weather, though.","You look like a long weekend.","That's the kindest thing anyone's said to this shirt."],
  ["I'm not nervous. My knee's just really into the music.","I'm a bit nervous too.","Yeah? Then we're two knees. That's a band.","Why would you be nervous?","No reason. Zero reasons. Ha. Look, a boat.","Tell your knee it's not in time.","Harsh. Fair. It's never had lessons."]],
 librarian:[
  ["Hello! I'm Dot! I'm a librarian! I'm using my INDOOR voice!","It's a wonderful voice.","People usually say 'loud'! Or 'please'!","What's your outdoor voice like?","There was a landslide. We don't bring it up.","What? Speak up.","HA! Oh, I like you! The candle's gone out! That was me!"],
  ["Sorry! I laughed at the menu and now it's over there!","I'd like to know what was so funny.","It said 'today's fish'! As opposed to WHAT?","Do you always laugh this much?","Only when I'm hiding someth... having FUN! Fun.","Two dates and a menu down already.","HA! Three! The violin player's behind the curtain!"],
  ["I've read everything about first dates! Chapter one says stop shouting!","I like you at this volume.","That's not in ANY of the chapters!","What does chapter two say?","Don't tell them your... it's torn out. Moving on!","I'll wait for the film.","HA! It's long! We both talk through it!"]],
 aristocrat:[
  ["Viscount of Mould. Do sit. The chair is older than you and in worse health.","It's an honour to meet you.","Is it? One rarely gets an honour on a Thursday.","Where is Mould, exactly?","Behind the hill. Then under it. It's shifting.","Shall I curtsey or just sneeze?","Both. It's what Mother did."],
  ["Forgive the dust. It comes with the title.","It suits you. It's distinguished.","It's mostly ceiling. But thank you.","When were you last out of the house?","The house came out from around me, in the end.","I'd have brought a small brush.","You'd be the first to bring a gift since the piano fell."],
  ["I had a carriage once. This one belongs to other people. How sociable.","I'm glad you're sharing it with me.","So am I. The last one had a goat in it.","What happened to yours?","It went on without me. Let us not dwell.","Would you like me to be your butler?","Good heavens. Start by announcing the soup."]],
 influencer:[
  ["Hiii. Sorry, could you do that again? Walk in, but surprised?","For you? Of course.","Oh my god, you're a natural. You looked at the lamp and everything.","Who's it for?","People. You know. Up... out there. Everywhere. Anyway!","Only if I get paid in soup.","Half the soup. My people will talk to your people. I have a spoon."],
  ["Don't move, the light on your ear is incredible.","You've got a good eye.","Thank you! I've got two. Both good. Normal amount.","What do you do with all the pictures?","I send them ho... I put them in a folder.","The other one's better. It's shy.","Show me. Oh, it IS shy. I love it."],
  ["Quick question, are you a 'candle' person or a 'window' person?","I'm a 'whoever's across the table' person.","OK, that's going on a mug.","What are you?","A person! A normal person person. Next question!","I'm a 'has the soup arrived' person.","It has a garnish. I might cry."]]};
Dates.CHAT={
 poet:[
  ["Describe yourself in one word. I'll go first. 'Moor'.","'Hopeful'. Since tonight.","That's two and a half words. I'll allow it.","Why 'moor'?","It's flat, it's damp, and people get lost in it.","'Hungry'.","At last. An honest poet."],
  ["This candle and I have a lot in common. We're both shorter than we were.","I think you're glowing.","Don't. I'll drip.","What would you do if it went out?","I'd be fine. I'd be oddly fine. Let's leave it lit.","You're also both hard to put in a bag.","You've tried? I feel strangely flattered."],
  ["I once loved a lighthouse. It kept looking at other people.","Then it missed out.","Every eight seconds, it missed out.","Did you really?","It was a long winter. I'd rather not go into the stairs.","Was it the hat?","It was the hat. It's always the hat."],
  ["My last book sold four copies. Three were me.","Who bought the fourth? I like them.","So did I. I wrote them a sequel.","What was it about?","A cloak. No. A friend's cloak. I've said too much.","I'm waiting for the version with pictures.","It's one picture. It's a gate. You'd cry."]],
 banker:[
  ["I've allowed four minutes for feelings. Whenever you're ready.","I'm having a really nice time.","I've had to round that up. I ran out of boxes.","And how do you feel?","Warm. Is that one? I'll have it looked at.","Can I carry mine over to next month?","You've read the terms. Nobody reads the terms."],
  ["What are your long-term plans? I've left you a line. It's a long line.","Someone kind. A garden. A good chair.","I have a chair. I'm not saying anything. I'm saying I have a chair.","What are yours?","To go on. Quietly. Without being opened up.","Finish this breadstick.","Excellent. Achievable. I'd invest."],
  ["I fold my receipts into little boats. Nobody at work knows.","That's lovely. Can I see one?","This is 'Printer Ink, Twelve Pounds'. She's my fastest.","Why does nobody know?","People ask one question, then another, and then they lift the lid.","Is it a leisure cruise or tax haven?","I laughed. Out loud. I'll have to declare it."],
  ["On a scale of one to ten, how is this going? Decimals are fine.","Nine point six.","What lost us the point four? No. Leave it. Mystery is healthy.","What do you think?","I think well of it. I'm keeping my jacket on, though.","Is there an audit?","Tuesday. Wear something you can be honest in."]],
 surfer:[
  ["You ever look at the sea and think, who's holding the other end?","I'd like to go and find out with you.","It's a long walk. We should bring a sandwich.","Do you know who is?","Me? No. Why? What have you heard?","It's tied to a chair.","Whoa. Don't. I won't sleep."],
  ["My board's called Kevin. He's in the luggage rack.","Tell Kevin I said hi.","He heard you. He's being cool about it.","Why Kevin?","It was his name when I got him. From a guy. Doesn't matter who.","Is Kevin seeing anyone?","He's got a thing with an ironing board. It's complicated."],
  ["What's your thing? Everybody's got a thing.","Right now, listening to you.","That's my thing too. We could take turns.","What's yours?","Mine? It's small. It's tucked in. Let's talk about soup.","Leaving parties early.","No way. I've never once been seen at the end of a party."],
  ["I had a plan for tonight, but I put it down somewhere.","This is better than a plan.","Yeah. Plans don't have bread.","What was in the plan?","'Don't let them see the...' No, that's all I've got.","I sat on it. Sorry.","It's a softer plan now. It's better."]],
 librarian:[
  ["What do you read? Don't say 'signs'! Everyone says signs!","Anything you'd recommend.","I've got a LIST! It's in my hat! I left the hat at home so I'd be NORMAL!","What are you reading?","'How to Pass As'... it's a cookbook!","Signs.","HA! There goes the window! It's all right, it was open!"],
  ["I shushed a wedding last week. It was just a reflex.","They were lucky to have you there.","They'd got to the VOWS! He whispered his! It was much nicer!","Were you invited?","I was sort of there already. In the building. In the wall. NEAR the wall!","Did you fine them for lateness?","TWENTY PENCE! HA! She paid it!"],
  ["If you were a book, what would you be? I'd be a pop-up!","One you'd want to read twice.","I'd renew you and RENEW you!","Why a pop-up?","Because you open it and SOMETHING... never mind! No reason!","One with a scandal on page nine.","I'm going straight to page NINE! HA!"],
  ["There's a whole shelf nobody goes to! I go and sit with it!","You've got a big heart.","It's mostly 'Drainage'! They're so GRATEFUL!","Don't you get lonely?","ME? HA! No! There's always plenty of... it's fine! It's just me in here!","Is it the shelf with all the dirt?","It's 'Soil, A to F'! HA! It IS!"]],
 aristocrat:[
  ["The east wing fell off in March. We say it's 'visiting'.","I'm sure it misses you.","It writes. Mostly bricks, but it writes.","Were you in it?","In a manner of speaking. One walked it off.","Is it seeing another house?","A cottage. We're not discussing it. We're thrilled."],
  ["In my day, one danced first and spoke after. It saved so much talking.","I'd dance with you.","Mind the left knee. It's original.","When was your day, exactly?","It was a long one. Let's say 'before lunch'.","Shall we just skip the speaking?","How wicked. How efficient. You'd have got on with Grandmother."],
  ["I have eleven spoons and one chair. What do you bring to a household?","Good company and a second chair.","Two chairs! We could face one another! Like people in paintings!","Only one chair?","I never needed to sit until recently. Never mind why.","A twelfth spoon.","Stop it. I'm a Viscount. I'm blushing through four layers."],
  ["My cousin married for love. We found out at the reading of the will.","And were they happy?","Horribly. They had a pond. They used to look at it.","And you never did?","One came close. They asked what I was hiding. I hid.","Any cousins left?","Only Bertram, and he's a hatstand now. By choice."]],
 influencer:[
  ["Can I be real for a second? Hang on. OK. Now I'm being real.","I like the real one.","Really? She's got terrible lighting.","What's different?","Nothing! See? Nothing's different! Please stop looking at the edges.","Can I get that from another angle?","You get it. You GET it. Nobody gets it."],
  ["My soup got more likes than my birthday.","I'd have come to your birthday.","There was cake and everything. It was mostly me, singing.","When's your birthday?","Which one? I mean, June. People have one. June.","It's a very good-looking soup.","I know. I can't even be mad at it."],
  ["This place is a nine. You're bringing it up to a nine.","And you make it a ten.","I don't give tens. I gave one once. To a duck.","What are you out of ten?","I pass! I mean, a pass mark. I'm fine! Six!","I was a six when I came in.","Six and a HALF. It's the ear."],
  ["I did a 'day in my life' video. People had a lot of questions.","I'd watch it.","It's eleven hours long. Nothing happens. Bring a friend.","What questions?","Oh, 'what's that', 'what's THAT', 'is that normal'. You know. Fans.","Did you cut out the boring bit?","I AM the boring bit. That's why I add soup."]]};
/* how each of them takes a compliment, a joke that lands and a joke that does not */
Dates.NICE={
 poet:["Careful. I bruise into verse.","I'll be using that. I'll say the wind said it.","Kindness. How awful. Go on.","You've ruined a perfectly good sulk.","My heart just did something. It may have been the train.","I felt a smile. I've put it back."],
 banker:["Thank you. I've put that in savings.","That was sincere. I checked it twice.","I'll need that in writing. For my pocket.","My ears are warm. That's never been itemised.","Noted. Underlined. Noted again.","I had no forecast for that."],
 surfer:["Aw. That one went right in.","You're like a warm towel. As a person.","That's so nice I forgot my name for a sec.","Big day for me, this.","Yeah? Yeah. Okay. Yeah.","I'm going to think about that in the bath."],
 librarian:["Oh! OH! I've gone all shush!","You can't just SAY that! Say it again!","I'm going to laugh now! Cover the glasses! HA!","That's going in the PERMANENT collection!","I squeaked! Did you hear me squeak?","I'm whispering because I'm HAPPY!"],
 aristocrat:["One is touched. One is out of practice.","Good heavens. In front of the soup.","I haven't been spoken to like that since the harp was in tune.","You'll make the portraits jealous.","I felt that in the west wing.","How modern of you. Do it again."],
 influencer:["Stop. Don't stop. I'm not even filming.","OK, that's my new favourite sound.","I'd like that twice, if there was a button.","That was for ME? Not the soup?","I'm fine! There's something in both my eyes!","You're being so nice and there's no camera on."]};
Dates.GOOD={
 poet:["I nearly laughed. Tell no one.","You're dreadful. Stay.","That was cruel and quite well built.","Ha. ...I don't know what that was. It fell out."],
 banker:["Was that a joke? It was very well organised.","I've allowed that. I've allowed it twice.","Ha. One unit of ha. Two. It's rising.","Improper. Unscheduled. More."],
 surfer:["Ha! You're trouble. Good trouble.","Okay, okay. You got me. I'm got.","That's going to make me laugh on a hill in about a week.","Rude. Loved it."],
 librarian:["HA! Sorry! There goes the salt!","HA HA! Stop! I've got the hiccups! HA!","You're TERRIBLE! Move closer!","HA! The driver heard that one!"],
 aristocrat:["How very rude. I haven't enjoyed myself so much since the flood.","I would have you thrown out, but the door's come off.","Ha! Dust. Sorry. That's how I laugh.","You've a wicked tongue. We'd have made you a bishop."],
 influencer:["Okay, savage. Saving that.","You did NOT. Say it again, slower.","I'd be upset if it wasn't so good.","I'm screaming. Quietly. For the soup."]};
Dates.BAD={
 poet:["I see. I shall look out of the window now.","That's going in the angry notebook.","A joke. I had one once. It died."],
 banker:["I've moved you down a row.","That was not on the agenda.","I'm going to straighten this fork until I feel better."],
 surfer:["Oh. Okay. No, it's fine. Little bit of a wipeout.","That one had a sharp bit in it.","I'm just going to look at the boat for a while."],
 librarian:["Oh. That's... quiet now, isn't it.","I'm shushing myself, thank you.","I'll just be in 'Drainage'."],
 aristocrat:["We duelled for less. With geese.","I shall forgive you. It'll take a generation.","Mother warned me about trains."],
 influencer:["Wow. Okay. Cropping you out.","That's a one-star thing to say.","I'm going to talk to the soup for a minute."]};
/* too much sugar: the third sweet reply in a row */
Dates.CLOY=["That's three compliments in a row. Do you want something?","You're very sweet. My teeth have started to hum.","Say something slightly less nice. I need to sit up."];
/* the first thing you can see of their temper, so cheek is never a blind bet */
Dates.TEMPER={
 playful:{name:"Playful",see:["is already balancing a spoon on something.","laughs before you've said hello.","has drawn a moustache on the menu."]},
 tender:{name:"Tender-hearted",see:["has folded your napkin into a small bird. It took a while.","apologises to the chair before sitting down.","brought you a pebble. It's a good one."]},
 proud:{name:"Proud",see:["waits to see if you'll stand up.","checks the spoon for a reflection, and approves.","has had the table moved. Twice."]}};
Dates.HINT={playful:"Likes cheek.",tender:"Cheek will sting.",proud:"Win them over before you tease."};

/* ---------- no reply needed: the awkward silence. [what happens, sweet, answer, curious, answer, cheeky, answer] ---------- */
Dates.SILENCE=[
 ["Nobody says anything. A breadstick snaps, somewhere.","Smile at them.","They smile back. It lasts slightly too long. It's rather nice.","Listen very carefully.","They notice you listening and start to hum.","Whisper: 'So this is going well.'","They snort into the soup."],
 ["A pause. You can hear the candle.","Pass them the bread.","They hold it like a small medal.","Look under the table.","'Dropped something? No? Nothing down there. NOTHING.'","Applaud the silence.","They stand up and take a bow."],
 ["You both reach for the salt. You both let go of the salt.","Let them have it.","They split it. You get the bigger half.","Watch their hands.","The hands go straight under the table.","Wrestle them for it.","You lose. They're very strong, in an odd order."],
 ["You've both run out of words. The train hasn't.","Point out a nice cloud.","They agree it's nice. They ask if it's yours.","Ask what they're thinking.","'Nothing! Normal things! Rent!'","Start a staring contest.","They win. They haven't blinked since the last station."]];
/* ---------- guests ---------- */
Dates.WAITER=[
 ["Good evening. I am one waiter. Are you using that bin?","Compliment the uniform.","The uniform says thank you. From about knee height.","How many of you are there?","'One.' 'Two.' 'SHH.' One.","Order the bin.","An excellent choice. We were hoping to share."],
 ["Tonight's special is whatever fell on the floor at table six.","Sounds lovely.","It does. That's the trouble. There's none left.","Who is on table six?","Nobody, now. We asked them if they were finished. Loudly.","I'll have the ceiling.","Very funny. We've licked that as well."],
 ["Is everything all right with the soup? May we have it?","Of course. Enjoy.","Three small voices say thank you. The soup is gone. So is the bowl.","Is the coat meant to do that?","It's a warm evening. The coat is adjusting itself.","Only if you wash it first.","We ALWAYS wash it first. Who told you?"]];
Dates.VIOLIN=[
 ["The violinist leans in. The violinist does not lean out.","Say it's beautiful.","A tear rolls down the violin. They pull up a chair.","Ask what the tune is.","'It's about two people who want to be left alone.' It goes on.","Hand them a breadstick instead of a bow.","They play the breadstick. It's better."],
 ["The violinist is back. The violinist was never gone.","Ask for one more.","There are two hundred more. They're alphabetical.","Ask who hired them.","Nobody. They got on in Verona by mistake.","Close your eyes until they go.","You open them. The violinist's eyes are closed too. Closer now."]];
Dates.VIOLINBYE="The violinist has decided to stay for the rest of your life.";

/* ---------- the date guesses you. [guess, sweet, answer, curious, answer, cheeky, answer] ---------- */
Dates.YOU={
 poet:["My turn. You are the last page of something. Or an otter.","I'd like to be the first page.","Then I shall start again from there.","Why an otter?","The way you hold a breadstick. It's all in the wrists.","I'm a gate.","Don't. Don't say that unless you mean it."],
 banker:["My turn. I've studied the figures. You are nine pigeons.","I'm just me, I'm afraid.","Just you. At last, a round number.","What gave you nine?","Eight was too few. I've met eight.","Coo.","I KNEW it. Your paperwork is in perfect order."],
 surfer:["My turn. You're, like, a really good lamp.","That's the nicest thing I've been called.","You light up a carriage. That's all I've got. It's true, though.","A lamp?","You're warm, you're sort of leaning, and I sleep better when you're on.","Click.","Whoa. Turn it back on. I got scared."],
 librarian:["My turn! You're a wizard! No! TWO wizards!","I wish I were.","You're better! You came on TIME!","Why two?","One for the face and one for the knees! It's how I'D do it! I mean, WOULD!","We prefer 'wizardses'.","HA! There goes the gravy! HA!"],
 aristocrat:["My turn. You, I think, are a horse. A good one.","I'm honoured.","As you should be. We only ever had the one, and he ran the estate.","What kind of horse?","The kind that listens. They're rare. The rest are all legs.","Neigh.","I said a GOOD one. But I admire the courage."],
 influencer:["My turn! You're a normal person. Oh my god. You ARE, aren't you?","Guilty.","That's so rare. Can I take a picture? Do you mind being near the soup?","Is that bad?","No! It's just, everyone on this train is... no reason. More wine?","I was hoping for 'mysterious'.","You're wearing two different socks. That's as far as it goes."]};
/* the ex. Used instead of the first two exchanges */
Dates.EX=[
 ["Oh. It's you.","It's good to see you.","Is it? You used to say that to the dog.","Have you changed something?","Me? No. You just never looked very closely.","I thought this seat was for someone fun.","It was. I had them move. Hello."],
 ["You kept my scarf.","I kept it safe.","You kept it in a drawer. But thank you.","You always vanished at odd hours. Why?","Work. The gym. The well. Can we order?","I sold your scarf.","I know. I bought it back. It smelled of you haggling."]];
Dates.EXTRUTH={
 raccoons:"All those years I thought you snored in harmony.",
 vampire:"You told me the coffin was 'a phase'.",
 ghost:"You never told me. To be fair, nobody told you either.",
 robot:"So when I said you were pushing my buttons...",
 mermaid:"That explains the bath. The bath was always taken.",
 traveller:"You apologised for our break-up before we'd met. I should have asked.",
 alien:"I did meet your parents. I thought it was a weather balloon.",
 moon:"You always said you needed space.",
 scarecrow:"I said you never went anywhere. You said it was your job.",
 bees:"You said you had a lot of feelings. You had a lot of bees.",
 person:"There was never anyone else. There wasn't even anything else."};

/* ---------- the reveal: one line for every pair, said by the thing itself in the voice of the disguise ---------- */
Dates.TRUTH={
 raccoons:{
  poet:"There are three of us. One writes, one rhymes, and the one at the bottom is just the legs.",
  banker:"Three signatures, all paws. The bins are a long-term investment.",
  surfer:"Three raccoons, yeah. None of us can swim. We've just been really confident near water.",
  librarian:"HA! That laugh was the MIDDLE one! The top one does glasses! The bottom one can't read!",
  aristocrat:"The title is real. We found it in a bin behind the title office.",
  influencer:"OK, so it's a collab. I do the face, Gary does the arms, and Little Gary eats the soup."},
 vampire:{
  poet:"Four hundred years of poems, and you're the first to notice they're all about tomatoes.",
  banker:"I gave up necks in 1870. It's all tomatoes now. I've kept every receipt.",
  surfer:"I surf at midnight. In a cape. It's mostly drowning.",
  librarian:"I VANT to... HA! No! I can never get through it! It's only tomato JUICE!",
  aristocrat:"A vampire, yes. The dust was a clue. Some of the dust is an uncle.",
  influencer:"I don't show up in photos. Why did you THINK it was always the soup?"},
 ghost:{
  poet:"I'm a what? But the reviews said 'haunting'. I thought they meant the poems.",
  banker:"Dead? Since when? I've been filing my taxes. They've been ACCEPTING them.",
  surfer:"Oh. So that wave did get me. I did think it went on a bit.",
  librarian:"I'm a GHOST? So when they all ran out screaming, it wasn't my laugh? That's the best news I've ever HAD!",
  aristocrat:"Deceased? Nonsense. I'd have been invited.",
  influencer:"Wait. So every time I posted 'I'm dead'... that was just news?"},
 robot:{
  poet:"I have calculated the saddest word in any language. It is 'loading'.",
  banker:"Version 2.1. Version 2.0 went into insurance. We don't speak of it.",
  surfer:"Busted. This is 'chill mode'. The only other setting is 'lawnmower'.",
  librarian:"HA. HA. HA. HA. Sorry. It sticks. Could you press the button behind my ear?",
  aristocrat:"'Viscount' is the model name. There's also a Baron. He's a toaster.",
  influencer:"You know that box, 'I am not a robot'? I have to get the waiter to click it."},
 mermaid:{
  poet:"I left the sea to become a poet. The sea was already better at it.",
  banker:"My savings are in a chest. An actual chest. It's under a crab. He's very good.",
  surfer:"I never needed the board. I've just been carrying Kevin around to be polite.",
  librarian:"Where do you think I LEARNED to shush? HA! From the SEA! I'm half HADDOCK!",
  aristocrat:"My estate is entirely underwater. In the other sense as well.",
  influencer:"Fine. Tail. The shoes were empty this whole time. I've been walking on hope."},
 traveller:{
  poet:"I'm from 2391. They told me to blend in with the poets. They gave me one sad shirt.",
  banker:"I came back to buy one share in one company. I wrote the name on my hand. I've since washed it.",
  surfer:"I'm from the future. It's mostly beach. I came back to see what a town was.",
  librarian:"I've come to return a BOOK! It's nine hundred years late! Or four hundred EARLY! HA!",
  aristocrat:"They said 'dress for the period'. They didn't say which. I panicked and wore all of them.",
  influencer:"Your photo's in a museum in my time. The label says 'Soup, with unknown person'."},
 alien:{
  poet:"I was sent to study your sadness. At home we have only the one, and we take turns.",
  banker:"We have reviewed your planet. Three stars. The bread is very good.",
  surfer:"People keep telling me I'm 'far out'. And I keep thinking, how do they KNOW?",
  librarian:"On my world this is a WHISPER! HA! You should hear us at a FUNERAL!",
  aristocrat:"The house isn't a house. It's a ship. It is still falling down.",
  influencer:"My followers are all in orbit. They've seen the soup. They're coming down for the soup."},
 moon:{
  poet:"Every one of you has written about me. I thought I'd have a go. It's harder than it looks.",
  banker:"I'm the Moon. One night off in four billion years. I still filled in the form.",
  surfer:"Yeah, I'm the Moon. I do the waves. Linda says hi.",
  librarian:"I'm the MOON! HA! Up there every night, being QUIET! I couldn't DO it any more!",
  aristocrat:"One does not own land. One IS land. Somebody left a flag in me and a car.",
  influencer:"Everybody takes my picture and it's always a tiny white dot. I wanted ONE good one."},
 scarecrow:{
  poet:"I'm a scarecrow. I scare no one. The crows come for the readings.",
  banker:"Full-time, outdoors, no pension. When I say I'm stuffed, I'm quoting my doctor.",
  surfer:"I stand like this all day anyway. One summer somebody just put a board under me.",
  librarian:"One crow said BOO to me! ONE! I've been indoors ever since! HA! Ow. Straw.",
  aristocrat:"The coat has been in the same field for four generations. So, I'm afraid, have I.",
  influencer:"I've got stage fright. So I started with soup. Soup doesn't look at you."},
 bees:{
  poet:"We are bees. The poems were mostly directions to a lavender bush.",
  banker:"We are forty thousand bees with one diary. Dinner was the easy part.",
  surfer:"We're bees. The hair is honey. It's been holding since June.",
  librarian:"We're BEES! The laugh is the only thing we all do TOGETHER! It took MONTHS!",
  aristocrat:"We have an actual queen. It's more than the rest of the family can say.",
  influencer:"It was never the soup. There's a flower BEHIND the soup."},
 person:{
  poet:"Nothing underneath. It's just cloak, and then me, and then I suppose socks.",
  banker:"A person. Correct. I'd hoped the clipboard might suggest otherwise.",
  surfer:"Yeah. Just me. I can juggle two things? Like, one in each hand?",
  librarian:"I'm just a PERSON! Everyone else on this train is SOMETHING! I've got a cold! HA. Ha.",
  aristocrat:"Perfectly ordinary. The house isn't even haunted. I've asked it.",
  influencer:"No secret. I ticked 'mysterious' because the other box said 'admin'."}};
/* right, with a full heart: how to reach them */
Dates.NUMBER={
 raccoons:"Here are our numbers. There's one each. Little Gary's is just a drawing of a bin.",
 vampire:"Ring after dark, and let it ring. It's a long way up from the cellar.",
 ghost:"Just say my name in an empty room. It turns out I'm usually in it.",
 robot:"My number is all ones and noughts. My friends call me 'One'.",
 mermaid:"Hold this shell to your ear. If you hear the sea, I'm on the other line.",
 traveller:"I've written my number on your bedroom wall. In 1922. Look behind the paint.",
 alien:"My number has nine hundred digits. The last one is a smell. You'll know it.",
 moon:"You won't need a number. Look up. I'll be the big one.",
 scarecrow:"I haven't got a phone. Third field on the left. I'll be the one standing.",
 bees:"Leave the window open and a flower on the sill. We'll all come. We can't not.",
 person:"It's a phone number. A normal one. It's got two sevens in it. Is that anything?"};
/* right, but not quite charmed */
Dates.ALMOST={
 poet:"You saw through me. I'll need a week, and a cliff.",
 banker:"Full marks for accuracy. Warmth, under review.",
 surfer:"You're sharp. I'm more of a round person. Good chat, though.",
 librarian:"You guessed! I'm not cross! This is just my FACE!",
 aristocrat:"Quite correct. How very observant. How very chilly.",
 influencer:"You got me. I just thought you'd be more excited about it."};
/* wrong: how each guess goes down. {who} never appears, so any of them can say it */
Dates.WRONG={
 raccoons:["Raccoons? I've had one bath today and it was THIS big.","Three raccoons? I ironed this coat myself. With both hands. My two hands."],
 vampire:["A vampire? I ate the garlic bread in front of you. I made eye contact.","A vampire. Because I said your neck was nice? It IS nice. Goodbye."],
 ghost:["A ghost? I held the door for you. With a hand. It was a whole thing.","A ghost. I came all this way to be SEEN, and you say ghost."],
 robot:["A robot? I cried at that cloud. You were right there.","A robot. I see. Does this look like a face with a warranty?"],
 mermaid:["Merperson? I told you I can't do the backstroke. I told you that in confidence.","Is it the hair? It's product. It's meant to look wet."],
 traveller:["A time traveller? Then I'd have known not to order the fish.","If I could go back in time, I'd start with this evening."],
 alien:["An alien? I've got a library card. And a cousin in Leeds.","I say one thing about your lovely planet, and suddenly I'm an alien."],
 moon:["The MOON? Did you just call me round?","The Moon. It's up there. It's looking at us. It's embarrassed for you."],
 scarecrow:["A scarecrow? This is my good jacket.","A scarecrow. I moved my arms SO much this evening."],
 bees:["Bees? One of me? Do I look like I'd agree with myself that much?","Bees. I had honey in my tea and you just jumped straight to bees."],
 person:["Just a person? JUST a person? I was in costume for three hours.","A person. I've never been so insulted. I'm a bit flattered. No. Insulted."]};
/* what you find out when they have stormed off */
Dates.EXIT={
 raccoons:"They storm off in three directions.",
 vampire:"They leave by the window, as a bat. The bat is carrying a tomato.",
 ghost:"They storm off through the wall. They still don't seem to have noticed.",
 robot:"They say 'goodbye' four times and reverse out of the carriage, beeping.",
 mermaid:"They slam the door. A wave comes under it.",
 traveller:"They leave. Then they arrive, see your face, and leave again.",
 alien:"A beam of light takes them, the chair, and the bread.",
 moon:"They go out, and up. Outside, the whole sea leans after them.",
 scarecrow:"They try to storm off. There is a pole involved. It takes a while.",
 bees:"They leave through the keyhole. It takes nine minutes. You hold eye contact.",
 person:"They walk out, through the door, like anybody would."};

/* ---------- the last stop. [title, what happens] match first, then the version where you only guessed right or not even that ---------- */
Dates.END={
 raccoons:[["Dinner for four","You meet behind the restaurant. They've laid the bin with a cloth and three forks. Two of the forks are yours."],["Someone's been in the bin","You wait on the bench. Nobody comes. When you get home, your bin has been tidied."]],
 vampire:[["Love at first bite of salad","You share one tomato, by candlelight, at four in the morning. It's the best tomato of your life. It's their nine thousandth."],["The cape was a no","You wave at a bat for ten minutes. It's a different bat. It's flattered."]],
 ghost:[["Till death, and then some","You go dancing. People ask why you're dancing alone. You're not, and you've got cold hands to prove it."],["Room for one","You wait at the cafe. The other chair moves out by itself. Nobody says anything. It was quite a nice coffee."]],
 robot:[["Updates overnight","You hold hands. Theirs vibrates. It says you have one new message, and it's 'hello'."],["Please try again","They send a card. It says DEAR [NAME]. You keep it anyway."]],
 mermaid:[["Bring a towel","They take you to their favourite restaurant. It's lovely. You last forty seconds a visit."],["Low tide","You leave a note in a bottle. It comes back corrected, in red pen, by a crab."]],
 traveller:[["See you yesterday","You plan the second date together. Then you remember it. It was wonderful. You wore the blue."],["Bad timing","They were on time. You were on time. It was a different Thursday."]],
 alien:[["Out of this world","They meet you with flowers, chocolates and a slogan. You see the Earth from above. It's smaller than the soup looked."],["Thank you for your interest","A light in the sky blinks twice. You blink back. It was a plane, but it meant well."]],
 moon:[["Over the moon","You meet on the roof. They're late, big and a bit shy. For one night, all the tides are off."],["Just a phase","You look up. They look down. It's cloudy by nine."]],
 scarecrow:[["Outstanding in their field","You bring a picnic. They stay all afternoon. They stay all winter. Nobody has ever been so good at waiting for you."],["The last straw","You go to the field. It was the fourth on the left. You have a nice talk with a different scarecrow."]],
 bees:[["Honey, we're home","You meet in the garden. They spell your name in the air. They spell it wrong, then argue, then get it right."],["Buzzed off","One bee turns up. It says the others are busy. You buy it a flower."]],
 person:[["Nothing up the sleeve","You go for a walk. You get chips. It rains a bit. It's the strangest, nicest thing that's happened all week."],["Perfectly pleasant","You bump into them at the shop. You both say 'Oh, hello'. You both buy milk."]]};
Dates.ALONE=[["Table for one","You order the soup. You eat all of it. Nobody takes a picture. It's perfect."],["The violinist","You step off alone. You hear a violin. You walk faster. So does the violin."],["Window seat","You stay on for one more stop, just you and the sea. It sends a wave. You wave back."]];
Dates.STOPS=["First stop","Second stop","Third stop","Fourth stop","Last date"];
/* what the date with no secret talks about instead of clues */
Dates.PLAIN=[
 ["I should warn you, I'm very ordinary. I had toast.","I love toast.","So do I. That's it. That's the whole story.","Just toast?","With butter. I wish there was more. I really do.","Prove it.","I've got a bus pass. Look. That's my real face. It's just that face."],
 ["Ask me anything. I mean it. I've got nothing to hide. I've looked.","I like that about you.","It's all there is about me!","Anything strange in the family?","My uncle had a caravan. He sold it.","What's under the coat?","A slightly thinner coat."],
 ["My hobby is going to the shop.","That sounds restful.","It is. There's one near my house. That's why I go to it.","Has nothing odd ever happened there?","They moved the eggs once. I found them.","Slow down, you'll overexcite me.","Sometimes I get a basket. Sometimes I don't."]];
})();
