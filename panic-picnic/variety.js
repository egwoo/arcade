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
  id:'vamp',name:'No Reflection',call:'FIND THE VAMPIRE!',hint:'Tap whoever is missing from the mirror',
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
