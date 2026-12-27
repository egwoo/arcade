/* The rules, kept apart from the drawing so they can be tested. State is plain JSON. */
(function (root) {
const ORDER = ['g', 'h', 'r', 's'];
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = (deck, room, i) => deck + ':' + room + ':' + i;

/* How hard the question under each seal is. Seventh years get what the number says; the others start gentler. */
const LEVELS = { first: [10, 10, 10, 20, 20], fifth: [10, 10, 20, 30, 40], seventh: [10, 20, 30, 40, 50] };
const tier = (level, value) => (LEVELS[level] || LEVELS.seventh)[value / 10 - 1];
/* Prefer questions this family has not seen. When a shelf runs out, the one seen longest ago comes round again. */
function draw(Q, deck, room, value, used, rnd, not = []) {
  const R = Q[deck].rooms.find(r => r.id === room), all = R.q.map((q, i) => i).filter(i => R.q[i][0] === value && !not.includes(i)), age = i => used.indexOf(key(deck, room, i));
  const fresh = all.filter(i => age(i) < 0);
  return fresh.length ? pick(fresh, rnd) : all.reduce((a, b) => age(b) < age(a) ? b : a);
}
/* The Hat: keeps teams even across the wanted number of houses, using houses already chosen first. */
function sortOne(players, i, want, rnd) {
  const n = {}; ORDER.forEach(h => n[h] = 0); players.forEach((p, j) => { if (j !== i && p.h) n[p.h]++; });
  let open = ORDER.filter(h => n[h]); if (open.length < want) { const empty = ORDER.filter(h => !n[h]); open = open.length && open.length >= want ? open : empty; }
  const least = Math.min(...open.map(h => n[h])); return pick(open.filter(h => n[h] === least), rnd);
}
function newGame(Q, setup, used, rnd) {
  const houses = shuffle(ORDER.filter(h => setup.players.some(p => p.h === h)), rnd);
  const seen = r => used.filter(k => k.startsWith(setup.deck + ':' + r.id + ':')).length / r.q.length;
  const rooms = shuffle(Q[setup.deck].rooms, rnd).sort((a, b) => seen(a) - seen(b)).slice(0, setup.rooms); // rooms visited least come first
  const keep = Q[setup.deck].rooms.filter(r => rooms.includes(r));
  const board = keep.map(r => { const taken = []; return { id: r.id, cells: [10, 20, 30, 40, 50].map(v => { const i = draw(Q, setup.deck, r.id, tier(setup.level, v), used, rnd, taken); taken.push(i); return { v, i, by: null }; }) }; });
  const each = v => Object.fromEntries(houses.map(h => [h, v]));
  return { deck: setup.deck, level: setup.level, houses, board, turn: 0, asked: each(0), scores: each(0), charms: Object.fromEntries(houses.map(h => [h, { felix: 1, owl: 1, evan: 1 }])),
    snitch: [Math.floor(rnd() * board.length), 2 + Math.floor(rnd() * 3)], cur: null, final: null };
}
const up = g => g.houses[g.turn % g.houses.length];
const cell = g => g.board[g.cur.r].cells[g.cur.c];
/* What a right answer is worth to a house, right now. */
function worth(g, h) {
  const c = g.cur, full = cell(g).v, mine = h === c.house;
  return (mine && !c.choices ? full : full / 2) * (mine && (c.felix || c.caught) ? 2 : 1); // the Snitch and Felix each double, and never stack
}
function open(g, r, c) { const s = g.snitch && g.snitch[0] === r && g.snitch[1] === c; g.cur = { r, c, house: up(g), asker: up(g), phase: s ? 'snitch' : 'read', felix: false, caught: false, choices: null, gone: [], tried: [], got: null }; if (s) g.snitch = null; }
function choices(Q, g, rnd) { const q = question(Q, g); g.cur.choices = shuffle([q[2], ...q[3]], rnd); g.cur.phase = 'choices'; }
const question = (Q, g) => Q[g.deck].rooms.find(r => r.id === g.board[g.cur.r].id).q[cell(g).i];
/* A wrong pick passes the question on. Each house gets one try. */
function guess(Q, g, n) {
  const c = g.cur, h = c.asker;
  if (c.phase !== 'choices' || c.gone.includes(n)) return null;
  if (c.choices[n] === question(Q, g)[2]) { award(g, h); return true; }
  c.gone.push(n); c.tried.push(h);
  const left = g.houses.filter(x => !c.tried.includes(x));
  if (!left.length || c.choices.length - c.gone.length < 2) award(g, null);
  else { const k = g.houses.indexOf(h); for (let i = 1; i <= g.houses.length; i++) { const x = g.houses[(k + i) % g.houses.length]; if (left.includes(x)) { c.asker = x; break; } } }
  return false;
}
function award(g, h) { const p = h ? worth(g, h) : 0; if (h) g.scores[h] += p; g.cur.got = { h, p }; cell(g).by = h || 'x'; g.cur.phase = 'done'; }
function next(g) { g.asked[g.cur.house]++; g.turn++; g.cur = null; }
const finished = g => g.board.every(r => r.cells.every(c => c.by));
const maxStake = (g, h) => Math.max(50, g.scores[h]);
const RULES = { ORDER, shuffle, pick, key, LEVELS, tier, draw, sortOne, newGame, up, cell, worth, open, choices, question, guess, award, next, finished, maxStake };
if (typeof module !== 'undefined') module.exports = RULES; else root.RULES = RULES;
})(this);
