/* Things that move on their own: Patronuses, the Hat, the Snitch, the Goblet, the Cup and the post owls. */
import { THREE, T, NOISE, rnd, lerp, clamp, canvasTex, glowTex, wood } from './core.js';
import { goldCap, silverCap } from './hall.js';
const V = (x, y, z) => [x, y, z], sin = Math.sin, cos = Math.cos, MAX = 48;

/* ---- Patronus: a skeleton of soft tubes, drawn as thousands of points of light ---- */
function leg(out, x, y, z, a, k, u, l, r, foot) { const kx = z + sin(a) * u, ky = y - cos(a) * u, b = a + k, fx = kx + sin(b) * l, fy = ky - cos(b) * l; out.push([V(x, y, z), V(x, ky, kx), r, r * .62], [V(x, ky, kx), V(x, fy, fx), r * .62, r * .34], [V(x, fy, fx), V(x, fy - .02, fx + foot), r * .42, r * .36]); }
const RIG = {
  g(p) { // lion, galloping
    const o = [], f = sin(p) * .16, hy = 1.62 + sin(p + .6) * .1, sy = 1.72 - sin(p + .6) * .1; o.push([V(0, hy, -1.05), V(0, 1.7 + f * .7, -.1), .4, .37], [V(0, 1.7 + f * .7, -.1), V(0, sy, .85), .37, .47], [V(0, sy + .05, .85), V(0, sy + .52, 1.4), .46, .34], [V(0, sy + .6, 1.45), V(0, sy + .56, 1.86), .3, .22], [V(0, sy + .5, 1.86), V(0, sy + .44, 2.14), .17, .12], [V(-.2, sy + .84, 1.5), V(-.25, sy + .98, 1.47), .09, .05], [V(.2, sy + .84, 1.5), V(.25, sy + .98, 1.47), .09, .05],
      [V(0, sy + .3, 1.1), V(0, sy + .62, 1.52), .66, .54], [V(0, sy - .1, 1.05), V(0, sy + .1, 1.4), .52, .42]); // mane
    for (const [x, d] of [[-.25, 0], [.25, .55]]) { const q = p + d; leg(o, x, sy - .15, .8, sin(q) * .95 + .1, -Math.max(0, cos(q)) * 1.25, .76, .72, .27, .24); leg(o, x, hy - .1, -1, sin(q + 2.5) * .95, Math.max(0, cos(q + 2.5)) * 1.1 - .25, .78, .74, .32, .24); }
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 10; i++) { const q = i / 10 * 6.283 + ring * .31, R0 = ring ? .34 : .3, R1 = (ring ? .74 : .62) + .07 * sin(p * 1.2 + i * 2), cz = ring ? 1.12 : 1.42, cy = sy + (ring ? .34 : .58); o.push([V(sin(q) * R0, cy + cos(q) * R0, cz), V(sin(q) * R1, cy + cos(q) * R1 - .06, cz - .34 - ring * .16), .17, .035]); }
    let a = V(0, hy + .15, -1.35); for (let i = 1; i <= 4; i++) { const b = V(sin(p * .5 - i * .6) * .12 * i, hy + .15 + i * .12 + sin(p - i * .7) * .14, -1.35 - i * .42); o.push([a, b, .08, i === 4 ? .2 : .07]); a = b; } return o;
  },
  h(p) { // badger, low and very fast
    const o = [], b = Math.abs(sin(p * .5)) * .1, w = sin(p) * .1; o.push([V(0, .86 + b, -1.05), V(w * .5, .98 + b, -.2), .46, .55], [V(w * .5, .98 + b, -.2), V(0, .9 + b, .75), .55, .42], [V(0, .9 + b, .75), V(-w, .92 + b, 1.2), .38, .29], [V(-w, .92 + b, 1.2), V(-w, .82 + b, 1.62), .27, .16], [V(-w, .82 + b, 1.62), V(-w, .77 + b, 1.86), .13, .08], [V(-w - .19, 1.14 + b, 1.16), V(-w - .22, 1.22 + b, 1.14), .08, .06], [V(-w + .19, 1.14 + b, 1.16), V(-w + .22, 1.22 + b, 1.14), .08, .06], [V(-w, 1.2 + b, 1.16), V(-w, .96 + b, 1.74), .055, .035], [V(-w - .17, 1.1 + b, 1.2), V(-w - .08, .92 + b, 1.76), .045, .03], [V(-w + .17, 1.1 + b, 1.2), V(-w + .08, .92 + b, 1.76), .045, .03]);
    for (const [x, d] of [[-.36, 0], [.36, Math.PI]]) { leg(o, x, .74 + b, .62, sin(p + d) * .8, -Math.max(0, cos(p + d)) * .9, .36, .34, .19, .22); leg(o, x, .74 + b, -.86, sin(p + d + 2.6) * .8, Math.max(0, cos(p + d + 2.6)) * .8, .36, .34, .21, .22); } o.push([V(0, .92 + b, -1.35), V(w, .86 + b, -1.85), .2, .08]); return o;
  },
  r(p) { // eagle: each wing is a row of feathers
    const o = [], f = sin(p * .62), y = -f * .16; o.push([V(0, y, -.75), V(0, y + .06, .1), .22, .36], [V(0, y + .06, .1), V(0, y + .12, .75), .36, .23], [V(0, y + .14, .8), V(0, y + .18, 1.12), .22, .16], [V(0, y + .16, 1.2), V(0, y + .02, 1.46), .09, .03]);
    for (const s of [-1, 1]) { const e = V(s * 1.15, y + .1 + f * .62, .42), w = V(s * 2.2, y + .1 + sin(p * .62 - .5) * 1.25, .2); o.push([V(s * .2, y + .1, .35), e, .2, .15], [e, w, .15, .09]); for (let i = 0; i < 10; i++) { const k = i / 9, a = k < .45 ? k / .45 : 1, b = k < .45 ? 0 : (k - .45) / .55, r = [lerp(lerp(s * .25, e[0], a), w[0], b), lerp(lerp(y + .1, e[1], a), w[1], b), lerp(lerp(.3, e[2], a), w[2], b)], out = k * k * 1.15; o.push([r, V(r[0] + s * out, r[1] + sin(p * .62 - .9) * .35 * k, r[2] - 1.15 + k * .42), .1, .05]); } }
    for (let i = -1; i <= 1; i++) o.push([V(0, y, -.7), V(i * .34, y + f * .1, -1.55), .14, .09]); return o;
  },
  s(p) { // a great serpent, rearing
    const o = [], n = 24; let a = null; for (let i = 0; i <= n; i++) { const k = i / n, z = lerp(-4.6, 1.5, k), up = Math.pow(clamp((k - .72) / .28), 1.6), b = V(sin(k * 13 - p * .75) * (.85 - up * .5) * (.4 + k), .5 + up * 1.7 + sin(k * 15 - p * .6) * .34 * (1 - up) * sin(Math.PI * Math.min(1, k * 1.3)), z - up * .35); if (a) o.push([a, b, .06 + .32 * Math.pow(sin(Math.PI * Math.min(1, (k - 1 / n) * .82 + .06)), .8), .06 + .32 * Math.pow(sin(Math.PI * Math.min(1, k * .82 + .06)), .8)]); a = b; }
    const h = V(a[0], a[1] + .08, a[2] + .5), j = V(a[0], a[1] - .14 - Math.max(0, sin(p * .4)) * .16, a[2] + .46); o.push([a, h, .3, .25], [h, V(h[0], h[1] - .06, h[2] + .42), .25, .13], [V(a[0], a[1] - .1, a[2] + .1), V(j[0], j[1], j[2] + .35), .17, .1], [V(h[0], h[1] - .16, h[2] + .4), V(h[0] + sin(p * 3) * .08, h[1] - .2, h[2] + .85), .025, .015]); return o;
  }
};
export class Patronus {
  constructor() {
    this.g = new THREE.Group(); this.u = { A: { value: Array.from({ length: MAX }, () => new THREE.Vector4()) }, B: { value: Array.from({ length: MAX }, () => new THREE.Vector4()) }, t: T, tint: { value: new THREE.Color() }, k: { value: 0 }, melt: { value: 0 }, dens: { value: 1 }, h: { value: 500 }, map: { value: glowTex } }; this.m = {}; this.sum = {};
    for (const h of 'ghrs') {
      const segs = RIG[h](0), w = segs.map(([a, b, r, q]) => (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) + r) * (r + q + .1)), sum = this.sum[h] = w.reduce((a, b) => a + b), n = 9000, p = new Float32Array(n * 3), s = new Float32Array(n * 4); let i = 0;
      segs.forEach((_, j) => { const c = Math.round(w[j] / sum * n); for (let k = 0; k < c && i < n; k++, i++) { const a = rnd(6.283), z = rnd(-1, 1), r = Math.sqrt(1 - z * z); p[i * 3] = cos(a) * r; p[i * 3 + 1] = z; p[i * 3 + 2] = sin(a) * r; s[i * 4] = j; s[i * 4 + 1] = Math.random(); s[i * 4 + 2] = Math.random(); s[i * 4 + 3] = Math.random(); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.slice(0, i * 3), 3)); g.setAttribute('s', new THREE.BufferAttribute(s.slice(0, i * 4), 4));
      const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, defines: { MANE: h === 'g' ? 1 : 0 },
        vertexShader: `attribute vec4 s;uniform vec4 A[${MAX}],B[${MAX}];uniform float t,h,k,melt,dens;uniform vec3 tint;varying vec3 c;
          void main(){int j=int(s.x+.5);vec4 a=A[j],b=B[j];float l=s.y;vec3 x=mix(a.xyz,b.xyz,l);float r=mix(a.w,b.w,l);bool mane=MANE==1&&(j==7||j==8);vec3 n=position;float fly=pow(s.z,mane?3.:9.);
            x+=n*r*(mane?.75+fly*.7:.93+.1*s.w);x.z-=fly*(mane?1.1:.9);x+=vec3(sin(t*5.+s.w*50.+x.z*2.),sin(t*4.+s.z*70.),0.)*.035*(1.+fly*5.);
            x+=(n*2.6+vec3(0.,1.6,0.))*melt*(.3+s.w*1.4)+vec3(sin(s.z*40.+melt*5.),cos(s.w*40.),sin(s.w*90.))*melt*1.2;
            vec4 m=modelViewMatrix*vec4(x,1.);vec3 N=normalize(mat3(modelViewMatrix)*n);float rim=pow(1.-abs(dot(N,normalize(-m.xyz))),2.2);
            float b0=dens*(.008+rim*.13)*(mane?1.8:.5)*(.65+.5*sin(t*9.+s.w*80.))*(1.-fly*.5);c=mix(vec3(.62,.84,1.25),tint*1.5,.24+.3*fly)*b0*k*(1.-melt*melt);
            gl_PointSize=clamp((.05+.035*s.w+fly*.05)*(1.+melt)*h/-m.z*length(modelViewMatrix[0].xyz),1.2,46.);gl_Position=projectionMatrix*m;}`,
        fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){gl_FragColor=vec4(c*texture2D(map,gl_PointCoord).r,1.);}' })); m.frustumCulled = false;
      // the clear outline: smooth glass limbs, lit only at the edges
      const cap = new THREE.CapsuleGeometry(1, 1, 7, 18), cn = cap.attributes.normal.count, P = [], N2 = [], I = []; segs.forEach((_, j) => { if (h === 'g' && (j === 7 || j === 8)) return; const b0 = P.length / 3; for (let q = 0; q < cn; q++) { P.push(cap.attributes.normal.getX(q), cap.attributes.normal.getY(q), cap.attributes.normal.getZ(q)); N2.push(j, cap.attributes.position.getY(q) > 0 ? 1 : 0); } for (const q of cap.index.array) I.push(q + b0); });
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('e', new THREE.Float32BufferAttribute(N2, 2)); sg.setIndex(I); const box = new THREE.Group(); box.visible = false; box.add(m);
      const vs = `attribute vec2 e;uniform vec4 A[${MAX}],B[${MAX}];uniform float t,melt;varying vec3 N,V;varying float wv;void main(){int j=int(e.x+.5);vec4 a=A[j],b=B[j];vec3 x=normalize(b.xyz-a.xyz+vec3(.0001)),u=normalize(cross(x,vec3(.31,.12,.94))),v=cross(u,x);vec3 n=u*position.x+x*position.y+v*position.z;vec4 q=e.y>.5?b:a;vec3 w=q.xyz+n*q.w*(1.+.05*sin(t*6.+q.z*5.));wv=w.z*2.+w.y*3.;vec4 m=modelViewMatrix*vec4(w,1.);N=normalize(mat3(modelViewMatrix)*n);V=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
      for (const pass of [0, 1]) { const q = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, colorWrite: !!pass, depthWrite: !pass, blending: THREE.AdditiveBlending, vertexShader: vs, fragmentShader: 'uniform vec3 tint;uniform float k,melt,t;varying vec3 N,V;varying float wv;void main(){float f=1.-clamp(dot(normalize(N),normalize(V)),0.,1.);float r=pow(f,2.4);vec3 c=mix(vec3(.45,.72,1.2),tint*1.5,.22+.3*(1.-r));float s=.5+.5*sin(wv*2.-t*9.);gl_FragColor=vec4(c*(r*1.75+.13+.10*s*f)*k*(1.-smoothstep(0.,.35,melt)),1.);}' })); q.frustumCulled = false; q.renderOrder = 2 + pass; box.add(q); } m.renderOrder = 5;
      this.g.add(box); this.m[h] = box;
    }
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, color: '#6fb4ff', opacity: 0 })); this.halo.scale.setScalar(9); this.halo.position.set(0, 1.4, 0); this.g.add(this.halo); this.light = new THREE.PointLight('#9cd0ff', 0, 40, 1.5); this.light.position.y = 2; this.g.add(this.light); this.g.visible = false;
  }
  show(h, tint) { for (const k in this.m) this.m[k].visible = k === h; this.h = h; this.u.tint.value.set(tint); this.u.melt.value = 0; this.u.dens.value = this.sum[h] / this.sum.g * 1.05; this.g.visible = true; }
  pose(p) { RIG[this.h](p).forEach(([a, b, r, q], i) => { this.u.A.value[i].set(a[0], a[1], a[2], r); this.u.B.value[i].set(b[0], b[1], b[2], q); }); const k = this.u.k.value * (1 - this.u.melt.value); this.halo.material.opacity = k * .1; this.light.intensity = k * 170; }
}

/* ---- the Sorting Hat ---- */
export class Hat {
  constructor() {
    const nu = this.nu = 84, nv = this.nv = 74, g = this.geo = new THREE.BufferGeometry(), n = (nu + 1) * (nv + 1), uv = new Float32Array(n * 2), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; uv[k * 2] = i / nu * 4; uv[k * 2 + 1] = j / nv * 3; if (j < nv && i < nu) ix.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const map = canvasTex(512, 512, (c, w) => { c.fillStyle = '#5c4430'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${Math.random() < .55 ? '34,20,10' : '190,146,98'},${Math.random() * .22})`; c.fillRect(rnd(w), rnd(w), rnd(1, 7), rnd(1, 2.4)); } for (let i = 0; i < 9; i++) { const x = rnd(w), y = rnd(w), s = rnd(36, 76); c.save(); c.translate(x, y); c.rotate(rnd(3)); c.fillStyle = `rgba(${Math.random() < .5 ? '64,40,22' : '128,92,56'},.55)`; c.fillRect(-s / 2, -s / 2, s, s * .8); c.strokeStyle = 'rgba(26,14,6,.85)'; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.strokeRect(-s / 2, -s / 2, s, s * .8); c.restore(); } }, { repeat: [1, 1] });
    this.m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ map, vertexColors: true, side: THREE.DoubleSide, specular: '#3a2614', shininess: 12, emissive: '#0a0603', emissiveMap: map })); this.m.frustumCulled = false; this.g = new THREE.Group(); this.g.add(this.m); this.key = new THREE.PointLight('#ffe2bc', 0, 24, 1.4); this.key.position.set(-3.4, 4.6, 3.4); this.rim = new THREE.PointLight('#5d8dff', 0, 20, 1.4); this.rim.position.set(3.4, 2.6, -2.2); this.g.add(this.key, this.rim); this.g.visible = false; this.talk = 0; this.brow = 0; this.update(0);
  }
  update(t) {
    const { nu, nv, geo } = this, p = geo.attributes.position.array, c = geo.attributes.color.array, open = this.talk * (.35 + .65 * Math.abs(sin(t * 9) * .6 + sin(t * 14.3) * .4)); let k = 0;
    const B = (x, y, w, h) => Math.exp(-(x * x) / (w * w) - (y * y) / (h * h));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k += 3) { const v = j / nv, a = i / nu * 6.2832 + Math.PI, sa = sin(a), ca = cos(a); let r, y, dark = 1, dx = 0, dz = 0;
      const w = a - 6.2832 > -Math.PI ? a - 6.2832 : a, A = Math.atan2(sa, ca);
      if (v < .26) { const q = v / .26; r = lerp(2.15, 1.02, Math.pow(q, .8)); y = .1 + .16 * sin(a * 2 + .6) * (1 - q) + .1 * sin(a * 5 + 1) * (1 - q) - .16 * (1 - q) + Math.max(0, q - .75) * .35; dark = .82 + .25 * q; r += .06 * sin(a * 3 + 2) * (1 - q); }
      else { const q = (v - .26) / .74, sag = 1 + .1 * sin(q * 17 + sin(a) * .9) * sin(Math.PI * Math.min(1, q * 1.4)); r = 1.02 * Math.pow(1 - q, .82) * sag + .012; y = .12 + q * 3.15; const bend = Math.pow(q, 2.4); dx = bend * 1.15 + sin(t * 1.3) * .05 * q + sin(t * 2.1) * .02; dz = -bend * .35 + this.talk * sin(t * 5) * .04 * q; y -= bend * bend * .75;
        r += (.05 * sin(a * 4 + q * 9) + .035 * sin(a * 9 - q * 13)) * (1 - q) * Math.min(1, q * 6);
        const f = Math.abs(A) < 1.5 ? 1 : 0; if (f) { const mouth = B(A - .02 + sin(q * 30) * .02, q - (.17 - Math.abs(A) * .05), .52, .028 + open * .05), lipU = B(A, q - (.235 + open * .045), .58, .035), lipD = B(A, q - (.095 - open * .035), .5, .03), br = this.brow * .03, eL = B(A + .36, q - .40, .19, .042), eR = B(A - .36, q - .40, .19, .042), bL = B(A + .4, q - (.485 + br + (A + .4) * .10), .3, .034), bR = B(A - .4, q - (.485 + br - (A - .4) * .10), .3, .034), nose = B(A, q - .315, .13, .06), ck = B(Math.abs(A) - .68, q - .26, .2, .07);
          r += -mouth * (.16 + open * .3) + (lipU + lipD) * .1 - (eL + eR) * .2 + (bL + bR) * .19 + nose * .14 + ck * .1; dark *= 1 - .95 * clamp(mouth * 1.25 + (eL + eR) * 1.05) + .3 * (bL + bR + lipU * .6 + nose * .5); } }
      p[k] = sa * r + dx; p[k + 1] = y; p[k + 2] = ca * r + dz; c[k] = c[k + 1] = c[k + 2] = clamp(dark, .015, 1.6); }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    const N = geo.attributes.normal.array; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1) * 3, b = a + nu * 3; for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = (N[a + q] + N[b + q]) / 2; }
  }
}

/* ---- the Golden Snitch ---- */
export class Snitch {
  constructor() {
    this.g = new THREE.Group(); const gold = new THREE.MeshMatcapMaterial({ matcap: goldCap }), dark = new THREE.MeshMatcapMaterial({ matcap: goldCap, color: '#a87a40' }); this.g.add(new THREE.Mesh(new THREE.SphereGeometry(.5, 36, 24), gold));
    for (const [rx, ry, r] of [[0, 0, .503], [Math.PI / 2, 0, .503], [.7, .5, .495], [-.7, .5, .495]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .017, 6, 48), dark); t.rotation.set(rx, ry, 0); this.g.add(t); }
    const tex = canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 15; i++) { const k = i / 14, x1 = 60 + k * 190, y1 = 116 - Math.pow(k, 1.6) * 100; g.strokeStyle = `rgba(255,${225 - i * 2 | 0},${150 + i * 3 | 0},${.9 - k * .25})`; g.lineWidth = 9 - k * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(3, 62); g.quadraticCurveTo(40 + k * 80, 18 + (1 - k) * 30, x1, y1); g.stroke(); g.strokeStyle = 'rgba(120,76,20,.5)'; g.lineWidth = 1; g.stroke(); } }), geo = new THREE.PlaneGeometry(2.1, 1.05, 6, 1); geo.translate(1.05, 0, 0);
    this.w = [1, -1].map(s => { const p = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: new THREE.Color(1.5, 1.35, 1) })); p.scale.x = s; p.position.set(s * .4, .18, 0); p.add(m); this.g.add(p); return p; });
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffb83e', blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55 })); this.halo.scale.setScalar(4.4); this.g.add(this.halo); this.g.visible = false;
  }
  update(t) { const f = sin(t * 62) * .75; this.w[0].rotation.set(0, -.25, .28 + f); this.w[1].rotation.set(0, .25, -.28 - f); }
}

/* ---- the Goblet of Fire ---- */
export class Goblet {
  constructor() {
    this.g = new THREE.Group(); const pr = [[0, 0], [1, 0], [1.02, .1], [.78, .2], [.42, .34], [.26, .6], [.22, .95], [.36, 1.08], [.36, 1.18], [.22, 1.3], [.3, 1.5], [.72, 1.72], [1, 2.1], [1.12, 2.6], [1.16, 3.05], [1.2, 3.1], [1.1, 3.1], [1.02, 2.6], [.8, 2.1], [0, 1.9]].map(a => new THREE.Vector2(...a)), geo = new THREE.LatheGeometry(pr, 44), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i), k = 1 + (sin(a * 9 + y * 2.4) * .022 + sin(a * 4 - y * 5) * .026); p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k); } geo.computeVertexNormals();
    const w = wood([116, 84, 54]); w.map.repeat.set(1, 3); w.normalMap.repeat.set(1, 3); w.map.rotation = w.normalMap.rotation = Math.PI / 2; this.g.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ ...w, color: '#a58a6c', specular: '#6a86b0', shininess: 26, side: THREE.DoubleSide, normalScale: new THREE.Vector2(1.6, 1.6) }))); const gm = new THREE.MeshMatcapMaterial({ matcap: goldCap, color: '#c0b0a0' }); for (const [y, r, q] of [[3.08, 1.17, .05], [1.13, .37, .05], [.16, .92, .04], [2.42, 1.09, .03]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, q, 8, 44), gm); t.rotation.x = Math.PI / 2; t.position.y = y; this.g.add(t); }
    this.u = { t: T, red: { value: 0 }, power: { value: 1 } };
    const fire = (w, h, seed, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...this.u, sd: { value: seed }, k: { value: k } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + `uniform float t,red,power,sd,k;varying vec2 u;void main(){float y=u.y/ (.62+.38*power);vec2 p=vec2((u.x-.5)*2.,y);float n=fbm(vec2(p.x*1.7+sd,p.y*2.1-t*1.9))+.5*fbm(vec2(p.x*4.+sd*3.,p.y*4.-t*3.4));p.x+=(n-.75)*.75*smoothstep(0.,.7,p.y);float w=mix(.46,.03,pow(clamp(p.y,0.,1.),.75))*(1.+.35*(n-.7));float f=smoothstep(w,w*.12,abs(p.x))*smoothstep(1.02,.45,p.y+(.8-n)*.55)*smoothstep(0.,.07,u.y);float h=f*(.55+.75*n);vec3 b=mix(vec3(.03,.16,1.),vec3(.22,.75,1.8),smoothstep(.2,.75,h));b=mix(b,vec3(.8,1.5,2.2),smoothstep(.85,1.25,h));vec3 r=mix(vec3(1.2,.10,.02),vec3(2.1,.75,.1),smoothstep(.2,.75,h));r=mix(r,vec3(2.4,1.6,.6),smoothstep(.85,1.25,h));gl_FragColor=vec4(mix(b,r,red)*h*1.05*k*power,1.);}` })); m.position.y = 2.75 + h / 2; m.renderOrder = 4; this.g.add(m); return m; };
    fire(3.4, 4.6, 0, 1); fire(2.6, 3.5, 7, .7).position.z = .3; this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5 })); this.halo.position.y = 4.3; this.halo.scale.setScalar(9); this.g.add(this.halo); this.light = new THREE.PointLight('#5fa8ff', 60, 40, 1.4); this.light.position.set(0, 4.4, 1.4); this.g.add(this.light); this.key = new THREE.PointLight('#ffdcae', 26, 20, 1.4); this.key.position.set(-3, 3, 4.5); this.g.add(this.key); this.g.visible = false;
  }
  update(t) { const r = this.u.red.value, p = this.u.power.value, c = this.light.color.setRGB(lerp(.28, 1, r), lerp(.58, .36, r), lerp(1, .1, r)); this.halo.material.color.copy(c); this.halo.material.opacity = (.32 + .06 * sin(t * 11)) * p; const q = Math.pow(this.g.scale.y, 1.4); this.key.intensity = 34 * q; this.light.intensity = (34 + 14 * sin(t * 13) + 8 * sin(t * 29)) * p * q; }
}

/* ---- the House Cup ---- */
export function makeCup(ribbon) {
  const g = new THREE.Group(), si = new THREE.MeshMatcapMaterial({ matcap: silverCap, side: THREE.DoubleSide }), go = new THREE.MeshMatcapMaterial({ matcap: goldCap }); g.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [1, 0], [1.02, .16], [.82, .22], [.78, .36], [.34, .52], [.2, .86], [.3, 1.02], [.2, 1.18], [.46, 1.42], [.92, 1.78], [1.14, 2.4], [1.22, 3.1], [1.32, 3.34], [1.24, 3.34], [1.1, 2.9], [0, 2.7]].map(a => new THREE.Vector2(...a)), 56), si));
  for (const [y, r, q] of [[3.34, 1.3, .055], [2.05, 1.05, .05], [1.02, .3, .06], [.19, .94, .05]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, q, 10, 56), go); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[1.18, 3], [1.75, 3.3], [2.1, 2.75], [1.75, 2.1], [1.2, 1.95], [1, 1.8]].map(([x, y]) => new THREE.Vector3(x * s, y, 0))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .1, 10), go)); }
  const a = new THREE.Mesh(new THREE.TorusGeometry(.3, .075, 8, 40), new THREE.MeshBasicMaterial()); a.rotation.x = Math.PI / 2; a.position.y = 1.3; g.add(a); g.ribbon = a.material; g.visible = false; return g;
}

/* ---- the post ---- */
export function makeOwls(n = 6) {
  const g = new THREE.Group(), f = canvasTex(128, 128, (c, w) => { c.fillStyle = '#b08a5c'; c.fillRect(0, 0, w, w); for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { c.fillStyle = `rgba(${Math.random() < .5 ? '70,46,26' : '236,214,176'},${rnd(.2, .7)})`; c.beginPath(); c.ellipse(x * 10 + (y % 2) * 5, y * 10, 4.5, 6, 0, 0, 7); c.fill(); } }), m = new THREE.MeshLambertMaterial({ map: f, side: THREE.DoubleSide, emissive: '#5a4026', emissiveMap: f }), wing = new THREE.BufferGeometry(); { const v = [], u = []; for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, y = k => 1.1 * sin(k * 2.4) * .16, w = k => .55 * (1 - k * .35), q = k => k * 1.7; v.push(q(a), y(a), .35 - a * .1, q(b), y(b), .35 - b * .1, q(b), y(b), -w(b) - (i % 2) * .12, q(a), y(a), .35 - a * .1, q(b), y(b), -w(b) - (i % 2) * .12, q(a), y(a), -w(a)); u.push(a, 0, b, 0, b, 1, a, 0, b, 1, a, 1); } wing.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wing.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); wing.computeVertexNormals(); }
  const eye = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.3, .2) }), blk = new THREE.MeshBasicMaterial({ color: '#0a0604' }), env = new THREE.MeshLambertMaterial({ color: '#f2e2bb', emissive: '#8a7448' }), wax = new THREE.MeshBasicMaterial({ color: '#b01c22' }); g.list = [];
  for (let i = 0; i < n; i++) { const o = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), m), h = new THREE.Mesh(new THREE.SphereGeometry(.34, 16, 12), m), l = new THREE.Mesh(wing, m), r = new THREE.Mesh(wing, m); b.scale.set(.9, .85, 1.45); h.position.set(0, .22, .55); l.position.x = .25; r.position.x = -.25; r.scale.x = -1; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.105, 10, 8), eye), q = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), blk); e.position.set(s * .14, .28, .83); q.position.set(s * .14, .28, .915); o.add(e, q); } const bk = new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 6), wax); bk.material = blk; bk.rotation.x = 2.6; bk.position.set(0, .16, .9); const le = new THREE.Mesh(new THREE.BoxGeometry(.72, .46, .03), env), se = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .05, 12), wax); se.rotation.x = Math.PI / 2; le.position.set(0, -.55, .15); se.position.set(0, -.55, .18); o.add(b, h, l, r, bk, le, se); o.l = l; o.r = r; o.p = rnd(6.28); g.add(o); g.list.push(o); }
  g.visible = false; return g;
}
