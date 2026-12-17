'use strict';
// The Funhouse midway. Each act brings its own illustration for the ticket book.
const funStickers={};
function addAct(game,sticker){
  game.fun=true;funStickers[game.id]=sticker;addGame(game)
}
function raccoon(x,y,s,a,t,mood='grin',tail=true){
  place(x,y,s,a);
  if(tail){
    place(29,36,1,-.14+.24*sin(t*4));
    path('M-8 -2 C10 -9 18 -45 46 -43 C72 -40 54 14 15 19 Q0 20 -8 -2Z','#66637d',4.6);
    path('M5 -9 Q20 -5 20 16 L35 10 Q33 -12 15 -22Z M25 -33 Q42 -31 48 -3 Q59 -18 56 -30 Q46 -40 38 -41Z',INK);
    pop()
  }
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    path('M14 -37 Q46 -71 43 -18Z','#615d74',5);
    path('M24 -34 L37 -45 L37 -25Z','#ff9ba4');
    oval(17,53,15,8,INK,0,INK,.12);pop()
  }
  oval(0,32,31,25,'#6b6a7b',4.6);oval(0,37,21,16,'#ffe6b9');
  path('M-49 -5 Q-41 -45 0 -44 Q40 -45 48 -6 L53 1 L46 2 L49 10 Q0 50 -49 10 L-46 1 L-55 0Z','#9293ac',4.5);
  path('M-46 7 Q-20 -8 0 4 Q15 -9 46 7 Q39 22 0 28 Q-34 23 -46 7Z',MILK);
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    oval(21,-8,22,16,INK,2,INK,.19);
    if(mood==='joy'||mood==='dead'){
      path(mood==='joy'?'M7 -6 Q17 -20 28 -6':'M10 -16 L25 -2 M25 -16 L10 -2',null,4,MILK)
    }else{
      oval(17,-9,10,12,'#fff',2);oval(16,-9,5,7,INK);dot(14,-12,2.2,MILK);
      if(mood==='mad')line(6,-18,27,-26,5)
    }
    oval(29,5,7,3.8,'#ff8782');oval(28,30+3*sin(t*5),10,12,'#423745',3,INK,.53);pop()
  }
  oval(0,3,8,5.4,INK);dot(-3,1,1.6,'#fff');
  if(mood==='shock')oval(0,16,7,8,INK);
  else{
    path('M-10 11 Q-1 15 11 10 Q2 29 -10 11Z',INK,2);
    box(-2,14,6,5,1,'white')
  }
  pop()
}
function clicker(x,y,s,a,t){
  place(x,y,s,a);
  box(0,3,42,84,10,'#1f1540',3.7);box(0,0,39,82,9,'#525279',3);
  dot(-9,-29,5,RED,1.7);box(6,-29,10,5,3,MINT,1.6);
  for(let n=0;n<9;n++)dot((n%3-1)*10,-15+floor(n/3)*9,3.4,MILK,1.4);
  dot(0,22,12,'#262445',1.7);dot(0,21,7,GOLD,1.7);
  line(-16,-32,-16,27,2,'#fff4');pop()
}
function pillow(x,y,s,a,col){
  place(x,y,s,a);
  path('M-42 -35 Q-6 -44 40 -34 Q48 -38 42 -24 Q48 0 42 28 Q50 43 36 36 Q2 43 -35 35 Q-48 42 -41 28 Q-46 2 -41 -26 Q-48 -40 -42 -35Z',col,3.9);
  path('M-37 15 Q0 41 38 17 L38 32 Q0 38 -37 31Z','#82225340');
  path('M-34 -13 L-34 -26 Q-1 -34 25 -27',null,4,'#fff6');
  for(const k of [-1,1]){
    line(k*30,-21,k*24,-15,2.2,'#71165165');line(k*34,26,k*26,18,2.2,'#71165165')
  }
  pop()
}
addAct({
  id:'sofa',name:'Couch Quest',call:'FIND THE REMOTE!',hint:'Flick cushions up • Tap the remote',
  colors:['#ffb64f','#ff7893'],seconds:5.05,yes:'NOW STREAMING!',no:'SOFA, SO BAD!',
  init(g){
    g.winner=floor(g.rand()*3);g.junk=[0,1,2].map(()=>floor(g.rand()*4));g.lifts=[-1,-1,-1];g.grip=null;g.offset=0;g.seen=false
  },
  input(g,e,x,y){
    if(e==='cancel'){g.grip=null;g.offset=0;return}
    if(isDown(e)){
      const i=clamp(round(x/91)+1,0,2);
      if(g.lifts[i]>=0){
        if(i===g.winner&&abs(y-38)<59){g.finish(true);g.burst(x,30);band.sound('channel')}
      }else if(y>-46)g.grip={i,y};
      return
    }
    if(!g.grip)return;
    const {i,y:from}=g.grip;
    g.offset=clamp(from-y,0,48);
    if(g.offset>32){
      g.lifts[i]=g.t;g.offset=0;g.grip=null;
      band.sound('fwoop',i);
      if(i===g.winner){g.seen=true;g.call='TAP IT!';g.hint='Tap the TV remote'}
    }
    if(e==='up'){g.grip=null;g.offset=0}
  },
  draw(g){
    const t=g.t+g.after,done=g.result!==null,win=g.result?ease(g.after*4):0;
    oval(0,87,166,14,'#8f354450');
    for(const k of [-1,1])box(119*k,77,19,37,6,'#9f4b25',4);
    box(0,-10,301,126,35,'#ae2964',4.3);
    box(0,-16,292,104,31,'#f35d80',3);
    for(let i=-2;i<=2;i++)if(i){dot(i*47,-38,6,'#c43668',2.6);dot(i*47,-39,2,'#ff91aa')}
    face(0,-41,.96,g.result?'shock':done?'joy':g.seen?'panic':'smug',t);
    box(0,42,298,74,22,'#671f48',4);box(0,71,289,22,9,'#ba3560',3.8);
    for(let k of [-1,1])box(k*148,30,35,106,17,'#ea4975',4);
    for(let i=0;i<3;i++){
      const x=(i-1)*91;
      if(g.lifts[i]<0&&!done&&(!g.grip||g.grip.i!==i))continue;
      if(i===g.winner){
        if(!g.result)clicker(x,34,.83,.15*sin(t*6),t);
        if(g.seen&&!done)twinkles(t,x,28,31,33,5)
      }else if(g.junk[i]===0)sock(x,26,.79,-.5,1);
      else if(g.junk[i]===1)duck(x,35,.67,-.14,t);
      else if(g.junk[i]===2)banana(x,32,.52,.18,t,'dead');
      else raccoon(x,30,.54,.08,t,'grin',false)
    }
    for(let i=0;i<3;i++){
      const x=(i-1)*91,q=g.lifts[i]<0?done?clamp(g.after*3.5):0:clamp((t-g.lifts[i])*3.5);
      if(q>=1)continue;
      const y=36-(g.grip?.i===i?g.offset:0)-ease(q)*102;
      pillow(x+(i-1)*q*31,y,1-q*.98,.03*sin(t*3+i)+q*4,['#f8bd32','#57ddce','#9a86ff'][i]);
      if(!q&&!g.seen)arrow(x,y+sin(t*8+i)*5,.83,-PI/2,MILK)
    }
    if(g.result){
      clicker((g.winner-1)*91*(1-win),34-win*26,.83+win*1.18,.17+win*TAU,t);
      twinkles(t,0,0,88,75,12)
    }
  }
},()=>{pillow(-6,3,.62,-.11,'#f46694');clicker(9,-3,.68,.34,0)})

function stuntGran(x,y,s,a,t,mood){
  place(x,y,s,a);
  const hair='#c4cced';
  for(let k of [-1,1]){
    line(10*k,34,23*k,48,9);sneaker(23*k,49,k,.46*k);
    line(18*k,16,k*43,3,7);fist(k*43,2,1.11)
  }
  path('M-17 5 L-31 40 Q0 50 32 40 L18 5Z','#f24a9a',4);
  for(let k=-2;k<=2;k++)dot(10*k,27-k*k*2,4,MILK,1.7);
  dot(-19,-58,20,hair,4);dot(-23,-64,6,MILK);
  for(let k of [-1,1])dot(34*k,-10,14,hair,3.4);
  oval(0,-9,34,35,'#ffbc86',4);
  face(0,-14,.92,mood,t);
  for(let k of [-1,1]){
    dot(k*15,-19,14,'#8bfcff40',3);line(k*15-8,-18,k*15-3,-25,2.6,'#fff');
    dot(k*32,8,5,GOLD,2.2)
  }
  line(-2,-19,2,-19,3);
  path('M-40 -19 Q-48 -63 -4 -61 Q34 -63 40 -32 L39 -23 L21 -32 Q-9 -42 -40 -19Z',RED,4);
  path('M-18 -57 L-4 -32 L5 -33 L-6 -59Z',MILK);star(18,-44,10,GOLD,5,.54,2);
  pop()
}
function circusGun(x,y,s,a,recoil=0){
  place(x,y,s);
  place(0,0,1,a);
  place(-recoil*12,0);
  box(18,0,87,51,23,'#4a37a4',4);
  box(25,-9,63,23,10,'#8772ef');
  for(let k of [36,56])box(k,0,12,60,5,k===56?RED:GOLD,3.3);
  box(60,0,13,61,6,RED,3.2);star(18,-2,14,GOLD,5,.55,2);
  pop();pop();
  dot(0,3,25,'#cb275a',4);dot(0,2,16,RED,3);star(0,2,10,MILK,6,.54,2);pop()
}
function fireRing(x,y,s,t,front){
  place(x,y,s);
  for(let j=0;j<7;j++){
    const a=PI*(j/6+(front?-.5:.5)),p=sin(a)*45,r=18*cos(a);
    place(r,p,1,.22*sin(t*11+j));
    path('M-7 1 Q-8 -6 -4 -12 Q-1 -4 1 -22 Q2 -9 6 -7 Q10 -2 7 3Z',j%2?'#ff8724':'#fc3f43');
    path('M-4 0 L0 -12 L5 2Z',GOLD);pop()
  }
  c.beginPath();c.ellipse(0,0,18,44,0,front?-PI/2:PI/2,front?PI/2:PI*1.5);
  finish(null,10);finish(null,5,GOLD);pop()
}
addAct({
  id:'gran',name:'Granny Cannon',call:'FIRE GRANNY!',hint:'Tap when the dots hit the hoop',
  duelHint:'Tap • Closest to the center wins',scene:'cabaret',colors:['#803ac3','#ff5874'],
  seconds:5.45,yes:'GRAN SLAM!',no:'OH, CRUMBS!',
  judge:(a,b)=>round(a.error)-round(b.error),
  init(g){
    g.ty=-14+g.rand()*50;g.aim=0;g.shot=null;g.offset=g.rand()*TAU;g.error=0
  },
  update(g){
    if(g.shot===null)g.aim=10+sin(g.offset+g.t*3.32)*74;
    else if(g.t-g.shot>=.49){
      const yes=g.error<36-1.6*g.level;
      g.finish(yes,g.error<7?'GRANNY GOAT!':null);
      band.sound(yes?'stadium':'bonk');if(yes)g.burst(110,g.ty)
    }
  },
  input(g,e){
    if(!isDown(e)||g.shot!==null)return;
    g.shot=g.t;g.error=abs(g.aim-g.ty);band.sound('kaboom')
  },
  draw(g){
    const t=g.t+g.after,flight=g.shot===null?0:clamp((g.t-g.shot)/.49),tilt=atan2(g.aim-213,211);
    const ypos=k=>lerp(45,g.aim,k)-168*k*(1-k);
    fireRing(111,g.ty,1,t,false);
    if(g.shot===null){
      for(let j=2;j<=9;j++){
        const u=j/9;
        dot(-100+211*u,ypos(u),j===9?8:3.7,j===9&&abs(g.aim-g.ty)<36-1.6*g.level?MINT:MILK,2.1)
      }
      stuntGran(-115,-12+4*sin(t*5),.64,-.29,t,'grin')
    }else if(g.result!==true){
      const x=-100+211*flight,y=ypos(flight),oops=ease(g.after*3.7);
      for(let i=3;i>0;i--){
        const p=clamp(flight-i*.065);
        dot(-100+211*p,ypos(p),16-i*3,'#fff8')
      }
      stuntGran(x-oops*91,y+oops*(88-y),.55+.12*oops,flight*TAU+.2+oops*6,t,g.result===false?'dead':'shock')
    }
    fireRing(111,g.ty,1,t,true);
    circusGun(-118,63,1.01,tilt,Math.sin(PI*flight));
    if(g.shot!==null&&flight<.59){
      const a=sin(flight/.59*PI);
      star(-118+cos(tilt)*73,63+sin(tilt)*73,38*a,GOLD,9,.45,2.8)
    }
    if(g.result){
      const k=ease(g.after*4);
      stuntGran(111-k*111,g.ty*(1-k)+13*k, .52+.91*k,-.17+k*TAU,t,'joy');
      twinkles(t,0,0,97,75)
    }
  }
},()=>stuntGran(0,4,.46,.21,0,'grin'))

// Two lanes of runaway shopping carts. Hop again on the safe strip
// between them or wait for a clear crossing.
function trolley(x,y,s,dir,t){
  place(x,y,s*dir,0,s);
  for(let k of [-1,1]){
    dot(17*k,20,7,INK);dot(17*k,20,3,MILK)
  }
  oval(9,-10,11,13,RED,3);line(6,-21,3,-28,3);
  box(-11,-11,14,26,4,'#ffcc3e',3);
  line(-35,-16,-45,-20,7);line(-35,-16,-45,-20,3,RED);
  path('M-37 -15 L-30 -13 L-21 11 L24 11 L36 -11 H-27Z','#c0e4fa',3.6);
  for(let j=-1;j<=2;j++)line(11*j,-8,10*j,7,2.5,'#4e5686');
  line(-21,0,28,0,2.5,'#4e5686');pop()
}
function cartX(g,row,t){
  const x=((g.offsets[row]+t*g.vel)%412+412)%412-206;
  return row?x*g.dir:-x*g.dir
}
addAct({
  id:'trash',name:'Trash Dash',call:'REACH THE TRASH!',hint:'Tap to hop • Dodge the carts',
  colors:['#5ccdde','#5175c2'],seconds:5.85,yes:'FINE DINING!',no:'CARTWHEEL!',
  init(g){
    g.hop=0;g.from=0;g.jump=null;g.dir=g.rand()<.5?-1:1;g.offsets=[g.rand()*412,g.rand()*412];
    g.vel=136+g.rand()*28;g.y=87;g.bonked=false
  },
  input(g,e){
    if(!isDown(e)||g.jump!==null||g.hop>=3)return;
    g.jump=g.t;g.from=g.y;band.sound('skip',g.hop)
  },
  update(g){
    if(g.jump!==null){
      const p=clamp((g.t-g.jump)/.23);
      g.y=g.from-58*p;
      if(p>=1){g.hop++;g.jump=null}
    }
    for(let j=0;j<2;j++){
      if(abs(g.y-(29-j*58))<21&&abs(cartX(g,j,g.t))<42){
        g.bonked=true;g.finish(false);band.sound('clatter');return
      }
    }
    if(g.hop===3){g.finish(true);g.burst(0,-68);band.sound('crunch')}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,0,356,122,10,'#49446a',3.5);
    for(let i=-8;i<=8;i++)line(22*i-6,0,22*i+6,0,3,'#fff3b6');
    for(let i=-7;i<=7;i++)for(const k of [-1,1])box(i*26,k*59,26,7,1,i%2?RED:MILK,2);
    for(let j=0;j<2;j++){
      const dir=g.dir*(j?1:-1),x=cartX(g,j,g.t),y=29-j*58;
      motionLine(x-48*dir,y,.55,dir<0?0:PI);trolley(x,y,.84,dir,t)
    }
    for(const k of [-1,1]){
      box(k*100,81,67,21,12,'#225c78',2);
      for(let i=-1;i<=1;i++)arrow(k*100+i*18,81+2*sin(t*6+i),.52,-PI/2,MINT);
      dot(76*k,-86,10,'#dad5ff',2);dot(k*111,-84,13,'#afa7c7',2);
      spark(k*52,-89,7+sin(t*9)*3,GOLD)
    }
    box(0,-83,67,44,6,'#258556',3.6);box(0,-84,57,35,6,'#41c68e');
    place(-33,-102,1,-.27+.16*sin(t*6));box(35,0,71,10,4,'#29af81',3.2);pop();
    star(0,-85,13,GOLD,5,.54,2);
    const hop=g.jump===null?0:sin(clamp((g.t-g.jump)/.23)*PI);
    const z=g.result?ease(g.after*5):0,b=g.bonked?ease(g.after*3):0;
    oval(0,g.y+15,24,6,'#251d4c62');
    raccoon(b*141*g.dir,g.y-hop*9+z*85-b*32,.45+hop*.12+z*.96,b*7+sin(t*4)*.04,t,b?'dead':g.result?'joy':'grin',false);
    if(g.result){sock(71,33,.89,-.33,1);twinkles(t,0,0,105,80)}
  }
},()=>raccoon(-4,-1,.54,.06,0))

function ruby(x,y,s,a,t){
  place(x,y,s,a);
  path('M-29 -6 L-17 -19 H17 L29 -6 L0 23Z','#fc3569',4);
  path('M-27 -6 L-16 -17 H15 L26 -6Z','#ff96ba');
  path('M-13 -6 L0 -18 L13 -6 L0 20Z','#f067aa',2.3,'#981d55');
  line(-27,-6,27,-6,2.4);line(-15,-13,-20,-7,3.8,MILK);
  spark(17,-13,5+wave(t,2)*5,MILK,t);pop()
}
function snapper(x,y,s,t,open,mood){
  place(x,y,s);
  oval(76,6,66,63,'#18985b',4);
  place(70,5,1,-open*.46);
  for(let j=0;j<6;j++){
    place(-135+22*j,-4,1,.12);
    path('M-10 0 L1 -26 L11 0Z',MILK,3.2);pop()
  }
  path('M-159 -1 H14 L22 21 Q-91 44 -145 28 Q-164 23 -159 -1Z','#ffde77',4);
  path('M-149 17 Q-98 28 -11 18',null,3.2,'#fd9a2c');pop();
  place(70,2,1,open*.46);
  for(let j=0;j<6;j++){
    place(-147+23*j,-2,1,.06);path('M-10 0 L0 26 L11 0Z',MILK,3.2);pop()
  }
  path('M-164 -5 C-169 -29 -155 -40 -129 -31 Q-72 -34 -51 -49 Q-12 -69 20 -18 L13 0 L-157 1Z','#54d454',4.7);
  line(-143,-26,-120,-24,3,'#abfb45');oval(-146,-16,6,4,INK);
  for(let j=0;j<3;j++)dot(-84+j*15,-17-j*4,5,'#1b9c53');
  pop();
  for(let k of [-1,1]){
    const cx=74+k*17;
    dot(cx,-57,22,'#4fdf6b',4);oval(cx,-57,15,16,MILK,3);
    if(mood==='joy')line(cx-7,-58,cx+7,-58,4);
    else{dot(cx-5,-55,7,INK);dot(cx-6,-57,2.4,MILK)}
  }
  if(mood==='mad')for(let k of [-1,1])line(74+7*k,-65,74+k*32,-79,7);
  pop()
}
addAct({
  id:'snap',name:'Chomp Change',call:'STEAL THE GEM!',hint:'Hold to reach • Lift on green',
  colors:['#28b391','#a3eb58'],seconds:4.8,yes:'SEE YA, GATOR!',no:'CHOMP!',
  init(g){
    g.start=null;g.load=0;g.held=false;g.arm=-144;g.ready=false;g.bite=false;g.speed=.73+g.rand()*.4;g.window=.87-.044*g.level
  },
  update(g){
    if(!g.held)return;
    g.load=(g.t-g.start)/g.speed;g.arm=lerp(-144,-29,clamp(g.load));
    if(g.load>=1&&!g.ready){
      g.ready=true;g.call='LET GO!';g.hint='Lift before the jaws snap';band.sound('sparkle')
    }
    if(g.t-g.start>g.speed+g.window){g.bite=true;g.finish(false);band.sound('chomp')}
  },
  input(g,e){
    if(e==='cancel'){g.held=g.ready=false;g.load=0;g.arm=-144;g.call=this.call;g.hint=this.hint;return}
    if(isDown(e)){g.held=true;g.start=g.t;return}
    if(g.held&&e==='up'){
      g.held=false;g.finish(g.ready,g.ready?null:'EMPTY HANDED!');
      if(g.ready){g.burst(-104,9);band.sound('jackpot')}
    }
  },
  draw(g){
    const t=g.t+g.after,done=g.result!==null,exit=done&&!g.bite?ease(g.after*6):0;
    const x=lerp(g.arm,-140,exit),warn=g.ready&&!done;
    const clampDown=g.bite?1:done?ease(g.after*4):0;
    const snap=warn?sin(t*56)*.091:.04*sin(t*6);
    snapper(29,0,1,t,(1.08+snap)*(1-clampDown),warn?'mad':g.result===false?'joy':'smug');
    if(warn){star(-29,0,50,MINT,12,.78,3,INK,t);twinkles(t,-27,0,48,46)}
    line(-205,11,x,7,33);line(-205,11,x,7,25,'#ffae41');
    for(let i=0;i<7;i++)if(-165+i*22<x-23)line(-165+i*22,-1,-172+i*22,21,4,'#de6531');
    fist(x,4,1.88,1.42);
    ruby(g.result?x+17:-25,g.result?-23*exit:0,.78+exit*.57,-.18+exit*6,t);
    if(!done){
      goCue(-98,-81,g.ready?'LIFT!':'HOLD!',g.ready?MINT:GOLD);
      const u=g.ready?1-clamp((g.t-g.start-g.speed)/g.window):clamp(g.load);
      box(-94,86,134,16,8,INK);if(u)box(-157+63*u,86,126*u,9,5,g.ready?MINT:GOLD)
    }else if(g.bite){
      star(x,0,56,GOLD,11,.64,3,INK,t);shout('OW!',x,0,25,RED,80,-.17)
    }
  }
},()=>{snapper(0,4,.27,0,.65,'mad');ruby(-17,4,.43,.11,1)})

function shortArms(x,y,s,a,t,mood){
  place(x,y,s,a);
  for(let j=0;j<6;j++){
    place(-52-j*10,11+32*sin(j*.45),1,.2*j-.35);
    path('M-13 6 L-11 -15 L13 -2Z','#237f7b',3);pop()
  }
  path('M-22 -49 Q-61 -43 -61 17 Q-73 54 -134 35 C-115 85 -18 96 27 56 Q64 24 27 -25Z','#59d877',4.6);
  oval(15,29,29,39,'#ccf870',0,INK,-.42);
  for(let j=0;j<4;j++)line(7+7*sin(j),5+14*j,28+5*sin(j),3+14*j,3,'#a7d257');
  for(let k of [-1,1]){
    place(k*25,63,1,.07*sin(t*6+k));
    box(0,0,28,27,12,'#43bb66',3.8);
    for(let j=0;j<3;j++)oval(j*8-4,11,4.6,6,MILK,2.4);pop()
  }
  place(23,-48,1,.042*sin(t*6));
  path('M-53 11 Q-67 -47 -20 -47 C26 -48 63 -47 73 -10 Q80 13 64 19 L24 19 L52 27 Q53 45 15 42 Q-44 38 -53 11Z','#61df72',4);
  path('M-4 11 L68 11 Q46 35 10 28Z','#7f274c',3.7);
  for(let j=0;j<4;j++){
    place(j*13+10,12);path('M-6 0 H6 L0 11Z',MILK,2.3);pop()
  }
  oval(58,-2,5,3,INK);oval(40,-3,4,3,INK);dot(-28,-19,6,'#2ba262');
  if(mood==='joy')path('M-14 -9 Q0 -23 10 -10',null,5);
  else{
    oval(-2,-16,14,19,'white',3.7);oval(-7,-14,6,8,INK);dot(-8,-18,2,MILK);
    line(-18,-37,11,-29,6)
  }
  pop();
  for(let i=0;i<2;i++){
    place(i?31:0,i?11:16,.8,.39*sin(t*15+i*2));
    line(0,0,20,-8,11);line(0,0,20,-8,5,'#58d17c');fist(21,-6,.86,-.36);pop()
  }
  pop()
}
addAct({
  id:'itch',name:'Tiny Arms',call:'SCRATCH HIS BACK!',hint:'Rub both itchy spots',
  colors:['#40ccea','#ffeca2'],scene:'forest',seconds:5.2,yes:'AHHHHH!',no:'IT-CHY REX!',
  init(g){
    g.spots=[{x:-45,y:-29},{x:-86,y:40}].map(o=>({...o,charge:0}));
    g.last=null;g.pos=null;g.hit=-1
  },
  input(g,e,x,y){
    if(e==='up'||e==='cancel'){g.last=null;g.pos=null;return}
    const p={x,y};
    if(g.last&&e==='move'){
      for(const o of g.spots){
        if(o.charge>=1||segmentDistance(o.x,o.y,g.last,p)>36)continue;
        const amt=min(78,hypot(x-g.last.x,y-g.last.y));
        if(amt>0)band.sound('scratchy',floor(o.charge*5));
        o.charge=clamp(o.charge+amt/(127+g.level*6));
        if(o.charge===1){g.burst(o.x,o.y);band.sound('pop');g.hit=g.t}
      }
      if(g.spots.every(o=>o.charge===1)){g.finish(true);band.sound('trumpet')}
    }
    g.last=p;g.pos=p
  },
  draw(g){
    const t=g.t+g.after,relief=g.result?ease(g.after*5):0;
    oval(0,83,123,12,'#17464143');
    shortArms(1+relief*13,5-abs(sin(g.after*9))*relief*17,.985,relief*.086,t,g.result?'joy':'mad');
    for(const o of g.spots){
      if(o.charge>=1){spark(o.x,o.y,11+4*sin(t*9));continue}
      const r=24+2*sin(t*12);
      star(o.x,o.y,r+6,RED,9,.68,3,INK,t*.27);
      dot(o.x,o.y,15,'#fb6671',2.6);txt('!',o.x,o.y,21,MILK,'Titan');
      ringStroke(o.x,o.y,r,-PI/2,TAU*o.charge,5,MINT)
    }
    if(!g.result&&g.pos){
      const {x,y}=g.pos;
      line(x,y,x+66,y-56,10);line(x,y,x+66,y-56,5,'#ffc449');
      glove(x-5,y-2,.79,-2.29)
    }else if(g.result){
      twinkles(t,0,0,118,71);for(let i=0;i<3;i++)heart(51+i*38,4-62*g.after+sin(t*7+i)*11,23)
    }else{
      const o=g.spots.find(o=>o.charge<1);
      if(o)glove(o.x+sin(t*9)*24,o.y+37,.84,-.2)
    }
  }
},()=>shortArms(3,6,.31,.13,0,'mad'))

function woolly(x,y,s,a,t,mood='grin'){
  place(x,y,s,a);
  for(let k of [-1,1]){
    const d=sin(t*12)*13*k;
    line(21*k,9,21*k+d,35,8);oval(21*k+d,35,10,5,INK)
  }
  for(let r of [21,17])for(let j=0;j<10;j++){
    const a=j*TAU/10;
    dot(31*cos(a),21*sin(a),r,r===21?INK:MILK)
  }
  oval(0,0,39,26,MILK);
  for(let k of [-1,1])oval(31*k,-12,15,9,'#524461',3.5,INK,k*.3);
  oval(0,1,26,29,'#63536b',4);
  for(let k of [-1,1]){
    oval(10*k,-4,8,11,'#fff',2.6);dot(10*k,-4,4,INK);
    dot(18*k,9,3.1,'#ff999b')
  }
  if(mood==='grin')path('M-8 11 Q-2 22 8 11',null,3.6,MILK);
  else oval(0,15,6,7,INK);
  for(let j=-1;j<=1;j++)dot(13*j,-24+3*abs(j),10,MILK,2.3);
  pop()
}
function piglet(x,y,s,a,t,mood='smug',starlet=false){
  place(x,y,s,a);
  for(let k of [-1,1]){
    const dx=sin(t*14+k*PI/2)*11;
    line(17*k,14,16*k+dx,34,11);
    oval(16*k+dx,34,9,6,'#53223e',2.7);
    place(0,0,k,0,1);
    path('M14 -29 Q40 -63 42 -11Z','#ff7396',4);
    path('M23 -25 L34 -37 L36 -17Z','#d3326e');pop()
  }
  oval(0,-2,44,35,'#fc7297',4.4);oval(-2,-7,40,28,'#ffa3b3');
  for(let k of [-1,1]){
    const u=k*15;
    if(mood==='joy')path(k<0?'M-22 -10 Q-16 -19 -9 -11':'M9 -10 Q15 -19 22 -11',null,4);
    else {oval(u,-12,9,11,'#fff',2.7);dot(u,-11,4.5,INK)}
    oval(k*30,1,7,3,'#ee5078')
  }
  oval(0,8,20,13,'#f9538b',3.4);
  for(let k of [-1,1])oval(k*8,8,3.7,6,INK);
  if(starlet){
    shades(0,-9,.89,-.06);
    place(-3,-32,.73,-.15);box(0,-17,53,41,8,'#3b304b',4.7);
    box(0,-5,54,13,2,GOLD,3);box(0,1,78,10,6,INK,2);
    spark(23,-31,11,MILK,t);pop();
    line(24,19,54,-8+8*sin(t*10),6);fist(54,-8+8*sin(t*10),.94)
  }
  pop()
}
addAct({
  id:'flock',name:'Counting Sheep',call:'COUNT SHEEP!',hint:'Ignore the flying pigs',
  colors:['#4835a1','#ab7df2'],seconds:5.8,yes:'SHEAR GENIUS!',no:'BAAA-D MATH!',
  init(g){
    g.count=1+floor(g.rand()*3);g.line=Array.from({length:g.level>=4?5:4},(_,i)=>i<g.count);
    for(let n=g.line.length-1;n>0;n--){
      const i=floor(g.rand()*(n+1));[g.line[n],g.line[i]]=[g.line[i],g.line[n]]
    }
    g.reveal=.91+g.line.length*.586;g.duration=g.reveal+2.39;g.last=-1;g.answer=0
  },
  update(g){
    const n=floor((g.t-.53)/.586);
    if(n>g.last&&n<g.line.length){
      g.last=n;if(!g.i)band.sound(g.line[n]?'baa':'oink')
    }
    if(g.t>=g.reveal){g.call='HOW MANY SHEEP?';g.hint='Tap the number'}
  },
  input(g,e,x,y){
    if(!isDown(e)||g.t<g.reveal||y<5)return;
    g.answer=2+clamp(round(x/105),-1,1);g.finish(g.answer===g.count);
    if(g.result){g.burst(x,66);band.sound('baa')}
  },
  draw(g){
    const t=g.t+g.after;
    for(let j=0;j<17;j++)spark(164*cos(j*10),-9+86*sin(j*31),3+4*wave(t+j,.4),GOLD,j);
    cloud(-119,-45,.64,'#cfb4f796');cloud(113,27,.52,'#cec8ff7d');
    if(g.t<g.reveal){
      oval(0,127,227,62,'#6fb794',3);
      box(0,53,143,15,4,'#ffb660',3.2);
      for(let n=-2;n<=2;n++){
        place(26*n,52);
        path('M-9 30 V-15 L0 -28 L9 -15 V30Z','#fadde1',3.3);dot(0,0,2.5,INK);pop()
      }
      for(const [j,sheep] of g.line.entries()){
        const f=(g.t-j*.586-.25)/.83;
        if(f<0||f>1)continue;
        const x=lerp(218,-218,f),y=48-97*sin(f*PI);
        motionLine(x+61,y,.52,0);
        (sheep?woolly:piglet)(x,y,.98,.31*cos(f*PI),t,'smug')
      }
    }else{
      const n=g.result!==null?g.count:1;
      for(let j=0;j<n;j++)woolly((j-(n-1)/2)*91,-40+9*sin(t*7+j),n===1?1.3:.84,.09*sin(t*5),t,g.result===false?'o':'grin');
      for(let j=1;j<=3;j++){
        const x=(j-2)*105,col=g.result!==null&&j===g.count?MINT:g.answer===j?RED:MILK;
        box(x,69,83,59,15,INK,4);box(x,63,83,59,15,col,4);txt(j+'',x,61,41,INK,'Titan')
      }
    }
  }
},()=>woolly(0,0,.577,-.08,0))

addAct({
  id:'spot',name:'Spotlight Hog',call:'LIGHT HIM UP!',hint:'Slide to keep the pig in the light',
  colors:['#73348f','#cf306f'],seconds:5.46,yes:'HAMMING IT UP!',no:'IN THE DARK!',
  init(g){
    g.tx=0;g.ty=0;g.x=0;g.y=44;g.charge=0;g.lit=false;g.held=false;
    g.phi=g.rand()*TAU;g.dir=g.rand()<.5?1:-1
  },
  update(g,dt){
    const z=g.t*(1.8+.044*g.level)+g.phi;
    g.tx=g.dir*107*sin(z);g.ty=9+49*sin(z*1.92);
    g.lit=g.held&&hypot(g.x-g.tx,g.y-g.ty)<76-2*g.level;
    if(!g.lit)return;
    const old=g.charge;g.charge=clamp(old+dt/1.13);
    if(floor(old*5)<floor(g.charge*5))band.sound('lights',floor(g.charge*5));
    if(g.charge>=1){g.finish(true);g.burst(g.tx,g.ty);band.sound('stadium')}
  },
  input(g,e,x,y){
    if(e==='up'||e==='cancel'){g.held=false;return}
    if(isDown(e))g.held=true;
    if(g.held){g.x=clamp(x,-162,162);g.y=clamp(y,-103,101)}
  },
  draw(g){
    const t=g.t+g.after,p=g.result?ease(g.after*5):0;
    box(0,8,366,207,21,'#23183e',5);box(0,1,349,181,12,'#422263',4);
    for(let j=-5;j<=5;j++){
      star(j*31,58*sin(j*6+t*.31),8,'#86519b',5,.55,0,INK,t*.8+j);
      dot(j*31,94,5,abs(j+5)<g.charge*11?GOLD:'#af72c9',2)
    }
    for(let k of [-1,1]){
      place(k*180,0,k,0,1);path('M-41 -97 Q-38 -14 -10 18 L-20 90 H2 V-97Z','#d52651',4);
      box(-9,18,24,12,4,GOLD,3);pop()
    }
    const x=g.x*(1-p),y=g.y*(1-p);
    if(g.held||g.result){
      const r=75+36*p;
      c.beginPath();c.moveTo(-14,-126);c.lineTo(x-r,y);c.lineTo(x+r,y);c.lineTo(14,-126);finish('#fff9b622');
      dot(x,y,r,g.lit?'#fff6ae':'#ffc8677a',3.7,'#ffd87c');
      ringStroke(x,y,r,-PI/2,TAU*g.charge,7,MINT)
    }
    const xx=g.tx*(1-p),yy=g.ty*(1-p)+13*p;
    oval(xx,yy+39,42,10,'#18022569');
    piglet(xx,yy,1+p*.5,.17*sin(t*9)+p*TAU,t,g.lit?'joy':'grin',true);
    if(!g.lit&&!g.result){
      place(xx,yy);alpha(.35);dot(0,-3,43,'#170c39');pop();
      if(g.result===null&&!g.held)glove(xx+14,yy+44,.96,-.23)
    }
    if(g.result)twinkles(t,0,0,98,69,13)
  }
},()=>piglet(0,8,.56,.12,0,'joy',true))

function pincer(x,y,s,a,k,closed){
  place(x,y,s*k,a,s);
  path('M-8 24 C-45 16 -47 -21 -21 -38 L-4 -12 Q8 -13 18 -35 C50 -16 40 21 8 25Z','#cf2755',4.8);
  path('M-11 16 Q-42 5 -22 -31 L-5 -6 Q9 -6 19 -29 Q44 0 9 17Z','#ff5143');
  if(closed)path('M-19 -22 L18 -27 Q14 -1 -8 -6Z',RED,2);
  path('M-27 -9 Q-30 2 -20 7',null,5,'#ffac77');pop()
}
function crabKing(x,y,s,a,t,angry=true,claws=false){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    for(let j=0;j<3;j++){
      place(40,6,1,j*.51-.37+.07*sin(t*11+j));
      path('M-3 -8 Q44 -16 38 21 L24 6 L-1 11Z','#ef3154',3.8);pop()
    }
    box(25,-36,17,36,7,RED,4);dot(26,-52,20,MILK,4);
    dot(22,-51,9,INK);dot(19,-54,3.2,'white');
    if(angry)line(7,-56,43,-72,9);
    if(claws)pincer(84,-31,.95,.33*sin(t*8),1,false);
    pop()
  }
  box(0,0,124,69,31,'#e5294a',5);oval(0,-9,57,26,'#ff6445');
  for(const k of [-1,1]){oval(k*41,-8,9,4,'#e82148');dot(k*52,3,3,MILK)}
  path('M-26 -9 Q0 0 26 -9 Q0 41 -26 -9Z',INK,3.4);
  for(let j=-1;j<=1;j++){
    place(j*11,-5-j*j*2,1,j*-.12);path('M-4 0 H4 L0 9Z',MILK);pop()
  }
  crown(-3,-31,.89,-.12);pop()
}
function machineClaw(x,y,s,grip){
  place(x,y,s);
  for(let k of [-1,1]){
    place(0,0,k,-k*grip*.43,1);
    path('M7 1 L42 27 L42 49 L29 68 L33 39 L7 26Z','#7edbfb',4);
    dot(35,33,4,GOLD,1.6);pop()
  }
  box(0,0,41,27,7,'#f3557b',4);dot(0,0,8,GOLD,2.5);pop()
}
addAct({
  id:'claw',name:'The Clawfather',boss:true,call:'BONK THE CLAWS!',hint:'Tap both pincers',
  colors:['#5824ac','#e74894'],seconds:9.6,yes:'JACKPOT!',no:'CRAB RAVE!',
  bossArt(t){crabKing(0,-31,.87,.07*sin(t*6),t,true,true)},
  init(g){
    g.phase=0;g.prize=g.rand()<.5?1:-1;g.hand=0;g.yank=0;g.miss=-2;g.hold=false;g.since=0;
    g.need=[3,4,4,5][g.rank];g.x=g.prize*102;
    g.arms=[-1,1].map((k,j)=>({k,x:k*112,y:1,hp:g.rank>j+1?2:1,last:-2}));
    if(g.rank>=2)g.hint='Tap until both claws pop'
  },
  update(g){
    if(!g.phase){
      for(const o of g.arms){
        o.x=o.k*(111+g.rank*4*sin(g.t*3.1));o.y=4+sin(g.t*(3+g.rank*.69)+o.k)*(9+g.rank*10)
      }
    }else if(g.phase===1&&g.rank>=2)g.x=g.prize*100+sin((g.t-g.since)*(g.rank===2?3:4))*25
  },
  input(g,e,x,y){
    if(e==='cancel'){g.hold=false;return}
    if(g.phase===0){
      if(!isDown(e))return;
      const o=g.arms.find(a=>a.hp&&hypot(a.x-x,a.y-y)<55);
      if(!o)return;
      o.hp--;o.last=g.t;band.sound('clatter');
      if(g.arms.every(a=>!a.hp)){
        g.phase=1;g.call='GRAB THE RACCOON!';g.hint='Slide to aim • Lift to grab';
        g.since=g.t;band.sound('fwoop')
      }
    }else if(g.phase===1){
      if(isDown(e))g.hold=true;
      if(!g.hold)return;
      g.hand=clamp(x,-133,133);
      if(e==='up'){
        g.hold=false;
        if(abs(g.hand-g.x)<45-3*g.rank){
          g.call='PULL HIM OUT!';g.hint='Tap fast anywhere';g.phase=2;
          g.since=g.t;g.hand=g.x;band.sound('clack')
        }else{
          g.miss=g.t;g.hint='Try again • Aim at the raccoon';band.sound('oops')
        }
      }
    }else if(isDown(e)){
      g.yank++;band.sound('lights',g.yank);
      if(g.yank===g.need){g.finish(true);g.burst(g.x,-35);band.sound('jackpot')}
    }
  },
  draw(g){
    const t=g.t+g.after;
    box(0,3,342,208,15,'#382658',5);box(0,0,333,198,14,'#fd4986',4);
    box(0,5,302,165,13,shade(-84,105,'#403382','#b66fcf'),4);
    for(let j=-7;j<=7;j++){
      dot(j*20,-89,5.4,j%2===floor(t*6)%2?MILK:GOLD,2);
      dot(j*20,94,4,Math.abs(j%2)===floor(t*6)%2?MINT:MILK)
    }
    for(let k of [-1,1])for(let j=-3;j<=3;j++)dot(160*k,j*22,5.2,j%2===0?GOLD:MILK,2);
    if(!g.phase){
      for(const o of g.arms){
        if(!o.hp)continue;
        const k=o.k;
        c.beginPath();c.moveTo(39*k,20);c.quadraticCurveTo(81*k,91,o.x,o.y);
        finish(null,24);finish(null,16,'#f33f5b');
        pincer(o.x,o.y,1.02+k*.045,.13*k+sin(t*6)*.13,k,t-o.last<.22);
        dot(o.x,o.y+35,15,INK,2,MILK);txt(o.hp+'',o.x,o.y+35,20,GOLD,'Titan',24)
      }
      crabKing(0,9+5*sin(t*6),.93,.12*sin(t*4),t);
      for(const o of g.arms)if(t-o.last<.3)twinkles(t,o.x,o.y,36,31,5)
    }else{
      const win=g.result?ease(g.after*3.6):0;
      for(let j=0;j<16;j++)dot((j-7.5)*18,73+sin(j*8)*7,15,[MINT,GOLD,'#bf69f0',SKY][j%4],2.9);
      for(const k of [-1,1])if(k!==g.prize)duck(k*92,48,.75,-.21,t);
      piglet(0,48,.71,.17,t,'joy');
      const x=g.hand,ready=abs(x-g.x)<45-3*g.rank,yank=g.yank/g.need;
      const y=38-85*yank;
      if(g.phase===1){
        box(x,5,67,152,14,ready?'#82ffd269':'#ffcf3f44',2.8,ready?MINT:GOLD);
        arrow(x,-15+8*sin(t*11),1.12,PI/2,ready?MINT:GOLD)
      }
      const cy=g.phase===2?lerp(-61,-5-58*yank,ease((t-g.since)*5)):-60+45*sin(clamp((t-g.miss)*3.5)*PI);
      if(win<.95){
        line(x,-78,x,cy,7);line(x-1,-78,x-1,cy,3,MILK);
        machineClaw(x,cy,.76,g.phase===2?1:0)
      }
      raccoon(g.x*(1-win),y*(1-win)+sin(t*6)*3+win*8,.62+win*.89,.12*sin(t*8)+win*TAU,t,g.result?'joy':'shock',false);
      if(g.result){crown(0,-73+4*sin(t*6),1.2,-.12);twinkles(t,0,0,107,78,9)}
      else if(g.phase===2){
        const side=-g.prize;
        goCue(side*74,-25,'TAP!',GOLD);
        for(let j=0;j<g.need;j++)star(side*74+(j-(g.need-1)/2)*24,3,12,j<g.yank?GOLD:'#664188',5,.57,2)
      }
    }
  }
},()=>crabKing(0,7,.29,-.07,0,true,true))

function fairground(t,w,h,horizon){
  const sky=shade(0,horizon,'#fa5077','#ffdc77');
  rect(-w,0,w*2,h,sky);rays(0,horizon*.73,w+h*2,18,.05*t,'#fffbce43');
  for(let j=-12;j<=12;j++){
    const x=j*58+7*sin(t*.9+j),y=horizon*(.12+.41*wave(t*.02+j*.61));
    spark(x,y,6+3*sin(j*4+t*3),MILK,t*.75)
  }
  for(let k of [-1,1]){
    place(k*205,horizon-48,1);
    dot(0,0,108,null,6,'#b5436b');
    dot(0,0,97,null,4,'#df4a68');
    for(let j=0;j<12;j++){
      const a=j*PI/6+t*.22,x=105*cos(a),y=105*sin(a);
      line(0,0,x,y,2.5,'#c13466');
      box(x,y+8,21,20,8,j%2?'#8e4893':'#df4b58',2.8,'#b83f66');
      dot(x,y+5,6,'#ffeda6')
    }
    dot(0,0,23,'#e84865',5,'#c63361');star(0,0,15,GOLD);pop()
  }
  for(let j=-5;j<=5;j++){
    const top=horizon-54-(j%2?25:0),x=j*86;
    line(x,top-24,x,top,3.2,'#823655');place(x,top-24);
    path('M0 0 L25 6 L0 13Z',j%2?RED:MINT,2,'#b63753');pop();
    place(x,top);
    path('M0 0 L-59 57 H59Z',j%2?'#c03a77':'#ec3755',2.6,'#bc3552');
    path('M0 0 L-28 56 H-8Z M0 0 L8 56 H28Z','#ffeac1');pop()
  }
  place(-w,horizon-5);
  gingham(0,0,w*2,h,28,'#a64fa6','#71359273');rect(0,0,2*w,16,'#762853');pop();
  for(let n=-Math.ceil(w/36);n<=w/36;n++)dot(n*18,horizon+2,5.4,abs(n%2)===floor(t*3)%2?MILK:GOLD,1.8,'#ec4440')
}
