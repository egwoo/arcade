// The bucket and everything that falls into it. One canvas covers the whole game, so a spill lands on the keys too.
// World units match the scene: 390 wide, counter top at y = 300.
const POP = (() => {
  const R = 5.3, FULL = 322, TOP = 118, LINE = 140, BOT = 298, CX = 128;   // FULL = kernels that reach the red line
  const half = y => 76 + (BOT - y) * 0.155;                                 // bucket half-width at height y
  const TINTS = ['#ffe9a8', '#f7b04a', '#ff9db0', '#9fdcf0', '#c6e38a', '#d9b3f0', '#ffcf5c', '#f58f6c', '#fff6dc'];
  let cv, g, W = 390, H = 600, s = 1, ox = 0, oy = 0, dpr = 1, ps = [], queue = [], sprites = [], awake = 0, bust = false, hop = 0, hopV = 0, last = 0, cost = 0, onPop = () => {}, head = new Int32Array(0), nextIn = new Int32Array(0);

  function sprite(tint) {
    return [0, 1, 2].map(k => {
      const c = document.createElement('canvas'), z = 44; c.width = c.height = z;
      const x = c.getContext('2d'), blobs = [[[-6, -4, 9], [6, -6, 8.5], [7, 6, 8], [-5, 7, 8.5]], [[0, -8, 9], [-8, 4, 8.5], [8, 5, 8.5], [0, 2, 8]], [[-7, -2, 8.5], [3, -8, 8], [8, 2, 8.5], [-1, 8, 9]]][k];
      x.translate(z / 2, z / 2);
      x.fillStyle = '#9b4f16'; for (const [a, b, r] of blobs) { x.beginPath(); x.arc(a, b, r + 1.6, 0, 7); x.fill(); }
      x.fillStyle = tint; for (const [a, b, r] of blobs) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.65)'; for (const [a, b, r] of blobs.slice(0, 3)) { x.beginPath(); x.arc(a - 2, b - 2.5, r * .5, 0, 7); x.fill(); }
      x.fillStyle = '#c9762a'; x.beginPath(); x.ellipse(0, 1, 3.4, 2.2, k, 0, 7); x.fill();
      return c;
    });
  }
  function init(canvas) { cv = canvas; g = cv.getContext('2d'); sprites = TINTS.map(sprite); requestAnimationFrame(frame); }
  function fit(w, h, scale, x, y) { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; W = w; H = h; s = scale; ox = x; oy = y; awake = 60; }
  function reset() { ps = []; queue = []; bust = false; awake = 60; }

  // Pour n kernels in one colour over roughly `ms`. Resolves when they have landed.
  function pour(n, tint, ms) {
    return new Promise(done => {
      for (let i = 0; i < n; i++) queue.push({ at: performance.now() + ms * i / Math.max(1, n), tint });
      queue.sort((a, b) => a.at - b.at);
      setTimeout(done, ms + 520);
    });
  }
  // Too much. Everything leaves the bucket.
  function burst() {
    bust = true; hopV = -260;
    for (const p of ps) if (p.y > TOP - 30) { const up = 260 + Math.random() * 620; p.free = true; p.vx = (Math.random() - .5) * 560; p.vy = -up; }
    for (let i = 0; i < 200; i++) {
      const y = TOP + Math.random() * 60;
      ps.push({ x: CX + (Math.random() - .5) * 150, y, vx: (Math.random() - .5) * 640, vy: -250 - Math.random() * 760, a: Math.random() * 6, w: (Math.random() - .5) * 14, t: i % TINTS.length, k: i % 3, free: true, z: 1 + Math.random() * .5 });
    }
    awake = 400;
  }
  // Instantly fill, for the title screen: list of [count, tint].
  function fillNow(layers) {
    reset();
    let n = 0; const total = layers.reduce((a, l) => a + l[0], 0);
    for (const [c, tint] of layers) for (let i = 0; i < c; i++, n++) {
      const y = BOT - 6 - n / total * (total / FULL) * (BOT - LINE), h = half(y) - R;
      ps.push(mk(CX + (Math.random() * 2 - 1) * h, y, 0, 0, tint));
    }
    for (let i = 0; i < 260; i++) step(1 / 90);
    awake = 30;
  }
  const mk = (x, y, vx, vy, t) => ({ x, y, vx, vy, t: t % TINTS.length, k: Math.random() * 3 | 0, a: Math.random() * 6, w: (Math.random() - .5) * 8, z: 1 });

  function step(dt) {
    const floor = (H - oy) / s - 5, left = -ox / s + 4, right = (W - ox) / s - 4;
    for (const p of ps) { p.vy += 1150 * dt; p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; }
    // Bin once per step, then let neighbours push each other apart.
    const c = R * 2, gw = Math.ceil((right - left) / c) + 3, gh = Math.ceil((floor + 700) / c) + 3, size = gw * gh;
    if (head.length < size) head = new Int32Array(size);
    head.fill(-1, 0, size); if (nextIn.length < ps.length) nextIn = new Int32Array(ps.length + 400);
    for (let i = 0; i < ps.length; i++) { const p = ps[i]; p.c = -1; if (p.free && !p.low || p.still) continue; const gx = Math.max(0, Math.min(gw - 1, ((p.x - left) / c | 0) + 1)), gy = Math.max(0, Math.min(gh - 1, ((p.y + 700) / c | 0) + 1)); p.c = gy * gw + gx; nextIn[i] = head[p.c]; head[p.c] = i; }
    const m = R * 1.86, m2 = m * m;
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]; if (p.c < 0) continue;
        for (let o = 0; o < 9; o++) {
          const cell = p.c + (o / 3 | 0) * gw - gw + o % 3 - 1; if (cell < 0 || cell >= size) continue;
          for (let j = head[cell]; j >= 0; j = nextIn[j]) if (j > i) {
            const q = ps[j]; let dx = q.x - p.x, dy = q.y - p.y, d = dx * dx + dy * dy;
            if (d < m2) { d = Math.sqrt(d) || .01; const f = (m - d) / d * .46; dx *= f; dy *= f; p.x -= dx; p.y -= dy; q.x += dx; q.y += dy; }
          }
        }
      }
      for (const p of ps) {
        if (p.free) {
          if (p.y > floor) { p.y = floor; p.low = true; }
          if (p.x < left) { p.x = left; if (!p.low) p.px = p.x + (p.x - p.px) * .4; } if (p.x > right) { p.x = right; }
        } else if (p.y > TOP - 4) {
          if (p.y > BOT - R) p.y = BOT - R;
          const h = half(p.y) - R; if (p.x < CX - h) p.x = CX - h; if (p.x > CX + h) p.x = CX + h;
        }
      }
    }
    for (const p of ps) {
      p.vx = (p.x - p.px) / dt * .985; p.vy = (p.y - p.py) / dt * .985;
      const v = Math.hypot(p.vx, p.vy), m = p.free ? 1100 : 560; if (v > m) { p.vx *= m / v; p.vy *= m / v; }
      if (v < 9) { p.vx *= .5; p.vy *= .5; } else if (v > 40) p.a += p.w * dt;
    }
  }
  function kernel(p) { const z = R * 3.05 * p.z; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.drawImage(sprites[p.t][p.k], -z / 2, -z / 2, z, z); g.restore(); }
  function bucketPath(a, b) { g.beginPath(); g.moveTo(CX - half(a), a); g.lineTo(CX + half(a), a); g.lineTo(CX + half(b), b); g.lineTo(CX - half(b), b); g.closePath(); }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.translate(ox, oy); g.scale(s, s);
    g.save(); g.translate(0, hop);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(CX + 8, BOT + 3 - hop, 92, 7, 0, 0, 7); g.fill();
    bucketPath(TOP, BOT + 2); g.fillStyle = '#8f1526'; g.fill();
    for (const p of ps) if (!p.free) kernel(p);
    // The front is clear between the stripes, so you can see how full it is.
    for (let i = -2; i <= 2; i++) {
      const a = i / 2.5, w = .082; g.beginPath();
      g.moveTo(CX + half(TOP) * (a - w), TOP); g.lineTo(CX + half(TOP) * (a + w), TOP); g.lineTo(CX + half(BOT) * (a + w), BOT + 2); g.lineTo(CX + half(BOT) * (a - w), BOT + 2); g.closePath();
      g.fillStyle = '#e3263c'; g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(CX - half(TOP) + 5, TOP); g.lineTo(CX - half(TOP) + 15, TOP); g.lineTo(CX - half(BOT) + 12, BOT); g.lineTo(CX - half(BOT) + 4, BOT); g.fill();
    g.fillStyle = 'rgba(70,0,12,.2)'; g.beginPath(); g.moveTo(CX + half(TOP) - 24, TOP); g.lineTo(CX + half(TOP), TOP); g.lineTo(CX + half(BOT), BOT + 2); g.lineTo(CX + half(BOT) - 20, BOT + 2); g.fill();
    // Limit line with a tag on the side.
    const hl = half(LINE); g.fillStyle = '#2b0a12'; g.fillRect(CX - hl, LINE - 1.5, hl * 2, 3);
    g.beginPath(); g.moveTo(CX + hl - 4, LINE); g.lineTo(CX + hl + 8, LINE - 10); g.lineTo(CX + hl + 46, LINE - 10); g.lineTo(CX + hl + 46, LINE + 10); g.lineTo(CX + hl + 8, LINE + 10); g.closePath(); g.fill();
    g.fillStyle = '#ffe08a'; g.font = '14px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIMIT', CX + hl + 27, LINE + 1);
    g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect(CX - half(TOP) - 4, TOP - 5, half(TOP) * 2 + 8, 9, 4.5); g.fill();
    g.fillStyle = 'rgba(70,0,12,.16)'; g.fillRect(CX - half(TOP), TOP + 2, half(TOP) * 2, 2);
    for (const p of ps) if (!p.free && p.y < TOP + 2) kernel(p);
    g.restore();
    for (const p of ps) if (p.free) kernel(p);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    let fell = 0;
    while (queue.length && queue[0].at <= now) { const q = queue.shift(); ps.push(mk(CX + (Math.random() - .5) * 46, 58 + Math.random() * 6, (Math.random() - .5) * 90, 190, q.tint)); fell++; awake = 130; }
    if (fell) onPop(fell);
    if (hop || hopV) { hopV += 1500 * dt; hop += hopV * dt; if (hop > 0) { hop = 0; hopV = hopV > 120 ? -hopV * .3 : 0; } awake = Math.max(awake, 2); }
    if (awake > 0) { awake--; const t0 = performance.now(), n = Math.max(1, Math.min(3, Math.round(dt * 120))); for (let i = 0; i < n; i++) step(1 / 120); draw(); cost = Math.max(cost * .97, performance.now() - t0); }
  }
  return { init, fit, reset, pour, burst, fillNow, jump: () => { hopV = -230; awake = 90; }, get cost() { return cost; }, get count() { return ps.length; }, level: () => { const b = Array(8).fill(BOT); for (const p of ps) if (!p.free) { const i = Math.max(0, Math.min(7, (p.x - CX + 76) / 19 | 0)); b[i] = Math.min(b[i], p.y - R); } return b.reduce((x, y) => x + y) / 8; }, top: () => ps.reduce((m, p) => p.free ? m : Math.min(m, p.y), BOT), FULL, LINE, TINTS, set onPop(f) { onPop = f; } };
})();
