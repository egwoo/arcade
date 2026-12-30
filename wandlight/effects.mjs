// Short, procedural sound effects. No music or microphone.
let audio, master, enabled=true;
export function unlock() {
  if (!enabled) return;
  try {
    if (!audio) {
      audio=new AudioContext();
      master=audio.createGain();master.gain.value=.38;master.connect(audio.destination);
    }
    if (audio.state==='suspended') audio.resume().catch(()=>{});
  } catch {audio=null;}
}
export function toggle() {
  enabled=!enabled;
  unlock();
  if (master) master.gain.setTargetAtTime(enabled ? .38 : 0,audio.currentTime,.015);
  if (enabled) sound('tap');
  return enabled;
}
export function sound(type) {
  if (!enabled || !audio) return;
  const now=audio.currentTime;
  function glint(hz,end,volume,seconds,delay=0) {
    const t=now+delay, source=audio.createOscillator(), gain=audio.createGain();
    source.frequency.setValueAtTime(hz,t);
    source.frequency.exponentialRampToValueAtTime(end,t+seconds);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume,t+.016);
    gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    source.connect(gain).connect(master);source.start(t);source.stop(t+seconds+.02);
  }
  if (type==='tap') return glint(970,1160,.12,.22);
  if (type==='miss') return glint(200,88,.21,.36);
  const [low,high,sharpness]=[[700,4400,2],[160,1150,.55],[480,170,5],[540,3100,7],[5000,1600,2],[110,2800,3]][type];
  const noise=audio.createBuffer(1,audio.sampleRate*1.65,audio.sampleRate);
  const data=noise.getChannelData(0);
  for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),volume=audio.createGain();
  src.buffer=noise;
  filter.type='bandpass';filter.Q.value=sharpness;
  filter.frequency.setValueAtTime(low,now);filter.frequency.exponentialRampToValueAtTime(high,now+1.4);
  volume.gain.setValueAtTime(0,now);volume.gain.linearRampToValueAtTime(.39,now+.18);
  volume.gain.exponentialRampToValueAtTime(.0001,now+1.6);
  src.connect(filter).connect(volume).connect(master);src.start();
  glint(290,63,.21,.55);
  if (type===0 || type===4 || type===5) {
    for (let i=0;i<7;i++) {
      const hz=900+Math.random()*2400;
      glint(hz,hz*1.03,.052,.83,.09+Math.random()*.58);
    }
  } else if (type===3) {
    for (let i=0;i<14;i++) glint(245+Math.random()*395,1200,.08,.12,Math.random());
  } else if (type===2) glint(160,590,.3,1.38);
  else glint(110,46,.25,1.3);
}
