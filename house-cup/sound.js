/* A small celesta. The tune is original to this game. */
(function (root) {
let ctx, out, main, on = true, timer;
const f = n => 440 * Math.pow(2, (n - 69) / 12);
function boot() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ctx = new C(); out = ctx.createGain(); out.gain.value = .5; main = ctx.createDynamicsCompressor(); main.threshold.value = -14; main.ratio.value = 8; main.connect(ctx.destination); out.connect(main); room(); }
  if (ctx.state === 'suspended') ctx.resume(); return true;
}
/* The Hall's echo: three seconds of fading noise, made here. */
function room() {
  const n = ctx.sampleRate * 2.8 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; y += ((Math.random() * 2 - 1) - y) * (.75 - .6 * k); x[i] = y * Math.pow(1 - k, 3.2); } }
  const c = ctx.createConvolver(), g = ctx.createGain(); c.buffer = b; g.gain.value = .34; out.connect(c); c.connect(g).connect(main);
}
/* Shaped noise: wind, whooshes, crackle and crowds all start here. */
let grain; const env = (p, pts, s) => { p.setValueAtTime(Math.max(.0001, pts[0][1]), s); pts.slice(1).forEach(([t, v]) => p.linearRampToValueAtTime(Math.max(.0001, v), s + t)); };
function wind(d, gain, freq, q = 1, type = 'bandpass', t = 0) {
  if (!on || !boot()) return; if (!grain) { grain = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const x = grain.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = ctx.currentTime + t, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = grain; n.loop = true; f.type = type; f.Q.value = q; env(f.frequency, freq, s); env(g.gain, gain, s); n.connect(f).connect(g).connect(out); n.start(s, Math.random() * 2); n.stop(s + d); return g;
}
function deep(from, to, d, v, t = 0, type = 'sine') { if (!on || !boot()) return; const s = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, s); o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d); }
/* One held chord that swells, for the big moments. */
function swell(ns, d, v, t = 0) { if (!on || !boot()) return; const s = ctx.currentTime + t, q = ctx.createBiquadFilter(), g = ctx.createGain(); q.type = 'lowpass'; env(q.frequency, [[0, 260], [d * .7, 2400], [d, 500]], s); env(g.gain, [[0, 0], [d * .65, v], [d, 0]], s); q.connect(g).connect(out); ns.forEach(n => [-6, 5].forEach(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f(n); o.detune.value = c; o.connect(q); o.start(s); o.stop(s + d); })); }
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
Object.assign(SFX, {
  whoosh: (d = .9) => wind(d, [[0, 0], [d * .4, .75], [d, 0]], [[0, 240], [d * .45, 1900], [d, 320]], .9),
  boom: () => { deep(92, 34, .9, .45); wind(.7, [[0, .4], [.7, 0]], [[0, 1500], [.7, 260]], .5, 'lowpass'); for (let i = 0; i < 7; i++) wind(.05, [[0, .1], [.05, 0]], [[0, 5200], [.05, 4200]], 1, 'bandpass', .35 + Math.random() * .6); },
  thunder: () => { deep(64, 28, 2.4, .28, .5); wind(2.8, [[0, 0], [.6, .02], [.75, .7], [1.3, .28], [1.6, .45], [2.8, 0]], [[0, 300], [.75, 420], [2.8, 90]], .5, 'lowpass'); },
  flight: () => { wind(4.6, [[0, 0], [1.6, .12], [3.5, .36], [3.95, .5], [4.6, 0]], [[0, 260], [2, 520], [3.9, 1900], [4.6, 300]], .8); swell([40, 52, 59, 64], 4, .11); swell([64, 71, 76, 80, 83], 3.6, .1, 3.7); deep(70, 30, 1.8, .42, 3.85); seq2([76, 80, 83, 88, 92, 95, 100], 3.95, .1, .11); },
  patronus: h => { swell({ g: [57, 64, 69, 73, 76], h: [53, 60, 65, 69, 72], r: [55, 62, 67, 71, 78], s: [52, 59, 64, 67, 71] }[h], 2.7, .12); wind(2.5, [[0, 0], [1.7, .2], [2.4, .32], [2.5, 0]], [[0, 700], [2.4, 3000]], 2.2);
    if (h === 'g') { for (let i = 0; i < 7; i++) deep(96, 46, .16, .24, .3 + i * .31); deep(150, 62, 1.1, .13, 1.7, 'sawtooth'); } if (h === 'h') for (let i = 0; i < 15; i++) deep(130, 70, .08, .14, .25 + i * .15); if (h === 'r') { for (let i = 0; i < 6; i++) wind(.28, [[0, 0], [.1, .24], [.28, 0]], [[0, 300], [.28, 900]], .8, 'bandpass', .2 + i * .38); deep(1900, 1250, .55, .05, 1.8); } if (h === 's') wind(2.3, [[0, 0], [.6, .11], [1.6, .15], [2.3, 0]], [[0, 5200], [2.3, 7600]], 1.6); deep(80, 32, 1.3, .36, 2.5); seq2([81, 85, 88, 93, 97, 100], 2.5, .05, .1); },
  snuff: () => { for (let i = 0; i < 10; i++) wind(.16, [[0, .17], [.16, 0]], [[0, 900], [.16, 200]], .8, 'lowpass', i * .1); deep(58, 40, 2.4, .26, .3); wind(2.6, [[0, 0], [1.3, .1], [2.6, 0]], [[0, 700], [1.4, 1500], [2.6, 500]], 6); seq2([64, 60, 57], .7, .22, .1); },
  crowd: (d = 2) => { for (const [a, b, q] of [[520, 780, 1.6], [980, 1250, 2.2], [2100, 2500, 1.4]]) wind(d, [[0, 0], [.22, .5], [d * .55, .32], [d, 0]], [[0, a], [.35, b], [d, a]], q); for (let i = 0; i < d * 34; i++) wind(.03, [[0, .2], [.03, 0]], [[0, 1700 + Math.random() * 1500], [.03, 1400]], 1.6, 'bandpass', .15 + Math.random() * d * .85); },
  lift: () => { wind(.8, [[0, 0], [.45, .5], [.8, 0]], [[0, 300], [.6, 2400], [.8, 900]], 1.4); deep(70, 150, .75, .12); seq2([76, 81, 88], .05, .16, .07); },
  tok: i => { deep(150 - i * 14, 52, .22, .34 + i * .06); wind(.05, [[0, .9], [.05, 0]], [[0, 3200 + i * 500], [.05, 1700]], .8); wind(.16, [[0, .4], [.16, 0]], [[0, 1200], [.16, 420]], 1.2); for (let k = 0; k < i * 3; k++) wind(.018, [[0, .5], [.018, 0]], [[0, 2600 + Math.random() * 3400], [.018, 2200]], 2, 'bandpass', .03 + Math.random() * .16); if (i === 1) swell([45, 52, 57, 64], .75, .1); },
  shatter: () => { deep(120, 30, 1.5, .62); wind(.6, [[0, 1], [.09, .5], [.6, 0]], [[0, 5200], [.6, 500]], .5, 'lowpass'); for (let k = 0; k < 26; k++) wind(.03, [[0, .55 * Math.random()], [.03, 0]], [[0, 1700 + Math.random() * 5200], [.03, 1500]], 3, 'bandpass', .02 + Math.pow(Math.random(), 1.6) * .8); [69, 76, 81, 85, 88, 93, 97].forEach((n, i) => bell(n, .06 + i * .035, .08, 2)); },
  rushin: () => { wind(1.25, [[0, 0], [.7, .75], [1.1, .3], [1.25, 0]], [[0, 260], [.8, 2300], [1.25, 500]], .9); deep(48, 96, 1.1, .2); },
  strike: () => { deep(110, 36, 1.1, .5); [81, 88, 93, 100].forEach((n, i) => bell(n, i * .03, .13, 2.2)); wind(.4, [[0, .4], [.4, 0]], [[0, 6000], [.4, 2400]], .8); },
  clink: y => { const n = [81, 83, 85, 88, 90, 93, 95, 97, 100][Math.random() * 9 | 0]; bell(n + (y > 2 ? 12 : 0), 0, .035 + Math.random() * .035, .32); wind(.02, [[0, .3], [.02, 0]], [[0, 5200 + Math.random() * 2500], [.02, 4200]], 5); },
  settle: h => { deep(98, 34, 1.7, .5); const k = { g: 57, h: 60, r: 62, s: 52 }[h] || 57; [0, 7, 12, 16, 19, 24, 28].forEach((n, i) => bell(k + n, i * .03, .15, 3)); swell([k - 12, k, k + 4, k + 7], 2.1, .09); SFX.crowd(2.6); },
  riser: d => { swell([40, 47, 52, 55], d, .13); swell([64, 67, 71, 76], d, .06); for (let t = 0, g = .62; t < d - .3; t += g, g = Math.max(.24, g * .93)) deep(74, 46, .2, .26, t); },
  flutter: () => { for (let i = 0; i < 6; i++) wind(.035, [[0, .2], [.035, 0]], [[0, 3800], [.035, 2600]], 1.4, 'bandpass', i * .052); bell(100 + Math.random() * 5, 0, .02, .3); },
  hat: () => { for (let i = 0; i < 5; i++) deep(120 + Math.random() * 46, 92, .2, .2, .75 + i * .26, 'sawtooth'); swell([45, 52, 57], 2.6, .05); wind(.5, [[0, 0], [.2, .12], [.5, 0]], [[0, 380], [.5, 200]], .8); }
});
const seq2 = (ns, t, gap, v) => ns.forEach((n, i) => bell(n, t + i * gap, v, 1.8));
/* Night air over the lake, on the title screen. It starts with the first tap, as browsers require. */
let air; SFX.lake = go => { if (air) { try { air.gain.cancelScheduledValues(ctx.currentTime); air.gain.setTargetAtTime(0, ctx.currentTime, .4); } catch (e) {} air = null; } if (go && ctx) air = wind(600, [[0, 0], [2, .045], [600, .045]], [[0, 300], [4, 460], [9, 280], [600, 380]], .8); };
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
SFX.set = v => { on = v; if (!v) SFX.lake(false); sync(); };
SFX.setMusic = v => { music = v; sync(); };
SFX.own = blob => { if (own) { own.pause(); URL.revokeObjectURL(own.src); } own = null; if (blob) { own = new Audio(URL.createObjectURL(blob)); own.loop = true; own.volume = .35; } sync(); };
root.SFX = SFX;
})(this);
