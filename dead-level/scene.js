// Draws a course and its marble. World (x, y, z) becomes three.js (x, z, y): height is up.
const THEMES = [
  { bg: '#17313b', low: '#e6ad45', high: '#f6e7ba', wall: '#d9583b', side: '#a63d40', ink: '#17313b', ball: ['#2440d8', '#f7f3e6'] },
  { bg: '#1b2a4a', low: '#79c2a5', high: '#dcf0bf', wall: '#f0b13f', side: '#2f7f79', ink: '#1b2a4a', ball: ['#e0482f', '#fff4dc'] },
  { bg: '#20130d', low: '#d79d62', high: '#e6b67c', wall: '#8c4a26', side: '#5d3018', ink: '#20130d', ball: ['#2f7dc4', '#eef6fb'] },
  { bg: '#40132f', low: '#fb9a82', high: '#ffdcc9', wall: '#fff3e2', side: '#b23a62', ink: '#40132f', ball: ['#0f7f86', '#f4fff9'] },
  { bg: '#0c2145', low: '#5c9dcb', high: '#eaf3f8', wall: '#f4c542', side: '#27507f', ink: '#0c2145', ball: ['#f0521c', '#fff1d8'] },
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
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a98f', 1.9));
  const sun = new THREE.DirectionalLight('#fff6e4', 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -15, near: 1, far: 60 });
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

  let group = null, marble, goalBeam, gems = [], checks = [], bumpers = [], plats = [], steelies = [], course = null, sparks = [];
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

  function build(index) {
    if (group) {
      scene.remove(group);
      group.traverse((o) => { if (o.geometry && ![ballGeo, gemGeo, sparkGeo].includes(o.geometry)) o.geometry.dispose(); });
    }
    const c = World.COURSES[index], th = THEMES[index];
    course = c; group = new THREE.Group(); scene.add(group);
    gems = []; checks = []; bumpers = []; plats = []; steelies = []; sparks = [];
    scene.background.set(th.bg);
    const zs = c.tiles.filter((t) => t && !t.wall).flatMap((t) => [t.a, t.a + t.sx + t.sy]);
    const zMin = Math.min(...zs), zMax = Math.max(...zs), span = zMax - zMin || 1;
    const low = col(th.low), high = col(th.high), wall = col(th.wall), side = col(th.side), bg = col(th.bg);
    const ice = col('#d8f4ff'), grit = col(th.side).lerp(low, 0.35);
    const T = quads(), S = quads(), A = quads();
    const shade = { S: 1, E: 0.72, W: 0.82, N: 0.55 };

    for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) {
      const t = c.tiles[j * c.w + i];
      if (!t) continue;
      const nw = t.a, ne = t.a + t.sx, se = ne + t.sy, sw = t.a + t.sy;
      const at = (z) => {
        const k = t.wall ? wall.clone() : t.surf === 'ice' ? ice.clone() : t.surf === 'grit' ? grit.clone() : low.clone().lerp(high, (z - zMin) / span);
        return k.multiplyScalar((i + j) % 2 && !t.wall ? 0.95 : 1);
      };
      const top = [[i, nw, j], [i, sw, j + 1], [i + 1, se, j + 1], [i + 1, ne, j]];
      if (t.surf === 'boost') {
        const w = col('#fff');
        const uvs = { E: [[0, 1], [0, 0], [1, 0], [1, 1]], S: [[0, 0], [1, 0], [1, 1], [0, 1]] }[t.dir];
        A.add(top, uvs, [w, w, w, w]);
      } else T.add(top, [[0, 1], [0, 0], [1, 0], [1, 1]], [at(nw), at(sw), at(se), at(ne)]);

      // Sides: down to the neighbour, or fading out into the drop.
      const edges = { S: [i, j + 1, sw, i + 1, j + 1, se], E: [i + 1, j + 1, se, i + 1, j, ne], N: [i + 1, j, ne, i, j, nw], W: [i, j, nw, i, j + 1, sw] };
      for (const [d, [x0, y0, z0, x1, y1, z1]] of Object.entries(edges)) {
        const ni = i + World.DIRS[d][0], nj = j + World.DIRS[d][1];
        const q = World.tileAt(c, ni + 0.5, nj + 0.5);
        const b0 = q ? World.heightOn(q, ni, nj, x0, y0) : z0 - 5, b1 = q ? World.heightOn(q, ni, nj, x1, y1) : z1 - 5;
        if (b0 >= z0 - 1e-6 && b1 >= z1 - 1e-6) continue;
        const k = (t.wall ? wall.clone().lerp(side, 0.35) : side.clone()).multiplyScalar(shade[d]);
        const foot = q ? k.clone().multiplyScalar(0.8) : bg;
        S.add([[x0, z0, y0], [x0, Math.min(b0, z0), y0], [x1, Math.min(b1, z1), y1], [x1, z1, y1]], [[0, 0], [0, 0], [0, 0], [0, 0]], [k, foot, foot, k]);
      }
    }
    const topMesh = T.mesh(tops); topMesh.receiveShadow = topMesh.castShadow = true;
    const boosts = A.mesh(chevrons);
    group.add(topMesh, S.mesh(sides), boosts);

    const add = (geo, mat, x, y, z, shadow = true) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, z, y); m.castShadow = shadow; m.receiveShadow = shadow; group.add(m); return m;
    };
    const flat = (geo) => geo.rotateX(-Math.PI / 2);
    for (const g of c.gems) gems.push(add(gemGeo, gemMat, g.x, g.y, World.floorZ(c, g.x, g.y) + 0.5));
    for (const q of c.checks) {
      const mat = new THREE.MeshBasicMaterial({ color: th.bg, transparent: true, opacity: 0.55 });
      checks.push(add(flat(new THREE.RingGeometry(0.62, 0.85, 40)), mat, q.x, q.y, World.floorZ(c, q.x, q.y) + 0.02, false));
    }
    const gz = World.floorZ(c, c.goal.x, c.goal.y);
    add(flat(new THREE.CircleGeometry(0.95, 48)), new THREE.MeshBasicMaterial({ map: targetTex }), c.goal.x, c.goal.y, gz + 0.02, false);
    goalBeam = add(new THREE.CylinderGeometry(0.95, 0.95, 2.6, 40, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.5 }), c.goal.x, c.goal.y, gz + 1.3, false);
    for (const m of c.bumpers) {
      const z = World.floorZ(c, m.x, m.y), g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.42, 0.1], [0.3, 0.18], [0.3, 0.36], [0.42, 0.46], [0.36, 0.6], [0, 0.64]].map((p) => new THREE.Vector2(...p)), 36), new THREE.MeshStandardMaterial({ color: '#d6263b', roughness: 0.35, envMap: env, envMapIntensity: 0.5 }));
      const cap = new THREE.Mesh(flat(new THREE.CircleGeometry(0.2, 28)), new THREE.MeshBasicMaterial({ color: '#fff' })); cap.position.y = 0.645;
      body.castShadow = true; g.add(body, cap); g.position.set(m.x, z, m.y); group.add(g); bumpers.push(g);
    }
    for (const p of c.platforms) {
      const g = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.4, p.h), new THREE.MeshLambertMaterial({ color: '#ffd23e' }));
      slab.position.y = -0.2; slab.castShadow = slab.receiveShadow = true;
      const inset = new THREE.Mesh(flat(new THREE.PlaneGeometry(p.w - 0.4, p.h - 0.4)), new THREE.MeshLambertMaterial({ color: '#3a2b1c' }));
      inset.position.y = 0.01; inset.receiveShadow = true;
      g.add(slab, inset); g.position.y = p.z; group.add(g); plats.push(g);
    }
    for (const s of c.steelies) steelies.push(Object.assign(add(ballGeo, steelMat, s.x, s.y, 0), { last: null }));
    marble = add(ballGeo, new THREE.MeshStandardMaterial({ map: marbleTex(th.ball), roughness: 0.12, envMap: env, envMapIntensity: 0.7 }), c.start.x, c.start.y, 0);
    marble.last = null;

    const pts = [];
    for (let i = 0; i < 260; i++) pts.push((Math.random() * 1.8 - 0.4) * c.w, zMin - 2 - Math.random() * 12, (Math.random() * 1.6 - 0.3) * c.h);
    dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    dust.geometry.computeBoundingSphere();
    dust.material.color.set(th.low);
  }

  // ---------- each frame ----------
  const axis = new THREE.Vector3(), spin = new THREE.Quaternion();
  const look = new THREE.Vector3(), eye = new THREE.Vector3(), lean = { x: 0, y: 0 };
  let shake = 0, clock = 0;

  function roll(mesh, b) {
    if (mesh.last) {
      const dx = b.x - mesh.last[0], dz = b.y - mesh.last[1], d = Math.hypot(dx, dz);
      if (d > 1e-5 && d < 1) mesh.quaternion.premultiply(spin.setFromAxisAngle(axis.set(dz / d, 0, -dx / d), d / World.R));
    }
    mesh.last = [b.x, b.y];
    mesh.position.set(b.x, b.z + World.R, b.y);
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
    const damp = THREE.MathUtils.damp, b = w.ball;
    roll(marble, b);
    w.steelies.forEach((s, i) => roll(steelies[i], s.ball));
    gems.forEach((m, i) => {
      m.visible = !w.got[i]; m.rotation.y = clock * 2 + i;
      m.position.y = World.floorZ(course, course.gems[i].x, course.gems[i].y) + 0.5 + Math.sin(clock * 2.6 + i) * 0.07;
    });
    checks.forEach((m, i) => { if (w.reached[i] && m.material.opacity < 1) { m.material.color.set('#ffd23e'); m.material.opacity = 1; } });
    bumpers.forEach((m, i) => { const k = Math.max(0, 1 - (w.time - w.bumped[i]) * 5); m.scale.set(1 + k * 0.28, 1 - k * 0.2, 1 + k * 0.28); });
    w.plats.forEach((q, i) => { plats[i].position.x = q.x + q.p.w / 2; plats[i].position.z = q.y + q.p.h / 2; });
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
    const target = focus || { x: b.x + b.vx * 0.24, y: b.y + b.vy * 0.24, z: b.dead ? b.lastZ : b.lastZ * 0.5 + b.z * 0.5 };
    const k = focus ? 60 : b.dead ? 1 : 4.5;
    look.set(damp(look.x, target.x, k, dt), damp(look.y, target.z, 5, dt), damp(look.z, target.y, k, dt));
    lean.x = damp(lean.x, tilt.x, 9, dt); lean.y = damp(lean.y, tilt.y, 9, dt);
    const asp = camera.aspect, dist = Math.max(7.9 / (0.728 * asp), 14 / 0.728);
    eye.set(-lean.x * 0.9, 1, 0.46 - lean.y * 0.9).normalize().multiplyScalar(Math.min(dist, 34));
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
