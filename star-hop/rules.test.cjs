const test = require('node:test');
const assert = require('node:assert/strict');
const {Round, Tilt, decks, powers} = require('./rules');

test('every word appears once per deck and recent words are drawn last', () => {
  for (const [name, {cards}] of Object.entries(decks)) {
    const previous = cards.slice(0,10);
    const r = new Round(name,60,previous);
    const drawn = [];
    while (r.word) drawn.push(r.answer(true).word);
    assert.equal(drawn.length,cards.length);
    assert.equal(new Set(drawn).size,cards.length);
    assert.deepEqual(new Set(drawn.slice(-10)),new Set(previous));
    assert.equal(r.answer(true), undefined);
  }
});

test('every nine cards has three distinct bonuses, starting on card two', () => {
  const r = new Round('race',45);
  for (let n=0;n<9;n++) {
    const drawn = new Set();
    for (let i=0;i<9;i++) {
      if (i%3===1) drawn.add(r.power);
      else assert.equal(r.power,'');
      r.answer(true);
    }
    assert.deepEqual(drawn,new Set(Object.keys(powers)));
  }
  assert.equal(r.score,90);
  assert.equal(r.time,99000);
  assert.equal(r.freeze,45000);
});

test('passes grant neither points nor power-ups', () => {
  const r = new Round('act',60);
  for (let n=0;n<9;n++) r.answer(false);
  assert.deepEqual([r.score,r.time,r.freeze],[0,60000,0]);
});

test('freeze consumes elapsed time first and a late 1-up cannot revive a round', () => {
  const r = new Round('mix',45);
  r.power = 'ice';
  r.answer(true);
  r.tick(4300);
  assert.equal(r.time,45000);
  r.tick(800);
  assert.equal(r.time,44900);
  r.power = 'life';
  r.tick(45000);
  assert.equal(r.answer(true),undefined);
  assert.equal(r.time,0);
  assert.equal(r.score,1);
});

test('tilts must return upright to rearm, with either phone edge on top', () => {
  const t = new Tilt();
  t.reset();
  assert.equal(t.read(null,0,0),undefined);
  assert.equal(t.read(0,0,10),undefined);
  for (const sign of [1,-1]) {
    t.read(0,90*sign,100);
    t.read(0,85*sign,230);
    assert.equal(t.read(0,65*sign,280),undefined);
    assert.equal(t.read(0,30*sign,330),'pass');
    assert.equal(t.read(0,30*sign,580),undefined);
    t.read(180,89*sign,680);
    t.read(180,88*sign,820);
    assert.equal(t.read(180,20*sign,1050),'yes');
  }
});
