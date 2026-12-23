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
test('the safe line is never blocked and never needs an impossible move, over 300 runs', () => {
  let kinds = {};
  for (let seed = 1; seed <= 300; seed++) {
    const t = new S.Track(seed); let prev = { d: 0, th: 0 };
    while (t.d < 6000) {
      const row = t.next(), at = t.path[t.path.length - (row.kind === 'ramp' ? 2 : 1)], v = S.speedAt(at.d);
      kinds[row.kind] = (kinds[row.kind] || 0) + 1;
      assert.ok(Math.abs(at.th - prev.th) / ((at.d - prev.d) / v) < 1.75, `seed ${seed}: too fast at ${at.d | 0}`);
      for (const o of row) {
        assert.ok(Math.abs(o.th) <= S.EDGE + .01);
        if (!['rock', 'snowman', 'wall', 'ball'].includes(o.k)) continue;
        for (const f of [1, 1.4]) {
          const oth = o.k === 'ball' ? S.ballAt(o, 0, v * f) : o.th;
          assert.ok(!S.hits(o, at.th, 0, oth), `seed ${seed}: ${o.k} blocks the gap at ${at.d | 0}`);
        }
      }
      prev = t.path[t.path.length - 1];
    }
  }
  for (const k of ['rocks', 'snowmen', 'side', 'wall', 'ball', 'ramp']) assert.ok(kinds[k] > 100, k);
});
test('same seed, same slide', () => {
  const a = new S.Track(7), b = new S.Track(7);
  for (let i = 0; i < 40; i++) assert.deepEqual([...a.next()], [...b.next()]);
});
