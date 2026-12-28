/* Shared pieces: time, noise, textures, tweens, the spark pool and the final film pass. */
import * as THREE from 'three';
export { THREE };
export const T = { value: 0 }; // one clock for every shader
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = { io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k, lin: k => k, sine: k => .5 - .5 * Math.cos(Math.PI * k) };
export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}`;

/* ---- tweens ---- */
const live = new Set(); let dead = false;
export function tween(dur, fn, e = ease.io, delay = 0) {
  return new Promise(done => { if (dead) return done(); live.add({ t: -delay, dur, fn, e, done }); });
}
export const pause = s => tween(s, () => {});
export function runTweens(dt) { for (const w of [...live]) { w.t += dt; if (w.t < 0) continue; const k = clamp(w.t / w.dur); w.fn(w.e(k), k); if (k >= 1) { live.delete(w); w.done(); } } }
export function endTweens() { dead = true; finishTweens(); }
export const liveTweens = () => { dead = false; };
export function finishTweens() { for (const w of [...live]) { live.delete(w); w.fn(w.e(1), 1); w.done(); } }

/* ---- textures drawn in code ---- */
export function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } t.anisotropy = 4; return t;
}
export function normalFrom(src, k = 2) {
  const c = src.image, w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, at = (x, y) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  const t = canvasTex(w, h, g => { const o = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (at(x - 1, y) - at(x + 1, y)) * k, dy = (at(x, y - 1) - at(x, y + 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4; o.data[i] = (dx / l * .5 + .5) * 255; o.data[i + 1] = (-dy / l * .5 + .5) * 255; o.data[i + 2] = (1 / l * .5 + .5) * 255; o.data[i + 3] = 255; } g.putImageData(o, 0, 0); }, { srgb: false });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const speckle = (g, w, h, n, a, dark = '0,0,0', light = '255,255,255') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? dark : light},${Math.random() * a})`; const s = Math.random() * 3 + .5; g.fillRect(Math.random() * w, Math.random() * h, s, s); } };
export function stone(base = [150, 140, 126], rows = 6, cols = 4, mortar = .42) {
  const map = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = `rgb(${base.map(x => x * mortar | 0)})`; g.fillRect(0, 0, w, h); const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) { const x = c * cw + (r % 2) * cw / 2, k = .72 + Math.random() * .34; for (const ox of [0]) { const gr = g.createLinearGradient(x, r * rh, x, r * rh + rh); gr.addColorStop(0, `rgb(${base.map(b => b * k * 1.08 | 0)})`); gr.addColorStop(1, `rgb(${base.map(b => b * k * .86 | 0)})`); g.fillStyle = gr; g.beginPath(); g.roundRect(x + 3 + ox, r * rh + 3, cw - 6, rh - 6, 7); g.fill(); } }
    speckle(g, w, h, 5200, .13); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(20,16,12,${Math.random() * .1})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 10 + Math.random() * 50, Math.random() * 3, 0, 7); g.fill(); }
  }, { repeat: [1, 1] });
  return { map, normalMap: normalFrom(map, 2.2) };
}
export function wood(base = [96, 60, 34]) {
  const map = canvasTex(512, 256, (g, w, h) => {
    for (let p = 0; p < 4; p++) { const k = .8 + Math.random() * .35; g.fillStyle = `rgb(${base.map(b => b * k | 0)})`; g.fillRect(0, p * h / 4, w, h / 4); }
    for (let i = 0; i < 520; i++) { const y = Math.random() * h; g.strokeStyle = `rgba(${Math.random() < .6 ? '20,10,4' : '200,150,96'},${Math.random() * .16})`; g.lineWidth = Math.random() * 1.8; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd(-6, 6), w * .6, y + rnd(-6, 6), w, y); g.stroke(); }
    g.fillStyle = 'rgba(8,4,2,.75)'; for (let p = 0; p < 4; p++) g.fillRect(0, p * h / 4, w, 2.5);
  }, { repeat: [1, 1] });
  return { map, normalMap: normalFrom(map, 1.4) };
}
export const glowTex = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.12, 'rgba(255,255,255,.75)'); r.addColorStop(.38, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }, { srgb: false });

/* ---- the enchanted sky, used over the lake and over the Great Hall ---- */
export function makeSky() {
  const u = { t: T, top: { value: new THREE.Color('#050b1c') }, mid: { value: new THREE.Color('#14305a') }, low: { value: new THREE.Color('#5b8199') }, cloud: { value: .5 }, stars: { value: 1 }, flash: { value: 0 }, moon: { value: new THREE.Vector3(-.34, .5, -.8).normalize() }, moonK: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + `uniform float t,cloud,stars,flash,moonK;uniform vec3 top,mid,low,moon;varying vec3 d;
    void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.26,h));c=mix(c,top,smoothstep(.16,.85,h));
      vec2 uv=n.xz/(max(n.y,0.)+.28);
      float s=0.;for(int k=0;k<2;k++){float sc=k==0?150.:260.;vec3 q=n*sc;vec3 i=floor(q);float r=hash3(i+float(k)*31.);if(r>.9965){vec3 f=fract(q)-.5;float tw=.6+.4*sin(t*(1.5+r*3000.-2990.)+r*900.);s+=smoothstep(.34,.0,length(f))*tw*(k==0?2.4:1.2);}}
      float mw=fbm(uv*1.6+3.);float band=exp(-pow((uv.x*.8+uv.y*.45+.25+mw*.35)*1.7,2.));
      float md=acos(clamp(dot(n,moon),-1.,1.));
      float cl=fbm(uv*1.9+vec2(t*.012,t*.006)+fbm(uv*2.4-t*.01)*.9);float cm=smoothstep(.62-cloud*.36,.95-cloud*.18,cl);
      c+=(vec3(.75,.86,1.)*s+band*vec3(.10,.10,.2)*mw*1.7)*stars*(1.-cm)*smoothstep(.02,.2,h);
      vec3 mc=vec3(0.);if(md<.052){vec2 p=n.xy*40.;mc=vec3(1.05,1.,.86)*(1.15-.5*smoothstep(.45,.75,fbm(p)))*smoothstep(.052,.0495,md);}
      c+=moonK*(mc*(1.-cm*.8)+vec3(.62,.72,.86)*(exp(-md*13.)*.62+exp(-md*3.6)*.2));
      vec3 cc=mix(mid*.75+low*.22,vec3(.62,.72,.86),exp(-md*3.2)*moonK*.8);c=mix(c,cc,cm*.72);
      c+=flash*vec3(.7,.8,1.)*(.35+cm*1.6*exp(-pow((uv.x-.3),2.)*1.4));gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -10; m.u = u; return m;
}

/* ---- sparks: one pool of glowing points for bursts, trails and fireworks ---- */
export class Sparks {
  constructor(n = 5200) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.s = new Float32Array(n); this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.g = new Float32Array(n); this.d = new Float32Array(n); this.size = new Float32Array(n); this.tw = new Float32Array(n);
    const G = this.geo = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); G.setAttribute('color', new THREE.BufferAttribute(this.c, 3)); G.setAttribute('size', new THREE.BufferAttribute(this.s, 1));
    this.mesh = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: glowTex }, h: { value: 500 } },
      vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);c=color*smoothstep(1.5,5.,-m.z);gl_PointSize=size>0.?clamp(size*h/-m.z,1.5,h*.5):0.;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){float a=texture2D(map,gl_PointCoord).r;gl_FragColor=vec4(c*a,a);}' }));
    this.mesh.frustumCulled = false; this.col = new THREE.Color();
  }
  add(x, y, z, vx, vy, vz, color, size, life, g = 0, drag = 1, twinkle = 0) {
    const i = this.i = (this.i + 1) % this.n, j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz;
    const c = this.col.set(color); this.base ||= new Float32Array(this.n * 3); this.base[j] = c.r; this.base[j + 1] = c.g; this.base[j + 2] = c.b; this.size[i] = size; this.life[i] = this.max[i] = life; this.g[i] = g; this.d[i] = drag; this.tw[i] = twinkle;
  }
  burst(p, colors, n = 80, speed = 6, { size = .3, life = 1.4, g = 3, drag = 2.2, flat = 0 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(6.283), y = rnd(-1, 1), r = Math.sqrt(1 - y * y), s = speed * (.35 + Math.random() * .75); this.add(p.x, p.y, p.z, Math.cos(a) * r * s, y * s * (1 - flat), Math.sin(a) * r * s, colors[i % colors.length], size * rnd(.5, 1.3), life * rnd(.5, 1.2), g, drag, .6); } }
  update(dt) {
    const { p, v, life, n } = this; for (let i = 0; i < n; i++) { if (life[i] <= 0) { this.s[i] = 0; continue; } const j = i * 3, k = Math.exp(-this.d[i] * dt); life[i] -= dt; v[j] *= k; v[j + 1] = v[j + 1] * k - this.g[i] * dt; v[j + 2] *= k; p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt;
      const q = clamp(life[i] / this.max[i]), b = Math.min(1, q * 2.2) * (this.tw[i] ? 1 - this.tw[i] * Math.random() : 1) * 2.1; this.c[j] = this.base[j] * b; this.c[j + 1] = this.base[j + 1] * b; this.c[j + 2] = this.base[j + 2] * b; this.s[i] = this.size[i] * (.45 + q * .55); }
    for (const a of ['position', 'color', 'size']) this.geo.attributes[a].needsUpdate = true;
  }
}

/* ---- film pass: bloom, rush blur, frost, grade, vignette ---- */
export class Film {
  constructor(r) {
    this.r = r; const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.a = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.b = new THREE.WebGLRenderTarget(4, 4, o); this.c = new THREE.WebGLRenderTarget(4, 4, o); this.d = new THREE.WebGLRenderTarget(4, 4, o); this.e = new THREE.WebGLRenderTarget(4, 4, o);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
    this.bright = mk('uniform sampler2D m;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2){vec3 q=texture2D(m,u+px*vec2(x,y)).rgb;if(q.r>=0.&&q.g>=0.&&q.b>=0.)c+=min(q,vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.5,l),1.);}', { m: { value: null }, px: { value: new THREE.Vector2() } });
    this.blur = mk('uniform sampler2D m;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(m,u).rgb*.204;c+=(texture2D(m,u+d*1.407).rgb+texture2D(m,u-d*1.407).rgb)*.304;c+=(texture2D(m,u+d*3.294).rgb+texture2D(m,u-d*3.294).rgb)*.094;gl_FragColor=vec4(c,1.);}', { m: { value: null }, d: { value: new THREE.Vector2() } });
    this.u = { m: { value: this.a.texture }, b1: { value: null }, b2: { value: null }, t: T, rush: { value: 0 }, frost: { value: 0 }, dim: { value: 0 }, asp: { value: 1 }, flash: { value: new THREE.Vector4(1, .85, .5, 0) }, bloom: { value: 1 }, expo: { value: 1 } };
    this.out = mk(NOISE + `uniform sampler2D m,b1,b2;uniform float t,rush,frost,dim,asp,bloom,expo;uniform vec4 flash;varying vec2 u;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 v=u-.5;vec3 c;if(rush>.01){c=vec3(0.);float j=hash(u*917.+t);for(int i=0;i<9;i++){float k=1.-rush*.2*(float(i)+j)/9.*dot(v,v)*3.;c+=texture2D(m,.5+v*k).rgb;}c/=9.;}else c=texture2D(m,u).rgb;
        c+=(texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.8)*bloom;c*=expo;
        float e=dot(v*vec2(1.,.92),v)*2.;c*=1.-.62*smoothstep(.12,.72,e);
        if(frost>.003){float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(.55,.75,1.)*l*.8,frost*.85);vec2 q=u*vec2(asp,1.);float n=fbm(q*9.)+.55*abs(noise(q*vec2(46.,38.)+fbm(q*24.)*6.)-.5);float cr=pow(1.-abs(noise(q*vec2(30.,24.)+fbm(q*13.)*7.)*2.-1.),6.);float f=smoothstep(1.16-frost*.42,1.62-frost*.3,e*1.5+n*.5);c=mix(c,vec3(.42,.60,.78)*(.22+n*.4+cr*.8),f*.72);}
        c=mix(c,flash.rgb*1.4,flash.a);c=aces(c*1.02);c=pow(c,vec3(1./2.2));c+=(hash(u*vec2(1931.,1177.)+fract(t))-.5)*.022;c*=1.-dim;gl_FragColor=vec4(c,1.);}`, this.u);
  }
  size(w, h, samples) { if (this.a.samples !== samples) { this.a.dispose(); this.a.samples = samples; } this.a.setSize(w, h); const q = Math.max(2, w >> 2), z = Math.max(2, h >> 2); this.b.setSize(q, z); this.c.setSize(q, z); this.d.setSize(Math.max(2, q >> 2), Math.max(2, z >> 2)); this.e.setSize(Math.max(2, q >> 2), Math.max(2, z >> 2)); this.u.asp.value = w / h; }
  pass(mat, to) { this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, cam) {
    const { r, a, b, c, d, e } = this; r.setRenderTarget(a); r.render(scene, cam); const B = this.blur.uniforms;
    this.bright.uniforms.m.value = a.texture; this.bright.uniforms.px.value.set(1.2 / a.width, 1.2 / a.height); this.pass(this.bright, b);
    B.m.value = b.texture; B.d.value.set(1 / b.width, 0); this.pass(this.blur, c); B.m.value = c.texture; B.d.value.set(0, 1 / b.height); this.pass(this.blur, b);
    B.m.value = b.texture; B.d.value.set(1.6 / d.width, 0); this.pass(this.blur, d); B.m.value = d.texture; B.d.value.set(0, 1.6 / d.height); this.pass(this.blur, e); B.m.value = e.texture; B.d.value.set(3 / d.width, 0); this.pass(this.blur, d); B.m.value = d.texture; B.d.value.set(0, 3 / d.height); this.pass(this.blur, e);
    this.u.b1.value = b.texture; this.u.b2.value = e.texture; this.pass(this.out, null);
  }
}
