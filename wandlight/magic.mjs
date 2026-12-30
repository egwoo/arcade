import {spells,resample} from './spells.mjs';

export const emblems=[
  '<circle cx="24" cy="24" r="8"/><path d="M24 3v8m0 26v8M3 24h8m26 0h8M9 9l6 6m18 18 6 6M9 39l6-6m18-18 6-6m-22-1 1.5 4m11 24 1.5 4M8 17l4 1.5m24 11 4 1.5M8 31l4-1.5m24-11 4-1.5M17 40l1.5-4m11-24L31 8"/>',
  '<path d="M23 4c9 8 0 13 8 16 3-3 3-6 3-6 14 20 0 29-10 29C11 43 3 29 14 18c0 4 1 6 3 6 6-6 0-11 6-20Z"/><path d="M24 43c-9-3-6-12 0-17 0 5 11 10 0 17Z"/>',
  '<path d="M24 4Q17 10 7 11c1 15 3 25 17 33 14-8 16-18 17-33Q31 10 24 4Z"/><path d="M24 10Q18 14 12 15q1 16 12 23 11-7 12-23-6-1-12-5Z"/><path d="m24 16 2 6 5 1-5 2-2 6-2-6-5-2 5-1Z"/>',
  '<path d="M24 4C21 13 11 20 11 29a13 13 0 0 0 26 0C37 21 28 13 24 4Z"/><path d="M16 30q1 6 7 7m-3-17-2 3M36 7v8m-4-4h8M7 19v4m-2-2h4"/>',
  '<path d="M24 3v42M6 14l36 20M6 34l36-20M18 7l6 6 6-6M18 41l6-6 6 6M7 21l8-2-2-9m22 0-2 9 8 2M7 27l8 2-2 9m22 0-2-9 8-2M24 17l6 4v6l-6 4-6-4v-6Z"/>',
  '<path d="M5 43 35 13M12 36C10 16 25 6 43 5q-1 12-6 17l-9 2 6 1c-5 7-11 10-22 11ZM19 29l1-9m5 3 1-9m-5 14 7-1"/>'
];

const tau=Math.PI*2;
const clamp=(x)=>Math.min(1,Math.max(0,x));
const random=(i)=>Math.abs(Math.sin(i*443.76+54)*347.31)%1;
const guides=spells.map(s=>resample(s.shape,140));
const gold='#ffda93';

export function makeMagic(canvas,dial) {
  const ctx=canvas.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,x,y,r, selected=0, active=null, tip=null, armed=false;
  let start=0, effect=null, traces=[], sparks=[], last=0;
  const dust=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random()]);
  function resize() {
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(2,devicePixelRatio);
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const box=dial.getBoundingClientRect();
    x=box.x+box.width/2;y=box.y+box.height/2;
    r=Math.min(box.width,box.height)/2;
  }
  new ResizeObserver(resize).observe(dial);
  window.addEventListener('resize',resize);
  document.fonts.ready.then(resize);
  resize();
  function line(path,color,width,alpha=1) {
    if (path.length<2) return;
    ctx.globalAlpha=clamp(alpha);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    ctx.moveTo(...path[0]);
    for (let i=1;i<path.length;i++) ctx.lineTo(...path[i]);
    ctx.stroke();
  }
  function ring(radius,color,width,alpha,a=0,b=tau) {
    ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    ctx.arc(0,0,radius,a,b);ctx.stroke();
  }
  function glow(a,b,radius,color,alpha=1) {
    if (radius<=0) return;
    const g=ctx.createRadialGradient(a,b,0,a,b,radius);
    g.addColorStop(0,color);g.addColorStop(.3,color+'70');g.addColorStop(1,color+'00');
    ctx.globalAlpha=clamp(alpha);ctx.fillStyle=g;ctx.fillRect(a-radius,b-radius,radius*2,radius*2);
  }
  function star(a,b,size,color,alpha=1) {
    ctx.fillStyle=color;ctx.globalAlpha=clamp(alpha);
    ctx.beginPath();ctx.moveTo(a,b-size);
    ctx.quadraticCurveTo(a,b,a+size*.8,b);
    ctx.quadraticCurveTo(a,b,a,b+size);
    ctx.quadraticCurveTo(a,b,a-size*.8,b);
    ctx.quadraticCurveTo(a,b,a,b-size);ctx.fill();
  }
  function shimmer(path,color,alpha=1,width=1) {
    // Each stroke has a soft aura, a saturated rim and a white-hot center.
    for (const [weight,opacity] of [[23,.04],[13,.09],[7,.28],[4,.8],[1.8,1]]) {
      line(path,weight===1.8?'#f4ffff':color,weight*width,opacity*alpha);
    }
  }
  function ornament(t,accent,opacity) {
    const c=opacity;
    glow(0,0,168,'#0c2036',c*.85);
    ring(134,gold,.9,c*.74);
    ring(128,gold,.6,c*.53);
    ring(113,accent,.8,c*.36);
    ctx.save();
    ctx.rotate(.018*t);
    for (let i=0;i<120;i++) {
      const major=i%10===0;
      line([[0,-128],[0,major?-116:i%5?-125:-121]],gold,major?1.6:.8,c*(major?.9:.58));
      ctx.rotate(tau/120);
    }
    ctx.restore();
    for (let i=0;i<8;i++) {
      ctx.rotate(tau/8);
      ring(139,gold,1,c*.82,.05,.29);
      ring(139,gold,1,c*.82,.495,.735);
      line([[-6,-134],[0,-145],[6,-134],[0,-123],[-6,-134]],gold,1,c);
      if (i%2) {
        star(0,-134,7,'#fff2ba',c);
        line([[0,-149],[0,-154]],gold,1,c);
        line([[-4,-112],[0,-105],[4,-112]],gold,.8,c*.9);
      } else star(0,-134,4,gold,c);
      star(52,-125.5,4,gold,c*.8);
      const twinkle=.5+.5*Math.cos(t*1.6+i*3);
      glow(0,-134,13,gold,twinkle*c*.5);
    }
    for (let j=0;j<35;j++) {
      const a=t*.08+random(j)*tau, d=48+random(j+2)*63;
      star(d*Math.cos(a),d*Math.sin(a),1+random(j+12)*2.5,accent,c*(.45+.4*Math.cos(t+j)));
    }
  }
  function guide(t,opacity) {
    const accent=spells[selected].color, path=guides[selected];
    ornament(t,accent,opacity);
    glow(0,0,111,accent,.14*opacity);
    ctx.globalCompositeOperation='lighter';
    shimmer(spells[selected].shape,accent,opacity*.87,1.04);
    const phase=reduce.matches?0:((t-start)%3.55)/2.4;
    const k=Math.floor(clamp(phase)*(path.length-1));
    const [u,v]=path[k];
    if (phase<=1) {
      shimmer(path.slice(Math.max(0,k-28),k+1),accent,.7*opacity,1.28);
      for (let j=1;j<30 && j<k;j++) {
        const [i,l]=path[k-j];
        star(i+(random(j)-.5)*j,l+(random(j+68)-.6)*j,2+random(j*2)*3,accent,(1-j/30)*opacity);
      }
      glow(u,v,28,accent,opacity);star(u,v,13,'#ffffff',opacity);
    }
    const [a,b]=path[0];
    glow(a,b,14,accent,opacity*.9);
    star(a,b,8,'#ffffff',opacity);
    ctx.globalCompositeOperation='source-over';
  }
  function feather(time,size,alpha) {
    ctx.save();ctx.rotate(.55+.31*Math.sin(time*3));ctx.scale(size,size);
    ctx.translate(0,-15);
    for (let j=0;j<94;j++) {
      const f=j/94, v=64-f*154, a=v*v*.0021;
      const breadth=32*Math.sin(Math.PI*f)**.6;
      for (const side of [-1,1]) {
        const b=breadth*side*(side<0 ? .67 : 1)*(1-random(j)*.13);
        line([[a,v],[a+b*.6,v-9],[a+b,v-16*(1-f)]],j%3?'#ffe29a':'#fff8e8',1.7,alpha*.9);
      }
    }
    shimmer(Array.from({length:25},(_,i)=>[(100-8*i)**2*.0021,100-8*i]),'#ffcf72',alpha,.65);
    ctx.restore();
  }
  function freeze(len,depth,alpha) {
    line([[0,0],[0,-len]],'#d9fcff',depth+.25,alpha);
    if (depth===0) return;
    for (const f of [.41,.68,.87]) for (const s of [-1,1]) {
      ctx.save();ctx.translate(0,-len*f);ctx.rotate(s*.92);
      freeze(len*(1-f)*.75,depth-1,alpha*.91);ctx.restore();
    }
  }
  function castFx(t,fx) {
    const a=(t-fx.at), p=clamp(a/fx.duration), alpha=Math.min(1,a*7,(1-p)*4);
    const color=spells[fx.index].color;
    const grow=1-(1-clamp(a*1.7))**3;
    ctx.globalCompositeOperation='lighter';
    glow(0,0,210,color,alpha*.16);
    if (reduce.matches) {
      glow(0,0,105,color,.48*alpha);star(0,0,60,'#fffadc',alpha);
      return;
    }
    if (fx.index===0) {
      glow(0,0,390*grow,'#55caff',.71*alpha);
      glow(0,0,90+10*Math.sin(t*5),'#fffce4',alpha);
      for (let i=0;i<60;i++) {
        ctx.rotate(tau/60);
        const len=(65+random(i)*225)*grow;
        line([[0,0],[0,len]],'#c4ecff',1,alpha*.28*random(i+54));
      }
      star(0,0,148*grow,'#dcfaff',alpha);
      star(0,0,70,'#ffffff',alpha);
      ring(46+240*p,'#9fefff',1,alpha*.55);
    } else if (fx.index===1) {
      for (let i=0;i<155;i++) {
        const f=(a*.92+random(i))%1, angle=i*2.4;
        const u=Math.cos(angle)*(1-f)*70+Math.sin(f*9+t*6+angle*.35)*20*f;
        const v=85-202*f*(1-.38*random(i+1));
        glow(u*grow,v*grow,32*(1-f)+6,f>.4?'#ff4715':'#ff9b25',alpha*(1-f)*.66);
      }
      glow(0,62,85,'#ffa82b',alpha);
    } else if (fx.index===2) {
      const rad=grow*(135+4*Math.sin(5*a));
      glow(0,0,rad,'#7239fb',alpha*.4);
      ctx.rotate(a*.21);
      for (let j=0;j<4;j++) {
        ctx.rotate(Math.PI/4);
        ring(rad+2*j,color,1.2,alpha);
        const points=Array.from({length:5},(_,i)=>[rad*Math.sin(i*Math.PI/2),rad*Math.cos(i*Math.PI/2)]);
        shimmer(points,color,alpha*.58,.6);
        star(0,rad,11,'#fffaff',alpha);
      }
      shimmer([[0,-78],[54,-48],[48,20],[35,45],[0,78],[-35,45],[-48,20],[-54,-48],[0,-78]],'#ceb6ff',alpha);
      star(0,0,45,'#fcf7ff',alpha);
    } else if (fx.index===3) {
      for (let j=0;j<6;j++) {
        const path=Array.from({length:115},(_,i)=>{
          const f=i/114, u=f*Math.PI*4.3+t*5+j*.14;
          return [grow*(f-.5)*455, grow*(74-f*35)*Math.sin(u)+j*5-18];
        });
        shimmer(path,j%2?color:'#57caff',alpha*(1-j*.13),.82);
        for (let i=j;i<path.length;i+=11) {
          const [u,v]=path[i];
          glow(u,v-35*random(i),5+random(i+3)*10,color,alpha);
        }
      }
    } else if (fx.index===4) {
      ctx.rotate(a*.25);
      for (let i=0;i<6;i++) {
        ctx.rotate(tau/6);freeze(142*grow,2,alpha);
        glow(0,-110*grow,60,'#4aaaff',alpha*.35);
      }
      star(0,0,48,'#d1faff',alpha);
    } else {
      for (let i=0;i<110;i++) {
        const q=i/110, angle=q*15+a*4;
        star(Math.cos(angle)*100*grow,104-206*q+12*Math.sin(angle),2+random(i)*4,gold,alpha*.8);
      }
      ctx.translate(0,(1-grow)*115-25*Math.sin(a*3));feather(a,grow,alpha);
    }
  }
  function burst(cx,cy,color,n=80) {
    if (reduce.matches) return;
    for (let i=0;i<n;i++) {
      const angle=Math.random()*tau, speed=r*(.35+Math.random()*1.95);
      sparks.push({x:cx,y:cy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,
        size:2+Math.random()*6,speed:.46+Math.random()*.6,color:i%4?color:'#ffe3a3'});
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const t=now/1000;
    if (t-last<.014 || !r) return;
    const dt=Math.min(.06,t-last);last=t;
    ctx.clearRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';
    const time=reduce.matches?0:t;
    for (const [i,j,k] of dust) {
      const u=i*w+Math.sin(time*.55+j*50)*15, v=(j*h+20000*h-time*(4+6*k))%h;
      star(u,v,k*3.5+1,i>.5?gold:'#a0eaff',.48+.4*Math.sin(time*1.5+j*100));
    }
    ctx.save();ctx.translate(x,y);ctx.scale(r/160,r/160);
    if (effect && t-effect.at>effect.duration) effect=null;
    if (effect) {
      castFx(t,effect);
      if (effect.finale && t>effect.next && effect.bursts<9) {
        burst(w*(.13+.74*Math.random()),h*(.2+.4*Math.random()),spells[effect.bursts%6].color,60);
        effect.next=t+.31;effect.bursts++;
      }
    } else guide(t,active ? .42 : 1);
    ctx.restore();
    ctx.globalCompositeOperation='lighter';
    traces=traces.filter(trace=>t-trace.at<.56);
    for (const trace of traces) shimmer(trace.path,trace.color,1-(t-trace.at)/.56);
    if (active?.length) {
      shimmer(active,'#ffe39b',1,1.3);
      const [a,b]=active.at(-1);
      glow(a,b,32,'#ffd37d');star(a,b,15,'#ffffff');
    }
    if (tip) {
      const [a,b]=tip, c=armed?'#7affdc':gold;
      glow(a,b,24,c,.8);star(a,b,10,'#fff7d8');
      ctx.save();ctx.translate(a,b);ring(15,c,1.5,1);ctx.restore();
    }
    for (const s of sparks) {
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=dt*r*.78;
      s.vx*=Math.exp(-dt*1.7);s.vy*=Math.exp(-dt*1.7);s.life-=dt*s.speed;
      star(s.x,s.y,s.size,s.color,s.life);
      glow(s.x,s.y,s.size*1.9,s.color,s.life*.58);
    }
    sparks=sparks.filter(s=>s.life>0);
    ctx.globalCompositeOperation='source-over';
  }
  requestAnimationFrame(frame);
  return {
    select(i){selected=i;effect=null;start=performance.now()/1000;resize();},
    draw(path){active=path;},
    point(p,ready){tip=p;armed=ready;},
    finish(index,finale,duration) {
      const at=performance.now()/1000;
      if (active) traces.push({path:active,at,color:index===null?'#ff9878':'#ffdd91'});
      active=null;
      if (index===null) return;
      selected=index;
      effect={at,index,finale,bursts:0,next:at+.3,duration};
      burst(x,y,spells[index].color);
    }
  };
}
