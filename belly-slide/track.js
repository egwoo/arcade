// Decides the shape of the slide and what is on it. No drawing here, so it can be tested.
// th is the place across the slide, in radians of the usual round chute: 0 is the middle, minus is left.
// On flat ground the same th means the same distance across (th * R metres).
(function (root) {
  const R = 5;               // radius of the round chute
  const EDGE = 1.1;          // how far up the wall the penguin can go in the usual chute
  const BODY = .085;         // half the penguin's width, as an angle
  const G = 21;              // gravity
  const STAGE = 700;         // metres per stage
  const STEP = 2, PRE = 20;  // the shape is stored every 2 m, starting 40 m behind the start
  const STAGES = ['Morning glacier', 'Pine run', 'Crystal cave', 'Sunset ridge', 'Northern lights'];
  // Which special stretches each stage can have.
  const PIECES = [['rollers', 'chasm', 'fork', 'bridge'], ['field', 'fork', 'rollers', 'field'], ['tube', 'chasm', 'spiral', 'rollers'], ['bridge', 'spiral', 'chasm', 'fork'], ['tube', 'field', 'spiral', 'bridge', 'rollers']];
  const SECS = { rollers: 5.6, chasm: 4.2, fork: 4.4, bridge: 5.8, field: 7.6, tube: 7.6, spiral: 7 };   // about how long each lasts
  // half width (angle), height, half length
  const SIZE = {
    rock: [.17, 1.3, .9], snowman: [.13, 1.7, .6], wall: [.15, 1.5, .5], tree: [.12, 4.5, .5], crystal: [.17, 1.8, .8],
    ball: [.2, 2, 1], ramp: [.27, 0, 1.6], fish: [.2, 1.1, .8], gold: [.42, 1.6, 1.1], heart: [.24, 1.4, .9], gate: [.32, 3, .8]
  };
  const HARD = ['rock', 'snowman', 'wall', 'ball', 'tree', 'crystal'];   // these hurt
  const DECO = ['flag', 'cliff', 'deckL', 'deckR', 'arch', 'hoop'];      // these are only scenery

  // k: how curved the floor is. e: how far the ice goes round. g: how far the penguin can go. b: how far the hills drop away.
  const base = (d, t) => -.17 + .1 * Math.sin(d * .021 + t.phase);
  const MODES = {
    chute: { k: 1 / R, e: 1.32, g: EDGE, b: 0, lim: .92, slope: base },
    tube: { k: 1 / R, e: 2.85, g: 2, b: 0, lim: 1.7, slope: (d, t) => base(d, t) - .1 },
    field: { k: .03, e: 1.9, g: 1.6, b: 0, lim: 1.35, slope: (d, t) => base(d, t) - .06 },
    spiral: { k: 1 / R, e: 1.45, g: 1.2, b: 0, lim: .95, turn: .011, slope: () => -.5 },
    bridge: { k: .085, e: 1.14, g: 1.05, b: -30, lim: .9, slope: (d, t) => base(d, t) * .6 }
  };
  const DECK = { len: 140, ramp: 26, H: 3.4, in: .3 };

  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const even = d => Math.ceil(d / 2) * 2;
  const speedAt = d => 19 + 25 * (1 - Math.exp(-d / 2600));
  const slopeK = s => clamp(1 - (s + .17) * .4, .9, 1.3);   // faster downhill, slower uphill
  const hardAt = d => Math.min(1, d / 3200);
  const pull = h => G * (1 + Math.max(0, h - 7) * .22);     // extra tug back when very high above the ice
  const jumpSpeed = d => 11 + 2 * hardAt(d);

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  class Track {
    constructor(seed) {
      this.r = rng(seed); this.d = 0; this.gap = 0; this.rows = 0; this.sinceRamp = 0; this.row0 = 0;
      this.path = [{ d: 0, th: 0, h: 0 }]; this.decks = []; this.holes = []; this.waves = []; this.log = [];
      this.phase = this.r() * 6; this.twist = this.r() < .5 ? -1 : 1; this.mode = MODES.chute; this.stage = -1; this.queue = []; this.left = 0; this.calm = 0; this.was = '';
      this.sl = 0; this.hd = 0; this.turn = 0; this.end = -PRE * STEP;
      this.X = [0]; this.Y = [0]; this.K = [1 / R]; this.E = [1.32]; this.G = [EDGE]; this.B = [0]; this.O = [0];
      while (this.end < 14) this.grow(0);
    }

    // ---------- the shape
    grow(sl, hole = 0) {          // adds the next 2 m
      const m = this.mode, d = this.end, n = this.X.length - 1;
      if (sl === undefined) {     // drift towards the slope wanted here, gently enough that the penguin stays on the ice
        const v = speedAt(d), most = .4 * G / (v * v) * STEP;
        sl = this.sl + clamp((m.slope(d, this) - this.sl) * .16, -most, .03);
      }
      this.sl = sl; this.turn += ((m.turn || 0) * this.twist - this.turn) * .12;
      this.hd += (.0017 * Math.sin(d * .0062 + this.phase) + .0011 * Math.sin(d * .0141 + 1) + this.turn) * STEP;
      const to = (a, v) => a.push(a[n] + (v - a[n]) * .22);
      this.X.push(this.X[n] + this.hd * STEP); this.Y.push(this.Y[n] + sl * STEP);
      to(this.K, m.k); to(this.E, m.e); to(this.G, m.g); to(this.B, m.b); this.O.push(hole);
      this.end += STEP;
    }
    need(d) { while (this.end < d) this.grow(); }
    at(a, d) { const i = clamp(d / STEP + PRE, 0, a.length - 1.001), j = Math.floor(i); return a[j] + (a[j + 1] - a[j]) * (i - j); }
    height(d) { return this.at(this.Y, d); }
    slope(d) { return (this.height(d + 1) - this.height(d - 1)) / 2; }
    edge(d) { return this.at(this.G, d); }
    speed(d) { return speedAt(d) * slopeK(this.slope(d)); }
    deck(d) { return this.decks.find(k => d >= k.d0 && d <= k.d1); }
    rise(k, d) { return DECK.H * ease(clamp((d - k.d0) / DECK.ramp, 0, 1)); }
    floor(d, th) { const k = this.deck(d); return k && k.side * th > DECK.in ? this.rise(k, d) : 0; }
    hole(d) { return this.holes.find(o => d > o.a - 30 && d < o.b); }
    // Follows a jump until it lands. Returns the landing distance and the points on the way.
    fly(d, y, vy, v, grow) {
      const pts = []; let t = 0, h = y - this.height(d);
      while (t < 5) { t += .02; vy -= pull(h) * .02; y += vy * .02; d += v * .02; if (grow) this.need(d + 4); h = y - this.height(d); if (h <= 0) break; pts.push({ d, h }); }
      return { d, t, pts };
    }

    // ---------- what is on it
    put(out, k, th, d, h = 0, more) { out.push(Object.assign({ k, th, d, h, row: this.rows }, more)); }
    mark(d, th, h = 0) { this.path.push({ d, th, h }); if (this.path.length > 90) this.path.shift(); }
    trail(out, from, to, a, b, odds = .72, h = 0) {
      if (this.r() > odds) return;
      for (let at = from + 5; at < to - 1.5; at += 3.4) this.put(out, 'fish', lerp(a, b, ease((at - from) / (to - from))), at, h);
    }
    // Gold fish along a jump, then clear ground to land on.
    arc(out, d, y, vy, th, odds = 1) {
      const v = this.speed(d), f = this.fly(d, y, vy, v, true), far = this.fly(d, y, vy, v * 1.15, true);
      if (this.r() < odds) for (let i = 1; i <= 6; i++) { const p = f.pts[Math.floor(f.pts.length * i / 7)]; if (p) this.put(out, 'gold', th, p.d, p.h); }
      this.d = even(Math.max(f.d, far.d) + v * .5); this.need(this.d); this.mark(this.d, th);
    }

    // One row of obstacles at d, always with a gap that can be reached from the last one.
    row(out, d, bag, lo, hi, wide, o = {}) {
      const r = this.r, from = this.d, was = this.gap, hard = hardAt(d), v = speedAt(from), secs = (d - from) / v, scale = wide / EDGE;
      this.need(d + 2); this.rows++; this.sinceRamp++;
      const reach = Math.min(1.25, 1.35 * secs) * scale, mid = (lo + hi) / 2;
      let gap = clamp(was + (r() * 2 - 1) * reach, lo, hi);
      if (Math.abs(gap - was) < .25) gap = clamp(was + (was > mid ? -1 : 1) * (.35 + r() * .3), lo, hi);
      const near = () => { if (Math.abs(gap - was) > reach) gap = was + Math.sign(gap - was) * reach; };
      near();
      const kind = bag[Math.floor(r() * bag.length)], L = lo - .12, H = hi + .12;
      const free = (th, w) => Math.abs(th - gap) > w + BODY + .15;

      if (kind === 'rocks' || kind === 'snowmen' || kind === 'trees' || kind === 'gates') {
        const k = kind === 'rocks' ? (Math.floor(d / STAGE) % 5 === 2 ? 'crystal' : 'rock') : kind === 'snowmen' || (kind === 'gates' && wide < 1.5) ? 'snowman' : 'tree';
        const n = Math.round((1 + Math.floor(r() * (1.6 + 2 * hard))) * (H - L) / 2.1), taken = [];
        // The first one sits where the penguin already is, so staying still is never the answer.
        const spots = [was, ...Array.from({ length: 16 }, () => lerp(L, H, r()))];
        for (const th of spots) {
          if (taken.length >= n) break;
          if (free(th, SIZE[k][0] + (kind === 'gates' ? .2 : 0)) && taken.every(t => Math.abs(t - th) > .42)) { taken.push(th); this.put(out, k, th, d + (r() - .5) * 2); }
        }
        if (kind === 'gates') this.put(out, 'gate', gap, d);
      } else if (kind === 'side' || kind === 'wall') {
        const half = lerp(.48, .36, hard) + (kind === 'side' ? .04 : 0);
        if (kind === 'side') { gap = clamp(mid + Math.abs(gap - mid) * (r() < .5 ? -1 : 1), lo + .1, hi - .1); near(); }
        for (let th = L; th <= H + .01; th += .3) {
          if (Math.abs(th - gap) < half + SIZE.wall[0]) continue;
          if (kind === 'side' && Math.sign(th - gap) === Math.sign(gap - mid || 1)) continue;
          this.put(out, 'wall', th, d);
        }
      } else if (kind === 'ball') {
        // Rolls from wall to wall. Timed so it is on the far side from the gap when the penguin gets there.
        if (Math.abs(gap) < .3) gap = .4 * (was < 0 ? -1 : 1);
        this.put(out, 'ball', 0, d, 0, { swing: .85, rate: lerp(1.5, 2.3, hard), side: gap > 0 ? -1 : 1 });
      }
      this.log.push(kind);
      this.trail(out, from, d, was, gap, kind === 'fish' ? 1 : o.fish || .72, o.h);
      if (this.rows > 12 && this.rows % 17 === 0) this.put(out, 'heart', gap, d + 5);
      this.gap = gap; this.d = d; this.mark(d, gap);
    }

    // The next stretch: a list of things to put on the slide.
    next() {
      const out = [], v = this.speed(this.d), hard = hardAt(this.d), to = (this.stage + 1) * STAGE, room = to - this.d;
      if (this.stage < 0) this.plunge(out, 30);
      else if (this.left > 0 && room > 3 * v) this.special(out, v, hard);
      else {
        if (this.left) { this.left = 0; this.mode = MODES.chute; }
        const ready = this.d >= this.end - 3, i = this.queue.findIndex(q => q !== this.was && SECS[q] * v * lerp(1, .8, hard) + (q === 'fork' ? DECK.len : 0) + 2.2 * v < room);
        if (room < 2.3 * v) this.plunge(out, to - 6);
        else if (this.calm <= 0 && ready && i >= 0) this.start(out, this.queue.splice(i, 1)[0], v);
        else this.plain(out, v, hard, room);
      }
      return out;
    }

    plain(out, v, hard, room) {        // the usual chute
      this.calm--;
      const r = this.r, d = this.d + v * lerp(1.25, .72, hard);
      if (this.rows > 3 && room > 6 * v && this.sinceRamp > 5 && (r() < .4 || this.sinceRamp > 9)) {
        const was = this.gap, th = clamp(was + (r() - .5) * .9, -.45, .45), from = this.d;
        this.need(d + 2); this.rows++; this.put(out, 'ramp', th, d); this.trail(out, from, d, was, th); this.mark(d, th); this.gap = th; this.sinceRamp = 0; this.log.push('ramp');
        this.arc(out, d, this.height(d) + .9, this.slope(d) * v + jumpSpeed(d), th); return;
      }
      const bag = this.rows < 3 ? ['fish'] : ['rocks', 'rocks', 'snowmen'];
      if (this.rows >= 3) {
        if (d > 200) bag.push('side', 'rocks'); if (d > 380) bag.push('wall', 'side');
        if (d > 650) bag.push('ball', 'wall'); if (d > 1300) bag.push('ball', 'wall', 'wall');
        if (Math.floor(d / STAGE) % 5 === 1) bag.push('trees', 'trees');
      }
      this.row(out, d, bag, -.92, .92, EDGE);
    }

    start(out, name, v) {
      this.was = name; this.log.push(name); this.calm = 1 + Math.floor(this.r() * 2);
      if (name === 'chasm') return this.chasm(out, v);
      if (name === 'rollers') return this.rollers(out, v);
      if (name === 'fork') return this.fork(out, v);
      this.mode = MODES[name]; this.twist *= -1; this.left = name === 'tube' || name === 'field' ? 6 : 5; this.from = this.d;
      if (name === 'spiral') this.left++;
      this.special(out, v, hardAt(this.d));
    }

    special(out, v, hard) {            // tube, field, spiral and bridge are rows on a different shape
      const m = this.mode, last = this.left, lim = last === 1 ? Math.min(.9, m.lim) : last === 2 ? Math.min(1.25, m.lim) : m.lim;
      const from = this.d, d = from + v * lerp(1.25, .72, hard) * (m.g > 1.3 ? 1.12 : 1);
      const bag = m === MODES.field ? ['trees', 'trees', 'gates', 'gates'] : m === MODES.tube ? ['rocks', 'rocks', 'wall', 'wall'] : m === MODES.bridge ? ['rocks', 'snowmen', 'side', 'gates'] : ['rocks', 'side', 'wall', 'snowmen'];
      this.row(out, d, bag, -lim, lim, m.g);
      if (m === MODES.tube) for (let a = Math.ceil((from + 8) / 20) * 20; a < d + 8; a += 20) this.put(out, 'hoop', 0, a);
      if (m === MODES.bridge) for (let a = Math.ceil((from + 12) / 36) * 36; a < d + 12; a += 36) this.put(out, 'arch', 0, a);
      if (--this.left === 0) this.mode = MODES.chute;
    }

    // A level run-up, a sharp edge, then a long steep drop. Every stage starts with one.
    plunge(out, edge) {
      const from = this.d, was = this.gap, v = speedAt(edge); this.mode = MODES.chute; this.stage++; this.left = 0; this.calm = 1;
      const cave = this.stage % 5 === 2, th = was * .4;
      this.need(edge - 18); while (this.end < edge - 1) this.grow(lerp(this.sl, .03, .35));
      this.trail(out, from, this.end, was, th, 1); this.mark(this.end, th);
      const d = this.end, y = this.height(d); let sl = -(cave ? 11 : 13) / v;
      for (const stop = d + 2.3 * v; this.end < stop;) { this.grow(sl); sl = Math.max(-.85, sl - .42 * G / (v * v) * STEP); }
      while (sl < -.2) { sl += .02; this.grow(sl); }
      this.gap = th; this.arc(out, d, y, .02 * v, th);
      this.log.push('plunge'); this.sinceRamp = 2;
      this.queue = [...PIECES[this.stage % 5]]; for (let i = this.queue.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [this.queue[i], this.queue[j]] = [this.queue[j], this.queue[i]]; }
    }

    chasm(out, v) {                    // the slide is broken: fly across to the lower half
      const from = this.d, was = this.gap, th = was * .5, lip = even(from + 1.35 * v), up = 9 / speedAt(lip);
      this.need(lip - 16); while (this.end < lip) this.grow(lerp(this.sl, up, .5)); this.grow(up);
      this.trail(out, from, this.end, was, th, 1); this.mark(this.end, th);
      const a = this.end, y = this.height(a), n = Math.round(v * .82 / STEP);
      for (let i = 0; i < n; i++) this.grow(-7 / (n * STEP), 1);
      this.holes.push({ a, b: this.end + 1 }); this.put(out, 'cliff', 0, this.end + 1);
      this.grow(-.3); this.grow(-.3); this.grow(-.28);
      this.gap = th; this.arc(out, a, y, up * v, th);
    }

    rollers(out, v) {                  // big waves that toss the penguin
      const wave = even(v * 1.35), from = this.end, amp = 8.5 / v, n = 4; this.waves.push({ a: from, b: from + n * wave });
      for (let i = 0; i < n * wave / STEP; i++) this.grow(base(this.end, this) * .8 + amp * Math.sin(2 * Math.PI * (this.end - from + 1) / wave));
      for (let i = 0; i < n; i++) this.row(out, from + (i + (i ? .16 : .3)) * wave, i ? ['rocks', 'snowmen', 'rocks', 'side'] : ['fish'], -.85, .85, EDGE, { h: .4, fish: .9 });
      this.d = Math.max(this.d, this.end - 2); this.mark(this.d, this.gap);
    }

    fork(out, v) {                     // a raised road on one side, rocks on the other
      const side = this.r() < .5 ? -1 : 1, from = this.d, hard = hardAt(from), high = this.r() < .5; this.mode = MODES.field;
      const d0 = even(from + 1.5 * v), d1 = d0 + DECK.len, was = this.gap, on = .95 * side; this.need(d1 + 2);
      this.decks.push({ d0, d1, side }); this.put(out, side > 0 ? 'deckR' : 'deckL', 0, d0);
      const path = this.path; this.path = [];                      // plan the low road apart from the high one
      this.gap = clamp(was, side > 0 ? -.9 : -.2, side > 0 ? .2 : .9); this.d = d0 + 6; const low = [{ d: d0 + 2, th: this.gap, h: 0 }];
      const lo = side > 0 ? -1.35 : -.02, hi = side > 0 ? .02 : 1.35, gap = v * lerp(1.2, .75, hard);
      for (let d = d0 + 14 + gap * .6; d < d1 - 8; d += gap) this.row(out, d, ['rocks', 'rocks', 'snowmen', 'trees'], lo, hi, 1.4);
      low.push(...this.path); this.path = path;
      this.trail(out, from, d0, was, on, 1);
      const sway = d => on + side * .28 * Math.sin((d - d0) / 13), rise = d => this.rise(this.decks[this.decks.length - 1], d);
      for (let d = d0 + 6; d < d1 - 12; d += 5.5) this.put(out, 'gold', sway(d), d, rise(d));
      if (hard > .3) this.put(out, 'rock', on + side * (this.r() < .5 ? -.36 : .36), d0 + 84, DECK.H);
      const e = d1 - 3; this.put(out, 'ramp', on, e, DECK.H); this.sinceRamp = 0;
      if (high) { this.mark(d0 - 4, on); this.mark(e, on, DECK.H); } else low.forEach(p => this.mark(p.d, p.th));
      const lowEnd = this.gap; this.mode = MODES.chute;
      this.arc(out, e, this.height(e) + DECK.H + .9, this.slope(e) * v + jumpSpeed(e), on * .8);
      this.path.pop(); this.gap = high ? on * .8 : clamp(lowEnd, -.8, .8); this.mark(this.d, this.gap);
    }
  }

  // Where a rolling ball is when the penguin is `away` metres short of it, moving at v.
  const ballAt = (o, away, v) => o.side * o.swing * Math.cos(o.rate * away / v);
  const hits = (o, th, h, oth = o.th) => Math.abs(th - oth) < SIZE[o.k][0] + BODY && h - o.h < SIZE[o.k][1] && h - o.h > -1;

  const api = { Track, SIZE, HARD, DECO, DECK, R, EDGE, BODY, G, pull, STAGE, STAGES, STEP, PRE, speedAt, slopeK, hardAt, jumpSpeed, ballAt, hits, lerp, clamp, ease };
  if (typeof module !== 'undefined') module.exports = api; else root.Slide = api;
})(typeof window !== 'undefined' ? window : globalThis);
