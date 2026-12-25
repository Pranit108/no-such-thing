# No Such Thing

A 1v1 bluffing game on a night train. Tell a true story or make one up, and catch your friend's lies.

Play: https://pranit108.github.io/no-such-thing/

Current version: 3.1. Every update is listed in [CHANGELOG.md](CHANGELOG.md).

## Modes

### No Such Thing (original mode)

Someone tells you about something odd. Is it real, or did they make it up? Then it's your turn to lie.

- **Play a friend online:** one invite link, no sign-up
- **Solo ride:** five strangers, some of them lying. Send a friend the exact same ride to beat
- **1v1 vs computer** and **1v1 on one phone**

Pick what a match is about: India, History, Movies, Money, Places or Wild things, or a mix of everything.

### Three Liars

A new puzzle every day, the same for everyone. Six passengers, three are lying, and you have four tries to name all three. Solving it earns stars, coins and a longer streak, and the stars fill in a monthly postcard.

### Play a stranger

A queue that pairs you with whoever is waiting, for Dead Man's Dice or Face the Music, with a live count of who's on.

### Walk the train

| Carriage | What it is |
|---|---|
| No Such Thing | The original mode |
| The Last Course | A murder mystery. Find two stories that can't both be true |
| Not Them | Horror. After each tunnel, is that still the same person? |
| Dead Man's Dice | A western bluffing game with a stare-down, solo or online |
| Face the Music | A rhythm battle of faces, solo or online. When the light turns red, lie |
| Blind Date Express | Speed dates with people who are secretly something else |

On your turn you can tell the true story you're dealt, tell your own true one, or make one up. If your friend doubts your own true story, they can look it up and dispute it once per match.

In 1v1 against the computer or a friend online, emotes make your character act out a face on the other player's screen, and there is a notepad on the table for passing notes.

Before every game a short card explains how it works, and an online match or a match against the computer opens with a five-second scene in which the two players meet on the train.

Playing earns coins, which buy looks in the luggage shop: hats, glasses, window views, faces and stamps. Nothing in the shop helps you win.

Each player has a card with their name, character, numbers and past games against each person. It is stored only in their own browser, together with coins and streaks, and a code can carry it all to another phone.

## Files

There is no build step. Everything is plain HTML, CSS and JavaScript.

| File | What it holds |
|---|---|
| `index.html` | The page and its styles |
| `stories.js` | Every true and invented story, and the topics. Add new stories at the end of a list, then add a line to `SETS` in `liars.js` so the daily puzzle picks them up from a later day |
| `train.js` | The train, the characters, animation and sound |
| `scenery.js` | The places outside the window and how they change |
| `music.js` | The band, played live by the browser. No audio files |
| `duel.js` | Menus, turns, points and the computer rivals |
| `net.js` | Invite links and the live online match |
| `card.js` | The player card, past games and moving them to another phone |
| `chat.js` | Emotes, the notepad, and how the computer rivals answer back |
| `lobby.js` | The live count and the queue for playing a stranger |
| `how.js` | The instruction card for every game |
| `coins.js` | Coins, the shop, hats and glasses, and the monthly postcard |
| `liars.js` | Three Liars, the daily puzzle, and its streak |
| `cut.js` | The scene before a match |
| `versions.js` | The list of versions shown on the player card |
| `cars.js` | The toolkit the five carriages are built with |
| `cars/` | One folder per carriage: writing, rules, art, sound and flow |
| `start.js` | Starts the game |
| `card.jpg` | The picture shown when the link is shared |
| `CHANGELOG.md` | What changed in every version |

## How online play works

The two browsers exchange messages through free public MQTT relays. Every message is encrypted with a key made from the part of the invite link after the `#`, which is never sent to any server. The relays are meant for testing and come with no uptime promise, so a busy game should move to its own server: change `RELAYS` in `net.js`.

The live count and the queue use one shared public channel on the same relays. It carries only throwaway ids. Two people who are paired work out a private key between themselves, and never see each other's names or any typed text, only ready-made lines.
