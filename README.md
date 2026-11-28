# Cranberry Run

[![Make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/belavu0000/cranberry-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![Reward](https://make.fun/badge/turkey-run-game-01/belavu0000/cranberry-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Cranberry Run is an original offline arcade game made for the [Make.fun turkey run contest](https://make.fun/bounty/turkey-run-game-01). Guide a turkey through a dusk farmyard, dodging ovens and carving knives on the way to the woods.

## Play locally

Clone or download this repository, open `game/index.html` directly in Chrome, and select **Start escape**. No installation or network connection is needed to play. Use the arrow keys or drag on the track; reach 1,000 m before the farmer catches up. Use **Pause** and **Resume** to take a break.

## Create the entry dossier

With Node 22.18 or later and three or four gameplay screenshots in `screenshots/`, run `node main.ts` from the repository root. It copies the game and screenshots and writes the dossier to `/output`. Set `MAKEFUN_OUTPUT_DIR` to choose another destination. The dossier is built with the supplied `vendor/makefun-game.ts` library.

The source uses the [MIT license](LICENSE).
