// Kano Coding Kit GATT profile, see README. Only subscribe to motion and button events.
const uuid=n=>'64a700'+n+'-f691-4b93-a6f4-0968f5b648f8';
const sensor=uuid('11'), io=uuid('12');
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const scale=(a,f)=>a.map(v=>v*f);
const unit=a=>scale(a,1/Math.hypot(...a));

export function readPose(data) {
  if (data.byteLength<8) return null;
  const q=[0,2,4,6].map(i=>data.getInt16(i,true));
  return q.some(Boolean)?unit(q):null;
}

// Learn right and up directly in the tangent plane at the player's neutral pose.
// A quaternion and its negative represent the same rotation. Keep signs consistent.
function tangent(center,q) {
  const cos=dot(center,q);
  return q.map((v,i)=>(v-center[i]*cos)*Math.sign(cos));
}
export function calibrate(center,right,up) {
  const x=tangent(center,right);
  if (Math.hypot(...x)<.045) return null;
  const horizontal=unit(x);
  const y=tangent(center,up);
  const vertical=y.map((n,i)=>n-horizontal[i]*dot(y,horizontal));
  if (Math.hypot(...vertical)<.045 || Math.hypot(...vertical)<Math.hypot(...y)*.6) return null;
  return {origin:center,horizontal,vertical:unit(vertical)};
}
export function project(axes,q) {
  const v=tangent(axes.origin,q);
  return [dot(v,axes.horizontal)*900,-dot(v,axes.vertical)*900];
}

export function kanoWand({onReady,onMove,onCast,onExit,available}) {
  const $=id=>document.getElementById(id);
  const panel=$('kanoPanel'),status=$('pairStatus'),hint=$('pairHint'),resume=$('resumeKano');
  const disconnect=$('disconnectKano'),again=$('calibrateAgain');
  let device=null, run=0,controller,pose,axes,poses=[],held=false,points=[],last=0;
  function reset() {held=false;points=[];}
  function stop(message='') {
    run++;controller?.abort();controller=null;
    if (device?.gatt.connected) device.gatt.disconnect();
    device=null;axes=null;pose=null;poses=[];reset();
    if (panel.open) panel.close();
    onExit(message);
  }
  function guide() {
    resume.hidden=!axes;
    again.hidden=false;
    status.textContent=axes?'Wand ready':['1 of 3 · Center','2 of 3 · Right','3 of 3 · Up'][poses.length];
    hint.textContent=axes?'Hold the wand button while tracing the shape. Release to cast. Tap without moving to center the spark.':
      ['Point straight at the screen and tap the wand button. Keep your grip steady.',
       'Angle the tip about 20° to your right. Tap the button again.',
       'Return to center, tilt about 20° up and tap the button.'][poses.length];
  }
  function receivedPose(event) {
    const next=readPose(event.target.value);
    if (!next) return;
    pose=next;last=performance.now();
    if (!axes || panel.open || !available()) {reset();return;}
    const point=project(axes,pose);
    if (held) {
      if (points.length>=1000) {reset();return;}
      points.push(point);
    }
    onMove(point,held?points:null);
  }
  function button(event) {
    if (!event.target.value.byteLength) return;
    const state=event.target.value.getUint8(0);
    if (panel.open) {
      if (state!==1 || axes || again.hidden) return;
      if (!pose || performance.now()-last>1000) {
        hint.textContent='No recent motion data. Move the wand slightly and tap again.';
        return;
      }
      poses.push(pose);
      if (poses.length===3) {
        axes=calibrate(...poses);
        if (!axes) {
          poses=[];
          guide();
          hint.textContent='Those angles were too close. Point to center and tap again, then use larger tilts.';
          return;
        }
      }
      guide();
      return;
    }
    if (!axes || !pose || !available()) {reset();return;}
    if (state===1 && !held) {
      held=true;points=[project(axes,pose)];
    } else if (state===0 && held) {
      const track=points;
      reset();
      const [x,y]=track[0];
      if (track.every(p=>Math.hypot(p[0]-x,p[1]-y)<12)) {
        axes.origin=pose;
        onMove([0,0],null);
      } else onCast(track);
    }
  }
  async function connect() {
    if (!navigator.bluetooth?.requestDevice) {
      $('error').textContent='Web Bluetooth is unavailable here. Use a desktop browser with Web Bluetooth, such as Chrome, or use the camera option.';
      return;
    }
    $('setupPanel').close();
    status.textContent='Choose your Kano wand';
    hint.textContent='Wake your Coding Kit wand, then select it in the Bluetooth picker.';
    resume.hidden=true;again.hidden=true;
    panel.showModal();
    const id=++run;
    controller=new AbortController();
    const options={signal:controller.signal};
    try {
      const choice=await navigator.bluetooth.requestDevice({
        filters:[{namePrefix:'Kano-Wand'}],optionalServices:[sensor,io]
      });
      if (id!==run) return;
      device=choice;
      device.addEventListener('gattserverdisconnected',()=>stop('Kano wand disconnected.'),options);
      status.textContent='Connecting…';
      const gatt=await choice.gatt.connect();
      if (id!==run) {gatt.disconnect();return;}
      for (const [service,characteristic,receive] of [[sensor,'02',receivedPose],[io,'0d',button]]) {
        const group=await gatt.getPrimaryService(service);
        const channel=await group.getCharacteristic(uuid(characteristic));
        if (id!==run) return;
        channel.addEventListener('characteristicvaluechanged',receive,options);
        await channel.startNotifications();
      }
      if (id===run) guide();
    } catch (err) {
      if (id===run) stop(err.name==='NotFoundError'?'Pairing canceled.':'Could not connect. Wake the Kano wand and close any other wand app.');
    }
  }
  $('openKano').onclick=connect;
  again.onclick=()=>{axes=null;poses=[];reset();guide();};
  resume.onclick=()=>{if (axes) {panel.close();onReady();}};
  disconnect.onclick=()=>stop();
  panel.oncancel=e=>{e.preventDefault();stop();};
  window.addEventListener('pagehide',()=>{if (device || panel.open) stop();});
  document.addEventListener('visibilitychange',()=>{if (document.hidden) reset();});
  return {
    open(){reset();guide();panel.showModal();},
    reset,
    get active(){return !!axes && !panel.open;}
  };
}
