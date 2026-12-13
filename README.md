# roguelike-deckbuilder-game-20261212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bowxxx/roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bowxxx/roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty
["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## MOONMAIL EXPRESS — the night train to the Moon

You are Pip, courier on the sky-train that carries the Moon's letters.
Fifteen stations stand between you and the Eclipse Terminus, and every
one of them wants a toll: storm sprites, toll golems, a runaway kettle,
and at the end of the line, the Eclipse Postmaster himself.

- **A deck you build letter by letter** — 28 original cards (Wax Stamps,
  Comet Post, the Golden Sorting Key…), each upgradeable, drafted one
  reward at a time from fights, elites, the Night Market and strange
  platforms. Exhaust, Retain, Powers, curses: the whole grammar.
- **Intents you can plan around** — every enemy telegraphs its next move
  in a bubble over its head: attack damage (×hits), Block, buffs, and
  Weak/Vulnerable debuffs, updated live as statuses change.
- **A map that ends the run** — a branching sky-route of 15 floors:
  Storm Stops, Elite Sidings, Warm Waiting Rooms (heal or upgrade),
  Night Markets, Lost Luggage and story events, all converging on the
  boss. Every seed draws a new route.
- **Depth that compounds** — 8 relics, Strength/Dexterity/Poison builds,
  card removal, gold economy, elites with relic drops, and a boss with
  six intents and orbiting letters.
- **Feel** — a fanned hand that lifts on hover, click-card-then-target
  play, damage numbers, screen-shake flashes, procedural WebAudio
  chimes and stamp thumps. No files, no network, no libraries.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

Controls: click a card, then click its target; number keys 1–9 select
cards; E or Enter ends the turn; Esc cancels; M mutes.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library, unchanged from the kit.

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
