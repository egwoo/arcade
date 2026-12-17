// Exercise the actual title sequencer without requiring audio hardware in CI.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

function startup({ autoplay = false, arcade = false, music = true, mix = 'tv' } = {}) {
  const stats = { contexts: 0, notes: 0, timers: 0 };
  const listeners = new Map();
  let allowed = autoplay;
  const param = {
    setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}
  };
  const node = () => ({
    gain: param, frequency: param, delayTime: {}, Q: {}, connect() {}, setPeriodicWave() {},
    start() { stats.notes++; }, stop() {}
  });
  class AudioContext {
    constructor() {
      this.state = allowed ? 'running' : 'suspended';
      this.currentTime = 0;
      this.sampleRate = 8000;
      stats.contexts++;
    }
    createPeriodicWave() {}
    createGain() { return node(); }
    createDelay() { return node(); }
    createDynamicsCompressor() {
      return { connect() {}, threshold: {}, knee: {}, ratio: {}, attack: {}, release: {} };
    }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() { return node(); }
    createBiquadFilter() { return node(); }
    createOscillator() { return node(); }
    async resume() {
      if (allowed) {
        this.state = 'running';
        this.onstatechange();
      }
    }
  }
  const window = { AudioContext, addEventListener: (type, fn) => listeners.set(type, fn) };
  if (arcade) {
    window.picnicAudio = new AudioContext();
    window.picnicAudio.state = 'running';
  }
  const scope = vm.createContext({
    window, URLSearchParams, location: { search: '?mix=' + mix },
    localStorage: { getItem: () => JSON.stringify({ music }) },
    document: { querySelector: () => ({ getContext() {} }) },
    setInterval() { stats.timers++; }
  });
  // Nothing else, including the game scripts and fonts, has loaded yet.
  for (const file of ['ink.js', 'band.js']) {
    vm.runInContext(readFileSync(join(__dirname, '..', file), 'utf8'), scope, { filename: file });
  }
  return {
    stats, band: vm.runInContext('band', scope),
    gesture(event) { allowed = true; listeners.get(event)(); }
  };
}

test('every title theme plays immediately when autoplay is available', () => {
  for (const mix of ['all', 'tv', 'fun', 'eleven']) {
    const { stats, band } = startup({ autoplay: true, mix });
    assert.equal(band.waiting, false);
    assert.ok(stats.notes > 0, mix);
  }
});

test('the opening uses the running context from the Arcade card without a second tap', () => {
  const { stats, band, gesture } = startup({ arcade: true });
  assert.ok(stats.notes > 0);
  assert.equal(band.waiting, false);
  gesture('pointerup');
  assert.equal(stats.timers, 1);
  assert.equal(stats.contexts, 1);
});

test('blocked autoplay recovers from a gesture anywhere, including touchend on iPhone', () => {
  for (const event of ['pointerup', 'touchend', 'click', 'keydown']) {
    const { stats, band, gesture } = startup();
    assert.equal(stats.notes, 0);
    assert.equal(band.waiting, true);
    gesture(event);
    assert.equal(band.waiting, false);
    assert.ok(stats.notes > 0, event);
    assert.equal(stats.contexts, 1);
    assert.equal(stats.timers, 1);
  }
});

test('saved music off stays silent at launch and on a background tap', () => {
  const { stats, band, gesture } = startup({ autoplay: true, music: false });
  gesture('touchend');
  assert.equal(band.waiting, false);
  assert.equal(stats.contexts, 0);
  assert.equal(stats.notes, 0);
});
