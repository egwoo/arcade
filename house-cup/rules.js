/* The rules, kept apart from the drawing so they can be tested. State is plain JSON. */
(function (root) {
const ORDER = ['g', 'h', 'r', 's'];
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = (deck, room, i) => deck + ':' + room + ':' + i;

/* How hard the question under each seal is. Seventh years get what the number says; the others start gentler. */
const LEVELS = { first: [10, 10, 10, 20, 20], fifth: [10, 10, 20, 30, 40], seventh: [10, 20, 30, 40, 50], prof: [30, 40, 40, 50, 50] };
const tier = (level, value) => (LEVELS[level] || LEVELS.seventh)[value / 10 - 1];
/* Prefer questions this family has not seen. When a shelf runs out, the one seen longest ago comes round again. */
function draw(Q, deck, room, value, used, rnd, not = []) {
  const R = Q[deck].rooms.find(r => r.id === room), shelf = R.q.map((q, i) => i).filter(i => R.q[i][0] === value), left = shelf.filter(i => !not.includes(i)), all = left.length ? left : shelf.filter(i => i !== not[0]), age = i => used.indexOf(key(deck, room, i));
  const fresh = all.filter(i => age(i) < 0);
  return fresh.length ? pick(fresh, rnd) : all.reduce((a, b) => age(b) < age(a) ? b : a);
}
/* The Hat: keeps teams even across the wanted number of houses, using houses already chosen first.
   Someone who has just left a house (p.was) isn't sent straight back to it. */
function sortOne(players, i, want, rnd) {
  const n = {}; ORDER.forEach(h => n[h] = 0); players.forEach((p, j) => { if (j !== i && p.h) n[p.h]++; });
  let open = ORDER.filter(h => n[h]); if (open.length < want) { const empty = ORDER.filter(h => !n[h]); open = open.length && open.length >= want ? open : empty; }
  const was = players[i].was; if (was) { const other = open.filter(h => h !== was), used = ORDER.filter(h => n[h] && h !== was); open = other.length && (open.length >= want || !n[other[0]]) ? other : used.length ? used : open; }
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
/* Handicaps. Every player has a year. The year of whoever is answering decides how hard the question is; the points stay what the seal says. */
const YEARS = Object.keys(LEVELS), rank = l => { const n = YEARS.indexOf(l); return n < 0 ? 2 : n; };
function years(g, players) { g.years = Object.fromEntries(g.houses.map(h => [h, players.filter(p => p.h === h).map(p => p.y || g.level)])); }
/* The year most players share: the board is laid out for it. */
const common = players => YEARS.map(y => [y, players.filter(p => p.y === y).length]).sort((a, b) => b[1] - a[1])[0][0];
const yearsOf = (g, h) => { const y = g.years && g.years[h]; return y && y.length ? y : [g.level]; };
const yearUp = (g, h) => { const y = yearsOf(g, h); return y[g.asked[h] % y.length]; };
const eldest = (g, h) => Math.max(...yearsOf(g, h).map(rank));
const mixed = g => new Set(g.houses.flatMap(h => yearsOf(g, h).map(rank))).size > 1;
const up = g => g.houses[g.turn % g.houses.length];
const cell = g => g.board[g.cur.r].cells[g.cur.c];
/* What a right answer is worth to a house, right now. */
function worth(g, h) {
  const c = g.cur, full = cell(g).v, mine = h === c.house;
  if (!mine && c.level && eldest(g, h) > rank(c.level)) return 5; // an older house gets little for beating a younger player to an easy one
  return (mine && !c.choices ? full : full / 2) * (mine && (c.felix || c.caught) ? 2 : 1); // the Snitch and Felix each double, and never stack
}
function open(g, r, c, Q, used, rnd) {
  const level = yearUp(g, up(g)), row = g.board[r], x = row.cells[c];
  if (Q && level !== g.level) { x.at = x.at || {}; if (x.at[level] === undefined) x.at[level] = draw(Q, g.deck, row.id, tier(level, x.v), used, rnd, inRoom(row, x)); x.i = x.at[level]; }
  const s = g.snitch && g.snitch[0] === r && g.snitch[1] === c; g.cur = { r, c, house: up(g), asker: up(g), phase: s ? 'snitch' : 'read', felix: false, caught: false, choices: null, gone: [], tried: [], got: null, level }; if (s) g.snitch = null;
}
/* Every question already promised to a seal in this room, this seal's own first. */
const inRoom = (row, x) => [x.i, ...row.cells.flatMap(y => [y.i, ...Object.values(y.at || {})])];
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
/* The Age Line: a leading house with an older player than some other house may risk only half of what it has. */
const aged = (g, h) => g.scores[h] > 100 && g.houses.every(x => g.scores[x] <= g.scores[h]) && g.houses.some(x => eldest(g, x) < eldest(g, h));
const maxStake = (g, h) => aged(g, h) ? Math.floor(g.scores[h] / 20) * 10 : Math.max(50, g.scores[h]);
const RULES = { YEARS, common, rank, years, yearUp, eldest, mixed, inRoom, aged, ORDER, shuffle, pick, key, LEVELS, tier, draw, sortOne, newGame, up, cell, worth, open, choices, question, guess, award, next, finished, maxStake };
if (typeof module !== 'undefined') module.exports = RULES; else root.RULES = RULES;
})(this);
