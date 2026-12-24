const Cabaret={};
{
/* ===================== FACE THE MUSIC: what the three of us agree on =====================
 Faces: 0 laugh, 1 cry, 2 love, 3 rage. The opposite of f is f^1 (laugh-cry, love-rage).
        4 = a sneeze, 5 = "any face you like" (solo). A voice or a picture that doesn't know 4 or 5 may ignore them.
 by:    0 = you (the player), 1 = the rival or the friend.

 FOR THE COMPOSER
  I read your header in sound.js: good, your plan letters (I C A B E) are what I use. THE PLANS ARE IN ACTS[i].plan BELOW, please take
   them from there (Cabaret.ACTS[i].plan). Before an act I also write Cabaret.songs[i].plan and .bars, so read them inside bar(), not
   once when the file loads. Your bpm is the law, I read it from Cabaret.songs[i].bpm.
  play.js runs its own clock and does NOT call Cabaret.play(): I call musicSwap with your make() wrapped, bar 0 starts exactly when the
   act starts, and bar(i,time) gets called for i=0,1,2... Bar 1 is the count-in (I call sfx.tick on its 4 beats).
   Please read the beat length from Cabaret.S.spb inside bar() when Cabaret.S exists (seconds per beat): in one wild card the band
   speeds up by a tenth for the last rounds. If your song does this, set flex:true on it, otherwise I skip that wild card for it.
  swing (on the song): where the off-beat sits inside a beat, .5 (straight, default) to .66. Faces are sung on exactly that off-beat.
  Online I loop: plan "I" then calls and answers as they come, ask Cabaret.at(bar) for {phase:"intro|count|break|call|answer|out",light}.
  Live things a song may read when a bar is scheduled: Cabaret.S.band 0..4 (how awake the band is: 0 bass and piano,
   1 drums, 2 brass, 3 backing singers, 4 the whole audience), Cabaret.S.key (semitones to add, goes to 1 or 2 in the last
   round if the crowd loves you), Cabaret.S.phase, Cabaret.S.light.
  Cabaret.voice(face,by,at,secs,act): "at" is an absolute audio time (A.currentTime scale), may be right now. Add S.key.
  sfx: clap(at) on beats 2 and 4 when the band is at 4, tick(at) count-in and tap-along, light(kind) kind = white|red|gold|black|all,
   cheer() boo() hook() sneeze() heckle() confetti() star(). Missing ones are skipped.
 FOR THE ARTIST
  Cabaret.S is the state. Extra fields: S.lead 0|1|-1 who is singing now (put the spotlight on them), S.spb seconds per beat,
   S.pulse 1..0 falls after every beat, S.band 0..4, S.key, S.wild (name of the wild card running, or ""), S.hit={at,hit,face} last
   judgement ("perfect|good|late|miss"), S.hook={at,who:0|1} someone is being dragged off, S.heckle={at,text,face} the heckler shouts
   (draw a bubble from the audience), S.confetti=clock time it was fired, S.dark 0..1 how black the blackout is, S.lights=["white","red"...]
   one per note when all lights are on, S.solo true while the stage is yours alone, S.stage "solo|net", S.cal true in the tap-along.
  play.js draws nothing over scene() except bits(g,dt), so scene() must not call bits(). The track, the pads, the words Perfect/Good
   and the name of the light are in the ticket. The light must also be readable in the picture by shape: white circle, red crossed
   arrows, gold arrow to the left, black ear.
  Keep the lower 40 units free of anything important. In online play the note pad covers the lower right corner.
  Expressions looked for (EMO names; the ordinary laugh, cry, love, angry are used until they exist): cabaret_laugh, cabaret_cry,
   cabaret_love, cabaret_rage (big singing faces that snap into place), cabaret_sneeze, cabaret_hooked, cabaret_bow, cabaret_jealous,
   cabaret_wow, cabaret_fluff (got it wrong), cabaret_heckled. MOODS: cabaret_sing (waiting to sing, grooving), cabaret_hear (listening
   hard to the other one), cabaret_proud, cabaret_beaten.
  cast keys: swing, tango, disco, city, finale. Optional: heckler.
 ========================================================================================== */
const FACES=[
 {id:"laugh",name:"Laugh",say:"HA",key:"D",c:"#ffc52e",d:"#c77a00",emo:"laugh"},
 {id:"cry",name:"Cry",say:"WAH",key:"F",c:"#5cc8ff",d:"#1267a8",emo:"cry"},
 {id:"love",name:"Love",say:"OOH",key:"J",c:"#ff7fb2",d:"#c0215f",emo:"love"},
 {id:"rage",name:"Rage",say:"GRR",key:"K",c:"#ff5a3c",d:"#9c1a10",emo:"angry"},
 {id:"sneeze",name:"Sneeze",say:"CHOO",key:"",c:"#a9e26a",d:"#3f7a1c",emo:"shock"},
 {id:"any",name:"Anything",say:"?",key:"",c:"#ffffff",d:"#6b4a86",emo:"laugh"}];
/* head: the word on the sign. sub: what it means, always on screen while it matters */
const LIGHTS={
 white:{n:"White light",head:"Copy",sub:"Same faces",c:"#fff6e0",ink:"#2b0f3a"},
 red:{n:"Red light",head:"Lie",sub:"Play the opposite",c:"#c8102e",ink:"#fff"},
 gold:{n:"Gold light",head:"Backwards",sub:"Last one first",c:"#ffc52e",ink:"#2b0f3a"},
 black:{n:"Blackout",head:"Listen",sub:"Ears only",c:"#12091c",ink:"#fff"},
 all:{n:"Every light",head:"Everything",sub:"Copy, lie, copy, lie",c:"#5a2bd6",ink:"#fff"}};
/* ch: which regular stands in until the artist's cast is here */
const ACTS=[
 {key:"swing",name:"Buddy Brass",style:"Electro-swing",bpm:126,plan:"IICACABBCACACCAACCAAEE",ch:4,
  hello:["Forty years in show business. *Thirty-nine* in this suit.","They told me to retire. I told the band to play *louder*."],
  yes:["Hey, not bad.","My mother clapped.","The trumpet likes you.","Kid's got a face."],
  no:["Was that jazz?","The drummer is crying.","I've heard doors with more rhythm.","We can fix that in the mix."],
  bye:["You're a natural. *Unnaturally* so.","Take my star. It was squeaking anyway."],lose:"Shame. The suit likes you."},
 {key:"tango",name:"Carmina Noche",style:"Tango",bpm:114,plan:"IICACACCAABBCCAACCAAEE",ch:1,
  hello:["I have broken eleven hearts and *one* piano.","Look at me. Now *lie* to me."],
  yes:["Again. Slower. No, faster.","I felt something. Indigestion?","Dangerous.","My eyebrow approves."],
  no:["My ex danced like that.","You lie like a tax form.","I am looking at the door now.","The rose has wilted."],
  bye:["You lie beautifully. *Never* write to me.","Take the star. Leave the rose."],lose:"I forgive you. I will also tell everyone."},
 {key:"disco",name:"Glitter Gus",style:"Disco",bpm:118,plan:"IICACACCAABBCACCAACCAAEE",ch:2,
  hello:["The floor lights up. So does my *knee*, when it rains.","I have glitter in places I have never *been*."],
  yes:["That sparkled.","The mirror ball winked at you.","Groovy. Do people still say groovy?","My moustache is dancing."],
  no:["Careful, the floor is judging.","You dance like luggage.","My sequins fell off.","Even the fog left."],
  bye:["You shine, friend. *Wash* it off before Tuesday.","Star's yours. The glitter is *also* yours. Forever."],lose:"It's fine. The glitter never leaves you."},
 {key:"city",name:"Neon Yuki",style:"City pop",bpm:106,plan:"IICACACCAABBCACCAACAEE",ch:3,
  hello:["I've missed my last train four hundred times. *On purpose*.","This song is about rain. They are *all* about rain."],
  yes:["Cool. That's my highest word.","The vending machine lit up.","I'd miss a train for that.","Quietly excellent."],
  no:["That was somebody else's song.","The rain stopped listening.","I'll pretend my headphones slipped.","Hm. Bold."],
  bye:["I'd give you my umbrella. I'm giving you a *star*.","Good show. I almost *smiled*."],lose:"The last train is now. Run."},
 {key:"finale",name:"The Impresario",style:"Big band",bpm:138,plan:"IICACACCAACCAABBCCAACCAAEE",ch:5,
  hello:["I built this stage. I also built the *trapdoor*.","Four stars trusted you. I trust *nobody*. Maestro."],
  yes:["Hmph.","The balcony is standing.","I may have to pay you.","Who taught you that?"],
  no:["I can hear the hook warming up.","Refunds. I smell refunds.","My lawyer yawned.","The balcony is leaving."],
  bye:["In forty years I never gave this star away. It was *glued* on.","The stage is yours. So is the *rent*."],lose:"And that is why there's a hook."}];
const WILD={
 sneeze:{head:"Bless you",sub:"Copy the sneeze too. Any pad"},
 steal:{head:"Thief",sub:"That's your last answer, stolen"},
 heckler:{head:"Heckler",sub:"Don't listen to row three"},
 fast:{head:"Faster",sub:"The band had coffee"},
 solo:{head:"Take it",sub:"Any face, on the beat"}};
Object.assign(Cabaret,{FACES,LIGHTS,ACTS,WILD,
 HECKLE:[["LAUGH!",0],["CRY!",1],["LOVE!",2],["RAGE!",3]],
 HECKLED:["Row three has gone home.","Row three wants your autograph.","Row three is thinking about life."],
 HOOKED:["They hooked you. You came back in through the window.","The hook got you. The coat rack let you go."]});
}
