'use strict';
const $ = s => document.querySelector(s), app = $('#app');
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.random() * a.length | 0];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const money = m => m >= 1000 ? '$' + (m / 1000).toFixed(2).replace(/\.?0+$/, '') + 'B' : '$' + m + 'M';
const SECONDS = 30, NAMES = { f: 5, s: 8 }, MODE = { f: 'Free pour', s: 'Secret rule' };

/* ---------- saved on this phone only ---------- */
const KEY = 'overpopped-1';
let save = { done: {}, sound: true, clock: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

/* ---------- which puzzle ---------- */
const noon = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const today = () => Math.max(1, Math.round((noon(new Date()) - Date.UTC(...DAY_ONE)) / 864e5) + 1);
const puzzle = id => id < 0 ? PRACTICE[-id - 1] : DAILY[(id - 1) % DAILY.length];
const label = id => id < 0 ? `Practice ${-id}` : id === today() ? `Today, no. ${id}` : `No. ${id}`;
let day = today(), dare = null;
{ // A shared link: #12s-38 means puzzle 12, secret rule, a friend finished $38M short. #12sx means they spilled.
  const m = location.hash.match(/^#(p?)(\d+)([fs])(?:-(\d+)|(x))$/);
  if (m) { const id = m[1] ? -m[2] : +m[2]; if (id < 0 ? PRACTICE[-id - 1] : id > 0 && id <= today()) { day = id; dare = { id, mode: m[3], short: m[5] ? null : +m[4] }; } }
}

/* ---------- finding a movie from what was typed ---------- */
const DIGITS = { ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, dr: 'doctor', mr: 'mister', mrs: 'missus', st: 'saint' };
const DROP = new Set(['the', 'a', 'an', 'part', 'chapter', 'episode', 'vol', 'volume', 'and']);
function squash(s) {
  const w = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
  const kept = w.filter(x => !DROP.has(x)); // "the" is optional everywhere
  return (kept.length ? kept : w).map((x, i) => (i || x.length > 2 || x === 'dr' || x === 'mr') && DIGITS[x] || x).join('');
}
const KEYS = new Map(); // squashed name → movies, real titles before nicknames
for (const m of MOVIES) { const k = squash(m.title); (KEYS.get(k) || KEYS.set(k, []).get(k)).push(m); }
const REAL = new Set(KEYS.keys());
for (const m of MOVIES) for (const n of m.also) { const k = squash(n); if (REAL.has(k)) continue; const l = KEYS.get(k) || KEYS.set(k, []).get(k); if (!l.includes(m)) l.push(m); }
const SHELF = [...KEYS];
function slips(a, b, most) {
  let p2, p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); low = Math.min(low, c[j]); }
    if (low > most) return 99; p2 = p; p = c;
  }
  return p[b.length];
}
// Movies that fit what's typed so far. Waits for four letters, so it saves typing without doing the thinking.
function suggest(text) {
  const k = squash(text); if (!k) return [];
  const exact = KEYS.get(k) || [], out = new Set(exact);
  if (k.length >= 4) { const more = []; for (const [n, l] of SHELF) if (n.startsWith(k)) more.push(...l); more.sort((a, b) => a.rank - b.rank).forEach(m => out.add(m)); }
  return [...out].slice(0, 9);
}
function nearly(text) {
  const k = squash(text), most = k.length < 4 ? 0 : k.length < 8 ? 1 : k.length < 14 ? 2 : 3; if (!most) return [];
  let best = most, hits = [];
  for (const [n, l] of SHELF) { if (Math.abs(n.length - k.length) > best) continue; const d = slips(k, n, best); if (d < best) { best = d; hits = [...l]; } else if (d === best) hits.push(...l); }
  return [...new Set(hits)].sort((a, b) => a.rank - b.rank).slice(0, 4);
}
const byTitle = t => MOVIES.find(m => m.title === t);

/* ---------- layout ---------- */
function layout() {
  const a = app.getBoundingClientRect(), r = $('#scene').getBoundingClientRect(), s = Math.min(r.width / 390, r.height / (app.dataset.screen === 'home' ? 330 : 282)); // the sign may cover the machine during play
  const x = (r.width - 390 * s) / 2, y = r.height - 330 * s;
  $('#world').style.transform = `translate(${x}px,${y}px) scale(${s})`;
  POP.fit(a.width, a.height, s, r.left - a.left + x, r.top - a.top + y);
}
new ResizeObserver(layout).observe($('#scene')); addEventListener('resize', layout);
{ let d = ''; for (let x = -1500; x < 1900; x += 78) d += `M${x}-900h39V220h-39z`; $('#panels').setAttribute('d', d); }

/* ---------- the usher ---------- */
let hush;
function usher(mood, line, ms = 1900) {
  const u = $('#usher'); u.setAttribute('class', ''); void u.getBoundingClientRect(); u.setAttribute('class', mood || '');
  clearTimeout(hush); const b = $('#bubble'); b.classList.toggle('on', !!line); if (line) b.textContent = line;
  if (ms) hush = setTimeout(() => { b.classList.remove('on'); u.setAttribute('class', ''); }, ms);
}
const YES = ['In you go.', 'Right this way.', 'That one’s fine.', 'Welcome in.', 'Lovely choice.'], NO = ['Not tonight.', 'Not on my list.', 'Sorry, no.', 'Nice try.', 'Rules are rules.'];
const HMM = 'Debatable. Pick another.';

/* ---------- home ---------- */
function home() {
  stopClock(); G = null; app.dataset.screen = 'home'; $('#result').hidden = $('#list').hidden = true;
  if (day > 0 && !dare && day !== today()) day = today();
  $('#day').textContent = label(day);
  const d = $('#dare'); d.hidden = !dare; if (dare) d.textContent = `A friend ${dare.short === null ? 'spilled the bucket' : dare.short ? `finished ${money(dare.short)} short` : 'filled it perfectly'} on ${MODE[dare.mode].toLowerCase()}. Your turn.`;
  for (const b of document.querySelectorAll('.modes button')) { const r = save.done[day + b.dataset.mode], e = b.querySelector('em'); e.textContent = r ? outcome(r) : ''; e.className = r && r.short === null ? 'bad' : ''; }
  clockLabel(); layout();
  POP.fillNow([[70, 0], [52, 2], [44, 1], [56, 3], [40, 0]]); usher('', '');
}
const clockLabel = () => { $('#clock').textContent = save.clock ? `Clock: ${SECONDS} seconds` : 'Clock: off'; $('#clock').setAttribute('aria-pressed', save.clock); };
const outcome = r => r.short === null ? `Spilled by ${money(r.over)}` : r.short ? `${money(r.short)} short` : 'Perfect';

/* ---------- play ---------- */
let G = null, typed = '', until = 0, left = 0, ticking = 0;
async function start(id, mode) {
  SND.wake(); day = id;
  const p = puzzle(id);
  G = { id, mode, p, limit: mode === 'f' ? p.free : p.limit, total: 0, turns: NAMES[mode], log: [], busy: true, tint: 0, clock: save.clock };
  typed = ''; app.dataset.screen = 'play'; $('#result').hidden = $('#list').hidden = true; $('#day').textContent = label(id);
  $('#room').previousElementSibling.textContent = 'Room left'; disarm(); POP.reset(); $('#timer').className = 'none'; paint(); layout(); hints(); $('#keys button').blur?.();
  const me = G;
  if (mode === 's') {
    usher('', `It’s about ${p.clue}.`, 0); await wait(calm ? 300 : 1100); if (G !== me) return;
    const no = byTitle(p.out), yes = byTitle(p.inn);
    G.log.push({ m: no, ok: false, seed: true }); paint(); await ticket(no, false); if (G !== me) return;
    await letIn(yes, true); if (G !== me) return;
    usher('', `It’s about ${p.clue}.`, 4200);
  } else usher('yes', 'Any movie you like.', 2200);
  G.busy = false; paint(); wind();
}
function paint() {
  if (!G) return;
  $('#room').textContent = money(Math.max(0, G.limit - G.total)); $('#cap').textContent = `Limit ${money(G.limit)}`;
  const n = NAMES[G.mode]; $('#bulbs').innerHTML = '<i></i>'.repeat(G.turns) + '<i class="off"></i>'.repeat(n - G.turns); $('#bulbs').setAttribute('aria-label', `${G.turns} of ${n} names left`);
  $('#ledger').innerHTML = [...G.log].reverse().map(l => l.late ? '<span class="no">Too slow</span>' : l.ok ? `<span><i style="background:${POP.TINTS[l.tint]}"></i>${esc(l.m.title)}<em>${money(l.m.gross)}</em></span>` : `<span class="no">${esc(l.m.title)}</span>`).join('') || '<p>What you name shows up here.</p>';
  $('#stop').disabled = G.busy || !G.log.some(l => l.ok && !l.seed);
  const t = $('#typed'); t.textContent = typed; t.classList.toggle('empty', !typed);
}
function hints(list, note) {
  const h = $('#hints'); h.scrollLeft = 0;
  h.innerHTML = (note ? `<p>${esc(note)}</p>` : '') + (list || []).map(m => `<button type="button" data-id="${m.rank}">${esc(m.title)}<small>${m.year}</small></button>`).join('') || (G && G.mode === 's' ? `<p>Clue: it’s about ${G.p.clue}</p>` : '<p>Type a movie, then tap it here</p>');
}
let stale = false; // text that wasn't recognised; the next letter starts again
function edit(s) { if (!G || G.over) return; if (stale && s.length > typed.length) s = s.slice(typed.length); stale = false; typed = s.replace(/^ +/, '').slice(0, 44); disarm(); const l = suggest(typed); hints(l); paint(); }

function enter() {
  if (!G || G.busy || !typed.trim()) return;
  const exact = KEYS.get(squash(typed)) || [];
  if (exact.length === 1) return name(exact[0]);
  if (exact.length) return hints(exact, 'Which one?');
  const more = suggest(typed); if (more.length) return hints(more, 'Which one?');
  const near = nearly(typed); SND.oops(); bad(); stale = !near.length;
  hints(near, near.length ? 'Did you mean' : 'I don’t know that one. Try another.');
}
function bad() { const t = $('#typed'); t.classList.remove('bad'); void t.offsetWidth; t.classList.add('bad'); }

async function name(m) {
  if (!G || G.busy) return; const me = G, p = G.p;
  if (G.log.some(l => l.m === m)) { typed = ''; paint(); SND.oops(); bad(); return hints([], 'Already named. Try another.'); }
  if (G.mode === 's' && p.maybe && p.maybe(m)) { typed = ''; paint(); SND.oops(); usher('think', HMM, 3000); return hints([], 'That one’s free. Try another.'); }
  stopClock(); G.busy = true; typed = ''; G.turns--; hints();
  const ok = G.mode === 'f' || p.test(m);
  if (ok) await letIn(m); else { G.log.push({ m, ok }); paint(); await ticket(m, false); }
  if (G !== me) return; next();
}
function next() {
  if (G.total > G.limit) return;
  if (!G.turns || G.total === G.limit) return finish();
  G.busy = false; paint(); wind();
}
async function letIn(m, seed) {
  const me = G, tint = G.tint++ % POP.TINTS.length; paint(); await ticket(m, true); if (G !== me) return;
  const from = G.total; G.total += m.gross; G.log.push({ m, ok: true, tint, seed });
  const want = Math.round(Math.min(1, G.total / G.limit) * POP.FULL), n = Math.max(m.gross ? 1 : 0, want - Math.round(from / G.limit * POP.FULL)), over = G.total > G.limit;
  const ms = calm ? 200 : Math.min(1900, 260 + n * 9);
  countTo(G.limit - from, Math.max(0, G.limit - G.total), ms); ledgerSoon(ms);
  if (!over && !seed) usher('yes', `${money(m.gross)}!`, ms + 900);
  await POP.pour(n, tint, ms); if (G !== me) return;
  if (over) await spill();
}
const ledgerSoon = ms => setTimeout(() => { if (G) { const r = $('#room').textContent; paint(); $('#room').textContent = r; } }, 60);
function countTo(a, b, ms) { const t0 = performance.now(), me = G; (function f(t) { if (G !== me) return; const k = Math.min(1, (t - t0) / ms); $('#room').textContent = money(Math.round(a + (b - a) * k)); if (k < 1) requestAnimationFrame(f); })(t0); }

// The ticket slides across to the usher, gets stamped, and goes to the machine or back out the door.
async function ticket(m, ok) {
  const t = $('#ticket'), b = t.querySelector('b'), i = t.querySelector('i'); b.textContent = m.title; b.className = m.title.length > 24 ? 'long' : ''; t.querySelector('span').textContent = m.year;
  i.className = ok ? 'yes' : 'no'; i.textContent = ok ? '' : 'No entry'; const free = G.mode === 'f', k = calm ? .3 : 1;
  const go = (frames, ms, ease = 'ease-out') => t.animate(frames, { duration: ms * k, easing: ease, fill: 'forwards' }).finished;
  SND.whoosh(); usher('think', '', 0);
  await go([{ opacity: 1, transform: 'translate(210px,70px) rotate(14deg)' }, { opacity: 1, transform: 'translate(56px,-6px) rotate(-3deg)' }], 300);
  await wait(free ? 60 : 480 * k);
  if (ok) {
    if (!free) { SND.yes(); usher('yes', pick(YES), 1300); await wait(260 * k); }
    await go([{ opacity: 1, transform: 'translate(56px,-6px) rotate(-3deg)' }, { opacity: 1, transform: 'translate(20px,-150px) rotate(-18deg) scale(.8)', offset: .6 }, { opacity: 0, transform: 'translate(-66px,-196px) rotate(-30deg) scale(.25)' }], 420, 'ease-in');
  } else {
    SND.no(); usher('no', pick(NO), 1700);
    i.animate([{ opacity: 0, transform: 'scale(2.4) rotate(-12deg)' }, { opacity: 1, transform: 'scale(1) rotate(-12deg)' }], { duration: 130 * k, fill: 'forwards' });
    await wait(820 * k);
    await go([{ opacity: 1, transform: 'translate(56px,-6px) rotate(-3deg)' }, { opacity: 1, transform: 'translate(250px,60px) rotate(40deg)' }], 340, 'ease-in');
    i.getAnimations().forEach(a => a.cancel());
  }
}

/* ---------- the clock ---------- */
function wind() { stopClock(); if (!G.clock) return; until = performance.now() + SECONDS * 1000; $('#timer').className = ''; let beep = 6; (function f() { left = until - performance.now(); $('#timer i').style.transform = `scaleX(${Math.max(0, left / SECONDS / 1000)})`; $('#timer').classList.toggle('low', left < 6000); if (left < beep * 1000 && beep > 0) { beep--; if (left < 5500) SND.tick(); } if (left <= 0) return late(); ticking = requestAnimationFrame(f); })(); }
function stopClock() { cancelAnimationFrame(ticking); ticking = 0; $('#timer').className = 'none'; }
async function late() { stopClock(); const me = G; SND.late(); G.busy = true; G.turns--; G.log.push({ late: true }); typed = ''; paint(); hints([], 'Out of time on that one.'); usher('no', 'Too slow!', 1500); await wait(1300); if (G === me) next(); }

/* ---------- endings ---------- */
function disarm() { const s = $('#stop'); s.classList.remove('sure'); s.textContent = 'Stop here'; }
function stop() { if (!G || G.busy) return; const s = $('#stop'); if (!s.classList.contains('sure')) { s.classList.add('sure'); s.textContent = 'Sure? Stop'; return; } finish(); }
async function spill() {
  stopClock(); G.over = true; G.busy = true; paint(); $('#room').textContent = money(G.total - G.limit); $('#room').previousElementSibling.textContent = 'Over by';
  SND.boom(); POP.burst(); usher('shock', 'Oh no.', 0);
  if (!calm) app.animate([0, 9, -8, 6, -4, 2, 0].map(x => ({ transform: `translate(${x}px,${-x / 2}px)` })), { duration: 480 });
  const me = G; await wait(2700); if (G === me) results({ short: null, over: G.total - G.limit });
}
async function finish() {
  stopClock(); disarm(); G.over = true; G.busy = true; paint(); const short = G.limit - G.total, me = G, good = short / G.limit <= .15;
  POP.jump(); SND.win(!short || short / G.limit <= .01); usher('yes', short / G.limit <= .01 ? 'Magnificent.' : good ? 'That’s a good bucket.' : 'Is that all?', 0);
  await wait(1300); if (G === me) results({ short });
}
function rank(r, limit) { if (r.short === null) return 'Somebody get a broom'; const x = r.short / limit; return !x ? 'Filled to the last kernel' : x <= .01 ? 'Practically perfect' : x <= .05 ? 'Extra buttery' : x <= .15 ? 'Nicely popped' : x <= .4 ? 'Lukewarm' : 'Mostly air'; }
// A bucket of well-known movies that would have hit the limit.
function ideal() {
  const fits = MOVIES.filter(m => m.gross >= 20 && (G.mode === 'f' || G.p.test(m) && !(G.p.maybe && G.p.maybe(m)) && m !== byTitle(G.p.inn))), known = fits.filter(m => m.rank < 700), pool = (known.length < 25 ? fits : known).slice(0, 160), room = G.limit - (G.mode === 's' ? byTitle(G.p.inn).gross : 0);
  let best = null, gap = 1e9;
  for (let t = 0; t < 30000 && gap > 0; t++) { const n = 1 + (Math.random() * 4 | 0), set = new Set(); while (set.size < Math.min(n, pool.length - 1)) set.add(pick(pool)); let sum = 0; for (const m of set) sum += m.gross; if (sum >= room) continue; for (const m of pool) { const g = room - sum - m.gross; if (g >= 0 && g < gap && !set.has(m)) { gap = g; best = [...set, m]; } } }
  return best && { best, gap };
}
function shareText(r, me) {
  const row = me.log.filter(l => !l.seed).map(l => l.late ? '⏰' : l.ok ? '🍿' : '🚫'); if (r.short === null) row[row.length - 1] = '💥';
  const id = me.id < 0 ? 'practice' : '#' + me.id;
  const url = location.href.split('#')[0] + '#' + (me.id < 0 ? 'p' + -me.id : me.id) + me.mode + (r.short === null ? 'x' : '-' + r.short);
  return `Overpopped ${id}, ${MODE[me.mode].toLowerCase()}\n${row.join('')}\n${outcome(r)}${me.clock ? '' : ' (no clock)'}\n${url}`;
}
function results(r) {
  const me = G, k = me.id + me.mode, first = !save.done[k]; if (first) { save.done[k] = r; keep(); }
  const other = me.mode === 'f' ? 's' : 'f', i = ideal(), c = $('#result .card');
  const vs = dare && dare.id === me.id && dare.mode === me.mode ? (() => { const a = r.short === null ? 1e9 : r.short, b = dare.short === null ? 1e9 : dare.short; return a < b ? 'You beat your friend.' : a > b ? 'Your friend wins this one.' : 'Dead heat with your friend.'; })() : '';
  c.innerHTML = `<h2 id="score" class="${r.short !== null && r.short / me.limit <= .15 ? 'good' : ''}" tabindex="-1">${r.short === null ? `Spilled by ${money(r.over)}` : r.short ? `${money(r.short)} short` : 'Perfect bucket!'}</h2>
  <p class="rank">${rank(r, me.limit)}. ${vs}</p>${first ? '' : `<p>Your first try still counts: ${outcome(save.done[k])}.</p>`}
  ${me.mode === 's' ? `<p class="rule">The rule: ${esc(me.p.say)}.</p>` : ''}
  <ol>${me.log.filter(l => !l.late).map(l => `<li class="${l.ok ? '' : 'no'}"><b>${esc(l.m.title)}</b><span>${money(l.m.gross)}</span></li>`).join('')}</ol>
  ${i ? `<p class="eg"><b>${i.gap ? `This would have come within ${money(i.gap)}` : 'This would have hit it exactly'}:</b> ${i.best.map(m => `${esc(m.title)} (${money(m.gross)})`).join(', ')}.</p>` : ''}
  <div class="acts"><button type="button" class="main" data-do="share">Share result</button><button type="button" data-do="other">${save.done[me.id + other] ? `Replay ${MODE[other].toLowerCase()}` : `Now try ${MODE[other].toLowerCase()}`}</button><div class="two"><button type="button" data-do="again">Play again</button><button type="button" data-do="home">Done</button></div></div>`;
  $('#result').hidden = false; c.scrollTop = 0; $('#score').focus({ preventScroll: true });
  c.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.do === 'other') start(me.id, other); else if (b.dataset.do === 'again') start(me.id, me.mode); else if (b.dataset.do === 'home') home();
    else { const text = shareText(r, me); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); b.textContent = 'Copied. Go paste it.'; } } catch (x) { if (x.name !== 'AbortError') b.textContent = 'Couldn’t copy on this browser'; } }
  };
}
function more() {
  const ids = []; for (let i = today(); i > Math.max(0, today() - 14); i--) ids.push(i); ids.push(...PRACTICE.map((_, i) => -i - 1));
  const btn = (id, m) => { const r = save.done[id + m]; return `<button type="button" data-id="${id}" data-mode="${m}" class="${r ? 'did' : ''}">${MODE[m]}</button>`; };
  const c = $('#list .card'); c.innerHTML = `<h2 id="listh" tabindex="-1" style="color:#c41f34">More puzzles</h2>${ids.map(id => `<div class="p"><span>${label(id)}</span>${btn(id, 'f')}${btn(id, 's')}</div>`).join('')}<p class="eg">Box office is worldwide, from Wikipedia and Wikidata, not adjusted for inflation.</p><div class="acts"><button type="button" data-close>Close</button></div>`;
  $('#list').hidden = false; $('#listh').focus({ preventScroll: true });
  c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id) start(+b.dataset.id, b.dataset.mode); else $('#list').hidden = true; };
}

/* ---------- controls ---------- */
$('#keys').innerHTML = [['n', '1234567890'], ['', 'qwertyuiop'], ['', 'asdfghjkl']].map(([c, r]) => `<div class="${c}">${[...r].map(k => `<button type="button" data-k="${k}">${c ? k : k.toUpperCase()}</button>`).join('')}</div>`).join('')
  + `<div>${[...'zxcvbnm'].map(k => `<button type="button" data-k="${k}">${k.toUpperCase()}</button>`).join('')}<button type="button" class="w" data-k="back" aria-label="Delete a letter">Delete</button></div><div><button type="button" class="w" data-k="clear">Clear</button><button type="button" class="sp" data-k=" ">space</button><button type="button" class="go" data-k="enter">Enter</button></div>`;
function press(k) { if (!G || G.over) return; SND.key(); if (k === 'enter') enter(); else if (k === 'back') edit(typed.slice(0, -1)); else if (k === 'clear') edit(''); else edit(typed + k); }
$('#keys').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); SND.wake(); press(b.dataset.k); } });
$('#keys').addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) press(b.dataset.k); }); // keyboard and switch users
addEventListener('keydown', e => {
  if (app.dataset.screen !== 'play' || !$('#result').hidden || !$('#list').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  const on = document.activeElement, button = on && on.matches('button,a') && on !== document.body;
  if (e.key === 'Enter' && !button) { e.preventDefault(); press('enter'); } else if (e.key === 'Backspace') { e.preventDefault(); press('back'); } else if (e.key === ' ' && !button) { e.preventDefault(); press(' '); }
  else if (/^[a-z0-9]$/i.test(e.key)) { if (button) on.blur(); press(e.key.toLowerCase()); }
});
$('#hints').onclick = e => { const b = e.target.closest('button'); if (b) { name(MOVIES[+b.dataset.id]); b.blur(); } };
$('#stop').onclick = stop;
document.querySelector('.modes').onclick = e => { const b = e.target.closest('button'); if (b) { b.blur(); start(day, b.dataset.mode); } };
$('#clock').onclick = () => { save.clock = !save.clock; keep(); clockLabel(); };
$('#more').onclick = more;
function soundLabel() { const b = $('#sound'); b.textContent = save.sound ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', save.sound); SND.on = save.sound; }
$('#sound').onclick = () => { save.sound = !save.sound; keep(); SND.wake(); soundLabel(); };
POP.init($('#corn')); POP.onPop = () => { if (app.dataset.screen === 'play') SND.pop(); };
soundLabel(); home(); document.fonts && document.fonts.ready.then(layout);
