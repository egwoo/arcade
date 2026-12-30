import {TipTracker,colorSample,AirStroke} from './tracking.mjs';

const $=id=>document.getElementById(id);
const stopStream=stream=>stream?.getTracks().forEach(t=>t.stop());

export function wandCamera({onFrame,onStroke,onStop}) {
  const panel=$('setupPanel'),video=$('video'),preview=$('preview'),reticle=$('reticle');
  const method=$('method'),tune=$('tune'),mirror=$('mirror'),device=$('device');
  const enable=$('enableCamera'),accept=$('accept'),error=$('error'),lock=$('lock');
  const buffer=document.createElement('canvas'), ctx=buffer.getContext('2d',{willReadFrequently:true});
  const stroke=new AirStroke();
  const width=480;
  let height=360,stream=null,session=0,tracker=null,target=null,lastFrame=-1,raf;
  let playing=false,frames=0,box=null,wasReady=false;
  const light=()=>method.value==='light';

  function showState(found) {
    const message=found?'Following tip':light()?'Looking for a bright tip':target?'Looking for the band':'Tap your colored band';
    if (lock.textContent!==message) lock.textContent=message;
    lock.classList.toggle('good',found);
    if (found) frames++; else frames=0;
    if (frames>=4) wasReady=true;
    accept.disabled=!wasReady;
  }
  function resetTarget() {
    stroke.reset(); tracker?.reset();target=null;frames=0;wasReady=false;
    reticle.hidden=true;
    $('targetHelp').textContent=light()?'Dim other lights. Adjust the threshold until only your glowing or reflective tip is marked.':'Tap the colored band in the picture. Move your wand to check the ring follows it.';
    $('tuneLabel').textContent=light()?'Brightness threshold':'Color range';
    $('swatch').hidden=light();$('swatch').style.background='transparent';
    tune.min=light()?120:6;tune.max=light()?255:45;tune.value=light()?235:20;
    showState(false);
  }
  method.onchange=()=>{error.textContent='';resetTarget();};
  tune.oninput=()=>{tracker?.reset();frames=0;wasReady=false;};
  mirror.onchange=()=>video.classList.toggle('mirrored',mirror.checked);
  function measure() {
    const rect=video.getBoundingClientRect();
    const scale=Math.min(rect.width/width,rect.height/height);
    box={x:(rect.width-width*scale)/2,y:(rect.height-height*scale)/2,scale};
  }
  new ResizeObserver(measure).observe(video);
  preview.addEventListener('click',event=>{
    if (!tracker || video.readyState<2) {lock.textContent='Camera starting… Tap again in a moment.';return;}
    const rect=video.getBoundingClientRect();
    measure();
    const mx=Math.floor((event.clientX-rect.left-box.x)/box.scale);
    const x=mirror.checked?width-1-mx:mx, y=Math.floor((event.clientY-rect.top-box.y)/box.scale);
    if (x<0 || y<0 || x>=width || y>=height) return;
    if (!light()) {
      const data=ctx.getImageData(0,0,width,height).data;
      const next=colorSample(data,width,height,x,y);
      if (!next) {
        error.textContent='Try a more vivid color, away from white glare. Move closer and tap the band again.';
        resetTarget();
        return;
      }
      target=next;
      $('swatch').style.background=next.color;
    }
    frames=0;wasReady=false;error.textContent='';
    tracker.reset([x,y]);
  });

  function frame(now) {
    if (!stream) return;
    raf=requestAnimationFrame(frame);
    if (video.readyState<2 || !video.videoWidth || lastFrame===video.currentTime) return;
    lastFrame=video.currentTime;
    const nextHeight=Math.round(width*video.videoHeight/video.videoWidth);
    if (!tracker || height!==nextHeight) {
      height=nextHeight;buffer.width=width;buffer.height=height;
      tracker=new TipTracker(width,height);
      stroke.reset();measure();
    }
    ctx.drawImage(video,0,0,width,height);
    const tip=(target||light())?tracker.find(ctx.getImageData(0,0,width,height).data,target,+tune.value):null;
    if (tip && mirror.checked) tip[0]=width-1-tip[0];
    if (panel.open) {
      showState(!!tip);
      reticle.hidden=!tip;
      if (tip) {
        reticle.style.left=(box.x+(tip[0]+.5)*box.scale)+'px';
        reticle.style.top=(box.y+(tip[1]+.5)*box.scale)+'px';
      }
      return;
    }
    if (!playing) return;
    const scale=Math.min(1,height/340);
    const result=stroke.update(tip,now,scale);
    // Use one scale on both axes. Camera and screen aspect ratios rarely agree.
    const dial=$('dial').getBoundingClientRect();
    const size=Math.min(dial.width,dial.height);
    const zoom=Math.min(1.8*size/Math.min(width,height),.97*innerWidth/width,.85*innerHeight/height);
    const screen=p=>[dial.x+dial.width/2+(p[0]-width/2)*zoom,dial.y+dial.height/2+(p[1]-height/2)*zoom];
    onFrame(tip && screen(tip),stroke.phase,(Array.isArray(result)?result:stroke.path).map(screen));
    if (result && onStroke(result,34*scale)) stroke.reset(now+2600);
  }
  function stop(reason='') {
    session++;
    cancelAnimationFrame(raf);
    playing=false;
    stopStream(stream);stream=null;
    video.srcObject=null;tracker=null;target=null;lastFrame=-1;
    buffer.width=1;buffer.height=1;
    stroke.reset();
    $('setup').classList.remove('active');
    $('setup').querySelector('span').textContent='Set up wand';
    $('intro').hidden=false;$('calibration').hidden=true;
    enable.disabled=false;enable.textContent='Turn on camera';
    onStop(reason);
  }
  async function start(deviceId) {
    const id=++session;
    cancelAnimationFrame(raf);
    stopStream(stream);stream=null;tracker=null;lastFrame=-1;
    error.textContent='';
    resetTarget();
    enable.disabled=true;enable.textContent='Waiting for camera…';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera unavailable');
      const source=deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:'user'}};
      const next=await navigator.mediaDevices.getUserMedia({
        audio:false,video:{...source,width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}
      });
      if (session!==id || !panel.open) {stopStream(next);return;}
      if (document.hidden) {stopStream(next);stop();return;}
      stream=next;
      const track=next.getVideoTracks()[0];
      track.onended=()=>{
        if (id!==session) return;
        stop('Camera disconnected. You can still drag to cast.');
        error.textContent='Camera disconnected. Try connecting again.';
      };
      const settings=track.getSettings();
      mirror.checked=settings.facingMode!=='environment';mirror.onchange();
      $('intro').hidden=true;$('calibration').hidden=false;
      lock.textContent='Starting camera…';
      video.srcObject=next;
      await video.play();
      if (session!==id) return;
      raf=requestAnimationFrame(frame);
      const cameras=await navigator.mediaDevices.enumerateDevices?.().catch(()=>[]) || [];
      if (session!==id) return;
      const options=cameras.filter(d=>d.kind==='videoinput').map((d,i)=>new Option(d.label||'Camera '+(i+1),d.deviceId));
      device.replaceChildren(...(options.length?options:[new Option('Default camera','')]));
      if (options.some(o=>o.value===settings.deviceId)) device.value=settings.deviceId;
    } catch (err) {
      if (id!==session) return;
      stop();
      error.textContent=!window.isSecureContext?'Open over HTTPS or localhost to use the camera.':
        err.name==='NotAllowedError'?'Camera access is blocked. Allow camera access in your browser and system settings, then try again.':
        'No usable camera. Connect one, close other camera apps, or drag on the scene instead.';
    }
  }
  enable.onclick=()=>start();
  device.onchange=()=>start(device.value);
  $('disconnect').onclick=()=>{stop();panel.close();};
  panel.addEventListener('close',()=>{
    if (!playing && !panel.open && (stream || enable.disabled)) stop();
  });
  accept.onclick=()=>{
    if (!stream || !wasReady) return;
    playing=true;
    $('setup').classList.add('active');
    $('setup').querySelector('span').textContent='Wand on';
    stroke.reset();
    panel.close();
  };
  window.addEventListener('pagehide',()=>{if (stream || enable.disabled) stop();});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && stream) {
      stop('Camera stopped while away. Set up your wand to resume.');
    }
  });
  return {
    open() {
      playing=false;
      stroke.reset();
      error.textContent='';
      panel.showModal();
      measure();
    },
    reset(){stroke.reset();},
    get active(){return playing;}
  };
}
