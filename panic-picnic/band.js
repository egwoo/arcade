'use strict';
// Tiny live band. A 16-step sequencer schedules to the audio clock, never the display clock.
const band=(()=>{
  let ctx,bus,left,right,master,drums,delay,noise,step=0,when=0,song='',tempo=126;
  let music=true,fx=true,stopped=false,soft=false,bell,brass;
  const recent=Object.create(null);
  const hz=n=>440*2**((n-69)/12);
  function unlock(){
    if(ctx?.state==='running'||(!music&&!fx))return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      if(!ctx){
        // The arcade can hand us a context started by the original card tap.
        ctx=window.picnicAudio||new Audio();
        delete window.picnicAudio;
        bell=ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.12,.035,.31,.045,.006,.02]));
        brass=ctx.createPeriodicWave(new Float32Array(11),new Float32Array([0,1,.77,.51,.28,.12,.15,.1,.06,.05,.04]));
        master=ctx.createDynamicsCompressor();master.threshold.value=-16;master.knee.value=9;
        master.ratio.value=5;master.attack.value=.004;master.release.value=.12;
        master.connect(ctx.destination);
        bus=ctx.createGain();bus.connect(master);
        drums=ctx.createGain();drums.connect(master);
        function pan(value){
          if(!ctx.createStereoPanner)return bus;
          const channel=ctx.createStereoPanner();channel.pan.value=value;channel.connect(bus);return channel
        }
        left=pan(-.34);right=pan(.34);
        delay=ctx.createDelay();delay.delayTime.value=.176;
        const wet=ctx.createGain();wet.gain.value=.115;delay.connect(wet);wet.connect(right);
        noise=ctx.createBuffer(1,ctx.sampleRate*1.5,ctx.sampleRate);
        const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        levels();when=ctx.currentTime+.012;setInterval(schedule,30);
        ctx.onstatechange=schedule
      }
      if(ctx.state==='running')schedule();
      else ctx.resume().catch(()=>{});
    }catch(e){ctx=null}
  }
  function levels(){
    if(!ctx)return;
    for(const [channel,enabled,value] of [[bus,music,soft?.165:.62],[drums,fx,.89]]){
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
    const o=ctx.createOscillator();if(typeof type==='string')o.type=type;else o.setPeriodicWave(type);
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
    bounce:{
      bass:[53,52,50,48,53,55,48,48],
      lead:[
        [81,0,0,0,0,0,84,0,88,0,0,0,86,0,84,0],
        [83,0,0,79,0,0,76,0,0,0,79,0,0,0,0,0],
        [77,0,0,0,0,0,81,0,84,0,0,81,0,0,77,0],
        [76,0,0,72,0,0,79,0,0,0,76,0,0,0,0,0],
        [81,0,0,0,77,0,81,0,84,0,0,81,0,0,84,0],
        [83,0,0,0,79,0,86,0,0,0,83,0,0,0,79,0],
        [84,0,0,0,88,0,0,86,0,0,84,0,81,0,79,0],
        [76,0,0,0,0,0,79,0,0,0,84,0,0,0,0,0]]
    },
    late:{
      bass:[41,46,43,48,41,46,43,48],
      lead:[
        [0,0,72,0,0,75,76,0,77,0,0,0,0,0,81,0],
        [80,0,0,77,0,0,73,0,0,72,0,70,0,0,65,0],
        [67,0,70,0,0,0,74,0,0,77,0,74,0,0,70,0],
        [0,0,68,0,67,0,0,0,64,0,0,0,0,0,70,0],
        [69,0,0,0,72,0,75,0,0,76,77,0,0,0,81,0],
        [80,0,0,77,0,0,73,0,0,72,0,70,0,0,77,0],
        [79,0,0,0,0,77,74,0,0,70,0,69,67,0,0,0],
        [64,0,67,0,70,0,77,0,0,0,76,0,72,0,0,0]]
    },
    encore:{
      bass:[45,48,50,52,45,48,41,52],
      lead:[
        [81,0,0,84,0,0,88,0,0,86,0,84,81,0,0,0],
        [79,0,84,0,0,0,86,0,88,0,0,0,84,0,79,0],
        [81,0,0,86,0,0,89,0,0,88,0,86,81,0,0,0],
        [80,0,83,0,0,0,88,0,0,0,0,0,83,0,80,0],
        [81,0,0,84,0,0,88,0,0,91,0,88,84,0,0,0],
        [79,0,84,0,0,0,88,0,91,0,0,0,88,0,84,0],
        [81,0,0,84,0,0,89,0,0,88,0,84,81,0,0,0],
        [80,0,83,0,0,0,88,0,0,86,0,83,80,0,76,0]]
    },
    carnival:{
      bass:[46,46,51,52,46,43,48,41],
      lead:[
        [74,0,77,0,82,0,0,81,82,0,86,0,84,0,82,0],
        [80,0,77,0,74,0,0,0,70,0,0,74,77,0,80,0],
        [79,0,82,0,87,0,0,86,87,0,89,0,87,0,86,0],
        [85,0,82,0,79,0,0,0,76,0,79,0,82,0,85,0],
        [86,0,82,0,77,0,0,74,70,0,74,0,77,0,82,0],
        [86,0,82,0,79,0,0,0,74,0,77,0,79,0,82,0],
        [84,0,87,0,84,0,0,79,75,0,79,0,77,0,75,0],
        [72,0,75,0,77,0,0,81,84,0,81,0,77,0,75,0]]
    },
    stadium:{
      bass:[41,48,50,46,41,48,46,48],
      lead:[
        [72,0,0,0,77,0,76,0,77,0,0,0,81,0,0,0],
        [79,0,0,0,76,0,0,0,0,0,72,0,74,0,76,0],
        [77,0,0,81,0,0,77,0,74,0,0,0,0,0,69,0],
        [70,0,0,0,74,0,0,0,77,0,0,0,0,0,0,0],
        [72,0,0,0,77,0,76,0,77,0,0,0,81,0,0,0],
        [84,0,0,79,0,0,76,0,79,0,0,0,0,0,0,0],
        [82,0,0,0,81,0,0,0,77,0,0,74,0,0,77,0],
        [79,0,0,0,0,0,0,0,72,0,0,0,74,0,76,0]]
    },
    orbit:{
      bass:[48,48,53,53,50,55,52,45],
      lead:[
        [76,0,0,79,0,0,76,0,74,0,72,0,0,0,67,0],
        [0,0,72,0,0,0,76,0,79,0,0,0,0,0,81,0],
        [84,0,0,81,0,0,84,0,81,0,77,0,0,0,72,0],
        [0,0,77,0,0,0,81,0,79,0,77,0,0,0,76,0],
        [74,0,0,77,0,0,81,0,84,0,0,0,81,0,77,0],
        [79,0,0,0,74,0,0,0,77,0,0,74,0,0,71,0],
        [76,0,0,79,0,0,83,0,86,0,0,0,83,0,79,0],
        [81,0,0,76,0,0,72,0,69,0,0,0,71,0,72,0]]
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
  // The menu band plays the offbeats on a little plucked chord and
  // answers the woody mallet melody with a whistle on the second phrase.
  function picnicBeat(bar,n,at,l,b,lead){
    if(n===0||n===8||n===14&&bar%2){
      tone('sine',142,at,.09,.37,bus,58,.001,.079);
      hiss(at,.012,.062,640,bus)
    }
    if(n===4||n===12){
      for(let j=0;j<3;j++)hiss(at+j*.011,.023,.133,1560+j*490,bus);
      tone('sine',510,at,.037,.075,bus,374)
    }
    if(n%2===0||n===15)hiss(at,n%4?.037:.02,n%4?.08:.046,6100,bus,1.02);
    if(n%8===0||n===7||n===14){
      const f=hz(b-12+(n===8?7:n===7?12:n===14?7:0));
      tone('triangle',f*1.06,at,n%4?.095:.32,.31,bus,f,.006,.165);
      tone('sine',f*2,at,.2,.102,bus,f*1.997,.002,.075)
    }
    if(n===2||n===6||n===10||n===15&&bar%2){
      const chord=b===45?[12,15,19,24]:[12,16,19,b===43?22:24];
      for(let j=0;j<4;j++){
        const f=hz(b+chord[j]);tone(bell,f*1.008,at+j*.007,n===6?.053:.105,.066,j%2?left:right,f,.001,.089)
      }
      hiss(at,.023,.048,1900,bus)
    }
    if(lead){
      const f=hz(lead-(bar>=4?12:0));
      tone(bell,f,at,.106,.185,bus,f*.997,.002,.242,true);
      tone('sine',f*3.97,at,.025,.039,bus,f*3.99,.001,.026);
      if(bar>=4){
        tone('sine',f*1.84,at,.065,.116,bus,f*2,.016,.17,true);
        tone('triangle',f*.5,at,.119,.083,bus,f*.5,.004,.09)
      }
    }
    if((bar===3||bar===7)&&n>=12){
      tone('sine',540-80*(n-12),at,.067,.148,bus,215-40*(n-12),.003,.088);
      hiss(at,.017,.09,1200,bus)
    }
  }
  function bossBeat(bar,n,at,l,b,lead){
    const f=hz(b-12);
    if(n%4===0||n===3||n===11||n===14){
      const pitch=f*(n===14||n===11?1.5:1);
      tone('sine',218,at,.14,.5,bus,47,.001,.07);
      tone(brass,pitch,at,.143,.194,bus,pitch*.978,.01,.12);
      tone('triangle',pitch*1.005,at,.15,.164,bus,pitch,.01,.1);
      hiss(at,.047,.12,420,bus)
    }
    if(n%4===2||n===15){
      const drum=n===6||n===14?142:221;
      tone('sine',drum*1.45,at,.11,.256,bus,drum*.78,.001,.131);
      hiss(at,.036,.212,1040,bus)
    }
    if(n===4||n===12||bar===3&&n>12){
      hiss(at,.11,.24,2140,bus);hiss(at+.013,.045,.15,1200,bus);
      tone(brass,233,at,.047,.106,bus,172)
    }
    if(n%2===0||n>11)hiss(at,n%4===0?.036:.021,.078,7300,bus);
    if(lead){
      const f=hz(lead-12);
      tone(brass,f*.947,at,l*1.27,.154,bus,f,.022,.076,true);
      tone('triangle',f*2,at,l*1.39,.119,bus,f*2.01,.019,.069);
      if(n%4===0)tone(brass,f*1.5,at,l*1.25,.071,bus,f*1.495,.028,.105)
    }
  }
  // A lopsided ska groove for the other side of the moon. The brass
  // answers the theremin on alternate bars, with a little descending tom fill.
  function orbitBeat(bar,n,at,l,b,lead){
    if(n===0||n===8||n===11||n===14&&bar%2){
      tone('sine',176,at,.103,.42,bus,47,.002,.114);
      hiss(at,.017,.081,823,bus)
    }
    if(n===4||n===12){
      hiss(at,.062,.21,1440,bus);hiss(at+.021,.035,.173,3000,bus);
      tone('triangle',314,at,.054,.135,bus,175)
    }
    if(n%2===0||n===15)hiss(at,n%4?.036:.022,n%4?.085:.055,6400,left);
    if(n%4===0||n===7||n===14){
      const root=hz(b-12+({0:0,4:7,7:12,8:0,12:12,14:7})[n]);
      tone('triangle',root*1.044,at,l*(n%2?1:2.62),.286,bus,root,.004,.115);
      tone(bell,root*1.99,at,l*.93,.087,bus,root*2,.004,.071)
    }
    if(n%4===2){
      const minor=b===45||b===50||b===52;
      for(const j of [12,minor?15:16,19]){
        const f=hz(b+j);
        tone(brass,f,at+.004*(j-12),l*.56,.057,right,f*.983,.004,.065);
        tone('sine',f*2,at+.011,l*.73,.035,left,f*2.003,.004,.049)
      }
    }
    if(lead){
      const f=hz(lead),d=l*(n===3||n>=14?1:1.51);
      if(bar%2===0){
        tone('sine',f*.842,at,.05,.143,bus,f,.014,.054);
        tone('triangle',f,at+.039,d,.134,bus,f*1.003,.016,.131,true);
        tone('sine',f*.5,at,d,.117,bus,f*.501,.003,.12)
      }else{
        tone(brass,f*.46,at,d,.12,bus,f*.5,.021,.092,true);
        tone(bell,f,at,d*.64,.142,bus,f*.999,.002,.12)
      }
    }
    if((bar===3||bar===7)&&n>=12){
      const f=364-(n-12)*63;
      tone('sine',f,at,.071,.17,bus,f*.53,.003,.092);hiss(at,.015,.093,1210,bus)
    }
  }
  // Stadium organ and a small brass section trade four-bar phrases.
  function stadiumBeat(bar,n,at,l,b,lead){
    if(n===0||n===3||n===8||n===10||n===14&&bar%2){
      tone('sine',187,at,.105,.447,bus,52,.001,.086);
      hiss(at,.016,.102,940,bus)
    }
    if(n===4||n===12||bar===7&&n===14){
      for(let k=0;k<3;k++)hiss(at+.011*k,.04,.141,1277+k*580,k%2?left:right);
      hiss(at,.089,.172,3502,bus);
      tone('triangle',308,at,.063,.125,bus,123)
    }
    if(n%2===0||n===15)hiss(at,n===14?.061:.022,n%4?.08:.046,6242,bus,.96);
    if(n===0||n===6||n===8||n===11||n===14){
      const f=hz(b-12+(n===6||n===11?7:n===8?12:0));
      tone('triangle',f*1.047,at,l*(n===0?3.9:1.72),.26,bus,f,.004,.09);
      tone(brass,f*2,at,l*1.48,.094,bus,f*1.998,.006,.068)
    }
    if(n%4===2&&n<14){
      const chord=[0,b===50?3:4,7,12];
      for(const j of chord){
        const f=hz(b+12+j);
        tone('sine',f,at,l*1.17,.058,j%2?left:right,f*1.002,.005,.052);
        tone('sine',f*2,at,l,.024,bus,f*2,.008,.063)
      }
    }
    if(lead){
      const f=hz(lead-12),d=l*(n%4?1.11:2.11);
      if(bar<4){
        tone(brass,f*.954,at,d,.138,bus,f,.016,.115,true);
        tone('triangle',f*2,at+.014,d,.136,bus,f*2.01,.014,.092);
        if(n%4===0)tone(brass,f*1.49,at+.017,d*.89,.064,left,f*1.5,.019,.088)
      }else{
        tone(bell,f*2,at,d,.148,bus,f*2,.001,.15,true);
        tone('sine',f,at+.014,d,.124,left,f*1.003,.014,.08);
        tone('triangle',f*3.003,at,d*.65,.045,right,f*3,.012,.075)
      }
    }
    if(bar%4===3&&n>11){
      const f=410-(n-12)*64;
      tone('sine',f,at,.097,.172,bus,f*.45,.002,.101);
      hiss(at,.022,.108,1180,bus)
    }
  }
  // A fairground calliope and plucked brass over a walking tuba.
  function fairBeat(bar,n,at,l,b,lead){
    const dim=bar===3,minor=dim||bar===5||bar===6;
    if(n%4===0){
      const f=hz(b+(n%8===0?0:dim?6:7)-12);
      tone('sine',167,at,l*.83,.41,bus,47,.002,.109);
      tone(brass,f*1.08,at,l*2.09,.164,left,f,.019,.094);
      tone('triangle',f*2,at,l*2.35,.155,bus,f*1.996,.004,.07)
    }
    if(n%4===2){
      const chord=[12,minor?15:16,dim?18:19];
      if(bar===1||bar===7)chord.push(22);
      for(const j of chord){
        const f=hz(b+j);
        tone(brass,f*.973,at,.08,.043,right,f,.014,.049);
        tone('sine',f*2,at+.006,l*.83,.041,left,f*2,.004,.059)
      }
      hiss(at,l*.35,.112,7001,left)
    }
    if(n===4||n===12||bar%4===3&&n>12){
      hiss(at,.044,.202,2248,bus);hiss(at+.014,.047,.11,4085,right);
      tone('triangle',354,at,.062,.128,bus,155)
    }
    if(lead){
      const f=hz(lead-12),short=n===7||n===11,dur=l*(short?.8:n===4?1.91:1.5);
      tone('sine',f*.96,at,dur,.135,bus,f,.01,.075);
      if(bar%4<2){
        tone('sine',f*2.01,at,dur,.147,right,f*2,.019,.065,true);
        tone('triangle',f*3,at,dur,.054,left,f*3.007,.016,.06)
      }else{
        tone(bell,f*2,at,.105,.143,left,f*1.996,.003,.071,true);
        tone(brass,f*.975,at,dur,.077,bus,f,.008,.05)
      }
    }
    if((n===0||n===8)&&bar%2===0){
      hiss(at,.058,.137,7466,right);
      tone(bell,hz(lead),at,.122,.069,left)
    }
  }
  // Up to 11. A stomping offbeat riff, bright twin lead and a short
  // drum break at the turnaround. Microgame cues sit above the rhythm.
  function encoreBeat(bar,n,at,l,b,lead){
    if([0,3,6,8,11].includes(n)){
      tone('sine',184,at,.103,.45,bus,47,.002,.083);
      hiss(at,.018,.104,946,bus);
      const f=hz(b+(n===3||n===11?7:n===6?12:0)-12);
      tone('triangle',f*1.02,at,l*1.76,.31,bus,f,.006,.057);
      tone(brass,f*2.05,at,l*1.17,.082,left,f*1.99,.004,.07)
    }
    if(n===4||n===12){
      tone('triangle',290,at,.056,.145,bus,118);
      for(let j=0;j<3;j++)hiss(at+j*.008,.066,.12,1300+900*j,j===1?right:left)
    }
    if(n%2===0||n===15)hiss(at,n%4?.043:.017,n%4?.077:.061,7400,right);
    if(n%4===2||n===0||n===13){
      for(const m of [0,7,12]){
        const f=hz(b+m);
        tone(brass,f*1.013,at+m*.00049,l*(n?1.02:2.15),.064,left,f*.994,.011,.059);
        tone('triangle',f,at+.014,l*.87,.047,right,f*1.005,.004,.063)
      }
    }
    if(lead){
      const f=hz(lead);
      tone(brass,f*.446,at,.041,.092,right,f*.502,.004,.039);
      tone('triangle',f,at+.026,l*1.53,.129,bus,f*1.004,.013,.131,true);
      tone('square',f*.502,at,l*1.64,.037,right,f*.5,.018,.091);
      if(bar>=4)tone('sine',f*1.497,at+.036,l*1.1,.051,left)
    }
    if(bar%4===3&&n>=12){
      tone('sine',320-48*(n-12),at,.073,.221,bus,102,.004,.093);
      hiss(at+.012,.037,.119,1866,bus)
    }
  }
  // Midnight house band. Brushed snare, walking bass, electric piano
  // sevenths and a muted horn answering the station's four-note ident.
  function tvBeat(bar,n,at,l,b,lead){
    const changes=[[16,19,23,26],[15,19,22,26],[15,19,22,26],[16,19,22,25]];
    if(n===0||n===10){
      tone('sine',127,at,.116,.37,bus,46,.004,.123);
      hiss(at,.024,.079,622,bus)
    }
    if(n===4||n===12){
      hiss(at,.081,.171,2456,bus,.9);
      hiss(at+.036,.114,.084,4431,right);
      tone('triangle',246,at,.054,.083,bus,139)
    }
    if(n%2===0||n===7||n===15)hiss(at,n%4?.034:.091,n%4?.044:.063,8613,left);
    if(n%4===0){
      const walk=[[0,4,7,4],[0,7,5,-2],[0,3,7,6],[0,7,3,1]][bar%4];
      const f=hz(b-12+walk[n/4]);
      tone('triangle',f*1.056,at,l*3.22,.337,bus,f,.004,.156);
      tone(bell,f*2.017,at,l*1.63,.103,bus,f*2,.003,.115);
      hiss(at,.021,.065,873,bus)
    }
    if(n===2||n===7||n===11||n===14&&bar%2){
      for(const [j,m] of changes[bar%4].entries()){
        const f=hz(b+m),time=at+j*.007;
        tone(bell,f,time,l*(n===7?2.24:1.13),.069,j%2?left:right,f*1.002,.002,.205);
        tone('sine',f*.502,time,l*1.49,.049,right,f*.5,.008,.131)
      }
    }
    if(lead){
      const f=hz(lead),d=l*(n%2?1.02:1.8);
      if((bar+1)%4<2){
        tone(brass,f*.463,at,d,.133,left,f*.5,.015,.111,true);
        tone('sine',f*.93,at+.015,d,.138,bus,f,.026,.117)
      }else{
        tone(bell,f,at,d,.123,bus,f*.999,.003,.172,true);
        tone('sine',f*.5,at,d,.144,right,f*.501,.011,.128)
      }
    }
  }
  function beat(i,at,l){
    const m=tunes[song],bar=floor(i/16)%m.bass.length,n=i%16,b=m.bass[bar],lead=m.lead[bar][n];
    if(song==='late')return tvBeat(bar,n,at,l,b,lead);
    if(song==='encore')return encoreBeat(bar,n,at,l,b,lead);
    if(song==='carnival')return fairBeat(bar,n,at,l,b,lead);
    if(song==='picnic')return picnicBeat(bar,n,at,l,b,lead);
    if(song==='stadium')return stadiumBeat(bar,n,at,l,b,lead);
    if(song==='orbit')return orbitBeat(bar,n,at,l,b,lead);
    if(song==='boss')return bossBeat(bar,n,at,l,b,lead);
    const quick=tempo>154,bounce=song==='bounce';
    if(n===0||n===8||n===11||bounce&&n===6){
      tone('sine',165,at,.115,.49,bus,48,.001,.07);
      hiss(at,.014,.075,900,bus)
    }
    if(n===4||n===12){
      if(bounce)hiss(at+.024,.041,.12,2901,right);
      hiss(at,.055,.23,1800,bus);hiss(at+.012,.055,.12,4400,bus);
      tone('triangle',225,at,.05,.13,bus,130)
    }
    if(!(n%2)||quick&&n>11)hiss(at,n===14?.057:.016,n%4?.087:.041,8600,n%4?left:right);
    if(n===0||n===6||n===8||n===14){
      const f=hz(b+(n===6?7:n===8?12:n===14?(bar%2?12:7):0)-12);
      tone('triangle',f*1.03,at,l*(n%4?1.35:3.25),.34,bus,f,.004,.1);
      tone('sine',f*2,at,l*1.4,.09,bus)
    }
    if(n===2||n===10||n===15&&bar%2){
      const minor=[45,50,52].includes(b);
      for(let j of [12,minor?15:16,19]){
        const f=hz(b+j);tone(bounce?bell:'triangle',f,at+(j-12)*.003,.074,.07,j===12?left:right,f*.995,.004,.065)
      }
    }
    if(lead){
      const f=hz(lead),dur=l*(m.lead[bar][n+2]?1.08:1.98);
      if(bounce){
        tone(brass,f*.49,at,dur*.88,.104,left,f*.5,.017,.073,true);
        tone(bell,f,at,dur*.65,.101,bus,f*1.002,.002,.136);
        tone('sine',f*.5,at+.01,dur,.091,right,f*.498,.006,.153);
        return
      }
      tone('triangle',f*.991,at,dur,.136,bus,f,.01,.12,true);
      tone('sine',f*2.003,at,.067,.04,bus,f*2,.001,.05);
      tone('square',f*.5,at,dur,.028,bus,f*.501,.008,.07);
      if(quick&&n%4===0)tone('sine',f*1.5,at+.018,.08,.052,left)
    }
  }
  function schedule(){
    if(!ctx||!song||stopped||!music||ctx.state!=='running')return;
    const l=15/tempo;when=max(when,ctx.currentTime+.006);
    while(when<ctx.currentTime+.12){beat(step,when+(step%2?(song==='picnic'?.18:song==='carnival'?.23:song==='late'?.284:.082)*l:0),l);when+=l;step++}
  }
  function play(id,bpm=130){
    if(song!==id){step=0;when=ctx?ctx.currentTime+.04:0}
    song=id;tempo=bpm;schedule()
  }
  function sound(id,v=0){
    if(!ctx||!fx||stopped)return;
    const t=ctx.currentTime+.004;
    if(t-(recent[id]??-1)<.024)return;
    recent[id]=t;
    function note(f,end,dur=.1,g=.15,type='sine',d=0){tone(type,f,t+d,dur,g,drums,end)}
    function run(notes,inc=.08,type='triangle',dur=.13){
      notes.forEach((n,i)=>{
        const f=hz(n);
        note(f,f,dur,.17,type,i*inc);note(2*f,2.01*f,.067,.052,'sine',i*inc)
      })
    }
    switch(id){
      case 'spray':hiss(t,.115,.149,4925);note(550+v*45,107+v*59,.086,.087,'triangle');break;
      case 'rubber':{
        const f=230+v*21;
        note(f*.9,f,.071,.092,brass);note(f,f*1.55,.09,.075,'sine',.061);break
      }
      case 'henPop':
        hiss(t,.123,.29,956);note(440,64,.18,.25,'triangle');
        for(let n=0;n<4;n++)note(780-n*84,390+n*22,.105,.13,brass,.117+.087*n);break;
      case 'flipper':
        note(178,88,.104,.23);hiss(t,.036,.18,1504);note(321+v*12,795,.11,.157,'triangle',.024);break;
      case 'bellyFlop':
        hiss(t,.286,.316,2090);note(222,71,.18,.25);note(523,155,.21,.145,'sine',.07);break;
      case 'spell':run([67+v*3,74+v*3],.04,bell,.095);break;
      case 'hex':note(787,102,.28,.16,brass);hiss(t,.127,.131,3880);note(122,86,.108,.11,brass,.24);break;
      case 'bongoBeat':{
        // Count in, then play eight alternating bass and woodblock hits.
        const f=hz([50,50,55,55,60,62,63,65,67,72][v]);
        note(186,49,.17,.27);hiss(t,.052,.172,v%2?4094:1598);
        note(f*1.21,f,.143,.174,bell);note(f*2.06,f*2,.13,.122,'triangle',.015);
        if(v<9){hiss(t+.112,.024,.072,6520);note(f*1.5,f*1.5,.06,.052,bell,.119)}
        break
      }
      case 'tom':note(v?362:430,v?134:177,.154,.216);hiss(t,.047,.163,2207);break;
      case 'candy':hiss(t,.09,.214,1822);run([70+v*3,76+v*3,82+v*3],.038,bell,.085);break;
      case 'reel':
        hiss(t,.085,.103,2694+v*132);note(141+v*15,103+v*33,.048,.083,bell);break;
      case 'slideClick':note(140+v*43,431+v*86,.084,.15,'triangle');hiss(t,.024,.18,1282);break;
      case 'alertCue':run([79+v*2,72+v*2],.075,brass,.087);break;
      case 'train':
        for(let j=0;j<2;j++)for(const f of [521,656,733])note(f*.87,f,j?.39:.134,.059,brass,j*.19);
        hiss(t,.463,.104,2321);break;
      case 'engine':
        for(let j=0;j<11;j++)note(79+j*7,55+j*22,.07,.128,brass,j*.044);
        hiss(t,.37,.082,633);break;
      case 'brakes':
        note(1668,721,.202,.058,'sine');note(961,470,.191,.068,'triangle',.021);
        hiss(t,.187,.154,2154);run([60,55,67],.098,brass,.093);break;
      case 'tuner':
        hiss(t,.056,.097,1642+v*266);note(183+v*70,156+v*66,.047,.089,bell);break;
      case 'liveTV':run([72,75,76,77],.081,bell,.15);hiss(t,.072,.118,4363);break;
      case 'gasp':note(220,846,.14,.112,brass);hiss(t,.15,.09,1752);break;
      case 'sizzle':
        hiss(t,.212,.177,6652);hiss(t+.011,.144,.13,2971);
        for(let j=0;j<4;j++)note(290+71*j,720+166*j,.048,.089,'sine',.052*j);break;
      case 'coin':run([73+v*3,80+v*3],.038,bell,.117);break;
      case 'register':
        hiss(t,.218,.12,1897);note(1181,1177,.32,.146,bell,.045);note(1780,1768,.19,.062,'sine',.046);break;
      case 'bleep':note(820+v*83,820+v*83,.145,.119);break;
      case 'squawk':note(786,219,.216,.22,brass);hiss(t,.22,.177,2214);break;
      case 'stretch':note(141+v*33,679+v*90,.13,.18,'triangle');note(630+v*124,437,.101,.108,bell,.108);break;
      case 'skate':hiss(t,.135,.152,3900);note(729,421,.181,.071,'triangle');break;
      case 'plink':note(442+v*42,792+v*61,.055,.143,bell);break;
      case 'zipper':
        hiss(t,.201,.149,2386);for(let j=0;j<9;j++)note(143+66*j,131+64*j,.028,.132,brass,j*.023);break;
      case 'tractor':
        for(let j=0;j<7;j++)note(143+74*j,507+76*j,.057,.121,'triangle',j*.043);break;
      case 'putt':hiss(t,.036,.162,2211);note(451,117,.062,.198,bell);break;
      case 'wormhole':
        note(793,53,.4,.133,'sine');note(394,114,.231,.134,'triangle');run([84,79,72,67],.044,bell,.104);break;
      case 'skid':note(956,361,.28,.081,'triangle');hiss(t,.26,.123,3671);note(1145,601,.168,.052,'sine',.042);break;
      case 'reed':case 'keys':{
        const f=hz([62,66,69][v]+(id==='reed'?0:12));
        note(f*.98,f,.167,.164,id==='reed'?brass:bell);
        note(f*2,f*2.01,.09,.052,'sine',.022);break
      }
      case 'rewind':
        for(let j=0;j<13;j++)note(482+j*56,324+j*53,.04,.092,'triangle',j*.029);
        hiss(t,.296,.095,4573);break;
      case 'kickTap':note(316+v*34,153,.058,.125);hiss(t,.039,.129,1363);break;
      case 'dryer':hiss(t,.262,.157,1470);note(131,283,.182,.092,'triangle');break;
      case 'gong':
        [156,233,378,539,853].forEach((f,j)=>note(f,f*.997,.53-j*.066,.158-j*.024,'sine'));
        hiss(t,.148,.086,3390);break;
      case 'buzzer':note(237,231,.097,.15,brass);note(346,346,.104,.101,'triangle');break;
      case 'batWings':
        for(let i=0;i<4;i++){hiss(t+i*.089,.069,.122,1671);note(344+i*64,467+i*63,.062,.115,bell,i*.089)}break;
      case 'plugIn':note(165,72,.073,.26);run([71+v*2,78+v*2],.053,bell,.095);break;
      case 'woof':
        for(let j=0;j<2;j++){
          const f=j?183:236;
          note(f*.84,f*1.25,.054,.165,brass,j*.195);note(f*1.24,f*.62,.106,.183,brass,j*.195+.044);
          hiss(t+j*.196,.104,.11,1214)
        }break;
      case 'cloak':
        hiss(t,.173,.152,3565);run([91,86,83,79,76,72],.037,bell,.14);break;
      case 'knock':
        note(315,122,.074,.293,'triangle');note(462,376,.063,.135,'sine');hiss(t,.043,.144,1489);break;
      case 'creak':
        for(let j=0;j<7;j++)note(347+j*j*7,356+j*j*7,.079,.08,brass,j*.043);
        note(96,57,.182,.257,'triangle',.264);hiss(t+.26,.095,.231,721);break;
      case 'ding':
        note(1293,1292,.51,.146,bell);note(1947,1947,.31,.065,'sine');note(646,645,.495,.129,'sine');break;
      case 'gavel':
        for(const d of [0,.132]){
          hiss(t+d,.074,.212,2136);note(249,78,.106,.284,'triangle',d);note(652,369,.051,.114,'sine',d)
        }break;
      case 'tilt':
        note(161,343,.152,.134,brass);note(651,157,.1,.058,'sine',.036);break;
      case 'digit':{
        const low=v?941:697,high=v?1336:1209;
        note(low,low,.113,.066,'sine');note(high,high,.117,.046,'sine');
        note(177,85,.062,.175,'triangle');break
      }
      case 'hundred':
        run([72,75,76,77,81,84,89],.073,bell,.164);
        run([53,60,65],.219,brass,.245);hiss(t+.437,.27,.157,6138);break;
      case 'channel':
        hiss(t,.087,.23,6214);note(1290,282,.056,.121,'sine');run([67,79,83,88],.058,bell,.091);break;
      case 'fwoop':
        hiss(t,.143,.157,2452);note(239+v*30,975+v*56,.129,.146,'triangle');note(831,261,.078,.09,'sine',.12);break;
      case 'kaboom':
        note(178,38,.23,.49,'sine');hiss(t,.205,.39,442);hiss(t,.099,.18,1592);
        note(591,1602,.27,.099,'sine',.034);note(1602,520,.135,.073,'sine',.294);break;
      case 'skip':note(239+v*56,528+v*85,.12,.173,bell);note(174+v*41,599,.11,.113,'triangle',.036);break;
      case 'clatter':
        [351,660,545,921].forEach((f,i)=>{note(f,f*.83,.082,.118,bell,i*.045);hiss(t+i*.044,.04,.16,1321+i*693)});break;
      case 'jackpot':run([67,72,76,79,84,88,91],.054,bell,.119);hiss(t+.33,.18,.086,7649);break;
      case 'scratchy':hiss(t,.037,.102,1936+v*340);note(169+v*65,246+v*82,.047,.078,brass);break;
      case 'baa':
        for(let j=0;j<8;j++){
          const f=262+62*sin(j*.51);
          note(f*1.047,f,.044,.101,brass,j*.037);note(f*2.01,f*1.94,.047,.047,'triangle',j*.037)
        }break;
      case 'oink':
        note(147,264,.114,.198,brass);hiss(t,.086,.158,1220);note(251,160,.087,.171,brass,.086);break;
      case 'lights':{
        const f=hz(67+[0,2,5,7,9,12,16][v%7]);
        note(f*.99,f,.093,.17,bell);note(f*1.5,f*1.49,.079,.073,'triangle',.038);break
      }
      case 'turbo':
        run([64,67,71,76,83],.038,brass,.076);hiss(t,.25,.12,3846);break;
      case 'breath':
        note(846,422,.31,.117,'sine');note(538,302,.26,.105,bell,.12);hiss(t,.29,.048,1156);break;
      case 'snowThrow':
        hiss(t,.107,.21,3500);note(311+v*60,818,.16,.095,bell);note(166,448,.139,.14,'triangle');break;
      case 'snowHit':
        hiss(t,.16,.37,1071);hiss(t+.036,.16,.22,5521);note(208,53,.15,.32);note(861,354,.16,.1,bell,.083);break;
      case 'ice':
        hiss(t,.07,.21,7006);[1799,2069,2271,3312].forEach((f,j)=>note(f,f*.98,.1,.065,'sine',j*.017));break;
      case 'bao':note(172+v*17,420,.105,.192,brass);note(99,63,.115,.23,'sine',.022);hiss(t,.068,.15,868);break;
      case 'gong':
        [146,222,316,469,691,992,1334].forEach((f,j)=>note(f*1.061,f,.4,.15/(1+j*.58),'sine'));
        note(207,61,.145,.32);hiss(t,.036,.23,2940);break;
      case 'broth':
        hiss(t,.26,.28,1421);for(let j=0;j<6;j++)note(112+j*48,421+j*97,.087,.137,'sine',j*.049);break;
      case 'scanner':{
        const f=330+v*128;note(f*.67,f,.068,.112,bell);hiss(t,.043,.071,3700);break
      }
      case 'quack':
        for(let j=0;j<2;j++){
          const d=.11+j*.206;
          note(304,410,.045,.16,brass,d);note(409,209,.113,.169,brass,d+.034);
          note(750,468,.105,.067,'triangle',d+.042);hiss(t+d,.092,.11,1113)
        }
        break;
      case 'aria':{
        const f=hz([64,67,72][v]);
        // Three harmonics add a vowel-like color to the shrimp's notes.
        note(f*.82,f,.055,.144,brass);
        note(f,f*1.008,.296,.185,brass,.048);
        note(f*2,f*1.984,.26,.095,'sine',.052);
        note(f*3,f*2.971,.25,.067,'sine',.051);break
      }
      case 'close':
        note(665+v*46,253,.057,.115,'square');note(911,1041+v*85,.055,.119,bell,.042);break;
      case 'drop':note(1083,267,.29,.126,'sine');note(1743,430,.33,.066,'sine',.04);break;
      case 'scratch':
        for(let j=0;j<4;j++){
          const a=j%2;note(a?751:303,a?243:690,.059,.092,brass,j*.059);
          hiss(t+j*.06,.064,.126,a?1450:2112)
        }break;
      case 'funk':run([64,67,72,74,76],.061,brass,.094);break;
      case 'lullaby':run([81,84,79,76,72],.132,bell,.181);break;
      case 'rip':
        for(let j=0;j<11;j++){
          hiss(t+j*.017,.022,.158,980+142*j);
          note(205+j*23,113,.023,.069,'triangle',.017*j)
        }break;
      case 'jam':
        note(554,86,.169,.196,brass);hiss(t,.25,.161,1587);run([55,60,64,67,72,76,79,84],.051,bell,.106);break;
      case 'crunch':
        for(let i=0;i<4;i++){
          const d=.057*i;hiss(t+d,.036,.227,1020+i*360);note(358-39*i,94,.056,.145,brass,d)
        }
        note(215,712,.123,.116,'sine',.17);break;
      case 'void':note(643,43,.51,.152,brass);note(670,86,.45,.107,'sine');hiss(t,.45,.152,2047);break;
      case 'trumpet':
        note(301,478,.12,.128,brass);note(478,218,.23,.155,brass,.119);
        note(722,495,.23,.087,'triangle',.118);hiss(t,.27,.081,446);break;
      case 'snip':
        for(let i=0;i<2;i++){hiss(t+i*.12,.045,.238,3811);note(947,348,.039,.151,bell,i*.12)}
        break;
      case 'phone':note(v>3?770:697,v>3?770:697,.093,.112);note(1209+127*((v-1)%3),1209+127*((v-1)%3),.093,.08);break;
      case 'hello':
        for(let j=0;j<2;j++){
          const d=.19+.25*j;note(438,440,.165,.138,bell,d);note(537,544,.164,.108,bell,d);
          for(let k=0;k<4;k++)hiss(t+d+k*.031,.019,.053,3084)
        }
        break;
      case 'squirt':
        for(let j=0;j<5;j++)note(140+62*j,460+110*j,.04,.143,'sine',j*.025);
        hiss(t,.17,.17,1900);break;
      case 'draw':
        for(const r of [1,1.5]){note(370*r,517*r,.093,.125,bell);note(516*r,494*r,.17,.114,brass,.091)}
        break;
      case 'skate':
        hiss(t,.45,.224,3312,drums,1.4);note(470,205,.51,.1,'triangle');break;
      case 'tongue':note(241,919,.109,.12,'triangle');note(847,233,.117,.123,bell,.111);break;
      case 'gulp':
        note(180,475,.072,.21,'sine');note(445,92,.134,.184,brass,.067);hiss(t+.16,.043,.164,840);break;
      case 'yip':{
        const f=v?333:261;
        note(f,f*2.1,.041,.12,brass);note(f*2,f*.82,.079,.11,brass,.04);break
      }
      case 'bonk':note(352,87,.096,.26,bell);hiss(t,.042,.19,970);note(169,59,.181,.23,'triangle',.079);break;
      case 'elastic':
        note(122,916,.113,.23,'triangle');note(918,249,.147,.141,brass,.09);
        note(260,620,.138,.17,'sine',.204);break;
      case 'shutter':
        for(let j=0;j<2;j++){hiss(t+j*.107,.047,.35,1720+j*800);note(287,108,.037,.179,bell,j*.107)}
        note(1155,1120,.07,.078,'sine',.21);break;
      case 'wisp':note(230+v*85,378+v*86,.094,.095,bell);break;
      case 'boo':
        note(361,881,.176,.143,'triangle');note(881,151,.31,.194,'sine',.167);
        note(415,187,.29,.067,brass,.13);break;
      case 'stamp':hiss(t,.072,.23,1040);note(186,48,.164,.36);note(398,116,.091,.13,bell,.012);break;
      case 'flap':hiss(t,.1,.119,997);note(179,415,.083,.145,brass);note(263,585,.111,.113,'sine',.029);break;
      case 'jet':note(218,1870,.47,.145,'triangle');hiss(t,.45,.17,1440);break;
      case 'shock':
        for(let i=0;i<9;i++){const f=i%2?280:640;note(f,83,.033,.073,'sawtooth',i*.039);hiss(t+i*.039,.02,.151,2890)}
        note(493,225,.252,.12,brass,.22);break;
      case 'washDing':{
        const f=v===2?622:932;
        hiss(t,.084,.17,1440);note(195,49,.12,.26,'triangle');
        note(f,1.002*f,.37,.21,bell,.04);note(f*2.02,2*f,.19,.076,'sine',.05);break
      }
      case 'spin':
        for(let i=0;i<8;i++){note(315,140,.098,.137,bell,i*.07);hiss(t+i*.07,.07,.115,1750-i*123)}
        note(103,389,.51,.095,'triangle');break;
      case 'smack':
        note(294+v*53,96,.082,.192,'triangle');hiss(t,.058,.193,1770);note(619+v*74,369,.082,.112,bell,.02);break;
      case 'rail':hiss(t,.018,.165,2130);note(762,583,.044,.103,bell);break;
      case 'kick':note(197,47,.16,.37);hiss(t,.081,.28,912);hiss(t+.054,.2,.13,2683);break;
      case 'moo':
        note(101,182,.13,.18,brass);note(181,95,.38,.192,brass,.125);note(260,153,.336,.083,'triangle',.13);break;
      case 'stadium':
        hiss(t,.61,.177,1330);hiss(t+.041,.39,.18,890);
        for(let i=0;i<5;i++)note(240+i*39,607+i*35,.27,.049,brass,i*.039);break;
      case 'whistle':
        note(1250,1664,.095,.082);note(1342,1738,.102,.053);hiss(t,.086,.065,2975);
        note(1710,1394,.083,.074,'sine',.104);break;
      case 'snore':
        note(125,245,.15,.083,brass);note(248,139,.193,.075,brass,.15);
        hiss(t,.28,.063,461);break;
      case 'meow':
        note(389,705,.12,.131,brass);note(705,229,.32,.115,brass,.11);
        note(790,535,.32,.056,'sine',.083);break;
      case 'toot':
        for(let j=0;j<9;j++)note(198+j*17,90+j*21,.053,.12,'sawtooth',j*.063);break;
      case 'dunk':
        note(329,1246,.204,.151,'triangle');hiss(t+.34,.154,.27,1714);
        for(let j=0;j<6;j++)note(170+57*j,505+83*j,.081,.129,'sine',.37+j*.044);break;
      case 'slice':hiss(t,.082,.26,2720+v*390);note(240+v*90,1550,.069,.12,'triangle');note(836+397*v,429,.061,.093,bell,.035);break;
      case 'zap':note(978+v*96,129+v*73,.071,.077,brass);break;
      case 'fanfare':run([60,67,72,76,79,84],.06,brass,.136);break;
      case 'slurp':hiss(t,.05,.09,1850);note(243+v*24,534+v*42,.071,.105,bell);break;
      case 'chomp':hiss(t,.085,.22,1354);note(281,62,.13,.233,brass);break;
      case 'volley':note(214+v*26,888+v*80,.121,.174,'triangle');hiss(t,.04,.171,1350);break;
      case 'bounce':note(260,116,.103,.117,'triangle');break;
      case 'splat':
        hiss(t,.139,.39,887);for(let k=0;k<8;k++)note(633-62*k,97,.05,.105,'sine',k*.022);
        note(166,48,.26,.189,'sawtooth');break;
      case 'honk':{
        const f=195+v*42;
        note(f*.7,f,.053,.14,brass);note(f*1.03,f*.75,.108,.184,brass,.039);
        note(f*1.53,f*1.19,.125,.108,brass,.027);hiss(t,.056,.143,825);break
      }
      case 'alarm':
        for(let i=0;i<3;i++){note(180,389,.174,.158,brass,i*.231);note(262,525,.151,.086,'triangle',i*.231)}
        break;
      case 'launch':note(150,1680,.5,.183,'triangle');note(220,2780,.52,.092,'sine',.05);hiss(t,.37,.184,1350);break;
      case 'tweet':{
        const f=hz([76,79,84][v]);
        note(f*.62,f,.045,.179,'sine');note(f,f*.95,.115,.161,bell,.039);
        note(f*1.87,f*1.76,.114,.041,'sine',.052);break
      }
      case 'clack':
        for(let j=0;j<2;j++){hiss(t+.104*j,.018,.29,2530);note(527,255,.047,.224,bell,.104*j)}
        break;
      case 'sparkle':run([84,91,96,100],.043,bell,.124);break;
      case 'scrub':hiss(t,.056,.133,3220);note(318,583,.078,.071,'triangle');break;
      case 'bubble':note(220+v*28,497+v*43,.074,.18);break;
      case 'flush':
        for(let i=0;i<14;i++){
          const d=i*.044,f=222+87*sin(i*2.1);
          note(f,f*1.71,.052,.094,'sine',d);hiss(t+d,.069,.19,1293-61*i,drums,1.75)
        }
        note(250,64,.61,.163,'triangle');break;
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
  return {
    unlock,play,sound,
    get waiting(){return !!ctx&&ctx.state!=='running'&&music&&!stopped},
    focus(value){soft=value;levels()},
    set(m,f){music=m;fx=f;levels()},
    pause(p){stopped=p;levels();if(ctx)when=ctx.currentTime+.04}
  };
})();

// Start the title music as soon as ink and the band have loaded. The
// other games and fonts can finish downloading during the first bar.
const prefs={music:true,effects:true,best:0,cleared:[]};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('picnic-settings')||'{}'))}catch{}
if(!Array.isArray(prefs.cleared))prefs.cleared=[];
const initialMix=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('mix'))||prefs.mix;
function playTheme(mix){
  if(mix==='tv')band.play('late',123);
  else if(mix==='fun')band.play('carnival',128);
  else if(mix==='eleven')band.play('encore',144);
  else band.play('picnic',126)
}
band.set(prefs.music,prefs.effects);
// A direct visit can still need a gesture. The logo and background
// should work just as well as a menu button.
function wakeMusic(){
  if(prefs.music&&!document.hidden)band.unlock()
}
playTheme(initialMix);wakeMusic();
for(const type of ['pointerdown','pointerup','touchend','keydown','click','pageshow']){
  window.addEventListener(type,wakeMusic,{capture:true,passive:true})
}
