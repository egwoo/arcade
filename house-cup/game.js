{
const Q = QUESTIONS, A = ART, R = RULES, H = A.HOUSES, rnd = Math.random;
const $ = (s, el = document) => el.querySelector(s), app = $('#app'), over = $('#over'), dlg = $('#dlg');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* The 3D world is an extra. When a browser can't draw it, every call here does nothing and the drawn scenes stay. */
const w3 = (f, ...a) => window.WORLD && WORLD[f] ? WORLD[f](...a) : undefined, in3d = () => !!window.WORLD;
/* Clear the page for a moment so everyone watches the Hall. Tap to skip. */
async function showtime(f, ...a) { if (!in3d()) return; document.body.classList.add('showtime'); over.innerHTML = ''; await Promise.race([(async () => w3(f, ...a))().catch(e => console.error(e)), wait(12000), new Promise(r => showtime.stop = r)]); showtime.stop = null; document.body.classList.remove('showtime'); }
const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const KEY = 'house-cup-1';
const base = () => ({ screen: 'gate', setup: { players: [], deck: 'one', level: 'fifth', rooms: 6, secs: 60, want: 2 }, game: null, used: [], sound: true, music: true, song: '', back: [] });
let S = base();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); S.setup = Object.assign(base().setup, S.setup); S.setup.players.forEach(p => p.y = p.y || S.setup.level); } catch (e) {}
const count = d => Q[d].rooms.reduce((n, r) => n + r.q.length, Q[d].finals.length);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
SFX.set(S.sound); SFX.setMusic(S.music);
/* A family's own recording stays on their device, in this browser. It is never uploaded. */
const shelf = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open('house-cup', 1); o.onupgradeneeded = () => o.result.createObjectStore('music'); o.onerror = () => no(o.error); o.onsuccess = () => { const q = f(o.result.transaction('music', mode).objectStore('music')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }; });
if (S.song) shelf('readonly', s => s.get('song')).then(b => b ? SFX.own(b) : (S.song = '')).catch(() => { S.song = ''; });

/* Landscape is the TV layout: one fixed stage, 620 units tall, scaled to fill any screen without scrolling. */
let W = 1100, HT = 620, tv = false, lastW = 0;
function layout() {
  const w = innerWidth, h = innerHeight, typing = document.activeElement && document.activeElement.id === 'nm';
  if (typing && w === lastW) return; // the phone keyboard is open
  lastW = w; tv = w > h; const root = document.documentElement;
  HT = tv ? Math.max(620, 980 * h / w) : h; W = tv ? HT * w / h : w;
  root.classList.toggle('tv', tv); root.classList.toggle('wide', w / h > 1.95); root.style.setProperty('--W', W + 'px'); root.style.setProperty('--H', HT + 'px'); root.style.setProperty('--s', tv ? h / HT : 1); fit();
}
/* Long questions shrink a little so the whole letter always shows. */
function fit() {
  const l = $('.letter'); if (!l) return; l.style.zoom = ''; if (!tv) return;
  const nav = $('.tools'), room = HT - 24 - (nav ? nav.offsetHeight + 10 : 0), h = l.offsetHeight; if (h > room) l.style.zoom = Math.max(.6, room / h).toFixed(3);
}
const full = () => document.fullscreenEnabled || document.webkitFullscreenEnabled;

const btn = (act, label, cls = '', more = '') => `<button type="button" class="${cls}" data-act="${act}" ${more}>${label}</button>`;
const names = h => S.setup.players.filter(p => p.h === h).map(p => p.n);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const answerer = h => { const n = names(h); return n.length ? n[S.game.asked[h] % n.length] : H[h].name; };
const YEAR = { first: 'First year', fifth: 'Fifth year', seventh: 'Seventh year', prof: 'Professor' };
const kind = y => (YEAR[y] || '').replace(' ', '-');
const yearPick = i => { const p = S.setup.players[i], y = p.y; return `<select class="yr" data-y="${i}" aria-label="${esc(p.n)}’s year">${R.YEARS.map(k => `<option value="${k}" ${k === y ? 'selected' : ''}>${YEAR[k]}</option>`).join('')}</select>`; };
const tools = extra => `<nav class="tools">${extra || ''}${full() ? btn('full', document.fullscreenElement ? 'Exit full screen' : 'Full screen') : ''}${btn('rules', 'Rules')}${btn('sound', 'Sound')}</nav>`;
const words = t => t.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(' ');
const sparks = n => `<span class="sparks" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--a:${(360 / n * i + rnd() * 14).toFixed(0)}deg;--r:${(60 + rnd() * 90).toFixed(0)}px;--t:${(rnd() * .15).toFixed(2)}s"></i>`).join('')}</span>`;
const reveal = html => `<p class="a"><span class="txt">${html}</span><i class="wand" aria-hidden="true">${A.wand}<u></u></i><em class="spell" aria-hidden="true">Revelio!</em>${sparks(18)}</p>`;
const glasses = (from) => { const g = S.game, m = Math.max(120, ...g.houses.map(h => g.scores[h])); return `<div class="glasses">${g.houses.map(h => `<div class="gl" data-h="${h}">${A.hourglass(h, from[h] / m)}<b>${from[h]}</b><span>${H[h].name}</span></div>`).join('')}</div>`; };
/* Pour the gems: every glass runs from its old score to its new one. */
function pour(el, from, to, ms, lag) {
  const m0 = Math.max(120, ...Object.values(from)), m1 = Math.max(120, ...Object.values(to)), t0 = performance.now() + lag;
  const step = t => {
    if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3);
    el.querySelectorAll('.gl').forEach(d => { const h = d.dataset.h, v = from[h] + (to[h] - from[h]) * e, f = Math.max(0, Math.min(1, v / (m0 + (m1 - m0) * e))), hi = 38 * (1 - f), lo = 44 * f, a = $('.gt', d), b = $('.gb', d); a.setAttribute('y', 58 - hi); a.setAttribute('height', hi); b.setAttribute('y', 106 - lo); b.setAttribute('height', lo); $('b', d).textContent = Math.round(v); });
    if (k < 1) requestAnimationFrame(step);
  }; requestAnimationFrame(step);
}
const candles = () => `${A.hall()}<div class="air" aria-hidden="true">${[[4, 9, 1], [12, 23, .7], [20, 6, .8], [29, 17, .55], [39, 5, .65], [50, 13, .5], [60, 4, .7], [69, 18, .55], [78, 7, .85], [87, 22, .7], [94, 10, 1]].map(([x, y, k], i) => `<i style="left:${x}%;top:${y}%;--k:${k};--d:${-i * .7}s"></i>`).join('')}</div>`;

/* ---------- screens ---------- */
const SCREENS = {
  gate: () => `<main class="gate">${A.scene()}<a class="arcade" href="../">‹ Arcade</a>
    <div class="title"><h1>The House Cup</h1><p>Book trivia for families who know their Flitwicks from their Flamels</p></div>
    <div class="oath">${btn('swear', 'I solemnly swear that I am up to no good', 'parch')}
    ${S.game ? btn('resume', 'Return to the game in progress', 'ghost') : ''}<p class="turnit">Casting to the TV? Turn your phone sideways.</p></div>
    <p class="fine">An unofficial game made by fans, for family use. Not connected with J.K. Rowling, HBO, or Warner Bros.</p></main>`,

  sorting: () => {
    const P = S.setup.players, st = S.setup, ready = P.length && P.every(p => p.h);
    const opt = (k, v, t, d) => `<label><input type="radio" name="${k}" value="${v}" ${String(st[k]) === String(v) ? 'checked' : ''}><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`;
    return `<main class="hall sorting mid">${candles()}${tools(btn('gate', 'Back'))}
    <header><div class="hatbox">${A.hat}</div><div><h1>The Sorting</h1><p id="verse">I’ve sat on heads of every size <br>and never lost the knack.<br>So call your names, and I’ll advise. <br>(Regrets? Then come right back.)</p></div></header>
    <section class="parch roll"><div class="who-top"><h2>Who is playing?</h2>${P.some(p => p.h) ? btn('unsort', 'Clear houses', 'plain') : ''}</div>
      <form id="add"><input id="nm" name="nm" maxlength="18" autocomplete="off" enterkeyhint="done" placeholder="A name" aria-label="Player’s name"><button class="wax">Add</button></form>
      <ul>${P.map((p, i) => `<li><span class="who"><span>${esc(p.n)}</span>${yearPick(i)}</span><span class="pick">${R.ORDER.map(h => btn('house', A.crest(h), p.h === h ? 'on' : '', `data-i="${i}" data-h="${h}" aria-label="${esc(p.n)}: ${H[h].name}${p.h === h ? ', tap to remove' : ''}" aria-pressed="${p.h === h}"`)).join('')}</span>${btn('drop', '×', 'x', `data-i="${i}" aria-label="Remove ${esc(p.n)}"`)}</li>`).join('') || '<li class="none">Add everyone at the table. Tap a crest if they already know their house, or let the Hat decide.</li>'}</ul>
      ${P.length ? `<p class="tip">${P.some(p => p.h) ? 'Tap a crest to switch houses, or tap it off to be sorted again. ' : ''}Higher years get harder questions for the same points.</p>` : ''}
      ${P.length ? `<div class="hatrow">${P.every(p => p.h) ? btn('resort', 'Sort everyone again', 'line') : btn('sort', 'Let the Hat sort ' + (P.some(p => p.h) ? 'the rest' : 'everyone'), 'wax')}<label class="want">into <select id="want">${[2, 3, 4].map(n => `<option ${st.want === n ? 'selected' : ''}>${n}</option>`).join('')}</select> houses</label></div>` : ''}</section>
    <section class="parch terms"><h2>What shall we study?</h2>
      <fieldset><legend>Books</legend>${opt('deck', 'one', 'Book one only', `The new series · ${count('one')} questions`)}${opt('deck', 'all', 'All seven books', `The whole story · ${count('all')} questions`)}</fieldset>
      <fieldset class="len"><legend>Length</legend>${opt('rooms', 3, 'Three rooms', '15 questions')}${opt('rooms', 6, 'Six rooms', '30 questions')}</fieldset>
      <fieldset class="three"><legend>Candle</legend>${opt('secs', 30, '30 seconds')}${opt('secs', 60, '60 seconds')}${opt('secs', 0, 'Never burns out')}</fieldset>
      ${btn('begin', 'Open the map', 'wax big', ready ? '' : 'disabled')}${ready ? '' : `<p class="hint">${P.length ? 'Everyone needs a house first.' : 'Add at least one player first.'}</p>`}</section></main>`;
  },

  map: () => {
    const g = S.game, h = R.up(g), done = R.finished(g);
    return `<main class="map">${tools((S.back.length ? btn('undo', 'Turn back time') : '') + btn('gate', 'Leave'))}
    <header><h1>The House Cup Map</h1>
    ${done ? `<p class="turn">Every room is explored. The Goblet of Fire is waiting.</p>` : `<p class="turn">${A.crest(h)}<span><b>${esc(answerer(h))}</b> chooses a room for ${H[h].name}${R.mixed(g) ? `<small>${kind(R.yearUp(g, h))} questions</small>` : ''}</span></p>`}</header>
    <div class="walk" aria-hidden="true" style="--ink:${h === 'h' ? '#7a5200' : H[h].a}">${Array.from({ length: 16 }, (_, i) => `<i style="--i:${i}">${A.feet}</i>`).join('')}<b>${done ? 'Peeves' : esc(answerer(h))}</b></div>
    <div class="rooms n${g.board.length}">${g.board.map((r, ri) => { const t = Q[g.deck].rooms.find(x => x.id === r.id); return `<section class="room"><h2>${t.name}</h2><p>${t.sub}</p><div class="seals">${r.cells.map((c, ci) => c.by ? `<span class="seal spent" title="${c.by === 'x' ? 'Nobody' : H[c.by].name}">${c.by === 'x' ? '<em>lost</em>' : A.crest(c.by, true)}</span>` : btn('open', c.v, 'seal', `data-r="${ri}" data-c="${ci}" aria-label="${t.name}, ${c.v} points"`)).join('')}</div></section>`; }).join('')}</div>
    <div class="last">${btn('goblet', done ? 'Approach the Goblet' : 'Skip to the Goblet of Fire', done ? 'wax big' : 'plain')}</div></main>${bar()}`;
  },

  question: () => {
    const g = S.game, c = g.cur, q = R.question(Q, g), room = Q[g.deck].rooms.find(x => x.id === g.board[c.r].id), v = R.cell(g).v, ch = g.charms[c.house];
    if (c.phase === 'snitch') return `<main class="hall chase mid">${candles()}<div class="say"><h1>The Golden Snitch!</h1><p>It was hiding under this seal. ${esc(answerer(c.house))}, catch it before it gets away, and this question is worth double: ${R.cell(g).v * 2} points.</p></div><button type="button" id="snitch" data-act="catch" aria-label="Catch the Snitch">${A.snitch}</button></main>${bar()}`;
    const live = c.phase === 'read' || c.phase === 'choices', others = g.houses.filter(h => h !== c.house);
    let body = '';
    if (c.phase === 'read') body = `<p class="how">${esc(answerer(c.house))} answers aloud for ${H[c.house].name}.${others.length ? ' Everyone else writes down a guess, in case there are points to steal.' : ''}</p>
      <div class="acts">${btn('answer', 'Reveal the answer', 'wax big')}${btn('choices', `Ask for four choices<small>for half the points</small>`, 'line')}</div>
      <div class="charms"><h3>${H[c.house].name}’s magic, once each</h3>${[['felix', 'Felix Felicis', 'Doubles your points here', c.felix], ['owl', 'Owl Post', 'Sends for a different question'], ['evan', 'Evanesco', 'Four choices, two vanished']].map(([k, n, d, active]) => btn('charm', `<b>${n}</b><small>${active ? 'You feel lucky' : !ch[k] ? 'Used' : k === 'felix' && c.caught ? 'Already doubled' : d}</small>`, 'charm ' + k + (active ? ' lit' : ''), `data-k="${k}" ${ch[k] && !(k === 'felix' && c.caught) ? '' : 'disabled'}`)).join('')}</div>`;
    if (c.phase === 'choices' || (c.phase === 'done' && c.choices)) body = `${c.phase === 'choices' ? `<p class="how"><span class="tagc">${A.crest(c.asker)}</span>${H[c.asker].name} to choose, for ${R.worth(g, c.asker)} points</p>` : ''}<div class="four">${c.choices.map((t, i) => btn('guess', esc(t) + (c.phase === 'done' && t === q[2] ? sparks(16) : ''), c.gone.includes(i) ? 'gone' + (c.last === i ? ' last' : '') : c.phase === 'done' && t === q[2] ? 'yes' : '', `style="--i:${i}" data-n="${i}" ${c.gone.includes(i) || c.phase === 'done' ? 'disabled' : ''}`)).join('')}</div>`;
    const ans = `<div class="ans">${c.choices ? '' : reveal(esc(q[2]))}${q[5] ? `<p class="note">${esc(q[5])}</p>` : ''}<p class="cite">${esc(q[4])}</p></div>`;
    if (c.phase === 'answer') body = `${ans}<h3 class="hadit">Who had it?</h3><div class="award">${[c.house, ...others].map(h => btn('award', `${A.crest(h)}<span>${H[h].name}${h === c.house ? '' : ' steals'}</span><b>+${R.worth(g, h)}</b>`, '', `data-h="${h}"`)).join('')}${btn('award', 'Nobody had it', 'none', 'data-h=""')}</div>`;
    if (c.phase === 'done') body += `${ans}<p class="got">${c.got.h ? `${c.got.p} points to ${H[c.got.h].name}` : 'No points this time'}</p>${btn('next', 'Back to the map', 'wax big')}`;
    return `<main class="hall ask">${candles()}${tools(c.phase === 'read' ? btn('close', 'Put it back') : '')}
      <article class="letter parch"><header><span>${A.crest(c.house)}</span><h2>${room.name}${c.level && R.mixed(g) ? `<small>${kind(c.level)} question</small>` : ''}</h2><b class="val">${v}${c.felix || c.caught ? ' ×2' : ''}</b></header>
      ${live && S.setup.secs ? `<div class="candle" role="timer" aria-label="Time left"><i><u></u></i><span id="left"></span></div>` : ''}
      <h1 class="q">${words(q[1])}</h1>${body}</article></main>${bar()}`;
  },

  goblet: () => {
    const g = S.game, f = g.final, [q, a, cite, note] = Q[g.deck].finals[f.i] || Q[g.deck].finals[0];
    let body = '';
    if (f.phase === 'stake') body = `<h1>The Goblet of Fire</h1><p>One last question, and every house answers it. Write nothing yet: first decide how many of your points to risk.</p><div class="stakes">${g.houses.map(h => `<div>${A.crest(h)}<span>${H[h].name}<small>has ${g.scores[h]}, ${R.aged(g, h) ? 'but the Age Line stops it at' : 'may risk up to'} ${R.maxStake(g, h)}</small></span><span class="step">${btn('stake', '−', '', `data-h="${h}" data-d="-10" aria-label="${H[h].name} risks less"`)}<b>${f.stake[h]}</b>${btn('stake', '+', '', `data-h="${h}" data-d="10" aria-label="${H[h].name} risks more"`)}${btn('stake', 'All', '', `data-h="${h}" data-d="all" aria-label="${H[h].name} risks everything"`)}</span></div>`).join('')}</div>${btn('drop-names', 'Drop the names in the Goblet', 'wax big')}`;
    if (f.phase === 'read') body = `<h1 class="q">${words(q)}</h1><p>It’s one short answer. Each house writes it down, then you all show at once. Spelling doesn’t count.</p>${S.setup.secs ? '<div class="candle" role="timer" aria-label="Time left"><i><u></u></i><span id="left"></span></div>' : ''}${btn('final-answer', 'Reveal the answer', 'wax big')}`;
    if (f.phase === 'mark') body = `<h1 class="q small">${esc(q)}</h1><div class="ans">${reveal(esc(a))}${note ? `<p class="note">${esc(note)}</p>` : ''}<p class="cite">${esc(cite)}</p></div><div class="stakes">${g.houses.map(h => `<div>${A.crest(h)}<span>${H[h].name}<small>risked ${f.stake[h]}</small></span><span class="step mark">${btn('mark', 'Right', f.ok[h] === true ? 'on' : '', `data-h="${h}" data-ok="1" aria-pressed="${f.ok[h] === true}"`)}${btn('mark', 'Wrong', f.ok[h] === false ? 'on' : '', `data-h="${h}" data-ok="" aria-pressed="${f.ok[h] === false}"`)}</span></div>`).join('')}</div>${btn('award-cup', 'Award the House Cup', 'wax big', g.houses.every(h => h in f.ok) ? '' : 'disabled')}`;
    return `<main class="hall fireside">${tools(f.phase === 'stake' ? btn('map', 'Back to the map') : '')}<div class="pair"><div class="gob">${A.goblet}</div><article class="parch letter">${body}</article></div></main>${bar()}`;
  },

  feast: () => {
    const g = S.game, order = g.houses.slice().sort((a, b) => g.scores[b] - g.scores[a]), top = g.scores[order[0]], win = order.filter(h => g.scores[h] === top), w = win[0];
    return `<main class="hall feast${win.length > 1 ? ' tie' : ''}" style="--a:${H[w].a};--b:${H[w].b}">${candles()}<div class="flags" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i>${A.crest(win[i % win.length])}</i>`).join('')}</div>
      <div class="glow">${A.cup}</div><h1>${win.length > 1 ? list(win.map(h => H[h].name)) + ' share the House Cup' : H[w].name + ' wins the House Cup'}</h1>
      <p class="heroes">${win.flatMap(names).length > 6 ? 'Take a bow, all of you.' : esc(list(win.flatMap(names))) + ', take a bow.'} The feast may begin.</p>
      ${glasses(g.scores)}<div class="stars" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(rnd() * 3).toFixed(2)}s;--c:${i % 3 ? H[w].gem : '#f3d27a'}"></i>`).join('')}</div>
      <div class="acts">${btn('again', 'Play another year', 'parchb')}${btn('mischief', 'Mischief managed', 'wax big')}</div></main>`;
  }
};
function bar() {
  const g = S.game, top = Math.max(120, ...g.houses.map(h => g.scores[h]));
  return `<footer class="bar" style="--n:${g.houses.length}">${g.houses.map(h => btn('adjust', `${A.hourglass(h, g.scores[h] / top)}<span>${H[h].name}<b>${g.scores[h]}</b></span>`, R.up(g) === h && S.screen !== 'goblet' ? 'up' : '', `data-h="${h}" aria-label="${H[h].name}, ${g.scores[h]} points. Correct the score."`)).join('')}</footer>`;
}

/* ---------- the candle ---------- */
let tick, end = 0, spent = 0;
function light(total, lag = 0) {
  clearInterval(tick); const el = $('.candle'); if (!el) return;
  end = Date.now() + (total + lag) * 1000; let beep = 99;
  const run = () => {
    const c = $('.candle'); if (!c) return clearInterval(tick);
    const s = Math.min(total, Math.max(0, (end - Date.now()) / 1000)), n = Math.ceil(s);
    c.style.setProperty('--f', (s / total).toFixed(3)); $('#left').textContent = n ? n + (n === 1 ? ' second' : ' seconds') : 'The candle is out. Time for an answer.';
    if (n <= 5 && n > 0 && n !== beep) { beep = n; SFX.tick(); }
    if (!n) { c.classList.add('out'); SFX.out(); clearInterval(tick); }
  };
  run(); tick = setInterval(run, 200);
}

function draw(relight, fx = '') {
  const same = S.screen === draw.last, y = same ? scrollY : 0, down = same && $('.roll ul') ? $('.roll ul').scrollTop : 0, focus = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.act;
  document.body.className = 'on-' + S.screen; if (S.game) R.years(S.game, S.setup.players); app.innerHTML = SCREENS[S.screen](); if (fx) $('main').dataset.fx = fx;
  if (y || draw.last !== S.screen) scrollTo(0, y); if (down) $('.roll ul').scrollTop = down;
  if (focus && draw.last === S.screen) { const n = $(`[data-act="${focus}"]:not(:disabled)`); if (n && focus !== 'answer') n.focus({ preventScroll: true }); }
  if (draw.last !== S.screen || fx === 'new') w3('screen', S.screen, S.screen === 'question' ? S.game.board[S.game.cur.r].id : '');
  if (S.game) w3('scores', S.game.houses, S.game.scores, Math.max(...Object.values(S.game.scores)));
  if (S.screen === 'map' && !draw.wax) { draw.wax = 1; [10, 20, 30, 40, 50].forEach((v, i) => setTimeout(() => w3('warmup', [String(v)]), 900 + i * 350)); }
  draw.last = S.screen; save(); fit();
  if (relight) light(S.screen === 'goblet' ? Math.max(90, S.setup.secs) : S.setup.secs, fx === 'new' && !calm ? 1.5 : 0); else if (!$('.candle')) clearInterval(tick);
  if (S.screen === 'question' && S.game.cur.phase === 'snitch') chase();
}
const snap = () => { S.back.push(JSON.stringify(S.game)); S.back = S.back.slice(-12); };
function shout(html, ms = 1500) { over.innerHTML = `<div class="shout">${html}</div>`; clearTimeout(shout.t); shout.t = setTimeout(() => over.innerHTML = '', ms); }
function dialog(html) { dlg.innerHTML = `<div class="parch">${html}</div>`; if (!dlg.open) dlg.showModal(); }

/* ---------- moments ---------- */
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 60) : ms));
let busy = false;
const moment = f => async b => { if (busy) return; busy = true; try { await f(b); } finally { busy = false; } };
/* Points are awarded in front of all the hourglasses. Tap to skip. */
function ceremony(h, p) {
  const g = S.game, to = { ...g.scores }, from = { ...to, [h]: to[h] - p }, best = Math.max(...Object.values(to)), lead = g.houses.filter(x => to[x] === best);
  over.innerHTML = `<div class="points" data-act="skip" style="--a:${H[h].a};--g:${H[h].gem}">${sparks(22)}<h1>${p} points to ${H[h].name}!</h1>${glasses(from)}<p>${lead.length > 1 ? list(lead.map(x => H[x].name)) + ' are level' : H[lead[0]].name + (lead[0] === h && from[h] < Math.max(...g.houses.filter(x => x !== h).map(x => from[x]), -1) ? ' takes the lead' : ' leads')}</p></div>`;
  const d = $(`.points .gl[data-h=${h}]`), n = Math.min(26, 6 + Math.round(p / 5)); d.classList.add('win');
  d.insertAdjacentHTML('beforeend', Array.from({ length: n }, (_, i) => `<i class="gem" style="--x:${(rnd() * 34 - 17).toFixed(0)}px;--d:${(.25 + i * .06).toFixed(2)}s"></i>`).join(''));
  SFX.right(); SFX.gems(n); pour(over, from, to, 1500, calm ? 0 : 650); clearTimeout(shout.t); shout.t = setTimeout(() => over.innerHTML = '', 3900);
}

/* From the question back to the map, by way of a Patronus or the dark. */
async function home() {
  const { h, p } = S.game.cur.got; R.next(S.game); save();
  if (h && in3d()) { SFX.patronus(h); await showtime('patronus', h); await tally(h, p); over.innerHTML = ''; return go('map'); }
  if (!h) { SFX.snuff(); await showtime('nobody'); }
  go('map'); if (h) ceremony(h, p); else { if (!in3d()) SFX.wrong(); shout('<b>No points this time</b>', 1300); }
}
/* In 3D the stones really pour: the numbers on the page only count what has landed. */
const labels = v => S.game.houses.map(h => `<div class="tl" data-h="${h}" style="--g:${H[h].gem}"><b>${v[h]}</b><span>${H[h].name}</span></div>`).join('');
const count1 = (h, n) => { const b = $(`.tl[data-h=${h}] b`); if (!b || b.textContent === String(n)) return; b.textContent = n; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };
async function tally(h, p) {
  const g = S.game, to = { ...g.scores }, from = { ...to, [h]: Math.max(0, to[h] - p) }, best = Math.max(...Object.values(to)), lead = g.houses.filter(x => to[x] === best), was = Math.max(...g.houses.filter(x => x !== h).map(x => from[x]), -1);
  const line = lead.length > 1 ? list(lead.map(x => H[x].name)) + ' are level' : H[lead[0]].name + (lead[0] === h && from[h] <= was ? ' takes the lead!' : ' leads');
  const show = showtime('points', h, g.houses, from, to, (k, live) => { count1(h, Math.round(from[h] + (to[h] - from[h]) * k)); if (k === 1) { const t = $('.tally'); if (t) t.classList.add('full'); } });
  over.innerHTML = `<div class="tally" style="--a:${H[h].a};--g:${H[h].gem}"><h1><b>${p}</b> points to <em>${H[h].name}!</em></h1><p>${line}</p>${labels(from)}</div>`; const l = $(`.tl[data-h=${h}]`); if (l) l.classList.add('win'); await show;
}
async function reckoning() {
  scrollTo(0, 0);
  const g = S.game, to = Object.fromEntries(g.houses.map(h => [h, Math.max(0, g.scores[h])])), win = winners(g), show = showtime('reckon', g.houses, to, (h, k, live) => { count1(h, Math.round(to[h] * k)); if (k === 1 && win.includes(h)) { const t = $('.tally'); if (t) t.classList.add('full'); } });
  over.innerHTML = `<div class="tally last" style="--g:${H[win[0]].gem}"><h1>The final count</h1><p>${win.length > 1 ? list(win.map(h => H[h].name)) + ' finish level!' : H[win[0]].name + '!'}</p>${labels(Object.fromEntries(g.houses.map(h => [h, 0])))}</div>`; await show; over.innerHTML = '';
}
const winners = g => { const top = Math.max(...g.houses.map(h => g.scores[h])); return g.houses.filter(h => g.scores[h] === top); };

/* ---------- the Snitch ---------- */
let flying;
function chase() {
  clearTimeout(flying); SFX.snitch(); const t0 = Date.now(), limit = calm ? 12000 : in3d() ? 12000 : 9000; w3('hunt', $('#snitch'));
  const hop = () => {
    const b = $('#snitch'); if (!b) return;
    if (Date.now() - t0 > limit) { S.game.cur.phase = 'read'; w3('fled'); draw(true, 'new'); shout('<b>It got away.</b><span>The usual points, then.</span>'); SFX.wrong(); return; }
    if (in3d()) { SFX.flutter(); flying = setTimeout(hop, 700); return; }
    const w = tv ? W - 150 : innerWidth, h = tv ? HT : innerHeight; b.style.transform = `translate(${20 + rnd() * (w - 150)}px,${h * .3 + rnd() * (h * .42)}px) rotate(${(rnd() * 40 - 20).toFixed(0)}deg)`;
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
    if (P[i].h) continue; const h = R.sortOne(P, i, S.setup.want, rnd); w3('hatIn');
    over.innerHTML = `<div class="hatshow"><div class="big talk">${A.hat}</div><p class="nm">${esc(P[i].n)}</p><p class="mu">${R.pick(MUSE[h], rnd)}</p></div>`; SFX.hat(); if (in3d()) { await wait(700); w3('hatTalk', 1.7); } await wait(2100);
    if (!sorting) return;
    P[i].h = h; delete P[i].was; save(); over.innerHTML = `<div class="hatshow named" style="--a:${H[h].a};--t:${h === 'h' ? '#241c17' : '#fff'}"><div class="big">${A.crest(h)}</div><p class="nm">${esc(P[i].n)}</p><p class="ho">${H[h].name}!</p></div>`; SFX.sort(); SFX.crowd(1.6); w3('house', h); await wait(in3d() ? 2100 : 1500);
  }
  over.innerHTML = ''; sorting = false; w3('hatOut'); draw();
}

/* ---------- actions ---------- */
const go = (s, relight, fx) => { S.screen = s; draw(relight, fx); };
const markUsed = () => { const g = S.game, k = R.key(g.deck, g.board[g.cur.r].id, R.cell(g).i); S.used = S.used.filter(x => x !== k).concat(k); };
const ACT = {
  swear: moment(async () => { SFX.open(); SFX.music(true); SFX.lake(false); if (in3d()) { SFX.flight(); await showtime('fly'); } go('sorting', false, 'arrive'); }),
  resume: moment(async () => { SFX.music(true); SFX.lake(false); if (in3d()) { SFX.flight(); await showtime('fly'); } const g = S.game; go(g.cur ? 'question' : g.final ? (g.final.phase === 'over' ? 'feast' : 'goblet') : 'map', true); if (g.final && g.final.phase === 'over') w3('feast', winners(g)); }),
  gate() { SFX.music(false); SFX.lake(true); go('gate'); },
  map() { S.game.final = null; go('map'); },
  sound() {
    const row = (k, t) => btn('toggle', `${t}: ${S[k] ? 'on' : 'off'}`, 'line', `data-k="${k}" aria-pressed="${S[k]}"`);
    dialog(`<h2>Sound</h2><div class="acts">${row('sound', 'All sound')}${row('music', 'Music')}</div><h2 class="gap">Music</h2><p>${S.song ? `Playing your file, ${esc(S.song)}.` : 'Playing the game’s own waltz, “The Moving Staircase”.'} Have the film soundtrack as an audio file? Choose it here and it will loop during the game. It stays on this device.</p><div class="acts"><label class="line file">Choose an audio file<input type="file" id="song" accept="audio/*,.mp3,.m4a,.wav,.ogg"></label>${S.song ? btn('waltz', 'Go back to the waltz', 'line') : ''}</div><p id="oops" role="status"></p>${btn('shut', 'Done', 'wax')}`);
  },
  toggle(b) { const k = b.dataset.k; S[k] = !S[k]; if (k === 'sound') SFX.set(S.sound); else SFX.setMusic(S.music); save(); ACT.sound(); $(`[data-act=toggle][data-k=${k}]`, dlg).focus(); },
  waltz() { S.song = ''; SFX.own(null); shelf('readwrite', s => s.delete('song')).catch(() => {}); save(); ACT.sound(); },
  house(b) { // a tap on their own crest takes it off, and the Hat will then look for somewhere new
    const p = S.setup.players[b.dataset.i], h = b.dataset.h; if (p.h === h) { p.h = null; p.was = h; } else { p.h = h; delete p.was; }
    SFX.tap(); draw(); $(`[data-act=house][data-i="${b.dataset.i}"][data-h=${h}]`).focus({ preventScroll: true });
  },
  unsort() { S.setup.players.forEach(p => { p.h = null; delete p.was; }); SFX.tap(); draw(); },
  resort() { ACT.unsort(); return hatSort(); },
  drop(b) { S.setup.players.splice(b.dataset.i, 1); draw(); },
  sort: hatSort,
  begin() { S.setup.level = R.common(S.setup.players); S.game = R.newGame(Q, S.setup, S.used, rnd); S.back = []; SFX.fan(); go('map', false, 'unfold'); shout(`<b>${H[R.up(S.game)].name} goes first</b><span>Break any seal on the map.</span>`, 2000); },
  open: moment(async b => {
    clearTimeout(shout.t); snap(); const v = b.textContent; R.open(S.game, +b.dataset.r, +b.dataset.c, Q, S.used, rnd);
    if (in3d()) { // the map melts away from the tapped seal, and the seal itself comes up to meet you
      const r = b.getBoundingClientRect(), m = $('main'), o = m.getBoundingClientRect(), f = tv ? HT / innerHeight : 1, n = $('.bar').getBoundingClientRect(), cx = tv ? n.left / 2 : innerWidth / 2, cy = tv ? innerHeight * .48 : n.top * .46, x = (r.left + r.width / 2 - o.left) * f, y = (r.top + r.height / 2 - o.top) * f;
      over.innerHTML = `<i class="melt" style="--x:${(r.left + r.width / 2) * f}px;--y:${(r.top + r.height / 2) * f}px"></i>`; m.style.setProperty('--x', x + 'px'); m.style.setProperty('--y', y + 'px'); document.body.classList.add('dissolve');
      await Promise.race([(async () => w3('seal', r, v, cx, cy))().catch(e => console.error(e)), wait(5000)]); go('question', true, 'new'); $('main').dataset.fx = 'new open'; over.innerHTML = ''; return;
    }
    over.innerHTML = `<div class="crack"><b class="seal">${v}</b><b class="seal l">${v}</b><b class="seal r">${v}</b>${sparks(20)}</div>`; SFX.tap();
    await wait(560); SFX.crack(); await wait(170); go('question', true, 'new'); $('.crack').classList.add('off'); await wait(420); over.innerHTML = '';
  }),
  skip() { clearTimeout(shout.t); over.innerHTML = ''; },
  close() { const { r, c } = S.game.cur, x = R.cell(S.game); S.game = JSON.parse(S.back.pop()); Object.assign(S.game.board[r].cells[c], { i: x.i, at: x.at }); go('map'); },
  catch() { clearTimeout(flying); const c = S.game.cur; c.caught = true; c.phase = 'read'; SFX.fan(); w3('caught'); draw(true, 'new'); shout('<b>Caught it!</b><span>Double points for this question.</span>'); },
  answer() { S.game.cur.phase = 'answer'; markUsed(); SFX.reveal(); draw(false, 'answer'); w3('revelio', $('.letter')); },
  choices() { R.choices(Q, S.game, rnd); markUsed(); SFX.deal(); draw(true, 'deal'); },
  charm(b) {
    const g = S.game, c = g.cur, k = b.dataset.k, cl = R.cell(g); g.charms[c.house][k] = 0; SFX.snitch();
    if (k === 'felix') { c.felix = true; w3('felix'); const left = end - Date.now(); draw(false, 'felix'); if (S.setup.secs) { light(S.setup.secs); end = Date.now() + Math.max(0, left); } return; }
    if (k === 'owl') { markUsed(); const y = c.level || g.level; cl.i = R.draw(Q, g.deck, g.board[c.r].id, R.tier(y, cl.v), S.used, rnd, R.inRoom(g.board[c.r], cl)); if (cl.at) cl.at[y] = cl.i; return ACT.owl(); }
    R.choices(Q, g, rnd); markUsed(); const right = c.choices.indexOf(R.question(Q, g)[2]); c.gone = R.shuffle([0, 1, 2, 3].filter(i => i !== right), rnd).slice(0, 2); SFX.deal(); w3('vanish'); draw(true, 'deal vanish');
  },
  owl: moment(async () => { SFX.owl(); if (in3d()) { SFX.whoosh(1.6); document.body.classList.add('showtime'); w3('owl'); await wait(700); } else over.innerHTML = `<div class="post">${A.owl}</div>`; await wait(850); document.body.classList.remove('showtime'); draw(true, 'new'); await wait(850); over.innerHTML = ''; }),
  guess(b) { const n = +b.dataset.n, ok = R.guess(Q, S.game, n); S.game.cur.last = n; if (ok) SFX.right(); else SFX.wrong(); draw(S.game.cur.phase === 'choices', ok ? 'right' : 'wrong'); if (ok) w3('right', ...mid($('.four .yes') || b)); else w3('miss'); },
  award: moment(async b => { R.award(S.game, b.dataset.h || null); await home(); }),
  next: moment(async () => home()),
  undo() { S.game = JSON.parse(S.back.pop()); SFX.snitch(); draw(); shout('<b>Time turned back</b><span>The last question never happened.</span>'); },
  goblet() { const g = S.game, n = Q[g.deck].finals.length, seen = S.used.filter(k => k.startsWith('last:' + g.deck)).map(k => +k.split(':')[2]), left = [...Array(n).keys()].filter(i => !seen.includes(i)); if (!left.length) S.used = S.used.filter(k => !k.startsWith('last:' + g.deck)); g.final = { i: R.pick(left.length ? left : [...Array(n).keys()], rnd), phase: 'stake', stake: Object.fromEntries(g.houses.map(h => [h, 0])), ok: {} }; SFX.out(); go('goblet'); },
  stake(b) { const g = S.game, h = b.dataset.h, m = R.maxStake(g, h), d = b.dataset.d; g.final.stake[h] = d === 'all' ? m : Math.max(0, Math.min(m, g.final.stake[h] + +d)); SFX.tap(); draw(); $(`[data-act=stake][data-h=${h}][data-d="${d}"]`).focus({ preventScroll: true }); },
  'drop-names': moment(async () => {
    scrollTo(0, 0); $('.gob').insertAdjacentHTML('beforeend', S.game.houses.map((h, i) => `<i class="slip" style="--i:${i};--c:${H[h].a}"></i>`).join('')); $('.fireside').classList.add('flare'); SFX.fire(); w3('names', S.game.houses.map(h => H[h].a)); await wait(in3d() ? 3300 : 1900);
    S.game.final.phase = 'read'; S.used.push(`last:${S.game.deck}:${S.game.final.i}`); SFX.fan(); draw(true, 'new');
  }),
  'final-answer'() { S.game.final.phase = 'mark'; SFX.reveal(); draw(false, 'answer'); w3('revelio', $('.letter')); },
  mark(b) { const f = S.game.final, h = b.dataset.h; f.ok[h] = !!b.dataset.ok; SFX.tap(); draw(); $(`[data-act=mark][data-h=${h}][data-ok="${b.dataset.ok}"]`).focus({ preventScroll: true }); },
  'award-cup': moment(async () => { const g = S.game; g.houses.forEach(h => g.scores[h] += g.final.ok[h] ? g.final.stake[h] : -g.final.stake[h]); g.final.phase = 'over'; save(); if (in3d()) await reckoning(); go('feast', false, 'feast'); w3('feast', winners(g)); SFX.whoosh(1.2); if (in3d()) { SFX.fan(); return SFX.crowd(5); } const z = Object.fromEntries(g.houses.map(h => [h, 0])); SFX.gems(22); pour(app, z, g.scores, calm ? 1 : 2300, 300); setTimeout(() => { SFX.fan(); SFX.crowd(5); }, calm ? 0 : 2500); }),
  again() { S.game = null; go('sorting'); },
  mischief() { S.game = null; S.back = []; SFX.music(false); SFX.lake(true); SFX.out(); go('gate'); shout('<b>Mischief managed</b>', 1800); },
  adjust(b) { const h = b.dataset.h; const who = S.setup.players.map((p, i) => p.h === h ? `<label><span>${esc(p.n)}</span>${yearPick(i)}</label>` : '').join(''); dialog(`<h2>Correct ${H[h].name}’s score</h2><p class="num">${S.game.scores[h]}</p><div class="step">${[-10, -5, 5, 10].map(d => btn('nudge', (d > 0 ? '+' : '−') + Math.abs(d), '', `data-h="${h}" data-d="${d}"`)).join('')}</div>${who ? `<h2 class="gap">Too easy? Too hard?</h2><p>Change a player’s year from the next question on.</p><div class="years">${who}</div>` : ''}${btn('shut', 'Done', 'wax')}`); },
  nudge(b) { const h = b.dataset.h; S.game.scores[h] += +b.dataset.d; $('.num', dlg).textContent = S.game.scores[h]; SFX.tap(); save(); },
  shut() { dlg.close(); },
  full() {
    const d = document, e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    const p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
  },
  rules() { dialog(`<h2>How to play</h2><a class="arcade" href="../">‹ Arcade</a><ol><li>Houses take turns. Break a seal on the map to get a question. Bigger numbers are harder, and so are higher years.</li><li>Answer aloud from memory for full points, or ask for four choices and play for half.</li><li>If a house misses, the others can steal for half. Write your guesses down before the answer is revealed.</li><li>With four choices, a wrong pick passes the question to the next house.</li><li>Each house has three pieces of magic: Felix Felicis, Owl Post, and Evanesco. Each works once.</li><li>The Golden Snitch hides under one seal. Catch it and that question is worth double.</li><li>The Goblet of Fire asks the last question. Risk as many points as you dare.</li><li>Players can have different years. Older years get harder questions for the same points, earn only 5 for stealing from a younger player, and can risk only half their points at the Goblet if they’re ahead.</li></ol><p>Every answer comes from the books, and says which chapter. If the films disagree, the books win. Tap an hourglass to correct a score or change a player’s year.</p>${btn('shut', 'Close', 'wax')}`); }
};
document.addEventListener('click', e => { if (document.body.classList.contains('showtime')) { w3('skip'); if (showtime.stop) showtime.stop(); return; } if (document.body.classList.contains('dissolve')) return void w3('skip'); const b = e.target.closest('[data-act]'); if (b && !b.disabled && ACT[b.dataset.act]) ACT[b.dataset.act](b); else if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { if (S.game && S.screen !== 'gate') { const el = $('.bar'); if (el) el.outerHTML = bar(); save(); } });
document.addEventListener('submit', e => { if (e.target.id !== 'add') return; e.preventDefault(); const v = $('#nm').value.split(/[,\n]/).map(s => s.trim()).filter(Boolean); v.forEach(n => S.setup.players.length < 16 && S.setup.players.push({ n: n.slice(0, 18), h: null, y: 'fifth' })); SFX.tap(); draw(); $('#nm').focus(); });
document.addEventListener('change', async e => {
  if (e.target.id !== 'song' || !e.target.files[0]) return; const file = e.target.files[0], test = new Audio(URL.createObjectURL(file));
  const ok = await new Promise(r => { test.oncanplay = () => r(true); test.onerror = () => r(false); setTimeout(() => r(false), 6000); });
  if (!ok) { $('#oops').textContent = 'This browser can’t play that file. Try an MP3.'; return; }
  S.song = file.name.replace(/\.[^.]+$/, ''); S.music = S.sound = true; SFX.set(true); SFX.setMusic(true); SFX.own(file); SFX.music(true); save();
  let kept = true; try { await shelf('readwrite', s => s.put(file, 'song')); } catch (x) { kept = false; }
  ACT.sound(); if (!kept) $('#oops').textContent = 'It will play now, but you’ll need to choose it again next time.';
});
document.addEventListener('change', e => { const t = e.target; if (t.id === 'song') return; if (t.dataset.y) { const p = S.setup.players[t.dataset.y]; p.y = t.value; SFX.tap(); if (dlg.open && S.screen === 'map') draw(); } else if (t.id === 'want') S.setup.want = +t.value; else if (t.type === 'radio') S.setup[t.name] = t.name === 'deck' ? t.value : +t.value; save(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); });
document.addEventListener('click', () => { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); }, { once: true });
addEventListener('resize', layout); document.addEventListener('focusout', () => setTimeout(layout, 300));
document.addEventListener('fullscreenchange', () => { const b = $('[data-act=full]'); if (b) b.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; layout(); });
if (document.fonts) document.fonts.ready.then(fit);
/* The 3D came or went: draw the same page again, exactly where everyone left it. */
function redress() { draw.last = ''; draw.wax = 0; if (busy || sorting) return; const y = scrollY, n = $('#nm'), v = n && n.value, on = n && document.activeElement === n, t = $('.candle') && !$('.candle').classList.contains('out') ? end : 0; draw(); if (t) { light(S.screen === 'goblet' ? Math.max(90, S.setup.secs) : S.setup.secs); end = t; } if (S.screen === 'feast') w3('feast', winners(S.game)); if (v) $('#nm').value = v; if (on) $('#nm').focus({ preventScroll: true }); scrollTo(0, y); }
addEventListener('worldoff', redress);
addEventListener('world', () => { WORLD.sfx = (n, ...a) => SFX[n] && SFX[n](...a); WORLD.boom = SFX.boom; WORLD.thunder = SFX.thunder; redress(); });
S.screen = 'gate'; layout(); draw();
}
