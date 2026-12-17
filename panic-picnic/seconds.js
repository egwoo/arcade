'use strict';
// Second helping. Most direction and aim games let the gesture start anywhere,
// keeping the artwork visible even when a player's thumb covers the lower edge.
function kitty(x,y,s,a,t,asleep,angry){
  place(x,y,s,a);
  path('M4 47 Q63 56 60 17 Q56 0 70 -9',null,19);path('M4 47 Q63 56 60 17 Q56 0 70 -9',null,12,'#a799e6');
  oval(0,21,54,37,'#9483db',4);
  const dy=asleep?5*sin(t*5):0;
  place(0,dy,1,asleep?-.078:.02*sin(t*3));
  path('M-52 -17 L-54 -59 L-23 -40 Q-4 -46 18 -40 L49 -60 L50 -19 C79 55 -73 57 -52 -17Z','#baa8f5',4);
  path('M-45 -26 L-47 -45 L-33 -35Z M29 -36 L42 -46 L42 -27Z','#ff95ac',2.8);
  for(const j of [-1,0,1])line(j*10,-37+3*abs(j),j*9,-25,4.6,'#7963b8');
  for(const k of [-1,1]){
    place(0,0,k,0,1);
    if(asleep)path('M10 -6 Q19 6 30 -6',null,4);
    else{
      oval(21,-7,12,15,MILK,3);oval(20-3*k,-6,6,8,INK);dot(19-3*k,-9,2,'white');
      if(angry)line(6,-12,34,-26,6)
    }
    oval(33,11,8,4,'#fc7f9e');
    path('M39 2 L63 -4 M39 11 L65 15',null,2.7);
    pop()
  }
  path('M-5 6 Q0 2 5 6 L0 11Z',RED,2.3);
  if(angry){oval(0,19,10,8,INK);oval(0,22,6,3,RED)}
  else path('M-9 13 Q-8 19 0 12 Q7 19 10 13',null,3);
  pop();
  for(const j of [-1,1]){oval(j*22,49,18,13,'#d5caff',3.5);line(j*22-3,55,j*22-3,61,2.5);line(j*22+4,55,j*22+4,61,2.5)}
  pop()
}
function bean(x,y,s,a,t,mood='squint'){
  place(x,y,s,a);
  path('M-43 -14 C-48 -61 17 -64 13 -29 Q12 -14 30 -5 C74 21 24 69 -17 44 Q-46 27 -43 -14Z','#a12e4d',4);
  path('M-40 -16 C-44 -56 12 -59 9 -29 Q6 -8 29 1 C63 21 16 50 -14 36 Q-42 21 -40 -16Z','#fa657e');
  path('M-30 -27 Q-27 -38 -15 -40',null,6,'#ffacb1');dot(-32,-18,3,'#ffacb1');
  face(-9,-4,.84,mood,t,2);pop()
}
function stink(x,y,s,t){
  place(x,y,s,.1*sin(t*11));
  path('M-47 0 Q-32 -2 -26 -18 Q-23 -33 -5 -24 C11 -52 51 -35 44 -13 C66 -3 53 20 40 18 Q34 41 15 30 Q-4 41 -14 23 Q-36 30 -26 12Z','#caf14f',3.6);
  path('M-15 -8 Q-15 -20 -5 -15 M4 -17 Q12 -32 25 -22',null,4,'#efff93');
  for(let i=-1;i<=1;i++){place(i*13+10,6+3*sin(t*7+i),.64);path('M0 15 Q10 6 3 0 Q-6 -6 2 -16',null,5,'#4b932b');pop()}
  pop()
}
addGame({
  id:'toot',scene:'bedtime',name:'Silent But Deadly',call:'SNEAK A TOOT!',hint:'Hold while the cat sleeps',
  colors:['#36297a','#9e78df'],seconds:4.45,yes:'SILENT BUT DEADLY!',no:'BUSTED!',
  init(g){g.nap=.97+.59*g.rand();g.end=g.nap+1.53;g.duration=g.end;g.held=false;g.gas=0;g.snore=false},
  update(g,dt){
    if(g.t>=g.nap&&!g.snore){if(!g.i)band.sound('snore');g.snore=true}
    if(g.t>g.end){g.finish(false,'MISSED YOUR NAP!');return}
    if(g.held){
      g.gas+=dt/.73;
      if(g.gas>=1){g.finish(true);g.burst(11,23);band.sound('raspberry')}
    }
  },
  input(g,e){
    if(isDown(e)){
      if(g.t<g.nap||g.t>g.end){g.finish(false);band.sound('meow')}
      else{g.held=true;band.sound('toot')}
    }else if(e==='up'||e==='cancel')g.held=false
  },
  draw(g){
    const t=g.t+g.after,nap=g.t>=g.nap&&g.t<g.end&&g.result!==false;
    place(0,0);dot(105,-57,37,'#fff4a6');dot(118,-71,32,'#6850af');
    pop()
    box(71,62,144,32,16,'#ff7895',3.6);box(71,57,132,16,8,'#ffb0ac');
    kitty(69,-4,.94,0,t,nap,g.result===false);
    if(nap){
      for(let j=0;j<3;j++)txt('Z',92+j*17,-51-j*16-4*sin(t*5-j),16+j*4,MILK,'Titan',24,3);
      if(!g.result)goCue(-78,-72,'HOLD!','#b6ff72')
    }else if(g.result===null)goCue(-78,-72,'SHHH...',MILK);
    place(-85,19,1,-.12);
    line(-23,14,-29,48,6);line(1,14,6,48,6);
    sneaker(-29,44,-1);sneaker(6,44,1);
    bean(0,-9,1.03,-.12,t,g.result?'joy':g.result===false?'panic':'squint');
    if(g.held||g.gas>.2||g.result===false)stink(66,26,clamp(g.gas+.18+g.after,0,1.12),t);
    pop();
    box(0,98,204,16,8,INK);
    if(g.gas>0)box(98*(clamp(g.gas)-1),98,clamp(g.gas)*196,9,5,'#d3ff70')
  }
});
function pea(x,y,s,a,t,mood){
  place(x,y,s,a);dot(0,0,20,'#58ba31',2.8);dot(-1,-2,17,'#a7e344');
  oval(-8,-11,5,2.6,'#efffa9',0,INK,-.5);
  face(0,-1,.487,mood,t);pop()
}
function jar(x,y,s,peas,t,win,reveal){
  place(x,y,s);
  oval(0,87,71,10,'#5c323c29');
  box(0,6,139,154,26,win?'#fff78a':'#d7f8ff',4);
  box(0,8,123,132,19,'#a6deeb',2.4,'#53aaba');
  box(0,-70,131,30,9,'#f0734e',4);
  for(let i=-5;i<=5;i++)line(i*10,-77,i*10,-64,4,'#ae3b40');
  line(-51,-81,43,-81,2.7,'#ffe795');
  peas.forEach((p,i)=>pea(p.x,p.y+sin(t*4+i)*2,.911,p.a+sin(t*4+i)*.19,t+i,win?'joy':i%2?'grin':'smug'));
  path('M-52 -15 L-52 -31 Q-52 -43 -40 -46 M-52 -4 L-52 4',null,5,'#fff9');
  if(reveal){dot(0,-69,22,win?GOLD:MILK,3.5);txt(''+peas.length,0,-70,24,INK,'Titan')}
  pop()
}
addGame({
  id:'peas',scene:'kitchen',name:'Pea Brain',call:'MORE PEAS!',hint:'Tap the fuller jar',
  colors:['#f8c0af','#e87861'],seconds:3.4,yes:'EASY PEASY!',no:'OH, SNAP!',
  init(g){
    const which=g.rand()<.5?0:1,more=g.level===0||g.rand()<.5,small=3+floor(g.rand()*4);
    if(!more){g.call='FEWER PEAS!';g.hint='Tap the smaller group'}
    g.answer=more?which:1-which;
    g.jars=[0,1].map(i=>{
      const n=i===which?small+(g.level>1?1:2):small;
      const slots=[0,1,2,3,4,5,6,7,8],peas=[];
      for(let j=0;j<n;j++){
        const k=slots.splice(floor(g.rand()*slots.length),1)[0];
        peas.push({x:(k%3-1)*39,y:(floor(k/3)-1)*39+8,a:g.rand()*.42-.21})
      }return peas
    })
  },
  input(g,e,x){
    if(!isDown(e)||abs(x)<5)return;
    const ok=(x<0?0:1)===g.answer;
    g.finish(ok);band.sound(ok?'pop':'oops');if(ok)g.burst(x<0?-87:87,0)
  },
  draw(g){
    const t=g.t+g.after;
    for(let i=0;i<2;i++){
      const on=g.result!==null&&i===g.answer,x=(i*2-1)*86;
      if(on)star(x,0,110,GOLD,14,.79,2.8,INK,t*.27);
      jar(x,on?-8:1,.995,g.jars[i],t,on,g.result!==null)
    }
  }
});
function ant(x,y,s,a,t){
  place(x,y,s,a);
  for(let k of [-1,1]){
    line(5*k,-18,16*k,-34,3);dot(16*k,-34,3.4,INK);
    for(let j=-1;j<2;j++){
      const dx=sin(t*19+j*PI)*3;
      line(10*k,10+j*9,22*k,8+j*11+dx,3.5);line(22*k,8+j*11+dx,27*k,14+j*11+dx,3.5)
    }
  }
  oval(0,18,17,16,'#362738',3.8);dot(0,5,12,'#584861',3.8);
  dot(0,-10,21,'#413455',3.6);
  for(let k of [-1,1]){oval(8*k,-12,8,10,MILK,2.1);oval(8*k,-11,3.5,5,INK)}
  path('M-7 -2 Q0 5 7 -2',null,2.4,MILK);pop()
}
function ladybug(x,y,s,a,t){
  place(x,y,s,a);
  for(let k of [-1,1]){
    line(5*k,-18,14*k,-32,3);dot(14*k,-32,3.5,INK);
    for(let j=-1;j<=1;j++)line(10*k,10+j*10,29*k,8+j*14+sin(t*5+j)*2,3.5)
  }
  dot(0,-14,16,INK);dot(0,6,26,RED,3.5);line(0,0,0,31,3.6);
  for(let k of [-1,1]){
    dot(9*k,-12,7,MILK,2.2);dot(10*k,-12,3,INK);dot(12*k,13,6,INK);dot(14*k,-1,4,INK)
  }
  pop()
}
addGame({
  id:'ants',scene:'blanket',name:'Ant Misbehavin’',call:'TAP THE ANTS!',hint:'Leave the ladybugs',
  colors:['#ffc1a6','#ff8178'],seconds:4.45,yes:'BUG OFF!',no:'NOT THE RED ONE!',
  init(g){
    const slots=[0,1,2,3,4,5],count=g.level>=3?4:3;g.left=count;
    g.bugs=Array.from({length:6},(_,j)=>{
      const k=slots.splice(floor(g.rand()*slots.length),1)[0],x=(k%3-1)*105,y=(floor(k/3)*2-1)*51;
      return {x,y,cx:x,cy:y,phase:g.rand()*TAU,isAnt:j<count,hit:false}
    })
  },
  update(g){
    g.bugs.forEach(b=>{
      if(b.hit)return;
      const t=g.t*(2.5+g.level*.34)+b.phase;
      b.x=b.cx+sin(t)*17;b.y=b.cy+cos(t*1.6)*13
    })
  },
  input(g,e,x,y){
    if(!isDown(e))return;
    let pick=null,dist=47;
    for(const b of g.bugs){
      const r=hypot(x-b.x,y-b.y);if(!b.hit&&r<dist){pick=b;dist=r}
    }
    if(!pick)return;
    pick.hit=true;pick.time=g.t;
    if(!pick.isAnt){g.finish(false);band.sound('oops');return}
    g.left--;band.sound('pop');
    if(!g.left){g.finish(true);g.burst(x,y)}
  },
  draw(g){
    const t=g.t+g.after;
    for(let j=0;j<12;j++)dot(sin(j*32.1)*162,cos(j*13.64)*96,3+j%3,'#e4a054',1.4,'#b66035');
    for(const b of g.bugs){
      if(b.hit){
        const k=ease((t-b.time)*5);
        if(!b.isAnt){star(b.x,b.y,44,RED,9,.66,3);txt('!',b.x,b.y,45,MILK,'Titan',40,4)}
        else{
          star(b.x,b.y,38-k*21,GOLD,8,.57,2.5);
          if(k<1)ant(b.x+20*k,b.y-75*k,1-k,9*k,t)
        }
      }else{
        oval(b.x+3,b.y+5,30,32,'#30715a40');
        (b.isAnt?ant:ladybug)(b.x,b.y,1.08,sin(t*3+b.phase)*.43,t)
      }
    }
  }
});

function donut(x,y,s,a,t,mood){
  place(x,y,s,a);
  dot(0,3,34,'#ba5029',4);dot(0,-1,33,'#ffa03a',2.5);
  path('M-30 -5 Q-30 -24 -16 -24 Q-8 -40 8 -28 Q28 -34 30 -10 Q37 -5 29 4 Q30 22 18 20 Q3 35 -8 23 Q-27 28 -27 10 Q-36 3 -30 -5Z','#ff81b7',2.4);
  dot(0,-5,10,'#a63328',2.3);dot(0,-3,8,'#783236');
  for(let j=0;j<12;j++){
    const a=j*TAU/12,u=cos(a)*24,v=sin(a)*22-4;
    line(u-1,v-2,u+2,v+1,3,[GOLD,MILK,MINT][j%3])
  }
  face(0,12,.51,mood,t);pop()
}
function mug(x,y,s,t,ok){
  place(x,y,s);
  oval(0,39,64,8,'#5e2c3345');
  oval(43,0,21,21,MILK,4);oval(43,0,11,11,'#ffd693',3);
  path('M-47 -25 V7 Q-45 39 0 39 Q45 39 47 7 L47 -25Z','#61cca6',4);
  path('M-42 -24 V8 Q-37 35 9 33 Q34 31 36 0 V-20Z',MINT);
  oval(0,-25,47,13,MILK,4);oval(0,-23,39,8,'#633342');
  oval(-4,-23,24,5,'#9e5535');oval(0,-22,13,3,'#f0ba7d');
  face(0,6,.75,ok?'joy':'grin',t);pop()
}
addGame({
  id:'dunk',scene:'bakery',name:'Dough or Die',call:'DUNK IT!',hint:'Flick toward the coffee',
  colors:['#ffd381','#fc9767'],seconds:4.15,yes:'SPLASH!',no:'DRY AS A BONE!',
  init(g){
    g.target=(61+g.rand()*38)*(g.rand()<.5?-1:1);g.from=null;g.aim=0;g.thrown=false;g.rise=0
  },
  input(g,e,x,y){
    if(isDown(e)){g.from={x,y};return}
    if(!g.from||e==='cancel'){g.from=null;return}
    const up=g.from.y-y;
    g.rise=up;g.aim=clamp((x-g.from.x)*128/max(14,up),-171,171);
    if(e==='up'){
      g.from=null;
      if(up<28)return;
      g.thrown=true;
      const ok=abs(g.aim-g.target)<max(37,53-g.level*2.4);
      g.finish(ok,abs(g.aim-g.target)<10?'SWISH!':null);
      band.sound(ok?'dunk':'whoosh')
    }
  },
  draw(g){
    const t=g.t+g.after,z=g.thrown?clamp(g.after*2.45):0,side=Math.sign(g.target);
    mug(g.target,-34,1,t,g.result&&z>.72);
    if(!g.thrown){
      const guide=g.from&&g.rise>10?g.aim:g.target;
      for(let i=0;i<5;i++){
        const p=.27+.1*i+.025*sin(t*7);
        dot(guide*p,68-128*p,3.75,MILK,1.6,INK)
      }
      arrow(guide*.64,-12,.97,atan2(-128,guide),GOLD);
      oval(0,99,35,6,'#81402a4f')
    }
    if(!g.result||z<.91){
      const miss=g.thrown&&!g.result?max(0,g.after-.41):0;
      donut(g.aim*z+(g.thrown?0:sin(t*3)*2),68-128*z-42*4*z*(1-z)+miss*278,
        1-.32*z,side*(z*TAU+.15*sin(5*t)),t,g.thrown?'panic':'grin')
    }
    if(g.result&&z>.65){
      for(let j=-3;j<=3;j++){
        const p=clamp((g.after-.25)*1.8);
        drop(g.target+j*(7+p*18),-58-182*p*(1-p)+5*abs(j),.66,-j*.28,'#9a5427')
      }
    }
  }
});
function tomato(x,y,s,a,t,mood){
  place(x,y,s,a);oval(0,3,45,41,'#ce2746',3.7);oval(-4,0,39,37,'#ff5145');
  oval(-22,-18,10,5,'#ff9c6e',0,INK,-.6);
  path('M-34 -31 L-13 -36 L-20 -47 L-4 -41 L5 -50 L10 -40 L29 -42 L19 -33 L33 -26 L7 -28 L-5 -21 L-12 -29Z','#83d64d',3);
  face(0,5,.94,mood,t);pop()
}
function swordSnack(g,x,y,j,z,t){
  const sprites=[tomato,dill,egg],fn=sprites[j%3],k=g.moves[j],angle=k*PI/2;
  if(z>=1)return;
  for(let side of [-1,1]){
    place(x,y,1,angle);
    place(0,side*68*z,1,side*z*.72);
    clipBox(0,side*58,165,116);
    fn(0,0,1.18,-angle,t,z?'panic':'shock');pop();pop()
  }
  if(z>0&&z<.8){
    place(x,y,1,angle);
    path('M-139 0 Q-52 -9 0 -6 L144 0 Q0 13 -139 0Z',MILK);
    pop()
  }
}
addGame({
  id:'chop',scene:'cabaret',name:'Chop Chop',call:'SLICE!',hint:'Swipe with each arrow',
  colors:['#ce325c','#fa8166'],seconds:5.3,yes:'CHOP CHOP!',no:'WRONG WAY!',
  init(g){
    g.moves=[];g.cut=0;g.last=-1;g.origin=null;
    for(let j=0;j<3;j++){
      let d=floor(g.rand()*4);if(j&&g.moves[j-1]===d)d=(d+1)%4;g.moves.push(d)
    }
  },
  input(g,e,x,y){
    if(isDown(e)){g.origin={x,y};return}
    if(!g.origin||e==='cancel'){g.origin=null;return}
    const dx=x-g.origin.x,dy=y-g.origin.y,d=hypot(dx,dy);
    if(d<41)return;
    const dir=g.moves[g.cut]*PI/2;
    g.origin=null;
    if((cos(dir)*dx+sin(dir)*dy)/d<.625){g.finish(false);band.sound('oops');return}
    g.last=g.t;g.cut++;band.sound('slice',g.cut);
    if(g.cut===g.moves.length){g.finish(true);g.burst(0,1)}
  },
  draw(g){
    const t=g.t+g.after,z=clamp((t-g.last)*4.55);
    if(g.cut&&z<1)swordSnack(g,-24,0,g.cut-1,z,t);
    if(g.cut<g.moves.length){
      place(-24,0,.4+.6*backOut(clamp(z*1.3)));
      swordSnack(g,0,0,g.cut,0,t);
      const a=g.moves[g.cut]*PI/2;
      place(0,0,1,a);
      for(let i=-3;i<3;i++)dot(i*19,0,4.3,GOLD,2.3);
      arrow(65+6*sin(t*9),0,1.74,0,GOLD);pop();pop()
    }
    for(let i=0;i<g.moves.length;i++){
      const x=121,y=(i-1)*56;dot(x,y,21,i<g.cut?MINT:i===g.cut?GOLD:MILK,3.2);
      if(i<g.cut){line(x-8,y,x-2,y+6,4.5);line(x-2,y+6,x+8,y-7,4.5)}
      else arrow(x,y,.71,g.moves[i]*PI/2,INK)
    }
  }
});
function worm(x,y,s,a,t,mood){
  place(x,y,s,a);
  for(let k of [-1,1]){line(k*9,-16,k*15,-29,3);dot(k*15,-29,4,GOLD,2.5)}
  dot(0,0,25,'#6bc839',3.6);dot(-3,-3,21,'#c7ec4a');
  face(0,-2,.64,mood,t);pop()
}
function apple(x,y,s,a){
  place(x,y,s,a);
  path('M-4 -23 C-28 -39 -43 -10 -28 13 Q-18 33 -3 25 Q10 34 24 15 C43 -14 25 -36 -4 -23Z','#f53c50',3.5);
  path('M-4 -22 Q-3 -35 5 -42',null,5);
  path('M0 -28 Q5 -44 24 -40 Q19 -23 0 -28Z','#8bd345',3);
  oval(-14,-10,5,9,'#ffa085',0,INK,.54);pop()
}
function segmentDistance(x,y,a,b){
  const dx=b.x-a.x,dy=b.y-a.y;
  const p=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1));
  return hypot(x-a.x-dx*p,y-a.y-dy*p)
}
addGame({
  id:'worm',scene:'outdoors',name:'Worm Express',call:'FEED HIM!',hint:'Drag through 1, 2, then apple',
  colors:['#5ec3fb','#a4eccb'],seconds:4.95,yes:'CORE MEMORY!',no:'HUNGRY WORM!',
  init(g){
    const k=g.rand()<.5?-1:1,j=g.rand()<.5?-1:1;
    g.dots=[{x:-123*k,y:50*j},{x:-54*k,y:-62*j},{x:45*k,y:63*j},{x:128*k,y:-41*j}];
    g.index=1;g.held=false;g.tip=g.dots[0];g.trail=[g.tip]
  },
  input(g,e,x,y){
    const next=g.dots[g.index];
    if(isDown(e)){g.held=hypot(x-g.tip.x,y-g.tip.y)<58;return}
    if(!g.held)return;
    if(e==='cancel'){g.held=false;return}
    const pt={x:clamp(x,-162,162),y:clamp(y,-100,100)};
    if(segmentDistance(next.x,next.y,g.tip,pt)<41){
      g.index++;band.sound('bubble',g.index*2);
      if(g.index===g.dots.length){g.tip=next;g.finish(true);band.sound('chomp');g.burst(next.x,next.y);return}
    }
    if(hypot(pt.x-g.tip.x,pt.y-g.tip.y)>3){
      g.trail.push(pt);if(g.trail.length>120)g.trail.shift();g.tip=pt
    }
    if(e==='up')g.held=false
  },
  draw(g){
    const t=g.t+g.after;
    for(let i=1;i<4;i++){
      const p=g.dots[i-1],q=g.dots[i];
      if(i<g.index)continue;
      for(let j=1;j<6;j++)dot(lerp(p.x,q.x,j/6),lerp(p.y,q.y,j/6),4,MILK,1.8)
    }
    const last=g.dots[3];
    if(!g.result)apple(last.x,last.y,1.04,.085*sin(t*5));
    let tail=g.tip,dist=0;
    for(let j=g.trail.length-1;j>=0;j--){
      const p=g.trail[j];if(hypot(p.x-tail.x,p.y-tail.y)<15)continue;
      dot(p.x,p.y,max(5,17-dist*.91),'#aee544',2.8);tail=p;dist++;if(dist>10)break
    }
    for(let i=1;i<=2;i++){
      const p=g.dots[i],live=i===g.index;
      if(i<g.index){star(p.x,p.y,17,GOLD,5,.56,2.7);continue}
      dot(p.x,p.y,live?27+3*sin(t*7):24,live?GOLD:MILK,3.4);
      txt(''+i,p.x,p.y,29,INK,'Titan')
    }
    worm(g.tip.x,g.tip.y,1.14,.12*sin(t*8),t,g.result?'joy':'grin');
    if(!g.held&&g.index===1)glove(g.tip.x+24,g.tip.y+26+5*sin(t*7),.81,-.48)
  }
});

function spaceCow(x,y,s,a,t,mood){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,k,0,1);path('M26 -19 Q34 -54 40 -45 Q38 -36 42 -23 L40 -12Z',GOLD,3.4);
    oval(41,-11,16,11,MILK,3.8,INK,.46);oval(42,-12,9,5,'#ff9b9a',0,INK,.43);
    box(25,34,16,25,6,'#51415d',3.4);pop()
  }
  box(0,-1,84,75,32,MILK,4.5);
  path('M8 -36 Q37 -36 39 -7 Q21 -12 11 3 Q-5 -17 8 -36Z','#574864');
  face(0,-5,.99,mood,t);
  oval(0,22,38,19,'#ff9eaa',3.6);
  for(let k of [-1,1])oval(k*14,19,5,6,'#ac485e');
  path('M-6 30 Q0 33 6 30',null,2.4);
  pop()
}
function saucer(x,y,s,a,t,hit=false){
  place(x,y,s,a);
  oval(0,-7,43,43,'#7defff',4.1);path('M-32 -23 Q-28 -37 -15 -39',null,5,MILK);
  oval(0,-18,29,23,'#b4fa4a',3.5);
  for(let k of [-1,1]){
    if(hit){star(k*12,-17,9,GOLD,5,.54,2.5)}
    else{oval(k*13,-18,7,10,INK,0,INK,k*.58);dot(k*13-1,-21,2.3,'white')}
  }
  path('M-6 -8 Q1 -4 7 -8',null,3);
  oval(0,19,45,15,'#4e3a8a',3.7);oval(0,8,73,19,'#b091fd',4.2);
  path('M-62 3 Q0 16 62 3',null,3,'#6c43ad');
  for(let i=-2;i<3;i++)dot(i*25,15-i*i*1.4,5.3,cos(t*8+i)>0?GOLD:MINT,2.1);
  pop()
}
addGame({
  id:'moo',boss:true,scene:'space',name:'UFO Moo',call:'BREAK FREE!',hint:'Rub left and right',
  colors:['#342992','#9f52bb'],seconds:7.8,yes:'BACK TO MOO!',no:'ABDUCTED!',
  init(g){
    g.x=0;g.rub=0;g.old=null;g.phase=g.rand()*TAU;g.ready=-1;g.shot=false;g.duration=4.65;
    g.need=396+g.rank*49;g.width=49-2*g.rank;g.shield=g.rank>=2;g.broken=-1
  },
  update(g){
    g.x=sin(g.t*(2.04+.112*g.rank)+g.phase)*(79+4*g.rank);
    if(g.ready<0&&g.t>=4.65)g.finish(false)
  },
  input(g,e,x){
    if(g.ready>=0){
      if(isDown(e)&&g.t-g.ready>.22){
        const ok=abs(g.x)<g.width;
        if(ok&&g.shield){
          g.shield=false;g.broken=g.ready=g.t;g.call='ONCE MORE!';g.hint='Shield down • Hit the UFO again';
          g.burst(g.x,-46);band.sound('ice');return
        }
        g.shot=true;
        g.finish(ok);band.sound(ok?'launch':'oops');if(ok)g.burst(0,-44)
      }
      return
    }
    if(e==='up'||e==='cancel'){g.old=null;return}
    const here=clamp(x,-146,146);
    if(g.old!==null&&!isDown(e)){
      const prior=g.rub;g.rub+=abs(here-g.old);
      if(floor(g.rub/55)!==floor(prior/55))band.sound('zap',floor(g.rub/55));
      if(g.rub>g.need){
        g.ready=g.t;g.duration=this.seconds;g.call=g.shield?'BREAK THE SHIELD!':'FIRE BACK!';g.hint='Tap when the UFO lines up';band.sound('sparkle')
      }
    }
    g.old=here
  },
  draw(g){
    const t=g.t+g.after,aim=g.ready>=0,ready=abs(g.x)<g.width&&t-g.ready>.22,shot=g.shot?clamp(g.after*3.7):0;
    if(!aim){
      place(g.x,-47);
      path('M-22 0 L-53 153 H53 L22 0Z','#a7ff987a');
      for(let i=0;i<5;i++){
        const y=145-(g.t*75+i*28)%135;
        oval(0,y,22+y*.19,4,null,2,'#ecffffa3')
      }
      pop()
    }else if(!g.shot){
      for(let j=0;j<6;j++)dot(0,-3+j*12,3.4,ready?GOLD:MILK);
      box(0,-60,105,86,19,ready?'#92fa6a77':null,4,ready?GOLD:'#fff7');
      arrow(0,14,1.07,-PI/2,ready?GOLD:MILK)
    }
    const crash=g.result?ease((g.after-.21)*2.2):0;
    if(g.shield){
      oval(g.x,-48,84,57,'#64fbff52',4,'#4bffe5');
      oval(g.x,-48,78,52,null,2,MILK)
    }
    if(t-g.broken<.35){
      const p=clamp((t-g.broken)/.35);
      line(0,34,0,-49,14*(1-p),GOLD);
      for(let j=0;j<11;j++)spark(97*cos(j*.57),-44+53*sin(j*.57),12*(1-p),MINT)
    }
    saucer(g.x+crash*143,-57-crash*115,1,.08*sin(t*7)+crash*6,t,!!g.result);
    const y=aim?65-(g.result?124:239)*shot:64-clamp(t/4.65)*98;
    if(crash<.9){
      const cx=aim?0:g.x+sin(t*23)*min(10,g.rub*.05);
      spaceCow(cx,y,.84*(1-crash),.12*sin(t*5)+shot*6,t,aim?'mad':'panic')
    }
    if(!aim&&g.result===null){
      for(const k of [-1,1])arrow(k*(125+sin(t*9)*8),36,1.2,k<0?PI:0,GOLD);
      box(0,104,181,13,7,INK);const f=clamp(g.rub/g.need);
      if(f)box((f-1)*87,104,174*f,7,4,GOLD)
    }
    if(aim&&ready&&!g.shot)goCue(-105,15,'FIRE!',GOLD);
    if(crash>.15)star(0,-44,52*(1-crash),GOLD,12,.47,3.3,INK,t*5)
  }
});
