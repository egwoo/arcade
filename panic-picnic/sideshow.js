'use strict';
// Through the second curtain. Seven sideshow acts and a very small getaway car.
function pharaoh(x,y,s,a,t,joy){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    path('M25 -29 Q60 -60 49 -22 L54 1 Q58 25 68 41 L37 51 L21 13Z',GOLD,4.6);
    path('M43 9 L54 6 L57 15 L42 19Z M45 28 L61 24 L65 32 L43 39Z','#1e99c7',2.6);pop()
  }
  oval(0,3,48,37,'#f99845',4.5);
  oval(0,10,39,25,'#ffe2a7');
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    if(joy)path('M10 3 Q22 -14 31 3',null,4.4);
    else{
      oval(20,1,10,12,MILK,3.2);oval(20,0,4,9,INK);
      path('M10 -2 Q18 -14 32 -5 L38 -8',null,4.1)
    }
    for(let j=0;j<2;j++)line(27,11+j*6,47,6+j*12,3);
    path('M0 15 Q10 25 13 15',null,3.3);pop()
  }
  oval(0,12,6,4,RED,2.6);
  path('M-43 -12 Q0 -16 43 -12 L41 -29 Q0 -40 -41 -29Z','#1eb9df',4);
  for(let j=-2;j<=2;j++)line(j*15,-27+j*j,j*15,-16,6,GOLD);
  dot(0,-30,13,GOLD,3);ruby(0,-30,.28,.05,t);
  pop()
}
addAct({
  id:'mummy',name:'King Tut Tut',call:'UNWRAP!',hint:'Keep swiping down to unroll',
  colors:['#ffbc5a','#e9705c'],seconds:4.8,yes:'CAT’S PAJAMAS!',no:'STILL WRAPPED!',
  init(g){g.last=null;g.rolled=0;g.length=281+g.level*14;g.tug=-1},
  input(g,e,x,y){
    if(e==='cancel'){g.last=null;return}
    if(isDown(e))g.last=y;
    if(g.last===null)return;
    const before=g.rolled;
    g.rolled+=max(0,y-g.last);
    if(floor(before/36)!==floor(g.rolled/36)){band.sound('reel',floor(g.rolled/36));g.tug=g.t}
    g.last=e==='up'?null:y;
    if(g.rolled>=g.length){g.finish(true);g.burst(0,38);band.sound('meow')}
  },
  draw(g){
    const t=g.t+g.after,p=clamp(g.rolled/g.length),tug=1-clamp((t-g.tug)*4);
    for(let k of [-1,1]){
      place(122*k,49,1,0,1);
      path('M-81 36 L0 -124 L76 36Z','#d66e49',3,'#b65442');
      path('M-81 36 L0 -124 L-6 36Z','#ffd47c');
      for(let j=0;j<6;j++)line(-14-j*10,-92+j*22,8+j*10,-92+j*22,2.7,'#aa3e343d');pop()
    }
    oval(-23,89,101,12,'#67153e5c');
    place(-27+3*sin(t*39)*tug,g.result?-13*abs(sin(t*9)):0,1,.04*sin(t*4)+tug*.094*sin(t*24));
    for(let k of [-1,1]){
      line(k*21,45,k*25,76,22);line(k*21,45,k*25,76,15,'#f99845');
      oval(k*27,77,19,10,'#ffe4ad',3.7);
      const y=1+48*(1-p)-sin(t*13)*p*12;
      line(k*26,13,k*56,y,24);line(k*26,13,k*56,y,17,'#f99845');oval(k*56,y,12,13,'#ffe4ad',3)
    }
    box(0,20,74,72,27,'#feaa4b',4);
    oval(0,12,25,27,'#ffe5af');
    path('M-37 27 Q0 33 37 27 L42 62 L6 65 L0 52 L-7 65 L-42 62Z','#ff619b',4);
    for(let k of [-1,1]){heart(k*15,42,12,MILK);heart(k*31,53,9,MILK)}
    box(0,30,80,10,5,MILK,3);
    pharaoh(0,-44,.97,.03*sin(t*4),t,g.result);
    const exposed=9*p;
    for(let j=0;j<9;j++){
      if(j+1<=exposed)continue;
      const y=66-13*j,f=clamp(j+1-exposed),w=108+(j===8?12:0);
      place(w*(1-f)*.5,y,1,.08*(j%2?-1:1));
      box(0,0,w*f,21,8,j%2?'#fff1c9':'#ffe1a0',3.4);
      if(f>.85)line(-33,-1,38,-1,2.2,'#ecb870');
      pop()
    }
    pop();
    if(!g.result){
      const y=-24+min(61,max(-22,g.last||0))*.41,top=62-p*104;
      line(24,top,100,y,25);line(24,top,100,y,19,MILK);
      box(100,y+48,55,99,3,MILK,3.6);
      for(let j=0;j<3;j++){
        const v=(g.rolled+j*31)%93;
        for(let k=-2;k<=2;k++)line(98+k*10,y+v,102+k*10,y+v,2,'#dfb598')
      }
      dot(99,y,35,MILK,4);dot(99,y,26,'#ffedb6',2);dot(99,y,13,'#a5683e',3);
      place(99,y,1,g.rolled*.066);dot(16,12,5,RED);pop();
      arrow(100,y+60+6*sin(t*7),1.2,PI/2,MINT)
    }else twinkles(t,0,-5,140,87,13)
  }
},()=>pharaoh(0,-1,.493,-.12,0,true))

function suspect(x,y,s,a,t,eyes,mouth){
  place(x,y,s,a);
  for(let k of [-1,1]){
    oval(k*47,0,18,23,'#f4a478',4);
    for(let j=0;j<4;j++)dot(k*(42+8*sin(4*j)),-52+14*j,14,'#e44454',4)
  }
  box(0,2,103,126,47,'#ffc17b',4.5);
  oval(0,19,48,36,'#fff1c2');
  oval(0,-53,41,9,'#19518a',4);box(0,-67,54,27,6,SKY,4);box(0,-58,55,10,4,RED,3.2);
  if(eyes===2){
    oval(0,-26,23,19,MILK,3.3);
    oval(3*sin(3*t),-25,12,15,INK);dot(-1,-31,3,MILK)
  }
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    if(eyes===0){
      oval(20,-21,13,18,MILK,3.4);oval(17,-20,6,10,INK);dot(16,-24,2.9,MILK);
      line(12,-39,29,-44,4)
    }else if(eyes===1){
      path('M0 -32 Q17 -36 42 -30 L38 -14 Q23 5 8 -13Z',INK,3.9);
      line(23,-27,15,-18,4,MILK);line(32,-26,24,-17,2.7,MILK)
    }
    if(mouth===0)path('M0 14 Q9 2 22 17 Q34 28 42 14 Q42 43 0 33Z',INK,3);
    pop()
  }
  if(mouth===1){
    box(0,25,49,25,12,MILK,4);line(-21,25,21,25,3);
    for(let j=-1;j<=1;j++)line(12*j,15,12*j,35,2.6)
  }else if(mouth===2){
    path('M-30 26 Q-10 0 0 17 Q14 1 30 26 Q0 64 -30 26Z','#ff3c77',4);
    line(-12,26,12,26,4);oval(-6,34,5,2,MILK)
  }
  dot(0,0,13,RED,3);oval(-4,-5,4,3,MILK);pop()
}
addAct({
  id:'mug',name:'Mug Shots',call:'MATCH HIS FACE!',hint:'Tap the eyes or mouth on the right',
  seconds:5.8,colors:['#38d2c1','#3280ca'],yes:'TWINS!',no:'DISTANT COUSINS!',
  init(g){
    g.want=[floor(g.rand()*3),floor(g.rand()*3)];
    g.have=g.want.map((n,i)=>(n+1+(g.rand()<((i||g.level>2)?.51:.18)?1:0))%3);
    g.tap=-1;g.part=-1
  },
  input(g,e,x,y){
    if(!isDown(e)||x<-8)return;
    g.part=Number(y>0);g.tap=g.t;
    g.have[g.part]=(g.have[g.part]+1)%3;band.sound('slideClick',g.have[g.part]);
    if(g.have.every((n,i)=>n===g.want[i])){g.finish(true);g.burst(86,-16);band.sound('shutter')}
  },
  draw(g){
    const t=g.t+g.after,dt=t-g.tap;
    for(let i=0;i<2;i++){
      const x=i?85:-85;
      place(x,0,1,i?.015:-.037);
      box(0,6,152,201,15,INK,4);box(0,1,151,201,15,i?GOLD:MILK,4);
      box(0,-6,133,158,9,i?'#ff977c':'#cfbbdc',3.4);
      for(let y=-3;y<4;y++)line(-62,y*20,62,y*20,2.6,'#33152940');
      suspect(0,1,.94,i&&dt<.18?sin(t*34)*.072:0,t,...(i?g.have:g.want));
      if(i&&!g.result)for(let j=0;j<2;j++){
        const ok=g.have[j]===g.want[j];
        box(56,j*61-30,26,38,9,ok?MINT:MILK,3);
        if(ok){place(56,j*61-30);path('M-6 0 L-2 5 L6 -5',null,3.5);pop()}
        else arrow(56,j*61-30,.59,0,GOLD)
      }
      txt(i?g.result?'FOUND!':'TAP HERE':'WANTED',0,86,18,INK,'Titan',131);pop()
    }
    if(g.result)twinkles(t,75,0,78,84,8)
  }
},()=>suspect(0,3,.426,.09,0,1,0))

function mimeArtist(x,y,s,a,t,joy){
  place(x,y,s,a);
  box(0,33,80,68,29,MILK,4);
  for(let j=0;j<3;j++)box(0,31+j*12,76-8*(j===2),7,4,INK);
  for(let k of [-1,1])line(26*k,16,19*k,64,7,RED);
  box(0,21,83,16,8,RED,4);
  path('M-26 21 L-60 48 L-40 46 L-34 62 L-13 24Z',RED,3.5);
  for(let k of [-1,1])dot(k*42,-13,12,INK);
  oval(0,-10,46,37,MILK,4.2);
  face(0,-9,1,joy?'joy':'smug',t);
  path('M-20 -12 L-13 0 L-7 -11 M7 -12 L13 0 L20 -11',null,2);
  oval(0,-40,50,12,INK);oval(6,-49,43,15,INK,0,INK,.13);
  dot(-18,-65,7,RED,2);line(-10,-53,13,-56,3.6,'#9672a0');
  pop()
}
addAct({
  id:'mime',name:'Contrary Larry',call:'DO THE OPPOSITE!',hint:'Swipe against his arrow',
  seconds:4.7,colors:['#f387cd','#7756b8'],yes:'SPEECHLESS!',no:'COPYCAT!',
  init(g){
    g.moves=[floor(g.rand()*4)];
    while(g.moves.length<(g.level>=5?3:2))g.moves.push((g.moves.at(-1)+1+floor(g.rand()*3))%4);
    g.step=0;g.last=-1;g.from=null
  },
  input(g,e,x,y){
    if(e==='cancel'){g.from=null;return}
    if(isDown(e))g.from={x,y};
    if(!g.from)return;
    const dx=x-g.from.x,dy=y-g.from.y;
    if(hypot(dx,dy)>32){
      const j=abs(dx)>abs(dy)?dx<0?2:0:dy<0?3:1;
      g.from=null;g.last=g.t;
      if((j+2)%4!==g.moves[g.step]){g.finish(false);band.sound('raspberry');return}
      band.sound('honk',g.step);g.step++;
      if(g.step===g.moves.length){g.finish(true);g.burst(64,0)}
    }else if(e==='up')g.from=null
  },
  draw(g){
    const t=g.t+g.after,u=clamp((t-g.last)*5),a=(g.moves[g.step]||0)*PI/2;
    box(62,0,168,157,25,INK,4);box(62,-5,165,155,25,'#87e7e1',4);
    for(let k=0;k<8;k++){
      dot(62+sin(k*.785)*66,-5+cos(k*.785)*66,5,k%2===floor(t*5)%2?GOLD:MILK,2.7)
    }
    place(62,-7,.53+.47*ease(u));
    if(!g.result)arrow(cos(a)*5*sin(t*9),sin(a)*5*sin(t*9),2.64,a,RED);
    else star(0,0,54,GOLD,8,.68,5,INK,t*2);pop();
    place(-85,0,1,sin(t*4)*.065);
    mimeArtist(0,0,1.06,.03*sin(t*3),t,g.result);
    const x=38+28*cos(a),y=38*sin(a);
    line(28,32,x,y,16);glove(x,y,1.22,a+PI*.5);
    glove(-51,16,.96,-.46+.23*sin(6*t));pop();
    for(let j=0;j<g.moves.length;j++)dot(62+(j-(g.moves.length-1)/2)*22,94,8.4,j<g.step?GOLD:MILK,3)
  }
},()=>{mimeArtist(-6,0,.44,-.12,0,true);glove(17,7,.54,.3)})

function alarmSwitch(x,y,s,a,t,mood){
  place(x,y,s,a);
  oval(0,12,39,26,'#64638a',4);
  oval(0,6,39,25,'#a9d0da',4);
  for(let k of [-1,1])dot(26*k,14,3,INK);
  box(0,0,58,34,11,'#ae1b36',4);
  oval(0,-9,29,21,RED,3.4);
  oval(-13,-21,8,4,'#fff9',0,INK,-.36);
  face(0,-10,.59,mood,t);
  for(let k of [-1,1]){
    const u=k*.3*sin(t*14);
    line(k*21,25,k*29,34+u*12,6);
    sneaker(k*27,34+u*12,k,.18*k)
  }
  pop()
}
addAct({
  id:'nope',name:'Do Not Press',call:'DODGE!',hint:'Drag the button away from each X',
  duelHint:'Drag away from X • Furthest wins',
  colors:['#c7befc','#7370d6'],seconds:4.66,yes:'UNTOUCHABLE!',no:'BUTTON MASHED!',
  judge(a,b){return round(b.margin)-round(a.margin)},
  init(g){
    g.x=0;g.y=4;g.held=false;g.margin=0;g.index=-1;g.target=null;
    g.attacks=3;g.sides=[-1,1,0].map(v=>v||Math.sign(g.rand()-.5));
    if(g.rand()<.5)g.sides.reverse()
  },
  input(g,e,x,y){
    if(e==='cancel'){g.held=false;return}
    if(isDown(e))g.held=true;
    if(g.held){g.x=clamp(x,-128,128);g.y=clamp(y,-72,63)}
    if(e==='up')g.held=false
  },
  update(g){
    const period=g.duration/g.attacks,n=min(g.attacks-1,floor(g.t/period));
    if(n!==g.index){
      g.index=n;g.target={x:g.x,y:g.y,side:g.sides[n]};g.struck=false;
      band.sound('alertCue',n)
    }
    g.wind=g.t/period-n;
    if(g.wind>=.766&&!g.struck){
      g.struck=true;
      const away=hypot(g.x-g.target.x,g.y-g.target.y);
      band.sound('stamp');
      if(away<56){g.finish(false);return}
      g.margin+=away;
      if(n===g.attacks-1){g.finish(true);g.burst(g.x,g.y)}
    }
  },
  draw(g){
    const t=g.t+g.after,o=g.target||{x:0,y:0,side:1},u=(g.wind||0)+g.after*.75;
    box(0,2,340,211,24,INK,4);box(0,-2,336,209,24,'#686898',4);
    for(let k of [-1,1])for(let j of [-1,1]){
      dot(k*148,j*85,9,'#bbbfe9',3);line(k*151,j*85-4,k*145,j*85+4,3)
    }
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)dot(i*40,j*38,3.6,'#494370');
    if(!g.struck){
      dot(o.x,o.y,54,'#ff7b6889',4,MILK);dot(o.x,o.y,54+18*(1-clamp(u/.77)),null,3,RED);
      for(let k of [-1,1])line(o.x+28*k,o.y-28,o.x-28*k,o.y+28,9,RED)
    }
    const press=g.result===false&&g.struck;
    place(g.x,g.y,.88,0,press?.44:.88);
    alarmSwitch(0,0,1,g.held?sin(t*14)*.13:0,t,g.result?'joy':press?'dead':'panic');pop();
    const q=clamp((u-.61)/.16),fall=q-ease((u-.84)/.17);
    if(!g.result||g.after<.24){
      const x=o.x+(1-fall)*(o.side*148-o.x),y=o.y+(1-fall)*((o.y>0?-69:64)-o.y);
      const a=atan2(o.y>0?94:-94,o.x-o.side*167)+PI*.5;
      place(x,y,1,a);
      line(0,43,0,406,44);line(0,43,0,406,35,GOLD);
      glove(0,46,2.12);pop()
    }
    if(g.struck)fieldBurst(o.x,o.y,(u-.766)*1.7,press?RED:MILK);
    for(let j=0;j<3;j++)star(23*(j-1),-91,10,j<=g.index-Number(!g.struck||press)?GOLD:'#8782a8',5,.56,2.4)
  }
},()=>{alarmSwitch(-4,3,.58,-.2,0,'shock');glove(15,-14,.74,-2.32)})

function highBird(x,y,s,t,mood,legHeight){
  place(x,y,s);
  for(let k of [-1,1]){
    const bounce=sin(t*11)*k,ax=13*k,y=20-legHeight,elbow=ax+15-bounce*9;
    for(let w of [11,5]){
      const col=w>6?INK:'#ffe48c';
      line(ax,y,elbow,y/2,w,col);line(elbow,y/2,ax+bounce*12,0,w,col)
    }
    sneaker(ax+bounce*12,0,1,.21*bounce)
  }
  place(0,-legHeight,1,.036*sin(t*8));
  path('M-39 5 Q-69 -5 -70 -29 L-19 -14Z','#ec4883',4);
  oval(-8,0,44,26,'#fc79a0',4.2);
  path('M-49 -2 Q-23 -24 1 -4 Q-12 24 -49 -2Z','#ffbbd5',3.5);
  for(let w of [21,13]){
    const col=w>15?INK:'#ff9dbd';
    line(23,0,34,-28,w,col);line(34,-28,26,-49,w,col)
  }
  dot(25,-51,24,'#ff9dbd',4);face(24,-53,.56,mood,t);
  path('M35 -55 Q64 -57 60 -31 L37 -40Z',GOLD,3.4);
  path('M54 -47 Q60 -44 60 -31 L50 -36Z',INK);
  for(let j=-1;j<=1;j++)line(17,-73,15+9*j,-82,3.7);
  pop();pop()
}
addAct({
  id:'stilts',name:'Leg Day',call:'STRETCH!',hint:'Slide up to walk over the cactus',
  seconds:5.86,colors:['#67d7f6','#e8da9d'],yes:'FLA-MINGO!',no:'OUCH!',
  init(g){g.height=59;g.x=186;g.iGate=0;g.held=false;g.score=0;g.passed=false},
  judge(a,b){return round(b.score)-round(a.score)},
  input(g,e,x,y){
    if(e==='cancel'){g.held=false;return}
    if(isDown(e))g.held=true;
    if(g.held)g.height=clamp(94-y,33,155);
    if(e==='up')g.held=false
  },
  update(g){
    const u=g.u*2-g.iGate;
    g.x=190-u*366;
    if(abs(g.x+61)<43){
      const h=g.height;
      if(!g.iGate?h<104:h>66){g.finish(false);band.sound('splat');return}
    }
    if(g.x<-105&&!g.passed){
      g.score+=g.iGate?156-g.height:g.height;g.passed=true;
      if(g.iGate){g.finish(true);g.burst(-61,1);band.sound('tweet')}
    }
    if(!g.iGate&&u>=1){
      g.iGate=1;g.passed=false;g.x=190;g.call='DUCK!';g.hint='Slide down to duck under the bar';band.sound('skip',1)
    }
  },
  draw(g){
    const t=g.t+g.after,x=g.x;
    for(let j=0;j<4;j++)cloud((j*94+g.t*19)%430-214,-63+j%2*41,.46,'#fff9');
    line(-184,91,184,91,15,'#b8694b');line(-185,85,185,85,9,GOLD);
    for(let j=0;j<9;j++)line((j*45+400-g.t*69)%405-210,95,(j*45+400-g.t*69)%405-200,95,2.6,INK);
    if(!g.iGate){
      place(x,82);
      for(let k of [-1,1]){
        line(0,-24,k*26,-38,19);line(k*26,-38,k*26,-60,19);
        line(0,-24,k*26,-38,13,'#49ca82');line(k*26,-38,k*26,-60,13,'#49ca82')
      }
      box(0,-36,35,78,14,'#52d88d',4);
      star(0,-75,12,RED,6,.51,2.6);face(0,-46,.44,'smug',t);
      for(let j=0;j<3;j++)line(-5+j*6,-25,-5+j*6,-7,2.5,'#298977');pop()
    }else{
      line(x,-110,x,-51,8);box(x,-78,46,69,11,RED,4);
      for(let j=0;j<2;j++)box(x,-96+j*22,41,11,1,MILK);
      box(x,-56,49,35,11,GOLD,3.4);face(x,-57,.51,'mad',t)
    }
    highBird(-61,79,.88,g.result===false?1:t,g.result?'joy':g.result===false?'dead':'grin',g.height);
    if(g.x>55)arrow(78,sin(t*8)*8,1.25,g.iGate?PI/2:-PI/2,MINT)
  }
},()=>highBird(-2,25,.37,0,'grin',63))

function ghostEngine(x,y,s,a,t){
  place(x,y,s,a);
  for(let j=0;j<3;j++)dot(23-j*9,-34-j*8+sin(t*8+j)*3,6+j*2,MILK,2.5);
  box(-12,-4,47,49,7,'#9858f4',4);
  dot(-14,-10,14,MILK,3);face(-14,-9,.36,'o',t);
  box(-14,-29,51,10,5,'#52eabf',3.5);
  box(22,-12,14,33,4,RED,3);box(22,-27,25,10,4,GOLD,3);
  box(18,6,48,30,7,MINT,4);
  line(18,-5,18,17,5,INK);dot(39,3,10,GOLD,3);
  box(4,19,89,13,5,RED,3);
  for(let j=-1;j<=1;j++){
    const x=j*26;
    dot(x,27,12,GOLD,3.3);dot(x+5*sin(t*9),27+5*cos(t*9),3.6,INK)
  }
  pop()
}
function trackRail(x,y,a,turn){
  place(x,y,1,a);
  for(let k of [-1,1])if(turn){
    const r=37+6*k;
    c.beginPath();c.arc(-37,37,r,-PI/2,0);finish(null,7,INK);finish(null,3,MILK)
  }else{
    line(-37,6*k,37,6*k,7,INK);line(-37,6*k,37,6*k,3,MILK)
  }
  pop()
}
addAct({
  id:'rails',name:'Ghost Train',call:'FIX THE TRACK!',hint:'Tap the pink tiles to turn them',
  colors:['#7f56cf','#4d4575'],seconds:6.35,yes:'ALL A-BOO-ARD!',no:'DERAILED!',
  init(g){
    // Every bend has two visible neighbours. The other two cells are scenery.
    g.flip=g.rand()<.5?-1:1;
    g.tiles=[[-74,-37,0],[-74,37,2],[0,37,0],[74,37,1],[74,-37,3]].map(([x,y,d],i)=>
      ({x,y,d,straight:i===2,turn:0,changed:-2}));
    const choices=g.tiles.slice();
    for(let i=0;i<(g.level<4?2:3);i++){
      const tile=choices.splice(floor(g.rand()*choices.length),1)[0];
      tile.turn=(!i&&!tile.straight&&g.rand()<.62)?2:1
    }
  },
  input(g,e,x,y){
    if(!isDown(e))return;
    const o=g.tiles.find(v=>abs(x-v.x)<=37&&abs(y*g.flip-v.y)<=37);
    if(!o||!o.turn)return;
    o.turn--;o.changed=g.t;band.sound('rail');
    if(g.tiles.every(v=>!v.turn)){g.finish(true);g.burst(o.x,o.y*g.flip);band.sound('train')}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,3,238,164,18,INK,3);box(0,0,234,158,15,'#47346d',3);
    place(0,0,1,0,g.flip);
    for(const o of g.tiles){
      const d=clamp((t-o.changed)*9);
      box(o.x,o.y,72,72,10,o.turn?'#fe769d':'#75c8ba',3);
      const a=(o.d-o.turn-1+ease(d))*PI/2;
      trackRail(o.x,o.y,a,!o.straight);
      if(o.turn){
        place(o.x+24,o.y-24,1,0,g.flip);
        dot(0,0,10,GOLD,2);
        path('M-5 1 Q-5 -6 1 -5 Q6 -5 5 1 L5 3 M2 0 L5 4 L8 0',null,2.2);pop()
      }
    }
    trackRail(-148,-37,0,false);trackRail(148,-37,0,false);pop();
    eggGhost(0,-33*g.flip+cos(t*5)*4,.55,.1*sin(t*3),t);
    const p=clamp(g.after*1.12),x=lerp(-141,144,p);
    // Ride across the two bends when the last connection snaps into place.
    const yy=clamp((119-abs(x))/75);
    ghostEngine(x,(-37+74*(.5-.5*cos(yy*PI)))*g.flip-7+2*sin(t*25),.605,.045*sin(t*13),t);
    if(!g.result){line(145,-37*g.flip-44,145,-37*g.flip+8,4);star(145,-37*g.flip-35,17,GOLD,5,.5,3,INK,t)}
  }
},()=>ghostEngine(-1,4,.608,-.15,0))

function hedgeBall(x,y,s,a,t,mood){
  place(x,y,s,a);
  star(0,0,49,'#8a4b57',15,.77,4);
  star(0,0,39,'#ba6d53',15,.72);
  for(let k of [-1,1])dot(k*20,-16,11,'#f7a875',3);
  path('M-30 6 Q-34 -27 0 -13 Q32 -25 30 6 Q27 30 0 33 Q-27 30 -30 6Z','#ffe7b6',3.2);
  face(0,7,.76,mood,t);oval(0,11,6,4.9,INK);dot(-2,9,1.5,MILK);
  for(let k of [-1,1])oval(22*k,26,8,6,'#f8b280',2.7);
  pop()
}
addAct({
  id:'juggle',name:'Prickle Toss',call:'KEEP THEM UP!',hint:'Tap either side to bounce its hedgehog',
  duelHint:'Tap each side • Higher average wins',
  colors:['#f64c83','#8237bd'],seconds:4.8,yes:'ON A ROLL!',no:'POINT TAKEN!',
  init(g){
    const side=g.rand()<.5?1:-1;
    g.hogs=[-1,1].map(k=>({x:k*79,y:k===side?-39:-49,vy:k===side?-151:-64,hit:-1,spin:0}));
    g.lift=0
  },
  judge(a,b){return round(b.lift)-round(a.lift)},
  input(g,e,x){
    if(!isDown(e))return;
    const o=g.hogs[Number(x>0)];
    if(g.t-o.hit<.17||o.vy<-55)return;
    o.vy=-sqrt(max(1600,2*344*max(5,o.y+72)));o.hit=g.t;
    band.sound('boing')
  },
  update(g,dt){
    for(const o of g.hogs){
      o.y+=o.vy*dt+.5*344*dt*dt;o.vy+=344*dt;
      o.spin+=dt*o.vy*.014*Math.sign(o.x);
      g.lift+=dt*(85-o.y);
      if(o.y>80){g.finish(false);band.sound('splat');return}
    }
    if(g.u>=.98){g.finish(true);g.burst(0,10);band.sound('fanfare')}
  },
  draw(g){
    const t=g.t+g.after;
    for(let k of [-1,1]){
      place(146*k,0,k,0,1);
      for(let j=0;j<3;j++)box(-16+j*22,1,36,213,17,j%2?'#af275c':'#d63d6b',3.4);
      box(2,16,79,22,11,GOLD,4);star(-19,15,17,GOLD,6,.61,3.1);pop()
    }
    for(let j=-5;j<=5;j++)line(0,17*j-5,0,17*j+3,4,'#fff9');
    for(const o of g.hogs){
      const k=Math.sign(o.x),u=clamp((t-o.hit)*4);
      oval(o.x,97,51,9,'#3e124e42');
      line(o.x-46,84,o.x+46,84,4,o.y>39?RED:MILK);
      const bounce=sin(u*PI)*19;
      glove(o.x,91-bounce,1.3,k*-.34);
      hedgeBall(o.x,o.y,.78,o.spin,t,g.result?'joy':o.y>18?'shock':'grin');
      if(u<1)for(let n=-1;n<=1;n++)spark(o.x+n*29,78-u*47+n*9,10*(1-u),GOLD);
      if(o.hit<0)arrow(o.x-k*35,47+6*sin(t*7),.79,-PI/2,GOLD)
    }
  }
},()=>hedgeBall(0,0,.644,-.19,0,'shock'))

function clownHead(x,y,s,a,t,j,mood='grin'){
  const hair=['#fa4e55','#69e5cd','#b974f2','#ff842d','#62b5f7'][j%5];
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(33*k,-11,1);
    for(let i=0;i<5;i++)dot(11*cos(i*1.26),11*sin(i*1.26),11,hair,3.5);
    dot(0,0,15,hair);pop()
  }
  oval(0,1,35,34,MILK,4);
  oval(0,14,23,14,'#ffa290');
  for(let k of [-1,1]){
    place(k*14,-7);path('M-10 8 L0 -18 L10 8Z',hair);pop()
  }
  face(0,0,.89,mood,t);
  dot(0,4,9.6,RED,3);dot(-3,1,2.3,MILK);
  place(-6,-32,1,.17);
  path('M-14 0 L0 -29 L17 0Z',hair,3.1);dot(0,-28,7,GOLD,2.7);box(1,0,37,7,3,GOLD,2.9);pop();
  pop()
}
function clownCar(x,y,s,a,t,count,zoom=0){
  place(x,y,s,a);
  path('M-66 10 L-64 -24 Q-25 -78 40 -47 Q63 -38 71 8Z','#88eaff',5);
  path('M-43 -24 Q-24 -45 14 -41',null,7,'#fff8');
  for(let i=0;i<count;i++){
    const dx=(i-(count-1)*.5)*min(32,83/max(1,count-1));
    clownHead(dx,-18-i%2*11+4*sin(t*11+i),.46,.18*sin(t*7+i*6),t,i,'joy')
  }
  path('M-83 0 Q-73 -24 -42 -9 Q-1 8 30 -9 Q76 -27 95 9 L90 33 Q71 49 -60 39 Q-85 34 -83 0Z',RED,5);
  box(-3,28,187,13,6,MILK,4);
  box(-4,5,42,33,9,GOLD,3.5);
  star(-5,6,13,RED,5,.57,2.6,INK,.15);
  dot(79,3,11,GOLD,3);dot(76,0,4,MILK);box(-73,5,12,19,5,GOLD,3);
  for(let k of [-1,1]){
    place(k*55,36,1,zoom);
    dot(0,0,22,INK);dot(0,0,13,MINT,3,MILK);dot(5,3,4,INK);pop()
  }
  pop()
}
function gasSnack(n,x,y,s,t){
  if(n===0)duck(x,y,s*.67,.03*sin(t*8),t);
  if(n===1)donut(x,y,s*.92,.1*sin(t*4),t,'joy');
  if(n===2)banana(x-5*s,y,s*.61,.14*sin(t*7),t,'grin')
}
addAct({
  id:'car',name:'Clown Carpool',boss:true,call:'ALL ABOARD!',hint:'Tap every clown to pack the car',
  bossArt(t){clownCar(0,-35+sin(t*26)*4,.994,-.09+sin(t*5)*.09,t,4,t*8)},
  seconds:10.75,colors:['#f79143','#ce3768'],yes:'VALET OF THE YEAR!',no:'NO PARKING!',
  init(g){
    g.phase=0;g.seats=2+g.rank;g.loaded=0;g.grab=-1;
    g.clowns=[[-119,22],[119,22],[0,-65],[98,-66],[-98,-66]].slice(0,g.seats)
      .map(([x,y],j)=>({x,y,home:x,j,hit:-1}));
    g.want=floor(g.rand()*3);g.fuel=g.rank>=2?2:1;
    g.move=0;g.miss=-1;g.x=-128;g.dir=1;
    g.stop=27+g.rand()*44;g.safe=46-g.rank*5
  },
  update(g){
    if(!g.phase)for(const o of g.clowns)o.x=o.home+g.rank*4*sin(g.t*3.7+o.j);
    if(g.phase===2){
      // A missed stop sends the car around again, never straight to a loss.
      const u=(g.t-g.move)*(.293+.036*g.rank);
      g.x=-128*cos(u*TAU);g.dir=sin(u*TAU)>=0?1:-1
    }
  },
  input(g,e,x,y){
    if(e==='cancel'){g.grab=-1;return}
    if(!g.phase){
      if(!isDown(e))return;
      const o=g.clowns.find(v=>v.hit<0&&hypot(x-v.x,y-v.y)<47);
      if(!o)return;
      o.hit=g.t;g.loaded++;band.sound('honk',o.j);
      if(g.loaded===g.seats){
        g.phase=1;g.call='FUEL UP!';g.hint='Drag its snack onto the car'
      }
    }else if(g.phase===1){
      if(isDown(e)&&y>7)g.grab=clamp(round(x/106)+1,0,2);
      if(g.grab<0)return;
      g.gx=x;g.gy=y;
      if(e!=='up')return;
      if(hypot(x+42,y+46)<81){
        if(g.grab===g.want){
          --g.fuel;band.sound('crunch');
          if(g.fuel){
            g.want=(g.want+1+floor(g.rand()*2))%3;g.call='STILL HUNGRY!'
          }else{
            band.sound('engine');g.phase=2;g.move=g.t;g.call='PARK IT!';g.hint='Tap when the star is in green'
          }
        }else{g.miss=g.t;band.sound('oops')}
      }
      g.grab=-1
    }else if(isDown(e)){
      if(abs(g.x-g.stop)<=g.safe){
        g.finish(true);g.burst(g.x,19);band.sound('brakes')
      }else{g.miss=g.t;band.sound('honk',1)}
    }
  },
  draw(g){
    const t=g.t+g.after;
    if(g.phase===0){
      oval(0,84,105,16,'#9b23415c');
      clownCar(0,42,.83,.05*sin(t*7),t,g.loaded);
      for(const o of g.clowns){
        const z=o.hit<0?0:clamp((t-o.hit)*4);
        if(z<1)clownHead(o.x*(1-ease(z)),lerp(o.y+4*sin(t*5+o.j),23,z),.79*(1-z),.085*sin(t*8+o.j)+z*3,t,o.j)
      }
    }else if(g.phase===1){
      clownCar(-42,-41,.86,.04*sin(t*9),t,g.loaded);
      path('M50 -33 L23 -13 L71 -14Z',MILK,4);
      box(91,-52,94,82,28,MILK,4);
      gasSnack(g.want,91,-52,1,t);
      for(let j=0;j<3;j++){
        const x=106*(j-1);
        dot(x,60,45,INK);dot(x,55,42,g.grab===j?GOLD:MILK,3);
        if(g.grab!==j)gasSnack(j,x,55,1,t)
      }
      if(g.grab>=0)gasSnack(g.grab,g.gx,g.gy,1.18,t)
    }else{
      box(0,43,346,107,17,'#47526b',5);
      for(let i=-5;i<=5;i++)line(i*32-7,80,i*32+7,80,5,GOLD);
      box(g.stop,35,g.safe*2,99,7,'#43dcaa',4,MILK);
      arrow(g.stop,-44+sin(t*10)*5,1.02,PI/2,GOLD);
      place(g.x,32,.56*g.dir,0,.56);
      if(!g.result)for(let j=0;j<3;j++){
        const z=(j*.35+t*4)%1;dot(-74-z*51,27-z*18,12+11*z,'#fff9')
      }
      clownCar(0,0,1,g.result?-.16:.034*sin(t*24),t,g.loaded,g.t*12);pop();
      line(g.x,50,g.x,69,3.6);star(g.x,64,15,GOLD,5,.5,2.5);
      if(g.result)for(let j=0;j<g.seats;j++)
        clownHead(-129+j*258/(g.seats-1),-51+sin(t*14+j)*17,.55,.25*sin(t*8+j),t,j,'joy')
    }
    if(t-g.miss<.36)shout('HONK!',0,-33,24,GOLD,120,.16)
  }
},()=>clownCar(-1,2,.346,-.15,0,3))

// The encore opens on a stage full of moving lights and bouncing meters.
function arenaLights(t,w,h,horizon){
  rect(-w,0,2*w,h,shade(0,horizon,'#3a2173','#dd418f'));
  for(let j=-4;j<5;j++){
    place(j*122,horizon+19,1,.36*sin(t*1.6+j));
    c.beginPath();c.moveTo(-9,0);c.lineTo(-131,-horizon-145);c.lineTo(113,-horizon-145);c.lineTo(9,0);
    finish(j%2?'#6ff6ff3c':'#ffdd543c');pop()
  }
  for(let j=-7;j<=7;j++)spark(sin(j*14+.4)*w*.6,horizon*(.1+.64*wave(j,.37)),4+6*wave(t+j,1.4));
  for(let j=-Math.ceil(w/23);j<=w/23;j++){
    const n=2+floor(wave(t+j*.08,1.21)*5+wave(t+j*.41,1.1)*4);
    for(let z=0;z<n;z++)box(j*23,horizon-7-11*z,19,9,2,z>=8?RED:z>=5?GOLD:MINT)
  }
  rect(-w,horizon,2*w,h,shade(horizon,h,'#64357e','#291d48'));
  for(let j=-18;j<=18;j++)line(j*44,horizon,j*128,h,1.9,'#ff75eb7a');
  for(let y=22;y<h-horizon;y*=1.65)line(-w,horizon+y,w,horizon+y,2.6,'#ff75eb7a');
  line(-w,horizon,w,horizon,11,INK);line(-w,horizon,w,horizon,5,GOLD)
}
