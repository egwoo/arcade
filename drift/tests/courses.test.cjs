// Exercise the same embedded physics used by the phone, with no browser dependency.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.split('<script>')[1].split('</script>')[0];

function game() {
  const element = {
    getContext: () => ({setTransform() {}}), classList: {toggle() {}},
    addEventListener() {}, removeEventListener() {}
  };
  const context = vm.createContext({
    document: {body: element, getElementById: () => element}, window: element,
    navigator: {}, devicePixelRatio: 1, localStorage: {setItem() {}}, screen: {},
    performance, ResizeObserver: class {observe() {}}, requestAnimationFrame() {}
  });
  vm.runInContext(source, context);
  return fn => vm.runInContext('(' + fn.toString() + ')()', context, {timeout: 8000});
}

test('all courses can be finished by steering, including every drop and jump', () => {
  const run = game();
  const results = run(function () {
    return levels.map((level, i) => {
      loadLevel(i);
      mode = 'tilt';
      base = {x: 0, y: 0};
      reading = {x: 0, y: 0};
      play();
      const points = new Set(route.map(p => p.x + ',' + p.y));
      if (points.size !== route.length) throw Error('Overlapping tiles on ' + level.name);
      let jumps = 0, drops = 0, travel = 0;
      for (const tile of route.slice(1)) {
        // Aim for successive deck centers, passing bumpers on the open side.
        const {x: tx, y: ty, id, dx, dy, type} = tile;
        const lean = type === 'l' ? 0.54 : type === 'r' ? -0.54 : 0;
        for (let f = 0; f < 450 && state === 'play'; f++) {
          if (current > id) break;
          if (!air && current === id && Math.hypot(x-tx, y-ty) < (lean ? 0.76 : 0.24)) break;
          const p = route[current];
          const compensate = 20 / 26 / (1 + p.gx**2 + p.gy**2);
          const h = (tx-x-dy*lean)*1.04 - vx*0.26 + p.gx*compensate;
          const v = (ty-y+dx*lean)*1.04 - vy*0.26 + p.gy*compensate;
          reading.x = clamp(h, -1, 1)*0.23;
          reading.y = clamp(v, -1, 1)*0.23;
          const old = z, wasAirborne = air;
          physics(1/120);
          if (!wasAirborne && air) {
            if (route[current].type === '!') drops++;
            else jumps++;
          }
          travel += Math.abs(z - old);
          if (falls) throw Error('Fell on ' + level.name + ' at tile ' + id);
        }
      }
      return {name: level.name, state, travel, best, drops, jumps, save,
        lastFlag: route.filter(p => p.save).at(-1).id};
    });
  });
  assert.equal(results.length, 5);
  for (const r of results) {
    assert.equal(r.state, 'over', r.name);
    assert.ok(r.best > 0 && r.travel > 5, r.name);
    assert.equal(r.save, r.lastFlag, r.name);
  }
  assert.equal(results[1].drops, 4);
  assert.equal(results[4].jumps, 4);
  assert.equal(results[4].drops, 4);
});

test('gravity, ice and grip change speed with the phone held level', () => {
  const result = game()(() => {
    loadLevel(2);
    mode = 'touch';
    return ['-', '+', 'i', 'g', '='].map(type => {
      const p = route.find(p => p.type === type && p.id > 0);
      current = p.id;
      x = p.x; y = p.y; z = p.z;
      vx = 2*p.dx; vy = 2*p.dy;
      for (let i = 0; i < 12; i++) physics(1/120);
      return Math.hypot(vx, vy);
    });
  });
  const [descent, climb, ice, grip, flat] = result;
  assert.ok(descent > flat && flat > climb);
  assert.ok(ice > flat && flat > grip);
});

test('falling from the first bridge restores checkpoint position and elevation', () => {
  const ok = game()(() => {
    mode = 'touch';
    current = 4;
    x = route[4].x; y = route[4].y;
    physics(1/120);
    x = route[5].x; y = route[5].y + 1.14;
    for (let i = 0; i < 86; i++) physics(1/120);
    return falls === 1 && current === 4 && save === 4 && !air &&
      x === route[4].x && y === route[4].y && z === route[4].z && camZ === z;
  });
  assert.ok(ok);
});
