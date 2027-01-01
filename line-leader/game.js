'use strict'
const K = 'line-leader-1', $ = x => document.getElementById(x)
for (const p of PARKS) { p.topics = []; p.who = []; let t
  for (const l of p.q.trim().split('\n')) {
    if (l.startsWith('## ')) { const [, id, n] = l.match(/^## (\S+) (.+)$/); p.topics.push(t = { id: p.id + '/' + id, n, q: [] }) }
    else if (l.startsWith('? ')) { const [a, ...c] = l.slice(2).split('|'); p.who.push({ k: 'who' + p.who.length, a, c }) }
    else { const [lv, q, a, x, y, z, e] = l.split('|'); t.q.push({ k: t.id + t.q.length, lv: +lv, q, a, w: [x, y, z], e, t }) } } }
const QS = Object.fromEntries(PARKS.flatMap(p => p.topics.flatMap(t => t.q.map(q => [q.k, q])))), TP = Object.fromEntries(PARKS.flatMap(p => p.topics.map(t => [t.id, t])))
const PIN_AT = 4
const MODES = {
  fingers: { n: 'Fingers Up', pin: 1, d: 'Everyone answers at once', r: 'One person reads. When the countdown hits zero, everybody holds up 1, 2, 3 or 4 fingers. No changing after that!' },
  ticket: { n: 'Pick a Ticket', d: 'Your question, your risk', r: 'Pick a topic and how hard it is. Miss it, and somebody can steal.' },
  who: { n: 'Who Am I?', d: 'Three clues, one character', r: 'The reader holds the phone. Everyone else gets one guess per clue. Guess early for more points.' },
  sort: { n: 'Speed Sort', d: '20 seconds, two buckets', r: 'Which world does each name belong to? Tap fast. Every 3 right is a point, up to 5.' },
  act: { n: 'Act It Out', d: 'No words. No shame.', r: 'Sounds are OK, words aren’t. Whoever guesses gets a point, and so does the actor, up to 3.' },
  final: { n: 'The Big Finish', d: 'Bet it all', r: 'You see the topic. You bet up to 5 points. Right wins your bet, wrong loses it.' }
}
const LEN = { short: { n: 'Short line', m: 'About 5 min', s: ['fingers1', 'fingers1', 'who', 'act', 'fingers2', 'final'] }, mid: { n: 'Long line', m: 'About 12 min', s: ['fingers1', 'fingers2', '*ticket', 'who', 'act', '*sort', 'fingers3', 'final'] }, long: { n: 'Epic line', m: 'About 20 min', s: ['fingers1', 'fingers1', '*ticket', 'who', '*sort', 'fingers2', 'act', 'who', '*ticket', 'fingers3', 'act', 'final'] } }
let st; try { st = JSON.parse(localStorage.getItem(K)) } catch {}
if (!st || st.v !== 2) { st = { v: 2, pl: [0, 1, 2, 3, 4, 5].map(i => ({ n: i < 4 ? 'Player ' + (i + 1) : '', h: i })), g: {}, pins: {}, park: 'epcot', len: 'short', sound: true, fresh: true } }
if (st.fresh) { // Names come from the link after #, or from Spotted! on this phone. They never leave it.
  let n = []; try { n = decodeURIComponent(location.hash.slice(1)).split(',') } catch {}
  n = n.map(x => x.trim().slice(0, 12)).filter(Boolean)
  if (n.length < 2) try { n = JSON.parse(localStorage.getItem('spotted-epcot-1')).names.filter(x => x && !/^Player \d$/.test(x)) } catch {}
  if (n.length > 1 && n.length < 7) { st.pl.forEach((p, i) => p.n = n[i] || ''); st.fresh = false } }
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())
if (st.day !== today) { const p = PARKS.find(p => today.endsWith(p.date)); if (p && !(st.cur && st.show)) st.park = p.id; st.day = today }
Snd.on = st.sound
const save = () => { try { localStorage.setItem(K, JSON.stringify(st)) } catch {} }
const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const i in p) i in e && i !== 'list' ? e[i] = p[i] : e.setAttribute(i, p[i]); e.append(...k.flat(9).filter(x => x != null && x !== false)); return e }
const svg = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild }
const P = () => PARKS.find(p => p.id === st.park) || PARKS[0]
const G = (id = st.park) => st.g[id] ??= { pts: [0, 0, 0, 0, 0, 0], seen: {}, rot: {} }
const act = () => st.pl.map((p, i) => p.n ? i : -1).filter(i => i >= 0), nm = i => st.pl[i].n
const pick = a => a[Math.random() * a.length | 0], pl = (n, w = 'point') => `${n} ${w}${n === 1 ? '' : 's'}`
const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1)
const wait = ms => new Promise(r => setTimeout(r, ms))
const pinOf = (k, c) => { const s = svg(pin(k, c)); if (c !== 'off') s.style.setProperty('--en', THEME[k.split('/')[0]].sky); return s }
let timer = 0, run = null, mood = {}, plus = {}, busy = false

/* ---------- questions ---------- */
function getQ(lv, not = []) { const g = G(), all = P().topics.filter(t => !not.includes(t.id)).flatMap(t => t.q), fresh = f => all.filter(q => !g.seen[q.k] && f(q))
  let a = fresh(q => q.lv === lv); if (!a.length) a = fresh(() => true)
  if (!a.length) { all.forEach(q => delete g.seen[q.k]); a = all.filter(q => q.lv === lv) } return pick(a) }
const ask = q => ({ k: q.k, o: mix([q.a, ...q.w]) })
const turn = m => { const r = G().rot, a = act(); const n = a[((r[m] ?? pick(a.map((_, i) => i))) + 1) % a.length]; r[m] = a.indexOf(n); return n }
const cards = () => { const g = G(); g.act ??= []; if (g.act.length < 12) g.act = mix(ACT[st.park].split('|')); return g.act }
function make(s) { const t = s.t, c = { t, intro: true }
  if (t === 'fingers' || t === 'final') { Object.assign(c, ask(getQ(s.lv || pick([1, 1, 2, 2, 3])))); if (t === 'final') { c.bets = {}; act().forEach(i => c.bets[i] = 3) } }
  if (t === 'ticket') { c.p = s.p ?? turn(t); const not = []; c.tk = mix([1, 2, 3]).map(l => { const q = getQ(l, not); not.push(q.t.id); return ask(q) }) }
  if (t === 'who') { c.p = turn(t); const g = G(); let a = P().who.filter(w => !g.seen[w.k]); if (!a.length) { P().who.forEach(w => delete g.seen[w.k]); a = P().who } c.k = pick(a).k; c.n = 1 }
  if (t === 'sort') { c.p = s.p ?? turn(t); c.b = mix(P().topics).slice(0, 2).map(t => t.id) }
  if (t === 'act') c.p = turn(t)
  return c }

/* ---------- flow ---------- */
const go = still => { save(); draw(still); if (!still) scrollTo({ top: 0 }) }
function begin(t) { st.show = null; st.cur = make({ t }); Snd.title(); go() }
function startShow() { const steps = LEN[st.len].s.flatMap(s => s[0] === '*' ? mix(act()).map(p => ({ t: s.slice(1), p })) : { t: s.replace(/\d/, ''), lv: +s.slice(-1) || 0 })
  st.show = { steps, i: 0, base: [...G().pts], park: st.park }; st.cur = make(steps[0]); Snd.title(); go() }
async function next() { if (busy) return; mood = {}
  if (st.newPin) { const k = st.newPin; delete st.newPin; save(); await pinUp(k) }
  const o = st.cur
  if (!st.show) { st.cur = make({ t: o.t }); if (o.t === 'fingers') st.cur.intro = false; Snd.flip(); return go() }
  const s = st.show; s.i++
  if (s.i >= s.steps.length) { st.cur = { t: 'end' }; mood = {}; go(); celebrate(); return }
  st.cur = make(s.steps[s.i]); if (st.cur.t === o.t && o.t === 'fingers') st.cur.intro = false
  st.cur.intro ? Snd.title() : Snd.flip(); go() }
function home() { stop(); st.show = null; st.cur = null; mood = {}; go() }
function leave() { stop(); mood = {}; st.away = true; go() }
const stop = () => { clearInterval(timer); timer = 0; run = null }
function award(i, n) { const g = G(); g.pts[i] = Math.max(0, g.pts[i] + n); plus[i] = (plus[i] || 0) + n; mood[i] = n > 0 ? 'yay' : 'sad' }
function learned(q) { const k = q.t.id, n = st.pins[k] = (st.pins[k] || 0) + 1; if (n === PIN_AT) st.newPin = k }

/* ---------- stage ---------- */
let sceneId; const nodes = {}
function drawStage() { const p = P(), g = G(), t = THEME[p.id], c = playing() && st.cur, a = act(), R = document.documentElement.style
  for (const k of ['hot', 'sun', 'near', 'sky', 'b2']) R.setProperty('--' + k, t[k])
  if (sceneId !== p.id) { $('scene').innerHTML = scene(p.id); sceneId = p.id }
  document.body.className = !c ? 'home' : c.t === 'end' ? 'end' : 'play'
  const ib = (d, l, f) => el('button', { className: 'ib', ariaLabel: l, onclick: f }, svg(`<svg viewBox="0 0 24 24">${d}</svg>`))
  const spk = ib(st.sound ? '<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M20 6q4 6 0 12"/>' : '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>', st.sound ? 'Turn sound off' : 'Turn sound on', () => { st.sound = Snd.on = !st.sound; Snd.right(); save(); drawStage() })
  $('bar').replaceChildren(...(c ? [ib('<path d="M6 6l12 12M18 6L6 18"/>', 'Leave the game', c.t === 'end' ? home : leave), st.show && c.t !== 'end' ? el('div', { className: 'dots', role: 'img', ariaLabel: `Round ${st.show.i + 1} of ${st.show.steps.length}` }, st.show.steps.length > 13 ? el('b', { textContent: `${st.show.i + 1} of ${st.show.steps.length}`, style: 'color:#fff;font-size:16px;line-height:1' }) : st.show.steps.map((_, i) => el('i', { className: i < st.show.i ? 'd' : i === st.show.i ? 'n' : '' }))) : null, spk].filter(Boolean) : [el('a', {className:'ib arcade', href:'../', textContent:'‹ Arcade'}), spk]))
  const move = d => () => { const i = PARKS.indexOf(P()); st.park = PARKS[(i + d + PARKS.length) % PARKS.length].id; mood = {}; Snd.flip(); go() }
  $('title').replaceChildren(...(c ? [] : [el('h1', { textContent: p.name }), el('p', { textContent: t.tag }), Object.assign(ib('<path d="M15 5l-7 7 7 7"/>', 'Previous park', move(-1)), { className: 'ib ar l' }), Object.assign(ib('<path d="M9 5l7 7-7 7"/>', 'Next park', move(1)), { className: 'ib ar r' })]))
  // The leader stands at the front, on the right.
  const end = c && c.t === 'end', score = i => end ? g.pts[i] - st.show.base[i] : g.pts[i]
  const rank = [...a].sort((x, y) => score(y) - score(x) || x - y), top = score(rank[0]), W = $('stage').clientWidth
  $('stage').querySelectorAll('.pod').forEach(x => x.remove())
  for (const i in nodes) if (!a.includes(+i)) { nodes[i].remove(); delete nodes[i] }
  a.forEach(i => { const r = rank.indexOf(i), f = !nodes[i]; if (f) { nodes[i] = el('button', { onclick: () => { Snd.tap(); st.pl[i].h = (st.pl[i].h + 1) % HATS; save(); drawStage() } }, el('div', { className: 'bd' }), el('b'), el('span')); $('line').append(nodes[i]) }
    const e = nodes[i], m = mood[i] || 'ok', lead = score(i) === top && top > 0
    const slot = Math.min(88, (W - 24) / a.length)
    let x = W - 12 - slot / 2 - r * slot - Math.max(0, (W - 24 - slot * a.length) / 2)
    if (end) x = W / 2 + [0, -1, 1, -2, 2, -3][r] * Math.min(86, (W - 8) / a.length) + (a.length % 2 ? 0 : Math.min(86, (W - 8) / a.length) / 2)
    const walk = !f && Math.abs((parseFloat(e.style.left) || x) - x) > 4
    e.className = 'ch' + (m !== 'ok' ? ' ' + m : '') + (c && c.p === i && !end ? ' up' : '') + (walk ? ' walk' : ''); if (walk) setTimeout(() => e.classList.remove('walk'), 900)
    e.style.left = x + 'px'; e.style.zIndex = 9 - r
    const h = end ? [104, 80, 62, 50, 44, 40][r] : 0; e.style.bottom = end ? h - 34 + 'px' : ''
    if (end) { $('line').append(el('div', { className: 'pod', style: `left:${x}px;height:${h}px;animation-delay:${.15 * (a.length - r)}s`, textContent: '' })); e.style.zIndex = 20 }
    const key = [i, st.pl[i].h, m, lead].join(); if (e.dataset.k !== key) { e.dataset.k = key; e.children[0].innerHTML = chr(HUES[i], st.pl[i].h, m, lead) }
    e.children[1].textContent = score(i); e.children[2].textContent = nm(i); e.setAttribute('aria-label', `${nm(i)}, ${pl(score(i))}. Tap to change hats`)
    if (plus[i]) { const s = el('span', { className: 'plus', textContent: (plus[i] > 0 ? '+' : '') + plus[i] }); e.append(s); setTimeout(() => s.remove(), 1500) } })
  plus = {} }
addEventListener('resize', () => drawStage())

/* ---------- panels ---------- */
const playing = () => st.cur && !st.away
const cta = (t, f) => el('button', { className: 'cta', textContent: t, onclick: f }), txt = (t, f) => el('button', { className: 't', textContent: t, onclick: f })
const MI = { fingers: '<path d="M14 26V11a3.500 3.500 0 0 1 7 0v10V8a3.500 3.500 0 0 1 7 0v13-9a3.500 3.500 0 0 1 7 0v17q0 13-12 13-8 0-12-8l-4-8q2-4 7 0z"/>', ticket: '<path d="M6 14h36v7a4 4 0 0 0 0 8v7H6v-7a4 4 0 0 0 0-8z"/><path class="w" d="M30 17v16"/>', who: '<circle cx="24" cy="17" r="9"/><path d="M8 42q0-14 16-14t16 14z"/>', sort: '<path d="M27 5L10 27h11l-3 16 19-24H25z"/>', act: '<path d="M7 9q17 6 34 0v14q0 15-17 18Q7 38 7 23z"/><path class="w" d="M14 20h6M28 20h6M16 28q8 7 16 0"/>', final: '<path d="M24 5l6 12 13 2-9.500 9 2 13L24 35l-11.500 6 2-13L5 19l13-2z"/>' }
const mi = t => svg(`<svg viewBox="0 0 48 48" aria-hidden="true" fill="var(--hot)">${MI[t].replace('class="w"', 'fill="none" stroke="var(--card)" stroke-width="3.500" stroke-linecap="round"')}</svg>`)
function draw(still) { stop(); drawStage(); const c = st.cur; $('m').className = still ? 'still' : ''
  const v = !playing() ? homeV() : c.t === 'end' ? endV() : c.intro ? introV(c) : ({ fingers: fingersV, final: fingersV, ticket: ticketV, who: whoV, sort: sortV, act: actV })[c.t](c)
  $('m').replaceChildren(...v.filter(Boolean)) }
function homeV() { const got = P().topics.filter(t => (st.pins[t.id] || 0) >= PIN_AT).length
  const seg = el('div', { className: 'seg' }, Object.entries(LEN).map(([k, l]) => { const b = el('button', { onclick: () => { st.len = k; Snd.tap(); go(true) } }, l.n, el('small', { textContent: l.m })); b.setAttribute('aria-pressed', st.len === k); return b }))
  const paused = st.away && st.cur && st.cur.t !== 'end'
  return [paused ? cta(st.show ? `Back to round ${st.show.i + 1} of ${st.show.steps.length}` : `Back to ${MODES[st.cur.t].n}`, () => { if (st.show) st.park = st.show.park; st.away = false; if (st.cur.paid) return next(); Snd.title(); go() }) : null,
    el('p', { className: 'say', style: 'margin-top:0', textContent: 'How long is the line?' }), seg, cta(paused ? 'Start a new show' : 'Start the show', () => { st.away = false; startShow() }),
    el('p', { className: 'sub', textContent: 'Or play just one game' }), ...['fingers', 'ticket', 'who', 'sort', 'act'].map(k => el('button', { className: 'md', onclick: () => { st.away = false; begin(k) } }, mi(k), el('div', {}, MODES[k].n, el('small', { textContent: MODES[k].d })))),
    el('div', { className: 'lnk' }, txt('Players', players), txt(`Pins ${got}/${P().topics.length}`, pinsV), txt('Standings', standings))] }
function introV(c) { const m = MODES[c.t], who = c.p != null ? nm(c.p) : null, g = mi(c.t); g.style.cssText = 'width:76px;height:76px;display:block;margin:0 auto 4px'
  return [g, el('h2', { textContent: m.n, style: 'text-align:center;font-size:36px' }),
    who ? el('p', { className: 'say', style: 'text-align:center;margin:0 0 8px', textContent: c.t === 'who' ? `${who} is the reader` : c.t === 'act' ? `${who} is the actor` : `${who}, you’re up` }) : null,
    el('p', { textContent: m.r, style: 'text-align:center;text-wrap:balance;margin-bottom:20px' }), cta(c.t === 'act' ? `Hand ${who} the phone` : 'Let’s go', () => { c.intro = false; Snd.flip(); go(); if (c.t === 'sort') sortRun(c); if (c.t === 'act') actRun(c) }),
    who ? el('div', { style: 'text-align:center' }, txt('Pick someone else', () => { const a = act(); c.p = a[(a.indexOf(c.p) + 1) % a.length]; Snd.tap(); go(true) })) : null] }
const meta = (q, r) => el('div', { className: 'meta' }, pinOf(q.t.id), el('span', { textContent: q.t.n }), el('em', { textContent: r }))
const people = (ids, f, on) => el('div', { className: 'pp' }, ids.map(i => { const b = el('button', { className: 'pc', onclick: () => f(i) }, svg(chr(HUES[i], st.pl[i].h, on?.includes(i) ? 'yay' : 'ok')), el('div', { textContent: nm(i) })); if (on) b.setAttribute('aria-pressed', on.includes(i)); return b }))
const opts = (c, q, f) => c.o.map((o, i) => { const over = c.done, b = el('button', { className: 'op' + (over && o === q.a ? ' yes' : c.out?.includes(o) ? ' no' : over ? ' dim' : ''), onclick: () => f && f(o) }, el('i', { textContent: i + 1 }), el('span', { textContent: o })); b.disabled = !f || !!over || !!c.out?.includes(o); if (over && o === q.a) b.setAttribute('aria-label', `Correct answer: ${o}`); return b })

function fingersV(c) { const q = QS[c.k], f = c.t === 'final', a = act()
  if (f && !c.shown) { const ch = (i, d) => () => { c.bets[i] = Math.min(5, Math.max(1, c.bets[i] + d)); Snd.tap(); go(true) }
    return [meta(q, ['', 'Easy', 'Medium', 'Hard'][q.lv]), el('h2', { textContent: 'Place your bets' }), el('p', { textContent: `The last question is about ${q.t.n}. How sure are you?` }),
      el('div', { className: 'pp' }, a.map(i => el('div', { className: 'pc', style: 'text-align:center' }, svg(chr(HUES[i], st.pl[i].h)), el('div', { textContent: nm(i) }), el('div', { className: 'bet' }, el('button', { textContent: '−', ariaLabel: `${nm(i)} bets less`, onclick: ch(i, -1) }), el('span', { textContent: c.bets[i] }), el('button', { textContent: '+', ariaLabel: `${nm(i)} bets more`, onclick: ch(i, 1) }))))),
      cta('Lock them in', () => { c.shown = true; Snd.roll(); go() })] }
  const head = [meta(q, f ? 'The big one' : pl(q.lv)), el('div', { className: 'q', textContent: q.q }), ...opts(c, q)]
  if (!c.done) return [...head, c.up ? cta('Reveal the answer', () => { c.done = true; c.hit = []; G().seen[q.k] = 1; Snd.show(); go(true); $('m').lastChild.scrollIntoView({ block: 'end', behavior: 'smooth' }) }) : cta('Count us down', async () => { if (busy) return; busy = true; await countdown(); busy = false; if (st.cur !== c || st.away) return; c.up = true; go(true) }),
    el('p', { style: 'text-align:center', textContent: c.up ? 'Keep those fingers up!' : 'Read it out loud with all four choices.' })]
  return [...head, q.e ? el('p', { className: 'fact', textContent: q.e }) : null, el('p', { className: 'say', textContent: `Who held up ${c.o.indexOf(q.a) + 1}? Tap them.` }), people(a, i => { c.hit = c.hit.includes(i) ? c.hit.filter(x => x !== i) : [...c.hit, i]; Snd.tap(); go(true) }, c.hit),
    cta(c.hit.length === a.length ? 'Everybody got it!' : c.hit.length ? 'Give them their points' : 'Nobody got it', () => { if (busy || c.paid) return; c.paid = true; busy = true
      a.forEach(i => { if (c.hit.includes(i)) award(i, f ? c.bets[i] : q.lv); else if (f) award(i, -c.bets[i]) }); if (c.hit.length) { learned(q); Snd.right(); sparkle() } else Snd.wrong()
      save(); drawStage(); scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => { busy = false; if (!st.away && st.cur === c) next() }, f ? 2100 : 1500) })] }

function ticketV(c) { const me = nm(c.p)
  if (c.sel == null) return [el('h2', { textContent: `${me}, pick a ticket` }), el('div', { className: 'tks' }, c.tk.map((t, i) => { const q = QS[t.k]; return el('button', { className: 'tk', onclick: () => { c.sel = i; Object.assign(c, t); c.out = []; Snd.flip(); go() } }, pinOf(q.t.id), el('span', { textContent: q.t.n }), el('b', { textContent: '+' + q.lv }), el('small', { textContent: ['', 'Easy', 'Medium', 'Hard'][q.lv] })) })), el('p', { textContent: 'Harder tickets are worth more.' })]
  const q = QS[c.k], worth = c.steal ? 1 : q.lv, open = !c.done && !c.ask
  const end = ok => { c.done = ok ? 'yes' : 'no'; G().seen[q.k] = 1; if (ok) { award(c.p, worth); learned(q); Snd.right(); sparkle() } else { mood[c.p] = 'sad'; Snd.wrong() } }
  return [meta(q, c.steal ? `${me} steals` : `${me} for ${worth}`), el('div', { className: 'q', textContent: q.q }), ...opts(c, q, open ? o => { if (o === q.a) end(true); else { c.out.push(o); if (c.steal || act().length < 2) end(false); else { c.ask = true; mood[c.p] = 'sad'; Snd.wrong() } } go(true); $('m').lastChild.scrollIntoView({ block: 'end', behavior: 'smooth' }) } : null),
    c.done ? el('p', { className: q.e ? 'fact' : 'say', textContent: q.e || (c.done === 'yes' ? `${me} gets ${pl(worth)}!` : 'So close. Nobody gets this one.') }) : null, c.done ? cta('Next', next) : null,
    ...(c.ask && !c.done ? [el('p', { className: 'say', textContent: 'Steal it! First to shout gets a try for 1 point.' }), people(act().filter(i => i !== c.p), i => { c.p = i; c.steal = true; c.ask = false; mood = {}; Snd.flip(); go(true); scrollTo({ top: 0, behavior: 'smooth' }) }), txt('No steal, show the answer', () => { end(false); go(true) })] : [])] }

function whoV(c) { const w = P().who.find(w => w.k === c.k), worth = 4 - c.n
  if (c.done) return [el('p', { className: 'say', textContent: 'It was…' }), el('h2', { textContent: w.a, style: 'font-size:42px' }), el('p', { className: 'say', textContent: c.w == null ? 'Nobody got it. The secret is safe.' : `${nm(c.w)} gets ${pl(worth)}!` }), cta('Next', next)]
  const end = i => { if (busy) return; busy = true; G().seen[w.k] = 1; c.done = true; c.w = i; Snd.roll(); setTimeout(() => { busy = false; if (i != null) { award(i, worth); Snd.right(); sparkle() } else Snd.wrong(); go() }, 700) }
  return [el('div', { className: 'meta' }, el('span', { textContent: `${nm(c.p)}, read this out loud` }), el('em', { textContent: pl(worth) })), ...w.c.slice(0, c.n).map((t, i) => el('div', { className: 'clue' }, el('i', { textContent: i + 1 }), el('span', { textContent: t }))),
    c.n < 3 ? cta('Next clue', () => { c.n++; Snd.clue(); go(true) }) : null, txt(c.peek ? `Shh, it’s ${w.a}` : 'Reader only: peek at the answer', () => { c.peek = !c.peek; go(true) }),
    el('p', { className: 'say', textContent: 'Who got it?' }), people(act().filter(i => i !== c.p), end), txt('Nobody got it', () => end(null))] }

const bar = () => el('div', { className: 'tm' }, el('i', { id: 'tm' }))
function clock(sec, done) { const t0 = performance.now(); let last = 99; clearInterval(timer); timer = setInterval(() => { const l = sec - (performance.now() - t0) / 1000, b = $('tm'); if (b) b.style.transform = `scaleX(${Math.max(0, l / sec)})`; const s = Math.ceil(l); if (s < last && s <= 5 && s > 0) Snd.tick(); last = s; if (l <= 0) { clearInterval(timer); timer = 0; done() } }, 80) }
function sortV(c) { if (c.done) return [el('h2', { textContent: c.right >= 12 ? 'Lightning fast!' : c.right >= 6 ? 'Nice sorting!' : 'Tough buckets!' }), el('p', { className: 'say', textContent: `${nm(c.p)} sorted ${c.right} right${c.bad ? ` and missed ${c.bad}` : ''}. That’s ${pl(c.got)}.` }), cta('Next', next)]
  if (!run) return [el('h2', { textContent: `${nm(c.p)}, ready?` }), cta('Go!', () => sortRun(c))]
  return [] }
async function sortRun(c) { const [A, B] = c.b, me = {}; run = me; busy = true; $('m').replaceChildren(el('h2', { textContent: `${TP[A].n} or ${TP[B].n}?` })); await countdown(true); busy = false; if (run !== me || st.cur !== c) return
  let q = [], cur, r = 0, x = 0; const w = el('div', { className: 'word' }), nx = () => { if (!q.length) q = mix([...SORT[A].split('|').map(n => [n, 0]), ...SORT[B].split('|').map(n => [n, 1])]); cur = q.pop(); w.textContent = cur[0]; w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop') }
  const hit = i => e => { if (run !== me) return; const b = e.currentTarget, ok = cur[1] === i; ok ? r++ : x++; ok ? Snd.tap() : Snd.wrong(); b.classList.remove('g', 'x'); void b.offsetWidth; b.classList.add(ok ? 'g' : 'x'); nx() }
  $('m').className = 'still'; $('m').replaceChildren(bar(), w, el('div', { className: 'bk' }, [A, B].map((k, i) => el('button', { onclick: hit(i) }, pinOf(k), TP[k].n)))); nx()
  clock(20, () => { run = null; c.done = true; c.right = r; c.bad = x; c.got = Math.min(5, Math.floor(Math.max(0, r - x) / 3)); if (c.got) { award(c.p, c.got); Snd.right(); sparkle() } else Snd.show(); go() }) }

function actV(c) { if (c.done) return [el('h2', { textContent: c.hits ? 'Take a bow!' : 'A brave performance' }), el('p', { className: 'say', textContent: c.hits ? `The family guessed ${c.hits}. ${nm(c.p)} earns ${pl(Math.min(3, c.hits))} for acting.` : 'Nobody guessed it, and that’s art.' }), cta('Next', next)]
  if (!run) return [el('h2', { textContent: `${nm(c.p)}, ready?` }), cta('Go!', () => actRun(c))]
  return [] }
async function actRun(c) { const me = {}; run = me; busy = true; $('m').replaceChildren(el('h2', { textContent: `Only ${nm(c.p)} looks!` })); await countdown(true); busy = false; if (run !== me || st.cur !== c) return
  let n = 0; const w = el('div', { className: 'word', style: 'min-height:120px;font-size:31px' }), nx = () => { w.textContent = cards().pop(); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop') }
  $('m').className = 'still'; $('m').replaceChildren(bar(), w, el('p', { className: 'say', style: 'margin-top:0', textContent: 'Who guessed it?' }), people(act().filter(i => i !== c.p), i => { if (run !== me) return; n++; mood = {}; award(i, 1); Snd.right(); save(); drawStage(); nx() }), el('div', { style: 'text-align:center' }, txt('Skip this one', () => { Snd.flip(); nx() }))); nx()
  clock(50, () => { run = null; c.done = true; c.hits = n; mood = {}; if (n) award(c.p, Math.min(3, n)); Snd.show(); go() }) }

function endV() { const s = st.show, g = G(), a = act(), sc = i => g.pts[i] - s.base[i], top = Math.max(...a.map(sc)), w = a.filter(i => sc(i) === top)
  return [el('h2', { style: 'text-align:center;font-size:34px', textContent: w.length > 1 ? `${list(w.map(nm))} share the front!` : `${nm(w[0])} leads the line!` }), el('p', { style: 'text-align:center', textContent: w.length > 1 ? 'A tie at the top. You’ll need another line to settle it.' : 'Today’s privilege: picking the next snack.' }), cta('Play again', startShow), el('div', { className: 'lnk' }, txt('Standings', standings), txt('Pins', pinsV), txt('Home', home))] }

/* ---------- spectacle ---------- */
async function countdown(short) { const f = $('fx'); f.className = 'on'; for (const n of [3, 2, 1]) { f.append(el('div', { className: 'big', textContent: n })); Snd.count(n); await wait(short ? 520 : 760) } f.append(el('div', { className: 'big w', textContent: short ? 'Go!' : 'Show!' })); Snd.show(); await wait(short ? 420 : 1000); f.replaceChildren(); f.className = '' }
const pinUp = k => new Promise(res => { const f = $('fx'); f.className = 'on'; busy = true; Snd.pin(); const n = Object.values(st.pins).filter(x => x >= PIN_AT).length
  f.replaceChildren(el('div', { className: 'pinup' }, el('div', { className: 'rays' }), el('h2', { textContent: 'New pin!' }), pinOf(k), el('h2', { textContent: TP[k].n }), el('p', { textContent: `${PIN_AT} right answers as a family. That’s ${n} of ${Object.keys(TP).length} pins.` }), cta('Pin it', () => { f.replaceChildren(); f.className = ''; busy = false; res() }))); sparkle() })
const cv = $('sky'), cx = cv.getContext('2d'); let bits = [], raf = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)')
function frame() { cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => (b.l -= .016) > 0); for (const b of bits) { b.vy += b.g; b.vx *= .985; b.vy *= .985; b.x += b.vx; b.y += b.vy; cx.globalAlpha = Math.min(1, b.l * 1.6); cx.fillStyle = b.c; if (b.sq) { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r += b.vr); cx.fillRect(-b.s, -b.s * .6 * Math.cos(b.r * 2), b.s * 2, b.s * 1.2 * Math.cos(b.r * 2)); cx.restore() } else { cx.beginPath(); cx.arc(b.x, b.y, b.s, 0, 7); cx.fill() } } cx.globalAlpha = 1; raf = bits.length ? requestAnimationFrame(frame) : (cx.clearRect(0, 0, cv.width, cv.height), 0) }
function emit(a) { if (calm.matches) return; if (!raf) { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0) } bits.push(...a); if (!raf) raf = requestAnimationFrame(frame) }
const cols = () => { const t = THEME[st.park]; return [t.sun, t.hot, '#fff', t.b2, '#7be0c3'] }
const sparkle = () => emit(Array.from({ length: 70 }, () => { const s = Math.random() < .5; return { x: s ? -8 : innerWidth + 8, y: innerHeight * .5, vx: (s ? 1 : -1) * (3 + Math.random() * 9), vy: -4 - Math.random() * 11, g: .24, c: pick(cols()), s: 3 + Math.random() * 4, l: 1.5 + Math.random(), sq: 1, r: 6 * Math.random(), vr: .1 + Math.random() * .25 } }))
function boom(x, y) { const c = pick(cols()); Snd.boom(); emit(Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 6.283, v = (i % 2 ? 3 : 5.4) + Math.random(); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .045, c: i % 2 ? '#fff' : c, s: 1.6 + Math.random() * 1.5, l: 1 + Math.random() * .7 } })) }
async function celebrate() { const a = act(), g = G(), top = Math.max(...a.map(i => g.pts[i] - st.show.base[i])); a.forEach(i => { if (g.pts[i] - st.show.base[i] === top) mood[i] = 'yay' }); drawStage(); Snd.win(); for (let i = 0; i < 9; i++) { if (st.cur?.t !== 'end' || !playing()) return; boom(innerWidth * (.15 + Math.random() * .7), innerHeight * (.08 + Math.random() * .25)); await wait(330 + Math.random() * 300) } }

/* ---------- sheets ---------- */
const pop = (...k) => { $('in').replaceChildren(...k.flat(9).filter(Boolean)); if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0 }, shut = () => $('dlg').close()
$('dlg').onclick = e => { if (e.target === $('dlg')) shut() }
function pinsV() { const n = Object.keys(TP).filter(k => (st.pins[k] || 0) >= PIN_AT).length, order = [P(), ...PARKS.filter(p => p !== P())]
  pop(el('h2', { textContent: `${n} of ${Object.keys(TP).length} pins` }), el('p', { textContent: `Get ${PIN_AT} questions right in a topic, as a family, to earn its pin.` }), order.map(p => [el('p', { className: 'sub', textContent: p.name }), el('div', { className: 'pg' }, p.topics.map(t => { const g = st.pins[t.id] || 0; return el('div', {}, pinOf(t.id, g >= PIN_AT ? '' : 'off'), t.n, g < PIN_AT ? el('small', { textContent: `${g} of ${PIN_AT}` }) : null) }))]), cta('Close', shut)) }
function standings() { const a = act(), rows = PARKS.filter(p => st.g[p.id]?.pts.some(x => x)), tot = a.map(i => rows.reduce((s, p) => s + st.g[p.id].pts[i], 0))
  const row = (n, v) => { const m = Math.max(...v); return el('tr', {}, el('td', { textContent: n }), v.map(x => el('td', { textContent: x, className: x === m && m ? 'w' : '' }))) }
  pop(el('h2', { textContent: 'Trip standings' }), rows.length ? el('table', {}, el('tr', {}, el('th'), a.map(i => el('th', { textContent: nm(i) }))), rows.map(p => row(p.name, a.map(i => st.g[p.id].pts[i]))), rows.length > 1 ? row('Whole trip', tot) : null) : el('p', { textContent: 'No points yet. Go find a line!' }), cta('Close', shut)) }
function players() { const v = [...G().pts], hats = st.pl.map(p => p.h); let sure = false; const er = el('p', { role: 'alert' })
  const rows = st.pl.map((p, i) => { const o = el('output', { textContent: v[i] }), lk = el('button', { className: 'lk', ariaLabel: `Change hat for player ${i + 1}` }, svg(chr(HUES[i], hats[i]))); lk.onclick = () => { hats[i] = (hats[i] + 1) % HATS; lk.replaceChildren(svg(chr(HUES[i], hats[i]))); Snd.tap() }
    const ch = (d, t, l) => el('button', { className: 'st', textContent: t, ariaLabel: l, onclick: () => { v[i] = Math.max(0, v[i] + d); o.textContent = v[i] } })
    return el('div', { className: 'f' }, lk, el('input', { value: p.n, maxLength: 12, placeholder: 'Add player', ariaLabel: `Name of player ${i + 1}`, autocomplete: 'off' }), ch(-1, '−', 'Take away a point'), o, ch(1, '+', 'Add a point')) })
  pop(el('h2', { textContent: 'Who’s in line?' }), el('p', { textContent: `Tap a character to change hats. Points are for ${P().name}. Everything stays on this phone.` }), rows, er,
    cta('Save', () => { const n = rows.map(r => r.querySelector('input').value.trim()); if (n.filter(Boolean).length < 2) { er.textContent = 'You need at least two players.'; return } if (n.some((x, i) => !x !== !st.pl[i].n)) { st.cur = st.show = null; st.away = false } st.pl.forEach((p, i) => { p.n = n[i]; p.h = hats[i] }); G().pts = v; st.fresh = false; shut(); go() }),
    el('div', { className: 'lnk' }, txt('Cancel', shut), txt(`Erase ${P().name} points`, e => { if (!sure) { sure = true; e.target.textContent = 'Tap again to erase'; return } G().pts = [0, 0, 0, 0, 0, 0]; st.cur = st.show = null; st.away = false; shut(); go() }))) }

if (st.cur) { if (st.cur.t === 'end') { st.cur = st.show = null } else st.away = true }
go()
let lock; const awake = async () => { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen') } catch {} }
addEventListener('pointerdown', awake)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {})
