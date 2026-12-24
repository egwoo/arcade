// Every sound is made here with Web Audio; the rolling noise follows the marble's speed.
const Sound = (() => {
  let ctx = null, master, rock, roll, rollFilter, noiseBuf, on = true;
  function start() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
        rollFilter = ctx.createBiquadFilter(); rollFilter.type = 'bandpass'; rollFilter.Q.value = 1.2;
        roll = ctx.createGain(); roll.gain.value = 0;
        src.connect(rollFilter).connect(roll).connect(master);
        const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 130;
        rock = ctx.createGain(); rock.gain.value = 0; src.connect(low).connect(rock).connect(master); src.start();
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch (e) { ctx = null; }
  }
  function tone(f, len, { type = 'triangle', to = f, vol = 0.2, at = 0 } = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len);
  }
  function thud(vol, freq, len = 0.09) {
    if (!ctx) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + len);
  }
  const loud = (v) => Math.min(0.5, v * 0.05);
  return {
    start,
    setOn(v) { on = v; if (ctx) master.gain.value = v ? 1 : 0; },
    rolling(speed, surf) {
      if (!ctx) return;
      const t = ctx.currentTime;
      roll.gain.setTargetAtTime(Math.min(0.2, speed * 0.02) * (surf === 'ice' ? 0.4 : surf === 'grit' ? 1.6 : 1), t, 0.04);
      rollFilter.frequency.setTargetAtTime((surf === 'ice' ? 900 : 180) + speed * 70, t, 0.05);
    },
    rumble(v) { if (ctx) rock.gain.setTargetAtTime(v * v * 1.6, ctx.currentTime, 0.08); },
    load() { thud(0.3, 700, 0.12); tone(240, 0.12, { type: 'square', to: 180, vol: 0.06 }); },
    cannon() { thud(0.9, 420, 0.5); tone(140, 0.4, { type: 'sine', to: 38, vol: 0.4 }); },
    whoosh() { tone(300, 0.7, { type: 'sine', to: 1200, vol: 0.12 }); },
    pop() { tone(900, 0.1, { type: 'sine', to: 300, vol: 0.25 }); },
    change(kind) { if (kind === 'paper') { thud(0.2, 5000, 0.25); tone(880, 0.25, { type: 'sine', to: 1320, vol: 0.12 }); } else { tone(420, 0.5, { type: 'square', to: 400, vol: 0.06 }); tone(1130, 0.6, { to: 1100, vol: 0.12 }); } },
    swap(on) { tone(on ? 440 : 660, 0.09, { type: 'square', vol: 0.07 }); tone(on ? 660 : 440, 0.14, { type: 'square', vol: 0.07, at: 0.08 }); },
    smash() { thud(0.5, 1800, 0.2); tone(210, 0.09, { type: 'square', to: 90, vol: 0.12 }); },
    drum(high) { tone(high ? 95 : 150, high ? 0.6 : 0.3, { type: 'sine', to: high ? 48 : 85, vol: 0.45 }); thud(0.18, 900, 0.05); },
    squash() { thud(0.9, 300, 0.4); tone(200, 0.35, { type: 'sine', to: 45, vol: 0.4 }); },
    wall(v) { thud(loud(v), 900); tone(190, 0.07, { to: 120, vol: loud(v) * 0.7 }); },
    land(v) { thud(loud(v) * 1.2, 500, 0.14); },
    clack(v) { tone(1900, 0.05, { type: 'square', to: 1500, vol: loud(v) * 0.4 }); thud(loud(v), 3000, 0.04); },
    bumper() { tone(320, 0.16, { type: 'square', to: 760, vol: 0.1 }); thud(0.25, 1500); },
    gem(n) { [0, 4, 7].forEach((s, i) => tone(784 * 2 ** ((s + n * 2) / 12), 0.22, { vol: 0.14, at: i * 0.055 })); },
    launch() { tone(170, 0.45, { type: 'sawtooth', to: 900, vol: 0.12 }); thud(0.35, 700, 0.18); },
    crack() { thud(0.16, 2200, 0.05); },
    check() { tone(392, 0.14, { vol: 0.2 }); tone(587, 0.3, { vol: 0.2, at: 0.1 }); },
    fall() { tone(620, 0.6, { type: 'sine', to: 70, vol: 0.25 }); },
    respawn() { tone(180, 0.18, { to: 420, vol: 0.12 }); },
    level() { tone(523, 0.12, { vol: 0.16 }); tone(1047, 0.35, { vol: 0.16, at: 0.09 }); },
    goal() { [0, 4, 7, 12, 16].forEach((s, i) => tone(392 * 2 ** (s / 12), 0.7, { vol: 0.15, at: i * 0.09 })); },
  };
})();
