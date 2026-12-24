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
    orange: { drag: 0.55, grip: 1 },   // only there while the switches say orange
    blue: { drag: 0.55, grip: 1 },     // only there while the switches say blue
    drum: { drag: 0.55, grip: 1 },
  };
  // What the marble is made of. air: how well it steers off the ground. wind: how hard fans push it.
  const KIND = {
    glass: { pull: 1, fall: 1, air: 0.25, wind: 1, drag: 0 },
    paper: { pull: 0.9, fall: 0.35, air: 0.85, wind: 1.3, drag: 0.8 },
    iron: { pull: 0.9, fall: 1, air: 0.2, wind: 0.12, drag: 0.2 },
  };
  const AIM = Math.sin((15 * Math.PI) / 180);   // tilt that swings a cannon, or winds a catapult, all the way
  const FUSE = 3;
  const CRATE = 0.9;

  // ---------- building courses ----------

  // A tile keeps the height of its four corners [nw, ne, sw, se], so floors, ramps and curved land are all one thing.
  // Courses have a ground layer (tiles) and an optional layer of bridges above it (deck).
  function builder(name, w, h, par, theme) {
    const c = {
      name, w, h, par, theme, tiles: new Array(w * h).fill(null), deck: new Array(w * h).fill(null),
      gems: [], checks: [], bumpers: [], platforms: [], steelies: [], sweepers: [], launchers: [],
      cannons: [], catapults: [], tubes: [], pads: [], fans: [], crates: [], changers: [], drums: [], boulder: null, start: null, goal: null,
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
      gem(x, y, up = 0) { c.gems.push({ x, y, up }); return b; },
      check(x, y) { c.checks.push({ x, y }); return b; },
      bumper(x, y) { c.bumpers.push({ x, y, r: 0.42 }); return b; },
      // Slides by dx, dy. With dz it is a lift: a solid column that rises out of the ground.
      platform(p) { c.platforms.push({ dx: 0, dy: 0, dz: 0, ...p }); return b; },
      sweeper(x, y, len, speed, arms = 2) { c.sweepers.push({ x, y, len, speed, arms }); return b; },
      // Throws the marble in an arc that comes down at tx, ty.
      launcher(x, y, tx, ty, apex) { c.launchers.push({ x, y, tx, ty, apex }); return b; },
      // Roll in and tilt to aim. Tilting all the way moves the landing spot rx, ry away from tx, ty.
      cannon(x, y, tx, ty, rx, ry, apex, tz) { c.cannons.push({ x, y, tx, ty, rx, ry, apex, tz }); return b; },
      // Tip away from dir to wind it up, then flick back. Lands between near and far tiles away.
      catapult(x, y, dir, near, far, apex) { c.catapults.push({ x, y, dir, near, far, apex }); return b; },
      // A glass pipe through [x, y, z] points. With next, tilt picks which of those pipes comes after it.
      tube(pts, next) { c.tubes.push({ ...curve(pts), next }); return b; },
      pad(x, y) { c.pads.push({ x, y }); return b; },
      // Blows towards dir, or up to `top` above z when dir is U. With period it comes in gusts.
      fan(f) { c.fans.push({ push: 9, top: 2.5, period: 0, ...f }); return b; },
      crate(x, y, w2 = 1, h2 = 1) { for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) c.crates.push({ x: x + i, y: y + j }); return b; },
      changer(x, y, kind) { c.changers.push({ x, y, kind }); return b; },
      // A trampoline that throws the marble h high.
      drum(x, y, r, z, h) { const m = { x, y, r, z, h }; m.tile = { z: [z, z, z, z], surf: 'drum', drum: m }; c.drums.push(m); return b; },
      boulder(r, speed, pts) { c.boulder = { r, speed, ...curve(pts) }; return b; },
      steelie(x, y, zone) { c.steelies.push({ x, y, zone }); return b; },
      start(x, y) { c.start = { x, y }; return b; },
      goal(x, y) { c.goal = { x, y }; return b; },
      done() {
        for (const p of [c.start, c.goal, ...c.gems, ...c.checks, ...c.bumpers, ...c.sweepers, ...c.launchers, ...c.steelies,
          ...c.cannons, ...c.catapults, ...c.pads, ...c.changers]) p.z = floorZ(c, p.x, p.y);
        for (const p of c.crates) p.z = floorZ(c, p.x + 0.5, p.y + 0.5);
        for (const g of c.gems) g.z += g.up;
        for (const l of [...c.launchers, ...c.cannons]) if (l.tz === undefined) l.tz = floorZ(c, l.tx, l.ty);
        if (c.boulder) for (const q of c.checks) {   // how far along its road the boulder is when it reaches each checkpoint
          let near = Infinity;
          for (let s = 0; s < c.boulder.len; s += 0.25) { const k = along(c.boulder, s), d = Math.hypot(k.x - q.x, k.y - q.y); if (d < near) { near = d; q.s = s; } }
        }
        return c;
      },
    };
    return b;
  }

  // A smooth line through points, measured so it can be followed at a steady speed.
  function curve(pts) {
    const out = [[...pts[0], 0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let k = 1; k <= 12; k++) {
        const t = k / 12, p = [0, 1, 2].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t));
        const q = out[out.length - 1];
        out.push([...p, q[3] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])]);
      }
    }
    return { pts: out, len: out[out.length - 1][3] };
  }
  function along(line, s) {
    let i = 1;
    while (i < line.pts.length - 1 && line.pts[i][3] < s) i++;
    const a = line.pts[i - 1], b = line.pts[i], len = b[3] - a[3] || 1e-6, f = Math.min(1, Math.max(0, (s - a[3]) / len));
    const v = (n) => a[n] + (b[n] - a[n]) * f;
    return { x: v(0), y: v(1), z: v(2), dx: (b[0] - a[0]) / len, dy: (b[1] - a[1]) / len, dz: (b[2] - a[2]) / len };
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

  // Island to island by cannon: a wide one, one with a choice, a moving deck, and a shot at the bullseye.
  function broadside() {
    const b = builder('Broadside', 27, 68, 50, 8);
    b.floor(9, 1, 7, 6, 8).cannon(12.5, 5.2, 13, 17, 6, 4, 13);
    b.floor(10, 14, 6, 6, 6).floor(17, 14, 4, 4, 6).launcher(20.2, 17.2, 12.5, 17, 9.5);
    b.ramp(7, 16, 3, 2, 'E', 5, 6).floor(3, 14, 4, 5, 5).cannon(4.6, 17.2, 8.5, 31, 6, 4, 10);
    b.floor(2, 28, 4, 4, 3).launcher(3, 31, 11.5, 31.5, 7.5);
    b.floor(9, 29, 6, 6, 3).cannon(13.8, 33.8, 15, 46, 8, 3, 8.5, 1);
    b.platform({ x: 7, y: 44, w: 5, h: 4, z: 1, dx: 9, period: 10 });
    b.floor(2, 43, 5, 6, 1).floor(21, 43, 5, 7, 1).cannon(23.5, 48.6, 13, 60, 6, 4, 6);
    b.land(8, 55, 10, 10, (x, y) => -2 + 0.035 * Math.hypot(x - 13, y - 60) ** 2, (x, y) => Math.hypot(x - 13, y - 60) < 4.8);
    return b.gem(18.2, 15.2).gem(4.6, 29.2).gem(3.2, 44.4)
      .start(12.5, 2.5).check(12.5, 17).check(4.6, 15).check(11.6, 31).check(23.5, 45).goal(13, 60).done();
  }

  // Up the screen, over the walls and into the castle, one throw at a time.
  function siege() {
    const b = builder('Siege', 32, 61, 38, 9);
    b.floor(6, 53, 7, 7, 0).catapult(9.5, 54.6, 'N', 4, 12, 5);
    b.floor(7, 43, 5, 6, 1).catapult(9.5, 44.2, 'N', 2, 15, 9);
    b.wall(4, 38, 11, 2, 3.4).floor(4, 29, 11, 9, 1.5).wall(3, 29, 1, 11, 3.4).wall(3, 28, 13, 1, 3.4).wall(15, 34, 1, 6, 3.4).steelie(6.5, 31.5, [4, 29, 11, 9]);
    b.floor(15, 29, 2, 5, 1.5).catapult(15.8, 31.5, 'E', 1.5, 13, 9);
    b.floor(18, 30, 3, 3, 5).floor(21, 31, 4, 1, 5).floor(25, 28, 5, 6, 5).catapult(27.5, 29.4, 'N', 4, 15, 13);
    b.floor(26, 21, 3, 4, 7).launcher(27.5, 21.8, 27.5, 16, 12);
    b.floor(24, 12, 7, 8, 8).wall(24, 11, 7, 1, 8).wall(31, 11, 1, 9, 8).bumper(26, 14.5).bumper(28.6, 13.6);
    b.ramp(18, 13, 6, 3, 'E', 10, 8).floor(12, 11, 6, 7, 10).wall(12, 10, 6, 1, 10).wall(11, 10, 1, 8, 10);
    return b.gem(9.5, 39).gem(19.5, 31.5).gem(27.5, 23.6)
      .start(9.5, 58).check(9.5, 47).check(9.5, 34.5).check(27.5, 32).check(27.5, 17.5).goal(14.5, 14).done();
  }

  // Glass pipes that fork, and floors that swap every time a switch is rolled over.
  function switchyard() {
    const b = builder('Switchyard', 28, 48, 52, 10);
    b.floor(2, 2, 6, 5, 10).tube([[7.4, 4.5, 10], [9.5, 4.5, 10.4], [13, 4.6, 9.6], [16.4, 6, 9], [16.4, 9.4, 8.7], [13, 9.6, 8.8], [12, 7, 9.6], [14, 5.6, 10.6], [18, 7.6, 9], [17, 11, 7.4], [16, 13.8, 7.1]]);
    b.floor(9, 13, 10, 6, 7).pad(16.8, 17);
    b.floor(5, 15, 4, 2, 7, 'orange').floor(2, 14, 3, 4, 7);
    b.floor(11, 19, 2, 6, 7, 'blue').floor(10, 25, 4, 4, 7).pad(12, 27.4).floor(14, 26, 5, 2, 7, 'orange').floor(19, 24, 5, 6, 7);
    b.tube([[21.5, 29.2, 7], [21.5, 31, 7.4], [19, 33, 6.8], [15, 33, 6.4]], [1, 2]);
    b.tube([[15, 33, 6.4], [13, 33.4, 6.2], [12, 35.4, 5], [10.4, 37.4, 3.4], [9, 38.4, 3.1]]);
    b.tube([[15, 33, 6.4], [13, 32.6, 6.4], [11.6, 31, 6.2], [9, 30.4, 5], [7.4, 30.4, 4.1]]);
    b.floor(4, 29, 4, 3, 4).ramp(4, 32, 3, 5, 'S', 4, 3).floor(3, 37, 8, 6, 3);
    b.floor(11, 39, 4, 2, 3, 'orange').floor(15, 38, 3, 4, 3).pad(16.5, 40).floor(16, 42, 1, 3, 3, 'orange').floor(15, 45, 3, 2, 3);
    b.floor(18, 39, 4, 2, 3, 'blue').floor(22, 37, 5, 6, 3);
    return b.gem(3, 16).gem(4.8, 30.5).gem(16.5, 46.2)
      .start(4, 4.5).check(11, 15).check(12, 25.8).check(21.5, 26).check(7, 40).goal(24.8, 40).done();
  }

  // Iron smashes crates and shrugs off the wind; paper rides it.
  function featherweight() {
    const b = builder('Featherweight', 27, 50, 55, 11);
    b.floor(2, 1, 7, 6, 3).changer(3.4, 5.4, 'iron').floor(5, 7, 3, 10, 3).crate(5, 8, 3, 1);
    b.fan({ x: 5, y: 10, w: 3, h: 5, dir: 'E', push: 12, z: 3 });
    b.floor(2, 17, 9, 6, 3).crate(2, 19, 2, 1).crate(3, 17, 1, 2).changer(9.2, 21.2, 'paper');
    b.floor(11, 19, 1, 3, 3).floor(12, 18, 3, 4, 3).fan({ x: 12, y: 18, w: 3, h: 4, dir: 'U', z: 3, top: 5.8 });
    b.floor(15, 16, 6, 7, 8).fan({ x: 15, y: 23, w: 6, h: 9, dir: 'S', push: 4, z: 6, top: 6 });
    b.floor(21, 24, 3, 4, 5.4).fan({ x: 20, y: 28, w: 4, h: 4, dir: 'U', z: 5, top: 3 }).floor(14, 32, 8, 6, 5);
    b.floor(4, 34, 10, 3, 5).fan({ x: 10, y: 34, w: 2, h: 3, dir: 'S', push: 11, z: 5, period: 3.4 }).fan({ x: 6, y: 34, w: 2, h: 3, dir: 'N', push: 11, z: 5, period: 3.4, phase: 0.5 });
    b.floor(0, 33, 4, 6, 5).fan({ x: 0, y: 33, w: 2, h: 2, dir: 'U', z: 5, top: 3.8 }).floor(0, 30, 4, 3, 8);
    b.changer(3, 37.6, 'iron').ramp(0, 39, 3, 4, 'S', 5, 3).floor(0, 43, 14, 6, 3).crate(6, 43, 1, 6).crate(9, 43, 1, 6);
    return b.gem(2.6, 17.8).gem(22.6, 26.5).gem(3.2, 31.2)
      .start(6, 2.6).check(6.5, 20.4).check(18, 18.5).check(18, 35).check(2.4, 36).goal(12, 46).done();
  }

  // Nothing to roll on but drum skins: steer in the air, land, and get thrown again.
  function drumline() {
    const b = builder('Drumline', 20, 60, 50, 12);
    b.floor(7, 1, 6, 4, 6).drum(10, 6.6, 1.5, 5.6, 2.8).drum(10, 9.8, 1.5, 5.4, 2.8).drum(7.6, 12, 1.4, 5.2, 2.8).drum(4.8, 11.2, 1.3, 5.2, 2.8).drum(9.8, 14.9, 1.5, 5, 2.8);
    b.floor(8, 17, 5, 4, 4.4);
    b.drum(10.5, 22.6, 1.5, 4.4, 3.4).drum(8, 25, 1.4, 5.6, 3.4).drum(9.6, 27.9, 1.4, 6.8, 3.4).drum(12.6, 29.3, 1.5, 7.8, 3.4).drum(15.6, 28, 1.3, 8, 3.4);
    b.floor(10, 31, 6, 5, 8.4).drum(13, 37.6, 1.7, 8.2, 7);
    const r = (x, y) => Math.hypot(x - 9.5, y - 43.4);
    b.land(5, 39, 9, 9, (x, y) => 5 + 0.03 * r(x, y) ** 2, (x, y) => r(x, y) < 3.8);
    b.drum(9.5, 48.6, 1.4, 4.8, 2.8).drum(12, 50.8, 1.2, 4.2, 2.8).drum(9.6, 53, 1.2, 3.6, 2.8).drum(6.6, 51.6, 1.2, 4, 2.8);
    b.floor(10, 55, 5, 4, 2);
    return b.gem(4.8, 11.2, 0.9).gem(15.6, 28, 0.9).gem(6.6, 51.6, 0.9)
      .start(10, 2.4).check(10.5, 19).check(13, 34).check(9.5, 43.4).goal(12.6, 57).done();
  }

  // A stone as wide as the road is rolling down behind you.
  function runaway() {
    const b = builder('Runaway', 27, 64, 34, 13);
    const road = (x, y, w, h, dir, z0, z1) => {
      b.ramp(x, y, w, h, dir, z0, z1);
      if (dir === 'S') b.rail(x - 1, y, 1, h, 'S', z0, z1).rail(x + w, y, 1, h, 'S', z0, z1);
      else b.rail(x, y - 1, w, 1, 'E', z0, z1).rail(x, y + h, w, 1, 'E', z0, z1);
    };
    b.floor(3, 1, 4, 6, 14).wall(2, 0, 1, 7, 14).wall(7, 0, 1, 7, 14).ramp(3, 0, 4, 1, 'S', 14.8, 14);
    road(3, 7, 4, 16, 'S', 14, 10.5);
    b.hole(3, 11, 2, 1).hole(5, 15, 2, 1).hole(3, 19, 2, 1);
    b.floor(3, 23, 4, 4, 10.5).wall(2, 23, 1, 5, 10.5).wall(3, 27, 4, 1, 10.5);
    road(7, 23, 13, 4, 'E', 10.5, 8);
    b.bumper(11, 24.4).bumper(14, 25.8).bumper(17, 24.4);
    b.floor(20, 23, 4, 4, 8).wall(24, 23, 1, 4, 8).floor(21, 19, 2, 4, 8).wall(20, 19, 1, 4, 8).wall(23, 19, 1, 4, 8).wall(20, 18, 4, 1, 8);
    road(20, 27, 4, 11, 'S', 8, 5.5);
    b.floor(20, 30, 4, 3, 7.05, 'ice').hole(20, 33, 1, 2).hole(23, 33, 1, 2);
    b.floor(20, 38, 4, 4, 5.5).wall(24, 38, 1, 5, 5.5).wall(20, 42, 4, 1, 5.5);
    road(7, 38, 13, 4, 'E', 3, 5.5);
    b.hole(15, 38, 1, 2).hole(12, 40, 1, 2).hole(9, 38, 1, 2);
    b.floor(3, 38, 4, 4, 3).wall(2, 38, 1, 4, 3).wall(3, 37, 4, 1, 3);
    road(3, 42, 4, 7, 'S', 3, 1.5);
    b.floor(3, 49, 4, 2, 1.5, 'boost', 'S').ramp(3, 51, 4, 1, 'S', 1.5, 1.9).floor(1, 56, 8, 7, 0).wall(1, 63, 8, 1, 0);
    return b.gem(22, 20.2).gem(20.8, 41).gem(3.8, 41.2)
      .boulder(1.75, 4.1, [[5, -3, 17], [5, 1, 14.2], [5, 7, 14], [5, 15, 12.25], [5, 22, 10.7], [6.2, 24.6, 10.5], [9, 25, 10.1], [14, 25, 9.15], [20, 25, 8], [21.8, 26.2, 8], [22, 29, 7.55], [22, 34, 6.4], [21.8, 38.6, 5.5], [20, 40, 5.5], [14, 40, 4.35], [8, 40, 3.2], [5.4, 40.6, 3], [5, 43, 2.8], [5, 49, 1.5], [5, 52, 1.7], [5, 53.8, -1], [5, 54.4, -12]])
      .start(5, 4.6).check(5.2, 24.8).check(22, 25.4).check(22, 40).check(5, 40).goal(5, 60).done();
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
    for (const m of c.drums) if (m.z > z && m.z <= limit && Math.hypot(x - m.x, y - m.y) < m.r) { z = m.z; tile = m.tile; }
    return { z, tile };
  }
  const floorZ = (c, x, y, limit = Infinity) => surface(c, x, y, limit).z;

  const COURSES = [warmUp(), switchback(), dunes(), labyrinth(), bumperFalls(), clockwork(), corkscrew(), longWayDown(),
    broadside(), siege(), switchyard(), featherweight(), drumline(), runaway()];

  const newBall = (p, z) => ({ x: p.x, y: p.y, z, vx: 0, vy: 0, vz: 0, on: false, lastZ: z, plat: null, dead: 0, shot: 0, kind: 'glass', held: null, drummed: false });

  function create(index) {
    const c = COURSES[index];
    return {
      c, index, time: 0, falls: 0, done: false, events: [],
      ball: newBall(c.start, c.start.z + 1.4),
      respawn: c.start, reached: c.checks.map(() => false), got: c.gems.map(() => false),
      plats: c.platforms.map((p) => ({ p, x: p.x, y: p.y, z: p.z, dx: 0, dy: 0 })),
      steelies: c.steelies.map((s) => ({ s, ball: newBall(s, s.z) })),
      bumped: c.bumpers.map(() => -9), fired: c.launchers.map(() => -9), crumbled: new Map(),
      phase: 0, broken: c.crates.map(() => false), save: { phase: 0, kind: 'glass', broken: c.crates.map(() => false) },
      at: new Map(),          // when each cannon, drum and switch last did something
      pad: null, tap: false, rock: c.boulder && { s: 0, hold: Infinity, v: 0, ...along(c.boulder, 0) },
    };
  }

  const CRACK = 0.6, BACK = 4;     // seconds from the first touch until a tile drops, and until it returns
  const goneIn = (w) => (n) => {
    const t = w.c.tiles[n];
    if (t && (t.surf === 'orange' || t.surf === 'blue')) return (t.surf === 'blue') !== !!w.phase;
    const at = w.crumbled.get(n);
    return at !== undefined && w.time - at > CRACK;
  };
  const floorNow = (w, x, y, limit) => surface(w.c, x, y, limit, goneIn(w)).z;
  // Gusts swell and die: 0 is still, 1 is full force.
  const gust = (f, time) => (f.period ? Math.min(1, Math.max(0, 0.5 + 2.2 * Math.sin((time / f.period + (f.phase || 0)) * 2 * Math.PI))) : 1);

  const ride = (p, time) => Math.min(1, Math.max(0, 0.5 - 0.9 * Math.cos((2 * Math.PI * time) / p.period)));
  function movePlatforms(w) {
    for (const q of w.plats) {
      const f = ride(q.p, w.time);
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

  // Send the marble through the air so it comes down exactly at tx, ty.
  function throwTo(b, tx, ty, tz, apex) {
    apex = Math.max(apex, tz + 0.6, b.z + 0.6);
    const vz = Math.sqrt(2 * GRAVITY * (apex - b.z)), air = vz / GRAVITY + Math.sqrt((2 * (apex - tz)) / GRAVITY);
    return { vx: (tx - b.x) / air, vy: (ty - b.y) / air, vz, air };
  }
  function fly(b, tx, ty, tz, apex, shot) {
    const f = throwTo(b, tx, ty, tz, apex);
    b.vx = f.vx; b.vy = f.vy; b.vz = f.vz;
    b.on = false; b.shot = shot; b.held = null;
  }

  // The marble is inside something: a cannon, a catapult or a pipe.
  function stepHeld(w, b, tx, ty) {
    const h = b.held, m = h.m, c = w.c;
    h.t += DT; b.on = false; b.plat = null; b.vx = b.vy = b.vz = 0;
    if (h.kind === 'tube') {
      if (m.next) {
        const score = m.next.map((n) => { const k = along(c.tubes[n], 1.6), a = along(c.tubes[n], 0); return tx * (k.x - a.x) + ty * (k.y - a.y); });
        const top = score[0] > score[1] ? 0 : 1;
        if (Math.abs(score[0] - score[1]) > 0.04) h.pick = top;
      }
      h.v += (8 - h.v) * DT * 3; h.s += h.v * DT;
      if (h.s >= m.len && m.next) { h.s -= m.len; h.m = c.tubes[m.next[h.pick]]; h.pick = 0; }
      const k = along(h.m, h.s);
      b.x = k.x; b.y = k.y; b.z = k.z; b.vx = k.dx * h.v; b.vy = k.dy * h.v; b.lastZ = b.z;
      if (h.s >= h.m.len) { b.held = null; b.vx = k.dx * 4; b.vy = k.dy * 4; w.events.push({ type: 'pop' }); }
      return;
    }
    let go = false;
    if (h.kind === 'cannon') {
      const l = Math.max(AIM, Math.hypot(tx, ty));
      h.ax += (tx / l - h.ax) * DT * 7; h.ay += (ty / l - h.ay) * DT * 7;
      h.x = m.tx + h.ax * m.rx; h.y = m.ty + h.ay * m.ry;
      go = h.t > FUSE || (w.tap && h.t > 0.35);
      b.x = m.x; b.y = m.y; b.z = m.z + 0.7;
    } else {
      const d = DIRS[m.dir], pull = Math.min(1, Math.max(0, -(tx * d[0] + ty * d[1]) / AIM));
      // Easing off slowly lowers the throw; letting go quickly fires it.
      if (pull > h.wind) h.wind += (pull - h.wind) * DT * 9; else h.wind = Math.max(pull, h.wind - 0.5 * DT);
      if (h.wind > 0.15) h.armed = true;
      go = h.armed && (pull < h.wind - 0.3 || pull < 0.03);
      const dist = m.near + (m.far - m.near) * h.wind;
      h.x = m.x + d[0] * dist; h.y = m.y + d[1] * dist;
      b.x = m.x - d[0] * 0.75 * h.wind; b.y = m.y - d[1] * 0.75 * h.wind; b.z = m.z + 0.75 - 0.5 * h.wind;
    }
    const z = floorNow(w, h.x, h.y, m.apex - 0.3);
    h.hit = z > -99; h.z = h.hit ? z : m.tz !== undefined && m.tz > -99 ? m.tz : m.z;
    // A moving deck counts if it will be there by the time the marble comes down.
    if (!h.hit) {
      const then = w.time + throwTo(b, h.x, h.y, h.z, m.apex).air;
      h.hit = c.platforms.some((p) => { const f = ride(p, then), x = h.x - p.x - p.dx * f, y = h.y - p.y - p.dy * f; return x > 0.5 && y > 0.5 && x < p.w - 0.5 && y < p.h - 0.5 && Math.abs(p.z + p.dz * f - h.z) < 0.5; });
    }
    if (go) {
      b.lastZ = Math.min(m.z, h.z);
      fly(b, h.x, h.y, h.z, m.apex, 2);
      w.at.set(m, w.time); w.events.push({ type: 'fire', kind: h.kind });
    }
  }

  // Things on the floor that only the marble sets off.
  function touch(w, b) {
    const c = w.c, at = (q, r) => Math.hypot(b.x - q.x, b.y - q.y) < r && Math.abs(b.z - q.z) < 0.35;
    const hold = (kind, m, more) => { b.held = { kind, m, t: 0, ...more }; b.on = false; w.events.push({ type: 'load', kind, first: !w.at.has(m) }); };
    for (const m of c.cannons) if (at(m, 0.55)) return hold('cannon', m, { ax: 0, ay: 0, x: m.tx, y: m.ty, z: m.tz });
    for (const m of c.catapults) if (at(m, 0.55)) return hold('catapult', m, { wind: 0, armed: false, x: m.x, y: m.y, z: m.z });
    for (const m of c.tubes) { const p = m.pts[0]; if (at({ x: p[0], y: p[1], z: p[2] }, 0.6)) return hold('tube', m, { s: 0, v: 3, pick: 0 }); }
    for (const m of c.changers) if (b.kind !== m.kind && at(m, 0.6)) { b.kind = m.kind; w.events.push({ type: 'change', kind: m.kind }); }
    if (w.pad && !at(w.pad, 0.85)) w.pad = null;
    for (const m of c.pads) if (!w.pad && at(m, 0.6)) { w.pad = m; w.phase = 1 - w.phase; w.at.set(m, w.time); w.events.push({ type: 'switch' }); }
  }

  function stepBall(w, b, tx, ty) {
    const c = w.c, K = KIND[b.kind];
    let ax = tx * TILT * K.pull, ay = ty * TILT * K.pull, drag = b.shot === 2 ? 0 : 0.05;
    const gone = goneIn(w), here = b.plat ? null : surface(c, b.x, b.y, b.z + 0.4, gone).tile, t = here;
    if (b.on) {
      const s = SURF[t ? t.surf : 'floor'];
      ax *= s.grip; ay *= s.grip; drag = s.drag + K.drag * 0.3;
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
    } else {
      // Cannon and catapult shots land where they were aimed; off a drum the marble steers almost as well as on the ground.
      const k = b.shot === 2 ? 0 : b.shot ? 0.15 : b.drummed ? 1.1 : K.air;
      ax *= k; ay *= k; if (!b.shot) drag += K.drag + (b.drummed ? 0.2 : 0);
    }
    let sink = 3;   // paper flutters down no faster than this, and slower still on a breeze
    for (const f of c.fans) {
      if (b.x < f.x || b.x > f.x + f.w || b.y < f.y || b.y > f.y + f.h || b.z < f.z - 0.6 || b.z > f.z + f.top) continue;
      const force = gust(f, w.time) * K.wind;
      if (f.dir !== 'U') { sink = 1.2; ax += DIRS[f.dir][0] * f.push * force; ay += DIRS[f.dir][1] * f.push * force; }
      else if (b.kind === 'paper') {
        const want = Math.min(3.6, (f.z + f.top - 0.4 - b.z) * 2.4);
        if (b.on) { b.on = false; b.z += 0.07; }
        b.vz += (want - b.vz) * DT * 8 + GRAVITY * K.fall * DT;
      }
    }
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

    c.crates.forEach((m, n) => {
      if (w.broken[n] || b.z > m.z + CRATE || b.z < m.z - 0.6) return;
      const d = Math.hypot(b.x - Math.min(m.x + 1, Math.max(m.x, b.x)), b.y - Math.min(m.y + 1, Math.max(m.y, b.y)));
      if (d >= R) return;
      if (b.shot || (b.kind === 'iron' && Math.hypot(b.vx, b.vy) > 1.2)) {
        w.broken[n] = true; b.vx *= 0.86; b.vy *= 0.86; w.events.push({ type: 'smash', n });
      } else pushOut(w, b, m.x, m.y, m.x + 1, m.y + 1, () => m.z + CRATE);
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
    if (tile && tile.drum && !under && b.z - ground < 0.06 && (b.on || b.z <= ground)) {
      const m = tile.drum;
      b.z = ground + 0.01; b.vz = Math.sqrt(2 * GRAVITY * m.h); b.vx *= 0.8; b.vy *= 0.8;
      b.on = false; b.shot = 0; b.drummed = true; b.lastZ = ground;
      w.at.set(m, w.time); w.events.push({ type: 'drum', high: m.h > 5 });
    } else if (b.on && b.z - ground < 0.06) {
      b.z = ground; b.vz = 0;
      if (!under) { const [sx, sy] = slopeOn(tile, b.x, b.y); b.vz = b.vx * sx + b.vy * sy; }
    } else {
      b.on = false;
      b.vz -= GRAVITY * (b.shot ? 1 : K.fall) * DT;
      if (b.kind === 'paper' && !b.shot) b.vz = Math.max(b.vz, -sink);
      b.z += b.vz * DT;
      if (b.z <= ground && !(tile && tile.drum && !under)) {
        const hit = -b.vz;
        b.z = ground;
        if (b.shot) { const k = b.shot === 2 ? 0.1 : 0.3; b.vx *= k; b.vy *= k; b.shot = 0; }   // launches come down soft, on the spot
        if (b === w.ball && hit > 2) w.events.push({ type: 'land', speed: hit });
        if (hit > 3 && !under) b.vz = hit * 0.28;   // decks and lifts catch the marble, or they would slide out from under it
        else b.on = true;
      }
    }
    b.plat = b.on ? under : null;
    if (b.on) {
      b.lastZ = b.z; b.shot = 0; b.drummed = false;
      c.launchers.forEach((l, n) => {
        if (b !== w.ball || Math.hypot(b.x - l.x, b.y - l.y) > 0.6 || Math.abs(b.z - l.z) > 0.3) return;
        fly(b, l.tx, l.ty, l.tz, l.apex, 1); b.z += 0.07;
        w.fired[n] = w.time; w.events.push({ type: 'launch', n });
      });
      if (b === w.ball && b.on) touch(w, b);
    }
    return ground === -Infinity && b.z < b.lastZ - 4.5;
  }

  // The boulder waits for the marble to set off, then never stops.
  function stepRock(w) {
    const k = w.rock, p = w.ball, B = w.c.boulder;
    if (k.hold === Infinity && Math.hypot(p.x - w.c.start.x, p.y - w.c.start.y) > 2) k.hold = 0.8;
    if ((k.hold -= DT) > 0 || k.s >= B.len) return;
    k.v += (B.speed - k.v) * DT * 2; k.s += k.v * DT;
    Object.assign(k, along(B, k.s));
    if (!p.dead && Math.hypot(p.x - k.x, p.y - k.y, p.z + R - k.z - B.r) < B.r + R - 0.12) {
      p.dead = 0.9; p.vz = 0; p.squashed = true; w.falls++; w.events.push({ type: 'squash' });
    }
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
        w.ball.kind = w.save.kind; w.phase = w.save.phase; w.broken = w.save.broken.slice(); w.pad = null;
        if (w.rock) Object.assign(w.rock, { s: Math.max(0, (p.s || 0) - 9), v: 0, hold: 1.2 }, along(w.c.boulder, Math.max(0, (p.s || 0) - 9)));
        w.events.push({ type: 'respawn' });
      } else if (!b.squashed) { b.vz -= GRAVITY * DT; b.z += b.vz * DT; }
    } else if (b.held) stepHeld(w, b, tx, ty);
    else if (stepBall(w, b, tx, ty)) {
      b.dead = 0.6; w.falls++;
      w.events.push({ type: 'fall' });
    }
    w.tap = false;
    if (w.rock) stepRock(w);

    for (const m of w.steelies) {
      const s = m.ball, [zx, zy, zw, zh] = m.s.zone, p = w.ball;
      const seen = !p.dead && !p.held && p.x > zx && p.x < zx + zw && p.y > zy && p.y < zy + zh && Math.abs(p.z - s.z) < 1;
      const gx = seen ? p.x : m.s.x, gy = seen ? p.y : m.s.y;
      const dx = gx - s.x, dy = gy - s.y, d = Math.hypot(dx, dy) || 1, pull = seen ? 0.075 : Math.min(0.1, d * 0.1);
      if (stepBall(w, s, (dx / d) * pull - s.vx * 0.02, (dy / d) * pull - s.vy * 0.02)) m.ball = newBall(m.s, m.s.z + 1.4);
      const ex = p.x - s.x, ey = p.y - s.y, ez = p.z - s.z, e = Math.hypot(ex, ey) || 1e-6;
      if (!p.dead && !p.held && e < 2 * R && Math.abs(ez) < 0.6) {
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
      w.respawn = q; w.save = { phase: w.phase, kind: p.kind, broken: w.broken.slice() };
      w.events.push({ type: 'check', n });
    });
    if (p.on && near(c.goal, 0.85)) { w.done = true; w.events.push({ type: 'goal' }); }
  }

  root.World = { COURSES, DT, R, DECK, CRACK, DIRS, FUSE, AIM, CRATE, GRAVITY, create, step, tileAt, floorZ, floorNow, heightOn, slopeOn, along, gust, ride, throwTo };
  if (typeof module !== 'undefined') module.exports = root.World;
})(typeof globalThis !== 'undefined' ? globalThis : this);
