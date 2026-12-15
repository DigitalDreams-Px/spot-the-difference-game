[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/DigitalDreams-Px/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/DigitalDreams-Px/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# 🔍 Double Take — Spot the Difference

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Two near-identical pictures sit side by side. Eight sneaky changes hide in
each scene — a pink sun, a missing seagull, a cat that changed colour.
Click either picture to ring a difference on **both** sides, and watch the
big counter tick down: **5 TO FIND… 4 TO FIND…**

## The three scenes

1. **Harbour at Dawn** — boats, a lighthouse and one very smug seagull.
2. **Market Lane** — fruit stalls, lanterns and a cat who owns the street.
3. **Garden Tea Party** — tea for two, and eight things quietly wrong.

Every scene is original procedural artwork drawn in code (canvas), with
synthesised WebAudio sounds. No image or audio files, no network requests.

## How to play

- **Mouse:** click a difference in either picture.
- **Keyboard:** arrow keys / WASD move the crosshair, Tab switches picture,
  Enter marks a guess.
- **H** — hint (pulsing ring, −50 pts, 3 per level)
- **Z** — magnifier that follows the mouse
- **P** — pause · **M** — mute · **1–3** — pick a scene on the title screen

Scoring: 100 pts per find, +20 per streak step, −25 per wrong click
(five mistakes ends the level), −50 per hint, plus a time bonus.
Best scores are kept in `localStorage`.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts   # build the submission dossier
```

Static files only: `game/index.html` plays offline in a desktop browser.
MIT licensed.
