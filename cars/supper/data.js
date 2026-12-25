const Supper={};
(()=>{
/* The Last Course: who is on the train, where they can be, and every word they say.
   *stars* make a word stand out. {w} is another suspect, {all} a list of them, {c} a course, {n} the accused, {s} the next station.
   Order that matters: "at" says where, then "duo", "crowd" or "solo" says who else was there. Those two halves are always the whole truth, or the whole lie. */
Object.assign(Supper,{
KEYS:["countess","butler","chef","doctor","singer","novelist","champion","boxer"],
/* long name, name in a sentence, colour of the notebook column, letter for the notebook */
NAMES:{
 countess:["Countess Marchetti","the Countess","#d9b7e8"],
 butler:["Butterfield","Butterfield","#c9d3da"],
 chef:["Chef Gristle","the chef","#ffd9a0"],
 doctor:["Dr Voss","Dr Voss","#b9e3d3"],
 singer:["Pearl Divine","Pearl","#ffb3bd"],
 novelist:["Miss Quince","Miss Quince","#e2d06a"],
 champion:["Rook","Rook","#a9c0e6"],
 boxer:["Tig Malone","Tig","#e6a184"]},
PLACES:["table","galley","corridor","lounge","vestibule"],
PLACE:{
 table:{n:"Table",at:"at the table",hue:"#8a1f35",what:"where everyone eats"},
 galley:{n:"Galley",at:"in the galley",hue:"#a1590f",what:"the train's kitchen"},
 corridor:{n:"Corridor",at:"in the corridor",hue:"#2c5d86",what:"the long way round"},
 lounge:{n:"Lounge",at:"in the lounge",hue:"#5b3f86",what:"soft chairs"},
 vestibule:{n:"Vestibule",at:"in the vestibule",hue:"#1e6b5c",what:"by the doors, freezing"}},
COURSES:["Soup","Fish","Pudding"],

/* ---------- where they were ---------- */
AT:{
countess:{
 table:["At the *table*, darling, counting the spoons. Eleven.","At the *table*. One does not abandon a hot roll.","At the *table*, being looked at. It's a full-time job.","At the *table*, telling the story of my third palace."],
 galley:["In the *galley*. I wished to see what a stove looks like.","In the *galley*, asking for salt in person. How modern.","In the *galley*. I was looking for the ballroom.","In the *galley*. I touched a potato. It wasn't for me."],
 corridor:["In the *corridor*, making an entrance. It needs a long run.","In the *corridor*, letting a draught admire my shawl.","In the *corridor*. My portrait should hang there. It doesn't.","In the *corridor*, walking slowly. Fast is for people with jobs."],
 lounge:["In the *lounge*, selling a chandelier. I no longer own it.","In the *lounge*, on the good chair. I had it moved nearer me.","In the *lounge*, writing to a duke. He owes me a lake.","In the *lounge*, resting my tiara. It has had a long century."],
 vestibule:["In the *vestibule*, calming my hatboxes. They hate snow.","In the *vestibule*, waving to the crowd. It was a hedge.","In the *vestibule*, letting the snow look at me.","In the *vestibule*, hiding from a bill. It found me."]},
butler:{
 table:["At the *table*, straightening forks. One was being difficult.","At the *table*, pouring water. From the left. Always the left.","At the *table*. I folded a napkin into a swan. It was noticed.","At the *table*, removing a crumb I'd been watching since eight."],
 galley:["In the *galley*, warming plates to a polite temperature.","In the *galley*, ironing the menu. Both sides.","In the *galley*, counting the good spoons. It's how I relax.","In the *galley*, having a quiet word with the toast rack."],
 corridor:["In the *corridor*, at a brisk but respectful pace.","In the *corridor*. A carpet thread was out of line. No longer.","In the *corridor*, standing where I wouldn't be noticed.","In the *corridor*, polishing a door handle. It had been *touched*."],
 lounge:["In the *lounge*, plumping a cushion. It had given up.","In the *lounge*, winding the clock. It was four seconds proud.","In the *lounge*, turning the newspapers to face front.","In the *lounge*, dusting a gentleman. He turned out to be a statue."],
 vestibule:["In the *vestibule*, brushing the snow off the snow shovel.","In the *vestibule*, arranging umbrellas by temperament.","In the *vestibule*, asking the draught to leave. It was rude.","In the *vestibule*, buttoning up the coats. They get cold too."]},
chef:{
 table:["At the *table*, watching faces. Somebody SALTED it. I saw.","At the *table*, asking if everything was all right. Nine times.","At the *table*. I carried the plates myself. I said goodbye.","At the *table*, standing very near people while they chewed."],
 galley:["In the *galley*, where I live, stirring and being misunderstood.","In the *galley*, shouting at a carrot. It knows what it did.","In the *galley*, singing to the stock. It sulks if I stop.","In the *galley*, icing the word SORRY on a pie."],
 corridor:["In the *corridor*, breathing. A sauce had said something.","In the *corridor*, chasing a turnip. Trains lean.","In the *corridor*, listening for compliments through the wall.","In the *corridor*, walking a jelly. It wanted to see the world."],
 lounge:["In the *lounge*, reading a review of my soup. It was one word.","In the *lounge*, face down on the rug. A souffle had let me down.","In the *lounge*, explaining parsley to a lamp.","In the *lounge*, eating a plain cracker. I needed to feel nothing."],
 vestibule:["In the *vestibule*, because my custard needed snow.","In the *vestibule*, crying on a sack of onions. *For* the onions.","In the *vestibule*, hugging a cold ham. Don't write that down.","In the *vestibule*, letting the steam out of my hat."]},
doctor:{
 table:["At the *table*. I took a pulse. It was mine. It was busy.","At the *table*, reading the menu for side effects.","At the *table*, cutting my bread into doses.","At the *table*. Someone said 'blood orange'. I had to sit down."],
 galley:["In the *galley*, for ice. I'd seen a nosebleed. In a book.","In the *galley*, looking for a smaller, calmer spoon.","In the *galley*, washing my hands. Then the soap.","In the *galley*. The kettle screamed, so I screamed. We're fine."],
 corridor:["In the *corridor*, breathing into a paper bag. It's medicine.","In the *corridor*, lying down. The floor was very supportive.","In the *corridor*, walking off a biscuit I didn't trust.","In the *corridor*. A door closed loudly. I haven't recovered."],
 lounge:["In the *lounge*, with my feet up. They'd had a fright.","In the *lounge*, behind the fern. It's a nervous fern as well.","In the *lounge*, telling myself I'm a doctor. It sometimes works.","In the *lounge*. I'd prescribed myself a cushion."],
 vestibule:["In the *vestibule*, getting air. There was far too much of it.","In the *vestibule*, counting snowflakes. I felt faint at nine.","In the *vestibule*. I licked a thermometer. It was a door handle.","In the *vestibule*, asking the wind to keep its voice down."]},
singer:{
 table:["At the *table*, honey, finding my light. It's by the butter.","At the *table*, signing a napkin. Nobody had asked yet.","At the *table*. My boa fell in the mustard. We don't discuss it.","At the *table*, humming one note till the glasses knew who's boss."],
 galley:["In the *galley*, sugar. Steam is free, and it's good for the voice.","In the *galley*. I lost a ring in a pie once. I check pies now.","In the *galley*, borrowing an onion. I had a sad song to practise.","In the *galley*, singing to the pots. Best echo on the train."],
 corridor:["In the *corridor*, doing my scales. It's a long, thin audience.","In the *corridor*, hiding from a waltz. It was my first husband's.","In the *corridor*, collecting feathers. I shed when I'm bored.","In the *corridor*, rehearsing how I leave. I'm known for it."],
 lounge:["In the *lounge*, on the piano. *On* it, honey. Not at it.","In the *lounge*, telling the one about husband number two.","In the *lounge*, letting the lamp find my good side. I have two.","In the *lounge*, resting my voice at the top of my voice."],
 vestibule:["In the *vestibule*, for the wind. A boa needs a breeze.","In the *vestibule*, throwing a ring in the snow. It's a hobby.","In the *vestibule*, saying goodbye to a hat.","In the *vestibule*, taking a bow. The door kept clapping."]},
novelist:{
 table:["At the *table*, describing everyone. You're all 'haggard' so far.","At the *table*, sniffing my plate for clues. Leeks, mostly.","At the *table*, hoping. I'd brought a magnifying glass to dinner.","At the *table*. Someone said 'pass the salt' with real menace."],
 galley:["In the *galley*, holding a ladle to see how it felt. Lovely.","In the *galley*, counting knives for a chapter. All present.","In the *galley*, asking how long a pie stays warm. For a friend.","In the *galley*. It smelled of motive and shallots."],
 corridor:["In the *corridor*, practising footsteps. Mine are very sinister.","In the *corridor*, listening at doors. We call it research.","In the *corridor*. A lamp flickered. I applauded.","In the *corridor*, dropping a glove for someone to find."],
 lounge:["In the *lounge*, getting rid of a colonel. Page ninety. He knew.","In the *lounge*, trying the armchairs. A detective needs the right one.","In the *lounge*, typing 'suddenly'. Then crossing it out.","In the *lounge*, gasping. I like to keep in practice."],
 vestibule:["In the *vestibule*, looking for footprints. I made some, to help.","In the *vestibule*. Snow, a slammed door. I wept with joy.","In the *vestibule*, staring at the blizzard. It'd make a good cover.","In the *vestibule*, choosing where a body would go. Just there."]},
champion:{
 table:["I held the *table*. Seat F4. A strong square near the bread.","The *table*. I didn't move. Moving is how they get you.","The *table*. I took a roll. The roll was undefended.","The *table*. I thought about butter for eleven minutes."],
 galley:["*Galley*. I went in for tea and left with a better position.","*Galley*. I offered the kettle a draw. It accepted.","*Galley*. I studied the tiles. Black, white, black. Home.","*Galley*. I traded one biscuit for two biscuits. Winning."],
 corridor:["*Corridor*. I only move in straight lines. It suits me.","*Corridor*. I advanced one door. Then I reconsidered.","*Corridor*. A long file, open at both ends. Beautiful. Draughty.","*Corridor*. I let a trolley pass. A small sacrifice."],
 lounge:["*Lounge*. I played myself at chess. I saw it coming.","*Lounge*. I resigned to a crossword. It was gracious.","*Lounge*. I stared at a stranger. It was a mirror. Stalemate.","*Lounge*, corner chair. Always castle early."],
 vestibule:["*Vestibule*. The edge of the board. Nobody attacks from snow.","*Vestibule*. I was thinking three stations ahead.","*Vestibule*. I waited for the door to make the first move.","*Vestibule*. My hat blew off. I let it. It was a gambit."]},
boxer:{
 table:["At the *table*. The napkin was a swan. I couldn't use it.","At the *table*, buttering a roll for someone shy.","At the *table*. A candle was going out. I stayed with it.","At the *table*, arm-wrestling a breadstick. I let it win."],
 galley:["In the *galley*. I asked the onions if they were all right.","In the *galley*, drying up. A plate likes to feel looked after.","In the *galley*. There was one egg left in a box. I sat with it.","In the *galley*, holding the door for some steam."],
 corridor:["In the *corridor*. There's a painting of a boat. Brave little boat.","In the *corridor*, shadow boxing. My shadow's doing so well.","In the *corridor*, waving at a cow. In case it waved first.","In the *corridor*, carrying a bag. I never found out whose."],
 lounge:["In the *lounge*, reading a poem about a duck. Give me a minute.","In the *lounge*, knitting. It's a scarf for my other scarf.","In the *lounge*. The gramophone played one with a mother in it.","In the *lounge*, saying sorry to a chair. I'd sat down hard."],
 vestibule:["In the *vestibule*. Someone should tell the snow it's doing great.","In the *vestibule*, in case a moth needed letting out.","In the *vestibule*, holding everyone's coats. They miss you lot.","In the *vestibule*, punching the cold. It went ten rounds."]}
},

/* ---------- nobody else was there ---------- */
SOLO:{
 countess:["*Alone*, as I was at my second wedding.","*Nobody* else. I checked with the lorgnette.","Quite *alone*. Greatness often is.","*No one*. I was between admirers.","*Nobody*. I performed anyway."],
 butler:["There was *nobody* else, which is how I like a room.","I was *alone*. I had made an appointment to be.","*Nobody*. I'd have offered them a seat.","*Alone*. I coughed discreetly anyway.","*No one*. I announced myself to the furniture."],
 chef:["*Alone*. Nobody asks if the CHEF is hungry.","*Nobody*. Just me and my feelings.","*No one* there. No one to say 'delicious'.","All *alone*, like a fork in a soup.","*Nobody*. I'd have fed them."],
 doctor:["*Nobody* else. That was the frightening part.","*Alone*. I checked behind the curtain. Twice.","*No one*. I said hello, in case.","*Alone* with my symptoms.","*Nobody*. I had no hand to hold. I held my other one."],
 singer:["Not a soul, honey. *Alone*. What a waste of a dress.","*Alone*. Husband-free since spring.","*Nobody*. I still got a standing ovation. I was standing.","*Nobody* there, sugar. Worst crowd since my matinee years.","*No one*. I waited for applause, then left."],
 novelist:["*Alone*. Suspicious, isn't it? I'm thrilled.","*Nobody* saw me. Write that down. I did.","*Alone*. I'd be my own first suspect.","*Alone*. No alibi. I've never felt so alive.","*No one*. A shadow, but it was mine."],
 champion:["*No other* pieces on the board.","*Alone*. An empty board is still a board.","*Nobody*. I'd have beaten them.","*Alone*. A king and no pawns.","*No one*. It was my move. It was all my moves."],
 boxer:["*Nobody* there. I'd have hugged them.","All on my *own*. It's fine. I'm fine.","*No one*. I left the light on in case.","*Alone*. I gave myself a pep talk. I cried.","*Alone*. I saved someone a seat."]},

/* ---------- exactly one other person was there ---------- */
DUO:{
countess:{
 butler:["With *Butterfield*, who blinked once. It felt personal.","*Butterfield* was there, standing like a very good lamp."],
 chef:["*The chef* was there, smelling of onions and grievance.","With *the chef*. I said 'interesting flavour'. There were tears."],
 doctor:["*Dr Voss* was there, hiding behind a very small plant.","With *Dr Voss*. I sneezed, and one of us fainted."],
 singer:["With *Pearl*, who shed on me. I now have a sleeve.","*Pearl* was there, being loud in a quiet dress."],
 novelist:["*Miss Quince* was there, guessing my age. In pen.","With *Miss Quince*, who asked if I had enemies. Socially, yes."],
 champion:["*Rook* was there and said nothing for nine minutes. Bliss.","With *Rook*, who looked at me as if I were a bishop."],
 boxer:["With *Tig*, who wept at my brooch. It's glass. I said nothing.","*Tig* was there and carried my shawl like a baby."]},
butler:{
 countess:["*The Countess* was present. I counted the spoons afterwards.","With *the Countess*, who called me by a dead butler's name."],
 chef:["*The chef* was there. We do not speak of the gravy.","With *the chef*. A voice was raised. So was a ladle."],
 doctor:["*Dr Voss* was there. I provided a chair, then a floor cushion.","With *Dr Voss*, who apologised to me, the door and the lamp."],
 singer:["*Pearl* was there. I swept up after the feathers.","With *Pearl*, who called me 'honey'. I have made a note of it."],
 novelist:["*Miss Quince* was there, measuring me. For a plot.","With *Miss Quince*, who asked if I had ever 'snapped'."],
 champion:["*Rook* was there. Neither of us spoke. A lovely chat.","With *Rook*, who nodded. I nodded. That was plenty."],
 boxer:["*Tig* was there. I lent a handkerchief. It's gone now.","With *Tig*, who thanked the hat stand."]},
chef:{
 countess:["*The Countess* was there and said 'rustic'. To my FACE.","With *the Countess*, who was feeding my bread to a handbag."],
 butler:["*Butterfield* was there, moving my parsley one inch left.","With *Butterfield*. We're not speaking. I said so, loudly."],
 doctor:["*Dr Voss* was there and asked if food can 'turn on you'.","With *Dr Voss*, who fainted at a tomato. A compliment?"],
 singer:["*Pearl* was there. I found a feather in my flour. I'm calm.","With *Pearl*, who held a top note till my sauce split."],
 novelist:["*Miss Quince* was there, asking what poison tastes like. POLITELY.","With *Miss Quince*, who said my pie had 'a sad ending'."],
 champion:["*Rook* was there. Eleven minutes to pick a roll. ELEVEN.","With *Rook*, who said 'check' to my ham."],
 boxer:["*Tig* was there. Had seconds. I love *Tig*.","With *Tig*. We held one ladle and said nothing."]},
doctor:{
 countess:["*The Countess* was there, inspecting my shoes through a lens.","With *the Countess*, who wanted a cure for being poor."],
 butler:["*Butterfield* was there. I didn't hear a thing. That's worse.","With *Butterfield*, who just appears. Have you noticed? Appears."],
 chef:["*The chef* was there with a cleaver. For carrots. So they say.","With *the chef*, who was cross with a carrot. I agreed with both."],
 singer:["*Pearl* was there. A feather went up my nose. I saw stars.","With *Pearl*, who said I've got 'husband hands'. I went cold."],
 novelist:["*Miss Quince* was there, asking how long a man stays warm.","With *Miss Quince*, who called me 'victim number two'. A joke?"],
 champion:["*Rook* was there, staring. I apologised. I don't know what for.","With *Rook*. I coughed and lost a game I wasn't playing."],
 boxer:["*Tig* was there and caught me. Twice.","With *Tig*. We breathed in. We breathed out. A good team."]},
singer:{
 countess:["*The Countess* was there, honey, in more beads than a curtain.","With *the Countess*. Two divas, one mirror. It got polite."],
 butler:["*Butterfield* was there. I winked. A cufflink moved.","With *Butterfield*, who has the saddest perfect tie I ever saw."],
 chef:["*The chef* was there, crying into a colander. It went through.","With *the chef*. I sang, a cake rose. True story."],
 doctor:["*Dr Voss* was there. I hit a high note. Down went the doctor.","With *Dr Voss*, jumpy as a cat in a drum."],
 novelist:["*Miss Quince* was there, listing my husbands in alphabetical order.","With *Miss Quince*, who calls me 'a suspect'. I've been called worse."],
 champion:["*Rook* was there. I said hello. I'm still waiting, sugar.","With *Rook*, who called my boa 'a weak defence'."],
 boxer:["*Tig* was there. I sang one line and lost the front row.","With *Tig*, who'd make somebody a lovely fourth husband."]},
novelist:{
 countess:["*The Countess* was there. Fake pearls, real scowl. I'll use it.","With *the Countess*, who has three secrets and a cough."],
 butler:["*Butterfield* was there. It's never the butler. That's how they win.","With *Butterfield*. One shoe squeaks. *One*. Think about it."],
 chef:["*The chef* was there, chopping with feeling. Too much feeling.","With *the chef*. I whispered 'poison'. I was given a biscuit."],
 doctor:["*Dr Voss* was there, sweating in full sentences.","With *Dr Voss*, who'd be gone by chapter three, poor lamb."],
 singer:["*Pearl* was there. Three husbands. I've only met the feathers.","With *Pearl*, leaving a trail of feathers. So helpful."],
 champion:["*Rook* was there. Nobody is that calm. I took four pages.","With *Rook*, who is planning something. Possibly lunch."],
 boxer:["*Tig* was there. Big fists, soft heart. Classic red herring.","With *Tig*, who read my chapter one and had to hug the wall."]},
champion:{
 countess:["*The Countess* stood beside me. A queen, short of pawns.","With *the Countess*, who moves in any direction. Loudly."],
 butler:["*Butterfield* was there, two squares behind me. Always two.","With *Butterfield*. Perfect position. I don't trust it."],
 chef:["*The chef* was there. All attack, no defence, some gravy.","With *the chef*, who opened with a ladle. Unsound."],
 doctor:["*Dr Voss* was there. Fell in four moves.","With *Dr Voss*, who resigned before I sat down."],
 singer:["*Pearl* was there. Took three kings. Kept none.","With *Pearl*. All that noise is on the left. Watch the right."],
 novelist:["*Miss Quince* was there, writing down my moves. Badly.","With *Miss Quince*, who touched every piece twice."],
 boxer:["*Tig* was there. I said 'check' and had to lend a hanky.","With *Tig*. Strong on the outside squares. Soft centre."]},
boxer:{
 countess:["*The Countess* was there and told me about the palace. We both miss it.","With *the Countess*, who let me hold the tiara. I washed first."],
 butler:["*Butterfield* was there. Nobody asks how butlers are. So I did.","With *Butterfield*, who gave me a hanky with my name on. Already."],
 chef:["*The chef* was there. I said the soup tastes like being forgiven.","With *the chef*. We had a cry. It was the chef's turn."],
 doctor:["*Dr Voss* was there. I caught the doctor on the way down.","With *Dr Voss*. I did the talking. The doctor did the shaking."],
 singer:["*Pearl* was there, singing low. I had to face the wall.","With *Pearl*, who said I've got kind ears. Kind *ears*."],
 novelist:["*Miss Quince* was there. I go on page forty, she says. Bravely.","*Miss Quince* was there, asking what I'd do with a candlestick. Light it?"],
 champion:["*Rook* was there and let me hold a pawn. I named it.","With *Rook*, who said 'good move' to me. To *me*."]}
},

/* ---------- two or more others were there ---------- */
CROWD:{
 countess:["{all} were there. Practically a ball.","{all} were there. I nodded to them in order of rank.","With {all}. I gave them my left side.","With {all}. One does attract people."],
 butler:["{all} were present. I kept a list.","With {all}. All standing on the carpet, sadly.","{all} were there. I believe they took me for a hat stand.","With {all}. The seating was improvised. I looked away."],
 chef:["{all} were there. Not ONE asked for the recipe.","With {all}. I watched all their plates.","{all} were there. I love people. When they chew.","With {all}. Somebody said 'bland'. I heard it."],
 doctor:["{all} were there. So much breathing.","With {all}. That's a lot of coughs for one room.","{all} were there. I know, because they stepped over me.","With {all}. I counted us twice, for safety."],
 singer:["{all} were there. I call that a full house, honey.","With {all}. Nobody clapped. I remember faces.","{all} were there, sugar. I've played smaller rooms.","With {all}. They got eight bars and a wink."],
 novelist:["{all} were there. Any of them could have done it. Delicious.","With {all}. I described them all as 'shifty'.","{all} were there, each hiding something. Or cold.","With {all}. A full room and not one gasp. Shame."],
 champion:["{all} were there. A crowded centre.","With {all}. I counted them as pieces. Weak ones.","{all} were there. A closed position.","With {all}. Everyone blocked everyone."],
 boxer:["{all} were there. I told them all they looked nice.","With {all}. My favourite people. So are you.","{all} were there. We nearly had a group hug.","With {all}. I kept the door. Nobody got cold."]},

/* ---------- how they say hello ---------- */
HELLO:{
 countess:["Countess Marchetti. You may sit. That chair is rented.","Countess Marchetti. I had a train once. Smaller, but it was mine.","I knew the Baron when he had manners and I had a lake."],
 butler:["Butterfield. Before you ask, yes, I know how it looks.","Butterfield. I've served soup to eleven barons. Ten stayed upright.","Butterfield. I was never here, in the best sense."],
 chef:["Chef Gristle. The soup was PERFECT. Ask him. Later.","Gristle. He fell in because it was GOOD. That's how good it was.","Gristle. They'll blame the soup. It's always the soup."],
 doctor:["Dr Voss. The Baron is breathing. I'm not, much.","Dr Voss. I'm a doctor. Please don't bleed, any of you.","Dr Voss. He's fast asleep. I'm jealous, frankly."],
 singer:["Pearl Divine, honey. You've heard me. Everyone in the valley has.","Pearl Divine. Three husbands, no convictions.","Pearl. That was me who screamed. High C. You're welcome."],
 novelist:["Miss Quince. I write murders. This is the best night of my life.","Miss Quince. I brought a magnifying glass. And a spare, for you.","Miss Quince. Don't mind me. I'll just be over here, gasping."],
 champion:["Rook. I saw this coming four courses ago.","Rook. He went in face first. A blunder.","Rook. You have the white pieces. Begin."],
 boxer:["Tig Malone. Is he warm enough? Has he got a blanket?","Tig. I've seen men go down. Never with the spoon still in. Respect.","Tig Malone. I'm not crying. It's the steam. It's not the steam."]},
/* back at the table after you had the wrong one arrested */
BACK:{
 countess:["They let me go. The cell had a draught, and the draught had opinions.","I've been to prison. The curtains were nicer than ours."],
 butler:["I am released. I took the liberty of tidying the cell.","The police send their regards. I ironed them. The regards."],
 chef:["They let me out. I'd seen the kitchen. I refused to stay.","Prison food, my friend. I gave them NOTES."],
 doctor:["They let me go. I kept fainting on the form.","I'm back. I've been fingerprinted. I haven't felt right since."],
 singer:["Out already, honey. I did two songs and they opened the door.","You had me arrested, sugar. Best crowd I've had all week."],
 novelist:["I'm back! A real cell! I've written forty pages!","They let me go. I begged them not to."],
 champion:["Released. You moved the wrong piece. It happens. To you.","I'm back on the board. Bad idea, putting me in a square room."],
 boxer:["They let me go. The sergeant and I are writing to each other.","I'm back. Don't feel bad. The bunk was cosy."]},
/* the one who raised the alarm */
FOUND:{
 countess:["I raised the alarm. With my eyebrows, and then a small bell.","I found him. I said 'Bartholomew, your sleeve'. Nothing."],
 butler:["I discovered him. I finished pouring, then I mentioned it.","I found him. I took the liberty of moving his bread out of the splash."],
 chef:["I found him! In my SOUP! I thought it was a compliment!","I found him. I shouted 'IS IT TOO HOT?' He did not answer."],
 doctor:["I found him. Then somebody had to find me.","I found him. I called for a doctor. It was me. Awful moment."],
 singer:["I found him and I screamed. In tune, honey. In tune.","I found him. I'd just hit the big note. I thought I'd done it."],
 novelist:["I found him! I'd dreamed of this! I dropped a glass, for effect.","I found him. I said 'Nobody leave this room.' We were moving."],
 champion:["I found him. King on its side. It means the game is over.","I found him. I waited to see if it was a trick. It was not."],
 boxer:["I found him. I put a cushion by the bowl, in case.","I found him. I shouted for help. Then I helped. Then I cried."]},

/* ---------- when two stories clash. Liar and honest share these on purpose ---------- */
CLASH:{
 countess:["A Marchetti never lies. We remember *generously*.","One of us is mistaken, and I have the better hat.","I was there. Ask the wallpaper. It adored me."],
 butler:["Somebody has misremembered. I do not misremember.","I'd never contradict a guest. The guest is wrong.","Most irregular. I shall raise an eyebrow. There."],
 chef:["You're calling ME a liar? In front of the BREAD?","I was THERE. I have a spoon that'll back me up.","That's it. No breakfast for ANYBODY."],
 doctor:["I was there. I'm not shaking. This is how I stand.","Please don't point. I bruise.","I'd swear to it, but swearing makes me dizzy."],
 singer:["Honey, I've been called a liar by better hats than yours.","Somebody's singing flat, and it isn't me.","I've left husbands for less than that look."],
 novelist:["Ooh, a contradiction! Do me next! Oh. You have.","This is where somebody drops a glass. Anybody?","I'd never lie *badly*. It's a matter of craft."],
 champion:["An attack. Finally.","You've left your queen open. I'm just saying.","I stand by my move. All of them."],
 boxer:["I'd never lie to you. I can't even lie to dogs.","Don't shout. Well, you can shout. I'll be all right.","Is this because I took the last roll? I'll give it back."]},
/* both at once, over each other */
BOTH:["It was THEM!","Not me. THEM.","Look at that face!","Liar!","I'm the honest one!","Ask anyone!"],
/* lean on one of the two: they name a witness. True or not, it sounds the same */
LEAN:{
 countess:["Ask *{w}*. I was unforgettable.","*{w}* will remember me. People try not to, and can't."],
 butler:["*{w}* can confirm it, if a thing I say must be confirmed.","Kindly ask *{w}*. I would never lean on a guest. But do."],
 chef:["Ask *{w}*! Go on! ASK!","*{w}* was there. I remember the face. It was hungry."],
 doctor:["Ask *{w}*. Gently. For my sake.","*{w}* must have seen me. Somebody always steps over me."],
 singer:["Ask *{w}*, honey. I never play to an empty room.","*{w}* got my autograph. Check the pockets."],
 novelist:["Ask *{w}*. A surprise witness! In the second act! Lovely.","*{w}* can back me up. A dull twist, but there it is."],
 champion:["Ask *{w}*. I never leave a piece unguarded.","*{w}*. Your move."],
 boxer:["Ask *{w}*. We shared a mint.","*{w}* was there. Be nice about it, though."]},
LEANALONE:{
 countess:["Nobody saw me. A loss for everybody."],
 butler:["I was alone. One hopes one's word is enough. It never is."],
 chef:["Nobody saw me. Story of my LIFE."],
 doctor:["No one saw me. I should have fainted louder."],
 singer:["No witness, honey. My second wedding was the same."],
 novelist:["No witness at all. I know! I'd suspect me too!"],
 champion:["No witness. I don't need a second opinion. You do."],
 boxer:["Nobody saw me. You'll have to look in my eyes. They're wet."]},
/* lean on the liar in the first case, or catch the same person twice: it all comes out sideways */
CRACK:{
 countess:["Of course I was there! I recall the... door. It opened. As they do.","I was there. There were walls. Four, I believe. Very wall-like."],
 butler:["I was there, and at no point did I perspire. Note the word 'perspire'.","I was there from eight o'clock until a later o'clock."],
 chef:["Who said galley? I didn't say galley. Why would you say GALLEY?","I was THERE. Doing room things. Sitting. Near a thing."],
 doctor:["I was there. Or I fainted there. Or I fainted and dreamed there.","I can describe it! It had a floor. I know floors."],
 singer:["Sure I was there, sugar. It was... roomy. Next question.","I'd sing you my alibi, honey, but it has a cold."],
 novelist:["My alibi? It's excellent. I'm on the third draft.","I was there. It was a dark and... room-like room."],
 champion:["That is my story. I have nine more prepared.","I was there. I castled. With a... chair. Stop writing."],
 boxer:["I was there! I definitely didn't help anyone fall asleep!","I was there. Don't look at me like that, I'll tell you everything."]},
/* you shouted, and both stories were fine */
WRONG:{
 countess:["Those two stories get along beautifully. Unlike us.","Count on your fingers, darling. I'll wait."],
 butler:["If I may. Both are true. I shall pretend I heard nothing.","A bold theory. Shall I take it out with the plates?"],
 chef:["That adds up! I measure in HANDFULS and even I can see it adds up!","You want to shout? Shout about my soup. Nicely."],
 doctor:["Was that about me? It wasn't? Good. I'll just lie down anyway.","Please don't do that voice again."],
 singer:["Big note, honey. Wrong song.","Want to take that again from the top?"],
 novelist:["No, no. A clash is when they *disagree*. I'm writing 'amateur'.","Lovely shouting. No content."],
 champion:["Illegal move. Take it back.","You have attacked your own piece."],
 boxer:["That's all right. Everybody misses one. Chin up.","You did the voice really well, though."]},

/* ---------- the harmless secret of the third case ---------- */
SECRET:{
 countess:[["corridor","Fine. I was in the *corridor*, selling my earrings to the ticket man."],["vestibule","Very well. The *vestibule*. Eating a pie. From paper. With my *hands*."],["table","I was at the *table*, putting rolls in my handbag. Seven."]],
 butler:[["lounge","I was in the *lounge*. Sitting. In a chair. Like a *guest*."],["vestibule","I was in the *vestibule*, shouting one rude word at the snow. Lovely."],["corridor","The *corridor*. I was sliding along it in my socks."]],
 chef:[["corridor","The *corridor*. Eating a shop sandwich. It was GOOD. Are you happy?"],["lounge","The *lounge*. Reading my own menu out loud, in a nicer voice."],["vestibule","The *vestibule*. I asked the snow if I'm a good cook."]],
 doctor:[["table","I was *under* the *table*. I'd been there since the olives."],["vestibule","The *vestibule*. Practising 'Let me through, I'm a doctor'."],["lounge","The *lounge*. Asking the fern for a second opinion."]],
 singer:[["lounge","The *lounge*. Miming. The gramophone does my top notes, honey."],["corridor","The *corridor*, writing to husband number one. He kept the dog."],["vestibule","The *vestibule*, gluing feathers back on. It's a duster, sugar."]],
 novelist:[["corridor","The *corridor*. Reading somebody else's book. It was *better*."],["lounge","The *lounge*, crying at a romance. There was a lighthouse in it."],["vestibule","The *vestibule*. I was burying chapter six in the snow."]],
 champion:[["lounge","*Lounge*. Playing snap. On my own. I lost."],["corridor","*Corridor*. Saying 'checkmate' to a mirror. In four voices."],["table","*Table*. I built a castle from the sugar lumps. It had a door."]],
 boxer:[["vestibule","The *vestibule*. Writing to a duck I met once. It won't write back."],["corridor","The *corridor*. I was asleep in the luggage rack. It's like a nest."],["lounge","The *lounge*. I was doing ballet. I'm quite good."]]},
/* what the table thinks of that */
TUT:["We all knew.","I didn't need to know that.","That's worse than murder.","I'm not writing that down. I am, a bit.","Nobody say anything. Nobody look."],

/* ---------- the finger is pointed ---------- */
/* narrated by you, or by Miss Quince if she is at the table and it isn't her */
GATHER:["You are wondering why I've gathered you all here.","Nobody leaves this carriage.","One of you is not what you seem.","I have only one question left, and I'm not going to ask it."],
HECKLE:{
 countess:["We were *already* here. It's a table."],butler:["We were already here. I laid the places."],chef:["Can you say it before the potatoes go cold?"],doctor:["Is it me? Just say if it's me."],
 singer:["Take your time, honey. I do."],novelist:["Pause longer. Longer. *There*."],champion:["You have two minutes on your clock."],boxer:["You're doing brilliantly."]},
NARR:["'It was {n},' said the detective, who had butter on one sleeve.","The detective pointed. The finger shook, but in the right general direction.","'It was {n},' said the detective, in a voice borrowed from better films.","The detective turned slowly, bumped a chair, and pretended not to have.","'It was {n},' the detective said, and waited for thunder. There was a cough.","The detective rose. So did the price of the book."],
POINT:["It was *{n}*. During the *{c}*.","Somebody left this table during the *{c}*. It was *{n}*.","The *{c}* gave it away. It was you, *{n}*."],
SNORE:["He snored at the exact wrong moment.","A long, wet snore. Everybody waited for it to finish.","The Baron muttered 'more gravy' and rolled over in the bowl."],
GUILTY:{
 countess:["How dare you. How did you. How much do you want?","Very well. I did it. I regret only the spoon.","Guilty. But look how well I carry it."],
 butler:["The butler did it. I had so hoped to be original.","Quite correct. Shall I fetch my own coat?","I confess. It's the only untidy thing I have ever done."],
 chef:["YES. It was ME. And it STILL tasted wonderful.","I put it in the bowl. I stirred it with LOVE.","Arrest me. But let me salt the potatoes first."],
 doctor:["I did it. I feel much better. No. No, I don't.","It was me. I've been telling you all night, with sweat.","Guilty. Could somebody arrest me lying down?"],
 singer:["You got me, honey. Now light me properly and I'll do it again.","I did it. In the galley. In *heels*.","Fine. But the boa comes with me."],
 novelist:["You found it! The glove! The pause! The adverbs! I'm so proud.","It was me. The *narrator*. You'd be amazed how rarely they check.","I confess. Hold on, I've written something."],
 champion:["Checkmate. I've never seen it from this side.","I resign. Terrible opening. Good game.","You saw it. Nobody ever sees it. Shake hands."],
 boxer:["It was me. I'm so *glad*. I've been holding that in for hours.","I did it. I tucked him in, after. Did you see? I tucked him in.","You got me. Good punch."]},
INNOCENT:{
 countess:["Wrong. Though it's the first attention I've had since spring.","Not I. But I'd like a seat by the window."],
 butler:["I did not. But I'd hate to spoil the evening. I'll get my hat.","An error. I shall serve my sentence promptly."],
 chef:["ME? I'd never hurt SOUP.","It wasn't me. You'll be sorry at BREAKFAST."],
 doctor:["Me? Really? Are we sure? Then I'll go quietly. Downwards.","I'm innocent. I'm almost certain I'm innocent."],
 singer:["Wrong, sugar. But what an *exit*.","Not me. I'd have done it centre stage."],
 novelist:["Wrong! Wonderful! I'm the *red herring*!","I didn't do it. Oh, I *wish* I'd done it."],
 champion:["Incorrect. You lost a piece and gained nothing.","No. But I'll play it out."],
 boxer:["It wasn't me. But if it helps you, I'll go.","Not me. Don't feel bad. Do you want a hug?"]},
/* the real one, watching someone else get arrested */
AWAY:{
 countess:["What a relief. I mean, what a shock."],butler:["How very unfortunate. More water?"],chef:["Phew. I mean, POOR HIM."],doctor:["It wasn't me either! Nobody asked! I'll sit down."],
 singer:["Well. Shall I sing something unrelated?"],novelist:["And the culprit walked free. In the book, I mean."],champion:["Interesting. I'd have looked at the other side of the board."],boxer:["I feel terrible. About the... weather."]},

/* ---------- what really happened: what went in the bowl, and why ---------- */
DEED:{
 countess:[["a mug of royal bedtime cocoa","He was about to tell everyone the tiara is from a hotel."],["one page of her unpaid bills. He read it and was gone","He suggested they split the bill."],["a lullaby, sung in the old palace style","He had called her tiara 'busy'."]],
 butler:[["forty bags of camomile, correctly folded","The Baron used the fish fork for the soup. *Twice*."],["warm milk, served from the left","Butterfield wanted five minutes without hearing 'Butterfield!'."],["one lavender pillow, finely chopped","The Baron folded his own napkin. Into a hat."]],
 chef:[["nine hours of slow-cooked onion. Very relaxing","The Baron asked for ketchup."],["warm milk, nutmeg and hurt feelings","The Baron left one spoonful. ONE. And waved it away."],["a whole Sunday lunch, boiled down to a drop","The Baron said it was 'fine'. FINE."]],
 doctor:[["the doctor's own nerve tonic. The last bottle","He asked the doctor to look at a toe. At the table."],["camomile. It was an accident. Then three hours of panic","There was no motive. The doctor tripped."],["the full story of the doctor's holiday","The doctor wanted to see somebody *else* fall over, for once."]],
 singer:[["her slowest ballad, sung right into the bowl","The Baron was husband number three. He hadn't recognised her."],["honey, lemon and a grudge","He talked through her big note. To ask for bread."],["one crushed feather pillow","He told her she'd be 'lovely on the radio'."]],
 novelist:[["chapter nine. It's known for it","She was stuck on chapter ten and needed to hear people gasp."],["one paragraph about fog. It was four pages long","He guessed the ending of her book. Out loud. In a library."],["sleepy tea, from page 112","Nobody had ever been murdered at her dinners. She felt left out."]],
 champion:[["camomile, planned nine moves ahead","The Baron said, 'Chess? Is that the one with the dice?'"],["one lecture on pawns, boiled down to a sauce","Rook wanted the Baron's chair. It's a better square."],["warm milk. Pawn takes king","The Baron moved a piece while Rook was in the bath."]],
 boxer:[["a lullaby and a warm flannel","The Baron looked tired. That's all. He looked so *tired*."],["cocoa, with one marshmallow","The Baron had said he could sleep for a week. Tig wanted to help."],["Nan's bedtime milk","The Baron used the napkin swan. To wipe his *chin*."]]},

/* ---------- the Baron ---------- */
TOAST:[
 ["Friends! I have only one thing to say, and it's about this so","A toast! To my health, which has never once b","I shall now tell you what I really think of each of y","Nobody has ever dared to put anything in my s"],
 ["I feel marvellous! Nothing could possibly h","This time I shall sit further away from the b","As I was saying before I fell in the","Seconds! And this time I'll chew. You can't fall asleep while you"],
 ["Thirds! Lightning never strikes three t","I've worked out who did it, both times! It was obviously","This spoon is my lucky sp","Third bowl! I'm wide awake! I have never been so aw"]],
/* who says what over the bowl. s: singer or whoever can scream, any: anybody */
SPLASH:[
 [["He's *dead*!","He's snoring.","It still counts."],["He's *gone*!","He's asleep.","So rude."],["Is there a doctor?","I'm the doctor. Is there another one?","He's only asleep."],["He's been *poisoned*!","He's been put to sleep.","In front of the bread."]],
 [["Not *again*.","He's asleep again.","I'd only just dried him."],["Everybody scream.","We did that already.","Do it shorter, then."],["He's *dead*!","We've been through this.","Asleep, then. Twice."]],
 [["I'm not screaming a third time.","He's asleep.","Naturally."],["He was about to *say* it!","He always is.","Somebody fetch the spoon."],["Nobody move.","Nobody's surprised, either.","He looks so happy."]]],
WAKE:[
 ["Mm. What did I miss? Is there more soup?","I dreamed I was a dumpling. Seconds, please.","Delicious. I could feel it on my face. Seconds!","Who tucked a napkin under me? Lovely. Same again."],
 ["Twice in one night. The bed is awful, but the soup's warm. Thirds?","I was just getting to the good bit of the dream. More, please.","You're all staring. Is it the noodle? Thirds, I think."],
 ["I've been awake since the fish, you know. You were doing so well.","Between us, I never sleep. It's the only way out of the speeches.","I could have told you. Nobody asks the man in the soup.","Best night in years. What time is breakfast?"]],
MUMBLE:["zzz... not that spoon, Mother...","zzz... the duck knows...","zzz... I'll have what I'm lying in...","zzz... one more, and make it gravy...","zzz... tell the horse I said yes..."],
/* rare: he talks in his sleep, and he is right */
SLEEPTALK:{Soup:"zzz... leave the *soup* alone... the soup was honest...",Fish:"zzz... it wasn't at the *fish*... the fish was a friend...",Pudding:"zzz... the *pudding* did nothing wrong..."},

/* ---------- places on the map, title cards ---------- */
STATIONS:["Little Yawning","Nodding-on-Sea","Eiderdown","Much Dozing","Forty Winks Halt","Lower Slumber","Drowsey Junction","Lullaby Bridge"],
TITLES:[["The Last Course","In which a Baron enters a bowl."],["Seconds","In which he goes back in."],["Thirds","In which nobody is even surprised."]],
EPILOGUE:["{n} is taken away at {s}. The handcuffs are apologised to.","The police take {n} away at {s}. There's a form. There's always a form.","{n} gets off at {s} with two policemen and somebody's umbrella.","At {s}, {n} goes quietly. The police don't. It's icy."],
FALSEEND:["They arrest {n} at {s}. {k} waves from the window.","{n} is led away at {s}. {k} helps with the bags.","The police take {n}. {k} asks for more bread."],

/* ---------- wild cards ---------- */
FAINT:["{w}! Catch the doctor!","And down goes the doctor.","The doctor has left us. Briefly."],
REVIVE:["Where am I? Was I brave? I saw one thing on the way down.","I'm back. I had a dream, and a fact.","Is it Tuesday? I remember something, though."],
WIRE:{more:["BRIDGE FROZEN STOP POLICE STUCK STOP TAKE YOUR TIME STOP","SERGEANT LOST HAT STOP LOOKING FOR HAT STOP LATE STOP"],less:["GOOD WIND STOP POLICE EARLY STOP HURRY UP STOP","TOOK SHORT CUT STOP NEARLY THERE STOP STOP WRITING STOP"]},
/* a suspect turns round and questions you */
TURN:{
 countess:"And where were *you* at the {c}, darling?",butler:"If I may. Where were *you* at the {c}?",chef:"Where were YOU at the {c}? I didn't see you EAT it.",doctor:"Sorry. Where were *you* at the {c}? Sorry.",
 singer:"Your turn, honey. Where were *you* at the {c}?",novelist:"Twist! Where was the *detective* at the {c}?",champion:"My turn to ask. Where were *you* at the {c}?",boxer:"I hate to ask. Where were you at the {c}?"},
EXCUSE:[
 ["Asleep.","So was the Baron. They look at each other. They look at you."],["In the galley.","Everyone gasps. Miss Quince would like you to say it again, slower."],["I'm asking the questions.","Nobody is impressed, but the hat helps."],
 ["Under the table.","It's the only true thing said all night. Honesty: 25 points."],["I'd rather not say.","They all nod. It's that sort of train."],["Eating the evidence.","The chef is very moved. Honesty: 25 points."]],
CAT:["The cat is on the {c}. The cat does not care.","There's a cat on your evidence.","The cat has a theory. The theory is sitting here."],
BARONACCUSED:"You point at the victim. He snores. It's a strong defence.",

/* ---------- the notebook talks, first case only ---------- */
TEACH:{
 start:"Tap a square to ask a question. The guilty person was *alone in the galley* (the train kitchen), and *lies* about it.",
 one:"Each guest names *everyone* who was in the room with them.",
 row:"Now ask someone else about the *{c}*. Their answers may not match.",
 clash:"Look at the *{c}* row. Two of those answers cannot both be true. Tap both.",
 pair:"Here are two answers. Can both be true?",
 after:"One of those two is lying. Ask a third person to find out who.",
 alone:"Nobody saw {n} at the {c}. But this does not prove anything yet.",
 galley:"{n} *says* they were in the galley, so nobody was alone there. Nothing happened at the {c}.",
 done:"Are you sure? Then choose the guilty person."}
});
})();
