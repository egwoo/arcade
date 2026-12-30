import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spells,recognize,resample,distance} from '../spells.mjs';
import {readPose,calibrate,project} from '../kano.mjs';
import {TipTracker,AirStroke,colorSample} from '../tracking.mjs';

for (const [i,spell] of spells.entries()) {
  test(spell.name+' tolerates scale, small tremors, pauses and either direction',()=>{
    const points=resample(spell.shape,38)
      .map(([x,y],n)=>[360+x*.68+Math.cos(n)*2,207+y*.92+Math.sin(n)*1.4]);
    points.splice(15,0,...Array(10).fill(points[14]));
    assert.equal(recognize(points),i);
    assert.equal(recognize(points.reverse()),i);
    assert.equal(recognize(resample(spell.shape,12)),i);
  });
}
test('a loop may start at any angle',()=>{
  const loop=spells[2].shape.slice(0,-1);
  for (let start=0;start<loop.length;start++) {
    const rotated=loop.slice(start).concat(loop.slice(0,start+1));
    assert.equal(recognize(rotated),2);
    assert.equal(recognize(rotated.reverse()),2);
  }
});
test('ignores taps, small motions, lines, and scribbles',()=>{
  for (const path of [[],[[1,2]],[[0,0],[1,1],[9,0]],[[0,0],[50,50],[90,90]],
     [[0,0],[100,100],[0,0],[100,100]],[[0,0],[60,80],[120,0],[180,80],[240,0]]]) {
    assert.equal(recognize(path),null);
  }
});

function frame() {
  const w=480,h=360,data=new Uint8ClampedArray(w*h*4);
  const mark=(x,y,color,r=4)=>{
    for(let v=Math.round(y)-r;v<=Math.round(y)+r;v++)
      for(let u=Math.round(x)-r;u<=Math.round(x)+r;u++) data.set([...color,255],(v*w+u)*4);
  };
  return {w,h,data,mark};
}
test('color follows the tapped object through brightness changes and ignores another patch',()=>{
  const {w,h,data,mark}=frame(),tracker=new TipTracker(w,h);
  mark(60,85,[255,17,120]);mark(330,260,[255,17,120],12);
  const target=colorSample(data,w,h,60,85);
  tracker.reset([60,85]);
  const point=tracker.find(data,target,18);
  assert.deepEqual(point,[60,85]);
  point[0]=w-1-point[0]; // mirroring the output must not change the tracking position
  mark(60,85,[0,0,0]);mark(73,83,[120,12,63]);
  assert.deepEqual(tracker.find(data,target,18),[73,83]);
  assert.equal(colorSample(data,w,h,120,140),null);
});
test('bright mode excludes large windows, isolated hot pixels and weak spots',()=>{
  const {w,h,data,mark}=frame(),tracker=new TipTracker(w,h);
  mark(110,80,[250,250,250],60);mark(410,34,[255,255,255],0);mark(380,80,[180,180,180],4);
  assert.equal(tracker.find(data,null,225),null);
  mark(305,230,[248,248,248],1);
  assert.deepEqual(tracker.find(data,null,225),[305,230]);
});

test('camera frames can drive all six spells from hold through release',()=>{
  for(const [i,s] of spells.entries()){
    const {w,h,data,mark}=frame(),tracker=new TipTracker(w,h),air=new AirStroke();
    const points=resample(s.shape,27);
    let time=0;
    function step([x,y]) {
      data.fill(0);
      mark(240-x,180+y,[250,250,250],2);
      const p=tracker.find(data,null,235);
      assert.ok(p);
      return air.update([w-p[0],p[1]],time+=40);
    }
    for(let n=0;n<12;n++)assert.equal(step(points[0]),null);
    assert.equal(air.phase,'ready');
    for(const p of points)assert.equal(step(p),null);
    const casts=Array.from({length:35},()=>step(points.at(-1))).filter(Boolean);
    assert.equal(casts.length,1);
    assert.equal(recognize(casts[0]),i);
  }
});
test('losing the tip cancels a partial stroke and requires a new hold',()=>{
  const air=new AirStroke();
  for(let t=0;t<=400;t+=40)air.update([45,45],t);
  air.update([130,130],440);
  assert.equal(air.phase,'draw');
  assert.equal(air.update(null,690),null);
  assert.equal(air.phase,'search');
  assert.equal(air.update([190,45],760),null);
  assert.equal(air.phase,'hold');
});
function packet(values) {
  const view=new DataView(new ArrayBuffer(8));
  values.forEach((x,i)=>view.setInt16(i*2,x,true));
  return readPose(view);
}
test('Kano telemetry handles signed little-endian poses and rejects missing readings',()=>{
  assert.deepEqual(packet([0,-1024,0,0]),[0,-1,0,0]);
  assert.equal(packet([0,0,0,0]),null);
  assert.equal(readPose(new DataView(new ArrayBuffer(4))),null);
});
test('Kano mapping calibrates against the grip and is invariant to quaternion sign',()=>{
  const center=packet([1024,0,0,0]),right=packet([1005,-180,0,0]),up=packet([1006,0,0,190]);
  assert.equal(calibrate(center,center,up),null);
  assert.equal(calibrate(center,right,right),null);
  const axes=calibrate(center,right,up);
  for(const [i,s] of spells.entries()){
    const points=resample(s.shape,27).map(([x,y])=>{
      const raw=[Math.sqrt(900**2-x*x-y*y),-x,0,-y];
      const p=project(axes,packet(raw));
      assert.ok(distance(p,[x,y])<2);
      assert.ok(distance(p,project(axes,packet(raw.map(v=>-v))))<1e-8);
      return p;
    });
    assert.equal(recognize(points),i);
  }
});
