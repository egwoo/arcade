// All sound is made in code: music, the hiss of the slide and the effects.
window.Sound = (() => {
  let ac, master, music, tone, hiss, hissF, timer, step = 0, nextAt = 0, muted = false, fever = false, playing = false, inCave = false;
  try { muted = localStorage.getItem('bellyslide.muted') === '1'; } catch {}

  const midi = n => 440 * 2 ** ((n - 69) / 12);
  function note(freq, dur, vol, at, type = 'triangle', out = master, slide = 1) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (slide !== 1) o.frequency.exponentialRampToValueAtTime(freq * slide, at + dur);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .008);
    g.gain.exponentialRampToValueAtTime(.0005, at + dur);
    o.connect(g).connect(out); o.start(at); o.stop(at + dur + .02);
  }
  let noiseBuf;
  function puff(dur, vol, freq, at, q = .8, out = master) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0005, at + dur);
    s.connect(f).connect(g).connect(out); s.start(at, Math.random()); s.stop(at + dur + .02);
  }
  const ok = () => ac && ac.state === 'running';

  // Four bars, sixteen steps each. Chords: C, Am, F, G.
  const ROOT = [48, 45, 41, 43], TONES = [[0, 4, 7, 12], [0, 3, 7, 12], [0, 4, 7, 12], [0, 4, 7, 12]];
  const TUNE = [
    [76, , , 79, , , 76, , 72, , 74, , 76, , , ,], [72, , , 76, , , 72, , 69, , 72, , 74, , , ,],
    [69, , , 72, , , 77, , 76, , 74, , 72, , , ,], [74, , , 71, , , 74, , 79, , 77, , 74, , 71, ,]];
  function tick() {
    if (!ok() || !playing) return;
    if (nextAt < ac.currentTime - .3) nextAt = ac.currentTime + .05;
    const len = 60 / (fever ? 164 : 134) / 4, up = fever ? 12 : 0;
    while (nextAt < ac.currentTime + .16) {
      const s = step % 16, bar = Math.floor(step / 16) % 4, round = Math.floor(step / 64), t = nextAt;
      if (s % 4 === 0) note(110, .13, .5, t, 'sine', music, .35);
      if (s % 8 === 4) puff(.12, .3, 1900, t, .7, music);
      if (s % 2 === 0) puff(.03, s % 4 === 2 ? .16 : .07, 8200, t, 1.5, music);
      if ([0, 3, 6, 8, 11, 14].includes(s)) note(midi(ROOT[bar] - 12 + (s === 14 ? 7 : 0)), .17, .34, t, 'triangle', music);
      if (s % 2 === 1 || fever) note(midi(ROOT[bar] + 12 + TONES[bar][(s * 3) % 4]), .1, .055, t, 'square', music);
      const n = TUNE[bar][s];
      if (n && round % 3 !== 2) note(midi(n + up), .22, .13, t, 'triangle', music);
      nextAt += len; step++;
    }
  }

  const now = () => ac.currentTime;
  const FX = {
    fish: n => note(midi([72, 74, 76, 79, 81, 84, 86, 88, 91, 93][Math.min(9, n)]), .13, .2, now(), 'sine', master, 1.03),
    gold: () => { note(1319, .1, .2, now(), 'triangle'); note(1976, .22, .2, now() + .06, 'triangle'); },
    close: () => puff(.2, .5, 1300, now(), .6),
    gate: n => { const k = [76, 79, 81, 84, 88][n % 5]; note(midi(k), .16, .2, now(), 'triangle'); note(midi(k + 7), .24, .18, now() + .07, 'triangle'); },
    hoop: () => puff(.14, .3, 900, now(), 1.2),
    drop: () => { note(900, 1.1, .1, now(), 'sine', master, .3); puff(1.2, .5, 600, now(), .5); },
    jump: () => { note(260, .32, .28, now(), 'triangle', master, 2.6); puff(.3, .4, 900, now()); },
    land: () => { note(120, .16, .5, now(), 'sine', master, .4); puff(.25, .5, 700, now()); },
    trick: n => [0, 4, 7, 12, 16].slice(0, 3 + n).forEach((k, i) => note(midi(76 + k), .2, .17, now() + i * .06, 'triangle')),
    smash: () => { puff(.3, .8, 500, now(), .5); note(180, .2, .4, now(), 'square', master, .3); },
    hurt: () => { note(420, .4, .3, now(), 'sawtooth', master, .3); puff(.35, .9, 420, now(), .5); },
    heart: () => { note(659, .16, .22, now()); note(988, .3, .22, now() + .1); },
    fever: () => [60, 64, 67, 72, 76, 79, 84].forEach((k, i) => note(midi(k), .25, .2, now() + i * .05, 'square')),
    stage: () => [72, 79, 84].forEach((k, i) => note(midi(k), .4, .16, now() + i * .11, 'sine')),
    over: () => [72, 69, 65, 60].forEach((k, i) => note(midi(k), .34, .25, now() + i * .17)),
    best: () => [72, 76, 79, 84, 79, 84].forEach((k, i) => note(midi(k), .28, .22, now() + i * .12)),
    count: () => note(660, .12, .25, now(), 'sine'),
    go: () => note(1320, .35, .28, now(), 'sine')
  };

  return {
    // Browsers only allow sound after a tap.
    unlock() {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!ac && C) {
        ac = new C();
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
        master = ac.createGain(); master.gain.value = muted ? 0 : .8; master.connect(comp);
        tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 12000; tone.connect(master);
        music = ac.createGain(); music.gain.value = .5; music.connect(tone);
        const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
        hissF = ac.createBiquadFilter(); hissF.type = 'bandpass'; hissF.frequency.value = 900; hissF.Q.value = .4;
        hiss = ac.createGain(); hiss.gain.value = 0; s.connect(hissF).connect(hiss).connect(master); s.start();
        timer = setInterval(tick, 50);
      }
      if (ac && ac.state !== 'running') ac.resume().catch(() => {});
    },
    fx(name, n = 0) { if (ok()) FX[name](n); },
    music(on, restart) { playing = on; if (restart) step = 0; if (!on) this.slide(0, 0); },
    mood(isFever, isCave) {
      fever = isFever;
      if (ac && isCave !== inCave) { inCave = isCave; tone.frequency.setTargetAtTime(isCave ? 1500 : 12000, ac.currentTime, .3); }
    },
    // speed 0 to 1, carve 0 to 1
    slide(speed, carve) {
      if (!ok()) return;
      hiss.gain.setTargetAtTime(speed * .09 + carve * .16, ac.currentTime, .06);
      hissF.frequency.setTargetAtTime(500 + speed * 900 + carve * 900, ac.currentTime, .06);
    },
    quiet(on) { if (ac) { if (on) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); } },
    get muted() { return muted; },
    set muted(v) { muted = v; try { localStorage.setItem('bellyslide.muted', v ? '1' : '0'); } catch {} if (master) master.gain.value = v ? 0 : .8; }
  };
})();
