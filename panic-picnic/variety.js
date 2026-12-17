'use strict';
// The midnight variety hour. Costumes, stunts and questionable appliances.
function countSnack(x,y,s,a,t,style,busted=false){
  place(x,y,s,a);
  const col=['#f86484','#68e7cc','#f5bf59','#bf87fa','#5eaff8'][style];
  path('M-28 -6 L-49 -22 L-34 36 L34 36 L50 -22 L27 -6Z',col,4);
  for(let k of [-1,1]){
    place(0,0,k,0,1);path('M26 -8 L47 -19 Q45 4 29 9Z','#d6a9ed',3.6);pop()
  }
  box(0,-5,65,68,26,'#d8cbfb',4);
  path('M-33 -1 Q-46 -37 -17 -42 Q14 -56 31 -29 L33 0 L19 -24 L0 -14 L-20 -27Z',INK,3);
  face(0,0,.81,busted?'shock':'grin',t);
  for(let k of [-1,1]){
    if(!busted){place(k*6,10);path('M-4 -1 H4 L0 9Z',MILK,1.5);pop()}
    place(0,30,k,0,1);path('M0 0 L17 -7 L17 7Z',col,2.8);pop()
  }
  if(style===0){
    dot(0,4,10,RED,2.7);dot(-4,1,3,MILK);heart(0,-40,27,RED)
  }
  if(style===1){
    for(let k of [-1,1])dot(k*13,-4,13,'#30397d',3);
    line(-16,-9,-21,-4,3,MILK);line(12,-9,7,-4,3,MILK);
    box(0,-39,66,8,3,MINT,2.6);box(0,-48,36,18,3,MINT,2.6)
  }
  if(style===2)crown(-1,-41,.957,.11);
  if(style===3){
    place(0,-48);
    for(let k=-1;k<=1;k++)dot(k*17,0,16,MILK,3.4);
    box(0,10,56,12,4,MILK,3);pop();
    for(let k of [-1,1])oval(9*k,6,13,5,INK,0,INK,.32*k)
  }
  if(style===4){
    box(0,-33,69,17,7,SKY,3);dot(0,-36,11,GOLD,3);
    dot(12,-3,14,INK);line(0,-6,28,-19,3.4);star(13,-4,8,GOLD)
  }
  pop()
}
addShow({
  id:'vamp',scene:hauntedHill,name:'No Reflection',call:'FIND THE VAMPIRE!',hint:'Tap whoever is missing from the mirror',
  colors:['#b85fc0','#4a3472'],seconds:5.34,yes:'FANGS A LOT!',no:'WRONG COUNT!',
  init(g){
    const n=g.level>=4?4:3,bucket=[0,1,2,3,4];
    g.faces=Array.from({length:n},()=>bucket.splice(floor(g.rand()*bucket.length),1)[0]);
    g.bad=floor(g.rand()*n);g.row=g.faces.filter((v,j)=>j!==g.bad);
    if(g.rand()<.67)g.row.reverse();
    g.gap=320/n;g.picked=-1
  },
  input(g,e,x,y){
    if(!isDown(e)||y<0)return;
    g.picked=clamp(floor((x+160)/g.gap),0,g.faces.length-1);
    g.finish(g.picked===g.bad);band.sound(g.result?'batWings':'oops')
  },
  draw(g){
    const t=g.t+g.after;
    box(0,-51,309,107,44,INK,4);box(0,-55,305,105,42,GOLD,4);
    box(0,-55,287,88,35,'#67bfd4',3.4);
    place(0,-55);clipBox(0,0,279,84,29);
    for(let j=-3;j<4;j++)line(j*69-31,40,j*69+31,-42,19,'#fff4');
    for(let j=0;j<g.row.length;j++){
      const x=(j-(g.row.length-1)*.5)*81;
      place(x,8,-.762,-.044*sin(t*5+j),.762);
      countSnack(0,0,1,0,t,g.row[j]);pop()
    }
    rect(-142,-42,284,84,'#bcf7ff23');pop();
    for(let k of [-1,1])spark(k*132,-69+7*sin(t*4),10,GOLD);
    for(let j=0;j<g.faces.length;j++){
      const x=(j-(g.faces.length-1)*.5)*g.gap;
      const reveal=g.result!==null&&j===g.bad;
      box(x,59,g.gap-9,83,15,reveal?MINT:g.picked===j?RED:MILK,3.6);
      countSnack(x,66,g.faces.length===3?.86:.736,.08*sin(t*5+j),t,g.faces[j],reveal);
      if(reveal)fieldBurst(x,50,g.after,GOLD)
    }
  }
},()=>countSnack(0,7,.54,-.1,0,2))

function doctorDog(x,y,s,a,t,awake){
  place(x,y,s,a);
  for(let k of [-1,1]){
    oval(k*25,46,18,12,'#e69053',3.5);
    oval(k*32,-17,22,38,'#a25446',4,INK,.47*k)
  }
  box(0,6,79,79,32,'#f7b367',4);
  oval(0,21,34,24,'#ffe8b2');
  face(0,4,.86,awake?'joy':'dead',t);
  oval(0,8,11,8,INK);dot(-3,5,2.7,MILK);
  if(awake)path('M-7 20 L6 21 Q6 42 -7 32Z',RED,2.6);
  box(0,-29,81,12,6,'#f2f9f5',3.2);dot(6,-33,17,MILK,3.3);
  dot(6,-33,10,SKY,2.7);dot(9,-37,3,MILK);
  pop()
}
addShow({
  id:'wires',name:'Dr. Good Boy',call:'CONNECT!',hint:'Drag between matching plugs',
  colors:['#75e6db','#4878bf'],seconds:5.81,yes:'IT’S ALIVE!',no:'UNPLUGGED!',
  init(g){
    const n=g.level>=4?3:2,order=g.rand()<.5?[0,1,2]:[1,2,0];
    g.ports=Array.from({length:n},(_,j)=>({
      j,symbol:order[j],left:(j-(n-1)*.5)*145/(n-1),
      right:(((j+1)%n)-(n-1)*.5)*145/(n-1),fixed:false
    }));
    g.grip=null;g.ouch=-1
  },
  input(g,e,x,y){
    if(e==='cancel'){g.grip=null;return}
    const left=x<0;
    if(isDown(e)){
      const o=g.ports.find(p=>!p.fixed&&abs(y-(left?p.left:p.right))<=38);
      if(o&&abs(x)>63)g.grip={o,left,x,y}
    }
    const v=g.grip;if(!v)return;
    v.x=clamp(x,-140,140);v.y=clamp(y,-91,91);
    if(e!=='up')return;
    g.grip=null;
    if(left===v.left||abs(x)<54)return;
    if(abs(y-(left?v.o.left:v.o.right))>39){g.ouch=g.t;band.sound('shock');return}
    v.o.fixed=true;band.sound('plugIn',v.o.symbol);
    if(g.ports.every(p=>p.fixed)){g.finish(true);g.burst(0,0);band.sound('woof')}
  },
  draw(g){
    const t=g.t+g.after,col=[GOLD,SKY,RED];
    box(0,0,327,214,20,'#4b526d',4);box(0,0,308,197,15,'#32304f',3.5);
    for(let i=-3;i<=3;i++)line(-147,i*27,147,i*27,2,'#ffffff29');
    place(0,-26);
    path('M-102 0 H-38 L-27 -20 L-11 26 L0 -43 L14 13 L27 -7 L38 0 H111',null,4,MINT);pop();
    for(const o of g.ports){
      const grip=g.grip?.o===o?g.grip:null;
      if(o.fixed||grip){
        const x1=grip&&!grip.left?grip.x:-117,y1=grip&&!grip.left?grip.y:o.left;
        const x2=grip&&grip.left?grip.x:117,y2=grip&&grip.left?grip.y:o.right;
        for(let j=0;j<2;j++){
          c.beginPath();c.moveTo(x1,y1);c.bezierCurveTo(x1+66,y1,x2-66,y2,x2,y2);
          finish(null,j?10:17,j?col[o.symbol]:INK)
        }
      }
      for(let k of [-1,1]){
        const y=k<0?o.left:o.right;
        dot(k*119,y,32,o.fixed?MINT:MILK,4);
        rune(k*119,y,.84,o.symbol)
      }
    }
    const shake=t-g.ouch<.29?sin(t*49)*.29:sin(t*6)*.057;
    doctorDog(0,g.result?0:44,g.result?1.19:.69,shake,t,g.result);
    if(g.grip)dot(g.grip.x,g.grip.y,13,col[g.grip.o.symbol],3.1)
  }
},()=>doctorDog(1,-1,.535,-.14,0,true))

function swingDiver(g){
  const w=1.83+.052*g.level,a=1.102*sin(g.t*w),spin=1.102*w*cos(g.t*w);
  g.angle=a;g.x=106*sin(a);g.y=-106+106*cos(a);
  g.vx=106*spin*cos(a);g.vy=-106*spin*sin(a);
  g.flight=(sqrt(g.vy*g.vy+2240*(55-g.y))-g.vy)/1120;g.land=g.x+g.vx*g.flight
}
function captainSplash(x,y,s,a,t,mood){
  place(x,y,s,a);
  for(let k of [-1,1]){
    oval(k*14,39,13,17,'#f19971',4,INK,-k*.56);
    oval(k*24,45,10,18,MINT,3.7,INK,-k*.56);
    line(k*25,4,k*43,-24,15);line(k*25,4,k*43,-24,8,'#f8aa7d');
    dot(k*43,-28,9,'#fcba85',3.3);oval(k*34,-7,13,11,GOLD,3)
  }
  oval(0,13,35,34,'#ffd19c',4);dot(0,17,3,'#b65d44');
  path('M-32 26 Q0 35 32 26 L24 45 L-23 45Z','#f35176',3.8);
  for(let j=-1;j<=1;j++)dot(14*j,37,4,MILK);
  oval(0,-21,31,28,'#ffb384',4);face(0,-19,.76,mood,t);
  path('M-31 -31 Q-27 -60 3 -55 Q29 -56 32 -30Z',MINT,3.4);
  star(0,-44,8,GOLD,5,.54,2.5);box(0,-30,68,9,4,MINT,3);
  pop()
}
addShow({
  id:'dive',scene:poolParty,name:'Captain Bellyflop',call:'CUT THE ROPE!',hint:'Swipe across when the dots hit water',
  duelHint:'Cut the rope • Closest to center wins',
  colors:['#72ceff','#44c0cb'],seconds:5.84,yes:'SPLASH HIT!',no:'DRY LAND!',
  judge(a,b){return round(a.error)-round(b.error)},
  init(g){
    g.pool=(g.rand()<.5?-1:1)*(74+g.rand()*34);
    g.cut=-1;g.swipe=null;g.path=[];swingDiver(g)
  },
  input(g,e,x,y){
    if(e==='cancel'){g.swipe=null;return}
    if(g.cut>=0)return;
    if(isDown(e))g.swipe={x,y};
    const v=g.swipe;
    if(!v)return;
    // Sweep the whole gesture against the string. A fast flick can cross
    // from one side to the other without sampling a point on the rope.
    if(hypot(x-v.x,y-v.y)>14){
      for(let j=1;j<=10;j++){
        const px=g.x*j/11,py=lerp(-106,g.y,j/11);
        if(segmentDistance(px,py,v,{x,y})<17){
          g.cut=g.t;g.x0=g.x;g.y0=g.y;g.error=abs(g.land-g.pool);
          g.duration=max(g.duration,g.t+g.flight+.028);
          g.path=[v,{x,y}];band.sound('snip');break
        }
      }
      g.swipe={x,y}
    }
    if(e==='up')g.swipe=null
  },
  update(g){
    if(g.cut<0){
      swingDiver(g)
    }else{
      const u=min(g.t-g.cut,g.flight);
      g.x=g.x0+u*g.vx;g.y=g.y0+u*g.vy+560*u*u;
      if(u>=g.flight){
        const safe=g.error<=45-1.5*g.level;
        g.finish(safe);
        if(safe)g.burst(g.x,52);
        band.sound(safe?'bellyFlop':'stamp')
      }
    }
  },
  draw(g){
    const t=g.t+g.after;
    cloud(-98,-37,.56,'#fffb');cloud(81,-71,.48,'#fffb');
    line(-183,88,183,88,24,'#f9bf65');
    box(g.pool,74,123,44,17,SKY,4);box(g.pool,54,127,20,10,MILK,4);
    oval(g.pool,53,56,12,'#3186e0',2.8);
    for(let j=-2;j<=2;j++)line(g.pool+j*22,70,g.pool+j*22,89,6,'#fff9');
    if(g.cut<0){
      const ok=abs(g.land-g.pool)<=45-1.5*g.level;
      line(0,-106,g.x,g.y,10);line(0,-106,g.x,g.y,5,GOLD);
      for(let j=1;j<=7;j++){
        const u=g.flight*j/7;
        dot(g.x+g.vx*u,g.y+g.vy*u+560*u*u,j===7?7:3.6,ok?MINT:MILK,2.1)
      }
      const y=-74;
      if(ok)line(-81,y,81,y,4,'#fff9');
      dot(0,-103,10,RED,3)
    }else if(t-g.cut<.176){
      const [a,b]=g.path;line(a.x,a.y,b.x,b.y,7,MILK)
    }
    const roll=g.cut<0?-.35*g.angle:clamp((g.t-g.cut)/g.flight)*TAU;
    captainSplash(g.x,g.y+g.after*23,.625,roll,t,g.result===true?'joy':g.result===false?'dead':'shock');
    if(g.result){
      for(let j=0;j<9;j++){
        const u=g.after;
        drop(g.x+(j-4)*33*u,63-(170+j%3*97)*u+370*u*u,.78,.37*(j-4),SKY)
      }
    }
  }
},()=>captainSplash(0,0,.492,-.22,0,'joy'))

const geckoOutline='M-118 28 C-102 -64 -46 -65 -2 -52 Q21 -83 48 -51 Q84 -86 103 -49 L133 4 Q120 32 74 28 L49 27 L77 55 Q74 75 53 65 L17 34 L-33 36 L-59 64 Q-84 69 -72 48 L-61 31 Q-77 9 -94 19 C-131 54 -82 85 -54 70 C-91 109 -152 75 -118 28Z';
function geckoPattern(x,y,theme){
  const col=['#ff8863','#8ec4ff','#cb99ff'][theme];
  const other=[GOLD,MINT,'#ffb396'][theme];
  place(x,y);rect(-242,-180,484,360,col);
  for(let j=-2;j<=2;j++)for(let k=-3;k<=3;k++){
    const x=k*90,y=j*82;
    box(x,y,83,75,17,other,4,INK);
    dot(x+45,y+41,12,MILK,3);
    if(!theme)star(x,y,31,RED,5,.58,4,INK,.19);
    if(theme===1)heart(x,y,49,'#f1678a');
    if(theme===2){dot(x,y,28,MILK,3);bolt(x,y,1,.19)}
  }
  pop()
}
function geckoEyes(x,y,s,a,t,joy){
  place(x,y,s,a);
  for(let k of [-1,1]){
    dot(k*28,-5,25,'#8fdd56',4.6);
    dot(k*28,-5,19,MILK,3);
    if(joy){place(k*28,-5);path('M-9 2 Q0 -10 9 2',null,4);pop()}
    else{
      const v=t*3*k+2;
      dot(k*28+cos(v)*9,-5+sin(v)*9,10,INK);dot(k*28+cos(v)*9-3,-9+sin(v)*9,3,MILK)
    }
  }
  pop()
}
addShow({
  id:'hide',name:'Incognito Gecko',call:'CAMOUFLAGE!',hint:'Slide his pattern to match the wall',
  colors:['#a4df5b','#2bb999'],seconds:5.78,yes:'WHO SAID THAT?',no:'I SEE YOU!',
  init(g){
    g.x=(g.rand()<.5?-1:1)*(19+g.rand()*24);g.y=(g.rand()<.5?-1:1)*(20+g.rand()*18);
    g.from=null;g.theme=floor(g.rand()*3);g.snap=12-g.level*.48
  },
  input(g,e,x,y){
    if(e==='cancel'){g.from=null;return}
    if(isDown(e))g.from={x,y};
    if(!g.from)return;
    const dx=x-g.from.x,dy=y-g.from.y;
    const steps=Math.ceil(hypot(dx,dy)/5);
    for(let j=0;j<steps;j++){
      g.x+=dx/steps;g.y+=dy/steps;
      g.x-=90*round(g.x/90);g.y-=82*round(g.y/82);
      if(abs(g.x)<g.snap&&abs(g.y)<g.snap){
        g.x=g.y=0;g.finish(true);g.burst(45,-17);band.sound('cloak');return
      }
    }
    g.from=e==='up'?null:{x,y}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,0,343,210,17,INK,4);
    place(0,0);clipBox(0,0,335,202,14);
    const art=()=>geckoPattern(0,0,g.theme);
    printArt('wall'+g.theme,448,304,art);
    if(!g.result){
      place(0,0);
      path(geckoOutline,null,7);c.clip(nibs.get(geckoOutline));
      place(g.x,g.y);printArt('wall'+g.theme,448,304,art);pop();pop();
      path(geckoOutline,null,3,MILK)
    }
    geckoEyes(58,-34,.935,.04*sin(4*t),t,g.result);
    if(!g.result){
      path('M53 6 Q86 27 117 -1',null,5.6);
      if(abs(g.x)<g.snap)for(let k of [-1,1])line(-163,k*94,163,k*94,9,MINT);
      if(abs(g.y)<g.snap)for(let k of [-1,1])line(k*161,-98,k*161,98,9,MINT)
    }else if(g.after>.3){
      place(73,2);alpha(clamp((g.after-.3)*4));path('M-24 -2 Q3 23 32 -5',null,5);pop()
    }
    pop()
  }
},()=>{
  place(0,1,.222,.1);path(geckoOutline,'#83dc4c',11);star(-25,-6,32,GOLD,5,.61,7);pop();
  geckoEyes(10,-8,.339,.06,0,false)
})

function doorBat(x,y,s,a,t,happy){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(15*k,2,k,(.3*sin(t*9)-.18)*k,1);
    path('M4 12 Q29 14 25 29 Q35 15 48 23 Q53 9 69 12 Q61 -26 31 -36 Q34 -7 7 -6Z','#8245ac',4);
    line(20,3,38,-20,3.2);
    path('M-12 -11 Q11 -55 21 -40 L14 -3Z','#c57df3',3.8);pop()
  }
  oval(0,0,34,30,'#ac6ae1',4);face(0,-2,.84,happy?'joy':'mad',t);
  for(let k of [-1,1]){
    place(k*7,9);path('M-5 -1 H4 L1 10Z',MILK,1.7);pop()
  }
  pop()
}
addShow({
  id:'knock',scene:hauntedHill,name:'Password Please',call:'KNOCK THE CODE!',hint:'Dot = tap • Dash = hold, then lift',
  colors:['#a86cc4','#623b80'],seconds:6.5,yes:'COME ON IN!',no:'WHO GOES THERE?',
  init(g){
    g.code=g.rand()<.5?[0,1]:[1,0];
    g.code.splice(floor(g.rand()*3),0,Number(g.rand()<.45));
    if(g.level>=5)g.code.push(Number(g.rand()<.44));
    g.n=0;g.long=false;g.start=null;g.last=-1;g.bad=-1
  },
  input(g,e){
    if(e==='cancel'){g.start=null;g.long=false;return}
    if(isDown(e)){g.start=g.t;g.long=false;band.sound('knock');return}
    if(e!=='up'||g.start===null)return;
    const ok=Number(g.t-g.start>=.425)===g.code[g.n];
    if(ok){g.n++;g.last=g.t;band.sound('keys',g.n%3)}
    else{g.bad=g.t;band.sound('oops')}
    g.start=null;
    if(g.n===g.code.length){g.finish(true);g.burst(0,-19);band.sound('creak')}
  },
  update(g){
    if(g.start!==null&&g.t-g.start>=.425&&!g.long){g.long=true;band.sound('ding')}
  },
  draw(g){
    const t=g.t+g.after,press=g.start!==null,q=press?clamp((g.t-g.start)/.425):0;
    const opening=g.result?ease(g.after*3):0;
    place(t-g.bad<.214?5*sin(t*54):0,0);
    box(0,0,224,207,29,'#6a3450',5);box(0,0,203,193,23,INK,4);
    if(g.result){
      for(let j=-1;j<=1;j++){
        const x=j*64;for(let k of [-1,1])oval(x+9*k,45+j*21,7,11,SKY)
      }
    }
    place(-99,0,max(.02,1-opening),0,1);
    box(99,0,196,191,22,'#b75c42',4);
    for(let j=1;j<6;j++)line(j*33,-87,j*33,87,3.7,'#843b42');
    box(98,25,142,112,21,'#d48547',4);
    dot(180,35,13,GOLD,3.6);dot(118,27,25,'#4b2f62',4);
    dot(76,27,25,'#4b2f62',4);pop();
    for(let k of [-1,1]){
      line(129*k,-77,129*k,68,6);
      for(let j=0;j<4;j++)dot(129*k,-72+j*46,12,j<g.n?MINT:GOLD,3.1)
    }
    doorBat(0,16+sin(t*6)*4,.89+opening*.68+q*.11,.046*sin(t*6),t,g.result);
    if(!g.result){
      ringStroke(0,52,23,-1.06,PI+2.12,10,INK);ringStroke(0,52,23,-1.06,PI+2.12,6,GOLD);
      glove(40,59-(press?17:0),1.33,-.47)
    }
    box(0,-62,262,57,20,INK,3.7,MILK);
    const n=g.code.length;
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*59;
      const active=g.n===j,passed=j<g.n;
      if(active)box(x,-62,55,41,10,t-g.bad<.265?RED:GOLD);
      const w=g.code[j]?41:15;
      box(x,-62,w,15,8,passed?MINT:active?INK:MILK);
      if(active&&q>0)box(x,-48,44*q,5,2.5,MINT)
    }
    if(press&&g.long)goCue(0,72,'LIFT!',MINT);
    pop()
  }
},()=>doorBat(0,3,.384,-.12,0,true))

function biteMark(x,y,s,n,fill){
  place(x,y,s);
  for(let j=-1;j<=1;j++){
    place(j*24,0);
    if(n===0)path('M-10 0 L0 26 L10 0Z',fill,3.4);
    if(n===1)box(0,11,19,24,2,fill,3.3);
    if(n===2)path('M-10 0 L-10 9 A10 10 0 0 0 10 9 V0Z',fill,3.4);
    pop()
  }
  pop()
}
function munchkin(x,y,s,a,t,col,n,open){
  place(x,y,s,a);
  const dy=open?6+sin(t*13)*4:0;
  for(let k of [-1,1]){
    place(k*32,-22);path('M-10 0 L1 -27 L11 0Z',GOLD,3.5);pop()
  }
  box(0,2,94,85,26,col,4.6);
  for(let k of [-1,1]){
    dot(18*k,-26,17,MILK,3.2);dot(18*k+4*sin(t*4+n),-29,8,INK);
    dot(18*k-1,-33,3,MILK)
  }
  box(0,16,79,42+dy,16,INK,3.4);
  oval(0,30+dy*.5,21,6,'#fb7890');
  biteMark(0,-5-dy*.5,1,n,MILK);
  pop()
}
addShow({
  id:'bite',scene:'bakery',name:'Snack Court',call:'WHO BIT IT?',hint:'Match the teeth to the bite marks',
  colors:['#ffb256','#cf5a72'],seconds:4.5,yes:'GUILTY!',no:'OBJECTION!',
  init(g){
    const k=floor(g.rand()*3);
    g.types=[k,(k+1)%3,(k+2)%3];
    if(g.rand()<.5)g.types.reverse();
    g.which=floor(g.rand()*3);g.selected=-1;g.roll=floor(g.rand()*3)
  },
  input(g,e,x,y){
    if(!isDown(e)||y<-11)return;
    g.selected=clamp(round(x/109)+1,0,2);
    g.finish(g.selected===g.which);band.sound('gavel');
    if(g.result)g.burst((g.which-1)*109,46)
  },
  draw(g){
    const t=g.t+g.after;
    box(0,-54,216,102,20,INK,4);
    box(0,-58,214,96,20,'#6b3454',4);
    box(0,-52,183,63,10,'#cf7533',4);
    box(0,-57,182,60,10,'#ffce75',3.7);
    for(let i=0;i<6;i++)dot((i-2.5)*29,-38,5.6,'#8e4332',2);
    for(let k of [-1,1]){
      dot(k*73,-70,6,'#a25436',2);
      dot(k*61,-55,4,'#a25436',2)
    }
    biteMark(0,-87,1.55,g.types[g.which],'#6b3454');
    for(let j=0;j<3;j++){
      const x=(j-1)*109,y=52;
      if(g.result!==null&&g.which===j)star(x,y,65,GOLD,11,.79,3.3,INK,t);
      munchkin(x,y,.98,.048*sin(t*5+j),t,[MINT,'#a77deb','#ff6f79'][(j+g.roll)%3],g.types[j],g.which===j&&g.result!==null)
    }
  }
},()=>munchkin(0,1,.609,-.13,0,MINT,0,true))

function bellhop(x,y,s,a,t,glad=false){
  place(x,y,s,a);
  path('M-34 29 V-8 Q-30 -47 3 -43 Q36 -39 35 -1 V34 L19 24 L1 38 L-14 24Z',MILK,4.3);
  face(0,-8,.82,glad?'joy':'grin',t);
  for(let k of [-1,1]){
    place(0,18,k,0,1);path('M0 0 L14 -7 L14 8Z',RED,2.5);pop()
  }
  dot(0,18,4,GOLD,2);
  place(0,-41,1,-.12);box(0,0,43,30,6,RED,3.6);box(0,10,49,9,4,GOLD,3.1);
  star(0,-5,9,GOLD);line(19,-12,29,6,4,GOLD);dot(31,6,5,GOLD,2);pop();
  box(-34,14,16,11,5,null,4);
  box(-33,29,36,25,6,'#965949',3.5);line(-39,19,-39,39,4,GOLD);line(-27,19,-27,39,4,GOLD);
  pop()
}
addShow({
  id:'lift',scene:hauntedHill,name:'Hotel Boo',call:'PICK HIM UP!',hint:'Slide the elevator to the ghost • Lift',
  seconds:5.74,colors:['#7461a3','#35285a'],yes:'ROOM SERVICE!',no:'GOING DOWN!',
  init(g){
    const floors=[-68,0,68],take=()=>floors.splice(floor(g.rand()*floors.length),1)[0];
    g.stop=take();g.suite=take();g.y=take();g.inside=false;g.held=false;g.miss=-1
  },
  input(g,e,x,y){
    if(e==='cancel'){g.held=false;return}
    if(isDown(e))g.held=true;
    if(!g.held)return;
    g.y=clamp(y,-68,68);
    if(e!=='up')return;
    g.held=false;
    const goal=g.inside?g.suite:g.stop;
    if(abs(g.y-goal)>29-g.level){g.miss=g.t;band.sound('oops');return}
    g.y=goal;band.sound('ding');
    if(g.inside){g.finish(true);g.burst(95,goal)}
    else{g.inside=true;g.call='TO THE STAR!';g.hint='Slide to the star • Lift to check in'}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,0,336,211,17,'#ae4c6b',4);
    for(let x=-7;x<=7;x++)line(21*x,-100,21*x,100,8,'#8d3b62');
    for(let j=-1;j<=1;j++){
      const y=j*68;
      line(-163,y+32,163,y+32,7);line(-163,y+31,163,y+31,3,GOLD);
      box(101,y+2,62,56,11,'#663752',4);box(101,y+2,48,44,7,'#a55950',3);
      dot(117,y+4,4,GOLD);
      if(y===g.suite)star(101,y,24+(g.inside?3*sin(t*9):0),GOLD,5,.52,3);
      else txt(''+(2-j),101,y,22,MILK,'Titan');
      box(-141,y,33,36,12,INK,2.4,GOLD);txt(''+(2-j),-141,y,21,GOLD,'Titan')
    }
    box(0,0,93,207,9,INK,3);
    for(let k of [-1,1])line(32*k,-104,32*k,104,6,'#8b78a4');
    line(0,-98,0,g.y,6,'#de814c');
    const ok=abs(g.y-(g.inside?g.suite:g.stop))<=29-g.level;
    place(4*sin(t*43)*(t-g.miss<.2),g.y);
    box(0,0,82,67,11,ok?MINT:GOLD,3.6);box(0,1,66,55,6,'#4e366c',3.1);
    if(!g.inside)for(let k of [-1,1])arrow(0,k*11,.61,PI*k/2,MILK);
    pop();
    const x=g.result?ease(g.after*3.2)*101:g.inside?0:-88;
    bellhop(x,(g.inside?g.y:g.stop)+5+3*sin(t*6),.585,.058*sin(t*4),t,g.inside);
    if(g.inside&&!g.result)arrow(61,g.suite,.65,0,MINT)
  }
},()=>bellhop(1,3,.59,.15,0,true))

function dancePrawn(x,y,s,a,t,odd,win){
  place(x,y,s,a);
  const dance=.16+(odd?-.71:.71)*sin(t*5.43+.16);
  for(let k of [-1,1]){
    place(k*14,23,1,k*dance);
    line(0,0,0,24,7);sneaker(0,26,k,k*.25);pop()
  }
  box(0,-2,58,62,26,'#ff996c',4);
  for(let k of [-1,1]){
    place(25*k,-1,1,k*(PI*.49+dance));
    line(0,0,0,28,8);line(0,0,0,28,3,RED);pincer(0,33,.36,PI,k,false);pop()
  }
  face(0,-3,.79,win?'joy':'grin',t);
  for(let k of [-1,1]){
    line(9*k,-23,19*k,-40,3.5);dot(19*k,-40,5.5,RED,2.5)
  }
  box(0,-24,65,11,5,SKY,3.1);box(0,22,48,12,6,RED,2.5);pop()
}
addShow({
  id:'aerobics',scene:discoFloor,name:'Prawn Workout',call:'WHO’S OFF BEAT?',hint:'Tap the one dancing backwards',
  colors:['#fa8ecf','#ad5fc6'],seconds:4.93,yes:'SHRIMPLY FAB!',no:'FEEL THE BURN!',
  init(g){g.odd=floor(g.rand()*6);g.picked=-1;g.start=g.rand()*TAU},
  input(g,e,x,y){
    if(!isDown(e))return;
    g.picked=clamp(round(x/106)+1,0,2)+(y>0?3:0);
    g.finish(g.picked===g.odd);band.sound(g.result?'fanfare':'oops');
    if(g.result)g.burst((g.odd%3-1)*106,g.odd<3?-49:48)
  },
  draw(g){
    const t=g.t+g.after+g.start;
    for(let i=0;i<6;i++){
      const x=(i%3-1)*106,y=i<3?-51:51,odd=i===g.odd,reveal=odd&&g.result!==null;
      box(x,y,103,97,17,reveal?MINT:'#ffffff57',3,INK);
      const mood=sin(t*5.43+.16)*(odd?-1:1);
      dancePrawn(x,y+5*mood,reveal?.856:.764,.326*mood,t,odd,reveal)
    }
  }
},()=>dancePrawn(0,-2,.588,-.21,0,false,false))

function looseEye(x,y,s,a,t){
  place(x,y,s,a);
  dot(0,0,26,MILK,4);dot(2,-4,16,SKY,3.2);
  dot(2,-5,10,INK);dot(5,-12,5,'#fff');dot(-4,-3,2.2,'#fff');
  for(let k of [-1,1])line(k*21,10,k*12,10+2*sin(t*9),2.8,'#ff6f71');pop()
}
function cyclops(x,y,s,a,t,found){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    path('M20 -22 Q34 -29 38 -50 Q54 -24 33 -7Z',GOLD,3.7);
    oval(34,19,10,19,'#78b748',3.3,INK,-.65);pop()
  }
  box(0,4,74,84,31,'#95dc4e',4);
  dot(0,-8,27,INK,3);dot(0,-8,22,'#55425b');
  if(found)looseEye(0,-7,.84,.15,t);
  if(found)path('M-13 25 Q0 39 13 25',null,4);
  else path('M-13 31 Q-3 17 13 29',null,4);
  box(7,32,8,10,2,MILK,2.5);pop()
}
addShow({
  id:'eyeball',name:'Roll Your Eye',call:'ROLL IT HOME!',hint:'Hold left or right to tilt • Lift to brake',
  colors:['#9ad978','#36ada9'],seconds:6.46,yes:'LOOKING GOOD!',no:'LOST SIGHT!',
  init(g){
    const k=g.rand()<.5?-1:1;
    g.goal=k*(42+g.rand()*33);g.x=-k*91;g.v=0;g.tilt=0;g.dir=0;g.twist=0;g.close=false
  },
  input(g,e,x){
    const d=e==='cancel'||e==='up'?0:x<0?-1:1;
    if(g.dir!==d&&d)band.sound('tilt');
    g.dir=d
  },
  update(g,dt){
    const n=Math.ceil(dt*90),h=dt/n;
    for(let j=0;j<n;j++){
      g.tilt=lerp(g.tilt,g.dir*.256,1-Math.exp(-h*12));
      g.v+=h*2980*sin(g.tilt);
      g.v*=Math.exp(-h*(g.dir?2.97:9.6));
      g.x+=g.v*h;g.twist+=g.v*h/23;
      if(abs(g.x)>139){g.x=139*Math.sign(g.x);g.v*=-.58;band.sound('bounce')}
      g.close=abs(g.x-g.goal)<31-1.7*g.level;
      if(g.close&&!g.dir&&abs(g.v)<108){
        g.finish(true);g.burst(g.goal,54);band.sound('slurp');return
      }
    }
  },
  draw(g){
    const t=g.t+g.after,q=g.result?ease(g.after*4.6):0;
    for(let k of [-1,1]){
      const x=k*129;
      box(x,-77,64,49,16,g.dir===k?GOLD:MILK,4);
      arrow(x,-76,.976,k>0?0:PI,g.dir===k?MINT:GOLD)
    }
    place(0,-8,1,g.tilt*(1-q));
    path('M-15 17 L-66 91 H66 L15 17Z','#30578c',4);
    box(0,9,324,23,9,'#e58b61',4);
    box(0,6,318,9,4,'#fdda96');
    for(let k of [-1,1])box(k*158,-11,13,52,6,RED,3.5);
    box(g.goal,6,62-3.4*g.level,28,7,g.close?MINT:'#8cff7c',3);
    arrow(g.goal,-50+6*sin(t*9),.97,PI/2,g.close?MINT:GOLD);
    cyclops(g.goal,65,.875,.052*sin(t*6),t,q>=.88);
    if(q<.9)looseEye(lerp(g.x,g.goal,q),lerp(-25,55,q),.896,g.twist,t);
    pop();
    if(g.close&&!g.result)goCue(0,-77,'LIFT!',MINT)
  }
},()=>cyclops(0,1,.634,-.21,0,true))

function securityCamera(x,y,s,a,t){
  place(x,y,s,a);
  line(-8,8,2,32,17);box(0,34,56,12,4,MILK,3.6);
  place(0,-6,1,.18+.2*sin(t*3));
  box(28,0,38,36,8,'#656783',4);
  box(0,-9,79,46,7,MILK,4);
  path('M-41 -15 L-43 -35 H57 L42 -17Z','#9a9dc1',3.7);
  dot(26,7,17,INK);dot(26,7,12,SKY);dot(26,7,7,INK);dot(22,4,3,MILK);
  dot(-23,-1,8,RED,2.8);pop();pop()
}
addShow({
  id:'rewind',name:'Crime Scene: Pie',call:'CATCH THE THIEF!',hint:'Rewind • Tap whoever holds the pie',
  colors:['#5169c9','#402d69'],seconds:6.45,yes:'CAUGHT ON TAPE!',no:'COLD CASE!',
  init(g){
    g.thief=floor(g.rand()*3);g.time=1;g.seeking=false;g.shown=false;
    g.moment=.32+g.rand()*.37;g.radius=.162-g.level*.009;g.blip=-1;g.dragged=false
  },
  input(g,e,x,y){
    if(e==='cancel'){g.seeking=false;return}
    if(isDown(e)){
      if(y<=42){
        if(!g.shown){g.blip=g.t;band.sound('click');return}
        const j=clamp(round(x/101)+1,0,2);
        g.finish(j===g.thief);
        if(g.result){g.burst((j-1)*101,-18);band.sound('shutter')}
        return
      }
      g.seeking=true;band.sound('rewind')
    }
    if(!g.seeking)return;
    g.time=clamp((x+135)/270);g.dragged=true;
    const show=abs(g.time-g.moment)<=g.radius;
    if(!g.shown&&show)band.sound('tuner',6);
    g.shown=show;
    g.hint=show?'There! Tap the thief!':g.time<g.moment?'Go forward to find the pie':'Rewind to find the pie';
    if(e==='up')g.seeking=false
  },
  draw(g){
    const t=g.t+g.after,q=g.time;
    box(0,-30,336,156,15,INK,4);place(0,-30);clipBox(0,0,324,144,12);
    rect(-164,-73,328,149,'#649caa');
    for(let j=-3;j<=3;j++)line(j*53,-74,j*53,79,3,'#3e677b');
    rect(-162,27,324,45,'#7c5a67');line(-164,27,164,27,4);
    for(let j=0;j<3;j++){
      const x=(j-1)*101,y=2+7*sin(q*11+j),a=.24*sin(q*7+j);
      if(!j)raccoon(x,y,.635,a,q*7,'grin',false);
      if(j===1)piglet(x,y+4,.66,a,q*5,'smug');
      if(j===2)cinemaPenguin(x,y,.785,a,q*9);
      oval(x,48,39,10,'#9cbcc7',3.3);oval(x,47,33,7,MILK);
      if(g.thief===j&&g.shown){
        const p=(q-g.moment)/g.radius;
        pie(x,23+p*10,.624,-.17+p*.24,q*15)
      }
    }
    if(q<g.moment-g.radius)txt('TOO EARLY!',0,46,17,GOLD,'Titan',146,4);
    for(let j=-8;j<=8;j++)line(-162,j*8,162,j*8,2.6,'#32274c33');
    dot(-144,-55,6,g.shown?MINT:RED,1.8);txt('CAM 3',-108,-55,14,MILK,'Titan',56,3);
    txt('00:0'+floor(q*8)+'.'+floor(q*80)%10,113,-55,16,MILK,'Titan',76,3);
    pop();
    box(0,78,332,49,12,INK,3);
    for(let j=-9;j<=9;j++)for(let k of [-1,1])box(16*j,78+k*16,10,7,2,MILK);
    box(0,78,279,15,5,'#9f97bd');
    const x=q*270-135;
    if(q>.01)box((x-135)*.5,78,270*q,15,5,g.shown?MINT:RED);
    box(x,77,24,47,6,MILK,4);line(x,64,x,91,3,INK);
    if(!g.shown&&(!g.dragged||t-g.blip<.46||!g.seeking)){
      const d=q<g.moment?1:-1;
      for(let j=0;j<3;j++)arrow(d*(j*41-78)+8*sin(t*7),77,.97,d===1?0:PI,GOLD)
    }
  }
},()=>securityCamera(0,0,.579,.04,0))

// Channel 100. Invite the cast back for one last live broadcast.
function powerKey(x,y,s,on){
  place(x,y,s);
  dot(0,0,27,INK);dot(0,-3,23,on?MINT:RED,3.3);
  ringStroke(0,-2,13,-.95,PI+1.9,4.5,MILK);
  line(0,-19,0,-3,5,MILK);pop()
}
function castMember(id,x,y,s,a,t){
  if(id===0)frank(x,y,s,a,t,'joy',true);
  if(id===1)dill(x,y,s,a,t,'joy',true);
  if(id===2)raccoon(x,y,s,a,t,'joy',false);
  if(id===3)stuntGran(x,y,s,a,t,'joy')
}
function broadcastBoss(x,y,s,a,t,mood){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    path('M27 14 L78 -36 L73 -4 L100 -16 L75 23 L91 29 L47 36Z',RED,4);
    line(74,-4,56,16,4,GOLD);pop()
  }
  teleBuddy(0,0,1,0,t,mood,false);
  crown(0,-47,.86,.107*sin(t*6));pop()
}
addShow({
  id:'finale',scene:onAir,name:'Channel 100',boss:true,call:'TUNE TO 100!',hint:'Tap 1, then 0, then 0',
  colors:['#a041b8','#432573'],seconds:11.97,yes:'GOOD NIGHT!',no:'STAY TUNED!',
  bossArt(t){broadcastBoss(0,-35,.96,.061*sin(t*6),t,'mad')},
  init(g){
    g.phase=0;g.at=0;g.miss=-1;g.hit=-1;g.dial=0;g.grab=null;
    g.keys=[1,0,7];if(g.rank)g.keys.push(3);
    for(let j=g.keys.length-1;j>0;j--){
      const k=floor(g.rand()*(j+1));[g.keys[j],g.keys[k]]=[g.keys[k],g.keys[j]]
    }
    g.span=326/g.keys.length;
    const n=[2,3,3,4][g.rank],space=320/n;
    g.guests=Array.from({length:n},(_,j)=>({j,x:(j-(n-1)/2)*space,y:36,saved:-1}));
    g.zaps=g.rank>=2?2:1;g.sign=g.rand()<.5?-1:1;g.targetX=0;
    g.beam=false;g.window=48-3*g.rank
  },
  input(g,e,x,y){
    if(e==='cancel'){g.grab=null;return}
    if(!g.phase){
      if(!isDown(e)||y<14)return;
      const j=clamp(floor((x+163)/g.span),0,g.keys.length-1);
      if(g.keys[j]!==Number(g.dial===0)){g.miss=g.t;band.sound('oops');return}
      band.sound('digit',g.dial);g.dial++;
      if(g.rank===3&&g.dial===1)g.keys.push(g.keys.shift());
      if(g.dial===3){
        g.at=g.t;g.phase=1;g.call='FREE THE CAST!';g.hint='Flick each bubble up';band.sound('liveTV')
      }
    }else if(g.phase===1){
      if(isDown(e)){
        const o=g.guests.find(p=>p.saved<0&&abs(x-p.x)<min(62,160/g.guests.length)&&abs(y-p.y)<71);
        if(o)g.grab={o,y,dy:0}
      }
      if(!g.grab)return;
      g.grab.dy=max(0,g.grab.y-y);
      if(g.grab.dy>39){
        const o=g.grab.o;o.saved=g.t;g.grab=null;band.sound('skip',o.j);
        if(g.guests.every(p=>p.saved>=0)){
          g.at=g.t;g.phase=2;g.targetX=108*g.sign;
          g.call='SWITCH IT OFF!';g.hint='Tap when the beam turns green';band.sound('alarm')
        }
      }
      if(e==='up')g.grab=null
    }else if(isDown(e)&&g.t-g.hit>.35){
      if(g.beam){
        g.zaps--;g.hit=g.t;band.sound('zap',3);
        if(!g.zaps){g.finish(true);g.burst(0,-43);band.sound('hundred')}
        else{g.call='ONE MORE!';g.at=g.t;g.sign=-g.sign;g.beam=false}
      }else{g.miss=g.t;band.sound('zap',0)}
    }
  },
  update(g){
    if(g.phase===1)for(const o of g.guests)o.y=34+sin(g.t*(2+g.rank*.31)+o.j*3)*(7+g.rank*5);
    if(g.phase===2){
      g.targetX=108*g.sign*cos((g.t-g.at)*(1.81+.126*g.rank));
      g.beam=abs(g.targetX)<g.window
    }
  },
  draw(g){
    const t=g.t+g.after,miss=t-g.miss<.24;
    if(g.result){
      rays(0,-20,270,15,t*.64,'#ffda5e47');
      for(let j=0;j<14;j++){
        const a=j*TAU/14;
        star(154*cos(a),90*sin(a),9+4*sin(j+t*12),j%2?GOLD:MINT,5,.55,2,INK,a+t)
      }
      const boom=1+.29*sin(clamp(g.after*3.5)*PI);
      place(0,-31,boom,.066*sin(t*8));
      txt('100',0,5,95,RED,'Titan',215,12);
      txt('100',0,-3,95,GOLD,'Titan',215,7);crown(-42,-49,1.22,-.21);
      pop();
      for(let j=0;j<4;j++){
        const hop=sin(10*t+j*2);
        castMember(j,(j-1.5)*73,64-abs(hop)*19,.578,hop*.24,t)
      }
    }else if(!g.phase){
      broadcastBoss(-89,-45+4*sin(t*7),.721,.078*sin(t*8),t,'mad');
      box(68,-45,181,93,19,INK,4);
      box(68,-50,179,91,18,miss?RED:'#7186e3',4);
      for(let j=0;j<3;j++){
        const x=13+j*55,active=j===g.dial;
        box(x,-50,49,71,9,INK,active?3:0,GOLD);
        if(j<g.dial)txt(j?'0':'1',x,-50,52,MINT,'Titan',42);
        else line(x-13,-30,x+13,-30,5,active&&sin(t*14)>-.4?GOLD:'#63527d')
      }
      for(let j=0;j<g.keys.length;j++){
        const x=(j+.5)*g.span-163;
        box(x,63,g.span-10,74,14,'#ef862f',5);
        box(x,53,g.span-10,74,14,miss?'#ff9c92':MILK,4);
        txt(String(g.keys[j]),x,54,55,INK,'Titan',g.span-22)
      }
    }else if(g.phase===1){
      broadcastBoss(0,-64,.527,.1*sin(t*12),t,'shock');
      for(const o of g.guests){
        const escape=o.saved>=0?clamp((t-o.saved)*3.2):0;
        if(escape>=1)continue;
        const r=g.guests.length===4?35:43,dy=g.grab?.o===o?g.grab.dy:0;
        place(o.x,o.y-dy-escape*180,1-.52*escape);
        dot(0,4,r+2,'#3c276c69');
        dot(0,0,r,'#8debfcc4',4);dot(0,0,r-4,null,2,MILK);
        castMember(o.j,0,2,r/79,.155*sin(t*7+o.j),t);
        oval(-r*.54,-r*.57,9,4,MILK,0,INK,-.6);
        if(o.saved<0)arrow(0,-r-20+5*sin(t*9+o.j),1,-PI/2,GOLD);
        pop()
      }
    }else{
      const lit=g.beam,col=lit?MINT:miss?RED:GOLD;
      path('M-5 49 L-43 -98 H43 L5 49Z',lit?'#78ffcd75':'#edd2fc26');
      for(let j=0;j<7;j++)dot(0,41-(j*21+t*144%21),lit?5.8:3.5,col);
      if(lit)rays(0,-35,94,10,t*1.36,'#9dffdb61');
      broadcastBoss(g.targetX,-36,.66,.052*sin(t*8),t,lit?'shock':'mad');
      powerKey(g.targetX-7,-39,.785,lit);
      fieldBurst(0,-39,t-g.hit,GOLD);
      clicker(0,73,.789,.033*sin(t*7),t);
      for(let k of [-1,1])arrow(k*64,65,1.21+.143*sin(t*11),k>0?PI:0,col);
      if(g.rank>=2)for(let j=0;j<2;j++)star((119+j*27),72,13,j<2-g.zaps?GOLD:'#665783',5,.55,3)
    }
  }
},()=>broadcastBoss(0,4,.30,-.08,0,'mad'))
