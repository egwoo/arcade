import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SilhouetteTracker} from '../silhouette.mjs';
import {AirStroke} from '../tracking.mjs';
import {distance,recognize,resample,spells} from '../spells.mjs';

const w=480,h=360;
const frame=new Uint8ClampedArray(w*h*4);
function wall(light=193) {
  for (let i=0;i<w*h;i++) {
    const c=light+(i%w)*.035+8*Math.sin(i*1.341);
    frame[i*4]=c+5; frame[i*4+1]=c; frame[i*4+2]=c-11;
  }
}
function rod(x,y,slope=.3,shade=57,width=4,length=110) {
  const center=Math.round(x), top=Math.round(y);
  for (let d=0;d<length && d+top<h;d++) {
    const u=center+slope*d;
    const r=(width+d/60)/2;
    for (let k=Math.floor(u-r-1);k<=Math.ceil(u+r+1);k++) {
      if (k<0 || k>=w) continue;
      const alpha=Math.max(0,Math.min(1,r+.5-Math.abs(k-u)));
      const i=((top+d)*w+k)*4;
      // Approximate taper, softened edges and uneven wood grain.
      for(let channel=0;channel<3;channel++) {
        frame[i+channel]=shade*alpha+frame[i+channel]*(1-alpha)+6*Math.sin(i);
      }
    }
  }
}
test('finds a narrow shaft at a range of tilts and contrasts',()=>{
  for (const [wallShade,wandShade] of [[190,70],[45,160]]) {
    for (const width of [1.8,4,8]) for (let tilt=-16;tilt<=16;tilt++) {
      const tip=[230,90],tracker=new SilhouetteTracker(w,h);
      wall(wallShade);rod(...tip,tilt/10,wandShade,width);
      const p=tracker.find(frame);
      assert.ok(p && distance(p,tip)<3,'tilt '+tilt+' width '+width+', measured '+p);
    }
  }
});
test('rejects a blank wall, a doorway edge, a short stripe and a clipped tip',()=>{
  const tracker=new SilhouetteTracker(w,h);
  wall();
  assert.equal(tracker.find(frame),null);
  rod(240,0,0);rod(80,120,.4,55,8,20);rod(365,95,0,62,150);
  assert.equal(tracker.find(frame),null);
});
test('tap selects the intended tip, even near another rod',()=>{
  const tracker=new SilhouetteTracker(w,h);
  wall();rod(181,110,-.42,65,3);rod(225,110,.6);
  tracker.reset([180,111]);
  assert.deepEqual(tracker.find(frame),[181,110]);
  wall();rod(196,118,-.38,65,3);rod(225,110,.6);
  assert.deepEqual(tracker.find(frame),[196,118]);
});
test('sensitivity allows lower contrast and the tracker can recover after loss',()=>{
  const tracker=new SilhouetteTracker(w,h);
  wall(92);rod(190,110,.5,73);
  assert.equal(tracker.find(frame,65),null);
  assert.ok(tracker.find(frame,20));
  wall();rod(362,160,-.2);
  for (let i=0;i<8;i++) assert.equal(tracker.find(frame),null);
  assert.deepEqual(tracker.find(frame),[362,160]);
});
test('all six spells from unmarked moving shafts, including a brief occlusion',()=>{
  for (const [index,spell] of spells.entries()) {
    const tracker=new SilhouetteTracker(w,h);
    const path=resample(spell.shape,32).map(([x,y])=>[x*.76+240,y*.76+163]);
    const air=new AirStroke();
    let t=0;
    function step(p) {
      wall();
      if (p) rod(...p,(365-p[0])/(330-p[1]),64,3);
      const detected=tracker.find(frame);
      if (p) assert.ok(detected && distance(p,detected)<3,spell.name+' expected '+p+' got '+detected);
      return air.update(detected,t+=40);
    }
    for(let i=0;i<12;i++)step(path[0]);
    for (const [n,p] of path.entries()) step(n===7?null:p);
    const casts=Array.from({length:16},()=>step(path.at(-1))).filter(Boolean);
    assert.equal(casts.length,1);
    assert.equal(recognize(casts[0]),index);
  }
});
