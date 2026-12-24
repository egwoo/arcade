// Draws a course and its marble. World (x, y, z) becomes three.js (x, z, y): height is up.
// low, mid and high colour the ground by height; far is the scenery deep below, drawn from `shape`.
const THEMES = [
  { bg: '#17313b', low: '#d98a3d', mid: '#ecbf62', high: '#f6e7ba', wall: '#d9583b', side: '#a63d40', ink: '#17313b', far: '#2a5560', shape: 'box', ball: ['#2440d8', '#f7f3e6'] },
  { bg: '#1b2a4a', low: '#3f9c8f', mid: '#86c9a4', high: '#e6f4c4', wall: '#f0b13f', side: '#2a6d72', ink: '#1b2a4a', far: '#2c4a6b', shape: 'pine', ball: ['#e0482f', '#fff4dc'] },
  { bg: '#4a1f2b', low: '#d1683f', mid: '#eb9a4f', high: '#fbd98f', wall: '#8a3a4a', side: '#96394a', ink: '#4a1f2b', far: '#6e3340', shape: 'mesa', ball: ['#0d6f8c', '#f2fbf6'] },
  { bg: '#20130d', low: '#b87440', mid: '#d79d62', high: '#efc88f', wall: '#8c4a26', side: '#5d3018', ink: '#20130d', far: '#3d2618', shape: 'box', ball: ['#2f7dc4', '#eef6fb'] },
  { bg: '#40132f', low: '#ee6f6b', mid: '#fb9f87', high: '#ffdcc9', wall: '#fff3e2', side: '#b23a62', ink: '#40132f', far: '#692348', shape: 'ball', ball: ['#0f7f86', '#f4fff9'] },
  { bg: '#23281f', low: '#7d8f5a', mid: '#b3bd76', high: '#eceabb', wall: '#c9742e', side: '#565f3f', ink: '#23281f', far: '#3d4634', shape: 'gear', ball: ['#c7331f', '#fdf3dc'] },
  { bg: '#0f3a4c', low: '#e2604a', mid: '#f3a65a', high: '#fbe9b4', wall: '#2d8c94', side: '#a33b45', ink: '#0f3a4c', far: '#1d5a6c', shape: 'pillar', ball: ['#283593', '#fef9ea'] },
  { bg: '#0c2145', low: '#3f7fb8', mid: '#8fc0de', high: '#f0f6f8', wall: '#f4c542', side: '#27507f', ink: '#0c2145', far: '#1c3d6b', shape: 'pine', ball: ['#f0521c', '#fff1d8'] },
  { bg: '#0d3a3a', low: '#d98f5c', mid: '#eebb82', high: '#fbe6c0', wall: '#e4572e', side: '#8e4a35', ink: '#0d3a3a', far: '#1b5552', shape: 'ball', ball: ['#1f3fae', '#fff3dc'] },
  { bg: '#2a2340', low: '#8a86ad', mid: '#bcb5d3', high: '#efe8f3', wall: '#6a5f98', side: '#4a426f', ink: '#2a2340', far: '#3d345c', shape: 'pillar', ball: ['#ef7a1a', '#fff4de'] },
  { bg: '#15191d', low: '#8f9ba3', mid: '#c6ced2', high: '#f4f5f2', wall: '#46545f', side: '#3d4851', ink: '#15191d', far: '#2a3238', shape: 'gear', ball: ['#d6263b', '#ffffff'] },
  { bg: '#1c4a5e', low: '#6dbb9f', mid: '#b4dfbc', high: '#f3f9e0', wall: '#ef8354', side: '#2c7672', ink: '#1c4a5e', far: '#2f6880', shape: 'ball', ball: ['#7a2fb0', '#fff3fb'] },
  { bg: '#2d1045', low: '#e0457b', mid: '#f78f5a', high: '#ffe08a', wall: '#28b5b5', side: '#8a1f5f', ink: '#2d1045', far: '#4b1f68', shape: 'pillar', ball: ['#139a9a', '#fffbe6'] },
  { bg: '#15281a', low: '#8c6c3e', mid: '#c19c5b', high: '#ebdba3', wall: '#55813e', side: '#594326', ink: '#15281a', far: '#254530', shape: 'mesa', ball: ['#d8301f', '#fff2cf'] },
];

const Scene3 = (() => {
  const canvas = document.getElementById('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#17313b');
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 200);
  camera.up.set(0, 0, -1);
  scene.add(new THREE.HemisphereLight('#ffffff', '#b39c80', 1.6));
  const sun = new THREE.DirectionalLight('#fff6e4', 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -15, near: 1, far: 75 });
  scene.add(sun, sun.target);

  // ---------- textures ----------
  function paint(size, fn, repeat) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    fn(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  const gridTex = paint(128, (g, n) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, n, n);
    g.strokeStyle = 'rgba(60,30,20,.34)'; g.lineWidth = 5; g.strokeRect(0, 0, n, n);
  }, true);
  const chevronTex = paint(128, (g, n) => {
    g.fillStyle = '#2b2320'; g.fillRect(0, 0, n, n);
    g.strokeStyle = '#ffd23e'; g.lineWidth = 20; g.lineJoin = 'miter';
    g.beginPath(); g.moveTo(28, 14); g.lineTo(82, 64); g.lineTo(28, 114); g.stroke();
  }, true);
  const padTex = paint(256, (g, n) => {
    const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(n / 2, n / 2, (n / 2) * r, 0, 7); g.fill(); };
    disc(1, '#2b2320'); disc(0.86, '#29c3b1'); disc(0.62, '#2b2320');
    g.strokeStyle = '#eafff9'; g.lineWidth = 16; g.lineJoin = 'miter';
    for (const y of [118, 158]) { g.beginPath(); g.moveTo(92, y); g.lineTo(128, y - 34); g.lineTo(164, y); g.stroke(); }
  });
  const crackTex = paint(128, (g, n) => {
    g.fillStyle = '#e9dcc3'; g.fillRect(0, 0, n, n);
    g.strokeStyle = '#6b4a35'; g.lineWidth = 7; g.strokeRect(0, 0, n, n); g.lineWidth = 5; g.lineJoin = 'bevel';
    for (const l of [[0, 40, 44, 54, 60, 28, 82, 0], [44, 54, 58, 92, 40, 128], [58, 92, 96, 80, 128, 98]]) {
      g.beginPath(); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke();
    }
  });
  const crateTex = paint(128, (g, n) => {
    g.fillStyle = '#b9793f'; g.fillRect(0, 0, n, n);
    g.fillStyle = '#5a3416'; for (const y of [32, 64, 96]) g.fillRect(0, y - 2, n, 4);
    g.strokeStyle = '#8a5426'; g.lineWidth = 18; g.beginPath(); g.moveTo(12, 116); g.lineTo(116, 12); g.stroke(); g.strokeRect(8, 8, n - 16, n - 16);
    g.strokeStyle = '#4a2a10'; g.lineWidth = 4; g.strokeRect(1, 1, n - 2, n - 2); g.strokeRect(18, 18, n - 36, n - 36);
  });
  const switchTex = paint(256, (g, n) => {
    const m = n / 2, disc = (r, c, a = 0, b = 7) => { g.fillStyle = c; g.beginPath(); g.arc(m, m, m * r, a, b); g.fill(); };
    disc(1, '#15191d'); disc(0.86, '#ff8a24', Math.PI / 2, Math.PI * 1.5); disc(0.86, '#2f86ff', -Math.PI / 2, Math.PI / 2); disc(0.4, '#15191d'); disc(0.28, '#fff');
  });
  const targetTex = paint(256, (g, n) => {
    [['#fff', 1], ['#d6263b', 0.8], ['#fff', 0.55], ['#d6263b', 0.3]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(n / 2, n / 2, (n / 2) * r, 0, 7); g.fill(); });
  });
  const beamTex = paint(64, (g, n) => {
    const l = g.createLinearGradient(0, 0, 0, n); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,.75)');
    g.fillStyle = l; g.fillRect(0, 0, n, n);
  });
  const env = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 128);
    l.addColorStop(0, '#fff'); l.addColorStop(0.45, '#cfd8e2'); l.addColorStop(0.55, '#6d6258'); l.addColorStop(1, '#2a2320');
    g.fillStyle = l; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#fff'; g.fillRect(40, 18, 46, 24); g.fillRect(170, 26, 22, 16);
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer), r = pm.fromEquirectangular(t).texture;
    pm.dispose(); return r;
  })();
  function marbleTex([a, b]) {
    return paint(512, (g, n) => {
      g.fillStyle = a; g.fillRect(0, 0, n, n);
      g.strokeStyle = b; g.lineCap = 'round';
      for (const [y, wide, amp] of [[0.5, 0.15, 0.13], [0.23, 0.05, 0.05], [0.78, 0.05, 0.05]]) {
        g.lineWidth = wide * n; g.beginPath();
        for (let i = -8; i <= n + 8; i += 8) g.lineTo(i, n * (y + amp * Math.sin((i / n) * Math.PI * 4)));
        g.stroke();
      }
    });
  }

  // ---------- shared parts ----------
  const ballGeo = new THREE.SphereGeometry(World.R, 40, 28);
  const gemGeo = new THREE.OctahedronGeometry(0.3);
  const gemMat = new THREE.MeshStandardMaterial({ color: '#ffc928', emissive: '#c87400', emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.1, envMap: env, flatShading: true });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#3a3f46', roughness: 0.16, metalness: 1, envMap: env, envMapIntensity: 1.3 });
  const tops = new THREE.MeshLambertMaterial({ vertexColors: true, map: gridTex });
  const sides = new THREE.MeshBasicMaterial({ vertexColors: true });
  const chevrons = new THREE.MeshBasicMaterial({ map: chevronTex });
  const dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.16, transparent: true, opacity: 0.35 }));
  scene.add(dust);

  // Rough lumps: a crumpled paper ball, and the boulder.
  function lump(r, detail, rough) {
    const g = new THREE.IcosahedronGeometry(r, detail), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {   // shared corners must move together, so the wobble comes from where they are
      const x = a.getX(i) / r, y = a.getY(i) / r, z = a.getZ(i) / r;
      const k = 1 + rough * (Math.sin(x * 9 + y * 4) + Math.sin(y * 11 - z * 5) + Math.sin(z * 8 + x * 6)) / 3;
      a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k);
    }
    g.computeVertexNormals(); return g;
  }
  const paperGeo = lump(World.R, 2, 0.12), paperMat = new THREE.MeshLambertMaterial({ color: '#fffdf4', flatShading: true });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#4a4f57', roughness: 0.34, metalness: 1, envMap: env, envMapIntensity: 1.2 });
  const SWAP = ['#ff8a24', '#2f86ff'];

  let parts = {}, zoom = 1;
  // Where a cannon or catapult will put the marble: dots along the flight and a ring on the ground.
  const aim = new THREE.Group(), aimRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.6, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false }));
  const aimFuse = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false }));
  const aimDots = Array.from({ length: 15 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85 })); aim.add(m); return m; });
  aimRing.renderOrder = aimFuse.renderOrder = 5;
  aim.add(aimRing, aimFuse); aim.visible = false; scene.add(aim);

  let group = null, marble, goalBeam, gems = [], checks = [], bumpers = [], plats = [], steelies = [], sweepers = [], pads = [], crumbs = [], deck = null, course = null, sparks = [];
  const drop = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.32, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(drop);
  const crackMat = new THREE.MeshLambertMaterial({ map: crackTex });
  const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

  const col = (c) => new THREE.Color(c);

  function quads() {
    const pos = [], uv = [], color = [], idx = [];
    return {
      add(p, uvs, cols) {
        const n = pos.length / 3;
        p.forEach((q, i) => { pos.push(...q); uv.push(...uvs[i]); color.push(cols[i].r, cols[i].g, cols[i].b); });
        idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      },
      mesh(mat) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
        g.setIndex(idx); g.computeVertexNormals();
        return new THREE.Mesh(g, mat);
      },
    };
  }

  // Shapes far below, so a high course feels high.
  function scenery(c, th, zMin) {
    const geo = {
      box: () => new THREE.BoxGeometry(2, 9, 2), pillar: () => new THREE.CylinderGeometry(0.9, 0.9, 9, 20),
      pine: () => new THREE.ConeGeometry(1.5, 7, 7), mesa: () => new THREE.CylinderGeometry(1.6, 2.6, 7, 9),
      ball: () => new THREE.SphereGeometry(1.7, 20, 14), gear: () => new THREE.CylinderGeometry(2.2, 2.2, 0.8, 9),
    }[th.shape]();
    const n = 150, m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial(), n);
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), k = new THREE.Color(), bg = new THREE.Color(th.bg), far = new THREE.Color(th.far);
    for (let i = 0; i < n; i++) {
      const deep = Math.random(), s = 0.6 + Math.random() * 1.1;
      const y = zMin - 8 - deep * 9;
      mat.compose(new THREE.Vector3((Math.random() * 2.4 - 0.7) * c.w, y, (Math.random() * 1.8 - 0.4) * c.h), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 3), new THREE.Vector3(s, 0.7 + Math.random() * 0.6, s));
      m.setMatrixAt(i, mat); m.setColorAt(i, k.copy(far).lerp(bg, 0.25 + deep * 0.6));
    }
    m.frustumCulled = false;
    return m;
  }

  // A flat disc or ring that follows the ground under it.
  function decal(c, p, r0, r1, mat, lift = 0.03) {
    const g = new THREE.RingGeometry(r0, r1, 48, 6).rotateX(-Math.PI / 2), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const z = World.floorZ(c, p.x + a.getX(i), p.y + a.getZ(i), p.z + 0.7);
      a.setXYZ(i, p.x + a.getX(i), (Math.abs(z - p.z) < 0.7 ? z : p.z) + lift, p.y + a.getZ(i));
    }
    const m = new THREE.Mesh(g, mat); group.add(m); return m;
  }

  function build(index) {
    if (group) {
      scene.remove(group);
      group.traverse((o) => { if (o.geometry && ![ballGeo, gemGeo, sparkGeo, paperGeo].includes(o.geometry)) o.geometry.dispose(); });
    }
    const c = World.COURSES[index], th = THEMES[c.theme];
    course = c; group = new THREE.Group(); scene.add(group);
    gems = []; checks = []; bumpers = []; plats = []; steelies = []; sparks = []; sweepers = []; pads = []; crumbs = [];
    scene.background.set(th.bg);
    const zs = c.tiles.filter((t) => t && !t.wall).flatMap((t) => t.z);
    const zMin = Math.min(...zs), zMax = Math.max(...zs), span = zMax - zMin || 1;
    const low = col(th.low), mid = col(th.mid), high = col(th.high), wall = col(th.wall), side = col(th.side), bg = col(th.bg);
    const ice = col('#d8f4ff'), grit = col(th.side).lerp(low, 0.35);
    const T = quads(), S = quads(), A = quads(), D = quads(), DS = quads();
    const shade = { S: 1, E: 0.72, W: 0.82, N: 0.55 };

    parts = {
      swapMat: SWAP.map((k) => new THREE.MeshLambertMaterial({ color: k })), lineMat: SWAP.map((k) => new THREE.LineBasicMaterial({ color: k })),
      solid: [new THREE.Group(), new THREE.Group()], ghost: [new THREE.Group(), new THREE.Group()],
    };
    group.add(...parts.solid, ...parts.ghost);
    const paintTile = (t, i, j, into, sidesInto, upper) => {
      const [nw, ne, sw, se] = t.z;
      const at = (z) => {
        const f = (z - zMin) / span;
        const k = t.wall ? wall.clone() : t.surf === 'ice' ? ice.clone() : t.surf === 'grit' ? grit.clone()
          : f < 0.5 ? low.clone().lerp(mid, f * 2) : mid.clone().lerp(high, f * 2 - 1);
        return k.multiplyScalar((i + j) % 2 && !t.wall ? 0.95 : 1);
      };
      const top = [[i, nw, j], [i, sw, j + 1], [i + 1, se, j + 1], [i + 1, ne, j]];
      if (t.surf === 'boost') {
        const w = col('#fff');
        A.add(top, { E: [[0, 1], [0, 0], [1, 0], [1, 1]], S: [[0, 0], [1, 0], [1, 1], [0, 1]] }[t.dir], [w, w, w, w]);
      } else if (t.surf === 'crumble') {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.3, 0.96), crackMat);
        m.position.set(i + 0.5, nw - 0.15, j + 0.5); m.castShadow = m.receiveShadow = true;
        m.n = j * c.w + i; m.home = m.position.y; group.add(m); crumbs.push(m);
        return;
      } else if (t.surf === 'orange' || t.surf === 'blue') {
        const p = t.surf === 'blue' ? 1 : 0, g = new THREE.BoxGeometry(0.94, 0.3, 0.94);
        const m = new THREE.Mesh(g, parts.swapMat[p]), e = new THREE.LineSegments(new THREE.EdgesGeometry(g), parts.lineMat[p]);
        m.position.set(i + 0.5, nw - 0.15, j + 0.5); e.position.copy(m.position); m.castShadow = m.receiveShadow = true;
        parts.solid[p].add(m); parts.ghost[p].add(e);
        return;
      } else {
        const n = t.curved ? 3 : 1;
        for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
          const p = [[a, b], [a, b + 1], [a + 1, b + 1], [a + 1, b]].map(([u, v]) => [u / n, v / n]);
          const q = p.map(([u, v]) => World.heightOn(t, i, j, i + u, j + v));
          into.add(p.map(([u, v], k) => [i + u, q[k], j + v]), p.map(([u, v]) => [u, 1 - v]), q.map(at));
        }
      }
      // Sides: down to the neighbour, or fading out into the drop. Bridges have a thin edge instead.
      const edges = { S: [i, j + 1, sw, i + 1, j + 1, se], E: [i + 1, j + 1, se, i + 1, j, ne], N: [i + 1, j, ne, i, j, nw], W: [i, j, nw, i, j + 1, sw] };
      for (const [d, [x0, y0, z0, x1, y1, z1]] of Object.entries(edges)) {
        const ni = i + World.DIRS[d][0], nj = j + World.DIRS[d][1];
        let q = World.tileAt(c, ni + 0.5, nj + 0.5, upper ? c.deck : c.tiles);
        if (q && ['crumble', 'orange', 'blue'].includes(q.surf)) q = null;
        if (upper && q) continue;
        const fall = upper ? World.DECK : 5;
        const b0 = q ? World.heightOn(q, ni, nj, x0, y0) : z0 - fall, b1 = q ? World.heightOn(q, ni, nj, x1, y1) : z1 - fall;
        if (b0 >= z0 - 1e-6 && b1 >= z1 - 1e-6) continue;
        const k = (t.wall ? wall.clone().lerp(side, 0.35) : side.clone()).multiplyScalar(shade[d]);
        const foot = q ? k.clone().multiplyScalar(0.8) : upper ? k : bg;
        sidesInto.add([[x0, z0, y0], [x0, Math.min(b0, z0), y0], [x1, Math.min(b1, z1), y1], [x1, z1, y1]], [[0, 0], [0, 0], [0, 0], [0, 0]], [k, foot, foot, k]);
      }
    };
    for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) {
      const n = j * c.w + i;
      if (c.tiles[n]) paintTile(c.tiles[n], i, j, T, S, false);
      if (c.deck[n]) paintTile(c.deck[n], i, j, D, DS, true);
    }
    const topMesh = T.mesh(tops); topMesh.receiveShadow = topMesh.castShadow = true;
    group.add(topMesh, S.mesh(sides), A.mesh(chevrons), scenery(c, th, zMin));
    // Bridges turn see-through while the marble is underneath.
    deck = null;
    if (c.deck.some(Boolean)) {
      const a = D.mesh(tops.clone()), b = DS.mesh(sides.clone());
      a.material.transparent = b.material.transparent = true; a.receiveShadow = true;
      deck = { mats: [a.material, b.material], fade: 1 }; group.add(a, b);
    }

    const add = (geo, mat, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, z, y); m.castShadow = shadow; m.receiveShadow = shadow; group.add(m); return m;
    };
    const flat = (geo) => geo.rotateX(-Math.PI / 2);
    for (const g of c.gems) gems.push(add(gemGeo, gemMat, g.x, g.y, g.z + 0.5));
    for (const q of c.checks) {
      const mat = new THREE.MeshBasicMaterial({ color: th.bg, transparent: true, opacity: 0.55 });
      checks.push(decal(c, q, 0.62, 0.85, mat));
    }
    const gz = c.goal.z;
    decal(c, c.goal, 0.001, 0.95, new THREE.MeshBasicMaterial({ map: targetTex }), 0.04);
    for (const l of c.launchers) pads.push(add(flat(new THREE.CircleGeometry(0.75, 40)), new THREE.MeshBasicMaterial({ map: padTex }), l.x, l.y, l.z + 0.03, false));
    for (const m of c.sweepers) {
      const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#d6263b', roughness: 0.45, envMap: env, envMapIntensity: 0.4 }), white = new THREE.MeshLambertMaterial({ color: '#fff' });
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.8, 28), white); hub.position.y = 0.4; hub.castShadow = true; g.add(hub);
      for (let a = 0; a < m.arms; a++) {
        const arm = new THREE.Group(); arm.rotation.y = (-a * 2 * Math.PI) / m.arms;
        const n = Math.round((m.len - 0.2) / 0.7), seg = (m.len + 0.15 - 0.3) / n;
        for (let k = 0; k < n; k++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(seg, 0.32, 0.32), k % 2 ? white : red);
          bar.position.set(0.3 + seg * (k + 0.5), 0.36, 0); bar.castShadow = true; arm.add(bar);
        }
        g.add(arm);
      }
      g.position.set(m.x, m.z, m.y); group.add(g); sweepers.push(g);
    }
    goalBeam = add(new THREE.CylinderGeometry(0.95, 0.95, 2.6, 40, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.5 }), c.goal.x, c.goal.y, gz + 1.3, false);
    for (const m of c.bumpers) {
      const z = m.z, g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.42, 0.1], [0.3, 0.18], [0.3, 0.36], [0.42, 0.46], [0.36, 0.6], [0, 0.64]].map((p) => new THREE.Vector2(...p)), 36), new THREE.MeshStandardMaterial({ color: '#d6263b', roughness: 0.35, envMap: env, envMapIntensity: 0.5 }));
      const cap = new THREE.Mesh(flat(new THREE.CircleGeometry(0.2, 28)), new THREE.MeshBasicMaterial({ color: '#fff' })); cap.position.y = 0.645;
      body.castShadow = true; g.add(body, cap); g.position.set(m.x, z, m.y); group.add(g); bumpers.push(g);
    }
    for (const p of c.platforms) {
      const g = new THREE.Group();
      const thick = p.dz ? p.dz + 4 : 0.4;   // a lift is a tall column, a slider a thin slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(p.w - 0.04, thick, p.h - 0.04), new THREE.MeshLambertMaterial({ color: '#ffd23e' }));
      slab.position.y = -thick / 2; slab.castShadow = slab.receiveShadow = true;
      const inset = new THREE.Mesh(flat(new THREE.PlaneGeometry(p.w - 0.4, p.h - 0.4)), new THREE.MeshLambertMaterial({ color: '#3a2b1c' }));
      inset.position.y = 0.01; inset.receiveShadow = true;
      g.add(slab, inset); g.position.y = p.z; group.add(g); plats.push(g);
    }
    for (const s of c.steelies) steelies.push(Object.assign(add(ballGeo, steelMat, s.x, s.y, 0), { last: null }));
    marble = new THREE.Group(); marble.last = null; group.add(marble);
    marble.skins = {
      glass: new THREE.Mesh(ballGeo, new THREE.MeshStandardMaterial({ map: marbleTex(th.ball), roughness: 0.12, envMap: env, envMapIntensity: 0.7 })),
      paper: new THREE.Mesh(paperGeo, paperMat), iron: new THREE.Mesh(ballGeo, ironMat),
    };
    for (const m of Object.values(marble.skins)) { m.castShadow = m.receiveShadow = true; marble.add(m); }
    contraptions(c, th, add, flat);

    const pts = [];
    for (let i = 0; i < 260; i++) pts.push((Math.random() * 1.8 - 0.4) * c.w, zMin - 2 - Math.random() * 12, (Math.random() * 1.6 - 0.3) * c.h);
    dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    dust.geometry.computeBoundingSphere();
    dust.material.color.set(th.mid);
  }

  const wheel = (r, colour) => {   // fan blades in a ring, facing up
    const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: colour }), dark = new THREE.MeshLambertMaterial({ color: '#2b3338' });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 36).rotateX(Math.PI / 2), dark), blades = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(r * 0.82, 0.04, r * 0.36).translate(r * 0.5, 0, 0).rotateX(0.35), mat);
      const arm = new THREE.Group(); arm.rotation.y = (i * Math.PI) / 2; arm.add(b); blades.add(arm);
    }
    blades.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.14, 16), dark));
    g.add(rim, blades); g.blades = blades; return g;
  };

  function contraptions(c, th, add, flat) {
    const wood = new THREE.MeshLambertMaterial({ color: '#8a5426' }), dark = new THREE.MeshStandardMaterial({ color: '#2a2e33', roughness: 0.42, metalness: 0.7, envMap: env, envMapIntensity: 0.8 });
    const red = new THREE.MeshLambertMaterial({ color: '#d6263b' }), black = new THREE.MeshBasicMaterial({ color: '#0c0d0f' });

    parts.cannons = c.cannons.map((m) => {
      const base = add(new THREE.CylinderGeometry(0.72, 0.85, 0.3, 32), red, m.x, m.y, m.z + 0.12), barrel = new THREE.Group();
      const tube = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.55], [0.35, -0.5], [0.5, -0.3], [0.5, 0], [0.42, 0.9], [0.52, 0.95], [0.52, 1.15], [0.36, 1.15]].map((p) => new THREE.Vector2(...p)), 28), dark);
      const mouth = new THREE.Mesh(flat(new THREE.CircleGeometry(0.37, 24)), black); mouth.position.y = 1.14;
      tube.castShadow = true; barrel.add(tube, mouth); barrel.position.set(m.x, m.z + 0.7, m.y); group.add(barrel);
      return { m, base, barrel };
    });

    parts.catapults = c.catapults.map((m) => {
      const [dx, dy] = World.DIRS[m.dir];
      for (const s of [-0.5, 0.5]) add(new THREE.BoxGeometry(dx ? 2 : 0.18, 0.26, dy ? 2 : 0.18), wood, m.x + dy * s + dx * 0.1, m.y + dx * s + dy * 0.1, m.z + 0.13);
      add(new THREE.BoxGeometry(dy ? 1.3 : 0.2, 0.2, dx ? 1.3 : 0.2), red, m.x + dx * 0.9, m.y + dy * 0.9, m.z + 0.42);
      const arm = new THREE.Group(), bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 1).translate(0, 0, 0.5), wood);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.14, 24), red);
      bar.castShadow = cup.castShadow = true; arm.add(bar); arm.position.set(m.x + dx * 0.9, m.z + 0.45, m.y + dy * 0.9); group.add(arm, cup);
      return { m, arm, bar, cup, dx, dy };
    });

    parts.tubes = c.tubes.map((t) => {
      const line = new THREE.CatmullRomCurve3(t.pts.map((p) => new THREE.Vector3(p[0], p[2] + World.R, p[1])));
      const glass = new THREE.MeshStandardMaterial({ color: '#cdeeff', transparent: true, opacity: 0.26, depthWrite: false, roughness: 0.1, envMap: env, envMapIntensity: 0.9, side: THREE.DoubleSide });
      const bands = new THREE.MeshLambertMaterial({ color: th.wall });
      const pipe = new THREE.Mesh(new THREE.TubeGeometry(line, Math.round(t.len * 4), 0.45, 14), glass); pipe.renderOrder = 2; group.add(pipe);
      const n = Math.max(2, Math.round(t.len / 1.7));
      for (let i = 0; i <= n; i++) {
        const k = World.along(t, (t.len * i) / n), ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, i % n ? 0.05 : 0.11, 8, 28), bands);
        ring.position.set(k.x, k.z + World.R, k.y); ring.lookAt(k.x + k.dx, k.z + World.R + k.dz, k.y + k.dy); ring.castShadow = true; group.add(ring);
      }
      return { glass, bands };
    });

    parts.pads = c.pads.map((m) => add(flat(new THREE.CircleGeometry(0.72, 40)), new THREE.MeshBasicMaterial({ map: switchTex }), m.x, m.y, m.z + 0.03, false));
    parts.changers = c.changers.map((m) => {
      add(flat(new THREE.RingGeometry(0.5, 0.74, 40)), new THREE.MeshBasicMaterial({ color: m.kind === 'paper' ? '#ffffff' : '#2a2e33' }), m.x, m.y, m.z + 0.03, false);
      add(flat(new THREE.CircleGeometry(0.5, 40)), new THREE.MeshBasicMaterial({ color: '#ffd23e' }), m.x, m.y, m.z + 0.028, false);
      return add(m.kind === 'paper' ? paperGeo : ballGeo, m.kind === 'paper' ? paperMat : ironMat, m.x, m.y, m.z + 1.3);
    });
    const crateMat = new THREE.MeshLambertMaterial({ map: crateTex }), crateGeo = new THREE.BoxGeometry(0.97, World.CRATE, 0.97);
    parts.crates = c.crates.map((m) => add(crateGeo, crateMat, m.x + 0.5, m.y + 0.5, m.z + World.CRATE / 2));

    parts.drums = c.drums.map((m) => {
      const big = m.h > 5;
      add(new THREE.CylinderGeometry(m.r - 0.06, m.r * 0.82, 0.9, 36), new THREE.MeshLambertMaterial({ color: big ? '#ffd23e' : th.wall }), m.x, m.y, m.z - 0.5);
      add(new THREE.TorusGeometry(m.r - 0.06, 0.1, 10, 44).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: big ? '#d6263b' : th.high }), m.x, m.y, m.z - 0.06);
      const skin = add(flat(new THREE.CircleGeometry(m.r - 0.08, 40)), new THREE.MeshLambertMaterial({ color: big ? '#fff3c4' : '#fffaf0' }), m.x, m.y, m.z);
      skin.castShadow = false; return skin;
    });

    parts.fans = c.fans.map((f) => {
      const up = f.dir === 'U', d = up ? [0, 0] : World.DIRS[f.dir], n = Math.round(f.w * f.h * (up ? 2 : 1.4));
      const long = 0.9, geo = up ? new THREE.BoxGeometry(0.05, long, 0.05) : new THREE.BoxGeometry(d[0] ? long : 0.05, 0.05, d[1] ? long : 0.05);
      const streaks = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }), n);
      streaks.frustumCulled = false; group.add(streaks);
      const seeds = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random()]);
      const w = wheel(Math.min(up ? f.w : 1.5, up ? f.h : 1.5) * (up ? 0.46 : 0.6), '#eef3f2'), mx = f.x + f.w / 2, my = f.y + f.h / 2;
      if (up) w.position.set(mx, World.floorZ(c, mx, my) > -99 ? f.z + 0.08 : f.z - 1, my);
      else {
        w.position.set(mx - d[0] * (f.w / 2 + 0.8), f.z + 0.9, my - d[1] * (f.h / 2 + 0.8));
        w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(d[0], 0, d[1]));
        w.visible = !(World.floorZ(c, w.position.x, w.position.z) > -99);   // a breeze with no room for a fan
      }
      group.add(w);
      return { f, up, d, streaks, seeds, w };
    });

    parts.rock = null;
    if (c.boulder) {
      parts.rock = add(lump(c.boulder.r, 3, 0.07), new THREE.MeshLambertMaterial({ color: '#8d8474', flatShading: true }), 0, 0, 0);
      parts.rock.last = null;
    }
    aim.visible = false;
  }

  const UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), mat4 = new THREE.Matrix4();
  function drawContraptions(w, dt) {
    const b = w.ball, h = b.held, since = (m) => (w.at.has(m) ? w.time - w.at.get(m) : 99);
    for (const p of parts.cannons) {
      const m = p.m, on = h && h.m === m, from = { x: m.x, y: m.y, z: m.z + 0.7 };
      const v = on ? World.throwTo(from, h.x, h.y, h.z, m.apex) : World.throwTo(from, m.tx, m.ty, m.tz, m.apex);
      p.barrel.quaternion.setFromUnitVectors(UP, way.set(v.vx, v.vz, v.vy).normalize());
      const kick = Math.max(0, 1 - since(m) * 4);
      p.barrel.scale.set(1 + kick * 0.25, 1 - kick * 0.3, 1 + kick * 0.25);
    }
    for (const p of parts.catapults) {
      const m = p.m, on = h && h.m === m, t = since(m);
      if (on) way.set(b.x, b.z, b.y);
      else {
        const a = t < 0.12 ? (t / 0.12) * 1.7 : Math.max(0, 1.7 - (t - 0.4) * 2.4);   // swings up, then settles back
        way.set(m.x + p.dx * 0.9 * (1 - Math.cos(a)), m.z + 0.06 + 0.4 * Math.min(1, a) + Math.sin(a) * 0.9, m.y + p.dy * 0.9 * (1 - Math.cos(a)));
      }
      p.cup.position.copy(way); p.arm.lookAt(way); p.bar.scale.z = p.arm.position.distanceTo(way);
    }
    parts.tubes.forEach((p, i) => {
      const picked = h && h.kind === 'tube' && h.m.next && h.m.next[h.pick] === i;
      p.glass.color.set(picked ? '#ffd23e' : '#cdeeff'); p.glass.opacity = picked ? 0.6 : 0.26;
    });
    for (const p of [0, 1]) { parts.solid[p].visible = w.phase === p; parts.ghost[p].visible = w.phase !== p; }
    parts.pads.forEach((m, i) => { m.rotation.y = damp(m.rotation.y, w.phase * Math.PI, 14, dt); m.scale.setScalar(1 + Math.max(0, 1 - since(course.pads[i]) * 4) * 0.3); });
    parts.changers.forEach((m, i) => { m.position.y = course.changers[i].z + 1.35 + Math.sin(clock * 2.4 + i) * 0.1; m.rotation.y = clock * 1.4; m.rotation.x = clock * 0.6; });
    parts.crates.forEach((m, i) => { m.visible = !w.broken[i]; });
    parts.drums.forEach((m, i) => { const t = since(course.drums[i]); m.position.y = course.drums[i].z - (t < 0.6 ? 0.26 * Math.exp(-t * 7) * Math.cos(t * 34) : 0); });
    for (const p of parts.fans) {
      const f = p.f, k = World.gust(f, w.time), len = p.up ? f.top : p.d[0] ? f.w : f.h;
      p.w.blades.rotation.y += dt * (1 + k * 17);
      p.streaks.material.opacity = 0.6 * k; p.streaks.visible = k > 0.02;
      p.seeds.forEach(([u, v, r], i) => {
        let q = (r + (clock * (p.up ? 4 : 7) * (0.7 + v * 0.6)) / len) % 1; if (p.d[0] + p.d[1] < 0) q = 1 - q;
        if (p.up) mat4.makeTranslation(f.x + u * f.w, f.z + q * len, f.y + v * f.h);
        else mat4.makeTranslation(f.x + (p.d[0] ? q : u) * f.w, f.z + 0.15 + ((v * 7) % 1) * 1.3, f.y + (p.d[1] ? q : u) * f.h);
        p.streaks.setMatrixAt(i, mat4);
      });
      p.streaks.instanceMatrix.needsUpdate = true;
    }
    if (parts.rock) { roll(parts.rock, w.rock, course.boulder.r); parts.rock.visible = w.rock.s < course.boulder.len - 0.5; }

    aim.visible = !!h && h.kind !== 'tube' && (h.kind === 'cannon' || h.wind > 0.05);
    if (aim.visible) {
      const v = World.throwTo(b, h.x, h.y, h.z, h.m.apex), colour = h.hit ? '#ffffff' : '#ff3b30';
      aimDots.forEach((m, i) => {
        const t = (v.air * (i + 1)) / (aimDots.length + 1);
        m.position.set(b.x + v.vx * t, b.z + World.R + v.vz * t - (World.GRAVITY * t * t) / 2, b.y + v.vy * t); m.material.color.set(colour);
      });
      aimRing.position.set(h.x, h.z + 0.08, h.y); aimRing.scale.setScalar(1.25); aimRing.material.color.set(colour);
      aimFuse.visible = h.kind === 'cannon'; aimFuse.position.copy(aimRing.position); aimFuse.material.color.set(colour);
      if (aimFuse.visible) aimFuse.scale.setScalar(0.8 + 2.2 * Math.max(0, 1 - h.t / World.FUSE));
    }
  }

  // ---------- each frame ----------
  const damp = THREE.MathUtils.damp;
  const axis = new THREE.Vector3(), spin = new THREE.Quaternion();
  const look = new THREE.Vector3(), eye = new THREE.Vector3(), lean = { x: 0, y: 0 };
  let shake = 0, clock = 0, pitch = 0.56;

  // How far the camera may lean back before ground to the south hides the marble.
  function clearLean(x, y, z) {
    let lean = 0.56;
    for (let d = 0.6; d < 8; d += 0.4) {
      const up = World.floorZ(course, x, y + d) - z - 0.2;
      if (up > 0 && up < 50) lean = Math.min(lean, (d / up) * 0.8);
    }
    return Math.max(0.1, lean);
  }

  function roll(mesh, b, r = World.R) {
    if (mesh.last) {
      const dx = b.x - mesh.last[0], dz = b.y - mesh.last[1], d = Math.hypot(dx, dz);
      if (d > 1e-5 && d < 1) mesh.quaternion.premultiply(spin.setFromAxisAngle(axis.set(dz / d, 0, -dx / d), d / r));
    }
    mesh.last = [b.x, b.y];
    mesh.position.set(b.x, b.z + r, b.y);
  }

  function burst(x, z, y, color, n = 14, speed = 4) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color }));
      const a = Math.random() * 6.28, s = speed * (0.4 + Math.random() * 0.6);
      m.position.set(x, z, y); m.v = [Math.cos(a) * s, 2 + Math.random() * 4, Math.sin(a) * s]; m.life = 0.7;
      group.add(m); sparks.push(m);
    }
  }

  function draw(w, tilt, dt, focus) {
    clock += dt;
    const b = w.ball;
    roll(marble, b);
    for (const k in marble.skins) marble.skins[k].visible = k === b.kind;
    marble.visible = !(b.held && b.held.kind === 'cannon'); marble.scale.y = b.squashed ? 0.12 : 1;
    if (b.squashed) { marble.quaternion.identity(); marble.position.y = b.z + 0.05; }
    drawContraptions(w, dt);
    w.steelies.forEach((s, i) => roll(steelies[i], s.ball));
    gems.forEach((m, i) => {
      m.visible = !w.got[i]; m.rotation.y = clock * 2 + i;
      m.position.y = course.gems[i].z + 0.5 + Math.sin(clock * 2.6 + i) * 0.07;
    });
    checks.forEach((m, i) => { if (w.reached[i] && m.material.opacity < 1) { m.material.color.set('#ffd23e'); m.material.opacity = 1; } });
    bumpers.forEach((m, i) => { const k = Math.max(0, 1 - (w.time - w.bumped[i]) * 5); m.scale.set(1 + k * 0.28, 1 - k * 0.2, 1 + k * 0.28); });
    w.plats.forEach((q, i) => { plats[i].position.x = q.x + q.p.w / 2; plats[i].position.z = q.y + q.p.h / 2; plats[i].position.y = q.z; });
    course.sweepers.forEach((m, i) => { sweepers[i].rotation.y = -w.time * m.speed; });
    pads.forEach((m, i) => { m.scale.setScalar(1 + Math.max(0, 1 - (w.time - w.fired[i]) * 3) * 0.7 + Math.sin(clock * 5) * 0.03); });
    for (const m of crumbs) {
      const t = w.crumbled.has(m.n) ? w.time - w.crumbled.get(m.n) : -1, late = t - World.CRACK;
      m.visible = late < 1.2;
      m.position.y = m.home - (late > 0 ? 11 * late * late : 0);
      m.rotation.z = t > 0 && late < 0 ? Math.sin(t * 60) * 0.03 : Math.max(0, late) * 0.8;
    }
    if (deck) {
      let over = false;
      for (let y = -1.5; y <= 1.5; y += 0.5) for (let x = -1; x <= 1; x += 0.5) { const t = World.tileAt(course, b.x + x, b.y + y, course.deck); if (t && t.z[0] > b.z + 0.8) over = true; }
      deck.fade = damp(deck.fade, over && !focus ? 0.22 : 1, 8, dt);
      for (const m of deck.mats) { m.opacity = deck.fade; m.depthWrite = deck.fade > 0.95; }
    }
    // In the air, a ring shows the spot straight below.
    const below = b.on || b.dead || b.held ? -Infinity : World.floorNow(w, b.x, b.y, b.z + 0.1);
    drop.visible = below > b.z - 20 && b.z - below > 0.35;
    if (drop.visible) { drop.position.set(b.x, below + 0.05, b.y); drop.scale.setScalar(1 + Math.min(1.5, (b.z - below) * 0.25)); }
    goalBeam.material.opacity = 0.42 + Math.sin(clock * 3) * 0.14;
    chevronTex.offset.x = -(clock * 1.6) % 1;
    sparks = sparks.filter((m) => {
      m.life -= dt; m.v[1] -= 14 * dt;
      m.position.x += m.v[0] * dt; m.position.y += m.v[1] * dt; m.position.z += m.v[2] * dt;
      m.scale.setScalar(Math.max(0.01, m.life / 0.7));
      if (m.life <= 0) { group.remove(m); m.material.dispose(); return false; }
      return true;
    });

    // The camera leads the marble a little, and leans so the tray keeps its depth as the phone tips.
    // While aiming it pulls back until both the marble and the landing spot fit.
    const m = b.held && b.held.kind !== 'tube' && !focus ? b.held.m : null;
    let wide = 1;
    if (m) {
      const d = m.dir && World.DIRS[m.dir], ax = d ? m.x + d[0] * m.far * 0.8 : m.tx, ay = d ? m.y + d[1] * m.far * 0.8 : m.ty;
      wide = Math.min(1.75, Math.max(1.15, Math.abs(ay - m.y) / 9.5, Math.abs(ax - m.x) / 5));
      focus = { x: (m.x + ax) / 2, y: (m.y + ay) / 2, z: b.held.z, soft: true };
    } else if (b.shot === 2) wide = Math.max(1, zoom);
    zoom = damp(zoom, wide, b.shot === 2 ? 1 : 5, dt);
    const target = focus || { x: b.x + b.vx * 0.24, y: b.y + b.vy * 0.24, z: b.dead ? b.lastZ : b.z };
    const k = focus ? (focus.soft ? 5 : 60) : b.dead ? 1 : 4.5;
    look.set(damp(look.x, target.x, k, dt), damp(look.y, target.z, 5, dt), damp(look.z, target.y, k, dt));
    lean.x = damp(lean.x, tilt.x, 9, dt); lean.y = damp(lean.y, tilt.y, 9, dt);
    const asp = camera.aspect, dist = Math.max(7.9 / (0.728 * asp), 14 / 0.728);
    pitch = damp(pitch, focus || b.dead ? 0.5 : clearLean(b.x, b.y, b.z), 5, dt);
    eye.set(-lean.x * 0.9, 1, Math.max(0.06, pitch - lean.y * 0.9)).normalize().multiplyScalar(Math.min(dist, 34) * zoom);
    camera.position.copy(look).add(eye);
    if (shake > 0) { shake -= dt; const s = shake * 0.7; camera.position.x += (Math.random() - 0.5) * s; camera.position.z += (Math.random() - 0.5) * s; }
    camera.lookAt(look);
    dust.position.y = Math.sin(clock * 0.2);
    sun.target.position.copy(look); sun.position.set(look.x - 9, look.y + 24, look.z - 8);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  return {
    build, draw, burst,
    snap(x, y, z) { look.set(x, z, y); },
    shake(s) { shake = Math.max(shake, s); },
  };
})();
