'use strict';
// Shared drawing vocabulary. All illustrations use the same ink, key light and rounded nib.
const canvas = document.querySelector('canvas');
let c = canvas.getContext('2d',{alpha:false});
// Cache expensive static ink at print resolution. Motion and hit-testing stay in logical pixels.
const prints=new Map();
function printArt(id,w,h,illustrate){
  let sheet=prints.get(id);
  if(!sheet){
    sheet=document.createElement('canvas');sheet.width=3*w;sheet.height=3*h;
    const original=c;
    try{
      c=sheet.getContext('2d');c.lineJoin=c.lineCap='round';c.scale(3,3);c.translate(w/2,h/2);
      illustrate()
    }finally{c=original}
    prints.set(id,sheet)
  }
  c.drawImage(sheet,-w/2,-h/2,w,h)
}
const INK='#291931', MILK='#fff9e4', GOLD='#ffda38', RED='#ff4760', MINT='#49efcc', SKY='#47d6ff';
const {sin,cos,PI,sqrt,abs,min,max,floor,round,hypot,atan2,pow}=Math, TAU=2*PI;
const clamp=(x,l=0,h=1)=>min(h,max(l,x)), lerp=(a,b,u)=>a+(b-a)*u;
const backOut=x=>1+2.7*(x-1)**3+1.7*(x-1)**2, ease=x=>1-(1-clamp(x))**3;
const wave=(t,f=1)=>(sin(t*f*TAU)+1)/2;
function randomSource(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
function place(x=0,y=0,s=1,a=0,sy=s){
  c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,sy);
}
function pop(){c.restore()}
function alpha(v){c.globalAlpha*=clamp(v)}
function shade(y0,y1,top,btm){
  const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,top);g.addColorStop(1,btm);return g;
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function finish(fill,line=0,col=INK,p){
  if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
  if(line){c.lineWidth=line;c.strokeStyle=col;p?c.stroke(p):c.stroke()}
}
function box(x,y,w,h,r,fill,line,col){
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);finish(fill,line,col)
}
function oval(x,y,rx,ry,fill,line,col,a=0){
  c.beginPath();c.ellipse(x,y,abs(rx),abs(ry),a,0,TAU);finish(fill,line,col)
}
function dot(x,y,r,fill,line,col){oval(x,y,r,r,fill,line,col)}
function line(x1,y1,x2,y2,w,col=INK){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);finish(null,w,col)
}
const nibs=new Map();
function path(d,fill,line,col){
  let p=nibs.get(d);
  if(!p){p=new Path2D(d);nibs.set(d,p)}
  finish(fill,line,col,p)
}
function clipBox(x,y,w,h,r=0){box(x,y,w,h,r);c.clip()}
function star(x,y,r,fill=GOLD,n=5,inside=.55,stroke=0,col=INK,a=0){
  c.beginPath();for(let i=0;i<n*2;i++){
    const ang=a-PI/2+i*PI/n,rad=i%2?inside*r:r;
    c.lineTo(x+rad*cos(ang),y+rad*sin(ang))
  }c.closePath();finish(fill,stroke,col)
}
function spark(x,y,r,fill=MILK,a=0){
  place(x,y,r/10,a);path('M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12Z',fill);pop()
}
function rays(x,y,r,n,angle,col){
  const d=PI/n;c.beginPath();for(let i=0;i<n;i++){
    const a=angle+i*d*2;c.moveTo(x,y);c.lineTo(x+cos(a)*r,y+sin(a)*r);c.lineTo(x+cos(a+d)*r,y+sin(a+d)*r)
  }finish(col)
}
function dots(x,y,w,h,r,gap,col){
  c.beginPath();for(let j=0;j<h/gap;j++)for(let i=0;i<w/gap;i++){
    const a=x+(i+(j%2)*.5)*gap,b=y+j*gap;c.moveTo(a+r,b);c.arc(a,b,r,0,TAU)
  }finish(col)
}
function txt(s,x,y,size,color=INK,font='Lilita',width=0,stroke=0,edge=INK,align='center'){
  c.font=size+'px '+font+',sans-serif';c.textAlign=align;c.textBaseline='middle';
  const w=width||1e4;
  if(stroke){c.lineWidth=stroke;c.strokeStyle=edge;c.strokeText(s,x,y+size*.044,w)}
  c.fillStyle=color;c.fillText(s,x,y+size*.044,w)
}
function shout(s,x,y,size,color=MILK,w=340,tilt=0){
  place(x,y,1,tilt);
  txt(s,0,size*.068,size,INK,'Titan',w,size*.185);
  txt(s,0,0,size,color,'Titan',w,size*.14);
  pop()
}
function gingham(x,y,w,h,size,bg='#ffddd0',checks='#fc344f70'){
  place(x,y);rect(0,0,w,h,bg);
  for(let i=0;i<w;i+=2*size)rect(i,0,size,h,checks);
  for(let i=0;i<h;i+=2*size)rect(0,i,w,size,checks);pop()
}
function confetti(t,w,h,count=38){
  for(let i=0;i<count;i++){
    const x=(i*.618%1)*w+sin(t*3+i)*12,y=((i*.31+t*(.32+i%4*.07))%1)*(h+40)-20;
    place(x,y,1,t*4+i);box(0,0,5,11*cos(t*6+i)**2+2,1,[GOLD,RED,MINT,MILK,'#aa70ff'][i%5]);pop()
  }
}
function heart(x,y,s,color=RED){
  place(x,y,s/20);path('M0 9 C-2 7 -13 0 -9 -6 Q-5 -12 0 -6 Q5 -12 9 -6 C13 0 2 7 0 9Z',color,2.5);
  if(color===RED)oval(-5,-4,2,1.3,MILK);pop()
}
function crown(x,y,s=1,a=0){
  place(x,y,s,a);
  path('M-22 -14 L-10 -5 L0 -21 L10 -5 L22 -14 L17 7 L-17 7Z',GOLD,3);
  for(let i=-1;i<=1;i++)dot(i*22,-21+7*abs(i),3.5,MILK,2);
  box(0,7,37,8,4,'#ffa628',2.6);star(0,-2,6,RED,4,.56,1.6);pop()
}
function arrow(x,y,s,a,col=MILK){
  place(x,y,s,a);path('M-16 -5 L0 -5 L0 -13 L16 0 L0 13 L0 5 L-16 5Z',col,3);pop()
}
function glove(x,y,s=1,a=0){
  place(x,y,s,a);path('M-10 13 Q-13 11 -20 0 Q-22 -7 -16 -7 Q-14 -7 -10 -3 L-10 -22 C-10 -29 0 -29 0 -22 L0 -10 Q5 -14 9 -9 Q14 -11 16 -6 Q23 -6 20 4 L15 15Z',MILK,3);
  path('M0 -10 L0 -4 M9 -9 L9 -4 M16 -6 L15 -3',null,2);
  box(2,15,27,8,4,MINT,3);pop()
}
// Exaggerated mouth poses and independently animated pupils.
function face(x,y,s,mood='grin',t=0,look=0){
  place(x,y,s);
  const blink=sin(t*2.07)>.992&&mood!=='shock';
  for(let k of [-1,1]){
    const px=k*13;
    oval(k*24,9,7,3.8,'#f5385980');
    if(mood==='dead'){
      line(px-5,-11,px+5,0,4);line(px+5,-11,px-5,0,4)
    }else if(blink||mood==='joy'||mood==='squint'){
      place(px,-5,k,0,1);path('M-6 1 Q0 -8 6 1',null,4);pop()
    }else{
      const big=mood==='shock'||mood==='panic';
      oval(px,-6,big?11:9,big?15:12,'#fff',2.7);
      oval(px+look,-5,big?4:5,big?6:7,INK);
      dot(px+look-1.4,-8,1.7,'#fff')
    }
    if(mood==='mad'||mood==='panic'||mood==='shock'){
      place(px,-23,k,mood==='mad'?-.38*k:.28*k,1);path('M-6 0 Q-2 -3 5 -1',null,3.7);pop()
    }
  }
  if(mood==='shock'||mood==='panic'){
    path('M-13 25 C-15 4 12 3 14 23 Q13 33 -1 31 Q-12 31 -13 25Z',INK,2);
    path('M-10 26 Q-6 18 5 22 Q10 23 10 26 Q1 32 -10 26Z','#ff6280');
    path('M-5 14 Q0 10 5 14 L4 17 L-5 17Z',MILK)
  }else if(mood==='dead'||mood==='squint'){
    path('M-10 15 Q-4 8 0 14 Q4 8 10 15',null,3.5)
  }else if(mood==='o'){oval(0,16,6,8,INK);oval(0,19,3,2,'#ff7891')}
  else if(mood==='smug'){path('M-9 10 Q-1 20 10 9',null,3.7)}
  else{
    path('M-15 10 Q-2 13 15 8 Q13 27 0 26 Q-12 26 -15 10Z',INK,2.5);
    path('M-11 12 Q-1 15 12 10 L10 15 Q-3 18 -10 15Z','white');
    path('M-7 21 Q0 17 7 21 Q0 27 -7 21Z','#ff5772')
  }
  pop()
}
function sneaker(x,y,k,a=0){
  place(x,y,k,a,1);
  path('M-8 2 L-8 -6 Q-5 -9 5 -7 L8 -2 Q21 -4 19 9 L-7 9Z',RED,3.4);
  box(6,9,29,6,3,MILK,3);
  line(7,0,4,3,2.5,MILK);line(12,0,10,3,2.5,MILK);pop()
}
function fist(x,y,s=1,a=0){
  place(x,y,s,a);path('M-7 6 Q-15 0 -8 -6 Q-7 -13 0 -11 Q7 -13 9 -7 Q16 -3 11 3 Q12 10 4 9 Q-3 13 -7 6Z',MILK,3.2);
  path('M-6 -2 Q-3 -6 2 -3 Q5 0 2 3 L-2 4',null,2);pop()
}
function legs(t,kick=1){
  const step=sin(t*15)*kick;
  for(let k of [-1,1]){
    const x=k*15+step*k*17,y=61-abs(step)*5+k*step*9;
    line(k*11,32,x,y,7);sneaker(x,y,k,step*k*.48)
  }
}
function arm(x,y,dx,dy,a=0){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.87,y+dy*.14,x+dx,y+dy);finish(null,6);
  fist(x+dx,y+dy,1,a)
}
function frank(x,y,s=1,a=0,t=0,mood='grin',run=false,look=0){
  place(x,y,s,a);
  if(run){legs(t);arm(-30,0,-25,-19+9*sin(t*14),-1);arm(28,7,24,-24-9*sin(t*14),.9)}
  path('M-27 -34 C-54 -27 -51 27 -34 40 Q-21 56 1 44 Q31 55 41 29 Q53 -11 34 -34 Q22 -44 2 -31Z','#df7023',4.7);
  path('M-27 -34 C-48 -26 -48 17 -33 33 Q-18 47 -2 35 L23 37 Q47 22 39 -11 Q34 -44 17 -37Z','#ffbf53');
  box(0,-5,59,102,29,'#bb2439',4);
  box(-2,-10,54,89,27,'#fa4847');
  path('M-18 -38 Q-10 -51 6 -47',null,5,'#ff9072');
  oval(-21,-31,2.5,3,'#ffd598');
  path('M-27 -6 Q-38 30 -12 46 M28 -6 Q38 30 12 46',null,6,'#ffcf57');
  path('M-18 27 C-24 39 -1 23 -7 36 S20 25 18 38',null,6,'#f6931c');
  path('M-18 24 C-24 36 -1 20 -7 33 S20 22 18 35',null,5,GOLD);
  face(0,-12,.97,mood,t,look);pop()
}
function dill(x,y,s=1,a=0,t=0,mood='grin',run=false,look=0){
  place(x,y,s,a);
  if(run){legs(t);arm(-26,3,-25,-22+10*sin(t*15),-.4);arm(29,2,26,-19-10*sin(t*15),.6)}
  path('M-33 -30 Q-33 -56 -3 -56 Q23 -56 28 -32 Q23 -11 35 6 Q49 38 22 47 Q-8 57 -25 23 Q-38 -2 -33 -30Z','#188c65',4.7);
  path('M-30 -30 Q-30 -55 -3 -53 Q19 -53 23 -33 Q16 -8 29 14 Q38 38 14 40 Q-8 43 -21 20 Q-33 -4 -30 -30Z','#55d763');
  path('M-20 -34 Q-15 -48 -2 -45',null,6,'#b6fc75');
  for(const [u,v] of [[-24,-24],[13,-37],[-16,21],[2,33],[23,25],[29,14]]){
    dot(u,v,3.6,'#219951');dot(u-1,v-2,2.8,'#aef377')
  }
  face(-3,-6,.98,mood,t,look);pop()
}
const mascots=[frank,dill], team=[GOLD,MINT], names=['Frank','Dill'];
function cloud(x,y,s,col=MILK){
  place(x,y,s);path('M-47 8 Q-59 -11 -37 -12 Q-29 -28 -15 -19 C-4 -47 32 -34 29 -10 Q50 -15 55 6 Q32 13 -47 8Z',col);pop()
}
function toast(x,y,s,a,t,mood='grin'){
  place(x,y,s,a);
  path('M-36 -10 C-68 -45 0 -59 24 -47 Q62 -35 38 -10 L38 32 Q38 42 28 42 L-28 42 Q-38 42 -38 32Z','#c9672c',4);
  path('M-29 -15 C-53 -42 6 -47 20 -40 Q48 -33 30 -15 L30 29 Q30 34 24 34 L-25 34 Q-31 34 -31 28Z','#ffe3a0',2,'#e9984c');
  path('M-33 -28 Q-25 -38 -8 -38',null,4,'#fff5cf');
  for(let [u,v] of [[-21,21],[21,-24],[23,17],[-24,-18],[-14,25]])dot(u,v,2,'#f0b965');
  face(0,-2,.85,mood,t);pop()
}
function egg(x,y,s,a=0,t=0,mood='grin'){
  place(x,y,s,a);path('M-40 12 C-64 -31 -28 -52 6 -39 C39 -41 55 -10 40 8 C52 33 26 49 4 38 C-24 52 -57 35 -40 12Z',MILK,4);
  dot(0,0,28,'#ffad24',3.5);dot(-2,-3,24,GOLD);oval(-12,-16,7,3,MILK,0,INK,-.5);
  face(0,1,.74,mood,t);pop()
}
function fork(x,y,s=1,a=0){
  place(x,y,s,a);
  path('M-5 -7 Q-17 -12 -15 -33 L-13 -47 Q-12 -52 -9 -47 L-8 -27 L-3 -27 L-2 -47 Q0 -52 2 -47 L3 -27 L8 -27 L9 -47 Q12 -52 13 -47 Q22 -13 5 -7 L8 42 Q7 51 0 51 Q-7 51 -8 42Z','#b2d9ed',3.8);
  line(-3,3,-3,40,3,'white');path('M-10 -21 Q-9 -14 -4 -14',null,3,'white');pop()
}
function bolt(x,y,s=1,a=0){
  place(x,y,s,a);path('M-2 -25 L-15 4 L-3 3 L-7 25 L15 -7 L4 -5 L13 -24Z',GOLD,3.4);pop()
}

// Stage dressing is anchored to the same coordinates as the objects. It fills the
// additional space above and below the action on a tall single-player screen.
function daisy(x,y,s,a){
  place(x,y,s,a);for(let k=0;k<6;k++){c.rotate(PI/3);oval(0,-8,5,7,MILK)}
  dot(0,0,6,GOLD,1.6,'#f69c2b');pop()
}
function tileWall(x,y,w,h,step,light,dark){
  for(let j=0;j<h+step;j+=step){
    for(let i=0;i<w+step;i+=step){
      box(x+i,y+j,step-3.5,step-3.5,6,((i+j)/step)%2?light:dark);
      line(x+i-step*.34,y+j-step*.35,x+i+step*.3,y+j-step*.35,1.7,'#ffffff61')
    }
  }
}
function seaweed(x,y,s,t,color){
  place(x,y,s);
  for(let j=-1;j<=1;j++){
    c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-22+j*37,-22,18+j*31,-44,28*j+cos(t*2+j)*9,-92+19*abs(j));finish(null,14,color)
  }
  pop()
}
function citySky(w,h,t){
  const scroll=t*88;
  for(let layer=0;layer<2;layer++){
    const step=layer?58:74;
    for(let j=-2;j<=w/step+1;j++){
      const key=j+floor(scroll*(.4+layer*.55)/step),x=-w/2+j*step-(scroll*(.4+layer*.55)%step);
      const ht=38+sin(key*26.1)*28+(layer?4:62);
      rect(x,83-ht,step-3,ht,layer?'#39398b':'#6f58ac');
      rect(x+4,75-ht,14,20,layer?'#39398b':'#6f58ac');
      for(let n=1;n<ht/16;n++)for(let m=1;m<4;m++){
        if(sin(n*key+m)>.1)rect(x+m*step/5,80-ht+n*16,8,6,'#ffef9a98')
      }
    }
  }
  rect(-w/2,78,w,h/2,'#362960');rect(-w/2,78,w,7,'#f4c5ff');
  for(let i=-1;i<w/60+1;i++)rect(-w/2+i*60-(scroll*2.4)%60,104,28,5,'#d091eb')
}
function scenery(style,w,h,t){
  if(typeof style==='function')return style(w,h,t);
  const l=-w*.5,top=-h*.5;
  switch(style){
    case 'bath':
      tileWall(l,top,w,h,46,'#b8efea','#a0e1e6');
      for(let i=0;i<11;i++){
        const x=sin(i*8.9)*w*.48,y=-top-((i*113+t*22)%h);
        dot(x,y,i%3*5+6,'#ffffff3a',2,'#fff9');dot(x-3,y-3,2,MILK)
      }
      break;
    case 'ocean':
      for(let i=-3;i<4;i++){
        place(40+i*97,0,1,.42);rect(-27,top*1.7,28,h*1.7,'#deffff1f');pop()
      }
      for(let i=0;i<9;i++){
        const k=i%2?1:-1;
        place(k*((i*73+16*t)%(w+100)-w/2-50),-135+(i*39)%320,k*.6,.05*sin(i+t),.6);
        path('M-17 -2 Q0 -21 21 -1 L34 -11 L34 10 L21 1 Q0 18 -17 -2Z','#1a4b942c');pop()
      }
      for(let i=-1;i<=1;i+=2){
        seaweed(i*(w*.48-8),max(138,h*.32),1.38,t+i,'#167eaf');
        seaweed(i*(w*.46-22),max(138,h*.32),.92,t+i,'#36ba9b')
      }
      break;
    case 'blanket':
      place(0,0,1,-.09);
      gingham(l*1.45,top*1.45,w*1.45,h*1.45,26,'#b8f2b2','#47ccb865');pop();
      break;
    case 'bakery':
      for(let x=l;x<w*.5;x+=48)rect(x,top,24,h,'#ffffff22');
      for(let x=l;x<=w*.5+52;x+=52){
        const n=round((x-l)/52),col=n%2?'#fc5f79':'#ffefd3';
        box(x,top+1,52,66,16,col,2.5,'#d152664f')
      }
      rect(l,78,w,h,'#ffcb85');
      for(let j=0;j<h/2-78;j+=22){
        rect(l,78+j,w,3,'#cb794649');
        for(let k=-2;k<3;k++)box(k*87+sin(j)*65,89+j,30,3,2,'#e28e4666')
      }
      break;
    case 'outdoors':
    case 'sky':
      for(let i=0;i<7;i++)cloud(((i*167+t*12)%(w+200))-w*.5-100,top+(i*91+60)%(h*.61),.72+i%4*.25,'#ffffebbf');
      if(style==='sky')break;
      for(let i=-3;i<=3;i++){
        oval(i*105,130,158,84+sin(i)*45,'#72c983');
        oval(i*95-38,137,125,78+cos(i)*29,'#b2e64c')
      }
      rect(l,103,w,h*.5,'#9cdd4c');
      for(let i=-3;i<=3;i++)daisy(i*62+23,96+12*sin(i*8),.56+.16*sin(i),i+t*.56);
      break;
    case 'kitchen':
      tileWall(l,top,w,h,51,'#fee2cb','#ffcfbc');
      for(let j of [-1,1]){
        place(j*(w/2-9),0,j,.03,1);
        box(0,-42,59,12,4,'#cd7440',3);
        box(0,-68,42,41,8,j<0?'#ffa5c7':'#ffd631',3);
        box(0,-88,43,11,3,MILK,3);pop()
      }
      gingham(l,56,w,h*.5,25);rect(l,55,w,5,'#62234457');
      break;
    case 'forest':pines(w,h,t);break;
    case 'sprint':
      citySky(w,h,t);break;
    case 'cabaret':
      for(let j of [-1,1]){
        place(w*j*.28,-h/2,1,j*.37);
        path('M-9 0 L9 0 L96 970 L-96 970Z','#fff37632');pop()
      }
      for(let j=0;j<11;j++)spark(sin(j*7.23)*w*.47,sin(j*23)*h*.42,3+wave(t+j)*5,MILK);
      rect(l,76,w,h*.48,'#743591');
      for(let x=l;x<w/2;x+=26)dot(x,92,5,t%1>.5?MILK:GOLD);
      break;
    case 'bedtime':
    case 'space':
      for(let i=0;i<43;i++){
        const x=sin(i*17)*w/2,y=top+(i*139+t*36)%h;
        if(i%6)dot(x,y,1.6,'#fffeefaf');else spark(x,y,4+2*wave(t+i))
      }
      if(style==='bedtime'){
        rect(l,73,w,h*.5,'#453284');line(l,73,w/2,73,5,INK);
        for(let i=0;i<h/2-73;i+=33)rect(l,104+i,w,3,'#382366')
      }
      break;
  }
}
function soapBubble(x,y,s){
  dot(x,y,s,'#b5f2ffcb',2,'#cffbff');oval(x-s*.28,y-s*.37,s*.39,s*.2,'#fff',0,INK,-.57)
}
function poop(x,y,s=1,a=0,t=0,mood='grin'){
  place(x,y,s,a);
  path('M-38 37 Q-59 33 -51 14 Q-48 6 -37 5 Q-47 -13 -25 -20 Q-31 -32 -12 -38 Q-2 -42 -8 -56 Q24 -54 24 -23 Q42 -22 37 4 Q55 5 54 23 Q54 37 37 37Z','#8e4629',4.2);
  path('M-35 28 Q-53 25 -43 15 Q-35 6 -24 7 C-41 0 -36 -11 -18 -16 Q-21 -26 -7 -33 Q2 -37 -1 -46 Q8 -45 13 -35 Q18 -24 6 -18 Q34 -21 28 2 Q25 9 19 10 Q44 10 41 21 Q40 29 25 29Z','#b96638');
  path('M-37 18 Q-31 12 -23 13 M-23 -6 Q-17 -11 -9 -11',null,4,'#f0ad66');
  face(1,3,.92,mood,t);pop()
}
function tooth(x,y,s=1,a=0,t=0,mood='grin'){
  place(x,y,s,a);
  path('M0 -41 C39 -65 61 -26 43 6 C35 21 40 49 20 52 C6 53 12 14 0 15 C-13 15 -5 53 -23 52 C-42 51 -35 21 -44 6 C-63 -31 -41 -62 0 -41Z','#acdff7',4.5);
  path('M-3 -38 C34 -59 53 -24 35 5 C25 18 32 36 20 41 C12 36 16 9 0 9 Q-16 8 -20 42 Q-31 46 -32 22 Q-33 11 -41 -2 Q-54 -50 -15 -42Z','#fffef4');
  face(0,-12,1.02,mood,t);pop()
}
function target(x,y,r,t=0){
  place(x,y,r/31,sin(t*6)*.06);dot(0,4,31,INK,2.8);
  dot(0,0,31,RED,3.8);dot(0,0,22,MILK);dot(0,0,14,RED);dot(0,0,6,MILK);pop()
}
function motionLine(x,y,s=1,a=0,col=MILK){
  place(x,y,s,a);line(0,-9,28,-9,3.6,col);line(-11,0,22,0,5,col);line(5,9,29,9,3.6,col);pop()
}
