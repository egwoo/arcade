'use strict';
// Each player gets a fresh state and the same random stream. World origin is the middle of the stage.
const games=[];
function addGame(game){games.push(game)}
function isDown(e){return e==='down'}
function goCue(x,y,label,color=GOLD){
  box(x,y,112,32,13,INK);txt(label,x,y,21,color,'Lilita',103)
}
function drop(x,y,s,a=0,col=SKY){
  place(x,y,s,a);
  path('M0 -12 C-4 -5 -13 6 -3 10 Q4 13 7 6 Q9 2 0 -12Z',col,2.5);
  oval(-3,4,1.5,3,'white');pop()
}
function butter(x,y,a=0,s=1){
  place(x,y,s,a);
  path('M-22 -7 L-10 -16 L22 -11 L22 8 L10 16 L-22 11Z','#ffaf22',3);
  path('M-21 -7 L-10 -15 L21 -10 L10 -2Z','#fff492',1.8);
  path('M-21 -6 L10 -2 L10 15 L-21 10Z',GOLD,1.8);
  oval(-13,1,2,3,INK);oval(0,3,2,3,INK);path('M-10 5 Q-7 9 -4 6',null,1.8);pop()
}
function fly(x,y,s,t,a=0){
  place(x,y,s,a);
  for(let k of [-1,1]){oval(k*19,-13,10,19,'#eaffff',2.5,INK,k*(.76+.38*sin(t*70)))}
  oval(0,4,15,18,'#433059',3);line(-11,14,11,14,3,MINT);
  for(let k of [-1,1]){
    dot(k*8,-4,9,MILK,2.6);dot(k*8+1,-3,4,INK);line(k*12,9,k*21,14,2.8)
  }
  pop()
}
addGame({
  id:'pluck',timeout:'STILL IN THERE!',name:'Nose Job',call:'PLUCK IT!',hint:'Swipe down',colors:['#ff9d60','#ff5972'],seconds:3.45,
  yes:'SNOT BAD!',no:'STILL IN THERE!',
  init(g){g.pull=0;g.y=0},
  input(g,e,x,y){
    if(isDown(e)){g.y=y;g.start=g.pull}
    if(e==='move'||e==='up'){
      g.pull=clamp(g.start+y-g.y,0,70);
      if(g.pull>=61){g.finish(true);band.sound('pluck');g.burst(0,4)}
    }
    if(e==='up'||e==='cancel')g.pull=0
  },
  draw(g){
    const t=g.t+g.after,s=g.pull/70,z=g.result?ease(g.after*7):0;
    place(0,-25-z*5,1+.085*z,0,1+.06*s-.13*z);
    // A face seen through an extremely unflattering lens.
    for(let k of [-1,1]){
      oval(k*69,-22,39,45,'white',4.6);
      if(!g.result){
        oval(k*57,-11+5*s,12,19,INK);dot(k*57-4,-17+5*s,4,'white');
        place(k*68,-71,k,k*.14+(s*.25*k),1);path('M-24 2 Q0 -10 20 -1',null,8);pop()
      }else{
        place(k*69,-24,k,0,1);path('M16 -12 L-11 0 L16 13',null,6);pop();
        drop(k*(102+z*32),-6+g.after*68,1.25,k*.76)
      }
      oval(k*100,17,24,12,'#f73a5f88');for(let i=-1;i<=1;i++)dot(k*108+i*10,15+5*(i%2),2.2,'#b83854')
    }
    path('M-34 -44 Q-40 -28 -41 -17 C-94 -23 -80 44 -39 27 C-24 52 26 52 40 27 C84 44 93 -22 40 -17 Q37 -36 32 -44',shade(-44,42,'#ffb582','#f45559'),5);
    path('M-22 -19 Q-26 -3 -17 4',null,8,'#ffdfb3');dot(-8,9,3.8,'#ffdfb3');
    oval(-44,17,14,8,INK,0,INK,.25);oval(39,17,16,9,INK,0,INK,-.25);
    if(g.result){
      oval(0,57,27,20,INK);oval(0,65,16,7,RED);
      for(let i=0;i<7;i++)drop(39+sin(i*7)*g.after*179,23+g.after*(87+i*36),.5+i*.07,i-.4,'#aaf752')
    }
    pop();
    place(37+sin(t*4)*3,-9+(g.result?g.after*260:0),1,g.result?g.after*6:0,1+s*.81);
    path('M0 0 Q-10 14 0 25 T-3 48 Q-8 58 -1 67',null,6);pop();
    if(!g.result&&s<.1){
      arrow(-47,54+10*sin(7*t),1.15,PI/2,GOLD);glove(51,53+22*wave(t,1.3),.95,-.53)
    }
  }
});
addGame({
  id:'soda',timeout:'TOTALLY FLAT!',scene:'sky',name:'Burp Drive',call:'SHAKE IT!',hint:'Tap fast anywhere',colors:['#85effc','#5296ff'],seconds:3.75,
  yes:'BURP SPEED!',no:'TOTALLY FLAT',
  init(g){g.hits=0;g.last=-2;g.goal=7+min(3,floor(g.level/2))},
  input(g,e){
    if(!isDown(e))return;
    g.hits++;g.last=g.t;band.sound('squeak',g.hits);
    if(g.hits>=g.goal){g.finish(true);band.sound('fizz');g.burst(0,-47)}
  },
  draw(g){
    const t=g.t+g.after,u=g.hits/g.goal,b=clamp(1-(t-g.last)*5),rocket=g.result?pow(min(1,g.after*1.8),2):0;
    for(let i=0;i<16;i++){
      const x=sin(i*3.5)*150,y=113-(i*37+t*(12+i*3+u*50))%220;
      dot(x,y,3+i%7,'#ffffff42',1.6,'#ffffffad')
    }
    oval(0,80,56-rocket*30,9,'#37206742');
    place(sin(t*56)*b*10,-4+sin(t*4)*3-rocket*245,1+.08*b,sin(67*t)*b*.3,1-b*.07);
    if(g.result){
      path('M-23 53 Q-46 99 -25 196 L-9 165 L0 250 L13 164 L30 196 Q47 96 22 53Z',MILK,3);
      path('M-12 54 L0 148 L15 54Z',GOLD)
    }
    path('M-33 -66 Q-33 -54 -42 -49 L-42 51 Q-31 56 -31 62 L31 62 Q31 56 42 51 L42 -49 Q33 -54 33 -66Z','#bdd8ed',4.5);
    box(0,-1,83,106,10,'#ec2749',3);
    path('M-39 -39 Q-8 -24 40 -44 L40 -2 Q20 29 -39 27Z','#ff5a49');
    path('M-28 -47 L-28 -30 M-28 -23 L-28 -20',null,5,'#ffac89');
    box(0,-66,76,9,4,MILK,3.5);box(0,63,74,9,4,'#e1f3ff',3.5);
    if(!g.result)box(10,-73,25,7,3,'#a1cada',3);
    else{place(10+g.after*142,-73-g.after*95,1,g.after*12);box(0,0,25,8,3,MILK,3);pop()}
    face(0,-6,1.07,g.result?'joy':u>.5?'panic':'o',t);
    shout('BURP',0,34,18,GOLD,70,-.12);
    pop();
    for(let i=0;i<g.goal;i++)box((i-(g.goal-1)/2)*18,99,14,11,4,i<g.hits?GOLD:MILK,2.8);
    if(!g.hits){glove(82,39,1+.14*sin(t*12),-.55);star(63,16,8+sin(t*11)*5,GOLD,6,.48,2)}
    if(g.result)shout('BRRRAAP!',0,15,37,GOLD,292,-.16)
  }
});
addGame({
  id:'fly',timeout:'IT LIVES!',scene:'bakery',name:'Uninvited Guest',call:'SWAT IT!',hint:'Tap when it lands',colors:['#ffde72','#ff9554'],seconds:3.85,
  yes:'FLY PIE!',no:'IT LIVES!',
  init(g){g.land=1.15+g.rand()*1.07;g.arm=false},
  update(g){if(g.t>=g.land&&!g.arm){g.arm=true;if(!g.i)band.sound('tick',2)}},
  input(g,e){
    if(!isDown(e))return;
    band.sound('slap');g.finish(g.t>=g.land,g.t<g.land?'TOO SOON!':null);
    if(g.result)g.burst(0,-8)
  },
  draw(g){
    const t=g.t+g.after,remain=max(0,g.land-g.t),on=remain===0;
    const x=sin(g.t*6)*109*min(1,remain*3),y=-12-(43+27*sin(g.t*8))*min(1,remain*3);
    oval(0,86,128,18,'#62234534');oval(0,75,127,17,'#b6d5fa',4);oval(0,71,127,16,MILK,3);
    place(0,5+13*ease(g.after*7),1,0,1-.26*ease(g.after*7));
    box(0,38,167,64,17,'#c06041',4);
    box(0,43,166,15,5,'#ffbdd2',3);
    path('M-91 23 L-86 9 Q-82 -7 -68 -7 L68 -7 Q84 -5 89 13 C100 41 59 22 55 38 Q43 62 28 29 Q24 22 4 25 Q-23 30 -33 22 Q-43 17 -52 29 C-78 53 -63 29 -91 23Z',MILK,4.3);
    for(let i=-3;i<=3;i++)line(i*21,6+(i%2)*5,i*21+5,10+(i%2)*5,4,[RED,MINT,'#ab72f9'][abs(i)%3]);
    face(0,42,.76,g.result===null?'smug':'shock',t);pop();
    if(!g.result)fly(x,y,1,t,on?0:cos(t*8)*.45);
    if(!remain&&g.result===null){
      star(0,-67,52,GOLD,12,.79,3,INK,t*.3);shout('NOW!',0,-66,28,MILK,89,-.1);
      for(let k of [-1,1])arrow(k*55,-12,1,k<0?0:PI,RED)
    }
    if(g.result===null&&remain>0){place(-110,43,.76,-.12);goCue(0,0,'WAIT...',MILK);pop()}
    if(g.result!==null){
      place(0,-159+ease(g.after*12)*156,1,.08);
      box(0,-70,37,114,16,'#fb9770',4);fist(0,-18,2.96,PI/2);pop()
    }
  }
});
addGame({
  id:'find',scene:'blanket',name:'Frank in Hiding',call:'FIND FRANK!',hint:'Tap the hot dog',colors:['#b3fb86','#42dca9'],seconds:3.25,
  yes:'DOG SPOTTED!',no:'WRONG SNACK!',
  init(g){
    g.cols=g.level>1?4:3;g.pos=floor(g.rand()*g.cols*2);g.hit=-1;
    g.items=Array.from({length:g.cols*2},(_,i)=>({
      x:(i%g.cols-(g.cols-1)/2)*(322/g.cols),y:floor(i/g.cols)*105-49,
      a:g.rand()*.44-.22,fn:i===g.pos?frank:[egg,dill,toast][floor(g.rand()*3)]
    }))
  },
  input(g,e,x,y){
    if(!isDown(e))return;
    const i=g.items.findIndex(o=>abs(o.x-x)<155/g.cols&&abs(o.y-y)<52);
    if(i!==-1){g.hit=i;g.finish(i===g.pos);band.sound(i===g.pos?'boing':'oops');g.burst(g.items[i].x,g.items[i].y)}
  },
  draw(g){
    const t=g.t+g.after;
    for(const [i,o] of g.items.entries()){
      const show=i===g.pos&&g.result!==null,f=g.hit===i;
      place(o.x,o.y+2*sin(i+t*6),g.cols===4?.84:1);
      if(show)star(0,0,57,GOLD,11,.87,3,INK,t*.4);
      else{oval(0,5,43,42,'#14665b4d');dot(0,0,43,MILK,3.4)}
      if(!show&&!f&&g.result!==null)alpha(.47);
      o.fn(0,1,(o.fn===egg?.82:.74)*(show?1.2:1),o.a+.09*sin(t*6+i),t+i,f&&!show?'dead':show?'joy':i%2?'smug':'grin');
      if(f&&!show){line(-29,-30,28,30,9,RED);line(-29,30,28,-30,9,RED)}
      pop()
    }
  }
});
addGame({
  id:'toast',scene:'kitchen',name:'Butter Fingers',call:'CATCH IT!',hint:'Slide the toast sideways',duelHint:'Slide under it first',colors:['#ffd1e9','#bd8aff'],seconds:3.8,
  yes:'BUTTER HALF!',no:'FLOOR BUTTER!',
  init(g){
    g.x=0;g.fall=(64+g.rand()*64)*(g.rand()<.5?-1:1);g.time=2.12;g.duration=g.time;g.lock=false;g.alignedAt=Infinity
  },
  update(g){
    if(g.t>=g.time){
      const ok=abs(g.x-g.fall)<=46;g.finish(ok);band.sound(ok?'boing':'slap');
      if(ok){g.finishedAt=g.alignedAt;g.burst(g.x,18)}
    }
  },
  input(g,e,x){
    if(e==='cancel')return;
    g.x=clamp(x,-134,134);g.lock=true;
    g.alignedAt=abs(g.x-g.fall)<=46?min(g.alignedAt,g.contactTime??playTime):Infinity
  },
  draw(g){
    const t=g.t+g.after,u=clamp(g.t/g.time),z=g.after;
    for(let i=-3;i<=3;i++)spark(i*52,-18+sin(t*3+i)*32,5+sin(t*4+i)*3);
    oval(g.x,101,52,7,'#76296749');
    if(g.result===null){
      for(let i=0;i<6;i++)dot(g.fall,-62+i*23,3,'#fff6dcad');
      oval(g.fall,93,30,6,'#6544aa55');
      if(!g.lock){for(let k of [-1,1])arrow(k*(63+sin(t*8)*5),73,.8,k<0?PI:0,GOLD)}
    }
    toast(g.x,60+4*sin(t*6)+10*sin(min(1,z*6)*PI),1.03,.06*sin(t*4),t,g.result?'joy':g.result===false?'dead':'shock');
    if(g.result){box(g.x,20,47,10,5,GOLD,2.3);butter(g.x,10,0,1.04)}
    else butter(g.fall,-86+104*(.39*u+.61*u*u)+min(81,z*243),t*2.8,1.21)
  }
});
addGame({
  id:'puff',scene:'ocean',name:'Puffer Problems',call:'PUFF UP!',hint:'Hold, release in green',colors:['#59e2f8','#3975dd'],seconds:4.1,
  yes:'PUFF PERFECT!',no:'DEFLATED!',
  init(g){g.start=null;g.size=0;g.target=.51+g.rand()*.17;g.band=max(.187,.285-g.level*.015)},
  update(g){
    if(g.start===null)return;
    g.size=(g.t-g.start)/2.06;
    if(g.size>1){band.sound('pop');g.finish(false,'KABOOM!');g.burst(0,0)}
  },
  input(g,e){
    if(isDown(e)){g.start=g.t;band.sound('squeak',2)}
    if(e==='up'&&g.start!==null){
      const ok=g.size>=g.target&&g.size<=g.target+g.band;
      g.finish(ok,ok?null:g.size<g.target?'TOO TINY!':'TOO BIG!');
      band.sound(ok?'boing':'raspberry')
    }
    if(e==='cancel'){g.start=null;g.size=0}
  },
  draw(g){
    const t=g.t+g.after;
    for(let i=0;i<12;i++)dot(sin(i*13+1)*157,108-(i*38+t*(24+i*2))%216,3+i%6,'#ffffff26',1.6,'#ffffff92');
    const r=35+g.size*54;
    place(0,-15+3*sin(t*4),max(.2,r/55*(g.result===false?1-.65*ease(g.after*5):1)),sin(t*7)*.05);
    for(let k of [-1,1]){
      place(k*45,8,k,0,1);path('M0 3 Q27 -27 26 -4 Q26 22 1 19Z','#ffa321',3.5);path('M8 7 L19 3',null,3);pop()
    }
    star(0,0,67,'#ffb72c',13,.78,3.5);dot(0,0,53,GOLD,3);
    oval(0,22,44,30,'#fff5c4');arcCheek();
    face(0,0,1.33,g.result?'joy':g.result===false?'dead':g.size>.75?'panic':'o',t);
    pop();
    box(0,89,278,24,12,INK);box(0,89,268,16,8,'#ff6b53');
    const start=-132+264*g.target;
    box(start+132*g.band,89,264*g.band,20,4,'#56fb70',2);
    for(let j=0;j<3;j++)line(start+10+j*13,94,start+15+j*13,84,3,'#26c767');
    box(-132+264*clamp(g.size),89,12,35,5,MILK,3.3);
    if(g.start===null)glove(88,34+sin(t*8)*5,1,-.5);
    if(g.result===null&&g.size>=g.target&&g.size<=g.target+g.band)goCue(0,48,'LET GO!','#88ff91');
    function arcCheek(){oval(-28,-31,10,5,MILK,0,INK,-.7)}
  }
});

function whirlArrow(a,r){
  place(0,-3,1,a);
  for(const [color,w] of [[INK,11],[GOLD,6]]){
    c.beginPath();c.arc(0,0,r,-1.26,-.07);finish(null,w,color)
  }
  arrow(r,-1,.91,PI/2,GOLD);pop()
}
addGame({
  id:'flush',timeout:'STILL FLOATS!',scene:'bath',name:'Royal Flush',call:'FLUSH IT!',hint:'Spin a finger in circles',
  colors:['#b0dfea','#7eb2d8'],seconds:4.45,yes:'BYE, TURD!',no:'STILL FLOATS!',
  init(g){g.last=null;g.turn=0;g.sign=0;g.goal=(1.08+g.level*.07)*TAU;g.x=g.y=0},
  input(g,e,x,y){
    if(e==='up'||e==='cancel'||hypot(x,y)<15){g.last=null;return}
    const a=atan2(y,x);
    if(g.last!==null&&!isDown(e)){
      const d=atan2(sin(a-g.last),cos(a-g.last));
      if(abs(d)<1.4){
        if(!g.sign&&abs(d)>.012)g.sign=Math.sign(d);
        const old=g.turn;g.turn=max(0,g.turn+d*(g.sign||1));
        if(g.turn<.025)g.sign=0;
        if(floor(g.turn*1.8)>floor(old*1.8))band.sound('bubble',floor(g.turn));
        if(g.turn>=g.goal){g.finish(true);band.sound('flush');g.burst(0,0)}
      }
    }
    g.x=x;g.y=y;g.last=a
  },
  draw(g){
    const t=g.t+g.after,z=clamp(g.turn/g.goal),end=g.result?ease(g.after*1.7):0;
    box(0,-73,157,55,17,'#eff8ff',4);box(0,-85,121,10,4,'#9dc3d2',2.6);
    oval(0,2,103,101,'#8db8d2',4);oval(0,-4,104,99,MILK,4);
    oval(0,-3,83,78,'#478ed8',3);oval(0,1,81,74,'#62cfe9');
    place(0,-3,1,(g.sign||1)*(t*.69+g.turn*.9+end*11));
    for(let j=0;j<4;j++){
      c.rotate(PI/2);
      path('M13 -63 Q57 -55 48 -9 Q45 -37 13 -44 Q-6 -49 -16 -39 Q-13 -59 13 -63Z','#b2f6ff');
      dot(57,4,5,'#c8ffff');dot(61,16,2.5,MILK)
    }pop();
    if(g.turn>0){
      c.beginPath();c.arc(0,-3,89,-PI/2,-PI/2+TAU*z);finish(null,8,'#08c982')
    }
    const a=g.turn*(g.sign||1)+t*.4;
    poop(20*z*cos(a)*(1-end),15*z*sin(a)+4*cos(t*4),1.02*(1-end)+.001,a*.47+end*14,t,g.result===true||z>.4?'panic':'smug');
    if(z<.24&&g.result===null){whirlArrow(t*3.3,86);whirlArrow(t*3.3+PI,86)}
    if(end>.45)for(let i=0;i<5;i++)soapBubble(sin(i*8+t)*53,20-91*g.after+i*7,6+i*1.7);
    if(g.result===false){crown(10,-58,1,-.15);for(let k of [-1,1])fist(k*58,-5,1.24,k*.25)}
  }
});
addGame({
  id:'brush',timeout:'CAVITIES!',scene:'bath',name:'Plaque Attack',call:'BRUSH!',hint:'Rub left and right',
  colors:['#54cab4','#4aafb4'],seconds:4.2,yes:'MINTY FRESH!',no:'YELLOW FELLOW!',
  init(g){g.x=0;g.old=null;g.clean=0;g.goal=373+g.level*24;g.foam=[]},
  input(g,e,x){
    x=clamp(x,-128,128);
    if(e==='up'||e==='cancel')g.old=null;
    else{
      if(g.old!==null&&!isDown(e)){
        const dist=abs(x-g.old);g.clean+=dist;
        if(dist>3){g.foam.push({x:x*.65,y:sin(g.clean)*26,t:g.t});if(g.foam.length>28)g.foam.shift()}
        if(floor(g.clean/43)!==floor((g.clean-dist)/43))band.sound('scrub');
        if(g.clean>=g.goal){g.finish(true);band.sound('sparkle');g.burst(0,-28)}
      }
      g.old=x;g.x=x
    }
  },
  draw(g){
    const t=g.t+g.after,u=clamp(g.clean/g.goal);
    tooth(0,-10,1.63,sin(t*7)*.06,t,g.result?'joy':g.result===false?'dead':u>.15?'shock':'squint');
    const smudges=[[-52,-47],[44,-42],[-47,27],[27,40],[12,-63],[5,2],[-17,-67],[59,-12],[-53,-8],[31,18]];
    smudges.forEach(([x,y],i)=>{
      const s=clamp((i+1)/10-u,0,.16)/.16;
      if(s<=0)return;
      place(x,y,s*.73,t*.15+i);
      star(0,0,22,i%2?'#abbb22':'#e7bd2a',8,.7,2.5,'#85852d');
      dot(-6,-2,2.8,INK);dot(6,-2,2.8,INK);path('M-5 5 Q0 12 5 5',null,2.5);pop()
    });
    for(const f of g.foam){
      const q=(t-f.t)*1.85;if(q<1)soapBubble(f.x+sin(f.x)*q*39,f.y-49*q,13*(1-q))
    }
    if(!g.result){
      const x=g.old===null?sin(t*6)*37:g.x*.76;
      place(x,34-.75*u,1,sin(t*11)*.095);
      box(41,22,163,18,9,'#f64f68',3.4);
      box(65,22,69,7,3.5,'#ffadc1');
      for(let i=-3;i<4;i++)box(i*10,1,11,27,4,i%2?MILK:'#82ebff',2.6);
      box(0,20,82,19,9,'#28d4ba',3.2);
      path('M-36 -7 Q-34 -22 -18 -17 Q-8 -34 8 -20 Q24 -24 35 -7Z',MILK,2.8);pop();
      if(g.clean<30)for(const k of [-1,1])arrow(k*(109+6*sin(t*8)),1,1.1,k>0?0:PI,GOLD)
    }else for(let i=0;i<11;i++)spark(100*cos(i*2.4),78*sin(i*2.4),10+6*sin(t*15+i));
    box(0,93,181,12,6,INK);if(u)box(86*(u-1),93,172*u,6,3,GOLD)
  }
});
function bun(x,y,s,a,t,mood){
  place(x,y,s,a);
  path('M-62 12 Q-62 -32 -2 -32 Q62 -32 62 12 Q64 25 51 25 H-52 Q-65 25 -62 12Z','#d56f31',4);
  path('M-58 10 Q-55 -30 0 -29 Q55 -29 58 10 Q58 16 49 16 H-49 Q-58 16 -58 10Z','#ffb649');
  for(let [j,k] of [[-39,-10],[-22,-19],[8,-23],[24,-15],[43,-6],[-15,-9]])oval(j,k,4.5,2,'#fff4b7',0,INK,j*.1);
  face(0,1,.71,mood,t);pop()
}
function patty(x,y,scale=1){
  place(x,y,scale);box(0,19,126,27,14,'#db7d37',4);box(0,13,122,11,5,'#ffb538');
  path('M-62 5 Q-81 -4 -60 -13 H57 Q82 -1 60 5 Q44 23 28 7 Q10 25 -6 7 Q-20 18 -37 7 Q-50 18 -62 5Z','#a5d832',3);
  box(0,-5,135,27,14,'#753523',4);box(-8,-8,108,10,5,'#9b4b24');
  path('M-65 -17 L-35 -7 L-18 -12 L18 -1 L62 -16 L56 -23 L-57 -23Z',GOLD,3.5);
  box(0,-26,126,16,8,'#f43535',3.6);line(-47,-28,37,-28,3,'#ff826c');pop()
}
addGame({
  id:'stack',scene:'bakery',name:'Burger Drop',call:'STACK IT!',hint:'Tap to drop the bun',duelHint:'Tap to drop • Closest wins',
  colors:['#ffb786','#ffd78e'],seconds:3.9,yes:'WELL DONE!',no:'BUN VOYAGE!',
  judge:(a,b)=>round(100*abs(a.error)/106)-round(100*abs(b.error)/106),
  init(g){g.a=1.18+g.rand()*.75+(g.rand()<.5?0:PI);g.x=sin(g.a)*111;g.base=g.rand()*66-33;g.drop=null},
  update(g){g.x=sin(g.a+g.t*3.12)*111},
  input(g,e){
    if(!isDown(e))return;
    g.drop=g.t;g.error=g.x-g.base;
    const hit=abs(g.error)<max(28,48-3*g.level);
    g.finish(hit,abs(g.error)<8?'PERFECT!':null);band.sound('slap');if(hit)g.burst(g.base,19)
  },
  draw(g){
    const t=g.t+g.after,k=g.drop===null?0:clamp(g.after*5.5),bad=(!g.result&&k===1);
    oval(g.base,90,105,12,'#6e304447');oval(g.base,82,106,12,'#a9cbea',3);oval(g.base,78,103,9,MILK,3);
    patty(g.base,47);
    if(g.result===null){
      for(let j of [-1,1])for(let i=0;i<5;i++)dot(g.base+j*62,-39+i*10,2.6,'#ac5034ba');
      arrow(g.base,-3,.74,PI/2,GOLD)
    }
    bun(g.x+(bad?Math.sign(g.error)*43*ease(g.after-.2):0),-63+53*k*k+(bad?95*ease(g.after-.2):0),.98,bad?g.after*4:.035*sin(t*5),t,g.result?'joy':bad?'panic':'grin');
    if(g.result!==null&&g.drop!==null)goCue(0,-76,round(100*clamp(1-abs(g.error)/106))+'%',g.result?GOLD:MILK)
  }
});
function chick(x,y,s,a,t,sing=false,color=GOLD){
  place(x,y,s,a);
  for(const k of [-1,1]){
    line(k*13,24,k*15,46,4);line(k*12,46,k*24,46,5);
    place(k*35,10,k,(-.45+(sing?1.47:0))*k,1);oval(3,0,12,23,color,3.4);pop()
  }
  oval(0,0,39,40,color,4);oval(-2,16,27,19,'#fff6cd7a');
  path('M-9 -37 Q-18 -53 -5 -49 L2 -43 Q14 -55 12 -45 L7 -38',color,3.6);
  for(const k of [-1,1]){
    if(sing){place(k*13,-8,k,0,1);path('M-6 0 Q-2 -9 5 0',null,4);pop()}
    else{oval(k*13,-9,5,8,INK);dot(k*13-1,-12,1.8,'white')}
    oval(k*23,3,7,4,'#fc4e6c73')
  }
  oval(0,9,13,sing?15:8,'#fb8237',3);
  oval(0,10,10,sing?10:1.5,INK);
  if(sing)oval(0,15,6,3,RED);pop()
}
addGame({
  id:'choir',scene:'cabaret',name:'Chirp Choir',call:'LISTEN!',hint:'Remember the order',
  colors:['#5e33a1','#f175af'],seconds:5.35,yes:'EGG-CELLENT!',no:'OFF KEY!',
  init(g){
    g.notes=[];g.step=0;g.on=-1;g.last=-4;g.cue=-1;
    for(let i=0;i<(g.level>=3?4:3);i++){
      let k=floor(g.rand()*3);
      if(g.notes[i-1]===k)k=(k+1+floor(g.rand()*2))%3;
      g.notes.push(k)
    }
    g.listen=.32+g.notes.length*.49
  },
  update(g){
    if(g.t>=g.listen){g.call='COPY!';g.hint='Tap the chicks in order';return}
    const i=floor((g.t-.32)/.49);
    if(i>=0&&g.cue!==i){
      g.cue=i;g.last=g.t;g.on=g.notes[i];if(!g.i)band.sound('tweet',g.on)
    }
  },
  input(g,e,x,y){
    if(!isDown(e)||g.t<g.listen-.04||abs(y)>114||abs(x)>170)return;
    const k=clamp(round(x/108)+1,0,2);
    g.on=k;g.last=g.t;
    if(k!==g.notes[g.step]){g.finish(false);band.sound('oops');return}
    band.sound('tweet',k);g.step++;
    if(g.step===g.notes.length){g.finish(true);g.burst(x,4)}
  },
  draw(g){
    const t=g.t+g.after;
    for(let j=0;j<3;j++){
      const lit=(g.on===j&&t-g.last<.31)||g.result===true;
      const x=(j-1)*108,y=23+sin(t*5+j*1.5)*3-(lit?24:0);
      oval(x,76,45,7,'#310c5994');
      if(lit)star(x,y,60,GOLD,12,.78,2.5,INK,t*.42);
      chick(x,y,lit?1.085:.945,sin(t*5+j)*.11,t,lit,[RED,GOLD,MINT][j]);
      if(lit){dot(x+27,y-51,6,MILK,2);line(x+32,y-52,x+32,y-72,4,MILK);line(x+32,y-72,x+42,y-70,4,MILK)}
    }
    for(let j=0;j<g.notes.length;j++){
      const x=(j-(g.notes.length-1)/2)*30;
      dot(x,-84,10,j<g.step?MINT:g.cue===j&&t<g.listen?GOLD:MILK,3)
    }
  }
});
function snail(x,y,s,t){
  place(x,y,s);
  box(0,14,86,10,5,RED,3);
  for(let k of [-1,1])dot(k*25,24,8,INK,1.8);
  path('M34 7 L-36 7 Q-51 -9 -38 -16 Q-28 -20 -18 -6 Q6 -5 34 7Z','#d9ff72',3);
  for(let k=0;k<2;k++){
    const xx=-29-k*11;line(xx,-10,xx-3,-24,3.4);
    dot(xx-3,-26,7,MILK,2.5);dot(xx-6,-26,3,INK)
  }
  dot(5,-17,23,'#f4705f',3.6);
  path('M10 1 C36 -19 0 -51 -10 -21 C-17 1 22 1 12 -21 Q6 -30 0 -18',null,4,'#912e40');
  line(-1,23,19,23,2.5,MILK);pop()
}
addGame({
  id:'jump',scene:'sprint',name:'Snail Grind',call:'JUMP!',hint:'Tap to clear the snail',duelHint:'Tap to jump • Highest wins',
  colors:['#402993','#fd8c97'],seconds:3.6,yes:'SNAILED IT!',no:'ROAD TOAST!',
  judge:(a,b)=>round(100*(a.timing/.427)**2)-round(100*(b.timing/.427)**2),
  init(g){g.jump=null;g.pass=1.58+g.rand()*.45;g.x=89;g.duration=g.pass},
  update(g){
    g.x=-69+211*(g.pass-g.t);
    if(g.t>=g.pass){
      g.timing=g.jump===null?9:g.pass-g.jump-.427;
      const ok=abs(g.timing)<.278;
      g.finish(ok,abs(g.timing)<.054?'PERFECT!':null);
      if(ok)g.burst(-65,-34);else band.sound('slap')
    }
  },
  input(g,e){
    if(isDown(e)&&g.jump===null){g.jump=g.t;band.sound('boing')}
  },
  draw(g){
    const t=g.t+g.after,p=g.jump===null?0:clamp((t-g.jump)/.854);
    const height=4*p*(1-p)*124,fail=g.result===false,roll=fail?ease(g.after*1.63):0;
    oval(-69,76,37-height*.11,6,'#170c3e8a');
    legsAndToast();
    const x=g.x-204*g.after;
    motionLine(x+67,41,.84,0,MILK);snail(x,48,.98,t);
    if(g.result===true)goCue(73,-43,round(100*clamp(1-(g.timing/.427)**2))+'%',GOLD);
    if(g.jump===null&&!fail&&g.pass-t<.73)goCue(-67,-51,'JUMP!',GOLD);
    function legsAndToast(){
      place(-69-76*roll,27-height+12*roll,.76,roll*-5+sin(t*8)*.061);
      legs(t*.77);toast(0,-8,1,0,t,fail?'dead':height>0?'joy':'shock');pop()
    }
  }
});

function dentures(x,y,s,a,t,open=true){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,k*(open?10+6*sin(t*12):6),1,0,k);
    box(0,5,72,14,7,'#ff7295',3.3);
    for(let j=0;j<6;j++)box((j-2.5)*10.5,-1,10.6,13-(j%2),3,MILK,1.8);pop()
  }pop()
}
function gramps(x,y,s,t,ok=false){
  place(x,y,s);
  path('M-42 61 Q-45 21 0 23 Q44 22 46 61 L48 75 H-45Z','#6999fe',3.6);
  path('M0 58 L13 48 L15 68 L0 63 L-15 68 L-14 48Z',RED,3);
  for(let k of [-1,1]){
    place(k*60,-41,k,0,1);
    path('M-23 -9 C-12 -29 13 -29 10 -14 C28 -18 33 7 19 11 C31 18 19 36 1 31Z',MILK,3.7);
    oval(7,23,15,19,'#ffa080',3.7);path('M7 17 Q20 20 9 30',null,3,'#da605a');pop()
  }
  box(0,-26,127,144,55,'#fa9777',4);
  box(-2,-29,119,133,53,'#ffbc95');
  path('M-11 -95 Q-14 -108 -25 -106 M-6 -96 Q-5 -110 7 -111 M-20 -76 Q0 -71 20 -76 M-16 -69 Q0 -65 16 -69',null,3,'#be6352');
  for(let k of [-1,1]){
    line(k*63,-42,k*30,-35,4);dot(k*27,-45,22,'#e3f7ff',4.5);
    if(ok){place(k*27,-45,k,0,1);path('M-7 0 Q0 -11 7 0',null,5);pop()}
    else{oval(k*27,-42,6,10,INK);dot(k*27-2,-45,2.1,MILK)}
    place(k*27,-65,k,-k*.18,1);path('M-17 -2 Q0 -17 18 0 Q7 6 -17 4Z',MILK,2.6);pop();
    oval(k*47,-17,10,6,'#f57968')
  }
  line(-5,-46,5,-46,4);
  box(0,10,83,51,23,INK,3);oval(0,24,27,9,'#f66777');
  oval(0,-21,17,14,'#fa8870',3.5);oval(-4,-26,6,3,'#ffc399');
  if(ok)dentures(0,7,1.04,0,t,false);
  pop()
}
addGame({
  id:'teeth',timeout:'GUM LUCK!',scene:'cabaret',name:'Gramps Got Loose',call:'FIX GRAMPS!',hint:'Drag teeth to his mouth',
  colors:['#5945c7','#ed91dc'],seconds:4.3,yes:'CHOMP!',no:'GUM LUCK!',
  init(g){g.side=g.rand()<.5?-1:1;g.x=-102*g.side;g.y=50;g.hold=false;g.tx=63*g.side;g.ty=10},
  update(g){
    g.ty=14+sin(4.6*g.t)*(10+2*g.level);g.tx=g.side*(63+10*sin(3*g.t));
    if(g.hold&&hypot(g.x-g.tx,g.y-g.ty)<41){g.finish(true);band.sound('clack');g.burst(g.tx,g.ty)}
  },
  input(g,e,x,y){
    if(isDown(e))g.hold=abs(x-g.x)<70&&abs(y-g.y)<65;
    if(g.hold&&e!=='cancel'){g.x=clamp(x,-155,155);g.y=clamp(y,-108,108);this.update(g)}
    if(e==='up'||e==='cancel')g.hold=false
  },
  draw(g){
    const t=g.t+g.after;
    gramps(g.tx,g.ty-10,.98,t,g.result);
    if(g.result){
      for(let i=0;i<5;i++)spark(g.tx+sin(i*1.65)*44,g.ty+cos(i*1.65)*24,4+wave(t*2+i)*7)
    }else{
      if(!g.hold&&abs(g.x-g.tx)>120){
        const dx=g.tx-g.x,dy=g.ty-g.y;
        for(let j=3;j<=6;j++)dot(g.x+dx*j/10,g.y+dy*j/10,3.5,MILK,1.6);
        arrow(g.x+dx*.61,g.y+dy*.61,.87,atan2(dy,dx),GOLD);
        glove(g.x+18,g.y+36+sin(t*5)*4,.84,-.35)
      }
      dentures(g.x,g.y,1.09,.12*sin(t*9),t)
    }
  }
});
function goose(x,y,s,a,t,hurt=0,stunned=false){
  place(x,y,s,a);
  for(let j of [-1,1]){
    place(j*43,32,j,j*(.4+sin(t*10)*.26),1);
    path('M-6 23 Q5 -2 51 -49 C73 -68 85 -63 75 -42 Q97 -53 92 -35 Q90 -25 77 -20 Q100 -23 93 -8 Q88 1 69 5 C102 16 57 41 28 36Z','#bcdff0',4);
    path('M-6 18 Q5 -2 56 -49 Q73 -65 73 -53 Q75 -45 51 -25 Q82 -46 85 -38 Q91 -28 55 -12 Q85 -21 86 -10 Q88 -3 46 6 Q77 8 69 19 Q56 29 23 27Z',MILK);
    path('M16 7 Q27 4 40 -11 M24 16 Q36 13 38 11',null,3,'#9bc3db');pop()
  }
  path('M-64 102 C-78 59 -71 40 -42 20 Q-31 9 -32 -22 C-39 -69 -17 -83 10 -78 C46 -72 43 -43 35 -20 Q26 7 44 21 Q80 43 65 102Z','#bdd9ef',4);
  path('M-59 97 C-75 54 -58 39 -33 22 Q-22 8 -28 -27 L27 -33 Q14 8 38 27 Q58 49 48 97Z',MILK);
  oval(0,-35,51,47,MILK,4);
  for(let j of [-1,1]){
    dot(j*22,-37,15,'#fff',3.3);
    if(!stunned){dot(j*18,-35,6,INK);dot(j*17,-37,1.8,MILK)}
    else star(j*22,-37,12,GOLD,5,.5,2);
    line(j*5,-42,j*40,-56,8);
    oval(j*42,-17,9,5,'#fd9587')
  }
  const open=stunned?15:4+wave(t,2.3)*11;
  oval(0,-6+open,37,15,'#ff871b',3.5);oval(0,-7+open,27,11,INK);
  path('M-22 -25 Q-2 -34 22 -25 Q38 -20 43 -12 Q47 1 0 2 Q-46 1 -43 -12 Q-34 -23 -22 -25Z','#ffb43d',4);
  for(let k of [-1,1])oval(k*10,-20,3,4,INK);
  crown(-7,-84,1.15+hurt*.1,-.14+hurt*.41);
  if(hurt)for(let i=0;i<3;i++)star(63*cos(t*12+i*2.09),-65+14*sin(t*12+i*2.09),12,GOLD,5,.5,2);
  pop()
}
addGame({
  id:'goose',timeout:'HONKED!',boss:true,scene:'outdoors',name:'Goosezilla',call:'BONK THE BOSS!',hint:'Tap all three targets',
  colors:['#42c6f5','#b0eff9'],seconds:6.8,yes:'GOOSE IS COOKED!',no:'HONKED!',
  init(g){
    g.spots=[{x:-101,y:28},{x:98,y:25},{x:0,y:62}];
    g.last=-1;g.bonk=0;g.from=null;g.next=false;g.phase=g.rand()*TAU;
    if(g.rank>=1)g.spots.push({x:g.rand()<.5?-106:106,y:-61});
    if(g.rank>=2)g.spots.push({x:-g.spots[3].x,y:-61});
    g.launch=g.rank===3?(g.rand()<.5?-1:1):0;
    if(g.rank)g.hint='Tap all '+g.spots.length+' targets'
  },
  update(g){
    g.spots.forEach((s,i)=>{
      const height=i===2?6:i>2?7:g.rank?14:21;
      s.y=(i===2?61:i>2?-66:20)+sin(g.t*(4+g.rank*.31)+g.phase+i)*height
    });
    if(g.bonk===g.spots.length){
      g.call='LAUNCH IT!';g.hint='Swipe '+(g.launch?g.launch<0?'left':'right':'up')+'!';g.next=true
    }
  },
  input(g,e,x,y){
    if(!g.next){
      if(!isDown(e))return;
      const o=g.spots.find(p=>!p.hit&&hypot(p.x-x,p.y-y)<49);
      if(o){
        o.hit=true;g.bonk++;g.last=g.t;band.sound('honk',g.bonk);this.update(g)
      }
    }else{
      if(e==='cancel'){g.from=null;return}
      const pos=g.launch?x*g.launch:-y;
      if(isDown(e))g.from=pos;
      if(g.from!==null&&pos-g.from>62){band.sound('launch');g.burst(0,1);g.finish(true)}
      if(e==='cancel'||e==='up')g.from=null
    }
  },
  draw(g){
    const t=g.t+g.after,hit=clamp(1-(t-g.last)*3.4),z=g.result?clamp(g.after*1.47):0;
    goose(sin(t*40)*hit*8+z*g.launch*224,-z*(g.launch?58:215)+5*sin(t*5),.9*(1-z*.78),z*8+.05*sin(t*5),t,hit,g.next);
    if(g.result){for(let i=-1;i<2;i++)motionLine(40*i,7+z*40,1.45,PI/2)}
    else if(g.next){
      if(g.launch){
        for(let k of [-1,1])arrow(k*106+sin(t*9)*12,1,1.6,g.launch>0?0:PI,GOLD);
        glove(g.launch*(-64+128*wave(t,1.32)),50,1.14,.31*g.launch)
      }else{
        for(let k of [-1,1])arrow(k*106,-6+sin(t*9)*17,1.6,-PI/2,GOLD);
        glove(10,40-70*wave(t,1.32),1.14,-.05)
      }
    }else{
      for(const o of g.spots){
        if(!o.hit)target(o.x,o.y,31+sin(t*5)*2,t);
        else star(o.x,o.y,18,GOLD,5,.6,3,INK,t)
      }
    }
    if(g.result===false)shout('HONK!',-66,-32,33,GOLD,160,-.22)
  }
});
