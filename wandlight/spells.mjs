// The guide, practice animations and recognizer share one set of single-stroke paths.
function curve(f, n = 60) {
  return Array.from({length: n + 1}, (_, i) => f(i / n));
}
export const spells = [
  {name: 'Lumos', label: 'Lumos', charm: 'Wand-Lighting Charm', color: '#80e6ff',
   hint: 'Zigzag down like a lightning bolt.', shape: [[44,-88],[-43,6],[40,-6],[-44,88]]},
  {name: 'Incendio', label: 'Incendio', charm: 'Fire-Making Spell', color: '#ffa657',
   hint: 'Rise to a peak, then sweep down.', shape: [[-81,61],[0,-68],[81,61]]},
  {name: 'Protego', label: 'Protego', charm: 'Shield Charm', color: '#b49aff',
   hint: 'Draw a full circle in either direction.', shape: curve(t => [76*Math.sin(t*2*Math.PI),-76*Math.cos(t*2*Math.PI)])},
  {name: 'Aguamenti', label: 'Aguamenti', charm: 'Water-Making Spell', color: '#54ebcf',
   hint: 'Draw a wave, up first and then down.', shape: curve(t => [192*t-96, -44*Math.sin(2*Math.PI*t)])},
  {name: 'Glacius', label: 'Glacius', charm: 'Freezing Spell', color: '#9bbfff',
   hint: 'Sweep down, then up to draw a V.', shape: [[-81,-61],[0,68],[81,-61]]},
  {name: 'Wingardium Leviosa', label: 'Leviosa', charm: 'Levitation Charm', color: '#ffd587',
   hint: 'Swish to the right and flick straight up.', shape: [[-88,32],[-48,46],[0,52],[32,49],[58,37],[67,14],[68,-76]]}
];
export function distance(a,b) {
  return Math.hypot(b[0]-a[0], b[1]-a[1]);
}
export function bounds(path) {
  let x0=Infinity, x1=-Infinity, y0=Infinity, y1=-Infinity;
  for (const [x,y] of path) {
    x0=Math.min(x0,x); x1=Math.max(x1,x);
    y0=Math.min(y0,y); y1=Math.max(y1,y);
  }
  return {x0, y0, width:x1-x0, height:y1-y0, size:Math.max(x1-x0,y1-y0)};
}

// Ignore small tremors and repeated frames while the caster pauses at a corner.
function simplify(points, tolerance) {
  const kept=[points[0]], pending=[[0,points.length-1]];
  while (pending.length) {
    const [i,j]=pending.pop();
    const [x,y]=points[i], dx=points[j][0]-x, dy=points[j][1]-y;
    const length2=dx*dx+dy*dy;
    let max=tolerance, k;
    for (let m=i+1; m<j; ++m) {
      const u=points[m][0]-x, v=points[m][1]-y;
      const t=length2 ? Math.min(1,Math.max(0,(u*dx+v*dy)/length2)) : 0;
      const d=Math.hypot(u-t*dx,v-t*dy);
      if (d>max) {max=d; k=m;}
    }
    if (k) pending.push([k,j],[i,k]);
    else kept.push(points[j]);
  }
  return kept;
}

export function resample(points, n=40) {
  const lengths=[0];
  for (let i=1;i<points.length;++i) lengths.push(lengths[i-1]+distance(points[i-1],points[i]));
  let j=1;
  return Array.from({length:n}, (_,i) => {
    const at=i/(n-1)*lengths.at(-1);
    while (j<lengths.length-1 && lengths[j]<at) j++;
    const t=(at-lengths[j-1])/(lengths[j]-lengths[j-1] || 1);
    return points[j-1].map((v,d) => v+(points[j][d]-v)*t);
  });
}
function normalize(points) {
  const {x0,y0,width,height,size}=bounds(points);
  // Partly compensate for a wide or narrow stroke without turning a line into a Z.
  return resample(points.map(([x,y])=>[
    (x-x0-width/2)/(.65*width+.35*size),
    (y-y0-height/2)/(.65*height+.35*size)
  ]));
}
const templates=spells.map(s=>normalize(s.shape));
function error(sample, reference) {
  return sample.reduce((sum,p,i)=>sum+distance(p,reference[i]),0)/sample.length;
}

export function recognize(points, minimum=24) {
  const {width,height,size}=bounds(points);
  if (points.length<3 || size<minimum || Math.min(width,height)<.18*size) return null;
  const clean=simplify(points,.025*size);
  if (clean.length<3) return null;
  const sample=normalize(clean);
  const reverse=sample.slice().reverse();
  let best=null;
  for (const [i,template] of templates.entries()) {
    let score;
    if (spells[i].name==='Protego') {
      if (distance(points[0],points.at(-1))>.37*size || Math.min(width,height)<size*.53) continue;
      // A closed loop can start anywhere on its circumference.
      score=Infinity;
      for (let j=0;j<template.length-1;j++) {
        const loop=template.slice(j,-1).concat(template.slice(0,j+1));
        score=Math.min(score,error(sample,loop),error(reverse,loop));
      }
    } else score=Math.min(error(sample,template),error(reverse,template));
    if (!best || score<best.score) best={index:i,score};
  }
  return best && best.score<.167 ? best.index : null;
}
