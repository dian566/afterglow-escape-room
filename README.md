# AFTERGLOW — one room, two lights, three locks

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/dian566/afterglow-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/dian566/afterglow-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room game built for the [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600) "Make the best escape room game" bounty.

Room 13 of the Hotel Mirage is chained shut and the storm sea is heaving against the porthole.
In lamplight it is one room; under the violet UV torch it is another — glowing ink over the
bookshelf, footprints across the rug, a warning by the safe. Three locks chain together:
symbol dials on the desk drawer, a fuse that wakes the safe's keypad, and a brass key plus
the door chain. Every wrong code raises the floodwater by 30 cm.

## Play

Open `game/index.html` in a desktop browser (no network, no build step), or serve the folder:

```sh
python3 -m http.server --directory game
```

Click hotspots to examine and use. `U` toggles the UV torch, `H` asks for a hint,
`Esc` closes a close-up, digits type into the keypad.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output and writes
`dossier.json` with the vendored make.fun library. MIT licensed.
