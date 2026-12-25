// node house-cup/test/rules.test.cjs
const assert = require('assert'), Q = require('../questions.js'), R = require('../rules.js');
let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (const d in Q) {
  const seen = new Set();
  for (const r of Q[d].rooms) for (const q of r.q) {
    assert(q.length >= 5 && q.length <= 6, q[1]); assert.equal(q[3].length, 3, q[1]); assert.equal(new Set([q[2], ...q[3]]).size, 4, q[1]);
    assert(/^Book [1-7]/.test(q[4]), q[1]); if (d === 'one') assert(q[4].startsWith('Book 1'), q[1]);
    assert(!seen.has(q[1]), q[1]); seen.add(q[1]);
  }
  for (const r of Q[d].rooms) for (const v of [10, 20, 30, 40, 50]) assert(r.q.filter(q => q[0] === v).length >= 2, r.id + v);
  assert(Q[d].finals.length >= 6); Q[d].finals.forEach(f => { assert(f.length === 3 || f.length === 4); assert(f[1].split(' ').length <= 3 && !/[,;/]/.test(f[1]), 'one short answer: ' + f[1]); });
}
for (let n = 0; n < 2000; n++) { // whole games, played at random
  const players = Array.from({ length: 1 + Math.floor(rnd() * 8) }, (_, i) => ({ n: 'P' + i, h: null })), want = 2 + Math.floor(rnd() * 3);
  players.forEach((p, i) => p.h = R.sortOne(players, i, want, rnd));
  assert.equal(new Set(players.map(p => p.h)).size, Math.min(want, players.length));
  const g = R.newGame(Q, { players, deck: n % 2 ? 'one' : 'all', rooms: n % 3 ? 6 : 3 }, [], rnd); let snitches = 0, sum = 0;
  while (!R.finished(g)) {
    const open = []; g.board.forEach((r, i) => r.cells.forEach((c, j) => c.by || open.push([i, j]))); const before = R.up(g);
    R.open(g, ...R.pick(open, rnd)); if (g.cur.phase === 'snitch') { snitches++; g.cur.caught = rnd() < .5; g.cur.phase = 'read'; }
    if (rnd() < .5) { R.choices(Q, g, rnd); let k = 0; while (g.cur.phase === 'choices') { assert(++k < 500); R.guess(Q, g, Math.floor(rnd() * 4)); } } else R.award(g, rnd() < .3 ? null : R.pick(g.houses, rnd));
    sum += g.cur.got.p; assert.equal(g.cur.got.p % 5, 0); R.next(g); if (g.houses.length > 1) assert.notEqual(R.up(g), before);
  }
  assert.equal(snitches, 1); assert.equal(sum, g.houses.reduce((a, h) => a + g.scores[h], 0));
}
const g = R.newGame(Q, { players: [{ h: 'g' }, { h: 's' }], deck: 'one', rooms: 6 }, [], rnd); g.snitch = null; R.open(g, 0, 4); const me = g.cur.house, you = g.houses.find(h => h !== me);
assert.equal(R.worth(g, me), 50); assert.equal(R.worth(g, you), 25); g.cur.felix = true; assert.equal(R.worth(g, me), 100); assert.equal(R.worth(g, you), 25); R.choices(Q, g, rnd); assert.equal(R.worth(g, me), 50);
console.log('ok');
