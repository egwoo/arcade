/* The four great hourglasses on the dais. Every gem is a real stone with its own place in the heap. */
import { THREE, T, rnd, lerp, clamp, stone } from './core.js';
import { goldCap, Z1, ORDER } from './hall.js';
export const GZ = Z1 + 11.2, BASE = 1.4, PLINTH = 2.3; const GR = .2, NECK = 4.5, CAP = 230, FALL = 15;
const rad = u => u < .35 ? 1.5 * Math.sqrt(1 - Math.pow((.35 - u) / .5, 2)) : .13 + 1.37 * Math.pow(Math.max(0, Math.cos(clamp((u - .35) / .65) * Math.PI / 2)), .8), bulb = y => rad((y - .5) / 4);
function pack(cost) { // stones in rough layers inside one bulb, in the order they fill it
  const out = [], step = GR * 1.5; for (let y = .5 + GR; y < 4.2; y += step) { const R = bulb(y) - GR * 1.02; if (R < .02) continue; for (let r = R; r >= 0; r -= GR * 1.86) { const n = r < .1 ? 1 : Math.floor(6.283 * r / (GR * 1.9)), o = rnd(6.28); for (let i = 0; i < n; i++) out.push([Math.sin(o + i / n * 6.283) * r + rnd(-.03, .03), y + rnd(-.05, .05), Math.cos(o + i / n * 6.283) * r + rnd(-.03, .03)]); } }
  return out.map(p => [cost(p[1], Math.hypot(p[0], p[2])), p]).sort((a, b) => a[0] - b[0]).map(a => a[1]).slice(0, CAP);
}
export class Glasses {
  constructor(HOUSES, crests) {
    this.g = new THREE.Group(); this.g.position.set(0, BASE, GZ); this.unit = 1; this.list = {}; this.on = [];
    const LOW = pack((y, r) => y + r * .42), flip = pack((y, r) => -(y + r * .3)); // the top bulb is the same shape upside down
    this.low = LOW; this.top = flip.map(([x, y, z]) => [x, NECK * 2 - y, z]);
    const gem = (() => { const q = new THREE.LatheGeometry([[0, .62], [.56, .62], [1, .14], [.6, -.48], [0, -.86]].map(a => new THREE.Vector2(...a)), 7).toNonIndexed(); q.computeVertexNormals(); q.scale(GR * 1.06, GR * 1.06, GR * 1.06); return q; })();
    const prof = []; for (let i = 0; i <= 46; i++) { const y = .5 + 4 * i / 46; prof.push([bulb(y), y]); } for (let i = 45; i >= 0; i--) { const y = .5 + 4 * i / 46; prof.push([bulb(y), NECK * 2 - y]); } const glassG = new THREE.LatheGeometry(prof.map(a => new THREE.Vector2(...a)), 48);
    const gold = new THREE.MeshMatcapMaterial({ matcap: goldCap, color: '#d6bd98' }), st = stone([150, 143, 134], 3, 2, .6), rock = new THREE.MeshLambertMaterial({ ...st, color: '#b4b0b0' }), disc = new THREE.LatheGeometry([[0, 0], [1.95, 0], [2.02, .1], [1.86, .2], [1.86, .3], [1.6, .42], [0, .42]].map(a => new THREE.Vector2(...a)), 44);
    this.warm = { value: 1 };
    for (const h of ORDER) {
      const G = new THREE.Group(), H = HOUSES[h], c = new THREE.Color(H.gem); this.g.add(G); G.visible = false;
      const pl = new THREE.Mesh(new THREE.BoxGeometry(3.7, PLINTH, 3.2), rock), rim = new THREE.Mesh(new THREE.BoxGeometry(4, .22, 3.5), rock); pl.position.y = PLINTH / 2; rim.position.y = PLINTH - .05; G.add(pl, rim); const cr = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: crests[h], transparent: true, color: '#c9c4bc' })); cr.position.set(0, PLINTH * .48, 1.62); G.add(cr);
      const B = new THREE.Group(); B.position.y = PLINTH; G.add(B); const d0 = new THREE.Mesh(disc, gold), d1 = new THREE.Mesh(disc, gold); d1.rotation.x = Math.PI; d1.position.y = 9; B.add(d0, d1); const cap = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [1.3, 0], [1.1, .22], [.5, .34], [.24, .62], [.34, .86], [.2, 1.08], [0, 1.3]].map(a => new THREE.Vector2(...a)), 30), gold); cap.position.y = 9; B.add(cap);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, pts = []; for (let k = 0; k <= 60; k++) { const w = k / 60 * 34; pts.push(new THREE.Vector3(Math.sin(a) * 1.72 + Math.sin(w) * .055, .3 + 8.4 * k / 60, Math.cos(a) * 1.72 + Math.cos(w) * .055)); } B.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 150, .075, 6), gold)); for (const y of [.62, 4.5, 8.38]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), gold); s.position.set(Math.sin(a) * 1.72, y, Math.cos(a) * 1.72); B.add(s); } }
      const neck = new THREE.Mesh(new THREE.TorusGeometry(.24, .09, 8, 26), gold); neck.rotation.x = Math.PI / 2; neck.position.y = NECK; B.add(neck);
      const u = { t: T, c: { value: c }, warm: this.warm, lift: { value: 0 } }, m = new THREE.InstancedMesh(gem, new THREE.ShaderMaterial({ uniforms: u,
        vertexShader: 'attribute vec2 hot;varying vec3 N,V;varying vec2 h;varying float d;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);N=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);V=normalize(cameraPosition-w.xyz);h=hot;vec4 m=viewMatrix*w;d=-m.z;gl_Position=projectionMatrix*m;}',
        fragmentShader: `uniform vec3 c;uniform float t,warm,lift;varying vec3 N,V;varying vec2 h;varying float d;
          vec3 env(vec3 r){float a=max(0.,sin(r.x*7.+r.z*4.+.6)*sin(r.y*9.-r.x*3.));vec3 k=mix(vec3(.05,.04,.06),vec3(.75,.5,.3),smoothstep(-.4,.9,r.y));return k+vec3(3.4,2.5,1.5)*pow(a,9.)*2.+vec3(.5,.7,1.1)*smoothstep(.75,.95,r.z*-.8+r.y*.5);}
          void main(){vec3 n=normalize(N),v=normalize(V);float f=pow(1.-max(0.,dot(n,v)),4.);vec3 q=refract(-v,n,.62);vec3 in1=env(q*vec3(-1.,1.,1.)),in2=env(reflect(q,vec3(0.,1.,0.)));vec3 tint=c*(.72+.56*h.y);
            vec3 o=tint*tint*(.12+in1*1.15+in2*.7)+tint*tint*.12+env(reflect(-v,n))*(.05+.6*f);o*=mix(.3,1.,warm);o+=tint*tint*(h.x*2.2+lift*.5);
            o=mix(vec3(.02,.018,.03),o,exp(-d*d*.00009));gl_FragColor=vec4(o,1.);}` }), CAP);
      m.frustumCulled = false; const hot = new Float32Array(CAP * 2); for (let i = 0; i < CAP; i++) hot[i * 2 + 1] = Math.random(); m.geometry = gem.clone(); m.geometry.setAttribute('hot', new THREE.InstancedBufferAttribute(hot, 2)); B.add(m);
      const gl = new THREE.Mesh(glassG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec3 N,V;varying float y;void main(){vec4 m=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-m.xyz);y=position.y;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 c;uniform float lift,warm;varying vec3 N,V;varying float y;void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float f=pow(1.-abs(dot(n,normalize(V))),2.6);float s=smoothstep(.10,.0,abs(n.x+.62))*.5+smoothstep(.05,.0,abs(n.x-.72))*.35+smoothstep(.03,.0,abs(n.x+.42))*.18;s*=.6+.4*sin(y*1.3);gl_FragColor=vec4((vec3(.55,.66,.8)*(f*.34+s*.5)+c*(f*.42+.012)*(.3+lift*.35))*mix(.35,1.,warm),1.);}' })); gl.renderOrder = 3; B.add(gl);
      this.list[h] = { h, G, B, m, hot, u, n: 0, rot: Array.from({ length: CAP }, () => new THREE.Euler(rnd(6), rnd(6), rnd(6))), spin: Array.from({ length: CAP }, () => rnd(6, 16)), at: new Float32Array(CAP).fill(-1), landed: new Uint8Array(CAP), shake: 0, live: false };
    }
    this.lamp = new THREE.PointLight('#fff', 0, 22, 1.5); this.fill = new THREE.PointLight('#ffd9a4', 150, 34, 1.5); this.fill.position.set(0, 12, 9); this.g.add(this.lamp, this.fill);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(.9, 2.7, 20, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: T, k: { value: 0 } }, vertexShader: 'varying vec2 u;varying vec3 N,V;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float t,k;varying vec2 u;varying vec3 N,V;void main(){float e=pow(abs(dot(normalize(N),normalize(V))),2.2);float s=.75+.25*sin(u.x*44.+t*.7)*sin(u.x*17.-t*.5);gl_FragColor=vec4(vec3(1.,.82,.5)*e*s*k*.085*smoothstep(0.,.25,u.y)*(.35+.65*u.y),1.);}' })); this.beam.position.y = 10; this.beam.renderOrder = 4; this.beam.visible = false; this.g.add(this.beam);
    this.o = new THREE.Object3D(); this.clock = 0;
  }
  /* which houses are playing, how far apart, and one stone's worth of points */
  arrange(hs, gap, top) { this.on = hs; this.unit = Math.max(1, top / 200); for (const h of ORDER) { const i = hs.indexOf(h), L = this.list[h]; L.G.visible = i >= 0; if (i >= 0) L.G.position.x = (i - (hs.length - 1) / 2) * gap; } }
  count(v) { return clamp(Math.round(v / this.unit), v > 0 ? 1 : 0, CAP); }
  set(h, v) { const L = this.list[h]; L.n = this.count(v); L.at.fill(-1); L.landed.fill(0); L.live = false; L.shake = 0; for (let i = 0; i < CAP; i++) L.hot[i * 2] = 0; for (let i = 0; i < CAP; i++) this.rest(L, i); this.flush(L); }
  rest(L, i, jig = 0) { const o = this.o, low = i < L.n, p = low ? this.low[i] : this.top[CAP - 1 - i]; if (!p) o.scale.setScalar(0); else { o.position.set(p[0], p[1], p[2]); o.scale.setScalar(1); if (jig && !low) { o.position.x += rnd(-jig, jig); o.position.y += rnd(-jig, jig) - jig; o.position.z += rnd(-jig, jig); } } o.rotation.copy(L.rot[i]); o.updateMatrix(); L.m.setMatrixAt(i, o.matrix); }
  flush(L) { L.m.instanceMatrix.needsUpdate = true; L.m.geometry.attributes.hot.needsUpdate = true; }
  /* pour up to value v; returns the seconds it takes. tell(gems landed, gems in all) runs as each one settles */
  pour(h, v, sec, tell) { const L = this.list[h], a = L.n, b = this.count(v); L.from = a; L.to = b; L.tell = tell; L.done = 0; if (b <= a) return 0; for (let i = a; i < b; i++) { const k = (i - a) / Math.max(1, b - a); L.at[i] = this.clock + k * sec; L.landed[i] = 0; } L.n = a; L.live = true; return sec + .95; }
  finish() { for (const h of this.on) { const L = this.list[h]; if (L.live) { const to = L.to; L.live = false; L.n = to; L.at.fill(-1); L.shake = 0; for (let i = 0; i < CAP; i++) { L.hot[i * 2] = 0; this.rest(L, i); } this.flush(L); L.tell && L.tell(1, 0); } } }
  world(h, y) { const L = this.list[h]; return new THREE.Vector3(L.G.position.x, BASE + PLINTH + y, GZ); }
  tick(dt, land) {
    this.clock += dt; const o = this.o, c = this.clock;
    for (const h of this.on) { const L = this.list[h]; if (!L.live) continue; let busy = false, flow = 0;
      for (let i = L.from; i < L.to; i++) { const t = c - L.at[i]; if (t < 0) { busy = true; continue; } const p = this.low[i], yS = p[1] + .1, T0 = Math.sqrt(2 * (NECK - yS) / FALL), HOP = .26; if (i >= L.n) L.n = i + 1;
        if (t < T0) { flow++; busy = true; const k = t / T0; o.position.set(lerp(Math.sin(i * 7) * .05, p[0] * .3, k), NECK - .5 * FALL * t * t, lerp(Math.cos(i * 5) * .05, p[2] * .3, k)); o.rotation.set(L.rot[i].x + t * L.spin[i], L.rot[i].y + t * L.spin[i] * .7, L.rot[i].z); o.scale.setScalar(1); L.hot[i * 2] = 1; }
        else if (t < T0 + HOP) { busy = true; const k = (t - T0) / HOP; o.position.set(lerp(p[0] * .3, p[0], k), lerp(yS, p[1], k) + Math.sin(k * Math.PI) * .34, lerp(p[2] * .3, p[2], k)); const s = L.spin[i] * (1 - k) * .4; o.rotation.set(L.rot[i].x + s, L.rot[i].y + s, L.rot[i].z); o.scale.setScalar(1); if (!L.landed[i]) { L.landed[i] = 1; L.done++; L.tell && L.tell(L.done / (L.to - L.from), 1); land && land(h, p, L.done === L.to - L.from); } }
        else { const e = Math.exp(-(t - T0 - HOP) * 2.6); L.hot[i * 2] = e < .02 ? 0 : e; if (e >= .02) busy = true; o.position.set(...p); o.rotation.copy(L.rot[i]); o.scale.setScalar(1); }
        o.updateMatrix(); L.m.setMatrixAt(i, o.matrix); }
      const pouring = c < L.at[L.to - 1]; for (let i = L.n; i < CAP; i++) this.rest(L, i, pouring ? .022 : 0); this.flush(L); if (!busy) L.live = false; }
  }
}
