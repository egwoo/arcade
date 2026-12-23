// Turns the phone's orientation into one number: how far its right edge is dipped, in degrees.
(function (root) {
  const RAD = Math.PI / 180;

  // Works held flat or upright: it measures the angle between the screen's
  // sideways axis and the horizon, so there is no flip when the phone passes vertical.
  function roll(beta, gamma, screenAngle) {
    const b = beta * RAD, g = gamma * RAD;
    const upX = -Math.cos(b) * Math.sin(g), upY = Math.sin(b);   // world "up" along the phone's own axes
    const a = ((Math.round(screenAngle / 90) * 90) % 360 + 360) % 360;
    const upRight = a === 0 ? upX : a === 90 ? -upY : a === 180 ? -upX : upY;
    return -Math.asin(Math.max(-1, Math.min(1, upRight))) / RAD;
  }

  // Degrees of tilt that take the penguin from the middle to the top of the wall.
  const REACH = { gentle: 34, normal: 25, quick: 17 };
  function steer(deg, zero, feel) {
    const v = (deg - zero) / (REACH[feel] || REACH.normal);
    return Math.max(-1, Math.min(1, v));
  }

  const Tilt = { roll, steer, REACH, now: 0, zero: 0, live: false, why: '' };
  if (typeof module !== 'undefined') { module.exports = Tilt; return; }

  let seen = 0;
  const angle = () => (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
  function onTilt(e) {
    if (e.beta === null || e.gamma === null) return;
    seen++; Tilt.live = true;
    Tilt.now = roll(e.beta, e.gamma, angle());
  }
  Tilt.centre = () => { Tilt.zero = Math.max(-50, Math.min(50, Tilt.now)); };

  // Asks for motion. Call it straight from a tap: iPhones refuse otherwise.
  // Resolves true once real readings arrive.
  Tilt.start = async function () {
    if (Tilt.live) return true;
    Tilt.why = '';
    const ask = C => (C && C.requestPermission ? C.requestPermission() : Promise.resolve('granted'));
    let answer = Promise.all([ask(window.DeviceOrientationEvent), ask(window.DeviceMotionEvent)])
      .catch(e => { Tilt.why = e.name || 'refused'; return ['denied']; });
    answer = await answer;
    if (!Tilt.why && answer[0] !== 'granted') Tilt.why = 'motion ' + answer[0];
    window.removeEventListener('deviceorientation', onTilt);
    window.addEventListener('deviceorientation', onTilt);
    seen = 0;
    for (let i = 0; i < 16 && seen < 2; i++) await new Promise(r => setTimeout(r, 100));
    return seen >= 2;
  };

  root.Tilt = Tilt;
})(typeof window !== 'undefined' ? window : globalThis);
