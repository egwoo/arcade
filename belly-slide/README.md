# Belly Slide

A 3D phone game: tilt to steer a penguin down an endless icy chute.

Play: https://egwoo.github.io/arcade/belly-slide/ (on a computer, the arrow keys steer)

- Follow the fish, dodge rocks, snowmen, ice walls and rolling snowballs. Three lives.
- Tilt hard in the air to spin. Close calls, spins and smashes raise the multiplier (up to x5).
- 40 fish fill the meter: seven seconds of Super slide, which smashes everything and doubles points.
- Five stages of 450 m repeat, getting faster. Fish add up across runs and unlock hats. Progress is saved in the browser only.

## Code

- `tilt.js`: phone orientation to steering, and the motion permission. The tilt held during the countdown becomes straight ahead.
- `track.js`: what appears where, speed and difficulty. Every row leaves a reachable gap.
- `game.js`: rules, controls, screens. `world.js`: graphics. `sound.js`: music and effects, made in code.
- `config.js`: link, QR code and the silent clip that keeps the screen on.
- `three.min.js`: three.js 0.160.0 (MIT).
- After changing a script or the styles, raise its `?v=` number in `index.html` so phones fetch the new one.
- Tests: `node --test belly-slide/test/`. Add `#demo` to the link to watch it play itself.
