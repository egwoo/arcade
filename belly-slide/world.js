// Everything you see: the slide, sky, scenery, props and the penguin.
// The world is straight in memory. A small shader change moves each point to where the slide's
// shape (drops, turns, how curved the floor is) puts it, reading that shape from a tiny texture.
window.World = (() => {
  const T = THREE, S = window.Slide, R = S.R, K0 = 1 / R;
  const NS = 140, BACK = 20;         // shape samples, 2 m apart, from 20 m behind the penguin
  const shape = new Float32Array(NS * 2 * 4), shapeTex = new T.DataTexture(shape, NS, 2, T.RGBAFormat, T.FloatType);
  const uShape = { value: shapeTex }, uD0 = { value: 0 };
  let tk = null, here = 0;           // the track being drawn, and how far along it the penguin is
  let renderer, scene, cam, sun, sky, amb, ice, iceTex, hills, trees = [], cave, crystals, pen, puffs, flakes, shade;
  let W = 1, H = 1, shake = 0;
  const dummy = new T.Object3D(), col = new T.Color();

  // what: 'prop' follows the slide, 'ice' is the slide itself, 'bank' is the hills beside it.
  function bent(mat, what = 'prop') {
    mat.customProgramCacheKey = () => 'bent-' + what;
    mat.onBeforeCompile = sh => {
      sh.uniforms.uShape = uShape; sh.uniforms.uD0 = uD0;
      sh.vertexShader = `uniform highp sampler2D uShape; uniform float uD0; varying float vHole;
        vec4 shapeAt(int row, float i) { int a = int(i); return mix(texelFetch(uShape, ivec2(a, row), 0), texelFetch(uShape, ivec2(a + 1, row), 0), i - float(a)); }
        ` + sh.vertexShader.replace('#include <project_vertex>', `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelMatrix * mvPosition;
        float at = clamp((-mvPosition.z - uD0) / 2.0, 0.0, ${NS - 1}.0 - 0.001);
        vec4 A = shapeAt(0, at), B = shapeAt(1, at);
        vHole = B.y;
        ${what === 'ice' ? `
          float an = transformed.x * A.w * ${R}.0 * A.z;
          mvPosition.x = sin(an) / A.z; mvPosition.y = (1.0 - cos(an)) / A.z;
          vNormal = normalize((viewMatrix * vec4(-sin(an), cos(an), cos(an) * B.z, 0.0)).xyz);` : ''}
        ${what === 'bank' ? `
          mvPosition.x += sign(mvPosition.x) * B.w; mvPosition.y += B.x;
          float up = (vec4(vNormal, 0.0) * viewMatrix).y;
          vNormal = normalize(vNormal + (viewMatrix * vec4(0.0, 0.0, B.z * up, 0.0)).xyz);` : ''}
        mvPosition.xy += A.xy;
        mvPosition = viewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
      if (what !== 'prop') sh.fragmentShader = 'varying float vHole;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (vHole > .5) discard;');
    };
    return mat;
  }
  const paint = bent(new T.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x333333 }));
  const both = bent(new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x446677, side: T.DoubleSide }));
  const stiff = new T.MeshPhongMaterial({ vertexColors: true, shininess: 30, specular: 0x333333 });   // the penguin turns by itself
  const glow = bent(new T.MeshBasicMaterial({ vertexColors: true }));

  // How far the edge of the ice has moved from the usual chute, for the hills to follow.
  const bankX0 = R * Math.sin(1.27), bankY0 = R - R * Math.cos(1.27);
  function bankShift(d) { const k = tk.at(tk.K, d), a = Math.min(1.27, k * R * (tk.at(tk.E, d) - .05)); return [Math.sin(a) / k - bankX0, (1 - Math.cos(a)) / k - bankY0 + tk.at(tk.B, d)]; }
  // Called once a frame before anything is placed.
  function ride(track, d) {
    tk = track; here = d;
    const first = Math.floor((d - BACK) / 2) * 2, x = tk.at(tk.X, d), y = tk.height(d), hd = (tk.at(tk.X, d + 1) - tk.at(tk.X, d - 1)) / 2;
    for (let i = 0; i < NS; i++) {
      const at = first + i * 2, [bx, by] = bankShift(at), j = i * 4, q = (NS + i) * 4;
      shape[j] = tk.at(tk.X, at) - x - hd * (at - d); shape[j + 1] = tk.height(at) - y; shape[j + 2] = tk.at(tk.K, at); shape[j + 3] = tk.at(tk.E, at);
      shape[q] = by; shape[q + 1] = tk.at(tk.O, at); shape[q + 2] = tk.slope(at); shape[q + 3] = bx;
    }
    shapeTex.needsUpdate = true; uD0.value = first - d;
    return hd;
  }

  // Joins coloured pieces into one shape, so each prop is a single draw.
  // piece: [geometry, colour, [x,y,z], [rx,ry,rz], [sx,sy,sz]]
  function fuse(pieces) {
    const P = [], N = [], C = [];
    for (const [g0, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of pieces) {
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      dummy.position.set(...p); dummy.rotation.set(...r); dummy.scale.set(...s); dummy.updateMatrix();
      g.applyMatrix4(dummy.matrix); col.set(c);
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) C.push(col.r, col.g, col.b);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    dummy.scale.set(1, 1, 1); dummy.rotation.set(0, 0, 0);
    return g;
  }
  const mesh = (g, m = paint) => { const o = new T.Mesh(g, m); o.frustumCulled = false; return o; };
  const ball = (r, w = 14, h = 10) => new T.SphereGeometry(r, w, h);
  const cone = (r, h, n = 9) => new T.ConeGeometry(r, h, n);
  const box = (x, y, z) => new T.BoxGeometry(x, y, z);
  const tube = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
  const lump = (r, d, seed) => {        // a faceted boulder
    const g = new T.IcosahedronGeometry(r, d), p = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .22 * Math.sin(v.x * 5 + seed) * Math.cos(v.y * 4 + v.z * 6 + seed); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    g.computeVertexNormals(); return g;
  };

  const GEO = {};
  function props() {
    GEO.rock = fuse([[lump(.95, 1, 2), '#5b7690', [0, .45, 0]], [lump(.5, 1, 5), '#6c88a3', [.75, .2, .35]], [lump(.72, 1, 2), '#ffffff', [-.05, .98, 0], [0, .4, 0], [1, .5, 1]]]);
    GEO.snowman = fuse([
      [ball(.62), '#ffffff', [0, .5, 0]], [ball(.45), '#ffffff', [0, 1.25, 0]], [ball(.33), '#ffffff', [0, 1.85, 0]],
      [cone(.08, .45, 8), '#ff8a2b', [0, 1.85, .45], [Math.PI / 2, 0, 0]],
      [ball(.05), '#1b2a3d', [-.12, 1.96, .29]], [ball(.05), '#1b2a3d', [.12, 1.96, .29]],
      [ball(.05), '#1b2a3d', [0, 1.4, .43]], [ball(.05), '#1b2a3d', [0, 1.18, .45]],
      [new T.TorusGeometry(.31, .09, 8, 16), '#1fa58a', [0, 1.6, 0], [Math.PI / 2, 0, 0]],
      [tube(.36, .36, .06, 14), '#1b2a3d', [0, 2.12, 0]], [tube(.23, .25, .36, 14), '#1b2a3d', [0, 2.3, 0]],
      [tube(.03, .03, .9, 5), '#7a4d2e', [-.75, 1.4, 0], [0, 0, 1]], [tube(.03, .03, .9, 5), '#7a4d2e', [.75, 1.4, 0], [0, 0, -1]]]);
    GEO.wall = fuse([[box(1.44, 1.35, .9), '#49b6e6', [0, .6, 0]], [box(1.5, .28, 1), '#ffffff', [0, 1.36, 0]], [box(.12, .8, .04), '#c4f0ff', [-.45, .65, .46], [0, 0, -.3]], [box(.07, .5, .04), '#c4f0ff', [-.22, .72, .46], [0, 0, -.3]]]);
    GEO.ball = fuse([[ball(1.05, 18, 14), '#f7fcff'], ...[...Array(14)].map((_, i) => { const a = i * 2.4, y = 1 - i / 6.5, r = Math.sqrt(1 - y * y); return [lump(.26, 0, i), i % 3 ? '#b9dff2' : '#7a94ab', [Math.cos(a) * r * .92, y * .92, Math.sin(a) * r * .92]]; })]);
    const wedge = new T.BufferGeometry(), a = [-1.3, 0, 1.7], b = [1.3, 0, 1.7], c = [-1.3, 1.05, -1.5], d = [1.3, 1.05, -1.5], e = [-1.3, 0, -1.5], f = [1.3, 0, -1.5];
    wedge.setAttribute('position', new T.Float32BufferAttribute([a, b, d, a, d, c, a, c, e, b, f, d, c, d, f, c, f, e].flat(), 3)); wedge.computeVertexNormals();
    const arrow = z => [[box(.75, .06, .22), '#ffffff', [-.27, .56 - z * .33 + .06, z], [.32, -.7, 0]], [box(.75, .06, .22), '#ffffff', [.27, .56 - z * .33 + .06, z], [.32, .7, 0]]];
    GEO.ramp = fuse([[wedge, '#ff5a4d'], ...arrow(.75), ...arrow(-.05), ...arrow(-.85)]);
    const fish = (body, fin) => fuse([[ball(.34, 12, 8), body, [0, 0, 0], [0, 0, 0], [1.25, .8, .5]], [cone(.27, .4, 4), fin, [-.55, 0, 0], [0, 0, -Math.PI / 2], [1, 1, .4]], [cone(.15, .28, 4), fin, [.02, .3, 0], [0, 0, .3], [1, 1, .4]], [ball(.06, 6, 5), '#14283c', [.25, .07, .14]], [ball(.06, 6, 5), '#14283c', [.25, .07, -.14]]]);
    GEO.fish = fish('#ff9f2e', '#ff6a3d'); GEO.gold = fish('#ffe14a', '#fff3b0');
    GEO.tree = pine('#1f7f78', '#ffffff', .82); GEO.crystal = fuse([[cone(.6, 2.5, 6), '#8fe9ff', [0, 1.05, 0]], [cone(.42, 1.6, 5), '#ff9be0', [.62, .6, .1], [0, 0, -.5]], [cone(.4, 1.4, 5), '#b9a2ff', [-.6, .5, .15], [0, 0, .55]]]);
    const cloth = (x, s) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([x, 2.7, 0, x, 1.75, 0, x + s * .95, 2.2, 0, x, 2.7, -.02, x + s * .95, 2.2, -.02, x, 1.75, -.02], 3)); g.computeVertexNormals(); return g; };
    GEO.gate = fuse([-1, 1].flatMap(s => [[tube(.07, .07, 2.8, 6), '#ffffff', [s * 1.65, 1.4, 0]], [cloth(s * 1.65, -s), s < 0 ? '#ff4d6d' : '#2f7bff'], [cloth(s * 1.65, -s), s < 0 ? '#ff4d6d' : '#2f7bff', [0, 0, 0], [0, 0, 0], [1, 1, -1]]]));
    // An ice arch over the sky bridge, with legs that go down into the mist.
    GEO.arch = fuse([...[-1, 1].flatMap(s => [[box(1.1, 40, 1.3), '#6cc6ea', [s * 6.1, -14, 0]], [box(1.5, .7, 1.7), '#ffffff', [s * 6.1, 6.2, 0]], [box(1.5, .5, 1.7), '#ffffff', [s * 6.1, 1.6, 0]]]), [new T.TorusGeometry(6.1, .5, 6, 18, Math.PI), '#9fe0fa', [0, 6.2, 0]], [new T.TorusGeometry(6.35, .34, 6, 18, Math.PI), '#ffffff', [0, 6.45, 0]]]);
    GEO.hoop = fuse([...Array(12)].map((_, i) => [new T.TorusGeometry(4.86, .12, 5, 5, .4), ['#5ef2ff', '#8dffcf', '#ff7ad1', '#ffe14a'][Math.floor(i / 3)], [0, 5, 0], [0, 0, Math.PI * 1.5 - 2.55 + i * .425]]));
    GEO.cliff = cliff(); GEO.deckL = deck(-1); GEO.deckR = deck(1);
    const h = new T.Shape(); h.moveTo(0, -.5); h.bezierCurveTo(-.9, .1, -.5, .75, 0, .3); h.bezierCurveTo(.5, .75, .9, .1, 0, -.5);
    GEO.heart = fuse([[new T.ExtrudeGeometry(h, { depth: .16, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }), '#ff4d6d', [0, 0, -.08]]]);
    GEO.flag = fuse([[tube(.07, .07, 5, 8), '#ffffff', [-4.7, 4.6, 0]], [tube(.07, .07, 5, 8), '#ffffff', [4.7, 4.6, 0]], [box(9.4, 1, .08), '#ff4d6d', [0, 6.4, 0]],
      ...[...Array(20)].map((_, i) => [box(.47, .5, .1), '#ffffff', [-4.46 + i * .47, i % 2 ? 6.15 : 6.65, 0]])]);
  }

  const pine = (leaf, tip, k = 1) => fuse([[tube(.22, .3, 1.4, 6), '#6b4630', [0, .5, 0]],
    [cone(1.7, 2.2, 8), leaf, [0, 1.9, 0]], [cone(1.35, 1.9, 8), leaf, [0, 3.1, 0], [0, .4, 0]], [cone(.95, 1.7, 8), leaf, [0, 4.2, 0]],
    [cone(1.25, .9, 8), tip, [0, 2.6, 0]], [cone(.95, .8, 8), tip, [0, 3.72, 0], [0, .4, 0]], [cone(.6, .95, 8), tip, [0, 4.62, 0]]]).scale(k * .8, k, k * .8);
  // Builds a shape from four-cornered faces: [corner, corner, corner, corner, colour].
  function faces(list) {
    const P = [], C = [];
    for (const [a, b, c, d, colour] of list) { P.push(...a, ...b, ...c, ...a, ...c, ...d); col.set(colour); for (let i = 0; i < 6; i++) C.push(col.r, col.g, col.b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
  }
  // The far wall of a canyon, cut to the shape of the slide on top.
  function cliff() {
    const top = [], F = [], n = 44;
    for (let i = 0; i <= n; i++) {
      const t = i / n * 2 - 1, a = Math.abs(t);
      if (a < .5) { const th = t * 2 * 1.32; top.push([R * Math.sin(th), R - R * Math.cos(th)]); }
      else { const u = (a - .5) * 2; top.push([Math.sign(t) * (R * Math.sin(1.32) + u * u * 75), bankY0 + .9 + u * u * 11 + Math.sin(i * 2.1) * .5]); }
    }
    const bands = [[0, '#ffffff'], [.7, '#c9efff'], [2.2, '#7fcdee'], [7, '#4fa9d6'], [16, '#3a86b8'], [34, '#2b6898'], [90, '#2b6898']];
    for (let i = 0; i < n; i++) for (let j = 0; j < bands.length - 1; j++) {
      const p = (k, m) => [top[k][0], top[k][1] - bands[m][0], (k % 2 ? .9 : -.3) * Math.min(1, m * .5)];
      F.push([p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), bands[j][1]]);
    }
    return faces(F);
  }
  // The raised road at a fork: a ramp up, then a long shelf that ends in the air.
  function deck(side) {
    const F = [], { len, ramp, H, in: edge } = S.DECK, k = .031, cols = [edge, edge + .06, .62, .95, 1.28, 1.6, 1.98];
    const p = (th, z, h) => { const a = k * R * th; return [side * Math.sin(a) / k, (1 - Math.cos(a)) / k + h, -z]; };
    const rise = z => H * S.ease(Math.min(1, z / ramp)) + .03;
    for (let z = 0; z < len; z += 2) {
      const a = rise(z), b = rise(z + 2);
      for (let i = 0; i < cols.length - 1; i++) F.push([p(cols[i], z, a), p(cols[i + 1], z, a), p(cols[i + 1], z + 2, b), p(cols[i], z + 2, b), i === 0 ? '#ffffff' : z % 12 < 2 ? '#8fd6f4' : z < ramp ? '#ffd479' : '#c9eefc']);
      F.push([p(edge, z, -.3), p(edge, z, a - .5), p(edge, z + 2, b - .5), p(edge, z + 2, -.3), z % 8 < 4 ? '#3f9fd0' : '#4badda']);
      F.push([p(edge, z, a - .5), p(edge, z, a), p(edge, z + 2, b), p(edge, z + 2, b - .5), '#ffffff']);
    }
    return faces(F);
  }

  const pools = {}, MAT = () => ({ fish: shiny, gold: shiny, heart: shiny, hoop: glow, cliff: both, deckL: both, deckR: both, gate: both });
  function take(k) { const m = (pools[k] = pools[k] || []).pop() || mesh(GEO[k], MAT()[k] || paint); m.visible = true; m.scale.setScalar(1); m.rotation.set(0, 0, 0); scene.add(m); return m; }
  function give(k, m) { scene.remove(m); pools[k].push(m); }
  const shiny = bent(new T.MeshPhongMaterial({ vertexColors: true, shininess: 80, specular: 0x888888, emissive: 0x553311, emissiveIntensity: .55 }));

  // A spot in the chute: angle around, height off the ice.
  // Near the ice, height is measured straight off the surface; high in the air it is straight up.
  function spot(th, h, v, d = here) {
    const k = tk ? tk.at(tk.K, d) : K0, a = k * R * th, off = 1.2 * (1 - Math.exp(-Math.max(0, h) / 1.2));
    return v.set(Math.sin(a) / k - off * Math.sin(a), (1 - Math.cos(a)) / k + off * Math.cos(a) + h - off, v.z);
  }
  const lean = (th, d = here) => (tk ? tk.at(tk.K, d) : K0) * R * th;

  function iceTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
    const g = x.createLinearGradient(0, 0, 512, 0);
    [[0, 'rgba(255,255,255,1)'], [.14, 'rgba(150,215,240,1)'], [.5, 'rgba(96,190,232,1)'], [.86, 'rgba(150,215,240,1)'], [1, 'rgba(255,255,255,1)']].forEach(([a, b]) => g.addColorStop(a, b));
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const r = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 90; i++) {           // scratches along the slide show the speed
      x.strokeStyle = `rgba(255,255,255,${r(.15, .6)})`; x.lineWidth = r(1, 5); const px = r(20, 492), py = r(0, 512), l = r(40, 220);
      for (const o of [-512, 0, 512]) { x.beginPath(); x.moveTo(px, py + o); x.lineTo(px + r(-3, 3), py + l + o); x.stroke(); }
    }
    for (const py of [0, 256]) { x.fillStyle = 'rgba(40,140,196,.34)'; x.fillRect(0, py, 512, 12); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, py + 12, 512, 5); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t;
  }

  let chuteMesh;
  function chute() {
    // Across is stored as -1 to 1; the shader curls it into a chute, a tube or open ground.
    const NA = 40, NZ = 134, z0 = 18, P = [], N = [], U = [], I = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NA; i++) {
      const z = z0 - j * 2, a = -1 + 2 * i / NA;
      P.push(a, 0, z); N.push(0, 1, 0); U.push(i / NA, -z / 16);
      if (i < NA && j < NZ) { const k = j * (NA + 1) + i; I.push(k, k + 1, k + NA + 1, k + 1, k + NA + 2, k + NA + 1); }
    }
    const g = new T.BufferGeometry(); g.setIndex(I);
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    iceTex = iceTexture();
    ice = bent(new T.MeshPhongMaterial({ map: iceTex, shininess: 90, specular: 0x556677, side: T.DoubleSide }), 'ice');
    chuteMesh = mesh(g, ice); scene.add(chuteMesh);
  }

  // Snowy banks. Their bumps repeat every 80 m, so sliding the mesh by up to 80 m looks endless.
  function banks() {
    const NX = 14, NZ = 84, len = 336, x0 = bankX0, y0 = bankY0, P = [], I = [];
    const bump = (x, z) => { const k = z * Math.PI * 2 / 80; return Math.sin(k + x * .3) * .9 + Math.sin(k * 2 + x * .17) * .6 + Math.sin(k * 3 - x * .5) * .3; };
    for (const s of [-1, 1]) {
      const base = P.length / 3;
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const u = i / NX, x = x0 + u * u * 95, z = 94 - len * j / NZ, rise = Math.min(1, u * 5);
        P.push(s * x, y0 - .12 + (i === 0 ? 0 : i === 1 ? .55 : .35) + rise * (bump(x * s, z) * .8 + .3) + u * u * 13, z);
        if (i < NX && j < NZ) { const k = base + j * (NX + 1) + i; s > 0 ? I.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1) : I.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); }
      }
    }
    const g = new T.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    hills = mesh(g, bent(new T.MeshPhongMaterial({ color: 0xffffff, shininess: 5 }), 'bank')); scene.add(hills);
    hills.userData.ground = (x, z) => { const ax = Math.abs(x), u = Math.sqrt(Math.max(0, (ax - x0) / 95)); return y0 + .23 + Math.min(1, u * 5) * (bump(x, z) * .8 + .3) + u * u * 13; };
  }

  function forest() {
    [pine('#1f7f78', '#ffffff'), pine('#2c9a83', '#f2fbff')].forEach((g, v) => {
      const m = new T.InstancedMesh(g, paint, 80); m.frustumCulled = false; scene.add(m);
      const list = [...Array(80)].map((_, i) => ({ s: Math.random() < .5 ? -1 : 1, x: 7.2 + Math.random() ** 1.6 * 46, z: i * 3 + Math.random() * 3, k: .75 + Math.random() * .85, r: Math.random() * 6 }));
      trees.push({ m, list, v });
    });
  }

  function cavern() {
    const g = new T.CylinderGeometry(8.2, 8.2, S.STAGE, 14, 230, true, 0, Math.PI * 2); g.rotateX(Math.PI / 2);
    const p = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.y, v.x), n = 1 + .1 * Math.sin(a * 5 + v.z * .4) + .07 * Math.sin(a * 9 - v.z * .23); p.setXYZ(i, v.x * n, v.y * n, v.z); }
    const flat = g.toNonIndexed(); flat.computeVertexNormals();
    cave = new T.Group(); cave.visible = false;
    cave.add(mesh(flat, bent(new T.MeshPhongMaterial({ color: 0x2b78a8, side: T.BackSide, flatShading: true, shininess: 60, specular: 0x4488aa }))));
    const mouth = new T.TorusGeometry(8.3, 1.5, 7, 18); mouth.translate(0, 0, S.STAGE / 2); const m2 = new T.TorusGeometry(8.3, 1.5, 7, 18); m2.translate(0, 0, -S.STAGE / 2);
    cave.add(mesh(fuse([[mouth, '#ffffff'], [m2, '#ffffff']])));
    crystals = new T.InstancedMesh(fuse([[cone(.45, 2.6, 5), '#ffffff', [0, 1.2, 0]], [cone(.3, 1.6, 5), '#dddddd', [.45, .7, 0], [0, 0, -.45]], [cone(.26, 1.3, 5), '#cccccc', [-.4, .55, .1], [0, 0, .5]]]), glow, 170);
    crystals.frustumCulled = false;
    const tint = ['#5ef2ff', '#ff7ad1', '#8dffcf', '#6fb0ff'];
    for (let i = 0; i < 170; i++) {
      const a = -.35 + Math.random() * (Math.PI + .7), r = 7.6;
      dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, S.STAGE / 2 - 4 - i * (S.STAGE - 8) / 170); dummy.rotation.set(0, 0, a + Math.PI / 2); dummy.scale.setScalar(.6 + Math.random() * .9); dummy.updateMatrix();
      crystals.setMatrixAt(i, dummy.matrix); crystals.setColorAt(i, col.set(tint[i % 4]));
    }
    dummy.scale.setScalar(1); cave.add(crystals); cave.position.y = 2.4; scene.add(cave);
  }

  function heavens() {
    sky = new T.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { top: { value: new T.Color() }, low: { value: new T.Color() }, hill: { value: new T.Color() }, inv: { value: new T.Matrix4() }, wld: { value: new T.Matrix4() }, t: { value: 0 }, turn: { value: 0 }, night: { value: 0 }, sun: { value: new T.Color() } },
      vertexShader: 'uniform mat4 inv, wld; varying vec3 dir; void main(){ vec4 v = inv * vec4(position.xy, 1., 1.); dir = (wld * vec4(v.xyz / v.w, 0.)).xyz; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `
        varying vec3 dir; uniform vec3 top, low, hill, sun; uniform float t, turn, night;
        float h1(float n){ return fract(sin(n * 91.7) * 4375.5); }
        float ridge(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.), f); }
        void main(){
          vec3 d = normalize(dir); float a = atan(d.x, -d.z) + turn, y = d.y;
          vec3 c = mix(low, top, smoothstep(-.02, .62, y));
          float sa = .16 - turn * .3; float sd = acos(clamp(dot(d, normalize(vec3(sin(sa), .33, -cos(sa)))), -1., 1.));
          c += sun * (smoothstep(.062, .055, sd) * .9 + .22 * exp(-sd * 7.));
          if (night > 0.) {
            vec2 g = vec2(a * 60., y * 60.), id = floor(g); float s = h1(id.x + id.y * 57.);
            c += night * step(.965, s) * smoothstep(.4, .05, length(fract(g) - .5)) * (.6 + .4 * sin(t * 2. + s * 90.));
            for (float k = 0.; k < 3.; k++) {
              float line = .3 + k * .13 + .07 * sin(a * 4. + t * .35 + k * 2.) + .03 * sin(a * 11. - t * .6 + k);
              float u = y - line; float v = smoothstep(-.015, .02, u) * exp(-max(u, 0.) * 6.5) * (.65 + .35 * sin(a * 45. + t + k * 3.));
              c += night * v * mix(vec3(.15, 1., .62), vec3(.3, .45, 1.), clamp(u * 4. + k * .22, 0., 1.)) * .75;
            }
          }
          float m2 = .06 + .17 * ridge(a * 6. + 4.) + .03 * ridge(a * 23.);
          float m1 = .015 + .12 * ridge(a * 9.) + .02 * ridge(a * 31.);
          vec3 far = mix(hill, low, .55), near = mix(hill, low, .25);
          if (y < m2) { c = far; if (y > m2 - .035 - .02 * ridge(a * 70.)) c = mix(vec3(1.), low, .35) * (1. - night * .45); }
          if (y < m1) { c = near; if (y > m1 - .028 - .02 * ridge(a * 80.)) c = mix(vec3(1.), low, .15) * (1. - night * .45); }
          c = mix(low, c, smoothstep(-.05, .05, y));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`
    });
    const q = mesh(new T.PlaneGeometry(2, 2), sky); q.renderOrder = -10; scene.add(q);
  }

  // top sky, horizon, mountains, snow, chute tint, sunlight, brightness, night, sun disc
  const LOOK = [
    ['#2a8fd6', '#ffd9c2', '#5f86b8', '#ffffff', '#ffffff', '#fff0dd', 1, 0, '#ffe9b8'],
    ['#1583d1', '#c9f0ff', '#4b8fc0', '#ffffff', '#f2fdff', '#ffffff', 1.1, 0, '#fff6d0'],
    ['#0a2f4f', '#0f4a72', '#0c3656', '#a9d8f2', '#8fd2f5', '#a5e6ff', .85, 0, '#000000'],
    ['#33478f', '#ff9c70', '#74527f', '#ffd9cf', '#ffd2c8', '#ffb184', 1, 0, '#ffd27a'],
    ['#06152f', '#1c5872', '#133a56', '#86b4d8', '#8cc8ee', '#a8d0ff', .8, 1, '#000000']
  ].map(l => l.map(v => typeof v === 'string' ? new T.Color(v) : v));
  const mixC = (out, a, b, k) => out.copy(a).lerp(b, k);
  let fog;
  function look(d, fever) {
    const n = LOOK.length, i = Math.floor(d / S.STAGE), k = S.ease(S.clamp((d - i * S.STAGE) / 60, 0, 1)), b = LOOK[i % n], a = i ? LOOK[(i - 1) % n] : b, u = sky.uniforms;
    mixC(u.top.value, a[0], b[0], k); mixC(u.low.value, a[1], b[1], k); mixC(u.hill.value, a[2], b[2], k);
    mixC(hills.material.color, a[3], b[3], k); mixC(ice.color, a[4], b[4], k); mixC(sun.color, a[5], b[5], k);
    if (fever) { col.setHSL((performance.now() / 1400) % 1, 1, .72); ice.color.lerp(col, fever * .75); }
    const p = S.lerp(a[6], b[6], k); sun.intensity = 2.1 * p; amb.intensity = 1.75 * p; u.night.value = S.lerp(a[7], b[7], k); mixC(u.sun.value, a[8], b[8], k);
    fog.color.copy(u.low.value); amb.color.copy(u.low.value).lerp(col.set('#ffffff'), .6); amb.groundColor.copy(u.hill.value).lerp(col.set('#ffffff'), .35);
    const where = i % n;
    cave.visible = where === 2 || (where === 1 && d - i * S.STAGE > S.STAGE - 260) || (where === 3 && d - i * S.STAGE < 30);
    if (cave.visible) { const start = (Math.floor(i / n) * n + 2) * S.STAGE; cave.position.z = -(start - d) - S.STAGE / 2; }
  }

  const HATS = {
    none: [],
    bobble: [[ball(.37, 14, 8), '#1fb5a0', [0, .16, .04], [0, 0, 0], [1, .82, 1]], [new T.TorusGeometry(.345, .085, 8, 18), '#ffffff', [0, .17, .04], [Math.PI / 2, 0, 0]], [ball(.13, 8, 6), '#ffffff', [0, .52, .04]]],
    party: [[cone(.27, .72, 16), '#ff5fa2', [0, .62, .02]], [new T.TorusGeometry(.2, .035, 6, 16), '#ffe14a', [0, .5, .02], [Math.PI / 2, 0, 0]], [new T.TorusGeometry(.11, .035, 6, 16), '#5ef2ff', [0, .72, .02], [Math.PI / 2, 0, 0]], [ball(.1, 8, 6), '#ffe14a', [0, 1, .02]]],
    top: [[tube(.44, .44, .05, 20), '#22304a', [0, .29, .02]], [tube(.29, .27, .55, 20), '#22304a', [0, .56, .02]], [tube(.285, .285, .11, 20), '#ff4d6d', [0, .38, .02]]],
    viking: [[ball(.38, 14, 8), '#8b9bb0', [0, .14, .03], [0, 0, 0], [1, .85, 1]], [new T.TorusGeometry(.355, .06, 8, 18), '#c78a3b', [0, .17, .03], [Math.PI / 2, 0, 0]], [cone(.11, .5, 10), '#fff6dd', [-.46, .46, .03], [0, 0, .5]], [cone(.11, .5, 10), '#fff6dd', [.46, .46, .03], [0, 0, -.5]]],
    crown: [[tube(.29, .26, .2, 20), '#ffcf33', [0, .37, .02]], ...[...Array(6)].map((_, i) => [cone(.085, .24, 6), '#ffcf33', [Math.cos(i * 1.047) * .25, .56, .02 + Math.sin(i * 1.047) * .25]]), ...[...Array(6)].map((_, i) => [ball(.045, 6, 5), i % 2 ? '#ff4d6d' : '#38d6ff', [Math.cos(i * 1.047 + .5) * .285, .38, .02 + Math.sin(i * 1.047 + .5) * .285]])]
  };

  function penguin() {
    const mesh = (g, m = stiff) => { const o = new T.Mesh(g, m); o.frustumCulled = false; return o; }, navy = '#24395c', pi = Math.PI;
    pen = { root: new T.Group(), body: new T.Group(), head: new T.Group(), hat: null, wing: [], foot: [], tail: [] };
    pen.root.rotation.order = 'XZY';
    pen.body.add(mesh(fuse([
      [ball(.56, 22, 16), navy, [0, 0, .08], [0, 0, 0], [1, .84, 1.42]],
      [ball(.52, 22, 16), '#ffffff', [0, -.1, .06], [0, 0, 0], [.94, .8, 1.4]],
      [cone(.16, .4, 6), navy, [0, .14, .95], [pi / 2 - .3, 0, 0], [1, 1, .5]]])));
    pen.head.position.set(0, .16, -.74);
    pen.head.add(mesh(fuse([
      [ball(.41, 20, 14), navy], [ball(.23, 14, 10), '#ffffff', [-.14, -.03, -.225]], [ball(.23, 14, 10), '#ffffff', [.14, -.03, -.225]], [ball(.2, 12, 8), '#ffffff', [0, -.17, -.24]],
      [ball(.075, 10, 8), '#132238', [-.16, .04, -.425], [0, 0, 0], [1, 1.25, .6]], [ball(.075, 10, 8), '#132238', [.16, .04, -.425], [0, 0, 0], [1, 1.25, .6]],
      [ball(.027, 6, 5), '#ffffff', [-.135, .085, -.468]], [ball(.027, 6, 5), '#ffffff', [.185, .085, -.468]],
      [cone(.12, .3, 10), '#ff9a2e', [0, -.09, -.53], [-pi / 2, 0, 0], [1.25, 1, .75]],
      [ball(.06, 8, 6), '#ffb3b8', [-.27, -.1, -.33]], [ball(.06, 8, 6), '#ffb3b8', [.27, -.1, -.33]]])));
    pen.body.add(pen.head);
    pen.body.add(mesh(fuse([[new T.TorusGeometry(.36, .12, 10, 22), '#ff4d4d', [0, .06, -.46], [.12, 0, 0], [1.06, .95, 1.1]]])));
    for (const s of [-1, 1]) {
      const w = new T.Group(); w.position.set(s * .48, .06, -.22); w.add(mesh(fuse([[ball(.3, 12, 8), navy, [s * .26, 0, .1], [0, s * -.5, 0], [1.25, .22, .6]]]))); pen.body.add(w); pen.wing.push(w);
      const f = new T.Group(); f.position.set(s * .24, -.2, .82); f.add(mesh(fuse([[ball(.2, 10, 8), '#ff9a2e', [0, 0, .12], [0, 0, 0], [.85, .35, 1.2]]]))); pen.body.add(f); pen.foot.push(f);
    }
    // The scarf's loose end is a chain that trails behind.
    const link = fuse([[box(.2, .07, .27), '#ff4d4d']]), end = fuse([[box(.22, .07, .27), '#ffffff']]);
    for (let i = 0; i < 6; i++) { const m = mesh(i === 5 ? end : link); m.userData.p = new T.Vector3(0, 1, i * .25); scene.add(m); pen.tail.push(m); }
    pen.root.add(pen.body); scene.add(pen.root);
    shade = mesh(new T.CircleGeometry(.75, 24), new T.MeshBasicMaterial({ color: 0x0b3a5c, transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 })); shade.rotation.order = 'ZYX'; scene.add(shade);
  }
  function wear(name) {
    if (pen.hat) { pen.head.remove(pen.hat); pen.hat.geometry.dispose(); pen.hat = null; }
    if (HATS[name] && HATS[name].length) { pen.hat = mesh(fuse(HATS[name]), stiff); pen.hat.rotation.x = .12; pen.head.add(pen.hat); }
  }

  // Snow spray, confetti and burst bits all share one pool.
  const bits = [], MAX = 260;
  function specks() {
    puffs = new T.InstancedMesh(new T.IcosahedronGeometry(.12, 0), new T.MeshLambertMaterial({ emissive: 0x555555 }), MAX); puffs.frustumCulled = false; scene.add(puffs);
    for (let i = 0; i < MAX; i++) { bits.push({ life: 0, p: new T.Vector3(), v: new T.Vector3(), s: 1 }); puffs.setColorAt(i, col.set('#fff')); }
    const n = 420, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = (Math.random() - .5) * 44; P[i * 3 + 1] = Math.random() * 22 - 2; P[i * 3 + 2] = -Math.random() * 62 + 6; }
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3));
    flakes = new T.Points(g, new T.PointsMaterial({ size: .2, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .9 })); flakes.frustumCulled = false; scene.add(flakes);
  }
  let nextBit = 0;
  function spray(p, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const k = nextBit = (nextBit + 1) % MAX, b = bits[k], w = o.wide || 2;
      b.p.copy(p).add(dummy.position.set((Math.random() - .5) * .5, Math.random() * .2, (Math.random() - .5) * .5));
      b.v.set((Math.random() - .5) * w * 2 + (o.x || 0), Math.random() * (o.up || 3) + .5, (Math.random() - .5) * w * 2 + (o.z || 0));
      b.life = b.full = .35 + Math.random() * .5; b.s = (o.size || 1) * (.5 + Math.random());
      puffs.setColorAt(k, o.colors ? col.set(o.colors[Math.floor(Math.random() * o.colors.length)]) : col.set('#ffffff'));
    }
    puffs.instanceColor.needsUpdate = true;
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  let ratio = 1, slow = 0;
  function build(canvas) {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.capabilities.isWebGL2) throw new Error('WebGL 2 is needed');
    ratio = Math.min(2, window.devicePixelRatio || 1); renderer.setPixelRatio(ratio);
    scene = new T.Scene(); cam = new T.PerspectiveCamera(70, 1, .1, 420); fog = scene.fog = new T.Fog(0xffffff, 45, 215);
    amb = new T.HemisphereLight(0xffffff, 0x88aacc, 1.7); scene.add(amb); sun = new T.DirectionalLight(0xffffff, 2); sun.position.set(-4, 9, 5); scene.add(sun);
    props(); heavens(); chute(); banks(); forest(); cavern(); penguin(); specks();
    resize(); addEventListener('resize', resize);
  }

  const v1 = new T.Vector3(), v2 = new T.Vector3(), look1 = new T.Vector3(), camP = new T.Vector3(0, 4, 8);
  let fov = 70, stand = 1;
  let pitch = 0, roll = 0, lastY = 0, back = 0;
  // s: { d, th, h, floor, slope, vy, speed, steer, carve, spin, air, fever, hurt, blink, menu, dt, time }
  function draw(s) {
    const { dt, time } = s;
    look(s.d, s.fever);
    sky.uniforms.t.value = time; sky.uniforms.turn.value = s.heading * .7;
    chuteMesh.position.z = s.d % 2; iceTex.offset.y = ((s.d - s.d % 2) / 16) % 1;
    hills.position.z = s.d % 80;

    const stage = Math.floor(s.d / S.STAGE) % 5;
    for (const { m, list, v } of trees) {
      list.forEach((t, i) => {
        const z = -((((t.z - s.d) % 240) + 240) % 240) + 10, full = (stage === 1 || i % 2 === v) && tk.at(tk.O, s.d - z) + tk.at(tk.O, s.d - z + 2) + tk.at(tk.O, s.d - z - 2) === 0, [bx, by] = bankShift(s.d - z);
        dummy.position.set(t.s * (t.x + bx), hills.userData.ground(t.s * t.x, z - s.d % 80) - .2 + by, z); dummy.rotation.set(0, t.r, 0); dummy.scale.setScalar(full && !(cave.visible && t.x < 13) ? t.k : 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    }
    dummy.scale.setScalar(1);

    // Penguin
    stand += ((s.menu ? 1 : 0) - stand) * Math.min(1, dt * 7);
    const flop = Math.sin(Math.PI * stand) * (s.menu ? .2 : .9), lift = .42 + stand * .62 + flop;
    v1.z = 0; spot(s.th, s.h + lift, v1); pen.root.position.copy(v1);
    pen.root.rotation.z = lean(s.th) * (1 - stand) * (s.air ? Math.max(.3, 1 - (s.h - s.floor) * .2) : 1); pen.root.rotation.y = stand * (Math.PI + Math.sin(time * .8) * .25) + s.spin - s.carve * .32 * (1 - stand);
    pitch += ((s.air ? S.clamp(Math.atan2(s.vy, Math.max(14, s.speed)), -.75, .5) : Math.atan(s.slope)) - pitch) * Math.min(1, dt * (s.air ? 5 : 14));
    pen.root.rotation.x = pitch * (1 - stand);
    pen.body.rotation.x = stand * Math.PI / 2; pen.body.rotation.z = -s.carve * .35 * (1 - stand) + stand * Math.sin(time * 2.2) * .06;
    if (s.hurt > 0) pen.root.rotation.y += s.hurt * 9;
    pen.head.rotation.x = -stand * Math.PI / 2 + (1 - stand) * (.18 + (s.air ? .15 : 0)); pen.head.rotation.y = -s.steer * .35 * (1 - stand); pen.head.rotation.z = stand * Math.sin(time * 1.3) * .12;
    pen.head.position.y = .16 + (1 - stand) * .12;
    const flap = s.air ? Math.sin(time * 34) * .7 : s.menu ? Math.sin(time * 9) * .35 * Math.max(0, Math.sin(time * 1.1)) : s.fever ? Math.sin(time * 26) * .3 : Math.sin(time * 3) * .05;
    pen.wing[0].rotation.set(0, -.15 - Math.max(0, s.carve) * .7, -flap - .1 + stand * .1); pen.wing[1].rotation.set(0, .15 + Math.max(0, -s.carve) * .7, flap + .1 - stand * .1);
    pen.foot.forEach((f, i) => { f.rotation.x = -stand * 1.45 + (1 - stand) * Math.sin(time * 16 + i * 3) * .35; });
    const seen = !(s.blink > 0 && Math.sin(time * 38) < -.2);
    pen.root.visible = seen;

    // Scarf
    pen.root.updateMatrixWorld(true); v2.set(.12, .4, -.42).applyMatrix4(pen.body.matrixWorld);
    pen.tail.forEach((m, i) => {
      const p = m.userData.p, wind = s.menu ? .25 : 1;
      p.x += (Math.sin(time * 9 - i * .9) * .9 + (s.menu ? 1.7 : 0)) * dt * wind; p.y += (Math.sin(time * 13 - i) * 1.1 + (s.menu ? -.7 : 1.9)) * dt; p.z += (s.menu ? .3 : 5) * dt;
      const from = i ? pen.tail[i - 1].userData.p : v2; v1.copy(p).sub(from); if (v1.lengthSq() < 1e-4) v1.set(0, 0, 1); v1.setLength(i ? .24 : .16); p.copy(from).add(v1);
      m.position.copy(p); m.lookAt(from); m.visible = seen;
    });
    v1.z = 0; spot(s.th, s.floor + .07, v1); shade.position.copy(v1); shade.visible = tk.at(tk.O, s.d) < .5;
    shade.quaternion.setFromAxisAngle(v2.set(1, 0, 0), Math.atan(s.slope) * (1 - stand)).multiply(new T.Quaternion().setFromAxisAngle(v2.set(0, 0, 1), lean(s.th))).multiply(new T.Quaternion().setFromAxisAngle(v2.set(1, 0, 0), -Math.PI / 2)); shade.scale.set(1, 1.35 - stand * .4, 1).multiplyScalar(1 / (1 + (s.h - s.floor) * .22));

    // Bits
    const nowY = tk.height(s.d), fell = Math.abs(nowY - lastY) < 9 ? nowY - lastY : 0; lastY = nowY;
    for (let i = 0; i < MAX; i++) {
      const b = bits[i];
      if (b.life > 0) { b.life -= dt; b.v.y -= 9 * dt; b.p.addScaledVector(b.v, dt); b.p.z += s.speed * dt * .35; b.p.y -= fell * .35; dummy.position.copy(b.p); dummy.rotation.set(b.life * 9, b.life * 7, 0); dummy.scale.setScalar(Math.max(0, b.life / b.full) * b.s); } else dummy.scale.setScalar(0);
      dummy.updateMatrix(); puffs.setMatrixAt(i, dummy.matrix);
    }
    puffs.instanceMatrix.needsUpdate = true; dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0);
    flakes.visible = !(stage === 2 && cave.visible);
    const fp = flakes.geometry.attributes.position.array;
    for (let i = 0; i < fp.length; i += 3) { fp[i + 2] += (s.speed * .8 + 1) * dt; fp[i + 1] -= 1.6 * dt; fp[i] += Math.sin(time + i) * dt * .5; if (fp[i + 2] > 8) fp[i + 2] -= 62; if (fp[i + 1] < -2) fp[i + 1] += 22; }
    flakes.geometry.attributes.position.needsUpdate = true;

    // Camera. It leans against the phone's tilt, so the horizon stays level in the room.
    // On a slope it follows the ice behind the penguin and looks along the ice ahead.
    const wide = S.clamp(W / H, .4, 1.8), px = pen.root.position.x; spot(s.th, .42, v1); const wallY = v1.y, up = s.h;
    const rel = a => tk.height(s.d + a) - tk.height(s.d), tube = S.clamp((tk.at(tk.E, s.d) - 1.95) / .8, 0, 1);
    back += ((s.air ? S.clamp(-s.vy * .012, -.1, .32) : 0) - back) * Math.min(1, dt * 3);
    if (s.menu) { v1.set(Math.sin(time * .25) * .7, 1.9, 5.4 + (wide < .8 ? 1.3 : 0)); v2.set(0, wide < .8 ? .55 : .9, 0); if (H < 520 && wide > 1.2) { v1.x += 1.7; v2.x += 1.7; } }
    else { v1.set(px * .66, 3.5 + wallY * .42 + up * .82 + Math.max(rel(-6.6) * .75, -1.6), 6.6 + Math.min(3, (up - s.floor) * .35)); v2.set(px * .8, .9 + wallY * .5 + up * .72 + rel(8) * .8 - back * 8, -7); }
    const k = 1 - Math.exp(-dt * (s.menu ? 3 : 9)); camP.lerp(v1, k); look1.lerp(v2, k);
    cam.position.copy(camP); if (shake > 0) { shake -= dt; cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; }
    cam.lookAt(look1); const curve = (tk.at(tk.X, s.d + 24) - 2 * tk.at(tk.X, s.d + 12) + tk.at(tk.X, s.d)) / 144;
    roll += (tube * lean(s.th) * .3 - (s.menu ? 0 : curve * 15) - roll) * Math.min(1, dt * 5); cam.rotateZ((roll - s.steer * .16) * (1 - stand));
    const want = (wide < .8 ? 72 : 58) + (s.menu ? -14 : Math.min(60, s.speed) * .22 + s.fever * 12); fov += (want - fov) * Math.min(1, dt * 4); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    sky.uniforms.inv.value.copy(cam.projectionMatrixInverse); sky.uniforms.wld.value.copy(cam.matrixWorld);
    renderer.render(scene, cam);
    // Draw fewer pixels on a phone that can't keep up.
    slow = dt > .024 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && ratio > 1) { ratio = Math.max(1, ratio - .4); renderer.setPixelRatio(ratio); resize(); slow = 0; }
  }

  const NONE = new T.Vector3();
  return {
    build, draw, ride, take, give, spray, wear, R, HATS: Object.keys(HATS),
    shake: v => { shake = Math.max(shake, v); },
    where: () => pen ? pen.root.position : NONE,
    place(m, th, h, away, extra = 0) { m.position.z = -away; spot(th, h, m.position, here + away); m.rotation.z = lean(th, here + away) + extra; }
  };
})();
