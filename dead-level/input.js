// Turns the phone's motion sensor, a drag, or the arrow keys into one tilt vector:
// x right and y down the screen, each sin(angle), the sideways part of gravity.
const Tilt = (() => {
  const RAD = Math.PI / 180, MAX = Math.sin(24 * RAD), DEAD = 0.012;
  const flat = new THREE.Vector3(0, 0, -1);
  const raw = new THREE.Vector3(0, 0, -1);        // gravity in screen axes, as the sensor sees it
  const level = new THREE.Quaternion();           // turns the angle chosen as level into flat
  const v = new THREE.Vector3();
  const out = { x: 0, y: 0 }, drag = { on: false, x0: 0, y0: 0, x: 0, y: 0 }, keys = new Set();
  let seenAt = 0, sens = 1, touch = false, perms = null, permState = '';

  function gravity(x, y, z) {
    const o = screen.orientation && screen.orientation.angle !== undefined ? screen.orientation.angle : window.orientation || 0;
    const c = Math.cos(o * RAD), s = Math.sin(o * RAD);
    const sx = x * c - y * s, sy = x * s + y * c;
    raw.lerp(v.set(sx, -sy, z), seenAt ? 0.45 : 1).normalize();
    seenAt = performance.now();
  }
  addEventListener('deviceorientation', (e) => {
    if (e.beta === null || e.gamma === null) return;
    const b = e.beta * RAD, g = e.gamma * RAD;
    gravity(Math.cos(b) * Math.sin(g), -Math.sin(b), -Math.cos(b) * Math.cos(g));
  });

  // Inside claude.ai the page must first ask its host for the sensor. Allowing it reloads the page.
  if (window.claude && window.claude.use) {
    window.claude.use('permissions').then(async (p) => {
      perms = p;
      if (p && p.state) permState = await p.state('motion');
    }).catch(() => {});
  }

  // Call from a tap. Resolves true once the sensor may be read.
  async function ask() {
    const asks = [window.DeviceMotionEvent, window.DeviceOrientationEvent].filter((E) => E && E.requestPermission);
    try {
      if (perms && perms.request && permState !== 'granted' && permState !== 'unavailable') {
        await perms.request(['motion']);
        permState = 'granted';
      }
      const all = await Promise.all(asks.map((E) => E.requestPermission()));
      return all.every((r) => r === 'granted');
    } catch (err) { return false; }
  }

  const view = document.getElementById('view');
  view.addEventListener('pointerdown', (e) => { Object.assign(drag, { on: true, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', (e) => { if (drag.on) { drag.x = e.clientX - drag.x0; drag.y = e.clientY - drag.y0; } });
  for (const t of ['pointerup', 'pointercancel']) view.addEventListener(t, () => { drag.on = false; });
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
  addEventListener('keydown', (e) => { if (KEY[e.code]) { keys.add(KEY[e.code]); touch = true; e.preventDefault(); } });
  addEventListener('keyup', (e) => keys.delete(KEY[e.code]));
  addEventListener('blur', () => { keys.clear(); drag.on = false; });

  // Some phones only report changes, so silence from a still phone is not a lost sensor.
  const live = () => seenAt > 0;

  function read() {
    let x = 0, y = 0;
    if (live() && !touch) {
      v.copy(raw).applyQuaternion(level); x = v.x * sens; y = v.y * sens;
      if (v.z > 0) { x = 0; y = 0; }                     // face down
    } else {
      if (drag.on) { x = (drag.x / 90) * MAX * 0.7; y = (drag.y / 90) * MAX * 0.7; }
      const k = MAX * 0.6;
      x += (keys.has('r') - keys.has('l')) * k; y += (keys.has('d') - keys.has('u')) * k;
    }
    const m = Math.hypot(x, y);
    const f = m < DEAD ? 0 : Math.min(MAX, m - DEAD) / m;
    out.x = x * f; out.y = y * f;
    return out;
  }

  return {
    MAX, read, ask, live,
    unavailable: () => permState === 'unavailable',
    touch: () => touch, setTouch(on) { touch = on; },
    setSens(n) { sens = n; },
    setLevel() { level.setFromUnitVectors(raw, flat); },
    trueLevel() { level.identity(); },
  };
})();
