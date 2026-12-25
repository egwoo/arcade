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
/* "The Moving Staircase", an original waltz for this game: celesta over harp and soft strings, in E minor.
   Each bar is [harp chord, [eighth-note position 0-5, note, length in eighths], ...]. */
const Em = [40, 55, 59, 64], Am = [45, 57, 60, 64], B7 = [47, 57, 63, 66], C = [48, 55, 60, 64], F = [41, 57, 60, 65], D = [50, 57, 62, 66], G = [43, 55, 59, 62], Fs = [42, 57, 60, 64];
const A1 = [[Em, [0, 88, 1], [1, 87, 1], [2, 88, 2], [4, 83, 2]], [C, [0, 84, 3], [3, 83, 1], [4, 79, 2]], [Fs, [0, 81, 1], [1, 80, 1], [2, 81, 2], [4, 78, 2]], [B7, [0, 75, 4], [4, 71, 2]],
  [Em, [0, 79, 1], [1, 78, 1], [2, 79, 2], [4, 83, 2]], [F, [0, 84, 3], [3, 81, 1], [4, 77, 2]]];
const TUNE = [...A1, [B7, [0, 78, 2], [2, 75, 2], [4, 81, 2]], [Em, [0, 79, 4], [4, 83, 2]], ...A1, [B7, [0, 78, 2], [2, 81, 2], [4, 75, 2]], [Em, [0, 76, 6]],
  [Am, [0, 84, 1], [1, 86, 1], [2, 88, 2], [4, 93, 2]], [D, [0, 90, 3], [3, 88, 1], [4, 86, 2]], [G, [0, 83, 1], [1, 84, 1], [2, 86, 2], [4, 91, 2]], [C, [0, 88, 4], [4, 84, 2]],
  [F, [0, 81, 1], [1, 83, 1], [2, 84, 2], [4, 89, 2]], [Fs, [0, 88, 3], [3, 84, 1], [4, 81, 2]], [B7, [0, 83, 2], [2, 87, 2], [4, 90, 2]], [B7, [0, 95, 4], [4, 83, 2]],
  ...A1, [B7, [0, 87, 2], [2, 90, 2], [4, 93, 2]], [Em, [0, 88, 6]]];
const BEAT = .26; let bar = 0, music = true, playing = false, own = null;
function pad(n, d, v) {
  const s = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f(n); q.type = 'lowpass'; q.frequency.value = 620;
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + d * .4); g.gain.linearRampToValueAtTime(0, s + d * 1.25); o.connect(q).connect(g).connect(out); o.start(s); o.stop(s + d * 1.3);
}
function play() {
  if (!on || !music || own || document.hidden || !boot()) return; const [ch, ...m] = TUNE[bar % TUNE.length], pass = Math.floor(bar / TUNE.length) % 2; bar++;
  bell(ch[0], 0, .075, 1.9); [ch[1], ch[2], ch[3], ch[2], ch[1]].forEach((n, i) => bell(n, (i + 1) * BEAT, .022, .8)); [ch[1], ch[3]].forEach(n => pad(n, BEAT * 6, .018));
  m.forEach(([p, n, l]) => { bell(n, p * BEAT, .07, .7 + l * .35); if (pass) bell(n - 12, p * BEAT, .03, .7 + l * .3); });
}
function sync() {
  clearInterval(timer); timer = 0; const go = playing && on && music;
  if (own) { if (go) own.play().catch(() => {}); else own.pause(); } else if (go) { play(); timer = setInterval(play, BEAT * 6000); }
}
SFX.music = go => { playing = go; sync(); };
SFX.set = v => { on = v; sync(); };
SFX.setMusic = v => { music = v; sync(); };
SFX.own = blob => { if (own) { own.pause(); URL.revokeObjectURL(own.src); } own = null; if (blob) { own = new Audio(URL.createObjectURL(blob)); own.loop = true; own.volume = .35; } sync(); };
root.SFX = SFX;
})(this);
