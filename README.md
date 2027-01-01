# No Such Thing

A bluffing game on a night train, for two people or a party of eight. Tell a true story or make one up, and catch your friends' lies.

Play: https://nosuchthing.vercel.app/

Current version: 4.45. Every update is listed in [CHANGELOG.md](CHANGELOG.md).

## Modes

### No Such Thing (original mode)

Someone tells you about something odd. Is it real, or did they make it up? Then it's your turn to lie.

- **Play a friend online:** one invite link, no sign-up. Play live, or one turn at a time: waiting games are under Unfinished Business (later.js)
- **1v1 vs computer** and **1v1 on one phone**

Pick what a match is about: India, History, Movies, Money, Places, Wild things, India pop culture, Indian memes or Anime, or a mix of everything.

### Party

3 to 8 friends, each on their own phone, with one link. One person tells a story, someone asks a question, and everyone else votes in secret. A right guess is 2 points. The teller gets 2 for each wrong guess, and 3 more if everyone is wrong. There is a group chat the whole time, and a podium with awards at the end. If someone leaves, the game goes on, and the same link brings them back to their seat. The host can fill empty seats with AI players in the lobby. They run on the host's phone, with no AI service.

### Pro mode

No true stories are given. Everyone types their own, true or a lie, up to 140 letters. For a friend by link, a party, or two people on one phone. Anyone stuck for a lie can borrow one and change it.

### Crowd Brain

A quick quiz for two. Both players see an easy question and six answers, and tap the one they think most people would say. Seven questions, closest to the crowd wins. By link, with a stranger, or against the computer. The order of the answers is written by us, not taken from a survey. The questions are in `cars/crowd/data.js`.

### Rare Find

A question with many correct answers, like "Name a river that flows in India". You type one, and rarer answers get more points. Five new questions every day, the same for everyone, or 1v1 by link, where the same answer from both players is worth nothing. We decided how rare each answer is; it is not a count of what players typed. The questions and answers are in `cars/rare/data.js`.

### He Said "K"

A text quiz for two. Both players see who sent a message, what happened before, and the message, like "ok fine do whatever" or "Haan theek hai, tum jao". They tap what it really means, and if both are right, the faster player gets more points. Seven texts, Hindi and English in turn, with English below the Hindi. By link, with a stranger, or against the computer. We decided the meanings; they are only our opinion. The texts are in `cars/texts/data.js`.

### Next Station

A race by links, against a friend, a stranger or the computer. You start on one page and get to another by tapping the links in the text. Five races of up to three minutes. In races 2 and 4 each player has three tricks to slow the other down, and in races 3 and 5 one player chooses the start and the other chooses the target. The first to arrive wins, or the player who is closer when time ends. The pages are short pieces of English Wikipedia articles, chosen by us, with some paragraphs of our own, and kept in `cars/race/pages.js`, so the game never contacts Wikipedia. That file, and only that file, is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The targets are in `cars/race/data.js`, and the game deals the races from them.

### Secret Country

A race on the globe, against a friend, a stranger or the computer. Both players look for the same secret country. You type a country, and its colour on the globe and a number of km show how close it is. The first to find the secret country wins the round, or the player with the closer guess after two minutes. After one minute both players see the first letter. Five rounds. All 196 countries can be guessed, but very small and less known ones are never the secret. The distance is between the nearest borders, and it is not exact, because the shapes are simplified. The map is in `cars/globe/map.js`. It is made from [Natural Earth](https://www.naturalearthdata.com/) (public domain), in its version with the borders as India draws them.

### Three Liars

A new puzzle every day, the same for everyone. Six passengers, three are lying, and you have four tries to name all three. Solving it earns stars, coins and a longer streak, and the stars fill in a monthly postcard.

### Play a stranger

A queue that pairs you with whoever is waiting, for Dead Man's Dice or Face the Music, with a live count of who's on.

### Other carriages

Solo ride, The Last Course, Not Them and Walk the train are off the menus since 4.43. Their code is still here: the script tags of cars/supper and cars/sleeper were taken out of index.html.

| Carriage | What it is |
|---|---|
| No Such Thing | The original mode |
| Dead Man's Dice | A western bluffing game with a stare-down, solo or online |
| Face the Music | A rhythm battle of faces, solo or online. When the light turns red, lie |
| Blind Date Express | Speed dates with people who are secretly something else |

On your turn you can tell the true story you're dealt, tell your own true one, or make one up. If your friend doubts your own true story, they can look it up and dispute it once per match.

In 1v1 against the computer or a friend online, emotes make your character act out a face on the other player's screen, and the Game and Chat tabs change the main window between the game and a chat. The chat has ready-made lines for teasing each other about the stories.

How to play on the menu opens a practice round of about a minute with Nana Pell. Before every game a short card explains how it works, and an online match or a match against the computer opens with a 16-second scene, with a storm and a dark corridor, in which the two players meet on the train. A tap skips it.

Playing earns coins, which buy looks in the luggage shop: hats, glasses, window views, faces and stamps. Nothing in the shop helps you win.

Each player has a card with their name, character, numbers and past games against each person. It is stored only in their own browser, together with coins and streaks, and a code can carry it all to another phone.

## Files

There is no build step. Everything is plain HTML, CSS and JavaScript.

| File | What it holds |
|---|---|
| `index.html` | The page and its styles |
| `stories.js` | Every true and invented story, and the topics. Add new stories at the end of a list, then add a line to `SETS` in `liars.js` so the daily puzzle picks them up from a later day, and to `POOL` in `train.js` so old challenge links stay the same |
| `train.js` | The train, the characters, animation and sound |
| `guests.js` | The six younger characters. Only people play them, never the computer |
| `scenery.js` | The places outside the window and how they change |
| `music.js` | The band, played live by the browser. No audio files |
| `tune-menu.js` | The main menu music, Full Steam and Midnight to Mumbai |
| `tune-ride.js` | Plays the two recorded tracks in `music/` while you play, and says which game gets which. Made with VSCO 2 Community Edition samples (CC0) |
| `duel.js` | Menus, turns, points and the computer rivals |
| `pro.js` | Pro mode: its menu, the box for typing a story, and the ready-made lies |
| `net.js` | Invite links and the live online match |
| `codes.js` | Join codes: the box on the menu, making a code, and finding the match or party behind it |
| `next.js` | The Change game button on the end screens, and how two players online agree on the next game |
| `card.js` | The player card, past games and moving them to another phone |
| `emo-sound.js` | The sound of each emote, made by the browser. No audio files |
| `chat.js` | Emotes, the Game and Chat tabs, the ready-made lines, and how the computer rivals answer back |
| `menu.js` | More games: every game sorted by who you play with, the drop-down for choosing a game, and the folded topic and rounds |
| `lobby.js` | The live count and the queue for playing a stranger |
| `bots.js` | The AI players: the strangers who join when no real person comes, how they play each game, and the ones the host adds to a party |
| `taps.js` | No Such Thing between strangers: every story, question and answer is picked from a list, so nobody types |
| `how.js` | The instruction card for every game |
| `tut.js` | The practice round for new players, and the sign that points at the window |
| `coins.js` | Coins, the shop, hats and glasses, and the monthly postcard |
| `liars.js` | Three Liars, the daily puzzle, and its streak |
| `cut.js` | The scene before a match |
| `join.js` | The 10-second how-to-play scene for somebody who opens a link, and the 15-second scene with an I'm ready button before a new mode starts |
| `party.js` | Party mode: the room, the turns, the votes, the group scene, and the how-to-play scene before the first game |
| `voice/` | The voice in the party how-to-play scene. Made with Kokoro, an open text-to-speech model (Apache 2.0) |
| `voice.js` | Voice chat in online matches and parties |
| `party-chat.js` | The group chat of a party: messages, bubbles, reactions and one-tap lines |
| `versions.js` | The list of versions shown on the player card |
| `cars.js` | The toolkit the five carriages are built with |
| `cars/` | One folder per carriage: writing, rules, art, sound and flow |
| `discord.js`, `call.js` | Only inside Discord: the frame, and playing with the people in your call |
| `discord/` | Discord's own kit and the fonts, used only there |
| `api/line.mjs` | The line to the relays for Discord, on Vercel |
| `start.js` | Starts the game |
| `card.jpg` | The picture shown when the link is shared |
| `CHANGELOG.md` | What changed in every version |

## How online play works

The two browsers exchange messages through free public MQTT relays. Every message is encrypted with a key made from the part of the invite link after the `#`, which is never sent to any server. The relays are meant for testing and come with no uptime promise, so a busy game should move to its own server: change `RELAYS` in `net.js`.

The live count and the queue use one shared public channel on the same relays. It carries only throwaway ids. Two people who are paired work out a private key between themselves, and never see each other's names or any typed text, only ready-made lines. They can talk by voice only if both say yes.

Voice chat uses WebRTC, straight between the phones, with no server in the middle. Each phone learns its own address from the free STUN services of Cloudflare and Google, and the two swap addresses over the encrypted relay channel. There is no TURN server, so a few pairs of networks can't connect. To fix that, add one to `ICE` in `voice.js`. Voice starts only when both players have turned it on. It is not offered with AI players, or inside Discord, which does not support WebRTC and has its own calls.

## Inside Discord

Discord shows the game in a frame at `(app id).discordsays.com`, and every address goes through Discord's proxy. The Discord app needs two URL mappings, in this order:

| Prefix | Target |
|---|---|
| `/relay` | `mqtt.eclipseprojects.io` |
| `/` | `nosuchthing.vercel.app` |

No secret, bot or login is needed. The game connects through `api/line.mjs` on Vercel, which counts toward the Vercel plan's limits while somebody is connected. `/relay` is the backup: it is free, but its relay was down on 2026-12-27. Until Discord verifies the app, only its owner, team and invited testers can open it.
