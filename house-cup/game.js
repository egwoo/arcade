{
const Q = QUESTIONS, A = ART, R = RULES, H = A.HOUSES, rnd = Math.random;
const $ = (s, el = document) => el.querySelector(s), app = $('#app'), over = $('#over'), dlg = $('#dlg');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'house-cup-1';
const base = () => ({ screen: 'gate', setup: { players: [], deck: 'one', rooms: 6, secs: 60, want: 2 }, game: null, used: [], sound: true, back: [] });
let S = base();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
SFX.set(S.sound);

const btn = (act, label, cls = '', more = '') => `<button type="button" class="${cls}" data-act="${act}" ${more}>${label}</button>`;
const names = h => S.setup.players.filter(p => p.h === h).map(p => p.n);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const answerer = h => { const n = names(h); return n.length ? n[S.game.asked[h] % n.length] : H[h].name; };
const tools = extra => `<nav class="tools">${extra || ''}${btn('rules', 'Rules')}${btn('sound', S.sound ? 'Sound on' : 'Sound off', '', `aria-pressed="${S.sound}"`)}</nav>`;
const candles = () => `${A.hall()}<div class="air" aria-hidden="true">${[[4, 9, 1], [12, 23, .7], [20, 6, .8], [29, 17, .55], [39, 5, .65], [50, 13, .5], [60, 4, .7], [69, 18, .55], [78, 7, .85], [87, 22, .7], [94, 10, 1]].map(([x, y, k], i) => `<i style="left:${x}%;top:${y}%;--k:${k};--d:${-i * .7}s"></i>`).join('')}</div>`;

/* ---------- screens ---------- */
const SCREENS = {
  gate: () => `<main class="gate">${A.scene()}
    <div class="title"><h1>The House Cup</h1><p>Book trivia for families who know their Flitwicks from their Flamels</p></div>
    <div class="oath">${btn('swear', 'I solemnly swear that I am up to no good', 'parch')}
    ${S.game ? btn('resume', 'Return to the game in progress', 'ghost') : ''}</div>
    <p class="fine">An unofficial game made by fans, for family use. Not connected with J.K. Rowling, HBO, or Warner Bros.</p></main>`,

  sorting: () => {
    const P = S.setup.players, st = S.setup, ready = P.length && P.every(p => p.h);
    const opt = (k, v, t, d) => `<label><input type="radio" name="${k}" value="${v}" ${String(st[k]) === String(v) ? 'checked' : ''}><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`;
    return `<main class="hall sorting mid">${candles()}${tools(btn('gate', 'Back'))}
    <header><div class="hatbox">${A.hat}</div><div><h1>The Sorting</h1><p id="verse">I’ve sat on heads of every size<br>and never lost the knack.<br>So call your names, and I’ll advise.<br>(I don’t take houses back.)</p></div></header>
    <section class="parch roll"><h2>Who is playing?</h2>
      <form id="add"><input id="nm" name="nm" maxlength="18" autocomplete="off" enterkeyhint="done" placeholder="A name" aria-label="Player’s name"><button class="wax">Add</button></form>
      <ul>${P.map((p, i) => `<li><span class="who">${esc(p.n)}</span><span class="pick">${R.ORDER.map(h => btn('house', A.crest(h), p.h === h ? 'on' : '', `data-i="${i}" data-h="${h}" aria-label="${esc(p.n)}: ${H[h].name}" aria-pressed="${p.h === h}"`)).join('')}</span>${btn('drop', '×', 'x', `data-i="${i}" aria-label="Remove ${esc(p.n)}"`)}</li>`).join('') || '<li class="none">Add everyone at the table. Tap a crest if they already know their house, or let the Hat decide.</li>'}</ul>
      ${P.some(p => !p.h) ? `<div class="hatrow">${btn('sort', 'Let the Hat sort ' + (P.some(p => p.h) ? 'the rest' : 'everyone'), 'wax')}<label class="want">into <select id="want">${[2, 3, 4].map(n => `<option ${st.want === n ? 'selected' : ''}>${n}</option>`).join('')}</select> houses</label></div>` : ''}</section>
    <section class="parch terms"><h2>What shall we study?</h2>
      <fieldset><legend>Books</legend>${opt('deck', 'one', 'Book one only', 'The year the new series covers')}${opt('deck', 'all', 'All seven books', 'For those who know Karkus from Golgomath')}</fieldset>
      <fieldset><legend>Length</legend>${opt('rooms', 3, 'Three rooms', '15 questions')}${opt('rooms', 6, 'Six rooms', '30 questions')}</fieldset>
      <fieldset><legend>Candle</legend>${opt('secs', 30, '30 seconds')}${opt('secs', 60, '60 seconds')}${opt('secs', 0, 'Never burns out')}</fieldset>
      ${btn('begin', 'Open the map', 'wax big', ready ? '' : 'disabled')}${ready ? '' : `<p class="hint">${P.length ? 'Everyone needs a house first.' : 'Add at least one player first.'}</p>`}</section></main>`;
  },

  map: () => {
    const g = S.game, h = R.up(g), done = R.finished(g);
    return `<main class="map">${tools((S.back.length ? btn('undo', 'Turn back time') : '') + btn('gate', 'Leave'))}
    <header><h1>The House Cup Map</h1>
    ${done ? `<p class="turn">Every room is explored. The Goblet of Fire is waiting.</p>` : `<p class="turn">${A.crest(h)}<span><b>${esc(answerer(h))}</b> chooses a room for ${H[h].name}</span></p>`}</header>
    <div class="walk" aria-hidden="true" style="--ink:${h === 'h' ? '#7a5200' : H[h].a}">${Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}">${A.feet}</i>`).join('')}<b>${done ? 'Peeves' : esc(answerer(h))}</b></div>
    <div class="rooms n${g.board.length}">${g.board.map((r, ri) => { const t = Q[g.deck].rooms.find(x => x.id === r.id); return `<section class="room"><h2>${t.name}</h2><p>${t.sub}</p><div class="seals">${r.cells.map((c, ci) => c.by ? `<span class="seal spent" title="${c.by === 'x' ? 'Nobody' : H[c.by].name}">${c.by === 'x' ? '<em>lost</em>' : A.crest(c.by, true)}</span>` : btn('open', c.v, 'seal', `data-r="${ri}" data-c="${ci}" aria-label="${t.name}, ${c.v} points"`)).join('')}</div></section>`; }).join('')}</div>
    <div class="last">${btn('goblet', done ? 'Approach the Goblet' : 'Skip to the Goblet of Fire', done ? 'wax big' : 'plain')}</div></main>${bar()}`;
  },

  question: () => {
    const g = S.game, c = g.cur, q = R.question(Q, g), room = Q[g.deck].rooms.find(x => x.id === g.board[c.r].id), v = R.cell(g).v, ch = g.charms[c.house];
    if (c.phase === 'snitch') return `<main class="hall chase mid">${candles()}<div class="say"><h1>The Golden Snitch!</h1><p>It was hiding under this seal. ${esc(answerer(c.house))}, catch it before it gets away, and this question is worth 150.</p></div><button type="button" id="snitch" data-act="catch" aria-label="Catch the Snitch">${A.snitch}</button></main>${bar()}`;
    const live = c.phase === 'read' || c.phase === 'choices', others = g.houses.filter(h => h !== c.house);
    let body = '';
    if (c.phase === 'read') body = `<p class="how">${esc(answerer(c.house))} answers aloud for ${H[c.house].name}.${others.length ? ' Everyone else writes down a guess, in case there are points to steal.' : ''}</p>
      <div class="acts">${btn('answer', 'Reveal the answer', 'wax big')}${btn('choices', `Ask for four choices<small>for half the points</small>`, 'line')}</div>
      <div class="charms"><h3>${H[c.house].name}’s magic, once each</h3>${[['felix', 'Felix Felicis', 'Doubles your points here', c.felix], ['owl', 'Owl Post', 'Sends for a different question'], ['evan', 'Evanesco', 'Four choices, two vanished']].map(([k, n, d, active]) => btn('charm', `<b>${n}</b><small>${active ? 'You feel lucky' : ch[k] ? d : 'Used'}</small>`, 'charm ' + k + (active ? ' lit' : ''), `data-k="${k}" ${ch[k] ? '' : 'disabled'}`)).join('')}</div>`;
    if (c.phase === 'choices' || (c.phase === 'done' && c.choices)) body = `${c.phase === 'choices' ? `<p class="how"><span class="tagc">${A.crest(c.asker)}</span>${H[c.asker].name} to choose, for ${R.worth(g, c.asker)} points</p>` : ''}<div class="four">${c.choices.map((t, i) => btn('guess', esc(t), c.gone.includes(i) ? 'gone' : c.phase === 'done' && t === q[2] ? 'yes' : '', `data-n="${i}" ${c.gone.includes(i) || c.phase === 'done' ? 'disabled' : ''}`)).join('')}</div>`;
    const ans = `<div class="ans">${c.choices ? '' : `<p class="a">${esc(q[2])}</p>`}${q[5] ? `<p class="note">${esc(q[5])}</p>` : ''}<p class="cite">${esc(q[4])}</p></div>`;
    if (c.phase === 'answer') body = `${ans}<h3 class="hadit">Who had it?</h3><div class="award">${[c.house, ...others].map(h => btn('award', `${A.crest(h)}<span>${H[h].name}${h === c.house ? '' : ' steals'}</span><b>+${R.worth(g, h)}</b>`, '', `data-h="${h}"`)).join('')}${btn('award', 'Nobody had it', 'none', 'data-h=""')}</div>`;
    if (c.phase === 'done') body += `${ans}<p class="got">${c.got.h ? `${c.got.p} points to ${H[c.got.h].name}` : 'No points this time'}</p>${btn('next', 'Back to the map', 'wax big')}`;
    return `<main class="hall ask">${candles()}${tools(c.phase === 'read' ? btn('close', 'Put it back') : '')}
      <article class="letter parch"><header><span>${A.crest(c.house)}</span><h2>${room.name}</h2><b class="val">${c.caught ? 150 : v}${c.felix ? ' ×2' : ''}</b></header>
      ${live && S.setup.secs ? `<div class="candle" role="timer" aria-label="Time left"><i><u></u></i><span id="left"></span></div>` : ''}
      <h1 class="q">${esc(q[1])}</h1>${body}</article></main>${bar()}`;
  },

  goblet: () => {
    const g = S.game, f = g.final, [q, a, cite] = Q[g.deck].finals[f.i];
    let body = '';
    if (f.phase === 'stake') body = `<h1>The Goblet of Fire</h1><p>One last question, and every house answers it. Write nothing yet: first decide how many of your points to risk.</p><div class="stakes">${g.houses.map(h => `<div>${A.crest(h)}<span>${H[h].name}<small>has ${g.scores[h]}, may risk up to ${R.maxStake(g, h)}</small></span><span class="step">${btn('stake', '−', '', `data-h="${h}" data-d="-10" aria-label="${H[h].name} risks less"`)}<b>${f.stake[h]}</b>${btn('stake', '+', '', `data-h="${h}" data-d="10" aria-label="${H[h].name} risks more"`)}${btn('stake', 'All', '', `data-h="${h}" data-d="all" aria-label="${H[h].name} risks everything"`)}</span></div>`).join('')}</div>${btn('drop-names', 'Drop the names in the Goblet', 'wax big')}`;
    if (f.phase === 'read') body = `<h1 class="q">${esc(q)}</h1><p>Each house writes its answer down. No conferring with portraits. It has to be completely right to count.</p>${S.setup.secs ? '<div class="candle" role="timer" aria-label="Time left"><i><u></u></i><span id="left"></span></div>' : ''}${btn('final-answer', 'Reveal the answer', 'wax big')}`;
    if (f.phase === 'mark') body = `<h1 class="q small">${esc(q)}</h1><div class="ans"><p class="a">${esc(a).split(' / ').join('<br>')}</p><p class="cite">${esc(cite)}</p></div><div class="stakes">${g.houses.map(h => `<div>${A.crest(h)}<span>${H[h].name}<small>risked ${f.stake[h]}</small></span><span class="step mark">${btn('mark', 'Right', f.ok[h] === true ? 'on' : '', `data-h="${h}" data-ok="1" aria-pressed="${f.ok[h] === true}"`)}${btn('mark', 'Wrong', f.ok[h] === false ? 'on' : '', `data-h="${h}" data-ok="" aria-pressed="${f.ok[h] === false}"`)}</span></div>`).join('')}</div>${btn('award-cup', 'Award the House Cup', 'wax big', g.houses.every(h => h in f.ok) ? '' : 'disabled')}`;
    return `<main class="hall fireside">${tools(f.phase === 'stake' ? btn('map', 'Back to the map') : '')}<div class="pair"><div class="gob">${A.goblet}</div><article class="parch letter">${body}</article></div></main>${bar()}`;
  },

  feast: () => {
    const g = S.game, order = g.houses.slice().sort((a, b) => g.scores[b] - g.scores[a]), top = g.scores[order[0]], win = order.filter(h => g.scores[h] === top), w = win[0];
    return `<main class="hall feast" style="--a:${H[w].a};--b:${H[w].b}">${candles()}<div class="flags" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i>${A.crest(win[i % win.length])}</i>`).join('')}</div>
      <div class="glow">${A.cup}</div><h1>${win.length > 1 ? list(win.map(h => H[h].name)) + ' share the House Cup' : H[w].name + ' wins the House Cup'}</h1>
      <p class="heroes">${esc(list(win.flatMap(names)))}${win.flatMap(names).length ? ', take a bow.' : ''} The feast may begin.</p>
      <ol>${order.map(h => `<li>${A.crest(h)}<span>${H[h].name}</span><i><u style="width:${top > 0 ? Math.max(2, 100 * g.scores[h] / top) : 2}%;background:${H[h].gem}"></u></i><b>${g.scores[h]}</b></li>`).join('')}</ol>
      <div class="acts">${btn('again', 'Play another year', 'parchb')}${btn('mischief', 'Mischief managed', 'wax big')}</div></main>`;
  }
};
function bar() {
  const g = S.game, top = Math.max(200, ...g.houses.map(h => g.scores[h]));
  return `<footer class="bar" style="--n:${g.houses.length}">${g.houses.map(h => btn('adjust', `${A.hourglass(h, g.scores[h] / top)}<span>${H[h].name}<b>${g.scores[h]}</b></span>`, R.up(g) === h && S.screen !== 'goblet' ? 'up' : '', `data-h="${h}" aria-label="${H[h].name}, ${g.scores[h]} points. Correct the score."`)).join('')}</footer>`;
}

/* ---------- the candle ---------- */
let tick, end = 0, spent = 0;
function light(total) {
  clearInterval(tick); const el = $('.candle'); if (!el) return;
  end = Date.now() + total * 1000; let beep = 99;
  const run = () => {
    const c = $('.candle'); if (!c) return clearInterval(tick);
    const s = Math.max(0, (end - Date.now()) / 1000), n = Math.ceil(s);
    c.style.setProperty('--f', (s / total).toFixed(3)); $('#left').textContent = n ? n + (n === 1 ? ' second' : ' seconds') : 'The candle is out. Time for an answer.';
    if (n <= 5 && n > 0 && n !== beep) { beep = n; SFX.tick(); }
    if (!n) { c.classList.add('out'); SFX.out(); clearInterval(tick); }
  };
  run(); tick = setInterval(run, 200);
}

function draw(relight) {
  const y = S.screen === draw.last ? scrollY : 0, focus = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.act;
  document.body.className = 'on-' + S.screen; app.innerHTML = SCREENS[S.screen]();
  if (y || draw.last !== S.screen) scrollTo(0, y);
  if (focus && draw.last === S.screen) { const n = $(`[data-act="${focus}"]:not(:disabled)`); if (n && focus !== 'answer') n.focus({ preventScroll: true }); }
  draw.last = S.screen; save();
  if (relight) light(S.screen === 'goblet' ? Math.max(90, S.setup.secs) : S.setup.secs); else if (!$('.candle')) clearInterval(tick);
  if (S.screen === 'question' && S.game.cur.phase === 'snitch') chase();
}
const snap = () => { S.back.push(JSON.stringify(S.game)); S.back = S.back.slice(-12); };
function shout(html, ms = 1500) { over.innerHTML = `<div class="shout">${html}</div>`; clearTimeout(shout.t); shout.t = setTimeout(() => over.innerHTML = '', ms); }
function dialog(html) { dlg.innerHTML = `<div class="parch">${html}</div>`; if (!dlg.open) dlg.showModal(); }

/* ---------- the Snitch ---------- */
let flying;
function chase() {
  clearTimeout(flying); SFX.snitch(); const t0 = Date.now(), limit = calm ? 12000 : 9000;
  const hop = () => {
    const b = $('#snitch'); if (!b) return;
    if (Date.now() - t0 > limit) { S.game.cur.phase = 'read'; draw(true); shout('<b>It got away.</b><span>The usual points, then.</span>'); SFX.wrong(); return; }
    const w = innerWidth, h = innerHeight; b.style.transform = `translate(${20 + rnd() * (w - 150)}px,${h * .3 + rnd() * (h * .42)}px) rotate(${(rnd() * 40 - 20).toFixed(0)}deg)`;
    flying = setTimeout(hop, calm ? 3000 : 780);
  }; hop();
}

/* ---------- the Hat ---------- */
const MUSE = {
  g: ['Plenty of nerve. A touch of recklessness, too.', 'Brave enough to answer first and think later.', 'This one would follow the spiders.'],
  h: ['Loyal, fair, and first to help clear the plates.', 'Patient. Works hard. Excellent snacks.', 'A good finder, I should think.'],
  r: ['A quick mind. Reads the footnotes, I see.', 'Clever. Corrects people under the breath.', 'Wit beyond measure, and some to spare.'],
  s: ['Ambitious. Already planning the victory speech.', 'Cunning. Has peeked at the answers, I suspect.', 'Oh, you want to win. Badly.']
};
let sorting = false;
async function hatSort() {
  if (sorting) return; sorting = true; const wait = ms => new Promise(r => setTimeout(r, ms)), P = S.setup.players;
  for (let i = 0; i < P.length; i++) {
    if (P[i].h) continue; const h = R.sortOne(P, i, S.setup.want, rnd);
    over.innerHTML = `<div class="hatshow"><div class="big talk">${A.hat}</div><p class="nm">${esc(P[i].n)}</p><p class="mu">${R.pick(MUSE[h], rnd)}</p></div>`; SFX.tap(); await wait(2100);
    if (!sorting) return;
    P[i].h = h; save(); over.innerHTML = `<div class="hatshow named" style="--a:${H[h].a};--t:${h === 'h' ? '#241c17' : '#fff'}"><div class="big">${A.crest(h)}</div><p class="nm">${esc(P[i].n)}</p><p class="ho">${H[h].name}!</p></div>`; SFX.sort(); await wait(1500);
  }
  over.innerHTML = ''; sorting = false; draw();
}

/* ---------- actions ---------- */
const go = (s, relight) => { S.screen = s; draw(relight); };
const markUsed = () => { const g = S.game, k = R.key(g.deck, g.board[g.cur.r].id, R.cell(g).i); S.used = S.used.filter(x => x !== k).concat(k); };
const ACT = {
  swear() { SFX.open(); SFX.music(true); go('sorting'); },
  resume() { SFX.music(true); const g = S.game; go(g.cur ? 'question' : g.final ? (g.final.phase === 'over' ? 'feast' : 'goblet') : 'map', true); },
  gate() { SFX.music(false); go('gate'); },
  map() { S.game.final = null; go('map'); },
  sound(b) { S.sound = !S.sound; SFX.set(S.sound); if (S.sound) SFX.music(true); b.textContent = S.sound ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', S.sound); save(); },
  house(b) { S.setup.players[b.dataset.i].h = b.dataset.h; SFX.tap(); draw(); },
  drop(b) { S.setup.players.splice(b.dataset.i, 1); draw(); },
  sort: hatSort,
  begin() { S.game = R.newGame(Q, S.setup, S.used, rnd); S.back = []; SFX.fan(); go('map'); shout(`<b>${H[R.up(S.game)].name} goes first</b><span>Break any seal on the map.</span>`, 2000); },
  open(b) { over.innerHTML = ''; snap(); R.open(S.game, +b.dataset.r, +b.dataset.c); SFX.open(); go('question', true); },
  close() { S.game = JSON.parse(S.back.pop()); go('map'); },
  catch() { clearTimeout(flying); const c = S.game.cur; c.caught = true; c.phase = 'read'; SFX.fan(); draw(true); shout('<b>Caught it!</b><span>This question is worth 150.</span>'); },
  answer() { S.game.cur.phase = 'answer'; markUsed(); SFX.open(); draw(); },
  choices() { R.choices(Q, S.game, rnd); markUsed(); SFX.open(); draw(true); },
  charm(b) {
    const g = S.game, c = g.cur, k = b.dataset.k, cl = R.cell(g); g.charms[c.house][k] = 0; SFX.snitch();
    if (k === 'felix') { c.felix = true; const left = end - Date.now(); draw(); if (S.setup.secs) { light(S.setup.secs); end = Date.now() + Math.max(0, left); } return; }
    if (k === 'owl') { markUsed(); cl.i = R.draw(Q, g.deck, g.board[c.r].id, cl.v, S.used, rnd, [cl.i]); return draw(true); }
    R.choices(Q, g, rnd); markUsed(); const right = c.choices.indexOf(R.question(Q, g)[2]); c.gone = R.shuffle([0, 1, 2, 3].filter(i => i !== right), rnd).slice(0, 2); draw(true);
  },
  guess(b) { const ok = R.guess(Q, S.game, +b.dataset.n); if (ok) SFX.right(); else SFX.wrong(); draw(S.game.cur.phase === 'choices'); },
  award(b) {
    const h = b.dataset.h || null; R.award(S.game, h); const p = S.game.cur.got.p; R.next(S.game); if (h) SFX.right(); else SFX.wrong();
    go('map'); if (h) shout(`${A.crest(h)}<b>${p} points to ${H[h].name}</b>`);
  },
  next() { R.next(S.game); go('map'); },
  undo() { S.game = JSON.parse(S.back.pop()); SFX.snitch(); draw(); shout('<b>Time turned back</b><span>The last question never happened.</span>'); },
  goblet() { const g = S.game, n = Q[g.deck].finals.length, seen = S.used.filter(k => k.startsWith('final:' + g.deck)).map(k => +k.split(':')[2]), left = [...Array(n).keys()].filter(i => !seen.includes(i)); if (!left.length) S.used = S.used.filter(k => !k.startsWith('final:' + g.deck)); g.final = { i: R.pick(left.length ? left : [...Array(n).keys()], rnd), phase: 'stake', stake: Object.fromEntries(g.houses.map(h => [h, 0])), ok: {} }; SFX.out(); go('goblet'); },
  stake(b) { const g = S.game, h = b.dataset.h, m = R.maxStake(g, h), d = b.dataset.d; g.final.stake[h] = d === 'all' ? m : Math.max(0, Math.min(m, g.final.stake[h] + +d)); SFX.tap(); draw(); $(`[data-act=stake][data-h=${h}][data-d="${d}"]`).focus({ preventScroll: true }); },
  'drop-names'() { S.game.final.phase = 'read'; S.used.push(`final:${S.game.deck}:${S.game.final.i}`); SFX.fan(); draw(true); scrollTo(0, 0); },
  'final-answer'() { S.game.final.phase = 'mark'; SFX.open(); draw(); },
  mark(b) { const f = S.game.final, h = b.dataset.h; f.ok[h] = !!b.dataset.ok; SFX.tap(); draw(); $(`[data-act=mark][data-h=${h}][data-ok="${b.dataset.ok}"]`).focus({ preventScroll: true }); },
  'award-cup'() { const g = S.game; g.houses.forEach(h => g.scores[h] += g.final.ok[h] ? g.final.stake[h] : -g.final.stake[h]); g.final.phase = 'over'; SFX.fan(); go('feast'); },
  again() { S.game = null; go('sorting'); },
  mischief() { S.game = null; S.back = []; SFX.music(false); SFX.out(); go('gate'); shout('<b>Mischief managed</b>', 1800); },
  adjust(b) { const h = b.dataset.h; dialog(`<h2>Correct ${H[h].name}’s score</h2><p class="num">${S.game.scores[h]}</p><div class="step">${[-10, -5, 5, 10].map(d => btn('nudge', (d > 0 ? '+' : '−') + Math.abs(d), '', `data-h="${h}" data-d="${d}"`)).join('')}</div>${btn('shut', 'Done', 'wax')}`); },
  nudge(b) { const h = b.dataset.h; S.game.scores[h] += +b.dataset.d; $('.num', dlg).textContent = S.game.scores[h]; SFX.tap(); save(); },
  shut() { dlg.close(); },
  rules() { dialog(`<h2>How to play</h2><ol><li>Houses take turns. Break a seal on the map to get a question. Bigger numbers are harder.</li><li>Answer aloud from memory for full points, or ask for four choices and play for half.</li><li>If a house misses, the others can steal for half. Write your guesses down before the answer is revealed.</li><li>With four choices, a wrong pick passes the question to the next house.</li><li>Each house has three pieces of magic: Felix Felicis, Owl Post, and Evanesco. Each works once.</li><li>The Golden Snitch hides under one seal. Catch it and that question is worth 150.</li><li>The Goblet of Fire asks the last question. Risk as many points as you dare.</li></ol><p>Every answer comes from the books, and says which chapter. If the films disagree, the books win. Tap an hourglass to correct a score.</p>${btn('shut', 'Close', 'wax')}`); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && ACT[b.dataset.act]) ACT[b.dataset.act](b); else if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { if (S.game && S.screen !== 'gate') { const el = $('.bar'); if (el) el.outerHTML = bar(); save(); } });
document.addEventListener('submit', e => { if (e.target.id !== 'add') return; e.preventDefault(); const v = $('#nm').value.split(/[,\n]/).map(s => s.trim()).filter(Boolean); v.forEach(n => S.setup.players.length < 16 && S.setup.players.push({ n: n.slice(0, 18), h: null })); SFX.tap(); draw(); $('#nm').focus(); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'want') S.setup.want = +t.value; else if (t.type === 'radio') S.setup[t.name] = t.name === 'deck' ? t.value : +t.value; save(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); });
document.addEventListener('click', () => { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); }, { once: true });
S.screen = 'gate'; draw();
}
