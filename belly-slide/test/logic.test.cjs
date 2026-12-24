const test = require('node:test'), assert = require('node:assert');
const Tilt = require('../tilt.js'), S = require('../track.js');
const near = (a, b, e = .6) => assert.ok(Math.abs(a - b) < e, `${a} should be near ${b}`);

test('dipping the right edge is positive, held flat or half up', () => {
  near(Tilt.roll(0, 20, 0), 20);
  near(Tilt.roll(0, -20, 0), -20);
  assert.ok(Tilt.roll(45, 30, 0) > 15);
});
test('nothing jumps as the phone passes upright', () => {
  // Same phone pose just before and after vertical: browsers flip gamma there.
  near(Tilt.roll(89, 80, 0), Tilt.roll(91, -80, 0), 1.5);
});
test('landscape reads the other axis', () => {
  near(Tilt.roll(20, 0, 90), 20);
  near(Tilt.roll(20, 0, 270), -20);
  near(Tilt.roll(20, 0, -90), -20);
});
test('steering is measured from the resting tilt and stops at the ends', () => {
  assert.equal(Tilt.steer(12, 12, 'normal'), 0);
  assert.equal(Tilt.steer(90, 0, 'normal'), 1);
  assert.ok(Tilt.steer(10, 0, 'quick') > Tilt.steer(10, 0, 'gentle'));
});
// The safe line, as the self-playing mode follows it.
const line = (path, d) => { const i = Math.max(1, path.findIndex(q => q.d >= d)), a = path[i - 1], b = path[i]; return { th: S.lerp(a.th, b.th, S.ease(S.clamp((d + 1 - a.d) / (b.d - a.d - 3), 0, 1))), h: S.lerp(a.h, b.h, S.clamp((d - a.d) / 20, 0, 1)) }; };
test('the safe line is never blocked and never needs an impossible move, over 300 runs', () => {
  const kinds = {};
  for (let seed = 1; seed <= 300; seed++) {
    const t = new S.Track(seed), path = [{ d: 0, th: 0, h: 0 }], all = [];
    while (t.d < 6500) { t.path = t.path.slice(-1); const was = t.path.slice(); all.push(...t.next()); path.push(...t.path.filter(p => !was.includes(p))); }
    t.log.forEach(k => { kinds[k] = (kinds[k] || 0) + 1; });
    path.sort((a, b) => a.d - b.d);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i], wide = Math.max(t.edge(a.d), t.edge(b.d)) / S.EDGE;
      if (Math.abs(b.th - a.th) > .02) assert.ok(Math.abs(b.th - a.th) / ((b.d - a.d) / S.speedAt(a.d)) < 1.75 * wide, `seed ${seed}: too fast at ${b.d | 0}, ${a.d | 0} ${a.th} to ${b.th}`);
      assert.ok(Math.abs(b.th) <= t.edge(b.d) + .02, `seed ${seed}: off the side at ${b.d | 0}`);
    }
    for (const o of all) {
      if (!S.HARD.includes(o.k) || o.d > t.d - 5) continue;
      assert.ok(!t.holes.some(h => o.d > h.a - 8 && o.d < h.b + 8), `seed ${seed}: ${o.k} at a chasm, ${o.d | 0}`);
      const p = line(path, o.d);
      for (const f of [1, 1.4]) assert.ok(!S.hits(o, p.th, p.h, o.k === 'ball' ? S.ballAt(o, 0, 30 * f) : o.th), `seed ${seed}: ${o.k} blocks the line at ${o.d | 0}`);
    }
  }
  for (const k of ['rocks', 'snowmen', 'side', 'wall', 'ball', 'ramp', 'trees', 'gates', 'plunge', 'chasm', 'rollers', 'fork', 'tube', 'field', 'spiral', 'bridge']) assert.ok(kinds[k] > 100, `${k} ${kinds[k]}`);
  console.log(kinds);
});
test('every chasm is cleared, even at a slightly low speed', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const t = new S.Track(seed); while (t.d < 5000) t.next();
    for (const o of t.holes) { const v = t.speed(o.a - 4) * .92, f = t.fly(o.a, t.height(o.a), t.slope(o.a - 2) * v, v); assert.ok(f.d > o.b + 1, `seed ${seed}: falls short by ${o.b - f.d}`); }
  }
});
test('no obstacle in a landing zone, and every drop is a real one', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const t = new S.Track(seed), all = []; while (t.d < 5000) all.push(...t.next());
    for (let b = S.STAGE; b < 4300; b += S.STAGE) {
      const e = b - 6, v = t.speed(e), f = t.fly(e, t.height(e), .02 * v, v);
      assert.ok(t.height(b - 6) - t.height(b + 100) > 20, `seed ${seed}: shallow drop at ${b}`);
      assert.ok(f.t > .9 && f.t < 2.6, `seed ${seed}: ${f.t} s in the air at ${b}`);
      assert.ok(!all.some(o => S.HARD.includes(o.k) && o.d > e - 10 && o.d < f.d + v * .3), `seed ${seed}: obstacle where you land at ${b}`);
    }
  }
});
test('same seed, same slide', () => {
  const a = new S.Track(7), b = new S.Track(7);
  for (let i = 0; i < 40; i++) assert.deepEqual([...a.next()], [...b.next()]);
});
