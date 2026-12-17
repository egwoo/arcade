'use strict';
// The midnight show. Puzzles here use sound and shape cues together so they
// still make sense on a phone with the speaker off.
function duck(x,y,s,a,t){
  place(x,y,s,a);
  path('M-29 -7 L-46 -19 Q-52 15 -23 26 Q22 40 37 10 L30 -9Z','#eda231',4);
  path('M-30 -7 L-43 -13 Q-39 12 -22 16 Q15 32 34 9 L25 -6Z',GOLD);
  oval(-11,5,19,10,'#ffae24',2.5,INK,.22);
  dot(15,-18,23,GOLD,3.6);oval(38,-13,13,7,'#ff7642',3.2);
  dot(20,-22,5,INK);dot(19,-23,1.5,MILK);oval(10,-12,7,3.6,'#ff9679');
  pop()
}
function hamster(x,y,s,a,t,col,mood='grin'){
  place(x,y,s,a);
  for(let k of [-1,1]){
    dot(27*k,-49,15,col,3.8);dot(27*k,-49,8,'#ff999f',2);
    oval(17*k,55,14,8,'#ff9d99',3)
  }
  path('M-38 -23 Q-41 -56 0 -57 Q41 -56 38 -23 Q58 2 43 34 Q30 60 0 55 Q-31 60 -43 34 Q-58 2 -38 -23Z',col,4);
  oval(0,18,33,34,MILK);
  for(let k of [-1,1]){
    oval(k*28,-20,12,17,MILK);
    oval(k*37,16,10,16,col,3.2,INK,k*.35);
    oval(k*34,22,11,8,'#ffb1ae',2.6);
  }
  face(0,-31,.83,mood,t);
  if(mood!=='panic')box(0,-11,9,11,2,MILK,2.1);
  oval(0,-28,6,4,'#eb6c6b',2.2);
  pop()
}
function xraySubject(g,j,t){
  const x=(j-1)*108;
  place(x,16,.99);
  for(let k of [-1,1])dot(27*k,-49,15,'#64eae9',3.8,'#adffff');
  box(0,0,83,115,38,'#2f6598',4,'#8effff');
  dot(0,-27,24,'#a7fbfc');
  for(let k of [-1,1]){
    dot(10*k,-28,6.7,'#224379');
    for(let r=0;r<3;r++){
      line(k*14,3+12*r,k*34,-1+13*r,5,'#96f5ff');
    }
  }
  dot(0,19,32,'#163452',2.8,'#6df7de');
  if(j===g.answer)duck(0,22,.55,.07*sin(t*6),t);
  else if(j===g.shoe){place(0,17,1.55,-.18);sneaker(0,0,1);pop()}
  else tomato(0,20,.49,.08,t,'panic');
  pop()
}
addWeird({
  id:'xray',name:'Contraband Quack',call:'FIND THE DUCK!',hint:'Slide to scan • Lift on the duck',
  seconds:5.1,colors:['#43bfd9','#89e9cf'],yes:'QUACKED IT!',no:'NO DUCK!',
  init(g){
    g.answer=floor(g.rand()*3);g.shoe=(g.answer+1+floor(g.rand()*2))%3;
    g.x=0;g.held=false;g.choice=-1;g.last=-1
  },
  input(g,e,x){
    if(isDown(e))g.held=true;
    if(e==='cancel'){g.held=false;return}
    if(!g.held)return;
    g.x=clamp(x,-112,112);
    const n=round(g.x/108)+1;
    if(n!==g.last){band.sound('scanner',n);g.last=n}
    if(e==='up'){
      g.choice=n;g.finish(n===g.answer);
      if(g.result){band.sound('quack');g.burst(g.x,5)}
    }
  },
  draw(g){
    const t=g.t+g.after,p=g.result!==null?ease(g.after*5):0;
    box(0,7,346,166,15,'#297ab2',4);box(0,2,341,153,13,'#a1f1fd',3.8);
    for(let j=0;j<7;j++)line(-169,-56+20*j,169,-56+20*j,2.2,'#5fc6de');
    for(let j=0;j<3;j++){
      const x=(j-1)*108,hit=g.choice===j;
      hamster(x,11,.98,.045*sin(t*7+j),t,['#ed9a43','#bf99d0','#e47f61'][j],hit?'panic':'smug')
    }
    if(g.held||p){
      const x=lerp(g.x,108*(g.answer-1),p);
      place(0,0);clipBox(x,4,107,164,16);
      rect(x-54,-79,108,166,'#183c6d');
      for(let j=0;j<3;j++)if(abs(x-108*(j-1))<110)xraySubject(g,j,t);
      for(let j=0;j<23;j++)line(x-55,-80+j*7,x+55,-80+j*7,1.5,'#76e5ef40');
      line(x-52,-69+(t*124)%145,x+52,-69+(t*124)%145,4,MINT);pop();
      box(x,4,105,162,15,null,8);box(x,4,105,162,15,null,4,MINT);
      if(p)duck(x,32-p*87,.56+p*.52,-.13,t);
      else{
        // The contents remain visible above a thumb covering the belly.
        const j=round(x/108)+1;
        dot(x,-56,29,MILK,3.6);
        if(j===g.answer)duck(x,-54,.45,-.12,t);
        else if(j===g.shoe){place(x-5,-59,1.2,-.12);sneaker(0,0,1);pop()}
        else tomato(x,-55,.4,.12,t,'shock')
      }
    }else{
      const x=sin(t*4)*98;
      box(x,6,98,156,16,'#2a78e746',4,INK);box(x,6,90,148,13,null,3,MINT);
      glove(x+19,79,.85,-.26);duck(-3,-67,.71,-.08,t)
    }
    for(const k of [-1,1])arrow(k*66,97,.84,k===1?0:PI,GOLD)
  }
},()=>{hamster(-3,0,.439,.09,0,'#f7bd66','grin');duck(10,12,.426,-.03,0)})

function prawn(x,y,s,a,t,loud=false){
  place(x,y,s,a);
  for(let i=0;i<2;i++){
    place(0,0,1,i*.22);
    path('M-8 -32 C-18 -91 80 -62 34 -22',null,4.6,INK);
    path('M-8 -32 C-18 -91 80 -62 34 -22',null,2,'#ff6d5e');pop()
  }
  path('M-40 -19 Q-66 54 12 53 Q33 55 50 37 Q44 80 68 68 Q88 49 60 32 Q86 18 65 8 Q52 4 43 24 Q-1 30 5 -12Z','#ff786d',4.4);
  for(let i=0;i<4;i++){
    place(-32+i*20,25+sin(i*1.2)*13,1,(i-1)*.23);
    path('M-8 -9 Q-4 7 3 14',null,5,'#ffbc9c');pop()
  }
  oval(-12,-11,44,38,'#ff9380',4);
  face(-9,-16,1,loud?'panic':'joy',t);
  path('M-31 19 L-31 37 L-13 32 L5 36 L5 17 L-12 24Z',INK,2);dot(-13,27,6,GOLD,2.3);
  place(28,18,.92,.28);
  box(0,0,14,48,5,'#555383',3.4);
  dot(0,-24,15,'#b6ddee',3.4);
  for(let k of [-1,0,1])line(-9,-24+6*k,9,-24+6*k,2.5,'#475c8c');
  fist(1,8,1);pop();pop()
}
function musicNote(x,y,s,a,col){
  place(x,y,s,a);
  oval(-5,7,11,8,col,3,INK,-.24);line(4,4,4,-20,4);line(4,-20,16,-15,6);pop()
}
addWeird({
  id:'song',name:'Shrimp Idol',call:'SING!',hint:'Slide up and down • Hit two notes',
  duelHint:'Slide up & down • Most hits wins',
  scene:'cabaret',colors:['#47389c','#ec6daa'],seconds:5.55,yes:'PRAWN STAR!',no:'OFF THE SCALE!',
  judge:(a,b)=>(b.hits-a.hits)*1000+round(a.total)-round(b.total),
  init(g){
    g.notes=[];let last=-1;
    for(let i=0;i<3;i++){
      let row=floor(g.rand()*3);
      if(i===0&&row===1)row=g.rand()>.5?0:2;
      if(row===last)row=(row+1+floor(g.rand()*2))%3;
      g.notes.push({row,y:(row-1)*67,at:1.39+i*1.25,hit:null});
      last=row
    }
    g.y=0;g.hits=0;g.total=0;g.note=0;g.last=-1;g.touched=false;g.duration=4.21
  },
  update(g){
    const o=g.notes[g.note];if(!o||g.t<o.at)return;
    const err=abs(g.y-o.y);o.hit=err<35&&g.touched;
    g.total+=err;g.note++;g.last=g.t;
    if(o.hit){g.hits++;band.sound('aria',2-o.row)}
    else band.sound('bounce');
    if(g.note===3){
      g.finish(g.hits>=2,g.hits===3?'ENCORE!':null);if(g.result)g.burst(-84,g.y)
    }
  },
  input(g,e,x,y){
    if(e==='down'||e==='move'){g.touched=true;g.y=clamp(y,-70,70)}
  },
  draw(g){
    const t=g.t+g.after,live=g.t-g.last<.35&&g.last>=0;
    box(29,0,263,194,21,'#261950aa',3.8);
    for(let y of [-67,0,67]){
      const active=abs(g.y-y)<35;
      box(33,y,244,47,14,active?'#bef9cf70':'#ecacff2d');
      line(-73,y,151,y,3,active?MINT:'#d2bffb94');
      for(let i=0;i<11;i++)dot(-60+i*20,y,3,'#ffffff8a')
    }
    line(-65,-92,-65,92,5,GOLD);
    for(const o of g.notes){
      const x=-65+(o.at-g.t)*145;
      if(x>176||o.hit!==null)continue;
      const r=x< -26?23:19;
      dot(x,o.y,r,GOLD,3.4);musicNote(x,o.y+2,.75,.05,MILK)
    }
    if(!g.touched){for(let i of [-1,1])arrow(-117,i*67,1.13,i*PI/2,GOLD)}
    if(live){
      const n=g.notes[g.note-1];star(-65,n.y,29,n.hit?MINT:RED,9,.58,2.5,INK,t);
      txt(n.hit?'OK':'X',-65,n.y,17,INK,'Titan')
    }
    prawn(-114,g.y,.67,.07*sin(t*7),t,live||g.result);
    if(g.result!==null){
      goCue(54,0,g.hits+' / 3',GOLD);if(g.result)twinkles(t,54,0,83,61)
    }
  }
},()=>prawn(-1,-1,.448,-.09,0,true))

// An early-web desktop haunted by small, very enthusiastic cartoon ads.
const nonsense=[
  ['FREE WET SOCKS','STILL MOIST!',RED],
  ['YOUR FRIDGE','IS RUNNING!',MINT],
  ['ACCEPT COOKIES?','OR ELSE!',GOLD],
  ['GROW A TAIL','IN 4 SECONDS!','#cf9fff'],
  ['BUY THE MOON','HALF OFF!',SKY]
];
function cookie(x,y,s,a,t,angry=false){
  place(x,y,s,a);dot(0,2,37,'#a65b34',4);dot(-1,-3,34,'#f3af61',2.7);
  for(let j=0;j<10;j++){
    const u=j*2.39;
    box(28*cos(u),27*sin(u)-2,8-j%3,8-j%2,3,'#6e3825',1.5)
  }
  face(0,-3,.83,angry?'mad':'grin',t);pop()
}
function popWindow(x,y,s,j,flip,t,blink){
  place(x,y,s);
  const [title,msg,col]=nonsense[j],k=flip?-1:1;
  box(4,5,221,132,7,'#2523408f',3);
  box(0,0,220,130,5,'#cbcce8',3.8);
  box(0,-45,211,32,2,'#3b4eae',2.5);
  for(let m=0;m<3;m++)box(-k*(90-m*17),-45,9,9,2,[GOLD,RED,MINT][m],1.5);
  box(0,15,206,82,3,col,2.8);
  txt(title,0,-8,17,INK,'Titan',191);
  txt(msg,32,25,16,INK,'Titan',121);
  if(j===0)sock(-65,26,.65,.29,2);
  if(j===1){
    place(-66,23,.54,.15);legs(t);box(0,0,55,72,6,MILK,4.4);line(-24,-12,25,-12,3);face(0,3,.74,'shock',t);pop()
  }
  if(j===2)cookie(-66,23,.621,.1,t,true);
  if(j===3){
    place(-67,24,.7,.1);path('M-25 19 Q22 46 21 -4 Q16 -25 4 -18',null,22);path('M-25 19 Q22 46 21 -4 Q16 -25 4 -18',null,15,'#fc8b3e');pop()
  }
  if(j===4)luna(-64,25,.33,-.11,t,true);
  const closeX=87*k;
  if(blink)star(closeX,-45,31,GOLD,9,.81,2,INK,t);
  box(closeX,-45,39,39,5,RED,3.2);
  for(let q of [-1,1])line(closeX-9,-45-9*q,closeX+9,-45+9*q,6,MILK);
  pop()
}
addWeird({
  id:'ads',name:'Pop-Up Panic',call:'CLOSE THEM!',hint:'Tap each red X',
  colors:['#5591cb','#5966c8'],seconds:4.75,yes:'AD BLOCKED!',no:'999 MORE!',
  init(g){
    g.windows=[];g.n=0;g.last=-1;
    const count=g.level>=3?4:3,first=g.rand()<.5?1:-1;
    const seed=floor(g.rand()*5);
    for(let j=0;j<count;j++){
      const side=(j%2?-1:1)*first;
      const x=(g.rand()-.5)*78,y=(j%2===0?-1:1)*(17+g.rand()*19);
      g.windows.push({x,y,type:(seed+j)%5,flip:side<0,tx:x+87*side,ty:y-45})
    }
  },
  input(g,e,x,y){
    if(!isDown(e))return;
    const w=g.windows[g.n];
    if(abs(x-w.tx)>42||abs(y-w.ty)>42){band.sound('bounce');return}
    band.sound('close',g.n);g.n++;g.last=g.t;
    if(g.n===g.windows.length){g.finish(true);g.burst(x,y)}
  },
  draw(g){
    const t=g.t+g.after;
    box(0,-3,338,225,16,'#252656',4.5);box(0,-5,313,199,8,'#80deff',3);
    place(0,0);clipBox(0,-5,308,194,8);
    for(let j=0;j<4;j++)cloud(110-j*76,9*cos(j+t*2)-38,.66);
    oval(-79,98,247,92,'#74cb63');oval(89,115,173,92,'#47af64');
    rect(-157,69,314,23,'#343f92');
    for(let j=0;j<6;j++)box(-132+44*j,81,34,13,2,j?SKY:MINT);
    pop();
    if(g.result){
      cookie(0,-8,.75+ease(g.after*4)*.88,.15*sin(t*9),t);
      for(let k of [-1,1])fist(k*74,-16+sin(t*9+k)*24,1.39,k*.44);
      twinkles(t,0,0,100,72)
    }else if(g.result===false){
      for(let j=0;j<8;j++)popWindow(81*sin(9*j),53*cos(j*4),.74,j%5,!!(j%2),t,false)
    }else{
      for(let i=1;i<=g.windows.length-g.n-1;i++){
        box(-23*i,8+9*i,202,130,5,'#aab6df',3.2);box(-23*i,-36+9*i,194,26,2,'#4659c2',2.2)
      }
      const o=g.windows[g.n];
      popWindow(o.x,o.y,1+.08*sin(clamp((g.t-g.last)*6)*PI),o.type,o.flip,t,sin(t*9)>0);
      for(let j=0;j<g.windows.length;j++)dot(77+j*19,86,6,j<g.n?MINT:MILK,2)
    }
  }
},()=>popWindow(0,1,.294,2,false,0,false))

function pigeon(x,y,s,a,t,mood='smug'){
  place(x,y,s,a);
  path('M-38 2 L-62 -10 L-52 13 L-33 22Z','#6581be',4);
  for(let k of [-1,1]){line(k*9,25,k*13,40,4);line(k*13,40,k*21,40,5,'#f47633')}
  oval(-6,5,40,29,'#8eaada',4.4);oval(8,9,27,20,'#a3bff3');
  dot(21,-10,25,'#43b795',3);
  dot(25,-26,24,'#8066aa',3.8);
  path('M41 -32 L61 -25 L41 -17Z','#fc9936',3.4);
  dot(29,-28,11,MILK,3.1);
  if(mood==='joy')path('M24 -28 Q28 -36 34 -28',null,3.3);
  else dot(32,-27,5,INK);
  place(-7,0,1,-.5+sin(t*16)*.65);
  path('M-49 -15 C-36 -22 6 -22 9 -3 Q8 27 -31 13 Q-43 9 -33 0 Q-53 1 -49 -15Z','#5772ad',3.8);
  path('M-29 -10 L-13 -8 M-25 0 L-12 1',null,4,'#b2caff');pop();pop()
}
function pigeonStatue(x,y,s,t,stained=false){
  place(x,y,s);
  box(0,33,90,28,6,'#a0b0c2',3.7);
  box(0,19,103,13,6,'#dce6f1',3.6);
  box(0,35,52,14,3,GOLD,2.1);txt('HERO',0,34,11,INK,'Titan',47);
  path('M-36 14 Q-28 -9 -19 -5 L-19 -14 H18 L20 -2 Q39 -3 41 14Z','#788ca6',3.3);
  box(0,-23,67,58,25,'#c7d2df',3.7);
  for(let k of [-1,1]){
    dot(k*13,-23,10,'#f9fbff',2.8);
    oval(k*13,-26,3.8,5.3,INK);
    line(k*5,-40,k*23,-36,4)
  }
  path('M0 -25 L-8 -11 L3 -11',null,3.1);
  path('M-5 -4 L9 -4',null,3.3);
  if(stained){
    path('M-40 -49 Q-28 -71 -12 -61 Q-6 -77 18 -63 Q48 -61 39 -47 C33 -37 18 -46 15 -25 Q3 -15 -3 -42 C-13 -52 -20 -26 -31 -39Z',MILK,3);
    oval(1,-3,9,6,INK);drop(-19,-35+48*wave(t,.57),.75,.12,MILK)
  }
  pop()
}
addWeird({
  id:'bird',name:'Public Art',call:'SPLAT THE STATUE!',hint:'Tap to drop • Lead the shot',
  duelHint:'Tap to drop • Nearest wins',
  scene:'outdoors',colors:['#47cbff','#aff4ed'],seconds:5.2,yes:'MODERN ART!',no:'CLEAN MISS!',
  judge:(a,b)=>round(a.error)-round(b.error),
  init(g){
    g.side=g.rand()<.5?1:-1;g.x=104*g.side;g.drop=null;g.error=999;
    g.delay=.48+.23*g.rand();g.y=-41
  },
  update(g){
    g.x=112*g.side*cos(max(0,g.t-g.delay)*1.83);
    if(g.drop===null)return;
    const u=clamp((g.t-g.drop)/.37);
    g.y=-44+82*u*u;g.shot=g.start+g.vx*u*.37;
    if(u>=1){g.error=abs(g.shot);
      g.finish(g.error<44-g.level*1.45,g.error<9?'BULLSEYE!':null);
      band.sound('splat');if(g.result)g.burst(0,28)
    }
  },
  input(g,e){
    if(!isDown(e)||g.drop!==null)return;
    g.drop=g.t;g.start=g.shot=g.x;
    g.vx=-106*g.side*sin(max(0,g.t-g.delay)*1.83);band.sound('drop')
  },
  draw(g){
    const t=g.t+g.after,u=g.t-g.delay;
    for(let k of [-1,1]){box(97*k,95,56,28,6,'#9f9eaf',3.2);oval(97*k,76,34,24,'#51bd6b',3.5)}
    pigeonStatue(0,67,.85,t,g.result);
    const side=sin(max(.1,u)*1.83)*g.side>=0?-1:1;
    place(g.x,-66+4*sin(t*8),side,0,1);
    pigeon(0,0,.75,.02*sin(t*7),t,g.result?'joy':'smug');pop();
    if(g.drop===null){
      const x=g.x-g.side*39*sin(max(0,u)*1.83);
      for(let j=1;j<6;j++)dot(lerp(g.x,x,j/6),-39+j*j*2.32,3.2,MILK,1.5);
      arrow(x,20,.77,PI/2,abs(x)<43?MINT:GOLD)
    }else if(g.result===null)drop(g.shot,g.y,1.21,0,MILK);
    else if(!g.result){
      const y=33+ease(g.after*6)*51;
      oval(g.shot,y,24,9,MILK,3);
      for(let k of [-1,1])drop(g.shot+22*k,y-9,.66,k*.85,MILK)
    }else twinkles(t,0,32,56,31);
  }
},()=>pigeon(0,3,.492,.04,0))

// The skeleton gets two solos. Release on the red light, then boogie again.
function skull(x,y,s,a,mood='grin'){
  place(x,y,s,a);
  path('M-27 13 Q-47 7 -41 -21 C-32 -62 33 -59 41 -19 Q48 7 27 15 L23 33 H-24Z',MILK,4);
  for(let k of [-1,1]){
    oval(k*16,-9,11,14,INK,0,INK,k*.25);
    if(mood==='shock')dot(k*16,-9,5,RED)
  }
  path('M0 1 L-5 9 H5Z',INK,1.7);
  rect(-23,17,46,4,INK);for(let k=-2;k<=2;k++)line(k*8,14,k*8,28,2.4);
  if(mood==='groove')shades(0,-10,1.1,-.14);
  pop()
}
function skeleton(x,y,s,t,dance,fail){
  const move=dance?sin(t*13):0;
  place(x,y,s,move*.09);
  function bone(x,y,u,v){
    line(x,y,u,v,13);line(x,y,u,v,7,MILK);
    dot(u,v,7,MILK,2.8)
  }
  bone(0,-20,0,33);
  for(let k of [-1,1]){
    const handY=-16+k*move*56,foot=48+move*14*k;
    bone(k*12,30,k*32+move*13,foot);bone(k*32+move*13,foot,k*23,80);
    sneaker(k*23,81,k,.03);
    bone(k*14,-17,k*43,-8);bone(k*43,-8,k*65,handY);
    if(k*move<-.24)glove(k*65,handY,.61,k*.43);
    else fist(k*65,handY,.91,.03);
    for(let j=0;j<3;j++){
      place(0,-13+12*j,k,0,1);
      path('M0 0 Q34 -12 24 8',null,10);path('M0 0 Q34 -12 24 8',null,5,MILK);pop()
    }
  }
  box(0,28,51,17,7,MILK,3.5);
  skull(3*move,-51,.95,-move*.15,fail?'shock':dance?'groove':'grin');pop()
}
function stopLamp(x,y,s,on,warn){
  place(x,y,s);box(0,0,59,143,24,'#543070',4.1);
  for(let j=0;j<3;j++){
    const lit=j===(warn?1:on?2:0),col=[RED,GOLD,MINT][j];
    if(lit)dot(0,j*43-43,25,col+'80');
    dot(0,j*43-43,19,lit?col:'#3a2651',3.4);
    if(lit)oval(-6,j*43-49,7,4,'#ffffffe5',0,INK,-.52)
  }
  pop()
}
addWeird({
  id:'disco',name:'Disco Bones',call:'DANCE!',hint:'Hold green • Lift on red',
  scene:'cabaret',colors:['#4d226f','#ce3983'],seconds:5.4,yes:'BONE TO BOOGIE!',no:'BUSTED!',
  init(g){
    g.stop=1.85+.39*g.rand();g.restart=g.stop+1.14+.37*g.rand();
    g.duration=g.restart+1.84;g.held=false;g.bars=[0,0];g.mode=0;g.yellow=false
  },
  update(g,dt){
    const mode=g.t<g.stop?0:g.t<g.restart?1:2;
    g.yellow=g.t>=g.stop-.56&&g.t<g.stop;
    if(mode!==g.mode){
      g.mode=mode;if(!g.i)band.sound(mode===1?'scratch':'go');
      g.call=mode===1?'FREEZE!':'DANCE!';
      g.hint=mode===1?'Hands off until green!':'Hold to finish the dance'
    }
    if(mode===1&&g.t>g.stop+.44){
      if(g.held||g.bars[0]<1){g.finish(false,g.held?'STILL MOVING!':'TOO SHY!');return}
    }
    if(g.held&&mode!==1){
      const j=mode===0?0:1;
      g.bars[j]=clamp(g.bars[j]+dt/.64);
      if(g.bars[1]>=1){g.finish(true);band.sound('funk');g.burst(23,0)}
    }
  },
  input(g,e){
    if(isDown(e)){
      if(g.mode===1){g.finish(false);band.sound('scratch');return}
      g.held=true;band.sound('kick')
    }else if(e==='up'||e==='cancel')g.held=false
  },
  draw(g){
    const t=g.t+g.after,moving=(g.held&&g.mode!==1&&g.result!==false)||g.result;
    if(g.mode===1&&g.result===null)rect(-240,-320,480,640,'#fa23455c');
    stopLamp(-116,-14,.91,g.mode!==1,g.yellow);
    skeleton(19,1-6*(moving?abs(sin(t*12)):0),1,t,moving,g.result===false);
    for(let j=0;j<2;j++){
      const y=-34+j*61;
      dot(129,y,25,INK);
      dot(129,y,15,g.bars[j]===1?MINT:'#6a407c');
      ringStroke(129,y,20,-PI/2,TAU*g.bars[j],6,GOLD);
      if(g.bars[j]>=1)star(129,y,12,GOLD,5,.55,2);
      else txt(''+(j+1),129,y,18,MILK,'Titan')
    }
    if(!g.result)goCue(-109,77,g.mode===1?'STOP!':g.yellow?'LIFT!':'HOLD!',g.mode===1?'#ff8b87':g.yellow?GOLD:MINT);
    if(moving)for(let j=0;j<3;j++)musicNote(86+14*sin(t*5+j),56-((t*91+j*61)%148),.63,sin(t*5)*.31,[MINT,GOLD,MILK][j])
  }
},()=>skull(0,5,.712,.09,'groove'))

function pacifier(x,y,s,a){
  place(x,y,s,a);
  oval(0,1,26,19,'#eb4d8c',3.7);
  oval(-2,-2,23,15,'#ffa3d2');
  for(let k of [-1,1])dot(k*16,-2,3,INK);
  dot(0,-2,11,GOLD,3);
  oval(0,11,13,10,null,10,INK);oval(0,11,13,10,null,5,MINT);pop()
}
function volcano(x,y,s,a,t,sleep,fail=false){
  place(x,y,s,a);
  for(let j=0;j<6;j++){
    const p=(t*1.78+j/6)%1;
    if(!sleep){
      const x=(j%2?1:-1)*(7+p*44),y=-37-sin(p*PI)*(37+j%3*10);
      dot(x,y,4+j%4,GOLD,2.8)
    }else if(j%2)cloud(sin(p*7)*8,-30-44*p,.29+p*.17,'#fffc')
  }
  path('M-81 41 Q-51 7 -36 -38 Q-3 -55 34 -38 Q47 7 78 41 Q0 65 -81 41Z','#975052',4.6);
  path('M-68 38 Q-49 7 -34 -34 L25 -34 Q25 13 51 38 Q10 49 -68 38Z','#c46e56');
  path('M-41 -30 Q-49 -45 -14 -44 Q21 -51 35 -40 L48 -8 Q40 -1 32 -13 Q20 -31 8 -19 Q-8 -11 -16 -26 Q-38 -36 -40 -7 Q-57 -6 -41 -30Z','#ff4a35',3);
  oval(-2,-40,33,9,'#ffb421',3);oval(-2,-40,24,5,GOLD);
  if(sleep){
    for(let k of [-1,1]){place(k*18,5,k,0,1);path('M-8 0 Q0 8 8 0',null,4.6);pop()}
  }else{
    face(0,8,1.12,fail?'mad':'panic',t);
    for(let k of [-1,1])drop(k*29,10+(t*106+12*k+30)%24,.84,-k*.35,SKY)
  }
  if(sleep)pacifier(0,25,.91,.07);
  pop()
}
function paciPath(g,u){
  return {x:g.dx*u,y:65+g.dy*u-204*u*(1-u)}
}
addWeird({
  id:'paci',name:'Baby Volcano',call:'PACIFY!',hint:'Pull back • Aim • Lift to fire',
  duelHint:'Pull back • Closest shot wins',
  scene:'sky',colors:['#ff8b67','#ffe7a7'],seconds:5.65,yes:'NAP TIME!',no:'MELTDOWN!',
  judge:(a,b)=>round(a.error)-round(b.error),
  init(g){
    g.tx=(g.rand()<.5?-1:1)*(75+g.rand()*29);g.ty=-8+g.rand()*32;
    g.x=0;g.y=65;g.held=false;g.shot=null;g.dx=g.dy=0
  },
  input(g,e,x,y){
    if(g.shot!==null)return;
    if(isDown(e)){g.sx=x;g.sy=y;g.held=true;return}
    if(e==='cancel'){g.held=false;g.dx=g.dy=0;return}
    if(!g.held)return;
    g.dx=clamp((g.sx-x)*1.65,-150,150);g.dy=clamp((g.sy-y)*1.65,-160,95);
    if(e==='up'){
      g.held=false;
      if(hypot(g.dx,g.dy)<25){g.dx=g.dy=0;return}
      g.error=hypot(g.dx-g.tx,65+g.dy-g.ty);g.shot=g.t;band.sound('elastic')
    }
  },
  update(g){
    if(g.shot===null||g.t-g.shot<.41)return;
    g.finish(g.error<49-1.4*g.level);
    band.sound(g.result?'lullaby':'bonk');if(g.result)g.burst(g.tx,g.ty)
  },
  draw(g){
    const t=g.t+g.after,m=g.shot===null?0:clamp((t-g.shot)/.41),side=Math.sign(g.tx);
    const hit=hypot(g.dx-g.tx,65+g.dy-g.ty)<49-1.4*g.level;
    for(let j=-3;j<=3;j++)oval(j*64,117,66,45+sin(j*12)*14,'#ce6543');
    volcano(g.tx,g.ty-25,.92,0,t,g.result,g.result===false);
    if(g.result){
      for(let j=0;j<3;j++)txt('Z',g.tx-side*(57+j*15),g.ty-37-j*18+sin(t*8)*5,16+j*6,MILK,'Titan',30,4);
    }
    if(g.result===false)for(let j=0;j<13;j++){
      const z=(t*1.7+j/13)%1;
      dot(g.tx+85*sin(j*9)*z,g.ty-58-180*z+208*z*z,6+j%5,RED,3)
    }
    const p=paciPath(g,m);
    const pullX=g.held?-g.dx*.36:0,pullY=g.held?-g.dy*.36:0;
    line(0,77,0,107,16);line(0,77,0,106,9,'#be7038');
    for(let k of [-1,1]){
      line(0,81,28*k,51,14);line(0,81,28*k,51,8,'#f6993a');
      line(28*k,51,pullX,65+pullY,9);line(28*k,51,pullX,65+pullY,4,RED)
    }
    if(g.held){
      for(let j=1;j<12;j++){
        const a=paciPath(g,j/12);
        dot(a.x,a.y,3.5,hit?MINT:MILK,1.6)
      }
      dot(g.dx,65+g.dy,23,hit?'#84ff9c9e':'#fff5',3.4);
      dot(g.dx,65+g.dy,6,hit?MINT:RED,2)
    }else if(g.shot===null){
      const u=wave(t,1.29);
      arrow(-side*65,48,1.07,side===1?2.53:.61,GOLD);
      glove(-side*(34+55*u),9+63*u,.93,-.23);
      target(g.tx,g.ty,19,t)
    }
    if(!g.result)pacifier(p.x+pullX,p.y+pullY+min(110,g.after*211),.88,m*7+.15*sin(t*7))
  }
},()=>volcano(0,7,.386,.04,.29,false))

// The Office Menace. Clear two sheets, override the panel, then pull the cord.
function printer(x,y,s,a,t,mood,code=null){
  place(x,y,s,a);
  box(0,-45,153,57,8,'#736493',4.4);
  box(0,-61,126,58,3,'#ffffff',3.6);
  for(let j=0;j<3;j++)line(-39,-80+9*j,38,-80+9*j,3.1,'#919fc1');
  for(let k of [-1,1]){
    place(k*87,-48,k,k*.08*sin(12*t),1);
    path('M-23 -2 Q17 -6 31 -51 Q47 -7 18 21Z','#c02c59',4.3);
    path('M-13 -3 Q16 -8 30 -45 Q36 -18 12 3Z',RED);pop()
  }
  box(0,18,220,116,21,'#606887',4.9);
  box(0,-12,249,101,26,'#a2b3dc',4.9);
  box(-4,-21,236,75,23,'#effbff');
  box(0,49,183,48,11,'#41355b',4.2);
  box(0,43,162,23,7,INK,3.6);
  for(let k of [-1,1]){
    box(k*108,-21,15,46,6,'#677898',2.8);
    for(let j=-1;j<=1;j++)dot(k*108,-21+13*j,4.4,j===floor(t*6)%3-1?RED:MILK);
    if(!code){
      dot(k*46,-15,27,MILK,4);
      if(mood==='dead'){
        line(k*46-11,-26,k*46+11,-4,7);line(k*46+11,-26,k*46-11,-4,7)
      }else{
        dot(k*40,-11,14,RED,3);dot(k*40,-11,7,INK);
        dot(k*40-2,-15,3.5,MILK);
        line(k*15,-24,k*78,-46,10)
      }
    }
  }
  if(code){
    box(0,-15,164,75,12,INK,4);
    printerGlyph(0,-14,code.target,1.05);
    for(let i=0;i<code.count;i++){
      const x=i%2?59:-59,y=-14+(code.count>2?(i<2?-13:13):0);
      dot(x,y,9,i<code.n?MINT:'#807491')
    }
  }
  for(let j=-3;j<=3;j++){
    place(21*j,34,1);path('M-9 0 H9 L0 13Z',MILK,1.9);pop()
  }
  pop()
}
const tonerNames=['STAR','HEART','CIRCLE'];
function printerGlyph(x,y,index,s=1){
  place(x,y,s);
  if(index===0)star(0,0,25,GOLD,5,.54,3.5);
  if(index===1)heart(0,0,45,RED);
  if(index===2){dot(0,0,22,MINT,3.4);dot(0,0,10,MILK,3.4)}
  pop()
}
function jamJar(x,y,s,t){
  place(x,y,s,.1*sin(17*t));
  box(0,10,80,89,17,'#c62354',4.3);
  box(-4,0,67,61,12,RED);
  line(-29,-18,-29,21,4.8,'#ff9aa5');
  box(0,-34,92,21,7,RED,3.4);
  for(let j=-3;j<=3;j++)line(12*j,-41,12*j,-27,6,MILK);
  box(0,11,69,48,7,MILK,3.2);
  txt('JAM',0,11,23,INK,'Titan',59);pop()
}
function plug(x,y,s,dir){
  place(x,y,s*dir,0,s);
  for(let j of [-1,1])box(-24,j*8,22,7,3,'#dae4ee',2.5);
  box(0,0,33,43,9,RED,3.5);box(20,0,16,19,4,RED,3.2);
  bolt(-1,0,.54,-.25);pop()
}
addWeird({
  id:'jam',name:'Paper Jamzilla',boss:true,call:'UNJAM IT!',hint:'Swipe down twice',
  colors:['#5962ba','#ec8eaa'],seconds:8.9,yes:'SWEET REVENGE!',no:'OUT OF INK!',
  bossArt(t){printer(0,-35,.74,.07*sin(t*8),t,'mad')},
  init(g){
    const a=floor(g.rand()*3);
    g.codes=[a,(a+1+floor(g.rand()*2))%3];g.n=0;g.side=g.rand()<.5?1:-1;
    for(let j=0;j<Math.ceil(g.rank/2);j++)g.codes.push((g.codes.at(-1)+1+floor(g.rand()*2))%3);
    g.sheets=g.rank>=2?3:2;
    if(g.sheets>2)g.hint='Swipe down three times';
    g.phase=0;g.last=-1;g.warn=-1;g.grab=null;g.delta=0;g.papers=0
  },
  input(g,e,x,y){
    if(e==='cancel'){g.grab=null;g.delta=0;return}
    if(g.phase===1){
      if(!isDown(e)||y<12||abs(x)>168)return;
      const j=clamp(round(x/104)+1,0,2);
      if(j!==g.codes[g.n]){g.warn=g.t;band.sound('bounce');return}
      g.n++;g.last=g.t;band.sound('scanner',j);
      if(g.n===g.codes.length){
        g.phase=2;g.call='UNPLUG IT!';g.hint='Swipe '+(g.side===1?'right':'left')+' to pull the plug';
        band.sound('alarm')
      }else g.call='TAP '+tonerNames[g.codes[g.n]]+'!';
      return
    }
    if(isDown(e)){g.grab={x,y};g.delta=0;return}
    if(!g.grab)return;
    g.delta=clamp(g.phase===2?g.side*(x-g.grab.x):y-g.grab.y,0,87);
    if(g.delta>=61){
      g.grab=null;g.delta=0;g.last=g.t;
      if(g.phase===0){
        band.sound('rip');g.papers++;g.hint=g.sheets-g.papers===2?'Swipe down twice':'Swipe down once more';
        if(g.papers===g.sheets){
          g.phase=1;g.call='TAP '+tonerNames[g.codes[0]]+'!';
          g.hint='Match the shape on the screen'
        }
      }else{
        g.finish(true);g.burst(0,-15);band.sound('jam')
      }
    }
    if(e==='up'){g.grab=null;g.delta=0}
  },
  draw(g){
    const t=g.t+g.after,h=clamp(1-(t-g.last)*4.1),k=g.side;
    const win=g.result?ease(g.after*2.4):0;
    const shift=g.phase===2?-k*59:0,sc=g.phase===2?.73:.78;
    for(let i=-3;i<=3;i++){
      box(i*91,-48,85,104,7,'#d4d3fa44');
      for(let j=-2;j<=2;j++)line(i*91-40,-53+j*19,i*91+40,-53+j*19,3,'#56378942')
    }
    box(0,91,400,50,2,'#c79368',4);
    if(g.phase===2&&win<.9){
      place(0,0,k,0,1);
      if(win)alpha(1-win);
      box(69,-8,64,91,13,MILK,4);
      for(let j of [-1,1])box(58,-7+j*11,5,11,2,INK);
      const x=83+g.delta*.68+win*145;
      c.beginPath();c.moveTo(-42,15);c.bezierCurveTo(-9,128,126,112,x+24,-8);
      finish(null,13);finish(null,6,'#6a6b92');
      plug(x,-8,1,1);pop()
    }
    if(win<1){
      printer(shift+sin(t*63)*(t-g.warn<.2?11:2),-22+win*64,sc*(1-win),h*.1+sin(13*t)*.031+win*5,t,g.result?'dead':'mad',
        g.phase===1?{target:g.codes[g.n],n:g.n,count:g.codes.length}:null)
    }
    if(g.phase===0){
      const drop=g.delta*.72-h*44;
      place(0,45+drop);box(0,0,111,85,3,MILK,3.4);
      for(let j=-2;j<=2;j++)line(-41,j*13,43,j*13,3,'#c6cced');
      place(0,1,1,-.09);box(0,0,92,36,4,MILK,3,RED);txt(g.papers?'AGAIN!':'JAM!',0,0,19,RED,'Titan',86);pop();pop();
      for(let d of [-1,1])arrow(93*d,42+13*sin(t*7),1.24,PI/2,GOLD)
    }else if(g.phase===1){
      for(let j=0;j<3;j++){
        const x=(j-1)*105;
        box(x,68,85,61,17,INK,4);box(x,62,85,60,17,MILK,4);
        printerGlyph(x,62,j,.94)
      }
    }else if(g.result){
      jamJar(0,-6+5*sin(12*t),backOut(clamp(g.after*4.4)),t);
      twinkles(t,0,0,97,85,12);
      for(let d of [-1,1])toast(d*112,10,.71,d*.16+sin(12*t)*.09,t,'joy')
    }else{
      arrow(98*k+sin(t*8)*12,-71,1.35,k===1?0:PI,GOLD);
      glove((77+52*wave(t,1.4))*k,28,1.01,-.28*k)
    }
  }
},()=>printer(0,3,.248,.08,0,'mad'))
