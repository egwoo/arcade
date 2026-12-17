'use strict';
// Tiny live band. A 16-step sequencer schedules to the audio clock, never the display clock.
const band=(()=>{
  let ctx,bus,master,drums,delay,noise,step=0,when=0,song='',tempo=126;
  let music=true,fx=true,stopped=false;
  const hz=n=>440*2**((n-69)/12);
  function unlock(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        master=ctx.createDynamicsCompressor();master.threshold.value=-16;master.knee.value=9;
        master.ratio.value=5;master.attack.value=.004;master.release.value=.12;
        master.connect(ctx.destination);
        bus=ctx.createGain();bus.connect(master);
        drums=ctx.createGain();drums.connect(master);
        delay=ctx.createDelay();delay.delayTime.value=.176;
        const wet=ctx.createGain();wet.gain.value=.115;delay.connect(wet);wet.connect(bus);
        noise=ctx.createBuffer(1,ctx.sampleRate*1.5,ctx.sampleRate);
        const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        levels();when=ctx.currentTime+.03;setInterval(schedule,30)
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch(e){ctx=null}
  }
  function levels(){
    if(!ctx)return;
    for(const [channel,enabled,value] of [[bus,music,.62],[drums,fx,.89]]){
      channel.gain.setTargetAtTime(enabled&&!stopped?value:0,ctx.currentTime,.016)
    }
  }
  function envelope(source,out,at,dur,vol,attack=.003,tail=.09,echo=false){
    const g=ctx.createGain(),p=g.gain;
    p.setValueAtTime(0,at);p.linearRampToValueAtTime(vol,at+attack);
    p.exponentialRampToValueAtTime(vol*.56,at+max(attack+.001,dur*.7));
    p.exponentialRampToValueAtTime(.0001,at+dur+tail);
    source.connect(g);g.connect(out);if(echo)g.connect(delay);return at+dur+tail+.02
  }
  function tone(type,f,at,dur,v,out=drums,end=f,attack=.003,tail=.09,echo=false){
    const o=ctx.createOscillator();o.type=type;
    o.frequency.setValueAtTime(f,at);
    if(f!==end)o.frequency.exponentialRampToValueAtTime(max(20,end),at+dur);
    const stop=envelope(o,out,at,dur,v,attack,tail,echo);o.start(at);o.stop(stop)
  }
  function hiss(at,dur,v,hz,out=drums,q=.65){
    const o=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    o.buffer=noise;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
    o.connect(filter);
    const stop=envelope(filter,out,at,dur,v,.002,.055);
    o.start(at,Math.random()*.25);o.stop(stop)
  }
  const tunes={
    picnic:{
      bass:[48,45,41,43,48,45,41,43],
      lead:[
        [76,0,79,0,84,0,0,0,81,0,79,0,76,0,0,0],
        [72,0,0,76,0,0,69,0,0,0,72,0,76,0,79,0],
        [77,0,0,0,81,0,84,0,0,86,0,84,0,81,0,0],
        [79,0,0,0,74,0,0,0,0,0,71,0,72,0,74,0],
        [76,0,79,0,84,0,0,0,88,0,86,0,84,0,0,0],
        [81,0,0,84,0,0,88,0,0,0,91,0,88,0,84,0],
        [81,0,0,0,84,0,81,0,79,0,0,0,77,0,76,0],
        [74,0,0,0,71,0,74,0,0,0,79,0,0,0,0,0]]
    },
    rush:{
      bass:[50,55,48,45,50,55,52,45],
      lead:[
        [74,0,77,0,0,0,81,0,0,0,84,0,81,0,77,0],
        [79,0,0,0,0,0,74,0,77,0,79,0,0,0,0,0],
        [76,0,79,0,0,0,84,0,0,0,83,0,84,0,86,0],
        [81,0,0,0,76,0,0,0,0,0,72,0,76,0,0,0],
        [74,0,77,0,0,0,81,0,86,0,0,0,84,0,81,0],
        [83,0,0,0,0,0,79,0,0,0,74,0,77,0,79,0],
        [76,0,79,0,83,0,86,0,0,0,83,0,79,0,0,0],
        [81,0,0,0,0,0,76,0,0,0,72,0,73,0,0,0]]
    },
    boss:{
      bass:[45,45,41,40],
      lead:[
        [69,0,0,0,72,0,76,0,0,0,75,0,76,0,0,0],
        [81,0,0,0,0,0,76,0,0,0,72,0,0,0,69,0],
        [77,0,0,0,81,0,84,0,0,0,83,0,84,0,0,0],
        [83,0,0,0,80,0,0,0,76,0,77,0,76,0,71,0]]
    }
  };
  function beat(i,at,l){
    const m=tunes[song],bar=floor(i/16)%m.bass.length,n=i%16,b=m.bass[bar],lead=m.lead[bar][n];
    const hard=song==='boss',quick=tempo>154;
    if(n===0||n===8||n===11||hard&&n%4===0){
      tone('sine',165,at,.115,.49,bus,48,.001,.07);
      hiss(at,.014,.075,900,bus)
    }
    if(n===4||n===12){
      hiss(at,.055,.23,1800,bus);hiss(at+.012,.055,.12,4400,bus);
      tone('triangle',225,at,.05,.13,bus,130)
    }
    if(!(n%2)||quick&&n>11)hiss(at,n===14?.057:.016,n%4?.087:.041,8600,bus);
    if(n===0||n===6||n===8||n===14||hard&&n===3){
      const f=hz(b+(n===6?7:n===8?12:n===14?(bar%2?10:7):0)-12);
      tone('triangle',f*1.03,at,l*(n%4?1.35:3.25),.34,bus,f,.004,.1);
      tone('sine',f*2,at,l*1.4,.09,bus)
    }
    if(n===2||n===10||n===15&&bar%2){
      const minor=[45,50,52].includes(b);
      for(let j of [12,minor?15:16,19]){
        const f=hz(b+j);tone('triangle',f,at+(j-12)*.003,.074,.07,bus,f*.995,.004,.065)
      }
    }
    if(lead){
      const f=hz(lead),dur=l*(m.lead[bar][n+2]?1.08:1.98);
      tone('triangle',f*.991,at,dur,.136,bus,f,.01,.12,true);
      tone('sine',f*2.003,at,.067,.04,bus,f*2,.001,.05);
      tone(hard?'sawtooth':'square',f*.5,at,dur,.028,bus,f*.501,.008,.07);
      if(quick&&n%4===0)tone('sine',f*1.5,at+.018,.08,.052,bus)
    }
  }
  function schedule(){
    if(!ctx||!song||stopped||!music||ctx.state!=='running')return;
    const l=15/tempo;when=max(when,ctx.currentTime+.006);
    while(when<ctx.currentTime+.12){beat(step,when+(step%2?.105*l:0),l);when+=l;step++}
  }
  function play(id,bpm=130){
    if(song!==id){step=0;when=ctx?ctx.currentTime+.04:0}
    song=id;tempo=bpm;schedule()
  }
  function sound(id,v=0){
    if(!ctx||!fx||stopped)return;
    const t=ctx.currentTime+.004;
    function note(f,end,dur=.1,g=.15,type='sine',d=0){tone(type,f,t+d,dur,g,drums,end)}
    function run(notes,inc=.08,type='triangle',dur=.13){
      notes.forEach((n,i)=>{
        const f=hz(n);
        note(f,f,dur,.17,type,i*inc);note(2*f,2.01*f,.067,.052,'sine',i*inc)
      })
    }
    switch(id){
      case 'click':note(427,806,.075,.16);note(193,141,.055,.12);break;
      case 'ready':run([67+v*2,74+v*2]);break;
      case 'go':run([60,67,72,76],.046);break;
      case 'tick':note(720+v*120,510,.045,.11,'triangle');hiss(t,.012,.06,3700);break;
      case 'squeak':note(430+v*25,975+v*38,.08,.125,'triangle');note(195,86,.06,.17);break;
      case 'fizz':hiss(t,.45,.28,4300);for(let i=0;i<10;i++)note(330+i*74,920+i*89,.064,.1,'sine',i*.042);break;
      case 'pluck':note(230,1590,.095,.2,'triangle');note(211,67,.16,.15,'triangle',.07);hiss(t+.05,.19,.21,1800);break;
      case 'slap':hiss(t,.083,.4,1550);note(372,55,.12,.38);note(142,62,.14,.22,'triangle');break;
      case 'boing':note(170,790,.11,.21,'triangle');note(790,411,.115,.15,'triangle',.11);break;
      case 'oops':note(315,150,.15,.14,'sawtooth');note(150,85,.23,.13,'triangle',.14);break;
      case 'pop':note(780,100,.075,.28);hiss(t,.04,.24,3200);break;
      case 'win':run([72,76,79,84],.062);break;
      case 'lose':run([63,62,57],.108,'triangle',.19);note(220,138,.25,.067,'sawtooth',.22);break;
      case 'over':run([67,64,60,55,59,60],.125,'triangle',.24);break;
      case 'victory':run([67,72,76,79,84,79,84,88],.094,'triangle',.24);break;
      case 'speed':run([72,74,76,78,80,82,84],.043);break;
      case 'whoosh':hiss(t,.14,.145,950);note(110,320,.12,.1);break;
      case 'raspberry':for(let i=0;i<13;i++)note(170-i*4,70-i*2,.032,.12,'sawtooth',i*.026);break;
    }
  }
  return {unlock,play,sound,set(m,f){music=m;fx=f;levels()},pause(p){stopped=p;levels();if(ctx)when=ctx.currentTime+.04}};
})();
