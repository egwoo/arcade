// Dead Level: courses and physics. No rendering here, so tests/bot.js can play it in Node.
// Map axes: x runs right, y runs down the screen, z is height. One tile is one unit.
(function (root) {
  'use strict';

  const R = 0.32;          // marble radius
  const GRAVITY = 22;
  const TILT = 26;         // acceleration per unit of sin(tilt)
  const STEP_UP = 0.22;    // anything taller than this is a wall
  const MAX_SPEED = 14;
  const DECK = 0.4;        // thickness of a bridge
  const DT = 1 / 240;
  const DIRS = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] };
  const SURF = {
    floor: { drag: 0.55, grip: 1 },
    ice: { drag: 0.08, grip: 0.5 },
    grit: { drag: 3, grip: 1 },
    boost: { drag: 0.3, grip: 0.6 },
    crumble: { drag: 0.55, grip: 1 },
  };

  // ---------- building courses ----------

  // A tile keeps the height of its four corners [nw, ne, sw, se], so floors, ramps and curved land are all one thing.
  // Courses have a ground layer (tiles) and an optional layer of bridges above it (deck).
  function builder(name, w, h, par, theme) {
    const c = {
      name, w, h, par, theme, tiles: new Array(w * h).fill(null), deck: new Array(w * h).fill(null),
      gems: [], checks: [], bumpers: [], platforms: [], steelies: [], sweepers: [], launchers: [], start: null, goal: null,
    };
    const put = (x, y, t, layer) => { if (x >= 0 && y >= 0 && x < w && y < h) (layer || c.tiles)[y * w + x] = t; };
    const each = (x, y, bw, bh, fn, layer) => {
      for (let j = y; j < y + bh; j++) for (let i = x; i < x + bw; i++) put(i, j, fn(i, j), layer);
    };
    const flat = (z, surf, wall, dir) => ({ z: [z, z, z, z], surf: surf || 'floor', wall: !!wall, dir });
    const sloped = (x, y, bw, bh, dir, z0, z1, surf, wall) => {
      const s = (z1 - z0) / (dir === 'S' ? bh : bw);
      return (i, j) => {
        const p = dir === 'S' ? z0 + s * (j - y) : z0 + s * (i - x), q = p + s;
        return { z: dir === 'S' ? [p, p, q, q] : [p, q, p, q], surf: surf || 'floor', wall: !!wall };
      };
    };
    const b = {
      c,
      floor(x, y, bw, bh, z, surf, dir) { each(x, y, bw, bh, () => flat(z, surf, false, dir)); return b; },
      wall(x, y, bw, bh, z) { each(x, y, bw, bh, () => flat(z + 0.6, 'floor', true)); return b; },
      hole(x, y, bw, bh) { each(x, y, bw, bh, () => null); return b; },
      // 'S': z0 at the north edge, z1 at the south edge. 'E': z0 at the west edge, z1 at the east.
      ramp(x, y, bw, bh, dir, z0, z1, surf) { each(x, y, bw, bh, sloped(x, y, bw, bh, dir, z0, z1, surf)); return b; },
      rail(x, y, bw, bh, dir, z0, z1) { each(x, y, bw, bh, sloped(x, y, bw, bh, dir, z0 + 0.6, z1 + 0.6, 'floor', true)); return b; },
      // A bridge: other tiles can run underneath it.
      bridge(x, y, bw, bh, z) { each(x, y, bw, bh, () => flat(z), c.deck); return b; },
      // Curved ground: fn gives the height at every grid corner, inside() says which tiles exist.
      land(x, y, bw, bh, fn, inside) {
        each(x, y, bw, bh, (i, j) => inside && !inside(i + 0.5, j + 0.5) ? c.tiles[j * w + i]
          : { z: [fn(i, j), fn(i + 1, j), fn(i, j + 1), fn(i + 1, j + 1)], surf: 'floor', wall: false, curved: true });
        return b;
      },
      // '#' wall, '.' floor, '~' ice, ':' grit, 'o' gem, ' ' leaves what is there.
      map(x, y, z, rows) {
        rows.forEach((row, j) => [...row].forEach((ch, i) => {
          if (ch === ' ') return;
          put(x + i, y + j, flat(ch === '#' ? z + 0.6 : z, { '~': 'ice', ':': 'grit' }[ch], ch === '#'));
          if (ch === 'o') b.gem(x + i + 0.5, y + j + 0.5);
        }));
        return b;
      },
      gem(x, y) { c.gems.push({ x, y }); return b; },
      check(x, y) { c.checks.push({ x, y }); return b; },
      bumper(x, y) { c.bumpers.push({ x, y, r: 0.42 }); return b; },
      // Slides by dx, dy. With dz it is a lift: a solid column that rises out of the ground.
      platform(p) { c.platforms.push({ dx: 0, dy: 0, dz: 0, ...p }); return b; },
      sweeper(x, y, len, speed, arms = 2) { c.sweepers.push({ x, y, len, speed, arms }); return b; },
      // Throws the marble in an arc that comes down at tx, ty.
      launcher(x, y, tx, ty, apex) { c.launchers.push({ x, y, tx, ty, apex }); return b; },
      steelie(x, y, zone) { c.steelies.push({ x, y, zone }); return b; },
      start(x, y) { c.start = { x, y }; return b; },
      goal(x, y) { c.goal = { x, y }; return b; },
      done() {
        for (const p of [c.start, c.goal, ...c.gems, ...c.checks, ...c.bumpers, ...c.sweepers, ...c.launchers, ...c.steelies]) p.z = floorZ(c, p.x, p.y);
        for (const l of c.launchers) l.tz = floorZ(c, l.tx, l.ty);
        return c;
      },
    };
    return b;
  }

  function mulberry(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // A valley: flat-bottomed, with banks that never get too steep to climb.
  const banks = (d) => 0.55 * (Math.sqrt(d * d + 2.2) - 1.483);
  const bump = (x, y, cx, cy, r, h) => { const d = Math.hypot(x - cx, y - cy) / r; return d < 1 ? h * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 0; };

  function warmUp() {
    const b = builder('Warm-Up', 17, 38, 40, 0);
    b.map(0, 0, 4, [
      '#################',
      '#.......#.......#',
      '#.......#.......#',
      '#...#...#...#...#',
      '#...#...#...#...#',
      '#...#...#...#...#',
      '#...#.......#...#',
      '#...#.......#...#',
      '#...#########...#',
      '#...#########...#',
      '#############...#',
    ]);
    b.ramp(13, 11, 3, 4, 'S', 4, 2.5);
    b.land(0, 15, 17, 9, (x, y) => 2.5 + bump(x, y, 10, 19, 4, 1.2) + bump(x, y, 4, 19, 3, 0.8));
    b.gem(10, 19).gem(16, 23).launcher(1.6, 22.6, 5, 30.6, 5);
    b.map(0, 28, 0, [
      '#################',
      '#...............#',
      '#...............#',
      '#..............o#',
      '############....#',
      '############....#',
      '#...............#',
      '#...............#',
      '#...............#',
      '#################',
    ]);
    return b.start(2.5, 8.5).check(14.5, 16).check(5, 30.6).goal(2.5, 35.5).done();
  }

  // A mountain road that doubles back on itself all the way down.
  function switchback() {
    const b = builder('Switchback', 19, 27, 32, 1);
    b.floor(1, 1, 4, 3, 9).ramp(5, 1, 8, 3, 'E', 9, 7.5).floor(13, 1, 5, 3, 7.5);
    b.ramp(15, 4, 3, 3, 'S', 7.5, 6).floor(13, 7, 5, 3, 6);
    b.ramp(5, 7, 8, 3, 'E', 4.5, 6).floor(0, 7, 5, 3, 4.5).ramp(0, 10, 3, 3, 'S', 4.5, 3).floor(0, 13, 5, 3, 3);
    b.ramp(5, 13, 8, 3, 'E', 3, 1.8, 'ice').rail(5, 16, 8, 1, 'E', 3, 1.8).floor(13, 13, 5, 4, 1.8);
    b.floor(14, 17, 2, 4, 1.8, 'crumble').floor(12, 21, 6, 4, 1.8);
    b.floor(6, 21, 6, 4, 0.9).floor(0, 20, 6, 6, 0);
    return b.gem(9, 1.7).gem(0.8, 8.5).gem(17.2, 24.2)
      .start(2.5, 2.5).check(15.5, 8.5).check(1.8, 14.5).check(15, 14.8).goal(2.5, 23).done();
  }

  // Curved ground from start to finish: a winding half-pipe, a crater, and a bowl to drop into.
  function dunes() {
    const b = builder('Dunes', 22, 53, 30, 2);
    const mid = (y) => 11 + 5.5 * Math.sin(y * 0.22);
    b.land(0, 0, 22, 26, (x, y) => 6 - y * 0.13 + 0.22 * Math.sin(y * 0.8) + banks(x - mid(y)), (x, y) => Math.abs(x - mid(y)) < 4.4);
    const r1 = (x, y) => Math.hypot(x - 11, y - 32), r2 = (x, y) => Math.hypot(x - 11.5, y - 46);
    b.land(4, 25, 14, 14, (x, y) => 1.4 + 0.03 * r1(x, y) ** 2, (x, y) => r1(x, y) < 6.6 && y > 26);
    b.hole(10, 31, 2, 2);
    b.ramp(10, 38, 3, 3, 'S', 2.4, 1.6);
    b.land(5, 40, 13, 13, (x, y) => 0.2 + 0.04 * r2(x, y) ** 2, (x, y) => r2(x, y) < 5.9 && y > 41);
    return b.gem(mid(9) - 3.2, 9).gem(mid(18) + 3, 18).gem(16.2, 32)
      .start(mid(2), 2).check(mid(13), 13).check(11, 27.5).check(11.5, 39.5).goal(11.5, 46).done();
  }

  // A wooden labyrinth on terraces: every step south is half a unit down.
  function labyrinth() {
    const cw = 7, ch = 9, P = 3, rnd = mulberry(11);
    const b = builder('Labyrinth', cw * P + 1, ch * P + 1, 55, 3), c = b.c;
    const rowZ = (cy) => (ch - 1 - cy) * 0.5;
    const open = (cx, cy, dx, dy) => {
      const x = cx * P + 1, y = cy * P + 1, z = rowZ(cy);
      b.floor(x, y, 2, 2, z);
      if (dx) b.floor(dx > 0 ? x + 2 : x - 1, y, 1, 2, z);
      if (dy > 0) b.ramp(x, y + 2, 2, 1, 'S', z, z - 0.5);
      if (dy < 0) b.ramp(x, y - 1, 2, 1, 'S', z + 0.5, z);
    };
    const id = (x, y) => y * cw + x;
    const parent = new Map([[id(0, 0), -1]]), kids = new Map(), stack = [[0, 0]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const next = Object.values(DIRS).filter(([dx, dy]) =>
        x + dx >= 0 && y + dy >= 0 && x + dx < cw && y + dy < ch && !parent.has(id(x + dx, y + dy)));
      if (!next.length) { open(x, y, 0, 0); stack.pop(); continue; }
      const [dx, dy] = next[Math.floor(rnd() * next.length)];
      open(x, y, dx, dy);
      parent.set(id(x + dx, y + dy), id(x, y));
      kids.set(id(x, y), 1);
      stack.push([x + dx, y + dy]);
    }
    // Walls stand a little above the highest floor beside them.
    const floors = c.tiles.slice();
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
      if (floors[y * c.w + x]) continue;
      let top = 0;
      for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) {
        const t = i >= 0 && j >= 0 && i < c.w && j < c.h && floors[j * c.w + i];
        if (t) top = Math.max(top, ...t.z);
      }
      b.wall(x, y, 1, 1, top);
    }
    const mid = (i) => [(i % cw) * P + 2, Math.floor(i / cw) * P + 2];
    const path = [];
    for (let i = id(cw - 1, ch - 1); i >= 0; i = parent.get(i)) path.unshift(i);
    const depth = (i) => { let n = 0; while (!path.includes(i)) { i = parent.get(i); n++; } return n; };
    const ends = [...parent.keys()].filter((i) => !kids.has(i) && !path.includes(i))
      .sort((p, q) => depth(q) - depth(p) || p - q).slice(0, 3);
    ends.forEach((i) => b.gem(...mid(i)));
    const middle = Math.floor(path.length / 2);
    // One tile of a 2x2 junction goes missing: always a full tile left to pass on.
    path.forEach((i, n) => {
      if (n < 3 || n % 3 || n === middle || n > path.length - 2) return;
      const [x, y] = mid(i);
      const q = Math.floor(rnd() * 4);
      b.hole(x - 1 + (q & 1), y - 1 + (q >> 1), 1, 1);
    });
    b.start(...mid(0)).check(...mid(path[middle])).goal(...mid(path[path.length - 1]));
    c.path = path.map(mid);
    return b.done();
  }

  // Pinball tables stacked like a waterfall, then a launch back up for the big jump.
  function bumperFalls() {
    const b = builder('Bumper Falls', 28, 45, 40, 4);
    b.floor(8, 0, 5, 4, 9).ramp(9, 4, 3, 4, 'S', 9, 7.5);
    b.floor(4, 8, 13, 8, 7.5).wall(3, 8, 1, 8, 7.5).wall(17, 8, 1, 8, 7.5);
    b.bumper(10.5, 10.4).bumper(7.5, 11.7).bumper(13.5, 11.7).bumper(9, 13.6).bumper(12, 13.6);
    b.floor(3, 16, 15, 7, 5.5).wall(2, 16, 1, 7, 5.5).wall(18, 16, 1, 7, 5.5);
    b.bumper(6, 19.5).bumper(10.5, 18.7).bumper(15, 19.5).bumper(8.3, 21).bumper(12.7, 21);
    b.floor(5, 23, 11, 6, 3.5).wall(4, 23, 1, 6, 3.5).steelie(14, 25, [5, 23, 11, 6]);
    b.launcher(6.6, 27.4, 22.5, 25.6, 8.5);
    b.floor(20, 23, 6, 6, 6);
    b.floor(21, 29, 3, 3, 6, 'boost', 'S').ramp(21, 32, 3, 2, 'S', 6, 6.6);
    b.floor(18, 37, 9, 7, 4.5).wall(18, 44, 9, 1, 4.5);
    b.ramp(12, 39, 6, 3, 'E', 2.5, 4.5).floor(5, 37, 7, 7, 2.5);
    return b.gem(5, 9).gem(17, 17).gem(25.8, 38.2)
      .start(10.5, 1.5).check(10.5, 8.8).check(10.5, 25).check(22.5, 25.6).check(22.5, 41).goal(7.5, 40.5).done();
  }

  // The only climb: lifts, sliding bridges and sweeping arms, with the target at the very top.
  function clockwork() {
    const b = builder('Clockwork', 22, 34, 55, 5);
    b.floor(8, 29, 6, 4, 0).floor(5, 19, 12, 10, 0).sweeper(11, 24, 4.3, 0.85);
    b.platform({ x: 5, y: 16, w: 3, h: 3, z: 0, dz: 3, period: 7 }).wall(4, 16, 1, 3, 3).wall(8, 16, 1, 3, 3);
    b.floor(3, 12, 6, 4, 3);
    b.platform({ x: 9, y: 12, w: 3, h: 3, z: 3, dx: 4, period: 6.5 });
    b.floor(16, 11, 5, 6, 3).ramp(17, 7, 3, 4, 'S', 5, 3);
    b.floor(11, 4, 10, 3, 5).floor(8, 4, 3, 3, 5, 'crumble').floor(2, 4, 6, 4, 5);
    b.platform({ x: 3, y: 1, w: 3, h: 3, z: 5, dz: 3, period: 7 }).wall(2, 0, 4, 1, 8).wall(2, 1, 1, 3, 8);
    b.floor(6, 0, 8, 4, 8);
    return b.gem(16, 20).gem(20.2, 16.2).gem(20.3, 4.6)
      .start(11, 31.3).check(6.5, 20.2).check(5, 14).check(18.5, 14).check(5.8, 6).goal(12, 2).done();
  }

  // Launched onto the top of a tower, then round and round it to the ground and out under the start.
  function corkscrew() {
    const b = builder('Corkscrew', 20, 26, 52, 6), W = 2;
    b.floor(5, 5, 5, 5, 10);
    let l = 5, t = 5, r = 10, d = 10, z = 9.6;
    const leg = (x, y, w, h, dir, forward) => {
      // The first two tiles are a flat corner; the rest slopes down.
      const n = z - 0.85, len = (dir === 'S' ? h : w) - W;
      if (dir === 'S') {
        b.floor(x, forward ? y : y + len, W, W, z).ramp(x, forward ? y + W : y, W, len, 'S', forward ? z : n, forward ? n : z);
      } else b.floor(forward ? x : x + len, y, W, W, z).ramp(forward ? x + W : x, y, len, W, 'E', forward ? z : n, forward ? n : z);
      z = n;
    };
    for (let k = 0; k < 10; k++) {
      if (k % 4 === 0) { leg(r, t, W, d - t, 'S', true); r += W; }
      else if (k % 4 === 1) { leg(l, d, r - l, W, 'E', false); d += W; }
      else if (k % 4 === 2) { leg(l - W, t, W, d - t, 'S', false); l -= W; }
      else { leg(l, t - W, r - l, W, 'E', true); t -= W; }
    }
    b.floor(1, 16, 3, 7, z).floor(4, 20, 9, 3, z).floor(13, 18, 6, 7, z);
    b.bridge(6, 19, 5, 6, 5).launcher(8.5, 20.2, 7.5, 7.5, 13);
    return b.gem(11, 6).gem(15.2, 1.9).gem(2.5, 22.2)
      .start(8.5, 23.5).check(7.5, 7.5).check(2, 2.2).check(2, 17).goal(16, 21.5).done();
  }

  function longWayDown() {
    const b = builder('The Long Way Down', 25, 69, 70, 7);
    b.floor(1, 1, 4, 4, 14).wall(5, 0, 8, 1, 14).floor(5, 1, 8, 3, 14, 'ice').floor(13, 0, 5, 5, 14);
    b.ramp(14, 5, 3, 4, 'S', 14, 12);
    b.land(10, 9, 11, 10, (x, y) => 11.6 - (y - 9) * 0.2 + banks(x - 15.5) + 0.2 * Math.sin((y - 9) * 0.9), (x) => Math.abs(x - 15.5) < 4.6);
    b.floor(11, 19, 9, 4, 9.2);
    b.platform({ x: 8, y: 19, w: 3, h: 3, z: 9.2, dx: -4, period: 6.5 });
    b.floor(0, 18, 4, 6, 9.2).ramp(0, 24, 3, 5, 'S', 9.2, 7);
    b.floor(0, 29, 5, 4, 7).floor(5, 27, 11, 9, 7).wall(5, 26, 11, 1, 7).sweeper(10.5, 31.5, 3.7, -0.9);
    b.floor(6, 36, 9, 5, 4.6).wall(5, 36, 1, 5, 4.6).wall(15, 36, 1, 5, 4.6).bumper(8.5, 38.2).bumper(11, 39.5);
    b.launcher(13.8, 39.8, 20, 36.4, 10.8);
    b.floor(17, 34, 6, 5, 8).floor(18, 39, 3, 3, 8, 'boost', 'S').ramp(18, 42, 3, 2, 'S', 8, 8.6);
    b.floor(16, 47, 8, 7, 6).wall(16, 54, 8, 1, 6);
    b.floor(12, 48, 4, 3, 6, 'crumble').floor(8, 47, 4, 5, 6).ramp(8, 52, 3, 5, 'S', 6, 3.5);
    const r = (x, y) => Math.hypot(x - 9.5, y - 62.5);
    b.land(3, 56, 13, 13, (x, y) => 1.6 + 0.05 * r(x, y) ** 2, (x, y) => r(x, y) < 5.9 && y > 57);
    b.steelie(9.5, 65.5, [4, 57, 12, 12]);
    return b.gem(19, 14).gem(15.2, 27.8).gem(23.2, 47.8)
      .start(2.5, 3).check(15.5, 2.5).check(15.5, 20.8).check(2, 20.5).check(2.5, 30.8).check(7, 39.6)
      .check(20, 36.4).check(20, 50.5).check(10, 49.5).goal(9.5, 62.5).done();
  }

  // ---------- physics ----------

  function tileAt(c, x, y, layer) {
    const i = Math.floor(x), j = Math.floor(y);
    return i < 0 || j < 0 || i >= c.w || j >= c.h ? null : (layer || c.tiles)[j * c.w + i];
  }
  const heightOn = (t, i, j, x, y) => {
    const u = x - i, v = y - j, q = t.z;
    return (q[0] * (1 - u) + q[1] * u) * (1 - v) + (q[2] * (1 - u) + q[3] * u) * v;
  };
  const slopeOn = (t, x, y) => {
    const u = x - Math.floor(x), v = y - Math.floor(y), q = t.z;
    return [(q[1] - q[0]) * (1 - v) + (q[3] - q[2]) * v, (q[2] - q[0]) * (1 - u) + (q[3] - q[1]) * u];
  };
  // The highest surface at x, y that is not above `limit`.
  function surface(c, x, y, limit, gone) {
    const i = Math.floor(x), j = Math.floor(y);
    let z = -Infinity, tile = null;
    for (const layer of [c.tiles, c.deck]) {
      const t = tileAt(c, x, y, layer);
      if (!t || (gone && layer === c.tiles && gone(j * c.w + i))) continue;
      const h = heightOn(t, i, j, x, y);
      if (h > z && h <= limit) { z = h; tile = t; }
    }
    return { z, tile };
  }
  const floorZ = (c, x, y, limit = Infinity) => surface(c, x, y, limit).z;

  const COURSES = [warmUp(), switchback(), dunes(), labyrinth(), bumperFalls(), clockwork(), corkscrew(), longWayDown()];

  const newBall = (p, z) => ({ x: p.x, y: p.y, z, vx: 0, vy: 0, vz: 0, on: false, lastZ: z, plat: null, dead: 0, shot: false });

  function create(index) {
    const c = COURSES[index];
    return {
      c, index, time: 0, falls: 0, done: false, events: [],
      ball: newBall(c.start, c.start.z + 1.4),
      respawn: c.start, reached: c.checks.map(() => false), got: c.gems.map(() => false),
      plats: c.platforms.map((p) => ({ p, x: p.x, y: p.y, z: p.z, dx: 0, dy: 0 })),
      steelies: c.steelies.map((s) => ({ s, ball: newBall(s, s.z) })),
      bumped: c.bumpers.map(() => -9), fired: c.launchers.map(() => -9), crumbled: new Map(),
    };
  }

  const CRACK = 0.6, BACK = 4;     // seconds from the first touch until a tile drops, and until it returns
  const goneIn = (w) => (n) => { const at = w.crumbled.get(n); return at !== undefined && w.time - at > CRACK; };

  function movePlatforms(w) {
    for (const q of w.plats) {
      const f = Math.min(1, Math.max(0, 0.5 - 0.9 * Math.cos((2 * Math.PI * w.time) / q.p.period)));
      const nx = q.p.x + q.p.dx * f, ny = q.p.y + q.p.dy * f;
      q.dx = nx - q.x; q.dy = ny - q.y; q.x = nx; q.y = ny; q.z = q.p.z + q.p.dz * f;
    }
  }

  // Keep a ball outside a box whose top is too high to roll onto.
  function pushOut(w, b, x0, y0, x1, y1, topAt) {
    const px = Math.min(x1, Math.max(x0, b.x)), py = Math.min(y1, Math.max(y0, b.y));
    let nx = b.x - px, ny = b.y - py, d = Math.hypot(nx, ny);
    if (d >= R || topAt(px, py) <= b.z + STEP_UP) return;
    if (d < 1e-6) {
      const gaps = [[b.x - x0, -1, 0], [x1 - b.x, 1, 0], [b.y - y0, 0, -1], [y1 - b.y, 0, 1]].sort((p, q) => p[0] - q[0]);
      nx = gaps[0][1]; ny = gaps[0][2]; d = -gaps[0][0];
    } else { nx /= d; ny /= d; }
    b.x += nx * (R - d); b.y += ny * (R - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const bounce = vn < -1 ? 1.42 : 1;
      b.vx -= bounce * vn * nx; b.vy -= bounce * vn * ny;
      if (vn < -1 && b === w.ball) w.events.push({ type: 'wall', speed: -vn });
    }
  }

  function stepBall(w, b, tx, ty) {
    const c = w.c;
    let ax = tx * TILT, ay = ty * TILT, drag = 0.05;
    const gone = goneIn(w), here = b.plat ? null : surface(c, b.x, b.y, b.z + 0.4, gone).tile, t = here;
    if (b.on) {
      const s = SURF[t ? t.surf : 'floor'];
      ax *= s.grip; ay *= s.grip; drag = s.drag;
      if (t) {
        const [sx, sy] = slopeOn(t, b.x, b.y);
        ax -= GRAVITY * 0.42 * sx; ay -= GRAVITY * 0.42 * sy;
        if (t.surf === 'crumble' && b === w.ball) {
          const n = Math.floor(b.y) * c.w + Math.floor(b.x);
          if (!w.crumbled.has(n)) { w.crumbled.set(n, w.time); w.events.push({ type: 'crack' }); }
        }
        if (t.surf === 'boost') {
          const d = DIRS[t.dir];
          if (b.vx * d[0] + b.vy * d[1] < 11) { ax += 34 * d[0]; ay += 34 * d[1]; }
          // Boosters also centre the marble across the lane.
          if (d[0]) ay -= b.vy * 5; else ax -= b.vx * 5;
        }
      }
    } else { const k = b.shot ? 0.15 : 0.25; ax *= k; ay *= k; }
    b.vx += ax * DT; b.vy += ay * DT;
    const k = Math.exp(-drag * DT);
    b.vx *= k; b.vy *= k;
    const sp = Math.hypot(b.vx, b.vy);
    if (sp > MAX_SPEED) { b.vx *= MAX_SPEED / sp; b.vy *= MAX_SPEED / sp; }
    b.x += b.vx * DT; b.y += b.vy * DT;
    if (b.plat) { b.x += b.plat.dx; b.y += b.plat.dy; }

    const i0 = Math.floor(b.x), j0 = Math.floor(b.y);
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
      if (i < 0 || j < 0 || i >= c.w || j >= c.h) continue;
      const n = j * c.w + i, q = c.tiles[n], over = c.deck[n];
      if (q && !gone(n)) pushOut(w, b, i, j, i + 1, j + 1, (x, y) => heightOn(q, i, j, x, y));
      if (over && b.z + 2 * R > over.z[0] - DECK) pushOut(w, b, i, j, i + 1, j + 1, (x, y) => heightOn(over, i, j, x, y));
    }
    for (const q of w.plats) if (q.p.dz || b.z > q.z - 0.6) pushOut(w, b, q.x, q.y, q.x + q.p.w, q.y + q.p.h, () => q.z);
    c.bumpers.forEach((m, n) => {
      const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d >= R + m.r || Math.abs(b.z - m.z) > 0.9) return;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
      b.x = m.x + nx * (R + m.r); b.y = m.y + ny * (R + m.r);
      const out = Math.max(6.5, -vn);
      b.vx += (out - vn) * nx; b.vy += (out - vn) * ny;
      w.bumped[n] = w.time;
      w.events.push({ type: 'bumper', n });
    });

    // Sweeping arms shove the marble along with their own speed.
    for (const m of c.sweepers) {
      if (Math.abs(b.z - m.z) > 0.5) continue;
      for (let a = 0; a < m.arms; a++) {
        const th = w.time * m.speed + (a * 2 * Math.PI) / m.arms, ux = Math.cos(th), uy = Math.sin(th);
        const along = Math.min(m.len, Math.max(0, (b.x - m.x) * ux + (b.y - m.y) * uy));
        const qx = m.x + ux * along, qy = m.y + uy * along, thick = along < 0.4 ? 0.45 : 0.17;
        const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy) || 1e-6;
        if (d >= R + thick) continue;
        const nx = dx / d, ny = dy / d, rel = (b.vx + m.speed * uy * along) * nx + (b.vy - m.speed * ux * along) * ny;
        b.x = qx + nx * (R + thick); b.y = qy + ny * (R + thick);
        if (rel < 0) {
          b.vx -= 1.35 * rel * nx; b.vy -= 1.35 * rel * ny;
          if (rel < -1 && b === w.ball) w.events.push({ type: 'wall', speed: -rel });
        }
      }
    }

    // What is under the marble now?
    let { z: ground, tile } = surface(c, b.x, b.y, b.z + 0.4, gone), under = null;
    for (const q of w.plats) {
      if (b.x > q.x && b.x < q.x + q.p.w && b.y > q.y && b.y < q.y + q.p.h && q.z > ground && q.z < b.z + 0.4) { ground = q.z; under = q; }
    }
    if (b.on && b.z - ground < 0.06) {
      b.z = ground; b.vz = 0;
      if (!under) { const [sx, sy] = slopeOn(tile, b.x, b.y); b.vz = b.vx * sx + b.vy * sy; }
    } else {
      b.on = false;
      b.vz -= GRAVITY * DT;
      b.z += b.vz * DT;
      if (b.z <= ground) {
        const hit = -b.vz;
        b.z = ground;
        if (b.shot) { b.vx *= 0.3; b.vy *= 0.3; b.shot = false; }   // launches come down soft, on the spot
        if (b === w.ball && hit > 2) w.events.push({ type: 'land', speed: hit });
        if (hit > 3) b.vz = hit * 0.28;
        else b.on = true;
      }
    }
    b.plat = b.on ? under : null;
    if (b.on) {
      b.lastZ = b.z; b.shot = false;
      c.launchers.forEach((l, n) => {
        if (b !== w.ball || Math.hypot(b.x - l.x, b.y - l.y) > 0.6 || Math.abs(b.z - l.z) > 0.3) return;
        b.vz = Math.sqrt(2 * GRAVITY * (l.apex - b.z));
        const air = b.vz / GRAVITY + Math.sqrt((2 * (l.apex - l.tz)) / GRAVITY);
        b.vx = (l.tx - b.x) / air; b.vy = (l.ty - b.y) / air;
        b.on = false; b.shot = true; b.z += 0.07;
        w.fired[n] = w.time; w.events.push({ type: 'launch', n });
      });
    }
    return ground === -Infinity && b.z < b.lastZ - 4.5;
  }

  // tx, ty: the sideways part of gravity, sin(tilt), pointing right and down the screen.
  function step(w, tx, ty) {
    if (w.done) return;
    const c = w.c, b = w.ball;
    w.time += DT;
    movePlatforms(w);
    for (const [n, at] of w.crumbled) if (w.time - at > BACK) w.crumbled.delete(n);

    if (b.dead > 0) {
      b.dead -= DT;
      if (b.dead <= 0) {
        const p = w.respawn;
        w.ball = newBall(p, p.z + 1.4); w.crumbled.clear();
        w.events.push({ type: 'respawn' });
      } else { b.vz -= GRAVITY * DT; b.z += b.vz * DT; }
    } else if (stepBall(w, b, tx, ty)) {
      b.dead = 0.6; w.falls++;
      w.events.push({ type: 'fall' });
    }

    for (const m of w.steelies) {
      const s = m.ball, [zx, zy, zw, zh] = m.s.zone, p = w.ball;
      const seen = !p.dead && p.x > zx && p.x < zx + zw && p.y > zy && p.y < zy + zh && Math.abs(p.z - s.z) < 1;
      const gx = seen ? p.x : m.s.x, gy = seen ? p.y : m.s.y;
      const dx = gx - s.x, dy = gy - s.y, d = Math.hypot(dx, dy) || 1, pull = seen ? 0.075 : Math.min(0.1, d * 0.1);
      if (stepBall(w, s, (dx / d) * pull - s.vx * 0.02, (dy / d) * pull - s.vy * 0.02)) m.ball = newBall(m.s, m.s.z + 1.4);
      const ex = p.x - s.x, ey = p.y - s.y, ez = p.z - s.z, e = Math.hypot(ex, ey) || 1e-6;
      if (!p.dead && e < 2 * R && Math.abs(ez) < 0.6) {
        const nx = ex / e, ny = ey / e, push = (2 * R - e) / 2;
        p.x += nx * push; p.y += ny * push; s.x -= nx * push; s.y -= ny * push;
        const rel = (p.vx - s.vx) * nx + (p.vy - s.vy) * ny;
        if (rel < 0) {
          const jn = -1.6 * rel / 2 + 0.2;
          p.vx += jn * nx; p.vy += jn * ny; s.vx -= jn * nx; s.vy -= jn * ny;
          w.events.push({ type: 'clack', speed: -rel });
        }
      }
    }

    const p = w.ball;
    if (p.dead) return;
    const near = (q, r) => Math.hypot(p.x - q.x, p.y - q.y) < r && Math.abs(p.z - q.z) < 0.8;
    c.gems.forEach((g, n) => { if (!w.got[n] && near(g, 0.75)) { w.got[n] = true; w.events.push({ type: 'gem', n }); } });
    c.checks.forEach((q, n) => {
      if (w.reached[n] || !p.on || !near(q, 1.5)) return;
      for (let k = 0; k <= n; k++) w.reached[k] = true;
      w.respawn = q; w.events.push({ type: 'check', n });
    });
    if (p.on && near(c.goal, 0.85)) { w.done = true; w.events.push({ type: 'goal' }); }
  }

  root.World = { COURSES, DT, R, DECK, CRACK, DIRS, create, step, tileAt, floorZ, heightOn, slopeOn };
  if (typeof module !== 'undefined') module.exports = root.World;
})(typeof globalThis !== 'undefined' ? globalThis : this);
