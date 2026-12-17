'use strict';
// Odd TV, broadcasting live from a rooftop after bedtime.
const tvStickers={},testBars=[MILK,GOLD,'#64f5f5','#74d54d','#f276cb',RED,'#655ed8'];
function addShow(game,sticker){
  game.tv=true;tvStickers[game.id]=sticker;addGame(game)
}
function colorBars(x,y,w,h){
  for(let j=0;j<testBars.length;j++)rect(x+j*w/7,y,w/7+.6,h,testBars[j])
}
function antenna(x,y,s,theta,t,glow){
  place(x,y,s,theta);
  line(0,0,0,-49,8);line(0,0,0,-49,4,MILK);dot(0,-50,7,glow?MINT:RED,3);
  if(glow)spark(0,-50,6+3*sin(t*9),MILK,t);
  pop()
}
function teleBuddy(x,y,s,a,t,mood='grin',legs=true){
  place(x,y,s,a);
  if(legs)for(let k of [-1,1]){
    const j=sin(t*8)*k;
    line(k*19,26,k*25,54+j*7,8);
    sneaker(k*26,54+j*7,k,j*.22);
    arm(k*44,12,19*k,-21+j*13,.26*k)
  }
  for(let k of [-1,1])antenna(0,-35,.794,k*(.73+.12*sin(7*t)),t,mood==='joy');
  box(0,-38,33,17,8,GOLD,4);
  box(0,1,112,88,17,'#ab394f',4);
  box(-2,-3,109,84,16,'#ff773e',4.5);
  box(-11,-4,80,66,14,INK,3.5);
  place(-11,-4);clipBox(0,0,70,56,11);
  colorBars(-36,-28,72,56);rect(-36,-18,72,39,'#81ece0');
  for(let j=-5;j<=5;j++)line(-35,j*5,35,j*5,1.7,'#10084818');
  face(0,1,.91,mood,t);oval(-19,-14,13,4,'#fff7',0,INK,-.44);pop();
  for(let j=0;j<2;j++){
    const y=-24+j*22;
    dot(40,y,9,GOLD,3);line(40-4,y+4,40+4,y-4,3)
  }
  for(let j=0;j<3;j++)line(35,14+6*j,45,14+6*j,3.5);
  dot(20,33,3,MINT,1.5);pop()
}
function broadcastSky(t,w,h,horizon){
  rect(-w,0,w*2,h,shade(0,horizon,'#211353','#9047ab'));
  for(let j=0;j<45;j++){
    const x=sin(j*8.01)*w*.6,y=(j*.4122%1)*horizon*.84;
    spark(x,y,1.5+wave(t+j,.68)*(j%5?2.5:6),'#fff9',.13*t)
  }
  dot(118,horizon*.57,53,'#ffe6ab');dot(102,horizon*.54,48,'#61429d');
  for(let j=-Math.ceil(w/112);j<=Math.ceil(w/112);j++){
    const x=j*62,y=horizon-89+54*sin(j*42.65);
    box(x,y+75,62,150,3,j%2?'#34226d':'#472381',3);
    for(let r=0;r<6;r++)for(let col=0;col<3;col++){
      const n=j*715+r*71+col*34;
      if(cos(n)<-.38)continue;
      rect(x-21+col*16,y+r*21+9,9,12,cos(n+floor(t*.66))>.1?'#ffcc76':'#c77ccc')
    }
    if(j%3===0){
      line(x,y,x+12,y-69,5);line(x+12,y-69,x+25,y,5);
      for(let n=0;n<4;n++)line(x+n*2,y-n*14,x+24-n*2,y-n*14,3);
      dot(x+12,y-70,6,RED,2);spark(x+12,y-70,7*wave(t+j,.88));
      for(let n=0;n<3;n++)for(let k of [-1,1]){
        const p=(t*.98+n*.334)%1;
        place(x+12,y-70,k,0,1);alpha(1-p);
        ringStroke(0,0,p*77+15,-.71,1.42,4,SKY);pop()
      }
    }
  }
  rect(-w,horizon,w*2,h,'#2d255f');
  colorBars(-w*.5,horizon,w,14);
  for(let j=horizon+17;j<h;j+=7)line(-w,j,w,j,2.35,'#a790ee25');
  for(let j=-7;j<=7;j++)dot(j*39,horizon+24,3.8,j%3===floor(t*5)%3?GOLD:'#7051a3')
}
// Keep the action inside the central 350 x 218 area. Let the set extend
// above and below it on tall screens and out to the wings in landscape.
function onAir(w,h,t){
  for(let k of [-1,1]){
    place(k*w*.41,-h*.5,1,k*(.37+.12*sin(t*1.8)));
    path('M-7 0 L8 0 L106 1120 L-106 1120Z','#fff4d32c');pop();
    place(k*118,-153,.76,.17*k);
    for(let j=0;j<3;j++){
      const a=(t+j*.33)%1;
      place(0,0);alpha(1-a);
      ringStroke(0,0,11+a*44,k===1?PI-.71:-.71,1.42,4,'#5be7ff');pop()
    }
    pop()
  }
  if(h>500){
    box(0,-153,107,32,7,INK,3,'#29193180');
    box(0,-155,106,29,6,RED,2.5);
    dot(-39,-155,4.8,wave(t)>.55?MILK:GOLD);
    txt('ON AIR',8,-155,18,MILK,'Titan',79)
  }
  const l=-w/2;
  rect(l,125,w,h*.5,'#2b1957');
  if(h>486){
    colorBars(l,125,w,9);
    for(let j=0;j<w/27+1;j++)dot(l+13+j*27,146,4.4,j%4===floor(5*t)%4?GOLD:'#8e5eb0')
  }else colorBars(l,111,w,6);
  for(let j=0;j<w/19+3;j++){
    const x=l+j*19,y=180+sin(t*6+j*1.74)*4+9*sin(j*3.59);
    const col=j%2?'#593291':'#442374';
    dot(x,y,13,col);box(x,y+20,30,27,12,col)
  }
  rect(l,201,w,h*.5,shade(201,311,'#27165200','#26184e'))
}
function poolParty(w,h,t){
  const l=-w*.5;
  dot(114,-157,32,'#ffe889');spark(94,-172,12,MILK);
  for(let i=0;i<5;i++)cloud(((i*167+t*13)%(w+200))+l-100,-166-(i*91)%145,.73+i%3*.39,'#fff9');
  if(h>500)for(let j=-Math.ceil(w/64);j<=Math.ceil(w/64);j++){
    const y=-156+20*cos(j*.37);
    place(j*32,y,1,-.23*sin(j*.37));
    line(-17,0,17,0,3.4,'#56274b');
    path('M-13 0 H13 L0 23Z',[MILK,RED,GOLD][abs(j)%3],2.5);pop()
  }
  rect(l,85,w,h*.5,'#1589c2');
  for(let j=0;100+31*j<=h/2+12;j++){
    const y=100+31*j;
    for(let k=0;k<=w/43+1;k++)oval(l-16+k*43+17*sin(t*1.6+j),y,26,12,j%2?'#20b6ce':'#1ea2cf');
    rect(l,y,w,21,j%2?'#20b6ce':'#1ea2cf');
    for(let k=0;k<=w/87;k++){
      const x=l+45+k*87+24*sin(t*2+j*9+k);
      line(x-8,y-4,x+10,y-4,3,'#fff7')
    }
  }
}
function hauntedHill(w,h,t){
  const l=-w/2;
  // A crescent moon, with its cutout transparent to the moving sky.
  place(103,-153,.84,-.29);
  path('M15 -38 A41 41 0 1 0 33 25 A37 37 0 0 1 15 -38Z','#ffe7ac');pop();
  for(let j=0;j<15;j++)spark(l+(j*83)%w,-120-j*57%138,2+3*wave(t*.71+j),'#fff9');
  if(h>500)for(let j=0;j<3;j++){
    place(-104+j*42+6*sin(t+j),-148+14*sin(t*3+j*4),.73-j*.08,.2*sin(t*4+j),.34+.61*wave(t+j,2.7));
    path('M0 -3 Q-17 -23 -29 -8 Q-18 -8 -16 4 Q-6 -3 0 12 Q6 -3 16 4 Q18 -8 29 -8 Q17 -23 0 -3Z','#321946');pop()
  }
  const fog='#c487c73d';
  rect(l,153,w,h*.5,'#341943');
  for(let j=-Math.ceil(w/106);j<=Math.ceil(w/106);j++){
    const y=110+abs(23*sin(3.79*j));
    place(53*j,y);rect(-27,0,54,62,'#341943');
    path('M-30 2 L-4 -21 L30 2Z','#341943');rect(9,-21,6,19,'#341943');
    for(let u=0;u<6;u++){
      if(cos(j*73+u*14)<.23)continue;
      rect(-18+u%3*14,6+floor(u/3)*18,7,10,u%2?'#ebaa7a':'#aa6cbe')
    }
    pop()
  }
  for(let k=0;k<7;k++)cloud((k*91+t*17)%(w+180)-90+l,201+35*sin(k*16),1.7,fog)
}
function discoFloor(w,h,t){
  for(let k of [-1,1]){
    place(k*w*.4,-h*.5,1,k*.29+.13*sin(t*2));
    path('M-9 0 H9 L98 980 H-98Z','#fffce136');pop()
  }
  if(h>500)for(let j=-2;j<=2;j++)musicNote(j*63,-147+9*sin(t*5+j),.66+.17*cos(j*3),.24*sin(t*4+j),j%2?MINT:GOLD);
  rect(-w/2,116,w,h*.5,'#652e82');
  for(let x=-w;x<=w;x+=32)line(x,116,x*4,420,2,'#ed8cf699');
  for(let y=116;y<h/2;y+=10+.23*(y-116))line(-w/2,y,w/2,y,2.5,'#f6b4ff99');
  if(h>460)for(let j=0;j<=w/17;j++)dot(-w/2+j*17,116,4.3,j%3===floor(t*6)%3?MINT:GOLD,1.7)
}

function screenStatic(x,y,w,h,t,intensity){
  if(intensity<=0)return;
  place(x-w/2,y-h/2);clipBox(w/2,h/2,w,h,7);alpha(intensity);
  rect(0,0,w,h,'#45345b');
  for(let j=0;j<40;j++){
    const n=sin(137.1*j+floor(t*19)*31);
    rect(0,h*j/40,w,h/39,n>.28?'#b3c5dd':'#928ca5');
    rect(n*w*.5,h*j/40,w*.56,h*.017,'#fff7');
    rect(w*(.5+n*.31),h*j/40,w*.3,h*.022,'#32154191')
  }
  pop()
}
function tvDial(x,y,s,a){
  place(x,y,s,a);
  dot(0,0,37,INK);dot(0,0,32,GOLD,3);dot(0,0,26,'#ffeaa8',2.8);
  box(0,-1,16,58,6,RED,3);
  line(0,-25,0,-12,4,MILK);pop()
}
addShow({
  id:'tune',scene:onAir,name:'Technical Difficulties',call:'TUNE IN!',hint:'Slide left or right to clear the picture',
  seconds:4.86,colors:['#3ae6dc','#5e55ac'],yes:'WE’RE LIVE!',no:'PLEASE STAND BY',
  init(g){
    g.goal=(g.rand()<.5?1:-1)*(62+g.rand()*58);
    g.x=0;g.held=false;g.lock=0;g.good=false
  },
  input(g,e,x){
    if(e==='cancel'){g.held=false;return}
    if(isDown(e))g.held=true;
    if(g.held){
      if(floor(g.x/19)!==floor(x/19))band.sound('tuner',floor((x+174)/20));
      g.x=clamp(x,-134,134)
    }
    if(e==='up')g.held=false
  },
  update(g,dt){
    g.good=abs(g.goal-g.x)<27-g.level;
    g.lock=clamp(g.lock+(g.good?dt:-3*dt)/.32);
    if(g.lock>=1){g.finish(true);g.burst(-22,-14);band.sound('liveTV')}
  },
  draw(g){
    const t=g.t+g.after,p=clamp(abs(g.goal-g.x)/81);
    for(let k of [-1,1])antenna(-25,-76,.74,k*.88+g.x*.005,t,g.good);
    box(0,-11,296,140,20,'#ae3847',4.5);
    box(0,-16,291,137,20,'#ff8a42',4);
    box(-26,-16,218,119,18,INK,3.5);
    place(-26,-16);clipBox(0,0,203,106,13);
    colorBars(-102,-53,205,109);
    box(0,4,184,87,11,'#5cdfeb',3);
    place(0,7+p*11*sin(t*41));raccoon(0,8,.91,.08*sin(t*4),t,g.result?'joy':'grin',false);
    crown(-6,-32,.86,.15*sin(t*3));pop();
    box(0,43,201,24,4,INK);txt('BREAKING TRASH',0,43,16,MILK,'Titan',169);
    screenStatic(0,0,205,109,t,p);
    for(let j=-7;j<8;j++)line(-105,j*7,105,j*7,1.3,'#2711242d');pop();
    tvDial(110,-34,.77,g.x/54);
    for(let j=0;j<4;j++)line(93,6+8*j,128,6+8*j,4);
    box(0,82,322,42,18,INK,3);
    for(let j=-8;j<=8;j++)line(j*17,76,j*17,j%2?87:91,2.7,MILK);
    box(g.goal,82,54-2*g.level,31,13,g.good?MINT:'#5ddcb8b5',2.5,MINT);
    box(g.x,82,13,42,6,RED,3.3,MILK);
    if(g.lock>0)box(0,64,312*g.lock,5,2.5,MINT)
  }
},()=>teleBuddy(0,5,.491,-.11,0,'grin',false))

function forecaster(x,y,s,a,t,wet){
  place(x,y,s,a);
  path('M-38 57 Q-39 4 -17 2 H18 Q37 6 38 57Z','#5141b0',3.8);
  path('M-17 6 L0 48 L16 6Z',MILK,3);
  path('M-6 18 L0 14 L6 18 L2 23 L6 36 L0 48 L-6 36 L-2 23Z',RED,2);
  arm(-28,18,-22,-6+sin(t*7)*13,-.5);arm(28,20,15,20,.6);
  for(let k of [-1,1])oval(32*k,-9,10,13,'#e79663',3);
  box(0,-20,64,69,27,'#f4ad72',4);
  face(0,-13,.86,wet?'shock':'smug',t);
  oval(0,-7,10,6,'#f67969',2.7);
  oval(-13,-41,11,6,'#ffd5a6',0,INK,-.34);
  if(!wet){
    place(2,-43,1,.13*sin(t*9));
    path('M-32 6 Q-47 -20 -13 -23 Q15 -37 20 -21 Q43 -29 31 -7 Q28 17 -6 4 L-20 -4Z','#773842',4);
    path('M-22 -12 Q-4 -25 15 -12',null,4,'#ec874a');pop()
  }
  if(wet)for(let i=0;i<3;i++)drop((i-1)*19,-33+((t*46+i*25)%53),.47);
  pop()
}
function stormCloud(x,y,s,a,t,wet){
  place(x,y,s,a);
  path('M-31 17 C-62 16 -55 -15 -34 -11 C-31 -38 -2 -37 6 -25 C18 -34 39 -29 39 -10 C60 -9 59 17 35 17Z','#c2cbff',4);
  path('M-45 -1 Q-34 17 -11 6 Q17 15 50 2 Q52 18 36 16 L-27 16 Q-46 17 -45 -1Z','#989bdc');
  face(0,-8,.72,wet?'mad':'grin',t);
  if(wet)for(let j=0;j<5;j++)drop(16*(j-2),22+(t*107+j*11)%28,.51,.12);
  pop()
}
function flashFire(x,y,s,t){
  place(x,y,s,.11*sin(t*13));
  path('M-19 20 Q-32 8 -21 -17 L-14 -6 Q-3 -24 -4 -40 Q17 -26 17 -8 L26 -17 Q34 9 20 20Z','#fb4249',3.5);
  path('M-11 19 Q-20 4 -8 -7 L-4 1 Q5 -13 3 -18 Q21 -1 11 19Z',GOLD);
  face(1,4,.49,'panic',t);pop()
}
addShow({
  id:'rain',name:'Hot Front',call:'RAIN ON THE FIRES!',hint:'Hold and drag the cloud above each fire',
  colors:['#57aefd','#3f57a0'],seconds:5.7,yes:'100% CHANCE!',no:'EXTRA CRISPY!',
  init(g){
    g.x=0;g.y=-60;g.held=false;g.soak=-1;g.px=0;
    const high=g.rand()<.5?1:-1;
    g.fires=[-1,1].map(k=>({x:k*(77+g.rand()*33),y:k===high?0:65,wet:0,out:-1}))
  },
  input(g,e,x,y){
    if(e==='cancel'){g.held=false;return}
    if(isDown(e))g.held=true;
    if(g.held){g.x=clamp(x,-132,132);g.y=clamp(y-21,-77,54)}
    if(e==='up')g.held=false
  },
  update(g,dt){
    g.px=sin(g.t*4)*23;
    if(!g.held)return;
    if(g.soak<0&&abs(g.x-g.px)<37&&abs(g.y+9)<52){
      g.soak=g.t;band.sound('gasp')
    }
    for(const o of g.fires){
      if(o.out>=0||abs(o.x-g.x)>44||abs(o.y-g.y-39)>40)continue;
      o.wet=clamp(o.wet+dt/(.29+.018*g.level));
      if(o.wet>=1){o.out=g.t;band.sound('sizzle')}
    }
    if(g.fires.every(o=>o.out>=0))g.finish(true)
  },
  draw(g){
    const t=g.t+g.after;
    box(0,-2,335,205,18,INK,4);box(0,-6,329,195,16,'#59c5ee',4);
    place(0,-6);clipBox(0,0,322,188,13);
    path('M-170 -21 L-124 -53 L-67 -47 L-56 -21 L-20 -33 L14 -1 L-21 20 L-43 76 L-90 66 L-134 112 L-183 99Z','#8edf82',3.2,'#33938d');
    path('M65 -100 L96 -60 L177 -45 L191 103 L56 100 L82 51 L59 38 L38 2 L69 -27Z','#8edf82',3.2,'#33938d');
    for(let j=-4;j<=4;j++){
      line(j*33,-96,j*33,92,1.6,'#fff5');line(-176,27*j,176,27*j,1.6,'#fff5')
    }
    box(-113,-73,71,25,7,RED,2.8);
    dot(-136,-73,4,MILK);txt('LIVE',-106,-73,15,MILK,'Titan');
    forecaster(g.px,58,.816,.021*sin(t*6),t,g.soak>=0);
    if(g.soak>=0){
      const z=clamp((t-g.soak)*1.4);
      place(g.px+193*z,19-113*sin(z*PI),1,13*z);
      path('M-29 3 Q-33 -21 -7 -18 Q35 -26 26 5 L9 11 L-16 -1Z','#773842',3.3);pop()
    }
    for(const o of g.fires){
      place(o.x,o.y);oval(0,13,33,10,'#245d7b54');
      if(o.out<0)flashFire(0,0,1-o.wet*.63,t);
      else{fieldBurst(0,0,t-o.out,MINT);dot(0,-5,19,MINT,3);place(0,-5);path('M-9 -1 L-2 7 L11 -9',null,5);pop()}
      pop()
    }
    pop();
    stormCloud(g.x,g.y,.94,-.035*sin(t*5),t,g.held||!!g.result)
  }
},()=>{stormCloud(-2,-7,.55,-.12,0,true);flashFire(10,15,.5,0)})

function novelty(j,x,y,s,a,t,happy){
  place(x,y,s,a);
  if(!j){
    box(0,1,75,86,19,'#bffbff',4);box(0,-42,78,15,5,'#fb7688',3.7);
    for(let k=-3;k<=3;k++)line(k*10,-46,k*10,-39,2.7,'#c93162');
    const y=5*sin(t*4);
    for(let k=0;k<5;k++)dot(16*sin(k*1.24),y-2+13*cos(k*1.24),12,'#c7eb5b',2.4);
    dot(0,y-1,18,'#c7eb5b');face(0,y,.57,happy?'joy':'smug',t);
    line(-29,-19,-29,6,6,'#fff9');drop(25,-20,.46,0,MILK)
  }else if(j===1){
    path('M-44 26 Q-53 8 -28 -26 L-6 -42 L28 -29 L48 7 L38 30 Q0 41 -44 26Z','#8783a0',4.3);
    path('M-39 15 L-23 -21 L-4 -35 L22 -24 L-12 -18Z','#c6bed6');
    for(let k of [-1,1]){dot(k*18,-2,15,MILK,3);dot(k*18+3*sin(t*3),2,8,INK)}
    path('M-13 17 Q0 27 13 17',null,3.5);
    path('M0 22 Q17 20 12 34 Q0 41 -1 22Z','#fc7a83',2.8);
    line(-37,32,31,31,9,INK);line(-37,32,31,31,5,RED);dot(7,39,9,GOLD,2.6)
  }else{
    for(let k of [-1,1]){
      place(k*22,8,1,k*.09);
      line(0,12,0,29+sin(t*8)*k*7,8);
      sneaker(0,27+sin(t*8)*k*7,k,.23);pop()
    }
    donut(0,-8,1.22,.105*sin(t*4),t,happy?'joy':'grin')
  }
  pop()
}
addShow({
  id:'buy',name:'Impulse Buys',call:'PAY EXACTLY!',hint:'Tap coins to pay the amount left',
  seconds:5.65,colors:['#f887cc','#c94184'],yes:'SOLD!',no:'CARD DECLINED!',
  init(g){
    g.stock=floor(g.rand()*3);const prices=g.level<4?[6,11,12,15,16,20,21,25]:[17,22,23,26,27,31,32,36];
    g.price=prices[floor(g.rand()*prices.length)];g.owe=g.price;g.hits=[-2,-2,-2];g.bad=-2
  },
  input(g,e,x,y){
    if(!isDown(e)||y<6)return;
    const j=clamp(round(x/105)+1,0,2),amount=[1,5,10][j];
    if(amount>g.owe){g.bad=g.t;band.sound('oops');return}
    g.owe-=amount;g.hits[j]=g.t;band.sound('coin',j);
    if(!g.owe){g.finish(true);g.burst(34,-39);band.sound('register')}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,-43,325,119,19,INK,4);box(0,-48,321,116,18,MILK,4);
    box(-86,-48,129,101,15,'#9971e8',3);
    for(let j=0;j<6;j++)spark(-86+47*cos(j*1.046),-48+38*sin(j*1.046),4+2*sin(t*6+j));
    oval(-86,-10,47,5,'#40134788');novelty(g.stock,-86,-51+sin(t*6)*3,.843,.07*sin(t*4),t,g.result);
    txt(['JAR OF TOOT','PET ROCK','FAST FOOD'][g.stock],66,-80,18,INK,'Titan',146);
    box(67,-38,151,55,11,t-g.bad<.26?RED:INK);
    txt(g.owe?'$'+g.owe+' LEFT':'SOLD!',67,-39,30,GOLD,'Titan',136);
    for(let j=0;j<3;j++){
      const x=(j-1)*105,p=clamp((t-g.hits[j])/.24),b=sin(p*PI);
      place(x,59+7*b,1,.06*sin(t*4+j));
      dot(0,6,41,'#c77425',4);dot(0,0,41,GOLD,4);dot(0,0,32,'#ffee89',3,'#cd821b');
      txt('$'+[1,5,10][j],0,1,25,INK,'Titan',59);spark(-24,-26,7,MILK);pop();
      if(p<1){place(lerp(x,60,p),52-92*p,1-p*.54);alpha(1-p*.8);dot(0,0,17,GOLD,3);txt('$',0,0,19,INK);pop()}
    }
  }
},()=>{novelty(1,-3,1,.596,-.01,0,true);dot(17,16,13,GOLD,2.4);txt('$',17,16,17,INK)})

function flapjack(x,y,s,a,t,burnt){
  place(x,y,s,a);
  oval(0,5,55,42,burnt?'#562632':'#cd672e',4);
  oval(0,0,55,42,burnt?'#8f4f4b':'#ffbf52',4);
  oval(0,-3,49,35,burnt?'#442439':'#ffe39a');
  for(let j=0;j<10;j++){
    const v=j*2.4;
    dot(cos(v)*43,sin(v)*29,2+j%4,burnt?'#271428':'#ffb94a')
  }
  face(0,1,.87,burnt?'dead':'grin',t);
  if(!burnt)butter(0,-25,.14,.79);
  else for(let k of [-1,1])line(k*31,-12,k*16,24,3,'#2814296d');
  pop()
}
function ironPan(x,y,s,a){
  place(x,y,s,a);line(54,2,131,-18,21,INK);line(64,0,129,-17,12,RED);
  box(0,10,154,36,15,'#493a67',4);oval(0,0,78,30,'#a39ec6',4);
  oval(0,1,69,23,'#40314c',3);pop()
}
addShow({
  id:'flip',name:'Flipping Out',call:'FLIP IT!',hint:'Swipe up to launch the pancake',
  seconds:5.56,colors:['#f9bd76','#ed7584'],yes:'GOLDEN!',no:'CHARCOAL!',
  judge(a,b){return round(a.error*100)-round(b.error*100)},
  init(g){
    g.ready=false;g.start=-1;g.angle=PI;g.v=3.54+g.level*.164;g.height=0
  },
  input(g,e,x,y){
    if(e==='cancel'){g.from=null;return}
    if(g.start<0){
      if(isDown(e))g.from=y;
      if(g.from!=null&&g.from-y>=35){
        g.start=g.t;g.call='GOLD SIDE UP!';g.hint='Tap to stop on gold';band.sound('fwoop')
      }
      if(e==='up')g.from=null
    }else if(isDown(e)&&g.t-g.start>.2){
      g.error=abs(atan2(sin(g.angle),cos(g.angle)));
      const ok=g.error<=1.36-g.level*.031;
      g.finish(ok);band.sound(ok?'sizzle':'clatter')
    }
  },
  update(g){
    if(g.start<0)return;
    const u=g.t-g.start;
    g.angle=PI+u*g.v;g.height=ease(u*2.46)*(96+7*sin(u*5));
    g.ready=cos(g.angle)>=cos(1.36-g.level*.031)
  },
  draw(g){
    const t=g.t+g.after,drop=g.result===null?0:ease(g.after*3),y=37-(1-drop)*g.height;
    box(0,91,240,30,12,SKY,4);box(0,91,213,15,7,'#1a6380',3);
    for(let j=-2;j<=2;j++)dropFlame(j*23,72,j);
    function dropFlame(x,y,j){
      place(x,y,.84,0,1+.39*sin(t*12+j));
      path('M-9 0 Q-15 -8 0 -19 Q18 -3 7 0Z',GOLD,3);pop()
    }
    ironPan(-5,47,1,g.start<0?-.05+.035*sin(t*6):.07*sin(t*7));
    if(g.start<0){
      arrow(105,-36+7*sin(t*9),1.52,-PI/2,GOLD);
      for(let k of [-1,1])for(let j=0;j<3;j++){
        const u=(t+j*.29)%1;
        dot(26*k+8*sin(u*5+j),-12-u*62,5+u*9,'#42214240')
      }
    }
    const tilt=cos(g.angle);
    if(g.start>=0&&!drop){
      oval(0,y,72,54,g.ready?'#ceff752b':'#ff345631',5,g.ready?MINT:'#5625408c');
      for(let k of [-1,1])arrow(k*99,y,.9,k>0?PI:0,g.ready?MINT:RED)
    }
    place(-4,y,1,0,g.start<0?.62:lerp(.13+.87*abs(tilt),.6,drop));
    flapjack(0,0,.96,.06*sin(t*4),t,g.result===null?!g.ready:!g.result);pop();
    if(g.result)twinkles(t,0,0,100,80,7)
  }
},()=>flapjack(-1,1,.55,-.22,0,false))

function foulMouth(x,y,s,a,t,singing=false){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(k*19,28,1,k*(.33+sin(t*11)*.36));
    path('M-18 0 Q-12 -17 7 -13 Q31 -3 9 43 L0 33 L-9 37Z','#349bd2',4);pop()
  }
  oval(0,20,37,40,'#fc493e',4);
  oval(0,26,23,25,GOLD,2);
  dot(0,-14,43,RED,4);
  path('M-16 -49 Q-43 -79 -9 -64 Q10 -89 31 -61 L22 -53 Q7 -43 -16 -49Z',RED,4);
  for(let k of [-1,1]){
    oval(k*16,-14,15,22,'#fff8d3',3.3);oval(k*11,-12,6,10,INK);
    line(k*6,-26,k*27,-40,5);
    for(let j=0;j<3;j++)oval(k*23+j*7-7,59,4,8,'#ffb339',2.4)
  }
  place(0,singing?7+abs(sin(t*16))*8:0);
  path('M-12 8 L18 9 Q11 44 -12 20Z',INK,3);oval(4,18,8,4,'#ff7b9e');pop();
  path('M-18 9 Q-8 -18 16 2 Q25 9 14 23 Q5 9 -18 9Z',GOLD,3.6);pop()
}
addShow({
  id:'bleep',scene:onAir,name:'Fowl Language',call:'BLEEP IT!',hint:'Tap the curse bubbles • Spare the hearts',
  colors:['#98e199','#30b3a8'],seconds:5.65,yes:'FAMILY FRIENDLY!',no:'OFF THE AIR!',
  init(g){
    const side=g.rand()<.5?1:-1,skip=1+floor(g.rand()*2);
    g.words=Array.from({length:4+(g.level>=5?1:0)},(_,j)=>({
      x:side*(j%2?-1:1)*(89+g.rand()*31),y:-49+g.rand()*73,
      safe:j===skip,at:.12+j*(g.level<5?1.15:.932),done:-1
    }));
    g.left=g.words.length-1
  },
  input(g,e,x,y){
    if(!isDown(e))return;
    for(const o of g.words){
      if(g.t<o.at||g.t-o.at>1.32||o.done>=0||hypot(o.x-x,o.y-y)>61)continue;
      o.done=g.t;
      if(o.safe){g.finish(false,'LOVE HURTS!');band.sound('oops');return}
      g.left--;band.sound('bleep',g.left);
      if(!g.left){g.finish(true);g.burst(o.x,o.y)}
      return
    }
  },
  update(g){
    for(const o of g.words){
      if(o.done<0&&!o.safe&&g.t-o.at>1.32){g.finish(false);band.sound('squawk');return}
    }
  },
  draw(g){
    const t=g.t+g.after;
    line(-118,89,118,89,21);line(-118,89,118,89,14,'#cd7943');
    foulMouth(0,25,.97,.063*sin(t*13),t,!g.result);
    for(const [j,o] of g.words.entries()){
      const u=t-o.at;
      if(u<0||u>1.32&&!g.result)continue;
      if(o.done>=0){fieldBurst(o.x,o.y,t-o.done,MINT);continue}
      const q=clamp(u/1.32),side=Math.sign(o.x);
      place(o.x,o.y,.5+.5*backOut(clamp(u*6.6)),.065*sin(t*11+j));
      place(0,0,side,0,1);
      path('M-29 8 L-56 42 L14 18Z',MILK,3.1);pop();
      box(0,0,98,72,21,o.safe?'#ffddf1':MILK,4);
      if(o.safe)heart(0,0,51);
      else{
        txt(j%2?'@#!':'#$%!',0,-4,25,INK,'Titan',85);
        if(q<1)box(0,22,73*(1-q),6,3,q>.6?RED:MINT)
      }
      pop()
    }
  }
},()=>foulMouth(-1,3,.431,-.1,0,true))

function pretzelHead(x,y,s,a,t,joy){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    path('M7 -36 Q-1 -71 25 -67 Q47 -65 35 -40 L29 -32Z','#d4a0e8',4);
    oval(23,-51,9,10,'#ff83bb',3);pop()
  }
  oval(0,-1,45,41,'#d59dec',4);
  oval(0,3,34,34,'#ffedcf');
  face(0,2,.94,joy?'joy':'o',t);
  oval(0,7,8,5,INK);
  box(0,-26,95,16,7,MINT,3.5);
  for(let k of [-1,1])line(k*17,-32,k*22,-19,6,INK);
  star(0,-26,13,GOLD,5,.53,2.5);pop()
}
function gumLimb(x,y,xx,yy,bend,col){
  const dx=xx-x,dy=yy-y,n=hypot(dx,dy)||1;
  for(const [w,color] of [[23,INK],[16,col]]){
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+xx)*.5-bend*dy/n,(y+yy)*.5+bend*dx/n,xx,yy);
    finish(null,w,color)
  }
}
addShow({
  id:'yoga',scene:discoFloor,name:'Pretzel Vision',call:'STRETCH!',hint:'Drag each glove to its matching shape',
  colors:['#baf784','#36c8ba'],seconds:5.85,yes:'NAMASTRETCH!',no:'KNOT TODAY!',
  init(g){
    const flipped=g.rand()<.56;
    g.hands=[0,1].map(j=>({
      x:j?113:-113,y:61,symbol:j?2:0,tx:((j===1)!==flipped?1:-1)*(98+g.rand()*27),
      ty:-65+g.rand()*20,stuck:false,hop:-1
    }));
    g.drag=null
  },
  input(g,e,x,y){
    if(e==='cancel'){g.drag=null;return}
    if(isDown(e)){
      let d=60;
      for(const o of g.hands){
        const r=hypot(o.x-x,o.y-y);
        if(!o.stuck&&r<d){g.drag=o;d=r}
      }
    }
    const o=g.drag;
    if(!o)return;
    o.x=clamp(x,-145,145);o.y=clamp(y,-86,88);
    if(hypot(o.tx-o.x,o.ty-o.y)<42-g.level){
      o.x=o.tx;o.y=o.ty;o.stuck=true;o.hop=g.t;band.sound('stretch',o.symbol);
      if(g.hands.every(h=>h.stuck)){g.finish(true);g.burst(0,0)}
      g.drag=null
    }else if(e==='up')g.drag=null
  },
  draw(g){
    const t=g.t+g.after;
    oval(0,86,120,20,'#1631705b');
    box(0,78,172,22,8,'#ad57df',4);
    for(let k of [-1,1]){
      gumLimb(0,39,43*k,65,k*41,'#d59dec');sneaker(37*k,63,k,k*-.09)
    }
    box(0,20,67,78,22,RED,4);
    box(0,42,65,13,6,MINT,3);
    bolt(0,23,.61,.07);
    for(const [j,o] of g.hands.entries()){
      const k=j?1:-1;
      if(!o.stuck){
        dot(o.tx,o.ty,39+3*sin(t*5),'#fff6',3.6,MILK);
        rune(o.tx,o.ty,.96,o.symbol)
      }
      gumLimb(k*23,13,o.x,o.y,k*(29+7*sin(t*4)),j?'#ff82a3':GOLD)
    }
    pretzelHead(0,-26,.859,sin(t*6)*.077,t,g.result);
    for(const [j,o] of g.hands.entries()){
      const k=j?1:-1;
      place(o.x,o.y,1,.10*sin(t*7)+k*.14);
      for(let i=-1;i<=1;i++)box(i*14,-16,15,31+(i+1)%2*7,7,MILK,3);
      oval(0,1,27,24,MILK,3.5);oval(-24*k,-4,9,14,MILK,3,INK,-k*.56);
      box(0,22,41,12,5,j?RED:GOLD,3);rune(0,0,.67,o.symbol);pop();
      if(o.stuck)fieldBurst(o.x,o.y,t-o.hop,j?RED:GOLD)
    }
  }
},()=>{pretzelHead(0,5,.52,-.16,0,true);rune(-18,15,.49,2)})

function cinemaPenguin(x,y,s,a,t,mood='grin'){
  place(x,y,s,a);
  for(let k of [-1,1]){
    oval(k*14,36,14,9,'#ff922e',3.3,INK,k*-.18);
    oval(k*32,11,11,24,'#413863',3,INK,k*(-.61+.29*sin(t*8)))
  }
  oval(0,1,34,41,'#3f365e',4);oval(0,12,28,26,MILK);
  for(let k of [-1,1])oval(k*11,-7,15,23,MILK);
  face(0,-8,.72,mood,t);
  path('M-12 0 L0 -6 L13 0 L0 11Z','#ff993f',2.6);
  box(0,16,60,9,4,RED,3);
  path('M16 19 L29 34 L19 39 L7 19Z',RED,3);
  place(0,-31);
  path('M-29 0 Q-20 -31 11 -21 Q26 -15 29 1Z',GOLD,3.5);
  dot(6,-24,9,MILK,3.2);
  box(0,1,68,14,6,GOLD,3.5);
  for(let n=-2;n<=2;n++)line(10*n,-4,10*n+3,6,2.5,'#e97941');pop();pop()
}
addShow({
  id:'ice',scene:'space',name:'Waddle Rescue',call:'SAVE THE EGG!',hint:'Swipe to slide • Stop at the rocks',
  seconds:6.64,colors:['#61e2fa','#5194e9'],yes:'EGG-CELLENT!',no:'COLD FEET!',
  init(g){
    // Skating continues to the edge or the next rock. A straight run to
    // the nest is blocked. Reflect the whole route for each broadcast.
    g.dx=g.rand()<.5?-1:1;g.dy=g.rand()<.5?-1:1;
    g.x=-2*g.dx;g.y=g.dy;g.goal={x:2*g.dx,y:-g.dy};
    g.blocks=[[0,g.dy],[-2*g.dx,-g.dy],[g.dx,-g.dy]];
    g.slide=null;g.pending=null;g.from=null;g.turns=0
  },
  duelHint:'Swipe to slide • Fewest moves wins',
  judge(a,b){return a.turns-b.turns||round((a.t-b.t)*20)},
  launch(g,dx,dy){
    let x=g.x,y=g.y;
    while(abs(x+dx)<=2&&abs(y+dy)<=1&&!g.blocks.some(p=>p[0]===x+dx&&p[1]===y+dy)){
      x+=dx;y+=dy
    }
    if(x===g.x&&y===g.y){band.sound('bounce');return}
    g.slide={x,y,elapsed:0,time:.119+.055*hypot(x-g.x,y-g.y)};
    g.turns++;band.sound('skate')
  },
  input(g,e,x,y){
    if(e==='cancel'){g.from=null;g.pending=null;return}
    if(isDown(e))g.from={x,y};
    if(!g.from)return;
    const dx=x-g.from.x,dy=y-g.from.y;
    if(hypot(dx,dy)>29){
      const dir=abs(dx)>abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];
      g.from=null;
      if(g.slide)g.pending=dir;
      else this.launch(g,...dir)
    }
    if(e==='up')g.from=null
  },
  update(g,dt){
    const o=g.slide;if(!o)return;
    o.elapsed+=dt;
    if(o.elapsed<o.time)return;
    g.x=o.x;g.y=o.y;g.slide=null;
    if(g.x===g.goal.x&&g.y===g.goal.y){g.finish(true);g.burst(g.x*61,g.y*61);band.sound('tweet',1);return}
    if(g.pending){const dir=g.pending;g.pending=null;this.launch(g,...dir)}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,3,329,207,19,INK,4);box(0,0,328,204,19,'#3fa7de',4);
    for(let x=-2;x<=2;x++)for(let y=-1;y<=1;y++){
      const px=x*61,py=y*61;
      box(px,py,58,58,10,'#d7ffff',2.3,'#79cbed');
      line(px-20,py+3,px+3,py-20,6,'#fff9');
      if(g.blocks.some(p=>p[0]===x&&p[1]===y)){
        place(px,py);path('M-27 12 L-18 -15 L-3 -28 L19 -19 L27 18 L16 25 L-18 22Z','#606a9f',3.3);
        path('M-23 -4 L-17 -18 L-2 -28 L20 -19 L23 2 L7 -7 L-2 2 L-13 -8Z',MILK,2.4);pop()
      }
    }
    const x=g.goal.x*61,y=g.goal.y*61;
    dot(x,y,27,GOLD,3);egg(x,y,.445,.18*sin(t*6),t,g.result?'joy':'shock');
    const o=g.slide,q=o?1-(1-clamp(o.elapsed/o.time))**1.4:0;
    const px=61*(o?lerp(g.x,o.x,q):g.x),py=61*(o?lerp(g.y,o.y,q):g.y);
    cinemaPenguin(px,py+2,.531+.07*sin(q*PI),o?(o.x-g.x)*.083:.079*sin(t*5),t,g.result?'joy':'grin');
    if(!g.turns)for(const k of [-1,1]){
      const a=k<0?(g.dy>0?-PI/2:PI/2):(g.dx>0?0:PI);
      arrow(px+35*cos(a),py+35*sin(a),.75,a,GOLD)
    }
  }
},()=>cinemaPenguin(0,5,.63,-.135,0))

function soapStar(x,y,s,a,t,happy){
  place(x,y,s,a);
  for(let k of [-1,1])oval(41*k,-1,13,19,'#eb9e76',4);
  box(0,0,89,87,31,'#ffc297',4);
  path('M-44 2 Q-62 -15 -43 -41 C-39 -70 2 -58 22 -61 Q28 -62 31 -72 Q65 -32 35 -24 L23 -32 Q3 -20 -22 -25 L-34 -32Z','#d56a35',4);
  path('M-32 -43 Q-21 -52 20 -51',null,5,'#ffe390');
  for(let k of [-1,1]){
    place(17*k,-3);
    if(happy)path('M-10 0 Q-1 -12 10 0',null,4);
    else{
      oval(0,0,13,15,MILK,2.8);
      oval(0,-1,9,10,INK);dot(-4,-5,3,'white');dot(3,-1,2.2,'white');
      oval(0,10,13,5,SKY,1.8)
    }
    line(k*-7,-22,k*13,-16,4.4);pop()
  }
  place(0,26,1,happy?PI:0);
  path('M-12 5 Q-7 -12 1 -5 Q10 -12 14 6 Q-3 19 -12 5Z','#c62a66',2.7);
  path('M-10 4 Q1 -2 11 4',null,2.8);pop();
  oval(0,7,5,4,'#f09371');
  for(let k of [-1,1])heart(30*k,18,9,RED);
  pop()
}
function teaCup(x,y,s,p){
  place(x,y,s);
  dot(32,-3,13,null,10,INK);dot(32,-3,13,null,5,MILK);
  box(0,20,79,10,5,MILK,3);
  path('M-34 -21 H34 Q34 20 2 20 Q-32 19 -34 -21Z',MILK,3.7);
  oval(0,-20,34,8,'#af8b96',3.6);
  oval(0,-20,30,5,SKY);
  box(0,1,40,10,5,INK);
  if(p>0)box((p-1)*17,1,34*p,6,3,SKY);pop()
}
addShow({
  id:'tears',scene:'cabaret',name:'Drama Queen',call:'CRY A CUP!',hint:'Slide to steer the tears into the cup',
  seconds:5.8,colors:['#ff93ab','#b15b9a'],yes:'BEST ACTRESS!',no:'DRY EYES!',
  init(g){
    g.cup=(g.rand()<.5?1:-1)*(74+g.rand()*35);
    g.x=0;g.drops=[];g.next=.22;g.count=0;g.total=7+floor(g.level/3);g.last=-1
  },
  input(g,e,x){
    if(e==='down'||e==='move')g.x=clamp(x,-130,130)
  },
  update(g,dt){
    if(g.t>=g.next){
      const k=g.next*12%2<1?1:-1;
      g.drops.push({x:k*14,y:-40,v:g.x*2.44,age:0});
      g.next+=.123
    }
    for(const o of g.drops){
      o.v=lerp(o.v,g.x*2.44,1-Math.exp(-dt*9));
      o.x+=o.v*dt;o.age+=dt;o.y=-40+560*o.age*o.age;
      if(o.y<53)continue;
      if(abs(o.x-g.cup)<36){
        g.count++;g.last=g.t;band.sound('plink',g.count);
        if(g.count>=g.total){g.finish(true);g.burst(g.cup,58);return}
      }
    }
    g.drops=g.drops.filter(o=>o.y<53)
  },
  draw(g){
    const t=g.t+g.after;
    for(let k of [-1,1]){
      heart(k*114,-40+7*sin(t*3.5+k),35,'#ffffff69');
      heart(k*150,-81+10*sin(t*4+k),19,'#ffffff66')
    }
    box(0,100,332,12,6,'#9b4479',3.4);
    for(const o of g.drops)if(!g.result)drop(o.x,o.y,.8,-atan2(o.v,1120*o.age),'#63eeff');
    if(!g.result)for(let j=0;j<4;j++)line(g.x*(.82+j*.05),36+j*12,g.x*(.82+j*.05),41+j*12,3.4,'#fff9');
    teaCup(g.cup,76-4*sin(PI*clamp((t-g.last)/.17)),1,g.count/g.total);
    soapStar(0,-43+3*sin(t*17),.854,-g.x*.002,t,!!g.result);
    if(g.result)twinkles(t,0,0,140,82,11)
  }
},()=>{soapStar(-2,-2,.49,-.07,0,false);drop(-16,16,.69,.29);drop(11,23,.68,-.19)})

function sockMonster(x,y,s,a,t,scared=false){
  place(x,y,s,a);
  const open=scared?16:9+6*sin(t*12);
  box(9,21,108,135,36,'#67c2a3',4.6);
  box(9,70,121,40,10,'#ff7497',4);
  for(let j=-3;j<=3;j++)line(j*14+9,58,j*14+9,84,6,'#9f397a');
  place(0,8+open,1,-open*.008);
  box(-10,-14,149,45,22,'#69cda6',4);
  oval(-23,-28,58,21,'#96295d',3);
  oval(-41,-29,27,14,'#fe6f8a',3);pop();
  place(0,-open*.5);
  for(let k=-1;k<=1;k++){
    place(11+k*23,-72,.94,k*.24);
    path('M-14 8 L-5 -26 L14 9Z',GOLD,3.8);pop()
  }
  path('M-79 -22 Q-107 -39 -82 -62 C-42 -87 49 -81 59 -48 Q79 2 31 5 Q16 -15 -27 -13Z','#7ae4b5',4.7);
  path('M-78 -21 Q-100 -38 -81 -58 Q-71 -66 -53 -65 L-46 -17Z','#ff7198',3.4);
  for(let k of [-1,1]){
    const x=20*k;
    dot(x,-63,22,MILK,4);dot(x-4+5*sin(7*t+k),-65+6*cos(9*t+k),11,INK);
    dot(x-8+5*sin(7*t+k),-69+6*cos(9*t+k),3.1,'#fff');
    place(x,-15);
    path('M-8 -3 L0 11 L9 -4Z',MILK,2.8);pop()
  }
  if(!scared){line(-36,-85,-12,-78,6);line(33,-87,9,-78,6)}
  for(let k=0;k<3;k++)line(-49+k*5,-51,-45+k*5,-40,2.4);
  oval(26,-30,11,5,'#fb5d78');pop();pop()
}
function movieLot(t){
  for(let j=-3;j<=3;j++){
    const x=j*53,y=21+sin(j*7.71)*33;
    box(x,y+54,53,113,3,'#473471',3);
    for(let r=0;r<5;r++)for(let k=-1;k<=1;k++){
      const n=13*k+j*5+r*7;
      if(sin(n)>-.46)box(x+14*k,y+11+18*r,9,12,1,n%3?GOLD:'#fb7e9a')
    }
  }
  box(0,96,381,24,3,'#2e2244',3);
  for(let j=-4;j<=4;j++)line(j*39-11,96,j*39+11,96,4,MILK)
}
function clothesPin(x,y,s,a){
  place(x,y,s,a);
  box(0,0,29,63,8,GOLD,4);
  path('M-9 31 L-1 8 L7 31',INK,2);
  line(0,-29,0,-3,5,INK);dot(0,1,9,SKY,3);
  dot(0,1,3,INK);pop()
}
function stuntNet(x,y,s,a,t){
  place(x,y,s,a);
  for(let k of [-1,1]){
    line(k*40,0,k*45,20,7);oval(k*45,19,12,5,RED,3);
    line(k*38,-5,k*18,6,4,MILK)
  }
  box(0,0,110,23,9,'#903288',4);oval(0,-7,54,12,MINT,4);
  for(let k=-1;k<=1;k++)line(k*25-11,-13,k*25+5,-2,4,'#fff9');pop()
}
addShow({
  id:'sock',name:'Attack of the Sock',boss:true,call:'UNCLIP IT!',hint:'Tap every yellow clothespin',
  colors:['#4861c6','#ed6697'],seconds:11.5,yes:'THAT’S A WRAP!',no:'CUT!',
  bossArt(t){sockMonster(0,-35,.712,.09*sin(t*6),t)},
  init(g){
    g.phase=0;g.zip=0;g.grab=null;g.since=0;g.start=0;
    g.pins=[[-106,-39],[101,42],[104,-54],[-110,41]].slice(0,2+min(g.rank,2))
      .map(([x,y],j)=>({x,y,cy:y,j,off:-1}));
    const k=g.rand()<.5?1:-1;
    g.cast=Array.from({length:2+(g.rank>=2?1:0)},(_,i)=>({
      x:(i%2?-k:k)*(74+g.rand()*36),y:-126,air:0,saved:-1,
      at:i*(1.25-.094*g.rank)
    }));
    g.pad=0
  },
  input(g,e,x,y){
    if(e==='cancel'){g.grab=null;return}
    if(!g.phase){
      if(!isDown(e))return;
      const p=g.pins.find(o=>o.off<0&&hypot(x-o.x,y-o.y)<46);
      if(!p)return;
      p.off=g.t;band.sound('rail');
      if(g.pins.every(o=>o.off>=0)){
        g.phase=1;g.call='UNZIP!';g.hint='Pull the zipper down';g.since=g.t
      }
    }else if(g.phase===1){
      if(isDown(e)&&abs(x)<83&&abs(y-(g.zip-52))<70)g.grab=y-g.zip;
      if(g.grab===null)return;
      const z=clamp(y-g.grab,0,130);
      if(floor(z/14)>floor(g.zip/14))band.sound('reel',floor(z/14));
      g.zip=max(z,g.zip);
      if(e==='up')g.grab=null;
      if(g.zip>93){
        g.phase=2;g.start=g.t;g.call='SAVE THE STARS!';g.hint='Slide the trampoline under each actor';band.sound('zipper')
      }
    }else if(e!=='cancel')g.pad=clamp(x,-116,116)
  },
  update(g){
    if(!g.phase)for(const p of g.pins)p.y=p.cy+sin(g.t*4+p.j)*(5+g.rank*3);
    if(g.phase!==2)return;
    for(const o of g.cast){
      if(o.saved>=0)continue;
      o.air=(g.t-g.start-o.at)/(1.59-.082*g.rank);
      o.y=-111+162*max(0,o.air)**1.82;
      if(o.air<1)continue;
      if(abs(o.x-g.pad)>58-g.rank*3){g.finish(false,'BAD LANDING!');band.sound('splat');return}
      o.saved=g.t;band.sound('boing')
    }
    if(g.cast.every(o=>o.saved>=0)){g.finish(true);g.burst(g.pad,45);band.sound('stadium')}
  },
  draw(g){
    const t=g.t+g.after;
    place(0,0);clipBox(0,0,358,220,17);movieLot(t);
    if(!g.phase){
      for(const o of g.pins)if(o.off<0){
        const x=o.x,y=o.y;line(0,y,x<0?-205:205,y,7);line(0,y,x<0?-205:205,y,3,MILK)
      }
      sockMonster(9,10,.91,.06*sin(t*5),t);
      for(const o of g.pins){
        const q=o.off<0?0:clamp((t-o.off)*2.9);
        if(q<1)clothesPin(o.x+32*q,o.y+q*q*197,.94,sin(t*8+o.x)*.17+q*5)
      }
    }else if(g.phase===1){
      sockMonster(0,11,1.12,.04*sin(t*12),t,true);
      box(0,17,36,155,18,INK,3.7);
      for(let j=0;j<13;j++){
        const y=-55+12*j;
        if(y>g.zip-57)box(j%2?5:-5,y,20,9,2,MILK,1.4)
      }
      box(0,g.zip-54,40,51,13,GOLD,4);dot(0,g.zip-55,11,INK);
      arrow(-73,4+sin(t*6)*13,1.41,PI/2,MINT)
    }else{
      const p=ease((t-g.start)*2);
      if(p<1)sockMonster(0,321*p,1,.85*p,t,true);
      for(let i=0;i<g.cast.length;i++){
        const o=g.cast[i],saved=o.saved>=0,q=saved?(t-o.saved)*1.4:0;
        if(o.air<0){if(o.air>-.26)arrow(o.x,-74,1.03,PI/2,GOLD);continue}
        const x=o.x*(1-.91*q),y=saved?52-272*q+88*q*q:o.y;
        if(q<1){
          hamster(x,y,.464,sin(t*13+i)*.17+q*4.5,t,['#fb903d','#bdaaef','#ffacbc'][i],saved?'joy':'panic');
          if(!saved)for(let k=-1;k<=1;k++)line(x+k*17,y-35,x+k*17,y-49,3,MILK)
        }
      }
      stuntNet(g.pad,80,.95,.03*sin(t*8),t)
    }
    pop()
  }
},()=>sockMonster(3,2,.31,-.21,0))
