// Decides what is on the slide and where. No drawing here, so it can be tested.
// Angles are radians around the chute: 0 is the bottom, minus is left, plus is right.
(function (root) {
  const EDGE = 1.1;          // how far up the wall the penguin can go
  const BODY = .085;         // half the penguin's width, as an angle
  const G = 21;              // gravity for jumps
  const STAGE = 450;         // metres per stage
  const STAGES = ['Morning glacier', 'Pine run', 'Crystal cave', 'Sunset ridge', 'Northern lights'];
  // half width (angle), height, half length
  const SIZE = {
    rock: [.17, 1.3, .9], snowman: [.13, 1.7, .6], wall: [.15, 1.5, .5],
    ball: [.2, 2, 1], ramp: [.27, 0, 1.6], fish: [.2, 1.1, .8], gold: [.42, 1.6, 1.1], heart: [.24, 1.4, .9]
  };

  const speedAt = d => 19 + 25 * (1 - Math.exp(-d / 2600));
  const hardAt = d => Math.min(1, d / 3200);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const jumpSpeed = d => 11 + 2 * hardAt(d);

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  class Track {
    constructor(seed) {
      this.r = rng(seed); this.d = 55; this.gap = 0; this.rows = 0; this.sinceRamp = 0; this.last = '';
      this.path = [{ d: 0, th: 0 }];
    }
    // The next stretch: a list of things, plus the safe angle at its end.
    next() {
      const r = this.r, hard = hardAt(this.d), v = speedAt(this.d), out = [];
      const secs = lerp(1.25, .72, hard), from = this.d, was = this.gap;
      const d = this.d + v * secs;
      const reach = Math.min(1.25, 1.35 * secs);
      let gap = clamp(was + (r() * 2 - 1) * reach, -.92, .92);
      if (Math.abs(gap - was) < .25) gap = clamp(was + (was > 0 ? -1 : 1) * (.35 + r() * .3), -.92, .92);
      this.rows++; this.sinceRamp++;

      let kind = 'fish';
      if (this.rows > 3) {
        const bag = ['rocks', 'rocks', 'snowmen'];
        if (d > 160) bag.push('side', 'rocks');
        if (d > 320) bag.push('wall', 'side');
        if (d > 600) bag.push('ball', 'wall');
        if (d > 1300) bag.push('ball', 'wall', 'wall');
        kind = bag[Math.floor(r() * bag.length)];
        if (this.sinceRamp > 5 && (r() < .4 || this.sinceRamp > 10)) kind = 'ramp';
      }
      const put = (k, th, at = d, more) => out.push(Object.assign({ k, th, d: at, h: 0 }, more));
      const free = (th, w) => Math.abs(th - gap) > w + BODY + .15;

      if (kind === 'rocks' || kind === 'snowmen') {
        const k = kind === 'rocks' ? 'rock' : 'snowman', n = 1 + Math.floor(r() * (1.6 + 2 * hard)), taken = [];
        // The first one sits where the penguin already is, so staying still is never the answer.
        const spots = [was, ...Array.from({ length: 12 }, () => (r() * 2 - 1) * 1.02)];
        for (const th of spots) {
          if (taken.length >= n) break;
          if (free(th, SIZE[k][0]) && taken.every(t => Math.abs(t - th) > .42)) { taken.push(th); put(k, th, d + (r() - .5) * 2); }
        }
      } else if (kind === 'side' || kind === 'wall') {
        const half = lerp(.48, .36, hard) + (kind === 'side' ? .04 : 0);
        const left = r() < .5 ? -1 : 1;
        if (kind === 'side') gap = clamp(Math.abs(gap) * left, -.8, .8);
        if (Math.abs(gap - was) > reach) gap = was + Math.sign(gap - was) * reach;
        for (let th = -1.05; th <= 1.06; th += .3) {
          if (Math.abs(th - gap) < half + SIZE.wall[0]) continue;
          if (kind === 'side' && Math.sign(th - gap) === Math.sign(gap || 1)) continue;
          put('wall', th);
        }
      } else if (kind === 'ball') {
        // Rolls from wall to wall. Timed so it is on the far side from the gap when the penguin gets there.
        if (Math.abs(gap) < .3) gap = .4 * (was < 0 ? -1 : 1);
        put('ball', 0, d, { swing: .85, rate: lerp(1.5, 2.3, hard), side: gap > 0 ? -1 : 1 });
      } else if (kind === 'ramp') {
        gap = clamp(gap, -.45, .45);
        if (Math.abs(gap - was) > reach) gap = was + Math.sign(gap - was) * reach;
        put('ramp', gap);
        const vy = jumpSpeed(d), air = 2 * vy / G;
        for (let i = 1; i <= 5; i++) { const t = air * (i / 6); put('gold', gap, d + v * t, { h: vy * t - G * t * t / 2 }); }
        this.sinceRamp = 0;
      }

      // A trail of fish shows the safe way through.
      if (kind === 'fish' || r() < .72) {
        for (let at = from + 5; at < d - 1.5; at += 3.4) put('fish', lerp(was, gap, ease((at - from) / (d - from))), at);
      }
      if (this.rows > 12 && this.rows % 17 === 0) put('heart', gap, d + 5);

      this.gap = gap;
      this.path.push({ d, th: gap });
      if (this.path.length > 60) this.path.shift();
      this.d = d;
      if (kind === 'ramp') {           // clear ground to land on
        this.d = d + v * (2 * jumpSpeed(d) / G + .45);
        this.path.push({ d: this.d, th: gap });
      }
      out.row = this.rows; out.kind = kind;
      out.forEach(o => { o.row = this.rows; });
      return out;
    }
  }

  // Where a rolling ball is when the penguin is `away` metres short of it, moving at v.
  const ballAt = (o, away, v) => o.side * o.swing * Math.cos(o.rate * away / v);
  const hits = (o, th, h, oth = o.th) => Math.abs(th - oth) < SIZE[o.k][0] + BODY && h < SIZE[o.k][1];

  const api = { Track, SIZE, EDGE, BODY, G, STAGE, STAGES, speedAt, hardAt, jumpSpeed, ballAt, hits, lerp, clamp, ease };
  if (typeof module !== 'undefined') module.exports = api; else root.Slide = api;
})(typeof window !== 'undefined' ? window : globalThis);
