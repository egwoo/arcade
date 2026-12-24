// Screens, the round, scores and the frame loop.
(() => {
  const $ = (id) => document.getElementById(id);
  const saved = {
    get(k, d) { try { const v = localStorage.getItem('dead-level.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dead-level.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const time = (t) => `${Math.floor(t / 60)}:${(Math.floor((t % 60) * 10) / 10).toFixed(1).padStart(4, '0')}`;
  const LEVEL_WITHIN = Math.sin((6 * Math.PI) / 180), LEVEL_FOR = 0.7;

  let mode = 'home', w = null, index = 0, acc = 0, intro = 0, held = 0, waited = 0, resuming = false, asking = false, noteTimer = 0, wake = null;
  let best = saved.get('best2', {});       // by course name: { time, stars: [finished, under par, all gems] }

  function theme(i) {
    const t = THEMES[World.COURSES[i].theme], s = document.documentElement.style;
    s.setProperty('--bg', t.bg); s.setProperty('--floor', t.high); s.setProperty('--wall', t.wall); s.setProperty('--ink', t.ink);
    document.querySelector('meta[name=theme-color]').content = t.bg;
  }
  const starsHtml = (s) => [0, 1, 2].map((i) => `<i class="star${s && s[i] ? ' on' : ''}"></i>`).join('');

  function show(id) {
    for (const s of ['home', 'level', 'menu']) $(s).hidden = s !== id;
    $('hud').hidden = id === 'home' || id === 'level';
  }

  function load(i) {
    index = i; w = World.create(i); acc = 0;
    Scene3.build(i); theme(i);
    $('gems').innerHTML = w.c.gems.map(() => '<i></i>').join('');
    $('clock').textContent = time(0);
  }

  function home() {
    mode = 'home'; Sound.rolling(0); Sound.rumble(0); wake && wake.release().catch(() => {}); wake = null;
    load(saved.get('last', 0) % World.COURSES.length);
    Scene3.snap(w.c.start.x, w.c.start.y, w.ball.z - 1);
    $('courses').replaceChildren(...World.COURSES.flatMap((c, i) => {
      const head = i === 8 && Object.assign(document.createElement('li'), { className: 'head', textContent: 'Contraptions' });
      const li = document.createElement('li'), b = document.createElement('button'), t = THEMES[c.theme], r = best[c.name];
      b.type = 'button';
      b.style.cssText = `--c-floor:${t.high};--c-side:${t.side};--c-ink:${t.ink}`;
      b.innerHTML = `<b>${c.name}</b><span class="foot"><span aria-label="${r ? r.stars.filter(Boolean).length : 0} of 3 stars">${starsHtml(r && r.stars)}</span><span class="best">${r ? time(r.time) : ''}</span></span>`;
      b.onclick = () => begin(i);
      li.append(b); return head ? [head, li] : [li];
    }));
    show('home');
  }

  // Every round starts by holding the phone level, so the marble never rolls away at once.
  function begin(i) {
    Sound.start(); saved.set('last', i);
    load(i); intro = 1; resuming = false;
    toLevel(); askTilt();
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then((l) => { wake = l; }).catch(() => {}); } catch (e) { /* not offered */ }
  }
  function toLevel() { mode = 'level'; held = 0; waited = 0; $('levelName').textContent = w.c.name; show('level'); }

  async function askTilt() {
    if (Tilt.live() || Tilt.touch() || asking) return;
    asking = true; await Tilt.ask(); asking = false; waited = 0;
  }

  function levelText() {
    const live = Tilt.live(), silent = !live && !Tilt.touch() && !asking && waited > 1.2;
    $('tiltOn').hidden = !silent; $('useTouch').hidden = !silent; $('useAngle').hidden = !live || waited < 1;
    $('levelText').textContent = live ? 'Hold it flat. Centre the bubble to start.'
      : asking ? 'Allow motion so the game can feel you tilt.'
      : silent ? (/Android|iPhone|iPad|Mobile/.test(navigator.userAgent)
        ? (window.claude
          ? 'No tilt signal. The Claude app blocks it, so open this page in Safari or Chrome, then tap Turn on tilt.'
          : 'No tilt signal. Tap Turn on tilt and allow motion. If it was refused before, reload the page or open it in Safari or Chrome.')
        : 'This device has no tilt sensor. Open the page on your phone, or steer by dragging or with the arrow keys.')
      : 'Finding the tilt sensor';
  }

  function play() { mode = 'play'; show('play'); Sound.level(); if (!resuming) note(w.rock ? 'Outrun the boulder' : 'Go', w.rock ? 2.4 : 1); }

  function pause() {
    if (mode !== 'play') return;
    mode = 'pause'; Sound.rolling(0); Sound.rumble(0);
    $('menuTitle').textContent = 'Paused'; $('result').hidden = true; $('options').hidden = false;
    $('menuMain').textContent = 'Resume'; $('again').textContent = 'Restart course'; $('again').hidden = false; show('menu');
  }

  function finish() {
    mode = 'end'; Sound.rolling(0); Sound.rumble(0); Sound.goal(); buzz([30, 50, 30, 50, 90]);
    Scene3.burst(w.ball.x, w.ball.z + 0.5, w.ball.y, '#ffd23e', 40, 6);
    const c = w.c, old = best[c.name], stars = [true, w.time <= c.par, w.got.every(Boolean)];
    const record = !old || w.time < old.time;
    best[c.name] = { time: record ? w.time : old.time, stars: stars.map((s, i) => s || !!(old && old.stars[i])) };
    saved.set('best2', best);   // 'best' held times for the first, flatter courses
    setTimeout(() => {
      if (mode !== 'end') return;
      $('menuTitle').textContent = record && old ? 'New best time' : `${c.name} finished`;
      $('bigTime').textContent = time(w.time);
      $('stars').innerHTML = [
        'Reached the target',
        stars[1] ? `Under ${time(c.par)}` : `Finish under ${time(c.par)}`,
        stars[2] ? 'All 3 gems' : `${w.got.filter(Boolean).length} of 3 gems`,
      ].map((t, i) => `<li><i class="star${stars[i] ? ' on' : ''}"></i>${t}</li>`).join('');
      $('result').hidden = false; $('options').hidden = true;
      $('menuMain').textContent = index + 1 < World.COURSES.length ? `Next: ${World.COURSES[index + 1].name}` : 'Play it again';
      $('again').textContent = 'Try again'; $('again').hidden = index + 1 >= World.COURSES.length;
      show('menu');
    }, 1300);
  }

  function note(text, secs = 1) { $('note').textContent = text; $('note').classList.add('on'); noteTimer = secs; }
  const HINT = {
    cannon: () => (Tilt.live() && !Tilt.touch() ? 'Tilt to aim, tap to fire' : 'Tilt to aim'), catapult: () => 'Tip back, then flick',
    iron: () => 'Iron: smashes crates', paper: () => 'Paper: rides the wind',
  };
  function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* not offered */ } }

  function events() {
    const b = w.ball;
    for (const e of w.events.splice(0)) {
      if (e.type === 'wall') { Sound.wall(e.speed); if (e.speed > 4) buzz(12); if (e.speed > 7) Scene3.shake(0.15); }
      else if (e.type === 'land') { Sound.land(e.speed); if (e.speed > 5) { Scene3.shake(0.2); buzz(20); } }
      else if (e.type === 'clack') { Sound.clack(e.speed); buzz(20); }
      else if (e.type === 'bumper') { Sound.bumper(); Scene3.shake(0.15); buzz(25); }
      else if (e.type === 'gem') {
        Sound.gem(w.got.filter(Boolean).length - 1); buzz(15);
        $('gems').children[w.got.filter(Boolean).length - 1].className = 'on';
        const g = w.c.gems[e.n]; Scene3.burst(g.x, b.z + 0.5, g.y, '#ffd23e');
      } else if (e.type === 'launch') { Sound.launch(); Scene3.shake(0.25); buzz(40); Scene3.burst(b.x, b.z + 0.1, b.y, '#29c3b1', 20, 5); }
      else if (e.type === 'crack') Sound.crack();
      else if (e.type === 'check') { Sound.check(); note('Checkpoint'); Scene3.burst(b.x, b.z + 0.2, b.y, '#fff', 18, 3); }
      else if (e.type === 'fall') { Sound.fall(); buzz(120); }
      else if (e.type === 'respawn') Sound.respawn();
      else if (e.type === 'load') {
        buzz(20); if (e.kind === 'tube') Sound.whoosh(); else Sound.load();
        if (HINT[e.kind] && e.first) note(HINT[e.kind](), 2.4);
        if (e.kind === 'tube' && b.held && b.held.m.next) note('Lean to pick a pipe', 2);
      } else if (e.type === 'fire') { e.kind === 'cannon' ? Sound.cannon() : Sound.launch(); Scene3.shake(0.35); buzz(70); Scene3.burst(b.x, b.z + 0.5, b.y, '#ffe9b8', 26, 6); }
      else if (e.type === 'pop') { Sound.pop(); buzz(15); }
      else if (e.type === 'change') { Sound.change(e.kind); note(HINT[e.kind](), 1.8); buzz(30); Scene3.burst(b.x, b.z + 0.3, b.y, e.kind === 'paper' ? '#ffffff' : '#7c8590', 22, 4); }
      else if (e.type === 'switch') { Sound.swap(w.phase); buzz(25); Scene3.burst(b.x, b.z + 0.1, b.y, w.phase ? '#2f86ff' : '#ff8a24', 16, 4); }
      else if (e.type === 'smash') { const m = w.c.crates[e.n]; Sound.smash(); Scene3.shake(0.15); buzz(30); Scene3.burst(m.x + 0.5, m.z + 0.5, m.y + 0.5, '#b9793f', 18, 5); }
      else if (e.type === 'drum') { Sound.drum(e.high); buzz(e.high ? 45 : 18); }
      else if (e.type === 'squash') { Sound.squash(); Scene3.shake(0.5); buzz(200); }
      else if (e.type === 'goal') finish();
    }
  }

  // A spirit level: the bubble floats to the high side, as a real one does.
  function vial(cv, t, ready) {
    const g = cv.getContext('2d'), n = cv.width, m = n / 2, r = m * 0.94, css = getComputedStyle(document.documentElement);
    const floor = css.getPropertyValue('--floor'), bg = css.getPropertyValue('--bg');
    g.clearRect(0, 0, n, n);
    g.globalAlpha = 0.88; g.fillStyle = bg; g.beginPath(); g.arc(m, m, r, 0, 7); g.fill();
    g.globalAlpha = 1; g.strokeStyle = floor; g.lineWidth = n * 0.022; g.beginPath(); g.arc(m, m, r - n * 0.012, 0, 7); g.stroke();
    const ring = r * 0.36;
    g.beginPath(); g.arc(m, m, ring, 0, 7); g.stroke();
    if (ready > 0) { g.strokeStyle = '#ffd23e'; g.lineWidth = n * 0.04; g.beginPath(); g.arc(m, m, ring, -Math.PI / 2, -Math.PI / 2 + Math.min(1, ready) * Math.PI * 2); g.stroke(); }
    const d = Math.hypot(t.x, t.y), k = (r * 0.7) / Math.max(Tilt.MAX, d);
    g.fillStyle = d < LEVEL_WITHIN ? '#ffd23e' : floor;
    g.beginPath(); g.arc(m - t.x * k, m - t.y * k, r * 0.24, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(m - t.x * k - r * 0.08, m - t.y * k - r * 0.09, r * 0.06, 0, 7); g.fill();
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    const t = Tilt.read();
    let focus = null;
    if (mode === 'level') {
      waited += dt;
      // First look: fly from the target back to the marble, to show how big the course is.
      intro = Math.max(0, intro - dt / 2.2);
      const f = intro * intro * (3 - 2 * intro), c = w.c, z0 = c.start.z;
      if (!resuming) focus = { x: c.start.x + (c.goal.x - c.start.x) * f, y: c.start.y + (c.goal.y - c.start.y) * f, z: z0 + (c.goal.z - z0) * f };
      const ok = Tilt.live() || Tilt.touch();
      held = ok && intro === 0 && Math.hypot(t.x, t.y) < LEVEL_WITHIN ? held + dt : 0;
      levelText(); vial($('bigVial'), t, held / LEVEL_FOR);
      if (held > LEVEL_FOR) play();
    } else if (mode === 'play') {
      acc += dt;
      while (acc >= World.DT && mode === 'play') { acc -= World.DT; World.step(w, t.x, t.y); if (w.events.length) events(); }
      const b = w.ball, tile = World.tileAt(w.c, b.x, b.y);
      Sound.rolling(mode === 'play' && (b.on || (b.held && b.held.kind === 'tube')) ? Math.hypot(b.vx, b.vy) : 0, tile && tile.surf);
      if (w.rock) {   // the boulder is heard and felt before it is seen
        const far = Math.hypot(b.x - w.rock.x, b.y - w.rock.y), moving = w.rock.v > 0.5 && w.rock.s < w.c.boulder.len;
        Sound.rumble(mode === 'play' && moving ? Math.max(0, 1 - far / 16) : 0);
        if (moving && far < 7) Scene3.shake(0.12 * (1 - far / 7));
      }
      $('clock').textContent = time(w.time); vial($('vial'), t, 0);
    }
    if (noteTimer > 0 && (noteTimer -= dt) <= 0) $('note').classList.remove('on');
    if (mode === 'home') focus = { x: w.c.start.x, y: w.c.start.y - 0.4 + Math.sin(now / 4000) * 0.8, z: w.c.start.z };
    Scene3.draw(w, mode === 'pause' || mode === 'end' ? { x: 0, y: 0 } : t, dt, focus);
  }

  // ---------- buttons ----------
  const seg = (id, key, start, apply) => {
    const set = (v) => { apply(+v); saved.set(key, +v); for (const b of $(id).children) b.setAttribute('aria-pressed', String(+b.dataset.v === +v)); };
    for (const b of $(id).children) b.onclick = () => set(b.dataset.v);
    set(saved.get(key, start));
  };
  seg('sens', 'sens', 1, Tilt.setSens);
  seg('sound', 'sound', 1, (v) => Sound.setOn(!!v));
  $('pause').onclick = pause;
  $('tiltOn').onclick = askTilt;
  $('useTouch').onclick = () => Tilt.setTouch(true);
  $('useAngle').onclick = () => { Tilt.setLevel(); };
  $('menuMain').onclick = () => {
    if (mode === 'pause') { resuming = true; toLevel(); Sound.start(); askTilt(); } else begin(index + 1 < World.COURSES.length ? index + 1 : index);
  };
  $('again').onclick = () => begin(index);
  $('toCourses').onclick = () => { $('again').hidden = false; home(); };
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') $('menuMain').click(); }
  });
  // A tap, or the space bar, fires a loaded cannon early. When steering by dragging, the fuse does it.
  $('view').addEventListener('pointerdown', () => { if (mode === 'play' && Tilt.live() && !Tilt.touch()) w.tap = true; });
  addEventListener('keydown', (e) => { if (e.code === 'Space' && mode === 'play') { w.tap = true; e.preventDefault(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('contextmenu', (e) => e.preventDefault());

  home();
  requestAnimationFrame(frame);
  // For tests: look at any course in any state from the console or a headless browser.
  window.DeadLevel = { get world() { return w; }, get mode() { return mode; }, begin, finish };
})();
