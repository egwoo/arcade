# Dead Level

A marble game for phones. Hold the phone flat like a tray and tip it to roll the marble. The courses are bigger than the screen.

- `index.html`, `style.css`: the page and its screens
- `world.js`: the eight courses and the physics, with no rendering. Courses are built from floors, ramps, curved land, bridges, lifts, sliders, launchers, sweeping arms, bumpers and crumbling tiles
- `input.js`: tilt sensor, dragging and arrow keys, all turned into one tilt vector
- `scene.js`, `sound.js`, `game.js`: drawing, sound, and the round itself
- `three.min.js`: three.js 0.180, MIT licensed (`three-LICENSE.txt`)

Raise the `?v=` numbers in `index.html` with each release, so phones do not mix old and new files.

Browsers only share the tilt sensor with pages served over HTTPS, so play it on the phone at https://egwoo.github.io/arcade/dead-level/. On a computer, open `index.html` and use the arrow keys or drag.

`node tests/bot.js` plays every course and fails if one cannot be finished. Run it after changing a course or the physics.
