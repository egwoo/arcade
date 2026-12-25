# The House Cup

Harry Potter trivia for one shared screen. In landscape it is a fixed stage scaled to fill a TV or laptop with no scrolling; a phone held upright gets its own layout. An unofficial fan game; every drawing and the tune were made for it.

- `questions.js`: the questions, all from the novels, each with its chapter. Rows are `[points, question, answer, [three wrong answers], source, extra line]`. Keep at least two per points value in each room.
- `rules.js`: scoring, turns, stealing and the Sorting Hat. No drawing code.
- `game.js`, `art.js`, `sound.js`, `style.css`: screens, SVG art, synthesized sound.
- Test: `node house-cup/test/rules.test.cjs`
