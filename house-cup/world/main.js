/* The director. game.js calls window.WORLD; every call is optional and the game plays without it. */
import { THREE, T, rnd, clamp, lerp, ease, tween, pause, runTweens, finishTweens, endTweens, Film, Sparks, glowTex } from './core.js';
import { buildCastle } from './castle.js';
import { buildHall, MOODS, POSES, ORDER, HW } from './hall.js';
import { Patronus, Hat, Snitch, Goblet, makeCup, makeOwls } from './beasts.js';
const root = document.documentElement, { HOUSES, crest } = window.ART, small = Math.min(innerWidth, innerHeight) < 560, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
function start() {
  const cv = document.createElement('canvas'); cv.id = 'world'; cv.setAttribute('aria-hidden', 'true');
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, failIfMajorPerformanceCaveat: !/soft3d/.test(location.search) }); } catch (e) { return; }
  if (!R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) return R.dispose();
  document.body.prepend(cv); const wand = document.createElement('canvas'); wand.id = 'wandlight'; wand.setAttribute('aria-hidden', 'true'); document.body.append(wand);
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const crests = {}; for (const h of ORDER) { const c = document.createElement('canvas'); c.width = c.height = 256; const t = crests[h] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const im = new Image(); im.onload = () => { const g = c.getContext('2d'), k = Math.min(256 / im.width, 256 / im.height), w = im.width * k, q = im.height * k; g.drawImage(im, 128 - w / 2, 128 - q / 2, w, q); t.needsUpdate = true; }; let s = crest(h); const vb = (s.match(/viewBox="([^"]+)"/) || [, '0 0 100 100'])[1].split(' '); s = s.replace(/<svg /, `<svg width="${vb[2] * 3}" height="${vb[3] * 3}" ` + (/xmlns=/.test(s) ? '' : 'xmlns="http://www.w3.org/2000/svg" ')); im.src = 'data:image/svg+xml,' + encodeURIComponent(s); }
  const film = new Film(R), out = buildCastle(small), hall = buildHall(HOUSES, crests), cam = new THREE.PerspectiveCamera(52, 1, .1, 1600), sp = new Sparks(small ? 3400 : 5200), spOut = null; hall.add(sp.mesh, cam);
  const pat = new Patronus(), hat = new Hat(), snitch = new Snitch(), gob = new Goblet(), cup = makeCup(), owls = makeOwls(), foreLight = new THREE.PointLight('#ffd9a8', 0, 14, 1.2); foreLight.position.set(-3, 3, 1); hall.add(pat.g, owls); cam.add(hat.g, snitch.g, gob.g, cup, foreLight);
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: T, k: { value: 0 }, c: { value: new THREE.Color('#ffd27a') } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,k;uniform vec3 c;varying vec2 u;void main(){float r=length(u)*2.,a=atan(u.y,u.x);float s=.5+.5*sin(a*9.+t*.5);s*=.6+.4*sin(a*17.-t*.8);gl_FragColor=vec4(c*k*(s*.55*smoothstep(1.,.1,r)*smoothstep(.0,.25,r)+exp(-r*4.)*.8),1.);}' })); shine.visible = false; cam.add(shine);
  let W = 1, H = 1, q = 1, tanV = 1, where = 'out', roll = 0, shake = 0; const pos = v3(0, 5.6, 17), look = v3(0, 9.4, -40), M = v3(), tmp = v3(), par = { x: 0, y: 0, tx: 0, ty: 0 };
  // give up gracefully: the drawn scenes are still there underneath
  let gone = false; function off() { if (gone) return; gone = true; window.WORLD = null; root.classList.remove('has3d', 'hallside'); cv.remove(); wand.remove(); endTweens(); dispatchEvent(new Event('worldoff')); }
  const LEVELS = [1, .8, .62, .48]; let lvl = 0;
  function size() { W = innerWidth; H = innerHeight; const px = Math.min(devicePixelRatio || 1, 1.75) * LEVELS[lvl], cap = Math.sqrt((small ? 1.15e6 : 2.3e6) * LEVELS[lvl] / (W * H)); q = Math.min(px, cap); R.setPixelRatio(q); R.setSize(W, H, false); film.size(Math.round(W * q), Math.round(H * q), lvl > 1 ? 0 : 4); cam.aspect = W / H; cam.fov = W > H ? 52 : 74; cam.updateProjectionMatrix(); tanV = Math.tan(cam.fov * Math.PI / 360); const h = H * q / 2 / tanV; sp.mesh.material.uniforms.h.value = pat.u.h.value = hall.weather.h.value = h; const d = Math.min(devicePixelRatio || 1, 2); wand.width = W * d; wand.height = H * d; }
  addEventListener('resize', size); size();

  /* ---- placing a 3D thing exactly where the page has a gap for it ---- */
  function at(obj, el, depth, tall, lift = 0, k = 1) { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.height) return false; const unit = 2 * depth * tanV / H; obj.position.set((r.left + r.width / 2 - W / 2) * unit, -(r.top + r.height / 2 - H / 2) * unit, -depth); obj.scale.setScalar(r.height * unit / tall * k); obj.position.y -= tall / 2 * obj.scale.y - lift * obj.scale.y; return true; }
  const screenOf = p => { tmp.copy(p).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); return { x: (tmp.x * .5 + .5) * W, y: (-tmp.y * .5 + .5) * H }; };
  const fore = (x, y, d) => cam.localToWorld(v3(x * d * tanV * cam.aspect, y * d * tanV, -d)); // x and y from -1 to 1 across the screen

  /* ---- moods ---- */
  let mood = MOODS.base, moodRun = 0; const col = c => new THREE.Color(c), S = hall.sky.u;
  function setMood(name, sec = 1.6) {
    const m = MOODS[name] || MOODS.base; mood = m; const id = ++moodRun, a = { top: S.top.value.clone(), mid: S.mid.value.clone(), low: S.low.value.clone(), warm: hall.lights.warm[0].color.clone(), fl: hall.candles.cold.value.clone(), cloud: S.cloud.value, stars: S.stars.value, moon: S.moonK.value, tint: hall.glass.tint.value.clone(), hemi: hall.lights.hemi.color.clone() }, b = { top: col(m.top), mid: col(m.mid), low: col(m.low), warm: col(m.warm), tint: col(m.mid).lerp(col(m.low), .55).multiplyScalar(1.5), hemi: col(m.low).lerp(col(m.mid), .4), fl: col(m.warm).lerp(col('#ffb04a'), m === MOODS.goblet || m === MOODS.dark ? .1 : .55) };
    const wx = m.wx, w = hall.weather; if (wx) { w.col.value.set(wx.col); w.size.value = wx.size; w.sway.value = wx.sway; w.blink.value = wx.blink || 0; hall.rate = wx.v; } const amt0 = 0;
    return tween(sec, k => { if (id !== moodRun) return; S.top.value.lerpColors(a.top, b.top, k); S.mid.value.lerpColors(a.mid, b.mid, k); S.low.value.lerpColors(a.low, b.low, k); hall.lights.warm.forEach(l => l.color.lerpColors(a.warm, b.warm, k)); hall.candles.cold.value.lerpColors(a.fl, b.fl, k); hall.glass.tint.value.lerpColors(a.tint, b.tint, k); hall.lights.hemi.color.lerpColors(a.hemi, b.hemi, k); S.cloud.value = lerp(a.cloud, m.cloud, k); S.stars.value = lerp(a.stars, m.stars, k); S.moonK.value = lerp(a.moon, m.moon, k); w.amt.value = lerp(amt0, wx ? wx.amt : 0, k); });
  }
  let camRun = 0; const pull = { pos: v3(), look: v3() };
  function moveTo(i, sec = 1.8, e = ease.io, rush = 0) { const [p, l] = POSES[i], id = ++camRun, a = pos.clone(), b = look.clone(), P = v3(...p), L = v3(...l); if (W < H) { P.x *= .5; L.x *= .5; } return tween(sec, (k, raw) => { if (id !== camRun) return; pos.lerpVectors(a, P, k); look.lerpVectors(b, L, k); if (rush) film.u.rush.value = Math.sin(Math.PI * raw) * rush; }, e); }
  const flash = (c, a = .8, sec = .7) => { const f = film.u.flash.value, k = col(c); f.set(k.r, k.g, k.b, a); return tween(sec, x => f.w = a * (1 - x), ease.out); };
  const cheer = (h, sec = 3.4) => { const i = ORDER.indexOf(h), v = hall.crowd.cheer.value, set = k => v.setComponent(i, k); tween(.35, k => set(k)); return tween(.8, k => set(1 - k), ease.io, sec); };

  /* ---- the show ---- */
  let act = 0, skipping = false; const alive = id => id === act;
  const W0 = window.WORLD = {
    on: true, fps: 0, lvl: () => lvl,
    skip() { finishTweens(); skipping = true; setTimeout(() => skipping = false, 60); },
    async gate() { act++; root.classList.remove('hallside'); where = 'out'; gob.g.visible = cup.visible = hat.g.visible = snitch.g.visible = shine.visible = false; film.u.frost.value = 0; const up = W > H ? 57 : 52, far = W > H ? 0 : 60; const id = ++camRun, P0 = v3(-30, 8, 172 + far), P1 = v3(18, 10, 146 + far); pos.copy(P0); look.set(4, up, -10); film.u.dim.value = 1; tween(1.6, k => film.u.dim.value = 1 - k); drift = t0 => { if (id !== camRun) return; const k = .5 - .5 * Math.cos((T.value - t0) * .05); pos.lerpVectors(P0, P1, k); look.set(4 + k * 4, up, -10); }; driftAt = T.value; },
    async fly() { // over the lake, through the doors, into the Hall
      const id = ++act, c = ++camRun; drift = null; const path = new THREE.CatmullRomCurve3([pos.clone(), v3(-18, 4.2, 112), v3(-3, 3, 78), v3(-9, 7, 52), v3(-5, 15.4, 34), v3(-5, 15.6, 17)]), L0 = look.clone(), door = v3(-5, 15.8, 14), l = v3();
      await tween(3.9, (k, raw) => { if (c !== camRun) return; path.getPointAt(clamp(k), pos); const j = clamp(raw * 2.1 - .5), s = j * j * (3 - 2 * j); look.lerpVectors(L0, door, s); roll = Math.sin(raw * Math.PI * 2) * .09; film.u.rush.value = Math.pow(raw, 2) * .9; const f = film.u.flash.value; f.set(1, .74, .36, Math.pow(clamp((raw - .86) / .14), 2)); }, k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      if (!alive(id)) return; W0.inside(); pos.set(0, 9, 25); look.set(0, 11, -60); hall.candles.snuff.value = 0; hall.candles.wave.value = 1; flash('#ffd9a0', 1, .8); film.u.rush.value = .9; tween(1.6, k => film.u.rush.value = .9 * (1 - k), ease.out); tween(2.4, k => hall.candles.snuff.value = k, ease.sine); const s = moveTo(0, 3.2, ease.out); await Promise.race([s, pause(1.25)]);
    },
    inside(name = 'base') { where = 'in'; drift = null; roll = 0; film.u.dim.value = 0; root.classList.add('hallside'); setMood(name, .01); hall.candles.snuff.value = 1; },
    screen(s, room) { // called on every change of screen
      if (s === 'gate') return where === 'out' && drift ? 0 : W0.gate(); if (where === 'out') { W0.inside(); act++; const [p, l] = POSES[0]; pos.set(...p); look.set(...l); }
      pat.g.visible = owls.visible = false; if (s !== 'sorting') { hat.g.visible = false; hatOn = 0; } if (s !== 'goblet') gob.g.visible = false; if (s !== 'feast') { cup.visible = shine.visible = false; party = 0; } if (s !== 'question') { snitch.g.visible = false; hunting = null; }
      if (s === 'sorting') { hatOn = 1; hatK = 1; hatY = 0; hat.g.visible = true; hall.dress(ORDER); setMood('base'); moveTo(0, 2); } if (s === 'map') { setMood('base'); moveTo(3, 1.8); }
      if (s === 'question') { setMood(room, 1.8); moveTo((MOODS[room] || MOODS.base).pose, 1.9, ease.out, .7); }
      if (s === 'goblet') { if (!gob.g.visible) { gob.u.red.value = 0; gob.u.power.value = 0; tween(2, k => gob.u.power.value = k, ease.out, .5); setMood('goblet', 2.2); moveTo(7, 2.6, ease.io, .8); } gob.g.visible = true; }
    },
    /* a seal bursts and light pours out of it */
    burst(x, y) { const p = fore(x / W * 2 - 1, 1 - y / H * 2, 7); sp.burst(p, ['#ffcf70', '#ff8a3a', '#fff0c0'], 150, 9, { size: .16, life: 1.3, g: 4 }); flash('#ffb050', .14, .5); shake = .16; },
    revelio(el) { // gold dust spirals round the letter
      const r = el && el.getBoundingClientRect(), hx = r ? r.width / W : .5, hy = r ? r.height / H : .6, cx = r ? (r.left + r.width / 2) / W * 2 - 1 : 0, cy = r ? 1 - (r.top + r.height / 2) / H * 2 : 0; flash('#ffd27a', .14, .9); const p = v3(), prev = v3();
      return tween(1.5, (k, raw) => { for (let i = 0; i < 9; i++) { const a = raw * 12 + i / 9 * 6.283, s = 1.06 + .08 * Math.sin(raw * 9 + i); p.copy(fore(cx + Math.cos(a) * hx * s, cy + Math.sin(a) * hy * s, 8)); sp.add(p.x, p.y, p.z, rnd(-.6, .6), rnd(-.2, 1), rnd(-.6, .6), i % 3 ? '#ffc95e' : '#fff3cf', rnd(.1, .26), rnd(.5, 1.3), .5, 1.4, .5); } }, ease.lin);
    },
    async patronus(h) { // the house's animal gallops down the Hall and bursts into points
      const id = ++act, u = pat.u, H0 = HOUSES[h], c = h === 'g' ? '#ff9a58' : H0.gem, side = rnd() < .5 ? -1 : 1, fly = h === 'r' ? 1 : 0, sn = h === 's' ? 1 : 0, big = { g: 2.5, h: 2.7, r: 2.7, s: 2.1 }[h] * (W < H ? .55 : 1); pat.show(h, c); u.k.value = 0; setMood('base', .8); moveTo(0, 1, ease.out); cheer(h, 3); tween(.5, k => hall.lights.warm.forEach(l => l.intensity = 340 * (1 - .62 * k)));
      const w = W < H ? .42 : 1, path = new THREE.CatmullRomCurve3([v3(side * 3, 14 + fly * 4, -80), v3(-side * 4, 7 + fly * 5, -52), v3(-side * 10 * w, 5 + fly * 4, -26), v3(-side * 9.5 * w, 4.7 + fly * 2.4, -9), v3(-side * 3 * w, 4.6 + fly * 2.2, -2.5), v3(side * 3.6 * w, 5.2 + fly * 1.6, -2.6), v3(side * 8.4 * w, 7.4 + fly * .8, -6)]), p = v3(), n = v3(); u.k.value = 1;
      await tween(2.9, (k, raw) => { path.getPointAt(clamp(k), p); path.getPointAt(clamp(k + .012), n); pat.g.position.copy(p); if (k < .985) { pat.g.lookAt(n.x, lerp(p.y, n.y, .55), n.z); } pat.g.scale.setScalar(big); u.k.value = clamp(raw * 5) * 1.15; pat.pose(raw * (h === 'h' ? 46 : fly ? 40 : 34)); for (let i = 0; i < 7; i++) sp.add(p.x + rnd(-1, 1) * big * .5, p.y + rnd(0, 2) * big * .6, p.z + rnd(-1, 1) * big, rnd(-.5, .5), rnd(-.4, .8), rnd(-3, 0), i % 3 ? '#8cc4ff' : c, rnd(.1, .34), rnd(.5, 1.3), .5, 1, .6); }, k => 1.32 * k - .32 * k * k);
      if (!alive(id)) return; const e = pat.g.position.clone(); e.y += 2; sp.burst(e, ['#9fc4e8', '#5a98e0', c, c, H0.b], 420, 15, { size: .22, life: 2.2, g: 5, drag: 1.7 }); flash(c, .03, .8); shake = .12; tween(.5, k => hall.lights.warm.forEach(l => l.intensity = 340 * (.38 + .62 * k)));
      tween(.9, k => { u.melt.value = k; pat.pose(34); }, ease.out).then(() => { if (alive(id)) pat.g.visible = false; }); await pause(.3);
    },
    async nobody() { // the candles go out one after another; frost creeps in
      const id = ++act; const f = film.u.frost, c = hall.candles; c.wave.value = 0; setMood('dark', .9); moveTo(0, 1.1, ease.out); hall.lights.warm.forEach((l, i) => tween(.3, k => l.intensity = 340 * (1 - k * .9), ease.lin, .8 - i * .2)); tween(1, k => c.snuff.value = 1 - k, ease.lin); tween(1.5, k => f.value = k, ease.io, .2); tween(1, k => hall.crowd.warm.value = 1 - k * .75); await pause(1.9);
      if (!alive(id)) { f.value = 0; } c.wave.value = 1; setMood('base', 1.4); tween(1.3, k => c.snuff.value = k, ease.lin); tween(1.1, k => f.value = 1 - k); tween(1.2, k => { hall.crowd.warm.value = .25 + k * .75; hall.lights.warm.forEach(l => l.intensity = 340 * (.1 + .9 * k)); }); await pause(.6);
    },
    miss() { film.u.frost.value = .8; tween(1.4, k => film.u.frost.value = .8 * (1 - k), ease.io, .15); shake = .1; },
    right(x, y) { sp.burst(fore(x / W * 2 - 1, 1 - y / H * 2, 9), ['#ffd76a', '#fff4cc', '#8dffb8'], 220, 12, { size: .2, life: 1.7 }); flash('#ffe08a', .12, .7); },
    async owl() { const id = ++act; owls.visible = true; const start = owls.list.map((o, i) => [v3(rnd(-9, 9), rnd(11, 17), -46 - i * 3), v3(rnd(-6, 6), rnd(8, 11), -14 - i * 2), v3((i % 2 ? 1 : -1) * (i ? rnd(1.5, 5) : .3), i ? rnd(5.5, 9) : 6.6, 11), v3((i % 2 ? 1 : -1) * 6, 13, 26)]), cs = start.map(a => new THREE.CatmullRomCurve3(a)), n = v3(); foreLight.intensity = 2.5; await tween(2.1, k => owls.list.forEach((o, i) => { const j = clamp(k * 1.25 - i * .045); cs[i].getPointAt(j, o.position); cs[i].getPointAt(clamp(j + .02), n); if (j < .97) o.lookAt(n); const f = Math.sin(T.value * 15 + o.p) * .75; o.l.rotation.z = f; o.r.rotation.z = -f; if (rnd() < .12) sp.add(o.position.x, o.position.y, o.position.z, rnd(-.4, .4), -.4, rnd(-.4, .4), '#a89878', .16, 2, .3, 1); }), ease.lin); foreLight.intensity = 0; if (alive(id)) owls.visible = false; },
    hunt(btn) { snitch.g.visible = true; hunting = { btn, seed: rnd(99), t: 0, x: 0, y: 0 }; },
    caught() { hunting = null; if (snitch.g.visible) { const p = snitch.g.getWorldPosition(v3()); sp.burst(p, ['#ffcf4a', '#fff3c0', '#ff9a2a'], 460, 13, { size: .26, life: 2, g: 4 }); flash('#ffdf9a', .22, .9); shake = .2; } snitch.g.visible = false; },
    fled() { hunting = null; snitch.g.visible = false; },
    felix() { let n = 0; tween(1.7, k => { for (let i = 0; i < 10; i++) { const p = fore(rnd(-1, 1), 1.15, rnd(6, 10)); sp.add(p.x, p.y, p.z, rnd(-.3, .3), -rnd(1, 4), 0, i % 2 ? '#ffc42e' : '#fff1b0', rnd(.08, .2), rnd(1, 2), 1.2, .4, .5); } }, ease.lin); flash('#ffcf6a', .12, 1.2); },
    vanish() { flash('#b9a0ff', .1, .6); },
    /* the Hat: comes down out of the dark, talks, and the Hall turns the house's color */
    hatIn() { act++; hat.g.visible = true; hatOn = 1; hat.brow = 0; setMood('restricted', .8); hall.lights.warm.forEach(l => l.intensity = 150); foreLight.intensity = 0; return tween(1.1, k => { hatY = (1 - k) * 1.5; hatK = k; }, ease.out); },
    hatTalk(sec) { tween(.2, k => { hat.talk = k; hat.brow = k; }); return tween(.25, k => { hat.talk = 1 - k; }, ease.lin, sec); },
    house(h) { const c = HOUSES[h]; hall.dress([h]); hall.lights.warm.forEach(l => { l.color.set(c.gem); tween(.4, k => l.intensity = 150 + 560 * k, ease.out); }); hall.candles.cold.value.set(c.gem).lerp(col('#ffd9a0'), .25); cheer(h, 1.4); flash(c.gem, .12, .8); shake = .16; hat.g.visible = false; for (const x of [-.75, .75]) sp.burst(fore(x, -.2, 10), [c.a, c.b, c.gem, '#fff2cc'], 170, 13, { size: .26, life: 2, g: 6 }); },
    hatOut() { hatOn = 1; hat.g.visible = true; hatK = 1; hatY = 0; hall.dress(ORDER); hall.lights.warm.forEach(l => { const a = l.intensity; tween(.8, k => l.intensity = lerp(a, 340, k)); }); setMood('base', 1); },
    names(colors) { // slips of parchment spiral into the flames, which turn red
      const n = colors.length, slips = colors.map((c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .42), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); gob.g.add(m); return m; }); slips.forEach((m, i) => { const r = 2.6, a0 = i / n * 6.283; tween(.95, k => { const a = a0 + k * 7, d = r * (1 - k); m.position.set(Math.cos(a) * d, 4 + 3 * Math.sin(k * Math.PI) - 1.1 * k, Math.sin(a) * d + .4); m.rotation.set(k * 9, k * 7, 0); }, ease.in, i * .24).then(() => { gob.g.remove(m); const p = gob.g.localToWorld(v3(0, 3.9, 0)); sp.burst(p, ['#ff5a1e', '#ffb03a', colors[i]], 110, 5, { size: .14, life: 1.2, g: -2.5 }); shake = .1; }); });
      tween(.5, k => { gob.u.red.value = k; gob.u.power.value = 1 + k * .7; }, ease.out, .85); setTimeout(() => flash('#ff5a1e', .1, 1), 1000); return tween(1.3, k => { gob.u.red.value = 1 - k; gob.u.power.value = 1.7 - .7 * k; }, ease.io, 1.9 + n * .1);
    },
    feast(hs) { act++; setMood('feast', 1.2); hall.dress(hs); moveTo(8, 2.6, ease.out, .5); hall.banners.forEach((b, i) => { b.material.uniforms.drop.value = 0; tween(1.1, k => b.material.uniforms.drop.value = k + Math.sin(k * Math.PI) * .12, ease.out, .25 + Math.floor(i / 2) * .13); }); hs.forEach(h => cheer(h, 26)); const c = HOUSES[hs[0]]; cup.ribbon.color.set(c.gem); shine.material.uniforms.c.value.set('#ffcf7a').lerp(col(c.gem), .3); cup.visible = shine.visible = true; cupUp = 0; tween(2.2, k => cupUp = k, ease.out, .5); party = 1; partyHouses = hs; rocket = .5; },
    clear() { finishTweens(); }
  };
  let drift = null, driftAt = 0, hunting = null, hatOn = 0, hatY = 0, hatK = 0, chat = 6, party = 0, partyHouses = ['g'], rocket = 0, cupUp = 0;
  const shells = [];
  function fireworks(dt) {
    rocket -= dt; if (rocket < 0) { rocket = rnd(.35, .95); shells.push({ p: v3(rnd(-11, 11) * (W < H ? .5 : 1), 4, rnd(-34, -12)), v: rnd(15, 19), t: rnd(.75, 1), h: partyHouses[Math.random() * partyHouses.length | 0] }); }
    for (let i = shells.length - 1; i >= 0; i--) { const s = shells[i]; s.t -= dt; s.p.y += s.v * dt; s.v -= 7 * dt; sp.add(s.p.x, s.p.y, s.p.z, rnd(-.4, .4), -1.5, rnd(-.4, .4), '#ffc870', .3, .5, 1, 1, .5); if (s.t < 0) { shells.splice(i, 1); const c = HOUSES[s.h]; sp.burst(s.p, [c.gem, c.gem, '#fff2cc', c.b], 230, rnd(8, 13), { size: .42, life: 2, g: 2.2, drag: 1.5 }); hall.sky.u.flash.value = .22; W0.boom && W0.boom(); } }
    if (rnd() < dt * 60) { const c = HOUSES[partyHouses[0]], p = fore(rnd(-1.1, 1.1), 1.15, rnd(5, 14)); sp.add(p.x, p.y, p.z, rnd(-.7, .7), -rnd(.6, 1.8), rnd(-.5, .5), [c.gem, '#ffd98a', c.b][Math.random() * 3 | 0], rnd(.07, .15), 5, .5, .6, .8); }
  }

  /* ---- wandlight follows the finger ---- */
  const trail = [], g2 = wand.getContext('2d'); let mouse = null, drew = false;
  addEventListener('pointermove', e => { par.tx = e.clientX / W * 2 - 1; par.ty = e.clientY / H * 2 - 1; const n = mouse ? Math.min(5, Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) / 9) : 1; for (let i = 0; i < n; i++) trail.push({ x: lerp(mouse ? mouse.x : e.clientX, e.clientX, i / n), y: lerp(mouse ? mouse.y : e.clientY, e.clientY, i / n), vx: rnd(-14, 14), vy: rnd(-6, 26), l: 1, s: rnd(2, 7) }); mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('pointerdown', e => { mouse = { x: e.clientX, y: e.clientY }; for (let i = 0; i < 16; i++) { const a = rnd(6.28), s = rnd(30, 150); trail.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, s: rnd(3, 8) }); } }, { passive: true });
  const glow2 = glowTex.image, gold2 = document.createElement('canvas'); gold2.width = gold2.height = 64; { const g = gold2.getContext('2d'); g.drawImage(glow2, 0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffd98a'; g.fillRect(0, 0, 64, 64); }
  function wandlight(dt) { if (!trail.length) { if (drew) { g2.clearRect(0, 0, wand.width, wand.height); drew = false; } return; } const d = wand.width / W; g2.setTransform(d, 0, 0, d, 0, 0); g2.clearRect(0, 0, W, H); g2.globalCompositeOperation = 'lighter'; if (trail.length > 160) trail.splice(0, trail.length - 160); for (let i = trail.length - 1; i >= 0; i--) { const p = trail[i]; p.l -= dt * 1.7; if (p.l <= 0) { trail.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const s = p.s * 4 * p.l; g2.globalAlpha = p.l * .8; g2.drawImage(gold2, p.x - s / 2, p.y - s / 2, s, s); } g2.globalAlpha = 1; drew = true; }

  /* ---- every frame ---- */
  let last = performance.now(), slow = 0, seen = 0, acc = 0, thunder = 5, skipFrame = false;
  function frame(now) {
    if (gone) return; requestAnimationFrame(frame); if (document.hidden || held) { last = now; return; }
    const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw);
    if (raw < .3) { seen++; acc += raw; if (seen === 50) { W0.fps = Math.round(50 / acc); if (acc / 50 > .027) slow++; else slow = Math.max(0, slow - 1); if (slow >= 2 && lvl < LEVELS.length - 1) { lvl++; slow = 0; size(); } else if (slow >= 3 && acc / 50 > .055) return off(); seen = acc = 0; } }
    advance(dt, true);
  }
  let held = false;
  function advance(dt, show) {
    T.value += dt; const t = T.value; runTweens(dt); if (drift) drift(driftAt); par.x += (par.tx - par.x) * dt * 2; par.y += (par.ty - par.y) * dt * 2; shake = Math.max(0, shake - dt * .35);
    const k = where === 'in' ? 1 : 1.6; cam.position.set(pos.x + Math.sin(t * .23) * .5 * k + par.x * .5 * k + rnd(-1, 1) * shake, pos.y + Math.sin(t * .31) * .22 * k - par.y * .3 * k + rnd(-1, 1) * shake, pos.z + Math.sin(t * .17) * .5); M.copy(look); M.x += Math.sin(t * .19) * 1.1 + par.x * 1.6; M.y += Math.sin(t * .27) * .5 - par.y; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(M); cam.updateMatrixWorld();
    if (where === 'in') {
      hall.tick(t, dt); hall.weather.fall.value += (hall.rate || 0) * dt; if (hall.weather.fall.value > 1e5) hall.weather.fall.value = 0; S.flash.value = Math.max(0, S.flash.value - dt * 1.6); if (mood.storm && (thunder -= dt) < 0) { thunder = rnd(3.5, 9); S.flash.value = rnd(.6, 1); setTimeout(() => S.flash.value = .7, 130); W0.thunder && W0.thunder(); }
      if (hatOn && hat.g.visible) { if ((chat -= dt) < 0 && !hat.talk) { chat = rnd(7, 13); W0.hatTalk(rnd(.8, 2)); } const el = document.querySelector('.hatshow .big') || document.querySelector('.hatbox'); at(hat.g, el, 10, 3.2, hatY * 2 + (document.querySelector('.hatshow') ? .35 : 0)); hat.key.intensity = (el && el.className === 'hatbox' ? 26 : 17) * hatK * Math.pow(hat.g.scale.y, 1.4); hat.rim.intensity = 34 * hatK * Math.pow(hat.g.scale.y, 1.4); hat.g.rotation.set(.06 + Math.sin(t * 1.1) * .03, Math.sin(t * .7) * .16, Math.sin(t * .9) * .04); hat.update(t); }
      if (gob.g.visible) { gob.g.visible = at(gob.g, document.querySelector('.gob'), 13, 6.6) || document.querySelector('.gob') !== null; gob.update(t); if (rnd() < dt * 26) { const p = gob.g.localToWorld(v3(rnd(-.6, .6), 3.6, rnd(-.4, .4))), r = gob.u.red.value > .4; sp.add(p.x, p.y, p.z, rnd(-.5, .5), rnd(1, 2.6), rnd(-.4, .4), r ? '#ff8a2a' : '#5fb4ff', rnd(.05, .13), rnd(.9, 2), -.5, .7, .6); } }
      if (cup.visible) { const el = document.querySelector('.feast .glow'); if (at(cup, el, 11, 3.5, 0, .96)) { cup.rotation.set(.12, t * .7, 0); shine.position.copy(cup.position); shine.position.y += 1.9 * cup.scale.y; shine.position.z -= 1.4; shine.scale.setScalar(cup.scale.y * 11); cup.position.y -= (1 - cupUp) * 9; shine.material.uniforms.k.value = cupUp * .8; } }
      if (hunting) { const n = hunting; n.t += dt; const s = n.t * 1.05 + n.seed, dart = Math.pow(Math.max(0, Math.sin(n.t * 1.9)), 6), x = Math.sin(s * 1.3) * .5 + Math.sin(s * 2.9 + 1) * .27, y = Math.sin(s * 1.9 + 2) * .32 + Math.sin(s * 3.7) * .14 - .16, r = W > H ? .8 : .94, d = 7 + Math.sin(s * 1.1) * 1.6; n.x += (x * r - .06 * (W > H) - n.x) * dt * (5 + dart * 9); n.y += (y - n.y) * dt * (5 + dart * 9); const o = snitch.g, ox = o.position.x; o.position.set(n.x * d * tanV * cam.aspect, n.y * d * tanV, -d); o.scale.setScalar(W > H ? .62 : .5); o.rotation.z = clamp((ox - o.position.x) / dt * .05, -.6, .6); o.rotation.y = Math.sin(t * 2) * .4; snitch.update(t); o.updateWorldMatrix(true, false); const p = o.getWorldPosition(v3()), c = screenOf(p); for (let i = 0; i < 3; i++) sp.add(p.x + rnd(-.1, .1), p.y + rnd(-.1, .1), p.z, rnd(-.2, .2), rnd(-.5, .1), rnd(-.2, .2), i ? '#ffc23a' : '#fff0b8', rnd(.07, .2), rnd(.5, 1.3), .6, 1, .5); if (n.btn.isConnected) { const f = parseFloat(getComputedStyle(root).getPropertyValue('--s')) || 1, bw = n.btn.offsetWidth, bh = n.btn.offsetHeight; n.btn.style.transform = `translate(${c.x / f - bw / 2}px,${c.y / f - bh / 2}px)`; } else hunting = null; }
      if (party) fireworks(dt); sp.update(dt);
    } else out.tick(t, dt);
    if (show) { film.render(where === 'in' ? hall : out, cam); wandlight(dt); }
  }
  cv.addEventListener('webglcontextlost', off);
  // draw both scenes once now, so nothing hitches when the doors open
  try { R.compile(out, cam); R.compile(hall, cam); film.render(hall, cam); pat.show('g', '#fff'); hat.g.visible = snitch.g.visible = gob.g.visible = cup.visible = owls.visible = true; pat.pose(0); film.render(hall, cam); pat.g.visible = hat.g.visible = snitch.g.visible = gob.g.visible = cup.visible = owls.visible = false; } catch (e) { console.error(e); cv.remove(); window.WORLD = null; return; }
  if (/debug3d/.test(location.search)) window.W3 = { hold(v) { held = v; }, async step(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) { advance(1 / 60, i === n - 1); await 0; await 0; await 0; await 0; } }, cup, snitch, THREE, hall, out, cam, pos, look, pat, sp, film, hat, gob, T, R, setMood, moveTo };
  root.classList.add('has3d'); W0.gate(); requestAnimationFrame(frame); dispatchEvent(new Event('world'));
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && window.ART) try { start(); } catch (e) { console.error(e); window.WORLD = null; root.classList.remove('has3d'); const c = document.getElementById('world'); if (c) c.remove(); }
