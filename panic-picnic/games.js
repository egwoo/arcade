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
  id:'pluck',name:'Nose Job',call:'PLUCK IT!',hint:'Swipe down',colors:['#ff9d60','#ff5972'],seconds:3.45,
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
  id:'soda',name:'Burp Drive',call:'SHAKE IT!',hint:'Tap fast anywhere',colors:['#85effc','#5296ff'],seconds:3.75,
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
  id:'fly',name:'Uninvited Guest',call:'SWAT IT!',hint:'Tap when it lands',colors:['#ffde72','#ff9554'],seconds:3.85,
  yes:'FLY PIE!',no:'IT LIVES!',
  init(g){g.land=1.15+g.rand()*1.07;g.arm=false},
  update(g){if(g.t>=g.land&&!g.arm){g.arm=true;band.sound('tick',2)}},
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
    if(g.result===null&&remain>0)goCue(-111,64,'WAIT...',MILK);
    if(g.result!==null){
      place(0,-159+ease(g.after*12)*156,1,.08);
      box(0,-70,37,114,16,'#fb9770',4);fist(0,-18,2.96,PI/2);pop()
    }
  }
});
addGame({
  id:'find',name:'Frank in Hiding',call:'FIND FRANK!',hint:'Tap the hot dog',colors:['#b3fb86','#42dca9'],seconds:3.25,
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
  id:'toast',name:'Butter Fingers',call:'CATCH IT!',hint:'Slide the toast sideways',colors:['#ffd1e9','#bd8aff'],seconds:3.8,
  yes:'BUTTER HALF!',no:'FLOOR BUTTER!',
  init(g){
    g.x=0;g.fall=(64+g.rand()*64)*(g.rand()<.5?-1:1);g.time=2.12;g.lock=false;g.alignedAt=Infinity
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
    g.alignedAt=abs(g.x-g.fall)<=46?min(g.alignedAt,playTime):Infinity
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
  id:'puff',name:'Puffer Problems',call:'PUFF UP!',hint:'Hold, release in green',colors:['#59e2f8','#3975dd'],seconds:4.1,
  yes:'PUFF DADDY!',no:'DEFLATED!',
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
