// Dead Level: courses and physics. No rendering here, so tests/bot.js can play it in Node.
// Map axes: x runs right, y runs down the screen, z is height. One tile is one unit.
(function (root) {
  'use strict';

  const R = 0.32;          // marble radius
  const GRAVITY = 22;
  const TILT = 26;         // acceleration per unit of sin(tilt)
  const STEP_UP = 0.22;    // anything taller than this is a wall
  const MAX_SPEED = 14;
  const DT = 1 / 240;
  const DIRS = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] };
  const SURF = {
    floor: { drag: 0.55, grip: 1 },
    ice: { drag: 0.08, grip: 0.5 },
    grit: { drag: 3, grip: 1 },
    boost: { drag: 0.3, grip: 0.6 },
  };

  // ---------- building courses ----------

  function builder(name, w, h, par) {
    const c = {
      name, w, h, par, tiles: new Array(w * h).fill(null),
      gems: [], checks: [], bumpers: [], platforms: [], steelies: [], start: null, goal: null,
    };
    const put = (x, y, t) => { if (x >= 0 && y >= 0 && x < w && y < h) c.tiles[y * w + x] = t; };
    const each = (x, y, bw, bh, fn) => {
      for (let j = y; j < y + bh; j++) for (let i = x; i < x + bw; i++) put(i, j, fn(i, j));
    };
    const flat = (z, surf, wall, dir) => ({ a: z, sx: 0, sy: 0, surf: surf || 'floor', wall: !!wall, dir });
    const b = {
      c,
      floor(x, y, bw, bh, z, surf, dir) { each(x, y, bw, bh, () => flat(z, surf, false, dir)); return b; },
      wall(x, y, bw, bh, z) { each(x, y, bw, bh, () => flat(z + 0.6, 'floor', true)); return b; },
      hole(x, y, bw, bh) { each(x, y, bw, bh, () => null); return b; },
      // 'S': z0 at the north edge, z1 at the south edge. 'E': z0 at the west edge, z1 at the east.
      ramp(x, y, bw, bh, dir, z0, z1, surf) {
        const s = (z1 - z0) / (dir === 'S' ? bh : bw);
        each(x, y, bw, bh, (i, j) => dir === 'S'
          ? { a: z0 + s * (j - y), sx: 0, sy: s, surf: surf || 'floor' }
          : { a: z0 + s * (i - x), sx: s, sy: 0, surf: surf || 'floor' });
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
      platform(p) { c.platforms.push(p); return b; },
      steelie(x, y, zone) { c.steelies.push({ x, y, zone }); return b; },
      start(x, y) { c.start = { x, y }; return b; },
      goal(x, y) { c.goal = { x, y }; return b; },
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

  function warmUp() {
    const b = builder('Warm-Up', 17, 38, 40);
    b.map(0, 0, 3, [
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
    b.ramp(13, 11, 3, 3, 'S', 3, 1.5);
    b.map(0, 14, 1.5, [
      '.................',
      '.o...............',
      '.................',
      '....#....#.......',
      '....#    #.......',
      '....#    #.......',
      '....#....#.......',
      '.................',
      '.................',
      '.............o...',
    ]).hole(5, 18, 4, 2);
    b.ramp(1, 24, 3, 4, 'S', 1.5, 0);
    b.map(0, 28, 0, [
      '#...#############',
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
    return b.start(2.5, 8.5).check(14.5, 15.5).check(2.5, 29.8).goal(2.5, 35.5).c;
  }

  function switchback() {
    const b = builder('Switchback', 18, 29, 30);
    b.floor(1, 1, 4, 4, 5).floor(5, 2, 8, 2, 5).floor(13, 1, 4, 4, 5);
    b.ramp(14, 5, 2, 4, 'S', 5, 4).floor(13, 9, 4, 4, 4);
    b.ramp(8, 10, 5, 3, 'E', 3, 4);
    b.floor(1, 8, 7, 5, 3).hole(4, 9, 2, 1);
    b.ramp(2, 13, 2, 4, 'S', 3, 2).floor(1, 17, 4, 4, 2);
    b.floor(5, 17, 7, 3, 2, 'ice').wall(5, 20, 7, 1, 2).floor(12, 16, 5, 5, 2);
    b.ramp(13, 21, 3, 3, 'S', 2, 1);
    b.floor(11, 24, 7, 5, 0).floor(4, 25, 7, 2, 0).floor(0, 24, 4, 4, 0);
    return b.gem(9, 3).gem(1.5, 8.5).gem(17, 28)
      .start(2.5, 3).check(15, 10.5).check(3, 18.7).check(14.5, 18.5).goal(1.8, 26).c;
  }

  // A wooden labyrinth: two-wide corridors carved from a fixed seed, with holes to steer around.
  function labyrinth() {
    const cw = 7, ch = 9, P = 3, rnd = mulberry(11);
    const b = builder('Labyrinth', cw * P + 1, ch * P + 1, 50);
    b.wall(0, 0, cw * P + 1, ch * P + 1, 1);
    const open = (cx, cy, dx, dy) => {
      b.floor(cx * P + 1, cy * P + 1, 2, 2, 1);
      if (dx || dy) b.floor(cx * P + 1 + (dx > 0 ? 2 : dx < 0 ? -1 : 0), cy * P + 1 + (dy > 0 ? 2 : dy < 0 ? -1 : 0), dx ? 1 : 2, dy ? 1 : 2, 1);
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
    b.c.path = path.map(mid);
    return b.c;
  }

  function bumperFalls() {
    const b = builder('Bumper Falls', 31, 41, 40);
    b.floor(8, 0, 5, 4, 6).ramp(9, 4, 3, 4, 'S', 6, 5);
    b.floor(4, 8, 13, 8, 5).wall(3, 8, 1, 8, 5).wall(17, 8, 1, 8, 5);
    b.bumper(10.5, 10.2).bumper(7.5, 11.5).bumper(13.5, 11.5).bumper(9, 13.2).bumper(12, 13.2);
    b.gem(5, 9).gem(16, 9);
    b.floor(9, 16, 3, 2, 5);
    b.platform({ x: 9, y: 18, w: 3, h: 2.5, z: 5, dx: 0, dy: 4.5, period: 6 });
    b.floor(8, 25, 5, 3, 5).wall(8, 28, 5, 1, 5);
    b.floor(13, 25, 5, 3, 5, 'boost', 'E').ramp(18, 25, 2, 3, 'E', 5, 5.7);
    b.floor(23, 23, 7, 7, 4.5).wall(30, 23, 1, 7, 4.5);
    b.ramp(24, 30, 3, 5, 'S', 4.5, 3);
    b.floor(14, 35, 15, 4, 3).wall(14, 39, 10, 1, 3).steelie(18, 37, [14, 35, 15, 4]).gem(28.2, 38.2);
    b.floor(8, 34, 6, 6, 3);
    return b.start(10.5, 1.5).check(10.5, 16.8).check(9.8, 26.5).check(26.5, 26.5).goal(10, 37).c;
  }

  function longWayDown() {
    const b = builder('The Long Way Down', 24, 52, 55);
    b.floor(1, 1, 4, 4, 8).wall(5, 0, 8, 1, 8).floor(5, 1, 8, 3, 8, 'ice').floor(13, 0, 5, 5, 8);
    b.ramp(14, 5, 3, 3, 'S', 8, 7).floor(9, 8, 12, 7, 7);
    b.bumper(15.5, 10.5).bumper(12.5, 12.8).bumper(18, 12.5).bumper(12, 9.2).gem(20, 14);
    b.floor(4, 10, 5, 2, 7).floor(0, 9, 4, 5, 7);
    b.platform({ x: 0.5, y: 14, w: 3, h: 2.5, z: 7, dx: 0, dy: 5.5, period: 7 });
    b.floor(0, 22, 5, 4, 7).ramp(5, 22, 5, 3, 'E', 7, 5.5);
    b.floor(10, 21, 9, 6, 5.5).wall(10, 20, 9, 1, 5.5).hole(13, 23, 2, 2).steelie(17.5, 22.5, [10, 21, 9, 6]).gem(18.4, 21.6);
    b.floor(15, 27, 3, 3, 5.5, 'boost', 'S').ramp(15, 30, 3, 2, 'S', 5.5, 6.1);
    b.floor(12, 35, 9, 7, 5).wall(12, 42, 9, 1, 5);
    b.ramp(6, 37, 6, 3, 'E', 3.5, 5, 'ice').floor(0, 36, 6, 6, 3.5).wall(0, 35, 6, 1, 3.5);
    b.ramp(1, 42, 3, 4, 'S', 3.5, 2);
    b.floor(0, 46, 20, 5, 2).hole(6, 46, 1, 3).hole(10, 48, 1, 3).floor(14, 46, 2, 5, 2, 'grit').gem(10.5, 46.6);
    b.steelie(12.5, 48.5, [7, 46, 13, 5]);
    return b.start(2.5, 3).check(15.5, 2.5).check(1.8, 10.5).check(2, 23.8).check(16.5, 38.5).check(2.5, 39).goal(18, 48.5).c;
  }

  const COURSES = [warmUp(), switchback(), labyrinth(), bumperFalls(), longWayDown()];

  // ---------- physics ----------

  function tileAt(c, x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    return i < 0 || j < 0 || i >= c.w || j >= c.h ? null : c.tiles[j * c.w + i];
  }
  const heightOn = (t, i, j, x, y) => t.a + t.sx * (x - i) + t.sy * (y - j);
  function floorZ(c, x, y) {
    const t = tileAt(c, x, y);
    return t ? heightOn(t, Math.floor(x), Math.floor(y), x, y) : -Infinity;
  }

  const newBall = (p, z) => ({ x: p.x, y: p.y, z, vx: 0, vy: 0, vz: 0, on: false, lastZ: z, plat: null, dead: 0 });

  function create(index) {
    const c = COURSES[index];
    return {
      c, index, time: 0, falls: 0, done: false, events: [],
      ball: newBall(c.start, floorZ(c, c.start.x, c.start.y) + 1.4),
      respawn: c.start, reached: c.checks.map(() => false), got: c.gems.map(() => false),
      plats: c.platforms.map((p) => ({ p, x: p.x, y: p.y, dx: 0, dy: 0 })),
      steelies: c.steelies.map((s) => ({ s, ball: newBall(s, floorZ(c, s.x, s.y)) })),
      bumped: c.bumpers.map(() => -9),
    };
  }

  function movePlatforms(w) {
    for (const q of w.plats) {
      const f = Math.min(1, Math.max(0, 0.5 - 0.9 * Math.cos((2 * Math.PI * w.time) / q.p.period)));
      const nx = q.p.x + q.p.dx * f, ny = q.p.y + q.p.dy * f;
      q.dx = nx - q.x; q.dy = ny - q.y; q.x = nx; q.y = ny;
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
    const t = b.plat ? null : tileAt(c, b.x, b.y);
    if (b.on) {
      const s = SURF[t ? t.surf : 'floor'];
      ax *= s.grip; ay *= s.grip; drag = s.drag;
      if (t) {
        ax -= GRAVITY * 0.55 * t.sx; ay -= GRAVITY * 0.55 * t.sy;
        if (t.surf === 'boost') {
          const d = DIRS[t.dir];
          if (b.vx * d[0] + b.vy * d[1] < 11) { ax += 34 * d[0]; ay += 34 * d[1]; }
          // Boosters also centre the marble across the lane.
          if (d[0]) ay -= b.vy * 5; else ax -= b.vx * 5;
        }
      }
    } else { ax *= 0.25; ay *= 0.25; }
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
      const q = c.tiles[j * c.w + i];
      if (q) pushOut(w, b, i, j, i + 1, j + 1, (x, y) => heightOn(q, i, j, x, y));
    }
    for (const q of w.plats) if (b.z > q.p.z - 0.6) pushOut(w, b, q.x, q.y, q.x + q.p.w, q.y + q.p.h, () => q.p.z);
    c.bumpers.forEach((m, n) => {
      const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d >= R + m.r || b.z > floorZ(c, m.x, m.y) + 0.9) return;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
      b.x = m.x + nx * (R + m.r); b.y = m.y + ny * (R + m.r);
      const out = Math.max(6.5, -vn);
      b.vx += (out - vn) * nx; b.vy += (out - vn) * ny;
      w.bumped[n] = w.time;
      w.events.push({ type: 'bumper', n });
    });

    // What is under the marble now?
    let ground = floorZ(c, b.x, b.y), under = null;
    if (ground > b.z + 0.4) ground = -Infinity;
    for (const q of w.plats) {
      if (b.x > q.x && b.x < q.x + q.p.w && b.y > q.y && b.y < q.y + q.p.h && q.p.z > ground && q.p.z < b.z + 0.4) { ground = q.p.z; under = q; }
    }
    if (b.on && b.z - ground < 0.06) {
      const u = under ? null : tileAt(c, b.x, b.y);
      b.z = ground; b.vz = u ? b.vx * u.sx + b.vy * u.sy : 0;
    } else {
      b.on = false;
      b.vz -= GRAVITY * DT;
      b.z += b.vz * DT;
      if (b.z <= ground) {
        const hit = -b.vz;
        b.z = ground;
        if (b === w.ball && hit > 2) w.events.push({ type: 'land', speed: hit });
        if (hit > 3) b.vz = hit * 0.28;
        else b.on = true;
      }
    }
    b.plat = b.on ? under : null;
    if (b.on) b.lastZ = b.z;
    return ground === -Infinity && b.z < b.lastZ - 3.5;
  }

  // tx, ty: the sideways part of gravity, sin(tilt), pointing right and down the screen.
  function step(w, tx, ty) {
    if (w.done) return;
    const c = w.c, b = w.ball;
    w.time += DT;
    movePlatforms(w);

    if (b.dead > 0) {
      b.dead -= DT;
      if (b.dead <= 0) {
        const p = w.respawn;
        w.ball = newBall(p, floorZ(c, p.x, p.y) + 1.4);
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
      if (stepBall(w, s, (dx / d) * pull - s.vx * 0.02, (dy / d) * pull - s.vy * 0.02)) m.ball = newBall(m.s, floorZ(c, m.s.x, m.s.y) + 1.4);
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
    const near = (q, r) => Math.hypot(p.x - q.x, p.y - q.y) < r && Math.abs(p.z - floorZ(c, q.x, q.y)) < 0.8;
    c.gems.forEach((g, n) => { if (!w.got[n] && near(g, 0.75)) { w.got[n] = true; w.events.push({ type: 'gem', n }); } });
    c.checks.forEach((q, n) => {
      if (w.reached[n] || !p.on || !near(q, 1.5)) return;
      for (let k = 0; k <= n; k++) w.reached[k] = true;
      w.respawn = q; w.events.push({ type: 'check', n });
    });
    if (p.on && near(c.goal, 0.85)) { w.done = true; w.events.push({ type: 'goal' }); }
  }

  root.World = { COURSES, DT, R, DIRS, create, step, tileAt, floorZ, heightOn };
  if (typeof module !== 'undefined') module.exports = root.World;
})(typeof globalThis !== 'undefined' ? globalThis : this);
