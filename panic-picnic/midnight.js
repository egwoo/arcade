'use strict';
// Room for dessert. Each game is defined in the same logical coordinates on
// the two ends of a phone. A sticker doubles as its between-round preview.
function giraffe(x,y,s,a,t,mood='grin'){
  place(x,y,s,a);
  const fur='#ffbc32',spot='#b35324';
  for(let k of [-1,1]){
    line(k*14,-22,k*18,-44,11);line(k*14,-23,k*18,-46,5,fur);
    dot(k*18,-48,7.5,spot,3.1);
    place(k*23,-15,k,k*.1,1);
    path('M0 -3 Q12 -28 32 -19 Q28 4 0 8Z',fur,3.6);
    oval(15,-9,9,4,'#e67161',0,INK,-.52);pop()
  }
  box(0,-3,65,68,27,fur,4);
  oval(-23,-19,6,9,spot);dot(7,-27,6,spot);dot(24,0,4,spot);
  face(1,-5,.86,mood,t,1);
  oval(1,21,35,19,'#ffe8a6',3.7);
  oval(0,25,mood==='panic'?13:9,mood==='shock'?8:4,INK);
  for(let k of [-1,1])oval(k*13,14,3.6,4,spot);
  if(mood==='joy')shades(0,-11,.73,-.11);
  pop()
}
function saturn(x,y,s,a,t,mood='smug'){
  place(x,y,s,a);
  dot(0,0,38,'#ff888c',4);
  dot(-3,-4,33,'#ffbe96');
  path('M-26 -19 Q-16 -32 5 -29',null,4.5,MILK);
  face(0,-8,.79,mood,t);
  path('M-36 -7 C-110 17 108 17 36 -7 L34 -15 C144 18 -144 34 -34 -15Z',GOLD,3);
  pop()
}
function blackHole(x,y,s,t){
  place(x,y,s,t*2);
  dot(0,0,36,'#c156ed');dot(0,0,28,INK,3,MILK);dot(0,2,21,'#0a0728');
  for(let j=0;j<3;j++){c.rotate(TAU/3);path('M-25 -38 Q8 -44 25 -22 Q17 -39 -5 -47Z',j%2?'#e753c4':'#d4a4ff')}
  pop()
}
addWeird({
  id:'neck',name:'Neck Trek',call:'EAT SATURN!',hint:'Drag the head past the black hole',
  scene:'space',colors:['#282681','#7632cc'],seconds:5.2,yes:'RING SNACK!',no:'SPAGHETTIFIED!',
  init(g){
    g.side=g.rand()<.5?-1:1;g.x=-109*g.side;g.y=28;g.tx=102*g.side;g.ty=-40;
    g.hole=g.rand()>.5?31:-30;g.drag=false;g.taken=false;
    g.neck=[{x:g.x,y:108},{x:g.x,y:g.y}]
  },
  update(g){g.ty=-36+sin(3*g.t)*16},
  input(g,e,x,y){
    if(e==='cancel'){g.drag=false;return}
    if(isDown(e)){
      if(hypot(x-g.x,y-g.y)>64)return;
      g.drag=true
    }
    if(!g.drag)return;
    const a={x:g.x,y:g.y},b={x:clamp(x,-140,140),y:clamp(y,-92,89)};
    if(segmentDistance(0,g.hole,a,b)<30+g.level){
      g.x=0;g.y=g.hole;g.taken=true;g.finish(false);band.sound('void');return
    }
    g.x=b.x;g.y=b.y;
    if(hypot(a.x-b.x,a.y-b.y)>4){
      g.neck.push(b);
      if(g.neck.length>110)g.neck.splice(2,1)
    }
    if(hypot(g.tx-g.x,g.ty-g.y)<53){
      g.x=g.tx;g.y=g.ty;g.finish(true);g.burst(g.tx,g.ty);band.sound('crunch')
    }
    if(e==='up')g.drag=false
  },
  draw(g){
    const t=g.t+g.after,k=g.side,p=g.taken?ease(g.after*2.7):0,bite=g.result?ease(g.after*5.4):0;
    const x=g.x,y=g.y+sin(t*5)*3;
    if(!p)blackHole(0,g.hole,.99,t);
    c.beginPath();c.moveTo(-109*k,106);
    for(const pt of g.neck)c.lineTo(pt.x,pt.y);
    c.lineTo(x,y);finish(null,33);finish(null,26,'#ffc545');
    let u=-109*k,v=109;
    for(const pt of g.neck){
      const n=floor(hypot(pt.x-u,pt.y-v)/17);
      for(let j=1;j<=n;j++)dot(lerp(u,pt.x,j/n)+cos(j*3)*5,lerp(v,pt.y,j/n),5,'#b0552e');
      if(n){u=pt.x;v=pt.y}
    }
    place(-109*k,104,1,.04*sin(t*9));oval(0,5,47,10,'#a05dda',3.8);
    oval(0,-2,47,10,'#381954',3.7);oval(0,-2,39,6,'#7288ff');pop();
    if(g.taken)blackHole(0,g.hole,1.24,t);
    if(p<1)giraffe(x,y,.77*(1-p),.17*k+p*7,t,g.taken?'panic':g.result?'joy':g.drag?'shock':'grin');
    if(bite<1)saturn(g.tx,g.ty,.83*(1-bite),-.22+sin(t*5)*.07,t,g.drag?'shock':'smug');
    else{
      place(x,y-36,.68,-.15);
      oval(0,0,47,10,null,9,INK);oval(0,0,47,10,null,5,GOLD);pop();
      twinkles(t,x,y,56,48)
    }
    if(!g.drag&&g.result===null){
      const h=-Math.sign(g.hole)*54;
      for(let j=0;j<6;j++)dot(lerp(x,0,(j+2)/8),lerp(y,h,(j+2)/8),3,MILK,1.6);
      arrow(0,h,1,k===1?0:PI,GOLD);
      glove(x+15*k,y+34+5*sin(t*5),.9,-.43)
    }
  }
},()=>giraffe(0,4,.577,-.1,0))

function hippo(x,y,s,a,t,mood='grin'){
  place(x,y,s,a);
  for(let k of [-1,1]){
    dot(k*33,-33,14,'#d977c7',3.4);dot(k*33,-33,7,'#feadce');
    oval(k*42,33,18,21,'#c976cc',3.6);
    for(let j=-1;j<2;j++)dot(k*42+j*8,48,4.7,MILK,2)
  }
  box(0,-3,88,84,36,'#d577d1',4);oval(-3,-7,40,35,'#f596d0');
  face(0,-12,1.16,mood,t);
  oval(0,32,40,21,'#ab4f82',3.6);
  oval(0,34,28,15,INK);oval(0,40,14,5,RED);
  for(let k of [-1,1])box(k*15,34,13,18,5,'white',2.7);
  oval(0,15,57,20,'#ffa2cf',4);
  for(let k of [-1,1])oval(k*20,12,7,5,'#9a4d91',2);
  pop()
}
function magicHat(x,y,s,a){
  place(x,y,s,a);
  path('M-35 -30 H35 L29 25 H-29Z','#473669',4);
  path('M-24 -26 H-14 L-11 21 H-20Z','#7157a0');
  box(0,10,64,17,5,'#ff4669',3);
  star(0,10,10,GOLD,5,.54,2);
  oval(0,25,49,10,'#533f72',4);
  line(-34,23,-12,23,3,'#a47ade');pop()
}
function shuffleHippo(g){
  const positions=[-107,0,107],u=clamp((g.t-g.peek)/g.period,0,g.swaps.length);
  const pts=positions.map((x,i)=>({x,y:15,id:i}));
  for(let n=0;n<g.swaps.length&&n<u;n++){
    const [i,j]=g.swaps[n],a=pts[i],b=pts[j],p=clamp(u-n);
    const ax=a.x,bx=b.x,h=sin(PI*p)*49;
    a.x=lerp(ax,bx,p);a.y=15-h;
    b.x=lerp(bx,ax,p);b.y=15+h
  }
  g.hats=pts
}
addWeird({
  id:'hats',name:'Hippo Houdini',call:'WATCH!',hint:'Follow the hippo’s hat',
  scene:'cabaret',colors:['#492595','#e56ba7'],seconds:5.15,yes:'TA-DAAA!',no:'HIPPO-NOTIZED!',
  init(g){
    g.win=floor(g.rand()*3);g.peek=1.12;g.period=.67;
    g.swaps=[[g.win,(g.win+1+floor(g.rand()*2))%3]];
    const pair=[(g.win+1)%3,(g.win+2)%3];
    g.swaps.push([pair[0],pair[1]]);
    if(g.level>=2||g.rand()<.52)g.swaps.push([g.win,pair[floor(g.rand()*2)]]);
    g.ready=g.peek+g.period*g.swaps.length;g.duration=g.ready+2.1;
    g.hit=-1;g.sound=-1;shuffleHippo(g)
  },
  update(g){
    shuffleHippo(g);
    const n=floor((g.t-g.peek)/g.period);
    if(g.t>=g.ready){g.call='WHICH HAT?';g.hint='Tap the hippo’s hat'}
    else if(n>=0&&n!==g.sound){g.sound=n;if(!g.i)band.sound('whoosh')}
  },
  input(g,e,x,y){
    if(!isDown(e)||g.t<g.ready||abs(y-15)>91)return;
    const h=g.hats.find(o=>abs(o.x-x)<=54);
    if(!h)return;
    g.hit=h.id;g.finish(h.id===g.win);band.sound(g.result?'trumpet':'oops');
    if(g.result)g.burst(h.x,0)
  },
  draw(g){
    const t=g.t+g.after,done=g.result!==null,show=done?ease(g.after*5):1-ease((g.t-.84)*3.7);
    box(0,77,352,38,8,'#c94278',4);box(0,65,346,15,7,'#ffb35c',3.5);
    for(const o of [...g.hats].sort((a,b)=>a.y-b.y)){
      const up=o.id===g.win?show:done&&g.hit===o.id?ease(g.after*4):0;
      const a=o.id===g.win&&done&&g.result;
      const x=a?lerp(o.x,0,show):o.x;
      if(up&&o.id===g.win){
        hippo(x,lerp(48,26,up),up*(a?1.33:.64),sin(t*7)*.08,t,'joy');
        twinkles(t,x,16,a?85:43,a?62:38)
      }else if(up)poop(x,31,.55*up,0,t,'grin');
      if(done&&g.result&&!a)continue;
      magicHat(x,o.y-(a?81:63)*up,.98,sin(t*7+o.id)*.04+up*.15)
    }
    if(!done&&g.t>=g.ready)for(const o of g.hats)shout('?',o.x,-54+sin(t*7+o.x)*4,30,GOLD,50)
  }
},()=>{hippo(0,7,.439,.05,0);magicHat(6,-17,.44,.22)})

// Everything in this kitchen goes either in the washer or in the monster.
function washer(x,y,s,t,spin=0){
  place(x,y,s);
  box(0,3,92,118,12,'#739ac8',4);
  box(-2,-2,85,111,11,'#edfaff',3);
  for(let j=0;j<3;j++)dot(5+j*11,-43,4,[MINT,GOLD,RED][j],1.6);
  box(-20,-43,22,9,2,'#7998be',2.5);
  dot(0,6,36,'#8faace',3.6);dot(0,6,28,'#3e6ba4',3);
  place(0,6,1,spin);
  path('M-26 0 Q-14 -14 0 0 Q14 14 26 0 Q24 26 0 26 Q-22 26 -26 0Z',SKY);
  for(let k=0;k<5;k++)soapBubble(16*sin(k*2.64),9+7*cos(k*3+t*4),3+k*.42);
  pop();pop()
}
function gobbler(x,y,s,t,chew=0,bad=false){
  place(x,y,s,.06*sin(t*7));
  for(let k of [-1,1]){
    place(k*26,-31,k,.2*k,1);
    path('M-19 4 Q11 -7 17 -32 Q39 -5 13 17Z',GOLD,4);pop()
  }
  box(0,0,95,103,36,'#8240bd',4);
  box(-3,-3,83,89,34,'#bc7af1');
  for(let k of [-1,1]){
    dot(k*15,-26,14,MILK,3);
    if(bad)star(k*15,-26,11,RED,5,.52,2);
    else{dot(k*15+5,-24,6,INK);dot(k*15+4,-26,2,MILK)}
    oval(k*34,-8,8,4,'#f35d91')
  }
  place(0,14,1,0,1-.86*chew);
  oval(0,1,38,29,INK);oval(0,17,24,9,RED);
  for(let k of [-1,1]){
    place(k*18,-21,k,0,1);path('M-7 -4 L9 -1 L4 14Z',MILK,1.8);pop()
  }
  pop();pop()
}
const snacks=[banana,donut,frank,tomato];
function sortItem(o,x,y,s,a,t){
  if(o.dirty)sock(x,y,s*1.21,a,o.j);
  else snacks[o.j](x,y,s*.9,a,t,'shock')
}
addWeird({
  id:'sort',name:'Sock or Snack?',call:'SORT IT!',hint:'Flick food left • Socks right',
  scene:'kitchen',colors:['#ffe5c0','#fc8a69'],seconds:5.46,yes:'ALL WASHED UP!',no:'WRONG HOLE!',
  init(g){
    const n=g.level>=4?4:3;
    g.items=Array.from({length:n},()=>({dirty:g.rand()<.5,j:floor(g.rand()*4)}));
    if(g.items.every(o=>o.dirty===g.items[0].dirty))g.items[n-1].dirty=!g.items[0].dirty;
    g.n=0;g.last=-1;g.st=null;g.thrown=null;g.dx=0
  },
  input(g,e,x,y){
    if(e==='cancel'){g.st=null;g.dx=0;return}
    if(isDown(e)){g.st=x;return}
    if(g.st===null)return;
    g.dx=clamp(x-g.st,-68,68);
    if(abs(g.dx)>44){
      const item=g.items[g.n];
      g.st=null;g.side=Math.sign(g.dx);g.last=g.t;g.thrown=item;g.dx=0;
      if(item.dirty!==(g.side>0)){
        g.finish(false,g.side>0?'SOAP SOUP!':'SOCK BREATH!');band.sound('gulp');return
      }
      band.sound(item.dirty?'bubble':'chomp',5);
      g.n++;
      if(g.n===g.items.length){g.finish(true);g.burst(g.side*110,-3)}
    }else if(e==='up'){g.st=null;g.dx=0}
  },
  draw(g){
    const t=g.t+g.after,f=clamp((t-g.last)*4.8),q=sin(PI*f);
    gobbler(-113,3,.97,t,g.side<0?q:0,g.result===false);
    washer(113,3,.92,t,g.side>0?f*9:0);
    for(const k of [-1,1]){
      box(k*112,79,94,27,13,INK);
      txt(k<0?'FOOD':'SOCKS',k*112,79,18,MILK,'Lilita',80);
      if(!g.n&&g.result===null)arrow(k*(47+5*sin(t*8)),59,.84,k<0?PI:0,GOLD)
    }
    if(g.thrown&&f<1)sortItem(g.thrown,111*g.side*ease(f),-40*q,max(.23,1-f),f*5,t);
    if(g.result===null){
      const scale=.74+.26*ease(f*3);
      dot(g.dx*.62,0,51*scale,MILK,3.5);
      sortItem(g.items[g.n],g.dx*.62,2+4*sin(t*5),scale,.12*sin(t*7),t)
    }else if(g.result===false){
      if(g.side<0){sock(-101,39,.66,.32,2);stink(-54,-59,.75,t)}
      else for(let j=0;j<7;j++)soapBubble(116+27*sin(j*7+t),30-(j*23+109*t)%110,6+j*1.2)
    }else{
      const k=backOut(clamp(g.after*4.5));
      cookie(0,-9,k,.12*sin(t*7),t);
      twinkles(t,0,1,55,55)
    }
    for(let j=0;j<g.items.length;j++)dot((j-(g.items.length-1)/2)*24,-83,9,j<g.n?MINT:MILK,3);
    if(!g.n&&!g.thrown)glove(22*sin(t*7),76,.78,-.26)
  }
},()=>{gobbler(-8,0,.48,0);sock(13,10,.48,-.52,1)})

function scissors(x,y,s,a,t){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(0,0,1,k*(.22+wave(t,5)*.26));
    oval(-19,0,13,9,RED,3.2);oval(-20,0,7,4,MILK,2.2);
    path('M-8 -3 H19 L35 2 H-8Z','#d7f0ff',2.8);pop()
  }
  dot(0,0,4,GOLD,2.1);pop()
}
function wizard(x,y,s,a,t,mood,beard=true){
  place(x,y,s,a);
  if(beard){
    path('M-58 -5 C-100 8 -108 43 -83 52 Q-101 85 -70 97 Q-84 140 -45 134 Q-23 165 0 147 Q29 170 41 129 Q82 148 76 107 Q109 94 82 61 Q115 24 60 -7Z','#c2e1ff',4.6);
    path('M-54 -3 Q-98 10 -79 47 Q-96 77 -67 90 Q-75 122 -36 119 Q-12 153 -3 123 Q31 145 35 105 Q69 122 62 89 Q96 80 70 52 Q94 15 60 -7Z',MILK);
    for(let j=-2;j<=2;j++){
      place(j*26,48+sin(j*5)*17,1,j*.13);path('M-5 -13 Q6 7 -4 27 Q-12 44 -3 52',null,4,'#a3cbe7');pop()
    }
  }
  oval(0,0,57,37,'#f4ae85',4);
  for(let k of [-1,1]){
    dot(k*19,-1,14,MILK,3.5);
    if(mood==='dead')star(k*19,-1,9,GOLD,5,.52,2);
    else oval(k*19,1,5,7,INK);
    place(k*23,17,k,-k*.17,1);
    path('M-22 5 Q-18 -11 3 -5 Q22 3 29 -6 Q26 22 4 17 Q-12 16 -22 5Z',MILK,3.4);pop()
  }
  oval(0,12,13,9,'#f67c72',3);
  path('M-52 -23 Q-19 -77 42 -64 L19 -51 L47 -18Z','#643db4',4.5);
  star(-6,-42,12,GOLD,5,.5,2,INK,t*.2);
  box(0,-21,131,14,7,'#b889fa',4);pop()
}
addWeird({
  id:'trim',name:'Beardception',call:'TRIM IT!',hint:'Swipe across the green line',
  duelHint:'Swipe • Closest shave wins',
  scene:'cabaret',colors:['#573bad','#4794ce'],seconds:4.65,yes:'A LITTLE OFF!',no:'BAD HAIR DAY!',
  judge:(a,b)=>round(a.error)-round(b.error),
  init(g){g.line=14+g.rand()*42;g.stroke=[];g.done=false;g.error=0},
  input(g,e,x,y){
    if(e==='cancel'){g.stroke=[];return}
    if(isDown(e))g.stroke=[{x,y}];
    else if(g.stroke.length){
      const prev=g.stroke.at(-1);g.stroke.push({x,y});
      const start=g.stroke[0],side=Math.sign(start.x);
      if(abs(start.x)>=50&&x*side< -54){
        const errors=[];
        for(const q of [43*side,0,-43*side]){
          const j=g.stroke.findIndex((o,n)=>n&&o.x*side<=q*side);
          if(j<1)continue;
          const a=g.stroke[j-1],b=g.stroke[j];
          const sample=lerp(a.y,b.y,clamp((q-a.x)/(b.x-a.x||.001)));
          errors.push(abs(sample-g.line))
        }
        g.error=errors.reduce((v,n)=>v+n,0)/errors.length;
        g.done=true;g.finish(g.error<31-g.level*1.45,g.error<5?'RAZOR SHARP!':null);band.sound('snip');
        if(g.result)g.burst(0,g.line);return
      }
      if(e==='up')g.stroke=[]
    }
  },
  draw(g){
    const t=g.t+g.after,q=g.done?ease(g.after*3.4):0,y=g.line;
    if(g.result){
      const reveal=backOut(clamp((g.after-.065)*4.3));
      const px=113*reveal,py=lerp(y+18,3,reveal);
      wizard(px,py,.17+.32*reveal,.12*sin(t*12),t,'grin',true);
      if(reveal>.8)twinkles(t,px,py,44,70)
    }
    if(g.done){
      place(0,q*187,1,q*.49);
      clipBox(0,y+110,263,220,1);wizard(0,-38,.96,0,t,'dead');pop()
    }
    place(0,0);clipBox(0,g.done?y-122:0,350,g.done?244:224,0);
    wizard(0,-38,.96,0,t,g.done&&!g.result?'dead':'grin');pop();
    if(g.done){
      line(-77,y,77,y,3.7,INK);
      if(g.result)twinkles(t,0,y+17,73,24);
      else{goCue(0,y+29,'OOPS!',RED);drop(42,-4+q*31,.84)}
    }else{
      box(0,y,235,29,15,'#269f68cc',3.4);
      for(let i=-6;i<=6;i++)line(i*17-4,y,i*17+4,y,5.3,'#bbff73');
      if(g.stroke.length){
        const pt=g.stroke.at(-1);
        c.beginPath();for(const p of g.stroke)c.lineTo(p.x,p.y);
        finish(null,6.6,INK);finish(null,3.8,MILK);
        scissors(pt.x,pt.y,1,g.stroke[0].x<0?0:PI,t)
      }else{
        scissors(-118+10*sin(t*6),y,.94,-.07,t);arrow(119,y,1,0,GOLD)
      }
    }
  }
},()=>wizard(0,-9,.32,-.059,0,'smug'))

// A fruit-based telecommunications network.
function receiver(x,y,s,a){
  place(x,y,s,a);
  path('M-29 -59 Q-13 -78 8 -61 C-9 -43 -12 42 10 63 Q-19 78 -31 53 Q-49 -5 -29 -59Z','#dd3153',4);
  path('M-24 -42 Q-32 -10 -25 16',null,5,'#ff9794');
  for(let k of [-1,1]){
    place(1,k*52,1,k*.2);
    box(0,0,43,34,10,RED,3.7);box(17,0,12,41,5,'#90284e',3.2);
    for(const j of [-1,0,1])dot(16,j*10,1.9,MILK);pop()
  }
  pop()
}
function keyCenter(n){return [44+((n-1)%3-1)*71,1+floor((n-1)/3)*67]}
addWeird({
  id:'phone',name:'Banana Hotline',call:'DIAL IT!',hint:'Tap the digits in order',
  colors:['#ff879b','#ffa462'],seconds:5.35,yes:'YELLO?',no:'WRONG NUMBER!',
  init(g){
    g.digits=[];g.n=0;g.pressed=0;g.last=-1;
    for(let j=0;j<(g.level>2?4:3);j++){
      let k=1+floor(g.rand()*6);
      if(g.digits.at(-1)===k)k=k%6+1;
      g.digits.push(k)
    }
  },
  input(g,e,x,y){
    if(!isDown(e))return;
    for(let n=1;n<=6;n++){
      const [kx,ky]=keyCenter(n);
      if(abs(x-kx)>35||abs(y-ky)>33)continue;
      g.pressed=n;g.last=g.t;band.sound('phone',n);
      if(n!==g.digits[g.n]){g.finish(false);return}
      g.n++;
      if(g.n===g.digits.length){g.finish(true);band.sound('hello');g.burst(-104,1)}
      return
    }
  },
  draw(g){
    const t=g.t+g.after,z=g.result?ease(g.after*4.4):0;
    for(let j=-7;j<=7;j++){
      const y=j*27;
      for(let k=-3;k<=3;k++)heart(k*69+(j%2)*34,y,13,'#ffffff3d')
    }
    const shake=g.result===false?sin(t*78)*7*(1-clamp(g.after*3)):0;
    place(44+z*309+shake,0);
    box(0,1,225,223,21,'#854475',4.3);
    box(0,-4,222,216,20,'#bd6998',3.4);
    box(0,-70,193,55,14,INK,3.2);
    for(const [i,n] of g.digits.entries()){
      const x=(i-(g.digits.length-1)/2)*40;
      if(i===g.n)box(x,-70,38,43,8,GOLD);
      txt(n+'',x,-70,30,i<g.n?MINT:i===g.n?INK:MILK,'Titan');
    }
    for(let n=1;n<=6;n++){
      const [kx,ky]=keyCenter(n),x=kx-44,pressed=g.pressed===n&&t-g.last<.19;
      box(x,ky+2,63,56,17,INK,3.6);box(x,ky+(pressed?1:-3),63,55,16,pressed?MINT:MILK,3.6);
      txt(''+n,x,ky-2,30,INK,'Titan')
    }
    pop();
    place(-116+z*108,15,1+z*.79,.08*sin(12*t));
    banana(0,-2,.94,-.47,t,g.result?'joy':'shock');
    receiver(-25-z*6,-9+sin(32*t)*3,.67,-.16+.19*sin(30*t)*(1-z));
    pop();
    if(g.result)twinkles(t,0,0,129,84,10);
    if(g.result===false)goCue(-97,-81,'BEEP!',MILK);
    if(g.result===null){
      for(let j=0;j<2;j++)bolt(-151+j*47,-64+8*sin(t*11+j),.65,(j-.5)*1.26)
    }
  }
},()=>{banana(5,-1,.525,-.33,0,'grin');receiver(-12,-1,.39,.09)})

function elephant(x,y,s,a,t,frightened){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(k*39,-4,k,k*.06*sin(t*15),1);
    oval(8,-1,33,41,'#8394da',4,INK,.28);
    oval(11,0,22,30,'#fa9dbe',2.7,INK,.28);pop()
  }
  box(0,0,92,93,37,'#7888c8',4);
  oval(-3,-5,42,41,'#afbff5');
  face(0,-4,1.1,frightened?'panic':'grin',t);
  for(let k of [-1,1]){
    place(k*26,18,k,.17*k,1);
    path('M-9 3 Q4 17 14 -5 Q16 25 -5 25Z',MILK,3.4);pop()
  }
  place(0,8,1,.13*sin(t*8));
  path('M-13 0 Q-14 62 25 51 Q50 45 38 16 L23 21 Q25 47 12 32 Q7 25 13 0','#a6b8f7',4);
  path('M-7 12 H5 M-5 21 H5 M-1 31 L7 28',null,2.8,'#5a66a3');oval(31,18,10,5,'#687ab9',3.1,INK,-.33);pop();
  place(-7,-45,1,-.13);box(0,-9,35,29,6,INK,3.7);
  box(0,-3,36,8,3,RED,2.2);box(0,3,48,8,4,INK,3);pop();pop()
}
function unicycle(x,y,s,a){
  place(x,y,s);
  dot(0,0,28,INK,3.4);dot(0,0,22,MILK,2.4);
  place(0,0,1,a);for(let j=0;j<8;j++)line(0,0,21*cos(j*PI/4),21*sin(j*PI/4),2.5);pop();
  dot(0,0,8,RED,3);pop()
}
addWeird({
  id:'circus',name:'Trunk Show',call:'BALANCE!',hint:'Slide the wheel under him',
  duelHint:'Slide • Stay closest to center',
  scene:'cabaret',colors:['#6a469f','#e885bc'],seconds:3.7,yes:'WHEELY GOOD!',no:'TIMBER!',
  judge:(a,b)=>round(a.wobble)-round(b.wobble),
  init(g){
    g.dir=g.rand()<.5?-1:1;g.x=0;g.top=0;g.lean=0;g.risk=0;g.wobble=0;g.go=.67;g.steered=false;
    g.rate=2.37+g.rand()*.22;g.duration=3.68
  },
  update(g,dt){
    g.top=g.dir*sin(max(0,g.t-g.go)*g.rate)*80;
    g.lean=g.top-g.x;
    if(g.t<=g.go)return;
    g.wobble+=abs(g.lean)*dt;
    g.risk=clamp(g.risk+dt*(abs(g.lean)>62?1:-1.5),0,.54);
    if(g.risk>=.54){g.finish(false);band.sound('trumpet')}
    else if(g.t>=g.duration-.001){
      // A fast wobble can return to center before the fall threshold.
      // Surviving the clock only counts if the player actually steered.
      g.finish(g.steered);
      if(g.steered){g.burst(g.top,-44);band.sound('fanfare')}
    }
  },
  input(g,e,x){
    if(isDown(e)||e==='move'){
      g.x=clamp(x,-106,106);g.lean=g.top-g.x;
      if(abs(g.x)>8)g.steered=true
    }
  },
  draw(g){
    const t=g.t+g.after,z=g.result===false?clamp(g.after*2.4):0;
    const side=Math.sign(g.lean)||1,wheel=g.x-z*115*side,head=g.top+z*68*side;
    line(-190,87,190,87,8);line(-190,87,190,87,3,MILK);
    box(g.top,87,122,17,8,'#71f477',3);
    if(!g.result){
      for(let j=0;j<6;j++)dot(g.top,7+j*12,2.5,MILK);
      if(abs(g.lean)>40||g.t<g.go)for(let k of [-1,1]){
        if(g.t<g.go||k===side)arrow(g.x+k*48,54,.96,k>0?0:PI,GOLD)
      }
    }
    place(0,126*z*z);
    line(wheel,58,head,0,10);line(wheel,58,head,0,5,RED);
    unicycle(wheel,58,.904,g.x/24-z*5);
    place(head,-28,1,atan2(g.lean,109)*.61+z*3*side);
    oval(0,38,26,19,RED,3);
    for(let k of [-1,1]){line(k*16,23,k*65,16+sin(t*7)*13*k,7);fist(k*65,16+sin(t*7)*13*k,1.05)}
    elephant(0,-12,.89,0,t,g.risk>.11);
    pop();pop();
    if(g.risk>.12&&g.result===null)goCue(0,-75,'WOBBLE!',GOLD);
    if(g.result)twinkles(t,g.top,-28,86,68)
  }
},()=>elephant(0,6,.42,-.13,0,false))
