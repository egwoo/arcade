// Plays every course with a gentle, imperfect hand: node tests/bot.js
// Fails if any course cannot be finished, or a gem cannot be collected.
const W = require('../world.js');
const LIMIT = Math.sin((14 * Math.PI) / 180);   // never tilts more than 14 degrees
const LAG = 24;                                 // reacts 100 ms late

// Waypoints: [x, y, options]. fast: do not slow down; ride: board platform n and wait for the far side.
// v: roll at this speed; deck: aim the cannon at platform n; lean: tilt this way inside a pipe;
// drum: bounce on it; calm: wait for fan n to drop. After a cannon or catapult comes the landing spot.
const dune = (y) => 11 + 5.5 * Math.sin(y * 0.22);
const spiral = (() => {   // corner to corner down the Corkscrew
  const out = []; let l = 5, t = 5, r = 10, d = 10;
  for (let k = 0; k < 10; k++) {
    if (k % 4 === 0) { r += 2; out.push([r - 1, d - 1]); if (k) out.push([r - 1, d + 1]); else out.push([r - 1, d + 1]); }
    else if (k % 4 === 1) { d += 2; out.push([l - 1, d - 1]); }
    else if (k % 4 === 2) { l -= 2; out.push([l + 1, t - 1]); }
    else { t -= 2; out.push([r + 1, t + 1]); }
  }
  out[out.length - 1] = [2, d - 1];
  return out;
})();
const ROUTES = {
  'Warm-Up': [[2.5, 2.5], [6.5, 2.5], [6.5, 6.9], [10.5, 6.9], [10.5, 2.5], [14.5, 2.5], [14.5, 16], [10, 19], [14, 21.5], [15.6, 22.8], [12, 22.8], [1.6, 22.6], [5, 30.6], [13, 30.6], [15.4, 31.4], [14, 34.5], [2.5, 35.5]],
  Switchback: [[2.5, 2.5], [9, 2], [16.5, 2.5], [16.5, 8.5], [1, 8.5], [1.5, 14.5], [6, 14.4], [15, 14.8], [15, 22], [17, 24], [15, 23], [2.5, 23]],
  Dunes: [[dune(2), 2], [dune(5), 5], [dune(7), 7], [dune(9) - 2.9, 9], [dune(11), 11], [dune(13), 13], [dune(15.5), 15.5], [dune(18) + 2.6, 18], [dune(20), 20], [dune(22.5), 22.5], [dune(25), 25], [11, 27.7], [15.8, 32], [14, 36], [11.5, 38], [11.5, 40], [11.5, 46]],
  'Bumper Falls': [[10.5, 2], [10.5, 8.8], [5.2, 9], [5.4, 14.9], [5.4, 17], [10, 17.1], [16.8, 17], [16.8, 21.8], [14.5, 24], [10, 25], [6.6, 27.4], [22.5, 25.6], [22.5, 28], [22.5, 41, { fast: 1 }], [25.5, 38.5], [22, 41], [18, 40.5], [7.5, 40.5]],
  Clockwork: [[11, 31.3], [15.6, 27.5], [15.8, 20.3], [11, 19.7], [6.5, 20], [6.5, 17.5, { ride: 0 }], [6, 14], [7.8, 13.5], [10.5, 13.5, { ride: 1 }], [18.5, 14], [20, 16], [18.5, 14], [18.5, 6], [20.1, 4.9], [17, 5.5], [5.8, 6], [4.5, 5.2], [4.5, 2.5, { ride: 2 }], [7.5, 2], [12, 2]],
  Corkscrew: [[8.5, 23.5], [8.5, 20.2], [7.5, 7.5], [11, 6], ...spiral, [2.4, 17], [2.5, 21.8], [16, 21.5]],
  'The Long Way Down': [[2.5, 3], [15.5, 2.5], [15.5, 9.5], [18.6, 14], [15.5, 17.5], [15.5, 20.8], [12.2, 20.5], [9.5, 20.5, { ride: 0 }], [2, 20.5], [1.5, 24], [2, 30.8], [6, 30.6], [6, 28], [14.9, 28], [15.2, 34.8], [12.5, 35.4], [12.6, 37.5], [13.8, 39.8], [20, 36.4], [19.5, 38.4], [19.5, 50, { fast: 1 }], [22.9, 48.1], [20, 50], [17, 49.5], [10, 49.5], [9.5, 51.5], [9.5, 57], [9.5, 62.5]],
  Broadside: [[12.5, 2.5], [12.5, 5.2], [18.2, 15.4], [20.2, 17.2], [12.5, 17], [8, 17], [4.6, 15], [4.6, 17.2], [4.4, 29.2], [3, 31], [11.5, 31.5], [13.8, 33.8], [0, 0, { deck: 0 }], [6, 44.6, { ride: 0, back: 1 }], [3.2, 44.4], [5.6, 44.6], [9.5, 45, { ride: 0 }], [23.5, 45], [23.5, 48.6], [13, 60]],
  Siege: [[9.5, 58], [9.5, 54.6], [9.5, 47], [9.5, 44.2], [9.5, 39], [9.5, 35], [13.5, 31.5], [15.8, 31.5], [19.5, 31.5], [24.5, 31.5], [27.5, 32], [27.5, 29.4], [27.5, 23.6], [27.5, 21.8], [27.5, 16], [25, 15.8], [22, 14.5], [14.5, 14]],
  Switchyard: [[4, 4.5], [7.4, 4.5], [16, 14.5], [10, 16], [3, 16], [10, 16], [16.8, 17], [12, 17.6], [12, 25.8], [12, 27.4], [13.4, 26.9], [21.5, 26.9], [21.5, 29.2], [6.4, 30.4, { lean: [-0.1, -0.15] }], [4.8, 30.5], [5.5, 34], [7, 40], [14, 40], [15.6, 41.5], [16.5, 42.5], [16.5, 46.2], [16.5, 42.3], [16.5, 40], [18, 40], [24.8, 40]],
  Featherweight: [[6, 2.6], [3.4, 5.4], [6.5, 6.2], [6.5, 18], [2.8, 18], [6, 19], [9.2, 21.2], [13.5, 20, { lift: 7.9 }], [18, 18.5], [19, 22], [22.6, 26.5], [22, 30, { lift: 7 }], [18, 34.8], [12.8, 35.5], [9, 35.5, { calm: 3 }], [4.8, 35.5, { calm: 4 }], [1, 36], [1, 34, { lift: 7.9 }], [3, 31.3], [1, 32.4], [2.4, 36], [3, 37.6], [1.5, 38.5], [1.5, 44], [12, 46]],
  Drumline: [[10, 2.4], [10, 4.3], ...[[10, 6.6], [10, 9.8], [7.6, 12], [4.8, 11.2], [7.6, 12], [9.8, 14.9]].map((p) => [...p, { drum: 1 }]), [10.5, 19], [10.5, 20.4], ...[[10.5, 22.6], [8, 25], [9.6, 27.9], [12.6, 29.3], [15.6, 28], [12.6, 29.3]].map((p) => [...p, { drum: 1 }]), [13, 34], [13, 35.5], [13, 37.6, { drum: 1 }], [9.5, 43.4], [9.5, 46.2], ...[[9.5, 48.6], [12, 50.8], [9.6, 53], [6.6, 51.6], [9.6, 53]].map((p) => [...p, { drum: 1 }]), [12.6, 57]],
  Runaway: [[5, 4.6], [6, 9, { v: 5 }], [6, 12.5, { v: 5 }], [4, 15.5, { v: 5 }], [6, 19.5, { v: 5 }], [5.2, 24.8, { v: 5 }], [10, 26, { v: 5 }], [13, 24.2, { v: 5 }], [16.5, 25.8, { v: 5 }], [21.6, 23.6, { v: 5 }], [22, 20.4], [22, 25.4, { v: 5 }], [22, 33.6, { v: 5 }], [22, 38.4, { v: 5 }], [20.8, 41], [17, 41, { v: 5 }], [14.8, 41, { v: 5 }], [12.4, 39, { v: 5 }], [10.8, 41, { v: 4 }], [9.4, 41, { v: 5 }], [4, 41, { v: 5 }], [5, 47, { v: 6 }], [5, 58, { fast: 1 }], [5, 60]],
};

let bad = 0;
W.COURSES.forEach((c, index) => {
  let route = (ROUTES[c.name] || c.path.map((p) => [...p])).map((p) => [...p]);
  if (c.path) route = detours(c, route);
  const w = W.create(index), log = [], delay = [];
  let n = 0, stuck = 0;
  while (!w.done && w.time < 240) {
    const b = w.ball;
    if (b.held) {
      const [ux, uy] = hands(w, b.held, route[n]);
      W.step(w, ux, uy); delay.length = 0;
      for (const e of w.events.splice(0)) if (e.type === 'fire' && route[n][2] && route[n][2].deck !== undefined) n++;
      if (b.held && b.held.t > 9) { log.push('stuck in a ' + b.held.kind); break; }
      continue;
    }
    const [gx, gy, o = {}] = route[n];
    let tx = 0, ty = 0, dx = gx - b.x, dy = gy - b.y;
    const plat = o.ride !== undefined ? w.plats[o.ride] : null;
    if (plat && !b.plat) {
      const home = Math.hypot(plat.x - plat.p.x, plat.y - plat.p.y, plat.z - plat.p.z) < 0.05 && ((w.time / plat.p.period) % 1 > 0.86 || (w.time / plat.p.period) % 1 < 0.02);
      if (!home && b.on && W.floorZ(c, b.x, b.y) > -99) { dx = route[n - 1][0] - b.x; dy = route[n - 1][1] - b.y; }
    } else if (plat && b.plat) {
      dx = plat.x + plat.p.w / 2 - b.x; dy = plat.y + plat.p.h / 2 - b.y;
      if (Math.hypot(plat.x - plat.p.x - (o.back ? 0 : plat.p.dx), plat.y - plat.p.y - plat.p.dy, plat.z - plat.p.z - plat.p.dz) < 0.02) n++;
    }
    const d = Math.hypot(dx, dy) || 1e-6, want = o.fast ? 12 : o.v || Math.min(3.6, d * 1.6);
    tx = ((dx / d) * want - b.vx) * 0.12; ty = ((dy / d) * want - b.vy) * 0.12;
    const under = W.tileAt(c, b.x, b.y);
    if (b.on && !b.plat && under) { const [sx, sy] = W.slopeOn(under, b.x, b.y); tx += sx * 0.355; ty += sy * 0.355; }   // lean into hills
    if (o.calm !== undefined) {   // wait beside a gust until it has just died
      const f = c.fans[o.calm], t = w.time, inside = b.x > f.x - 0.2 && b.x < f.x + f.w + 0.2;
      if (!inside && b.x > f.x && (W.gust(f, t) > 0 || W.gust(f, t + 0.9) > 0)) { tx = (route[n - 1][0] - b.x - b.vx) * 0.12; ty = (route[n - 1][1] - b.y - b.vy) * 0.12; }
    }
    for (const f of c.fans) if (f.dir !== 'U' && b.x > f.x && b.x < f.x + f.w && b.y > f.y && b.y < f.y + f.h) {   // lean into the wind
      const k = (f.push * W.gust(f, w.time) * (b.kind === 'paper' ? 1.3 : b.kind === 'iron' ? 0.12 : 1)) / 24;
      tx -= W.DIRS[f.dir][0] * k; ty -= W.DIRS[f.dir][1] * k;
    }
    const m = Math.hypot(tx, ty);
    if (m > LIMIT) { tx *= LIMIT / m; ty *= LIMIT / m; }
    delay.push([tx, ty]);
    const [ux, uy] = delay.length > LAG ? delay.shift() : [0, 0];
    W.step(w, ux, uy);
    if (o.lift ? b.z > o.lift : !plat && !o.drum && b.on && d < (c.path ? 0.45 : 0.5) && n < route.length - 1) { n++; stuck = 0; }
    stuck += W.DT;
    for (const e of w.events.splice(0)) {
      if (e.type === 'launch' || e.type === 'load') { n++; stuck = 0; }
      if (e.type === 'drum' && o.drum && Math.hypot(b.x - gx, b.y - gy) < 0.8) { n++; stuck = 0; }
      if (e.type === 'squash') log.push(`squashed near ${b.x.toFixed(1)},${b.y.toFixed(1)}`);
      if (e.type === 'fall') log.push(`fell near ${b.x.toFixed(1)},${b.y.toFixed(1)} heading to ${route[n].slice(0, 2)}`);
      if (e.type === 'respawn') {   // go back to the waypoint nearest the respawn point
        const far = (k) => Math.hypot(route[k][0] - w.respawn.x, route[k][1] - w.respawn.y);
        let best = 0;
        for (let k = 0; k <= n; k++) if (far(k) <= Math.max(1.3, far(best))) best = far(k) < 1.3 || far(k) < far(best) ? k : best;
        n = best;
      }
    }
    if (stuck > 40) { log.push(`stuck at ${b.x.toFixed(1)},${b.y.toFixed(1)} heading to ${route[n].slice(0, 2)}`); break; }
  }
  const gems = w.got.filter(Boolean).length;
  if (!w.done) bad++;
  const missed = c.gems.filter((g, i) => !w.got[i]).map((g) => `${g.x.toFixed(1)},${g.y.toFixed(1)}`);
  if (!c.path && missed.length) log.push('missed gems at ' + missed.join(' '));
  const reach = c.path ? '' : gems < 3 ? ' (some gems missed)' : '';
  if (!c.path && gems < 3) bad++;
  if (c.path) {   // the bot runs straight to the goal here, so check on foot that each gem can be reached
    const cut = c.gems.filter((g) => detours(c, [[c.start.x, c.start.y], [g.x, g.y]]).length < 5).length;
    if (cut || c.gems.length !== 3) { bad++; log.push(`${cut} gems cut off`); }
  }
  console.log(`${w.done ? 'ok  ' : 'FAIL'} ${c.name}: ${w.time.toFixed(1)}s (par ${c.par}s), falls ${w.falls}, gems ${gems}/3${reach}`);
  [...log.slice(0, 4), ...log.slice(4).slice(-1)].forEach((l) => console.log('     ' + l));
});
process.exit(bad ? 1 : 0);

// The tilt that aims a loaded cannon or catapult at the next waypoint, or picks a fork in a pipe.
function hands(w, h, [gx, gy, o = {}]) {
  const m = h.m;
  if (h.kind === 'tube') return o.lean || [0, 0];
  if (h.kind === 'cannon') {
    if (o.deck !== undefined) {
      const p = w.plats[o.deck].p, z = m.z + 0.7;
      const air = Math.sqrt((2 * (m.apex - z)) / W.GRAVITY) + Math.sqrt((2 * (m.apex - m.tz)) / W.GRAVITY);
      const f = W.ride(p, w.time + W.FUSE - h.t + air);
      gx = p.x + p.dx * f + p.w / 2; gy = p.y + p.dy * f + p.h / 2;
    }
    return [((gx - m.tx) / m.rx) * W.AIM, ((gy - m.ty) / m.ry) * W.AIM];
  }
  const d = W.DIRS[m.dir], wind = (Math.hypot(gx - m.x, gy - m.y) - m.near) / (m.far - m.near);
  const pull = h.t < 0.9 ? wind * W.AIM : 0;
  return [-d[0] * pull, -d[1] * pull];
}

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
