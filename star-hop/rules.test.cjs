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

test('the picker offers all decks exactly once and every prompt is playable', () => {
  const {groups, parks} = require('./rules');
  assert.deepEqual(Object.values(groups).flat().sort(),Object.keys(decks).sort());
  assert.equal(parks.length,6);
  assert.deepEqual(Object.keys(decks).filter(id=>decks[id].mime),['mime','act']);
  for (const {cards} of Object.values(decks)) {
    assert.ok(cards.length >= 70);
    assert.ok(cards.every(text=>text && text.trim()===text));
    assert.equal(new Set(cards.map(text=>text.toLowerCase())).size,cards.length);
  }
});

test('All Parks shows six different parks per batch while all have fresh clues', () => {
  const {parks} = require('./rules');
  const previous = decks.parks.cards.slice(0,15);
  const r = new Round('parks',60,previous);
  for (let i=0;i<45;i++) {
    const batch = new Set();
    for (let j=0;j<6;j++) {
      assert.ok(!previous.includes(r.word));
      assert.ok(decks[r.source].cards.includes(r.word));
      batch.add(r.source);
      r.answer(true);
    }
    assert.deepEqual(batch,new Set(parks));
  }
  assert.deepEqual(new Set(decks.parks.cards),new Set(parks.flatMap(id=>decks[id].cards)));
});

test('every deck has its own complete postcard and three themed bonus labels', () => {
  const {themes,render} = require('./postcards');
  assert.deepEqual(Object.keys(themes).sort(),Object.keys(decks).sort());
  const art = new Set();
  for (const id of Object.keys(decks)) {
    const svg = render(id);
    assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
    assert.equal(themes[id].length,8);
    assert.ok(themes[id].every(Boolean));
    art.add(svg);
  }
  assert.equal(art.size,Object.keys(decks).length);
});

test('All Parks keeps the source of each guess for the bonus and recap', () => {
  const r = new Round('parks',60);
  for (let n=0;n<12;n++) {
    const {source,word,power} = r;
    const entry = r.answer(n%3!==0);
    assert.equal(entry.source,source);
    assert.equal(entry.word,word);
    assert.equal(entry.power,power);
    assert.ok(decks[source].cards.includes(entry.word));
  }
});

test('a timed-out bonus is shown first with its park and does not count as an answer', () => {
  const r = new Round('parks',45);
  r.answer(true);
  const {word,source} = r;
  assert.ok(r.power);
  r.revealed = true;
  r.tick(45000);
  assert.deepEqual(r.recap,[{word,source,unanswered:true},r.answers[0]]);
  assert.equal(r.score,1);
  assert.equal(r.answers.length,1);
  assert.equal(r.recap.length,2);
});

test('only visible cards appear, including when the player never guessed', () => {
  const r = new Round('food',45);
  assert.deepEqual(r.recap,[]);
  r.revealed = true;
  assert.equal(r.recap[0].word,r.word);
  assert.equal(r.answers.length,0);
  const passed = r.answer(false);
  assert.deepEqual(r.recap,[passed]);
  r.bag = [];
  r.revealed = true;
  const correct = r.answer(true);
  assert.deepEqual(r.recap,[passed,correct]);
});
