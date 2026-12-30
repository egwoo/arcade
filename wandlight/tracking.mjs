import {distance} from './spells.mjs';

// The camera is sampled at 480 px wide. All distances here are in sample pixels.
function hue(r,g,b,hi,range) {
  const base=hi===r ? (g-b)/range : hi===g ? 2+(b-r)/range : 4+(r-g)/range;
  return (base*60+360)%360;
}

export function colorSample(data,w,h,x,y) {
  // Favor rich color over a white highlight or the edges of the marker.
  let best=0, result=null;
  for (let j=Math.max(0,y-3);j<=Math.min(h-1,y+3);j++) {
    for (let i=Math.max(0,x-3);i<=Math.min(w-1,x+3);i++) {
      const k=(j*w+i)*4, r=data[k], g=data[k+1], b=data[k+2];
      const hi=Math.max(r,g,b), range=hi-Math.min(r,g,b);
      const weight=range/(1+.12*Math.hypot(i-x,j-y));
      if (range>=35 && range>=hi*.32 && hi>=60 && weight>best) {
        result={hue:hue(r,g,b,hi,range), color:'rgb('+[r,g,b].join(',')+')', saturation:range/hi};
        best=weight;
      }
    }
  }
  return result;
}

export class TipTracker {
  constructor(w,h) {
    this.w=w;
    this.h=h;
    this.mask=new Uint8Array(w*h);
    this.queue=new Int32Array(w*h);
    this.reset();
  }
  reset(seed=null) {
    this.last=seed;
    this.area=null;
    this.misses=0;
  }
  find(data, target, threshold) {
    const {w,h,mask,queue,last}=this;
    const light=!target;
    const minSat=light ? 0 : Math.max(.29,target.saturation*.56);
    for (let i=0,k=0;i<mask.length;i++,k+=4) {
      const r=data[k],g=data[k+1],b=data[k+2];
      if (light) {
        mask[i]=(r*3+g*6+b)>=threshold*10 ? 1 : 0;
      } else {
        const hi=Math.max(r,g,b), range=hi-Math.min(r,g,b);
        if (hi<48 || range<28 || range<hi*minSat) {mask[i]=0;continue;}
        const d=Math.abs(hue(r,g,b,hi,range)-target.hue);
        mask[i]=Math.min(d,360-d)<=threshold ? 1 : 0;
      }
    }
    let best=null, score=0, area=0;
    // Label connected pixels instead of averaging unrelated objects of the same color.
    function add(n) {
      if (mask[n]) {mask[n]=0;queue[tail++]=n;}
    }
    let tail;
    for (let i=0;i<mask.length;i++) {
      if (!mask[i]) continue;
      let sx=0, sy=0, x0=w, x1=0, y0=h, y1=0;
      tail=0; add(i);
      for (let j=0;j<tail;j++) {
        const n=queue[j], x=n%w, y=(n/w)|0;
        sx+=x; sy+=y;
        x0=Math.min(x0,x);x1=Math.max(x1,x);
        y0=Math.min(y0,y);y1=Math.max(y1,y);
        if (x) add(n-1);
        if (x+1<w) add(n+1);
        if (y) add(n-w);
        if (y+1<h) add(n+w);
      }
      const width=x1-x0+1, height=y1-y0+1;
      if (tail<(light?2:5) || tail>w*h*.022 || Math.max(width,height)>w*.16 ||
          Math.min(width,height)*5<Math.max(width,height)) continue;
      const center=[sx/tail,sy/tail], delta=last?distance(center,last):0;
      if (last && delta>w*(.16+.025*this.misses)) continue;
      const fill=tail/(width*height);
      const similar=this.area?Math.min(this.area,tail)/Math.max(this.area,tail):1;
      const rank=Math.sqrt(Math.min(120,tail))*(.45+fill)*(.25+similar)/(1+(delta/22)**2);
      if (rank>score) {score=rank;best=center;area=tail;}
    }
    if (best) {
      this.last=best.slice();
      this.area=this.area ? this.area*.65+area*.35 : area;
      this.misses=0;
    } else if (++this.misses>=8) this.reset();
    return best;
  }
}

// Frame-rate-independent hold / move / hold detector. Gaps do not count as a hold.
export class AirStroke {
  constructor() {this.reset();}
  reset(until=0) {
    this.phase='search';
    this.until=until;
    this.path=[];
    this.lastSeen=null;
    this.anchor=null;
  }
  update(point, now, scale=1) {
    if (now<this.until) return null;
    if (this.lastSeen!==null && now-this.lastSeen>235) this.reset();
    if (!point) return null;
    if (this.lastSeen!==null && now-this.lastSeen>90) this.still=now;
    this.lastSeen=now;
    if (!this.anchor) {
      this.anchor=point;
      this.still=now;
      this.phase='hold';
    }
    const d=distance(point,this.anchor);
    if (this.phase==='hold') {
      if (d>5*scale) {this.anchor=point;this.still=now;}
      if (now-this.still>=330) this.phase='ready';
    } else if (this.phase==='ready' && d>9*scale) {
      this.phase='draw';
      this.path=[this.anchor,point];
      this.started=now;
      this.anchor=point;
      this.still=now;
    } else if (this.phase==='draw') {
      if (distance(this.path.at(-1),point)>2.4*scale) this.path.push(point);
      if (d>5*scale) {this.still=now;this.anchor=point;}
      if (now-this.started>5000) {this.reset();return 'timeout';}
      if (now-this.still>=440) {
        const result=this.path;
        this.reset(now+550);
        return result;
      }
    }
    return null;
  }
}
