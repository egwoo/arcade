/* A small celesta. The tune is original to this game. */
(function (root) {
let ctx, out, on = true, timer;
const f = n => 440 * Math.pow(2, (n - 69) / 12);
function boot() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ctx = new C(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume(); return true;
}
function bell(n, t = 0, v = .2, d = 1.4) {
  if (!on || !boot()) return; const s = ctx.currentTime + t;
  [[1, 1], [2, .35], [4, .22], [6.8, .06]].forEach(([m, a]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f(n) * m; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * a, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + d / Math.sqrt(m)); o.connect(g).connect(out); o.start(s); o.stop(s + d); });
}
function hiss(d = .35, freq = 2400, v = .16) {
  if (!on || !boot()) return; const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2) * (.5 + .5 * Math.sin(i / 700));
  const n = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = b; q.type = 'bandpass'; q.frequency.value = freq; q.Q.value = .7; g.gain.value = v; n.connect(q).connect(g).connect(out); n.start();
}
const seq = (ns, gap, v, d) => ns.forEach((n, i) => bell(n, i * gap, v, d));
const SFX = {
  tap: () => bell(81, 0, .07, .3), open: () => { hiss(); bell(69, .05, .1); bell(76, .13, .1); },
  right: () => seq([69, 73, 76, 81, 85], .085, .2), wrong: () => seq([64, 60, 57], .16, .16, 1), tick: () => bell(93, 0, .05, .14),
  out: () => { hiss(.7, 900, .2); bell(45, 0, .2, 1.6); }, snitch: () => seq([88, 90, 88, 92, 90, 93], .06, .09, .4),
  crack: () => { hiss(.16, 3200, .4); bell(38, 0, .3, .5); hiss(.5, 1500, .12); }, reveal: () => seq([64, 67, 71, 74, 76, 79, 83, 86, 88], .075, .12, .9), deal: () => [0, 1, 2, 3].forEach(i => bell(72 + i * 4, .1 + i * .11, .08, .4)),
  gems: n => { for (let i = 0; i < n; i++) bell(84 + Math.floor(Math.random() * 6) * 2, .5 + i * .085, .07, .35); }, owl: () => { bell(62, .1, .16, .5); bell(62, .42, .16, .8); hiss(.9, 700, .14); }, fire: () => { hiss(1.4, 500, .4); seq([50, 57, 62, 65], .12, .16, 2); },
  sort: () => seq([57, 64, 69, 73, 76, 81], .07, .2), fan: () => { seq([57, 64, 69, 73, 76, 81, 85, 88], .11, .2, 2.4); [69, 73, 76, 81].forEach(n => bell(n, 1, .16, 3)); }
};
/* D minor, three beats to the bar: [bass, melody, melody, melody], 0 is a rest */
const TUNE = [[50, 74, 77, 81], [50, 80, 0, 77], [55, 79, 82, 79], [45, 76, 0, 73], [46, 74, 77, 82], [53, 81, 0, 77], [52, 79, 76, 70], [45, 73, 0, 0], [50, 86, 84, 81], [58, 82, 0, 79], [55, 81, 79, 75], [53, 77, 0, 74], [51, 75, 79, 82], [55, 81, 0, 74], [45, 76, 73, 76], [50, 74, 0, 0]];
let bar = 0;
function play() { if (!on || !boot() || document.hidden) return; const [b, ...m] = TUNE[bar++ % TUNE.length]; bell(b, 0, .07, 1.8); bell(b + 12, .5, .03, 1); bell(b + 19, 1, .03, 1); m.forEach((n, i) => n && bell(n, i * .5, .055, 1.6)); }
SFX.music = go => { clearInterval(timer); if (go) { play(); timer = setInterval(play, 1500); } };
SFX.set = v => { on = v; if (!v) SFX.music(false); };
root.SFX = SFX;
})(this);
