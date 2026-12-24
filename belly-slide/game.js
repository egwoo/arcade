// Rules, controls and screens.
{
  const S = window.Slide, $ = id => document.getElementById(id), W = window.World;
  const NEED = 40, FEVER = 7, TAU = Math.PI * 2;
  const HATS = [['none', 'No hat', 0], ['bobble', 'Bobble hat', 75], ['party', 'Party hat', 200], ['top', 'Top hat', 450], ['viking', 'Viking helmet', 900], ['crown', 'Crown', 1600]];
  const ICON = {
    none: '<circle cx="16" cy="16" r="9" fill="none" stroke="#12304f" stroke-width="3"/><path d="M10 22L22 10" stroke="#12304f" stroke-width="3"/>',
    bobble: '<path d="M5 21a11 11 0 0 1 22 0z" fill="#1fb5a0"/><rect x="3" y="20" width="26" height="7" rx="3.5" fill="#fff" stroke="#12304f"/><circle cx="16" cy="8" r="4.5" fill="#fff" stroke="#12304f"/>',
    party: '<path d="M16 5l9 23H7z" fill="#ff5fa2"/><path d="M12.500 14h7M9.600 22h12.800" stroke="#ffe14a" stroke-width="3"/><circle cx="16" cy="5" r="3.500" fill="#ff9f2e"/>',
    top: '<path d="M8 5h16v18H8z" fill="#22304a"/><path d="M8 17h16v5H8z" fill="#ff4d6d"/><rect x="3" y="22" width="26" height="5" rx="2.500" fill="#22304a"/>',
    viking: '<path d="M6 25a10 10 0 0 1 20 0z" fill="#8b9bb0"/><path d="M8 18C1 17 1 9 3 5c1 6 4 7 8 8zM24 18c7-1 7-9 5-13-1 6-4 7-8 8z" fill="#fff" stroke="#12304f"/><rect x="5" y="23" width="22" height="5" rx="2" fill="#c78a3b"/>',
    crown: '<path d="M4 9l7 7 5-10 5 10 7-7-3 17H7z" fill="#ff9f2e" stroke="#12304f"/><circle cx="16" cy="20" r="2.500" fill="#ff4d6d"/>'
  };

  // Saved on this phone only.
  const save = { best: 0, far: 0, fish: 0, hat: 'none', feel: 'normal', runs: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem('bellyslide.save') || '{}')); } catch {}
  const keep = () => { try { localStorage.setItem('bellyslide.save', JSON.stringify(save)); } catch {} };

  let state = 'menu', mode = 'tilt', seed = 1, clock = 0, last = 0, demo = location.hash === '#demo';
  let run, steer = 0, key = 0, dragX = null, dragSteer = 0;
  const fresh = () => ({ d: 0, th: 0, vel: 0, h: 0, y: 0, lastY: 0, floor: 0, vy: 0, air: false, big: false, airT: 0, spin: 0, spinV: 0, gates: 0, speed: 0, score: 0, fish: 0, chain: 0, chainT: 0, lives: 3, meter: 0, fever: 0, feverK: 0, hurt: 0, blink: 0, slow: 1, streak: 0, stage: 0, tricks: 0, items: [], track: new S.Track(seed), rowClose: -1, tipped: false, overT: 0, flagged: false });

  // ---------- small helpers
  const show = id => ['menu', 'help', 'pause', 'over'].forEach(s => { $(s).hidden = s !== id; });
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  function pop(text, kind = '') {
    const e = document.createElement('div'); e.textContent = text; e.className = kind;
    if (!kind) e.style.top = (Math.random() * 26 - 6) + 'px';
    const box = $('pops'); while (box.children.length > 3) box.firstChild.remove();
    box.append(e); setTimeout(() => e.remove(), kind === 'tip' ? 3400 : 1700);
  }
  const mult = () => Math.min(5, 1 + Math.floor(run.streak / 4)) * (run.fever > 0 ? 2 : 1);
  const gain = n => { const v = n * mult(); run.score += v; return v; };
  function fill(n) {
    if (run.fever > 0) return;
    run.meter += n;
    if (run.meter >= NEED) { run.meter = 0; run.fever = FEVER; pop('Super slide!', 'big'); Sound.fx('fever'); buzz([40, 40, 80]); }
  }
  const HEART = '<svg viewBox="0 0 24 24" class="C"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/></svg>';
  const lives = () => { $('lives').innerHTML = [0, 1, 2].map(i => HEART.replace('C', i < run.lives ? '' : 'gone')).join(''); };

  // ---------- things on the slide
  function addRow() {
    for (const o of run.track.next()) { o.m = null; o.clear = 9; run.items.push(o); }
  }
  function drop(o) { if (o.m) { W.give(o.k, o.m); o.m = null; } }
  function clearAll() { if (run) run.items.forEach(drop); }

  function crash(o) {
    const at = W.where();
    if (run.fever > 0) {
      drop(o); o.gone = true; run.streak++; pop('Smash! +' + gain(40)); Sound.fx('smash'); buzz(25);
      W.spray(at, 26, { up: 8, wide: 5, z: -8, size: 2, colors: o.k === 'rock' ? ['#5b7690', '#ffffff'] : o.k === 'tree' ? ['#1f7f78', '#ffffff'] : o.k === 'crystal' ? ['#8fe9ff', '#ff9be0'] : ['#ffffff', '#9fe0fa'] }); W.shake(.35); return;
    }
    if (run.blink > 0) return;
    if (o.k !== 'wall' && o.k !== 'rock') { drop(o); o.gone = true; }
    run.lives--; run.hurt = .7; run.blink = 2.1; run.slow = .35; run.streak = 0; run.chain = 0; lives();
    $('edge').className = 'on'; setTimeout(() => { $('edge').className = ''; }, 130);
    W.shake(.8); W.spray(at, 40, { up: 7, wide: 4, size: 1.7 }); Sound.fx('hurt'); buzz([90, 40, 60]);
    if (run.lives <= 0) finish(); else pop('Ouch!');
  }

  function items(prev) {
    const r = run, tk = r.track;
    while (tk.d < r.d + 290) addRow();
    heading = W.ride(tk, r.d);
    if (state === 'play' && !r.flagged && save.far > 150 && save.far < r.d + 190) { r.flagged = true; r.items.push({ k: 'flag', th: 0, d: save.far, h: 0, row: -1 }); }
    for (const o of r.items) {
      if (o.gone) continue;
      const away = o.d - r.d;
      const deco = S.DECO.includes(o.k);
      if (away < (o.k[0] === 'd' ? -S.DECK.len - 8 : -9)) { o.gone = true; drop(o); continue; }
      if (away > (deco ? 240 : 190)) continue;
      if (!o.m) o.m = W.take(o.k);
      const bait = o.k === 'fish' || o.k === 'gold' || o.k === 'heart';
      if (deco && o.k !== 'flag') {
        o.m.position.set(0, 0, -away); if (o.k === 'hoop') o.m.scale.setScalar(1);
        if (o.k === 'hoop' && away <= 0 && !o.passed) { o.passed = true; if (state === 'play') Sound.fx('hoop'); }
        continue;
      }
      if (o.k === 'flag') { o.m.position.set(0, 0, -away); if (away <= 0 && !o.passed) { o.passed = true; pop('New best distance!', 'big'); Sound.fx('best'); } continue; }
      let th = o.th;
      if (o.k === 'ball') { th = S.ballAt(o, away, Math.max(12, r.speed)); W.place(o.m, th, .95, away, -th * 5); }
      else if (bait) { W.place(o.m, th, .7 + o.h + Math.sin(clock * 4 + o.d) * .08, away); o.m.rotation.set(0, clock * 3 + o.d * .3, 0); if (o.k === 'gold') o.m.scale.setScalar(1.35); }
      else W.place(o.m, th, o.h, away);
      if (state !== 'play') continue;

      const [w, tall, long] = S.SIZE[o.k];
      if (o.d < prev - long || o.d > r.d + long + .5) { if (away < -long && !o.judged) judge(o); continue; }
      const gap = Math.abs(r.th - th);
      if (bait) {
        if (gap < w + S.BODY && Math.abs(r.h - o.h) < tall) { drop(o); o.gone = true; eat(o); }
      } else if (o.k === 'ramp') {
        if (!r.air && gap < w + .06 && Math.abs(r.h - o.h) < 1) jump();
      } else if (o.k === 'gate') {
        if (!o.hit && gap < w && away < 1) { o.hit = true; r.streak++; fill(2); pop('Gate! +' + gain(50)); Sound.fx('gate', r.gates++); buzz(15); W.spray(W.where(), 14, { up: 6, wide: 4, colors: ['#ff4d6d', '#2f7bff', '#ffffff'] }); }
      } else {
        o.clear = Math.min(o.clear, r.h - o.h < tall && r.h - o.h > -1 ? gap - w - S.BODY : 9);
        if (S.hits(o, r.th, r.h, th) && !o.hit) { o.hit = true; crash(o); if (state !== 'play') return; }
      }
    }
    r.items = r.items.filter(o => !o.gone);
  }
  function judge(o) {            // just slipped past something?
    o.judged = true;
    if (!S.HARD.includes(o.k) || o.hit || o.clear > .15 || run.rowClose === o.row || run.blink > 0 || run.fever > 0) return;
    run.rowClose = o.row; run.streak++; fill(2); pop('Close! +' + gain(25)); Sound.fx('close'); buzz(15);
  }
  function eat(o) {
    const at = W.where();
    if (o.k === 'heart') { if (run.lives < 3) { run.lives++; lives(); pop('Extra life!'); } else pop('+' + gain(100)); Sound.fx('heart'); return; }
    run.chain = run.chainT > 0 ? run.chain + 1 : 0; run.chainT = .8;
    const gold = o.k === 'gold'; run.fish += gold ? 3 : 1; gain(gold ? 30 : 10); fill(gold ? 2 : 1);
    Sound.fx(gold ? 'gold' : 'fish', run.chain); W.spray(at, 5, { up: 4, size: .8, colors: ['#ffcf33', '#ff9f2e', '#ffffff'], z: -4 });
  }
  // Leaves the ice: off a ramp, or because the slide falls away faster than the penguin does.
  function launch(vy) {
    const r = run; r.air = true; r.airT = 0; r.vy = vy; r.spin = 0; r.spinV = 0;
    r.big = r.track.fly(r.d, r.y, vy, r.speed).t > .72 && !r.track.waves.some(w => r.d > w.a && r.d < w.b);      // only a long flight has time for a spin
    r.from = r.d;
    if (!r.big) return;
    Sound.fx('jump'); buzz(30); W.spray(W.where(), 18, { up: 5, wide: 3 });
    if (!r.tipped) { r.tipped = true; if (save.runs < 4) pop(mode === 'tilt' ? 'Tilt hard in the air to spin!' : 'Steer hard in the air to spin!', 'tip'); }
  }
  function jump() { run.h += .9; run.y = run.track.height(run.d) + run.h; launch(run.track.slope(run.d) * run.speed + S.jumpSpeed(run.d)); }
  function land(floor) {
    const r = run, big = r.big; r.air = r.big = false; r.h = floor; r.vy = r.track.slope(r.d) * r.speed;
    if (!big) { if (r.airT > .25) W.spray(W.where(), 8, { up: 3, wide: 3 }); return; }
    const turns = Math.round(Math.abs(r.spin) / TAU - .12); r.spin -= TAU * Math.round(r.spin / TAU);
    W.spray(W.where(), 26, { up: 5, wide: 4, size: 1.3 }); W.shake(.18 + Math.min(.25, r.airT * .12)); Sound.fx('land'); buzz(20);
    if (turns > 0) { r.tricks += turns; r.streak += turns; fill(5 * turns); pop(`${turns * 360} spin! +${gain(75 * turns)}`); Sound.fx('trick', turns); }
    else if (r.airT > 1.2) { fill(2); pop('Big air! +' + gain(40)); }
  }
  // Height: the penguin has its own rise and fall, and the ice pushes up from below.
  function heave(dt) {
    const r = run, tk = r.track, k = tk.deck(r.d), base = tk.height(r.d);
    if (k) {                       // the raised road's side is a wall unless you are up there already
      const top = tk.rise(k, r.d), side = S.DECK.in - S.BODY;
      if (k.side * r.th > side && r.h < top - .7) { r.th = k.side * side; if (k.side * r.vel > 0) { if (r.vel * k.side > 1) W.spray(W.where(), 4, { up: 3, wide: 1 }); r.vel = 0; } }
    }
    const floor = r.floor = tk.floor(r.d, r.th), lift = k ? (tk.floor(r.d + 1, r.th) - tk.floor(r.d - 1, r.th)) / 2 : 0, rise = (tk.slope(r.d) + Math.max(0, lift)) * r.speed;
    r.vy -= S.pull(r.h) * dt;
    if (!r.air) {
      r.vy = Math.max(r.vy, rise);
      if (r.h > floor + .4) { r.y = base + r.h; launch(tk.slope(r.d) * r.speed); }                       // slid off the raised road
      else if (r.vy - rise > 1.2) { r.y = r.lastY + r.vy * dt; r.h = Math.max(floor, r.y - base); r.y = base + r.h; launch(r.vy); }
      else { r.h = floor; r.y = base + floor; }
    } else {
      r.airT += dt; r.y += r.vy * dt; r.h = r.y - base;
      if (r.h <= floor) { const o = tk.hole(r.d); if (o && r.d > o.a + 1) { r.h = floor; r.y = base; r.vy = 13; } else land(floor); r.y = base + r.h; }
    }
    r.lastY = r.y;
  }

  // ---------- controls
  function read(dt) {
    if (demo) {
      const p = run.track.path, i = Math.max(1, p.findIndex(q => q.d > run.d + 1)), a = p[i - 1], b = p[i];
      steer = S.clamp(S.lerp(a.th, b.th, S.ease(S.clamp((run.d + 2 - a.d) / (b.d - a.d - 3), 0, 1))) / run.track.edge(run.d), -1, 1); if (run.air && run.big) steer = steer < 0 ? -1 : 1;
    } else if (mode === 'tilt') steer = Tilt.steer(Tilt.now, Tilt.zero, save.feel);
    else if (mode === 'keys') steer += S.clamp(key - steer, -dt * (key ? 3.4 : 5), dt * (key ? 3.4 : 5));
    else steer = dragSteer;
  }
  addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'a') key = -1; else if (e.key === 'ArrowRight' || e.key === 'd') key = 1;
    else if (e.key === 'Escape' || e.key === 'p') { state === 'play' ? pause() : state === 'pause' && resume(); return; } else return;
    if (mode === 'tilt' && !Tilt.live) mode = 'keys';
  });
  addEventListener('keyup', e => { if ((key < 0 && /ArrowLeft|^a$/.test(e.key)) || (key > 0 && /ArrowRight|^d$/.test(e.key))) key = 0; });
  $('view').addEventListener('pointerdown', e => { dragX = e.clientX - dragSteer * innerWidth * .32; });
  addEventListener('pointermove', e => { if (dragX !== null) dragSteer = S.clamp((e.clientX - dragX) / (innerWidth * .32), -1, 1); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { dragX = null; });
  document.addEventListener('touchmove', e => { if (!e.target.closest('section')) e.preventDefault(); }, { passive: false });

  // Tilting never touches the screen, so the phone would dim and lock without these two.
  let film;
  function stayAwake() {
    try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch {}
    if (!film) { film = document.createElement('video'); film.src = BELLY.awake; film.loop = true; film.playsInline = true; film.setAttribute('playsinline', ''); }
    film.play().catch(() => {});
  }

  // ---------- flow
  async function play() {
    Sound.unlock(); stayAwake();          // both need the tap itself, so they come first
    const desk = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (demo) mode = 'keys';
    else if (desk && !Tilt.live) mode = 'keys';
    else if (mode === 'tilt') {
      const asking = Tilt.start(); $('play').disabled = true; $('how').textContent = 'If your phone asks about motion, tap Allow.';
      const good = await asking; $('play').disabled = false; hint();
      if (!good) { $('why').textContent = Tilt.why ? `(${Tilt.why})` : ''; show('help'); return; }
    }
    begin();
  }
  let counting = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // The tilt you hold during the count becomes "straight ahead".
  async function count(from, then) {
    const id = ++counting, box = $('count'); box.hidden = false;
    box.querySelector('span').textContent = mode === 'tilt' ? 'Hold your phone comfortably. This will be straight ahead.' : mode === 'touch' ? 'Drag left and right to steer.' : 'Steer with the left and right arrow keys.';
    for (let n = from; n > 0; n--) { box.querySelector('b').textContent = n; Sound.fx('count'); await wait(650); if (id !== counting) return; }
    box.hidden = true; if (mode === 'tilt') Tilt.centre();
    dragSteer = 0; Sound.fx('go'); then();
  }
  function begin() {
    clearAll(); seed = demo ? 11 : (Math.random() * 1e9) | 0; run = fresh(); steer = 0; state = 'ready';
    show(''); $('hud').hidden = false; $('pops').textContent = ''; lives(); hud(true);
    count(save.runs < 3 ? 3 : 2, () => { state = 'play'; save.runs++; Sound.music(true, true); pop(S.STAGES[0], 'big'); if (save.runs < 3) pop(mode === 'tilt' ? 'Tilt left and right. Follow the fish!' : 'Follow the fish!', 'tip'); });
  }
  function finish() {
    state = 'over'; run.overT = 0; Sound.music(false); Sound.mood(false, false); Sound.fx('over');
    const score = Math.floor(run.score), best = score > save.best, had = save.fish;
    const first = save.best === 0;
    save.fish += run.fish; save.best = Math.max(save.best, score); save.far = Math.max(save.far, Math.floor(run.d));
    const won = HATS.filter(h => h[2] > had && h[2] <= save.fish).pop(); if (won) save.hat = won[0]; keep();
    const next = HATS.find(h => h[2] > save.fish);
    setTimeout(() => {
      if (state !== 'over') return;
      $('overTitle').textContent = best && !first ? 'New best score!' : run.d > 1500 ? 'What a run!' : 'Nice run';
      $('final').textContent = score.toLocaleString();
      $('stats').innerHTML = [['Metres', Math.floor(run.d)], ['Fish', run.fish], ['Best score', save.best]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b.toLocaleString()}</dd></div>`).join('');
      $('unlock').hidden = !won && !next; $('unlock').textContent = won ? `You unlocked the ${won[1].toLowerCase()}!` : next ? `${next[2] - save.fish} more fish for the ${next[1].toLowerCase()}` : '';
      if (won) W.wear(save.hat);
      if (best && !first) Sound.fx('best');
      $('hud').hidden = true; show('over');
    }, 1300);
  }
  function pause(turned) { if (!['play', 'ready', 'hold'].includes(state)) return; counting++; $('count').hidden = true; if (state !== 'hold') run.was = state; $('flip').hidden = !turned; state = 'pause'; Sound.music(false); show('pause'); }
  function resume() { Sound.unlock(); stayAwake(); show(''); state = 'hold'; const was = run.was; count(2, () => { state = 'play'; if (was === 'ready') save.runs++; Sound.music(true, was === 'ready'); }); }
  function home() { counting++; clearAll(); run = fresh(); state = 'menu'; steer = 0; $('hud').hidden = true; menu(); show('menu'); }

  function hint() { $('how').textContent = save.best ? `Best score ${save.best.toLocaleString()}` : mode === 'touch' ? 'Drag to steer.' : 'Tilt your phone to steer.'; }
  function menu() {
    hint();
    $('hats').innerHTML = HATS.map(([id, name, n]) => `<button type="button" data-hat="${id}" class="${save.fish >= n ? '' : 'locked'}" aria-pressed="${save.hat === id}" aria-label="${name}"><svg viewBox="0 0 32 32">${ICON[id]}</svg></button>`).join('');
    const next = HATS.find(h => h[2] > save.fish);
    $('hatNote').textContent = next ? `${next[2] - save.fish} more fish for the ${next[1].toLowerCase()}` : 'You have every hat!';
    document.querySelectorAll('#feel button').forEach(b => b.setAttribute('aria-pressed', b.dataset.feel === save.feel));
    $('mute').textContent = Sound.muted ? 'Sound off' : 'Sound on';
  }

  $('play').onclick = play; $('again').onclick = play; $('retry').onclick = () => { Sound.unlock(); stayAwake(); begin(); };
  $('home').onclick = $('quit').onclick = home; $('pauseBtn').onclick = () => pause(); $('resume').onclick = resume;
  $('drag').onclick = () => { mode = 'touch'; Sound.unlock(); stayAwake(); begin(); };
  $('copy').onclick = () => navigator.clipboard.writeText(BELLY.url).then(() => { $('copy').textContent = 'Copied'; }, () => { $('why').textContent = BELLY.url; });
  $('mute').onclick = () => { Sound.muted = !Sound.muted; menu(); };
  $('feel').onclick = e => { const f = e.target.dataset.feel; if (f) { save.feel = f; keep(); menu(); } };
  $('hats').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const h = HATS.find(x => x[0] === b.dataset.hat);
    if (save.fish >= h[2]) { save.hat = h[0]; keep(); W.wear(h[0]); menu(); } else $('hatNote').textContent = `${h[1]}: ${h[2] - save.fish} more fish`;
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Sound.quiet(true); } else Sound.quiet(false); });
  addEventListener('orientationchange', () => { if (mode === 'tilt' && (state === 'play' || state === 'ready')) pause(true); });

  // ---------- each frame
  let shown = {}, heading = 0;
  function hud(force) {
    const s = Math.floor(run.score), m = mult(), hot = run.fever > 0, f = hot ? run.fever / FEVER : run.meter / NEED;
    if (force || s !== shown.s) $('score').textContent = s.toLocaleString();
    if (force || m !== shown.m) { $('mult').hidden = m < 2; $('mult').textContent = 'x' + m; }
    if (force || f !== shown.f) $('meter').firstElementChild.style.transform = `scaleX(${f})`;
    if (force || hot !== shown.hot) $('meter').className = hot ? 'hot' : '';
    shown = { s, m, f, hot };
  }
  function move(dt) {
    const r = run, prev = r.d; read(dt);
    r.slow += (1 - r.slow) * Math.min(1, dt * 1.1);
    const tk = r.track, edge = tk.edge(r.d), hole = tk.hole(r.d);
    if (hole) r.slow = Math.max(r.slow, .97);          // always enough speed for a canyon
    const want = tk.speed(r.d) * r.slow * (1 + .35 * r.feverK); r.speed += (want - r.speed) * Math.min(1, dt * (hole ? 7 : 3.5));
    r.d += r.speed * dt; r.score += r.speed * dt * mult() * .5;
    if (r.fever > 0) { r.fever -= dt; if (r.fever <= 0) r.blink = Math.max(r.blink, 1.2); }
    r.feverK += ((r.fever > 0 ? 1 : 0) - r.feverK) * Math.min(1, dt * 4);
    r.hurt = Math.max(0, r.hurt - dt); r.blink = Math.max(0, r.blink - dt); r.chainT -= dt;
    // The chute pulls the penguin to where the tilt balances, like a marble in a bowl.
    const w = r.air && r.big ? 3.4 : 11.5, goal = steer * edge; r.vel += ((goal - r.th) * w * w - 2 * w * r.vel) * dt; r.th = S.clamp(r.th + r.vel * dt, -edge - .06, edge + .06);
    heave(dt);
    if (r.air) {
      const push = r.big && Math.abs(steer) > .34 ? Math.sign(steer) * (5 + 9 * Math.abs(steer)) : 0; r.spinV += (push - r.spinV) * Math.min(1, dt * 9); r.spin -= r.spinV * dt;
    } else r.spin *= Math.exp(-dt * 11);
    const carve = S.clamp(r.vel / 3.4, -1, 1);
    if (!r.air && Math.random() < dt * (12 + 70 * Math.abs(carve))) W.spray(W.where(), 1 + (Math.abs(carve) > .4), { up: 1.5 + 4 * Math.abs(carve), wide: .8, x: -carve * 5, z: 5, size: .9, colors: r.fever > 0 ? ['#ff5fa2', '#ffcf33', '#38d6a0', '#38b6ff'] : null });
    if (r.fever > 0 && Math.random() < dt * 60) W.spray(W.where(), 1, { up: 3, wide: 1.2, z: 9, size: 1.3, colors: ['#ff5fa2', '#ffcf33', '#38d6a0', '#38b6ff'] });
    items(prev);
    const st = Math.floor(r.d / S.STAGE); if (st !== r.stage) { r.stage = st; pop(S.STAGES[st % 5], 'big'); Sound.fx('stage'); Sound.fx('drop'); }
    Sound.slide(r.air ? 0 : Math.min(1, r.speed / 55), r.air ? 0 : Math.abs(carve)); if (state === 'play') Sound.mood(r.fever > 0, st % 5 === 2);
    hud(); return carve;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    let carve = 0, step = dt;
    if (state === 'pause') step = 0;
    clock += step;
    if (state === 'play') carve = move(dt);
    else if (state === 'over') { run.overT += dt; run.speed *= Math.exp(-dt * 2.2); run.d += run.speed * dt; run.hurt = Math.max(0, .75 - run.overT * .6); run.floor = run.track.floor(run.d, run.th); run.h = Math.max(run.floor, run.h - dt * 9); run.air = false; run.th *= Math.exp(-dt * 2); items(run.d); }
    else if (state === 'menu' || state === 'ready') { items(run.d); }
    const tk = run.track; W.draw({ d: run.d, heading, slope: tk.slope(run.d) + (tk.floor(run.d + 1, run.th) - tk.floor(run.d - 1, run.th)) / 2, floor: run.floor, th: run.th, h: run.h, vy: run.vy, speed: state === 'pause' || state === 'hold' ? 0 : run.speed, steer: state === 'play' ? steer : 0, carve, spin: run.spin, air: run.air, fever: run.feverK, hurt: run.hurt, blink: state === 'over' ? 0 : run.blink, menu: state === 'menu' || state === 'ready', dt: step, time: clock });
  }

  run = fresh();
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) { $('desk').hidden = false; $('qr').innerHTML = BELLY.qr; $('how').hidden = true; }
  menu();
  try { W.build($('view')); W.wear(save.hat); requestAnimationFrame(frame); }
  catch (e) { console.error(e); $('how').hidden = false; $('how').textContent = 'This browser could not start 3D graphics. Close some tabs and reload.'; $('play').hidden = true; }
  if (demo) window.BELLY_TEST = { get run() { return run; }, get state() { return state; }, get steer() { return steer; }, manual() { demo = false; mode = 'tilt'; }, start(n, d) { clearAll(); seed = n; const lives = 3; run = fresh(); run.lives = lives; while (run.track.d < d + 290) addRow(); run.items = run.items.filter(o => o.d > d); run.d = d; run.stage = Math.max(0, Math.floor(d / S.STAGE)); run.lastY = run.y = run.track.height(d); run.speed = run.track.speed(d); const p = run.track.path.find(q => q.d >= d); run.th = p ? p.th : 0; state = 'play'; },
    sim(secs, step) { for (let t = 0; t < secs && state === 'play'; t += step) { clock += step; move(step); } } };
}
