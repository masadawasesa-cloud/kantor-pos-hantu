# kantor-pos-hantu

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/masadawasesa-cloud/kantor-pos-hantu/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/masadawasesa-cloud/kantor-pos-hantu/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**KANTOR POS HANTU — The Ghost Post Office.** A point-and-click night shift in a painted Indonesian post office for the dead: sort 6 letters into a wall of 12 brass cubbies before dawn, across three gouache storybook places — the sorting hall with its foggy graveyard window and brass desk bell, the moonlit graveyard beyond that window where Ibu Wulan waits at her gate and the Ferryman keeps the river steps, and the front porch at dawn where the whole village wakes. Pak Sidik — the ghost postmaster who *remembers* every misdelivery, pins the wrong letter to the wrong cubby where everyone can see it, and only points the way home when you come back to set it right.

![Cover — the night shift opens](screenshots/1-cover.jpg)

**The one rule.** Every letter has one address. Misdeliver it, and it waits forever. Read the graveyard stamp, match the cubby's name — and when one letter's address is fogged over, do not guess: keep it safe, read it by lantern light at the window, and ring its name back on the brass bell, short — long — short.

**How to play.** Mouse only, one click walks Miko *and* works in the same motion. Three hotspots: the **cubby wall** (deliver a letter, or take a misdelivered one back), the **sorting desk** (the letter tray and the brass bell — press and hold for a long ring), and the **graveyard window** (hold the mini lantern to a fogged address — or step out through it to the graveyard gate, and step back in when you are ready). The front door stays barred until the shift is done; then everyone gathers on the porch. The satchel holds exactly two objects: the **mini lantern** and the **brass stamp**. Pak Sidik has three poses — idle, pinning your mistake to the wrong cubby, and pointing at the right one — and the ending he gives you depends on what he remembers: a clean shift, a kept letter, or an error set right properly. Misdeliver Ibu Wulan's letter and she will not come inside: she waits at the graveyard gate, and you go out to her before the letter can be taken back.

**The letters.** Six tonight: a husband's harvest letter to Ibu Wulan, a promise about the village monument, a grandmother's recipe for little Rara, one letter for two twin cubbies, an anonymous fogged apology whose address is a bell rhythm, and Pak Sidik's own letter in the NOT YET drawer, which opens only when every other letter is home. At dawn the twins Suro & Sari receive their letters on the porch, Rara stands by Pak Gembus's loaded cart, and the Ferryman — who ferries the ones who waited too long — watches from his river steps all night.

**Tech.** Plain static files — `game/index.html` plus ES modules, no build step, no network requests. All art is hand-painted gouache (three painted backdrops, painted character portraits on canvas with baked glow sprites, sine-driven fog and lantern flicker — no per-frame shadowBlur, no Math.random). Sound is synthesised WebAudio: the bell, the home chime, the cold sting. Source layout, one job per file: `state.js` (the shift's facts), `letters.js` (the six letters), `cubbies.js` (the twelve cubbies), `memory.js` (Pak Sidik's memory state machine and poses), `dialogue.js` (the conversation as a data graph), `bell.js` (the short–long–short rhythm puzzle), `inventory.js` (the two-object satchel), `characters.js` (the painted cast), `scene.js` (the painted room), `engine.js` (input, walking, cursor, the night's events), `shots.js` (the staged, reproducible screenshot scenes behind `?shot=cover|memory|bell|dawn`), `main.js` (boot and frame loop).

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Hand-in (copies the game to the output folder and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ms25r9wb&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
