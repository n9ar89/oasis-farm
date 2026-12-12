# tools

Build and test helpers for the game. `index.html` in the repo root is the game (the iPhone build); everything else is generated from it.

| Command | What it does |
|---|---|
| `sh tools/run-tests.sh` | Runs every check in `tools/tests/` on `index.html` (English and Arabic test copies). Prints one line per file; exits non-zero on any failure. Takes several minutes. |
| `sh tools/lint.sh` | ESLint 9 on the game code. Expect 0 problems (since v92). |
| `python3 tools/mktest.py index.html DIR` | Writes `DIR/test-en.html` and `DIR/test-ar.html`: the game plus test hooks (`window.__T`, `window.__R`); the Arabic copy is forced to Arabic. |
| `python3 tools/mkoffline.py index.html OUT.html` | The one-file offline copy (no app tags, no service worker). |
| `python3 tools/mkiphone.py OFFLINE.html index.html` | The reverse: offline copy back to the iPhone build. |

Tests (`tools/tests/`, Playwright with Chromium, run as `node tools/tests/X.js /absolute/path/test-en.html`):

- `game.js`: the main suite, 123 checks in English (farming, tools, quests, animals, pasture, sickness, fishing, friends, marriage, rooms, the v94 hot spring).
- `arabic.js`: opens every dialog and button in Arabic; fails on English left behind or page errors (use `test-ar.html`).
- `save-load.js`: save files: real saves load back, crafted or broken ones are refused or recoverable.
- `quest-rewards.js`, `quest1-seeds.js`, `weather.js`, `sickness.js`, `marker.js`: the rules added in v83 to v87.
- `talk.js` (v90): greeting by name and hearts, weather and time-of-day lines, gift points and remembered likes, bag sections with prices, quest bars, controls per device, the phone layout.
- `cave.js` (v91–v98): the cave mouth on the beach, digging with the hoe (a find is held up over the head for 1 s, a dug tile looks tilled), stairs by the 12th dig, saved floors and quest 18, finds by depth (ores only since v96, money bags, one sidr berry per 10 floors, rare ores for quest 19), old saves (iron becomes silver, stones and old things are sold), the floor-10 lake (drinking, fishing, the lake king needs the strong rod), hoe upgrade needing ore (since v98 Bu Nasser keeps it 3 days).
- `berries.js` (v97): energy as in Back to Nature: 5 hearts at the start, 10 sidr berries of half a heart each (by the cave rocks, the sidr by the hot spring, the falaj after 5 crops, Abu Salem on Thursdays, Noura and Bu Yousef at 5 hearts, 1001 items shipped, a winter sea catch, one in each half of the cave), 10 hearts with all, quests pay money instead of hearts, old saves.
- `tools.js` (v98): tool upgrades as in Back to Nature: copper, silver, gold, platinum for $1000/2000/3000/5000 and one ore each, experience (+0.5% a use, 100% a level, levels can be skipped), 3 days with Bu Nasser one tool at a time, holding A charges (hoe: a line of 1/2/3/4/6 plots; can: 1, 1×3, 2×3, 3×3, 5×3; energy 2/4/5/7/9) with white squares on the plots, quick tap, touch A, the can holds 100, the falaj fills at once, cave digs give experience, the free hoe present, old saves.
- `wood.js` (v99): as in Back to Nature, a free axe and sickle (upgraded at Bu Nasser like the hoe), 8 stumps, 20 branches and 30 weeds on a new field (old saves: on empty plots), the hoe cannot till them, a stump takes 6 chops for 6 wood (copper charged 3 swings, gold 1, platinum 1 uncharged), a branch 1 wood, the sickle cuts weeds and grass (grass only with it, into fodder; charged 3×3), 3–6 more after a sandstorm, buildings need wood (Bu Nasser sells it at $50), the milker ($2000) and clippers ($1800) from Abu Fahad, old saves.
- `service-worker.js`: serves the repo on localhost and checks that a new `sw.js` deletes only this game's old caches (`oasis-farm-*`), never another site's cache on the same address.

A new version: edit `index.html`, bump `const VERSION` and the cache name `C` in `sw.js`, run the tests, commit.
