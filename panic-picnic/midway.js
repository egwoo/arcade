'use strict';
// Funhouse duels. The center line protects each player's controls, even when
// both characters are chasing the same moving target on the other side.
function fieldPlayer(i,x,y,draw){
  place(x,y);facePlayer(i);draw();pop()
}
function duelClock(left,limit){
  const u=clamp(left/limit);
  box(0,0,122,13,7,INK,2.4,MILK);
  if(u>0)box(0,0,114*u,7,4,u<.27?RED:GOLD)
}
function snowCap(x,y,s,a,i){
  place(x,y,s,a);
  path('M-27 7 Q-27 -19 -3 -24 Q20 -26 26 8Z',team[i],4);
  for(let k=-1;k<=1;k++)line(k*11,-14,k*16,-1,3.5,'#ffffff87');
  box(0,5,62,15,6,team[i],3);dot(1,-26,9,MILK,3);pop()
}
function snowFighter(x,y,s,a,t,i,mood,bare,loaded){
  place(x,y,s,a);
  for(let k of [-1,1]){
    const h=k===-1?18:loaded?-2:32;
    line(k*15,21,k*35,h,5.2);
    oval(k*35,h,9,11,team[i],3,INK,k*.5);
    if(k===1&&loaded)dot(38,h-11,11,'#fff',3)
  }
  oval(0,22,28,24,'#c2dbf7',3.4);
  oval(-3,20,24,20,MILK);
  for(let k=0;k<2;k++)dot(1,23+k*11,3.2,INK);
  place(19,25,1,-.56+.18*sin(t*7));box(0,0,14,31,4,team[i],3);line(-5,6,5,6,4,MILK);pop();
  box(0,12,54,13,6,team[i],3);
  dot(0,-10,28,'#c8ecff',3.6);dot(-3,-13,24,'#fff');
  face(0,-10,.61,mood,t);
  path('M0 -11 L18 -6 L0 -3 Q-6 -6 0 -11Z','#ff802d',1.9);
  if(!bare)snowCap(-2,-32,.91,-.11,i);
  else for(let j=-1;j<=1;j++)line(j*4,-37,j*12,-46+j*4,3);
  pop()
}
function snowPuff(x,y,age){
  if(age<0||age>.43)return;
  const k=age/.43;
  for(let i=0;i<9;i++){
    const a=i*TAU/9,r=(i%2?49:31)*ease(k);
    dot(x+cos(a)*r,y+sin(a)*r+16*k*k,(11-i%4)*(1-k),'#fff',1.5*(1-k),'#67a6da')
  }
}
function snowBrawl(){
  const end=189;
  let limit=8.5;
  return {
    id:'snow',name:'Snow Brawl',shared:true,field:true,call:'HIT TWICE!',
    hint:'Slide to dodge • Lift to throw',rule:'Dodge and land two snowballs',
    trim:'#4553a2',colors:['#4d8fff','#5de5ee'],resultY:94,
    food(x,y,s,a,t){snowFighter(x,y,s*.85,a,t,0,'mad',false,true)},
    players:[],balls:[],puffs:[],rush:false,
    tune(k){limit=8.5-k*2.7},
    init(g){
      this.players[g.i]={x:0,seek:0,fire:-1,health:2,hit:-1,held:false,sign:g.i?-1:1}
    },
    input(g,e,x){
      const p=this.players[g.i];
      if(e==='cancel'){p.held=false;return}
      if(e==='down')p.held=true;
      if(!p.held)return;
      p.seek=clamp(x,-123,123);
      if(e!=='up')return;
      p.held=false;
      if(playTime-p.fire<.43)return;
      p.fire=playTime;
      // Aim at the opponent's current position. They can still sidestep or
      // shoot the ball down. Each thrown snowball rolls up more snow.
      const flight=this.rush?.311:.468-.101*this.heat;
      this.balls.push({i:g.i,age:0,x:p.x,y:p.sign*(end-38),r:11,
        vx:(this.players[1-g.i].x-p.x)/flight,vy:-p.sign*(2*end-38)/flight});
      band.sound('snowThrow',g.i)
    },
    puff(x,y){this.puffs.push({x,y,t:playTime})},
    step(dt){
      if(!this.rush&&playTime>limit-3.1){this.rush=true;band.sound('speed')}
      this.puffs=this.puffs.filter(p=>playTime-p.t<.5);
      const n=Math.ceil(dt*150),h=dt/n;
      for(let j=0;j<n;j++){
        for(const p of this.players)p.x+=clamp(p.seek-p.x,-720*h,720*h);
        for(const b of this.balls){
          b.age+=h;b.x+=b.vx*h;b.y+=b.vy*h;
          b.r=11+clamp(b.age*2.5)*(this.rush?13:9)
        }
        for(const a of this.balls)for(const b of this.balls){
          if(a.i||!b.i||a.gone||b.gone)continue;
          if(hypot(a.x-b.x,a.y-b.y)<a.r+b.r){
            a.gone=b.gone=true;this.puff((a.x+b.x)*.5,(a.y+b.y)*.5);
            band.sound('ice')
          }
        }
        for(const b of this.balls){
          if(b.gone)continue;
          const o=this.players[1-b.i];
          if(hypot(o.x-b.x,end*o.sign-b.y)<b.r+25){
            b.gone=true;o.health--;o.hit=playTime;o.hitX=o.x;
            this.puff(b.x,b.y);band.sound('snowHit')
          }
        }
        this.balls=this.balls.filter(b=>!b.gone&&abs(b.y)<304);
        const [a,b]=this.players;
        if(!a.health||!b.health||playTime>=limit){
          if(a.health===b.health)fieldDraw();
          else finishTable(a.health>b.health?0:1);
          return
        }
      }
    },
    resultText(i){return i===roundWin?'ICE COLD!':'SNOWED IN!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0);
      rect(-170,-272,340,544,shade(-272,272,'#a2daff','#c3faff'));
      for(let j=0;j<20;j++){
        const x=sin(j*24)*146,y=cos(j*14)*232;
        place(x,y,1,-.71);line(0,0,43,0,4,'#fff6');line(13,7,35,7,2,'#fff9');pop()
      }
      for(let k of [-1,1]){
        box(0,k*192,299,97,44,'#ffffff51',3,'#5baae0');
        for(let j=-7;j<=7;j++){
          const y=36*j;dot(k*167,y,17,'#78abda');dot(k*169,y-3,16,'#fff')
        }
      }
      for(let j=-7;j<=7;j++)line(j*23-5,0,j*23+5,0,4.5,'#558abd');
      dot(0,0,48,null,3,'#578cc5');
      for(let j=0;j<38;j++){
        const x=sin(j*11)*167+6*sin(t*1.5+j),y=(t*(this.rush?123:41)+j*77)%571-278;
        if(j%9===1)spark(x,y,8,MILK,t);else dot(x,y,1+j%4,'#fff9')
      }
      if(!done)duelClock(limit-playTime,limit);
      for(const [i,p] of this.players.entries()){
        const y=p.sign*end,dt=at-p.hit,ouch=dt<.33;
        oval(p.x,y+7,42,27,'#2269a345');
        if(p.health){
          fieldPlayer(i,p.x,y,()=>{
            const loaded=playTime-p.fire>=.43;
            snowFighter(0,2*sin(t*5),.93,.09*sin(t*7)+.18*(p.seek-p.x)/179+(ouch?sin(dt*42)*.27:0),t,i,
              done&&roundWin===i?'joy':ouch?'shock':p.held?'mad':'grin',p.health<2,loaded)
          })
        }else{
          oval(p.x,y,43,22,MILK,3);snowCap(p.x+6,y-12,.85,.26,i);
          dot(p.x-20,y+6,4,INK);dot(p.x+12,y+10,4,INK)
        }
        if(p.health===1&&dt<.56){
          fieldPlayer(i,p.hitX,y,()=>snowCap(-dt*65,-39-235*dt+520*dt*dt,.85*(1-dt/.56),dt*11,i))
        }
        fieldPlayer(i,0,254*p.sign,()=>{
          for(let j=0;j<2;j++)heart((j-.5)*23,0,19,j<p.health?RED:'#83b3d8')
        });
        if(!done&&playTime<1.52&&p.fire<0)fieldCue(i,landscape?81:90,'LIFT TO FIRE',team[i],16,landscape?119:158)
      }
      for(const b of this.balls){
        const r=b.r;
        for(let j=1;j<=3;j++)dot(b.x-b.vx*.017*j,b.y-b.vy*.017*j,r*(.98-.25*j),'#fffe');
        dot(b.x+3,b.y+6,r,'#2674b73d');
        dot(b.x,b.y,r,'#cbebff',3);dot(b.x-2,b.y-3,r*.8,'#fff');dot(b.x-4,b.y-6,r*.36,MILK)
      }
      for(const p of this.puffs)snowPuff(p.x,p.y,at-p.t)
    }
  }
}

// Sumo on a bamboo steamer. Buns trade momentum instead of overlapping or
// teleporting through one another on a long frame.
function sumoBun(x,y,s,a,t,i,mood='mad'){
  place(x,y,s,a);
  const col=team[i],l=i?'#62d9bd':'#ef8337';
  for(let k of [-1,1]){
    place(k*24,27,k,-k*.22,1);
    oval(0,0,13,9,l,3.7);line(-2,-2,1,2,2.6,INK);pop()
  }
  path('M-43 8 C-44 -10 -33 -31 -9 -36 L-10 -45 L1 -40 L11 -44 L9 -34 C35 -25 46 -5 42 12 C39 39 -38 41 -43 8Z','#e99753',4);
  path('M-41 6 C-43 -17 -20 -34 -6 -34 L-7 -40 L2 -37 L8 -40 L6 -32 C23 -26 40 -11 38 6 C33 31 -36 30 -41 6Z','#fff1c5');
  for(let k of [-1,1]){
    place(0,0,k,0,1);
    path('M6 -31 Q25 -22 27 -10 Q18 -22 6 -26 M4 -32 Q10 -28 9 -14 L2 -23Z','#df894a');
    line(31,10,43,5,9);
    fist(43,2+3*sin(t*7),.95,.28);
    pop()
  }
  place(-30,-20,.7,-.48);path('M0 0 Q-20 -19 -38 -2 Q-25 13 -4 6 L-24 23 Q-10 27 0 9Z',col,4);pop();
  path('M-33 -22 Q0 -29 33 -22 L37 -11 Q0 -17 -37 -11Z',col,3.2);
  dot(0,-20,7.8,MILK,2.5);star(0,-20,5,RED);
  face(0,4,.78,mood,t);pop()
}
function steamer(x,y,r,t){
  place(x,y,r/147);
  dot(0,7,152,'#652a2e',4);dot(0,0,150,'#ffad45',5);
  dot(0,0,142,'#ffdf89',3.3,'#864339');dot(0,0,134,'#c66a29',3);
  for(let j=-6;j<=6;j++){
    const y=20*j,w=sqrt(130*130-y*y);
    box(0,y,w*2,16,6,j%2?'#ffd579':'#ffca65',1.5,'#ed9348');
    line(-w+5,y-4,w*.43,y-4,2.1,'#fff1b6')
  }
  dot(0,0,129,null,3,'#864339');
  for(let j=0;j<12;j++){
    place(0,0,1,j*PI/6);box(140,0,16,6,2,'#ffe195',1.9,'#894434');pop()
  }
  dot(0,0,62,'#ffdb85d4',4,'#fff4c0');dot(0,0,53,null,3,'#fff4c0');
  star(0,0,34,'#f4ad51',5,.55,3,'#fff3ad',t*.32);pop()
}
function baoBash(){
  return {
    id:'bao',name:'Bao Bash',shared:true,field:true,call:'BUMP THEM OFF!',resultY:166,
    hint:'Swipe to launch your dumpling',rule:'Knock them out of the ring',
    trim:'#af244a',colors:['#ff8942','#da2c64'],
    food(x,y,s,a,t){sumoBun(x,y,s,a,t,0)},
    buns:[],radius:145,bump:-1,freeze:0,
    init(g){
      this.buns[g.i]={x:0,y:g.i?-74:74,vx:0,vy:0,angle:0,drag:null,fire:-1,hit:-1}
    },
    input(g,e,x,y){
      const b=this.buns[g.i];
      if(e==='cancel'){b.drag=null;return}
      if(e==='down'){b.drag={x,y,dx:0,dy:0};return}
      const o=b.drag;
      if(!o)return;
      o.dx=x-o.x;o.dy=y-o.y;
      if(e!=='up')return;
      b.drag=null;
      const d=hypot(o.dx,o.dy);
      if(d<12||playTime-b.fire<.26)return;
      const v=clamp(d*7.2,246,682);
      b.vx=b.vx*.3+o.dx/d*v;b.vy=b.vy*.3+o.dy/d*v;
      b.fire=playTime;b.angle=atan2(o.dy,o.dx);band.sound('bao',g.i)
    },
    step(dt){
      if(this.freeze>0){this.freeze-=dt;return}
      const shrink=3-1.6*this.heat;
      if(playTime>shrink&&this.radius===145)band.sound('alarm');
      this.radius=max(22,145-max(0,playTime-shrink)*(21+12*this.heat));
      const [a,b]=this.buns,n=Math.ceil(dt*210),h=dt/n,k=Math.exp(-4.03*h);
      for(let j=0;j<n;j++){
        for(const o of this.buns){
          o.x+=o.vx*(1-k)/4.03;o.y+=o.vy*(1-k)/4.03;
          o.vx*=k;o.vy*=k
        }
        const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.001;
        if(d<66){
          const nx=dx/d,ny=dy/d,rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
          const half=(66.01-d)*.5;
          a.x-=nx*half;a.y-=ny*half;b.x+=nx*half;b.y+=ny*half;
          if(rel>0){
            // Opposing full-power charges squash the dough. Rebound is
            // softer so the first mirrored swipe doesn't eject both buns.
            const p=rel*(.96-.27*clamp((rel-470)/500))+min(82,rel*.25);
            a.vx-=p*nx;a.vy-=p*ny;b.vx+=p*nx;b.vy+=p*ny;
            this.bx=(a.x+b.x)/2;this.by=(a.y+b.y)/2;
            this.bump=a.hit=b.hit=playTime;this.freeze=.042;band.sound('gong');return
          }
        }
        for(const o of this.buns)o.out=hypot(o.x,o.y)>this.radius;
        if(a.out||b.out){
          if(a.out&&b.out)fieldDraw();else finishTable(a.out?1:0);
          band.sound('broth');return
        }
      }
    },
    resultText(i){return i===roundWin?'TOP BUN!':'IN THE SOUP!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0);
      rect(-170,-272,340,544,shade(-270,270,'#b6294b','#fa7043'));
      for(let j=0;j<49;j++){
        const a=j*11.521,x=163*sin(a*.7),y=261*cos(a)+5*sin(t*4+j);
        if(j%3===0){
          place(x,y,1,a+t*.21);oval(0,0,12,6,'#459644',2.5,'#7c4431');
          line(-9,0,9,0,2.4,'#8aee62');pop()
        }else{
          const r=(4+j%8)*(.55+.5*wave(t+j,.84));
          dot(x,y,r,'#ffaf4d',2,'#ff905b');dot(x-r*.3,y-r*.3,r*.37,'#ffc671')
        }
      }
      steamer(0,0,this.radius,t);
      for(const k of [-1,1])for(let j=0;j<4;j++){
        const u=(t*.53+j*.26)%1;
        place(k*(116+26*sin(j*121+t)),184-j*110-84*u,.4+u);
        alpha(sin(PI*u)*.28);
        path('M-6 29 C-28 0 14 5 -3 -35 C27 5 -10 0 -6 29Z',MILK);pop()
      }
      for(const [i,b] of this.buns.entries()){
        const s=i?-1:1;
        if(!done){
          fieldCue(i,218,b.drag?'LIFT!':playTime-b.fire<.26?'...':'SWIPE!',team[i],17,119);
          if(b.fire<0&&!b.drag){
            for(const k of [-1,1])arrow(k*100,s*(206+7*sin(t*8)),.95,-s*PI/2,GOLD)
          }
        }
        const p=b.out?clamp(elapsed*3):0,win=done&&i===roundWin;
        const u=clamp((at-b.fire)/.23);
        if(u<1){
          place(b.x,b.y,1,b.angle);alpha(1-u);
          for(let j=-1;j<=1;j++)line(-57,j*12,-26,j*13,6,MILK);
          pop()
        }
        oval(b.x,b.y+6,35,28,'#64342a55');
        fieldPlayer(i,b.x,b.y+p*12,()=>{
          const shake=at-b.hit<.19?.15*sin(t*83):.05*sin(t*6);
          const bounce=win?abs(sin(t*13))*14:0;
          const squash=.29*(1-clamp((at-b.hit)/.19));
          place(0,0,1+squash,0,1-squash);
          sumoBun(0,-bounce,.79*(1-p)+.16*Number(win),shake+p*6,t,i,
            b.out?'panic':win?'joy':at-b.hit<.16?'squint':'mad');pop();
          if(win)crown(0,-45-bounce,.84,.07*sin(t*8))
        });
        if(b.out)fieldBurst(b.x,b.y,elapsed,'#ffb42d');
        if(b.drag&&hypot(b.drag.dx,b.drag.dy)>9){
          const d=clamp(hypot(b.drag.dx,b.drag.dy),19,100);
          place(b.x,b.y,1,atan2(b.drag.dy,b.drag.dx));
          line(31,0,32+d*.5,0,11);line(31,0,32+d*.5,0,6,team[i]);
          arrow(35+d*.5,0,.94,0,team[i]);pop()
        }
      }
      if(at-this.bump<.32){
        const z=1-clamp((at-this.bump)/.32);
        star(this.bx,this.by,42*z,GOLD,10,.52,3,INK,t);spark(this.bx,this.by,26*z);
        fieldBurst(this.bx,this.by,at-this.bump,GOLD)
      }
    }
  }
}
