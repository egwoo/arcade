// Plays every course with a gentle, imperfect hand: node tests/bot.js
// Fails if any course cannot be finished, or a gem cannot be collected.
const W = require('../world.js');
const LIMIT = Math.sin((11 * Math.PI) / 180);   // never tilts more than 11 degrees
const LAG = 24;                                 // reacts 100 ms late

// Waypoints: [x, y, options]. fast: do not slow down; ride: board platform n and wait for the far side.
const ROUTES = {
  'Warm-Up': [[2.5, 2.5], [6.5, 2.5], [6.5, 6.9], [10.5, 6.9], [10.5, 2.5], [14.5, 2.5], [14.5, 15.5], [12, 15.5], [4, 15.5], [1.5, 15.5], [2.4, 19], [2.4, 22], [6, 22.5], [13.5, 22.8], [13.5, 23.5], [6, 22.5], [2.5, 22.8], [2.5, 29.8], [13, 30.5], [15.4, 31.4], [14, 34], [2.5, 35.5]],
  Switchback: [[2.5, 3], [9, 3], [15, 3], [15, 10.5], [13.5, 11.5], [7.2, 11.5], [2.5, 10.8], [1.6, 8.6], [2, 11], [3, 12.3], [3, 18.6], [9, 18.6], [14.5, 18.5], [14.5, 25.5], [16.9, 28], [13, 26], [1.8, 26]],
  'Bumper Falls': [[10.5, 2], [10.5, 7.5], [10.5, 8.8], [5.2, 9], [5.2, 14.9], [14, 15], [15.9, 9.1], [15.5, 14.9], [10.5, 15.3], [10.5, 16.8], [10.5, 17.4], [10.5, 19.2, { ride: 0 }], [10.5, 26], [13.5, 26.5], [26.5, 26.5, { fast: 1 }], [25.5, 29], [25.5, 36], [27.9, 38], [10, 37]],
  'The Long Way Down': [[2.5, 3], [15.5, 2.5], [15.5, 8.8], [20, 9], [20, 13.8], [15.5, 14], [14, 11], [9.5, 11], [1.8, 10.8], [2, 13], [2, 13.4], [2, 15.2, { ride: 0 }], [2, 23.6], [10.8, 23.2], [11.8, 21.9], [18.2, 21.8], [16.5, 25], [16.5, 27.5], [16.5, 38.5, { fast: 1 }], [13, 38.5], [2.5, 39], [2.5, 41], [2.5, 47], [3, 49.7], [7.5, 49.8], [8.5, 47], [12, 47], [18, 48.5]],
};

let bad = 0;
W.COURSES.forEach((c, index) => {
  let route = (ROUTES[c.name] || c.path.map((p) => [...p])).map((p) => [...p]);
  if (c.path) route = detours(c, route);
  const w = W.create(index), log = [], delay = [];
  let n = 0, stuck = 0;
  while (!w.done && w.time < 240) {
    const b = w.ball;
    const [gx, gy, o = {}] = route[n];
    let tx = 0, ty = 0, dx = gx - b.x, dy = gy - b.y;
    const plat = o.ride !== undefined ? w.plats[o.ride] : null;
    if (plat && !b.plat) {
      const home = Math.hypot(plat.x - plat.p.x, plat.y - plat.p.y) < 0.05 && ((w.time / plat.p.period) % 1 > 0.86 || (w.time / plat.p.period) % 1 < 0.02);
      if (!home && b.on && W.floorZ(c, b.x, b.y) > -99) { dx = route[n - 1][0] - b.x; dy = route[n - 1][1] - b.y; }
    } else if (plat && b.plat) {
      dx = plat.x + plat.p.w / 2 - b.x; dy = plat.y + plat.p.h / 2 - b.y;
      if (Math.hypot(plat.x - plat.p.x - plat.p.dx, plat.y - plat.p.y - plat.p.dy) < 0.05) n++;
    }
    const d = Math.hypot(dx, dy) || 1e-6, want = o.fast ? 12 : Math.min(3.6, d * 1.6);
    tx = ((dx / d) * want - b.vx) * 0.12; ty = ((dy / d) * want - b.vy) * 0.12;
    const m = Math.hypot(tx, ty);
    if (m > LIMIT) { tx *= LIMIT / m; ty *= LIMIT / m; }
    delay.push([tx, ty]);
    const [ux, uy] = delay.length > LAG ? delay.shift() : [0, 0];
    W.step(w, ux, uy);
    if (!plat && d < (c.path ? 0.45 : 0.5) && n < route.length - 1) { n++; stuck = 0; }
    stuck += W.DT;
    for (const e of w.events.splice(0)) {
      if (e.type === 'fall') log.push(`fell near ${b.x.toFixed(1)},${b.y.toFixed(1)} heading to ${route[n].slice(0, 2)}`);
      if (e.type === 'respawn') {   // go back to the waypoint nearest the respawn point
        let best = 0;
        for (let k = 0; k <= n; k++) if (Math.hypot(route[k][0] - w.respawn.x, route[k][1] - w.respawn.y) < 1.3) best = k;
        n = best;
      }
    }
    if (stuck > 40) { log.push(`stuck at ${b.x.toFixed(1)},${b.y.toFixed(1)} heading to ${route[n].slice(0, 2)}`); break; }
  }
  const gems = w.got.filter(Boolean).length;
  if (!w.done) bad++;
  const reach = c.path ? '' : gems < 3 ? ' (some gems missed)' : '';
  if (!c.path && gems < 3) bad++;
  if (c.path) {   // the bot runs straight to the goal here, so check on foot that each gem can be reached
    const cut = c.gems.filter((g) => detours(c, [[c.start.x, c.start.y], [g.x, g.y]]).length < 5).length;
    if (cut || c.gems.length !== 3) { bad++; log.push(`${cut} gems cut off`); }
  }
  console.log(`${w.done ? 'ok  ' : 'FAIL'} ${c.name}: ${w.time.toFixed(1)}s (par ${c.par}s), falls ${w.falls}, gems ${gems}/3${reach}`);
  log.slice(0, 6).forEach((l) => console.log('     ' + l));
});
process.exit(bad ? 1 : 0);

// In the labyrinth, aim for the floor beside each hole instead of the middle of the corridor.
function detours(c, pts) {
  const open = (x, y) => { const t = W.tileAt(c, x, y); return t && !t.wall; };
  const cells = [], key = (x, y) => y * c.w + x, from = new Map();
  const s = [Math.floor(pts[0][0]), Math.floor(pts[0][1])], g = pts[pts.length - 1].map(Math.floor);
  const q = [s]; from.set(key(...s), null);
  while (q.length) {
    const [x, y] = q.shift();
    if (x === g[0] && y === g[1]) break;
    for (const [dx, dy] of Object.values(W.DIRS)) if (open(x + dx, y + dy) && !from.has(key(x + dx, y + dy))) { from.set(key(x + dx, y + dy), [x, y]); q.push([x + dx, y + dy]); }
  }
  for (let p = g; p; p = from.get(key(...p))) cells.unshift([p[0] + 0.5, p[1] + 0.5]);
  return cells;
}
