// Visible-light tracking for a wand held tip-up against a contrasting wall.
// A narrow shaft shows up as a light or dark stripe with two opposite edges.
// Keep only its center on each row and look for a straight run below an endpoint.
const margin=14;
const span=14;
const maxSlope=1.8;

function midpoints(data,w,h,gray,rows,minimum) {
  rows.fill(0);
  for (let i=0,k=0;i<gray.length;i++,k+=4) {
    gray[i]=(data[k]*3+data[k+1]*6+data[k+2])*.1;
  }
  for (let y=0;y<h;y++) {
    const end=(y+1)*w-margin;
    let start=0,peak=0;
    for (let i=y*w+margin;i<=end;i++) {
      const a=gray[i]-gray[i-margin], b=gray[i]-gray[i+margin];
      const contrast=i===end ? 0 : a>0 ? Math.max(0,Math.min(a,b)) : Math.min(0,Math.max(a,b));
      if (peak && (contrast*peak<=0 || Math.abs(contrast)<minimum)) {
        const width=i-start;
        if (width<=18) rows[(start+i-1)>>1]=peak;
        peak=0;
      }
      if (Math.abs(contrast)>=minimum) {
        if (!peak) start=i;
        if (Math.abs(contrast)>Math.abs(peak)) peak=contrast;
      }
    }
  }
}

// Return the nearest stripe with the same polarity on a given row.
function nearby(rows,i,sign) {
  if (rows[i]*sign>0) return i;
  for (let d=1;d<=3;d++) {
    if (rows[i-d]*sign>0) return i-d;
    if (rows[i+d]*sign>0) return i+d;
  }
  return -1;
}

function shaft(rows,w,h,x,y,sign,slope) {
  // Don't interpret a gap halfway along a dark edge as the end of the wand.
  for (let d=3;d<=9;d+=3) {
    if (nearby(rows,(y-d)*w+Math.round(x-d*slope),sign)>=0) return 0;
  }
  let hits=0, sum=0, misses=0;
  for (let d=2;d<=64 && y+d<h;d+=2) {
    const px=Math.round(x+slope*d);
    if (px<margin || px>=w-margin) break;
    const i=(y+d)*w+px;
    const j=nearby(rows,i,sign);
    if (j<0) {
      if (++misses>2) break;
      continue;
    }
    hits++;
    sum+=Math.abs(rows[j]);
    if (d>=span) slope+=(j-i)/d;
  }
  if (hits<16) return 0;
  return hits*(.7+Math.min(150,sum/hits)/240);
}

export class SilhouetteTracker {
  constructor(w,h) {
    this.w=w;
    this.h=h;
    this.gray=new Uint8Array(w*h);
    this.rows=new Int16Array(w*h);
    this.reset();
  }
  reset(seed=null) {
    this.last=seed;
    this.sign=0;
    this.slope=0;
    this.misses=0;
  }
  find(data,minimum=40) {
    const {w,h,gray,rows,last}=this;
    midpoints(data,w,h,gray,rows,minimum);
    let best=null, score=0, angle=0, polarity=0;
    const radius=this.sign ? 66+this.misses*8 : 32;
    const reach=Math.floor(span*maxSlope);
    for (let y=10;y<h-32;y++) {
      if (last && Math.abs(y-last[1])>radius) continue;
      for (let x=margin;x<w-margin;x++) {
        const i=y*w+x;
        if (!rows[i]) continue;
        const sign=Math.sign(rows[i]);
        if (this.sign && sign!==this.sign) continue;
        if (nearby(rows,i-w,sign)>=0) continue;
        const dist=last ? Math.hypot(x-last[0],y-last[1]) : Math.hypot(x-w/2,y-h/2)*.1;
        if (last && dist>radius) continue;
        // Test slopes suggested by a second stripe a short distance below the tip.
        const center=i+span*w;
        for (let dx=Math.max(-reach,margin-x);dx<=Math.min(reach,w-margin-x-1);dx++) {
          if (rows[center+dx]*sign<=0) continue;
          const slope=dx/span;
          const turn=this.sign ? Math.abs(Math.atan(slope)-this.slope) : 0;
          if (turn>.75) continue;
          const quality=shaft(rows,w,h,x,y,sign,slope);
          const rank=quality/(1+(dist/32)**2+turn*2);
          if (rank>score) {
            best=[x,y];score=rank;angle=Math.atan(slope);polarity=sign;
          }
        }
      }
    }
    if (best) {
      this.last=best.slice();
      this.sign=polarity;
      this.slope=angle;
      this.misses=0;
    } else if (++this.misses>=8) this.reset();
    return best;
  }
}
