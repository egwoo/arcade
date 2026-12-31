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
  { // take one player's crest off: the Hat finds them another house, and nobody else moves
    const again = players.map(p => ({ ...p })), i = Math.floor(rnd() * again.length), was = again[i].h; again[i].h = null; again[i].was = was; const h = R.sortOne(again, i, want, rnd);
    assert(R.ORDER.includes(h)); if (want > 1) assert.notEqual(h, was);
  }
  const g = R.newGame(Q, { players, deck: n % 2 ? 'one' : 'all', rooms: n % 3 ? 6 : 3, level: ['first', 'fifth', 'seventh', undefined][n % 4] }, [], rnd); let snitches = 0, sum = 0;
  while (!R.finished(g)) {
    const open = []; g.board.forEach((r, i) => r.cells.forEach((c, j) => c.by || open.push([i, j]))); const before = R.up(g);
    R.open(g, ...R.pick(open, rnd)); if (g.cur.phase === 'snitch') { snitches++; g.cur.caught = rnd() < .5; g.cur.phase = 'read'; }
    if (rnd() < .5) { R.choices(Q, g, rnd); let k = 0; while (g.cur.phase === 'choices') { assert(++k < 500); R.guess(Q, g, Math.floor(rnd() * 4)); } } else R.award(g, rnd() < .3 ? null : R.pick(g.houses, rnd));
    sum += g.cur.got.p; assert.equal(g.cur.got.p % 5, 0); R.next(g); if (g.houses.length > 1) assert.notEqual(R.up(g), before);
  }
  assert.equal(snitches, 1); assert.equal(sum, g.houses.reduce((a, h) => a + g.scores[h], 0));
}
const g = R.newGame(Q, { players: [{ h: 'g' }, { h: 's' }], deck: 'one', rooms: 6 }, [], rnd); g.snitch = null; R.open(g, 0, 4); const me = g.cur.house, you = g.houses.find(h => h !== me);
assert.equal(R.worth(g, me), 50); assert.equal(R.worth(g, you), 25); g.cur.felix = true; assert.equal(R.worth(g, me), 100); assert.equal(R.worth(g, you), 25); g.cur.caught = true; assert.equal(R.worth(g, me), 100); g.cur.felix = false; assert.equal(R.worth(g, me), 100); assert.equal(R.worth(g, you), 25); R.choices(Q, g, rnd); assert.equal(R.worth(g, me), 50);
assert.equal(R.common([{ y: 'prof' }, { y: 'seventh' }, { y: 'seventh' }]), 'seventh');
{ // handicaps: harder questions for the same points, small steals from the young, and the Age Line
  for (const deck of ['one', 'all']) for (let n = 0; n < 400; n++) {
    const players = [{ h: 'g', y: 'prof' }, { h: 'g', y: 'first' }, { h: 's' }, { h: 'r', y: 'first' }], g = R.newGame(Q, { players, deck, rooms: 6, level: 'fifth' }, [], rnd), used = [], seen = new Set(); R.years(g, players); assert(R.mixed(g)); g.snitch = null;
    while (!R.finished(g)) { const open = []; g.board.forEach((r, i) => r.cells.forEach((c, j) => c.by || open.push([i, j]))); const h = R.up(g), y = h === 's' ? 'fifth' : h === 'r' ? 'first' : g.asked.g % 2 ? 'first' : 'prof';
      R.open(g, ...R.pick(open, rnd), Q, used, rnd); const q = R.question(Q, g), v = R.cell(g).v; assert.equal(g.cur.level, y); assert.equal(q[0], R.tier(y, v)); assert(!seen.has(q[1]), 'same question twice in one game'); seen.add(q[1]); used.push(R.key(deck, g.board[g.cur.r].id, R.cell(g).i));
      assert.equal(R.worth(g, h), v); for (const o of g.houses) if (o !== h) assert.equal(R.worth(g, o), R.eldest(g, o) > R.rank(y) ? 5 : v / 2); R.award(g, null); R.next(g); }
    Object.assign(g.scores, { g: 230, s: 150, r: 40 }); assert.equal(R.maxStake(g, 'g'), 110); assert.equal(R.maxStake(g, 's'), 150); assert.equal(R.maxStake(g, 'r'), 50); g.scores.s = 240; assert.equal(R.maxStake(g, 'g'), 230); assert.equal(R.maxStake(g, 's'), 120);
  }
}
for (const deck of ['one', 'all']) for (const level in R.LEVELS) { // night after night: nothing repeats until a shelf is empty, and no board holds the same question twice
  const used = []; let games = 0, repeat = 0;
  while (!repeat && games < 60) { const b = R.newGame(Q, { players: [{ h: 'g' }], deck, level, rooms: 6 }, used, rnd).board, ks = b.flatMap(r => r.cells.map(c => R.key(deck, r.id, c.i))); assert.equal(new Set(ks).size, 30); ks.forEach(k => used.includes(k) ? repeat++ : used.push(k)); if (!repeat) games++; }
  assert(games >= 4, deck + level + games); console.log(deck, level, games + ' full games before a repeat');
}
for (const d in Q) console.log(d, Q[d].rooms.reduce((n, r) => n + r.q.length, 0), 'questions', Q[d].finals.length, 'finals');
console.log('ok');
