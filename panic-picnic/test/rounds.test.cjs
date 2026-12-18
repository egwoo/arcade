// Run from the arcade root with node --test panic-picnic/test/rounds.test.cjs.
// Load the same scripts and ordering as a phone, without starting the render loop.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const scripts = [...read('index.html').matchAll(/<script src="([^"?]+)/g)].map(match => match[1]);

function fixture(localStorage) {
  const canvas = {
    clientWidth: 390, clientHeight: 760,
    getContext: () => ({}), addEventListener() {}, setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 760 })
  };
  const sandbox = vm.createContext({
    devicePixelRatio: 2, localStorage,
    window: { addEventListener() {} },
    document: {
      addEventListener() {}, querySelector: () => canvas,
      fonts: { load: () => new Promise(() => {}) }
    },
    performance: { now: () => 0 }
  });
  for (const src of scripts) vm.runInContext(read(src), sandbox, { filename: src });
  vm.runInContext('Math.random = randomSource(493)', sandbox);
  const run = code => vm.runInContext(code, sandbox);
  const api = run(`({
    games, collection, specialGames, stickerArt, mixes, packFor, packs, chooseMix, start, update, togglePause, touch,
    openTable, fieldLayout, fieldPoint, nextTable, finishTable, fieldDraw, pace, get prefs() { return prefs },
    get board() { return boards },
    gestures, soloCount,
    get champions() { return champions },
    get game() { return current },
    get state() { return { screen, phase, mode, points, lives, score, roundNo, roundWin, winner, speed, pulse, playTime } },
    practice(id, rank = 0) {
      practiceIndex = collection.findIndex(g => g.id === id)
      practiceRank = rank
      go('details')
      start('practice')
    },
    pick(id, rank = 0) {
      practiceIndex = collection.findIndex(g => g.id === id)
      practiceRank = rank
      makeReady(true)
      start('duel')
    },
    play(id, level, rank = 0, encounters = rank + 1) {
      mode = 'duel'
      picked = null
      go('play')
      roundNo = 0
      deck = [games.find(g => g.id === id)]
      nextRound()
      speed = level
      bossTier = rank
      bossesFaced = encounters
      boards = panes.map((_, i) => makeBoard(i, matchSeed))
      begin()
    }
  })`);
  api.until = condition => {
    for (let i = 0; i < 900 && !condition(); i++) api.update(1 / 60);
    assert.ok(condition(), 'Timed out on ' + api.game.id + ' in ' + api.state.phase);
  };
  return api;
}

function tap(game, board, x = 0, y = 0) {
  game.input(board, 'down', x, y);
  if (board.result === null) game.input(board, 'up', x, y);
}

function drag(game, board, points) {
  game.input(board, 'down', ...points[0]);
  for (const point of points.slice(1)) {
    if (board.result !== null) return;
    game.input(board, 'move', ...point);
  }
  if (board.result === null) game.input(board, 'up', ...points.at(-1));
}

// A move is issued every few ticks, using only ordinary tap, hold and drag inputs.
function move(game, g) {
  if (g.result !== null) return;
  const press = (x, y) => tap(game, g, x, y);
  const swipe = points => drag(game, g, points);
  switch (game.id) {
    case 'pluck': return swipe([[0, -30], [0, 60]]);
    case 'soda': return press();
    case 'fly': return g.arm && press();
    case 'find': return press(g.items[g.pos].x, g.items[g.pos].y);
    case 'toast': return !g.lock && press(g.fall, 70);
    case 'puff':
      if (g.start === null) game.input(g, 'down');
      else if (g.size > g.target + .03) game.input(g, 'up');
      return;
    case 'flush':
      return swipe(Array.from({ length: 39 }, (_, i) => [68 * Math.cos(i * .29), 68 * Math.sin(i * .29)]));
    case 'brush': return swipe([[-110, 10], [110, 10], [-110, 10], [110, 10]]);
    case 'stack': return Math.abs(g.x - g.base) < 26 && press();
    case 'choir': return g.t >= g.listen && press((g.notes[g.step] - 1) * 108, 24);
    case 'jump': return g.pass - g.t < .47 && g.jump === null && press();
    case 'teeth': return swipe([[g.x, g.y], [g.tx, g.ty]]);
    case 'goose': {
      const spot = g.spots.find(s => !s.hit);
      return spot ? press(spot.x, spot.y) : swipe([[0, 58], [g.launch * 104, -50]]);
    }
    case 'toot': return g.snore && !g.held && game.input(g, 'down');
    case 'peas': return press(g.answer ? 78 : -78, 20);
    case 'ants': {
      const bug = g.bugs.find(b => b.isAnt && !b.hit);
      return press(bug.x, bug.y);
    }
    case 'dunk': return swipe([[0, 68], [g.target, -60]]);
    case 'chop': {
      const a = g.moves[g.cut] * Math.PI / 2;
      return swipe([[0, 0], [90 * Math.cos(a), 90 * Math.sin(a)]]);
    }
    case 'worm': return swipe(g.dots.map(o => [o.x, o.y]));
    case 'moo':
      if (g.ready < 0) return swipe([[-102, 0], [102, 0], [-102, 0]]);
      return Math.abs(g.x) < 28 && press();
    case 'moon': return swipe([[0, 68], [0, -22]]);
    case 'bigfoot': return Math.abs(g.x) < 24 && press();
    case 'spook':
      return swipe(Array.from({ length: 21 }, (_, i) =>
        [g.cx + 84 * Math.cos(i * .3), g.cy + 84 * Math.sin(i * .3)]));
    case 'id': return press(g.same ? 82 : -82, 71);
    case 'loo': return (g.start === null || g.v > 0 && g.y > g.gap + 3) && press();
    case 'static': return swipe([[-140, 0], [140, 0], [-140, 0]]);
    case 'octo': {
      if (g.brakeAt !== null) return g.green && press();
      if (g.matched) return swipe(Array.from({ length: 21 }, (_, i) =>
        [83 * Math.cos(i * .3), 83 * Math.sin(i * .3)]));
      const which = g.socks.find((o, j) => !o.paired && j !== g.selected &&
        (g.selected < 0 || g.socks[g.selected].type === o.type) &&
        g.socks.some((other, k) => k !== j && !other.paired && other.type === o.type));
      return press(which.x, which.y);
    }
    case 'neck':
      return swipe([[g.x, g.y], [-56 * g.side, -Math.sign(g.hole) * 60],
        [62 * g.side, -Math.sign(g.hole) * 60], [g.tx, g.ty]]);
    case 'hats': return g.t >= g.ready && press(g.hats[g.win].x, 15);
    case 'sort': return swipe([[0, 5], [g.items[g.n].dirty ? 99 : -99, 2]]);
    case 'trim': return swipe([[-122, g.line], [117, g.line]]);
    case 'phone': {
      const n = g.digits[g.n] - 1;
      return press(44 + (n % 3 - 1) * 71, 1 + Math.floor(n / 3) * 67);
    }
    case 'circus': return press(g.top, 58);
    case 'xray': return swipe([[0, 32], [(g.answer - 1) * 108, 32]]);
    case 'song': return press(-55, g.notes[g.note].y);
    case 'ads': return press(g.windows[g.n].tx, g.windows[g.n].ty);
    case 'bird':
      return g.drop === null && Math.abs(g.x - g.side * 39 * Math.sin(Math.max(0, g.t - g.delay) * 1.83)) < 27 && press();
    case 'disco':
      if (g.mode === 1 && g.held) game.input(g, 'up');
      if (g.mode !== 1 && !g.held) game.input(g, 'down');
      return;
    case 'paci': return swipe([[0, 10], [-g.tx / 1.65, 10 + (65 - g.ty) / 1.65]]);
    case 'jam':
      if (g.phase === 0) return swipe([[0, 0], [0, 85]]);
      if (g.phase === 1) return press(105 * (g.codes[g.n] - 1), 65);
      return swipe([[0, 0], [g.side * 94, 0]]);
    case 'sofa': {
      const x = (g.winner - 1) * 91;
      return g.seen ? press(x, 34) : swipe([[x, 55], [x, -42]]);
    }
    case 'gran': return Math.abs(g.aim - g.ty) < 18 && press();
    case 'trash': {
      if (g.jump !== null) return;
      // Wait at the curb for an opening through both lanes.
      if (!g.hop) {
        for (let row = 0; row < 2; row++) {
          for (let k = 0; k <= 15; k++) {
            const t = g.t + .13 + row * .23 + k * .027;
            if (Math.abs((g.offsets[row] + t * g.vel) % 412 - 206) < 48) return;
          }
        }
      }
      return press();
    }
    case 'snap':
      if (!g.held) game.input(g, 'down', 0, 0);
      else if (g.ready) game.input(g, 'up', 0, 0);
      return;
    case 'itch': {
      const o = g.spots.find(s => s.charge < 1);
      return swipe([[o.x - 52, o.y], [o.x + 52, o.y], [o.x - 52, o.y], [o.x + 52, o.y]]);
    }
    case 'flock': return g.t >= g.reveal && press((g.count - 2) * 105, 68);
    case 'spot': return game.input(g, g.held ? 'move' : 'down', g.tx, g.ty);
    case 'claw': {
      if (!g.phase) {
        const o = g.arms.find(a => a.hp);
        return press(o.x, o.y);
      }
      if (g.phase === 1) return swipe([[0, 60], [g.x, 60]]);
      return press();
    }
    case 'mummy': return swipe([[102, -78], [102, 83]]);
    case 'mug': return press(84, g.have[0] !== g.want[0] ? -35 : 36);
    case 'mime': {
      const a = g.moves[g.step] * Math.PI / 2;
      return swipe([[0, 0], [-80 * Math.cos(a), -80 * Math.sin(a)]]);
    }
    case 'nope': if (g.target) return press(g.target.x <= 0 ? 118 : -118, 2); return;
    case 'stilts': return press(-32, g.iGate ? 74 : -70);
    case 'rails': {
      const tile = g.tiles.find(v => v.turn);
      return press(tile.x, g.flip * tile.y);
    }
    case 'juggle':
      for (const o of g.hogs) if (o.y > 18 && o.vy > 0) press(o.x, 44);
      return;
    case 'car': {
      if (g.phase === 0) {
        const o = g.clowns.find(v => v.hit < 0);
        return press(o.x, o.y);
      }
      if (g.phase === 1) return swipe([[(g.want - 1) * 106, 55], [-42, -41]]);
      if (Math.abs(g.x - g.stop) < g.safe) press();
      return;
    }
    case 'tune': return press(g.goal, 70);
    case 'rain': {
      const o = g.fires.find(f => f.out < 0);
      return game.input(g, g.held ? 'move' : 'down', o.x, o.y - 18);
    }
    case 'buy': return press(g.owe >= 10 ? 105 : g.owe >= 5 ? 0 : -105, 62);
    case 'flip':
      if (g.start < 0) return swipe([[0, 61], [0, -52]]);
      return g.ready && press();
    case 'bleep': {
      const o = g.words.find(w => !w.safe && w.done < 0 && g.t >= w.at);
      return o && press(o.x, o.y);
    }
    case 'yoga': {
      const o = g.hands.find(p => !p.stuck);
      return swipe([[o.x, o.y], [o.tx, o.ty]]);
    }
    case 'ice':
      if (g.slide) return;
      if (g.turns === 1) return swipe([[0, 0], [88 * g.dx, 0]]);
      return swipe([[0, 0], [0, -81 * g.dy]]);
    case 'tears': return press(g.cup, 55);
    case 'sock':
      if (!g.phase) {
        const p = g.pins.find(p => p.off < 0);
        return press(p.x, p.y);
      }
      if (g.phase === 1) return swipe([[0, -52], [0, 80]]);
      return press(g.cast.find(o => o.saved < 0).x, 70);
    case 'vamp': return press(-160 + g.gap * (g.bad + .5), 61);
    case 'wires': {
      const o = g.ports.find(p => !p.fixed);
      return swipe([[-119, o.left], [119, o.right]]);
    }
    case 'dive':
      if (g.cut < 0 && Math.abs(g.land - g.pool) < 24) return swipe([[-136, -74], [136, -74]]);
      return;
    case 'hide': return swipe([[0, 0], [-g.x, -g.y]]);
    case 'knock':
      if (!g.code[g.n]) return press();
      if (g.start === null) game.input(g, 'down', 0, 0);
      else if (g.long) game.input(g, 'up', 0, 0);
      return;
    case 'bite': return press((g.which - 1) * 109, 46);
    case 'lift': return swipe([[0, g.y], [0, g.inside ? g.suite : g.stop]]);
    case 'aerobics': return press((g.odd % 3 - 1) * 106, g.odd < 3 ? -51 : 51);
    case 'eyeball': {
      const gap = g.goal - g.x;
      if (g.dir && gap * g.dir <= 34) game.input(g, 'up', 0, 0);
      else if (!g.dir && Math.abs(g.v) < 15) game.input(g, 'down', Math.sign(gap) * 95, 0);
      return;
    }
    case 'rewind':
      if (!g.shown) return swipe([[132, 78], [g.moment * 270 - 135, 78]]);
      return press((g.thief - 1) * 101, -15);
    case 'finale':
      if (!g.phase) return press((g.keys.indexOf(Number(!g.dial)) + .5) * g.span - 163, 60);
      if (g.phase === 1) {
        const o = g.guests.find(o => o.saved < 0);
        return swipe([[o.x, o.y], [o.x, o.y - 86]]);
      }
      if (g.beam) press();
      return;
    default: throw new Error('Missing input sequence for ' + game.id);
  }
}

function solve(api) {
  for (let i = 0; i < 900 && api.state.phase === 'active'; i++) {
    if (i >= 9 && i % 4 === 0) api.board.forEach(g => move(api.game, g));
    api.update(1 / 60);
  }
  assert.equal(api.state.phase, 'result', api.game.id);
  for (const board of api.board) assert.equal(board.result, true, api.game.id);
}

test('every individual game is winnable at every speed and equal play draws', () => {
  const api = fixture();
  for (let level = 0; level <= 10; level++) {
    for (const game of api.games) {
      api.play(game.id, level);
      const [a, b] = api.board;
      assert.equal(JSON.stringify({ ...a, i: 0 }), JSON.stringify({ ...b, i: 0 }), game.id);
      solve(api);
      assert.equal(api.state.roundWin, -1, game.id);
    }
  }
});

test('solo uses all regular games before repeating, with a boss every sixth round', () => {
  const api = fixture();
  api.start('solo');
  const seen = new Set();
  for (let i = 1; seen.size < api.games.filter(g => !g.boss).length; i++) {
    assert.ok(i < 90);
    api.until(() => api.state.phase === 'active');
    assert.equal(Boolean(api.game.boss), i % 6 === 0);
    if (!api.game.boss) {
      assert.ok(!seen.has(api.game.id));
      seen.add(api.game.id);
    }
    solve(api);
    assert.equal(api.state.score, i);
    assert.equal(api.state.lives, 3);
  }
  assert.equal(seen.size, api.games.filter(g => !g.boss).length);
});

test('solo timeouts cost one heart and a successful boss can return one', () => {
  const api = fixture();
  api.start('solo');
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.lives, 2);
  for (let i = 2; i <= 6; i++) {
    api.until(() => api.state.phase === 'active');
    solve(api);
  }
  assert.equal(api.state.lives, 3);
  for (let remaining = 2; remaining >= 0; remaining--) {
    api.until(() => api.state.phase === 'active');
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.lives, remaining);
  }
  api.until(() => api.state.screen === 'over');
  assert.equal(api.state.lives, 0);
  assert.equal(api.state.score, 5);
});

test('mirrored drags score both ways, a second finger cannot steal the opposite board', () => {
  const api = fixture();
  api.play('pluck', 0);
  const send = (kind, pointerId, clientY) => api.touch({
    clientX: 195, clientY, pointerId, preventDefault() {}, timeStamp: 0
  }, kind);
  send('down', 1, 540);
  send('down', 2, 215);
  send('move', 1, 100);
  assert.ok(api.board.every(g => g.result === null));
  send('move', 2, 100);
  assert.equal(api.board[1].result, true);
  send('move', 1, 660);
  api.update(1 / 60);
  assert.equal(api.state.roundWin, -1);
});

test('players can volley, pause mid-flight and finish a chosen first-to-three duel', () => {
  const api = fixture();
  api.pick('pie');
  for (let point = 1; point <= 3; point++) {
    api.until(() => api.state.phase === 'active');
    const game = api.game, initial = game.q;
    api.togglePause();
    api.update(3);
    assert.equal(game.q, initial);
    api.togglePause();
    for (let i = 0; i < 2 || game.direction < 0; i++) {
      assert.ok(i < 4);
      const side = game.direction === 1 ? 1 : 0;
      api.until(() => game.hot(side));
      tap(game, api.board[side]);
    }
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.points[0], point);
  }
  api.until(() => api.state.screen === 'over');
  assert.equal(api.state.winner, 0);
});

test('the noodle tiebreak goes to the next tap', () => {
  const api = fixture();
  api.pick('noodles');
  api.until(() => api.state.phase === 'active' && api.game.extra);
  tap(api.game, api.board[1]);
  api.update(1 / 60);
  assert.equal(api.state.roundWin, 1);
  assert.equal(api.state.points[1], 1);
});

test('a full five-point match includes a shared round and a boss without double scoring', () => {
  const api = fixture();
  api.chooseMix('classic');
  api.start('duel');
  for (let i = 1; i <= 5; i++) {
    api.until(() => api.state.phase === 'active');
    assert.equal(api.state.roundNo, i);
    const game = api.game;
    if (i === 3) {
      assert.equal(game.id, 'pie');
      if (game.direction < 0) {
        api.until(() => game.hot(0));
        tap(game, api.board[0]);
      }
    } else {
      if (i === 5) assert.equal(game.id, 'goose');
      for (let frame = 0; api.board[0].result === null && frame < 600; frame++) {
        if (frame % 4 === 0) move(game, api.board[0]);
        api.update(1 / 60);
      }
    }
    api.until(() => api.state.phase === 'result');
    assert.deepEqual(Array.from(api.state.points), [i, 0]);
    assert.equal(api.state.winner, i < 5 ? -1 : 0);
  }
  api.until(() => api.state.screen === 'over');
});

test('offline shell covers the actual scripts, fonts, icon and manifest with one revision', () => {
  const html = read('index.html');
  const assets = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  const root = 'https://example.test/arcade/panic-picnic/';
  const worker = html.match(/data-worker="([^"]+)"/)[1];
  const self = { registration: { scope: root }, location: new URL(worker, root), addEventListener() {} };
  const cacheList = vm.runInNewContext(read('offline.js') + '\nfiles', { self, URL });
  const expected = new Set([root, ...assets.map(asset => new URL(asset, root).href)]);
  assert.deepEqual(new Set(cacheList), expected);
  for (const asset of assets) assert.ok(readFileSync(join(__dirname, '..', asset.split('?')[0])).length);
});

test('each shuffle keeps its games, boss rotation and best score separate', () => {
  const api = fixture();
  for (const id of ['classic', 'weird', 'fun', 'tv', 'all']) {
    api.chooseMix(id);
    api.start('solo');
    const list = api.mixes[id].list;
    const regular = list.filter(g => !g.shared && !g.boss);
    const seen = new Set();
    for (let i = 1; i <= regular.length + Math.floor((regular.length - 1) / 5); i++) {
      api.until(() => api.state.phase === 'active');
      assert.ok(list.includes(api.game));
      if (!api.game.boss) {
        assert.ok(!seen.has(api.game.id));
        seen.add(api.game.id);
      }
      solve(api);
    }
    assert.equal(api.prefs[api.mixes[id].best], api.state.score);
    assert.equal(seen.size, regular.length);
  }
  assert.equal(api.prefs.best, 21);
});

test('hockey lets both players move at once, hit the egg, bank and score at either end', () => {
  const api = fixture();
  api.pick('hockey');
  api.until(() => api.state.phase === 'active');
  const game = api.game;
  for (const i of [0, 1]) game.input(api.board[i], 'down', i ? 102 : -108, i ? -180 : 205);
  for (let j = 0; j < 55; j++) api.update(1 / 60);
  assert.equal(game.pads[0].x, -108);
  assert.equal(game.pads[1].x, 102);
  Object.assign(game.puck, { x: 147, y: 18, vx: 610, vy: 127 });
  api.update(.06);
  assert.ok(game.puck.vx < 0);
  Object.assign(game.puck, { x: -108, y: 121, vx: 0, vy: 722 });
  api.update(.06);
  assert.ok(game.puck.vy < 0);
  assert.ok(game.contacts > 0);
  for (const sign of [-1, 1]) {
    api.until(() => api.state.phase === 'active');
    for (let j = 0; j < 54; j++) api.update(1 / 60);
    Object.assign(api.game.puck, { x: 0, y: sign * 247, vx: 0, vy: sign * 600 });
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.roundWin, sign === 1 ? 1 : 0);
  }
});

test('shootout alternates the striker, credits blocks, and lets the goalie react in flight', () => {
  const api = fixture();
  api.pick('kick');
  let last = -1;
  for (const save of [false, true]) {
    api.until(() => api.state.phase === 'active');
    const game = api.game;
    const k = game.kicker;
    assert.notEqual(k, last);
    last = k;
    game.input(api.board[k], 'down', 0, 90);
    game.input(api.board[k], 'move', -108, 90);
    game.input(api.board[k], 'up', -108, 90);
    api.update(.06);
    if (save) game.input(api.board[1 - k], 'down', -102, -170);
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.roundWin, save ? 1 - k : k);
    assert.equal(game.saved, save);
  }
});

test('Moo Cup rewards reading a corner and punishes a late dive or biting on a fake', () => {
  const api = fixture();
  for (const frame of [1 / 120, 1 / 60, 1 / 30, .065]) {
    for (const side of [-1, 1]) {
      for (const [start, delay, saved] of [[0, .055, true], [0, .2, false], [-114, 0, false], [114, .2, true]]) {
        api.pick('kick');
        api.until(() => api.state.phase === 'active');
        const game = api.game;
        const striker = api.board[game.kicker], keeper = api.board[1 - game.kicker];
        const aim = side * 135, fake = side * start;
        game.input(keeper, 'down', fake);
        game.input(striker, 'down', fake);
        for (let i = 0; i < 25; i++) api.update(1 / 60);
        game.input(striker, 'move', aim);
        game.input(striker, 'up', aim);
        for (let t = 0; t < delay; t += frame) api.update(Math.min(frame, delay - t));
        game.input(keeper, 'move', aim);
        for (let i = 0; i < 80 && api.state.phase === 'active'; i++) api.update(frame);
        assert.equal(game.saved, saved);
        assert.equal(api.state.roundWin, saved ? keeper.i : striker.i);
        if (start === 0 && delay === .2) {
          // No extra movement for frames that end after the ball arrives.
          assert.ok(Math.abs(game.keepX - 29.4 * side) < .001);
        }
      }
    }
  }
});

test('a save attempt between frames only gets the remaining time before impact', () => {
  const api = fixture();
  api.pick('kick');
  api.until(() => api.state.phase === 'active');
  const game = api.game, keeper = api.board[1 - game.kicker];
  tap(game, api.board[game.kicker], 55, 100);
  for (let i = 0; i < 4; i++) api.update(.055);
  keeper.contactTime = .25;
  game.input(keeper, 'down', 115, 150);
  api.update(.06);
  assert.ok(Math.abs(game.keepX - 4.9) < .001);
  assert.equal(api.state.roundWin, game.kicker);
});

test('table shuffle draws every board before repeating', () => {
  const api = fixture();
  api.openTable();
  api.start('duel');
  const ids = new Set([api.game.id]);
  assert.ok(api.game.field);
  for (let i = 1; i < api.specialGames.length; i++) {
    const game = api.nextTable();
    assert.ok(game.shared);
    assert.ok(!ids.has(game.id));
    ids.add(game.id);
  }
  assert.equal(ids.size, api.specialGames.length);
});

test('Sauce Draw punishes the decoy, rewards the real cue, and draws for simultaneous taps', () => {
  const api = fixture();
  api.pick('draw');
  api.until(() => api.state.phase === 'active' && api.game.faked);
  tap(api.game, api.board[1]);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, 0);
  api.until(() => api.state.phase === 'active' && api.game.due);
  tap(api.game, api.board[1]);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, 1);
  api.until(() => api.state.phase === 'active' && api.game.due);
  tap(api.game, api.board[0]);
  tap(api.game, api.board[1]);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, -1);
  assert.deepEqual(Array.from(api.state.points), [1, 1]);
});

test('curling releases both pats together and preserves reflected shot symmetry', () => {
  const api = fixture();
  api.pick('waffle');
  api.until(() => api.state.phase === 'active');
  const g = api.game;
  drag(g, api.board[0], [[0, 184], [g.tx / 1.94, 84]]);
  api.update(.35);
  assert.equal(g.stones[0].y, 194);
  drag(g, api.board[1], [[0, -184], [g.tx / 1.94, -84]]);
  api.until(() => api.state.phase === 'result');
  assert.ok(g.hit > 0);
  assert.ok(Math.abs(g.stones[0].y + g.stones[1].y) < .001);
  assert.equal(api.state.roundWin, -1);
  api.until(() => api.state.phase === 'active');
  drag(api.game, api.board[0], [[0, 182], [api.game.tx / 1.94, 82]]);
  drag(api.game, api.board[1], [[0, -182], [0, -149]]);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, 0);
  assert.ok(api.game.dist(api.game.stones[0]) < .1);
});

test('both frogs can catch a fly, and two catches score one point', () => {
  const api = fixture();
  api.pick('frogs');
  api.until(() => api.state.phase === 'active');
  const game = api.game;
  for (const i of [0, 1, 0]) {
    api.update(.016);
    tap(game, api.board[i], game.x, 156);
    for (let j = 0; j < 33; j++) api.update(1 / 60);
  }
  assert.equal(api.state.roundWin, 0);
  assert.deepEqual(Array.from(game.frogs, f => f.count), [2, 1]);
  assert.deepEqual(Array.from(api.state.points), [1, 0]);
});

test('long dogs cannot reverse through themselves, a last-moment turn dodges the wall', () => {
  const api = fixture();
  api.pick('dogs');
  api.until(() => api.state.phase === 'active');
  const game = api.game;
  drag(game, api.board[0], [[0, 0], [0, 60]]);
  assert.equal(game.dogs[0].queue.length, 0);
  api.until(() => game.turns === 13);
  drag(game, api.board[0], [[0, 0], [60, 0]]);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, 0);
  assert.ok(game.dogs[1].hit);
});

test('each challenge has a unique id, a practice sticker and exactly one home pack', () => {
  const api = fixture();
  const { collection, games, mixes, specialGames, stickerArt } = api;
  assert.equal(mixes.classic.list.length, 22);
  assert.equal(mixes.weird.list.length, 26);
  assert.equal(mixes.fun.list.length, 24);
  assert.equal(mixes.tv.list.length, 28);
  assert.equal(new Set(collection.map(g => g.id)).size, collection.length);
  assert.equal(new Set(collection.map(g => g.name)).size, 100);
  assert.equal(collection.length, games.length + specialGames.length);
  assert.equal(collection.length, 100);
  assert.equal(collection.at(-1).id, 'finale');
  assert.equal(games.filter(g => !g.boss).length, 68);
  assert.equal(games.filter(g => g.boss).length, 8);
  assert.equal(specialGames.length, 24);
  for (const g of collection) {
    assert.equal(typeof stickerArt[g.id], 'function', g.name);
    assert.ok(api.packs[api.packFor(g)].includes(g));
  }
  assert.match(read('../index.html'), new RegExp('href="panic-picnic/".*' + collection.length + ' tiny games'));
});

test('dragging through a black hole between touch samples fails, a path around it succeeds', () => {
  const api = fixture();
  api.play('neck', 5);
  const [a, b] = api.board;
  drag(api.game, a, [[a.x, a.y], [a.x, a.hole], [a.tx, a.hole]]);
  assert.ok(a.taken);
  move(api.game, b);
  api.update(1 / 60);
  assert.equal(api.state.roundWin, 1);
});

test('cancelling an X-ray scan cannot lock in a choice, lifting over the duck can', () => {
  const api = fixture();
  api.play('xray', 2);
  const [a, b] = api.board;
  const target = (a.answer - 1) * 108;
  api.game.input(a, 'down', target, 0);
  api.game.input(a, 'cancel', target, 0);
  api.game.input(a, 'up', target, 0);
  assert.equal(a.choice, -1);
  assert.equal(a.result, null);
  drag(api.game, a, [[-105, 0], [105, 0], [target, 0]]);
  tap(api.game, b, (b.shoe - 1) * 108, 0);
  api.update(1 / 60);
  assert.equal(api.state.roundWin, 0);
});

test('Disco Bones accepts a timely lift and penalizes a player who keeps dancing through red', () => {
  const api = fixture();
  api.play('disco', 3);
  const [a, b] = api.board;
  for (const board of api.board) api.game.input(board, 'down');
  api.until(() => a.mode === 1);
  api.game.input(b, 'up');
  api.until(() => b.mode === 2);
  assert.equal(a.result, false);
  assert.equal(b.result, null);
  api.game.input(b, 'down');
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, 1);
});

test('a stray tap does not fire the pacifier, accuracy beats an earlier launch', () => {
  const api = fixture();
  api.play('paci', 1);
  const [a, b] = api.board;
  tap(api.game, a, 30, 0);
  assert.equal(a.shot, null);
  drag(api.game, a, [[0, 10], [-(a.tx - 17) / 1.65, 10 + (65 - a.ty) / 1.65]]);
  api.until(() => a.result === true);
  for (let i = 0; i < 40; i++) api.update(1 / 60);
  move(api.game, b);
  api.until(() => api.state.phase === 'result');
  assert.equal(b.result, true);
  assert.equal(api.state.roundWin, 1);
});

test('Paper Jamzilla requires two separate pulls, both matching shapes and the right unplug direction', () => {
  const api = fixture();
  api.play('jam', 0);
  const a = api.board[0];
  const game = api.game;
  drag(game, a, [[0, 0], [0, 80], [0, -50], [0, 85]]);
  assert.equal(a.papers, 1);
  move(game, a);
  assert.equal(a.phase, 1);
  tap(game, a, 105 * (a.codes[1] - 1), 65);
  assert.equal(a.n, 0);
  move(game, a);
  move(game, a);
  assert.equal(a.phase, 2);
  drag(game, a, [[0, 0], [-100 * a.side, 0]]);
  assert.equal(a.result, null);
  move(game, a);
  assert.equal(a.result, true);
});

test('snowballs cancel each other in flight and cannot follow a late dodge', () => {
  const api = fixture();
  api.pick('snow');
  api.until(() => api.state.phase === 'active');
  const game = api.game, [a, b] = api.board;
  tap(game, a);
  tap(game, b);
  api.until(() => game.balls.length === 0);
  assert.deepEqual(Array.from(game.players, p => p.health), [2, 2]);
  for (let i = 0; i < 24; i++) api.update(1 / 60);
  tap(game, a);
  game.input(b, 'down', 120, -150);
  api.until(() => game.balls.length === 0);
  assert.equal(game.players[1].health, 2);
  for (const health of [1, 0]) {
    tap(game, a);
    api.until(() => game.players[1].health === health);
    api.update(.07);
  }
  assert.equal(api.state.roundWin, 0);
});

test('Bao Bash transfers momentum, allows a counter and shrinks to settle a stalemate', () => {
  const api = fixture();
  api.pick('bao');
  const bump = i => drag(api.game, api.board[i], [[0, i ? -209 : 209], [0, i ? -95 : 95]]);
  for (const i of [0, 1]) {
    api.until(() => api.state.phase === 'active');
    bump(i);
    api.until(() => api.game.bump >= 0);
    assert.ok(Math.abs(api.game.buns[1 - i].vy) > 230);
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.roundWin, i);
  }
  api.until(() => api.state.phase === 'active');
  bump(0);
  api.until(() => api.game.bump >= 0);
  bump(1);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, 1);
  api.until(() => api.state.phase === 'active');
  bump(0);bump(1);
  api.until(() => api.state.phase === 'result');
  assert.equal(api.state.roundWin, -1);
  assert.ok(api.game.radius < 145);
});

test('the early pace stays familiar, later play mixes small tempo changes with a rising level', () => {
  const api = fixture(), pulses = [];
  api.start('solo');
  for (let n = 1; n <= 44; n++) {
    api.until(() => api.state.phase === 'active');
    const { speed, pulse } = api.state;
    assert.equal(speed, Math.min(10, Math.floor((n - 1) / 4)));
    if (n <= 4) assert.equal(api.pace(), 1);
    if (api.game.boss) assert.equal(pulse, 0);
    else {
      const base = 1 + Math.min(speed, 6) * .114 + Math.max(0, speed - 6) * .03;
      assert.ok(Math.abs(api.pace() - base * (1 + .065 * pulse)) < .0001);
      if (speed) pulses.push(pulse);
    }
    solve(api);
  }
  for (let n = 0; n + 5 <= pulses.length; n += 5) {
    assert.deepEqual(pulses.slice(n, n + 5).sort(), [-1, 0, 0, 0, 1]);
  }
  assert.ok(api.pace() > 1.6);
  api.start('practice');
  assert.equal(api.pace(), 1);
  assert.equal(api.state.pulse, 0);
});

test('Moo Cup trims aiming time after the opening kicks and preserves the save window', () => {
  const api = fixture();
  api.pick('kick');
  for (let n = 1; n <= 5; n++) {
    api.until(() => api.state.phase === 'active');
    const game = api.game;
    if (n <= 3) assert.equal(game.limit, 4.5);
    else assert.ok(game.limit < 4.5 && game.limit > 4);
    const k = game.kicker;
    tap(game, api.board[k], 130, 0);
    api.update(.2);
    game.input(api.board[1-k], 'down', 115);
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.roundWin, k);
  }
});

test('every boss is beatable on identical boards at all four ranks and at the clock cap', () => {
  const api = fixture();
  for (const game of api.games.filter(g => g.boss)) {
    for (const encounter of [1, 2, 3, 4, 8]) {
      const rank = Math.min(3, encounter - 1);
      api.play(game.id, 10, rank, encounter);
      const [a, b] = api.board;
      assert.equal(a.rank, rank);
      assert.equal(JSON.stringify({ ...a, i: 0 }), JSON.stringify({ ...b, i: 0 }));
      if (game.id === 'goose') assert.equal(a.spots.length, Math.min(5, 3 + rank));
      if (game.id === 'moo') assert.equal(a.shield, rank >= 2);
      if (game.id === 'octo') {
        assert.equal(a.socks.length, rank ? 6 : 4);
        assert.equal(a.pairs, rank ? 2 : 1);
        assert.equal(a.brakes, rank === 3 ? 2 : 1);
      }
      if (game.id === 'jam') assert.equal(a.codes.length, 2 + Math.ceil(rank / 2));
      solve(api);
      assert.equal(api.state.roundWin, -1);
    }
  }
});

test('boss clocks start gently in every mix and climb even after the fourth encounter', () => {
  const api = fixture();
  for (const mix of Object.keys(api.mixes)) {
    const rates = [];
    api.chooseMix(mix);
    api.start('solo');
    const rounds = mix === 'eleven' ? 11 : mix === 'rush' ? 24 : 54;
    for (let i = 0; i < rounds; i++) {
      api.until(() => api.state.phase === 'active');
      if (api.game.boss) {
        assert.equal(api.board[0].rank, Math.min(3, rates.length));
        assert.equal(api.state.pulse, 0);
        rates.push(api.pace());
      }
      api.board[0].finish(true);
      api.until(() => api.state.phase === 'result');
    }
    assert.equal(rates.length, mix === 'eleven' ? 3 : mix === 'rush' ? 24 : 9);
    assert.ok(rates[0] < 1);
    for (let i = 1; i < rates.length; i++) {
      assert.ok(rates[i] >= rates[i - 1] && rates[i] <= 1.34);
      if (i < 8) assert.ok(rates[i] > rates[i - 1]);
      assert.ok(rates[i] - rates[i - 1] < .1);
    }
    if (mix === 'eleven') assert.ok(rates[2] < 1.15);
    else assert.equal(rates.at(-1), rates.at(-2));
  }
});

test('two players share the easier opening, build speed on rematches and reset on a new match', () => {
  const api = fixture();
  api.pick('octo');
  const first = api.pace();
  for (let fight = 0; fight < 6; fight++) {
    if (fight === 3) {
      api.until(() => api.state.screen === 'over');
      api.start('duel');
    }
    api.until(() => api.state.phase === 'active');
    assert.ok(Math.abs(api.pace() - first - fight * .02) < .001);
    for (const g of api.board) assert.equal(g.rank, Math.min(fight, 3));
    api.board[0].finish(true);
    api.until(() => api.state.phase === 'result');
  }
  api.pick('octo');
  assert.equal(api.pace(), first);
  assert.equal(api.board[0].rank, 0);
});

test('Boss Rush cycles the whole cast, caps the rank and resets on a fresh run', () => {
  const api = fixture();
  api.chooseMix('rush');
  api.start('solo');
  const count = api.mixes.rush.list.length, seen = new Set();
  api.until(() => api.state.phase === 'result');
  seen.add(api.game.id);
  assert.equal(api.state.lives, 2);
  for (let n = 2; n <= count + 3; n++) {
    api.until(() => api.state.phase === 'active');
    assert.ok(api.game.boss);
    assert.equal(api.board[0].rank, Math.min(3, n - 1));
    if (n <= count) assert.ok(!seen.has(api.game.id));
    seen.add(api.game.id);
    solve(api);
    assert.equal(api.state.lives, n < count ? 2 : 3);
  }
  assert.equal(seen.size, count);
  assert.equal(api.prefs.bestRush, count + 2);
  api.start('solo');
  assert.equal(api.board[0].rank, 0);
  api.pick('goose');
  for (let n = 0; n <= 4; n++) {
    api.until(() => api.state.phase === 'active');
    assert.equal(api.board[0].rank, Math.min(3, n));
    solve(api);
  }
});

function tableFixture(id) {
  const api = fixture();
  api.pick(id);
  api.until(() => api.state.phase === 'active');
  api.at = seconds => api.until(() => api.state.playTime >= seconds);
  api.expectPoint = side => {
    api.until(() => api.state.phase === 'result');
    assert.equal(api.state.roundWin, side, id);
  };
  return api;
}

test('equal spray cancels, and claiming two stars beats holding one lane', () => {
  const api = tableFixture('paint'), game = api.game, [a,b] = api.board;
  game.input(a,'down',0);game.input(b,'down',0);
  api.at(1);
  assert.equal(game.lanes[2],0);
  game.input(b,'move',126);api.at(2);
  game.input(b,'move',61);api.at(3);
  game.input(b,'cancel',61);api.expectPoint(1);
});

test('Chicken Out locks one score per player and popping loses to any banked score', () => {
  for (const bust of [false,true]) {
    const api = tableFixture('chicken'), game = api.game, [a,b] = api.board;
    api.at(1.4);tap(game,a);
    const saved = game.locked[0];
    api.at(game.red);tap(game,a);
    assert.equal(game.locked[0],saved);
    if (!bust) tap(game,b);
    api.expectPoint(bust ? 0 : 1);
    assert.equal(game.burst,bust);
  }
});

test('Puffball gives each seal a shot and a late swipe misses the landing ring', () => {
  const api = tableFixture('volley'), game = api.game;
  const receiver = game.ball.receiver;
  for (let n = 0; n < 4; n++) {
    const b = game.ball;
    game.input(api.board[b.receiver],'down',b.target);
    api.until(() => game.hits === n+1);
    assert.equal(game.ball.receiver,(receiver+n+1)%2);
  }
  game.input(api.board[receiver],'move',game.ball.target > 0 ? -122 : 122);
  api.expectPoint(1-receiver);
});

test('a wrong rune stuns only that wizard, and a simultaneous spell draws', () => {
  for (const mistake of [true,false]) {
    const api = tableFixture('hex'), game = api.game;
    if (mistake) tap(game,api.board[1],((game.code[0]+1)%3-1)*105,-202);
    for (const j of game.code) {
      for (const i of [0,1]) tap(game,api.board[i],(j-1)*105,i ? -206 : 206);
      api.update(.065);
    }
    api.expectPoint(mistake ? 0 : -1);
  }
});

test('eight accurate beats win and a second tap cannot improve a beat already played', () => {
  const api = tableFixture('bongo'), game = api.game;
  for (let n=0;n<8;n++) {
    const beat=game.first+n*game.beat;
    api.at(beat-.18);tap(game,api.board[1]);
    const before=game.players[1].score;
    api.at(beat);tap(game,api.board[0]);tap(game,api.board[1]);
    assert.equal(game.players[1].score,before);
  }
  api.expectPoint(0);
  assert.ok(game.players[0].score>=740);
});

test('the piñata wheel rewards lined-up swings and enforces recovery after a miss', () => {
  const api=tableFixture('pinata'), game=api.game;
  const offset=()=>Math.abs(Math.sin(game.angle(api.state.playTime)*2));
  api.until(()=>offset()>.8);
  tap(game,api.board[0]);
  assert.equal(game.players[0].hit,false);
  api.until(()=>offset()<.15);tap(game,api.board[0]);
  assert.equal(game.players[0].n,0);
  for(let n=0;n<3;n++){
    api.until(()=>offset()<.15&&api.state.playTime>=game.players[1].ready);
    tap(game,api.board[1]);
    assert.equal(game.players[1].n,n+1);
  }
  api.expectPoint(1);
});

test('Up to 11 reaches max speed with three bosses and a separate best even after misses', () => {
  const api = fixture();
  api.chooseMix('eleven');
  for (const perfect of [true, false]) {
    api.start('solo');
    const bosses = [];
    for (let n = 1; n <= 11; n++) {
      api.until(() => api.state.phase === 'active');
      assert.equal(api.state.speed, n - 1);
      assert.equal(api.state.roundNo, n);
      assert.equal(api.state.lives, 3);
      if (api.game.boss) bosses.push([n, api.board[0].rank]);
      if (perfect) solve(api);
      else api.until(() => api.state.phase === 'result');
    }
    api.until(() => api.state.screen === 'over');
    assert.deepEqual(bosses, [[4,0],[8,1],[11,2]]);
    assert.equal(api.state.score, perfect ? 11 : 0);
    assert.equal(api.prefs.bestEleven, 11);
    assert.equal(api.prefs.bestAll, undefined);
  }
});

test('Up to 11 duel plays every round and settles a tie on the next point', () => {
  const api=fixture();
  api.chooseMix('eleven');
  api.start('duel');
  for (let n = 1; n <= 11; n++) {
    api.until(() => api.state.phase === 'active');
    assert.equal(!!api.game.shared,[3,7].includes(n));
    assert.equal(!!api.game.boss,[4,8,11].includes(n));
    if(n<11)api.finishTable(n<=5?0:1);
    else api.fieldDraw();
    assert.equal(api.state.winner,-1);
  }
  api.until(()=>api.state.phase==='active');
  assert.equal(api.state.roundNo,12);
  assert.equal(api.state.speed,10);
  api.finishTable(1);
  api.until(()=>api.state.screen==='over');
  assert.equal(api.state.winner,1);
  assert.deepEqual(Array.from(api.state.points),[5,6]);
  api.start('duel');
  for(let n=1;n<=11;n++){
    api.until(()=>api.state.phase==='active');
    api.finishTable(0);
    assert.equal(api.state.winner,n===11?0:-1);
  }
  api.until(()=>api.state.screen==='over');
  assert.equal(api.state.roundNo,11);
});

test('Cowspiracy shares a simultaneous pickup and grabbing the next cow settles the race', () => {
  const api=tableFixture('beam'), game=api.game, [a,b]=api.board;
  const cow=game.herd.find(o=>!o.pig&&Math.abs(o.x)<120);
  for(const g of [a,b])tap(game,g,cow.x,g.i?-183:183);
  api.update(1/60);
  assert.deepEqual(Array.from(game.ships,s=>s.score),[1,1]);
  assert.ok(cow.next>0);
  for(let j=0;j<2;j++){
    api.at((j+1)*.6);
    const next=game.herd.find(o=>!o.pig&&Math.abs(o.x)<135&&o.next<=api.state.playTime);
    tap(game,a,next.x,190);
    api.update(1/60);
  }
  api.expectPoint(0);
});

test('Planet Pool flips the hole after the first putt and scores exactly once on the second', () => {
  for(const i of [0,1]){
    const api=tableFixture('pool'), game=api.game, side=i?-1:1, start=game.pocket;
    for(let n=0;n<2;n++){
      drag(game,api.board[i],[[0,side*195],[game.pocket*.51,side*97]]);
      api.until(()=>game.planets[i].score>n);
      assert.equal(game.pocket,n?start:-start);
      if(!n)api.at(api.state.playTime+.5);
    }
    api.expectPoint(i);
    assert.equal(api.state.points[i],1);
  }
});

test('Waddle Rescue buffers the next turn and reaches the nest with three swipes', () => {
  const api=fixture();
  api.play('ice',4);
  const g=api.board[0];
  drag(api.game,g,[[0,0],[0,-85*g.dy]]);
  drag(api.game,g,[[0,0],[73*g.dx,0]]);
  api.until(()=>g.turns===2);
  drag(api.game,g,[[0,0],[0,-85*g.dy]]);
  api.until(()=>g.result!==null);
  assert.equal(g.result,true);assert.equal(g.turns,3);
});

test('Hot Rodents rewards a clean race over holding the throttle at both ends of the speed range', () => {
  for (const heat of [0,1]) {
    const api=tableFixture('race'),game=api.game, [a,b]=api.board;
    game.heat=heat;
    const keys=[];
    game.input(b,'down');
    for(let j=0;j<640&&api.state.phase==='active';j++){
      const distance=game.drivers[0].d%(236+107*Math.PI);
      keys.push(distance<151||distance>236+107*Math.PI-43);
      // Allow 300 ms for a player to react to each instruction.
      if(keys.length>18)game.input(a,keys.shift()?'down':'up');
      api.update(1/60);
    }
    api.expectPoint(0);
    assert.ok(game.drivers[0].spin<0);
    assert.ok(game.drivers[1].spin>0);
  }
});

test('Mix Tape swaps the two compositions and ignores answers before the reveal ends', () => {
  const api=tableFixture('tape'),game=api.game;
  const note=(i,n)=>tap(game,api.board[i],(n-1)*105,i?-209:209);
  for(let i=0;i<2;i++)for(const j of [i,2,1-i])note(i,j);
  api.until(()=>game.phase===1);
  note(0,1);
  assert.equal(game.players[0].n,0);
  api.until(()=>game.phase===2);
  note(1,1);
  for(const n of [1,2,0])note(0,n);
  api.expectPoint(0);
});

test('both Fruitball teams can intercept and score without a second point on the rebound', () => {
  for (const i of [0,1]){
    const api=tableFixture('foos'), game=api.game;
    for(let j=0;j<780&&api.state.phase==='active';j++){
      game.input(api.board[i],j?'move':'down',game.ball.x-8,i?-196:196);
      api.update(1/60);
    }
    assert.ok(game.hits>0);
    api.expectPoint(i);
    assert.equal(api.state.points[i],1);
  }
});

test('Dust Up lets either fan clear its own side while the other stays still', () => {
  for(let i=0;i<2;i++){
    const api=tableFixture('dust'),game=api.game;
    for(let j=0;j<440&&api.state.phase==='active';j++){
      game.input(api.board[i],j?'move':'down',123*Math.sin(.035*j),i?-138:138);
      api.update(1/60);
    }
    api.expectPoint(i);
    assert.ok(game.count(i)<game.count(1-i));
  }
});

test('Rock Paper Lobster respects last picks and every combination of the three moves', () => {
  for(let x=0;x<3;x++)for(let y=0;y<3;y++){
    const api=tableFixture('lobster'),game=api.game;
    tap(game,api.board[0],104,195);
    tap(game,api.board[0],(x-1)*104,195);
    tap(game,api.board[1],(y-1)*104,-195);
    api.until(()=>game.reveal);
    tap(game,api.board[1],(y?0:104),-195);
    api.expectPoint(x===y?-1:(x+2)%3===y?0:1);
  }
});

test('Extreme Close-Up samples three distinct clues and scores wrong and simultaneous answers', () => {
  for (const correct of [true,false]){
    const api=tableFixture('zoom'),game=api.game;
    assert.equal(new Set(game.choices).size,3);
    for(const id of game.choices)assert.equal(typeof api.stickerArt[id],'function');
    const x=(game.correct-1)*105;
    tap(game,api.board[0],correct?x:((game.correct+1)%3-1)*105,205);
    if(correct)tap(game,api.board[1],x,-205);
    api.expectPoint(correct?-1:1);
  }
});

test('a fast Trunk Show wobble cannot auto-clear while the wheel is untouched', () => {
  const api=fixture();
  for(const level of [0,6,10]){
    api.play('circus',level);
    for(const board of api.board)board.rate=2.5899;
    api.until(()=>api.state.phase==='result');
    for(const board of api.board)assert.equal(board.result,false);
  }
});

test('a fast flick can cut the moving rope and the projected landing matches the dive', () => {
  const api = fixture();
  api.play('dive', 10);
  const [a, b] = api.board;
  api.until(() => Math.abs(a.land - a.pool) < 22);
  const target = a.land;
  drag(api.game, a, [[-151, 95], [151, 95]]);
  assert.equal(a.cut, -1);
  drag(api.game, a, [[-151, -74], [151, -74]]);
  assert.ok(a.cut >= 0);
  api.until(() => a.result !== null);
  assert.equal(a.result, true);
  assert.ok(Math.abs(a.x - target) < .01);
  assert.equal(b.cut, -1);
});

test('the gecko can match the next wallpaper repeat from either direction', () => {
  const api = fixture();
  api.play('hide', 10);
  for (const g of api.board) {
    drag(api.game, g, [[0, 0], [-g.x + (g.i ? 90 : -90), -g.y]]);
    assert.equal(g.result, true);
    assert.equal(g.x, 0);
    assert.equal(g.y, 0);
  }
});

test('a cancelled knock and a short tap on a dash leave the code in place', () => {
  const api = fixture();
  api.play('knock', 6);
  const [a] = api.board;
  while (!a.code[a.n]) tap(api.game, a);
  const n = a.n;
  tap(api.game, a);
  assert.equal(a.n, n);
  api.game.input(a, 'down');
  api.until(() => a.long);
  api.game.input(a, 'cancel');
  api.game.input(a, 'up');
  assert.equal(a.n, n);
  solve(api);
});

test('Hotel Boo requires a passenger and two separate releases', () => {
  const api = fixture();
  api.play('lift', 7);
  const [a] = api.board;
  drag(api.game, a, [[0, a.y], [0, a.stop], [0, a.suite]]);
  assert.equal(a.inside, false);
  tap(api.game, a, 0, a.stop);
  assert.equal(a.inside, true);
  api.game.input(a, 'down', 0, a.suite);
  api.game.input(a, 'cancel', 0, a.suite);
  assert.equal(a.result, null);
  tap(api.game, a, 0, a.suite);
  assert.equal(a.result, true);
});

test('Crime Scene: Pie demands evidence on tape, then exactly one accusation', () => {
  const api = fixture();
  api.play('rewind', 10);
  const [a, b] = api.board;
  for (const g of [a, b]) {
    tap(api.game, g, (g.thief - 1) * 101, -17);
    assert.equal(g.result, null);
    drag(api.game, g, [[135, 77], [-135, 77]]);
    assert.equal(g.shown, false);
    move(api.game, g);
    assert.equal(g.shown, true);
  }
  tap(api.game, b, ((b.thief + 1) % 3 - 1) * 101, -17);
  move(api.game, a);
  api.update(1 / 60);
  assert.equal(api.state.roundWin, 0);
});

test('Channel 100 grows from two guests to four and rejects a mistimed zap', () => {
  const api = fixture();
  for (const rank of [0, 1, 2, 3]) {
    api.play('finale', 10, rank);
    for (const g of api.board) {
      assert.equal(g.guests.length, [2, 3, 3, 4][rank]);
      const key = g.keys.indexOf(0);
      tap(api.game, g, (key + .5) * g.span - 163, 61);
      assert.equal(g.dial, 0);
      for (let i = 0; i < 3; i++) move(api.game, g);
      assert.equal(g.phase, 1);
      for (const o of g.guests) {
        drag(api.game, g, [[o.x, o.y], [o.x, o.y + 45]]);
        assert.equal(o.saved, -1);
        move(api.game, g);
      }
      assert.equal(g.phase, 2);
      tap(api.game, g);
      assert.equal(g.zaps, rank >= 2 ? 2 : 1);
    }
    solve(api);
  }
});

test('the 100th distinct clear crowns both players without double-counting a draw', () => {
  const api = fixture();
  api.prefs.cleared = api.collection.slice(0, -1).map(g => g.id);
  api.play('bite', 0);
  solve(api);
  assert.equal(api.champions, false);
  assert.equal(api.prefs.cleared.length, 99);
  api.play('finale', 0);
  solve(api);
  assert.equal(api.champions, true);
  assert.equal(api.prefs.cleared.length, 100);
});

test('short solo retries and reloads deal all 68 microgames and all 8 bosses, including missed rounds', () => {
  let saved = JSON.stringify({ music: false, bestAll: 51, cleared: ['pie'] });
  const storage = { getItem: () => saved, setItem: (_, value) => { saved = value; } };
  const regular = [], bosses = [];
  let api = fixture(storage);
  for (let run = 0; run < 14; run++) {
    if (run % 3 === 1) api = fixture(storage);
    api.start('solo');
    assert.equal(api.state.speed, 0);
    assert.equal(api.state.lives, 3);
    for (let j = 0; j < 6; j++) {
      api.until(() => api.state.phase === 'active');
      assert.ok(!api.game.shared);
      (api.game.boss ? bosses : regular).push(api.game.id);
      if (j < 3) solve(api);
      else api.until(() => api.state.phase === 'result');
    }
    api.until(() => api.state.screen === 'over');
  }
  assert.equal(new Set(regular.slice(0, 68)).size, 68);
  assert.equal(new Set(bosses.slice(0, 8)).size, 8);
  assert.equal(api.soloCount(false), 2);
  assert.equal(api.soloCount(true), 6);
  assert.ok(!regular.slice(52, 68).includes(regular[68]));
  assert.ok(!bosses.slice(5, 8).includes(bosses[8]));
  assert.equal(api.prefs.bestAll, 51);
  assert.equal(api.prefs.music, false);
  assert.ok(api.prefs.cleared.includes('pie'));
});

test('All Games samples four themes and varies controls while keeping every mix independent of duels', () => {
  const api = fixture();
  assert.deepEqual([...api.gestures.keys()].sort(), Array.from(api.mixes.all.regular, g => g.id).sort());
  api.start('solo');
  const packs = new Set();
  let last;
  for (let i = 0; i < 4; i++) {
    api.until(() => api.state.phase === 'active');
    const kind = api.gestures.get(api.game.id);
    assert.notEqual(kind, last);
    last = kind;
    packs.add(api.packFor(api.game));
    solve(api);
  }
  assert.equal(packs.size, 4);
  const recorded = JSON.stringify(api.prefs.rotation);
  api.start('practice');
  api.pick('pie');
  api.start('duel');
  assert.equal(JSON.stringify(api.prefs.rotation), recorded);
  api.chooseMix('weird');
  const played = new Set();
  for (let i = 0; i < 6; i++) {
    api.start('solo');
    for (let j = 0; j < 3; j++) {
      api.until(() => api.state.phase === 'active');
      assert.equal(api.packFor(api.game), 'weird');
      played.add(api.game.id);
      api.until(() => api.state.phase === 'result');
    }
  }
  assert.equal(played.size, 18);
  api.chooseMix('all');
  assert.equal(api.soloCount(false), 4);
});

test('a countdown is not a play, and an in-progress shuffle protects long solo runs too', () => {
  const api = fixture();
  api.start('solo');
  assert.equal(api.soloCount(false), 0);
  for (let run = 0; run < 5; run++) {
    api.start('solo');
    for (let j = 0; j < 3; j++) {
      api.until(() => api.state.phase === 'active');
      api.board[0].finish(false);
      api.until(() => api.state.phase === 'result');
    }
    api.until(() => api.state.screen === 'over');
  }
  assert.equal(api.soloCount(false), 15);
  api.start('solo');
  const regular = [], bosses = [];
  for (let n = 1; n <= 81; n++) {
    api.until(() => api.state.phase === 'active');
    (api.game.boss ? bosses : regular).push(api.game.id);
    api.board[0].finish(true);
    api.until(() => api.state.phase === 'result');
  }
  assert.equal(new Set(regular).size, 68);
  assert.equal(new Set(bosses.slice(0, 8)).size, 8);
  assert.equal(api.soloCount(false), 15);
});

test('practice can replay any boss rank and never raises the next run’s difficulty', () => {
  const api = fixture();
  for (const boss of api.mixes.all.bosses) {
    for (const rank of [0, 1, 2, 3]) {
      api.practice(boss.id, rank);
      api.until(() => api.state.phase === 'active');
      assert.equal(api.board[0].rank, rank);
      assert.equal(api.state.speed, [0, 3, 6, 10][rank]);
      solve(api);
      api.until(() => api.state.screen === 'details');
    }
  }
  api.pick('octo', 3);
  api.until(() => api.state.phase === 'active');
  for (const g of api.board) assert.equal(g.rank, 3);
  assert.equal(api.state.speed, 10);
  api.chooseMix('rush');
  api.start('solo');
  assert.equal(api.state.speed, 0);
  assert.equal(api.board[0].rank, 0);
});

test('Socktopus introduces a second pair, a fresh rack and a reverse stop one rank at a time', () => {
  const api = fixture();
  let priorWindow = 1, priorSpin = 0;
  for (let rank = 0; rank < 4; rank++) {
    api.practice('octo', rank);
    api.until(() => api.state.phase === 'active');
    const [g] = api.board, rack = g.socks;
    assert.ok(g.goal > priorSpin && g.goal < 1.1 * 2 * Math.PI);
    priorSpin = g.goal;
    assert.equal(new Set(rack.map(o => o.type)).size, [3, 4, 5, 5][rank]);
    move(api.game, g);
    move(api.game, g);
    if (!rank) assert.ok(g.matched);
    else {
      assert.equal(g.pairs, 1);
      assert.equal(g.socks === rack, rank === 1);
      assert.equal(g.socks.filter(o => o.paired).length, rank === 1 ? 2 : 0);
      api.until(() => g.t - g.fresh > .16);
      move(api.game, g);
      move(api.game, g);
    }
    assert.ok(g.matched);
    drag(api.game, g, Array.from({ length: 33 }, (_, i) => [70 * Math.cos(i * .22), -70 * Math.sin(i * .22)]));
    assert.notEqual(g.brakeAt, null);
    assert.equal(g.brakes, rank === 3 ? 2 : 1);
    api.until(() => g.green);
    const entered = api.state.playTime;
    api.until(() => !g.green);
    const greenTime = api.state.playTime - entered;
    assert.ok(greenTime >= (rank ? .32 : .75) && greenTime < priorWindow);
    priorWindow = greenTime;
    // A late finger gets another chance without losing the matches or spin.
    tap(api.game, g);
    assert.equal(g.result, null);
    assert.ok(g.matched);
    solve(api);
  }
});

test('Socktopus punishes mismatches, replaces the decoys and demands a timed tap after the spin', () => {
  const api = fixture();
  api.practice('octo', 3);
  api.until(() => api.state.phase === 'active');
  const [g] = api.board, game = api.game;
  const first = g.socks[0], wrong = g.socks.find(o => o.type !== first.type);
  tap(game, g, first.x, first.y);
  tap(game, g, wrong.x, wrong.y);
  move(game, g);
  assert.equal(g.selected, -1);
  assert.equal(g.pairs, 2);
  api.until(() => g.t - g.wrong > .25);
  let prior;
  for (let left = 2; left > 0; left--) {
    api.until(() => g.t - g.fresh > .16);
    const types = g.socks.map(o => o.type);
    assert.equal(new Set(types).size, 5);
    const pair = types.map((type, i) => type === g.lastPair ? i : -1).filter(i => i >= 0);
    assert.equal(pair.length, 2);
    if (prior) {
      assert.notEqual(g.lastPair, prior.type);
      assert.notDeepEqual(pair, prior.pair);
    }
    prior = { type: g.lastPair, pair };
    move(game, g);
    move(game, g);
    assert.equal(g.pairs, left - 1);
  }
  assert.ok(g.matched);
  move(game, g);
  assert.equal(g.brakeAt, null);
  move(game, g);
  assert.notEqual(g.brakeAt, null);
  assert.equal(g.result, null);
  for (let i = 0; i < 60; i++) {
    tap(game, g);
    api.update(1 / 60);
  }
  assert.equal(g.brakes, 2);
  const dir = g.dir;
  api.until(() => g.green);
  game.input(g, 'move', 0, -90);
  game.input(g, 'up', 0, -90);
  assert.equal(g.brakes, 2);
  tap(game, g);
  assert.equal(g.brakes, 1);
  assert.equal(g.dir, -dir);
  assert.equal(g.result, null);
  api.until(() => g.green);
  tap(game, g);
  assert.equal(g.result, true);
});
