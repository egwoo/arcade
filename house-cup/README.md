# The House Cup

Harry Potter trivia for one shared screen. In landscape it is a fixed stage scaled to fill a TV or laptop with no scrolling; a phone held upright gets its own layout. An unofficial fan game; every drawing and the tune were made for it.

- `questions.js`: the questions, all from the novels, each with its chapter. Rows are `[points, question, answer, [three wrong answers], source, extra line]`. Add new rows at the end of a room: saved games remember seen questions by position. The points value is how hard a question is; `LEVELS` in `rules.js` decides which ones each difficulty puts under each seal.
- `rules.js`: scoring, turns, stealing and the Sorting Hat. No drawing code.
- `game.js`, `art.js`, `sound.js`, `style.css`: screens, SVG art, synthesized sound.
- Test: `node house-cup/test/rules.test.cjs`
