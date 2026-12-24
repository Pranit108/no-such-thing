# No Such Thing

A 1v1 bluffing game on a night train. Tell a true story or make one up, and catch your friend's lies.

Play: https://pranit108.github.io/no-such-thing/

## Modes

- **Play a friend online:** one invite link, no sign-up
- **Solo ride:** five strangers, some of them lying
- **1v1 vs computer** and **1v1 on one phone**

On your turn you can tell the true story you're dealt, tell your own true one, or make one up. If your friend doubts your own true story, they can look it up and dispute it once per match.

In 1v1 against the computer or a friend online, emotes make your character act out a face on the other player's screen, and there is a small chat window.

## Files

There is no build step. Everything is plain HTML, CSS and JavaScript.

| File | What it holds |
|---|---|
| `index.html` | The page and its styles |
| `stories.js` | Every true and invented story. Add new ones here |
| `train.js` | The train, the characters, animation and sound |
| `duel.js` | Menus, turns, points and the computer rivals |
| `net.js` | Invite links and the live online match |
| `chat.js` | Emotes, chat, and how the computer rivals answer back |
| `start.js` | Starts the game |
| `card.jpg` | The picture shown when the link is shared |

## How online play works

The two browsers exchange messages through free public MQTT relays. Every message is encrypted with a key made from the part of the invite link after the `#`, which is never sent to any server. The relays are meant for testing and come with no uptime promise, so a busy game should move to its own server: change `RELAYS` in `net.js`.
