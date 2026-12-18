'use strict';
// Extra Weird! Register the sticker alongside the game, so every addition is
// immediately available in Practice and the corresponding shuffle.
const weirdStickers={};
function addWeird(game,sticker){
  game.weird=true;
  weirdStickers[game.id]=sticker;
  addGame(game)
}
function twinkles(t,x,y,rx,ry,count=7){
  for(let j=0;j<count;j++){
    const a=j*TAU/count+t*.51;
    spark(x+cos(a)*rx,y+sin(a)*ry,3+7*wave(t+j*.39,1.74),j%2?MILK:GOLD,a)
  }
}
function shades(x,y,s=1,a=0){
  place(x,y,s,a);
  line(-42,-9,42,-9,5);
  for(const k of [-1,1]){
    place(k*20,0,k,0,1);
    path('M-17 -9 L17 -9 Q15 15 1 14 Q-14 15 -17 -9Z',INK,3.2);
    path('M-12 -6 L-6 6 L1 -6Z','#6b4c80');
    line(6,-5,1,3,2.6,MILK);line(11,-5,8,0,1.85,MILK);
    pop()
  }
  pop()
}
function luna(x,y,s,a,t,fin=false,blush=false){
  place(x,y,s,a);
  dot(0,0,70,'#e69840',5);dot(-4,-5,64,'#ffe179');dot(-9,-10,57,'#fff0a5');
  for(const [cx,cy,r] of [[-44,-23,11],[14,-49,8],[27,-40,4],[47,-13,13],[51,4,5],[-29,-41,5],[-44,32,9],[31,30,11]]){
    dot(cx,cy,r,'#fff9bc');dot(cx,cy-2,r,'#e7aa47');dot(cx+1,cy,r*.78,'#f8c456')
  }
  if(blush)for(let k of [-1,1]){
    oval(k*32,6,16,8,'#ff717b');
    for(let j=-1;j<=1;j++)line(k*32+j*6-2,10,k*32+j*6+2,2,2.6,'#d93b66')
  }
  face(0,-6,1.3,fin?'grin':blush?'shock':'squint',t);
  if(fin)shades(0,-14,1.04,-.07);
  pop()
}
function boxers(x,y,s,a){
  place(x,y,s,a);
  path('M-67 -21 Q-70 0 -78 30 L-9 35 L0 20 L8 35 L77 30 L67 -21Z','#b0ccf2',4.4);
  path('M-65 -20 L-72 22 L-11 27 L0 10 L9 27 L70 22 L65 -20Z',MILK);
  for(let k of [-1,1])for(let j=0;j<3;j++)heart(k*(22+j*20),j%2?13:-1,15);
  box(0,-22,144,17,5,'#fffdfa',4);line(-68,-22,68,-22,3.8,RED);
  box(0,-22,32,13,3,RED,2.2);txt('XL',0,-22,11,MILK,'Titan');
  dot(0,-3,3,MILK,2);pop()
}
addWeird({
  id:'moon',name:'Full Moon',call:'PANTS UP!',hint:'Swipe the boxers up',scene:'space',
  colors:['#38228f','#a03ec0'],seconds:3.45,yes:'MOON BOOTY!',no:'TOO CHEEKY!',
  init(g){g.up=0;g.start=null},
  input(g,e,x,y){
    if(isDown(e))g.start=y;
    if(g.start!==null&&(e==='up'||e==='move')){
      g.up=clamp((g.start-y)/80);
      if(g.up>=.82){g.finish(true);band.sound('elastic');g.burst(0,18)}
    }
    if(e==='cancel'||e==='up'){g.start=null;if(!g.result)g.up=0}
  },
  draw(g){
    const t=g.t+g.after,p=g.result?backOut(clamp(g.after*5)):0;
    const h=g.result?lerp(g.up,1,p):g.up,tilt=g.result?sin(t*12)*.13:sin(t*3)*.05;
    const bounce=g.result?12*abs(sin(g.after*10)):0;
    for(let k of [-1,1]){
      const x=k*122,y=-30+11*sin(t*3+k);
      star(x,y,24,GOLD,5,.55,2.8,INK,k*.3);face(x,y-2,.36,g.result?'joy':'o',t)
    }
    place(0,-23+sin(t*4)*3-bounce,1,tilt);
    for(let k of [-1,1]){
      const x=k*(74+p*24),y=80-h*32-p*64;
      line(k*44,17,x,y,7);fist(x,y,1.3,k*.24);
      line(k*21,42,k*28,85+11*p,7);sneaker(k*28,85+11*p,k,.12*k)
    }
    luna(0,0,1,0,t,g.result,!g.result);
    boxers(0,98-45*h+(g.result===false?94*ease(g.after*3):0),1+.1*sin(PI*h),0);
    pop();
    if(g.result)twinkles(t,0,-14,92,71,10);
    else if(g.up===0&&g.result===null){
      for(let k of [-1,1])arrow(k*111,48+12*sin(t*8),1.26,-PI/2,GOLD);
      glove(36,84-wave(t,1.3)*49,.92,-.36)
    }
  }
},()=>{luna(0,-5,.395,0,0,true);boxers(0,13,.42,.04)})

// Red-carpet photography, somewhere in the woods.
function sasquatch(x,y,s,a,t,pose=false){
  place(x,y,s,a);
  const fur='#aa5030',skin='#ffc293',step=pose?0:sin(t*12);
  for(let k of [-1,1]){
    const fx=k*(20+17*step),fy=67-(k===1&&pose?26:max(0,k*step)*20);
    line(k*12,25,fx,fy,24);line(k*12,25,fx,fy,17,fur);
    place(fx,fy,k,pose?k*.35:step*k*.38,1);
    oval(4,3,20,11,skin,3.3);
    for(let j=0;j<3;j++)dot(j*6+6,-5+j,4,skin,2.2);
    pop()
  }
  for(let k of [-1,1]){
    const ax=k*(pose?62:49+step*10),ay=pose?-62:sin(t*12+k)*23;
    line(k*18,-16,ax,ay,23);line(k*18,-16,ax,ay,16,fur);
    oval(ax,ay,12,14,skin,3.3);
    if(pose){
      for(let v of [-1,1]){line(ax+v*4,ay-8,ax+v*9,ay-22,10);line(ax+v*4,ay-8,ax+v*9,ay-22,5,skin)}
    }
  }
  oval(0,5,35,44,fur,4);
  oval(0,0,22,33,'#e39152');
  path('M-28 5 Q0 16 28 5 L54 32 Q44 43 32 38 Q16 51 5 41 Q-5 49 -22 40 Q-39 43 -52 31Z','#fb5e9c',3.7);
  path('M-29 7 Q1 15 28 6 L48 28 Q36 38 25 29 Q9 42 1 32 Q-10 41 -23 32 Q-39 38 -47 28Z','#ffb5dd',2);
  box(0,8,62,12,6,'#ff4286',3);star(0,9,9,GOLD,5,.55,2.2);
  place(0,-39,1,pose?-.16:.04*step);
  for(let k of [-1,1])dot(k*36,0,10,skin,3.6);
  path('M-38 -3 Q-40 -26 -21 -33 L-25 -44 L-8 -39 L-3 -51 L8 -39 Q34 -39 38 -11 L42 21 L29 18 L28 31 L19 28 L4 39 L-13 30 L-28 32 L-34 19 L-43 22Z',fur,4);
  path('M-19 -31 Q-8 -38 4 -33',null,4,'#eb8d55');
  path('M-22 2 C-37 -30 -6 -28 0 -19 Q24 -35 24 -1 C47 22 0 39 -22 19 Q-31 15 -22 2Z',skin,2.6);
  face(1,-1,.9,pose?'joy':'grin',t);
  oval(0,4,8,5,'#663546',2.8);pop();pop()
}
function pines(w,h,t){
  for(let k=0;k<2;k++){
    const spacing=k?76:53;
    for(let j=-1;j<w/spacing+2;j++){
      const x=-w*.5+spacing*j,scale=.72+k*.28+.2*sin(j*13+k);
      place(x,47+36*k,scale);
      path('M-6 0 H6 V-34 H53 L28 -70 H43 L18 -108 H33 L0 -174 L-34 -108 H-18 L-43 -70 H-27 L-53 -34 H-6Z',k?'#197079':'#48b4ab');
      pop()
    }
  }
  rect(-w/2,76,w,h*.5,'#77c847');
  for(let i=-3;i<=3;i++)daisy(53*i+8,87+10*cos(i*14),.57,t*.5)
}
function photoFrame(r){
  for(let i=0;i<4;i++){
    place(0,0,1,i*PI/2);
    path('M-55 -85 H-85 V-55',null,9,INK);
    path('M-55 -85 H-85 V-55',null,4.6,r?MINT:MILK);pop()
  }
}
addWeird({
  id:'bigfoot',scene:'forest',name:'Bigfoot’s Big Break',call:'SNAP BIGFOOT!',hint:'Tap when he’s in frame',
  duelHint:'Tap • Most centered wins',seconds:4.55,colors:['#5fcfff','#ffefad'],yes:'COVER MODEL!',no:'NICE TREES!',
  judge:(a,b)=>round(abs(a.x))-round(abs(b.x)),
  init(g){g.side=g.rand()<.5?-1:1;g.x=g.side*134;g.delay=.53+g.rand()*.31;g.snap=false},
  update(g){g.x=g.side*cos(max(0,g.t-g.delay)*2.04)*134},
  input(g,e){
    if(!isDown(e))return;
    g.snap=true;g.finish(abs(g.x)<55-g.level*1.8,abs(g.x)<8?'ICONIC!':null);band.sound('shutter')
  },
  draw(g){
    const t=g.t+g.after,z=g.snap?backOut(clamp(g.after*4)):0;
    if(g.snap){
      place(0,4,1+.19*(1-z),-.108*z);
      box(2,6,173,197,8,INK,4);box(0,0,174,193,7,MILK,4);
      place(0,-12);clipBox(0,0,151,143,3);rect(-80,-80,160,160,'#98e7ff');pines(155,180,g.t);
      sasquatch(g.x,4,.78,.08,g.t,!!g.result);pop();
      txt(g.result?'BIGFOOT  '+max(0,100-round(abs(g.x)))+'%':'???',0,77,21,INK,'Titan',148);
      pop();
      if(g.result)twinkles(t,0,0,118,81,9);
      if(g.after<.13){place(0,0);alpha(.88*(1-g.after/.13));rect(-185,-130,370,260,'#fff');pop()}
    }else{
      const lit=abs(g.x)<55-g.level*1.8;
      sasquatch(g.x,11-7*abs(sin(t*12)),.94,sin(t*6)*.11,t);
      photoFrame(lit);
      dot(-131,-73,8,RED,2.5);txt('REC',-100,-73,16,MILK,'Lilita',33,3);
      for(let i=0;i<3;i++)box(106+i*10,-73,7,11,1,MINT,2);
      if(lit){for(const k of [-1,1])arrow(k*114,5,1,k===1?PI:0,GOLD)}
    }
  }
},()=>sasquatch(0,3,.35,-.08,0,true))

// A forgiving winding gesture. Sample the swept angle about the ghost rather than
// the length of the stroke, so a zigzag can't substitute for a loop.
function eggGhost(x,y,s,a,t,boo=false){
  place(x,y,s,a);
  for(const k of [-1,1]){
    place(k*32,3,k,k*.3*sin(t*7),1);
    path('M-5 -6 Q4 -13 10 -23 C18 -31 26 -10 18 2 Q9 17 -6 13Z','#cefffa',3.5);pop()
  }
  path('M-38 6 C-47 -65 47 -65 38 6 Q36 31 49 44 Q37 55 18 40 Q0 59 -16 40 Q-48 63 -44 37Z','#85e6f9',4.1);
  path('M-34 3 C-38 -54 41 -55 32 5 Q30 24 40 36 Q25 34 19 27 Q3 44 -16 27 Q-36 43 -36 30Z','#effffa');
  for(const k of [-1,1]){oval(k*14,-7,7,11,INK);dot(k*14-2,-11,2,MILK);oval(k*24,8,7,4,'#ff7c99')}
  oval(0,14,boo?10:15,boo?12:9,INK);
  if(!boo){path('M-10 14 Q0 9 10 14 V23 Q0 40 -10 23Z','#ff547a',2.9);line(0,15,0,22,2.2)}
  place(1,-36,1,.13);box(0,-5,39,17,4,MILK,3);
  path('M-19 -10 C-39 -12 -31 -37 -12 -30 Q3 -51 16 -32 C42 -37 38 -7 19 -11Z',MILK,3.5);
  path('M-10 -11 L-14 -18 M8 -10 L11 -19',null,2.5,'#b6cde3');pop();pop()
}
function ringStroke(x,y,r,a,sweep,w,col){
  if(abs(sweep)<.001)return;
  c.beginPath();c.arc(x,y,r,a,a+sweep,sweep<0);finish(null,w,col)
}
addWeird({
  id:'spook',name:'Eggsorcism',call:'TRAP IT!',hint:'Draw a circle around the ghost',
  scene:'bedtime',colors:['#362565','#a151be'],seconds:4.9,yes:'EGGSORCISED!',no:'STILL HAUNTED!',
  init(g){g.cx=(g.rand()-.5)*76;g.cy=-6;g.arc=0;g.trail=[];g.pen=false},
  input(g,e,x,y){
    if(isDown(e)){g.pen=true;g.arc=0;g.trail=[]}
    if(!g.pen)return;
    if(e==='cancel'){g.pen=false;g.trail=[];g.arc=0;return}
    const dx=x-g.cx,dy=y-g.cy,angle=atan2(dy,dx),len=hypot(dx,dy);
    if(len<17){g.arc=0;g.trail=[]}
    else{
      if(g.trail.length){
        const turn=angle-g.old,delta=atan2(sin(turn),cos(turn));
        g.arc=abs(delta)>2.3?0:g.arc+delta;
        if(floor(abs(g.arc)*1.6)>floor(abs(g.arc-delta)*1.6))band.sound('wisp',floor(abs(g.arc)))
      }
      g.trail.push([x,y]);if(g.trail.length>200)g.trail.shift();
      g.old=angle;
      if(abs(g.arc)>4.79){g.finish(true);g.burst(g.cx,0);band.sound('boo')}
    }
    if(e==='up'){g.pen=false;g.trail=[];g.arc=0}
  },
  draw(g){
    const t=g.t+g.after,p=g.result?ease(g.after*2.6):0;
    const flyUp=g.result?backOut(clamp((g.after-.21)*3.7)):0;
    const eggY=78-70*flyUp;
    if(flyUp>0){
      for(let k of [-1,1]){
        place(g.cx+36*k,eggY,k*flyUp,.44*k*sin(19*t),flyUp);
        path('M0 5 Q20 -23 56 -36 Q80 -41 63 -17 Q85 -17 62 3 Q74 14 42 21 Q13 26 0 5Z','#b4e6ff',4);
        path('M4 6 Q28 -23 61 -33 Q74 -37 45 -11 Q80 -19 43 6 Q75 5 37 15 Q15 18 4 6Z',MILK);
        pop()
      }
      oval(g.cx,eggY-72*flyUp,34*flyUp,8.5*flyUp,null,10*flyUp,INK);
      oval(g.cx,eggY-72*flyUp,34*flyUp,8.5*flyUp,null,5.2*flyUp,GOLD)
    }
    egg(g.cx,eggY,.61+flyUp*.69,.05*sin(7*t),t,g.result?'joy':'shock');
    if(g.result===true)twinkles(t,g.cx,eggY,87,58);
    if(!g.result){
      for(let j=0;j<28;j++){
        const a=j/28*TAU+t*.35;dot(g.cx+cos(a)*88,g.cy+sin(a)*85,3.2,MILK)
      }
      if(!g.pen){
        const a=t*4;
        ringStroke(g.cx,g.cy,88,a-1.4,1.4,8,GOLD);
        arrow(g.cx+cos(a)*88,g.cy+sin(a)*88,1.04,a+PI/2,GOLD);
        glove(g.cx+cos(a)*88+5,g.cy+sin(a)*88+14,.75,-.36)
      }
      if(g.trail.length>1){
        c.beginPath();for(const pair of g.trail)c.lineTo(...pair);
        finish(null,12,INK);finish(null,7,MINT)
      }
    }
    if(p<1)eggGhost(g.cx,g.cy+6*sin(t*6)+p*84,.81*(1-p),.11*sin(t*4)+p*6,t,g.pen);
    else for(let k of [-1,1])star(g.cx+88*k,42+6*sin(t*5),12,GOLD,5,.6,2.1,INK,t*2)
  }
},()=>eggGhost(0,6,.47,-.08,0))

// The desk at Terminal B for bird, banana, blob and beef.
function banana(x,y,s,a,t,mood){
  place(x,y,s,a);
  path('M-26 -48 L-10 -53 C-16 -6 5 17 45 3 Q56 -3 56 11 C30 67 -50 58 -22 -34Z','#ee8f2c',4);
  path('M-19 -38 L-14 -40 Q-22 26 48 8 C22 53 -42 46 -19 -38Z',GOLD);
  path('M-24 -34 L-29 -48 L-14 -54 L-11 -38Z','#a3ca2e',3.1);
  line(-29,-48,-14,-54,5);oval(52,7,6,4,INK);
  face(3,13,.72,mood,t);pop()
}
const travelers=[banana,egg,dill,bean,spaceCow,poop];
function inspectorPhoto(type,x,y,s,t,live=false){
  place(x,y,s);
  box(0,0,92,102,9,live?'#b4ecff':'#cbdaff',3.3);
  place(0,0);clipBox(0,0,88,98,7);
  for(let i=0;i<6;i++)line(-44,-40+16*i,44,-40+16*i,1.75,'#486f9f4a');
  const scale=[.76,.85,.79,.79,.74,.75][type];
  travelers[type](type===0?-8:0,live?4*sin(t*6):1,scale,live?.11*sin(t*5):-.06,t,live?'grin':'smug');
  pop();pop()
}
function passport(x,y,s,who,t){
  place(x,y,s,-.058);
  box(0,0,133,143,12,'#46629e',4);box(-3,-3,127,134,10,MILK,2.7);
  box(-3,-55,126,25,8,'#3b57aa',2.7);
  txt('PASSPORT',-3,-55,16,MILK,'Titan',103);
  inspectorPhoto(who,-4,0,.74,0);
  for(let i=0;i<16;i++)line(i*6-51,44,i*6-51,53,i%3?2:4);
  pop()
}
function verdictIcon(x,y,match,lit=false,s=1){
  place(x,y,s);
  box(0,4,126,52,26,INK,3.5);box(0,0,126,52,26,match?'#6ced9e':'#ff6474',3.9);
  if(lit)box(0,0,114,40,21,null,3,MILK);
  if(match)path('M-14 -1 L-4 10 L16 -11',null,8);
  else{line(-10,-10,10,10,7);line(-10,10,10,-10,7)}
  pop()
}
addWeird({
  id:'id',name:'Snack Control',call:'SAME SNACK?',hint:'Tap yes or no',
  colors:['#7dcced','#999bde'],seconds:3.95,yes:'NICE STAMP!',no:'YOU’RE FIRED!',
  init(g){
    g.who=floor(g.rand()*travelers.length);g.same=g.rand()<.5;
    g.photo=g.same?g.who:(g.who+1+floor(g.rand()*(travelers.length-1)))%travelers.length;
    g.choice=null
  },
  input(g,e,x,y){
    if(!isDown(e)||y<23||abs(x)<4||abs(x)>184)return;
    g.choice=x>0;g.finish(g.choice===g.same,g.choice===g.same?g.same?'CLEARED!':'BUSTED!':null);
    band.sound('stamp');if(g.result)g.burst(0,-15)
  },
  draw(g){
    const t=g.t+g.after;
    for(let i=-3;i<=3;i++){
      box(i*84,-54,80,103,21,'#727bb1',3,'#5f6299');box(i*84,-54,67,91,17,'#c2edff');
      cloud(i*84,-42+12*sin(i+t),.48)
    }
    box(0,62,385,99,3,'#c78667',4);
    box(0,22,385,17,3,'#f4b58a',3.3);
    passport(-83,-40,.89,g.photo,t);
    inspectorPhoto(g.who,81,-40,1.13,t,true);
    verdictIcon(-82,71,false,g.choice===false);verdictIcon(82,71,true,g.choice===true);
    if(g.choice===null){
      dot(0,-35,19,GOLD,3.5);txt('?',0,-35,27,INK,'Titan')
    }else{
      const z=1+1.6*(1-ease(g.after*13));
      place(0,-36,z,-.16);
      box(0,0,201,52,8,MILK,5);
      const col=g.same?'#158462':'#d22c4a';
      box(0,0,190,42,5,null,3,col);
      txt(g.same?'APPROVED':'IMPOSTOR!',0,0,25,col,'Titan',179);pop()
    }
  }
},()=>passport(0,0,.439,0,0))

// Flap a porcelain throne through one pair of giant plungers.
function skyLoo(x,y,s,a,t,down=false){
  place(x,y,s,a);
  box(-20,-20,39,53,8,'#b1d7ed',3.6);
  box(-24,-22,30,49,7,MILK);
  box(-20,-48,46,10,5,MILK,3.5);
  line(-30,-35,-21,-35,5);
  path('M-23 11 L-30 42 L15 42 L12 24 Q46 19 46 -7 H-40 Q-42 12 -23 11Z','#a4d9f2',4);
  path('M-36 -4 Q-40 9 -18 10 L-24 35 H7 L6 19 Q31 19 39 -4Z',MILK);
  box(1,-10,96,14,7,'#50c6eb',3.5);
  box(-6,-13,70,5,2,MILK);
  face(14,3,.65,down?'panic':'grin',t,2);
  place(-24,4,1,sin(t*20)*.68);
  path('M3 -6 Q-40 -41 -44 -20 Q-64 -17 -43 1 Q-59 15 -24 19 Q-10 22 3 6Z','#cef2ff',3.9);
  path('M-38 -12 Q-25 -7 -19 -1 M-33 4 L-20 9',null,3.2,'#6aadcd');pop();
  pop()
}
function plunger(x,y,k){
  place(x,y,1,0,k);
  box(0,-166,16,290,7,'#ce774d',3.6);line(-3,-44,-3,-290,3.8,'#ffd18d');
  path('M-26 -5 Q-25 -30 -11 -31 L-11 -41 H11 L11 -31 Q25 -32 27 -5Z','#ff4055',3.8);
  path('M-17 -14 Q-15 -21 -10 -22',null,4.1,'#ffaca0');
  box(0,-4,62,12,6,'#be2356',3.7);pop()
}
addWeird({
  id:'loo',name:'Flight No. 2',call:'FLAP!',hint:'Tap to fly through the gap',
  duelHint:'Tap to fly • Center wins',scene:'sky',colors:['#48cdef','#fff2af'],seconds:4.7,
  yes:'FIRST CLASS!',no:'DOWN THE DRAIN!',
  judge:(a,b)=>round(a.error)-round(b.error),
  init(g){
    g.gap=-22+g.rand()*38;g.space=69-g.level*1.6;g.x=121;g.y=13;g.v=0;g.start=null;
    g.error=0;g.last=-3
  },
  input(g,e){
    if(!isDown(e))return;
    if(g.start===null)g.start=g.t;
    g.last=g.t;g.v=-161;band.sound('flap')
  },
  update(g,dt){
    if(g.start===null){g.y=10+5*sin(g.t*5);if(g.t>1.6)g.start=g.t;return}
    g.v+=429*dt;g.y+=g.v*dt;
    g.x=121-(g.t-g.start)*94;
    if(g.y>94||g.y< -106){
      g.y=clamp(g.y,-99,91);g.finish(false,'CRASH LANDING!');band.sound('splat');return
    }
    if(abs(g.x+73)<44){
      const dy=abs(g.y-g.gap);
      g.error=max(g.error,dy);
      if(dy>g.space-18){g.finish(false,'PLUNGED!');band.sound('splat');return}
    }
    if(g.x< -112){g.finish(true);g.burst(-73,g.y);band.sound('jet')}
  },
  draw(g){
    const t=g.t+g.after,j=g.result?ease(g.after*1.9):0,k=g.result===false?ease(g.after*2):0;
    for(let d of [-1,1])plunger(g.x-j*89,g.gap+g.space*d,-d);
    if(g.x>-33){
      for(let i=0;i<5;i++)dot(lerp(-65,g.x,(i+1)/6),g.gap,3,MILK,1.5);
      arrow(g.x,g.gap,1.13,0,GOLD)
    }
    const x=-73+192*j,y=g.y+180*k-24*j;
    const cols=['#ff4772','#ff9637',GOLD,'#65e78c','#459fee','#a471ff'];
    for(let i=0;i<cols.length;i++){
      c.beginPath();
      for(let m=0;m<15;m++)c.lineTo(x-10-m*13,y+i*4-9+sin(m*.9+t*9)*5+2*m*j);
      finish(null,5,cols[i])
    }
    skyLoo(x,y,.67+.29*j,.0018*g.v-k*7,t,g.result===false);
    if(j>.66)twinkles(t,x,y,56,56,6);
    if(g.start===null){
      glove(-61,72+sin(t*12)*6,.83,-.32);
      arrow(-75,-49+8*sin(t*7),1.17,-PI/2,GOLD)
    }
  }
},()=>skyLoo(3,2,.54,-.16,.15))

function chargedCat(x,y,s,a,t,charge,shocked){
  place(x,y,s,a);
  const z=charge;
  place(0,-1,1,.02*sin(t*47)*z);
  star(0,0,50+45*z,'#7a66c9',21,.74,4,INK,.06);
  star(0,-2,40+44*z,shocked?GOLD:'#d3c3ff',21,.77,0,INK,.06);pop();
  kitty(0,0,.94,0,t,z<.25,shocked);
  if(shocked)shades(0,-7,.88,.04);
  pop()
}
function lightning(x,y,tx,ty,col=GOLD){
  c.beginPath();
  for(let j=0;j<8;j++)c.lineTo(lerp(x,tx,j/7),lerp(y,ty,j/7)+(j===7||!j?0:9*(j%2?1:-1)));
  finish(null,9,INK);finish(null,5,col)
}
addWeird({
  id:'static',name:'Static Cat',call:'RUB THE CAT!',hint:'Scrub to make static',
  colors:['#753899','#ec719d'],scene:'cabaret',seconds:4.3,yes:'MEOWCH!',no:'NO SPARK!',
  init(g){g.charge=0;g.finger=null;g.side=g.rand()<.5?-1:1},
  input(g,e,x,y){
    if(e==='cancel'||e==='up'){g.finger=null;return}
    const pt={x:clamp(x,-165,165),y:clamp(y,-100,100)};
    const cx=g.side*68;
    if(!isDown(e)&&g.finger&&segmentDistance(cx,0,g.finger,pt)<90){
      const prev=g.charge;
      g.charge=clamp(prev+hypot(pt.x-g.finger.x,pt.y-g.finger.y)/(395+g.level*19));
      if(floor(g.charge*8)>floor(prev*8))band.sound('zap',floor(g.charge*7));
      if(g.charge>=1){g.finish(true);g.burst(-cx,-40);band.sound('shock')}
    }
    g.finger=pt;
  },
  draw(g){
    const t=g.t+g.after,x=g.side*68,p=g.charge,q=g.result?ease(g.after*7):0;
    oval(x,71,83,14,'#411a615e');
    chargedCat(x+4*p*sin(t*49),7,1.08,.064*sin(t*4),t,p,g.result);
    place(-x+q*5*sin(t*64),9-q*12,.86,.1*g.side+q*.12*sin(t*45));
    if(q)star(0,-48,96*q,GOLD,17,.72,4,INK,t*.6);
    gramps(0,0,.92,t,!q);
    if(q){
      for(let i=-2;i<=2;i++){
        const h=(80-abs(i)*6+6*sin(t*32+i))*q;
        line(i*8,-69,i*18,-h-44,6,INK);line(i*8,-69,i*18,-h-44,3.4,MILK)
      }
      for(let k of [-1,1])bolt(26*k,-41,.52,.2)
    }
    pop();
    if(q){
      lightning(x*.51,-12+10*sin(t*27),-x*.83,-28+20*sin(t*33),sin(t*20)>0?MILK:GOLD);
      twinkles(t,-x,-20,89,76)
    }else{
      for(let k of [-1,1])if(p>.15)bolt(x+64*k,-38+9*sin(t*9+k),.5+p*.41,k*.3);
      if(p===0){
        for(let k of [-1,1])arrow(x+49*k,46,.81,k===1?0:PI,GOLD);
        glove(x+43*sin(t*9),49,.94,-.46)
      }
      box(0,97,217,16,8,INK);if(p)box((p-1)*103,97,207*p,8,4,GOLD);bolt(-105,95,.64,.05)
    }
  }
},()=>chargedCat(0,0,.34,.05,0,1,true))

// The laundromat has been eating socks. Now it's asking for seconds.
function sock(x,y,s,a,type){
  const col=['#ff4669','#5cc6ff','#ffcd32','#86e062','#a564ed'][type];
  place(x,y,s,a);
  path('M-18 -34 H11 V3 Q40 9 30 27 Q26 36 8 32 L-12 24 Q-21 19 -18 8Z',col,3.7);
  path('M-18 2 Q1 6 -7 25 L-15 20 Q-20 17 -18 2 M24 8 Q11 11 15 34 Q35 36 32 20Z',MILK,2.3);
  box(-3,-30,37,15,5,MILK,3.2);line(-18,-30,12,-30,3.6,col);
  if(type===0)heart(-3,-9,16);
  if(type===1){for(const j of [-14,-6])line(-15,j,9,j,4.8,MILK)}
  if(type===2)star(-4,-8,10,MILK,5,.55,2);
  if(type===3)for(let j=0;j<3;j++)dot(-9+5*j,-6-(j%2)*9,4,MILK,1.4);
  if(type===4)bolt(-4,-9,.45,.12);
  pop()
}
function octo(x,y,s,a,t,mood='mad'){
  place(x,y,s,a);
  for(let j=0;j<6;j++){
    const ang=(j-2.5)*.72+.09*sin(t*8+j);
    place(0,10,1,ang);
    path('M-9 14 Q-18 47 -6 61 Q10 80 23 55 Q19 62 8 51 Q3 45 11 18Z','#e74585',3.4);
    dot(-4,52,3.4,'#ffbdad');dot(-6,43,3.4,'#ffbdad');pop()
  }
  oval(0,-10,54,54,'#cf286e',4.6);
  oval(-3,-15,49,47,'#ff678c');
  path('M-37 -34 Q-28 -49 -13 -49',null,7,'#ffb4c7');
  dot(-41,-24,3.6,'#ffb4c7');
  face(0,-10,1.13,mood,t);
  oval(0,13,18,13,'#ffb894',3.6);oval(0,13,9,7,INK);
  for(let k of [-1,1])dot(k*39,-10,4,'#df3e69');
  if(mood!=='dead')crown(-13,-64,1.22,-.18+.08*sin(t*4));
  pop()
}
// Start with one pair. Rank 2 adds a second pair on the same rack.
// Ranks 3 and 4 deal a different match after the first one.
function fillRack(g){
  const type=(g.lastPair+1+floor(g.rand()*4))%5;
  g.lastPair=type;
  const types=[type,type,(type+1)%5,(type+2)%5];
  if(g.rank===1)types.push((type+1)%5,(type+3)%5);
  if(g.rank>=2)types.push((type+3)%5,(type+4)%5);
  for(let j=types.length-1;j>0;j--){
    const k=floor(g.rand()*(j+1));[types[j],types[k]]=[types[k],types[j]]
  }
  if(g.socks){
    const a=types.indexOf(type),b=types.lastIndexOf(type);
    if(g.socks[a].type===g.socks[b].type){
      const k=types.findIndex(c=>c!==type);
      [types[b],types[k]]=[types[k],types[b]]
    }
    g.fresh=g.t
  }
  const rows=g.rank?[-71,0,71]:[-51,51];
  g.socks=types.map((type,j)=>({type,x:j%2?116:-116,y:rows[floor(j/2)]}))
}
const sockRecovery=.24;
function startBrake(g,delay){
  g.brakeAt=g.t+delay;g.angle=null;g.green=false;g.needle=PI;
  g.call='TAP ON GREEN!';
  g.hint=g.brakes===2?'Stop the arrow twice':'Stop the arrow in the green zone'
}
addWeird({
  id:'octo',boss:true,name:'The Socktopus',call:'MATCH SOCKS!',hint:'Tap pairs, spin, then stop on green',
  scene:'bath',colors:['#4d71b9','#79ccff'],seconds:8.4,yes:'SOCKED IT!',no:'STINKER!',
  bossArt(t){octo(0,-35,.83,.09*sin(t*6),t)},
  init(g){
    g.pairs=g.rank?2:1;g.goal=TAU*(.7+.12*g.rank);
    g.brakes=g.rank===3?2:1;g.zone=[1.14,1,.87,.77][g.rank];
    g.lastPair=floor(g.rand()*5);g.selected=-1;g.wrong=-1;g.fresh=-1;
    g.turn=0;g.angle=null;g.brakeAt=null;g.matched=false;
    g.call=g.pairs===1?'FIND A PAIR!':'FIND 2 PAIRS!';g.hint='Tap two matching socks';
    fillRack(g)
  },
  update(g){
    if(g.brakeAt===null||g.t<g.brakeAt)return;
    g.needle=PI+g.dir*(g.t-g.brakeAt)*(3+.18*g.rank);
    g.green=cos(g.needle)>=cos(g.zone)
  },
  input(g,e,x,y){
    if(g.t-g.wrong<sockRecovery)return;
    if(!g.matched){
      if(!isDown(e)||g.t-g.fresh<.15)return;
      const j=g.socks.findIndex(o=>!o.paired&&abs(o.x-x)<53&&abs(o.y-y)<(g.rank?35.5:51));
      if(j<0)return;
      if(j===g.selected){g.selected=-1;return}
      if(g.selected<0){g.selected=j;band.sound('bubble',3);return}
      const first=g.socks[g.selected],second=g.socks[j];
      g.selected=-1;
      if(second.type!==first.type){
        g.wrong=g.t;band.sound('raspberry');return
      }
      first.paired=second.paired=true;g.lastPair=first.type;
      g.pairs--;band.sound('clack');
      if(g.pairs){
        if(g.rank>=2)fillRack(g);
        g.call='LAST PAIR!';return
      }
      g.matched=true;g.call='SPIN IT!';g.hint='Circle the drum to fill the ring';return
    }
    if(g.brakeAt!==null){
      // Only a fresh tap counts. Pumping the brakes early restarts the dial.
      if(!isDown(e)||g.t<g.brakeAt)return;
      if(!g.green){
        g.wrong=g.t;g.missAngle=g.needle;startBrake(g,sockRecovery);band.sound('skid');return
      }
      band.sound('washDing',g.brakes);
      if(--g.brakes){
        g.dir*=-1;startBrake(g,.17);g.call='ONCE MORE!';return
      }
      g.finish(true);g.burst(0,-36);return
    }
    if(e==='up'||e==='cancel'||hypot(x,y)<15){g.angle=null;return}
    const a=atan2(y,x);
    if(g.angle!==null&&!isDown(e)){
      const d=a-g.angle,delta=atan2(sin(d),cos(d)),old=g.turn;
      if(abs(delta)<1.8)g.turn+=delta;
      if(floor(abs(g.turn)*1.7)!==floor(abs(old)*1.7))band.sound('bubble',floor(abs(g.turn)));
      if(abs(g.turn)>=g.goal){
        g.dir=g.turn>0?1:-1;startBrake(g,0);band.sound('spin');return
      }
    }
    g.angle=a
  },
  draw(g){
    const t=g.t+g.after,fail=t-g.wrong<sockRecovery,brake=g.brakeAt!==null;
    if(!g.matched){
      const fresh=backOut(clamp((t-g.fresh)/.23));
      octo(fail?sin(t*59)*8:0,6+sin(t*5)*4,.99,.08*sin(t*3),t,fail||g.result===false?'grin':'mad');
      g.socks.forEach((o,j)=>{
        if(o.paired){star(o.x,o.y,24,GOLD,5,.54,3,INK,t);return}
        const sel=j===g.selected,right=g.result===false&&g.socks.some((other,k)=>k!==j&&o.type===other.type);
        place(o.x,o.y,(g.rank?1:1.3)*(.64+.36*fresh));
        dot(0,2,31,INK,3);dot(0,0,31,sel||right?GOLD:MILK,3.5);
        sock(-3,1,.69,.10+.12*sin(j+t*5)+(fresh-1)*1.3,o.type);
        if(sel)star(23,-20,13,GOLD,5,.57,2.8);
        pop()
      });
      if(fail){stink(-5,22,1.3,t);shout('PEE-YEW!',0,50,23,GOLD,152,-.09)}
      return
    }
    const win=g.result===true,finished=ease(g.after*2);
    const spin=brake?g.turn+g.dir*(t-g.brakeAt)*4:g.turn;
    place(fail?6*sin(t*65):0,0);
    box(0,0,260,202,23,'#94badb',4.5);box(0,-4,255,189,20,MILK,3.1);
    for(let k of [-1,1]){
      dot(k*105,-77,11,fail?RED:brake&&g.green?MINT:GOLD,3.4);
      for(let j=0;j<3;j++)line(k*115,60+j*9,k*92,60+j*9,4,'#6e86a3')
    }
    dot(0,0,99,INK,3);dot(0,0,79,'#64cef9',3);
    if(!win){
      place(0,0,1,spin);
      octo(0,6,.78,.1*sin(t*5),t,g.result===false?'grin':'shock');
      for(let j=0;j<4;j++){
        const a=TAU*j/4;
        sock(cos(a)*59,sin(a)*59,.48,a+.6,g.socks[j].type)
      }
      pop()
    }
    for(let i=0;i<9;i++)soapBubble(62*sin(i*4+t),62*cos(i*4+t),5+i%3*3);
    if(win){
      dot(0,0,90,null,12,MINT);
      for(let j=0;j<g.socks.length;j++){
        const a=TAU*j/g.socks.length,r=55+finished*78;
        sock(cos(a)*r,sin(a)*r*.66,.51,a+finished*6,g.socks[j].type)
      }
      octo(0,10,.78+.34*finished,.17*sin(t*14),t,'dead');
      sock(-4,-36,.95,1.76+.11*sin(t*13),g.lastPair);
      twinkles(t,0,0,97,70,11)
    }else if(brake){
      // The arrow tip and the hit test use the same angle. Flat end caps
      // keep the edges of the target honest on the smallest screen.
      place();c.lineCap='butt';
      ringStroke(0,0,89,-PI/2-g.zone,g.zone*2,17,g.green?'#acff39':'#48f194');pop();
      for(const a of [-g.zone,g.zone]){
        place(0,0,1,a);line(0,-95,0,-79,3,MILK);pop()
      }
      place(0,0,1,fail?g.missAngle:g.needle);
      path('M-15 -71 L0 -96 L15 -71 L7 -71 V-59 H-7 V-71Z',fail?RED:GOLD,3.6);
      pop();
      if(fail)shout('SKID!',0,0,32,RED,142,-.11);
      else if(g.t<g.brakeAt)shout('DING!',0,0,33,GOLD,137,-.09);
      else if(g.green)shout('TAP!',0,0,39,MILK,130,-.11);
      if(g.rank===3)for(const k of [-1,1])star(k*111,-37,13,k<0&&g.brakes===1?GOLD:'#a3a4c1',5,.57,2.8)
    }else{
      ringStroke(0,0,89,-PI/2,TAU*g.turn/g.goal,12,MINT);
      for(let k=0;k<2;k++)whirlArrow(k*PI+t*3.4,78)
    }
    pop()
  }
},()=>octo(0,3,.37,-.1,0))

function weirdPark(t,w,h,horizon){
  rect(-w,0,w*2,h,shade(0,horizon,'#362585','#b463ea'));
  rays(0,horizon*.64,h*2+w,17,t*.041,'#f2bbff19');
  for(let j=0;j<58;j++){
    const x=sin(161*j)*w*.51,y=(j*137)%(horizon+16);
    if(j%3===0)spark(x,y,4+3*wave(t+j*.34,.64),MILK,j);
    else dot(x,y,j%3+1,'#ffcffeac')
  }
  for(let i=-6;i<7;i++){
    const x=i*106;
    oval(x,horizon+39,137,74+cos(i*3.34)*35,'#803fc2',3,'#682c99');
    oval(x-32,horizon+27,99,52+sin(i*5.67)*27,'#f18ece',3.2,'#ba4f9e');
    oval(x-43,horizon-10,17,6,'#c7489966')
  }
  place(-w,horizon);gingham(0,0,w*2,h,28,'#cad9ff','#787ae76b');
  rect(0,0,w*2,7,'#42207f52');pop()
}
