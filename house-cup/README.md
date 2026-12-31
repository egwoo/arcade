# The House Cup

Harry Potter trivia for one shared screen. In landscape it is a fixed stage scaled to fill a TV or laptop with no scrolling; a phone held upright gets its own layout. An unofficial fan game; every drawing and the tune were made for it.

- `questions.js`: the questions, all from the novels, each with its chapter. Rows are `[points, question, answer, [three wrong answers], source, extra line]`. Add new rows at the end of a room: saved games remember seen questions by position. The points value is how hard a question is; `LEVELS` in `rules.js` decides which ones each difficulty puts under each seal.
- `rules.js`: scoring, turns, stealing and the Sorting Hat. No drawing code. A player whose crest was taken off (`p.was`) is never sorted straight back into the same house.
- Handicaps: each player has a year (`p.y`); there is no overall difficulty. The answering player's year picks the shelf in `LEVELS`; the seal's points don't change. Older houses earn 5 for stealing from a younger player, and the Age Line halves what a leading older house may risk at the Goblet.
- `game.js`, `art.js`, `sound.js`, `style.css`: screens, SVG art, synthesized sound.
- `world/`: the 3D castle, Great Hall, Patronuses, Hat, Snitch, Goblet and Cup, all built in code with three.js. `world.js` is the built file the page loads; `game.js` calls it through `window.WORLD` and the game still plays on the drawn scenes when it's missing (no WebGL, a very slow device, or reduced motion). After changing `world/`, rebuild from this folder with three 0.188 and esbuild installed: `npx esbuild world/main.js --bundle --minify --format=iife --target=es2020 --outfile=world.js`. Add `?debug3d` to the address for `W3.hold()` and `W3.step(seconds)`, which stop the clock for stills.
- Test: `node house-cup/test/rules.test.cjs`
