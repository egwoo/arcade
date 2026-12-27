// Every sound is made here, so there is nothing to download.
const Snd = (() => {
  let ac, out; const S = { on: true }
  const ctx = () => { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createDynamicsCompressor(); const v = ac.createGain(); v.gain.value = .55; out.connect(v); v.connect(ac.destination) } if (ac.state !== 'running') ac.resume().catch(() => {}); return ac }
  const hz = n => 440 * 2 ** ((n - 69) / 12)
  const note = (n, at = 0, len = .25, vol = .25, type = 'triangle', to) => { const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(hz(n), t); if (to) o.frequency.exponentialRampToValueAtTime(hz(to), t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05) }
  const noise = (at, len, vol, f, q = 1, type = 'bandpass') => { const c = ctx(), t = c.currentTime + at, b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const s = c.createBufferSource(), g = c.createGain(), F = c.createBiquadFilter(); s.buffer = b; F.type = type; F.frequency.value = f; F.Q.value = q; g.gain.value = vol; s.connect(F).connect(g).connect(out); s.start(t) }
  const bell = (n, at, v = .2, l = .9) => { note(n, at, l, v, 'sine'); note(n + 12, at, l * .6, v * .4, 'sine'); note(n + 19, at, l * .3, v * .2, 'sine') }
  const brass = (ns, at, l, v = .09) => ns.forEach(n => { note(n, at, l, v, 'sawtooth'); note(n, at, l, v, 'triangle') })
  const F = {
    tap() { note(76, 0, .06, .12, 'sine', 84) },
    right() { [72, 76, 79, 84].forEach((n, i) => bell(n, i * .07)); noise(.2, .25, .08, 7000) },
    wrong() { note(58, 0, .22, .2, 'triangle', 53); note(52, .2, .42, .2, 'triangle', 45) },
    count(i) { note(60 + (3 - i) * 2, 0, .18, .3, 'square'); noise(0, .1, .3, 180, 1, 'lowpass') },
    show() { brass([60, 64, 67, 72], 0, .5, .1); noise(0, .5, .22, 5000) },
    flip() { noise(0, .13, .25, 2500, .7); note(64, .03, .1, .1, 'sine', 76) },
    clue() { bell(69, 0, .14); bell(75, .13, .14) },
    tick() { note(88, 0, .035, .1, 'square') },
    title() { brass([55, 62, 67], 0, .16); brass([55, 62, 67], .18, .14); brass([60, 67, 72, 76], .34, .8); noise(.34, .7, .12, 6000); noise(0, .16, .3, 150, 1, 'lowpass'); noise(.34, .3, .5, 120, 1, 'lowpass') },
    pin() { [79, 84, 88, 91, 96].forEach((n, i) => bell(n, i * .09, .15, 1.2)) },
    roll() { for (let i = 0; i < 26; i++) noise(i * .055, .07, .06 + i * .008, 260, .8) },
    win() { F.title(); [[64, 67, 72], [65, 69, 74], [67, 71, 76]].forEach((c, i) => brass(c, 1.1 + i * .2, .2)); brass([60, 67, 72, 76, 79], 1.72, 1.5, .08); [84, 88, 91, 96, 100].forEach((n, i) => bell(n, 1.75 + i * .1, .12, 1.4)) },
    boom() { noise(0, .8, .5, 110, 1, 'lowpass'); noise(.05, .7, .05, 5500, .5) }
  }
  for (const k in F) S[k] = (...a) => { if (S.on) try { F[k](...a) } catch {} }
  return S
})()
