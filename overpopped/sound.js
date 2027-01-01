// All sound is made on the spot; there are no audio files.
const SND = (() => {
  let ac, out, on = true, noise;
  function wake() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume();
  }
  function tone(f, t, len, vol, type = 'triangle', to) {
    if (!on || !ac) return; const a = ac.currentTime + t, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, a); if (to) o.frequency.exponentialRampToValueAtTime(to, a + len);
    v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(vol, a + .008); v.gain.exponentialRampToValueAtTime(.0008, a + len);
    o.connect(v).connect(out); o.start(a); o.stop(a + len + .02);
  }
  function hiss(t, len, vol, freq, q = 1, type = 'bandpass') {
    if (!on || !ac) return; const a = ac.currentTime + t, n = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    n.buffer = noise; n.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(vol, a); v.gain.exponentialRampToValueAtTime(.0008, a + len);
    n.connect(f).connect(v).connect(out); n.start(a, Math.random() * .8); n.stop(a + len + .02);
  }
  let lastPop = 0;
  return {
    wake, set on(v) { on = v; }, get on() { return on; },
    key: () => hiss(0, .03, .12, 2600, 2),
    pop() { const n = performance.now(); if (n - lastPop < 22) return; lastPop = n; const f = 380 + Math.random() * 520; tone(f, 0, .05, .16, 'sine', f * 2.1); hiss(0, .025, .2, 2400 + Math.random() * 1500, 1.5); },
    whoosh: () => hiss(0, .22, .18, 900, .7),
    yes() { hiss(0, .06, .5, 500, 1); tone(659, .05, .18, .16); tone(988, .13, .3, .16); },
    no() { hiss(0, .07, .6, 320, 1); tone(196, .05, .2, .22, 'square', 150); tone(147, .2, .34, .2, 'square', 104); },
    oops: () => tone(220, 0, .12, .12, 'triangle', 180),
    tick: () => { tone(1250, 0, .04, .14, 'square'); },
    late() { tone(330, 0, .18, .2, 'sawtooth', 300); tone(247, .18, .4, .2, 'sawtooth', 200); },
    boom() { hiss(0, .9, .9, 240, .5, 'lowpass'); tone(150, 0, .7, .5, 'sine', 36); for (let i = 0; i < 46; i++) { const t = .05 + Math.random() * 1.3, f = 350 + Math.random() * 700; tone(f, t, .05, .1, 'sine', f * 2); } [392, 370, 349, 330].forEach((f, i) => tone(f, .9 + i * .28, i === 3 ? .9 : .27, .16, 'sawtooth', i === 3 ? f * .94 : f)); },
    win(big) { const n = big ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]; n.forEach((f, i) => { tone(f, i * .09, .4, .17); tone(f / 2, i * .09, .4, .09, 'sine'); }); if (big) hiss(.5, 1.4, .1, 6000, .4, 'highpass'); },
  };
})();
